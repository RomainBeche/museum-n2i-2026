import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le cinéma des nuits »: replay one night hour by hour, find the moment the
 * headband flagged for the doctor, then (bonus) share a dream.
 */
export const NIGHT = [
  {
    hour: '23 h',
    stage: 'Endormissement',
    depth: 1,
    dream: 'Des formes floues : la journée qui s’éteint.',
  },
  {
    hour: '0 h',
    stage: 'Sommeil profond',
    depth: 3,
    dream: 'Presque aucune image. Le corps récupère.',
  },
  {
    hour: '1 h',
    stage: 'Sommeil paradoxal',
    depth: 2,
    dream: 'Une maison d’enfance, un chien qui court dans l’herbe.',
  },
  {
    hour: '2 h',
    stage: 'Sommeil profond',
    depth: 3,
    dream: 'Le cerveau range les souvenirs de la veille.',
  },
  {
    hour: '3 h',
    stage: 'Sommeil paradoxal',
    depth: 2,
    dream: 'Une dispute, des bras qui s’agitent.',
    flag: true,
  },
  {
    hour: '4 h',
    stage: 'Sommeil léger',
    depth: 1,
    dream: 'Des fragments de conversation, sans visage.',
  },
  {
    hour: '5 h',
    stage: 'Sommeil paradoxal',
    depth: 2,
    dream: 'Le plus long rêve de la nuit : voler au-dessus de la mer.',
  },
  {
    hour: '6 h',
    stage: 'Réveil',
    depth: 0,
    dream: 'Fin de la séance. Le film est prêt à être revu.',
  },
];
const FLAG =
  'Trouvé ! À 3 h, le dormeur a bougé ses bras pendant le rêve, alors qu’en sommeil paradoxal le corps est normalement immobile. Ce trouble peut annoncer, des années à l’avance, une maladie de Parkinson. Repéré tôt, il se suit et se soigne mieux.';

const nuits: ExhibitModule = {
  mount(host) {
    const bars = NIGHT.map(
      (n, i) =>
        `<button type="button" data-hour="${i}" style="--depth:${n.depth}" aria-label="${n.hour}, ${n.stage}"><span></span>${n.hour}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Une nuit, heure par heure',
      `<div class="nuits"><div class="nuits__screen"><p></p></div><div class="nuits__bars">${bars}</div></div>`,
      `<p>Le bandeau a enregistré la nuit de M. Laurent, 58 ans. Le médecin cherche une heure où quelque chose cloche. Revoyez la nuit et trouvez-la.</p>
       <p class="simple__note nuits__found">Heures revues : 0 sur 8</p>
       <div class="simple__buttons"><button class="button button--ghost" type="button" data-share hidden>Bonus : partager le rêve de 5 h en famille</button></div>`,
    );
    const screen = root.querySelector<HTMLElement>('.nuits__screen')!;
    const caption = screen.querySelector('p')!;
    const found = root.querySelector('.nuits__found')!;
    const share = root.querySelector<HTMLButtonElement>('[data-share]')!;
    const seen = new Set<number>();
    onClick(root, '[data-hour]', (button) => {
      const i = Number(button.dataset.hour);
      const n = NIGHT[i]!;
      seen.add(i);
      root
        .querySelectorAll('[data-hour]')
        .forEach((b) => b.toggleAttribute('aria-current', b === button));
      screen.style.setProperty('--hue', String(200 + n.depth * 40));
      caption.textContent = `${n.hour} · ${n.stage} — ${n.dream}`;
      found.textContent = `Heures revues : ${seen.size} sur ${NIGHT.length}`;
      if (n.flag) {
        button.classList.add('is-flagged');
        share.hidden = false;
        return say(FLAG);
      }
      say('Rien d’anormal à cette heure-là.');
    });
    onClick(root, '[data-share]', () => {
      share.disabled = true;
      say(
        'Envoyé à sa petite-fille : « Grand-père a volé au-dessus de la mer cette nuit. » Le partage n’est qu’un bonus ; le cinéma des nuits est d’abord un outil médical.',
      );
    });
    return () => host.replaceChildren();
  },
};
export default nuits;
