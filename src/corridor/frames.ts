import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Shape,
  Group,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Exhibit } from '../content/types';
import { brass } from './architecture';
import { EXHIBIT, exhibitMatrix } from './dimensions';
import { glowTexture, lightPoolTexture } from './textures';

function frameGeometry(): BufferGeometry {
  const { paintingWidth: w, paintingHeight: h, frameBorder: b } = EXHIBIT;
  const outer = new Shape();
  outer.moveTo(-w / 2 - b, -h / 2 - b);
  outer.lineTo(w / 2 + b, -h / 2 - b);
  outer.lineTo(w / 2 + b, h / 2 + b);
  outer.lineTo(-w / 2 - b, h / 2 + b);
  outer.closePath();
  const hole = new Path();
  hole.moveTo(-w / 2, -h / 2);
  hole.lineTo(-w / 2, h / 2);
  hole.lineTo(w / 2, h / 2);
  hole.lineTo(w / 2, -h / 2);
  hole.closePath();
  outer.holes.push(hole);
  return new ExtrudeGeometry(outer, {
    depth: EXHIBIT.frameDepth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.022,
    bevelSegments: 3,
    curveSegments: 1,
  });
}

/** Brass picture light: a wall arm and a horizontal hood. */
function lampGeometry(): BufferGeometry {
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

const local = {
  frame: new Matrix4().makeTranslation(0, EXHIBIT.centerY, 0.004),
  lamp: new Matrix4().makeTranslation(0, EXHIBIT.lampY, 0),
  glow: new Matrix4()
    .makeTranslation(0, EXHIBIT.lampY - 0.07, EXHIBIT.lampZ + 0.02)
    .multiply(new Matrix4().makeRotationX(-0.5)),
  pool: new Matrix4().makeTranslation(0, EXHIBIT.centerY + 0.25, 0.003),
  labelBack: new Matrix4().makeTranslation(EXHIBIT.labelX, EXHIBIT.labelY, 0.006),
};

const BASE_GLOW = new Color(0.9, 0.72, 0.5);
const BASE_POOL = new Color(0.55, 0.42, 0.3);

/**
 * Everything every exhibit has in common, drawn with one instanced mesh per
 * part: 41 frames cost the same handful of draw calls as one.
 */
export function buildFrames(exhibits: readonly Exhibit[]) {
  const count = exhibits.length;
  const group = new Group();
  const disposables: (BufferGeometry | Material | Texture)[] = [];
  const keep = <T extends BufferGeometry | Material | Texture>(item: T) => {
    disposables.push(item);
    return item;
  };

  const gold = keep(new MeshStandardMaterial({ color: 0xc99a4b, metalness: 0.9, roughness: 0.3 }));
  const frames = new InstancedMesh(keep(frameGeometry()), gold, count);
  const lamps = new InstancedMesh(keep(lampGeometry()), keep(brass()), count);
  const additive = (map: Texture) =>
    keep(
      new MeshBasicMaterial({
        map,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
  const glows = new InstancedMesh(
    keep(new PlaneGeometry(0.9, 0.34)),
    additive(keep(glowTexture())),
    count,
  );
  const pools = new InstancedMesh(
    keep(new PlaneGeometry(2.2, 2.6)),
    additive(keep(lightPoolTexture())),
    count,
  );
  const labelBacks = new InstancedMesh(
    keep(new BoxGeometry(EXHIBIT.labelWidth + 0.03, EXHIBIT.labelHeight + 0.03, 0.012)),
    keep(new MeshStandardMaterial({ color: 0x8a6a3a, metalness: 0.6, roughness: 0.4 })),
    count,
  );

  const world = exhibits.map((exhibit) => exhibitMatrix(exhibit));
  const accents = exhibits.map((e) => new Color(e.accent ?? '#e9b765'));
  const m = new Matrix4();
  const color = new Color();

  exhibits.forEach((_, i) => {
    lamps.setMatrixAt(i, m.multiplyMatrices(world[i]!, local.lamp));
    glows.setMatrixAt(i, m.multiplyMatrices(world[i]!, local.glow));
    pools.setMatrixAt(i, m.multiplyMatrices(world[i]!, local.pool));
    labelBacks.setMatrixAt(i, m.multiplyMatrices(world[i]!, local.labelBack));
  });
  for (const mesh of [frames, lamps, glows, pools, labelBacks]) {
    mesh.frustumCulled = false; // instances span the whole corridor
    group.add(mesh);
  }

  const emphasis = new Float32Array(count).fill(-1);
  const scale = new Matrix4();

  /** Focus emphasis (0..1): frame steps forward and warms, lamp glows brighter. */
  const setEmphasis = (index: number, value: number) => {
    if (Math.abs(emphasis[index]! - value) < 0.002) return;
    emphasis[index] = value;
    const s = 1 + 0.03 * value;
    scale.makeScale(s, s, 1).setPosition(0, 0, 0.03 * value);
    frames.setMatrixAt(index, m.multiplyMatrices(world[index]!, local.frame).multiply(scale));
    color.setRGB(1, 1, 1).lerp(accents[index]!.clone().multiplyScalar(1.6), value * 0.45);
    frames.setColorAt(index, color);
    glows.setColorAt(index, color.copy(BASE_GLOW).multiplyScalar(1 + 0.6 * value));
    pools.setColorAt(index, color.copy(BASE_POOL).multiplyScalar(1 + 0.5 * value));
    frames.instanceMatrix.needsUpdate = true;
    for (const mesh of [frames, glows, pools]) {
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };
  exhibits.forEach((_, i) => setEmphasis(i, 0));
  lamps.instanceMatrix.needsUpdate = true;

  return {
    group,
    world,
    setEmphasis,
    dispose: () => {
      disposables.forEach((item) => item.dispose());
      [frames, lamps, glows, pools, labelBacks].forEach((mesh) => mesh.dispose());
    },
  };
}
