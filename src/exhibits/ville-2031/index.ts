import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « La décharge devenue parc »: give each object its second life. Every right
 * answer shrinks the landfill and creates a trade in the city.
 */
export const ACTIONS = ['Réparer', 'Réutiliser', 'Recycler', 'Composter'] as const;
export const OBJECTS: readonly {
  name: string;
  answer: (typeof ACTIONS)[number];
  why: string;
  job: string;
}[] = [
  {
    name: 'Un grille-pain qui ne chauffe plus',
    answer: 'Réparer',
    why: 'Une résistance à changer, et il repart pour dix ans.',
    job: 'Réparatrice d’électroménager',
  },
  {
    name: 'Des épluchures de légumes',
    answer: 'Composter',
    why: 'Elles deviennent l’engrais des jardins du quartier.',
    job: 'Maître composteur',
  },
  {
    name: 'Un pot de confiture vide',
    answer: 'Réutiliser',
    why: 'Consigné, lavé, rempli à nouveau.',
    job: 'Laveur de consignes',
  },
  {
    name: 'Une canette en aluminium',
    answer: 'Recycler',
    why: 'L’aluminium se refond à l’infini.',
    job: 'Fondeuse d’aluminium',
  },
  {
    name: 'Un vélo au pneu crevé',
    answer: 'Réparer',
    why: 'Dix minutes à l’atelier du coin.',
    job: 'Mécanicien vélo',
  },
  {
    name: 'Un manteau devenu trop petit',
    answer: 'Réutiliser',
    why: 'Il part à la ressourcerie, pour un autre enfant.',
    job: 'Couturière de ressourcerie',
  },
];

const ville: ExhibitModule = {
  mount(host) {
    const buttons = ACTIONS.map(
      (a) => `<button class="button button--ghost" type="button" data-action="${a}">${a}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Une ville sans poubelle',
      `<div class="ville">
         <p class="ville__object"></p>
         <div class="ville__landfill" aria-hidden="true"><span></span></div>
         <ul class="ville__jobs" aria-label="Nouveaux métiers"></ul>
       </div>`,
      `<p>Plus rien ne part à la décharge. Que faire de cet objet ? Chaque bonne réponse fait reculer la décharge.</p>
       <div class="simple__buttons" data-choices>${buttons}</div>
       <p class="ville__score">0 sur ${OBJECTS.length}</p>
       <div class="simple__buttons"><button class="button button--primary" type="button" data-again hidden>Recommencer</button></div>`,
    );
    const object = root.querySelector('.ville__object')!;
    const score = root.querySelector('.ville__score')!;
    const landfill = root.querySelector<HTMLElement>('.ville__landfill span')!;
    const jobs = root.querySelector('.ville__jobs')!;
    const again = root.querySelector<HTMLButtonElement>('[data-again]')!;
    const choices = root.querySelectorAll<HTMLButtonElement>('[data-action]');
    let index = 0;
    let right = 0;
    const render = () => {
      score.textContent = `${right} sur ${OBJECTS.length}`;
      landfill.style.height = `${100 - (right / OBJECTS.length) * 100}%`;
      object.textContent = OBJECTS[index]?.name ?? '';
      const done = index === OBJECTS.length;
      choices.forEach((b) => (b.disabled = done));
      again.hidden = !done;
      if (done)
        object.textContent =
          right === OBJECTS.length
            ? 'La décharge ferme. Elle devient un parc.'
            : 'Il reste un tas à la décharge. Encore un effort !';
    };
    onClick(root, '[data-action]', (button) => {
      const item = OBJECTS[index];
      if (!item) return;
      const ok = button.dataset.action === item.answer;
      if (ok) {
        right++;
        jobs.insertAdjacentHTML('beforeend', `<li>${item.job}</li>`);
      }
      say(
        `${ok ? `Bien vu ! Nouveau métier : ${item.job.toLowerCase()}.` : `Plutôt : ${item.answer.toLowerCase()}.`} ${item.why}`,
      );
      index++;
      render();
    });
    onClick(root, '[data-again]', () => {
      index = right = 0;
      jobs.replaceChildren();
      say('');
      render();
    });
    render();
    return () => host.replaceChildren();
  },
};
export default ville;
