import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le village sans horloge »: three questions find your chronotype, then
 * the dial shows the day the village gives you.
 */
export const QUESTIONS = [
  {
    q: 'Sans réveil, à quelle heure vous réveillez-vous ?',
    a: ['Avant 6 h', 'Vers 8 h', 'Après 10 h'],
  },
  {
    q: 'Quand avez-vous les idées les plus claires ?',
    a: ['Le matin', 'En début d’après-midi', 'Le soir'],
  },
  { q: 'Un dîner entre amis à 22 h, c’est…', a: ['Bien trop tard', 'Parfait', 'Un peu tôt'] },
] as const;
export const PROFILES = [
  {
    label: 'Alouette',
    wake: 5,
    work: [6, 13],
    sleep: 21,
    text: 'Vous êtes une alouette : debout à 5 h, au travail à 6 h, au lit à 21 h. La boulangerie et l’équipe du matin de l’hôpital comptent sur vous.',
  },
  {
    label: 'Colibri',
    wake: 7,
    work: [9, 16],
    sleep: 23,
    text: 'Vous êtes un colibri, le rythme le plus courant : debout à 7 h, au lit à 23 h.',
  },
  {
    label: 'Hibou',
    wake: 11,
    work: [14, 21],
    sleep: 3,
    text: 'Vous êtes un hibou : debout à 11 h, au travail l’après-midi, au lit à 3 h. Avant, on vous réveillait à 7 h ; ici, plus jamais.',
  },
] as const;
/** Scores 0–6 → profile: mostly early answers make an alouette. */
export const profileFor = (score: number) => PROFILES[score <= 1 ? 0 : score <= 4 ? 1 : 2]!;

const arc = (from: number, to: number) => {
  const p = (h: number) => {
    const a = (h / 24) * 2 * Math.PI - Math.PI / 2;
    return `${(100 + 80 * Math.cos(a)).toFixed(1)} ${(100 + 80 * Math.sin(a)).toFixed(1)}`;
  };
  return `M${p(from)} A80 80 0 ${(to - from + 24) % 24 > 12 ? 1 : 0} 1 ${p(to)}`;
};

const horloge: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Votre horloge intérieure',
      `<svg class="horloge" viewBox="0 0 200 200" role="img" aria-label="Une journée de 24 heures">
        <circle cx="100" cy="100" r="80" fill="none" stroke="#263552" stroke-width="18"/>
        <path class="horloge__sleep" fill="none" stroke="#6a5ab0" stroke-width="18"/>
        <path class="horloge__work" fill="none" stroke="#f2c36b" stroke-width="18"/>
        <text class="horloge__label" x="100" y="106" text-anchor="middle" fill="#f3e9d2" font-size="16">?</text>
        <g fill="#cdbfa3" font-size="10" text-anchor="middle"><text x="100" y="12">0 h</text><text x="194" y="104">6 h</text><text x="100" y="198">12 h</text><text x="6" y="104">18 h</text></g>
      </svg>`,
      `<p>Ici, pas d’horaire imposé : chacun vit à son rythme. Trouvons le vôtre. <span class="simple__note">Violet : sommeil. Or : travail.</span></p>
       <p class="horloge__question"></p>
       <div class="simple__buttons horloge__answers"></div>`,
    );
    const question = root.querySelector('.horloge__question')!;
    const answers = root.querySelector('.horloge__answers')!;
    let step = 0;
    let score = 0;
    const ask = () => {
      const current = QUESTIONS[step];
      if (current) {
        question.textContent = `${step + 1}/3 — ${current.q}`;
        answers.innerHTML = current.a
          .map(
            (a, i) =>
              `<button class="button button--ghost" type="button" data-answer="${i}">${a}</button>`,
          )
          .join('');
        return;
      }
      const p = profileFor(score);
      root.querySelector('.horloge__sleep')!.setAttribute('d', arc(p.sleep, p.wake));
      root.querySelector('.horloge__work')!.setAttribute('d', arc(p.work[0], p.work[1]));
      root.querySelector('.horloge__label')!.textContent = p.label;
      question.textContent = '';
      answers.innerHTML =
        '<button class="button button--primary" type="button" data-again>Refaire le test</button>';
      say(`${p.text} Dans le quartier, les burn-out ont reculé d’un tiers.`);
    };
    onClick(root, '[data-answer]', (b) => {
      score += Number(b.dataset.answer);
      step++;
      ask();
    });
    onClick(root, '[data-again]', () => {
      step = score = 0;
      say('');
      ask();
    });
    ask();
    return () => host.replaceChildren();
  },
};
export default horloge;
