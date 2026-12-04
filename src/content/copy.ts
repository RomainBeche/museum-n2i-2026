/** All French interface strings, in one place. */
export const copy = {
  museumTitle: 'Musée des Réussites de l’Humanité',
  museumPeriod: '2046 — 2006',
  introPremise:
    'Vous revenez de 2046. Le voyage n’a duré qu’un instant, mais vos souvenirs du futur commencent déjà à s’effacer. Ce musée les conserve : des réussites bien réelles, des inventions encore à venir, et les histoires humaines qui les ont rendues possibles.',
  introStart: 'Commencer la visite',
  introHelp: 'Faites défiler pour avancer. Cliquez sur un tableau pour y entrer.',
  loading: 'Préparation du couloir…',

  railLabel: 'Œuvres du couloir, par année',
  railItem: (year: number, title: string) => `${year} — ${title}`,
  previous: 'Œuvre précédente',
  next: 'Œuvre suivante',
  inView: (year: number, title: string) => `Œuvre en vue : ${year} — ${title}`,
  enterHint: 'Entrer dans l’œuvre',
  enterLabel: (year: number, title: string) => `Entrer dans l’œuvre ${year} — ${title}`,
  corridorDescription: 'Couloir du musée',
  doorHint: 'Ouvrir la porte',
  doorLabel: 'Ouvrir la porte au bout du couloir',

  finalTitle: (found: number) => (found > 0 ? 'Félicitations !' : 'Au bout du couloir'),
  finalCount: (found: number, total: number) =>
    found === 0
      ? 'Vous n’avez rouvert aucun souvenir… Ils vous attendent encore dans le couloir.'
      : `Vous avez retrouvé ${found} souvenir${found > 1 ? 's' : ''} sur ${total}…`,
  finalText:
    'Vous voici de retour dans le présent. Ces souvenirs vous appartiennent désormais : à vous de les rendre possibles.',
  finalSecret: 'Et un de plus, que personne ne vous a montré : le vôtre, en 2026.',
  finalRestart: 'Revenir au début',
  finalBack: 'Retourner dans le couloir',

  mirrorCaption: 'Un souvenir manquait à la collection : le vôtre. 2026, l’année où tout commence.',
  mirrorExit: 'Faites défiler vers le bas pour reprendre la visite.',

  exhibitBackShort: 'Retour',
  infoHide: 'Masquer les informations',
  infoShow: 'Afficher les informations',
  whyItMatters: 'Pourquoi ce souvenir compte',
  mediaLoading: 'Chargement du souvenir…',
  mediaError: 'Ce souvenir n’a pas pu être chargé.',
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

  webglUnavailable:
    'Ce musée est un couloir en 3D : il a besoin de WebGL, qui n’est pas disponible sur cet appareil ou dans ce navigateur.',
} as const;
