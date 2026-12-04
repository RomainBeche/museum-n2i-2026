import type { Timeline } from './timeline';

/**
 * Native page scroll drives the visit: a tall spacer gives the document its
 * length, so wheel, trackpad, touch, keyboard and the scrollbar all just work.
 */

/**
 * Scroll units before the entrance, above where the visit starts: scrolling up
 * into them turns the visitor around, toward the hidden mirror.
 */
export const BEHIND_UNITS = 1;

let savedScrollY: number | null = null;

/** Remembers the scroll position and freezes the page behind a full-screen exhibit. */
export function saveAndLockScroll(): number {
  savedScrollY = window.scrollY;
  document.documentElement.classList.add('is-scroll-locked');
  return savedScrollY;
}

/** Unfreezes the page and returns exactly to the remembered position. */
export function unlockAndRestoreScroll(): number | null {
  document.documentElement.classList.remove('is-scroll-locked');
  const y = savedScrollY;
  if (y !== null) window.scrollTo({ top: y, behavior: 'instant' });
  savedScrollY = null;
  return y;
}

export function getSavedScrollY(): number | null {
  return savedScrollY;
}

export interface CorridorScroll {
  /** Current position in timeline units; negative behind the entrance. */
  units(): number;
  scrollToUnits(units: number, reducedMotion: boolean): void;
  scrollToExhibit(id: string, reducedMotion: boolean): void;
  onChange(listener: (units: number) => void): () => void;
  dispose(): void;
}

export function createCorridorScroll(track: HTMLElement, timeline: Timeline): CorridorScroll {
  const listeners = new Set<(units: number) => void>();
  const unitPx = () => Math.max(1, window.innerHeight);
  const units = () => window.scrollY / unitPx() - BEHIND_UNITS;
  const topOf = (u: number) => (u + BEHIND_UNITS) * unitPx();

  const layout = () => {
    track.style.height = `${(timeline.totalUnits + 1 + BEHIND_UNITS) * unitPx()}px`;
  };

  let frame = 0;
  const notify = () => {
    frame = 0;
    const u = units();
    listeners.forEach((listener) => listener(u));
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(notify);
  };

  // Keep the same place in the visit when the viewport height changes.
  let lastUnits = units();
  const onResize = () => {
    if (document.documentElement.classList.contains('is-scroll-locked')) return;
    layout();
    window.scrollTo({ top: topOf(lastUnits), behavior: 'instant' });
  };
  const rememberUnits = (u: number) => (lastUnits = u);
  listeners.add(rememberUnits);

  layout();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);

  const scrollToUnits = (u: number, reducedMotion: boolean) => {
    window.scrollTo({ top: topOf(u), behavior: reducedMotion ? 'instant' : 'smooth' });
  };

  return {
    units,
    scrollToUnits,
    scrollToExhibit: (id, reducedMotion) => scrollToUnits(timeline.holdUnitsOf(id), reducedMotion),
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      cancelAnimationFrame(frame);
      listeners.clear();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      track.style.height = '';
    },
  };
}
