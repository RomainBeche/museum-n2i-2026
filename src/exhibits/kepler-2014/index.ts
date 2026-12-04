import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/** « Une autre Terre ? »: move a planet around a red dwarf to find where water stays liquid. */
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
      `<svg viewBox="0 0 400 220" role="img" aria-label="Une naine rouge, sa zone habitable et une planète">
        <rect width="400" height="220" fill="#07060c"/>
        <rect x="${ZONE.from}" width="${ZONE.to - ZONE.from}" height="220" fill="#8fe0a0" opacity=".14"/>
        <text x="${(ZONE.from + ZONE.to) / 2}" y="24" fill="#8fe0a0" font-size="12" text-anchor="middle">zone habitable</text>
        <circle cy="110" r="70" fill="#e0482a"/>
        <circle class="kepler__planet" cx="210" cy="110" r="10" fill="#4a8ac0"/>
      </svg>`,
      `<p>Kepler-186f tourne autour d’une naine rouge, plus petite et plus froide que le Soleil. Déplacez la planète pour trouver où l’eau peut rester liquide.</p>
       <input class="kepler__orbit" type="range" min="90" max="380" value="210" aria-label="Distance à l’étoile" style="width:100%;min-height:44px;accent-color:var(--gold)">`,
    );
    const planet = root.querySelector('.kepler__planet')!;
    const orbit = root.querySelector<HTMLInputElement>('.kepler__orbit')!;
    const render = () => {
      planet.setAttribute('cx', orbit.value);
      say(describeOrbit(Number(orbit.value)));
    };
    orbit.addEventListener('input', render);
    render();
    return () => host.replaceChildren();
  },
};
export default kepler;
