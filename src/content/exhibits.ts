/**
 * ✏️  THE file to edit to add or replace exhibits.
 *
 * Each year listed in YEARS (collection.ts) has a frame in the corridor. Years
 * without an entry here show the shared « Souvenir à restaurer » placeholder.
 * To fill a year, add an entry with that `year`; its corridor position is
 * computed.
 */
import archives2046 from '../assets/artworks/2046-archives-avenir.svg';
import crispr2012 from '../assets/artworks/2012-ciseaux-du-vivant.svg';
import iphone2007 from '../assets/artworks/2007-premier-iphone.svg';
import nuit2007 from '../assets/artworks/2007-nuit-de-l-info.svg';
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
  {
    id: 'crispr-cas9',
    year: 2012,
    title: 'CRISPR-Cas9, les ciseaux du vivant',
    shortDescription:
      'En 2012, Emmanuelle Charpentier et Jennifer Doudna publient une méthode pour couper l’ADN à l’endroit exact que l’on a choisi.',
    extendedDescription:
      'L’outil vient des bactéries, qui s’en servent pour se défendre contre les virus. Une protéine, Cas9, est guidée par un court brin d’ARN jusqu’à la séquence d’ADN qui lui correspond, et la coupe. La cellule répare ensuite la coupure : on peut ainsi éteindre un gène, ou en corriger une lettre. La microbiologiste française Emmanuelle Charpentier et la biochimiste américaine Jennifer Doudna reçoivent le prix Nobel de chimie en 2020.',
    whyItMatters:
      'Parce qu’il devient possible de corriger le vivant lettre par lettre : en 2023, un premier traitement fondé sur CRISPR est autorisé contre la drépanocytose. Un tel pouvoir pose aussi de grandes questions éthiques.',
    cover: {
      src: crispr2012,
      alt: 'Une double hélice d’ADN lumineuse, aux barreaux de couleur, tranchée en son milieu par une paire de ciseaux faits de lumière, dans une gerbe d’étincelles.',
    },
    media: {
      type: 'game',
      label: 'Mini-jeu : les ciseaux du vivant',
      load: () => import('../exhibits/crispr-2012/index').then((m) => m.default),
    },
    accent: '#8ff0e0',
    format: 'tall', // the SVG is 800 × 1350
  },
  // 2007 has two frames, filled in this order: December, then January.
  {
    id: 'premiere-nuit-de-l-info',
    year: 2007,
    title: 'La première Nuit de l’Info',
    shortDescription:
      'En décembre 2007, des étudiants passent pour la première fois une nuit entière à coder ensemble, du coucher au lever du soleil. Une tradition est née.',
    extendedDescription:
      'L’idée vient d’enseignants de Mulhouse et de Sophia Antipolis. Le principe n’a pas changé depuis : le premier jeudi de décembre, au coucher du soleil, un sujet national est dévoilé. Les équipes ont jusqu’à l’aube pour imaginer, coder et livrer une application web, et relever en chemin les défis proposés par des partenaires. En 2023, plus de 5 500 étudiants y participent.',
    whyItMatters:
      'Parce qu’on apprend mieux ensemble, et qu’une nuit suffit pour prouver qu’une idée tient debout. Ce musée lui-même est né d’une Nuit de l’Info : la vingtième, en 2026.',
    cover: {
      src: nuit2007,
      alt: 'Une faculté la nuit, sous un croissant de lune : toutes ses fenêtres sont allumées et des étudiants y travaillent sur leurs ordinateurs. Une banderole « Nuit de l’Info » orne l’entrée, un scooter livre des pizzas, et l’aube rosit déjà l’horizon.',
    },
    media: {
      type: 'component',
      label: 'Une nuit en accéléré, du coucher au lever du soleil',
      load: () => import('../exhibits/nuit-2007/index').then((m) => m.default),
    },
    accent: '#8fa8e8',
    format: 'wide', // the SVG is 1440 × 800
  },
  {
    id: 'premier-iphone',
    year: 2007,
    title: 'Le premier iPhone',
    shortDescription:
      'En janvier 2007, Steve Jobs présente l’iPhone ; il sort en juin. Un écran tactile remplace le clavier, et Internet entre dans la poche de tout le monde.',
    extendedDescription:
      'Le téléphone, le baladeur et le Web tiennent désormais dans un seul objet, piloté du bout des doigts : on fait défiler, on pince pour zoomer. Un an plus tard, la boutique d’applications ouvre, et chacun peut inventer de nouveaux usages. Pour une grande partie de l’humanité, le smartphone devient le premier ordinateur.',
    whyItMatters:
      'Parce qu’un simple geste du bout du doigt a ouvert Internet à des milliards de personnes, sur tous les continents.',
    cover: {
      src: iphone2007,
      alt: 'Un téléphone à écran tactile lumineux, au centre ; tout autour, des mains aux couleurs de peau du monde entier le touchent du bout de l’index.',
    },
    media: {
      type: 'component',
      label: 'Un téléphone tactile à manipuler',
      load: () => import('../exhibits/iphone-2007/index').then((m) => m.default),
    },
    accent: '#9fc4f0',
    format: 'square', // the SVG is 1000 × 1000
  },
];

/** The full corridor: one exhibit per slot of YEARS, 2046 → 2007. */
export const collection = buildCollection(entries);
