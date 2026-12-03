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
  const wainscotTop = H * (1 - 0.87 / 3.2);
  const wall = ctx.createLinearGradient(0, 0, 0, wainscotTop);
  wall.addColorStop(0, '#182641');
  wall.addColorStop(1, '#20314f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, wainscotTop);
  // Faint vertical fabric stripes.
  for (let x = 0; x < W; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, 0, 8, wainscotTop);
  }
  ctx.fillStyle = '#131d33';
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

/** 2.2 m × 3 m of muted red carpet with a thin gold border. */
export function carpetTexture(): CanvasTexture {
  const W = 384;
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

/**
 * Old oak planks, greyed and darkened by a very long time in place: cracks,
 * water stains along the bottom, worm holes, scratches, worn edges.
 */
export function oldWoodTexture(): CanvasTexture {
  const W = 256;
  const H = 512;
  const { c, ctx } = canvas(W, H);
  const rand = seeded(19);
  const planks = 4;
  const pw = W / planks;
  for (let i = 0; i < planks; i++) {
    // Weathered oak turns grey-brown.
    const tone = 30 + Math.floor(rand() * 12);
    ctx.fillStyle = `rgb(${tone + 14},${tone + 6},${tone - 2})`;
    ctx.fillRect(i * pw, 0, pw, H);
    for (let g = 0; g < 34; g++) {
      ctx.strokeStyle = `rgba(10,6,3,${0.15 + rand() * 0.25})`;
      ctx.lineWidth = 0.6 + rand() * 1.6;
      ctx.beginPath();
      const x = i * pw + rand() * pw;
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + rand() * 10 - 5, H / 3, x + rand() * 10 - 5, (2 * H) / 3, x, H);
      ctx.stroke();
    }
    // Knots.
    for (let k = 0; k < 2; k++) {
      const kx = i * pw + pw * (0.3 + rand() * 0.4);
      const ky = rand() * H;
      ctx.fillStyle = 'rgba(12,6,2,0.7)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 3 + rand() * 4, 7 + rand() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Long dry cracks along the grain.
    for (let k = 0; k < 2; k++) {
      let x = i * pw + pw * (0.15 + rand() * 0.7);
      let y = rand() * H * 0.6;
      const length = 60 + rand() * 160;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.lineWidth = 1 + rand();
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let d = 0; d < length; d += 8) {
        x += rand() * 2 - 1;
        y += 8;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Deep gaps between planks.
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(i * pw, 0, 2.5, H);
  }
  // Grey patches where the varnish is long gone.
  for (let p = 0; p < 14; p++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 20 + rand() * 50;
    const patch = ctx.createRadialGradient(x, y, 0, x, y, r);
    patch.addColorStop(0, `rgba(150,150,140,${0.06 + rand() * 0.07})`);
    patch.addColorStop(1, 'rgba(150,150,140,0)');
    ctx.fillStyle = patch;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Water damage creeping up from the floor, with a paler tide line.
  const damp = ctx.createLinearGradient(0, H * 0.72, 0, H);
  damp.addColorStop(0, 'rgba(0,0,0,0)');
  damp.addColorStop(0.5, 'rgba(8,6,4,0.45)');
  damp.addColorStop(1, 'rgba(4,3,2,0.75)');
  ctx.fillStyle = damp;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.strokeStyle = 'rgba(170,160,140,0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.78);
  for (let x = 0; x <= W; x += 16) ctx.lineTo(x, H * 0.78 + Math.sin(x * 0.09) * 5 + rand() * 6);
  ctx.stroke();
  // Worm holes, in little clusters.
  for (let w = 0; w < 6; w++) {
    const cx = rand() * W;
    const cy = rand() * H;
    for (let h = 0; h < 12; h++) {
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.beginPath();
      ctx.arc(cx + rand() * 24 - 12, cy + rand() * 24 - 12, 0.8 + rand() * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Old scratches.
  for (let k = 0; k < 50; k++) {
    ctx.strokeStyle = `rgba(200,180,150,${0.03 + rand() * 0.05})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const x = rand() * W;
    const y = rand() * H;
    ctx.moveTo(x, y);
    ctx.lineTo(x + rand() * 30 - 15, y + rand() * 12 - 6);
    ctx.stroke();
  }
  const edge = ctx.createLinearGradient(0, 0, W, 0);
  edge.addColorStop(0, 'rgba(0,0,0,0.5)');
  edge.addColorStop(0.12, 'rgba(0,0,0,0)');
  edge.addColorStop(0.88, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 4000, 0.1, 23);
  return finish(c);
}

/** A dusty cobweb fanning out from the top-left corner, on a transparent background. */
export function cobwebTexture(): CanvasTexture {
  const S = 256;
  const { c, ctx } = canvas(S, S);
  const rand = seeded(7);
  ctx.strokeStyle = 'rgba(225,225,215,0.5)';
  ctx.lineWidth = 1;
  const spokes = Array.from({ length: 7 }, (_, i) => ((i + 0.3 * rand()) / 6) * (Math.PI / 2));
  for (const a of spokes) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * S * 1.1, Math.sin(a) * S * 1.1);
    ctx.stroke();
  }
  // Sagging threads between the spokes, some of them broken.
  for (let r = 22; r < S; r += 18 + rand() * 14) {
    ctx.strokeStyle = `rgba(225,225,215,${0.18 + rand() * 0.25})`;
    for (let k = 0; k < spokes.length - 1; k++) {
      if (rand() < 0.15) continue;
      const a0 = spokes[k]!;
      const a1 = spokes[k + 1]!;
      const mid = (a0 + a1) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
      ctx.quadraticCurveTo(
        Math.cos(mid) * r * 0.9,
        Math.sin(mid) * r * 0.9,
        Math.cos(a1) * r,
        Math.sin(a1) * r,
      );
      ctx.stroke();
    }
  }
  return finish(c, false);
}

/** A small museum label with free text (used by the hidden frame). */
export function textLabelTexture(year: string, title: string): Texture {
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
  ctx.fillText(year, 34, 96);
  ctx.fillStyle = '#2a2218';
  ctx.font = `500 36px ${LABEL_FONT}`;
  wrapLines(ctx, title, W - 68, 2).forEach((line, i) => ctx.fillText(line, 34, 156 + i * 42));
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
