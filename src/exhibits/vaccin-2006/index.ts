import type { ExhibitModule } from '../../content/types';
import { drag, stage } from '../simple';

/**
 * « Une génération protégée »: sweep across a hundred girls to vaccinate them.
 * The 2006 vaccine then reveals how many future cancers it prevents (70);
 * a second sweep, with the 2014 vaccine, protects 20 more.
 */
const N = 100;
// A fixed scatter: which future cancers each vaccine covers.
const order = Array.from({ length: N }, (_, i) => (i * 37) % N);
export const COVERED_2006 = new Set(order.slice(0, 70));
export const COVERED_2014 = new Set(order.slice(0, 90));

const vaccin: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Une génération, cent jeunes filles',
      `<div class="vaccin" tabindex="0" role="application" aria-label="Cent jeunes filles. Glissez dessus pour les vacciner, ou appuyez sur Entrée.">${'<span></span>'.repeat(N)}</div>`,
      '<p>Le cancer du col de l’utérus vient presque toujours d’un virus. Passez le doigt ou la souris sur ces jeunes filles pour les vacciner.</p><p class="vaccin__count simple__note"></p>',
    );
    const grid = root.querySelector<HTMLElement>('.vaccin')!;
    const cells = [...grid.children] as HTMLElement[];
    const count = root.querySelector('.vaccin__count')!;
    let phase: 2006 | 2014 | 0 = 2006;
    const done = new Set<number>();

    const finish = () => {
      if (phase === 2006) {
        cells.forEach((c, i) => c.classList.toggle('is-safe', COVERED_2006.has(i)));
        say(
          'Vingt ans plus tard : 70 cancers sur 100 n’auront jamais lieu. Les 30 autres viennent de types du virus que le vaccin de 2006 ne vise pas. En 2014 arrive un vaccin à neuf valences : balayez à nouveau.',
        );
        phase = 2014;
        done.clear();
        return;
      }
      cells.forEach((c, i) => c.classList.toggle('is-safe', COVERED_2014.has(i)));
      say(
        'Avec le vaccin de 2014 : 90 cancers sur 100 évités. Pour les derniers, le dépistage reste indispensable.',
      );
      phase = 0;
    };
    const target = () => (phase === 2006 ? N : N - COVERED_2006.size);
    const vaccinate = (i: number) => {
      if (!phase || done.has(i) || (phase === 2014 && COVERED_2006.has(i))) return;
      done.add(i);
      cells[i]!.classList.add(phase === 2006 ? 'is-vaccinated' : 'is-boosted');
      count.textContent = `${done.size} sur ${target()} vaccinées`;
      if (done.size === target()) finish();
    };
    drag(grid, ({ x, y }) =>
      vaccinate(Math.min(9, Math.floor(y * 10)) * 10 + Math.min(9, Math.floor(x * 10))),
    );
    grid.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      // Keyboard: one row of ten at a time.
      const next = cells.findIndex(
        (_, i) => !done.has(i) && !(phase === 2014 && COVERED_2006.has(i)),
      );
      const row = Math.floor(next / 10) * 10;
      for (let i = row; i < row + 10; i++) vaccinate(i);
    });
    return () => host.replaceChildren();
  },
};
export default vaccin;
