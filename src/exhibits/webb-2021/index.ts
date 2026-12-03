import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/** « Le miroir d’or »: follow the telescope's unfolding, step by step. */
export const STEPS = [
  '25 décembre 2021 : une fusée Ariane 5 décolle de Kourou, en Guyane, le télescope replié dans sa coiffe. Vingt ans de travail tiennent dans ce lancement.',
  '4 janvier 2022 : le bouclier thermique, grand comme un court de tennis, est tendu. Il protège le télescope de la chaleur du Soleil.',
  '8 janvier 2022 : les ailes du miroir s’ouvrent. Ses 18 segments d’or forment un miroir de 6,5 mètres.',
  '24 janvier 2022 : arrivée au point L2, à 1,5 million de kilomètres de la Terre.',
  '12 juillet 2022 : premières images. Des galaxies vieilles de plus de 13 milliards d’années apparaissent.',
];

function hexagons() {
  const r = 30;
  let out = '';
  for (let q = -2; q <= 2; q++)
    for (let s = -2; s <= 2; s++) {
      if (Math.abs(q + s) > 2 || (q === 0 && s === 0)) continue;
      const x = 200 + r * 1.55 * q;
      const y = 150 + r * 1.78 * (s + q / 2);
      const pts = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k;
        return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      out += `<polygon points="${pts}"/>`;
    }
  return out;
}

const webb: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Le télescope James-Webb',
      `<svg class="webb" viewBox="0 0 400 300" role="img" aria-label="Le miroir aux 18 segments hexagonaux">${hexagons()}</svg>`,
      '<p>Trop grand pour une fusée, le télescope a voyagé plié comme un origami.</p><div class="simple__buttons"><button class="button button--primary" type="button">Lancer</button></div>',
    );
    const mirror = root.querySelector('.webb')!;
    const button = root.querySelector<HTMLButtonElement>('button')!;
    let step = 0;
    button.addEventListener('click', () => {
      say(STEPS[step]!);
      if (step === 2) mirror.classList.add('is-unfolded');
      step++;
      button.textContent = 'Étape suivante';
      if (step === STEPS.length) button.disabled = true;
    });
    return () => host.replaceChildren();
  },
};
export default webb;
