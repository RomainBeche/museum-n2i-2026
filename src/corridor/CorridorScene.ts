import {
  ACESFilmicToneMapping,
  Color,
  FogExp2,
  HemisphereLight,
  Object3D,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  SRGBColorSpace,
  Scene,
  SpotLight,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Exhibit } from '../content/types';
import type { CameraPose, Timeline } from '../navigation/timeline';
import { yawFor } from '../navigation/timeline';
import { clamp, damp, easeInOutCubic, lerp } from '../utils/motion';
import { buildArchitecture } from './architecture';
import { CORRIDOR, EXHIBIT } from './dimensions';
import { createDust } from './dust';
import { buildFrames } from './frames';
import { createLiveSet } from './liveSet';

export interface CorridorOptions {
  canvas: HTMLCanvasElement;
  timeline: Timeline;
  /** Current scroll position in timeline units. */
  getUnits: () => number;
  reducedMotion: boolean;
  /** A painting was clicked; `focused` tells whether it is the one being faced. */
  onPick: (exhibit: Exhibit, focused: boolean) => void;
}

export interface Corridor {
  start(): void;
  stop(): void;
  setReducedMotion(reduced: boolean): void;
  /** Camera glides up to the painting; resolves when the artwork fills the view. */
  zoomTo(id: string): Promise<void>;
  /** Camera glides back from the painting to the visitor's place in the corridor. */
  zoomBack(): Promise<void>;
  /** For diagnostics and tests. */
  stats(): { liveFrames: number; drawCalls: number };
  dispose(): void;
}

const LIGHT_POOL_SIZE = 4;
const SPOT_INTENSITY = 9;
const SPOT_FADE_DISTANCE = 13;
const ZOOM_MS = 900;
const ZOOM_BACK_MS = 700;

interface Shot {
  x: number;
  y: number;
  distance: number;
  yaw: number;
}

export function createCorridor(options: CorridorOptions): Corridor {
  const { canvas, timeline } = options;
  const exhibits = timeline.exhibits;
  let reducedMotion = options.reducedMotion;

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new Scene();
  scene.background = new Color(0x0a111f);
  scene.fog = new FogExp2(0x0a111f, 0.042);

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.22;

  scene.add(new HemisphereLight(0x7286c0, 0x4a2e1a, 2.1));

  const camera = new PerspectiveCamera(55, 1, 0.08, 240);
  camera.rotation.order = 'YXZ';

  const architecture = buildArchitecture(timeline.endDistance);
  scene.add(architecture.group);
  const frames = buildFrames(exhibits);
  scene.add(frames.group);
  const liveSet = createLiveSet(exhibits, frames.world, renderer.capabilities.getMaxAnisotropy());
  scene.add(liveSet.root);
  const dust = createDust();
  scene.add(dust.points);

  // A fixed pool of spotlights follows the visitor: the light count never
  // changes, so shaders never recompile, and far frames rely on baked glows.
  const spots = Array.from({ length: LIGHT_POOL_SIZE }, () => {
    const spot = new SpotLight(0xffc98a, 0, 5, 0.62, 0.85, 1.6);
    const target = new Object3D();
    spot.target = target;
    scene.add(spot, target);
    return { spot, target, index: -1 };
  });
  const lampPosition = new Vector3(0, EXHIBIT.lampY - 0.05, EXHIBIT.lampZ + 0.05);
  const paintingCenter = new Vector3(0, EXHIBIT.centerY - 0.1, 0);

  // ---- Camera state -------------------------------------------------------
  const current: Shot = { x: 0, y: CORRIDOR.eyeHeight, distance: 0, yaw: 0 };
  let targetPose: CameraPose = timeline.poseAt(options.getUnits());
  Object.assign(current, { x: targetPose.x, distance: targetPose.distance, yaw: targetPose.yaw });
  const emphasis = new Float32Array(exhibits.length);
  const indexById = new Map(exhibits.map((e, i) => [e.id, i]));

  let animation: {
    from: Shot;
    to: () => Shot;
    start: number;
    duration: number;
    focusIndex: number;
    resolve: () => void;
  } | null = null;
  let zoomedIndex = -1;

  const applyCamera = () => {
    camera.position.set(current.x, current.y, -current.distance);
    camera.rotation.set(0, current.yaw, 0);
  };

  const zoomShot = (index: number): Shot => {
    const exhibit = exhibits[index]!;
    const side = exhibit.corridor.side === 'left' ? -1 : 1;
    return {
      x: side * (CORRIDOR.width / 2 - EXHIBIT.zoomDistance),
      y: EXHIBIT.centerY,
      distance: exhibit.corridor.distance,
      yaw: yawFor(exhibit),
    };
  };
  const poseShot = (): Shot => {
    const pose = timeline.poseAt(options.getUnits());
    return { x: pose.x, y: CORRIDOR.eyeHeight, distance: pose.distance, yaw: pose.yaw };
  };

  // ---- Lights and emphasis ------------------------------------------------
  const updateLights = () => {
    const nearest = exhibits
      .map((e, i) => ({ i, gap: Math.abs(e.corridor.distance - current.distance - 2) }))
      .sort((a, b) => a.gap - b.gap)
      .slice(0, LIGHT_POOL_SIZE)
      .map((n) => n.i);
    // Keep lights that are still useful; hand the others to new frames.
    const free = spots.filter((s) => !nearest.includes(s.index));
    for (const index of nearest) {
      if (spots.some((s) => s.index === index)) continue;
      const slot = free.shift();
      if (!slot) break;
      slot.index = index;
      slot.spot.position.copy(lampPosition).applyMatrix4(frames.world[index]!);
      slot.target.position.copy(paintingCenter).applyMatrix4(frames.world[index]!);
      slot.target.updateMatrixWorld();
    }
    for (const slot of spots) {
      if (slot.index < 0) continue;
      const gap = Math.abs(exhibits[slot.index]!.corridor.distance - current.distance);
      const fade = clamp(1 - gap / SPOT_FADE_DISTANCE, 0, 1);
      slot.spot.intensity = SPOT_INTENSITY * fade * fade * (1 + 0.4 * emphasis[slot.index]!);
    }
  };

  const updateEmphasis = (dt: number) => {
    const focusIndex =
      animation?.focusIndex ??
      (zoomedIndex >= 0 ? zoomedIndex : (indexById.get(targetPose.focusId ?? '') ?? -1));
    const focusValue = animation || zoomedIndex >= 0 ? 1 : targetPose.focusStrength;
    exhibits.forEach((_, i) => {
      const goal = i === focusIndex ? focusValue : 0;
      let value = reducedMotion ? goal : damp(emphasis[i]!, goal, 8, dt);
      if (Math.abs(value - goal) < 0.002) value = goal;
      if (value === emphasis[i]) return;
      emphasis[i] = value;
      frames.setEmphasis(i, value);
      liveSet.setEmphasis(i, value);
    });
  };

  // ---- Loop ---------------------------------------------------------------
  let running = false;
  let frame = 0;
  let last = performance.now();
  let elapsed = 0;
  let dirty = true;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    elapsed += dt;

    targetPose = timeline.poseAt(options.getUnits());
    const before = { ...current };

    if (animation) {
      const t = clamp((now - animation.start) / animation.duration, 0, 1);
      const k = easeInOutCubic(t);
      const to = animation.to();
      current.x = lerp(animation.from.x, to.x, k);
      current.y = lerp(animation.from.y, to.y, k);
      current.distance = lerp(animation.from.distance, to.distance, k);
      current.yaw = lerp(animation.from.yaw, to.yaw, k);
      if (t >= 1) {
        const done = animation.resolve;
        animation = null;
        done();
      }
    } else if (zoomedIndex < 0) {
      const goal = poseShot();
      if (reducedMotion) Object.assign(current, goal);
      else {
        // Smooth even jerky wheel input; turning is a touch slower than walking.
        current.x = damp(current.x, goal.x, 5, dt);
        current.y = damp(current.y, goal.y, 5, dt);
        current.distance = damp(current.distance, goal.distance, 5, dt);
        current.yaw = damp(current.yaw, goal.yaw, 4, dt);
      }
    }

    const moved =
      Math.abs(before.x - current.x) +
        Math.abs(before.y - current.y) +
        Math.abs(before.distance - current.distance) +
        Math.abs(before.yaw - current.yaw) >
      1e-5;

    updateEmphasis(dt);
    liveSet.update(current.distance);
    updateLights();
    if (!reducedMotion) dust.update(dt, elapsed, -current.distance);
    dust.points.visible = !reducedMotion;

    // With reduced motion nothing animates on its own: render only on change.
    if (moved || dirty || !reducedMotion || animation) {
      applyCamera();
      renderer.render(scene, camera);
      dirty = reducedMotion ? moved : false;
    }
  };

  const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  resize();
  window.addEventListener('resize', resize);

  // ---- Picking ------------------------------------------------------------
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pick = (event: PointerEvent): Exhibit | null => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(liveSet.paintings(), false)[0];
    if (!hit || hit.distance > 14) return null;
    return exhibits[hit.object.userData.exhibitIndex as number] ?? null;
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!running || animation) return;
    canvas.style.cursor = pick(event) ? 'pointer' : '';
  };
  const onClick = (event: PointerEvent) => {
    if (!running || animation) return;
    const exhibit = pick(event);
    if (!exhibit) return;
    const focused = targetPose.focusId === exhibit.id && targetPose.focusStrength > 0.6;
    options.onPick(exhibit, focused);
  };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('click', onClick as EventListener);

  const animate = (to: () => Shot, duration: number, focusIndex: number) =>
    new Promise<void>((resolve) => {
      animation?.resolve();
      animation = {
        from: { ...current },
        to,
        start: performance.now(),
        duration,
        focusIndex,
        resolve,
      };
      dirty = true;
    });

  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      dirty = true;
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    setReducedMotion(reduced) {
      reducedMotion = reduced;
      dirty = true;
    },
    async zoomTo(id) {
      const index = indexById.get(id) ?? -1;
      if (index < 0) return;
      zoomedIndex = index;
      if (reducedMotion) return;
      await animate(() => zoomShot(index), ZOOM_MS, index);
    },
    async zoomBack() {
      const index = zoomedIndex;
      if (index < 0) return;
      if (reducedMotion) {
        zoomedIndex = -1;
        Object.assign(current, poseShot());
        dirty = true;
        return;
      }
      // Start from the painting so the return reads as stepping back from it.
      Object.assign(current, zoomShot(index));
      zoomedIndex = -1;
      await animate(poseShot, ZOOM_BACK_MS, index);
    },
    stats: () => ({ liveFrames: liveSet.size(), drawCalls: renderer.info.render.calls }),
    dispose() {
      this.stop();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('click', onClick as EventListener);
      architecture.dispose();
      frames.dispose();
      liveSet.dispose();
      dust.dispose();
      environment.dispose();
      spots.forEach(({ spot }) => spot.dispose());
      renderer.dispose();
    },
  };
}
