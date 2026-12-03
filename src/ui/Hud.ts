import { copy } from '../content/copy';
import type { Exhibit } from '../content/types';
import type { AppState, Store } from '../state/store';

export interface HudActions {
  goTo(index: number): void;
  enterFocused(trigger: HTMLElement): void;
  toggleMode(): void;
}

/**
 * Heads-up display: the year rail (one Tab stop, arrows inside), previous /
 * next buttons, the mode switch, the « Entrer dans l'œuvre » hint and a polite
 * live region announcing the artwork in view.
 */
export function createHud(
  root: HTMLElement,
  store: Store<AppState>,
  exhibits: readonly Exhibit[],
  actions: HudActions,
) {
  root.innerHTML = `
    <nav class="rail" aria-label="${copy.railLabel}">
      <ol class="rail__list">
        ${exhibits
          .map(
            (e, i) => `<li class="rail__item${e.year % 10 === 0 ? ' rail__item--decade' : ''}">
              <button type="button" class="rail__button" data-index="${i}" tabindex="-1"
                aria-label="${copy.railItem(e.year, e.title)}">
                <span class="rail__year" aria-hidden="true">${e.year}</span>
              </button>
            </li>`,
          )
          .join('')}
      </ol>
    </nav>
    <div class="controls">
      <button type="button" class="button button--round" data-action="previous" aria-label="${copy.previous}">
        <span aria-hidden="true">‹</span>
      </button>
      <button type="button" class="button button--round" data-action="next" aria-label="${copy.next}">
        <span aria-hidden="true">›</span>
      </button>
      <button type="button" class="button button--ghost" data-action="mode"></button>
    </div>
    <button type="button" class="hint" data-action="enter" hidden>
      <span class="hint__text">${copy.enterHint}</span>
      <kbd class="hint__key">${copy.enterHintKey}</kbd>
    </button>
    <p class="visually-hidden" role="status" aria-live="polite" data-live></p>
  `;

  const buttons = [...root.querySelectorAll<HTMLButtonElement>('.rail__button')];
  const hint = root.querySelector<HTMLButtonElement>('[data-action="enter"]')!;
  const modeButton = root.querySelector<HTMLButtonElement>('[data-action="mode"]')!;
  const live = root.querySelector<HTMLParagraphElement>('[data-live]')!;
  let rovingIndex = 0;

  const setRoving = (index: number, focus = false) => {
    rovingIndex = Math.max(0, Math.min(buttons.length - 1, index));
    buttons.forEach((b, i) => (b.tabIndex = i === rovingIndex ? 0 : -1));
    if (focus) buttons[rovingIndex]?.focus();
  };

  root.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!target) return;
    const { index } = target.dataset;
    if (index !== undefined) {
      setRoving(Number(index));
      actions.goTo(Number(index));
      return;
    }
    const current = store.get().currentIndex;
    switch (target.dataset.action) {
      case 'previous':
        actions.goTo(Math.max(0, current - 1));
        break;
      case 'next':
        actions.goTo(Math.min(exhibits.length - 1, current + 1));
        break;
      case 'mode':
        actions.toggleMode();
        break;
      case 'enter':
        actions.enterFocused(target);
        break;
    }
  });

  // Roving tabindex: ↑/↓ move within the rail, Début/Fin jump to the ends.
  root.querySelector('.rail')!.addEventListener('keydown', (event) => {
    const e = event as KeyboardEvent;
    const moves: Record<string, number> = {
      ArrowUp: rovingIndex - 1,
      ArrowLeft: rovingIndex - 1,
      ArrowDown: rovingIndex + 1,
      ArrowRight: rovingIndex + 1,
      Home: 0,
      End: buttons.length - 1,
    };
    const next = moves[e.key];
    if (next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    setRoving(next, true);
  });

  let announceTimer = 0;
  let announced: string | null = null;
  const render = (state: AppState, previous?: AppState) => {
    if (!previous || state.currentIndex !== previous.currentIndex) {
      buttons.forEach((b, i) => {
        if (i === state.currentIndex) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      if (!root.contains(document.activeElement)) setRoving(state.currentIndex);
    }
    hint.hidden = !(state.mode === 'corridor' && state.canEnter && !state.openId);
    const focused = exhibits.find((e) => e.id === state.focusId);
    if (focused) hint.setAttribute('aria-label', copy.enterLabel(focused.year, focused.title));
    modeButton.textContent =
      state.mode === 'corridor' ? copy.switchToSimple : copy.switchToCorridor;
    modeButton.setAttribute(
      'aria-label',
      state.mode === 'corridor' ? copy.switchToSimpleLabel : copy.switchToCorridorLabel,
    );

    // Announce the artwork in view, without chattering while scrolling past.
    const inView = state.canEnter ? state.focusId : null;
    if (inView !== announced) {
      window.clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => {
        announced = inView;
        const e = exhibits.find((x) => x.id === inView);
        if (e) live.textContent = copy.inView(e.year, e.title);
      }, 400);
    }
  };
  render(store.get());
  const unsubscribe = store.subscribe(render);

  return {
    hint,
    dispose() {
      unsubscribe();
      window.clearTimeout(announceTimer);
      root.innerHTML = '';
    },
  };
}
