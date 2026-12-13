// Game state: a 14-day season on the reef. Owns the clock, gold,
// gear, hold, catch log, quests, almanac and tournament, and the
// day-rollover that refreshes weather, prices and rivals.

import {
  DAY_START_MIN, DAY_END_MIN, SEASON_DAYS, GOLD_GOAL, START_GOLD,
  WEATHERS, phaseAt, tideAt, moonOfDay,
} from './config.js';
import { makeRng } from './random.js';
import { SPECIES, FAMILY_LIST } from './species-data.js';
import { SPOTS } from './spots-data.js';
import { GEAR, BOAT_UPGRADES } from './gear-data.js';
import { QUESTS } from './quests-data.js';
import { recordCatch } from './almanac.js';

export const RIVAL_NAMES = ['Bimo', 'Sari', 'Joko', 'Ayu', 'Rian', 'Tari', 'Eko'];

export function newGame(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng,
    day: 1, minutes: DAY_START_MIN + 40, weather: WEATHERS[1],
    gold: START_GOLD, spotId: 'coral-garden', screen: 'title',
    gear: { rod: 'rod-0', reel: 'reel-0', line: 'line-0', lure: null, bait: 'bait-0' },
    ownedGear: ['rod-0', 'reel-0', 'line-0', 'bait-0'],
    baitCount: 12, boat: [],
    hold: [], catchLog: [], totalCaught: 0, totalEarned: 0,
    questsActive: [], questsDone: 0, questBoard: [],
    almanac: {}, prices: {},
    tournament: { playerBestKg: 0, playerBestName: '', rivals: [] },
    fishing: { phase: 'idle', power: 0, powerDir: 1, timer: 0, bobber: null, pending: null },
    shadows: [], fight: null, lastCatch: null, message: '',
    stats: { casts: 0, snapped: 0, escaped: 0, missed: 0 },
    netUsedToday: false, over: false, won: false, muted: false,
    animT: 0,
  };
  startDay(state, true);
  return state;
}

export function envOf(state) {
  return {
    phase: phaseAt(state.minutes),
    tide: tideAt(state.minutes),
    moon: moonOfDay(state.day),
    weather: state.weather,
  };
}

export function holdCapacity(state) {
  if (state.boat.includes('boat-hold2')) return 32;
  if (state.boat.includes('boat-hold')) return 20;
  return 12;
}

export function startDay(state, first = false) {
  const rng = state.rng;
  state.minutes = DAY_START_MIN + (first ? 40 : 0);
  state.weather = rng.weighted(WEATHERS, (w) => (w.id === 'storm' ? 0.6 : 2.2));
  state.netUsedToday = false;
  // Daily market price multipliers per family, 0.7x .. 1.6x.
  state.prices = {};
  for (const fam of FAMILY_LIST) state.prices[fam.id] = +(0.7 + rng.next() * 0.9).toFixed(2);
  // Tournament: seven rival anglers with a best fish so far today.
  state.tournament = {
    playerBestKg: 0, playerBestName: '',
    rivals: RIVAL_NAMES.map((name) => ({
      name, bestKg: +(rng.range(1.5, 9) * (0.8 + state.day * 0.05)).toFixed(1),
    })),
  };
  // Fresh quest board: five orders on offer.
  const pool = [...QUESTS];
  state.questBoard = [];
  for (let i = 0; i < 5 && pool.length; i++) {
    const idx = Math.floor(rng.next() * pool.length);
    state.questBoard.push(pool.splice(idx, 1)[0].id);
  }
  state.questsActive = state.questsActive.filter((q) => q.expiresDay >= state.day);
}

// Advance the clock; returns 'dayend' when the market closes.
export function advanceClock(state, minutes) {
  state.minutes += minutes;
  if (state.minutes >= DAY_END_MIN) {
    state.minutes = DAY_END_MIN;
    return 'dayend';
  }
  return null;
}

export function endDay(state) {
  if (state.day >= SEASON_DAYS) {
    state.over = true;
    state.won = state.gold + holdValue(state) >= GOLD_GOAL;
    state.screen = 'gameover';
    return;
  }
  state.day += 1;
  startDay(state);
  state.screen = 'fish';
  state.fishing.phase = 'idle';
  state.fight = null;
}

export function holdValue(state) {
  return state.hold.reduce((sum, c) => sum + c.value, 0);
}

// Register a landed fish everywhere it counts: hold, log, almanac,
// quests and the daily tournament. Returns the catch record.
export function addCatch(state, species, kg) {
  const priceMult = state.prices[species.family] || 1;
  const iceBonus = state.boat.includes('boat-hold2') ? 1.1 : 1;
  const value = Math.round(species.pricePerKg * kg * priceMult * iceBonus);
  const rec = {
    speciesId: species.id, name: species.name, family: species.family,
    rarity: species.rarity, kg: +kg.toFixed(1), value,
    day: state.day, sold: false,
  };
  if (state.hold.length < holdCapacity(state)) state.hold.push(rec);
  state.catchLog.unshift(rec);
  if (state.catchLog.length > 60) state.catchLog.length = 60;
  state.totalCaught += 1;
  recordCatch(state, species, kg);
  if (kg > state.tournament.playerBestKg) {
    state.tournament.playerBestKg = +kg.toFixed(1);
    state.tournament.playerBestName = species.name;
  }
  return rec;
}

// Honest scale, counted from the catalogs at runtime for the footer.
export function scaleSummary() {
  return {
    species: SPECIES.length,
    spots: SPOTS.length,
    gear: GEAR.length,
    quests: QUESTS.length,
    boat: BOAT_UPGRADES.length,
    rivals: RIVAL_NAMES.length,
  };
}

export function scaleFooter() {
  const s = scaleSummary();
  return s.species + ' SPECIES · ' + s.spots + ' SPOTS · ' + s.gear + ' GEAR · ' +
    s.quests + ' MARKET ORDERS · 4 DAY PHASES · TIDE+WEATHER+MOON · ' +
    'DAILY TOURNAMENT vs ' + s.rivals + ' RIVALS · ' + s.species + '-ENTRY ALMANAC';
}
