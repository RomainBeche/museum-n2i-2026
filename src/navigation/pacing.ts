import { clamp, damp } from '../utils/motion';

/**
 * The camera's pace. It follows the scroll position, but never faster than a
 * walking speed, so a hard flick of the wheel cannot race past several
 * paintings. Everything is in timeline units (see timeline.ts).
 */
export const PACE = {
  /** Fastest the camera may travel, in units per second (≈ 4 s per painting). */
  maxSpeed: 0.45,
  /** How quickly the camera eases toward its goal (higher = snappier). */
  response: 3.2,
  /** How far the scroll position may run ahead of (or behind) the camera. */
  lead: 0.35,
} as const;

export interface Pacer {
  get(): number;
  set(units: number): void;
  /** Advances toward `target` for `dt` seconds and returns the new position. */
  step(target: number, dt: number): number;
}

export function createPacer(pace: { maxSpeed: number; response: number } = PACE): Pacer {
  let current = 0;
  return {
    get: () => current,
    set(units) {
      current = units;
    },
    step(target, dt) {
      const eased = damp(current, target, pace.response, dt);
      const maxStep = pace.maxSpeed * dt;
      current += clamp(eased - current, -maxStep, maxStep);
      if (Math.abs(target - current) < 1e-4) current = target;
      return current;
    },
  };
}

/**
 * Keeps the scroll position within `lead` of the camera. Returns the position
 * to jump the scroll back to, or null when it is already within reach.
 */
export function clampLead(
  scrollUnits: number,
  cameraUnits: number,
  lead = PACE.lead,
): number | null {
  if (scrollUnits > cameraUnits + lead) return cameraUnits + lead;
  if (scrollUnits < cameraUnits - lead) return cameraUnits - lead;
  return null;
}
