import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Exhibit } from '../content/types';
import { brass } from './architecture';
import { EXHIBIT, exhibitMatrix, exhibitParts } from './dimensions';
import { glowTexture } from './textures';

/** Frame mouldings, after real picture frames: each is drawn as a cross-section. */
export type FrameStyle = 'classic' | 'beaded' | 'reverse' | 'stepped';
export const FRAME_STYLES: readonly FrameStyle[] = ['classic', 'beaded', 'reverse', 'stepped'];

/** A varied but stable choice: the same year always gets the same moulding. */
export function frameStyleFor(year: number): FrameStyle {
  return FRAME_STYLES[(year * 3 + 1) % FRAME_STYLES.length]!;
}

/** A point of a cross-section: `u` metres out from the painting's edge, `z` metres off the wall. */
type ProfilePoint = readonly [u: number, z: number];

/** Points along a circular arc, angles in degrees (0° = outward, 90° = toward the visitor). */
function arc(cu: number, cz: number, r: number, from: number, to: number, steps = 6) {
  return Array.from({ length: steps + 1 }, (_, i): ProfilePoint => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cu + r * Math.cos(a), cz + r * Math.sin(a)];
  });
}

/**
 * Cross-sections, from the painting's edge (u = 0) to the wall at the outer
 * edge (u = frameBorder, 5 cm). Kept sober: a bead, a cove, a rounded lip.
 */
const PROFILES: Record<FrameStyle, readonly ProfilePoint[]> = {
  // Beaded sight edge, a concave cove rising to a rounded top, then a short drop.
  classic: [
    [0, 0],
    ...arc(0.004, 0.01, 0.004, 180, 0),
    ...arc(0.01, 0.031, 0.021, 270, 360, 8),
    ...arc(0.039, 0.031, 0.008, 180, 0, 8),
    [0.05, 0.024],
    [0.05, 0],
  ],
  // A small bead, then a flat face sloping up to a rounded outer edge.
  beaded: [
    [0, 0],
    ...arc(0.004, 0.008, 0.004, 180, 0),
    [0.01, 0.01],
    ...arc(0.044, 0.016, 0.006, 135, 0),
    [0.05, 0],
  ],
  // Reverse moulding: low at the painting, scooping up to a high outer roll.
  reverse: [
    [0, 0],
    ...arc(0.003, 0.012, 0.003, 180, 0, 4),
    ...arc(0.006, 0.034, 0.022, 270, 360, 8),
    ...arc(0.039, 0.034, 0.011, 180, 0, 8),
    [0.05, 0],
  ],
  // Plainer, in three flat steps with a softened outer edge.
  stepped: [
    [0, 0],
    [0, 0.016],
    [0.01, 0.016],
    [0.012, 0.022],
    [0.026, 0.022],
    [0.028, 0.03],
    ...arc(0.046, 0.026, 0.004, 90, 0, 4),
    [0.05, 0],
  ],
};

/** Antique gilding, a little different for each moulding. */
const FRAME_COLORS: Record<FrameStyle, number> = {
  classic: 0xb08b4f,
  beaded: 0xa88a55,
  reverse: 0x9a7744,
  stepped: 0xb39563,
};

export function frameMaterial(style: FrameStyle): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: FRAME_COLORS[style], metalness: 0.85, roughness: 0.4 });
}

/**
 * A frame around a `width` × `height` canvas, centred on the origin: the
 * style's cross-section is swept around the canvas, with mitred corners.
 */
export function frameGeometry(
  width: number,
  height: number,
  style: FrameStyle = 'classic',
): BufferGeometry {
  // Each profile point becomes a rectangle around the canvas, counter-clockwise.
  const rings = PROFILES[style].map(([u, z]) => {
    const x = width / 2 + u;
    const y = height / 2 + u;
    return [
      [-x, -y, z],
      [x, -y, z],
      [x, y, z],
      [-x, y, z],
    ];
  });
  const positions: number[] = [];
  for (let i = 0; i < rings.length - 1; i++) {
    for (let k = 0; k < 4; k++) {
      const a0 = rings[i]![k]!;
      const a1 = rings[i]![(k + 1) % 4]!;
      const b0 = rings[i + 1]![k]!;
      const b1 = rings[i + 1]![(k + 1) % 4]!;
      positions.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  // Unshared vertices: crisp facets, like the planes of a carved moulding.
  geometry.computeVertexNormals();
  return geometry;
}

/** Brass picture light: a wall arm and a horizontal hood, 0.55 m long at scale 1. */
export function lampGeometry(): BufferGeometry {
  const arm = new BoxGeometry(0.03, 0.03, EXHIBIT.lampZ);
  arm.translate(0, 0, EXHIBIT.lampZ / 2);
  const hood = new CylinderGeometry(0.04, 0.05, 0.55, 16, 1);
  hood.rotateZ(Math.PI / 2);
  hood.translate(0, -0.02, EXHIBIT.lampZ);
  const plate = new BoxGeometry(0.1, 0.06, 0.015);
  const merged = mergeGeometries([arm.toNonIndexed(), hood.toNonIndexed(), plate.toNonIndexed()]);
  [arm, hood, plate].forEach((g) => g.dispose());
  return merged;
}

const BASE_GLOW = new Color(0.9, 0.72, 0.5);

/**
 * Everything every exhibit has in common, drawn with one instanced mesh per
 * part (and one per frame shape): all the frames cost a handful of draw calls.
 */
export function buildFrames(exhibits: readonly Exhibit[]) {
  const count = exhibits.length;
  const group = new Group();
  const disposables: (BufferGeometry | Material | Texture)[] = [];
  const keep = <T extends BufferGeometry | Material | Texture>(item: T) => {
    disposables.push(item);
    return item;
  };

  // One instanced mesh per frame shape and moulding.
  const materials = new Map<FrameStyle, MeshStandardMaterial>();
  const frameMeshes = new Map<string, InstancedMesh>();
  // Two paintings of the same year still get different mouldings.
  const styles = new Map(
    exhibits.map((e, i) => [
      e,
      frameStyleFor(e.year + exhibits.slice(0, i).filter((o) => o.year === e.year).length),
    ]),
  );
  const kindOf = (e: Exhibit) => `${e.corridor.frame.format}/${styles.get(e)!}`;
  const frameSlot = exhibits.map((exhibit) => {
    const { width, height } = exhibit.corridor.frame;
    const style = styles.get(exhibit)!;
    const kind = kindOf(exhibit);
    let mesh = frameMeshes.get(kind);
    if (!mesh) {
      let material = materials.get(style);
      if (!material) materials.set(style, (material = keep(frameMaterial(style))));
      const size = exhibits.filter((e) => kindOf(e) === kind).length;
      mesh = new InstancedMesh(keep(frameGeometry(width, height, style)), material, size);
      mesh.count = 0;
      frameMeshes.set(kind, mesh);
    }
    return { mesh, index: mesh.count++ };
  });

  const lamps = new InstancedMesh(keep(lampGeometry()), keep(brass()), count);
  const glows = new InstancedMesh(
    keep(new PlaneGeometry(0.9, 0.34)),
    keep(
      new MeshBasicMaterial({
        map: keep(glowTexture()),
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    ),
    count,
  );
  const labelBacks = new InstancedMesh(
    keep(new BoxGeometry(EXHIBIT.labelWidth + 0.03, EXHIBIT.labelHeight + 0.03, 0.012)),
    keep(new MeshStandardMaterial({ color: 0x75603f, metalness: 0.65, roughness: 0.5 })),
    count,
  );

  const world = exhibits.map((exhibit) => exhibitMatrix(exhibit));
  const parts = exhibits.map(exhibitParts);
  const accents = exhibits.map((e) => new Color(e.accent ?? '#e9b765'));
  const lampPositions = exhibits.map((_, i) =>
    new Vector3(0, parts[i]!.lampY - 0.05, EXHIBIT.lampZ + 0.05).applyMatrix4(world[i]!),
  );
  const paintingCenters = exhibits.map((e, i) =>
    new Vector3(0, e.corridor.frame.centerY - 0.1, 0).applyMatrix4(world[i]!),
  );

  const m = new Matrix4();
  const local = new Matrix4();
  const color = new Color();
  exhibits.forEach((_, i) => {
    const p = parts[i]!;
    local.makeScale(p.lampScale, 1, 1).setPosition(0, p.lampY, 0);
    lamps.setMatrixAt(i, m.multiplyMatrices(world[i]!, local));
    local
      .makeRotationX(-0.5)
      .scale(new Vector3(p.lampScale, 1, 1))
      .setPosition(0, p.lampY - 0.07, EXHIBIT.lampZ + 0.02);
    glows.setMatrixAt(i, m.multiplyMatrices(world[i]!, local));
    local.makeTranslation(p.labelX, p.labelY, 0.006);
    labelBacks.setMatrixAt(i, m.multiplyMatrices(world[i]!, local));
  });
  const meshes = [...frameMeshes.values(), lamps, glows, labelBacks];
  for (const mesh of meshes) {
    mesh.frustumCulled = false; // instances span the whole corridor
    group.add(mesh);
  }

  const emphasis = new Float32Array(count).fill(-1);
  const scale = new Matrix4();

  /** Focus emphasis (0..1): the frame steps forward and warms, the lamp glows brighter. */
  const setEmphasis = (index: number, value: number) => {
    if (Math.abs(emphasis[index]! - value) < 0.002) return;
    emphasis[index] = value;
    const { mesh, index: slot } = frameSlot[index]!;
    const s = 1 + 0.03 * value;
    local.makeTranslation(0, exhibits[index]!.corridor.frame.centerY, 0.004);
    scale.makeScale(s, s, 1).setPosition(0, 0, 0.03 * value);
    mesh.setMatrixAt(slot, m.multiplyMatrices(world[index]!, local).multiply(scale));
    color.setRGB(1, 1, 1).lerp(accents[index]!.clone().multiplyScalar(1.6), value * 0.45);
    mesh.setColorAt(slot, color);
    glows.setColorAt(index, color.copy(BASE_GLOW).multiplyScalar(1 + 0.6 * value));
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (glows.instanceColor) glows.instanceColor.needsUpdate = true;
  };
  exhibits.forEach((_, i) => setEmphasis(i, 0));
  lamps.instanceMatrix.needsUpdate = true;

  return {
    group,
    world,
    parts,
    lampPositions,
    paintingCenters,
    setEmphasis,
    dispose: () => {
      disposables.forEach((item) => item.dispose());
      meshes.forEach((mesh) => mesh.dispose());
    },
  };
}
