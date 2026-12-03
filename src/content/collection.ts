import { placeholderCover, placeholderEntry } from './placeholder';
import type { CorridorSide, Exhibit, ExhibitEntry } from './types';

/** The corridor starts with the most recent memory and walks back in time. */
export const FIRST_YEAR = 2046;
export const LAST_YEAR = 2006;

/** Metres from the entrance to the first frame. */
export const ENTRANCE_DISTANCE = 7;
/** Metres between consecutive frames. They alternate walls, so frames facing
 * each other are always offset by this distance, never directly across. */
export const FRAME_SPACING = 4.5;

export function sideForIndex(index: number): CorridorSide {
  return index % 2 === 0 ? 'left' : 'right';
}

/**
 * Builds the full collection, one exhibit per year from FIRST_YEAR to LAST_YEAR.
 * Authored entries replace the placeholder of their year; the corridor position
 * is derived from the year, so adding content never breaks the layout.
 */
export function buildCollection(
  entries: readonly ExhibitEntry[],
  firstYear = FIRST_YEAR,
  lastYear = LAST_YEAR,
): Exhibit[] {
  const byYear = new Map(entries.map((entry) => [entry.year, entry]));
  const step = firstYear >= lastYear ? -1 : 1;
  const count = Math.abs(firstYear - lastYear) + 1;
  const collection: Exhibit[] = [];

  for (let index = 0; index < count; index++) {
    const year = firstYear + index * step;
    const authored = byYear.get(year);
    const entry = authored ?? placeholderEntry(year);
    collection.push({
      ...entry,
      cover: entry.cover ?? placeholderCover(year),
      corridor: {
        side: sideForIndex(index),
        distance: ENTRANCE_DISTANCE + index * FRAME_SPACING,
      },
      isPlaceholder: !authored,
    });
  }
  return collection;
}
