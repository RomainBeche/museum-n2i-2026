import {
  BoxGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';
import { CORRIDOR } from './dimensions';
import { carpetTexture, floorTexture, wallTexture } from './textures';

/** Aged brass: muted and satin rather than bright gold. */
export const brass = () =>
  new MeshStandardMaterial({ color: 0x8a7350, metalness: 0.75, roughness: 0.5 });

/** Width and depth of the brass uprights in the corners of the end walls. */
export const CORNER_TRIM = 0.035;
/** The brass rail just under the crown molding: its centre height and its height. */
export const TOP_RAIL = { y: CORRIDOR.height - 0.175, height: 0.03 } as const;

/** Bare floor between each end of the carpet and the end walls, in metres. */
const CARPET_GAP = 0.35;

/** Shared midnight-blue material for the end walls. */
export const endWallMaterial = () => new MeshStandardMaterial({ color: 0x111a2c, roughness: 0.95 });

/**
 * Walls, floor, carpet, ceiling and trims. Long planes with repeating canvas
 * textures keep this to a handful of draw calls. The far end (the wooden door)
 * is built in door.ts.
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

  // Carpet: it stops a little before the door, and before the entrance wall.
  const carpetLength = length - 2 * CARPET_GAP;
  const carpetMap = keep(carpetTexture());
  carpetMap.repeat.set(1, carpetLength / 3);
  const carpet = new Mesh(
    keep(new PlaneGeometry(CORRIDOR.carpetWidth, carpetLength)),
    keep(new MeshStandardMaterial({ map: carpetMap, roughness: 1 })),
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.006, back - CARPET_GAP - carpetLength / 2);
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
    [CORRIDOR.railTop - 0.0225, 0.045, 0.035, brassMaterial],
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

  // Brass picture rail under the crown molding. It stops against the brass
  // upright in each corner of the end walls (the far one built in door.ts).
  const topRailLength = length - 2 * CORNER_TRIM;
  const topRailGeometry = keep(new BoxGeometry(CORNER_TRIM, TOP_RAIL.height, topRailLength));
  for (const side of [-1, 1]) {
    const rail = new Mesh(topRailGeometry, brassMaterial);
    rail.position.set(side * (half - CORNER_TRIM / 2), TOP_RAIL.y, midZ);
    group.add(rail);
  }

  // Entrance wall behind the visitor.
  // A little lighter than the far wall: the hidden mirror hangs on it.
  const entranceMaterial = keep(endWallMaterial());
  entranceMaterial.color.setHex(0x1c2a44);
  const entrance = new Mesh(keep(new PlaneGeometry(width, height)), entranceMaterial);
  entrance.position.set(0, height / 2, back);
  entrance.rotation.y = Math.PI;
  group.add(entrance);
  const uprightTop = TOP_RAIL.y + TOP_RAIL.height / 2;
  const upright = keep(new BoxGeometry(CORNER_TRIM, uprightTop, CORNER_TRIM));
  for (const side of [-1, 1]) {
    const corner = new Mesh(upright, brassMaterial);
    corner.position.set(side * (half - CORNER_TRIM / 2), uprightTop / 2, back - CORNER_TRIM / 2);
    group.add(corner);
  }

  return {
    group,
    dispose: () => disposables.forEach((item) => item.dispose()),
  };
}
