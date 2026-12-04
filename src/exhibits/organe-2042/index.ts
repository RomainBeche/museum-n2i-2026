import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le doigt qui repousse »: pick what the patient lost, then rub the golden
 * outline to guide the cells; the organ grows back, week after week.
 */
export const CASES = {
  doigt: {
    label: 'un doigt',
    shape: 'M80 190 L80 60 Q80 30 100 30 Q120 30 120 60 L120 190 Z',
    weeks: [
      'Semaine 1 : un bourgeon de cellules se forme, comme chez la salamandre.',
      'Semaine 4 : l’os, les tendons et les nerfs se dessinent.',
      'Semaine 8 : le doigt est là, ongle et empreinte compris.',
    ],
  },
  foie: {
    label: 'un foie',
    shape: 'M30 120 Q40 50 120 50 Q180 55 175 100 Q160 150 90 170 Q35 175 30 120 Z',
    weeks: [
      'Semaine 1 : les cellules saines se divisent à toute vitesse.',
      'Semaine 3 : le foie a retrouvé la moitié de sa taille.',
      'Semaine 6 : il fonctionne normalement. Pas de greffe.',
    ],
  },
  rein: {
    label: 'un morceau de rein',
    shape: 'M100 30 Q160 30 160 110 Q160 185 100 185 Q60 185 70 140 Q90 110 70 80 Q60 30 100 30 Z',
    weeks: [
      'Semaine 2 : de nouveaux filtres, les néphrons, apparaissent.',
      'Semaine 5 : le rein filtre à 80 %.',
      'Semaine 9 : la dialyse s’arrête.',
    ],
  },
} as const;
type Case = keyof typeof CASES;

const organe: ExhibitModule = {
  mount(host) {
    const picks = Object.entries(CASES)
      .map(
        ([k, c], i) =>
          `<g class="organe__pick" data-case="${k}" transform="translate(${20 + i * 120} 10) scale(.4)"><rect width="200" height="220" rx="16"/><path d="${c.shape}"/></g>`,
      )
      .join('');
    const { root, say } = stage(
      host,
      'Repousser plutôt que greffer',
      `<svg class="organe" viewBox="0 0 360 330" tabindex="0" role="application" aria-label="Choisissez un organe, puis frottez sa silhouette, ou appuyez plusieurs fois sur Entrée.">
         <defs><clipPath id="organe-grow"><rect class="organe__grow" x="0" y="220" width="200" height="220"/></clipPath></defs>
         <g class="organe__picks">${picks}</g>
         <g class="organe__main" transform="translate(80 100)">
           <path class="organe__ghost" fill="none" stroke="#f6c96a" stroke-width="2" stroke-dasharray="5 5"/>
           <path class="organe__flesh" fill="#c68642" clip-path="url(#organe-grow)"/>
         </g>
       </svg>`,
      '<p>Une injection de cellules réveille un pouvoir que la salamandre n’a jamais perdu. Touchez ce que le patient a perdu, puis frottez la silhouette dorée pour guider la repousse.</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.organe')!;
    const grow = root.querySelector('.organe__grow')!;
    let chosen: Case | null = null;
    let progress = 0;
    let said = -1;
    const render = () => {
      grow.setAttribute('y', String(220 - 220 * (0.15 + 0.85 * progress)));
      if (!chosen) return;
      const weeks = CASES[chosen].weeks;
      const reached = Math.min(weeks.length - 1, Math.floor(progress * weeks.length));
      if (progress >= 1) {
        svg.classList.add('is-done');
        return say(`${weeks.at(-1)} Retour à la maison, guéri par son propre corps.`);
      }
      if (reached !== said) say(weeks[(said = reached)]!);
    };
    const choose = (k: Case) => {
      chosen = k;
      progress = 0;
      said = -1;
      svg.classList.remove('is-done');
      root
        .querySelectorAll<SVGGElement>('.organe__pick')
        .forEach((g) => g.classList.toggle('is-chosen', g.dataset.case === k));
      root.querySelector('.organe__ghost')!.setAttribute('d', CASES[k].shape);
      root.querySelector('.organe__flesh')!.setAttribute('d', CASES[k].shape);
      say(
        `Injection faite dans ${CASES[k].label}. Frottez la silhouette pour guider les cellules.`,
      );
      render();
    };
    const rub = (amount: number) => {
      if (!chosen || progress >= 1) return;
      progress = Math.min(1, progress + amount);
      render();
    };
    onClick<SVGGElement>(svg, '.organe__pick', (g) => choose(g.dataset.case as Case));
    let last: { x: number; y: number } | null = null;
    const main = root.querySelector('.organe__main')!;
    main.addEventListener('pointermove', (e) => {
      const p = { x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY };
      if (last && (e as PointerEvent).buttons) rub(Math.hypot(p.x - last.x, p.y - last.y) / 2500);
      last = p;
    });
    svg.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!chosen) choose('doigt');
      else rub(0.12);
    });
    return () => host.replaceChildren();
  },
};
export default organe;
