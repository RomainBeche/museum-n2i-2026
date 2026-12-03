import type { ExhibitModule } from '../../content/types';
import { EDITIONS, LENGTH, MOMENTS, TOTALS, at, momentIndex, timeLabel } from './night';
import './style.css';

/**
 * « Une nuit en accéléré »: the visitor runs (or scrubs) a whole Nuit de l'Info,
 * from sunset to sunrise. Windows light up and go dark, the moon crosses the
 * sky, pizzas arrive, the logbook fills. At dawn, the twenty nights since 2007
 * appear as stars.
 */
const W = 960;
const H = 540;
const GROUND = 470;
const PLAY_SECONDS = 45;

/** Small seeded random generator: the same building on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Room {
  x: number;
  y: number;
  on: number;
  off: number;
  nap: [number, number] | null;
  screen: boolean;
  person: boolean;
}

function buildRooms(): Room[] {
  const random = seeded(2007);
  const rooms: Room[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 14; c++) {
      const x = 172 + c * 45.4;
      const y = 270 + r * 48;
      if (r >= 2 && x + 13 > 430 && x + 13 < 530) continue; // the entrance hall
      const napStart = at('02:30') + random() * 70;
      rooms.push({
        x,
        y,
        on: 4 + random() * 130,
        off: at('07:50') + random() * 40,
        nap: random() < 0.3 ? [napStart, napStart + 35 + random() * 50] : null,
        screen: random() < 0.5,
        person: random() < 0.78,
      });
    }
  }
  return rooms;
}

const lit = (room: Room, m: number) =>
  m >= room.on && m < room.off && !(room.nap && m >= room.nap[0] && m < room.nap[1]);

/** Sky colours through the night: [t, top, bottom]. */
const SKY: [number, string, string][] = [
  [0, '#2a3566', '#f0a36a'],
  [0.06, '#121a3d', '#6b4a78'],
  [0.15, '#060a1c', '#1a2347'],
  [0.84, '#060a1c', '#1d2550'],
  [0.94, '#1d2a5c', '#d98b72'],
  [1, '#5d7fb8', '#ffd59a'],
];
const mix = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(((pa >> shift) & 255) * (1 - k) + ((pb >> shift) & 255) * k);
  return `rgb(${ch(16)} ${ch(8)} ${ch(0)})`;
};
function skyAt(t: number): [string, string] {
  const i = Math.max(0, SKY.findIndex(([at]) => at > t) - 1);
  const [t0, top0, bottom0] = SKY[i]!;
  const [t1, top1, bottom1] = SKY[Math.min(i + 1, SKY.length - 1)]!;
  const k = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
  return [mix(top0, top1, k), mix(bottom0, bottom1, k)];
}
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

function sceneMarkup(rooms: Room[]) {
  const random = seeded(12);
  const stars = Array.from({ length: 90 }, () => {
    const x = random() * W;
    const y = random() * 300;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.6 + random() * 1.3).toFixed(1)}" opacity="${(0.3 + random() * 0.7).toFixed(2)}"/>`;
  }).join('');
  const editions = EDITIONS.map((year, i) => {
    const x = 90 + i * (780 / (EDITIONS.length - 1));
    const y = 150 - Math.sin((i / (EDITIONS.length - 1)) * Math.PI) * 70;
    const last = i === EDITIONS.length - 1;
    const label = i === 0 || last ? `<text x="${x}" y="${y + 26}">${year}</text>` : '';
    return `<g style="--i:${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${last ? 7 : 4}" class="${last ? 'is-last' : ''}"/>${label}</g>`;
  }).join('');
  const windows = rooms
    .map((room, i) => {
      const hx = room.x + 8 + (i % 3) * 5;
      const person = room.person
        ? `<g class="nuit__person"><circle cx="${hx}" cy="${room.y + 20}" r="4.5"/><path d="M${hx - 8} ${room.y + 36} Q${hx - 7} ${room.y + 25} ${hx} ${room.y + 25} Q${hx + 7} ${room.y + 25} ${hx + 8} ${room.y + 36} Z"/></g>`
        : '';
      return `<g class="nuit__room" data-room="${i}"><rect x="${room.x}" y="${room.y}" width="26" height="36"/>${person}</g>`;
    })
    .join('');
  const trees = [50, 100, 842, 874]
    .map(
      (x, i) =>
        `<g transform="translate(${x} ${GROUND}) scale(${0.8 + (i % 2) * 0.25})"><rect x="-4" y="-50" width="8" height="50"/><circle cy="-80" r="36"/><circle cx="-24" cy="-58" r="24"/><circle cx="26" cy="-60" r="26"/></g>`,
    )
    .join('');

  return `
    <svg class="nuit__scene" viewBox="0 0 ${W} ${H}" role="img"
      aria-label="Une faculté la nuit, ses fenêtres allumées par des étudiants qui codent, sous la lune.">
      <defs>
        <linearGradient id="n7-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" data-sky="top"/><stop offset="1" data-sky="bottom"/>
        </linearGradient>
        <radialGradient id="n7-halo"><stop offset="0" stop-color="#fff3cf" stop-opacity="0.6"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#n7-sky)"/>
      <g class="nuit__stars" fill="#fdf3d8">${stars}</g>
      <g class="nuit__editions">${editions}</g>
      <g class="nuit__sun"><circle r="70" fill="url(#n7-halo)"/><circle r="30" fill="#ffd98a"/></g>
      <g class="nuit__moon"><circle r="60" fill="url(#n7-halo)" opacity="0.6"/><path d="M8 -36 A38 38 0 1 0 26 30 A30 30 0 1 1 8 -36 Z" fill="#f6efd8"/></g>
      <path d="M0 ${GROUND - 34} Q160 ${GROUND - 80} 320 ${GROUND - 48} T640 ${GROUND - 52} T960 ${GROUND - 44} L960 ${GROUND} L0 ${GROUND} Z" fill="#141b33"/>
      <rect x="150" y="250" width="660" height="${GROUND - 250}" fill="#18203a"/>
      <rect x="140" y="240" width="680" height="12" fill="#232c4a"/>
      <rect x="420" y="170" width="120" height="82" fill="#18203a"/>
      <rect x="412" y="160" width="136" height="12" fill="#232c4a"/>
      <circle cx="480" cy="207" r="25" fill="#f3e3bd"/>
      <circle cx="480" cy="207" r="25" fill="none" stroke="#8a7350" stroke-width="3"/>
      <line class="nuit__hour" x1="480" y1="207" x2="480" y2="193" stroke="#2a2222" stroke-width="3.5" stroke-linecap="round"/>
      <line class="nuit__minute" x1="480" y1="207" x2="480" y2="188" stroke="#2a2222" stroke-width="2.5" stroke-linecap="round"/>
      <g class="nuit__windows">${windows}</g>
      <rect class="nuit__hall" x="436" y="368" width="88" height="${GROUND - 368}"/>
      <line x1="480" y1="368" x2="480" y2="${GROUND}" stroke="#18203a" stroke-width="3"/>
      <path d="M392 346 Q480 356 568 346 L566 366 Q480 374 394 366 Z" fill="#f2e6c8"/>
      <text x="480" y="363" text-anchor="middle" class="nuit__banner">NUIT DE L’INFO</text>
      <rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#0b0f1c"/>
      <g fill="#070a14">${trees}</g>
      <g class="nuit__scooter" fill="#05070e">
        <path d="M-88 -22 L0 -40 L0 8 Z" fill="#fff2c8" opacity="0.22"/>
        <circle cx="0" cy="0" r="8"/><circle cx="40" cy="0" r="8"/>
        <path d="M-4 -4 L8 -22 L32 -22 L46 -5 Z"/><rect x="14" y="-40" width="22" height="16" rx="2"/>
        <circle cx="26" cy="-50" r="6"/><path d="M-6 -26 L0 -26 L2 -6 L-4 -6 Z"/>
      </g>
    </svg>`;
}

const component: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const rooms = buildRooms();
    const root = document.createElement('div');
    root.className = 'nuit';
    if (reducedMotion) root.classList.add('nuit--still');
    root.innerHTML = `
      <div class="nuit__view">
        ${sceneMarkup(rooms)}
        <div class="nuit__controls">
          <button type="button" class="nuit__play" aria-pressed="false">Lancer la nuit</button>
          <input class="nuit__slider" type="range" min="0" max="${LENGTH}" step="1" value="0"
            aria-label="Heure de la nuit" />
          <output class="nuit__time">${timeLabel(0)}</output>
        </div>
      </div>
      <aside class="nuit__side">
        <p class="nuit__kicker">Carnet de bord</p>
        <p class="nuit__moment" aria-live="polite"></p>
        <ol class="nuit__steps">
          ${MOMENTS.map(
            (moment, i) =>
              `<li><button type="button" data-moment="${i}" aria-label="Aller à ${timeLabel(moment.at)}">${timeLabel(moment.at)}</button></li>`,
          ).join('')}
        </ol>
        <dl class="nuit__totals">
          <div><dt>Lignes de code</dt><dd data-total="lines">0</dd></div>
          <div><dt>Cafés</dt><dd data-total="coffees">0</dd></div>
          <div><dt>Pizzas</dt><dd data-total="pizzas">0</dd></div>
        </dl>
        <div class="nuit__epilogue" hidden>
          <p class="nuit__epilogue-title">Vingt nuits plus tard</p>
          <p>Chaque étoile est une Nuit de l’Info, de la première en 2007 à la vingtième en 2026 : celle où ce musée a été codé.</p>
        </div>
      </aside>
    `;
    host.append(root);

    const $ = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
    const svg = $<SVGSVGElement>('.nuit__scene');
    const skyTop = $<SVGStopElement>('[data-sky="top"]');
    const skyBottom = $<SVGStopElement>('[data-sky="bottom"]');
    const stars = $<SVGGElement>('.nuit__stars');
    const sun = $<SVGGElement>('.nuit__sun');
    const moon = $<SVGGElement>('.nuit__moon');
    const hour = $<SVGLineElement>('.nuit__hour');
    const minuteHand = $<SVGLineElement>('.nuit__minute');
    const scooter = $<SVGGElement>('.nuit__scooter');
    const roomEls = [...root.querySelectorAll<SVGGElement>('.nuit__room')];
    const play = $<HTMLButtonElement>('.nuit__play');
    const slider = $<HTMLInputElement>('.nuit__slider');
    const time = $<HTMLOutputElement>('.nuit__time');
    const moment = $<HTMLParagraphElement>('.nuit__moment');
    const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-moment]')];
    const totals = [...root.querySelectorAll<HTMLElement>('[data-total]')];
    const epilogue = $<HTMLDivElement>('.nuit__epilogue');
    const number = new Intl.NumberFormat('fr-FR');

    let minute = 0;
    let shownMoment = -1;

    function render() {
      const t = minute / LENGTH;
      const [top, bottom] = skyAt(t);
      skyTop.setAttribute('stop-color', top);
      skyBottom.setAttribute('stop-color', bottom);
      const night = smooth(0.03, 0.15, t) * (1 - smooth(0.86, 0.97, t));
      stars.setAttribute('opacity', night.toFixed(2));

      // The sun sets on the left and rises on the right; the moon crosses between.
      const sunY = t < 0.5 ? 372 + smooth(0, 0.07, t) * 170 : 540 - smooth(0.9, 1, t) * 150;
      sun.setAttribute('transform', `translate(${t < 0.5 ? 250 : 915} ${sunY.toFixed(1)})`);
      const u = Math.min(1, Math.max(0, (t - 0.05) / 0.86));
      moon.setAttribute(
        'transform',
        `translate(${(60 + u * 840).toFixed(1)} ${(170 - Math.sin(u * Math.PI) * 90).toFixed(1)})`,
      );
      moon.setAttribute('opacity', (smooth(0.02, 0.1, t) * (1 - smooth(0.9, 0.98, t))).toFixed(2));

      // The building clock.
      const clock = (minute + 16 * 60 + 53) % 720;
      hour.setAttribute('transform', `rotate(${(clock / 720) * 360} 480 207)`);
      minuteHand.setAttribute('transform', `rotate(${(clock % 60) * 6} 480 207)`);

      roomEls.forEach((el, i) => {
        const room = rooms[i]!;
        el.classList.toggle('is-lit', lit(room, minute));
        el.classList.toggle('is-screen', room.screen);
      });

      // The pizza scooter rides up to the door around 20 h 30, then leaves.
      const arrive = smooth(at('20:05'), at('20:30'), minute);
      const leave = smooth(at('20:45'), at('21:05'), minute);
      const x = 1010 - arrive * 450 + leave * 450;
      scooter.setAttribute('transform', `translate(${x.toFixed(0)} ${GROUND - 2})`);

      slider.value = String(Math.round(minute));
      slider.setAttribute('aria-valuetext', timeLabel(minute));
      time.textContent = timeLabel(minute);
      const m = Math.round(minute);
      totals[0]!.textContent = number.format(TOTALS.lines[m]!);
      totals[1]!.textContent = number.format(TOTALS.coffees[m]!);
      totals[2]!.textContent = number.format(TOTALS.pizzas[m]!);

      const index = momentIndex(minute);
      if (index !== shownMoment) {
        shownMoment = index;
        moment.textContent = `${timeLabel(MOMENTS[index]!.at)} — ${MOMENTS[index]!.text}`;
        steps.forEach((step, i) => {
          step.classList.toggle('is-passed', i <= index);
          step.toggleAttribute('aria-current', i === index);
        });
      }
      const dawn = minute >= LENGTH;
      svg.classList.toggle('is-dawn', dawn);
      epilogue.hidden = !dawn;
    }

    // Playback: the whole night in 45 seconds, or moment by moment when the
    // visitor prefers less motion.
    let frame = 0;
    let timer = 0;
    let last = 0;
    function stop() {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      frame = timer = 0;
      play.setAttribute('aria-pressed', 'false');
      play.textContent = minute >= LENGTH ? 'Revoir la nuit' : 'Reprendre';
    }
    function tick(now: number) {
      minute = Math.min(LENGTH, minute + ((now - last) / 1000) * (LENGTH / PLAY_SECONDS));
      last = now;
      render();
      if (minute >= LENGTH) stop();
      else frame = requestAnimationFrame(tick);
    }
    function start() {
      if (minute >= LENGTH) minute = 0;
      play.setAttribute('aria-pressed', 'true');
      play.textContent = 'Pause';
      if (reducedMotion) {
        const step = () => {
          minute = MOMENTS[Math.min(MOMENTS.length - 1, momentIndex(minute) + 1)]!.at;
          render();
          if (minute >= LENGTH) stop();
        };
        step();
        timer = window.setInterval(step, 2500);
      } else {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const onPlay = () => (frame || timer ? stop() : start());
    const onSlide = () => {
      if (frame || timer) stop();
      minute = Number(slider.value);
      render();
    };
    const onStep = (event: Event) => {
      if (frame || timer) stop();
      minute = MOMENTS[Number((event.currentTarget as HTMLElement).dataset.moment)]!.at;
      render();
    };

    play.addEventListener('click', onPlay);
    slider.addEventListener('input', onSlide);
    steps.forEach((step) => step.addEventListener('click', onStep));
    render();

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      play.removeEventListener('click', onPlay);
      slider.removeEventListener('input', onSlide);
      steps.forEach((step) => step.removeEventListener('click', onStep));
      root.remove();
    };
  },
};

export default component;
