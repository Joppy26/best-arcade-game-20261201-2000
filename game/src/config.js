// EMBERFALL — tuning constants and palette.
// One place for every number the game balances on, so a tweak here
// retunes the whole game without touching the logic files.

export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 640;

export const CANNON_Y = 592;
export const CANNON_SPEED = 540;
export const CANNON_RADIUS = 20;

export const BULLET_SPEED = 760;
export const BULLET_RADIUS = 4;
export const FIRE_INTERVAL_MS = 170;

export const START_LIVES = 3;
export const EMBER_FALL_SPEED = 120;
export const EMBER_LIFETIME_MS = 4200;
export const EMBER_RADIUS = 9;

export const COMBO_PER_MULTIPLIER = 8;
export const MAX_MULTIPLIER = 5;

export const WAVE_CLEAR_BONUS = 100;
export const WAVE_BANNER_MS = 1800;
export const DAMAGE_FLASH_MS = 260;

// Points each cinder kind is worth when shot down.
export const ENEMY_POINTS = {
  mote: 100,
  weaver: 150,
  diver: 200,
  splitter: 150,
  mite: 50,
};

// Ember orbs are worth this many points times the live multiplier.
export const EMBER_POINTS = 50;

// How fast each kind falls, and how much faster later waves get.
export const ENEMY_FALL = {
  mote: 62,
  weaver: 78,
  diver: 55,
  splitter: 66,
  mite: 150,
};

export const PALETTE = {
  skyTop: '#0b0620',
  skyBottom: '#2a0a2e',
  star: '#ffe9a8',
  rail: '#3d2b63',
  cannon: '#ffd166',
  cannonCore: '#fff3c4',
  bullet: '#ffe66d',
  ember: '#ff9f1c',
  emberGlow: '#ffbf69',
  mote: '#ffb703',
  weaver: '#2ec4b6',
  diver: '#ef476f',
  splitter: '#9b5de5',
  mite: '#f15bb5',
  hud: '#f8f7ff',
  hudDim: '#b8b3d9',
  danger: '#ff5964',
  banner: '#ffd166',
};
