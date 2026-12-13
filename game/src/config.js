// Dawn Reef Harvest — shared constants: canvas, day phases, weather,
// tide and moon tables, rarity tiers and the dawn-reef palette.

export const W = 1280;
export const H = 720;
export const FOOTER_H = 34;
export const HUD_H = 52;

export const DAY_START_MIN = 5 * 60;    // 05:00 first light
export const DAY_END_MIN = 23 * 60;     // 23:00 market closes
export const CAST_MINUTES = 42;         // one cast of clock time
export const TRAVEL_MINUTES = 30;
export const SEASON_DAYS = 14;
export const GOLD_GOAL = 50000;
export const START_GOLD = 600;

// Four day phases; each carries a bite multiplier and a sky recipe.
export const PHASES = [
  { id: 'dawn',  name: 'DAWN',  from: 5 * 60,  to: 9 * 60,  bite: 1.35,
    sky: ['#2b4a7a', '#e8836b', '#f7c873'], sun: 0.16, light: 0.85 },
  { id: 'day',   name: 'DAY',   from: 9 * 60,  to: 16 * 60, bite: 1.0,
    sky: ['#2e7fb8', '#7ec8e3', '#dff3f7'], sun: 0.72, light: 1.0 },
  { id: 'dusk',  name: 'DUSK',  from: 16 * 60, to: 19 * 60, bite: 1.3,
    sky: ['#3a3a6e', '#c65d7b', '#f2a65a'], sun: 0.1, light: 0.8 },
  { id: 'night', name: 'NIGHT', from: 19 * 60, to: 23 * 60, bite: 0.9,
    sky: ['#0b1030', '#1c2a52', '#2c4470'], sun: -1, light: 0.45 },
];

export function phaseAt(minutes) {
  for (const p of PHASES) if (minutes >= p.from && minutes < p.to) return p;
  return PHASES[PHASES.length - 1];
}

export const WEATHERS = [
  { id: 'clear',  name: 'CLEAR',  icon: '☀', bite: 1.0,  rain: 0 },
  { id: 'breeze', name: 'BREEZE', icon: '≋', bite: 1.15, rain: 0 },
  { id: 'cloudy', name: 'CLOUDY', icon: '☁', bite: 1.1,  rain: 0 },
  { id: 'rain',   name: 'RAIN',   icon: '☂', bite: 1.25, rain: 1 },
  { id: 'storm',  name: 'STORM',  icon: '⚡', bite: 0.7,  rain: 2 },
];

export const TIDES = [
  { id: 'low',    name: 'LOW TIDE',    bite: 0.85, level: 0.0 },
  { id: 'rising', name: 'RISING TIDE', bite: 1.3,  level: 0.5 },
  { id: 'high',   name: 'HIGH TIDE',   bite: 1.1,  level: 1.0 },
  { id: 'falling',name: 'FALLING TIDE',bite: 1.2,  level: 0.5 },
];

// Tide cycles every 6 hours of clock time.
export function tideAt(minutes) {
  return TIDES[Math.floor(((minutes / 60) % 24) / 6) % 4];
}

export const MOONS = [
  { id: 'new',   name: 'NEW MOON',   icon: '●', bite: 0.95, rare: 1.0 },
  { id: 'crescent', name: 'CRESCENT', icon: '☾', bite: 1.05, rare: 1.15 },
  { id: 'half',  name: 'HALF MOON',  icon: '◐', bite: 1.1,  rare: 1.25 },
  { id: 'full',  name: 'FULL MOON',  icon: '○', bite: 1.2,  rare: 1.6 },
];

export function moonOfDay(day) {
  return MOONS[Math.floor(((day - 1) % 8) / 2) % 4];
}

export const RARITIES = [
  { id: 'common',    name: 'COMMON',    color: '#b8c4c9', weight: 100 },
  { id: 'uncommon',  name: 'UNCOMMON',  color: '#7fd08a', weight: 46 },
  { id: 'rare',      name: 'RARE',      color: '#5db9e8', weight: 18 },
  { id: 'epic',      name: 'EPIC',      color: '#c792ea', weight: 6 },
  { id: 'legendary', name: 'LEGENDARY', color: '#ffb340', weight: 1.6 },
];

export const PALETTE = {
  ink: '#10222e',
  panel: 'rgba(10, 34, 46, 0.88)',
  panelEdge: '#2e6b7a',
  paper: '#fdf3d8',
  gold: '#ffc94d',
  coral: '#ff7a59',
  teal: '#1b7f8c',
  seaDeep: '#0d4d66',
  seaLight: '#2fa8b8',
  good: '#7fe08a',
  warn: '#ffb340',
  bad: '#ff5252',
};

export function fmtClock(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

export function fmtGold(n) {
  return Math.round(n).toLocaleString('en-US');
}
