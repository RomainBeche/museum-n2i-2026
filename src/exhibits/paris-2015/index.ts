import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/**
 * « La planète entre nos mains »: warming since 1880, heading for 4 °C. Grab
 * the end of the curve and pull it down into the band the agreement set.
 */
// Chart space: x = 20 + (year - 1880) * 1.6, y = 200 - degrees * 40.
const PAST = 'M20 210 L100 206 L140 200 L180 198 L196 194 L220 186 L236 178 L236 160';
export const degreesAt = (y: number) => (200 - y) / 40;

const paris: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Paris, 12 décembre 2015',
      `<svg class="paris" viewBox="0 0 400 240" tabindex="0" role="slider" aria-label="Réchauffement en 2100" aria-valuemin="1" aria-valuemax="4.5">
        <rect width="400" height="240" fill="#0f1a2e"/>
        <rect class="paris__band" x="236" y="120" width="136" height="20"/>
        <g fill="#cdbfa3" font-size="11"><text x="378" y="44">4 °C</text><text x="378" y="124">2 °C</text><text x="378" y="144">1,5 °C</text><text x="20" y="232">1880</text><text x="220" y="232">2015</text><text x="350" y="232">2100</text></g>
        <path d="${PAST}" fill="none" stroke="#f3e9d2" stroke-width="3"/>
        <path class="paris__future" fill="none" stroke-width="3" stroke-dasharray="6 5"/>
        <circle class="paris__handle" r="11"/>
      </svg>`,
      '<p>Depuis 1880, la Terre s’est réchauffée d’environ 1 °C, et la courbe filait vers 4 °C en 2100. À la COP21, 195 délégations doivent la faire plier. Attrapez le bout de la courbe et tirez-la vers le bas.</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.paris')!;
    const future = root.querySelector('.paris__future')!;
    const handle = root.querySelector('.paris__handle')!;
    let y = 40;
    let adopted = false;
    const set = (v: number) => {
      if (adopted) return;
      y = Math.min(170, Math.max(30, v));
      future.setAttribute('d', `M236 160 C280 150 320 ${y + (160 - y) * 0.3} 372 ${y}`);
      handle.setAttribute('cx', '372');
      handle.setAttribute('cy', String(y));
      const deg = degreesAt(y);
      svg.setAttribute('aria-valuenow', deg.toFixed(1));
      svg.dataset.state = y >= 120 && y <= 140 ? 'ok' : 'off';
      say(
        y < 120
          ? `${deg.toFixed(1).replace('.', ',')} °C en 2100 : encore trop. Continuez.`
          : y > 140
            ? 'Moins de 1,5 °C ? Le réchauffement déjà engagé rend cela hors d’atteinte. Remontez un peu.'
            : `${deg.toFixed(1).replace('.', ',')} °C : relâchez pour adopter l’accord.`,
      );
    };
    const release = () => {
      if (adopted || y < 120 || y > 140) return;
      adopted = true;
      svg.dataset.state = 'adopted';
      say(
        'Coup de marteau : adopté ! Objectif : bien en dessous de 2 °C, en visant 1,5 °C. Les engagements pris depuis mènent encore vers près de 3 °C : le chemin reste à faire.',
      );
    };
    drag(svg, (p) => set(p.y * 240), release);
    arrows(svg, (_, dy) => set(y + dy * 6), release);
    set(y);
    return () => host.replaceChildren();
  },
};
export default paris;
