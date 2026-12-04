import {
  ACESFilmicToneMapping,
  Color,
  Fog,
  HemisphereLight,
  Object3D,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  SRGBColorSpace,
  Scene,
  SpotLight,
  Vector2,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Exhibit } from '../content/types';
import { BEHIND_UNITS } from '../navigation/scroll';
import type { CameraPose, Timeline } from '../navigation/timeline';
import { yawFor } from '../navigation/timeline';
import { clamp, damp, easeInOutCubic, lerp } from '../utils/motion';
import { buildArchitecture } from './architecture';
import { createCeilingLights } from './ceiling';
import { CORRIDOR } from './dimensions';
import { createDoor } from './door';
import { createDust } from './dust';
import { buildFrames } from './frames';
import { createLiveSet } from './liveSet';
import { createMirror } from './mirror';

export interface CorridorOptions {
  canvas: HTMLCanvasElement;
  timeline: Timeline;
  /**
   * Called once per frame: advances the visitor's pace, returns the camera
   * position in timeline units. Below 0 the visitor turns toward the mirror.
   */
  advance: (dt: number) => number;
  reducedMotion: boolean;
  /** A painting was clicked; `focused` tells whether it is the one being faced. */
  onPick: (exhibit: Exhibit, focused: boolean) => void;
  /** The door at the end was clicked. */
  onDoor: () => void;
}

export interface Corridor {
  start(): void;
  stop(): void;
  setReducedMotion(reduced: boolean): void;
  /** Camera glides up to the painting; resolves when the artwork fills the view. */
  zoomTo(id: string): Promise<void>;
  /** Camera glides back from the painting to the visitor's place in the corridor. */
  zoomBack(): Promise<void>;
  /** The door swings open and the camera steps through into the dark room. */
  openDoor(): Promise<void>;
  /** The camera steps back into the corridor and the door swings shut. */
  closeDoor(): Promise<void>;
  /** Shuts the door at once and hands the camera back to the visit. */
  resetDoor(): void;
  /** For diagnostics and tests. */
  stats(): { liveFrames: number; drawCalls: number };
  dispose(): void;
}

const LIGHT_POOL_SIZE = 4;
const SPOT_INTENSITY = 9;
const SPOT_FADE_DISTANCE = 15;
const FOG_COLOR = 0x05080f;
const ZOOM_MS = 900;
const ZOOM_BACK_MS = 700;
const DOOR_WALK_MS = 1500;
/** Metres the visitor steps away from the mirror while turning, to see it whole. */
const MIRROR_STEP = 0.35;

interface Shot {
  x: number;
  y: number;
  distance: number;
  yaw: number;
  pitch: number;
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
  scene.background = new Color(FOG_COLOR);
  // The next two paintings stay clear; from the third on, the corridor sinks into the dark.
  scene.fog = new Fog(FOG_COLOR, 12, 22);

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.2;

  scene.add(new HemisphereLight(0x7286c0, 0x4a2e1a, 1.6));

  const camera = new PerspectiveCamera(55, 1, 0.08, 240);
  camera.rotation.order = 'YXZ';

  const architecture = buildArchitecture(timeline.endDistance);
  scene.add(architecture.group);
  const frames = buildFrames(exhibits);
  scene.add(frames.group);
  const liveSet = createLiveSet(exhibits, frames.world, renderer.capabilities.getMaxAnisotropy());
  scene.add(liveSet.root);
  const ceiling = createCeilingLights(timeline.endDistance);
  scene.add(ceiling.group);
  const door = createDoor(timeline.endDistance);
  scene.add(door.group);
  const mirror = createMirror(camera);
  scene.add(mirror.group);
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

  // ---- Camera state -------------------------------------------------------
  let pose: CameraPose = timeline.poseAt(0);
  /** How far the visitor has turned toward the mirror, from 0 to 1. */
  let turn = 0;
  const poseShot = (): Shot => {
    const k = easeInOutCubic(turn);
    return {
      x: pose.x,
      y: CORRIDOR.eyeHeight,
      distance: pose.distance + MIRROR_STEP * k,
      yaw: pose.yaw + Math.PI * k,
      pitch: pose.pitch,
    };
  };
  const current: Shot = poseShot();
  const emphasis = new Float32Array(exhibits.length);
  const indexById = new Map(exhibits.map((e, i) => [e.id, i]));

  /** A scripted camera move (zoom, door, mirror). */
  let motion: {
    from: Shot;
    to: () => Shot;
    start: number;
    duration: number;
    focusIndex: number;
    /** Stay on the final shot instead of returning to the visit. */
    hold: boolean;
    resolve: () => void;
  } | null = null;
  /** A shot the camera stays on until released. */
  let held: { shot: () => Shot; focusIndex: number } | null = null;

  const applyCamera = () => {
    camera.position.set(current.x, current.y, -current.distance);
    camera.rotation.set(current.pitch, current.yaw, 0);
  };

  /** Close enough that the painting fills the view, whatever its format. */
  const zoomShot = (index: number): Shot => {
    const exhibit = exhibits[index]!;
    const { width, height, centerY } = exhibit.corridor.frame;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const fit = Math.max(height, width / camera.aspect) / (2 * tan);
    const side = exhibit.corridor.side === 'left' ? -1 : 1;
    return {
      x: side * (CORRIDOR.width / 2 - fit),
      y: centerY,
      distance: exhibit.corridor.distance,
      yaw: yawFor(exhibit),
      pitch: 0,
    };
  };
  const throughDoorShot = (): Shot => ({
    x: 0,
    y: CORRIDOR.eyeHeight,
    distance: -door.doorZ + 1.3,
    yaw: 0,
    pitch: 0,
  });

  // ---- Lights and emphasis ------------------------------------------------
  const updateSpots = () => {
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
      slot.spot.position.copy(frames.lampPositions[index]!);
      slot.target.position.copy(frames.paintingCenters[index]!);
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
      motion?.focusIndex ?? held?.focusIndex ?? indexById.get(pose.focusId ?? '') ?? -1;
    const focusValue = motion || held ? 1 : pose.focusStrength;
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
    // Motion follows real time even on a slow renderer (a few frames per second);
    // the cap only stops a jump after the tab comes back from the background.
    // The first frame time may predate `last`: never step backwards.
    const dt = clamp((now - last) / 1000, 0, 0.5);
    last = now;
    elapsed += dt;

    const units = options.advance(dt);
    turn = clamp(-units / BEHIND_UNITS, 0, 1);
    pose = timeline.poseAt(units);
    const before = { ...current };

    if (motion) {
      const t = clamp((now - motion.start) / motion.duration, 0, 1);
      const k = easeInOutCubic(t);
      const to = motion.to();
      current.x = lerp(motion.from.x, to.x, k);
      current.y = lerp(motion.from.y, to.y, k);
      current.distance = lerp(motion.from.distance, to.distance, k);
      current.yaw = lerp(motion.from.yaw, to.yaw, k);
      current.pitch = lerp(motion.from.pitch, to.pitch, k);
      if (t >= 1) {
        const done = motion;
        motion = null;
        held = done.hold ? { shot: done.to, focusIndex: done.focusIndex } : null;
        done.resolve();
      }
    } else {
      Object.assign(current, held ? held.shot() : poseShot());
    }

    const moved =
      Math.abs(before.x - current.x) +
        Math.abs(before.y - current.y) +
        Math.abs(before.distance - current.distance) +
        Math.abs(before.yaw - current.yaw) +
        Math.abs(before.pitch - current.pitch) >
      1e-5;
    const doorMoving = door.update(now);

    updateEmphasis(dt);
    liveSet.update(current.distance);
    ceiling.update(current.distance);
    mirror.follow(current.x, current.distance);
    const mirrorChanged = mirror.update(turn, dt, reducedMotion);
    updateSpots();
    if (!reducedMotion) dust.update(dt, elapsed, -current.distance);
    dust.points.visible = !reducedMotion;

    // With reduced motion nothing animates on its own: render only on change.
    if (moved || dirty || !reducedMotion || motion || doorMoving || mirrorChanged) {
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
    // Portrait screens widen the view so a painting still fits across.
    const minHalfWidth = Math.tan((62 * Math.PI) / 360);
    const fov = (2 * Math.atan(minHalfWidth / camera.aspect) * 180) / Math.PI;
    camera.fov = clamp(fov, 55, 90);
    camera.updateProjectionMatrix();
    dirty = true;
  };
  resize();
  window.addEventListener('resize', resize);

  // ---- Picking ------------------------------------------------------------
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pick = (event: PointerEvent): Exhibit | 'door' | null => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects([...liveSet.paintings(), ...door.pickTargets], false)[0];
    if (!hit) return null;
    if (door.pickTargets.includes(hit.object)) return hit.distance < 8 ? 'door' : null;
    if (hit.distance > 14) return null;
    return exhibits[hit.object.userData.exhibitIndex as number] ?? null;
  };
  const idle = () => running && !motion && !held;
  const onPointerMove = (event: PointerEvent) => {
    if (!idle()) return;
    canvas.style.cursor = pick(event) ? 'pointer' : '';
  };
  const onClick = (event: PointerEvent) => {
    if (!idle()) return;
    const target = pick(event);
    if (!target) return;
    if (target === 'door') return options.onDoor();
    options.onPick(target, pose.focusId === target.id && pose.focusStrength > 0.6);
  };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('click', onClick as EventListener);

  const moveTo = (to: () => Shot, duration: number, focusIndex: number, hold: boolean) => {
    held = null;
    canvas.style.cursor = '';
    if (reducedMotion) {
      Object.assign(current, to());
      held = hold ? { shot: to, focusIndex } : null;
      dirty = true;
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      motion?.resolve();
      motion = {
        from: { ...current },
        to,
        start: performance.now(),
        duration,
        focusIndex,
        hold,
        resolve,
      };
      dirty = true;
    });
  };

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
      // With reduced motion the exhibit simply crossfades in: the camera stays put.
      if (reducedMotion) held = { shot: poseShot, focusIndex: index };
      else await moveTo(() => zoomShot(index), ZOOM_MS, index, true);
    },
    async zoomBack() {
      const index = held?.focusIndex ?? -1;
      if (index < 0) return;
      await moveTo(poseShot, ZOOM_BACK_MS, index, false);
    },
    async openDoor() {
      await door.swing(true, reducedMotion);
      await moveTo(throughDoorShot, DOOR_WALK_MS, -1, true);
    },
    async closeDoor() {
      await moveTo(poseShot, DOOR_WALK_MS, -1, false);
      await door.swing(false, reducedMotion);
    },
    resetDoor() {
      motion?.resolve();
      motion = null;
      held = null;
      void door.swing(false, true);
      dirty = true;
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
      ceiling.dispose();
      door.dispose();
      mirror.dispose();
      dust.dispose();
      environment.dispose();
      spots.forEach(({ spot }) => spot.dispose());
      renderer.dispose();
    },
  };
}
