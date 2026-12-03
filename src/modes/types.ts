import type { ExhibitStage } from '../ui/exhibitFlow';

/** A way to visit the museum: the 3D corridor or the simplified tour. */
export interface VisitMode {
  /** Brings an artwork into view; `instant` skips the smooth scroll. */
  goTo(index: number, instant?: boolean): void;
  /** Animations around an exhibit, if this mode has any. */
  stage: ExhibitStage | null;
  dispose(): void;
}
