import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Une question au monde »: a chat window to type into. Answers are written
 * for the museum, picked by keywords; suggestions sit inside the chat.
 */
export const ANSWERS = [
  {
    keys: ['quoi', 'qu’est', "qu'est", 'chatgpt', 'comment', 'marche', 'fonctionne'],
    text: 'Un programme qui a appris à prédire la suite d’un texte, entraîné sur une immense quantité d’écrits. On lui parle comme à une personne, et il répond.',
  },
  {
    keys: ['combien', 'utilisateur', 'personne', 'monde', 'succès'],
    text: 'Ouvert au public le 30 novembre 2022, il atteint environ 100 millions d’utilisateurs en deux mois : du jamais vu pour une application.',
  },
  {
    keys: ['croire', 'vrai', 'faux', 'tromp', 'confiance', 'fiable'],
    text: 'Pas toujours. Il peut se tromper avec beaucoup d’assurance. Vérifiez les faits importants auprès de vraies sources.',
  },
  {
    keys: ['nuit', 'info', 'musée', 'futur', '2046'],
    text: 'Vous êtes dans un musée de 2046. Ici, je ne suis qu’un souvenir : mes réponses ont été écrites à l’avance.',
  },
];
export const SUGGESTIONS = [
  'Qu’est-ce que ChatGPT ?',
  'Combien de personnes l’ont essayé ?',
  'Peut-on tout croire ?',
];
export function answer(question: string) {
  const q = question.toLowerCase();
  return (
    ANSWERS.find((a) => a.keys.some((k) => q.includes(k)))?.text ??
    'Bonne question ! Dans ce musée, je ne sais parler que de moi-même. Essayez : « Peut-on tout croire ? »'
  );
}

const chatgpt: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const chips = SUGGESTIONS.map(
      (s) => `<span class="chat__chip" role="button" tabindex="0">${s}</span>`,
    ).join('');
    const { root } = stage(
      host,
      'Fin novembre 2022',
      `<div class="chat">
         <div class="chat__log" aria-live="polite" tabindex="0" aria-label="Conversation"><p class="chat__hello">Posez-moi une question.</p><div class="chat__chips">${chips}</div></div>
         <form class="chat__form"><input class="chat__input" type="text" maxlength="120" aria-label="Votre question" placeholder="Écrivez votre question…" autocomplete="off"><span class="chat__send" aria-hidden="true">↑</span></form>
       </div>`,
      '<p>Une simple fenêtre de discussion, et le monde entier se met à poser des questions à une machine. Écrivez la vôtre.</p><p class="simple__note">Réponses écrites pour le musée, pas générées.</p>',
    );
    const log = root.querySelector<HTMLElement>('.chat__log')!;
    const input = root.querySelector<HTMLInputElement>('.chat__input')!;
    let timer = 0;
    const ask = (question: string) => {
      if (!question.trim()) return;
      clearInterval(timer);
      root.querySelector('.chat__chips')?.remove();
      const q = document.createElement('p');
      q.className = 'is-question';
      q.textContent = question;
      const reply = document.createElement('p');
      log.append(q, reply);
      const text = answer(question);
      const follow = () => (log.scrollTop = log.scrollHeight);
      if (reducedMotion) return void ((reply.textContent = text), follow());
      let n = 0;
      timer = window.setInterval(() => {
        reply.textContent = text.slice(0, (n += 2));
        follow();
        if (n >= text.length) clearInterval(timer);
      }, 25);
    };
    root.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      ask(input.value);
      input.value = '';
    });
    onClick(root, '.chat__chip', (chip) => ask(chip.textContent ?? ''));
    root.addEventListener('keydown', (e) => {
      const chip = (e.target as Element).closest('.chat__chip');
      if (!chip || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      ask(chip.textContent ?? '');
    });
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default chatgpt;
