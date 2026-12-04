import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/**
 * « Les premiers pas sur Mars »: the crew's first hours, played on the scene:
 * touch what glows, in order. Last, touch the blue dot of the Earth to send
 * the first message home, and wait for the speed of light.
 */
const LIGHT_KM_S = 299_792;
export const DISTANCE_KM = 180_000_000;
export const delayMinutes = (km: number) => km / LIGHT_KM_S / 60;
export const TASKS = [
  { id: 'echelle', text: 'Premier pied sur Mars. Le sol crisse comme du gravier gelé.' },
  {
    id: 'robot',
    text: 'Perseverance, arrivé ici en 2021, attendait depuis seize ans. Il prend la première photo de l’équipage.',
  },
  { id: 'drapeau', text: 'Pas de pays sur ce drapeau : la Terre entière, vue de loin.' },
  {
    id: 'lac',
    text: 'Jezero était un lac il y a 3,5 milliards d’années. Ces roches gardent peut-être la trace d’une vie passée.',
  },
  { id: 'terre', text: '' },
] as const;

const mars: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const { root, say } = stage(
      host,
      'Cratère Jezero, 2037',
      `<svg class="mars" viewBox="0 0 400 260" tabindex="0" role="application" aria-label="La surface de Mars. Touchez ce qui brille, ou appuyez sur Entrée.">
        <rect width="400" height="260" fill="#d89a78"/><path d="M0 170 L80 150 L170 165 L260 140 L400 160 V260 H0 Z" fill="#a8502e"/>
        <path d="M0 215 Q200 195 400 215 V260 H0 Z" fill="#8a3e22"/>
        <g class="mars__spot" data-task="echelle"><path d="M60 170 L100 120 L140 170 Z" fill="#c9ccd2"/><path d="M110 170 L118 140" stroke="#888" stroke-width="3"/><circle class="mars__glow" cx="114" cy="160" r="16"/></g>
        <g class="mars__astro" transform="translate(120 190)"><rect x="-8" y="-30" width="16" height="22" rx="6" fill="#f4f1ea"/><circle cy="-36" r="8" fill="#f4f1ea"/><path d="M-5 -37 h10" stroke="#d6ad62" stroke-width="3"/><rect x="-7" y="-9" width="5" height="12" fill="#e8e2d0"/><rect x="2" y="-9" width="5" height="12" fill="#e8e2d0"/></g>
        <g class="mars__spot" data-task="robot"><rect x="270" y="178" width="44" height="18" fill="#9aa3ad"/><circle cx="276" cy="198" r="6"/><circle cx="292" cy="198" r="6"/><circle cx="308" cy="198" r="6"/><rect x="296" y="160" width="14" height="10" fill="#5a5f66"/><circle class="mars__glow" cx="292" cy="185" r="22"/></g>
        <g class="mars__spot" data-task="drapeau"><path class="mars__flag" d="M200 200 V160 L232 166 L200 174" stroke="#ccc" stroke-width="2" fill="#4a8ac0"/><circle class="mars__glow" cx="205" cy="195" r="14"/></g>
        <g class="mars__spot" data-task="lac"><ellipse cx="340" cy="232" rx="40" ry="10" fill="#6a2e18"/><circle class="mars__glow" cx="340" cy="232" r="18"/></g>
        <g class="mars__spot" data-task="terre"><circle cx="340" cy="40" r="4" fill="#6ab4ff"/><circle class="mars__glow" cx="340" cy="40" r="12"/></g>
        <circle class="mars__message" r="4" cx="205" cy="160" opacity="0"/>
        <text class="mars__clock" x="20" y="30"></text>
      </svg>`,
      '<p>Après sept mois de voyage, l’équipage international vient de se poser. Touchez ce qui brille, dans l’ordre : descendre, rejoindre le robot, planter le drapeau, prélever au fond de l’ancien lac. Puis appelez la Terre.</p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.mars')!;
    const astro = root.querySelector('.mars__astro')!;
    const message = root.querySelector('.mars__message')!;
    const clock = root.querySelector('.mars__clock')!;
    const where: Record<string, number> = { echelle: 120, robot: 250, drapeau: 185, lac: 310 };
    const minutes = delayMinutes(DISTANCE_KM);
    let step = 0;
    let frame = 0;
    const highlight = () =>
      root
        .querySelectorAll<SVGGElement>('.mars__spot')
        .forEach((g) => g.classList.toggle('is-next', g.dataset.task === TASKS[step]?.id));
    const send = () => {
      message.setAttribute('opacity', '1');
      say('Message en route : « Nous sommes arrivés. »');
      const arrive = () => {
        clock.textContent = `${minutes.toFixed(0)} min`;
        message.setAttribute('opacity', '0');
        say(
          `Reçu sur Terre ${minutes.toFixed(0)} minutes plus tard (une seconde vaut ici une minute). Huit milliards de personnes entendent : « Nous sommes arrivés. »`,
        );
      };
      if (reducedMotion) return arrive();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1000 / minutes);
        message.setAttribute('cx', String(205 + 135 * t));
        message.setAttribute('cy', String(160 - 120 * t));
        clock.textContent = `${(t * minutes).toFixed(0)} min`;
        if (t < 1) frame = requestAnimationFrame(tick);
        else arrive();
      };
      frame = requestAnimationFrame(tick);
    };
    const act = (id: string | undefined) => {
      const task = TASKS[step];
      if (!task) return;
      if (id !== task.id) return say('Pas encore : suivez ce qui brille.');
      step++;
      highlight();
      if (task.id === 'terre') return send();
      astro.setAttribute('transform', `translate(${where[task.id]} 190)`);
      if (task.id === 'drapeau') svg.classList.add('has-flag');
      say(task.text);
    };
    svg.addEventListener('click', (e) => {
      const spot = (e.target as Element).closest<SVGGElement>('.mars__spot');
      if (spot) act(spot.dataset.task);
    });
    svg.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      act(TASKS[step]?.id);
    });
    highlight();
    return () => (cancelAnimationFrame(frame), host.replaceChildren());
  },
};
export default mars;
