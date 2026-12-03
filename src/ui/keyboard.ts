import type { AppState, Store } from '../state/store';

export interface KeyboardActions {
  previous(): void;
  next(): void;
  enterFocused(): void;
}

const isTyping = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName.toUpperCase());
};

/** Is the target a control that already gives Enter a meaning? */
const isInteractive = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  return !!el?.closest?.('button, a, input, textarea, select, summary, [role="button"], iframe');
};

/**
 * Global shortcuts. Native scroll keys keep working; on top of them:
 * ← / → previous / next artwork, Entrée open the artwork in view (or the door),
 * I show / hide the placard while an exhibit is open (Échap is handled by the dialog).
 */
export function bindKeyboard(store: Store<AppState>, actions: KeyboardActions): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (isTyping(event.target)) return;
    const state = store.get();
    // The mirror and the dark room handle their own keys.
    if (state.mirror || state.doorOpen) return;

    if (state.openId) {
      if (event.key === 'i' || event.key === 'I') {
        event.preventDefault();
        store.set({ infoPanelOpen: !state.infoPanelOpen });
      }
      return;
    }

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        actions.next();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        actions.previous();
        break;
      case 'Enter':
        if (isInteractive(event.target)) return;
        if (!state.atDoor && !(state.canEnter && state.focusId)) return;
        event.preventDefault();
        actions.enterFocused();
        break;
    }
  };
  document.addEventListener('keydown', onKeyDown);
  return () => document.removeEventListener('keydown', onKeyDown);
}
