import type { ExhibitModule } from '../../content/types';
import { arrows, stage } from '../simple';

/**
 * « La décharge devenue parc »: drag each object into its second life. Right
 * answers shrink the landfill and open a new workshop in the street.
 */
export const BINS = ['Réparer', 'Réutiliser', 'Recycler', 'Composter'] as const;
export const OBJECTS: readonly {
  name: string;
  icon: string;
  answer: (typeof BINS)[number];
  why: string;
  job: string;
}[] = [
  {
    name: 'Un grille-pain qui ne chauffe plus',
    icon: '🍞',
    answer: 'Réparer',
    why: 'Une résistance à changer, et il repart pour dix ans.',
    job: 'Réparatrice d’électroménager',
  },
  {
    name: 'Des épluchures de légumes',
    icon: '🥕',
    answer: 'Composter',
    why: 'Elles deviennent l’engrais des jardins du quartier.',
    job: 'Maître composteur',
  },
  {
    name: 'Un pot de confiture vide',
    icon: '🫙',
    answer: 'Réutiliser',
    why: 'Consigné, lavé, rempli à nouveau.',
    job: 'Laveur de consignes',
  },
  {
    name: 'Une canette en aluminium',
    icon: '🥫',
    answer: 'Recycler',
    why: 'L’aluminium se refond à l’infini.',
    job: 'Fondeuse d’aluminium',
  },
  {
    name: 'Un vélo au pneu crevé',
    icon: '🚲',
    answer: 'Réparer',
    why: 'Dix minutes à l’atelier du coin.',
    job: 'Mécanicien vélo',
  },
  {
    name: 'Un manteau devenu trop petit',
    icon: '🧥',
    answer: 'Réutiliser',
    why: 'Il part à la ressourcerie, pour un autre enfant.',
    job: 'Couturière de ressourcerie',
  },
];

const ville: ExhibitModule = {
  mount(host) {
    const bins = BINS.map((b, i) => `<div class="ville__bin" data-bin="${i}">${b}</div>`).join('');
    const { root, say } = stage(
      host,
      'Une ville sans poubelle',
      `<div class="ville">
         <div class="ville__street"><div class="ville__landfill"><span>Décharge</span></div><ul class="ville__jobs" aria-label="Nouveaux ateliers"></ul></div>
         <div class="ville__card" tabindex="0" role="application" aria-roledescription="objet à déplacer"></div>
         <div class="ville__bins">${bins}</div>
       </div>`,
      '<p>Plus rien ne part à la décharge. Faites glisser chaque objet vers sa seconde vie. Au clavier : flèches pour choisir, Entrée pour déposer.</p><p class="ville__score simple__note"></p>',
    );
    const card = root.querySelector<HTMLElement>('.ville__card')!;
    const binEls = [...root.querySelectorAll<HTMLElement>('.ville__bin')];
    const landfill = root.querySelector<HTMLElement>('.ville__landfill')!;
    const jobs = root.querySelector('.ville__jobs')!;
    const score = root.querySelector('.ville__score')!;
    let index = 0;
    let right = 0;
    let chosen = 0;

    const show = () => {
      const item = OBJECTS[index];
      score.textContent = `${right} sur ${OBJECTS.length}`;
      landfill.style.setProperty('--left', String(1 - right / OBJECTS.length));
      card.style.translate = '';
      if (item) {
        card.innerHTML = `<span aria-hidden="true">${item.icon}</span>${item.name}`;
        card.setAttribute('aria-label', `${item.name}. Où va-t-il ?`);
        return;
      }
      card.remove();
      say(
        right === OBJECTS.length
          ? 'La décharge ferme. Elle devient un parc, et le quartier compte six nouveaux métiers.'
          : `${right} bonnes réponses sur 6. La décharge recule, mais il reste un tas : en 2031, il n’y en a plus.`,
      );
    };
    const drop = (bin: number) => {
      const item = OBJECTS[index];
      if (!item) return;
      const ok = BINS[bin] === item.answer;
      if (ok) {
        right++;
        jobs.insertAdjacentHTML('beforeend', `<li>${item.job}</li>`);
      }
      say(
        `${ok ? `Bien vu ! Nouvel atelier : ${item.job.toLowerCase()}.` : `Plutôt : ${item.answer.toLowerCase()}.`} ${item.why}`,
      );
      index++;
      show();
    };
    const binAt = (x: number, y: number) =>
      binEls.findIndex((b) => {
        const r = b.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
    let start = { x: 0, y: 0 };
    card.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY };
      card.setPointerCapture?.(e.pointerId);
      card.classList.add('is-dragging');
    });
    card.addEventListener('pointermove', (e) => {
      if (!card.classList.contains('is-dragging')) return;
      card.style.translate = `${e.clientX - start.x}px ${e.clientY - start.y}px`;
      const over = binAt(e.clientX, e.clientY);
      binEls.forEach((b, i) => b.classList.toggle('is-over', i === over));
    });
    card.addEventListener('pointerup', (e) => {
      card.classList.remove('is-dragging');
      binEls.forEach((b) => b.classList.remove('is-over'));
      const over = binAt(e.clientX, e.clientY);
      if (over >= 0) drop(over);
      else card.style.translate = '';
    });
    arrows(
      card,
      (dx) => {
        chosen = (chosen + dx + BINS.length) % BINS.length;
        binEls.forEach((b, i) => b.classList.toggle('is-over', i === chosen));
      },
      () => drop(chosen),
    );
    show();
    return () => host.replaceChildren();
  },
};
export default ville;
