import '@fontsource-variable/fraunces/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hud.css';
import './styles/exhibit.css';
import './styles/simple.css';

import { copy } from './content/copy';
import { collection, entries } from './content/exhibits';
import { validateEntries } from './content/validate';
import { buildTimeline } from './navigation/timeline';
import { createAppStore, type VisitMode as ModeName } from './state/store';
import { mountCorridorMode } from './modes/corridorMode';
import { mountSimpleMode } from './modes/simpleMode';
import type { VisitMode } from './modes/types';
import { createExhibitFlow } from './ui/exhibitFlow';
import { createExhibitView } from './ui/ExhibitView';
import { createHud } from './ui/Hud';
import { bindKeyboard } from './ui/keyboard';
import { onReducedMotionChange, prefersReducedMotion } from './utils/motion';

if (import.meta.env.DEV) {
  const problems = validateEntries(entries);
  if (problems.length) console.warn('Exhibit data problems:\n' + problems.join('\n'));
}

function webglAvailable(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** Small screens, touch tablets and devices without WebGL get the simplified tour. */
function preferredMode(): ModeName {
  const small = window.matchMedia('(max-width: 767px)').matches;
  const touchTablet = window.matchMedia('(pointer: coarse) and (max-width: 1023px)').matches;
  return small || touchTablet || !webglAvailable() ? 'simple' : 'corridor';
}

const html = document.documentElement;
const corridorHost = document.getElementById('corridor-host')!;
const track = document.getElementById('scroll-track')!;
const simpleHost = document.getElementById('simple-host')!;
const notice = document.querySelector<HTMLParagraphElement>('[data-notice]')!;
const help = document.querySelector<HTMLParagraphElement>('[data-help]')!;

const timeline = buildTimeline(collection);
const store = createAppStore({ mode: preferredMode(), reducedMotion: prefersReducedMotion() });
onReducedMotionChange((reducedMotion) => store.set({ reducedMotion }));

const view = createExhibitView(store, () => void flow.close());
const flow = createExhibitFlow(store, view, collection);
const openExhibit = (id: string, trigger: HTMLElement | null) => void flow.open(id, trigger);

let mode: VisitMode | null = null;
let switching = false;

async function mount(name: ModeName, startIndex: number | null) {
  mode?.dispose();
  mode = null;
  flow.setStage(null);
  html.dataset.mode = name;
  help.textContent = name === 'corridor' ? copy.introHelp : copy.introHelpSimple;

  if (name === 'corridor') {
    // A fresh canvas each time: a disposed WebGL context is never reused.
    corridorHost.replaceChildren();
    const canvas = document.createElement('canvas');
    canvas.className = 'corridor-canvas';
    corridorHost.append(canvas);
    try {
      mode = await mountCorridorMode({ canvas, track }, store, timeline, openExhibit);
    } catch (error) {
      console.warn('3D corridor unavailable, falling back to the simplified tour', error);
      notice.textContent = copy.webglUnavailable;
      notice.hidden = false;
      corridorHost.replaceChildren();
      return mount('simple', startIndex);
    }
  } else {
    corridorHost.replaceChildren();
    mode = mountSimpleMode(simpleHost, store, collection, openExhibit);
  }
  store.set({ mode: name });
  flow.setStage(mode.stage);
  // Land on the same artwork without a long animated scroll.
  if (startIndex !== null) mode.goTo(startIndex, true);
}

createHud(document.getElementById('hud')!, store, collection, {
  goTo: (index) => mode?.goTo(index),
  enterFocused: (trigger) => {
    const id = store.get().focusId;
    if (id) openExhibit(id, trigger);
  },
  toggleMode: async () => {
    if (switching || store.get().openId) return;
    switching = true;
    const index = store.get().currentIndex;
    window.scrollTo({ top: 0, behavior: 'instant' });
    await mount(store.get().mode === 'corridor' ? 'simple' : 'corridor', index);
    switching = false;
  },
});

bindKeyboard(store, {
  previous: () => mode?.goTo(Math.max(0, store.get().currentIndex - 1)),
  next: () => mode?.goTo(Math.min(collection.length - 1, store.get().currentIndex + 1)),
  enterFocused: () => {
    const id = store.get().focusId;
    if (id) openExhibit(id, document.activeElement as HTMLElement | null);
  },
});

document.querySelector('[data-action="start"]')!.addEventListener('click', () => mode?.goTo(0));
document.querySelector('[data-action="restart"]')!.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: store.get().reducedMotion ? 'instant' : 'smooth' });
  document.getElementById('visite')!.focus({ preventScroll: true });
});

void mount(store.get().mode, null);
