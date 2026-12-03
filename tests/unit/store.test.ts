import { describe, expect, it, vi } from 'vitest';
import { createAppStore, createStore } from '../../src/state/store';

describe('store', () => {
  it('notifies listeners only when a value changes', () => {
    const store = createStore({ a: 1, b: 'x' });
    const listener = vi.fn();
    store.subscribe(listener);
    store.set({ a: 1 });
    expect(listener).not.toHaveBeenCalled();
    store.set({ a: 2 });
    expect(listener).toHaveBeenCalledWith({ a: 2, b: 'x' }, { a: 1, b: 'x' });
  });

  it('stops notifying after unsubscribe', () => {
    const store = createStore({ a: 1 });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.set({ a: 2 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('has sensible app defaults', () => {
    const state = createAppStore().get();
    expect(state.openId).toBeNull();
    expect(state.infoPanelOpen).toBe(true);
  });
});
