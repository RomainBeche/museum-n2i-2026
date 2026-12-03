import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/** « La lumière bleue »: switch on red, green and blue LEDs; white needs the blue. */
const LEDS = [
  { key: 'r', label: 'LED rouge (1962)' },
  { key: 'g', label: 'LED verte (années 1970)' },
  { key: 'b', label: 'LED bleue (1993)' },
] as const;

export function describeLight(on: { r: boolean; g: boolean; b: boolean }) {
  if (on.r && on.g && on.b)
    return 'Lumière blanche ! Sans la LED bleue, impossible d’éclairer une pièce avec des LED.';
  if (on.b)
    return 'Le bleu, cherché pendant trente ans. Aujourd’hui, une LED bleue couverte d’un luminophore jaune donne directement du blanc.';
  if (on.r && on.g)
    return 'Rouge et vert donnent du jaune : il manque toujours le bleu pour faire du blanc.';
  if (on.r || on.g) return 'Une seule couleur : assez pour un voyant, pas pour éclairer.';
  return 'La pièce est dans le noir.';
}

const led: ExhibitModule = {
  mount(host) {
    const buttons = LEDS.map(
      (l) =>
        `<button class="button button--ghost" type="button" data-led="${l.key}" aria-pressed="false">${l.label}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Une pièce dans le noir',
      '<div class="led__room" role="img" aria-label="Une pièce éclairée par les LED allumées"><svg viewBox="0 0 400 300" aria-hidden="true"><line x1="200" y1="0" x2="200" y2="80" stroke="#444" stroke-width="3"/><circle class="led__bulb" cx="200" cy="105" r="26"/></svg></div>',
      `<p>Allumez les LED une à une.</p><div class="simple__buttons">${buttons}</div>`,
    );
    const room = root.querySelector<HTMLElement>('.led__room')!;
    const on = { r: false, g: false, b: false };
    const render = () => {
      room.style.setProperty(
        '--light',
        `rgb(${on.r ? 255 : 0} ${on.g ? 255 : 0} ${on.b ? 255 : 0})`,
      );
      say(describeLight(on));
    };
    root.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-led]');
      if (!button) return;
      const key = button.dataset.led as keyof typeof on;
      on[key] = !on[key];
      button.setAttribute('aria-pressed', String(on[key]));
      render();
    });
    render();
    return () => host.replaceChildren();
  },
};
export default led;
