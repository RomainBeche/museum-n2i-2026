import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « La réponse des baleines »: sperm whales speak in codas, rhythms of clicks.
 * Three exchanges: listen, answer with the right rhythm, and the dialogue
 * grows to its eleven historic minutes.
 */
export const ROUNDS = [
  {
    whale: [0, 0.2, 0.4, 0.9, 1.1],
    replies: [
      [0, 0.5, 1, 1.5],
      [0, 0.2, 0.4, 0.9, 1.1],
      [0, 0.15, 0.3, 0.45, 0.6, 0.75],
    ],
    right: 1,
    minutes: 2,
    meaning: 'Vous avez répété sa coda : en langage cachalot, c’est « je suis là ».',
  },
  {
    whale: [0, 0.3, 0.6, 0.9, 1.2, 1.3],
    replies: [
      [0, 0.3, 0.6, 0.9, 1.2, 1.3],
      [0, 0.2, 0.4, 0.9, 1.1],
      [0, 0.6, 1.2],
    ],
    right: 0,
    minutes: 4,
    meaning:
      'Elle accélère la fin de sa phrase, vous la suivez. Deux autres baleines s’approchent.',
  },
  {
    whale: [0, 0.4, 0.5, 0.6, 1.0],
    replies: [
      [0, 0.1, 0.2, 0.3],
      [0, 0.5, 1, 1.5],
      [0, 0.4, 0.5, 0.6, 1.0],
    ],
    right: 2,
    minutes: 5,
    meaning: 'Elle ajoute une note nouvelle, que personne n’avait jamais entendue.',
  },
] as const;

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

const dots = (times: readonly number[]) =>
  `<span class="coda">${times.map((t) => `<i style="left:${t * 60}%"></i>`).join('')}</span>`;

const baleines: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Au large de la Dominique',
      `<div class="baleines">
         <p class="baleines__round"></p>
         <button class="button button--primary" type="button" data-listen>Écouter la baleine</button>
         <div data-whale></div>
         <p class="baleines__time">Dialogue : 0 min</p>
       </div>`,
      `<p>Les cachalots se parlent en « codas », des suites de clics au rythme précis. Écoutez (le son est discret), puis répondez avec le même rythme.</p>
       <div class="simple__buttons baleines__replies"></div>`,
    );
    const round = root.querySelector('.baleines__round')!;
    const whale = root.querySelector('[data-whale]')!;
    const time = root.querySelector('.baleines__time')!;
    const replies = root.querySelector('.baleines__replies')!;
    let r = 0;
    let minutes = 0;
    const show = () => {
      const current = ROUNDS[r];
      if (!current) {
        replies.replaceChildren();
        whale.replaceChildren();
        round.textContent = 'Fin du premier dialogue';
        return say(
          'Onze minutes. Puis la baleine replonge. Ce jour-là, le monde entier a retenu son souffle.',
        );
      }
      round.textContent = `Échange ${r + 1} sur ${ROUNDS.length}`;
      whale.innerHTML = dots(current.whale);
      replies.innerHTML = current.replies
        .map(
          (rep, i) =>
            `<button class="button button--ghost" type="button" data-reply="${i}" aria-label="Réponse ${i + 1} : ${rep.length} clics">${dots(rep)}</button>`,
        )
        .join('');
    };
    onClick(root, '[data-listen]', () => play(ROUNDS[r]?.whale ?? []));
    onClick(root, '[data-reply]', (button) => {
      const current = ROUNDS[r]!;
      const i = Number(button.dataset.reply);
      play(current.replies[i]!);
      if (i !== current.right)
        return say('Silence. Ce rythme ne veut rien dire pour elle. Réécoutez.');
      minutes += current.minutes;
      time.textContent = `Dialogue : ${minutes} min`;
      say(current.meaning);
      r++;
      show();
    });
    show();
    return () => host.replaceChildren();
  },
};
export default baleines;
