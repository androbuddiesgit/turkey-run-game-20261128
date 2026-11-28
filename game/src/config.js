// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** The turkey runs at this x; the world scrolls past it. */
export const PLAYER_X = 300;

export const PLAYER = {
  width: 64,
  height: 58,
  /** Jump velocity (px/s, upward is negative) and gravity. */
  jumpVelocity: -900,
  gravity: 1900,
  /** How long (s) after leaving the ground a jump still counts. */
  coyote: 0.1,
  /** How long (s) a jump pressed just before landing is remembered. */
  buffer: 0.12,
  /** Slide lasts this long; sliding shrinks the hitbox. */
  slideTime: 0.8,
  slideHeight: 30,
};

export const WORLD = {
  /** Base scroll speed (px/s); grows with level. */
  baseSpeed: 320,
  speedPerLevel: 55,
  maxSpeed: 760,
  /** Pixels per metre, for the distance meter. */
  pxPerMetre: 28,
};

/** Gap between turkey and farmer, 0..100. 0 means caught. */
export const DANGER = {
  start: 88,
  /** Lost per hit. */
  hitCost: 34,
  /** Regained per clean second. */
  recoverPerSecond: 2.5,
  /** Invulnerable seconds after a hit. */
  invulnerable: 1.6,
};

/** Obstacle kinds. jump = clear it by jumping, duck = clear it by sliding. */
export const OBSTACLE = {
  fence: { width: 34, height: 74, kind: 'jump' },
  hay: { width: 92, height: 62, kind: 'jump' },
  trap: { width: 56, height: 26, kind: 'jump' },
  branch: { width: 110, height: 50, kind: 'duck', top: 80 },
  knife: { width: 30, height: 64, kind: 'jump', falls: true },
};

export const SPAWN = {
  /** Seconds between obstacle spawns at level 1; shrinks per level. */
  interval: 1.35,
  intervalPerLevel: 0.09,
  minInterval: 0.62,
  intervalJitter: 0.45,
  /** Seconds between collectible spawns. */
  pickupInterval: 1.1,
  pickupJitter: 0.9,
};

export const PICKUP = {
  corn: { size: 26, points: 10 },
  pumpkin: { size: 34, points: 25 },
  feather: { size: 24, points: 50 },
};

export const LEVEL = { metres: 150, max: 12 };

export const POOL_SIZE = 96;

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#b83a5e',
  skyLow: '#ff8c42',
  sun: '#ffd166',
  sunGlow: 'rgba(255, 209, 102, 0.35)',
  hillFar: '#5b2a52',
  hillNear: '#3c1f3d',
  barn: '#2a1428',
  ground: '#7a4a21',
  dirt: '#8d5a2b',
  grass: '#5e7a2e',
  grassDry: '#c9a227',
  fence: '#4a2c14',
  tree: '#2f1d33',
  leaf: '#d2691e',
  leaf2: '#e8a33c',
  turkeyBody: '#8a5230',
  turkeyDark: '#5e3a1e',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#7a2e1d', '#c96a2e'],
  turkeyHead: '#e8dcc8',
  wattle: '#e5534b',
  beak: '#f2a93b',
  farmerShirt: '#3b6ea5',
  farmerHat: '#d9c27a',
  farmerSkin: '#e8b98a',
  knife: '#dfe3ea',
  knifeHandle: '#3a2a1a',
  trap: '#4a4a52',
  corn: '#f2c94c',
  cornHusk: '#5e7a2e',
  pumpkin: '#e86a17',
  feather: '#ffd166',
  panel: 'rgba(20, 12, 24, 0.72)',
  text: '#fff3d6',
  muted: '#d9b48a',
  danger: '#e5534b',
  safe: '#7bc96f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
