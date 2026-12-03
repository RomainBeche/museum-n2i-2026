import type { ExhibitModule } from '../../content/types';
import { press, stage } from '../simple';

/** « Une génération protégée »: out of 100 cervical cancers, how many vaccines prevent. */
const CHOICES = [
  {
    label: 'Sans vaccin',
    share: 0,
    text: 'Presque tous les cancers du col de l’utérus sont dus à un virus, le papillomavirus humain (HPV).',
  },
  {
    label: 'Vaccin 2006',
    share: 70,
    text: 'Le premier vaccin vise les types 16 et 18 du virus, responsables d’environ 70 cancers du col sur 100.',
  },
  {
    label: 'Vaccin 2014',
    share: 90,
    text: 'Le vaccin à 9 valences, autorisé fin 2014, couvre environ 90 cancers du col sur 100.',
  },
];

const vaccin: ExhibitModule = {
  mount(host) {
    const cells = '<span></span>'.repeat(100);
    const buttons = CHOICES.map(
      (c, i) =>
        `<button class="button button--ghost" type="button" data-choice="${i}" aria-pressed="false">${c.label}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Cent cancers du col de l’utérus',
      `<div class="vaccin__grid" role="img" aria-label="Cent points, un par cancer">${cells}</div>`,
      `<p>Chaque point représente un cancer du col de l’utérus. Choisissez une protection.</p><div class="simple__buttons">${buttons}</div><p class="simple__note">Ordres de grandeur ; le dépistage reste nécessaire.</p>`,
    );
    const dots = root.querySelectorAll('.vaccin__grid span');
    const choiceButtons = root.querySelectorAll<HTMLButtonElement>('[data-choice]');
    root.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-choice]');
      if (!button) return;
      const choice = CHOICES[Number(button.dataset.choice)]!;
      press(choiceButtons, button);
      dots.forEach((d, i) => d.classList.toggle('is-protected', i < choice.share));
      say(`${choice.text} ${choice.share ? `${choice.share} sur 100 évités.` : ''}`.trim());
    });
    return () => host.replaceChildren();
  },
};
export default vaccin;
