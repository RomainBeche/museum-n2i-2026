import type { ExhibitModule } from '../../content/types';
import { onClick, press, stage } from '../simple';

/** « Le doigt qui repousse »: pick what was lost, then follow the weeks of regrowth. */
export const CASES = {
  doigt: {
    label: 'Un doigt',
    shape: 'M80 190 L80 60 Q80 30 100 30 Q120 30 120 60 L120 190 Z',
    weeks: [
      'Jour 0 : injection au bout du doigt coupé.',
      'Semaine 2 : un bourgeon de cellules se forme, comme chez la salamandre.',
      'Semaine 4 : l’os, les tendons et les nerfs se dessinent.',
      'Semaine 8 : le doigt est là, ongle et empreinte compris.',
    ],
  },
  foie: {
    label: 'Un foie',
    shape: 'M30 120 Q40 50 120 50 Q180 55 175 100 Q160 150 90 170 Q35 175 30 120 Z',
    weeks: [
      'Jour 0 : injection dans le foie détruit aux deux tiers.',
      'Semaine 1 : les cellules saines se divisent à toute vitesse.',
      'Semaine 3 : le foie a retrouvé la moitié de sa taille.',
      'Semaine 6 : il fonctionne normalement. Pas de greffe.',
    ],
  },
  rein: {
    label: 'Un morceau de rein',
    shape: 'M100 30 Q160 30 160 110 Q160 185 100 185 Q60 185 70 140 Q90 110 70 80 Q60 30 100 30 Z',
    weeks: [
      'Jour 0 : injection dans le rein abîmé.',
      'Semaine 2 : de nouveaux filtres, les néphrons, apparaissent.',
      'Semaine 5 : le rein filtre à 80 %.',
      'Semaine 9 : la dialyse s’arrête.',
    ],
  },
} as const;
type Case = keyof typeof CASES;

const organe: ExhibitModule = {
  mount(host) {
    const choices = Object.entries(CASES)
      .map(
        ([k, c]) =>
          `<button class="button button--ghost" type="button" data-case="${k}" aria-pressed="false">${c.label}</button>`,
      )
      .join('');
    const { root, say } = stage(
      host,
      'Repousser plutôt que greffer',
      `<svg class="organe" viewBox="0 0 200 220" role="img" aria-label="L’organe qui se reforme">
         <defs><clipPath id="organe-grow"><rect class="organe__grow" x="0" y="220" width="200" height="220"/></clipPath></defs>
         <path class="organe__ghost" fill="none" stroke="#f6c96a" stroke-width="2" stroke-dasharray="5 5"/>
         <path class="organe__flesh" fill="#c68642" clip-path="url(#organe-grow)"/>
       </svg>`,
      `<p>Une injection de cellules réveille un pouvoir que la salamandre n’a jamais perdu. Qu’a perdu le patient ?</p>
       <div class="simple__buttons">${choices}</div>
       <div class="simple__buttons"><button class="button button--primary" type="button" data-next disabled>Semaine suivante</button></div>`,
    );
    const buttons = root.querySelectorAll<HTMLButtonElement>('[data-case]');
    const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
    const grow = root.querySelector('.organe__grow')!;
    let steps: readonly string[] = [];
    let at = 0;
    const show = () => {
      const progress = at / (steps.length - 1);
      grow.setAttribute('y', String(220 - 220 * (0.25 + 0.75 * progress)));
      next.disabled = at === steps.length - 1;
      say(
        at === steps.length - 1
          ? `${steps[at]} Retour à la maison, guéri par son propre corps.`
          : steps[at]!,
      );
    };
    onClick(root, '[data-case]', (button) => {
      const c = CASES[button.dataset.case as Case];
      press(buttons, button);
      root.querySelector('.organe__ghost')!.setAttribute('d', c.shape);
      root.querySelector('.organe__flesh')!.setAttribute('d', c.shape);
      steps = c.weeks;
      at = 0;
      show();
    });
    onClick(root, '[data-next]', () => {
      at++;
      show();
    });
    return () => host.replaceChildren();
  },
};
export default organe;
