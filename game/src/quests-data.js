// Thirty market orders from the floating-market buyers. Each asks for
// a species, a family, or a trophy weight, pays a bonus over market
// price, and expires after a few days.

import { SPECIES, FAMILY_LIST } from './species-data.js';

const BUYERS = [
  'Chef Ratna', 'Hotel Samudra', 'Warung Bu Sari', 'Captain Yusuf',
  'Pearl Diver Ani', 'Festival Committee', 'Grandma Wulan', 'Sushi Bar Kaiyo',
  'Harbor Master', 'Wedding Planner Dewi',
];

function buildQuests() {
  const list = [];
  // 12 species orders — one per family, mid-rarity variants.
  FAMILY_LIST.forEach((fam, i) => {
    const sp = SPECIES[i * 8 + 3 + (i % 3)];
    list.push({
      id: 'quest-' + list.length, kind: 'species', speciesId: sp.id,
      buyer: BUYERS[i % BUYERS.length], need: 2 + (i % 3),
      reward: Math.round(sp.pricePerKg * 6 * (2 + (i % 3))),
      days: 3, title: 'Deliver ' + (2 + (i % 3)) + '× ' + sp.name,
    });
  });
  // 12 family orders.
  FAMILY_LIST.forEach((fam, i) => {
    list.push({
      id: 'quest-' + list.length, kind: 'family', family: fam.id,
      buyer: BUYERS[(i + 4) % BUYERS.length], need: 4 + (i % 4),
      reward: 500 + i * 160, days: 4,
      title: 'Any ' + (4 + (i % 4)) + ' ' + fam.name + ' for the stall',
    });
  });
  // 6 trophy orders.
  [3, 5, 8, 12, 18, 25].forEach((kg, i) => {
    list.push({
      id: 'quest-' + list.length, kind: 'trophy', minKg: kg,
      buyer: BUYERS[(i + 7) % BUYERS.length], need: 1,
      reward: 900 + kg * 220, days: 5,
      title: 'One trophy fish over ' + kg + ' kg',
    });
  });
  return list;
}

export const QUESTS = buildQuests();
export const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
