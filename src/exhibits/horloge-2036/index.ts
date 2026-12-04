import type { ExhibitModule } from '../../content/types';
import { arrows, drag, stage } from '../simple';

/**
 * « Le village sans horloge »: drag the sun around a 24-hour dial to the time
 * you would wake up with no alarm. The day reshapes around it, and tells which
 * body clock you have.
 */
export function dayFor(wake: number) {
  const profile = wake <= 5.5 ? 'Alouette' : wake <= 8.5 ? 'Colibri' : 'Hibou';
  return {
    profile,
    sleep: (wake + 16) % 24,
    work: [(wake + 1.5) % 24, (wake + 8.5) % 24] as const,
  };
}
const TEXT: Record<string, string> = {
  Alouette:
    'Une alouette : vous commencez à l’aube. La boulangerie et l’équipe du matin de l’hôpital comptent sur vous.',
  Colibri: 'Un colibri, le rythme le plus courant : le village vous ressemble.',
  Hibou:
    'Un hibou : avant, on vous réveillait à 7 h et vous dormiez mal. Ici, plus personne ne vous réveille.',
};
const pointAt = (h: number, r: number) => {
  const a = (h / 24) * 2 * Math.PI - Math.PI / 2;
  return { x: 120 + r * Math.cos(a), y: 120 + r * Math.sin(a) };
};
const arc = (from: number, to: number) => {
  const a = pointAt(from, 86);
  const b = pointAt(to, 86);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} A86 86 0 ${(to - from + 24) % 24 > 12 ? 1 : 0} 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};
const fmt = (h: number) => `${Math.floor(h)} h${h % 1 ? ' 30' : ''}`;

const horloge: ExhibitModule = {
  mount(host) {
    const { root, say } = stage(
      host,
      'Votre horloge intérieure',
      `<svg class="horloge" viewBox="0 0 240 240" tabindex="0" role="slider" aria-label="Heure de réveil naturelle" aria-valuemin="3" aria-valuemax="13">
        <circle cx="120" cy="120" r="86" fill="none" stroke="#263552" stroke-width="20"/>
        <path class="horloge__sleep" fill="none" stroke="#6a5ab0" stroke-width="20"/>
        <path class="horloge__work" fill="none" stroke="#f2c36b" stroke-width="20"/>
        <g fill="#cdbfa3" font-size="10" text-anchor="middle"><text x="120" y="16">0 h</text><text x="232" y="124">6 h</text><text x="120" y="236">12 h</text><text x="8" y="124">18 h</text></g>
        <text class="horloge__profile" x="120" y="116" text-anchor="middle"></text>
        <text class="horloge__wake" x="120" y="136" text-anchor="middle"></text>
        <circle class="horloge__sun" r="13"/>
      </svg>`,
      '<p>Ici, pas d’horaire imposé : chacun vit à son rythme. Faites tourner le soleil jusqu’à l’heure où vous vous réveilleriez sans réveil. <span class="simple__note">Violet : sommeil. Or : travail.</span></p>',
    );
    const svg = root.querySelector<SVGSVGElement>('.horloge')!;
    let wake = 7;
    const set = (h: number) => {
      wake = Math.round(Math.min(13, Math.max(3, h)) * 2) / 2;
      const d = dayFor(wake);
      root.querySelector('.horloge__sleep')!.setAttribute('d', arc(d.sleep, wake));
      root.querySelector('.horloge__work')!.setAttribute('d', arc(d.work[0], d.work[1]));
      const sun = pointAt(wake, 86);
      root.querySelector('.horloge__sun')!.setAttribute('cx', sun.x.toFixed(1));
      root.querySelector('.horloge__sun')!.setAttribute('cy', sun.y.toFixed(1));
      root.querySelector('.horloge__profile')!.textContent = d.profile;
      root.querySelector('.horloge__wake')!.textContent = `réveil à ${fmt(wake)}`;
      svg.setAttribute('aria-valuenow', String(wake));
      svg.setAttribute('aria-valuetext', `${fmt(wake)}, ${d.profile}`);
      say(
        `${TEXT[d.profile]} Au lit à ${fmt(d.sleep)}, au travail de ${fmt(d.work[0])} à ${fmt(d.work[1])}. Dans le quartier, les burn-out ont reculé d’un tiers.`,
      );
    };
    drag(svg, (p) => {
      const angle = Math.atan2(p.y - 0.5, p.x - 0.5) + Math.PI / 2;
      set(((angle / (2 * Math.PI)) * 24 + 24) % 24);
    });
    arrows(svg, (dx, dy) => set(wake + (dx || dy) * 0.5));
    set(wake);
    return () => host.replaceChildren();
  },
};
export default horloge;
