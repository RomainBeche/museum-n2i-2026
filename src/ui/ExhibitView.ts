import { copy } from '../content/copy';
import type { Exhibit } from '../content/types';
import type { AppState, Store } from '../state/store';
import { renderMedia, type RenderedMedia } from './media/renderMedia';

export interface ExhibitView {
  show(exhibit: Exhibit): Promise<void>;
  hide(): Promise<void>;
  readonly element: HTMLDialogElement;
}

const FADE_MS = 450;
const FADE_REDUCED_MS = 150;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Full-screen exhibit: a native modal <dialog> (focus trap, inert background,
 * Échap) holding the media and a retractable museum placard.
 */
export function createExhibitView(store: Store<AppState>, onRequestClose: () => void): ExhibitView {
  const dialog = document.createElement('dialog');
  dialog.className = 'exhibit';
  dialog.setAttribute('aria-labelledby', 'exhibit-title');
  dialog.innerHTML = `
    <div class="exhibit__stage">
      <img class="exhibit__cover" alt="" aria-hidden="true" />
      <div class="exhibit__media"></div>
    </div>
    <div class="exhibit__toolbar">
      <button type="button" class="button button--ghost" data-action="close">
        <span aria-hidden="true">←</span> ${copy.exhibitBackShort}
      </button>
    </div>
    <button type="button" class="button button--round placard-toggle" data-action="toggle-info"
      aria-controls="exhibit-info" aria-expanded="true">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none"
        stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
        <path d="M15 4.5v15" />
        <path class="placard-toggle__chevron" d="M8 9.5 10.5 12 8 14.5" />
      </svg>
    </button>
    <aside id="exhibit-info" class="placard" aria-labelledby="exhibit-title">
      <p class="placard__year"></p>
      <h2 id="exhibit-title" class="placard__title" tabindex="-1"></h2>
      <p class="placard__kind"></p>
      <p class="placard__short"></p>
      <p class="placard__extended"></p>
      <section class="placard__why">
        <h3>${copy.whyItMatters}</h3>
        <p></p>
      </section>
    </aside>
  `;
  document.body.append(dialog);

  const $ = <T extends Element>(selector: string) => dialog.querySelector<T>(selector)!;
  const cover = $<HTMLImageElement>('.exhibit__cover');
  const mediaHost = $<HTMLDivElement>('.exhibit__media');
  const panel = $<HTMLElement>('.placard');
  const toggle = $<HTMLButtonElement>('[data-action="toggle-info"]');
  const title = $<HTMLHeadingElement>('.placard__title');
  const why = $<HTMLElement>('.placard__why');
  const extended = $<HTMLParagraphElement>('.placard__extended');

  let rendered: RenderedMedia | null = null;

  const renderPanel = (open: boolean) => {
    panel.hidden = !open;
    dialog.classList.toggle('exhibit--info-hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? copy.infoHide : copy.infoShow);
    toggle.title = open ? copy.infoHide : copy.infoShow;
  };
  renderPanel(store.get().infoPanelOpen);
  const unsubscribe = store.subscribe((state, previous) => {
    if (state.infoPanelOpen !== previous.infoPanelOpen) renderPanel(state.infoPanelOpen);
  });
  void unsubscribe; // the view lives as long as the page

  dialog.addEventListener('click', (event) => {
    const action = (event.target as HTMLElement).closest<HTMLElement>('[data-action]')?.dataset
      .action;
    if (action === 'close') onRequestClose();
    if (action === 'toggle-info') store.set({ infoPanelOpen: !store.get().infoPanelOpen });
  });
  // Échap: let the visit controller run the animated close instead of an abrupt one.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    onRequestClose();
  });

  const fill = (exhibit: Exhibit) => {
    $<HTMLParagraphElement>('.placard__year').textContent = String(exhibit.year);
    title.textContent = exhibit.title;
    $<HTMLParagraphElement>('.placard__kind').textContent = copy.mediaKind[exhibit.media.type];
    $<HTMLParagraphElement>('.placard__short').textContent = exhibit.shortDescription;
    extended.textContent = exhibit.extendedDescription ?? '';
    extended.hidden = !exhibit.extendedDescription;
    why.hidden = !exhibit.whyItMatters;
    why.querySelector('p')!.textContent = exhibit.whyItMatters ?? '';
    if (exhibit.accent) dialog.style.setProperty('--accent', exhibit.accent);
    else dialog.style.removeProperty('--accent');
    cover.src = exhibit.cover.src;
  };

  return {
    element: dialog,
    async show(exhibit) {
      fill(exhibit);
      dialog.classList.remove('is-visible', 'is-ready');
      dialog.showModal();
      title.focus();
      const reducedMotion = store.get().reducedMotion;
      rendered = renderMedia(mediaHost, exhibit, { reducedMotion });
      // Next frame: start the fade from the painting's cover.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      dialog.classList.add('is-visible');
      await rendered.ready;
      dialog.classList.add('is-ready');
      await wait(reducedMotion ? FADE_REDUCED_MS : FADE_MS);
    },
    async hide() {
      if (!dialog.open) return;
      dialog.classList.remove('is-visible');
      await wait(store.get().reducedMotion ? FADE_REDUCED_MS : FADE_MS * 0.7);
      rendered?.cleanup();
      rendered = null;
      delete mediaHost.dataset.mediaType;
      dialog.classList.remove('is-ready');
      dialog.close();
    },
  };
}
