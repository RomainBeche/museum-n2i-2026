import { afterEach, describe, expect, it, vi } from 'vitest';
import { collection } from '../../src/content/exhibits';
import { createCorridorScroll } from '../../src/navigation/scroll';
import { buildTimeline } from '../../src/navigation/timeline';
import { renderMedia } from '../../src/ui/media/renderMedia';
import { prefersReducedMotion } from '../../src/utils/motion';
import { byType, samples, setupVisit } from './helpers';
import { setReducedMotion } from './setup';

afterEach(() => setReducedMotion(false));

describe('reduced motion', () => {
  it('is read from the system preference', () => {
    expect(prefersReducedMotion()).toBe(false);
    setReducedMotion(true);
    expect(prefersReducedMotion()).toBe(true);
  });

  it('jumps instead of smooth-scrolling to an artwork', () => {
    const spy = vi.spyOn(window, 'scrollTo');
    const track = document.createElement('div');
    const scroll = createCorridorScroll(track, buildTimeline(collection));
    scroll.scrollToExhibit(collection[2]!.id, true);
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'instant' }));
    scroll.scrollToExhibit(collection[2]!.id, false);
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: 'smooth' }));
    scroll.dispose();
    spy.mockRestore();
  });

  it('does not autoplay video', () => {
    const play = vi.fn(() => Promise.resolve());
    HTMLMediaElement.prototype.play = play;
    const host = document.createElement('div');
    renderMedia(host, byType('video'), { reducedMotion: true }).cleanup();
    expect(play).not.toHaveBeenCalled();
    renderMedia(host, byType('video'), { reducedMotion: false }).cleanup();
    expect(play).toHaveBeenCalledOnce();
  });

  it('tells custom exhibits to keep still', async () => {
    const { flow, dialog } = setupVisit({ reducedMotion: true }, samples);
    await flow.open(byType('game').id);
    expect(dialog.querySelector('.crispr--still')).not.toBeNull();
    await flow.close();
  });

  it('still opens and closes exhibits, with a short crossfade', async () => {
    const { flow, store } = setupVisit({ reducedMotion: true });
    window.scrollTo(0, 900);
    const started = performance.now();
    await flow.open(collection[0]!.id);
    await flow.close();
    expect(performance.now() - started).toBeLessThan(1000);
    expect(store.get().openId).toBeNull();
    expect(window.scrollY).toBe(900);
  });
});
