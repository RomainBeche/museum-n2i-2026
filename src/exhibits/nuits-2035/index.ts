import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/**
 * « Le cinéma des nuits »: scrub through one night on its sleep graph. The
 * screen replays the dreams; somewhere, the headband flagged something for
 * the doctor. Find it.
 */
export const NIGHT = [
  {
    hour: '23 h',
    stage: 'Endormissement',
    depth: 1,
    dream: 'Des formes floues : la journée qui s’éteint.',
  },
  {
    hour: '0 h',
    stage: 'Sommeil profond',
    depth: 3,
    dream: 'Presque aucune image. Le corps récupère.',
  },
  {
    hour: '1 h',
    stage: 'Sommeil paradoxal',
    depth: 2,
    dream: 'Une maison d’enfance, un chien qui court dans l’herbe.',
  },
  {
    hour: '2 h',
    stage: 'Sommeil profond',
    depth: 3,
    dream: 'Le cerveau range les souvenirs de la veille.',
  },
  {
    hour: '3 h',
    stage: 'Sommeil paradoxal',
    depth: 2,
    dream: 'Une dispute, des bras qui s’agitent.',
    flag: true,
  },
  {
    hour: '4 h',
    stage: 'Sommeil léger',
    depth: 1,
    dream: 'Des fragments de conversation, sans visage.',
  },
  {
    hour: '5 h',
    stage: 'Sommeil paradoxal',
    depth: 2,
    dream: 'Le plus long rêve de la nuit : voler au-dessus de la mer.',
  },
  {
    hour: '6 h',
    stage: 'Réveil',
    depth: 0,
    dream: 'Fin de la séance. Le film est prêt à être revu.',
  },
];
const FLAG =
  'Alerte trouvée ! À 3 h, le dormeur bouge ses bras pendant le rêve, alors qu’en sommeil paradoxal le corps est normalement immobile. Ce trouble peut annoncer une maladie de Parkinson des années à l’avance. Repéré tôt, il se suit mieux.';
const W = 400 / NIGHT.length;

const nuits: ExhibitModule = {
  mount(host) {
    const graph = NIGHT.map(
      (n, i) => `${i ? 'L' : 'M'}${i * W} ${30 + n.depth * 25} H${(i + 1) * W}`,
    ).join(' ');
    const ticks = NIGHT.map(
      (n, i) => `<text x="${i * W + W / 2}" y="138" text-anchor="middle">${n.hour}</text>`,
    ).join('');
    const { root, say } = stage(
      host,
      'La nuit de M. Laurent, 58 ans',
      `<div class="nuits">
         <div class="nuits__screen"><p></p></div>
         <svg class="nuits__graph" viewBox="0 0 400 145" tabindex="0" role="slider" aria-label="Heure de la nuit" aria-valuemin="0" aria-valuemax="${NIGHT.length - 1}">
           <rect width="400" height="125" fill="#120f26"/>
           <path class="nuits__flag" d="M${4 * W} 0 h${W} v125 h-${W} Z"/>
           <path d="${graph}" fill="none" stroke="#a89ae8" stroke-width="3"/>
           <g fill="#cdbfa3" font-size="10">${ticks}</g>
           <line class="nuits__head" y1="0" y2="125"/>
         </svg>
       </div>`,
      '<p>Le bandeau a enregistré la nuit. Faites glisser le doigt ou la souris le long du graphique du sommeil pour revoir les rêves. Le médecin cherche une heure où quelque chose cloche.</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.nuits__graph')!;
    const head = root.querySelector('.nuits__head')!;
    const screen = root.querySelector<HTMLElement>('.nuits__screen')!;
    const caption = screen.querySelector('p')!;
    let hour = -1;
    let found = false;
    const set = (i: number) => {
      i = Math.min(NIGHT.length - 1, Math.max(0, i));
      if (i === hour) return;
      hour = i;
      const n = NIGHT[i]!;
      head.setAttribute('x1', String(i * W + W / 2));
      head.setAttribute('x2', String(i * W + W / 2));
      svg.setAttribute('aria-valuenow', String(i));
      svg.setAttribute('aria-valuetext', `${n.hour}, ${n.stage}`);
      screen.style.setProperty('--hue', String(200 + n.depth * 40));
      caption.textContent = `${n.hour} · ${n.stage} — ${n.dream}`;
      if (n.flag) {
        found = true;
        svg.classList.add('is-found');
        return say(FLAG);
      }
      if (found && i === 6)
        return say(
          'Bonus : ce rêve-là, il l’a partagé avec sa petite-fille. Mais le cinéma des nuits reste d’abord un outil médical.',
        );
      say(
        found ? 'Le reste de la nuit est normal.' : 'Rien d’anormal à cette heure-là. Continuez.',
      );
    };
    drag(svg, (p) => set(Math.floor(p.x * NIGHT.length)));
    arrows(svg, (dx) => set(hour + dx));
    set(0);
    return () => host.replaceChildren();
  },
};
export default nuits;
