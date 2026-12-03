/**
 * Physical layout of the museum, in metres. Pure data (no Three.js) so the
 * content, the navigation timeline and the 3D corridor all agree on it.
 */
export const HALL = {
  width: 4.4,
  height: 3.2,
  eyeHeight: 1.6,
  /** Top of the brass chair rail. Frames always hang above it. */
  railTop: 0.87,
  /** Gap kept between the chair rail and the bottom of a frame. */
  railClearance: 0.16,
  /** Width of the gilded frame moulding around every painting. */
  frameBorder: 0.05,
  carpetWidth: 2.2,
} as const;

/** The painting shapes hung in the corridor (canvas size, without frame). */
export const FORMATS = {
  portrait: { width: 1.0, height: 1.25 },
  landscape: { width: 1.45, height: 1.05 },
  square: { width: 1.1, height: 1.1 },
  tall: { width: 0.8, height: 1.35 },
  wide: { width: 1.8, height: 1.0 },
  small: { width: 0.7, height: 0.88 },
} as const;

export type FrameFormat = keyof typeof FORMATS;
export const FORMAT_NAMES = Object.keys(FORMATS) as FrameFormat[];

/** Paintings are centred near eye level, but never low enough to touch the rail. */
export function frameLayout(format: FrameFormat) {
  const { width, height } = FORMATS[format];
  const lowest = HALL.railTop + HALL.railClearance + HALL.frameBorder + height / 2;
  return { format, width, height, centerY: Math.max(1.65, lowest) };
}

export type FrameLayout = ReturnType<typeof frameLayout>;
