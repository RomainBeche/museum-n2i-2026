// jsdom gaps filled with minimal, honest stand-ins.

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
}

// jsdom does not scroll: record the position so tests can assert on it.
let scrollY = 0;
Object.defineProperty(window, 'scrollY', { get: () => scrollY, configurable: true });
window.scrollTo = ((options: ScrollToOptions | number, y?: number) => {
  scrollY = typeof options === 'number' ? (y ?? 0) : (options.top ?? scrollY);
}) as typeof window.scrollTo;

let reducedMotion = false;
export function setReducedMotion(value: boolean) {
  reducedMotion = value;
}
window.matchMedia = ((query: string) =>
  ({
    matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }) as unknown as MediaQueryList) as typeof window.matchMedia;

window.requestAnimationFrame ??= ((cb: FrameRequestCallback) =>
  window.setTimeout(() => cb(performance.now()), 0)) as typeof window.requestAnimationFrame;

// jsdom has no media playback.
HTMLMediaElement.prototype.pause = () => {};
HTMLMediaElement.prototype.load = () => {};
HTMLMediaElement.prototype.play = () => Promise.resolve();
