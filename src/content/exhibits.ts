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
import vaccin2006 from '../assets/artworks/2006-vaccin-cancer.svg';
import kepler2014 from '../assets/artworks/2014-kepler-186f.svg';
import paris2015 from '../assets/artworks/2015-accord-de-paris.svg';
import alphago2016 from '../assets/artworks/2016-alphago.svg';
import webb2021 from '../assets/artworks/2021-james-webb.svg';
import chatgpt2022 from '../assets/artworks/2022-chatgpt.svg';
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
  {
    id: 'chatgpt',
    year: 2022,
    title: 'ChatGPT, une question au monde',
    shortDescription:
      'Fin novembre 2022, ChatGPT est ouvert au public. Pour la première fois, n’importe qui peut converser avec une intelligence artificielle, dans sa propre langue.',
    extendedDescription:
      'Le programme a appris à prédire la suite d’un texte à partir d’une immense quantité d’écrits. Il rédige, résume, traduit, explique. En deux mois, environ cent millions de personnes l’essaient. Il peut aussi se tromper avec assurance : apprendre à vérifier devient plus important que jamais.',
    whyItMatters:
      'Parce que l’intelligence artificielle est sortie des laboratoires pour entrer dans la vie de tout le monde, et pose des questions nouvelles sur le travail, l’école et la vérité.',
    cover: {
      src: chatgpt2022,
      alt: 'Une fenêtre de discussion, avec en son centre le logo d’OpenAI et, en bas, un curseur qui clignote.',
    },
    media: {
      type: 'component',
      label: 'Une fenêtre de discussion',
      load: () => import('../exhibits/chatgpt-2022/index').then((m) => m.default),
    },
    accent: '#cfe8d8',
    format: 'wide', // the SVG is 1440 × 800
  },
  {
    id: 'james-webb',
    year: 2021,
    title: 'Le télescope James-Webb',
    shortDescription:
      'Le 25 décembre 2021, une Ariane 5 décolle de Kourou avec le plus grand télescope jamais envoyé dans l’espace, fruit de vingt ans de travail.',
    extendedDescription:
      'Construit par les agences spatiales américaine, européenne et canadienne, il voyage plié puis se déploie seul dans l’espace : un bouclier grand comme un court de tennis, et un miroir de 6,5 mètres fait de 18 segments couverts d’or. Installé à 1,5 million de kilomètres de la Terre, il observe l’infrarouge, la lumière des toutes premières galaxies.',
    whyItMatters:
      'Parce qu’il nous montre l’Univers tel qu’il était il y a plus de 13 milliards d’années, et qu’il est né de la coopération de milliers de personnes de nombreux pays.',
    cover: {
      src: webb2021,
      alt: 'Un grand miroir doré fait d’hexagones, devant un ciel étoilé ; sous lui, un bouclier aux reflets roses, et une fusée qui décolle dans une gerbe de lumière.',
    },
    media: {
      type: 'component',
      label: 'Le déploiement, étape par étape',
      load: () => import('../exhibits/webb-2021/index').then((m) => m.default),
    },
    accent: '#f6c96a',
    format: 'tall', // the SVG is 800 × 1350
  },
  {
    id: 'alphago',
    year: 2016,
    title: 'AlphaGo, le coup 37',
    shortDescription:
      'En mars 2016 à Séoul, le programme AlphaGo bat Lee Sedol, l’un des meilleurs joueurs de go du monde, par 4 parties à 1.',
    extendedDescription:
      'Le go était réputé trop subtil pour les machines : il y a plus de positions possibles que d’atomes dans l’Univers observable. AlphaGo, conçu par DeepMind, a appris avec des réseaux de neurones, en étudiant des parties humaines puis en jouant contre lui-même. Son 37e coup de la deuxième partie a stupéfié les experts ; le 78e coup de Lee Sedol, dans la quatrième, lui a offert sa seule victoire.',
    whyItMatters:
      'Parce qu’une machine a fait preuve de créativité, et que les joueurs humains ont ensuite appris de ses coups. Les mêmes méthodes servent aujourd’hui à la recherche scientifique.',
    cover: {
      src: alphago2016,
      alt: 'Un plateau de go en perspective, couvert de pierres noires et blanches ; une pierre noire lumineuse s’élève et se ramifie en un réseau de neurones bleu.',
    },
    media: {
      type: 'component',
      label: 'Les cinq parties du match',
      load: () => import('../exhibits/alphago-2016/index').then((m) => m.default),
    },
    accent: '#8fd6ff',
    format: 'square', // the SVG is 1000 × 1000
  },
  {
    id: 'accord-de-paris',
    year: 2015,
    title: 'L’Accord de Paris',
    shortDescription:
      'Le 12 décembre 2015, à la COP21 de Paris, 195 délégations adoptent ensemble un accord pour limiter le réchauffement climatique.',
    extendedDescription:
      'Pour la première fois, presque tous les pays du monde s’engagent : contenir la hausse des températures bien en dessous de 2 °C par rapport à l’ère préindustrielle, et poursuivre les efforts pour la limiter à 1,5 °C. Chaque pays fixe ses propres objectifs et doit les relever tous les cinq ans.',
    whyItMatters:
      'Parce que le climat ne connaît pas de frontières, et que le monde entier a prouvé qu’il pouvait se mettre d’accord. Il reste à tenir ces promesses.',
    cover: {
      src: paris2015,
      alt: 'La Terre portée par des mains de toutes les couleurs de peau, sous la tour Eiffel, dans un ciel de crépuscule.',
    },
    media: {
      type: 'component',
      label: 'Le coup de marteau qui plie la courbe',
      load: () => import('../exhibits/paris-2015/index').then((m) => m.default),
    },
    accent: '#8fe0a0',
    format: 'landscape', // the SVG is 1160 × 840
  },
  {
    id: 'kepler-186f',
    year: 2014,
    title: 'Kepler-186f, une autre Terre ?',
    shortDescription:
      'En avril 2014, des astronomes annoncent Kepler-186f : la première planète de la taille de la Terre découverte dans la zone habitable d’une autre étoile.',
    extendedDescription:
      'Elle se trouve à environ 500 années-lumière, dans la constellation du Cygne, et tourne en 130 jours autour d’une naine rouge, plus petite et plus froide que le Soleil. Elle est à peine plus grande que la Terre, et à la bonne distance de son étoile pour que de l’eau liquide puisse exister à sa surface. Le télescope spatial Kepler l’a repérée en guettant la petite baisse de lumière de l’étoile quand la planète passe devant.',
    whyItMatters:
      'Parce qu’elle a montré que des mondes semblables au nôtre existent ailleurs, et rendu un peu plus concrète une très vieille question : sommes-nous seuls ?',
    cover: {
      src: kepler2014,
      alt: 'Une planète rocheuse et bleutée, avec un océan sur lequel dérivent des nuages, sous un immense soleil rouge.',
    },
    media: {
      type: 'component',
      label: 'Trouver la zone habitable',
      load: () => import('../exhibits/kepler-2014/index').then((m) => m.default),
    },
    accent: '#ff9a70',
    format: 'small', // the SVG is 700 × 880
  },
  {
    id: 'vaccin-hpv',
    year: 2006,
    title: 'Le premier vaccin contre un cancer',
    shortDescription:
      'En juin 2006, les États-Unis autorisent le premier vaccin contre le papillomavirus humain (HPV), responsable de presque tous les cancers du col de l’utérus.',
    extendedDescription:
      'Pour la première fois, un vaccin protège contre un cancer en empêchant l’infection qui le provoque. Il vise les types 16 et 18 du virus, à l’origine d’environ 70 % des cancers du col. En 2014, un vaccin à neuf valences porte la protection à environ 90 %. Là où la vaccination est large, ces cancers reculent nettement.',
    whyItMatters:
      'Parce qu’une génération entière peut grandir à l’abri d’un cancer, et que l’Organisation mondiale de la santé vise désormais à l’éliminer.',
    cover: {
      src: vaccin2006,
      alt: 'Un dôme de lumière abrite des jeunes filles de toutes les origines ; des virus hérissés rebondissent sur sa paroi.',
    },
    media: {
      type: 'component',
      label: 'Cent cancers, combien évités ?',
      load: () => import('../exhibits/vaccin-2006/index').then((m) => m.default),
    },
    accent: '#f2b8c6',
    format: 'portrait', // the SVG is 800 × 1000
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

/** The full corridor: one exhibit per slot of YEARS, 2046 → 2006. */
export const collection = buildCollection(entries);
