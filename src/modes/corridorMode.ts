import { createCorridorScroll } from '../navigation/scroll';
import type { Timeline } from '../navigation/timeline';
import type { AppState, Store } from '../state/store';
import type { VisitMode } from './types';

/** Hint threshold: how much the camera must face a painting to offer « Entrer ». */
export const ENTER_THRESHOLD = 0.6;

/**
 * The 3D corridor. Three.js is imported here, lazily, so the simplified tour
 * never downloads it. Throws if WebGL cannot start.
 */
export async function mountCorridorMode(
  elements: { canvas: HTMLCanvasElement; track: HTMLElement },
  store: Store<AppState>,
  timeline: Timeline,
  openExhibit: (id: string, trigger: HTMLElement | null) => void,
): Promise<VisitMode> {
  const { createCorridor } = await import('../corridor/CorridorScene');
  const scroll = createCorridorScroll(elements.track, timeline);
  const root = document.documentElement;

  let corridor;
  try {
    corridor = createCorridor({
      canvas: elements.canvas,
      timeline,
      getUnits: scroll.units,
      reducedMotion: store.get().reducedMotion,
      onPick: (exhibit, focused) => {
        if (focused) openExhibit(exhibit.id, null);
        else scroll.scrollToExhibit(exhibit.id, store.get().reducedMotion);
      },
    });
  } catch (error) {
    scroll.dispose();
    throw error;
  }

  // Intro fades out as the visit begins; the outro fades in at the doorway.
  const sync = (units: number) => {
    const pose = timeline.poseAt(units);
    store.set({
      currentIndex: timeline.nearestIndex(units),
      focusId: pose.focusId,
      canEnter: pose.focusStrength > ENTER_THRESHOLD,
    });
    const intro = Math.max(0, 1 - units / 0.5);
    const outro = Math.max(0, Math.min(1, (units - (timeline.totalUnits - 0.6)) / 0.4));
    root.style.setProperty('--intro-opacity', intro.toFixed(3));
    root.style.setProperty('--outro-opacity', outro.toFixed(3));
    root.toggleAttribute('data-intro-gone', intro < 0.05);
    root.toggleAttribute('data-outro-shown', outro > 0.5);
  };
  const unsubscribeScroll = scroll.onChange(sync);
  sync(scroll.units());

  const unsubscribeStore = store.subscribe((state, previous) => {
    if (state.reducedMotion !== previous.reducedMotion)
      corridor.setReducedMotion(state.reducedMotion);
  });

  corridor.start();
  root.classList.add('corridor-ready');
  if (import.meta.env.DEV) Object.assign(window, { __corridor: corridor });

  return {
    goTo(index, instant = false) {
      const exhibit = timeline.exhibits[index];
      if (exhibit) scroll.scrollToExhibit(exhibit.id, instant || store.get().reducedMotion);
    },
    stage: {
      zoomIn: (id) => corridor.zoomTo(id),
      pause() {
        corridor.stop();
        root.classList.add('corridor-hidden');
      },
      resume() {
        root.classList.remove('corridor-hidden');
        corridor.start();
      },
      zoomOut: () => corridor.zoomBack(),
    },
    dispose() {
      unsubscribeScroll();
      unsubscribeStore();
      scroll.dispose();
      corridor.dispose();
      root.classList.remove('corridor-ready', 'corridor-hidden');
      ['--intro-opacity', '--outro-opacity'].forEach((p) => root.style.removeProperty(p));
      root.removeAttribute('data-intro-gone');
      root.removeAttribute('data-outro-shown');
    },
  };
}
