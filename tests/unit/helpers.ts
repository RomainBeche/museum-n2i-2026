import { collection } from '../../src/content/exhibits';
import type { Exhibit, ExhibitMedia } from '../../src/content/types';
import { createAppStore, type AppState } from '../../src/state/store';
import { createExhibitFlow, type ExhibitStage } from '../../src/ui/exhibitFlow';
import { createExhibitView } from '../../src/ui/ExhibitView';
import { vi } from 'vitest';

export function setupVisit(state: Partial<AppState> = {}, items: Exhibit[] = collection) {
  document.body.innerHTML = '';
  document.documentElement.className = '';
  const store = createAppStore({ reducedMotion: true, ...state });
  // eslint-disable-next-line prefer-const
  let flow: ReturnType<typeof createExhibitFlow>;
  const view = createExhibitView(store, () => void flow.close());
  flow = createExhibitFlow(store, view, items);
  const stage: ExhibitStage = {
    zoomIn: vi.fn(async () => {}),
    pause: vi.fn(),
    resume: vi.fn(),
    zoomOut: vi.fn(async () => {}),
  };
  const trigger = document.createElement('button');
  trigger.textContent = 'Entrer';
  document.body.append(trigger);
  return { store, view, flow, stage, trigger, dialog: view.element };
}

const media = (id: string) => collection.find((e) => e.id === id)!.media;
/** One exhibit per media type, since the shipped content only uses modules. */
export const samples: Exhibit[] = (
  [
    { type: 'image', src: 'tableau.svg', alt: 'Un tableau' },
    { type: 'video', src: 'film.webm', description: 'Un film sans son.' },
    { type: 'interactive', src: 'page.html', title: 'Une page interactive' },
    media('crispr-cas9'),
    media('premiere-nuit-de-l-info'),
  ] satisfies ExhibitMedia[]
).map((m, i) => ({ ...collection[i]!, media: m }));
export const byType = (type: string) => samples.find((e) => e.media.type === type)!;
