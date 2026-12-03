import type { ExhibitModule } from '../../content/types';
import { COMPLEMENT, LEVELS, cutIndex, lastPosition, readSite } from './levels';
import './style.css';

/**
 * « Les ciseaux du vivant »: slide Cas9 along a strand of DNA, find the one
 * place its guide recognises, and cut. Three levels, then the visitor chooses
 * how the cell repairs the cut. Mouse, touch and keyboard all work.
 */
const REPAIRS = {
  glue: {
    label: 'Laisser la cellule recoller les morceaux',
    text: 'La cellule recolle vite, mais souvent avec une petite erreur : le gène ne fonctionne plus. C’est ainsi qu’on « éteint » un gène pour comprendre à quoi il sert.',
  },
  copy: {
    label: 'Lui fournir une copie corrigée',
    text: 'La cellule recopie le modèle fourni pour refermer la coupure : une lettre fautive peut ainsi être corrigée. C’est la promesse des thérapies géniques.',
  },
} as const;

const FINALE =
  'Vous avez manié les ciseaux du vivant. En 2020, Emmanuelle Charpentier et Jennifer Doudna reçoivent le prix Nobel de chimie. En 2023, un premier traitement fondé sur CRISPR est autorisé contre la drépanocytose, une maladie du sang.';

const cells = (letters: string, kind: string) =>
  [...letters]
    .map((b, i) => `<span class="crispr__base crispr__base--${b}" data-${kind}="${i}">${b}</span>`)
    .join('');

const game: ExhibitModule = {
  mount(host, { reducedMotion }) {
    const root = document.createElement('div');
    root.className = 'crispr';
    if (reducedMotion) root.classList.add('crispr--still');
    root.innerHTML = `
      <div class="crispr__head">
        <p class="crispr__level"></p>
        <p class="crispr__hint"></p>
      </div>
      <div class="crispr__lab">
        <div class="crispr__track">
          <div class="crispr__cas9" role="slider" tabindex="0" aria-label="Position de Cas9 sur l’ADN">
            <span class="crispr__guide"></span>
            <span class="crispr__pam">NGG</span>
          </div>
          <div class="crispr__strand crispr__strand--top"></div>
          <div class="crispr__strand crispr__strand--bottom" aria-hidden="true"></div>
          <div class="crispr__blades" aria-hidden="true"><i></i><i></i></div>
        </div>
      </div>
      <div class="crispr__controls">
        <button type="button" class="crispr__move" data-move="-1" aria-label="Glisser Cas9 vers la gauche">←</button>
        <button type="button" class="crispr__cut">Couper ici</button>
        <button type="button" class="crispr__move" data-move="1" aria-label="Glisser Cas9 vers la droite">→</button>
      </div>
      <p class="crispr__status" role="status" aria-live="polite"></p>
      <div class="crispr__after"></div>
    `;
    host.append(root);

    const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
    const levelLabel = $('.crispr__level');
    const hint = $('.crispr__hint');
    const track = $('.crispr__track');
    const cas9 = $('.crispr__cas9');
    const guide = $('.crispr__guide');
    const top = $('.crispr__strand--top');
    const bottom = $('.crispr__strand--bottom');
    const cutButton = $<HTMLButtonElement>('.crispr__cut');
    const moves = [...root.querySelectorAll<HTMLButtonElement>('.crispr__move')];
    const status = $('.crispr__status');
    const after = $('.crispr__after');

    let levelIndex = 0;
    let position = 0;
    let locked = false;
    const level = () => LEVELS[levelIndex]!;

    function render() {
      const lv = level();
      const site = readSite(lv, position);
      root.style.setProperty('--n', String(lv.dna.length));
      root.style.setProperty('--pos', String(position));
      root.style.setProperty('--guide', String(lv.guide.length));
      root.style.setProperty('--cut', String(cutIndex(lv, position)));
      [...guide.children].forEach((letter, i) =>
        letter.classList.toggle('is-matched', site.matched[i] === true),
      );
      top.querySelectorAll('[data-dna]').forEach((cell, i) => {
        const inPam = i >= position + lv.guide.length && i < position + lv.guide.length + 3;
        cell.classList.toggle('is-pam', inPam && site.hasPam);
      });
      cas9.classList.toggle('is-ready', site.cuts);
      cas9.setAttribute('aria-valuemin', '1');
      cas9.setAttribute('aria-valuemax', String(lastPosition(lv) + 1));
      cas9.setAttribute('aria-valuenow', String(position + 1));
      cas9.setAttribute(
        'aria-valuetext',
        `Position ${position + 1} : ${site.matches} lettres sur ${site.total} correspondent, signal NGG ${site.hasPam ? 'présent' : 'absent'}`,
      );
      moves[0]!.disabled = locked || position === 0;
      moves[1]!.disabled = locked || position === lastPosition(lv);
      cutButton.disabled = locked;
    }

    function startLevel(index: number) {
      levelIndex = index;
      position = 0;
      locked = false;
      const lv = level();
      levelLabel.textContent = `Niveau ${index + 1} sur ${LEVELS.length}`;
      hint.textContent = lv.hint;
      guide.innerHTML = [...lv.guide].map((b) => `<span>${b}</span>`).join('');
      top.innerHTML = cells(lv.dna, 'dna');
      bottom.innerHTML = cells([...lv.dna].map((b) => COMPLEMENT[b]).join(''), 'pair');
      track.classList.remove('is-cut', 'is-glued', 'is-copied');
      after.replaceChildren();
      status.textContent = '';
      render();
    }

    function moveTo(next: number) {
      if (locked) return;
      position = Math.max(0, Math.min(lastPosition(level()), next));
      render();
    }

    function addButton(label: string, onClick: () => void, primary = false) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `button ${primary ? 'button--primary' : 'button--ghost'}`;
      button.textContent = label;
      button.addEventListener('click', onClick);
      after.append(button);
      return button;
    }

    function cut() {
      if (locked) return;
      const site = readSite(level(), position);
      if (!site.cuts) {
        cas9.classList.remove('is-wrong');
        void cas9.offsetWidth; // restart the shake
        cas9.classList.add('is-wrong');
        status.textContent =
          site.matches === site.total
            ? 'La séquence correspond, mais le signal NGG (le « PAM ») manque juste après : Cas9 ne s’accroche pas ici.'
            : site.matches === site.total - 1
              ? 'Presque ! Une lettre ne correspond pas. Couper ici serait une coupure « hors cible », le grand défi des chercheurs.'
              : `Le guide ne reconnaît pas cet endroit : ${site.matches} lettres sur ${site.total} correspondent.`;
        return;
      }
      locked = true;
      const at = cutIndex(level(), position);
      for (const strand of [top, bottom]) {
        [...strand.children].forEach((cell, i) =>
          cell.classList.add(i < at ? 'is-left' : 'is-right'),
        );
      }
      track.classList.add('is-cut');
      render();
      if (levelIndex < LEVELS.length - 1) {
        status.textContent =
          'Coupé ! Le guide a trouvé sa cible, et Cas9 a tranché les deux brins de l’ADN.';
        addButton(
          'Niveau suivant',
          () => {
            startLevel(levelIndex + 1);
            cas9.focus();
          },
          true,
        ).focus();
        return;
      }
      status.textContent =
        'Coupé ! La cellule doit maintenant réparer son ADN. Que lui proposez-vous ?';
      for (const [kind, repair] of Object.entries(REPAIRS)) {
        addButton(repair.label, () => {
          track.classList.remove('is-cut');
          track.classList.add(kind === 'glue' ? 'is-glued' : 'is-copied');
          top.children[at]?.classList.add(kind === 'glue' ? 'is-scar' : 'is-fixed');
          status.textContent = `${repair.text} ${FINALE}`;
          after.replaceChildren();
          addButton(
            'Rejouer',
            () => {
              startLevel(0);
              cas9.focus();
            },
            true,
          ).focus();
        });
      }
      (after.firstElementChild as HTMLButtonElement).focus();
    }

    // Dragging Cas9 (or tapping the strand) moves it, letter by letter.
    let grab: { offset: number } | null = null;
    const letterAt = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      return (clientX - rect.left) / (rect.width / level().dna.length);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (locked) return;
      const at = letterAt(event.clientX);
      const onCas9 = (event.target as HTMLElement).closest('.crispr__cas9');
      grab = { offset: onCas9 ? at - position : level().guide.length / 2 };
      track.setPointerCapture?.(event.pointerId);
      moveTo(Math.round(at - grab.offset));
      cas9.focus({ preventScroll: true });
    };
    const onPointerMove = (event: PointerEvent) => {
      if (grab) moveTo(Math.round(letterAt(event.clientX) - grab.offset));
    };
    const onPointerUp = () => (grab = null);
    const onKey = (event: KeyboardEvent) => {
      const keys: Record<string, number> = {
        ArrowLeft: position - 1,
        ArrowDown: position - 1,
        ArrowRight: position + 1,
        ArrowUp: position + 1,
        Home: 0,
        End: lastPosition(level()),
      };
      if (event.key in keys) moveTo(keys[event.key]!);
      else if (event.key === 'Enter' || event.key === ' ') cut();
      else return;
      event.preventDefault();
    };
    const onMove = (event: Event) =>
      moveTo(position + Number((event.currentTarget as HTMLElement).dataset.move));

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', onPointerUp);
    track.addEventListener('pointercancel', onPointerUp);
    cas9.addEventListener('keydown', onKey);
    cutButton.addEventListener('click', cut);
    moves.forEach((b) => b.addEventListener('click', onMove));
    startLevel(0);

    return () => {
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', onPointerUp);
      track.removeEventListener('pointercancel', onPointerUp);
      cas9.removeEventListener('keydown', onKey);
      cutButton.removeEventListener('click', cut);
      moves.forEach((b) => b.removeEventListener('click', onMove));
      root.remove();
    };
  },
};

export default game;
