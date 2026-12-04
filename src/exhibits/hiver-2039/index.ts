import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le premier sommeil d’hiver »: press and hold the capsule to cool the
 * patient into the safe zone. Colder, and her heart stops: start again. Once
 * asleep, move through the days with the arrows until a graft arrives, then
 * touch the capsule to wake her.
 */
export const BAND = { min: 22, max: 25 };
export const GRAFT_DAY = 21;
const DAY_STEP = 3;
export const bpmAt = (temp: number) => Math.max(2, Math.round(70 - (37 - temp) * 4));

const hiver: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const { root, say } = stage(
      host,
      'Service de réanimation, 2039',
      `<svg class="hiver" viewBox="0 0 400 260" tabindex="0" role="application" aria-label="Une capsule. Maintenez Entrée pour refroidir.">
        <rect width="400" height="260" fill="#0a1420"/>
        <g class="hiver__capsule"><rect x="40" y="140" width="250" height="80" rx="40" fill="#9fd8f0" opacity=".35"/><ellipse cx="90" cy="180" rx="22" ry="17" fill="#f1c9a5" opacity=".8"/><path d="M112 180 H260" stroke="#e8f4ff" stroke-width="22" stroke-linecap="round" opacity=".5"/><rect class="hiver__frost" x="40" y="140" width="250" height="80" rx="40"/></g>
        <g class="hiver__monitor"><rect x="290" y="20" width="100" height="90" rx="6" fill="#05101a" stroke="#3a5a6a" stroke-width="2"/><path class="hiver__beat" d="M296 60 h22 l6 -16 l6 30 l6 -14 h48" stroke-width="2" fill="none"/><path class="hiver__flat" d="M296 60 h88" stroke-width="2"/><text class="hiver__vitals" x="340" y="98" text-anchor="middle"></text></g>
        <g class="hiver__gauge"><rect x="40" y="40" width="220" height="10" rx="5"/><rect class="hiver__band" x="${40 + ((37 - BAND.max) / 20) * 220}" y="34" width="${((BAND.max - BAND.min) / 20) * 220}" height="22" rx="4"/><circle class="hiver__needle" cy="45" r="8"/><text x="40" y="74">37 °C</text><text x="260" y="74" text-anchor="end">17 °C</text></g>
        <text class="hiver__days" x="165" y="122" text-anchor="middle"></text>
      </svg>`,
      `<p>Léa, 34 ans, attend un cœur. Maintenez le doigt ou la souris sur la capsule pour refroidir son corps jusqu’à la zone bleue, entre ${BAND.min} et ${BAND.max} °C, puis relâchez. Plus froid, son cœur s’arrête.</p>
       <div class="hiver__nav" hidden>
         <button class="button button--ghost" type="button" data-day="-1" aria-label="Reculer de ${DAY_STEP} jours">‹</button>
         <span class="hiver__day">Jour 0</span>
         <button class="button button--ghost" type="button" data-day="1" aria-label="Avancer de ${DAY_STEP} jours">›</button>
       </div>
       <button class="button button--ghost" type="button" data-reset hidden>Recommencer</button>`,
    );
    const svg = root.querySelector<SVGSVGElement>('.hiver')!;
    const capsule = root.querySelector('.hiver__capsule')!;
    const nav = root.querySelector<HTMLElement>('.hiver__nav')!;
    const dayLabel = root.querySelector('.hiver__day')!;
    const back = root.querySelector<HTMLButtonElement>('[data-day="-1"]')!;
    const next = root.querySelector<HTMLButtonElement>('[data-day="1"]')!;
    const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!;
    let temp = 37;
    let timer = 0;
    let phase: 'cool' | 'wait' | 'wake' | 'done' | 'dead' = 'cool';
    let days = 0;

    const render = () => {
      const bpm = phase === 'dead' ? 0 : bpmAt(temp);
      root.querySelector('.hiver__vitals')!.textContent = `${temp.toFixed(1)} °C · ${bpm} bpm`;
      svg.style.setProperty('--beat', `${(60 / Math.max(bpm, 1)).toFixed(2)}s`);
      svg.style.setProperty('--frost', String(Math.max(0, (37 - temp) / 15)));
      root
        .querySelector('.hiver__needle')!
        .setAttribute('cx', String(40 + ((37 - temp) / 20) * 220));
      root.querySelector('.hiver__days')!.textContent =
        phase === 'wait' || phase === 'wake' ? `Jour ${days}` : '';
      dayLabel.textContent = `Jour ${days}`;
      back.disabled = days === 0;
      next.disabled = days >= GRAFT_DAY;
      nav.hidden = phase !== 'wait' && phase !== 'wake';
      reset.hidden = phase !== 'dead' && phase !== 'done';
      svg.classList.toggle('is-dead', phase === 'dead');
      svg.classList.toggle('is-asleep', phase === 'wait' || phase === 'wake');
    };
    const die = () => {
      clearInterval(timer);
      timer = 0;
      phase = 'dead';
      render();
      say(
        'Trop froid : le cœur de Léa s’est arrêté. Le sommeil d’hiver demande de la précision. Recommencez.',
      );
      reset.focus();
    };
    const stop = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = 0;
      if (temp > BAND.max) return say('Pas encore assez froid. Continuez.');
      if (temp < BAND.min) return die();
      phase = 'wait';
      render();
      say(
        'Sommeil d’hiver atteint : son corps tourne au ralenti et les lésions ne s’aggravent plus. Avancez dans les jours avec les flèches.',
      );
    };
    const start = () => {
      if (phase !== 'cool' || timer) return;
      const step = () => {
        temp = Math.max(17, temp - (reducedMotion ? 3 : 0.12));
        if (temp < BAND.min - 1.5) return die();
        render();
      };
      step();
      if (phase === 'cool') timer = window.setInterval(step, 50);
    };
    const moveDays = (direction: number) => {
      if (phase !== 'wait' && phase !== 'wake') return;
      days = Math.min(GRAFT_DAY, Math.max(0, days + direction * DAY_STEP));
      phase = days >= GRAFT_DAY ? 'wake' : 'wait';
      render();
      if (phase === 'wake')
        return say(
          `Jour ${GRAFT_DAY} : un greffon compatible arrive ! Touchez la capsule pour greffer et réveiller Léa.`,
        );
      say(
        days < 14
          ? `Jour ${days}. Le cœur de Léa bat quatre fois par minute ; rien ne s’aggrave.`
          : `Jour ${days}. Sans le sommeil d’hiver, Léa n’aurait pas tenu deux semaines.`,
      );
    };
    const wake = () => {
      if (phase !== 'wake') return;
      phase = 'done';
      temp = 37;
      render();
      say(
        'Greffe réussie. Réchauffée degré par degré, Léa se réveille trois jours plus tard. La même technique prépare déjà les longs voyages vers Mars.',
      );
    };
    const restart = () => {
      phase = 'cool';
      temp = 37;
      days = 0;
      render();
      say('');
      svg.focus();
    };

    capsule.addEventListener('pointerdown', () => (phase === 'wake' ? wake() : start()));
    for (const type of ['pointerup', 'pointerleave', 'pointercancel'])
      capsule.addEventListener(type, stop);
    onClick<HTMLButtonElement>(root, '[data-day]', (b) => moveDays(Number(b.dataset.day)));
    reset.addEventListener('click', restart);
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
        moveDays(e.key === 'ArrowRight' ? 1 : -1);
      else if (e.key !== 'Enter' && e.key !== ' ') return;
      else if (phase === 'cool' && !e.repeat) start();
      else if (phase === 'wake') wake();
      e.preventDefault();
    });
    svg.addEventListener('keyup', stop);
    render();
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default hiver;
