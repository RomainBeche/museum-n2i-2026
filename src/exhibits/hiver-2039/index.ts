import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Le premier sommeil d’hiver »: hold to cool a patient into the safe band
 * (not colder!), wait for the graft, then wake her up.
 */
export const BAND = { min: 22, max: 25 };
export const vitals = (temp: number) => ({
  temp,
  bpm: Math.max(2, Math.round(70 - (37 - temp) * 4)),
});

const hiver: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const { root, say } = stage(
      host,
      'Service de réanimation, 2039',
      `<div class="hiver">
         <span class="hiver__heart" aria-hidden="true">♥</span>
         <p class="hiver__vitals"></p>
         <div class="hiver__gauge" aria-hidden="true"><span class="hiver__band"></span><span class="hiver__needle"></span></div>
       </div>`,
      `<p>Léa, 34 ans, attend un cœur. Refroidissez son corps jusqu’à la zone bleue, entre ${BAND.min} et ${BAND.max} °C, pas plus froid. Maintenez le bouton enfoncé (souris, doigt ou touche Entrée), relâchez dans la zone.</p>
       <div class="simple__buttons">
         <button class="button button--primary" type="button" data-cool>Refroidir</button>
         <button class="button button--ghost" type="button" data-wait hidden>Attendre le greffon</button>
         <button class="button button--ghost" type="button" data-wake hidden>Greffer et réveiller</button>
       </div>`,
    );
    const heart = root.querySelector<HTMLElement>('.hiver__heart')!;
    const text = root.querySelector('.hiver__vitals')!;
    const needle = root.querySelector<HTMLElement>('.hiver__needle')!;
    const cool = root.querySelector<HTMLButtonElement>('[data-cool]')!;
    const wait = root.querySelector<HTMLButtonElement>('[data-wait]')!;
    const wake = root.querySelector<HTMLButtonElement>('[data-wake]')!;
    let temp = 37;
    let timer = 0;
    let holding = false;
    const render = () => {
      const { bpm } = vitals(temp);
      text.textContent = `${temp.toFixed(1)} °C · ${bpm} battements par minute`;
      heart.style.animationDuration = `${(60 / bpm).toFixed(2)}s`;
      needle.style.left = `${((37 - temp) / 20) * 100}%`;
    };
    const stop = () => {
      clearInterval(timer);
      if (!holding) return;
      holding = false;
      if (temp > BAND.max) return say('Pas encore assez froid. Continuez.');
      if (temp < BAND.min) {
        temp = BAND.max;
        render();
        return say(
          'Trop froid : le cœur devient instable. Les médecins la réchauffent un peu. Réessayez, plus doucement.',
        );
      }
      cool.hidden = true;
      wait.hidden = false;
      say(
        'Sommeil d’hiver atteint. Son corps tourne au ralenti : les lésions ne s’aggravent plus.',
      );
    };
    const start = () => {
      if (holding) return;
      holding = true;
      const step = () => {
        temp = Math.max(17, temp - (reducedMotion ? 3 : 0.15));
        render();
      };
      step();
      timer = window.setInterval(step, 60);
    };
    cool.addEventListener('pointerdown', start);
    cool.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') start();
    });
    for (const end of ['pointerup', 'pointerleave', 'keyup', 'blur'])
      cool.addEventListener(end, stop);
    onClick(root, '[data-wait]', () => {
      wait.hidden = true;
      wake.hidden = false;
      say(
        'Jour 1… jour 9… jour 23. Sans le sommeil d’hiver, Léa n’aurait pas tenu deux semaines. Un greffon compatible arrive enfin.',
      );
    });
    onClick(root, '[data-wake]', () => {
      wake.disabled = true;
      temp = 37;
      render();
      say(
        'Greffe réussie. Réchauffée degré par degré, Léa se réveille trois jours plus tard. La même technique prépare déjà les longs voyages vers Mars.',
      );
    });
    render();
    return () => (clearInterval(timer), host.replaceChildren());
  },
};
export default hiver;
