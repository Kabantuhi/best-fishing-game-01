// The 96-entry species almanac: what you have caught, how many, and
// your heaviest of each. Completion drives the collection screen.

import { SPECIES } from './species-data.js';

export function recordCatch(state, species, kg) {
  const entry = state.almanac[species.id] || { count: 0, bestKg: 0 };
  entry.count += 1;
  if (kg > entry.bestKg) entry.bestKg = +kg.toFixed(1);
  state.almanac[species.id] = entry;
  return entry;
}

export function almanacProgress(state) {
  const found = Object.keys(state.almanac).length;
  return { found, total: SPECIES.length, pct: Math.round((found / SPECIES.length) * 100) };
}

export function almanacByFamily(state) {
  const rows = [];
  for (let f = 0; f < 12; f++) {
    rows.push(SPECIES.slice(f * 8, f * 8 + 8).map((sp) => ({
      species: sp, entry: state.almanac[sp.id] || null,
    })));
  }
  return rows;
}
