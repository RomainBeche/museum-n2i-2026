import {
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PointLight,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { brass } from './architecture';
import { CORRIDOR } from './dimensions';

/** How many lamps ahead of the visitor are lit. */
export const LIT_AHEAD = 2;
const SPACING = 7;
const FIRST = 3.5;
/** The last lamp hangs this far in front of the door, its light grazing the door from above. */
const BEFORE_DOOR = 1.7;
/** Flush-mounted: the bowl sits right under its ceiling rose. */
const BOWL_Y = CORRIDOR.height - 0.04;

const ON = new Color(0.62, 0.46, 0.3);
const OFF = new Color(0.12, 0.1, 0.08);

/** Which lamps are lit: the `LIT_AHEAD` lamps just ahead of the visitor. */
export function litLamps(distances: readonly number[], cameraDistance: number): number[] {
  const first = distances.findIndex((d) => d > cameraDistance);
  if (first < 0) return [];
  return Array.from({ length: LIT_AHEAD }, (_, k) => first + k).filter((i) => i < distances.length);
}

/** Brass ceiling rose and rim around a frosted glass bowl. */
function fixtureGeometry(): BufferGeometry {
  const rose = new CylinderGeometry(0.19, 0.2, 0.03, 32);
  rose.translate(0, CORRIDOR.height - 0.015, 0);
  const rim = new TorusGeometry(0.17, 0.012, 8, 32);
  rim.rotateX(Math.PI / 2);
  rim.translate(0, BOWL_Y, 0);
  const parts = [rose, rim].map((g) => g.toNonIndexed());
  const merged = mergeGeometries(parts);
  [rose, rim, ...parts].forEach((g) => g.dispose());
  return merged;
}

/**
 * Soft ceiling lights along the corridor. They switch on as the visitor walks
 * forward: only the next two are lit, and a lamp is either on or off.
 */
export function createCeilingLights(endDistance: number) {
  const lastLamp = endDistance + CORRIDOR.doorwayGap - BEFORE_DOOR;
  const distances: number[] = [];
  for (let d = FIRST; d < lastLamp - 3; d += SPACING) distances.push(d);
  distances.push(lastLamp);
  const count = distances.length;

  const group = new Group();
  const fixtureGeom = fixtureGeometry();
  const brassMaterial = brass();
  const fixtures = new InstancedMesh(fixtureGeom, brassMaterial, count);
  // Lower half-sphere of frosted glass; unlit material so "on" is a flat warm glow.
  const bowlGeom = new SphereGeometry(0.17, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  bowlGeom.translate(0, BOWL_Y, 0);
  const bowlMaterial = new MeshBasicMaterial({ color: 0xffffff });
  const bowls = new InstancedMesh(bowlGeom, bowlMaterial, count);

  const m = new Matrix4();
  distances.forEach((d, i) => {
    m.makeTranslation(0, 0, -d);
    fixtures.setMatrixAt(i, m);
    bowls.setMatrixAt(i, m);
    bowls.setColorAt(i, OFF);
  });
  fixtures.frustumCulled = bowls.frustumCulled = false;
  group.add(fixtures, bowls);

  // One real light per lit lamp; the count never changes, so shaders never recompile.
  const lights = Array.from({ length: LIT_AHEAD }, () => {
    const light = new PointLight(0xffd29a, 0, 9, 1.8);
    group.add(light);
    return light;
  });

  let lit: number[] = [];
  return {
    group,
    distances,
    update(cameraDistance: number) {
      const next = litLamps(distances, cameraDistance);
      if (next.length === lit.length && next.every((v, i) => v === lit[i])) return;
      lit.forEach((i) => bowls.setColorAt(i, OFF));
      next.forEach((i) => bowls.setColorAt(i, ON));
      lights.forEach((light, k) => {
        const index = next[k];
        light.intensity = index === undefined ? 0 : 2.6;
        if (index !== undefined) light.position.set(0, BOWL_Y - 0.15, -distances[index]!);
      });
      lit = next;
      if (bowls.instanceColor) bowls.instanceColor.needsUpdate = true;
    },
    dispose() {
      fixtureGeom.dispose();
      brassMaterial.dispose();
      bowlGeom.dispose();
      bowlMaterial.dispose();
      fixtures.dispose();
      bowls.dispose();
      lights.forEach((l) => l.dispose());
    },
  };
}
