import type { FrameFormat, FrameLayout } from './layout';

/**
 * Exhibition data model.
 *
 * `ExhibitEntry` is what content authors write in `exhibits.ts`.
 * `Exhibit` is the normalized object the app uses, produced by `buildCollection()`:
 * every year of the range gets one, with a computed corridor position.
 */

export interface ExhibitImage {
  src: string;
  alt: string;
}

export interface ExhibitModuleContext {
  exhibit: Exhibit;
  reducedMotion: boolean;
}

/** A custom exhibit (mini-game or component). Any framework can implement it. */
export interface ExhibitModule {
  /** Render into `host`; return a cleanup function called when the exhibit closes. */
  mount(host: HTMLElement, ctx: ExhibitModuleContext): () => void;
}

export type ExhibitMedia =
  | { type: 'image'; src: string; alt: string }
  | { type: 'video'; src: string; poster?: string; description: string }
  /** A standalone HTML page shown in a sandboxed iframe. */
  | { type: 'interactive'; src: string; title: string }
  | { type: 'game' | 'component'; load: () => Promise<ExhibitModule>; label: string };

export type MediaType = ExhibitMedia['type'];

export interface ExhibitEntry {
  /** Stable, URL-safe identifier. */
  id: string;
  /** A year listed in YEARS (collection.ts), once per frame it has there. */
  year: number;
  title: string;
  shortDescription: string;
  extendedDescription?: string;
  /** Shown under « Pourquoi ce souvenir compte ». */
  whyItMatters?: string;
  /** Painting shown in the corridor. Defaults to the placeholder canvas with the year. */
  cover?: ExhibitImage;
  media: ExhibitMedia;
  /** Hex colour used for the frame highlight and the placard accent. */
  accent?: string;
  /** Shape of the painting. Should match the cover's proportions. Defaults to a
   * shape picked from the year, so the corridor shows a varied hang. */
  format?: FrameFormat;
}

export type CorridorSide = 'left' | 'right';

export interface Exhibit extends ExhibitEntry {
  cover: ExhibitImage;
  /** Computed by `buildCollection()`: distance is in metres from the entrance. */
  corridor: { side: CorridorSide; distance: number; frame: FrameLayout };
  /** True when no authored entry exists for this year yet. */
  isPlaceholder: boolean;
}
