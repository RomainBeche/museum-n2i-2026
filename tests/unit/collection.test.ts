import { describe, expect, it } from 'vitest';
import { FRAME_SPACING, YEARS, buildCollection } from '../../src/content/collection';
import { collection, entries } from '../../src/content/exhibits';
import { HALL } from '../../src/content/layout';
import type { ExhibitEntry } from '../../src/content/types';
import { validateEntries } from '../../src/content/validate';

describe('collection', () => {
  it('has twenty memories, from 2046 back to 2006', () => {
    expect(collection).toHaveLength(20);
    expect(collection[0]!.year).toBe(2046);
    expect(collection.at(-1)!.year).toBe(2006);
    expect(collection.map((e) => e.year)).toEqual(YEARS);
    expect(new Set(collection.map((e) => e.id)).size).toBe(20);
    YEARS.forEach((year, i) => {
      expect(year).toBeGreaterThanOrEqual(2006);
      expect(year).toBeLessThanOrEqual(2046);
      if (i > 0) expect(year).toBeLessThanOrEqual(YEARS[i - 1]!);
    });
  });

  it('hangs both 2007 memories, the Nuit de l’Info before the iPhone', () => {
    expect(collection.slice(-3, -1).map((e) => e.id)).toEqual([
      'premiere-nuit-de-l-info',
      'premier-iphone',
    ]);
  });

  it('fills a year with two frames in the order its entries are written', () => {
    const entry = (id: string): ExhibitEntry => ({
      id,
      year: 2030,
      title: id,
      shortDescription: 'Description',
      media: { type: 'image', src: '/x.svg', alt: 'x' },
    });
    const built = buildCollection([entry('premier'), entry('second')], [2031, 2030, 2030]);
    expect(built.map((e) => e.id)).toEqual(['souvenir-2031', 'premier', 'second']);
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

  it('varies the format of the paintings', () => {
    const formats = new Set(collection.map((e) => e.corridor.frame.format));
    expect(formats.size).toBeGreaterThanOrEqual(4);
    expect(collection.some((e) => e.corridor.frame.width > e.corridor.frame.height)).toBe(true);
    expect(collection.some((e) => e.corridor.frame.width < e.corridor.frame.height)).toBe(true);
  });

  it('hangs every frame above the brass rail', () => {
    for (const { corridor } of collection) {
      const { centerY, height } = corridor.frame;
      const frameBottom = centerY - height / 2 - HALL.frameBorder;
      expect(frameBottom).toBeGreaterThanOrEqual(HALL.railTop + HALL.railClearance - 1e-9);
      expect(centerY + height / 2 + HALL.frameBorder).toBeLessThan(HALL.height - 0.4);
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

  it('rejects duplicate years and years without a frame', () => {
    const base = entries[0]!;
    const problems = validateEntries([
      base,
      { ...base, id: 'autre' },
      { ...base, id: 'trop-tot', year: 1999 },
    ]);
    expect(problems.some((p) => p.includes('duplicate year'))).toBe(true);
    expect(problems.some((p) => p.includes('has no frame'))).toBe(true);
  });

  it('rejects missing media details', () => {
    const problems = validateEntries([
      { ...entries[0]!, media: { type: 'video', src: '', description: '' } },
    ]);
    expect(problems).toHaveLength(1);
  });
});
