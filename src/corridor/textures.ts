import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { copy } from '../content/copy';
import type { Exhibit } from '../content/types';

/** Procedural canvas textures: no image files to download. */

function canvas(width: number, height: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  return { c, ctx };
}

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function speckle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  amount: number,
  alpha: number,
  seed: number,
) {
  const rand = seeded(seed);
  for (let i = 0; i < amount; i++) {
    const light = rand() > 0.5;
    ctx.fillStyle = light ? `rgba(255,255,255,${alpha * rand()})` : `rgba(0,0,0,${alpha * rand()})`;
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 2);
  }
}

function finish(c: HTMLCanvasElement, repeat = true): CanvasTexture {
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** One 4.5 m × 3.2 m wall tile: midnight-blue wall over a darker panelled wainscot. */
export function wallTexture(): CanvasTexture {
  const W = 512;
  const H = 512;
  const { c, ctx } = canvas(W, H);
  const wainscotTop = H * (1 - 0.95 / 3.2);
  const wall = ctx.createLinearGradient(0, 0, 0, wainscotTop);
  wall.addColorStop(0, '#1c2b48');
  wall.addColorStop(1, '#253858');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, wainscotTop);
  // Faint vertical fabric stripes.
  for (let x = 0; x < W; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, 0, 8, wainscotTop);
  }
  ctx.fillStyle = '#16213a';
  ctx.fillRect(0, wainscotTop, W, H - wainscotTop);
  // Two recessed panels per tile.
  const pad = 22;
  const panelW = W / 2 - pad * 1.5;
  for (let i = 0; i < 2; i++) {
    const x = pad + i * (panelW + pad);
    const y = wainscotTop + 22;
    const h = H - wainscotTop - 44;
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, panelW, h);
    ctx.strokeStyle = 'rgba(160,180,220,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 3, y + 3, panelW - 6, h - 6);
  }
  speckle(ctx, W, H, 9000, 0.05, 7);
  return finish(c);
}

/** 2.2 m × 2.2 m of dark wooden planks running along the corridor. */
export function floorTexture(): CanvasTexture {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const rand = seeded(11);
  const plank = S / 12;
  for (let i = 0; i < 12; i++) {
    const tone = 24 + Math.floor(rand() * 14);
    ctx.fillStyle = `rgb(${tone + 16},${tone + 4},${tone - 4})`;
    ctx.fillRect(i * plank, 0, plank, S);
    // Grain.
    for (let g = 0; g < 14; g++) {
      ctx.strokeStyle = `rgba(0,0,0,${0.05 + rand() * 0.08})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const x = i * plank + rand() * plank;
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + rand() * 6 - 3, S / 3, x + rand() * 6 - 3, (2 * S) / 3, x, S);
      ctx.stroke();
    }
    // Seams: one along the plank, one staggered across it.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(i * plank, 0, 2, S);
    ctx.fillRect(i * plank, ((i * 0.37) % 1) * S, plank, 2);
  }
  speckle(ctx, S, S, 4000, 0.06, 3);
  return finish(c);
}

/** 1.5 m × 3 m of muted red carpet with a thin gold border. */
export function carpetTexture(): CanvasTexture {
  const W = 256;
  const H = 512;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = '#6a2226';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#541a1e';
  ctx.fillRect(0, 0, 18, H);
  ctx.fillRect(W - 18, 0, 18, H);
  ctx.fillStyle = '#b48a46';
  ctx.fillRect(18, 0, 3, H);
  ctx.fillRect(W - 21, 0, 3, H);
  ctx.fillRect(28, 0, 1.5, H);
  ctx.fillRect(W - 29.5, 0, 1.5, H);
  speckle(ctx, W, H, 6000, 0.08, 5);
  return finish(c);
}

/** Soft radial glow used for lamp halos, light pools and dust motes. */
export function glowTexture(innerColor = 'rgba(255,214,150,1)', centerY = 0.5): CanvasTexture {
  const S = 128;
  const { c, ctx } = canvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S * centerY, 0, S / 2, S * centerY, S / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.35, innerColor.replace(/[\d.]+\)$/, '0.35)'));
  g.addColorStop(1, innerColor.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return finish(c, false);
}

/** Warm elliptical pool of light cast on the wall by a picture lamp. */
export function lightPoolTexture(): CanvasTexture {
  const S = 256;
  const { c, ctx } = canvas(S, S);
  ctx.save();
  ctx.scale(1, 1.25);
  const g = ctx.createRadialGradient(S / 2, S * 0.18, 4, S / 2, S * 0.3, S * 0.55);
  g.addColorStop(0, 'rgba(255,205,140,0.9)');
  g.addColorStop(0.4, 'rgba(255,190,120,0.35)');
  g.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.restore();
  return finish(c, false);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1]!.replace(/\s+\S*$/, '')}…`;
  }
  return lines;
}

export const LABEL_FONT = '"Fraunces Variable", "Iowan Old Style", Georgia, serif';

/** Museum label: year, title and media kind, printed on cream card. */
export function labelTexture(exhibit: Exhibit): Texture {
  const W = 512;
  const H = 256;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = '#efe5cf';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(120,90,50,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.fillStyle = '#7a5a2a';
  ctx.font = `600 64px ${LABEL_FONT}`;
  ctx.fillText(String(exhibit.year), 34, 88);
  ctx.fillStyle = '#2a2218';
  ctx.font = `500 34px ${LABEL_FONT}`;
  wrapLines(ctx, exhibit.title, W - 68, 2).forEach((line, i) =>
    ctx.fillText(line, 34, 140 + i * 40),
  );
  ctx.fillStyle = 'rgba(42,34,24,0.6)';
  ctx.font = `italic 400 24px ${LABEL_FONT}`;
  ctx.fillText(copy.mediaKind[exhibit.media.type], 34, 222);
  return finish(c, false);
}
