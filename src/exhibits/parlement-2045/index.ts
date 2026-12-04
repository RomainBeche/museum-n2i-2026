import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le parlement sans pouvoir », in two clear steps. 1: open the bills to see
 * what the AIs project for the next fifty years, then vote for one. 2: a
 * candidate makes three promises; guess whether each holds, the AIs answer.
 */
export const OPTIONS = [
  {
    label: 'Essence moins chère',
    pitch: 'Baisser de moitié les taxes sur l’essence.',
    scores: { climat: -30, sante: -10, budget: -20, emploi: 5 },
    verdict: 'Plus de voitures, plus d’émissions, et un trou dans le budget.',
  },
  {
    label: 'Trains de nuit gratuits',
    pitch: 'Relier toutes les grandes villes d’Europe, gratuitement.',
    scores: { climat: 25, sante: 10, budget: -15, emploi: 15 },
    verdict: 'Moins d’avions, des emplois de cheminots ; un coût élevé mais stable.',
  },
  {
    label: 'Rénover tous les logements',
    pitch: 'Isoler chaque logement du pays d’ici 2060.',
    scores: { climat: 35, sante: 20, budget: -25, emploi: 30 },
    verdict: 'Le meilleur bilan à long terme ; le plus cher au début.',
  },
];
const AXES = [
  ['climat', 'Climat'],
  ['sante', 'Santé'],
  ['budget', 'Budget'],
  ['emploi', 'Emploi'],
] as const;
export const PROMISES = [
  {
    text: 'Je baisserai tous les impôts et je doublerai les retraites.',
    holds: false,
    why: 'Intenable : il manquerait 140 milliards par an dès 2050.',
  },
  {
    text: 'Je ferai planter un milliard d’arbres en dix ans.',
    holds: true,
    why: 'Tenable, avec des essences adaptées au climat de 2060.',
  },
  {
    text: 'Il n’y aura plus aucun chômeur dans un an.',
    holds: false,
    why: 'Intenable : aucun scénario calculé n’y parvient en moins de huit ans.',
  },
];

const bars = (scores: Record<string, number>) =>
  AXES.map(([k, l]) => {
    const v = scores[k]!;
    return `<div class="parl__row"><span>${l}</span><i class="parl__track"><b class="${v < 0 ? 'is-negative' : ''}" style="--v:${Math.abs(v) / 40}"></b></i><em>${v > 0 ? '+' : ''}${v}</em></div>`;
  }).join('');

const parlement: ExhibitModule = {
  mount(host) {
    const laws = OPTIONS.map(
      (o, i) => `<article class="parl__law" data-law="${i}">
        <button class="parl__open" type="button" aria-expanded="false"><strong>${o.label}</strong><span>${o.pitch}</span><small>Voir le calcul des IA</small></button>
        <div class="parl__proj" hidden>${bars(o.scores)}<p>${o.verdict}</p><button class="button button--primary" type="button" data-vote="${i}">Voter pour cette loi</button></div>
      </article>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Assemblée des citoyens, 2045',
      `<div class="parl">
         <div class="parl__head">
           <div class="parl__chamber" aria-hidden="true">${[...Array(9).keys()].map((k) => `<i style="--k:${k}"></i>`).join('')}</div>
           <p class="parl__step"></p>
         </div>
         <div class="parl__laws">${laws}</div>
         <div class="parl__promise" hidden>
           <p class="parl__quote"></p>
           <div class="parl__verdicts"><button type="button" data-holds="1">Tenable</button><button type="button" data-holds="0">Intenable</button></div>
         </div>
       </div>`,
      '<p>Les IA ne votent pas : elles calculent ce que chaque choix donnerait dans cinquante ans. C’est vous qui décidez.</p>',
      true,
    );
    const chamber = root.querySelector('.parl__chamber')!;
    const step = root.querySelector('.parl__step')!;
    const lawsEl = root.querySelector<HTMLElement>('.parl__laws')!;
    const promise = root.querySelector<HTMLElement>('.parl__promise')!;
    const quote = root.querySelector('.parl__quote')!;
    const verdicts = root.querySelectorAll<HTMLButtonElement>('[data-holds]');
    let p = 0;
    let right = 0;
    let timer = 0;

    const think = () => {
      chamber.classList.remove('is-thinking');
      void chamber.getBoundingClientRect();
      chamber.classList.add('is-thinking');
    };
    const showPromise = () => {
      const current = PROMISES[p];
      verdicts.forEach((b) => ((b.disabled = !current), b.removeAttribute('data-result')));
      if (!current) {
        step.textContent = 'Fin de la séance';
        quote.textContent = `${right} promesse${right > 1 ? 's' : ''} sur ${PROMISES.length} bien jugée${right > 1 ? 's' : ''}.`;
        return say(
          'Depuis 2045, aucune promesse n’arrive aux élections sans avoir passé ce calcul.',
        );
      }
      step.textContent = `Étape 2 sur 2 · Promesse ${p + 1} sur ${PROMISES.length} : tenable ou intenable ?`;
      quote.textContent = `« ${current.text} »`;
    };

    onClick<HTMLButtonElement>(root, '.parl__open', (open) => {
      const law = open.closest<HTMLElement>('.parl__law')!;
      const proj = law.querySelector<HTMLElement>('.parl__proj')!;
      const show = proj.hidden === true;
      proj.hidden = !show;
      law.classList.toggle('is-open', show);
      open.setAttribute('aria-expanded', String(show));
      if (show) {
        think();
        say(
          `Calcul des IA pour « ${OPTIONS[Number(law.dataset.law)]!.label} ». Comparez avec les autres lois, puis votez.`,
        );
      }
    });
    onClick<HTMLButtonElement>(root, '[data-vote]', (b) => {
      const law = OPTIONS[Number(b.dataset.vote)]!;
      lawsEl.hidden = true;
      promise.hidden = false;
      say(
        `Loi adoptée : « ${law.label} ». Votre choix, en connaissance de cause. Un candidat prend maintenant la parole.`,
      );
      showPromise();
    });
    onClick<HTMLButtonElement>(root, '[data-holds]', (b) => {
      const current = PROMISES[p];
      if (!current || b.disabled) return;
      const ok = (b.dataset.holds === '1') === current.holds;
      if (ok) right++;
      think();
      verdicts.forEach((v) => {
        v.disabled = true;
        if ((v.dataset.holds === '1') === current.holds) v.dataset.result = 'right';
      });
      say(`${ok ? 'Bien vu.' : 'Raté.'} Les IA : ${current.why}`);
      p++;
      timer = window.setTimeout(showPromise, 2600);
    });
    step.textContent = 'Étape 1 sur 2 · Touchez une loi pour voir ce qu’en disent les IA';
    return () => (clearTimeout(timer), host.replaceChildren());
  },
};
export default parlement;
