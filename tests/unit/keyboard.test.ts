import { describe, expect, it, vi } from 'vitest';
import { collection } from '../../src/content/exhibits';
import { createAppStore } from '../../src/state/store';
import { createHud } from '../../src/ui/Hud';
import { bindKeyboard } from '../../src/ui/keyboard';

const press = (key: string, target: EventTarget = document.body) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

function setup(state = {}) {
  document.body.innerHTML = '';
  const store = createAppStore(state);
  const actions = { previous: vi.fn(), next: vi.fn(), enterFocused: vi.fn() };
  const unbind = bindKeyboard(store, actions);
  return { store, actions, unbind };
}

describe('keyboard shortcuts', () => {
  it('→ and ← move between artworks', () => {
    const { actions, unbind } = setup();
    press('ArrowRight');
    press('ArrowLeft');
    expect(actions.next).toHaveBeenCalledOnce();
    expect(actions.previous).toHaveBeenCalledOnce();
    unbind();
  });

  it('Entrée opens the artwork in view, only when it can be entered', () => {
    const { store, actions, unbind } = setup({ focusId: collection[0]!.id, canEnter: false });
    press('Enter');
    expect(actions.enterFocused).not.toHaveBeenCalled();
    store.set({ canEnter: true });
    press('Enter');
    expect(actions.enterFocused).toHaveBeenCalledOnce();
    unbind();
  });

  it('Entrée opens the door at the end of the corridor', () => {
    const { actions, unbind } = setup({ atDoor: true });
    press('Enter');
    expect(actions.enterFocused).toHaveBeenCalledOnce();
    unbind();
  });

  it('stays out of the way in the mirror and in the dark room', () => {
    for (const state of [{ mirror: true }, { doorOpen: true, atDoor: true }]) {
      const { actions, unbind } = setup(state);
      press('ArrowRight');
      press('Enter');
      expect(actions.next).not.toHaveBeenCalled();
      expect(actions.enterFocused).not.toHaveBeenCalled();
      unbind();
    }
  });

  it('leaves Entrée to buttons and keys to text fields', () => {
    const { actions, unbind } = setup({ focusId: collection[0]!.id, canEnter: true });
    const button = document.createElement('button');
    const input = document.createElement('input');
    document.body.append(button, input);
    press('Enter', button);
    press('ArrowRight', input);
    expect(actions.enterFocused).not.toHaveBeenCalled();
    expect(actions.next).not.toHaveBeenCalled();
    unbind();
  });

  it('while an exhibit is open: arrows are ignored and I toggles the placard', () => {
    const { store, actions, unbind } = setup({ openId: collection[0]!.id });
    press('ArrowRight');
    expect(actions.next).not.toHaveBeenCalled();
    press('i');
    expect(store.get().infoPanelOpen).toBe(false);
    press('I');
    expect(store.get().infoPanelOpen).toBe(true);
    unbind();
  });
});

describe('year rail', () => {
  function rail() {
    document.body.innerHTML = '<div id="hud"></div>';
    const store = createAppStore();
    const goTo = vi.fn();
    createHud(document.getElementById('hud')!, store, collection, {
      goTo,
      enterFocused: vi.fn(),
      step: vi.fn(),
    });
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('.rail__button')];
    return { store, goTo, buttons };
  }

  it('lists every year with an accessible label', () => {
    const { buttons } = rail();
    expect(buttons).toHaveLength(20);
    expect(buttons[0]!.getAttribute('aria-label')).toBe(
      '2046 — Les archives d’un avenir désirable',
    );
    expect(document.querySelector('nav')!.getAttribute('aria-label')).toBeTruthy();
  });

  it('is a single Tab stop with arrow-key navigation inside', () => {
    const { buttons } = rail();
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    buttons[0]!.focus();
    press('ArrowDown', buttons[0]!);
    expect(document.activeElement).toBe(buttons[1]);
    press('End', buttons[1]!);
    expect(document.activeElement).toBe(buttons[19]);
    expect(buttons.filter((b) => b.tabIndex === 0)).toEqual([buttons[19]]);
  });

  it('marks the current artwork and navigates on click', () => {
    const { store, goTo, buttons } = rail();
    store.set({ currentIndex: 3 });
    expect(buttons[3]!.getAttribute('aria-current')).toBe('true');
    buttons[5]!.click();
    expect(goTo).toHaveBeenCalledWith(5);
  });

  it('shows the enter hint only when an artwork can be entered', () => {
    const { store } = rail();
    const hint = document.querySelector<HTMLButtonElement>('.hint')!;
    expect(hint.hidden).toBe(true);
    store.set({ focusId: collection[0]!.id, canEnter: true });
    expect(hint.hidden).toBe(false);
    expect(hint.getAttribute('aria-label')).toContain('2046');
    store.set({ openId: collection[0]!.id });
    expect(hint.hidden).toBe(true);
  });
});
