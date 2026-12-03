import {
  AdditiveBlending,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  SphereGeometry,
  type Camera,
} from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { CORRIDOR, EXHIBIT } from './dimensions';
import { frameGeometry, frameMaterial } from './frames';
import { textLabelTexture } from './textures';

const WIDTH = 0.95;
const HEIGHT = 1.35;
const CENTER_Y = 1.62;
/** Layer seen only in the mirror. */
const REFLECTION_ONLY = 1;

/**
 * The hidden exhibit: a mirror on the entrance wall, behind the visitor. In it
 * stands a figure of warm light where the visitor stands: the one memory the
 * collection was missing. Hidden until found.
 */
export function createMirror(camera: Camera) {
  const wallZ = CORRIDOR.back - 0.02;
  const group = new Group();
  // Hidden content; the light stays outside it so the light count never changes.
  const content = new Group();
  content.visible = false;
  group.add(content);

  // The wall faces −z, toward the corridor.
  const wall = new Group();
  wall.position.set(0, 0, wallZ);
  wall.rotation.y = Math.PI;
  content.add(wall);

  const glass = new Reflector(new PlaneGeometry(WIDTH, HEIGHT), {
    textureWidth: 1024,
    textureHeight: 1024,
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

  const labelGeom = new PlaneGeometry(EXHIBIT.labelWidth, EXHIBIT.labelHeight);
  const labelTexture = textLabelTexture('2026', 'Vous — le souvenir manquant');
  const labelMaterial = new MeshStandardMaterial({ map: labelTexture, roughness: 0.9 });
  const label = new Mesh(labelGeom, labelMaterial);
  label.position.set(WIDTH / 2 + 0.24 + EXHIBIT.labelWidth / 2, EXHIBIT.labelY, 0.01);
  wall.add(label);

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
  const light = new PointLight(0xffd29a, 0, 4, 1.6);
  light.position.set(0, 2.5, wallZ - 0.8);
  group.add(light);

  return {
    group,
    /** Where the camera stands to look into the mirror. */
    shot: { x: 0, y: 1.6, distance: -(wallZ - 1.95), yaw: Math.PI, pitch: 0 },
    reveal(visible: boolean) {
      content.visible = visible;
      light.intensity = visible ? 1.8 : 0;
    },
    /** Keeps the figure where the visitor stands. */
    follow(x: number, distance: number) {
      figure.position.set(x, 0, -distance);
    },
    dispose() {
      glass.dispose();
      frameGeom.dispose();
      gold.dispose();
      labelGeom.dispose();
      labelTexture.dispose();
      labelMaterial.dispose();
      bodyGeom.dispose();
      headGeom.dispose();
      figureMaterial.dispose();
      light.dispose();
    },
  };
}
