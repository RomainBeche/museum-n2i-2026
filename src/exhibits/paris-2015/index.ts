import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/**
 * « La planète entre nos mains »: warming since 1880 and where it was heading;
 * one strike of the gavel bends the curve toward the agreement's goals.
 */
// Chart space: x = 20 + (year - 1880) * 1.6, y = 200 - degrees * 40.
const PAST = 'M20 210 L100 206 L140 200 L180 198 L196 194 L220 186 L236 178 L236 160';
const BEFORE = 'M236 160 C270 140 300 100 372 40';
const GOAL = 'M236 160 C270 140 300 128 372 132';

const paris: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Paris, 12 décembre 2015',
      `<svg class="paris" viewBox="0 0 400 240" role="img" aria-label="Le réchauffement depuis 1880, et deux trajectoires jusqu’en 2100">
        <rect width="400" height="240" fill="#0f1a2e"/>
        <rect class="paris__band" x="20" y="120" width="352" height="20" fill="#8fe0a0" opacity="0"/>
        <g fill="#cdbfa3" font-size="11"><text x="378" y="44">4 °C</text><text x="378" y="124">2 °C</text><text x="378" y="144">1,5 °C</text><text x="20" y="232">1880</text><text x="220" y="232">2015</text><text x="350" y="232">2100</text></g>
        <path d="${PAST}" fill="none" stroke="#f3e9d2" stroke-width="3"/>
        <path class="paris__before" d="${BEFORE}" fill="none" stroke="#e0482a" stroke-width="3" stroke-dasharray="6 5"/>
        <path class="paris__goal" d="${GOAL}" fill="none" stroke="#8fe0a0" stroke-width="3" opacity="0"/>
      </svg>`,
      '<p>Depuis 1880, la Terre s’est réchauffée d’environ 1 °C. Sans action, la courbe filait vers 4 °C en 2100. À la COP21, 195 délégations doivent se mettre d’accord. Le président de la conférence lève son marteau.</p><div class="simple__buttons"><button class="button button--primary" type="button">Frapper le marteau</button></div>',
    );
    const svg = root.querySelector('.paris')!;
    const button = root.querySelector<HTMLButtonElement>('button')!;
    button.addEventListener('click', () => {
      button.disabled = true;
      svg.classList.add('is-adopted');
      say(
        'Adopté ! Objectif : rester bien en dessous de 2 °C, et viser 1,5 °C. Les engagements pris depuis mènent encore vers près de 3 °C : le chemin reste à faire.',
      );
    });
    return () => host.replaceChildren();
  },
};
export default paris;
