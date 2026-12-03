import {
  Color,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from 'three';
import type { Exhibit } from '../content/types';
import { EXHIBIT } from './dimensions';
import { labelTexture } from './textures';

/** How far behind and ahead of the camera paintings and labels are kept live. */
const BEHIND = 7;
const AHEAD = 32;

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
  const paintingGeometry = new PlaneGeometry(EXHIBIT.paintingWidth, EXHIBIT.paintingHeight);
  const labelGeometry = new PlaneGeometry(EXHIBIT.labelWidth, EXHIBIT.labelHeight);
  const loader = new TextureLoader();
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
    const painting = new Mesh(paintingGeometry, paintingMaterial);
    painting.position.set(0, EXHIBIT.centerY, 0.012);
    painting.userData.exhibitIndex = index;
    group.add(painting);

    const labelMaterial = new MeshStandardMaterial({ color: 0xefe5cf, roughness: 0.9 });
    const label = new Mesh(labelGeometry, labelMaterial);
    label.position.set(EXHIBIT.labelX, EXHIBIT.labelY, 0.0135);
    group.add(label);

    const entry: Live = { group, painting, label, textures: [], disposed: false };

    loader.load(exhibit.cover.src, (texture) => {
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
      entry.painting.scale.set(s, s, 1);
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
