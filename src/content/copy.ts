/** All French interface strings, in one place. */
export const copy = {
  museumTitle: 'Musée des Réussites de l’Humanité',
  museumPeriod: '2046 — 2006',
  introPremise:
    'Vous revenez de 2046. Le voyage n’a duré qu’un instant, mais vos souvenirs du futur commencent déjà à s’effacer. Ce musée les conserve : des réussites bien réelles, des inventions encore à venir, et les histoires humaines qui les ont rendues possibles.',
  introStart: 'Commencer la visite',
  introHelp: 'Faites défiler pour avancer · Entrée pour entrer dans une œuvre · Échap pour revenir',
  introHelpSimple: 'Faites défiler pour parcourir les souvenirs, de 2046 à 2006.',
  outroTitle: 'Fin de la visite',
  outroText:
    'Vous voici de retour dans le présent. Ces souvenirs vous appartiennent désormais : à vous de les rendre possibles.',
  outroRestart: 'Revenir au début',
  loading: 'Préparation du couloir…',

  railLabel: 'Œuvres du couloir, par année',
  railItem: (year: number, title: string) => `${year} — ${title}`,
  previous: 'Œuvre précédente',
  next: 'Œuvre suivante',
  switchToSimple: 'Visite simplifiée',
  switchToCorridor: 'Couloir 3D',
  switchToSimpleLabel: 'Passer à la visite simplifiée, sans 3D',
  switchToCorridorLabel: 'Revenir au couloir en 3D',
  inView: (year: number, title: string) => `Œuvre en vue : ${year} — ${title}`,
  enterHint: 'Entrer dans l’œuvre',
  enterHintKey: 'Entrée',
  enterLabel: (year: number, title: string) => `Entrer dans l’œuvre ${year} — ${title}`,
  corridorDescription: 'Couloir du musée',

  exhibitBack: 'Retour au couloir',
  exhibitBackShort: 'Retour',
  infoHide: 'Masquer les informations',
  infoShow: 'Informations',
  whyItMatters: 'Pourquoi ce souvenir compte',
  mediaLoading: 'Chargement du souvenir…',
  mediaError: 'Ce souvenir n’a pas pu être chargé.',
  keyboardHelpExhibit: 'Échap pour revenir · I pour les informations',
  mediaKind: {
    image: 'Image',
    video: 'Vidéo',
    interactive: 'Contenu interactif',
    game: 'Mini-jeu',
    component: 'Expérience',
  },

  placeholderTitle: 'Souvenir à restaurer',
  placeholderShort: (year: number) =>
    `Le souvenir de ${year} s’est effacé pendant le voyage. Il attend que quelqu’un le restaure.`,
  placeholderWhy:
    'Chaque année compte des réussites discrètes. Celle-ci aussi : il reste à la retrouver et à la raconter.',
  placeholderAlt: (year: number) =>
    `Toile vierge, doucement éclairée, portant l’année ${year} en grands chiffres dorés.`,
  placeholderMotif: 'souvenir à restaurer',

  simpleCardEnter: 'Entrer dans l’œuvre',
  webglUnavailable: 'La 3D n’est pas disponible sur cet appareil : voici la visite simplifiée.',
} as const;
