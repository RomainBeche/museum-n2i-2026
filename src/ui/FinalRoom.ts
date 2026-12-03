import { copy } from '../content/copy';
import type { AppState, Store } from '../state/store';

/**
 * The dark room behind the door: how many memories the visitor recovered,
 * and the way back.
 */
export function createFinalRoom(
  store: Store<AppState>,
  total: number,
  actions: { restart(): void; back(): void },
) {
  const dialog = document.createElement('dialog');
  dialog.className = 'final-room';
  dialog.setAttribute('aria-labelledby', 'final-room-title');
  dialog.innerHTML = `
    <div class="final-room__inner">
      <h2 class="final-room__title" id="final-room-title"></h2>
      <p class="final-room__count" data-count></p>
      <p class="final-room__text">${copy.finalText}</p>
      <p class="final-room__secret" data-secret hidden>${copy.finalSecret}</p>
      <div class="final-room__actions">
        <button type="button" class="button button--primary" data-action="restart">${copy.finalRestart}</button>
        <button type="button" class="button button--ghost" data-action="back">${copy.finalBack}</button>
      </div>
    </div>
  `;
  document.body.append(dialog);
  const title = dialog.querySelector('h2')!;
  const count = dialog.querySelector<HTMLElement>('[data-count]')!;
  const secret = dialog.querySelector<HTMLElement>('[data-secret]')!;

  dialog.addEventListener('click', (event) => {
    const action = (event.target as HTMLElement).closest<HTMLElement>('[data-action]')?.dataset
      .action;
    if (action === 'restart') actions.restart();
    else if (action === 'back') actions.back();
  });
  // Échap goes back to the corridor, through the same path as the button.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    actions.back();
  });

  return {
    element: dialog,
    show() {
      const { visited, secretFound } = store.get();
      title.textContent = copy.finalTitle(visited.length);
      count.textContent = copy.finalCount(visited.length, total);
      secret.hidden = !secretFound;
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>('[data-action="restart"]')!.focus();
    },
    hide() {
      if (dialog.open) dialog.close();
    },
  };
}
