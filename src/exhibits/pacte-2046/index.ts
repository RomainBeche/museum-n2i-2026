import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/**
 * « La planète réparée »: drag through the years on the Mauna Loa curve. The
 * sea ice under the bear shrinks with the CO₂, then grows back once the curve
 * finally turns down.
 */
export function ppm(year: number) {
  // Close to the measurements until 2025, then the curve flattens and turns down after 2040.
  if (year <= 2025) return 315 + (year - 1958) * 0.8 + ((year - 1958) / 67) ** 2 * 56;
  if (year <= 2040) return 425 + (year - 2025) * 2.2 - ((year - 2025) / 15) ** 2 * 16;
  return 442 - (year - 2040) * 0.6;
}
/** Summer sea ice, relative to 1958. */
export const ice = (year: number) =>
  year <= 2040 ? 1 - ((year - 1958) / 82) * 0.6 : 0.4 + ((year - 2040) / 6) * 0.2;
export const MILESTONES = [
  {
    year: 1958,
    text: '1958 : Charles Keeling commence les mesures au sommet du Mauna Loa. Faites glisser le temps vers la droite.',
  },
  {
    year: 1997,
    text: '1997 : protocole de Kyoto, premiers engagements. Mais la courbe monte toujours.',
  },
  {
    year: 2015,
    text: '2015 : Accord de Paris. 195 délégations s’engagent à rester bien en dessous de 2 °C.',
  },
  {
    year: 2030,
    text: '2030 : le charbon disparaît des réseaux électriques européens. La courbe ralentit.',
  },
  { year: 2040, text: '2040 : le pic. Pour la première fois, la courbe s’aplatit.' },
  {
    year: 2046,
    text: '2046 : le CO₂ baisse, pour la première fois depuis la révolution industrielle. La banquise se reforme sous les pattes de l’ours. La promesse de Paris est tenue.',
  },
];
const X = (year: number) => 20 + ((year - 1958) / 88) * 360;
const Y = (v: number) => 310 - ((v - 300) / 160) * 100;
// An irregular floe: a ring of points with a fixed jitter.
const FLOE = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * 2 * Math.PI;
  const r = 1 + 0.18 * Math.sin(i * 2.7) + 0.1 * Math.cos(i * 5.3);
  return `${(Math.cos(a) * 150 * r).toFixed(1)},${(Math.sin(a) * 52 * r).toFixed(1)}`;
}).join(' ');

const pacte: ExhibitModule = {
  mount(host) {
    const curve = Array.from(
      { length: 89 },
      (_, i) => `${i ? 'L' : 'M'}${X(1958 + i).toFixed(1)} ${Y(ppm(1958 + i)).toFixed(1)}`,
    ).join(' ');
    const marks = MILESTONES.map(
      (m) =>
        `<circle class="pacte__mark" data-year="${m.year}" cx="${X(m.year).toFixed(1)}" cy="${Y(ppm(m.year)).toFixed(1)}" r="4"/>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Observatoire du Mauna Loa, Hawaï',
      `<svg class="pacte" viewBox="0 0 400 330" tabindex="0" role="slider" aria-label="Année" aria-valuemin="1958" aria-valuemax="2046">
        <rect width="400" height="200" fill="#1f4f7a"/><rect width="400" height="70" fill="#8fc4f0"/>
        <polygon class="pacte__floe" points="${FLOE}"/>
        <g class="pacte__bear" transform="translate(200 128)"><ellipse rx="34" ry="15"/><ellipse cx="32" cy="-7" rx="13" ry="10"/><circle cx="40" cy="-10" r="2" fill="#1a1a1a"/><circle cx="45" cy="-5" r="2" fill="#1a1a1a"/><rect x="-28" y="8" width="9" height="16" rx="4"/><rect x="-12" y="8" width="9" height="16" rx="4"/><rect x="8" y="8" width="9" height="16" rx="4"/><rect x="22" y="6" width="9" height="16" rx="4"/></g>
        <text class="pacte__readout" x="16" y="30"></text>
        <rect y="200" width="400" height="130" fill="#0f1a2e"/>
        <path d="${curve}" fill="none" stroke="#f3e9d2" stroke-width="2.5"/>
        ${marks}
        <line class="pacte__head" y1="205" y2="325"/>
        <text x="20" y="326" class="pacte__axis">1958</text><text x="380" y="326" text-anchor="end" class="pacte__axis">2046</text>
      </svg>`,
      '<p>Depuis 1958, on mesure ici le CO₂ de l’air. La courbe n’a fait que monter, et la banquise a fondu. Faites glisser le temps sur la courbe, et regardez la glace sous l’ours.</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.pacte')!;
    const floe = root.querySelector('.pacte__floe')!;
    const head = root.querySelector('.pacte__head')!;
    const readout = root.querySelector('.pacte__readout')!;
    let year = 1958;
    let shown = -1;
    const set = (y: number) => {
      year = Math.round(Math.min(2046, Math.max(1958, y)));
      floe.setAttribute('transform', `translate(200 150) scale(${ice(year).toFixed(3)})`);
      head.setAttribute('x1', X(year).toFixed(1));
      head.setAttribute('x2', X(year).toFixed(1));
      readout.textContent = `${year} · ${ppm(year).toFixed(0)} ppm de CO₂`;
      svg.setAttribute('aria-valuenow', String(year));
      root
        .querySelectorAll<SVGCircleElement>('.pacte__mark')
        .forEach((m) => m.classList.toggle('is-passed', Number(m.dataset.year) <= year));
      const reached = MILESTONES.reduce((found, m, i) => (m.year <= year ? i : found), 0);
      if (reached !== shown) say(MILESTONES[(shown = reached)]!.text);
      svg.classList.toggle('is-repaired', year === 2046);
    };
    drag(svg, (p) => set(1958 + ((p.x * 400 - 20) / 360) * 88));
    arrows(svg, (dx) => set(year + dx * 4));
    set(1958);
    return () => host.replaceChildren();
  },
};
export default pacte;
