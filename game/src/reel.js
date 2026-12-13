// The fight: reel to close distance and drain stamina, but tension
// climbs — hardest when the fish surges, telegraphed by a leap. Hold
// tension past your line's strength and it snaps. Reading the fish,
// not mashing, lands it.

import { clamp } from './random.js';
import { gearStats } from './water.js';
import { addCatch } from './state.js';

export function startFight(state, species, kg, distanceM) {
  state.fight = {
    species, kg,
    distance: distanceM, startDistance: distanceM,
    stamina: 100, tension: 18,
    surgeIn: state.rng.range(2.5, 5), surging: 0,
    leap: 0, time: 0, overRed: 0, result: null,
  };
  return state.fight;
}

export function fishPull(state) {
  const f = state.fight;
  const tired = f.stamina <= 0 ? 0.45 : 0.55 + (f.stamina / 100) * 0.45;
  return f.species.fight * (0.7 + Math.min(1.6, f.kg / 12)) * tired;
}

// One simulation step. `reeling` is the player's hold input.
// Returns 'caught' | 'snapped' | 'escaped' | 'surge' | null.
export function stepFight(state, dt, reeling) {
  const f = state.fight;
  if (!f || f.result) return null;
  const gs = gearStats(state);
  f.time += dt;
  let event = null;

  // Surge cycle: the fish telegraphs, leaps, and pulls twice as hard.
  if (f.surging > 0) {
    f.surging -= dt;
    f.leap = Math.sin(Math.min(1, 1 - f.surging / 1.1) * Math.PI);
  } else {
    f.leap = Math.max(0, f.leap - dt * 3);
    f.surgeIn -= dt;
    if (f.surgeIn <= 0 && f.stamina > 12) {
      f.surging = 1.1;
      f.surgeIn = state.rng.range(3, 6.5);
      event = 'surge';
    }
  }
  const surgeMult = f.surging > 0 ? 2.1 : 1;
  const pull = fishPull(state) * surgeMult;

  if (reeling) {
    const close = gs.reelSpeed * gs.power * (f.stamina <= 0 ? 13 : 8.5);
    f.distance -= close * dt;
    f.tension += (pull * 19 - gs.drag * 7) * dt;
    // Stamina drains fastest while tension sits in the green zone.
    const green = f.tension > 18 && f.tension < gs.lineStrength * 0.82;
    f.stamina -= dt * (green ? 14 : 6) * (0.7 + gs.power * 0.4);
  } else {
    f.tension -= 42 * dt;
    f.distance += pull * 2.1 * dt;
    f.stamina = Math.min(100, f.stamina + dt * 2.2);
  }
  f.tension = clamp(f.tension, 0, 115);
  f.stamina = clamp(f.stamina, 0, 100);
  f.distance = Math.max(0, f.distance);

  if (f.tension >= gs.lineStrength) {
    f.overRed += dt;
    if (f.overRed > 0.35) {
      if (state.boat.includes('boat-net') && !state.netUsedToday) {
        state.netUsedToday = true;
        return landFish(state, 'The safety net saved it!');
      }
      f.result = 'snapped';
      state.stats.snapped += 1;
      state.message = 'LINE SNAPPED at tension ' + Math.round(f.tension) +
        ' (line holds ' + gs.lineStrength + ')!';
      return 'snapped';
    }
  } else {
    f.overRed = Math.max(0, f.overRed - dt * 2);
  }

  if (f.distance <= 0) return landFish(state);
  if (f.distance > f.startDistance + 34) {
    f.result = 'escaped';
    state.stats.escaped += 1;
    state.message = 'It ran to deep water and shook free.';
    return 'escaped';
  }
  return event;
}

function landFish(state, note) {
  const f = state.fight;
  f.result = 'caught';
  const rec = addCatch(state, f.species, f.kg);
  state.lastCatch = rec;
  state.message = (note ? note + ' ' : '') + 'LANDED ' + rec.name + ' — ' +
    rec.kg.toFixed(1) + ' kg, worth ' + rec.value + ' gold!';
  return 'caught';
}

export function endFight(state) {
  state.fight = null;
  state.fishing.phase = 'idle';
  state.fishing.bobber = null;
}
