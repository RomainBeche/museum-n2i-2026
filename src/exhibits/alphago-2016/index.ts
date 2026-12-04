import type { ExhibitModule } from '../../content/types';
import { arrows, onClick, pointerIn, stage } from '../simple';

/**
 * « La pierre qui pense »: guess where AlphaGo plays its famous move 37, then
 * reveal the five games of the match, stone by stone, on the board itself.
 */
export const MOVE_37 = { x: 14, y: 9 }; // a shoulder hit on the fifth line
export const GAMES = [
  {
    date: '9 mars',
    winner: 'alphago',
    text: 'Partie 1 : AlphaGo gagne. Le monde du go n’en revient pas.',
  },
  { date: '10 mars', winner: 'alphago', text: 'Partie 2 : celle du coup 37. AlphaGo gagne.' },
  {
    date: '12 mars',
    winner: 'alphago',
    text: 'Partie 3 : AlphaGo gagne encore et remporte le match.',
  },
  {
    date: '13 mars',
    winner: 'lee',
    text: 'Partie 4 : au 78e coup, Lee Sedol trouve un coup génial que la machine n’avait pas vu. Victoire humaine !',
  },
  { date: '15 mars', winner: 'alphago', text: 'Partie 5 : AlphaGo gagne. Score final : 4 à 1.' },
] as const;
const STONES: [number, number, 'b' | 'w'][] = [
  [3, 3, 'b'],
  [15, 3, 'w'],
  [3, 15, 'b'],
  [15, 15, 'w'],
  [16, 9, 'w'],
  [2, 9, 'b'],
  [5, 2, 'w'],
  [13, 16, 'b'],
  [16, 12, 'w'],
  [9, 2, 'b'],
  [16, 5, 'b'],
  [10, 16, 'w'],
];
const at = (i: number) => 20 + i * 20;

const alphago: ExhibitModule = {
  mount(host) {
    const lines = Array.from(
      { length: 19 },
      (_, i) => `<path d="M20 ${at(i)}H380M${at(i)} 20V380"/>`,
    ).join('');
    const stones = STONES.map(
      ([x, y, c]) =>
        `<circle cx="${at(x)}" cy="${at(y)}" r="9" class="go__stone go__stone--${c}"/>`,
    ).join('');
    const games = GAMES.map(
      (g, i) =>
        `<g class="go__game" data-game="${i}" transform="translate(${80 + i * 60} 420)"><circle r="16"/><text y="34" text-anchor="middle">${g.date}</text></g>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Séoul, partie 2, 10 mars 2016',
      `<svg class="go" viewBox="0 0 400 470" tabindex="0" role="application" aria-label="Un goban de 19 lignes. Flèches pour choisir une intersection, Entrée pour jouer.">
        <rect width="400" height="400" rx="6" fill="#c99a5a"/><g stroke="#5a3e1e" stroke-width="1">${lines}</g>
        ${stones}
        <circle class="go__cursor" r="10"/>
        <g class="go__played"></g>
        <g class="go__games" visibility="hidden">${games}</g>
      </svg>`,
      '<p>Vous commentez la partie avec les experts. AlphaGo va jouer son 37e coup. Où ? Cliquez sur une intersection pour parier.</p><p class="go__score simple__note"></p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.go')!;
    const cursor = root.querySelector('.go__cursor')!;
    const played = root.querySelector('.go__played')!;
    const match = root.querySelector<SVGGElement>('.go__games')!;
    const score = root.querySelector('.go__score')!;
    let guess = { x: 9, y: 9 };
    let step: 'guess' | 'match' = 'guess';
    let next = 0;

    const moveCursor = () => {
      cursor.setAttribute('cx', String(at(guess.x)));
      cursor.setAttribute('cy', String(at(guess.y)));
    };
    const play = () => {
      if (step !== 'guess') return;
      step = 'match';
      cursor.remove();
      played.innerHTML = `<circle cx="${at(guess.x)}" cy="${at(guess.y)}" r="9" class="go__stone go__stone--guess"/>
        <circle cx="${at(MOVE_37.x)}" cy="${at(MOVE_37.y)}" r="9" class="go__stone go__stone--ai"/>
        <text x="${at(MOVE_37.x)}" y="${at(MOVE_37.y) - 16}" text-anchor="middle" class="go__label">37</text>`;
      const close = Math.abs(guess.x - MOVE_37.x) + Math.abs(guess.y - MOVE_37.y) <= 1;
      say(
        (close
          ? 'Incroyable, vous l’aviez vu ! '
          : 'Les experts attendaient un coup sur la 3e ou la 4e ligne. ') +
          'AlphaGo joue sur la 5e ligne, un coup qu’un humain sur dix mille aurait joué. Les commentateurs le croient raté ; il décide de la partie. Touchez maintenant les cinq pierres du match.',
      );
      match.removeAttribute('visibility');
    };
    const reveal = (i: number) => {
      const g = match.querySelector<SVGGElement>(`[data-game="${i}"]`)!;
      if (g.dataset.winner) return;
      g.dataset.winner = GAMES[i]!.winner;
      const won = (w: string) => match.querySelectorAll(`[data-winner="${w}"]`).length;
      score.textContent = `AlphaGo ${won('alphago')} – ${won('lee')} Lee Sedol`;
      say(GAMES[i]!.text);
      next = Math.max(next, i + 1);
    };

    svg.addEventListener('click', (event) => {
      if (step !== 'guess') return;
      const p = pointerIn(svg, event);
      guess = { x: Math.round((p.x * 400 - 20) / 20), y: Math.round((p.y * 470 - 20) / 20) };
      if (guess.x < 0 || guess.x > 18 || guess.y < 0 || guess.y > 18) return;
      moveCursor();
      play();
    });
    onClick<SVGGElement>(svg, '[data-game]', (g) => reveal(Number(g.dataset.game)));
    arrows(
      svg,
      (dx, dy) => {
        guess = {
          x: Math.min(18, Math.max(0, guess.x + dx)),
          y: Math.min(18, Math.max(0, guess.y + dy)),
        };
        moveCursor();
      },
      () => (step === 'guess' ? play() : next < GAMES.length && reveal(next)),
    );
    moveCursor();
    return () => host.replaceChildren();
  },
};
export default alphago;
