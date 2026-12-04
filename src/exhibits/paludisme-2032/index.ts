import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Les écoles se remplissent »: touch a village on the map and the drone flies
 * the vaccine there; the classroom below fills as the fever recedes.
 */
const SEATS = 32;
export const HUB = { x: 50, y: 52 };
export const VILLAGES = [
  {
    name: 'Kalaba',
    x: 16,
    y: 26,
    text: 'Plus de route depuis les pluies : le drone livre en vingt minutes.',
  },
  {
    name: 'Niamey-Fleuve',
    x: 40,
    y: 82,
    text: 'Les doses descendent aussi le fleuve, en pirogue, dans une glacière solaire.',
  },
  {
    name: 'Bandé',
    x: 80,
    y: 22,
    text: 'Une infirmière fait ensuite la tournée des hameaux, carnet de vaccination à la main.',
  },
  {
    name: 'Sorou',
    x: 18,
    y: 70,
    text: 'Les parents viennent au dispensaire : la dose est gratuite.',
  },
  { name: 'Tengo', x: 84, y: 74, text: 'Le dernier village de la vallée.' },
];
export const present = (vaccinated: number) =>
  Math.round(SEATS * (0.7 + 0.3 * (vaccinated / VILLAGES.length)));

const paludisme: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const pins = VILLAGES.map(
      (v, i) =>
        `<g class="paludisme__village" data-village="${i}" transform="translate(${v.x * 4} ${v.y * 2})"><path d="M-10 6 L0 -10 L10 6 Z"/><text y="22" text-anchor="middle">${v.name}</text></g>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Une vallée, saison des pluies',
      `<div class="paludisme">
         <svg class="paludisme__map" viewBox="0 0 400 200" tabindex="0" role="application" aria-label="Carte de la vallée. Touchez un village, ou appuyez sur Entrée, pour y envoyer le drone.">
           <rect width="400" height="200" fill="#4f7a3a"/><path d="M0 150 C100 120 160 190 260 150 S380 120 400 140" stroke="#5aa0c8" stroke-width="14" fill="none"/>
           <rect x="${HUB.x * 4 - 14}" y="${HUB.y * 2 - 10}" width="28" height="20" fill="#f4f1ea"/><path d="M${HUB.x * 4 - 4} ${HUB.y * 2} h8 M${HUB.x * 4} ${HUB.y * 2 - 4} v8" stroke="#d65a4a" stroke-width="3"/>
           ${pins}
           <g class="paludisme__drone" transform="translate(${HUB.x * 4} ${HUB.y * 2})"><path d="M-12 -4 h24 M-12 4 h24 M-6 -4 v8 M6 -4 v8" stroke="#1a1408" stroke-width="2"/><rect x="-5" y="-3" width="10" height="6" fill="#f2c36b"/></g>
         </svg>
         <div class="paludisme__class" role="img">${'<span></span>'.repeat(SEATS)}</div>
       </div>`,
      '<p>En saison des pluies, la fièvre vidait les écoles. Touchez un village sur la carte pour y envoyer le drone et ses vaccins.</p>',
    );
    const map = root.querySelector<SVGSVGElement>('.paludisme__map')!;
    const drone = root.querySelector<SVGGElement>('.paludisme__drone')!;
    const seats = root.querySelectorAll('.paludisme__class span');
    const room = root.querySelector('.paludisme__class')!;
    const done = new Set<number>();
    let flying = false;
    const render = () => {
      const here = present(done.size);
      seats.forEach((s, i) => s.classList.toggle('is-here', i < here));
      room.setAttribute('aria-label', `${here} élèves présents sur ${SEATS}`);
    };
    const deliver = (i: number) => {
      const v = VILLAGES[i]!;
      if (done.has(i) || flying) return;
      flying = true;
      drone.style.transitionDuration = reducedMotion ? '0s' : '1.2s';
      drone.setAttribute('transform', `translate(${v.x * 4} ${v.y * 2})`);
      setTimeout(
        () => {
          flying = false;
          done.add(i);
          root.querySelector(`[data-village="${i}"]`)!.classList.add('is-done');
          render();
          say(
            done.size < VILLAGES.length
              ? `${v.name}, vacciné. ${v.text}`
              : `${v.name}, vacciné. Toute la classe est là : plus aucun enfant ne manque l’école à cause du paludisme.`,
          );
          drone.setAttribute('transform', `translate(${HUB.x * 4} ${HUB.y * 2})`);
        },
        reducedMotion ? 0 : 1250,
      );
    };
    onClick(map, '[data-village]', (g) => deliver(Number(g.getAttribute('data-village'))));
    map.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const next = VILLAGES.findIndex((_, i) => !done.has(i));
      if (next >= 0) deliver(next);
    });
    render();
    return () => host.replaceChildren();
  },
};
export default paludisme;
