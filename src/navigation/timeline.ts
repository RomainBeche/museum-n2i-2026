import { HALL } from '../content/layout';
import type { Exhibit } from '../content/types';
import { clamp, easeInOutSine, lerp } from '../utils/motion';

/**
 * The visit as a pure function of scroll.
 *
 * Scroll is measured in "units" (1 unit = one viewport height). The visit is a
 * sequence of segments: walk → [turn in, hold, turn out] per exhibit → walk.
 * During a dwell the camera slows down, turns to face the painting, holds, then
 * turns back while walking on. Everything here is deterministic and unit-tested.
 */
export const TIMING = {
  /** Scroll units to walk one metre. */
  unitsPerMetre: 0.15,
  /** Scroll units spent turning toward (and away from) a painting. */
  turnUnits: 0.45,
  /** Scroll units spent facing a painting. */
  holdUnits: 0.3,
  /** Metres walked while turning in, and again while turning out. */
  approachMetres: 1.1,
  /** Lateral shift toward the wall while facing a painting. */
  lateralShift: 0.2,
  /** Units of intro before walking, and metres walked after the last frame. */
  introUnits: 0.6,
  outroMetres: 7,
} as const;

export interface CameraPose {
  /** Distance from the entrance in metres (the scene maps it to −z). */
  distance: number;
  /** Lateral offset in metres: negative = left wall, positive = right wall. */
  x: number;
  /** Rotation around the vertical axis in radians: +π/2 faces the left wall. */
  yaw: number;
  /** Looking up toward paintings hung above eye level, in radians. */
  pitch: number;
  focusId: string | null;
  /** 0 → walking past, 1 → facing the painting. */
  focusStrength: number;
}

type Segment =
  | { kind: 'still'; start: number; end: number; distance: number }
  | { kind: 'walk'; start: number; end: number; from: number; to: number }
  | {
      kind: 'turn-in' | 'hold' | 'turn-out';
      start: number;
      end: number;
      from: number;
      to: number;
      exhibit: Exhibit;
    };

export interface Timeline {
  totalUnits: number;
  exhibits: readonly Exhibit[];
  poseAt(units: number): CameraPose;
  /** Scroll position (units) where the camera faces the exhibit. */
  holdUnitsOf(id: string): number;
  /** The exhibit whose hold point is nearest to `units`. */
  nearestIndex(units: number): number;
  /** Units at which the corridor ends (doorway). */
  endDistance: number;
}

export function yawFor(exhibit: Exhibit): number {
  return exhibit.corridor.side === 'left' ? Math.PI / 2 : -Math.PI / 2;
}

export function buildTimeline(exhibits: readonly Exhibit[], timing = TIMING): Timeline {
  const segments: Segment[] = [];
  const holds = new Map<string, number>();
  const holdList: number[] = [];
  let cursor = 0;
  let distance = 0;

  const push = (segment: Segment) => {
    segments.push(segment);
    cursor = segment.end;
  };
  const walkTo = (to: number) => {
    const metres = to - distance;
    if (metres <= 0) return;
    push({
      kind: 'walk',
      start: cursor,
      end: cursor + metres * timing.unitsPerMetre,
      from: distance,
      to,
    });
    distance = to;
  };

  push({ kind: 'still', start: 0, end: timing.introUnits, distance: 0 });

  for (const exhibit of exhibits) {
    const at = exhibit.corridor.distance;
    walkTo(at - timing.approachMetres);
    push({
      kind: 'turn-in',
      start: cursor,
      end: cursor + timing.turnUnits,
      from: distance,
      to: at,
      exhibit,
    });
    distance = at;
    const holdStart = cursor;
    push({
      kind: 'hold',
      start: cursor,
      end: cursor + timing.holdUnits,
      from: at,
      to: at,
      exhibit,
    });
    const holdCenter = (holdStart + cursor) / 2;
    holds.set(exhibit.id, holdCenter);
    holdList.push(holdCenter);
    push({
      kind: 'turn-out',
      start: cursor,
      end: cursor + timing.turnUnits,
      from: at,
      to: at + timing.approachMetres,
      exhibit,
    });
    distance = at + timing.approachMetres;
  }

  const last = exhibits[exhibits.length - 1];
  const endDistance = (last ? last.corridor.distance : 0) + timing.outroMetres;
  walkTo(endDistance);
  const totalUnits = cursor;

  const poseAt = (units: number): CameraPose => {
    const u = clamp(units, 0, totalUnits);
    // Segments are contiguous and sorted: binary search for the active one.
    let lo = 0;
    let hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (segments[mid]!.end < u) lo = mid + 1;
      else hi = mid;
    }
    const s = segments[lo]!;
    const t = s.end > s.start ? clamp((u - s.start) / (s.end - s.start), 0, 1) : 1;

    switch (s.kind) {
      case 'still':
        return { distance: s.distance, x: 0, yaw: 0, pitch: 0, focusId: null, focusStrength: 0 };
      case 'walk':
        return {
          distance: lerp(s.from, s.to, t),
          x: 0,
          yaw: 0,
          pitch: 0,
          focusId: null,
          focusStrength: 0,
        };
      default: {
        const strength =
          s.kind === 'hold' ? 1 : s.kind === 'turn-in' ? easeInOutSine(t) : 1 - easeInOutSine(t);
        const direction = s.exhibit.corridor.side === 'left' ? -1 : 1;
        const toWall = HALL.width / 2 - timing.lateralShift;
        const pitch = Math.atan2(s.exhibit.corridor.frame.centerY - HALL.eyeHeight, toWall);
        return {
          pitch: pitch * strength,
          distance: lerp(s.from, s.to, s.kind === 'hold' ? 0 : t),
          x: direction * timing.lateralShift * strength,
          yaw: yawFor(s.exhibit) * strength,
          focusId: strength > 0 ? s.exhibit.id : null,
          focusStrength: strength,
        };
      }
    }
  };

  return {
    totalUnits,
    exhibits,
    endDistance,
    poseAt,
    holdUnitsOf(id) {
      const units = holds.get(id);
      if (units === undefined) throw new Error(`Unknown exhibit ${id}`);
      return units;
    },
    nearestIndex(units) {
      let best = 0;
      let bestGap = Infinity;
      holdList.forEach((h, i) => {
        const gap = Math.abs(h - units);
        if (gap < bestGap) {
          bestGap = gap;
          best = i;
        }
      });
      return best;
    },
  };
}
