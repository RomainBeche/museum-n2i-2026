import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/**
 * « La flotte des mille ports »: steer Mr Turbino over the harbour floor. It
 * swallows the debris it passes over, but stops near a fish. Once the floor is
 * clean, the seagrass returns and the fleet spreads to a thousand ports.
 */
export const DEBRIS = [
  { name: 'un filet de pêche', x: 60, y: 200 },
  { name: 'une bouteille', x: 140, y: 214 },
  { name: 'un pneu', x: 220, y: 204 },
  { name: 'une canette', x: 290, y: 218 },
  { name: 'un sac plastique', x: 345, y: 196 },
  { name: 'une chaise de jardin', x: 105, y: 176 },
];
export const FISH = [
  { x: 180, y: 120 },
  { x: 300, y: 150 },
];
export const REACH = 26;
const near = (a: { x: number; y: number }, b: { x: number; y: number }, d: number) =>
  Math.hypot(a.x - b.x, a.y - b.y) < d;

const turbino: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const debris = DEBRIS.map(
      (d, i) =>
        `<g class="turbino__debris" data-debris="${i}" transform="translate(${d.x} ${d.y})"><rect x="-9" y="-6" width="18" height="12" rx="3"/></g>`,
    ).join('');
    const fish = FISH.map(
      (f) =>
        `<path class="turbino__fish" d="M${f.x - 14} ${f.y} q14 -9 28 0 q-14 9 -28 0 Z M${f.x + 14} ${f.y} l9 -6 v12 Z"/>`,
    ).join('');
    const grass = Array.from(
      { length: 40 },
      (_, i) => `<path d="M${5 + i * 10} 232 q${(i % 3) * 4 - 4} -14 ${(i % 5) - 2} -28"/>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Port de Marseille, mars 2028',
      `<svg class="turbino" viewBox="0 0 400 240" tabindex="0" role="application" aria-label="Le fond du port. Déplacez Mr Turbino avec la souris, le doigt ou les flèches.">
        <rect width="400" height="240" fill="url(#turbino-sea)"/>
        <defs><linearGradient id="turbino-sea" x2="0" y2="1"><stop offset="0" stop-color="#2a7a9a"/><stop offset="1" stop-color="#06202f"/></linearGradient></defs>
        <path d="M0 222 Q100 212 200 220 T400 218 V240 H0 Z" fill="#3a3a2e"/>
        <g class="turbino__grass">${grass}</g>
        ${fish}${debris}
        <g class="turbino__robot"><ellipse rx="26" ry="13" fill="#f2b84a"/><circle cx="-14" r="7" fill="#1d2a38"/><circle cx="-14" r="4" fill="#9fd8ff"/><path d="M26 -5 L40 -10 V10 L26 5 Z" fill="#c98a2a"/><circle class="turbino__intake" cx="0" cy="13" r="${REACH}"/></g>
        <text class="turbino__ports" x="200" y="90" text-anchor="middle"></text>
      </svg>`,
      `<p>Le fond du port est jonché de déchets. Pilotez Mr Turbino : faites-le passer au-dessus de chaque déchet. Il ne touche ni au sable ni aux poissons.</p><p class="turbino__count simple__note">0 sur ${DEBRIS.length}</p>`,
    );
    const svg = root.querySelector<SVGSVGElement>('.turbino')!;
    const robot = root.querySelector('.turbino__robot')!;
    const count = root.querySelector('.turbino__count')!;
    const ports = root.querySelector('.turbino__ports')!;
    const left = new Set(DEBRIS.map((_, i) => i));
    let pos = { x: 200, y: 150 };
    let timer = 0;
    let warned = false;

    const fleet = () => {
      const steps = [
        [1, 'Marseille'],
        [40, 'Dakar, Gênes, Valparaíso'],
        [180, 'Manille, Lagos, Rotterdam'],
        [520, 'Bombay, Santos, Alexandrie'],
        [1000, 'sur tous les océans'],
      ] as const;
      let i = reducedMotion ? steps.length - 1 : 0;
      const show = () => {
        const [n, names] = steps[i]!;
        ports.textContent = `${n} port${n > 1 ? 's' : ''} · ${names}`;
        if (++i < steps.length) return;
        clearInterval(timer);
        say(
          '2030 : mille ports ont chacun leur Turbino. Les herbiers, nurseries des poissons, reviennent le long des côtes.',
        );
      };
      show();
      if (!reducedMotion) timer = window.setInterval(show, 1000);
    };
    const move = (x: number, y: number) => {
      pos = { x: Math.min(380, Math.max(20, x)), y: Math.min(215, Math.max(20, y)) };
      robot.setAttribute('transform', `translate(${pos.x} ${pos.y - 13})`);
      const intake = { x: pos.x, y: pos.y };
      if (FISH.some((f) => near(f, intake, REACH + 10))) {
        svg.dataset.paused = '';
        if (!warned)
          say(
            'Un poisson ! Mr Turbino coupe aussitôt son aspiration : il ne prélève que les déchets.',
          );
        warned = true;
        return;
      }
      delete svg.dataset.paused;
      warned = false;
      for (const i of left) {
        if (!near(DEBRIS[i]!, intake, REACH)) continue;
        left.delete(i);
        root.querySelector(`[data-debris="${i}"]`)!.classList.add('is-gone');
        count.textContent = `${DEBRIS.length - left.size} sur ${DEBRIS.length}`;
        say(`Aspiré : ${DEBRIS[i]!.name}.`);
        if (!left.size) {
          svg.classList.add('is-clean');
          say('Fond nettoyé ! Les herbiers repoussent. Et ce n’est que le premier port…');
          setTimeout(fleet, reducedMotion ? 0 : 1500);
        }
      }
    };
    drag(svg, (p) => move(p.x * 400, p.y * 240));
    arrows(svg, (dx, dy) => move(pos.x + dx * 14, pos.y + dy * 14));
    move(pos.x, pos.y);
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default turbino;
