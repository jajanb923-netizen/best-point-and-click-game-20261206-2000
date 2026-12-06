// config.js — the stage every scene is painted on, and the palette the whole game shares.
// One fixed 1280x720 stage: the painted scene fills the top 604 pixels, the dialogue ribbon
// floats over its foot, and the inventory strip owns the bottom 116 pixels, so a screenshot
// always shows scene, character, dialogue and inventory in one readable frame.

export const STAGE = { width: 1280, height: 720, sceneHeight: 604, inventoryTop: 604 };
export const FLOOR = { top: 452, bottom: 604 }; // where Mira may stand, near edge to far edge
export const WALK_SPEED = 330; // pixels per second: brisk, never a wait

export const PALETTE = {
  ink: '#10182e',
  paper: '#fff3d6',
  gold: '#f2c14e',
  amber: '#ff9d45',
  teal: '#1f7a7d',
  deepTeal: '#123f4a',
  leaf: '#2e7d4f',
  leafLight: '#57a773',
  rose: '#e4572e',
  plum: '#3b2a5d',
  night: '#16264d',
  moon: '#f7ead0',
  brass: '#c9973f',
  wood: '#6b4632',
  woodDark: '#46301f',
};

export const FONTS = {
  title: '700 34px Georgia, "Times New Roman", serif',
  objective: '700 21px Georgia, "Times New Roman", serif',
  dialogue: '600 27px Georgia, "Times New Roman", serif',
  speaker: '800 19px Verdana, Geneva, sans-serif',
  hotspot: '800 22px Verdana, Geneva, sans-serif',
  inventory: '700 16px Verdana, Geneva, sans-serif',
  small: '600 16px Verdana, Geneva, sans-serif',
};

/** Deterministic pseudo-random from a seed, so painted stars and leaves never shimmer between frames. */
export function seededRandom(seed) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Clamp a number into a range. */
export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

/** Linear interpolation, for glows and dawn light. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
