/**
 * ✏️  THE file to edit to add or replace exhibits.
 *
 * Each year listed in YEARS (collection.ts) has a frame in the corridor. Years
 * without an entry here show the shared « Souvenir à restaurer » placeholder.
 * To fill a year, add an entry with that `year`; its corridor position is
 * computed.
 */
import archives2046 from '../assets/artworks/2046-archives-avenir.svg';
import { buildCollection } from './collection';
import type { ExhibitEntry } from './types';

const base = import.meta.env.BASE_URL;

export const entries: ExhibitEntry[] = [
  {
    id: 'archives-avenir-desirable',
    year: 2046,
    title: 'Les archives d’un avenir désirable',
    shortDescription:
      'Sous un arbre de lumière, chaque sphère garde la trace d’une réussite partagée : une ville qui respire, une maladie vaincue, une forêt revenue.',
    extendedDescription:
      'En 2046, l’humanité a pris l’habitude d’archiver ce qui a marché, pas seulement ce qui a échoué. Ces archives ne sont pas des musées figés : on y vient en famille, pour se souvenir qu’un avenir désirable se construit pas à pas.',
    whyItMatters:
      'Parce que se souvenir de ce qui fonctionne donne le courage de recommencer. C’est le premier souvenir du voyage, et le plus fragile.',
    cover: {
      src: archives2046,
      alt: 'Un grand arbre au crépuscule dont les branches portent des sphères de lumière dorée et verte ; un adulte et un enfant le regardent depuis une colline, devant une ville aux toits végétalisés.',
    },
    media: {
      type: 'image',
      src: archives2046,
      alt: 'Un grand arbre au crépuscule dont les branches portent des sphères de lumière dorée et verte ; un adulte et un enfant le regardent depuis une colline, devant une ville aux toits végétalisés.',
    },
    accent: '#e9b765',
    format: 'portrait', // the SVG is 800 × 1000
  },
  {
    id: 'exemple-video',
    year: 2045,
    title: 'Exemple de vidéo',
    shortDescription:
      'Démonstration du format vidéo : des cellules lumineuses qui naissent et grandissent. Remplacez ce fichier par votre propre film.',
    whyItMatters:
      'Un souvenir peut être un mouvement : une expérience scientifique, un témoignage, un geste filmé.',
    media: {
      type: 'video',
      src: `${base}media/demo-video.webm`,
      description:
        'Animation sans son : des cellules dorées apparaissent, se divisent et emplissent doucement l’écran.',
    },
    accent: '#d9a25b',
  },
  {
    id: 'exemple-interactif',
    year: 2043,
    title: 'Exemple de contenu interactif',
    shortDescription:
      'Démonstration d’une page interactive autonome : faites glisser le curseur pour végétaliser une petite ville et la rafraîchir.',
    whyItMatters: 'Certains souvenirs se comprennent mieux en les manipulant qu’en les regardant.',
    media: {
      type: 'interactive',
      src: `${base}exhibits/demo-interactive/index.html`,
      title: 'Ville à végétaliser : curseur de végétalisation et température',
    },
    accent: '#7fb39a',
  },
  {
    id: 'exemple-mini-jeu',
    year: 2041,
    title: 'Exemple de mini-jeu',
    shortDescription:
      'Démonstration du format mini-jeu : réparez un bol brisé en comblant chaque fissure d’or, à la souris ou au clavier.',
    whyItMatters: 'Réparer plutôt que remplacer : un objet réparé raconte une histoire.',
    media: {
      type: 'game',
      label: 'Mini-jeu : réparer le bol',
      load: () => import('../exhibits/demo-game/index').then((m) => m.default),
    },
    accent: '#e2b04a',
  },
  {
    id: 'exemple-composant',
    year: 2040,
    title: 'Exemple de composant',
    shortDescription:
      'Démonstration d’un composant sur mesure : rallumez les étoiles qui s’effacent pour lire les fragments de souvenirs qu’elles gardent.',
    whyItMatters: 'Les souvenirs du futur s’estompent ; chacun peut les rallumer.',
    media: {
      type: 'component',
      label: 'Constellation de souvenirs',
      load: () => import('../exhibits/demo-component/index').then((m) => m.default),
    },
    accent: '#9fb7e0',
  },
];

/** The full corridor: one exhibit per year of YEARS, 2046 → 2006. */
export const collection = buildCollection(entries);
