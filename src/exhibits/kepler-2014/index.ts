import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/** « Une autre Terre ? »: drag the planet away from its red dwarf to find where water stays liquid. */
const ZONE = { from: 150, to: 265 };
export const KEPLER_186F = 250;

export function describeOrbit(x: number) {
  if (Math.abs(x - KEPLER_186F) <= 10)
    return 'Vous êtes sur l’orbite de Kepler-186f ! Au bord extérieur de la zone habitable, elle fait le tour de son étoile en 130 jours.';
  if (x < ZONE.from) return 'Trop près de l’étoile : l’eau s’évapore.';
  if (x > ZONE.to) return 'Trop loin : l’eau gèle.';
  return 'Zone habitable : ni trop chaud, ni trop froid, l’eau pourrait rester liquide.';
}

const kepler: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'À 500 années-lumière',
      `<svg class="kepler" viewBox="0 0 400 220" tabindex="0" role="slider" aria-label="Distance de la planète à son étoile" aria-valuemin="90" aria-valuemax="380">
        <rect width="400" height="220" fill="#07060c"/>
        <rect class="kepler__zone" x="${ZONE.from}" width="${ZONE.to - ZONE.from}" height="220"/>
        <text x="${(ZONE.from + ZONE.to) / 2}" y="22" fill="#8fe0a0" font-size="12" text-anchor="middle">zone habitable</text>
        <circle cy="110" r="70" fill="#e0482a"/><circle cy="110" r="90" fill="#e0482a" opacity=".15"/>
        <g class="kepler__planet"><circle r="22" fill="none" stroke="#f3e9d2" stroke-dasharray="3 4" opacity=".5"/><circle class="kepler__ball" r="11"/></g>
      </svg>`,
      '<p>Kepler-186f tourne autour d’une naine rouge, plus petite et plus froide que le Soleil. Attrapez la planète et déplacez-la : où l’eau peut-elle rester liquide ?</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.kepler')!;
    const planet = root.querySelector<SVGGElement>('.kepler__planet')!;
    let x = 110;
    const set = (v: number) => {
      x = Math.round(Math.min(380, Math.max(90, v)));
      planet.setAttribute('transform', `translate(${x} 110)`);
      svg.setAttribute('aria-valuenow', String(x));
      svg.dataset.state = x < ZONE.from ? 'hot' : x > ZONE.to ? 'cold' : 'ok';
      say(describeOrbit(x));
    };
    drag(svg, (p) => set(p.x * 400));
    arrows(svg, (dx) => set(x + dx * 10));
    set(x);
    return () => host.replaceChildren();
  },
};
export default kepler;
