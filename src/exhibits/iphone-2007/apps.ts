/** What the visitor finds in the phone: one caption per screen, and each app's content. */

export interface Caption {
  title: string;
  text: string;
}

export const LOCK: Caption = {
  title: 'Trois appareils en un',
  text: 'Le 9 janvier 2007, Steve Jobs annonce trois appareils : un baladeur, un téléphone et un appareil pour aller sur Internet… puis révèle qu’il s’agit d’un seul et même objet, sans clavier : tout se fait du bout des doigts. Faites glisser pour déverrouiller.',
};

export const HOME: Caption = {
  title: 'Touchez une application',
  text: 'Chacune raconte ce qui a changé quand Internet et les applications sont entrés dans la poche de tout le monde.',
};

export const FINALE: Caption = {
  title: 'Le monde au bout des doigts',
  text: 'L’iPhone sort en juin 2007. Ses successeurs et ses rivaux suivent : aujourd’hui, plus de la moitié de l’humanité a un smartphone en poche, pour s’informer, apprendre, travailler et garder le lien avec ceux qui sont loin.',
};

export const APPS = [
  {
    id: 'phone',
    name: 'Téléphone',
    color: '#5fcf7a',
    glyph:
      '<path d="M8 4h5l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v5a2 2 0 0 1-2 2A18 18 0 0 1 6 6a2 2 0 0 1 2-2z"/>',
    caption: {
      title: 'Le téléphone',
      text: 'Plus de touches gravées dans le plastique : l’écran affiche les boutons dont on a besoin, au moment où on en a besoin. Touchez un nom pour appeler.',
    },
  },
  {
    id: 'music',
    name: 'Musique',
    color: '#f08a5a',
    glyph: '<path d="M11 21a3 3 0 1 1-2-2.8V6l12-2v12.5a3 3 0 1 1-2-2.8V8l-8 1.4z"/>',
    caption: {
      title: 'Le baladeur',
      text: 'La musique suit chacun partout, dans le même objet que le téléphone. Touchez un morceau.',
    },
  },
  {
    id: 'web',
    name: 'Internet',
    color: '#5fa8f0',
    glyph:
      '<circle cx="15" cy="15" r="10" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5 15h20M15 5c4 4 4 16 0 20M15 5c-4 4-4 16 0 20" fill="none" stroke="currentColor" stroke-width="2"/>',
    caption: {
      title: 'Le vrai Web',
      text: 'Pas une version au rabais : les vraies pages d’Internet, en entier. Touchez deux fois une colonne pour l’agrandir, comme lors de la présentation de 2007.',
    },
  },
  {
    id: 'photos',
    name: 'Photos',
    color: '#f2c85a',
    glyph:
      '<circle cx="15" cy="15" r="4"/><path d="M15 4l2 6h-4zM15 26l-2-6h4zM4 15l6-2v4zM26 15l-6 2v-4zM7 7l5 3-2 2zM23 23l-5-3 2-2zM23 7l-3 5-2-2zM7 23l3-5 2 2z"/>',
    caption: {
      title: 'Pincer pour zoomer',
      text: 'Deux doigts qui s’écartent, et la photo grandit : le « multitouch » rend l’écran aussi naturel qu’une feuille de papier. À la souris : la molette, ou les boutons + et −. Un détail se cache sur le bateau…',
    },
  },
  {
    id: 'messages',
    name: 'Messages',
    color: '#7fd06a',
    glyph:
      '<path d="M15 5c6 0 11 4 11 9s-5 9-11 9c-1.4 0-2.7-.2-4-.6L5 25l1.6-5A8.6 8.6 0 0 1 4 14c0-5 5-9 11-9z"/>',
    caption: {
      title: 'Le monde entier',
      text: 'Des messages dans toutes les langues, tapés sur un clavier qui apparaît à l’écran et change d’alphabet à volonté.',
    },
  },
  {
    id: 'store',
    name: 'Applis',
    color: '#9b8cf2',
    glyph:
      '<path d="M8 22l7-13M22 22L15 9M6 18h18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    caption: {
      title: 'Un an plus tard, les applications',
      text: 'En juillet 2008, la boutique d’applications ouvre avec environ 500 applications. Désormais, n’importe qui peut inventer ce que fera le téléphone.',
    },
  },
] as const;

export type AppId = (typeof APPS)[number]['id'];

export const CONTACTS = ['Maman', 'Léa, à Dakar', 'Kenji, à Osaka', 'Ana, à São Paulo'];

export const TRACKS = ['Nuit blanche', 'Code à l’aube', 'Pixels', 'Lumière du matin'];

/** Greetings from all over the world: sender, text, language, direction. */
export const GREETINGS = [
  { from: 'Lucía, Buenos Aires', text: '¡Hola!', lang: 'es' },
  { from: 'Kenji, Osaka', text: 'こんにちは！', lang: 'ja' },
  { from: 'Amina, Nairobi', text: 'Jambo !', lang: 'sw' },
  { from: 'Priya, Bombay', text: 'नमस्ते !', lang: 'hi' },
  { from: 'Omar, Le Caire', text: 'مرحبا!', lang: 'ar', dir: 'rtl' },
  { from: 'Mei, Shanghai', text: '你好！', lang: 'zh' },
  { from: 'Lars, Oslo', text: 'Hei!', lang: 'no' },
  { from: 'Ana, São Paulo', text: 'Olá!', lang: 'pt' },
] as const;
