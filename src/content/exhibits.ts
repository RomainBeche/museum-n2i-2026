/**
 * ✏️  THE file to edit to add or replace exhibits.
 *
 * Each year listed in YEARS (collection.ts) has a frame in the corridor. Years
 * without an entry here show the shared « Souvenir à restaurer » placeholder.
 * To fill a year, add an entry with that `year`; its corridor position is
 * computed.
 */
import pacte2046 from '../assets/artworks/2046-pacte-planete-reparee.svg';
import parlement2045 from '../assets/artworks/2045-parlement-des-ia.svg';
import organe2042 from '../assets/artworks/2042-organe-qui-repousse.svg';
import hiver2039 from '../assets/artworks/2039-sommeil-d-hiver.svg';
import mars2037 from '../assets/artworks/2037-mars.svg';
import horloge2036 from '../assets/artworks/2036-village-sans-horloge.svg';
import nuits2035 from '../assets/artworks/2035-cinema-des-nuits.svg';
import baleines2033 from '../assets/artworks/2033-baleines.svg';
import paludisme2032 from '../assets/artworks/2032-paludisme.svg';
import ville2031 from '../assets/artworks/2031-ville-sans-dechets.svg';
import turbino2028 from '../assets/artworks/2028-mr-turbino.svg';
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

export const entries: ExhibitEntry[] = [
  {
    id: 'pacte-planete-reparee',
    year: 2046,
    title: 'Le Pacte de la Planète Réparée',
    shortDescription:
      'En 2046, pour la première fois depuis la révolution industrielle, la concentration de CO₂ dans l’atmosphère diminue. Les relevés du Mauna Loa, à Hawaï, le confirment mois après mois.',
    extendedDescription:
      'La courbe mesurée depuis 1958 par Charles Keeling n’avait jamais cessé de monter. Après l’Accord de Paris de 2015, il a fallu trente ans de transition : la fin du charbon, des réseaux électriques entièrement renouvelables, des forêts et des sols restaurés. Le pic est atteint vers 2040 ; six ans plus tard, la courbe redescend, et la banquise arctique gagne à nouveau du terrain chaque été.',
    whyItMatters:
      'Parce qu’il répond à la promesse faite à Paris en 2015, au bout de ce couloir : la planète pouvait être réparée, et elle l’a été, ensemble.',
    cover: {
      src: pacte2046,
      alt: 'Un ours polaire sur une banquise épaisse ; derrière lui, au bord de l’eau, une ville aux toits bleus entourée d’éoliennes, sous un ciel clair.',
    },
    media: {
      type: 'component',
      label: 'Les relevés du Mauna Loa, de 1958 à 2046',
      load: () => import('../exhibits/pacte-2046/index').then((m) => m.default),
    },
    accent: '#8fc4f0',
    format: 'landscape', // the SVG is 1160 × 840
  },
  {
    id: 'parlement-des-ia',
    year: 2045,
    title: 'Le Parlement des IA sans pouvoir',
    shortDescription:
      'En 2045, des intelligences artificielles conçues pour n’avoir ni ambition ni intérêt propre rédigent des propositions de loi. Elles ne votent pas : elles chiffrent les conséquences de chaque choix sur cinquante ans, et les citoyens décident.',
    extendedDescription:
      'L’idée vient des conventions citoyennes, comme celle sur le climat en France en 2019, où des citoyens tirés au sort étudiaient un sujet avant de proposer des lois. Il leur manquait le temps et les calculs. Les IA du Parlement apportent les chiffres, sources ouvertes, et chaque promesse électorale doit désormais passer l’épreuve de leur calcul avant le vote.',
    whyItMatters:
      'Parce que décider en connaissance de cause n’est plus réservé aux experts, et que le pouvoir est resté aux humains.',
    cover: {
      src: parlement2045,
      alt: 'Une salle sombre où de petites sphères de lumière flottent autour d’une grande table vide, face à une foule attentive vue de dos.',
    },
    media: {
      type: 'component',
      label: 'Voter avec cinquante ans d’avance',
      load: () => import('../exhibits/parlement-2045/index').then((m) => m.default),
    },
    accent: '#cfe8ff',
    format: 'wide', // the SVG is 1440 × 800
  },
  {
    id: 'organe-qui-repousse',
    year: 2042,
    title: 'Le premier organe qui repousse',
    shortDescription:
      'En 2042, une injection de cellules souches réveille chez l’humain la capacité de régénérer un doigt, un foie ou un morceau de rein, comme le fait la salamandre.',
    extendedDescription:
      'Le foie humain savait déjà se reconstruire en partie. En 2006, Shinya Yamanaka avait montré qu’on pouvait reprogrammer des cellules adultes en cellules souches (prix Nobel 2012). Trente-six ans plus tard, ces cellules, guidées par les signaux qu’utilisent l’axolotl et la salamandre, reforment os, nerfs et vaisseaux. Les patients repartent chez eux après quelques semaines, guéris par leur propre corps.',
    whyItMatters:
      'Parce que les greffes et les amputations deviennent des exceptions, et que des millions de personnes n’attendent plus un donneur.',
    cover: {
      src: organe2042,
      alt: 'Une main dont le doigt perdu se reforme en fines lueurs dorées, dans l’obscurité.',
    },
    media: {
      type: 'component',
      label: 'Suivre une repousse, semaine après semaine',
      load: () => import('../exhibits/organe-2042/index').then((m) => m.default),
    },
    accent: '#f6c96a',
    format: 'square', // the SVG is 1000 × 1000
  },
  {
    id: 'sommeil-d-hiver',
    year: 2039,
    title: 'Le premier sommeil d’hiver humain',
    shortDescription:
      'En 2039, des patients gravement blessés ou en attente de greffe sont plongés pour la première fois en hibernation contrôlée, comme les ours.',
    extendedDescription:
      'Les médecins refroidissaient déjà le corps pour protéger le cerveau après un arrêt cardiaque, et dès 2019, des essais aux États-Unis avaient plongé des blessés graves dans un froid profond pour gagner du temps en chirurgie. Le sommeil d’hiver va plus loin : le cœur ne bat plus que quelques fois par minute, les lésions cessent de s’aggraver, et les médecins gagnent des semaines.',
    whyItMatters:
      'Parce que le temps, ennemi des urgences, devient un allié. Et parce que la même technique rend possibles les longs voyages spatiaux.',
    cover: {
      src: hiver2039,
      alt: 'Une capsule couverte de givre lumineux dans une chambre d’hôpital silencieuse ; sur un écran, un cœur qui bat à 4 battements par minute.',
    },
    media: {
      type: 'component',
      label: 'Plonger une patiente dans le sommeil d’hiver',
      load: () => import('../exhibits/hiver-2039/index').then((m) => m.default),
    },
    accent: '#bfe8ff',
    format: 'small', // the SVG is 700 × 880
  },
  {
    id: 'premiers-pas-sur-mars',
    year: 2037,
    title: 'Les premiers pas sur Mars',
    shortDescription:
      'En 2037, un équipage international pose le pied sur Mars après sept mois de voyage. Sa première photo est prise par un robot qui l’attendait depuis des années.',
    extendedDescription:
      'Les explorateurs se posent dans le cratère Jezero, un ancien lac où le robot Perseverance prélève des roches depuis 2021. Ils plantent un drapeau commun à toute l’humanité et envoient un message à la Terre, qui met une dizaine de minutes à arriver. Leur mission : chercher dans les sédiments des traces d’une vie passée.',
    whyItMatters:
      'Parce que, pour la première fois, des humains ont marché sur une autre planète, au nom de tous.',
    cover: {
      src: mars2037,
      alt: 'Un astronaute debout sur un sol rouge et rocailleux, tenant un drapeau bleu figurant la Terre ; un robot à six roues l’attend ; dans un ciel couleur saumon brille un minuscule point bleu.',
    },
    media: {
      type: 'component',
      label: 'Les premières heures sur Mars',
      load: () => import('../exhibits/mars-2037/index').then((m) => m.default),
    },
    accent: '#e8b090',
    format: 'portrait', // the SVG is 800 × 1000
  },
  {
    id: 'village-sans-horloge',
    year: 2036,
    title: 'Le village sans horloge',
    shortDescription:
      'En 2036, des quartiers expérimentaux remplacent les horaires fixes par des rythmes individuels, calés sur l’horloge biologique de chacun.',
    extendedDescription:
      'En 2017, le prix Nobel de médecine récompensait la découverte des gènes de l’horloge biologique. Vingt ans plus tard, l’école, le travail et les commerces s’organisent par plages : les « alouettes » commencent à l’aube, les « hiboux » l’après-midi. On dort, on travaille et on mange quand le corps est le plus performant. Les burn-out et les maladies liées au manque de sommeil reculent nettement.',
    whyItMatters: 'Parce que le temps s’est enfin adapté aux humains, et non l’inverse.',
    cover: {
      src: horloge2036,
      alt: 'Une même rue coupée en deux : à gauche, le soleil se couche et les fenêtres s’allument ; à droite, le soleil se lève sur des façades claires et des passants qui partent au travail.',
    },
    media: {
      type: 'component',
      label: 'Trouver son rythme',
      load: () => import('../exhibits/horloge-2036/index').then((m) => m.default),
    },
    accent: '#f2c36b',
    format: 'landscape', // the SVG is 1160 × 840
  },
  {
    id: 'cinema-des-nuits',
    year: 2035,
    title: 'Le cinéma des nuits',
    shortDescription:
      'En 2035, un bandeau lit l’activité du cerveau pendant le sommeil, et une IA la transforme en images à revoir à volonté. Son but est médical : repérer tôt les troubles du sommeil, le stress post-traumatique et les signes précoces des maladies neurodégénératives.',
    extendedDescription:
      'Dès 2023, des chercheurs japonais avaient reconstruit des images vues par des volontaires à partir de leur activité cérébrale. Le bandeau rend cette lecture possible à la maison, nuit après nuit. Certains troubles, comme bouger pendant ses rêves, peuvent annoncer une maladie de Parkinson des années à l’avance. Partager un rêve en famille n’est qu’un bonus.',
    whyItMatters: 'Parce que nos nuits, longtemps muettes, parlent enfin à nos médecins.',
    cover: {
      src: nuits2035,
      alt: 'Une personne endormie, un bandeau lumineux sur le front ; au-dessus d’elle, des images de rêve s’envolent comme des photogrammes de film dans la nuit étoilée.',
    },
    media: {
      type: 'component',
      label: 'Revoir une nuit, heure par heure',
      load: () => import('../exhibits/nuits-2035/index').then((m) => m.default),
    },
    accent: '#a89ae8',
    format: 'square', // the SVG is 1000 × 1000
  },
  {
    id: 'reponse-des-baleines',
    year: 2033,
    title: 'Le jour où les baleines ont répondu',
    shortDescription:
      'En 2033, des chercheurs décodent enfin une partie du langage des cachalots et leur envoient une réponse. Le premier « dialogue » dure onze minutes.',
    extendedDescription:
      'Depuis 2020, le projet CETI écoute les cachalots au large de la Dominique. En 2024, il révélait un véritable « alphabet » dans leurs codas, ces suites de clics au rythme précis. Neuf ans plus tard, une réponse émise depuis un petit bateau est répétée par une baleine, qui y ajoute une coda nouvelle. Dans les semaines qui suivent, les cachalots reviennent près des côtes et semblent attendre quelque chose.',
    whyItMatters:
      'Parce que l’humanité a parlé, pour la première fois, avec une autre espèce intelligente, et que cela a changé notre façon de protéger les océans.',
    cover: {
      src: baleines2033,
      alt: 'Sous un petit bateau à la surface, un cachalot géant remonte des profondeurs ; dans son œil se reflète la lumière bleue d’un écran de traduction.',
    },
    media: {
      type: 'component',
      label: 'Répondre aux cachalots',
      load: () => import('../exhibits/baleines-2033/index').then((m) => m.default),
    },
    accent: '#8fe8ff',
    format: 'tall', // the SVG is 800 × 1350
  },
  {
    id: 'paludisme-pour-tous',
    year: 2032,
    title: 'Le vaccin contre le paludisme pour tous',
    shortDescription:
      'En 2032, un vaccin très efficace contre le paludisme est distribué gratuitement dans toutes les régions touchées. Les enfants ne meurent plus de fièvre.',
    extendedDescription:
      'Le paludisme tuait encore plus de 600 000 personnes par an au début des années 2020, surtout des enfants de moins de cinq ans en Afrique. Les premiers vaccins, RTS,S en 2021 puis R21 en 2023, ont ouvert la voie. Le vaccin de 2032 protège durablement, se conserve sans réfrigérateur et arrive partout : par la route, par le fleuve, par drone.',
    whyItMatters:
      'Parce qu’une maladie vieille de plusieurs millénaires recule enfin. Les écoles se remplissent et les familles respirent.',
    cover: {
      src: paludisme2032,
      alt: 'Une salle de classe baignée de lumière matinale, remplie d’enfants souriants ; au tableau : « 32 présents · 0 absent ».',
    },
    media: {
      type: 'component',
      label: 'Livrer le vaccin à la vallée',
      load: () => import('../exhibits/paludisme-2032/index').then((m) => m.default),
    },
    accent: '#f2c36b',
    format: 'portrait', // the SVG is 800 × 1000
  },
  {
    id: 'ville-sans-dechets',
    year: 2031,
    title: 'La première ville sans déchets',
    shortDescription:
      'En 2031, une ville de plusieurs millions d’habitants recycle ou réutilise la totalité de ses matières. Ses décharges ferment et deviennent des parcs.',
    extendedDescription:
      'Le village japonais de Kamikatsu s’était lancé dès 2003, en triant ses déchets en plus de quarante catégories ; Ljubljana, en Slovénie, recyclait déjà plus de la moitié des siens. En 2031, une métropole y parvient entièrement : consigne partout, ateliers de réparation dans chaque quartier, compost collectif. Des milliers de nouveaux métiers apparaissent, et le modèle est copié par des dizaines de villes voisines.',
    whyItMatters:
      'Parce que réparer plutôt que jeter est devenu la norme, et que la ville a montré que c’était possible à très grande échelle.',
    cover: {
      src: ville2031,
      alt: 'Une ville aux toits végétalisés ; au premier plan, une colline couverte d’arbres, ancienne décharge devenue parc, et un « atelier de réparation » aux vitrines éclairées.',
    },
    media: {
      type: 'component',
      label: 'Donner une seconde vie aux objets',
      load: () => import('../exhibits/ville-2031/index').then((m) => m.default),
    },
    accent: '#6fbf6a',
    format: 'wide', // the SVG is 1440 × 800
  },
  {
    id: 'mr-turbino',
    year: 2028,
    title: 'Mr Turbino, la flotte des mille ports',
    shortDescription:
      'Inventé en 2026 par un Français et vainqueur du concours Lépine, Mr Turbino aspire les déchets du fond des mers sans abîmer la vie marine. Deux ans plus tard, mille ports ont chacun leur Turbino.',
    extendedDescription:
      'Les fonds des ports accumulaient des décennies de déchets : filets abandonnés, pneus, plastiques. Mr Turbino les repère, les aspire un à un et épargne le sable, les algues et les poissons. Après le premier port pilote, les commandes affluent du monde entier. Dans les ports nettoyés, les herbiers, véritables nurseries des poissons, reviennent.',
    whyItMatters:
      'Parce qu’une invention de concours est devenue, en deux ans, une flotte au service de tous les océans.',
    cover: {
      src: turbino2028,
      alt: 'Un robot sous-marin jaune aspire des déchets au fond de la mer ; derrière lui, les herbiers repoussent et des poissons dorés reviennent.',
    },
    media: {
      type: 'component',
      label: 'Piloter Mr Turbino',
      load: () => import('../exhibits/turbino-2028/index').then((m) => m.default),
    },
    accent: '#f2b84a',
    format: 'landscape', // the SVG is 1160 × 840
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
