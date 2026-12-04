import { reloadForNewVersion } from '../utils/staleVersion';
import {
  CanvasTexture,
  Color,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Texture,
} from 'three';
import type { Exhibit } from '../content/types';
import { EXHIBIT, exhibitParts } from './dimensions';
import { labelTexture } from './textures';

/** How far behind and ahead of the camera paintings and labels are kept live. */
const BEHIND = 8;
const AHEAD = 26;

/** Largest side of a painting texture, in pixels. */
const MAX_TEXTURE_SIZE = 2048;

/**
 * Loads a cover into a canvas texture. The image comes from a private copy (a
 * blob URL never shown in the page) and is drawn at an explicit size. Safari
 * otherwise renders an SVG that is also on screen (in the exhibit view) at that
 * on-screen size, which left part of the painting empty.
 */
async function loadCover(src: string): Promise<CanvasTexture> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const width = image.naturalWidth || 1024;
    const height = image.naturalHeight || 1024;
    const scale = Math.min(1, MAX_TEXTURE_SIZE / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return new CanvasTexture(canvas);
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface Live {
  group: Group;
  painting: Mesh<PlaneGeometry, MeshStandardMaterial>;
  label: Mesh<PlaneGeometry, MeshStandardMaterial>;
  textures: Texture[];
  disposed: boolean;
}

/**
 * Only the frames near the camera get a painting texture and a printed label.
 * Textures load on entering the window and are freed on leaving it, so GPU
 * memory stays bounded whatever the size of the collection.
 */
export function createLiveSet(
  exhibits: readonly Exhibit[],
  world: readonly Matrix4[],
  maxAnisotropy: number,
) {
  const root = new Group();
  const live = new Map<number, Live>();
  // A unit plane, scaled to each painting's size.
  const paintingGeometry = new PlaneGeometry(1, 1);
  const labelGeometry = new PlaneGeometry(EXHIBIT.labelWidth, EXHIBIT.labelHeight);
  let fontsReady: Promise<unknown> = Promise.resolve();
  if (typeof document !== 'undefined' && document.fonts) {
    fontsReady = document.fonts.load('600 64px "Fraunces Variable"').catch(() => undefined);
  }

  const create = (index: number): Live => {
    const exhibit = exhibits[index]!;
    const group = new Group();
    group.matrixAutoUpdate = false;
    group.matrix.copy(world[index]!);

    const paintingMaterial = new MeshStandardMaterial({
      color: 0xe9dcc0,
      roughness: 0.82,
      emissive: new Color(0xffffff),
      emissiveIntensity: 0,
    });
    const { width, height, centerY } = exhibit.corridor.frame;
    const painting = new Mesh(paintingGeometry, paintingMaterial);
    painting.position.set(0, centerY, 0.012);
    painting.scale.set(width, height, 1);
    painting.userData.exhibitIndex = index;
    group.add(painting);

    const labelMaterial = new MeshStandardMaterial({ color: 0xefe5cf, roughness: 0.9 });
    const label = new Mesh(labelGeometry, labelMaterial);
    const parts = exhibitParts(exhibit);
    label.position.set(parts.labelX, parts.labelY, 0.0135);
    group.add(label);

    const entry: Live = { group, painting, label, textures: [], disposed: false };

    void loadCover(exhibit.cover.src)
      .then((texture) => {
        if (entry.disposed) return texture.dispose();
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = maxAnisotropy;
        entry.textures.push(texture);
        paintingMaterial.map = texture;
        paintingMaterial.emissiveMap = texture;
        // A faint self-glow keeps paintings readable between the lamps.
        paintingMaterial.emissiveIntensity = 0.14;
        paintingMaterial.color.set(0xffffff);
        paintingMaterial.needsUpdate = true;
      })
      .catch((error: unknown) => {
        console.warn('Painting unavailable', exhibit.cover.src, error);
        reloadForNewVersion();
      });

    void fontsReady.then(() => {
      if (entry.disposed) return;
      const texture = labelTexture(exhibit);
      entry.textures.push(texture);
      labelMaterial.map = texture;
      labelMaterial.color.set(0xffffff);
      labelMaterial.needsUpdate = true;
    });

    root.add(group);
    return entry;
  };

  const destroy = (entry: Live) => {
    entry.disposed = true;
    root.remove(entry.group);
    entry.textures.forEach((t) => t.dispose());
    entry.painting.material.dispose();
    entry.label.material.dispose();
  };

  return {
    root,
    /** Keeps the live window around the camera's distance from the entrance. */
    update(cameraDistance: number) {
      exhibits.forEach((exhibit, index) => {
        const offset = exhibit.corridor.distance - cameraDistance;
        const wanted = offset > -BEHIND && offset < AHEAD;
        const current = live.get(index);
        if (wanted && !current) live.set(index, create(index));
        else if (!wanted && current) {
          destroy(current);
          live.delete(index);
        }
      });
    },
    /** Applies the focus emphasis (matches the instanced frame). */
    setEmphasis(index: number, value: number) {
      const entry = live.get(index);
      if (!entry) return;
      const s = 1 + 0.03 * value;
      const { width, height } = exhibits[index]!.corridor.frame;
      entry.painting.scale.set(width * s, height * s, 1);
      entry.painting.position.z = 0.012 + 0.03 * value;
    },
    paintings: () => [...live.values()].map((entry) => entry.painting),
    size: () => live.size,
    dispose() {
      live.forEach(destroy);
      live.clear();
      paintingGeometry.dispose();
      labelGeometry.dispose();
    },
  };
}
