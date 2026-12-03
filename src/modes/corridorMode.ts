import { clampLead, createPacer } from '../navigation/pacing';
import {
  createCorridorScroll,
  saveAndLockScroll,
  unlockAndRestoreScroll,
} from '../navigation/scroll';
import type { Timeline } from '../navigation/timeline';
import type { AppState, Store } from '../state/store';
import type { ExhibitStage } from '../ui/exhibitFlow';

/** Hint threshold: how much the camera must face a painting to offer « Entrer ». */
export const ENTER_THRESHOLD = 0.6;
/** Black fade used when jumping far along the corridor. */
const TELEPORT_FADE_MS = 320;
/** The hidden mirror: try to walk back past the entrance this many times, quickly. */
export const SECRET = { attempts: 5, withinMs: 4000 } as const;

export interface CorridorVisit {
  /** Walks to an artwork; far jumps fade to black instead. `instant` skips both. */
  goTo(index: number, instant?: boolean): void;
  /** Walks to the previous (−1) or next (+1) artwork, or on to the door. */
  step(delta: -1 | 1): void;
  stage: ExhibitStage;
  /** Opens the door at the end; resolves once the visitor stands in the dark room. */
  openDoor(): Promise<boolean>;
  /** Steps back into the corridor and shuts the door. */
  closeDoor(): Promise<void>;
  /** Back to the entrance, door shut. */
  restart(): Promise<void>;
  dispose(): void;
}

const NATIVE_SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Home', 'End'];

/**
 * The 3D corridor. Three.js is imported here, lazily, so the page shell paints
 * before it downloads. Throws if WebGL cannot start.
 */
export async function mountCorridorMode(
  elements: { canvas: HTMLCanvasElement; track: HTMLElement },
  store: Store<AppState>,
  timeline: Timeline,
  callbacks: {
    openExhibit: (id: string, trigger: HTMLElement | null) => void;
    onDoor: () => void;
  },
): Promise<CorridorVisit> {
  const { createCorridor } = await import('../corridor/CorridorScene');
  const scroll = createCorridorScroll(elements.track, timeline);
  const root = document.documentElement;
  const pacer = createPacer();
  pacer.set(scroll.units());

  /** Where the camera walks on its own (arrows, rail, start button), in units. */
  let autopilot: number | null = null;
  let teleporting = false;
  let inMirror = false;

  // ---- Pace: the camera follows the scroll, never faster than a walk --------
  let synced = Number.NaN;
  const sync = (units: number) => {
    if (units === synced) return;
    synced = units;
    const pose = timeline.poseAt(units);
    store.set({
      currentIndex: timeline.nearestIndex(units),
      focusId: pose.focusId,
      canEnter: pose.focusStrength > ENTER_THRESHOLD,
      atDoor: units >= timeline.totalUnits - 0.05,
    });
    // The intro fades out as the visit begins.
    const intro = Math.max(0, 1 - units / 0.5);
    root.style.setProperty('--intro-opacity', intro.toFixed(3));
    root.toggleAttribute('data-intro-gone', intro < 0.05);
  };

  const advance = (dt: number): number => {
    const reduced = store.get().reducedMotion;
    let units: number;
    if (autopilot !== null) {
      units = reduced ? autopilot : pacer.step(autopilot, dt);
      if (Math.abs(units - autopilot) < 1e-4) autopilot = null;
      // The scroll position mirrors the camera, so the visit resumes from here.
      if (!store.get().openId && !store.get().doorOpen) scroll.scrollToUnits(units, true);
    } else {
      const wanted = scroll.units();
      units = reduced ? wanted : pacer.step(wanted, dt);
      // A hard flick cannot run far ahead of the camera.
      const fix = reduced ? null : clampLead(wanted, units);
      if (fix !== null && !root.classList.contains('is-scroll-locked'))
        scroll.scrollToUnits(fix, true);
    }
    pacer.set(units);
    sync(units);
    return units;
  };

  let corridor;
  try {
    corridor = createCorridor({
      canvas: elements.canvas,
      timeline,
      advance,
      reducedMotion: store.get().reducedMotion,
      onPick: (exhibit, focused) => {
        if (focused) callbacks.openExhibit(exhibit.id, null);
        else visit.goTo(timeline.exhibits.indexOf(exhibit));
      },
      onDoor: callbacks.onDoor,
    });
  } catch (error) {
    scroll.dispose();
    throw error;
  }

  const busy = () => {
    const { openId, doorOpen } = store.get();
    return teleporting || inMirror || doorOpen || !!openId;
  };

  const fade = (on: boolean) =>
    new Promise<void>((resolve) => {
      root.classList.toggle('is-teleporting', on);
      window.setTimeout(resolve, store.get().reducedMotion ? 0 : TELEPORT_FADE_MS);
    });

  const jump = (units: number) => {
    autopilot = null;
    scroll.scrollToUnits(units, true);
    pacer.set(units);
  };

  const teleport = async (units: number, beforeFadeIn?: () => void) => {
    teleporting = true;
    autopilot = null;
    await fade(true);
    beforeFadeIn?.();
    jump(units);
    await fade(false);
    teleporting = false;
  };

  const walkTo = (units: number) => {
    if (store.get().reducedMotion) jump(units);
    else autopilot = units;
  };

  // ---- The hidden mirror ----------------------------------------------------
  let attempts: number[] = [];
  let lastUpwardWheel = Number.NEGATIVE_INFINITY;
  let touchStartY: number | null = null;
  let touchCounted = false;

  const enterMirror = async () => {
    inMirror = true;
    autopilot = null;
    root.classList.add('is-scroll-locked');
    store.set({ mirror: true, secretFound: true });
    await corridor.lookInMirror();
  };
  let leaving = false;
  const leaveMirror = async () => {
    if (!inMirror || leaving) return;
    leaving = true;
    store.set({ mirror: false });
    await corridor.leaveMirror();
    root.classList.remove('is-scroll-locked');
    inMirror = false;
    leaving = false;
  };
  /** One attempt to walk back past the entrance. */
  const tryBack = () => {
    if (busy() || pacer.get() > 0.02 || window.scrollY > 1) return;
    const now = performance.now();
    attempts = [...attempts.filter((t) => now - t < SECRET.withinMs), now];
    if (attempts.length >= SECRET.attempts) {
      attempts = [];
      void enterMirror();
    }
  };

  // ---- User input: cancels the autopilot, feeds the secret ----------------
  const onWheel = (event: WheelEvent) => {
    autopilot = null;
    if (inMirror) {
      if (event.deltaY > 0) void leaveMirror();
      return;
    }
    if (event.deltaY >= 0) return;
    // A single flick sends a burst of wheel events: count the burst once.
    const now = performance.now();
    const fresh = now - lastUpwardWheel > 300;
    lastUpwardWheel = now;
    if (fresh) tryBack();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (inMirror) {
      if (['ArrowDown', 'PageDown', ' ', 'End', 'Escape', 'Enter'].includes(event.key)) {
        event.preventDefault();
        void leaveMirror();
      }
      return;
    }
    if (NATIVE_SCROLL_KEYS.includes(event.key)) autopilot = null;
    if (!event.repeat && ['ArrowUp', 'PageUp', 'Home'].includes(event.key)) tryBack();
  };
  const onTouchStart = (event: TouchEvent) => {
    autopilot = null;
    touchStartY = event.touches[0]?.clientY ?? null;
    touchCounted = false;
  };
  const onTouchMove = (event: TouchEvent) => {
    const y = event.touches[0]?.clientY;
    if (touchStartY === null || y === undefined) return;
    if (inMirror) {
      if (touchStartY - y > 40) void leaveMirror();
    } else if (!touchCounted && y - touchStartY > 60) {
      touchCounted = true;
      tryBack();
    }
  };
  const onPointerDown = () => {
    if (inMirror) void leaveMirror();
  };
  window.addEventListener('wheel', onWheel, { passive: true });
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown);

  const unsubscribeStore = store.subscribe((state, previous) => {
    if (state.reducedMotion !== previous.reducedMotion)
      corridor.setReducedMotion(state.reducedMotion);
  });

  sync(pacer.get());
  corridor.start();
  root.classList.add('corridor-ready');
  if (import.meta.env.DEV) Object.assign(window, { __corridor: corridor });

  const visit: CorridorVisit = {
    goTo(index, instant = false) {
      const exhibit = timeline.exhibits[index];
      if (!exhibit || busy()) return;
      const target = timeline.holdUnitsOf(exhibit.id);
      if (instant || store.get().reducedMotion) return jump(target);
      const from = timeline.nearestIndex(autopilot ?? pacer.get());
      // Neighbours are walked to; anything further fades to black and back.
      if (Math.abs(index - from) > 1 || store.get().atDoor) void teleport(target);
      else walkTo(target);
    },
    step(delta) {
      if (busy()) return;
      const last = timeline.exhibits.length - 1;
      const { atDoor, currentIndex } = store.get();
      if (atDoor && autopilot === null) {
        if (delta < 0) walkTo(timeline.holdUnitsOf(timeline.exhibits[last]!.id));
        return;
      }
      const base = autopilot !== null ? timeline.nearestIndex(autopilot) : currentIndex;
      const next = base + delta;
      if (next > last) walkTo(timeline.totalUnits);
      else if (next >= 0) walkTo(timeline.holdUnitsOf(timeline.exhibits[next]!.id));
    },
    stage: {
      zoomIn: (id) => corridor.zoomTo(id),
      pause() {
        corridor.stop();
        root.classList.add('corridor-hidden');
      },
      resume() {
        root.classList.remove('corridor-hidden');
        corridor.start();
      },
      zoomOut: () => corridor.zoomBack(),
    },
    async openDoor() {
      if (busy() || !store.get().atDoor) return false;
      autopilot = null;
      saveAndLockScroll();
      store.set({ doorOpen: true });
      await corridor.openDoor();
      return true;
    },
    async closeDoor() {
      await corridor.closeDoor();
      unlockAndRestoreScroll();
      store.set({ doorOpen: false });
    },
    async restart() {
      await teleport(0, () => {
        corridor.resetDoor();
        unlockAndRestoreScroll();
        store.set({ doorOpen: false });
      });
    },
    dispose() {
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerdown', onPointerDown);
      unsubscribeStore();
      scroll.dispose();
      corridor.dispose();
      root.classList.remove('corridor-ready', 'corridor-hidden', 'is-teleporting');
      root.style.removeProperty('--intro-opacity');
      root.removeAttribute('data-intro-gone');
    },
  };
  return visit;
}
