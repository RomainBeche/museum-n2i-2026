import { describe, expect, it } from 'vitest';
import { LEVELS, lastPosition, readSite } from '../../src/exhibits/crispr-2012/levels';

const positions = (level: (typeof LEVELS)[number]) =>
  Array.from({ length: lastPosition(level) + 1 }, (_, i) => i);

describe('CRISPR game levels', () => {
  it.each(LEVELS.map((level, i) => [i + 1, level] as const))(
    'level %i has exactly one place where Cas9 cuts',
    (_, level) => {
      expect(positions(level).filter((p) => readSite(level, p).cuts)).toHaveLength(1);
    },
  );

  it('level 2 hides a perfect match with no PAM signal after it', () => {
    const level = LEVELS[1]!;
    expect(
      positions(level).some((p) => readSite(level, p).matches === 6 && !readSite(level, p).hasPam),
    ).toBe(true);
  });

  it('level 3 hides a look-alike, one letter off, right before a PAM', () => {
    const level = LEVELS[2]!;
    expect(
      positions(level).some((p) => readSite(level, p).matches === 5 && readSite(level, p).hasPam),
    ).toBe(true);
  });

  it('never starts on the answer', () => {
    for (const level of LEVELS) expect(readSite(level, 0).cuts).toBe(false);
  });
});
