// The living water: which species are present at a spot right now,
// how the phase/tide/weather/moon and your gear bend the bite, and
// the forecast the player reads before casting.

import { SPECIES } from './species-data.js';
import { GEAR_BY_ID } from './gear-data.js';
import { envOf } from './state.js';

export function gearStats(state) {
  const rod = GEAR_BY_ID.get(state.gear.rod);
  const reel = GEAR_BY_ID.get(state.gear.reel);
  const line = GEAR_BY_ID.get(state.gear.line);
  const lure = state.gear.lure ? GEAR_BY_ID.get(state.gear.lure) : null;
  const bait = state.gear.bait ? GEAR_BY_ID.get(state.gear.bait) : null;
  return {
    rod, reel, line, lure, bait,
    power: rod.stats.power,
    castRangeM: Math.round(rod.stats.castRange * 40),
    reelSpeed: reel.stats.reelSpeed,
    drag: reel.stats.drag,
    lineStrength: line.stats.strength,
    attraction: (lure ? lure.stats.attraction : 1) * (bait && state.baitCount > 0 ? bait.stats.attraction : 1),
    rareBoost: lure ? lure.stats.rareBoost : 1,
    baitAffinity: bait && state.baitCount > 0 ? bait.stats.affinity : null,
  };
}

// Combined environmental bite multiplier, 0.4 .. ~3.
export function biteMultiplier(state) {
  const env = envOf(state);
  let m = env.phase.bite * env.tide.bite * env.weather.bite * env.moon.bite;
  if (env.phase.id === 'night' && state.boat.includes('boat-lamp')) m *= 1.35;
  return m;
}

export function biteForecast(state) {
  const m = biteMultiplier(state);
  const label = m >= 2.0 ? 'FEEDING FRENZY' : m >= 1.45 ? 'EXCELLENT'
    : m >= 1.1 ? 'GOOD' : m >= 0.85 ? 'FAIR' : 'SLOW';
  return { mult: +m.toFixed(2), label };
}

// Species that can bite at this spot, weighted by habitat fit, depth
// match to the cast, phase preference, rarity and gear boosts.
export function speciesPool(state, spot, castDepth01) {
  const env = envOf(state);
  const gs = gearStats(state);
  const pool = [];
  for (const sp of SPECIES) {
    const home = sp.habitat.includes(spot.type);
    if (!home && sp.rarity >= 3) continue;      // rare fish stay home
    let w = sp.rarityWeight * (home ? 1 : 0.12);
    const depthGap = Math.abs(sp.depth - (spot.depth * 0.6 + castDepth01 * 0.4));
    w *= Math.max(0.15, 1 - depthGap * 1.1);
    if (sp.phasePref === env.phase.id) w *= 1.8;
    if (sp.rarity >= 2) w *= gs.rareBoost * env.moon.rare;
    if (gs.baitAffinity && sp.family === gs.baitAffinity) w *= 2.4;
    pool.push({ species: sp, weight: w });
  }
  return pool;
}

export function rollSpecies(state, spot, castDepth01) {
  const pool = speciesPool(state, spot, castDepth01);
  return state.rng.weighted(pool, (p) => p.weight).species;
}

// The three most likely species here now — shown in the forecast panel.
export function topSpeciesHere(state, spot) {
  return speciesPool(state, spot, 0.6)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 3)
    .map((p) => p.species);
}

export function rollWeight(state, species) {
  const t = Math.pow(state.rng.next(), 1.6);   // skew toward smaller
  return +(species.kgMin + t * (species.kgMax - species.kgMin)).toFixed(1);
}
