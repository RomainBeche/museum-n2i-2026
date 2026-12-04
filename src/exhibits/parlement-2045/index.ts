import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le parlement sans pouvoir »: lay a bill on the table and the spheres light
 * up its fifty-year projections; the crowd decides. Then a candidate's
 * promises go on the table: send each one to « tenable » or « intenable ».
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
const AXES = [
  ['climat', 'Climat'],
  ['sante', 'Santé'],
  ['budget', 'Budget'],
  ['emploi', 'Emploi'],
] as const;
export const PROMISES = [
  {
    text: 'Baisser tous les impôts et doubler les retraites',
    holds: false,
    why: 'Intenable : il manquerait 140 milliards par an dès 2050.',
  },
  {
    text: 'Planter un milliard d’arbres en dix ans',
    holds: true,
    why: 'Tenable, avec des essences adaptées au climat de 2060.',
  },
  {
    text: 'Zéro chômage en un an',
    holds: false,
    why: 'Intenable : aucun scénario calculé n’y parvient en moins de huit ans.',
  },
];

const parlement: ExhibitModule = {
  mount(host) {
    const spheres = Array.from({ length: 9 }, (_, i) => {
      const a = (2 * Math.PI * i) / 9 - Math.PI / 2;
      return `<circle class="parlement__ai" cx="${(400 + Math.cos(a) * 250).toFixed(0)}" cy="${(170 + Math.sin(a) * 60).toFixed(0)}" r="10"/>`;
    }).join('');
    const cards = OPTIONS.map(
      (o, i) =>
        `<g class="parlement__card" data-option="${i}" transform="translate(${220 + i * 180} 160)"><rect x="-84" y="-22" width="168" height="44" rx="6"/><text y="4" text-anchor="middle">${o.label.replace('Baisser le prix de l’essence', 'Essence moins chère').replace('Rénover tous les logements', 'Rénover les logements')}</text></g>`,
    ).join('');
    const gauges = AXES.map(
      ([k, l], i) =>
        `<g transform="translate(${130 + i * 180} 270)"><text y="-14" text-anchor="middle">${l}</text><rect x="-60" y="-6" width="120" height="12" rx="6" class="parlement__track"/><rect class="parlement__bar" data-axis="${k}" y="-6" height="12" rx="6" x="0" width="0"/><text class="parlement__value" data-value="${k}" y="24" text-anchor="middle"></text></g>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Assemblée des citoyens, 2045',
      `<svg class="parlement" viewBox="0 0 800 400" tabindex="0" role="application" aria-label="La salle du parlement. Touchez une loi, puis la foule pour voter.">
        <rect width="800" height="400" fill="#07080f"/>
        <ellipse cx="400" cy="175" rx="270" ry="70" fill="#4a3828"/>
        ${spheres}
        <g class="parlement__cards">${cards}</g>
        <g class="parlement__promise" display="none"><rect x="220" y="146" width="360" height="56" rx="8"/><text x="400" y="179" text-anchor="middle"></text></g>
        <g class="parlement__sides" display="none"><g class="parlement__side" data-holds="1"><rect x="10" y="90" width="140" height="130" rx="12"/><text x="80" y="160" text-anchor="middle">Tenable</text></g><g class="parlement__side" data-holds="0"><rect x="650" y="90" width="140" height="130" rx="12"/><text x="720" y="160" text-anchor="middle">Intenable</text></g></g>
        <g class="parlement__gauges">${gauges}</g>
        <g class="parlement__crowd">${Array.from({ length: 26 }, (_, i) => `<circle cx="${20 + i * 30}" cy="380" r="14"/>`).join('')}<text x="400" y="352" text-anchor="middle" class="parlement__vote"></text></g>
      </svg>`,
      '<p>Les IA ne votent pas : elles chiffrent les conséquences à cinquante ans de chaque choix. Posez une loi sur la table pour voir leurs calculs, puis touchez la foule pour voter.</p>',
      true,
    );
    const svg = root.querySelector<SVGSVGElement>('.parlement')!;
    const vote = root.querySelector('.parlement__vote')!;
    const promise = root.querySelector<SVGGElement>('.parlement__promise')!;
    const sides = root.querySelector<SVGGElement>('.parlement__sides')!;
    let chosen = -1;
    let phase: 'law' | 'promise' | 'done' = 'law';
    let p = 0;
    let right = 0;

    const pick = (i: number) => {
      if (phase !== 'law') return;
      chosen = i;
      const option = OPTIONS[i]!;
      root
        .querySelectorAll<SVGGElement>('.parlement__card')
        .forEach((g) => g.classList.toggle('is-chosen', g.dataset.option === String(i)));
      svg.classList.add('is-computing');
      for (const [axis] of AXES) {
        const v = option.scores[axis];
        const bar = root.querySelector(`[data-axis="${axis}"]`)!;
        bar.setAttribute('x', String(v < 0 ? (v / 50) * 60 : 0));
        bar.setAttribute('width', String((Math.abs(v) / 50) * 60));
        bar.classList.toggle('is-negative', v < 0);
        root.querySelector(`[data-value="${axis}"]`)!.textContent = `${v > 0 ? '+' : ''}${v}`;
      }
      vote.textContent = 'Touchez la foule pour voter';
      say(`Projection pour « ${option.label} » : comparez, ou posez une autre loi.`);
    };
    const showPromise = () => {
      const current = PROMISES[p];
      if (!current) {
        phase = 'done';
        promise.setAttribute('display', 'none');
        sides.setAttribute('display', 'none');
        return say(
          `Promesses jugées : ${right} sur ${PROMISES.length}. Depuis 2045, aucune promesse n’arrive aux élections sans passer ce calcul.`,
        );
      }
      promise.querySelector('text')!.textContent = `« ${current.text} »`;
    };
    const castVote = () => {
      if (phase !== 'law' || chosen < 0) return;
      phase = 'promise';
      vote.textContent = `Adopté : ${OPTIONS[chosen]!.label}`;
      root.querySelector('.parlement__cards')!.setAttribute('display', 'none');
      promise.removeAttribute('display');
      sides.removeAttribute('display');
      say(
        'Votre choix, en connaissance de cause. Deuxième épreuve : un candidat fait trois promesses. Envoyez chacune du côté « tenable » ou « intenable ».',
      );
      showPromise();
    };
    const judge = (holds: boolean) => {
      const current = PROMISES[p];
      if (phase !== 'promise' || !current) return;
      const ok = holds === current.holds;
      if (ok) right++;
      say(`${ok ? 'Juste.' : 'Raté.'} ${current.why}`);
      p++;
      setTimeout(showPromise, 1800);
    };
    onClick<SVGGElement>(svg, '.parlement__card', (g) => pick(Number(g.dataset.option)));
    onClick(svg, '.parlement__crowd', castVote);
    onClick<SVGGElement>(svg, '.parlement__side', (g) => judge(g.dataset.holds === '1'));
    svg.addEventListener('keydown', (e) => {
      const key = e.key;
      if (phase === 'law' && ['1', '2', '3'].includes(key)) pick(Number(key) - 1);
      else if (phase === 'law' && key === 'Enter') castVote();
      else if (phase === 'promise' && key === 'ArrowLeft') judge(true);
      else if (phase === 'promise' && key === 'ArrowRight') judge(false);
      else return;
      e.preventDefault();
    });
    svg.setAttribute(
      'aria-label',
      'La salle du parlement. Touches 1, 2, 3 pour poser une loi, Entrée pour voter ; flèche gauche « tenable », droite « intenable ».',
    );
    return () => host.replaceChildren();
  },
};
export default parlement;
