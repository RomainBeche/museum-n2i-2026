import { copy } from './copy';
import { FORMATS, type FrameFormat } from './layout';
import type { ExhibitEntry, ExhibitImage } from './types';

const svgCache = new Map<string, string>();

/**
 * One shared placeholder design: a faded, softly lit canvas with the year in
 * large gold numerals. Returned as a data URL so the corridor texture and the
 * full-screen `<img>` use exactly the same image.
 *
 * Note: SVG used as an image cannot load web fonts, hence a system serif stack.
 */
export function placeholderSvg(year: number, format: FrameFormat = 'portrait'): string {
  const W = Math.round(FORMATS[format].width * 800);
  const H = Math.round(FORMATS[format].height * 800);
  const cx = W / 2;
  const s = Math.min(W, H) / 800; // scale for decorative strokes and margins
  const yearSize = Math.round(Math.min(W * 0.29, H * 0.24));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe4cc"/><stop offset="1" stop-color="#d9c8a6"/></linearGradient>
<radialGradient id="l" cx="${cx}" cy="${H * 0.3}" r="${Math.max(W, H) * 0.62}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4da" stop-opacity="0.9"/><stop offset="0.6" stop-color="#fff4da" stop-opacity="0"/></radialGradient>
<radialGradient id="v" cx="${cx}" cy="${H * 0.48}" r="${Math.max(W, H) * 0.64}" gradientUnits="userSpaceOnUse"><stop offset="0.5" stop-color="#3a2a18" stop-opacity="0"/><stop offset="1" stop-color="#3a2a18" stop-opacity="0.45"/></radialGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a4a"/><stop offset="1" stop-color="#8a6326"/></linearGradient>
<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${year}"/><feColorMatrix values="0 0 0 0 0.45 0 0 0 0 0.36 0 0 0 0 0.25 0 0 0 0.6 0"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#c)"/>
<rect width="${W}" height="${H}" fill="url(#l)"/>
<g fill="none" stroke="#8c7350" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round">
<path d="M${W * 0.11} ${H * 0.7} C${W * 0.27} ${H * 0.66} ${W * 0.41} ${H * 0.69} ${W * 0.52} ${H * 0.67} C${W * 0.65} ${H * 0.65} ${W * 0.77} ${H * 0.69} ${W * 0.89} ${H * 0.67}"/>
<circle cx="${W * 0.7}" cy="${H * 0.26}" r="${70 * s}"/>
</g>
<rect x="${60 * s}" y="${60 * s}" width="${W - 120 * s}" height="${H - 120 * s}" fill="none" stroke="#8c7350" stroke-opacity="0.18" stroke-width="2"/>
<text x="${cx}" y="${H * 0.5 + yearSize * 0.3}" text-anchor="middle" font-family="'Iowan Old Style','Palatino Linotype',Palatino,Georgia,'Times New Roman',serif" font-size="${yearSize}" font-weight="600" fill="url(#g)" letter-spacing="4">${year}</text>
<text x="${cx}" y="${H * 0.5 + yearSize * 0.3 + yearSize * 0.38}" text-anchor="middle" font-family="'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif" font-size="${Math.round(yearSize * 0.15)}" font-style="italic" fill="#6e5a3e" fill-opacity="0.75" letter-spacing="3">${copy.placeholderMotif}</text>
<rect width="${W}" height="${H}" filter="url(#n)" opacity="0.22"/>
<rect width="${W}" height="${H}" fill="url(#v)"/>
</svg>`;
}

export function placeholderCover(year: number, format: FrameFormat = 'portrait'): ExhibitImage {
  const key = `${year}-${format}`;
  let src = svgCache.get(key);
  if (!src) {
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(placeholderSvg(year, format))}`;
    svgCache.set(key, src);
  }
  return { src, alt: copy.placeholderAlt(year) };
}

/** The entry used for a year that has no authored content yet. */
export function placeholderEntry(year: number, format: FrameFormat): ExhibitEntry {
  const cover = placeholderCover(year, format);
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
