import './simple.css';

/**
 * Shared frame for the simpler exhibits: a visual on the left, a side panel
 * with a kicker, the controls and a polite live status on the right.
 */
export function stage(host: HTMLElement, kicker: string, visual: string, side: string) {
  host.innerHTML = `
    <div class="simple">
      <div class="simple__visual">${visual}</div>
      <div class="simple__side">
        <p class="simple__kicker">${kicker}</p>
        ${side}
        <p class="simple__status" aria-live="polite"></p>
      </div>
    </div>`;
  const root = host.firstElementChild as HTMLElement;
  const status = root.querySelector<HTMLElement>('.simple__status')!;
  return { root, say: (text: string) => (status.textContent = text) };
}

/** Marks one button of a group as the pressed one. */
export function press(buttons: Iterable<HTMLButtonElement>, chosen: HTMLButtonElement) {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b === chosen));
}

/** Calls `fn` with the element matching `selector` that was clicked inside `root`. */
export function onClick<T extends HTMLElement = HTMLButtonElement>(
  root: HTMLElement,
  selector: string,
  fn: (el: T) => void,
) {
  root.addEventListener('click', (event) => {
    const el = (event.target as Element).closest<T>(selector);
    if (el && root.contains(el)) fn(el);
  });
}
