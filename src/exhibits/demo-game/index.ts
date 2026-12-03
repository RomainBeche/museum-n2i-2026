import type { ExhibitModule } from '../../content/types';
import './style.css';

/**
 * Demo mini-game: mend a broken bowl by filling each crack with gold (kintsugi).
 * Every crack is a real button, so the game works with mouse, touch and keyboard.
 */
const CRACKS = [
  { d: 'M210 250 L250 300 L236 352 L270 410', x: 245, y: 330 },
  { d: 'M330 236 L320 300 L352 350 L340 420', x: 336, y: 330 },
  { d: 'M450 240 L470 290 L440 340 L462 404', x: 455, y: 320 },
  { d: 'M560 262 L530 318 L556 360 L520 400', x: 540, y: 335 },
  { d: 'M180 300 L260 318 L330 304 L400 322 L480 306 L590 316', x: 400, y: 318 },
];

const game: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const root = document.createElement('div');
    root.className = 'kintsugi';
    root.innerHTML = `
      <p class="kintsugi__intro">Comblez chaque fissure d’or pour réparer le bol.</p>
      <div class="kintsugi__stage">
        <svg viewBox="0 0 800 520" role="img" aria-label="Un bol en céramique bleu nuit, fissuré">
          <defs>
            <linearGradient id="kg-bowl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#2f4a74"/><stop offset="1" stop-color="#172741"/>
            </linearGradient>
            <linearGradient id="kg-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#ffe29a"/><stop offset="1" stop-color="#c8902f"/>
            </linearGradient>
          </defs>
          <ellipse cx="400" cy="470" rx="230" ry="22" fill="#000" opacity="0.25"/>
          <path d="M150 240 Q400 200 650 240 Q640 430 400 456 Q160 430 150 240 Z" fill="url(#kg-bowl)"/>
          <ellipse cx="400" cy="240" rx="250" ry="40" fill="#22385a" stroke="#4b6a97" stroke-width="3"/>
          <ellipse cx="400" cy="244" rx="222" ry="28" fill="#101c30"/>
          ${CRACKS.map(
            (c, i) => `<path class="kintsugi__crack" data-crack="${i}" d="${c.d}" pathLength="1"/>`,
          ).join('')}
        </svg>
        ${CRACKS.map(
          (c, i) =>
            `<button type="button" class="kintsugi__spot" data-crack="${i}"
              style="left:${(c.x / 800) * 100}%;top:${(c.y / 520) * 100}%"
              aria-label="Combler la fissure ${i + 1} sur ${CRACKS.length}"></button>`,
        ).join('')}
      </div>
      <p class="kintsugi__status" role="status" aria-live="polite"></p>
      <button type="button" class="kintsugi__replay" hidden>Rejouer</button>
    `;
    if (reducedMotion) root.classList.add('kintsugi--still');
    host.append(root);

    const status = root.querySelector<HTMLParagraphElement>('.kintsugi__status')!;
    const replay = root.querySelector<HTMLButtonElement>('.kintsugi__replay')!;
    const spots = [...root.querySelectorAll<HTMLButtonElement>('.kintsugi__spot')];
    const cracks = [...root.querySelectorAll<SVGPathElement>('.kintsugi__crack')];
    let mended = 0;

    const update = () => {
      status.textContent =
        mended === CRACKS.length
          ? 'Le bol est réparé. Ses cicatrices dorées le rendent plus précieux qu’avant.'
          : `Fissures réparées : ${mended} sur ${CRACKS.length}`;
      replay.hidden = mended !== CRACKS.length;
      if (mended === CRACKS.length) replay.focus();
    };

    const onSpot = (event: Event) => {
      const button = event.currentTarget as HTMLButtonElement;
      const index = Number(button.dataset.crack);
      cracks[index]?.classList.add('is-mended');
      button.disabled = true;
      button.setAttribute('aria-label', `Fissure ${index + 1} réparée`);
      mended += 1;
      update();
      // Keep keyboard focus inside the game: a disabled button cannot hold it.
      if (mended < CRACKS.length) spots.find((s) => !s.disabled)?.focus();
    };

    const onReplay = () => {
      mended = 0;
      cracks.forEach((c) => c.classList.remove('is-mended'));
      spots.forEach((s, i) => {
        s.disabled = false;
        s.setAttribute('aria-label', `Combler la fissure ${i + 1} sur ${CRACKS.length}`);
      });
      update();
      spots[0]?.focus();
    };

    spots.forEach((s) => s.addEventListener('click', onSpot));
    replay.addEventListener('click', onReplay);
    update();

    return () => {
      spots.forEach((s) => s.removeEventListener('click', onSpot));
      replay.removeEventListener('click', onReplay);
      root.remove();
    };
  },
};

export default game;
