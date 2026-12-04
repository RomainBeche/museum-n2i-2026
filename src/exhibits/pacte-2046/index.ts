import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « La planète réparée »: the CO₂ reading at Mauna Loa, year after year; the
 * run pauses at each milestone until the curve finally turns.
 */
export function ppm(year: number) {
  // Close to the measurements until 2025, then the curve flattens and turns down after 2040.
  if (year <= 2025) return 315 + (year - 1958) * 0.8 + ((year - 1958) / 67) ** 2 * 56;
  if (year <= 2040) return 425 + (year - 2025) * 2.2 - ((year - 2025) / 15) ** 2 * 16;
  return 442 - (year - 2040) * 0.6;
}
export const MILESTONES = [
  { year: 1958, text: 'Charles Keeling commence les mesures au sommet du Mauna Loa.' },
  { year: 1997, text: 'Protocole de Kyoto : premiers engagements, mais la courbe monte toujours.' },
  {
    year: 2015,
    text: 'Accord de Paris : 195 délégations s’engagent à rester bien en dessous de 2 °C.',
  },
  {
    year: 2030,
    text: 'Le charbon disparaît des réseaux électriques européens. La courbe ralentit.',
  },
  { year: 2040, text: 'Le pic. Pour la première fois, la courbe s’aplatit.' },
  {
    year: 2046,
    text: 'Le CO₂ baisse, pour la première fois depuis la révolution industrielle. La banquise se reforme. La promesse de Paris est tenue.',
  },
];

const pacte: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const { root, say } = stage(
      host,
      'Observatoire du Mauna Loa, Hawaï',
      '<div class="pacte"><p class="pacte__year">1958</p><p class="pacte__ppm"></p><div class="pacte__ice" aria-hidden="true"></div><p class="simple__note">Banquise d’été</p></div>',
      '<p>Depuis 1958, on mesure ici le CO₂ de l’air. La courbe n’a fait que monter. Lancez les relevés ; ils s’arrêtent à chaque étape marquante.</p><div class="simple__buttons"><button class="button button--primary" type="button" data-run>Lancer les relevés</button></div>',
    );
    const year = root.querySelector('.pacte__year')!;
    const value = root.querySelector('.pacte__ppm')!;
    const ice = root.querySelector<HTMLElement>('.pacte__ice')!;
    const run = root.querySelector<HTMLButtonElement>('[data-run]')!;
    let y = 1958;
    let next = 1;
    let timer = 0;
    const show = () => {
      year.textContent = String(y);
      value.textContent = `${ppm(y).toFixed(0)} ppm`;
      ice.style.setProperty(
        '--ice',
        String(y < 2040 ? 1 - (y - 1958) / 164 : 0.5 + (y - 2040) / 30),
      );
    };
    const pause = () => {
      clearInterval(timer);
      const m = MILESTONES[next]!;
      say(m.text);
      next++;
      run.disabled = next === MILESTONES.length;
      run.textContent = 'Continuer';
    };
    onClick(root, '[data-run]', () => {
      const target = MILESTONES[next]!.year;
      run.disabled = true;
      if (reducedMotion) return ((y = target), show(), pause());
      timer = window.setInterval(() => {
        y++;
        show();
        if (y === target) pause();
      }, 50);
    });
    show();
    say(MILESTONES[0]!.text);
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default pacte;
