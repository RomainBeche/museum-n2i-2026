import { describe, expect, it } from 'vitest';
import {
  FIRST_YEAR,
  FRAME_SPACING,
  LAST_YEAR,
  buildCollection,
} from '../../src/content/collection';
import { collection, entries } from '../../src/content/exhibits';
import type { ExhibitEntry } from '../../src/content/types';
import { validateEntries } from '../../src/content/validate';

describe('collection', () => {
  it('has one exhibit per year, from 2046 down to 2006', () => {
    expect(collection).toHaveLength(41);
    expect(collection[0]!.year).toBe(FIRST_YEAR);
    expect(collection.at(-1)!.year).toBe(LAST_YEAR);
    collection.forEach((e, i) => expect(e.year).toBe(2046 - i));
  });

  it('starts with the authored 2046 painting', () => {
    const first = collection[0]!;
    expect(first.title).toBe('Les archives d’un avenir désirable');
    expect(first.isPlaceholder).toBe(false);
    expect(first.media.type).toBe('image');
  });

  it('alternates walls, starting on the left', () => {
    collection.forEach((e, i) => expect(e.corridor.side).toBe(i % 2 === 0 ? 'left' : 'right'));
  });

  it('never hangs two frames directly across from each other', () => {
    const left = collection.filter((e) => e.corridor.side === 'left');
    const right = collection.filter((e) => e.corridor.side === 'right');
    for (const l of left) {
      for (const r of right) {
        expect(Math.abs(l.corridor.distance - r.corridor.distance)).toBeGreaterThanOrEqual(
          FRAME_SPACING,
        );
      }
    }
  });

  it('fills years without content with a placeholder showing the year', () => {
    const placeholder = collection.find((e) => e.year === 2030)!;
    expect(placeholder.isPlaceholder).toBe(true);
    expect(placeholder.title).toBe('Souvenir à restaurer');
    expect(decodeURIComponent(placeholder.cover.src)).toContain('>2030</text>');
    expect(placeholder.cover.alt).toContain('2030');
  });

  it('lets an authored entry replace a placeholder without moving anything', () => {
    const entry: ExhibitEntry = {
      id: 'test-2030',
      year: 2030,
      title: 'Titre',
      shortDescription: 'Description',
      media: { type: 'image', src: '/x.svg', alt: 'x' },
    };
    const before = buildCollection([]);
    const after = buildCollection([entry]);
    const index = after.findIndex((e) => e.year === 2030);
    expect(after[index]!.id).toBe('test-2030');
    expect(after[index]!.isPlaceholder).toBe(false);
    expect(after[index]!.corridor).toEqual(before[index]!.corridor);
  });

  it('covers every media type in the demo content', () => {
    const types = new Set(collection.map((e) => e.media.type));
    expect([...types].sort()).toEqual(['component', 'game', 'image', 'interactive', 'video']);
  });
});

describe('validateEntries', () => {
  it('accepts the shipped content', () => {
    expect(validateEntries(entries)).toEqual([]);
  });

  it('rejects duplicate and out-of-range years', () => {
    const base = entries[0]!;
    const problems = validateEntries([
      base,
      { ...base, id: 'autre' },
      { ...base, id: 'trop-tot', year: 1999 },
    ]);
    expect(problems.some((p) => p.includes('duplicate year'))).toBe(true);
    expect(problems.some((p) => p.includes('outside'))).toBe(true);
  });

  it('rejects missing media details', () => {
    const problems = validateEntries([
      { ...entries[0]!, media: { type: 'video', src: '', description: '' } },
    ]);
    expect(problems).toHaveLength(1);
  });
});
