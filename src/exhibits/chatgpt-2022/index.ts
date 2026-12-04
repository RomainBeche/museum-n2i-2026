import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/** « Une question au monde »: three questions, answered in a chat window. */
export const PROMPTS = [
  {
    question: 'Qu’est-ce que ChatGPT ?',
    answer:
      'Un programme qui a appris à prédire la suite d’un texte, entraîné sur une immense quantité d’écrits. On lui parle comme à une personne, et il répond.',
  },
  {
    question: 'Combien de personnes l’ont essayé ?',
    answer:
      'Ouvert au public le 30 novembre 2022, il atteint environ 100 millions d’utilisateurs en deux mois : du jamais vu pour une application.',
  },
  {
    question: 'Peut-on tout croire ?',
    answer:
      'Non. Il peut se tromper avec beaucoup d’assurance. Vérifiez toujours les faits importants auprès de vraies sources.',
  },
];

const chatgpt: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const buttons = PROMPTS.map(
      (p, i) =>
        `<button class="button button--ghost" type="button" data-prompt="${i}">${p.question}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Fin novembre 2022',
      '<div class="chat" aria-live="polite" tabindex="0" aria-label="Conversation"><span class="chat__cursor" aria-hidden="true"></span></div>',
      `<p>Une simple fenêtre de discussion, et le monde entier se met à poser des questions à une machine. Posez-en une.</p><div class="simple__buttons">${buttons}</div><p class="simple__note">Réponses écrites pour le musée, pas générées.</p>`,
    );
    const chat = root.querySelector<HTMLElement>('.chat')!;
    const cursor = chat.querySelector('.chat__cursor')!;
    let timer = 0;
    root.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-prompt]');
      if (!button) return;
      clearInterval(timer);
      const { question, answer } = PROMPTS[Number(button.dataset.prompt)]!;
      const ask = document.createElement('p');
      ask.className = 'is-question';
      ask.textContent = question;
      const reply = document.createElement('p');
      cursor.before(ask, reply);
      const follow = () => (chat.scrollTop = chat.scrollHeight);
      follow();
      say('');
      if (reducedMotion) return void ((reply.textContent = answer), follow());
      let n = 0;
      timer = window.setInterval(() => {
        reply.textContent = answer.slice(0, (n += 2));
        follow();
        if (n >= answer.length) clearInterval(timer);
      }, 25);
    });
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default chatgpt;
