import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/**
 * « Le miroir d’or »: the telescope travelled folded. Pull it open yourself:
 * first the sunshield, then the two wings of the mirror. Each stage tells
 * what happened in space, from launch to the first images.
 */
export const STAGES = [
  {
    at: 0,
    text: '25 décembre 2021 : une Ariane 5 décolle de Kourou, en Guyane, le télescope replié dans sa coiffe. Faites glisser vers la droite pour le déplier.',
  },
  {
    at: 0.3,
    text: '4 janvier 2022 : le bouclier thermique, grand comme un court de tennis, est tendu. Il protège le télescope de la chaleur du Soleil.',
  },
  {
    at: 0.7,
    text: '8 janvier 2022 : les ailes du miroir s’ouvrent. Ses 18 segments d’or forment un miroir de 6,5 mètres.',
  },
  {
    at: 1,
    text: '24 janvier 2022 : arrivée au point L2, à 1,5 million de kilomètres. Le 12 juillet, premières images : des galaxies vieilles de plus de 13 milliards d’années.',
  },
];

function hexagons() {
  const r = 26;
  let out = '';
  for (let q = -2; q <= 2; q++)
    for (let s = -2; s <= 2; s++) {
      if (Math.abs(q + s) > 2 || (q === 0 && s === 0)) continue;
      const x = r * 1.55 * q;
      const y = r * 1.78 * (s + q / 2);
      const pts = Array.from({ length: 6 }, (_, k) => {
        const a = (Math.PI / 3) * k;
        return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      const wing = q <= -2 ? 'left' : q >= 2 ? 'right' : 'core';
      out += `<polygon class="webb__hex webb__hex--${wing}" points="${pts}"/>`;
    }
  return out;
}

const webb: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Le télescope James-Webb',
      `<svg class="webb" viewBox="0 0 400 320" tabindex="0" role="slider" aria-label="Déploiement du télescope" aria-valuemin="0" aria-valuemax="100">
        <rect width="400" height="320" fill="#050816"/>
        <g class="webb__shield">${[0, 1, 2, 3, 4].map((i) => `<path class="webb__layer" d="M60 ${250 + i * 6} L340 ${250 + i * 6} L370 ${262 + i * 6} L30 ${262 + i * 6} Z"/>`).join('')}</g>
        <g transform="translate(200 140)">${hexagons()}</g>
        <path d="M200 140 L200 60" stroke="#c9ccd2" stroke-width="3"/><circle cx="200" cy="60" r="7" fill="#e9e3d2"/>
      </svg>`,
      '<p>Trop grand pour une fusée, le télescope a voyagé plié comme un origami. Dépliez-le en faisant glisser le doigt ou la souris sur lui.</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.webb')!;
    let progress = 0;
    let stage_ = -1;
    const set = (v: number) => {
      progress = Math.max(progress, Math.min(1, v)); // it never folds back
      const shield = Math.min(1, progress / 0.3);
      const wings = Math.max(0, Math.min(1, (progress - 0.3) / 0.4));
      svg.style.setProperty('--shield', String(shield));
      svg.style.setProperty('--wings', String(wings));
      svg.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
      svg.classList.toggle('is-done', progress >= 1);
      const reached = STAGES.reduce((found, s, i) => (progress >= s.at ? i : found), 0);
      if (reached !== stage_) say(STAGES[(stage_ = reached)]!.text);
    };
    let startX = 0;
    let base = 0;
    svg.addEventListener('pointerdown', (e) => ((startX = e.clientX), (base = progress)));
    drag(svg, () => undefined);
    svg.addEventListener('pointermove', (e) => {
      if (e.buttons) set(base + (e.clientX - startX) / (svg.getBoundingClientRect().width * 0.8));
    });
    arrows(svg, (dx) => dx > 0 && set(progress + 0.1));
    set(0);
    return () => host.replaceChildren();
  },
};
export default webb;
