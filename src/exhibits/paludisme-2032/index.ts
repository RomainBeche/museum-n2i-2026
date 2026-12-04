import type { ExhibitModule } from '../../content/types';
import { onClick, stage } from '../simple';

/**
 * « Les écoles se remplissent »: deliver the vaccine to five villages, by
 * drone, motorbike or canoe; the classroom fills as fever recedes.
 */
const SEATS = 32;
export const VILLAGES = [
  {
    name: 'Kalaba',
    x: 18,
    y: 30,
    how: 'en drone, glacière fixée sous les hélices',
    text: 'Plus de route depuis les pluies : le drone livre en vingt minutes.',
  },
  {
    name: 'Niamey-Fleuve',
    x: 46,
    y: 62,
    how: 'en pirogue',
    text: 'Les doses descendent le fleuve, au frais dans une glacière solaire.',
  },
  {
    name: 'Bandé',
    x: 74,
    y: 24,
    how: 'à moto',
    text: 'Une infirmière fait la tournée des hameaux, carnet de vaccination à la main.',
  },
  {
    name: 'Sorou',
    x: 30,
    y: 78,
    how: 'à pied',
    text: 'Les parents viennent au dispensaire : la dose est gratuite.',
  },
  {
    name: 'Tengo',
    x: 82,
    y: 70,
    how: 'en drone',
    text: 'Le dernier village de la vallée. La couverture est complète.',
  },
];
export const present = (vaccinated: number) =>
  Math.round(SEATS * (0.7 + 0.3 * (vaccinated / VILLAGES.length)));

const paludisme: ExhibitModule = {
  mount(host) {
    const pins = VILLAGES.map(
      (v, i) =>
        `<button class="paludisme__village" type="button" data-village="${i}" style="left:${v.x}%;top:${v.y}%">${v.name}</button>`,
    ).join('');
    const { root, say } = stage(
      host,
      'Une vallée, saison des pluies',
      `<div class="paludisme">
         <div class="paludisme__map">${pins}</div>
         <div class="paludisme__class" role="img" aria-label="Les pupitres de l’école">${'<span></span>'.repeat(SEATS)}</div>
       </div>`,
      `<p>En saison des pluies, la fièvre vidait les écoles. Livrez le vaccin à chaque village.</p>
       <p class="paludisme__count"></p>`,
    );
    const seats = root.querySelectorAll('.paludisme__class span');
    const count = root.querySelector('.paludisme__count')!;
    let vaccinated = 0;
    const render = () => {
      const here = present(vaccinated);
      seats.forEach((s, i) => s.classList.toggle('is-here', i < here));
      count.textContent = `Villages vaccinés : ${vaccinated} sur ${VILLAGES.length} · ${here} élèves présents sur ${SEATS}`;
    };
    onClick(root, '[data-village]', (pin) => {
      if (pin.disabled) return;
      pin.disabled = true;
      pin.classList.add('is-done');
      const v = VILLAGES[Number(pin.dataset.village)]!;
      vaccinated++;
      render();
      say(
        vaccinated < VILLAGES.length
          ? `${v.name}, livré ${v.how}. ${v.text}`
          : `${v.name}, livré ${v.how}. Toute la classe est là : plus aucun enfant ne manque l’école à cause du paludisme.`,
      );
    });
    render();
    return () => host.replaceChildren();
  },
};
export default paludisme;
