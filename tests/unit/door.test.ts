import { describe, expect, it } from 'vitest';
import { DOOR_GAGS } from '../../src/corridor/door';

describe('door gags', () => {
  const gags = Object.entries(DOOR_GAGS);

  it('offers several ways of opening', () => {
    expect(gags.length).toBeGreaterThanOrEqual(3);
  });

  it.each(gags)('%s starts shut', (_, gag) => {
    const { y, rx, ry, rz } = gag.pose(0);
    for (const value of [y, rx, ry, rz]) expect(value).toBeCloseTo(0, 6);
  });

  it.each(gags)('%s ends with the doorway clear', (_, gag) => {
    const { y, rx, ry } = gag.pose(1);
    // Swung open, lying flat, or sunk out of sight.
    expect(ry > 1.5 || rx < -1.5 || y < -2.4).toBe(true);
  });
});
