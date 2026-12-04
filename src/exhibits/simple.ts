import './simple.css';

/**
 * Shared frame for the lighter exhibits: a short text on top, then the scene,
 * which is the thing to play with, with its live status beside it. A `wide`
 * scene takes the full width, its status moving up beside the text.
 */
export function stage(
  host: HTMLElement,
  kicker: string,
  visual: string,
  side: string,
  wide = false,
) {
  host.innerHTML = `
    <div class="simple${wide ? ' simple--wide' : ''}">
      <div class="simple__text">
        <p class="simple__kicker">${kicker}</p>
        ${side}
      </div>
      <div class="simple__visual">${visual}</div>
      <p class="simple__status" aria-live="polite"></p>
    </div>`;
  const root = host.firstElementChild as HTMLElement;
  const status = root.querySelector<HTMLElement>('.simple__status')!;
  return { root, say: (text: string) => (status.textContent = text) };
}

/** Calls `fn` with the element matching `selector` that was clicked inside `root`. */
export function onClick<T extends Element = HTMLElement>(
  root: Element,
  selector: string,
  fn: (el: T, event: MouseEvent) => void,
) {
  root.addEventListener('click', (event) => {
    const el = (event.target as Element).closest<T>(selector);
    if (el && root.contains(el)) fn(el, event as MouseEvent);
  });
}

export const clamp = (v: number, min = 0, max = 1) =>
  Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;

/** Pointer position inside `el`, from 0 to 1 on each axis. */
export function pointerIn(el: Element, event: { clientX: number; clientY: number }) {
  const r = el.getBoundingClientRect();
  return {
    x: clamp((event.clientX - r.left) / r.width),
    y: clamp((event.clientY - r.top) / r.height),
  };
}

/**
 * Press and drag on `el`: `move` gets the pointer position (0 to 1) while the
 * pointer is down, `end` runs on release.
 */
export function drag(el: Element, move: (p: { x: number; y: number }) => void, end?: () => void) {
  let down = false;
  el.addEventListener('pointerdown', (event) => {
    const e = event as PointerEvent;
    down = true;
    (el as HTMLElement).setPointerCapture?.(e.pointerId);
    move(pointerIn(el, e));
  });
  el.addEventListener('pointermove', (event) => down && move(pointerIn(el, event as PointerEvent)));
  for (const type of ['pointerup', 'pointercancel'])
    el.addEventListener(type, () => {
      if (!down) return;
      down = false;
      end?.();
    });
}

/** Arrow keys on a focusable element: calls `nudge` with the direction. */
export function arrows(el: Element, nudge: (dx: number, dy: number) => void, enter?: () => void) {
  el.addEventListener('keydown', (event) => {
    const e = event as KeyboardEvent;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (d) nudge(d[0]!, d[1]!);
    else if ((e.key === 'Enter' || e.key === ' ') && enter) enter();
    else return;
    e.preventDefault();
  });
}
