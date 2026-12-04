import {
  AdditiveBlending,
  CanvasTexture,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PointLight,
  SphereGeometry,
  SRGBColorSpace,
  type Camera,
} from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { CORRIDOR } from './dimensions';
import { frameGeometry, frameMaterial } from './frames';
import { LABEL_FONT } from './textures';

const WIDTH = 1.25;
const HEIGHT = 1.95;
const CENTER_Y = 1.62;
/** Layer seen only in the mirror. */
const REFLECTION_ONLY = 1;

/** The lines that light up around the mirror, the first one above it. */
export const MIRROR_LINES = [
  'Chaque exploit a un prix.',
  'Des forêts rasées pour ouvrir la voie.',
  'Des vies perdues en chemin.',
  'Des ressources puisées sans compter.',
  'Des peuples déplacés loin de leurs terres.',
  'Des animaux sacrifiés pour avancer.',
  'Des rivières détournées, des sols épuisés.',
];
/** Seconds between two lines, and the fade of each. */
const LINE_GAP = 1.1;
const LINE_FADE = 1.2;

/** Soft white text with a glow, on a transparent canvas. */
function glowText(text: string, px: number) {
  const pad = px * 0.6;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = `400 ${px}px ${LABEL_FONT}`;
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width + pad * 2);
  c.height = Math.ceil(px * 1.6);
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f6f1e6';
  ctx.shadowColor = 'rgba(255, 244, 225, 0.85)';
  ctx.shadowBlur = px * 0.35;
  ctx.fillText(text, pad, c.height / 2);
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: c.width / c.height, pad: pad / c.height };
}

/**
 * The hidden exhibit, on the entrance wall behind the visitor: a tall mirror.
 * It reflects the room, and a figure of warm light where the visitor stands;
 * around it, the costs of great feats light up one by one.
 */
export function createMirror(camera: Camera) {
  const wallZ = CORRIDOR.back - 0.02;
  const group = new Group();
  // Hidden content; the light stays outside it so the light count never changes.
  const content = new Group();
  content.visible = false;
  group.add(content);

  // The wall faces −z, toward the corridor: local +x is the viewer's right.
  const wall = new Group();
  wall.position.set(0, 0, wallZ);
  wall.rotation.y = Math.PI;
  content.add(wall);

  const glass = new Reflector(new PlaneGeometry(WIDTH, HEIGHT), {
    textureWidth: 1024,
    textureHeight: 1600,
    color: 0xb8b0a0,
  });
  glass.position.set(0, CENTER_Y, 0.01);
  wall.add(glass);
  // The reflection camera is a clone of the main one: let it see the figure.
  glass.getReflectionCamera(camera).layers.enable(REFLECTION_ONLY);

  const frameGeom = frameGeometry(WIDTH, HEIGHT, 'classic');
  const gold = frameMaterial('classic');
  const frame = new Mesh(frameGeom, gold);
  frame.position.set(0, CENTER_Y, 0);
  wall.add(frame);

  // The lines are drawn on first sight, once the web font has loaded.
  const lineGeom = new PlaneGeometry(1, 1);
  const lines: { material: MeshBasicMaterial; texture: CanvasTexture }[] = [];
  const drawLines = () => {
    const edge = WIDTH / 2 + 0.16;
    MIRROR_LINES.forEach((text, i) => {
      const first = i === 0;
      const { texture, aspect, pad } = glowText(text, first ? 76 : 60);
      const height = first ? 0.15 : 0.11;
      const material = new MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new Mesh(lineGeom, material);
      mesh.scale.set(height * aspect, height, 1);
      const width = height * aspect;
      const inset = pad * height; // the canvas padding around the text
      if (first) mesh.position.set(0, CENTER_Y + HEIGHT / 2 + 0.24, 0.01);
      else {
        // Alternately left and right of the mirror, from the top down.
        const left = i % 2 === 1;
        const row = Math.floor((i - 1) / 2);
        const x = left ? -edge - width / 2 + inset : edge + width / 2 - inset;
        mesh.position.set(x, CENTER_Y + 0.6 - row * 0.6, 0.01);
      }
      wall.add(mesh);
      lines.push({ material, texture });
    });
  };

  // A figure of light where the visitor stands, on a layer only the mirror sees.
  const figureMaterial = new MeshBasicMaterial({
    color: 0xffc98a,
    transparent: true,
    opacity: 0.3,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const bodyGeom = new CapsuleGeometry(0.2, 0.62, 6, 16);
  const headGeom = new SphereGeometry(0.12, 20, 14);
  const figure = new Group();
  const body = new Mesh(bodyGeom, figureMaterial);
  body.position.y = 1.06;
  const head = new Mesh(headGeom, figureMaterial);
  head.position.y = 1.62;
  figure.add(body, head);
  figure.traverse((o) => o.layers.set(REFLECTION_ONLY));
  content.add(figure);

  // Present from the start, dark, so the shaders never recompile.
  const light = new PointLight(0xffd29a, 0, 5, 1.6);
  light.position.set(0, 2.6, wallZ - 1);
  group.add(light);

  /** Seconds spent facing the mirror; the lines appear one after the other. */
  let facing = -1;

  return {
    group,
    /**
     * How far the visitor has turned toward the mirror, from 0 to 1. Returns
     * whether anything changed on screen.
     */
    update(turn: number, dt: number, reducedMotion: boolean): boolean {
      const visible = turn > 0.01;
      const changed = visible !== content.visible || visible;
      content.visible = visible;
      light.intensity = 1.8 * turn;
      if (!visible) return changed;
      if (!lines.length) drawLines();
      // The lines wait until the visitor faces the mirror, and fade if they turn away.
      if (turn > 0.95) facing = Math.max(0, facing) + dt;
      else if (turn < 0.5) facing = -1;
      lines.forEach(({ material }, i) => {
        const t = reducedMotion ? 1 : (facing - 0.6 - i * LINE_GAP) / LINE_FADE;
        material.opacity = facing < 0 ? 0 : Math.min(1, Math.max(0, t));
      });
      return changed;
    },
    /** Keeps the figure where the visitor stands. */
    follow(x: number, distance: number) {
      figure.position.set(x, 0, -distance);
    },
    dispose() {
      glass.dispose();
      frameGeom.dispose();
      gold.dispose();
      lineGeom.dispose();
      lines.forEach(({ material, texture }) => (material.dispose(), texture.dispose()));
      bodyGeom.dispose();
      headGeom.dispose();
      figureMaterial.dispose();
      light.dispose();
    },
  };
}
