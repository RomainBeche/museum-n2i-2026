import '@fontsource-variable/fraunces/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/hud.css';
import './styles/exhibit.css';

import { copy } from './content/copy';
import { collection, entries } from './content/exhibits';
import { validateEntries } from './content/validate';
import { buildTimeline } from './navigation/timeline';
import { createAppStore } from './state/store';
import { mountCorridorMode, type CorridorVisit } from './modes/corridorMode';
import { createExhibitFlow } from './ui/exhibitFlow';
import { createExhibitView } from './ui/ExhibitView';
import { createFinalRoom } from './ui/FinalRoom';
import { createHud } from './ui/Hud';
import { bindKeyboard } from './ui/keyboard';
import { onReducedMotionChange, prefersReducedMotion } from './utils/motion';
import { watchForNewVersion } from './utils/staleVersion';

if (import.meta.env.DEV) {
  const problems = validateEntries(entries);
  if (problems.length) console.warn('Exhibit data problems:\n' + problems.join('\n'));
}

watchForNewVersion();

const corridorHost = document.getElementById('corridor-host')!;
const track = document.getElementById('scroll-track')!;
const visite = document.getElementById('visite')!;

const timeline = buildTimeline(collection);
const store = createAppStore({ reducedMotion: prefersReducedMotion() });
onReducedMotionChange((reducedMotion) => store.set({ reducedMotion }));

const view = createExhibitView(store, () => void flow.close());
const flow = createExhibitFlow(store, view, collection);
const openExhibit = (id: string, trigger: HTMLElement | null) => void flow.open(id, trigger);

let visit: CorridorVisit | null = null;

const finalRoom = createFinalRoom(store, collection.length, {
  restart() {
    finalRoom.hide();
    void visit?.restart().then(() => visite.focus({ preventScroll: true }));
  },
  back() {
    finalRoom.hide();
    void visit?.closeDoor();
    visite.focus({ preventScroll: true });
  },
});

async function openDoor() {
  if (await visit?.openDoor()) finalRoom.show();
}

/** Entrée and the hint button: open the artwork in view, or the door at the end. */
function enter(trigger: HTMLElement | null) {
  const { atDoor, focusId } = store.get();
  if (atDoor) void openDoor();
  else if (focusId) openExhibit(focusId, trigger);
}

createHud(document.getElementById('hud')!, store, collection, {
  goTo: (index) => visit?.goTo(index),
  step: (delta) => visit?.step(delta),
  enterFocused: enter,
});

bindKeyboard(store, {
  previous: () => visit?.step(-1),
  next: () => visit?.step(1),
  enterFocused: () => enter(document.activeElement as HTMLElement | null),
});

document.querySelector('[data-action="start"]')!.addEventListener('click', () => visit?.goTo(0));

async function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'corridor-canvas';
  corridorHost.append(canvas);
  try {
    visit = await mountCorridorMode({ canvas, track }, store, timeline, {
      openExhibit,
      onDoor: () => void openDoor(),
    });
    flow.setStage(visit.stage);
  } catch (error) {
    // The corridor is the museum: without WebGL, say so plainly.
    console.warn('3D corridor unavailable', error);
    corridorHost.replaceChildren();
    document.documentElement.classList.add('no-webgl');
    const notice = document.querySelector<HTMLParagraphElement>('[data-notice]')!;
    notice.textContent = copy.webglUnavailable;
    notice.hidden = false;
  }
}

void start();
