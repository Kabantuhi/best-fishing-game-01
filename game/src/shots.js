// Deterministic screenshot staging. Each shot builds a real mid-season
// state through the game's own logic (catches landed, orders taken,
// gear bought, a fight in progress), then freezes a rich moment:
// 1 cover leap at dawn, 2 floating market, 3 reef chart + almanac,
// 4 night legendary under a full moon.

import { WEATHERS } from './config.js';
import { SPECIES, SPECIES_BY_ID } from './species-data.js';
import { newGame, addCatch, startDay } from './state.js';
import { recordCatch } from './almanac.js';
import { spawnShadows } from './cast.js';
import { startFight } from './reel.js';
import { acceptQuest } from './market.js';

function richSeason(seed, day, minutes, weatherId) {
  const state = newGame(seed);
  state.day = day;
  startDay(state);
  state.minutes = minutes;
  state.weather = WEATHERS.find((w) => w.id === weatherId);
  state.gold = 2840;
  state.screen = 'fish';
  state.ui = {};
  // Mid-season gear, bought and equipped.
  for (const id of ['rod-1', 'rod-2', 'rod-3', 'rod-4', 'reel-1', 'reel-2', 'reel-3', 'reel-4',
    'line-1', 'line-2', 'line-3', 'line-4', 'lure-0', 'lure-1', 'lure-2', 'lure-3',
    'bait-1', 'bait-2', 'bait-3']) {
    if (!state.ownedGear.includes(id)) state.ownedGear.push(id);
  }
  state.gear = { rod: 'rod-4', reel: 'reel-4', line: 'line-4', lure: 'lure-3', bait: 'bait-3' };
  state.baitCount = 18;
  state.boat = ['boat-hold', 'boat-sonar'];
  state.totalEarned = 9640;
  state.totalCaught = 58;
  state.questsDone = 4;
  state.stats.casts = 87;
  return state;
}

function land(state, speciesId, kg) {
  return addCatch(state, SPECIES_BY_ID.get(speciesId), kg);
}

// Past days' discoveries so the almanac and log read mid-season.
function seasonHistory(state, almanacCount) {
  const order = [...SPECIES].sort((a, b) => a.rarity - b.rarity || a.index - b.index);
  for (let i = 0; i < almanacCount; i++) {
    const sp = order[(i * 7) % order.length];
    recordCatch(state, sp, +(sp.kgMin + (sp.kgMax - sp.kgMin) * 0.55).toFixed(1));
  }
}

export function stageShot(name, seed) {
  if (name === 'market') return stageMarket(seed);
  if (name === 'map') return stageMap(seed);
  if (name === 'night') return stageNight(seed);
  return stageCover(seed);
}

function stageCover(seed) {
  const state = richSeason(seed, 3, 6 * 60 + 40, 'breeze');
  state.spotId = 'coral-garden';
  seasonHistory(state, 34);
  land(state, 'snapper-4', 4.8);
  land(state, 'parrotfish-3', 2.6);
  land(state, 'trevally-3', 5.9);
  land(state, 'angelfish-5', 1.1);
  land(state, 'grouper-3', 8.2);
  land(state, 'snapper-5', 5.4);
  state.questBoard = ['quest-5', 'quest-17', 'quest-24'];
  acceptQuest(state, 'quest-5');
  acceptQuest(state, 'quest-17');
  state.tournament.rivals.forEach((r, i) => { r.bestKg = [9.1, 7.4, 6.8, 5.2, 4.6, 3.9, 3.1][i]; });
  spawnShadows(state);
  // Make sure a couple of readable rare shadows are in frame.
  state.shadows[1].species = SPECIES_BY_ID.get('angelfish-6');
  state.shadows[1].x = 0.62; state.shadows[1].y = 0.3;
  state.shadows[3].species = SPECIES_BY_ID.get('parrotfish-5');
  state.shadows[3].x = 0.82; state.shadows[3].y = 0.52;
  // The cover fight: a legendary Dawn Trevally mid-leap, tension green.
  const legend = SPECIES_BY_ID.get('trevally-7');
  startFight(state, legend, 10.6, 22);
  state.fight.distance = 13;
  state.fight.tension = 57;
  state.fight.stamina = 46;
  state.fight.surging = 0.5;
  state.fight.leap = 0.94;
  state.fishing.phase = 'fight';
  state.message = 'LEGENDARY Dawn Trevally on the line — hold the green zone!';
  state.animT = 2.35;
  return state;
}

function stageMarket(seed) {
  const state = richSeason(seed, 4, 17 * 60 + 20, 'clear');
  state.gold = 3420;
  state.screen = 'market';
  seasonHistory(state, 41);
  land(state, 'tuna-3', 14.5);
  land(state, 'snapper-4', 4.8);
  land(state, 'grouper-4', 9.6);
  land(state, 'mackerel-3', 2.1);
  land(state, 'parrotfish-5', 3.2);
  land(state, 'trevally-4', 6.7);
  land(state, 'arowana-3', 3.9);
  land(state, 'barracuda-3', 7.8);
  state.questBoard = ['quest-8', 'quest-21', 'quest-27'];
  acceptQuest(state, 'quest-8');
  state.message = 'Dusk prices are up — sell before the market closes!';
  state.animT = 1.7;
  return state;
}

function stageMap(seed) {
  const state = richSeason(seed, 6, 10 * 60 + 30, 'breeze');
  state.screen = 'map';
  state.spotId = 'coral-garden';
  state.ui = { spotId: 'sunken-temple', speciesId: 'arowana-7' };
  seasonHistory(state, 61);
  recordCatch(state, SPECIES_BY_ID.get('arowana-7'), 6.9);
  land(state, 'grouper-4', 9.6);
  land(state, 'snapper-4', 4.8);
  state.message = 'Sunken Temple at rising tide — grouper water.';
  state.animT = 0.9;
  return state;
}

function stageNight(seed) {
  const state = richSeason(seed, 7, 21 * 60 + 10, 'clear');
  state.spotId = 'moonlit-channel';
  state.boat = ['boat-hold', 'boat-sonar', 'boat-lamp'];
  seasonHistory(state, 52);
  land(state, 'barracuda-4', 9.6);
  land(state, 'mackerel-5', 2.4);
  land(state, 'tuna-3', 12.1);
  land(state, 'trevally-5', 7.3);
  state.questBoard = ['quest-26', 'quest-14'];
  acceptQuest(state, 'quest-26');
  state.tournament.rivals.forEach((r, i) => { r.bestKg = [11.4, 9.8, 8.6, 7.1, 5.9, 4.8, 3.6][i]; });
  spawnShadows(state);
  state.shadows[0].species = SPECIES_BY_ID.get('barracuda-6');
  state.shadows[0].x = 0.55; state.shadows[0].y = 0.42;
  const legend = SPECIES_BY_ID.get('barracuda-7');
  startFight(state, legend, 12.8, 26);
  state.fight.distance = 17;
  state.fight.tension = 66;
  state.fight.stamina = 28;
  state.fight.surging = 0.62;
  state.fight.leap = 0.88;
  state.fishing.phase = 'fight';
  state.message = 'FULL MOON LEGENDARY — Dawn Barracuda surging! Ease off!';
  state.animT = 3.1;
  return state;
}
