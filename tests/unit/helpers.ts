import { collection } from '../../src/content/exhibits';
import { createAppStore, type AppState } from '../../src/state/store';
import { createExhibitFlow, type ExhibitStage } from '../../src/ui/exhibitFlow';
import { createExhibitView } from '../../src/ui/ExhibitView';
import { vi } from 'vitest';

export function setupVisit(state: Partial<AppState> = {}) {
  document.body.innerHTML = '';
  document.documentElement.className = '';
  const store = createAppStore({ reducedMotion: true, ...state });
  // eslint-disable-next-line prefer-const
  let flow: ReturnType<typeof createExhibitFlow>;
  const view = createExhibitView(store, () => void flow.close());
  flow = createExhibitFlow(store, view, collection);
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

export const byType = (type: string) => collection.find((e) => e.media.type === type)!;
