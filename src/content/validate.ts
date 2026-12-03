import { YEARS } from './collection';
import type { ExhibitEntry } from './types';

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

/** Returns a list of human-readable problems (empty when the data is valid). */
export function validateEntries(entries: readonly ExhibitEntry[]): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const perYear = new Map<number, number>();

  for (const entry of entries) {
    const where = `[${entry.id || '?'}]`;
    if (!ID_PATTERN.test(entry.id)) problems.push(`${where} id must be kebab-case`);
    if (ids.has(entry.id)) problems.push(`${where} duplicate id`);
    ids.add(entry.id);

    const slots = YEARS.filter((year) => year === entry.year).length;
    const count = (perYear.get(entry.year) ?? 0) + 1;
    perYear.set(entry.year, count);
    if (!slots) {
      problems.push(`${where} year ${entry.year} has no frame: add it to YEARS in collection.ts`);
    } else if (count > slots) {
      problems.push(`${where} duplicate year ${entry.year}: it has only ${slots} frame(s)`);
    }

    if (!entry.title.trim()) problems.push(`${where} missing title`);
    if (!entry.shortDescription.trim()) problems.push(`${where} missing shortDescription`);
    if (entry.accent && !HEX_PATTERN.test(entry.accent)) {
      problems.push(`${where} accent must be a #rrggbb colour`);
    }

    const media = entry.media;
    switch (media.type) {
      case 'image':
        if (!media.src || !media.alt) problems.push(`${where} image needs src and alt`);
        break;
      case 'video':
        if (!media.src || !media.description) {
          problems.push(`${where} video needs src and description`);
        }
        break;
      case 'interactive':
        if (!media.src || !media.title) problems.push(`${where} interactive needs src and title`);
        break;
      case 'game':
      case 'component':
        if (typeof media.load !== 'function' || !media.label) {
          problems.push(`${where} ${media.type} needs load() and label`);
        }
        break;
    }
  }
  return problems;
}
