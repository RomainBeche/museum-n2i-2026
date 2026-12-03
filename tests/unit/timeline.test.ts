import { describe, expect, it } from 'vitest';
import { collection } from '../../src/content/exhibits';
import { TIMING, buildTimeline } from '../../src/navigation/timeline';

const timeline = buildTimeline(collection);

describe('timeline', () => {
  it('starts at the entrance, looking down the corridor', () => {
    const pose = timeline.poseAt(0);
    expect(pose.distance).toBe(0);
    expect(pose.yaw).toBe(0);
    expect(pose.focusId).toBeNull();
  });

  it('only ever moves forward as the visitor scrolls', () => {
    let previous = -Infinity;
    for (let u = 0; u <= timeline.totalUnits; u += 0.01) {
      const { distance } = timeline.poseAt(u);
      expect(distance).toBeGreaterThanOrEqual(previous - 1e-9);
      previous = distance;
    }
  });

  it('faces each painting on the correct wall at its hold point', () => {
    for (const exhibit of collection) {
      const pose = timeline.poseAt(timeline.holdUnitsOf(exhibit.id));
      expect(pose.focusId).toBe(exhibit.id);
      expect(pose.focusStrength).toBe(1);
      expect(pose.distance).toBeCloseTo(exhibit.corridor.distance);
      expect(pose.yaw).toBeCloseTo(exhibit.corridor.side === 'left' ? Math.PI / 2 : -Math.PI / 2);
      expect(Math.sign(pose.x)).toBe(exhibit.corridor.side === 'left' ? -1 : 1);
    }
  });

  it('looks straight ahead while walking between paintings', () => {
    const a = timeline.holdUnitsOf(collection[0]!.id);
    const b = timeline.holdUnitsOf(collection[1]!.id);
    const walking = timeline.poseAt((a + b) / 2);
    expect(walking.yaw).toBe(0);
    expect(walking.focusId).toBeNull();
  });

  it('looks up toward paintings hung above eye level, and level while walking', () => {
    const high = collection.find((e) => e.corridor.frame.centerY > 1.7)!;
    expect(timeline.poseAt(timeline.holdUnitsOf(high.id)).pitch).toBeGreaterThan(0);
    const a = timeline.holdUnitsOf(collection[0]!.id);
    const b = timeline.holdUnitsOf(collection[1]!.id);
    expect(timeline.poseAt((a + b) / 2).pitch).toBe(0);
  });

  it('turns smoothly: no jump in yaw between close scroll positions', () => {
    for (let u = 0; u < timeline.totalUnits; u += 0.005) {
      const delta = Math.abs(timeline.poseAt(u + 0.005).yaw - timeline.poseAt(u).yaw);
      expect(delta).toBeLessThan(0.05);
    }
  });

  it('ends at the doorway, past the last painting', () => {
    const end = timeline.poseAt(timeline.totalUnits + 10);
    expect(end.distance).toBeCloseTo(collection.at(-1)!.corridor.distance + TIMING.outroMetres);
  });

  it('finds the nearest painting from any scroll position', () => {
    collection.forEach((e, i) => {
      expect(timeline.nearestIndex(timeline.holdUnitsOf(e.id) + 0.05)).toBe(i);
    });
  });
});
