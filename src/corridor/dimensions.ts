import { Matrix4, Quaternion, Vector3 } from 'three';
import { HALL } from '../content/layout';
import type { Exhibit } from '../content/types';

/** Corridor dimensions, in metres. */
export const CORRIDOR = {
  ...HALL,
  /** Space behind the entrance. */
  back: 3,
  /** Metres between the end of the walk and the wooden door. */
  doorwayGap: 3,
} as const;

/** Constant parts of an exhibit, in its local frame: origin on the wall at floor
 * level, +x is the visitor's right when facing it, +z points into the corridor. */
export const EXHIBIT = {
  lampZ: 0.2,
  labelWidth: 0.34,
  labelHeight: 0.17,
  labelY: 1.3,
} as const;

/** Where the lamp and the label go for this painting's size. */
export function exhibitParts(exhibit: Exhibit) {
  const { width, height, centerY } = exhibit.corridor.frame;
  const border = HALL.frameBorder;
  return {
    lampY: centerY + height / 2 + border + 0.1,
    /** Hood length follows the painting width. */
    lampScale: Math.min(1.5, Math.max(0.6, width)),
    labelX: width / 2 + border + 0.12 + EXHIBIT.labelWidth / 2,
    labelY: Math.max(EXHIBIT.labelY, HALL.railTop + 0.25),
  };
}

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
