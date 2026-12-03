import { copy } from '../content/copy';
import type { Exhibit } from '../content/types';

/**
 * Simplified visit (mobile, no WebGL, or by choice): a vertical guided sequence
 * of framed memories. Same narrative, same exhibits, same full-screen view.
 */
export function renderSimpleTour(
  root: HTMLElement,
  exhibits: readonly Exhibit[],
  onEnter: (exhibit: Exhibit, trigger: HTMLElement) => void,
  onCurrent: (index: number) => void,
) {
  root.innerHTML = `<ol class="tour">${exhibits
    .map(
      (
        e,
        i,
      ) => `<li class="tour__room tour__room--${e.corridor.side}" id="salle-${e.id}" data-index="${i}"
          style="--accent:${e.accent ?? '#e9b765'}">
        <div class="tour__lamp" aria-hidden="true"></div>
        <figure class="tour__frame">
          <img src="${e.cover.src}" alt="${e.cover.alt.replace(/"/g, '&quot;')}" loading="lazy" decoding="async" width="800" height="1000" />
        </figure>
        <div class="tour__label">
          <p class="tour__year">${e.year}</p>
          <h2 class="tour__title">${e.title}</h2>
          <p class="tour__kind">${copy.mediaKind[e.media.type]}</p>
          <button type="button" class="button" data-enter="${i}"
            aria-label="${copy.enterLabel(e.year, e.title)}">${copy.simpleCardEnter}</button>
        </div>
      </li>`,
    )
    .join('')}</ol>`;

  const rooms = [...root.querySelectorAll<HTMLLIElement>('.tour__room')];
  const onClick = (event: Event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-enter]');
    const exhibit = button && exhibits[Number(button.dataset.enter)];
    if (button && exhibit) onEnter(exhibit, button);
  };
  root.addEventListener('click', onClick);

  // The room crossing the middle of the viewport is the current one.
  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (records) => {
            for (const record of records) {
              if (record.isIntersecting) {
                onCurrent(Number((record.target as HTMLElement).dataset.index));
              }
            }
          },
          { rootMargin: '-45% 0px -45% 0px' },
        )
      : null;
  rooms.forEach((room) => observer?.observe(room));

  return {
    goTo(index: number, reducedMotion: boolean) {
      rooms[index]?.scrollIntoView({
        behavior: reducedMotion ? 'instant' : 'smooth',
        block: 'center',
      });
    },
    dispose() {
      observer?.disconnect();
      root.removeEventListener('click', onClick);
      root.innerHTML = '';
    },
  };
}
