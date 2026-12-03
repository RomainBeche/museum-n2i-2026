import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/** « La pierre qui pense »: reveal the five games of AlphaGo against Lee Sedol. */
export const GAMES = [
  {
    date: '9 mars',
    winner: 'alphago',
    text: 'Partie 1 : AlphaGo gagne. Le monde du go n’en revient pas.',
  },
  {
    date: '10 mars',
    winner: 'alphago',
    text: 'Partie 2 : au 37e coup, AlphaGo joue une pierre qu’aucun humain n’aurait jouée. Les experts la croient une erreur ; elle décide de la partie.',
  },
  {
    date: '12 mars',
    winner: 'alphago',
    text: 'Partie 3 : AlphaGo gagne encore, et remporte le match.',
  },
  {
    date: '13 mars',
    winner: 'lee',
    text: 'Partie 4 : au 78e coup, Lee Sedol trouve un coup génial que la machine n’avait pas vu. Victoire humaine !',
  },
  { date: '15 mars', winner: 'alphago', text: 'Partie 5 : AlphaGo gagne. Score final : 4 à 1.' },
] as const;

const alphago: ExhibitModule = {
  mount(host) {
    const games = GAMES.map(
      (g, i) => `<button type="button" data-game="${i}">Partie ${i + 1}<br>${g.date}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Séoul, mars 2016',
      `<div class="go__games">${games}</div>`,
      '<p>AlphaGo, un programme qui a appris en jouant des millions de parties, affronte Lee Sedol, l’un des meilleurs joueurs du monde. Révélez les cinq parties.</p><p class="go__score" aria-label="Score">AlphaGo 0 – 0 Lee Sedol</p>',
    );
    const score = root.querySelector('.go__score')!;
    root.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-game]');
      if (!button) return;
      const game = GAMES[Number(button.dataset.game)]!;
      button.dataset.winner = game.winner;
      const count = (w: string) => root.querySelectorAll(`[data-winner="${w}"]`).length;
      score.textContent = `AlphaGo ${count('alphago')} – ${count('lee')} Lee Sedol`;
      say(game.text);
    });
    return () => host.replaceChildren();
  },
};
export default alphago;
