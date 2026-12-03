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

export interface AppState {
  /** Index of the exhibit nearest to the visitor (drives the year rail). */
  currentIndex: number;
  /** Exhibit the visitor is currently facing. */
  focusId: string | null;
  /** True when the focused exhibit is close enough to be opened. */
  canEnter: boolean;
  /** The visitor stands before the door at the end of the corridor. */
  atDoor: boolean;
  /** The door is open (or opening): the visit is over. */
  doorOpen: boolean;
  /** Exhibit shown full screen, if any. */
  openId: string | null;
  infoPanelOpen: boolean;
  /** Ids of the exhibits the visitor opened, each once. */
  visited: readonly string[];
  /** The visitor is looking into the hidden mirror. */
  mirror: boolean;
  /** The hidden mirror has been found at least once. */
  secretFound: boolean;
  reducedMotion: boolean;
}

export function createAppStore(initial: Partial<AppState> = {}): Store<AppState> {
  return createStore<AppState>({
    currentIndex: 0,
    focusId: null,
    canEnter: false,
    atDoor: false,
    doorOpen: false,
    openId: null,
    infoPanelOpen: true,
    visited: [],
    mirror: false,
    secretFound: false,
    reducedMotion: false,
    ...initial,
  });
}
