/**
 * The timeline of one Nuit de l'Info, kept apart from the DOM so it can be
 * tested: from sunset to sunrise, in minutes since sunset.
 */
const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number) as [number, number];
  return h * 60 + m;
};
/** Sunset and sunrise in early December, in France. */
export const SUNSET = clock('16:53');
export const SUNRISE = clock('08:30') + 24 * 60;
export const LENGTH = SUNRISE - SUNSET;

/** Minutes since sunset for a time of the night ("02:45" is after midnight). */
export const at = (hhmm: string) => {
  const t = clock(hhmm);
  return (t < SUNSET ? t + 24 * 60 : t) - SUNSET;
};

/** "2 h 45" for a moment of the night. */
export function timeLabel(minute: number) {
  const t = Math.round(SUNSET + minute) % (24 * 60);
  return `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`;
}

export const MOMENTS: readonly { at: number; text: string }[] = [
  {
    at: 0,
    text: 'Le soleil se couche : le sujet est dévoilé. Une nuit pour imaginer, coder et livrer une application web.',
  },
  { at: at('17:30'), text: 'Les équipes se forment. Les tableaux blancs se couvrent de croquis.' },
  {
    at: at('19:00'),
    text: 'Premières lignes de code. Les défis des partenaires tombent, en plus du sujet national.',
  },
  { at: at('20:30'), text: 'Livraison de pizzas !' },
  { at: at('23:00'), text: 'Première démo qui marche… sur une seule machine.' },
  { at: at('00:00'), text: 'Minuit. La moitié du chemin, et personne ne parle de dormir.' },
  {
    at: at('02:45'),
    text: 'L’heure la plus creuse. Quelques têtes tombent sur les claviers. Café.',
  },
  { at: at('04:00'), text: 'Un bug introuvable. L’équipe d’à côté vient aider, et le trouve.' },
  {
    at: at('06:00'),
    text: 'Dernière ligne droite : on corrige, on teste, on écrit la documentation.',
  },
  { at: at('07:45'), text: 'Projet rendu, quelques minutes avant la fin.' },
  {
    at: LENGTH,
    text: 'Le soleil se lève. Personne n’a dormi, tout le monde a appris quelque chose.',
  },
];

/** The moment of the night reached at `minute` (the last one passed). */
export const momentIndex = (minute: number) =>
  MOMENTS.reduce((found, moment, i) => (moment.at <= minute ? i : found), 0);

/**
 * Running totals through the night, minute by minute: lines of code, coffees
 * and pizzas. Rough, but faithful to the rhythm of the night.
 */
function totals() {
  const lines: number[] = [0];
  const coffees: number[] = [0];
  const pizzas: number[] = [0];
  for (let m = 1; m <= LENGTH; m++) {
    const rate =
      m < at('19:00')
        ? 0
        : m < at('00:00')
          ? 9
          : m < at('02:45')
            ? 6
            : m < at('04:00')
              ? 2
              : m < at('06:00')
                ? 8
                : m < at('07:45')
                  ? 12
                  : 0;
    lines.push(lines[m - 1]! + rate);
    const coffeeEvery = m < at('21:00') ? 0 : m < at('02:00') ? 20 : m < at('05:00') ? 7 : 12;
    coffees.push(coffees[m - 1]! + (coffeeEvery && m % coffeeEvery === 0 ? 1 : 0));
    pizzas.push(pizzas[m - 1]! + (m === at('20:30') ? 12 : m === at('01:30') ? 5 : 0));
  }
  return { lines, coffees, pizzas };
}
export const TOTALS = totals();

/** The editions since the first night: 2007 is the first, 2026 the twentieth. */
export const EDITIONS = Array.from({ length: 2026 - 2007 + 1 }, (_, i) => 2007 + i);
