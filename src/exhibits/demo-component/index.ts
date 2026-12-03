import type { ExhibitModule } from '../../content/types';
import './style.css';

/**
 * Demo custom component: a constellation of fading memories.
 * Each star is a button; relighting it reveals a fragment of the future.
 */
const STARS = [
  {
    x: 18,
    y: 30,
    text: '« Le jour où la dernière centrale à charbon d’Europe s’est tue, on a fait la fête sur le parvis. »',
  },
  {
    x: 38,
    y: 16,
    text: '« Dans notre quartier, chaque toit avait un jardin. L’été, la rue sentait la menthe. »',
  },
  {
    x: 62,
    y: 26,
    text: '« Ma grand-mère a appris à coder à 80 ans, dans la bibliothèque du village. »',
  },
  {
    x: 80,
    y: 44,
    text: '« Les objets avaient un passeport de réparation. Rien ne se jetait sans avoir été réparé trois fois. »',
  },
  {
    x: 54,
    y: 62,
    text: '« Le vaccin est arrivé dans les petits villages le même jour que dans les grandes villes. »',
  },
  {
    x: 26,
    y: 70,
    text: '« On a rouvert la rivière qui coulait sous la ville. Les enfants y comptaient les poissons. »',
  },
];

const component: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const root = document.createElement('div');
    root.className = 'constellation';
    if (reducedMotion) root.classList.add('constellation--still');
    root.innerHTML = `
      <p class="constellation__intro">Ces étoiles s’effacent. Rallumez-les pour lire ce qu’elles gardent.</p>
      <div class="constellation__sky">
        <svg class="constellation__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="${STARS.map((s) => `${s.x},${s.y}`).join(' ')}" />
        </svg>
        ${STARS.map(
          (s, i) =>
            `<button type="button" class="constellation__star" style="left:${s.x}%;top:${s.y}%"
              data-star="${i}" aria-label="Rallumer le souvenir ${i + 1} sur ${STARS.length}"></button>`,
        ).join('')}
      </div>
      <blockquote class="constellation__fragment" aria-live="polite">
        <p>Choisissez une étoile.</p>
      </blockquote>
    `;
    host.append(root);

    const fragment = root.querySelector<HTMLElement>('.constellation__fragment p')!;
    const stars = [...root.querySelectorAll<HTMLButtonElement>('.constellation__star')];
    const timers = new Map<HTMLButtonElement, number>();

    const onStar = (event: Event) => {
      const star = event.currentTarget as HTMLButtonElement;
      const data = STARS[Number(star.dataset.star)];
      if (!data) return;
      star.classList.add('is-lit');
      star.setAttribute('aria-pressed', 'true');
      fragment.textContent = data.text;
      // Memories fade again after a while, unless motion is reduced.
      if (!reducedMotion) {
        window.clearTimeout(timers.get(star));
        timers.set(
          star,
          window.setTimeout(() => {
            star.classList.remove('is-lit');
            star.setAttribute('aria-pressed', 'false');
          }, 9000),
        );
      }
    };

    stars.forEach((s) => {
      s.setAttribute('aria-pressed', 'false');
      s.addEventListener('click', onStar);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      stars.forEach((s) => s.removeEventListener('click', onStar));
      root.remove();
    };
  },
};

export default component;
