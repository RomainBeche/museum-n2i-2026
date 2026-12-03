import { beforeEach, describe, expect, it } from 'vitest';
import { collection } from '../../src/content/exhibits';
import { byType, setupVisit } from './helpers';

const first = collection[0]!;

describe('opening and closing an exhibit', () => {
  beforeEach(() => window.scrollTo(0, 0));

  it('preserves the scroll position and returns focus to the trigger', async () => {
    const { flow, store, trigger, dialog } = setupVisit();
    window.scrollTo(0, 4321);
    trigger.focus();

    await flow.open(first.id, trigger);
    expect(dialog.open).toBe(true);
    expect(store.get().openId).toBe(first.id);
    expect(document.documentElement.classList.contains('is-scroll-locked')).toBe(true);
    expect(dialog.querySelector('#exhibit-title')!.textContent).toBe(first.title);

    window.scrollTo(0, 0); // anything may move the page meanwhile
    await flow.close();
    expect(dialog.open).toBe(false);
    expect(store.get().openId).toBeNull();
    expect(window.scrollY).toBe(4321);
    expect(document.documentElement.classList.contains('is-scroll-locked')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('runs the corridor stage around the exhibit', async () => {
    const { flow, stage } = setupVisit();
    flow.setStage(stage);
    await flow.open(first.id);
    expect(stage.zoomIn).toHaveBeenCalledWith(first.id);
    expect(stage.pause).toHaveBeenCalled();
    await flow.close();
    expect(stage.resume).toHaveBeenCalled();
    expect(stage.zoomOut).toHaveBeenCalled();
  });

  it('closes on Échap (dialog cancel)', async () => {
    const { flow, dialog, store } = setupVisit();
    await flow.open(first.id);
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    await new Promise((r) => setTimeout(r, 300));
    expect(store.get().openId).toBeNull();
  });

  it('shows the placard and lets the visitor hide it completely', async () => {
    const { flow, dialog } = setupVisit();
    await flow.open(first.id);
    const toggle = dialog.querySelector<HTMLButtonElement>('[data-action="toggle-info"]')!;
    const panel = dialog.querySelector<HTMLElement>('#exhibit-info')!;
    expect(panel.hidden).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(panel.textContent).toContain('Pourquoi ce souvenir compte');
    toggle.click();
    expect(panel.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Afficher les informations');
  });

  it('ignores a second open while one is in progress', async () => {
    const { flow, store } = setupVisit();
    await Promise.all([flow.open(collection[0]!.id), flow.open(collection[1]!.id)]);
    expect(store.get().openId).toBe(collection[0]!.id);
  });
});

describe('media rendering', () => {
  it('renders an image with its alt text', async () => {
    const { flow, dialog } = setupVisit();
    await flow.open(byType('image').id);
    const img = dialog.querySelector<HTMLImageElement>('.exhibit__media img')!;
    expect(img.alt).toBe(first.media.type === 'image' ? first.media.alt : '');
  });

  it('renders a muted video with a description, and unloads it on close', async () => {
    const { flow, dialog } = setupVisit();
    await flow.open(byType('video').id);
    const video = dialog.querySelector('video')!;
    expect(video.muted).toBe(true);
    expect(video.getAttribute('src')).toContain('demo-video.webm');
    const description = document.getElementById(video.getAttribute('aria-describedby')!);
    expect(description?.textContent).toBeTruthy();
    await flow.close();
    expect(dialog.querySelector('video')).toBeNull();
  });

  it('renders interactive content in a sandboxed, titled iframe', async () => {
    const { flow, dialog } = setupVisit();
    await flow.open(byType('interactive').id);
    const iframe = dialog.querySelector('iframe')!;
    expect(iframe.getAttribute('sandbox')).toBe('allow-scripts');
    expect(iframe.title).toBeTruthy();
    await flow.close();
    expect(dialog.querySelector('iframe')).toBeNull();
  });

  it('lazy-loads and mounts the mini-game, then unmounts it', async () => {
    const { flow, dialog } = setupVisit();
    await flow.open(byType('game').id);
    expect(dialog.querySelectorAll('.kintsugi__spot').length).toBeGreaterThan(0);
    await flow.close();
    expect(dialog.querySelector('.kintsugi')).toBeNull();
  });

  it('lazy-loads and mounts the custom component', async () => {
    const { flow, dialog } = setupVisit();
    await flow.open(byType('component').id);
    expect(dialog.querySelectorAll('.constellation__star').length).toBeGreaterThan(0);
    await flow.close();
  });
});
