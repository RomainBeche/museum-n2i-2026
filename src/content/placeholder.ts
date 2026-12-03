import { copy } from './copy';
import type { ExhibitEntry, ExhibitImage } from './types';

const svgCache = new Map<number, string>();

/**
 * One shared placeholder design: a faded, softly lit canvas with the year in
 * large gold numerals. Returned as a data URL so the corridor texture and the
 * simplified tour `<img>` use exactly the same image.
 *
 * Note: SVG used as an image cannot load web fonts, hence a system serif stack.
 */
export function placeholderSvg(year: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
<defs>
<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe4cc"/><stop offset="1" stop-color="#d9c8a6"/></linearGradient>
<radialGradient id="l" cx="400" cy="300" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4da" stop-opacity="0.9"/><stop offset="0.6" stop-color="#fff4da" stop-opacity="0"/></radialGradient>
<radialGradient id="v" cx="400" cy="480" r="640" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="#3a2a18" stop-opacity="0"/><stop offset="1" stop-color="#3a2a18" stop-opacity="0.45"/></radialGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a4a"/><stop offset="1" stop-color="#8a6326"/></linearGradient>
<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${year}"/><feColorMatrix values="0 0 0 0 0.45 0 0 0 0 0.36 0 0 0 0 0.25 0 0 0 0.6 0"/></filter>
</defs>
<rect width="800" height="1000" fill="url(#c)"/>
<rect width="800" height="1000" fill="url(#l)"/>
<g fill="none" stroke="#8c7350" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round">
<path d="M90 700 C220 660 330 690 420 672 C520 652 620 690 710 668"/>
<circle cx="560" cy="260" r="70"/>
<path d="M150 760 C260 744 360 760 470 750 C560 742 640 756 700 748"/>
</g>
<rect x="60" y="60" width="680" height="880" fill="none" stroke="#8c7350" stroke-opacity="0.18" stroke-width="2"/>
<text x="400" y="560" text-anchor="middle" font-family="'Iowan Old Style','Palatino Linotype',Palatino,Georgia,'Times New Roman',serif" font-size="230" font-weight="600" fill="url(#g)" letter-spacing="4">${year}</text>
<text x="400" y="640" text-anchor="middle" font-family="'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif" font-size="34" font-style="italic" fill="#6e5a3e" fill-opacity="0.75" letter-spacing="3">${copy.placeholderMotif}</text>
<rect width="800" height="1000" filter="url(#n)" opacity="0.22"/>
<rect width="800" height="1000" fill="url(#v)"/>
</svg>`;
}

export function placeholderCover(year: number): ExhibitImage {
  let src = svgCache.get(year);
  if (!src) {
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(placeholderSvg(year))}`;
    svgCache.set(year, src);
  }
  return { src, alt: copy.placeholderAlt(year) };
}

/** The entry used for a year that has no authored content yet. */
export function placeholderEntry(year: number): ExhibitEntry {
  const cover = placeholderCover(year);
  return {
    id: `souvenir-${year}`,
    year,
    title: copy.placeholderTitle,
    shortDescription: copy.placeholderShort(year),
    whyItMatters: copy.placeholderWhy,
    cover,
    media: { type: 'image', src: cover.src, alt: cover.alt },
  };
}
