import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/** « La planète entre nos mains »: 195 delegations adopt the agreement, one by one. */
const COUNTRIES = 195;

const paris: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const { root, say } = stage(
      host,
      'Paris, 12 décembre 2015',
      `<div class="paris__dots" role="img" aria-label="${COUNTRIES} points, un par délégation">${'<span></span>'.repeat(COUNTRIES)}</div>`,
      '<p>Au Bourget, la conférence COP21 touche à sa fin. Chaque point est une délégation.</p><div class="simple__buttons"><button class="button button--primary" type="button">Adopter l’accord</button></div>',
    );
    const dots = root.querySelectorAll('.paris__dots span');
    const button = root.querySelector<HTMLButtonElement>('button')!;
    let timer = 0;
    const done = () =>
      say(
        'Accord adopté par 195 délégations. Objectif : contenir le réchauffement bien en dessous de 2 °C, et viser 1,5 °C.',
      );
    button.addEventListener('click', () => {
      button.disabled = true;
      if (reducedMotion) {
        dots.forEach((d) => d.classList.add('is-on'));
        return done();
      }
      let lit = 0;
      timer = window.setInterval(() => {
        for (let i = 0; i < 5 && lit < COUNTRIES; i++) dots[lit++]!.classList.add('is-on');
        if (lit < COUNTRIES) return;
        clearInterval(timer);
        done();
      }, 40);
    });
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default paris;
