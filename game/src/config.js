// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 612 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const TURKEY = {
  x: 250,
  width: 62,
  height: 76,
  slideHeight: 44,
  gravity: 2300,
  jumpVelocity: -1040,
  doubleJumpVelocity: -880,
  maxFall: 1200,
};

export const FARMER = {
  /** How far behind the turkey the farmer starts, in pixels. */
  gapStart: 190,
  /** Each hit lets the farmer close this many pixels. */
  lunge: 30,
  /** The farmer is caught up (game over) when the gap closes to this. */
  catchGap: 100,
};

export const LIVES = 3;

/** Distance in metres the turkey must cover to reach the Wild Forest and escape. */
export const ESCAPE_DISTANCE = 1200;

export const SPEED = {
  start: 380,
  perMetre: 0.32,
  max: 820,
  /** Pixels travelled per metre of distance. */
  pxPerMetre: 52,
};

export const SPAWN = {
  /** Seconds between obstacle groups at the start; shrinks as the run goes on. */
  intervalStart: 1.5,
  intervalMin: 0.62,
  intervalPerLevel: 0.07,
  /** Seconds between corn pickups, with jitter. */
  cornInterval: 1.1,
  cornJitter: 0.9,
  /** A pie slice (worth more) shows up this often, in seconds. */
  pieInterval: 9,
  /** A golden feather (big bonus) shows up this often, in seconds. */
  featherInterval: 17,
};

export const SCORE = {
  corn: 10,
  pie: 25,
  feather: 50,
  perMetre: 1,
  dodge: 2,
};

/** Seconds of play per level; speeds and spawn rates stop growing at the last level. */
export const LEVEL = { metres: 150, max: 9 };

/** How many obstacles, pickups and particles can exist at once; pools are allocated once, at boot. */
export const POOL = { obstacles: 48, pickups: 48, particles: 160 };

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fc9a4d',
  skyLow: '#e2603f',
  sun: '#fff3b0',
  sunCore: '#ffe066',
  hillFar: '#8a6b4f',
  hillNear: '#6b4f38',
  ground: '#7a5a34',
  grass: '#4d7c3a',
  grassLight: '#6da34b',
  dirt: '#8a6238',
  barn: '#a03d2d',
  barnRoof: '#6e2a1e',
  farmhouse: '#f2e3c6',
  fence: '#5d4126',
  turkeyBody: '#8a5a30',
  turkeyBelly: '#c98d54',
  turkeyTail: ['#b5542a', '#d2691e', '#e8a33c', '#7a3b1e'],
  turkeyHead: '#d8cdb8',
  turkeyNeck: '#c96a5a',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a93b',
  turkeyLeg: '#e08a3c',
  turkeyWing: '#6e4423',
  farmerHat: '#c9a227',
  farmerShirt: '#3e6b8e',
  farmerOveralls: '#2f4a68',
  farmerSkin: '#e8b98a',
  farmerBoot: '#4a2f1d',
  hay: '#e8b64c',
  hayDark: '#c98f2e',
  oven: '#4a4a52',
  ovenDoor: '#2b2b31',
  ovenFire: '#ff7b2f',
  knifeBlade: '#dfe5ec',
  knifeHandle: '#3a2a1a',
  scarecrow: '#7a5a34',
  pumpkin: '#e8722a',
  corn: '#f2c94c',
  cornHusk: '#4d7c3a',
  pie: '#d98a4a',
  feather: '#ffd94d',
  panel: 'rgba(43, 26, 16, 0.82)',
  panelEdge: '#f2c94c',
  text: '#fff6e6',
  textDark: '#3a2415',
  muted: '#d8b98a',
  heart: '#ff5a5a',
  heartEmpty: '#5a3a2a',
  danger: '#ff4d3a',
  good: '#7ddc5a',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
