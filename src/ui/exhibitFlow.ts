import type { Exhibit } from '../content/types';
import { saveAndLockScroll, unlockAndRestoreScroll } from '../navigation/scroll';
import type { AppState, Store } from '../state/store';
import type { ExhibitView } from './ExhibitView';

/** What the corridor does around an exhibit (the camera zooms). */
export interface ExhibitStage {
  zoomIn(id: string): Promise<void>;
  /** The exhibit covers the screen: stop rendering the corridor. */
  pause(): void;
  resume(): void;
  zoomOut(): Promise<void>;
}

export interface ExhibitFlow {
  open(id: string, trigger?: HTMLElement | null): Promise<void>;
  close(): Promise<void>;
  setStage(stage: ExhibitStage | null): void;
}

/**
 * Opening and closing an exhibit while preserving the visit: the scroll
 * position is saved and restored exactly, and focus returns to the control
 * that opened the exhibit.
 */
export function createExhibitFlow(
  store: Store<AppState>,
  view: ExhibitView,
  exhibits: readonly Exhibit[],
): ExhibitFlow {
  let stage: ExhibitStage | null = null;
  let trigger: HTMLElement | null = null;
  let opening: Promise<void> | null = null;
  let closing: Promise<void> | null = null;

  return {
    setStage(next) {
      stage = next;
    },
    async open(id, from = null) {
      // An open requested while the previous exhibit is still closing waits for it.
      if (closing) await closing;
      const exhibit = exhibits.find((e) => e.id === id);
      if (!exhibit || opening || store.get().openId) return;
      trigger = from ?? (document.activeElement as HTMLElement | null);
      saveAndLockScroll();
      const { visited } = store.get();
      store.set({ openId: id, visited: visited.includes(id) ? visited : [...visited, id] });
      document.documentElement.classList.add('is-exhibit-opening');
      opening = (async () => {
        try {
          await stage?.zoomIn(id);
          await view.show(exhibit);
          stage?.pause();
        } finally {
          document.documentElement.classList.remove('is-exhibit-opening');
          opening = null;
        }
      })();
      return opening;
    },
    close() {
      if (closing) return closing;
      if (!store.get().openId) return Promise.resolve();
      closing = (async () => {
        try {
          // A close requested during the opening animation waits for it, then runs.
          await opening;
          stage?.resume();
          await view.hide();
          unlockAndRestoreScroll();
          store.set({ openId: null });
          const back = stage?.zoomOut();
          if (trigger?.isConnected) trigger.focus({ preventScroll: true });
          trigger = null;
          await back;
        } finally {
          closing = null;
        }
      })();
      return closing;
    },
  };
}
