import {
  BackSide,
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Material,
  type Object3D,
  type Texture,
} from 'three';
import { easeInOutCubic } from '../utils/motion';
import { CORNER_TRIM, TOP_RAIL, brass, endWallMaterial } from './architecture';
import { CORRIDOR } from './dimensions';
import { cobwebTexture, oldWoodTexture } from './textures';

const DOOR_WIDTH = 1.3;
const DOOR_HEIGHT = 2.4;
const OPEN_ANGLE = 1.75;

/** Where the leaf sits: lift, and rotations about its bottom-left corner. */
interface DoorPose {
  y: number;
  rx: number;
  ry: number;
  rz: number;
}
/** One way of opening: its length, and the pose at each point t ∈ [0, 1]. */
interface DoorGag {
  ms: number;
  pose(t: number): DoorPose;
}

/** Progress of t through [a, b]: 0 before, 1 after. */
const span = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
/** A stuck door shaken in its frame: quick jolts that die away. */
const rattle = (t: number, a: number, b: number, amount: number) => {
  const p = span(t, a, b);
  return amount * Math.sin(p * Math.PI * 10) * (1 - p);
};
const pose = (p: Partial<DoorPose>): DoorPose => ({ y: 0, rx: 0, ry: 0, rz: 0, ...p });

/**
 * The door never opens the same way twice in a row. Each gag starts closed and
 * ends with the doorway clear; closing plays it backwards.
 */
export const DOOR_GAGS: Record<string, DoorGag> = {
  // Swings at the visitor, thinks better of it, then opens the right way.
  wrongWay: {
    ms: 2800,
    pose: (t) =>
      pose({
        ry:
          rattle(t, 0, 0.22, 0.025) -
          1.1 * easeOut(span(t, 0.25, 0.45)) +
          (1.1 + OPEN_ANGLE) * easeInOutCubic(span(t, 0.62, 1)),
      }),
  },
  // The hinges give up: it leans, falls flat into the dark room, and bounces.
  fallsFlat: {
    ms: 2600,
    pose: (t) => {
      const bounce = span(t, 0.72, 1);
      return pose({
        ry: rattle(t, 0, 0.22, 0.02),
        rx:
          0.06 * Math.sin(Math.PI * span(t, 0.25, 0.42)) -
          (Math.PI / 2) * easeIn(span(t, 0.42, 0.72)) +
          0.14 * Math.abs(Math.sin(2 * Math.PI * bounce)) * (1 - bounce),
      });
    },
  },
  // Sinks into the floor in three jerky stages, like an old goods lift.
  sinks: {
    ms: 3000,
    pose: (t) =>
      pose({
        y:
          -(DOOR_HEIGHT + 0.1) *
          (0.3 * easeInOutCubic(span(t, 0.2, 0.4)) +
            0.3 * easeInOutCubic(span(t, 0.5, 0.65)) +
            0.4 * easeIn(span(t, 0.75, 1))),
        rz: rattle(t, 0, 0.18, 0.012) + rattle(t, 0.4, 0.5, 0.01) + rattle(t, 0.65, 0.75, 0.01),
      }),
  },
  // Opens a crack, as if someone peeked out, slams shut, then flies open.
  peekaboo: {
    ms: 3400,
    pose: (t) =>
      pose({
        ry:
          0.22 * easeOut(span(t, 0, 0.12)) -
          0.22 * easeIn(span(t, 0.36, 0.42)) +
          rattle(t, 0.42, 0.55, 0.03) +
          OPEN_ANGLE * easeOutBack(span(t, 0.62, 1)),
      }),
  },
};
const GAG_NAMES = Object.keys(DOOR_GAGS);

/**
 * The end of the visit: an old oak door in the far wall. It opens, in one of
 * several unlikely ways, onto a pitch-black room.
 */
export function createDoor(endDistance: number) {
  const doorZ = -(endDistance + CORRIDOR.doorwayGap);
  const group = new Group();
  const disposables: (BufferGeometry | Material | Texture)[] = [];
  const keep = <T extends BufferGeometry | Material | Texture>(item: T) => {
    disposables.push(item);
    return item;
  };

  // End wall with an opening for the door.
  const { width, height } = CORRIDOR;
  const wall = keep(endWallMaterial());
  const side = (width - DOOR_WIDTH) / 2;
  for (const s of [-1, 1]) {
    const piece = new Mesh(keep(new PlaneGeometry(side, height)), wall);
    piece.position.set(s * (DOOR_WIDTH / 2 + side / 2), height / 2, doorZ);
    group.add(piece);
  }
  const lintelWall = new Mesh(keep(new PlaneGeometry(DOOR_WIDTH, height - DOOR_HEIGHT)), wall);
  lintelWall.position.set(0, DOOR_HEIGHT + (height - DOOR_HEIGHT) / 2, doorZ);
  group.add(lintelWall);

  // A brass upright in each corner, up to the top rail, which ends against it;
  // the baseboard and the crown molding carry on across the end wall.
  const brassMaterial = keep(brass());
  const darkTrim = keep(new MeshStandardMaterial({ color: 0x0d1424, roughness: 0.7 }));
  const uprightTop = TOP_RAIL.y + TOP_RAIL.height / 2;
  const upright = keep(new BoxGeometry(CORNER_TRIM, uprightTop, CORNER_TRIM));
  const toFrame = side - 0.14;
  const baseboard = keep(new BoxGeometry(toFrame, 0.12, 0.025));
  for (const s of [-1, 1]) {
    const corner = new Mesh(upright, brassMaterial);
    corner.position.set(s * (width / 2 - CORNER_TRIM / 2), uprightTop / 2, doorZ + CORNER_TRIM / 2);
    group.add(corner);
    const base = new Mesh(baseboard, darkTrim);
    base.position.set(s * (width / 2 - toFrame / 2), 0.06, doorZ + 0.0125);
    group.add(base);
  }
  const crown = new Mesh(keep(new BoxGeometry(width, 0.16, 0.06)), darkTrim);
  crown.position.set(0, height - 0.08, doorZ + 0.03);
  group.add(crown);

  // The black room beyond.
  const room = new Mesh(
    keep(new BoxGeometry(3, 2.8, 3.2)),
    keep(new MeshBasicMaterial({ color: 0x000000, side: BackSide })),
  );
  room.position.set(0, 1.4, doorZ - 1.62);
  group.add(room);

  // Oak architrave, as old as the door.
  const wood = keep(oldWoodTexture());
  const frameMaterial = keep(
    new MeshStandardMaterial({ map: wood, color: 0x9a8a7c, roughness: 0.9 }),
  );
  const post = keep(new BoxGeometry(0.14, DOOR_HEIGHT + 0.14, 0.12));
  for (const s of [-1, 1]) {
    const p = new Mesh(post, frameMaterial);
    p.position.set(s * (DOOR_WIDTH / 2 + 0.07), (DOOR_HEIGHT + 0.14) / 2, doorZ + 0.04);
    group.add(p);
  }
  const lintel = new Mesh(keep(new BoxGeometry(DOOR_WIDTH + 0.42, 0.16, 0.14)), frameMaterial);
  lintel.position.set(0, DOOR_HEIGHT + 0.08, doorZ + 0.05);
  group.add(lintel);

  // The leaf hangs from a hinge on the left. Decades on its hinges have made it
  // sag a little: thin black gaps show the dark room behind.
  const hinge = new Group();
  hinge.position.set(-DOOR_WIDTH / 2, 0, doorZ);
  group.add(hinge);
  const sagging = new Group();
  sagging.rotation.z = -0.006;
  hinge.add(sagging);
  const leafWidth = DOOR_WIDTH - 0.02;
  const leafHeight = DOOR_HEIGHT - 0.025;
  const leafMaterial = keep(
    new MeshStandardMaterial({ map: wood, color: 0xc4b4a4, roughness: 0.88 }),
  );
  const leaf = new Mesh(keep(new BoxGeometry(leafWidth, leafHeight, 0.07)), leafMaterial);
  leaf.position.set(0.01 + leafWidth / 2, 0.012 + leafHeight / 2, 0);
  sagging.add(leaf);

  // Raised panels, dried out and darker.
  const panelMaterial = keep(
    new MeshStandardMaterial({ map: wood, color: 0xa89888, roughness: 0.9 }),
  );
  const panel = keep(new BoxGeometry(0.46, 0.86, 0.025));
  for (const [x, y] of [
    [0.36, 1.72],
    [0.94, 1.72],
    [0.36, 0.66],
    [0.94, 0.66],
  ] as const) {
    const p = new Mesh(panel, panelMaterial);
    p.position.set(x, y, 0.045);
    sagging.add(p);
  }

  // Rusted wrought-iron strap hinges studded with nail heads, a keyhole plate,
  // and a ring pull gone dark with tarnish.
  const iron = keep(
    new MeshStandardMaterial({ color: 0x2a1d16, metalness: 0.45, roughness: 0.85 }),
  );
  const strap = keep(new BoxGeometry(0.8, 0.055, 0.012));
  const strapRows = [0.42, 1.98];
  for (const y of strapRows) {
    const s = new Mesh(strap, iron);
    s.position.set(0.4, y, 0.042);
    sagging.add(s);
  }
  const studGeometry = keep(new CylinderGeometry(0.011, 0.014, 0.012, 10));
  studGeometry.rotateX(Math.PI / 2);
  const studsPerStrap = 6;
  const studs = new InstancedMesh(studGeometry, iron, strapRows.length * studsPerStrap);
  const m = new Matrix4();
  strapRows.forEach((y, row) => {
    for (let i = 0; i < studsPerStrap; i++) {
      m.makeTranslation(0.06 + i * 0.135, y, 0.052);
      studs.setMatrixAt(row * studsPerStrap + i, m);
    }
  });
  sagging.add(studs);
  const tarnished = keep(
    new MeshStandardMaterial({ color: 0x4d4330, metalness: 0.6, roughness: 0.75 }),
  );
  const ring = new Mesh(keep(new TorusGeometry(0.055, 0.009, 10, 28)), tarnished);
  ring.position.set(DOOR_WIDTH - 0.17, 1.0, 0.07);
  sagging.add(ring);
  const rose = new Mesh(keep(new CircleGeometry(0.035, 20)), tarnished);
  rose.position.set(DOOR_WIDTH - 0.17, 1.06, 0.0365);
  sagging.add(rose);
  const keyPlate = new Mesh(keep(new BoxGeometry(0.05, 0.11, 0.008)), iron);
  keyPlate.position.set(DOOR_WIDTH - 0.17, 0.86, 0.04);
  sagging.add(keyPlate);

  // Cobwebs: nobody has come this way in a long time.
  const webMaterial = keep(
    new MeshStandardMaterial({
      map: keep(cobwebTexture()),
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      roughness: 1,
    }),
  );
  for (const [x, y, size] of [
    [-width / 2 + CORNER_TRIM, TOP_RAIL.y - TOP_RAIL.height / 2, 0.5],
    [DOOR_WIDTH / 2 + 0.14, DOOR_HEIGHT, 0.28],
  ] as const) {
    // Each web fans out from its top-left corner, tucked into a corner.
    const web = new Mesh(keep(new PlaneGeometry(size, size)), webMaterial);
    web.position.set(x + size / 2, y - size / 2, doorZ + 0.012);
    group.add(web);
  }

  let gagName = GAG_NAMES[0]!;
  let progress = 0;
  let swing: { from: number; to: number; start: number; ms: number; resolve: () => void } | null =
    null;
  const setProgress = (value: number) => {
    progress = value;
    const { y, rx, ry, rz } = DOOR_GAGS[gagName]!.pose(value);
    hinge.position.y = y;
    hinge.rotation.set(rx, ry, rz);
  };

  return {
    group,
    doorZ,
    /** Objects that open the door when clicked. */
    pickTargets: [leaf] as Object3D[],
    /** Opens the door (a random gag) or shuts it (that gag backwards); resolves at rest. */
    swing(open: boolean, instant: boolean): Promise<void> {
      swing?.resolve();
      swing = null;
      // A new surprise each time it opens from shut, never the last one again.
      if (open && progress === 0) {
        const others = GAG_NAMES.filter((name) => name !== gagName);
        gagName = others[Math.floor(Math.random() * others.length)]!;
      }
      const to = open ? 1 : 0;
      if (instant || progress === to) {
        setProgress(to);
        return Promise.resolve();
      }
      const ms = DOOR_GAGS[gagName]!.ms * Math.abs(to - progress);
      return new Promise((resolve) => {
        swing = { from: progress, to, start: performance.now(), ms, resolve };
      });
    },
    isOpen: () => progress > 0,
    /** Advances the swing; returns true while it is moving. */
    update(now: number): boolean {
      if (!swing) return false;
      const t = Math.min(1, (now - swing.start) / swing.ms);
      setProgress(swing.from + (swing.to - swing.from) * t);
      if (t >= 1) {
        const done = swing.resolve;
        swing = null;
        done();
      }
      return true;
    },
    dispose() {
      disposables.forEach((item) => item.dispose());
      studs.dispose();
    },
  };
}
