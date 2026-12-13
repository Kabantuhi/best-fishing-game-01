// Casting and the bite: shadow fish you can read under the surface,
// a power cast that picks your depth, a waiting bobber, and the short
// "!" window where a press hooks the fish — mashing scares it off.

import { CAST_MINUTES } from './config.js';
import { SPOT_BY_ID } from './spots-data.js';
import { advanceClock } from './state.js';
import { gearStats, biteMultiplier, rollSpecies, rollWeight } from './water.js';
import { startFight } from './reel.js';

// Populate the water with readable shadows: real species from this
// spot's pool, swimming at their own depth.
export function spawnShadows(state) {
  const spot = SPOT_BY_ID.get(state.spotId);
  state.shadows = [];
  for (let i = 0; i < 7; i++) {
    const sp = rollSpecies(state, spot, state.rng.range(0.2, 1));
    state.shadows.push({
      species: sp,
      x: state.rng.range(0.34, 0.97),
      y: 0.18 + sp.depth * 0.62 + state.rng.range(-0.04, 0.04),
      dir: state.rng.chance(0.5) ? 1 : -1,
      speed: state.rng.range(0.008, 0.03),
      size: 0.5 + Math.min(1.4, sp.kgMax / 14),
      wobble: state.rng.range(0, 6.28),
    });
  }
  return state.shadows;
}

export function stepShadows(state, dt) {
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    s.wobble += dt * 3;
    if (s.x > 0.99) { s.x = 0.99; s.dir = -1; }
    if (s.x < 0.3) { s.x = 0.3; s.dir = 1; }
  }
}

export function beginAim(state) {
  if (state.fishing.phase !== 'idle') return false;
  state.fishing.phase = 'aim';
  state.fishing.power = 0;
  state.fishing.powerDir = 1;
  return true;
}

export function stepAim(state, dt) {
  const f = state.fishing;
  f.power += f.powerDir * dt * 0.9;
  if (f.power >= 1) { f.power = 1; f.powerDir = -1; }
  if (f.power <= 0) { f.power = 0; f.powerDir = 1; }
}

// Release the cast: distance and depth come from power and rod reach.
// Returns 'dayend' if the clock ran out.
export function releaseCast(state) {
  const f = state.fishing;
  const gs = gearStats(state);
  const spot = SPOT_BY_ID.get(state.spotId);
  const distanceM = Math.max(6, Math.round(f.power * gs.castRangeM));
  if (state.baitCount > 0) state.baitCount -= 1;
  state.stats.casts += 1;
  const species = rollSpecies(state, spot, f.power);
  const biteIn = Math.max(0.8,
    state.rng.range(2.2, 6.5) / (biteMultiplier(state) * gs.attraction));
  f.phase = 'wait';
  f.timer = biteIn;
  f.bobber = { x: 0.3 + f.power * 0.62, distM: distanceM, depth01: f.power };
  f.pending = { species, kg: rollWeight(state, species) };
  state.message = 'Cast ' + distanceM + 'm — watch the bobber…';
  return advanceClock(state, CAST_MINUTES);
}

// Advance waiting/bite timers. Returns 'bite', 'missed' or null.
export function stepCast(state, dt) {
  const f = state.fishing;
  if (f.phase === 'wait') {
    f.timer -= dt;
    if (f.timer <= 0) {
      f.phase = 'bite';
      f.timer = 0.95;               // the hook window
      state.message = 'BITE! Press SPACE / click to hook!';
      return 'bite';
    }
  } else if (f.phase === 'bite') {
    f.timer -= dt;
    if (f.timer <= 0) {
      f.phase = 'idle';
      f.pending = null;
      state.stats.missed += 1;
      state.message = 'Too slow — it spat the hook.';
      spawnShadows(state);
      return 'missed';
    }
  }
  return null;
}

// Press during the bite window: hook the fish and start the fight.
// Pressing early (while waiting) scares the fish away.
export function pressHook(state) {
  const f = state.fishing;
  if (f.phase === 'wait') {
    f.phase = 'idle';
    f.pending = null;
    state.stats.missed += 1;
    state.message = 'You yanked too early — fish scared off.';
    spawnShadows(state);
    return 'scared';
  }
  if (f.phase !== 'bite' || !f.pending) return null;
  const { species, kg } = f.pending;
  f.phase = 'fight';
  f.pending = null;
  startFight(state, species, kg, f.bobber ? f.bobber.distM : 20);
  state.message = 'HOOKED! ' + species.name + ' — reel in the green, ease off on surges!';
  return 'hooked';
}
