import { afterEach, describe, expect, it } from 'vitest';
import { collection } from '../../src/content/exhibits';
import type { Exhibit, ExhibitModule } from '../../src/content/types';
import { EDITIONS, LENGTH, MOMENTS, TOTALS } from '../../src/exhibits/nuit-2007/night';

const exhibit = (id: string) => collection.find((e) => e.id === id)!;

async function mount(item: Exhibit) {
  if (item.media.type !== 'game' && item.media.type !== 'component')
    throw new Error('not a module');
  const module: ExhibitModule = await item.media.load();
  const host = document.createElement('div');
  document.body.append(host);
  const unmount = module.mount(host, { exhibit: item, reducedMotion: true });
  return { host, unmount };
}

afterEach(() => document.body.replaceChildren());

describe('the night of the first Nuit de l’Info', () => {
  it('runs from sunset to sunrise, moments in order, totals never going down', () => {
    expect(MOMENTS[0]!.at).toBe(0);
    expect(MOMENTS.at(-1)!.at).toBe(LENGTH);
    MOMENTS.forEach((m, i) => i && expect(m.at).toBeGreaterThan(MOMENTS[i - 1]!.at));
    for (const series of Object.values(TOTALS)) {
      expect(series).toHaveLength(LENGTH + 1);
      series.forEach((v, i) => i && expect(v).toBeGreaterThanOrEqual(series[i - 1]!));
    }
    expect(EDITIONS).toHaveLength(20);
    expect(EDITIONS.at(-1)).toBe(2026);
  });

  it('shows the twenty nights at dawn, and cleans up', async () => {
    const { host, unmount } = await mount(exhibit('premiere-nuit-de-l-info'));
    const epilogue = host.querySelector<HTMLElement>('.nuit__epilogue')!;
    expect(epilogue.hidden).toBe(true);
    host.querySelector<HTMLButtonElement>(`[data-moment="${MOMENTS.length - 1}"]`)!.click();
    expect(epilogue.hidden).toBe(false);
    expect(host.querySelector('.nuit__moment')!.textContent).toContain('Le soleil se lève');
    expect(host.querySelector('[data-total="lines"]')!.textContent).not.toBe('0');
    unmount();
    expect(host.children).toHaveLength(0);
  });
});

describe('the first iPhone', () => {
  it('unlocks, opens every app, then tells what it changed', async () => {
    const { host, unmount } = await mount(exhibit('premier-iphone'));
    const visible = () =>
      host.querySelector<HTMLElement>('[data-view]:not([hidden])')!.dataset.view;
    expect(visible()).toBe('lock');
    host.querySelector<HTMLButtonElement>('.tactile__knob')!.click(); // keyboard-style click
    expect(visible()).toBe('home');
    for (const button of host.querySelectorAll<HTMLButtonElement>('[data-app]')) {
      button.click();
      expect(visible()).toBe(button.dataset.app);
      host.querySelector<HTMLButtonElement>('.tactile__home')!.click();
    }
    expect(host.querySelector('.tactile__progress')!.textContent).toContain('6 sur 6');
    expect(host.querySelector('.tactile__title')!.textContent).toBe('Le monde au bout des doigts');
    unmount();
    expect(host.children).toHaveLength(0);
  });
});

describe('CRISPR-Cas9', () => {
  it('cuts only at the target, from the keyboard', async () => {
    const { host, unmount } = await mount(exhibit('crispr-cas9'));
    const cas9 = host.querySelector<HTMLElement>('.crispr__cas9')!;
    const status = host.querySelector('.crispr__status')!;
    const press = (key: string) =>
      cas9.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    press('Enter');
    expect(status.textContent).toContain('ne reconnaît pas');
    for (let i = 0; i < 5; i++) press('ArrowRight');
    expect(cas9.getAttribute('aria-valuetext')).toContain('6 lettres sur 6');
    press('Enter');
    expect(status.textContent).toContain('Coupé');
    expect(host.querySelector('.crispr__after button')!.textContent).toBe('Niveau suivant');
    unmount();
    expect(host.children).toHaveLength(0);
  });
});

describe('the simpler memories', () => {
  it.each([
    ['vaccin-hpv', '[data-choice="1"]', '70 sur 100'],
    ['accord-de-paris', 'button', '1,5 °C'],
    ['alphago', '[data-game="3"]', 'Lee Sedol trouve'],
    ['james-webb', 'button', 'Kourou'],
  ])('%s answers its main control, and cleans up', async (id, selector, text) => {
    const { host, unmount } = await mount(exhibit(id));
    host.querySelector<HTMLButtonElement>(selector)!.click();
    expect(host.querySelector('.simple__status')!.textContent).toContain(text);
    unmount();
    expect(host.children).toHaveLength(0);
  });

  it('kepler-186f is found in the habitable zone', async () => {
    const { host, unmount } = await mount(exhibit('kepler-186f'));
    const orbit = host.querySelector<HTMLInputElement>('input')!;
    orbit.value = '250';
    orbit.dispatchEvent(new Event('input'));
    expect(host.querySelector('.simple__status')!.textContent).toContain('Kepler-186f');
    unmount();
  });

  it('chatgpt answers a question in the chat', async () => {
    const { host, unmount } = await mount(exhibit('chatgpt'));
    host.querySelector<HTMLButtonElement>('[data-prompt="2"]')!.click();
    expect(host.querySelector('.chat')!.textContent).toContain('Vérifiez');
    unmount();
  });
});

describe('every memory', () => {
  it.each(collection.map((e) => [e.year, e.id] as const))(
    '%i %s mounts, answers a first click, and cleans up',
    async (_, id) => {
      const { host, unmount } = await mount(exhibit(id));
      expect(host.children.length).toBeGreaterThan(0);
      host.querySelector<HTMLButtonElement>('button:not([disabled])')?.click();
      unmount();
      expect(host.children).toHaveLength(0);
    },
  );
});

describe('the planet repaired', () => {
  it('peaks around 2040, then the CO₂ goes down for the first time', async () => {
    const { ppm } = await import('../../src/exhibits/pacte-2046/index');
    expect(ppm(1958)).toBe(315);
    expect(ppm(2025)).toBeCloseTo(425, 0);
    expect(ppm(2046)).toBeLessThan(ppm(2040));
    expect(ppm(2040)).toBeGreaterThan(ppm(2030));
  });
});
