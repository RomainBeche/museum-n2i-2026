import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three';
import { CORRIDOR } from './dimensions';
import { glowTexture } from './textures';

const COUNT = 300;
const SPAN_BEHIND = 2;
const SPAN_AHEAD = 14;

/** Slow-drifting dust motes around the visitor: the air of an old museum. */
export function createDust() {
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * (CORRIDOR.width - 0.4);
    positions[i * 3 + 1] = 0.3 + Math.random() * (CORRIDOR.height - 0.6);
    positions[i * 3 + 2] = -Math.random() * (SPAN_AHEAD + SPAN_BEHIND) + SPAN_BEHIND;
    speeds[i] = 0.02 + Math.random() * 0.05;
  }
  const geometry = new BufferGeometry();
  const attribute = new BufferAttribute(positions, 3);
  geometry.setAttribute('position', attribute);
  const map = glowTexture('rgba(255,236,200,1)');
  const material = new PointsMaterial({
    size: 0.022,
    map,
    color: 0xffe2b0,
    transparent: true,
    opacity: 0.55,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    update(dt: number, time: number, cameraZ: number) {
      for (let i = 0; i < COUNT; i++) {
        const k = i * 3;
        positions[k + 1]! += speeds[i]! * dt * 0.4;
        positions[k]! += Math.sin(time * 0.3 + i) * dt * 0.02;
        if (positions[k + 1]! > CORRIDOR.height - 0.2) positions[k + 1] = 0.3;
        // Recycle motes so they always surround the camera.
        let z = positions[k + 2]!;
        if (z > cameraZ + SPAN_BEHIND) z -= SPAN_AHEAD + SPAN_BEHIND;
        else if (z < cameraZ - SPAN_AHEAD) z += SPAN_AHEAD + SPAN_BEHIND;
        positions[k + 2] = z;
      }
      attribute.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      map.dispose();
    },
  };
}
