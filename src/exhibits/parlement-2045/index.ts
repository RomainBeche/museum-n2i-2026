import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le parlement sans pouvoir »: the AIs project fifty years, the people
 * decide. Two rounds: vote on a law, then test electoral promises.
 */
export const OPTIONS = [
  {
    label: 'Baisser le prix de l’essence',
    scores: { climat: -30, sante: -10, budget: -20, emploi: 5 },
  },
  { label: 'Trains de nuit gratuits', scores: { climat: 25, sante: 10, budget: -15, emploi: 15 } },
  {
    label: 'Rénover tous les logements',
    scores: { climat: 35, sante: 20, budget: -25, emploi: 30 },
  },
];
const AXES = {
  climat: 'Climat',
  sante: 'Santé',
  budget: 'Budget public',
  emploi: 'Emploi',
} as const;
export const PROMISES = [
  {
    text: '« Baisser tous les impôts et doubler les retraites. »',
    holds: false,
    why: 'Intenable : il manquerait 140 milliards par an dès 2050.',
  },
  {
    text: '« Planter un milliard d’arbres en dix ans. »',
    holds: true,
    why: 'Tenable, à condition de choisir des essences adaptées au climat de 2060.',
  },
  {
    text: '« Zéro chômage en un an. »',
    holds: false,
    why: 'Intenable : aucun scénario calculé n’y parvient en moins de huit ans.',
  },
];

const parlement: ExhibitModule = {
  mount(host) {
    const options = OPTIONS.map(
      (o, i) =>
        `<button class="button button--ghost" type="button" data-option="${i}" aria-pressed="false">${o.label}</button>`,
    ).join('');
    const bars = Object.entries(AXES)
      .map(
        ([k, l]) => `<div class="parlement__axis"><span>${l}</span><i data-axis="${k}"></i></div>`,
      )
      .join('');
    const { root, say } = stage(
      host,
      'Assemblée des citoyens, 2045',
      `<div class="parlement"><p class="simple__note parlement__title">Loi n° 2045-118 · Conséquences estimées à 50 ans</p>${bars}</div>`,
      `<p class="parlement__intro">Les IA ne votent pas. Elles chiffrent chaque choix ; c’est vous qui décidez. Comparez les trois propositions, puis votez.</p>
       <div class="simple__buttons" data-round>${options}</div>
       <div class="simple__buttons"><button class="button button--primary" type="button" data-vote disabled>Voter</button></div>`,
    );
    const round = root.querySelector<HTMLElement>('[data-round]')!;
    const vote = root.querySelector<HTMLButtonElement>('[data-vote]')!;
    const intro = root.querySelector('.parlement__intro')!;
    let chosen = -1;
    let promise = 0;
    let right = 0;
    const askPromise = () => {
      const p = PROMISES[promise];
      if (!p) return;
      intro.textContent = `Deuxième épreuve : un candidat promet ${p.text} Tenable ?`;
      round.innerHTML =
        '<button class="button button--ghost" type="button" data-holds="1">Tenable</button><button class="button button--ghost" type="button" data-holds="0">Intenable</button>';
    };
    onClick(root, '[data-option]', (button) => {
      chosen = Number(button.dataset.option);
      const option = OPTIONS[chosen]!;
      round
        .querySelectorAll('[data-option]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      for (const [axis, value] of Object.entries(option.scores)) {
        const bar = root.querySelector<HTMLElement>(`[data-axis="${axis}"]`)!;
        bar.style.setProperty('--width', `${Math.abs(value) * 2}%`);
        bar.classList.toggle('is-negative', value < 0);
        bar.textContent = `${value > 0 ? '+' : ''}${value}`;
      }
      vote.disabled = false;
      say(`Projection pour « ${option.label} » affichée.`);
    });
    onClick(root, '[data-vote]', () => {
      vote.hidden = true;
      say(
        `Vote enregistré : « ${OPTIONS[chosen]!.label} ». Votre choix, en connaissance de cause.`,
      );
      askPromise();
    });
    onClick(root, '[data-holds]', (button) => {
      const p = PROMISES[promise]!;
      const ok = (button.dataset.holds === '1') === p.holds;
      if (ok) right++;
      say(`${ok ? 'Juste.' : 'Raté.'} ${p.why}`);
      promise++;
      if (PROMISES[promise]) askPromise();
      else {
        round.replaceChildren();
        intro.textContent = `Promesses jugées : ${right} sur ${PROMISES.length}. Depuis 2045, aucune promesse n’arrive aux élections sans passer ce calcul.`;
      }
    });
    return () => host.replaceChildren();
  },
};
export default parlement;
