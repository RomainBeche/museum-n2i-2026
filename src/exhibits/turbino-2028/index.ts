import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « La flotte des mille ports »: clean a harbour floor without touching the
 * living (fish are spared), then deploy the fleet to a thousand ports.
 */
export const DEBRIS = [
  { name: 'un filet de pêche abandonné', x: 12, y: 70 },
  { name: 'une bouteille en plastique', x: 32, y: 80 },
  { name: 'un pneu', x: 52, y: 74 },
  { name: 'une canette', x: 70, y: 84 },
  { name: 'un sac plastique', x: 84, y: 66 },
  { name: 'une chaise de jardin', x: 22, y: 56 },
];
const FISH = [
  { x: 40, y: 30 },
  { x: 66, y: 44 },
  { x: 14, y: 22 },
];
const PORTS = [
  [1, 'Marseille'],
  [40, 'Dakar, Gênes, Valparaíso'],
  [180, 'Manille, Lagos, Rotterdam'],
  [520, 'Bombay, Santos, Alexandrie'],
  [1000, 'mille ports, sur tous les océans'],
] as const;

const turbino: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const debris = DEBRIS.map(
      (d, i) =>
        `<button class="turbino__item turbino__debris" type="button" data-debris="${i}" style="left:${d.x}%;top:${d.y}%" aria-label="Aspirer ${d.name}"></button>`,
    ).join('');
    const fish = FISH.map(
      (f) =>
        `<button class="turbino__item turbino__fish" type="button" data-fish style="left:${f.x}%;top:${f.y}%" aria-label="Un poisson"></button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Port de Marseille, mars 2028',
      `<div class="turbino">${fish}${debris}<p class="turbino__ports" hidden></p></div>`,
      `<p>Le fond du port est jonché de déchets. Mr Turbino les aspire un à un, sans abîmer le sable ni la vie marine. Pilotez-le : cliquez sur chaque déchet.</p>
       <p class="turbino__count">0 sur ${DEBRIS.length}</p>
       <div class="simple__buttons"><button class="button button--primary" type="button" data-fleet hidden>Déployer la flotte</button></div>`,
    );
    const scene = root.querySelector<HTMLElement>('.turbino')!;
    const count = root.querySelector('.turbino__count')!;
    const fleet = root.querySelector<HTMLButtonElement>('[data-fleet]')!;
    const ports = root.querySelector<HTMLElement>('.turbino__ports')!;
    let cleaned = 0;
    let timer = 0;

    onClick(root, '[data-fish]', () =>
      say(
        'Mr Turbino reconnaît un être vivant et coupe aussitôt son aspiration : il ne prélève que les déchets.',
      ),
    );
    onClick(root, '[data-debris]', (item) => {
      if (item.disabled) return;
      item.disabled = true;
      item.classList.add('is-gone');
      count.textContent = `${++cleaned} sur ${DEBRIS.length}`;
      if (cleaned < DEBRIS.length)
        return say(`Aspiré : ${DEBRIS[Number(item.dataset.debris)]!.name}.`);
      scene.classList.add('is-clean');
      fleet.hidden = false;
      say(
        'Fond nettoyé. Quelques mois plus tard, les herbiers repoussent et les poissons reviennent.',
      );
    });
    onClick(root, '[data-fleet]', () => {
      fleet.disabled = true;
      ports.hidden = false;
      let step = reducedMotion ? PORTS.length - 1 : 0;
      const show = () => {
        const [n, names] = PORTS[step]!;
        ports.textContent = `${n} port${n > 1 ? 's' : ''}`;
        say(`${names}.`);
        if (step === PORTS.length - 1) {
          clearInterval(timer);
          say(
            '2030 : mille ports ont chacun leur Turbino. Les herbiers, nurseries des poissons, reviennent le long des côtes.',
          );
        }
        step++;
      };
      show();
      if (!reducedMotion) timer = window.setInterval(show, 900);
    });
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default turbino;
