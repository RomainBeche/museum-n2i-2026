import { FORMAT_NAMES, frameLayout, type FrameFormat } from './layout';
import { placeholderCover, placeholderEntry } from './placeholder';
import type { CorridorSide, Exhibit, ExhibitEntry } from './types';

/**
 * The years that have a frame, from the most recent memory back in time.
 * Twenty memories, from 2046 back to 2007, the year of the first Nuit de l'Info.
 * The years were drawn at random once and kept fixed, so the corridor is the
 * same on every visit. A year listed twice has two frames (2007: the first
 * Nuit de l'Info in December, then the first iPhone in January).
 */
export const YEARS: readonly number[] = [
  2046, 2045, 2043, 2041, 2040, 2039, 2036, 2034, 2033, 2030, 2025, 2024, 2022, 2020, 2018, 2015,
  2014, 2012, 2007, 2007,
];
export const FIRST_YEAR = YEARS[0]!;
export const LAST_YEAR = YEARS[YEARS.length - 1]!;

/** Metres from the entrance to the first frame. */
export const ENTRANCE_DISTANCE = 7;
/** Metres between consecutive frames. They alternate walls, so frames facing
 * each other are always offset by this distance, never directly across. */
export const FRAME_SPACING = 7;

/** A varied but stable hang: the same year always gets the same shape. */
export function defaultFormat(year: number): FrameFormat {
  return FORMAT_NAMES[(year * 7 + 3) % FORMAT_NAMES.length]!;
}

export function sideForIndex(index: number): CorridorSide {
  return index % 2 === 0 ? 'left' : 'right';
}

/**
 * Builds the full collection, one exhibit per slot of YEARS, in that order.
 * Authored entries replace the placeholder of their year (for a year with two
 * slots, in the order they are written); the corridor position is derived from
 * the slot's place in the list, so adding content never breaks the layout.
 */
export function buildCollection(
  entries: readonly ExhibitEntry[],
  years: readonly number[] = YEARS,
): Exhibit[] {
  const byYear = new Map<number, ExhibitEntry[]>();
  for (const entry of entries) byYear.set(entry.year, [...(byYear.get(entry.year) ?? []), entry]);
  const collection: Exhibit[] = [];

  for (const [index, year] of years.entries()) {
    const authored = byYear.get(year)?.shift();
    const format = authored?.format ?? defaultFormat(year);
    const entry = authored ?? placeholderEntry(year, format);
    collection.push({
      ...entry,
      format,
      cover: entry.cover ?? placeholderCover(year, format),
      corridor: {
        side: sideForIndex(index),
        distance: ENTRANCE_DISTANCE + index * FRAME_SPACING,
        frame: frameLayout(format),
      },
      isPlaceholder: !authored,
    });
  }
  return collection;
}
