import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Exhibit } from '../content/types';

/** Corridor dimensions, in metres. */
export const CORRIDOR = {
  width: 4.4,
  height: 3.2,
  eyeHeight: 1.6,
  /** Space behind the entrance. */
  back: 3,
  /** Metres between the doorway and the end of the timeline. */
  doorwayGap: 3,
} as const;

/** Layout of one exhibit, in the exhibit's local frame: origin on the wall at
 * floor level, +x is the visitor's right when facing it, +z points into the corridor. */
export const EXHIBIT = {
  paintingWidth: 1.0,
  paintingHeight: 1.25,
  centerY: 1.6,
  frameBorder: 0.1,
  frameDepth: 0.04,
  lampY: 2.36,
  lampZ: 0.2,
  labelX: 0.86,
  labelY: 1.28,
  labelWidth: 0.34,
  labelHeight: 0.17,
  /** Distance from the wall when zoomed in, just before the full-screen view. */
  zoomDistance: 0.78,
} as const;

const up = new Vector3(0, 1, 0);

/** World matrix of an exhibit's local frame. */
export function exhibitMatrix(exhibit: Exhibit, target = new Matrix4()): Matrix4 {
  const left = exhibit.corridor.side === 'left';
  const position = new Vector3(
    left ? -CORRIDOR.width / 2 : CORRIDOR.width / 2,
    0,
    -exhibit.corridor.distance,
  );
  const rotation = new Quaternion().setFromAxisAngle(up, left ? Math.PI / 2 : -Math.PI / 2);
  return target.compose(position, rotation, new Vector3(1, 1, 1));
}
