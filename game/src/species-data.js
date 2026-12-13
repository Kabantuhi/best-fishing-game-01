// The species catalog: 12 families x 8 variants = 96 species. Every
// species has its own silhouette recipe (body, tail, pattern, snout),
// colours, habitat, depth band, weight range, fight strength and price,
// so the almanac, market and water all read from this one table.

import { RARITIES } from './config.js';

// shape: len/hei body proportions, tail & snout style, pattern kind.
// habitat: spot types where the family lives. depth: 0 shallow..1 deep.
const FAMILIES = [
  { id: 'snapper', name: 'Snapper', habitat: ['reef', 'pier', 'shoal'], depth: 0.45,
    kg: [0.4, 6.5], price: 42, fight: 0.55,
    shape: { len: 1.0, hei: 0.42, tail: 'fork', snout: 'round', pattern: 'bands', fin: 0.5 } },
  { id: 'grouper', name: 'Grouper', habitat: ['reef', 'temple', 'deep'], depth: 0.7,
    kg: [1.2, 18], price: 68, fight: 0.8,
    shape: { len: 1.05, hei: 0.5, tail: 'round', snout: 'flat', pattern: 'spots', fin: 0.7 } },
  { id: 'mackerel', name: 'Mackerel', habitat: ['channel', 'shoal', 'pier'], depth: 0.3,
    kg: [0.3, 3.2], price: 30, fight: 0.5,
    shape: { len: 1.25, hei: 0.28, tail: 'fork', snout: 'point', pattern: 'stripes', fin: 0.35 } },
  { id: 'tuna', name: 'Tuna', habitat: ['deep', 'channel'], depth: 0.6,
    kg: [2.5, 42], price: 85, fight: 1.0,
    shape: { len: 1.2, hei: 0.38, tail: 'fork', snout: 'point', pattern: 'plain', fin: 0.55 } },
  { id: 'barracuda', name: 'Barracuda', habitat: ['channel', 'reef', 'lagoon'], depth: 0.4,
    kg: [0.8, 14], price: 58, fight: 0.85,
    shape: { len: 1.55, hei: 0.22, tail: 'fork', snout: 'beak', pattern: 'bands', fin: 0.3 } },
  { id: 'trevally', name: 'Trevally', habitat: ['shoal', 'pier', 'channel'], depth: 0.35,
    kg: [0.6, 11], price: 52, fight: 0.75,
    shape: { len: 1.0, hei: 0.46, tail: 'fork', snout: 'round', pattern: 'plain', fin: 0.6 } },
  { id: 'parrotfish', name: 'Parrotfish', habitat: ['reef', 'lagoon'], depth: 0.25,
    kg: [0.4, 4.5], price: 64, fight: 0.45,
    shape: { len: 0.95, hei: 0.44, tail: 'fan', snout: 'beak', pattern: 'spots', fin: 0.65 } },
  { id: 'angelfish', name: 'Angelfish', habitat: ['reef', 'temple', 'lagoon'], depth: 0.3,
    kg: [0.2, 1.6], price: 96, fight: 0.35,
    shape: { len: 0.72, hei: 0.78, tail: 'fan', snout: 'point', pattern: 'stripes', fin: 0.9 } },
  { id: 'catfish', name: 'Catfish', habitat: ['mangrove', 'river'], depth: 0.55,
    kg: [0.7, 16], price: 36, fight: 0.7,
    shape: { len: 1.3, hei: 0.34, tail: 'round', snout: 'flat', pattern: 'plain', fin: 0.4 } },
  { id: 'eel', name: 'Eel', habitat: ['mangrove', 'temple', 'river'], depth: 0.65,
    kg: [0.5, 9], price: 74, fight: 0.65,
    shape: { len: 1.9, hei: 0.16, tail: 'whip', snout: 'point', pattern: 'spots', fin: 0.2 } },
  { id: 'ray', name: 'Ray', habitat: ['lagoon', 'shoal', 'deep'], depth: 0.5,
    kg: [1.5, 30], price: 80, fight: 0.9,
    shape: { len: 1.15, hei: 0.3, tail: 'whip', snout: 'flat', pattern: 'spots', fin: 1.0 } },
  { id: 'arowana', name: 'Arowana', habitat: ['river', 'mangrove', 'temple'], depth: 0.35,
    kg: [0.6, 7.5], price: 140, fight: 0.6,
    shape: { len: 1.35, hei: 0.3, tail: 'fan', snout: 'round', pattern: 'scales', fin: 0.5 } },
];

// Eight variants per family: rarity ladder common..legendary, each with
// its own name and colour pair [body, accent].
const VARIANTS = [
  { tag: 'Harbor',   rarity: 0, colors: ['#8fa8b0', '#5d7d88'], priceMult: 0.8 },
  { tag: 'Coral',    rarity: 0, colors: ['#e88a6b', '#b85a3e'], priceMult: 1.0 },
  { tag: 'Silver',   rarity: 1, colors: ['#cfd8dc', '#8fa3ad'], priceMult: 1.25 },
  { tag: 'Golden',   rarity: 1, colors: ['#f2c14e', '#c78f1f'], priceMult: 1.6 },
  { tag: 'Crimson',  rarity: 2, colors: ['#d64545', '#8f2323'], priceMult: 2.2 },
  { tag: 'Midnight', rarity: 2, colors: ['#3a4a7a', '#1d2748'], priceMult: 2.6 },
  { tag: 'Royal',    rarity: 3, colors: ['#9b6dd6', '#5e379e'], priceMult: 4.2 },
  { tag: 'Dawn',     rarity: 4, colors: ['#ffb340', '#ff6b4a'], priceMult: 9.0 },
];

const PHASE_PREF = ['dawn', 'day', 'dusk', 'night'];

function buildSpecies() {
  const list = [];
  FAMILIES.forEach((fam, fi) => {
    VARIANTS.forEach((v, vi) => {
      const rarity = RARITIES[v.rarity];
      list.push({
        id: fam.id + '-' + vi,
        name: v.tag + ' ' + fam.name,
        family: fam.id,
        familyName: fam.name,
        variant: vi,
        rarity: v.rarity,
        rarityName: rarity.name,
        rarityColor: rarity.color,
        rarityWeight: rarity.weight,
        habitat: fam.habitat,
        depth: Math.min(1, Math.max(0, fam.depth + (vi - 3) * 0.05)),
        kgMin: +(fam.kg[0] * (0.8 + vi * 0.12)).toFixed(2),
        kgMax: +(fam.kg[1] * (0.75 + vi * 0.16)).toFixed(2),
        pricePerKg: Math.max(4, Math.round(fam.price * v.priceMult * 0.45)),
        fight: +(fam.fight * (0.75 + vi * 0.14)).toFixed(2),
        colors: v.colors,
        shape: fam.shape,
        phasePref: PHASE_PREF[(fi + vi) % 4],
        index: list.length,
      });
    });
  });
  return list;
}

export const SPECIES = buildSpecies();
export const SPECIES_BY_ID = new Map(SPECIES.map((s) => [s.id, s]));
export const FAMILY_LIST = FAMILIES.map((f) => ({ id: f.id, name: f.name }));

export function speciesOfFamily(familyId) {
  return SPECIES.filter((s) => s.family === familyId);
}

export function legendarySpecies() {
  return SPECIES.filter((s) => s.rarity === 4);
}
