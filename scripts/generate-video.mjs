// Generates the demo video (public/media/demo-video.webm) without ffmpeg:
// a canvas animation is recorded with MediaRecorder inside headless Chromium.
// Usage: npm run media:video
import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/media/demo-video.webm');
const SECONDS = 6;

const browser = await chromium.launch();
const page = await browser.newPage();
const base64 = await page.evaluate(async (seconds) => {
  const W = 960;
  const H = 540;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');

  // Deterministic pseudo-random so the video is reproducible.
  let seed = 2045;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const cells = Array.from({ length: 70 }, (_, i) => ({
    x: W / 2 + (rand() - 0.5) * W * 0.9,
    y: H / 2 + (rand() - 0.5) * H * 0.85,
    r: 10 + rand() * 34,
    born: (i / 70) * seconds * 0.8,
    hue: rand(),
  }));

  const draw = (t) => {
    const bg = ctx.createRadialGradient(W / 2, H * 0.6, 40, W / 2, H / 2, W * 0.7);
    bg.addColorStop(0, '#2a2440');
    bg.addColorStop(1, '#0d1526');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (const c of cells) {
      const age = t - c.born;
      if (age <= 0) continue;
      const grow = Math.min(1, age / 1.2);
      const pulse = 1 + 0.05 * Math.sin(age * 3 + c.hue * 6);
      const r = c.r * grow * pulse;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
      const warm = c.hue > 0.3;
      g.addColorStop(0, warm ? 'rgba(255,240,205,0.95)' : 'rgba(225,245,230,0.95)');
      g.addColorStop(0.45, warm ? 'rgba(240,170,85,0.55)' : 'rgba(127,179,154,0.5)');
      g.addColorStop(1, 'rgba(240,170,85,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9',
    videoBitsPerSecond: 900_000,
  });
  const chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise((r) => (recorder.onstop = r));
  recorder.start();
  const start = performance.now();
  await new Promise((resolveFrames) => {
    const frame = () => {
      const t = (performance.now() - start) / 1000;
      draw(t);
      if (t < seconds) requestAnimationFrame(frame);
      else resolveFrames();
    };
    frame();
  });
  recorder.stop();
  await done;
  const buffer = await new Blob(chunks, { type: 'video/webm' }).arrayBuffer();
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}, SECONDS);
await browser.close();

await mkdir(dirname(out), { recursive: true });
await writeFile(out, Buffer.from(base64, 'base64'));
console.log(`Wrote ${out}`);
