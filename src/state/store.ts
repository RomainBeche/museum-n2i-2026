export type Listener<T> = (state: T, previous: T) => void;

export interface Store<T extends object> {
  get(): T;
  set(patch: Partial<T>): void;
  subscribe(listener: Listener<T>): () => void;
}

/** Minimal observable store: listeners run only when a value actually changes. */
export function createStore<T extends object>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<Listener<T>>();
  return {
    get: () => state,
    set(patch) {
      const changed = (Object.keys(patch) as (keyof T)[]).some(
        (key) => !Object.is(state[key], patch[key]),
      );
      if (!changed) return;
      const previous = state;
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener(state, previous));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export type VisitMode = 'corridor' | 'simple';

export interface AppState {
  mode: VisitMode;
  /** Index of the exhibit nearest to the visitor (drives the year rail). */
  currentIndex: number;
  /** Exhibit the visitor is currently facing (corridor) or looking at (simple tour). */
  focusId: string | null;
  /** True when the focused exhibit is close enough to be opened. */
  canEnter: boolean;
  /** Exhibit shown full screen, if any. */
  openId: string | null;
  infoPanelOpen: boolean;
  reducedMotion: boolean;
}

export function createAppStore(initial: Partial<AppState> = {}): Store<AppState> {
  return createStore<AppState>({
    mode: 'corridor',
    currentIndex: 0,
    focusId: null,
    canEnter: false,
    openId: null,
    infoPanelOpen: true,
    reducedMotion: false,
    ...initial,
  });
}
