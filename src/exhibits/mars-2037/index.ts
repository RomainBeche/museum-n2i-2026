import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Les premiers pas sur Mars »: the crew's first hours, task by task, ending
 * with a message home that the speed of light makes wait.
 */
const LIGHT_KM_S = 299_792;
export const DISTANCE_KM = 180_000_000;
export const delayMinutes = (km: number) => km / LIGHT_KM_S / 60;
export const TASKS = [
  {
    id: 'pas',
    label: 'Descendre l’échelle',
    text: 'Premier pied sur Mars. Le sol crisse comme du gravier gelé.',
  },
  {
    id: 'photo',
    label: 'Rejoindre le robot',
    text: 'Le robot Perseverance, arrivé ici en 2021, attendait depuis seize ans. Il prend la première photo de l’équipage.',
  },
  {
    id: 'drapeau',
    label: 'Planter le drapeau',
    text: 'Pas de pays sur ce drapeau : la Terre entière, vue de loin.',
  },
  {
    id: 'lac',
    label: 'Prélever au fond de l’ancien lac',
    text: 'Jezero était un lac il y a 3,5 milliards d’années. Ces roches gardent peut-être la trace d’une vie passée.',
  },
] as const;

const mars: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const tasks = TASKS.map(
      (t, i) =>
        `<li><button class="button button--ghost" type="button" data-task="${i}" ${i ? 'disabled' : ''}>${t.label}</button></li>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Cratère Jezero, 2037',
      `<svg class="mars" viewBox="0 0 400 140" role="img" aria-label="Un message voyage de Mars vers la Terre">
        <circle cx="40" cy="70" r="24" fill="#c8603a"/><circle cx="360" cy="70" r="16" fill="#4a8ac0"/>
        <line x1="64" y1="70" x2="344" y2="70" stroke="#263552" stroke-dasharray="4 6"/>
        <circle class="mars__message" cx="64" cy="70" r="6" fill="#f6c96a" opacity="0"/>
        <text class="mars__clock" x="200" y="120" text-anchor="middle" fill="#cdbfa3" font-size="12"></text>
      </svg>`,
      `<p>Après sept mois de voyage, l’équipage international vient de se poser. Accomplissez les premières tâches, dans l’ordre.</p>
       <ol class="mars__tasks">${tasks}</ol>
       <div class="simple__buttons"><button class="button button--primary" type="button" data-send disabled>Envoyer « Nous sommes arrivés »</button></div>
       <p class="simple__note">Le message voyage à la vitesse de la lumière ; ici, une seconde vaut une minute.</p>`,
    );
    const message = root.querySelector('.mars__message')!;
    const clock = root.querySelector('.mars__clock')!;
    const send = root.querySelector<HTMLButtonElement>('[data-send]')!;
    const buttons = root.querySelectorAll<HTMLButtonElement>('[data-task]');
    const minutes = delayMinutes(DISTANCE_KM);
    let frame = 0;
    onClick(root, '[data-task]', (button) => {
      const i = Number(button.dataset.task);
      button.disabled = true;
      button.classList.add('is-done');
      say(TASKS[i]!.text);
      if (buttons[i + 1]) buttons[i + 1]!.disabled = false;
      else send.disabled = false;
    });
    onClick(root, '[data-send]', () => {
      send.disabled = true;
      message.setAttribute('opacity', '1');
      const arrive = () => {
        message.setAttribute('cx', '344');
        clock.textContent = `${minutes.toFixed(0)} min`;
        say(
          `Reçu sur Terre ${minutes.toFixed(0)} minutes plus tard. Huit milliards de personnes entendent : « Nous sommes arrivés. »`,
        );
      };
      if (reducedMotion) return arrive();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1000 / minutes);
        message.setAttribute('cx', String(64 + 280 * t));
        clock.textContent = `${(t * minutes).toFixed(0)} min`;
        if (t < 1) frame = requestAnimationFrame(tick);
        else arrive();
      };
      say('Message en route vers la Terre…');
      frame = requestAnimationFrame(tick);
    });
    return () => (cancelAnimationFrame(frame), host.replaceChildren());
  },
};
export default mars;
