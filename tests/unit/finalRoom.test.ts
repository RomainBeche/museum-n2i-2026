import { describe, expect, it, vi } from 'vitest';
import { copy } from '../../src/content/copy';
import { collection } from '../../src/content/exhibits';
import { createFinalRoom } from '../../src/ui/FinalRoom';
import { setupVisit } from './helpers';

describe('the dark room behind the door', () => {
  it('counts each memory the visitor opened, once', async () => {
    const { flow, store } = setupVisit();
    for (const exhibit of [collection[0]!, collection[3]!, collection[0]!]) {
      await flow.open(exhibit.id);
      await flow.close();
    }
    expect(store.get().visited).toEqual([collection[0]!.id, collection[3]!.id]);

    const room = createFinalRoom(store, collection.length, { restart: vi.fn(), back: vi.fn() });
    room.show();
    expect(room.element.open).toBe(true);
    expect(room.element.textContent).toContain('Félicitations !');
    expect(room.element.textContent).toContain('Vous avez retrouvé 2 souvenirs sur 20…');
  });

  it('words the count for none and for one', () => {
    expect(copy.finalCount(0, 41)).toContain('aucun souvenir');
    expect(copy.finalCount(1, 41)).toBe('Vous avez retrouvé 1 souvenir sur 41…');
    expect(copy.finalTitle(0)).not.toBe('Félicitations !');
  });

  it('adds a line only for visitors who found the mirror', () => {
    const { store } = setupVisit();
    const room = createFinalRoom(store, 41, { restart: vi.fn(), back: vi.fn() });
    room.show();
    const secret = room.element.querySelector<HTMLElement>('[data-secret]')!;
    expect(secret.hidden).toBe(true);
    room.hide();
    store.set({ secretFound: true });
    room.show();
    expect(secret.hidden).toBe(false);
  });

  it('goes back to the corridor on Échap, and back to the start on request', () => {
    const { store } = setupVisit();
    const actions = { restart: vi.fn(), back: vi.fn() };
    const room = createFinalRoom(store, 41, actions);
    room.show();
    room.element.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(actions.back).toHaveBeenCalledOnce();
    room.element.querySelector<HTMLButtonElement>('[data-action="restart"]')!.click();
    expect(actions.restart).toHaveBeenCalledOnce();
  });
});
