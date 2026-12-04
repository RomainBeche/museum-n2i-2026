import { afterEach, describe, expect, it, vi } from 'vitest';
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

describe('the lighter memories', () => {
  it('the whale answers only the same rhythm, whatever its tempo', async () => {
    const { ROUNDS, matches } = await import('../../src/exhibits/baleines-2033/index');
    const coda = ROUNDS[0].coda;
    expect(
      matches(
        coda.map((t) => 5 + t * 1.3),
        coda,
      ),
    ).toBe(true); // slower, same shape
    expect(matches([0, 0.5, 1, 1.5, 2], coda)).toBe(false); // even clicks
    expect(matches(coda.slice(1), coda)).toBe(false); // one click short
  });

  it('the chat answers typed questions by keyword', async () => {
    const { answer } = await import('../../src/exhibits/chatgpt-2022/index');
    expect(answer('Est-ce que je peux le croire ?')).toContain('Vérifiez');
    expect(answer('Combien d’utilisateurs ?')).toContain('100 millions');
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

describe('the first winter sleep', () => {
  it('stops the heart when too cold, starts again, then reaches the graft day', async () => {
    vi.useFakeTimers();
    const { host, unmount } = await mount(exhibit('sommeil-d-hiver'));
    const svg = host.querySelector('.hiver')!;
    const key = (type: string, k: string) =>
      svg.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true }));
    const status = () => host.querySelector('.simple__status')!.textContent;

    key('keydown', 'Enter');
    vi.advanceTimersByTime(300); // far too cold
    expect(status()).toContain('s’est arrêté');
    host.querySelector<HTMLButtonElement>('[data-reset]')!.click();

    key('keydown', 'Enter');
    vi.advanceTimersByTime(150); // 25 °C, in the safe zone
    key('keyup', 'Enter');
    expect(status()).toContain('Sommeil d’hiver atteint');
    const next = host.querySelector<HTMLButtonElement>('[data-day="1"]')!;
    while (!next.disabled) next.click();
    expect(status()).toContain('greffon');
    key('keydown', 'Enter');
    expect(status()).toContain('Greffe réussie');
    unmount();
    vi.useRealTimers();
  });
});
