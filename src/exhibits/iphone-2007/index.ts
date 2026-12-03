import type { ExhibitModule } from '../../content/types';
import {
  APPS,
  CONTACTS,
  FINALE,
  GREETINGS,
  HOME,
  LOCK,
  TRACKS,
  type AppId,
  type Caption,
} from './apps';
import './style.css';

/**
 * « Le monde au bout des doigts »: a touch phone to handle. Slide to unlock,
 * then open six apps, each one showing a change the first iPhone brought:
 * no keyboard, a music player, the real Web, pinch to zoom, the whole world
 * in a message thread, and (a year later) the apps.
 * Every gesture has a keyboard and mouse equivalent.
 */
const PHOTO = `
  <svg viewBox="0 0 300 400" aria-hidden="true">
    <defs>
      <linearGradient id="t7-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3b5ea8"/><stop offset="0.55" stop-color="#f0a070"/><stop offset="0.62" stop-color="#ffd59a"/>
      </linearGradient>
      <linearGradient id="t7-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e8a070"/><stop offset="1" stop-color="#2a3f6e"/>
      </linearGradient>
    </defs>
    <rect width="300" height="400" fill="url(#t7-sky)"/>
    <circle cx="150" cy="236" r="34" fill="#fff0c8"/>
    <path d="M0 230 L60 170 L110 215 L170 150 L240 220 L300 180 L300 250 L0 250 Z" fill="#5a4a6e"/>
    <rect y="248" width="300" height="152" fill="url(#t7-sea)"/>
    <path d="M120 262 h60 M110 280 h80 M126 300 h48" stroke="#fff0c8" stroke-width="3" opacity="0.6"/>
    <g transform="translate(196 318)">
      <path d="M-22 0 L22 0 L15 9 L-15 9 Z" fill="#1d2235"/>
      <path d="M0 -2 L0 -40 L18 -4 Z" fill="#f3e9d2"/>
      <text x="7" y="-9" font-size="4.2" font-family="sans-serif" fill="#7a2f2f">Bravo !</text>
    </g>
  </svg>`;

const icon = (app: (typeof APPS)[number]) =>
  `<span class="tactile__icon" style="--c:${app.color}"><svg viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">${app.glyph}</svg></span>`;

function appView(id: AppId) {
  switch (id) {
    case 'phone':
      return `
        <ul class="tactile__list">${CONTACTS.map((c) => `<li><button type="button" data-call="${c}">${c}</button></li>`).join('')}</ul>
        <div class="tactile__call" hidden>
          <p class="tactile__call-name"></p>
          <p class="tactile__call-time">appel en cours… 0:00</p>
          <button type="button" class="tactile__hangup">Raccrocher</button>
        </div>`;
    case 'music':
      return `
        <ul class="tactile__list">${TRACKS.map((t) => `<li><button type="button" data-track="${t}" aria-pressed="false"><span class="tactile__eq" aria-hidden="true"><i></i><i></i><i></i></span>${t}</button></li>`).join('')}</ul>
        <p class="tactile__note">Pas de son ici : la musique, imaginez-la.</p>`;
    case 'web':
      return `
        <div class="tactile__page">
          <div class="tactile__paper">
            <p class="tactile__masthead">Le Quotidien</p>
            ${[1, 2, 3]
              .map(
                (n) =>
                  `<button type="button" class="tactile__column" data-column="${n}" aria-label="Agrandir ou réduire la colonne ${n}">
                    <b>${['Un téléphone sans clavier', 'La musique dans la poche', 'Le Web partout'][n - 1]}</b>
                    ${'<i></i>'.repeat(9)}
                  </button>`,
              )
              .join('')}
          </div>
        </div>`;
    case 'photos':
      return `
        <div class="tactile__photo">${PHOTO}</div>
        <div class="tactile__zoom">
          <button type="button" data-zoom="-1" aria-label="Réduire la photo">−</button>
          <button type="button" data-zoom="1" aria-label="Agrandir la photo">+</button>
        </div>`;
    case 'messages':
      return `
        <ol class="tactile__thread"></ol>
        <button type="button" class="tactile__reply">Répondre « Bonjour à tous ! »</button>`;
    case 'store':
      return `
        <div class="tactile__store"></div>
        <p class="tactile__count"><b>0</b> applications</p>`;
  }
}

const component: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const root = document.createElement('div');
    root.className = 'tactile';
    if (reducedMotion) root.classList.add('tactile--still');
    root.innerHTML = `
      <div class="tactile__phone">
        <span class="tactile__speaker" aria-hidden="true"></span>
        <div class="tactile__screen">
          <p class="tactile__bar" aria-hidden="true"><span>Opérateur</span><span>9:41</span><span>▮▮▮</span></p>
          <section class="tactile__view tactile__view--lock" data-view="lock">
            <p class="tactile__time">9:41</p>
            <p class="tactile__date">mardi 9 janvier</p>
            <div class="tactile__unlock">
              <button type="button" class="tactile__knob" aria-label="Déverrouiller (faire glisser vers la droite)">→</button>
              <span class="tactile__shimmer" aria-hidden="true">glisser pour déverrouiller</span>
            </div>
          </section>
          <section class="tactile__view" data-view="home" hidden>
            <ul class="tactile__apps">
              ${APPS.map((app) => `<li><button type="button" data-app="${app.id}">${icon(app)}<span>${app.name}</span></button></li>`).join('')}
            </ul>
          </section>
          ${APPS.map(
            (app) => `
            <section class="tactile__view tactile__view--app" data-view="${app.id}" hidden>
              <h4 class="tactile__app-title" tabindex="-1">${app.name}</h4>
              ${appView(app.id)}
            </section>`,
          ).join('')}
        </div>
        <button type="button" class="tactile__home" aria-label="Bouton principal : revenir à l’écran d’accueil"></button>
      </div>
      <div class="tactile__side">
        <p class="tactile__kicker">Janvier 2007</p>
        <h3 class="tactile__title"></h3>
        <p class="tactile__text"></p>
        <p class="tactile__progress"></p>
        <button type="button" class="button button--ghost tactile__again" hidden>Recommencer</button>
      </div>
    `;
    host.append(root);

    const $ = <T extends Element>(selector: string, scope: ParentNode = root) =>
      scope.querySelector<T>(selector)!;
    const views = [...root.querySelectorAll<HTMLElement>('[data-view]')];
    const title = $<HTMLElement>('.tactile__title');
    const text = $<HTMLElement>('.tactile__text');
    const progress = $<HTMLElement>('.tactile__progress');
    const again = $<HTMLButtonElement>('.tactile__again');
    const knob = $<HTMLButtonElement>('.tactile__knob');
    const unlockTrack = $<HTMLElement>('.tactile__unlock');
    const visited = new Set<AppId>();
    let current = 'lock';
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };
    const clearTimers = () => {
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
    };

    function caption(c: Caption) {
      title.textContent = c.title;
      text.textContent = c.text;
    }
    function updateProgress() {
      const done = visited.size === APPS.length;
      progress.textContent =
        current === 'lock' ? '' : `Applications découvertes : ${visited.size} sur ${APPS.length}`;
      again.hidden = !done;
      if (done && current === 'home') caption(FINALE);
    }

    function show(view: string) {
      clearTimers();
      const previous = current;
      current = view;
      views.forEach((v) => (v.hidden = v.dataset.view !== view));
      const app = APPS.find((a) => a.id === view);
      if (app) {
        visited.add(app.id);
        caption(app.caption);
        enter[app.id]();
        $<HTMLElement>(`[data-view="${view}"] .tactile__app-title`).focus();
      } else if (view === 'home') {
        caption(HOME);
        $<HTMLButtonElement>(
          `[data-app="${APPS.some((a) => a.id === previous) ? previous : APPS[0].id}"]`,
        ).focus();
      } else caption(LOCK);
      updateProgress();
    }

    // --- Lock screen: slide the knob to the end of its track. -----------------
    let drag: { start: number; max: number } | null = null;
    const setKnob = (x: number) => (knob.style.transform = `translateX(${x}px)`);
    const unlock = () => {
      setKnob(0);
      show('home');
    };
    const onKnobDown = (event: PointerEvent) => {
      drag = { start: event.clientX, max: unlockTrack.clientWidth - knob.offsetWidth - 8 };
      knob.setPointerCapture?.(event.pointerId);
      knob.classList.add('is-dragging');
    };
    const onKnobMove = (event: PointerEvent) => {
      if (drag) setKnob(Math.max(0, Math.min(drag.max, event.clientX - drag.start)));
    };
    const onKnobUp = (event: PointerEvent) => {
      if (!drag) return;
      const reached = event.clientX - drag.start >= drag.max * 0.85;
      drag = null;
      knob.classList.remove('is-dragging');
      if (reached) unlock();
      else setKnob(0);
    };
    // A click from the keyboard (detail 0) unlocks at once; a mouse must slide.
    const onKnobClick = (event: MouseEvent) => {
      if (event.detail === 0) unlock();
    };
    const onKnobKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        unlock();
      }
    };

    // --- Apps -------------------------------------------------------------------
    const enter: Record<AppId, () => void> = {
      phone() {
        $<HTMLElement>('.tactile__call').hidden = true;
      },
      music() {},
      web() {
        $<HTMLElement>('.tactile__paper').removeAttribute('data-zoomed');
      },
      photos() {
        zoom = { scale: 1, x: 0, y: 0 };
        applyZoom();
      },
      messages() {
        const thread = $<HTMLOListElement>('.tactile__thread');
        thread.replaceChildren();
        GREETINGS.forEach((g, i) => {
          const add = () => {
            const li = document.createElement('li');
            li.innerHTML = `<small></small><span></span>`;
            li.querySelector('small')!.textContent = g.from;
            const bubble = li.querySelector('span')!;
            bubble.textContent = g.text;
            bubble.lang = g.lang;
            if ('dir' in g) bubble.dir = g.dir;
            thread.append(li);
            thread.scrollTop = thread.scrollHeight;
          };
          if (reducedMotion) add();
          else later(add, 400 + i * 650);
        });
      },
      store() {
        const grid = $<HTMLElement>('.tactile__store');
        const count = $<HTMLElement>('.tactile__count b');
        grid.replaceChildren();
        const total = 500;
        const shown = 42;
        const fill = (n: number) => {
          count.textContent = String(Math.round((n / shown) * total));
          while (grid.children.length < n) {
            const tile = document.createElement('i');
            tile.style.setProperty('--h', String((grid.children.length * 47) % 360));
            grid.append(tile);
          }
        };
        if (reducedMotion) return fill(shown);
        for (let n = 1; n <= shown; n++) later(() => fill(n), n * 30);
        later(
          () => (count.parentElement!.innerHTML = '<b>500</b> applications… puis des millions'),
          shown * 30 + 900,
        );
      },
    };

    // Phone: call a contact, hang up.
    let callTimer = 0;
    const onCall = (event: Event) => {
      const name = (event.currentTarget as HTMLElement).dataset.call!;
      const call = $<HTMLElement>('.tactile__call');
      $<HTMLElement>('.tactile__call-name').textContent = name;
      const time = $<HTMLElement>('.tactile__call-time');
      let seconds = 0;
      time.textContent = 'appel en cours… 0:00';
      clearInterval(callTimer);
      callTimer = window.setInterval(() => {
        seconds += 1;
        time.textContent = `appel en cours… 0:${String(seconds).padStart(2, '0')}`;
      }, 1000);
      call.hidden = false;
      $<HTMLButtonElement>('.tactile__hangup').focus();
    };
    const onHangup = () => {
      clearInterval(callTimer);
      $<HTMLElement>('.tactile__call').hidden = true;
      $<HTMLButtonElement>('[data-call]').focus();
    };

    // Music: one track plays at a time.
    const onTrack = (event: Event) => {
      const button = event.currentTarget as HTMLButtonElement;
      const playing = button.getAttribute('aria-pressed') === 'true';
      root.querySelectorAll('[data-track]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', String(!playing));
    };

    // Web: tap a column twice (or press it from the keyboard) to zoom in on it.
    let lastTap: { column: string; time: number } | null = null;
    const onColumn = (event: MouseEvent) => {
      const column = (event.currentTarget as HTMLElement).dataset.column!;
      const now = performance.now();
      const double = lastTap?.column === column && now - lastTap.time < 400;
      lastTap = { column, time: now };
      if (event.detail !== 0 && !double) return;
      lastTap = null;
      const paper = $<HTMLElement>('.tactile__paper');
      if (paper.dataset.zoomed === column) paper.removeAttribute('data-zoomed');
      else paper.dataset.zoomed = column;
    };

    // Photos: pinch with two fingers, wheel, or buttons; drag to pan.
    let zoom = { scale: 1, x: 0, y: 0 };
    const photo = $<HTMLElement>('.tactile__photo');
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { distance: number; scale: number } | null = null;
    const applyZoom = () => {
      const limitX = ((zoom.scale - 1) * photo.clientWidth) / 2;
      const limitY = ((zoom.scale - 1) * photo.clientHeight) / 2;
      zoom.x = Math.max(-limitX, Math.min(limitX, zoom.x));
      zoom.y = Math.max(-limitY, Math.min(limitY, zoom.y));
      const svg = $<SVGElement>('svg', photo);
      svg.style.transform = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`;
    };
    const zoomTo = (scale: number) => {
      zoom.scale = Math.max(1, Math.min(5, scale));
      applyZoom();
    };
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const onPhotoDown = (event: PointerEvent) => {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      photo.setPointerCapture?.(event.pointerId);
      if (pointers.size === 2) pinch = { distance: spread(), scale: zoom.scale };
    };
    const onPhotoMove = (event: PointerEvent) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pinch && pointers.size === 2) zoomTo((pinch.scale * spread()) / (pinch.distance || 1));
      else if (pointers.size === 1) {
        zoom.x += event.clientX - before.x;
        zoom.y += event.clientY - before.y;
        applyZoom();
      }
    };
    const onPhotoUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = null;
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomTo(
        zoom.scale *
          Math.exp(-Math.sign(event.deltaY) * Math.min(Math.abs(event.deltaY), 60) * 0.004),
      );
    };
    const onZoomButton = (event: Event) =>
      zoomTo(
        zoom.scale *
          (Number((event.currentTarget as HTMLElement).dataset.zoom) > 0 ? 1.5 : 1 / 1.5),
      );

    // Messages: answer the world.
    const onReply = () => {
      const thread = $<HTMLOListElement>('.tactile__thread');
      const li = document.createElement('li');
      li.className = 'is-mine';
      li.innerHTML = '<span>Bonjour à tous !</span>';
      thread.append(li);
      thread.scrollTop = thread.scrollHeight;
    };

    const onApp = (event: Event) => show((event.currentTarget as HTMLElement).dataset.app!);
    const onHome = () => {
      if (current !== 'lock' && current !== 'home') show('home');
    };
    const onAgain = () => {
      visited.clear();
      show('lock');
      knob.focus();
    };

    const listeners: [EventTarget, string, EventListener][] = [
      [knob, 'pointerdown', onKnobDown as EventListener],
      [knob, 'pointermove', onKnobMove as EventListener],
      [knob, 'pointerup', onKnobUp as EventListener],
      [knob, 'pointercancel', onKnobUp as EventListener],
      [knob, 'click', onKnobClick as EventListener],
      [knob, 'keydown', onKnobKey as EventListener],
      [photo, 'pointerdown', onPhotoDown as EventListener],
      [photo, 'pointermove', onPhotoMove as EventListener],
      [photo, 'pointerup', onPhotoUp as EventListener],
      [photo, 'pointercancel', onPhotoUp as EventListener],
      [$('.tactile__hangup'), 'click', onHangup],
      [$('.tactile__reply'), 'click', onReply],
      [$('.tactile__home'), 'click', onHome],
      [again, 'click', onAgain],
    ];
    root.querySelectorAll('[data-app]').forEach((b) => listeners.push([b, 'click', onApp]));
    root.querySelectorAll('[data-call]').forEach((b) => listeners.push([b, 'click', onCall]));
    root.querySelectorAll('[data-track]').forEach((b) => listeners.push([b, 'click', onTrack]));
    root
      .querySelectorAll('[data-column]')
      .forEach((b) => listeners.push([b, 'click', onColumn as EventListener]));
    root.querySelectorAll('[data-zoom]').forEach((b) => listeners.push([b, 'click', onZoomButton]));
    listeners.forEach(([target, type, fn]) => target.addEventListener(type, fn));
    photo.addEventListener('wheel', onWheel, { passive: false });
    show('lock');

    return () => {
      clearTimers();
      clearInterval(callTimer);
      listeners.forEach(([target, type, fn]) => target.removeEventListener(type, fn));
      photo.removeEventListener('wheel', onWheel);
      root.remove();
    };
  },
};

export default component;
