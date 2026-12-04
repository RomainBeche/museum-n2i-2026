import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le doigt qui repousse »: pick what the patient lost, touch the syringe to
 * inject the cells, and watch the organ grow back week after week.
 */
export const CASES = {
  doigt: {
    label: 'Un doigt',
    shape: 'M100 200 L100 70 Q100 40 125 40 Q150 40 150 70 L150 200 Z',
    weeks: 8,
    steps: [
      {
        week: 1,
        text: 'Semaine 1 : un bourgeon de cellules se forme au bout du doigt, comme chez la salamandre.',
      },
      { week: 4, text: 'Semaine 4 : l’os, les tendons et les nerfs se dessinent.' },
      { week: 8, text: 'Semaine 8 : le doigt est là, ongle et empreinte compris.' },
    ],
  },
  foie: {
    label: 'Un foie',
    shape: 'M40 140 Q50 60 135 60 Q205 65 200 115 Q185 170 105 190 Q45 195 40 140 Z',
    weeks: 6,
    steps: [
      { week: 1, text: 'Semaine 1 : les cellules saines du foie se divisent à toute vitesse.' },
      { week: 3, text: 'Semaine 3 : le foie a retrouvé la moitié de sa taille.' },
      { week: 6, text: 'Semaine 6 : il fonctionne normalement. Pas besoin de greffe.' },
    ],
  },
  rein: {
    label: 'Un rein',
    shape: 'M125 40 Q190 40 190 120 Q190 200 125 200 Q80 200 92 150 Q115 120 92 90 Q80 40 125 40 Z',
    weeks: 9,
    steps: [
      { week: 2, text: 'Semaine 2 : de nouveaux filtres, les néphrons, apparaissent.' },
      { week: 5, text: 'Semaine 5 : le rein filtre déjà à 80 %.' },
      { week: 9, text: 'Semaine 9 : la dialyse s’arrête.' },
    ],
  },
} as const;
type Case = keyof typeof CASES;
const DURATION = 6000;

const organe: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const picks = Object.entries(CASES)
      .map(
        ([k, c]) =>
          `<button class="organe__pick" type="button" data-case="${k}" aria-pressed="false"><svg viewBox="0 0 240 240" aria-hidden="true"><path d="${c.shape}"/></svg>${c.label}</button>`,
      )
      .join('');
    const { root, say } = stage(
      host,
      'Repousser plutôt que greffer',
      `<div class="organe">
         <p class="organe__ask">Qu’a perdu le patient ?</p>
         <div class="organe__picks">${picks}</div>
         <svg class="organe__view" viewBox="0 0 320 240" aria-hidden="true">
           <defs><clipPath id="organe-grow"><rect class="organe__grow" x="0" y="240" width="320" height="240"/></clipPath></defs>
           <path class="organe__ghost"/>
           <path class="organe__flesh" clip-path="url(#organe-grow)"/>
           <g class="organe__syringe" transform="translate(250 60) rotate(30)"><rect x="-8" y="0" width="16" height="70" rx="3"/><rect class="organe__dose" x="-6" y="4" width="12" height="50"/><rect x="-14" y="-6" width="28" height="6"/><path d="M0 70 V96"/></g>
         </svg>
         <div class="organe__timeline"><i></i><span>Semaine 0</span></div>
       </div>`,
      '<p>Une injection de cellules réveille chez l’humain un pouvoir que la salamandre n’a jamais perdu : faire repousser ce qui manque.</p>',
    );
    const view = root.querySelector<SVGSVGElement>('.organe__view')!;
    const grow = root.querySelector('.organe__grow')!;
    const bar = root.querySelector<HTMLElement>('.organe__timeline i')!;
    const label = root.querySelector('.organe__timeline span')!;
    const syringe = root.querySelector('.organe__syringe')!;
    let chosen: Case | null = null;
    let frame = 0;
    let running = false;

    const show = (progress: number) => {
      const c = CASES[chosen!];
      const week = Math.floor(progress * c.weeks);
      grow.setAttribute('y', String(240 - 240 * (0.2 + 0.8 * progress)));
      bar.style.width = `${progress * 100}%`;
      label.textContent = progress >= 1 ? `Semaine ${c.weeks} · guéri` : `Semaine ${week}`;
      const reached = c.steps.filter((s) => s.week <= week || progress >= 1).at(-1);
      if (reached)
        say(
          progress >= 1
            ? `${reached.text} Le patient rentre chez lui, guéri par son propre corps.`
            : reached.text,
        );
    };
    const choose = (k: Case) => {
      cancelAnimationFrame(frame);
      running = false;
      chosen = k;
      root
        .querySelectorAll<HTMLButtonElement>('.organe__pick')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.case === k)));
      root.querySelector('.organe__ghost')!.setAttribute('d', CASES[k].shape);
      root.querySelector('.organe__flesh')!.setAttribute('d', CASES[k].shape);
      view.classList.add('is-ready');
      view.classList.remove('is-injected', 'is-done');
      show(0);
      say(
        `${CASES[k].label} : il n’en reste qu’un petit morceau. Touchez la seringue pour injecter les cellules.`,
      );
    };
    const inject = () => {
      if (!chosen || running || view.classList.contains('is-done')) return;
      running = true;
      view.classList.add('is-injected');
      const done = () => {
        running = false;
        view.classList.add('is-done');
        show(1);
      };
      if (reducedMotion) return done();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        if (t >= 1) return done();
        show(t);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    onClick<HTMLButtonElement>(root, '.organe__pick', (b) => choose(b.dataset.case as Case));
    syringe.addEventListener('click', inject);
    view.addEventListener('click', inject);
    say('Choisissez ce que le patient a perdu.');
    return () => (cancelAnimationFrame(frame), host.replaceChildren());
  },
};
export default organe;
