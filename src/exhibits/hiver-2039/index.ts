import type { ExhibitModule } from '../../content/types';
import { stage } from '../simple';

/**
 * « Le premier sommeil d’hiver »: press and hold the capsule to cool the
 * patient into the safe zone (not colder!), touch the monitor to let the
 * weeks pass until a graft arrives, then touch the capsule to wake her.
 */
export const BAND = { min: 22, max: 25 };
export const bpmAt = (temp: number) => Math.max(2, Math.round(70 - (37 - temp) * 4));

const hiver: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const { root, say } = stage(
      host,
      'Service de réanimation, 2039',
      `<svg class="hiver" viewBox="0 0 400 260" tabindex="0" role="application" aria-label="Une capsule. Maintenez Entrée pour refroidir.">
        <rect width="400" height="260" fill="#0a1420"/>
        <g class="hiver__capsule"><rect x="40" y="140" width="250" height="80" rx="40" fill="#9fd8f0" opacity=".35"/><ellipse cx="90" cy="180" rx="22" ry="17" fill="#f1c9a5" opacity=".8"/><path d="M112 180 H260" stroke="#e8f4ff" stroke-width="22" stroke-linecap="round" opacity=".5"/><rect class="hiver__frost" x="40" y="140" width="250" height="80" rx="40"/></g>
        <g class="hiver__monitor"><rect x="290" y="20" width="100" height="90" rx="6" fill="#05101a" stroke="#3a5a6a" stroke-width="2"/><path class="hiver__beat" d="M296 60 h22 l6 -16 l6 30 l6 -14 h48" stroke="#8fe8a0" stroke-width="2" fill="none"/><text class="hiver__vitals" x="340" y="98" text-anchor="middle"></text></g>
        <g class="hiver__gauge"><rect x="40" y="40" width="220" height="10" rx="5"/><rect class="hiver__band" x="${40 + ((37 - BAND.max) / 20) * 220}" y="34" width="${((BAND.max - BAND.min) / 20) * 220}" height="22" rx="4"/><circle class="hiver__needle" cy="45" r="8"/><text x="40" y="74">37 °C</text><text x="260" y="74" text-anchor="end">17 °C</text></g>
        <text class="hiver__days" x="150" y="120" text-anchor="middle"></text>
      </svg>`,
      `<p>Léa, 34 ans, attend un cœur. Maintenez le doigt ou la souris sur la capsule pour refroidir son corps jusqu’à la zone bleue, entre ${BAND.min} et ${BAND.max} °C, et relâchez. Pas plus froid !</p>`,
    );
    const svg = root.querySelector<SVGSVGElement>('.hiver')!;
    const capsule = root.querySelector('.hiver__capsule')!;
    let temp = 37;
    let timer = 0;
    let phase: 'cool' | 'wait' | 'wake' | 'done' = 'cool';
    let days = 0;
    const render = () => {
      const bpm = bpmAt(temp);
      root.querySelector('.hiver__vitals')!.textContent = `${temp.toFixed(1)} °C · ${bpm} bpm`;
      svg.style.setProperty('--beat', `${(60 / bpm).toFixed(2)}s`);
      svg.style.setProperty('--frost', String(Math.max(0, (37 - temp) / 15)));
      root
        .querySelector('.hiver__needle')!
        .setAttribute('cx', String(40 + ((37 - temp) / 20) * 220));
    };
    const stop = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = 0;
      if (temp > BAND.max) return say('Pas encore assez froid. Continuez.');
      if (temp < BAND.min) {
        temp = BAND.max + 1;
        render();
        return say(
          'Trop froid : le cœur devient instable ! Les médecins la réchauffent un peu. Recommencez, plus doucement.',
        );
      }
      phase = 'wait';
      svg.classList.add('is-asleep');
      say(
        'Sommeil d’hiver atteint : son corps tourne au ralenti et les lésions ne s’aggravent plus. Touchez l’écran pour laisser passer les jours.',
      );
    };
    const start = () => {
      if (phase !== 'cool' || timer) return;
      const step = () => {
        temp = Math.max(17, temp - (reducedMotion ? 3 : 0.12));
        render();
      };
      step();
      timer = window.setInterval(step, 50);
    };
    const pass = () => {
      if (phase !== 'wait') return;
      days += 7;
      root.querySelector('.hiver__days')!.textContent = `Jour ${days}`;
      if (days < 21)
        return say(`Jour ${days}. Sans le sommeil d’hiver, Léa n’aurait pas tenu deux semaines.`);
      phase = 'wake';
      say(
        'Jour 21 : un greffon compatible arrive ! Touchez la capsule pour greffer et réveiller Léa.',
      );
    };
    const wake = () => {
      if (phase !== 'wake') return;
      phase = 'done';
      temp = 37;
      svg.classList.remove('is-asleep');
      render();
      say(
        'Greffe réussie. Réchauffée degré par degré, Léa se réveille trois jours plus tard. La même technique prépare déjà les longs voyages vers Mars.',
      );
    };
    capsule.addEventListener('pointerdown', () => (phase === 'wake' ? wake() : start()));
    for (const type of ['pointerup', 'pointerleave', 'pointercancel'])
      capsule.addEventListener(type, stop);
    root.querySelector('.hiver__monitor')!.addEventListener('click', pass);
    svg.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (phase === 'cool' && !e.repeat) start();
      else if (phase === 'wait') pass();
      else if (phase === 'wake') wake();
    });
    svg.addEventListener('keyup', stop);
    render();
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default hiver;
