import { describe, expect, it } from 'vitest';
import { PACE, clampLead, createPacer } from '../../src/navigation/pacing';
import { litLamps, LIT_AHEAD } from '../../src/corridor/ceiling';

describe('pacing', () => {
  it('never moves faster than walking speed, however far the scroll jumps', () => {
    const pacer = createPacer();
    const dt = 1 / 60;
    let previous = 0;
    for (let i = 0; i < 60; i++) {
      const next = pacer.step(50, dt);
      expect(next - previous).toBeLessThanOrEqual(PACE.maxSpeed * dt + 1e-9);
      previous = next;
    }
    expect(pacer.get()).toBeLessThanOrEqual(PACE.maxSpeed + 1e-9);
  });

  it('settles exactly on its target', () => {
    const pacer = createPacer();
    for (let i = 0; i < 600; i++) pacer.step(1.2, 1 / 60);
    expect(pacer.get()).toBe(1.2);
  });

  it('keeps the scroll position within reach of the camera', () => {
    expect(clampLead(10, 2)).toBeCloseTo(2 + PACE.lead);
    expect(clampLead(0, 2)).toBeCloseTo(2 - PACE.lead);
    expect(clampLead(2.1, 2)).toBeNull();
  });
});

describe('ceiling lights', () => {
  const lamps = [3.5, 10.5, 17.5, 24.5];

  it('lights only the next lamps ahead of the visitor', () => {
    expect(LIT_AHEAD).toBe(2);
    expect(litLamps(lamps, 0)).toEqual([0, 1]);
    expect(litLamps(lamps, 11)).toEqual([2, 3]);
  });

  it('has nothing to light past the last lamp', () => {
    expect(litLamps(lamps, 20)).toEqual([3]);
    expect(litLamps(lamps, 30)).toEqual([]);
  });
});
