import {
  AdditiveBlending,
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Material,
  type BufferGeometry,
  type Texture,
} from 'three';
import { CORRIDOR } from './dimensions';
import { carpetTexture, floorTexture, glowTexture, wallTexture } from './textures';

export const brass = () =>
  new MeshStandardMaterial({ color: 0xb8893e, metalness: 0.85, roughness: 0.35 });

/**
 * Walls, floor, carpet, ceiling, rails and the glowing doorway at the end.
 * Long planes with repeating canvas textures keep this to a handful of draw calls.
 */
export function buildArchitecture(endDistance: number) {
  const group = new Group();
  const disposables: (BufferGeometry | Material | Texture)[] = [];
  const keep = <T extends BufferGeometry | Material | Texture>(item: T) => {
    disposables.push(item);
    return item;
  };

  const { width, height, back } = CORRIDOR;
  const half = width / 2;
  const length = endDistance + CORRIDOR.doorwayGap + back;
  const midZ = back - length / 2;

  // Walls
  const wallMap = keep(wallTexture());
  wallMap.repeat.set(length / 4.5, 1);
  const wallMaterial = keep(new MeshStandardMaterial({ map: wallMap, roughness: 0.92 }));
  const wallGeometry = keep(new PlaneGeometry(length, height));
  for (const side of [-1, 1]) {
    const wall = new Mesh(wallGeometry, wallMaterial);
    wall.position.set(side * half, height / 2, midZ);
    wall.rotation.y = -side * (Math.PI / 2);
    group.add(wall);
  }

  // Floor
  const floorMap = keep(floorTexture());
  floorMap.repeat.set(width / 2.2, length / 2.2);
  const floor = new Mesh(
    keep(new PlaneGeometry(width, length)),
    keep(new MeshStandardMaterial({ map: floorMap, roughness: 0.55, metalness: 0.05 })),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, midZ);
  group.add(floor);

  // Carpet
  const carpetMap = keep(carpetTexture());
  carpetMap.repeat.set(1, length / 3);
  const carpet = new Mesh(
    keep(new PlaneGeometry(1.5, length)),
    keep(new MeshStandardMaterial({ map: carpetMap, roughness: 1 })),
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.006, midZ);
  group.add(carpet);

  // Ceiling
  const ceiling = new Mesh(
    keep(new PlaneGeometry(width, length)),
    keep(new MeshStandardMaterial({ color: 0x0c111d, roughness: 1 })),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, height, midZ);
  group.add(ceiling);

  // Chair rail, baseboard and crown molding, on both walls.
  const brassMaterial = keep(brass());
  const darkTrim = keep(new MeshStandardMaterial({ color: 0x0d1424, roughness: 0.7 }));
  const trims: [number, number, number, Material][] = [
    [0.95, 0.045, 0.035, brassMaterial],
    [0.06, 0.12, 0.025, darkTrim],
    [height - 0.08, 0.16, 0.06, darkTrim],
  ];
  for (const [y, h, d, material] of trims) {
    const geometry = keep(new BoxGeometry(d, h, length));
    for (const side of [-1, 1]) {
      const trim = new Mesh(geometry, material);
      trim.position.set(side * (half - d / 2), y, midZ);
      group.add(trim);
    }
  }

  // Warm cove light strips under the crown molding.
  const coveGeometry = keep(new BoxGeometry(0.03, 0.03, length));
  const coveMaterial = keep(new MeshBasicMaterial({ color: 0xc89a5e }));
  for (const side of [-1, 1]) {
    const cove = new Mesh(coveGeometry, coveMaterial);
    cove.position.set(side * (half - 0.09), height - 0.17, midZ);
    group.add(cove);
  }

  // End walls: entrance behind the visitor and the doorway to the present.
  const endWallGeometry = keep(new PlaneGeometry(width, height));
  const endWallMaterial = keep(new MeshStandardMaterial({ color: 0x141f34, roughness: 0.95 }));
  const entrance = new Mesh(endWallGeometry, endWallMaterial);
  entrance.position.set(0, height / 2, back);
  entrance.rotation.y = Math.PI;
  group.add(entrance);

  const doorZ = -(endDistance + CORRIDOR.doorwayGap);
  const endWall = new Mesh(endWallGeometry, endWallMaterial);
  endWall.position.set(0, height / 2, doorZ);
  group.add(endWall);

  // The doorway stays visible through the fog: a beacon toward the present.
  const door = new Mesh(
    keep(new PlaneGeometry(1.5, 2.5)),
    keep(new MeshBasicMaterial({ color: 0xffdcaa, fog: false })),
  );
  door.position.set(0, 1.25, doorZ + 0.01);
  group.add(door);
  const doorGlow = new Mesh(
    keep(new PlaneGeometry(4.4, 3.6)),
    keep(
      new MeshBasicMaterial({
        map: keep(glowTexture('rgba(255,210,150,0.9)')),
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    ),
  );
  doorGlow.position.set(0, 1.3, doorZ + 0.02);
  group.add(doorGlow);

  return {
    group,
    dispose: () => disposables.forEach((item) => item.dispose()),
  };
}
