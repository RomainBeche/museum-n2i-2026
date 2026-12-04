import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « La réponse des baleines »: sperm whales speak in codas, rhythms of clicks.
 * Listen through the boat's hydrophone, then tap the same rhythm on the whale
 * (or with the space bar). Three exchanges make the eleven historic minutes.
 */
export const ROUNDS = [
  {
    coda: [0, 0.25, 0.5, 1.1, 1.35],
    minutes: 2,
    meaning: 'Elle répète votre coda : en langage cachalot, « je suis là ».',
  },
  {
    coda: [0, 0.6, 1.2, 1.4, 1.6],
    minutes: 4,
    meaning:
      'Elle accélère la fin de sa phrase, vous la suivez. Deux autres baleines s’approchent.',
  },
  {
    coda: [0, 0.2, 0.4, 0.6, 0.8, 1.6],
    minutes: 5,
    meaning: 'Elle ajoute une note nouvelle, que personne n’avait jamais entendue.',
  },
] as const;

/** Same number of clicks, and the same shape once both rhythms are stretched to the same length. */
export function matches(taps: readonly number[], coda: readonly number[]) {
  if (taps.length !== coda.length) return false;
  const norm = (t: readonly number[]) => t.map((v) => (v - t[0]!) / (t.at(-1)! - t[0]! || 1));
  const a = norm(taps);
  const b = norm(coda);
  return a.every((v, i) => Math.abs(v - b[i]!) < 0.11);
}

function play(times: readonly number[]) {
  if (!window.AudioContext) return;
  const ctx = new AudioContext();
  for (const t of times) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 1800;
    gain.gain.setValueAtTime(0.4, ctx.currentTime + t);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.04);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + t);
    osc.stop(ctx.currentTime + t + 0.05);
  }
  setTimeout(() => void ctx.close(), 2500);
}
const dots = (times: readonly number[], cls: string) => {
  const end = times.at(-1) || 1;
  return times
    .map((t) => `<circle class="${cls}" cx="${110 + (t / end) * 180}" cy="40" r="6"/>`)
    .join('');
};

const baleines: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Au large de la Dominique',
      `<svg class="baleines" viewBox="0 0 400 300" tabindex="0" role="application" aria-label="Touchez la baleine, ou la barre d’espace, pour taper le rythme. Le hydrophone, ou la touche Entrée, pour écouter.">
        <rect width="400" height="300" fill="url(#baleines-sea)"/>
        <defs><linearGradient id="baleines-sea" x2="0" y2="1"><stop offset="0" stop-color="#1f4f7a"/><stop offset="1" stop-color="#030a18"/></linearGradient></defs>
        <g class="baleines__whale"><path d="M40 230 C40 170 110 150 220 150 C320 150 370 190 370 230 C370 270 300 290 200 290 L60 290 C40 280 40 260 40 230 Z" fill="#2c3440"/><ellipse class="baleines__eye" cx="320" cy="205" rx="9" ry="6"/></g>
        <g class="baleines__hydrophone" role="button" aria-label="Écouter la baleine"><path d="M180 0 L220 0 L215 18 L185 18 Z" fill="#e8e2d0"/><line x1="200" y1="18" x2="200" y2="70" stroke="#8fe8ff"/><circle cx="200" cy="76" r="8" fill="#8fe8ff"/></g>
        <g class="baleines__coda"></g><g class="baleines__taps"></g>
        <text class="baleines__time" x="20" y="290"></text>
      </svg>`,
      '<p>Les cachalots se parlent en « codas », des suites de clics au rythme précis. Touchez l’hydrophone pour écouter, puis tapez le même rythme sur la baleine.</p><p class="baleines__round simple__note"></p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.baleines')!;
    const codaEl = root.querySelector('.baleines__coda')!;
    const tapsEl = root.querySelector('.baleines__taps')!;
    const time = root.querySelector('.baleines__time')!;
    const round = root.querySelector('.baleines__round')!;
    let r = 0;
    let minutes = 0;
    let taps: number[] = [];
    let wait = 0;

    const show = () => {
      const current = ROUNDS[r];
      tapsEl.innerHTML = '';
      time.textContent = `Dialogue : ${minutes} min`;
      if (!current) {
        codaEl.innerHTML = '';
        round.textContent = 'Fin du premier dialogue';
        return say(
          'Onze minutes. Puis la baleine replonge. Ce jour-là, le monde entier a retenu son souffle.',
        );
      }
      round.textContent = `Échange ${r + 1} sur ${ROUNDS.length}`;
      codaEl.innerHTML = dots(current.coda, 'baleines__click');
    };
    const listen = () => {
      const current = ROUNDS[r];
      if (current) play(current.coda);
    };
    const judge = () => {
      const current = ROUNDS[r];
      if (!current) return;
      const t = taps;
      taps = [];
      if (!matches(t, current.coda)) {
        tapsEl.innerHTML = '';
        return say(
          `Silence. Ce rythme (${t.length} clics) ne veut rien dire pour elle. Réécoutez, et suivez les points.`,
        );
      }
      minutes += current.minutes;
      say(current.meaning);
      r++;
      setTimeout(show, 900);
    };
    const tap = () => {
      if (!ROUNDS[r]) return;
      const now = performance.now() / 1000;
      taps.push(now);
      play([0]);
      svg.classList.remove('is-tap');
      void svg.getBoundingClientRect();
      svg.classList.add('is-tap');
      tapsEl.innerHTML = dots(
        taps.map((v) => v - taps[0]!),
        'baleines__tap',
      );
      clearTimeout(wait);
      wait = window.setTimeout(judge, 1300);
    };
    onClick(svg, '.baleines__hydrophone', listen);
    svg.querySelector('.baleines__whale')!.addEventListener('pointerdown', tap);
    svg.addEventListener('keydown', (e) => {
      if (e.key === ' ') tap();
      else if (e.key === 'Enter') listen();
      else return;
      e.preventDefault();
    });
    show();
    return () => (clearTimeout(wait), host.replaceChildren());
  },
};
export default baleines;
