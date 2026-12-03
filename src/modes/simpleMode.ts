import type { Exhibit } from '../content/types';
import type { AppState, Store } from '../state/store';
import { renderSimpleTour } from '../ui/SimpleTour';
import type { VisitMode } from './types';

export function mountSimpleMode(
  root: HTMLElement,
  store: Store<AppState>,
  exhibits: readonly Exhibit[],
  openExhibit: (id: string, trigger: HTMLElement) => void,
): VisitMode {
  const tour = renderSimpleTour(
    root,
    exhibits,
    (exhibit, trigger) => openExhibit(exhibit.id, trigger),
    (index) =>
      store.set({ currentIndex: index, focusId: exhibits[index]?.id ?? null, canEnter: true }),
  );
  return {
    goTo: (index, instant = false) => tour.goTo(index, instant || store.get().reducedMotion),
    stage: null,
    dispose: () => tour.dispose(),
  };
}
