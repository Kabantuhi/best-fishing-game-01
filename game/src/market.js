// The floating market: sell the hold at today's prices, buy gear and
// bait, take buyers' orders and deliver them, and read the daily
// tournament table.

import { GEAR_BY_ID, BOAT_BY_ID } from './gear-data.js';
import { QUEST_BY_ID } from './quests-data.js';
import { SPECIES_BY_ID } from './species-data.js';
import { holdValue } from './state.js';

export function sellAll(state) {
  const total = holdValue(state);
  for (const c of state.hold) c.sold = true;
  state.hold = [];
  state.gold += total;
  state.totalEarned += total;
  if (total > 0) state.message = 'Sold the whole hold for ' + total + ' gold.';
  return total;
}

export function buyGear(state, gearId) {
  const gear = GEAR_BY_ID.get(gearId);
  if (!gear || state.ownedGear.includes(gearId)) return false;
  if (state.gold < gear.price) { state.message = 'Not enough gold for ' + gear.name + '.'; return false; }
  state.gold -= gear.price;
  state.ownedGear.push(gearId);
  state.gear[gear.slot] = gearId;
  if (gear.slot === 'bait') state.baitCount += 10;
  state.message = 'Bought and equipped ' + gear.name + '.';
  return true;
}

export function equipGear(state, gearId) {
  const gear = GEAR_BY_ID.get(gearId);
  if (!gear || !state.ownedGear.includes(gearId)) return false;
  state.gear[gear.slot] = gearId;
  return true;
}

export function buyBait(state, count = 10) {
  const bait = GEAR_BY_ID.get(state.gear.bait || 'bait-0');
  const cost = bait.price * count;
  if (state.gold < cost) { state.message = 'Not enough gold for bait.'; return false; }
  state.gold -= cost;
  state.baitCount += count;
  state.message = 'Bought ' + count + '× ' + bait.name + '.';
  return true;
}

export function buyBoatUpgrade(state, upgradeId) {
  const up = BOAT_BY_ID.get(upgradeId);
  if (!up || state.boat.includes(upgradeId)) return false;
  if (state.gold < up.price) { state.message = 'Not enough gold for ' + up.name + '.'; return false; }
  state.gold -= up.price;
  state.boat.push(upgradeId);
  state.message = 'Boat upgraded: ' + up.name + '.';
  return true;
}

export function acceptQuest(state, questId) {
  if (state.questsActive.length >= 3) { state.message = 'Three orders max — finish one first.'; return false; }
  if (state.questsActive.some((q) => q.questId === questId)) return false;
  const quest = QUEST_BY_ID.get(questId);
  if (!quest) return false;
  state.questsActive.push({ questId, expiresDay: state.day + quest.days - 1 });
  state.questBoard = state.questBoard.filter((id) => id !== questId);
  state.message = 'Order taken: ' + quest.title + ' (' + quest.buyer + ').';
  return true;
}

// How much of an order the current hold can fulfil.
export function questProgress(state, quest) {
  if (quest.kind === 'species') {
    return state.hold.filter((c) => c.speciesId === quest.speciesId).length;
  }
  if (quest.kind === 'family') {
    return state.hold.filter((c) => c.family === quest.family).length;
  }
  return state.hold.some((c) => c.kg >= quest.minKg) ? 1 : 0;
}

export function deliverQuest(state, questId) {
  const quest = QUEST_BY_ID.get(questId);
  if (!quest || questProgress(state, quest) < quest.need) return false;
  // Remove the delivered fish from the hold (smallest first, trophy = biggest).
  let toRemove = quest.need;
  const sorted = [...state.hold].sort((a, b) => quest.kind === 'trophy' ? b.kg - a.kg : a.kg - b.kg);
  for (const c of sorted) {
    if (toRemove <= 0) break;
    const match = quest.kind === 'species' ? c.speciesId === quest.speciesId
      : quest.kind === 'family' ? c.family === quest.family
      : c.kg >= quest.minKg;
    if (match) {
      state.hold.splice(state.hold.indexOf(c), 1);
      c.sold = true;
      toRemove -= 1;
    }
  }
  state.gold += quest.reward;
  state.totalEarned += quest.reward;
  state.questsDone += 1;
  state.questsActive = state.questsActive.filter((q) => q.questId !== questId);
  state.message = 'Order delivered to ' + quest.buyer + ' — +' + quest.reward + ' gold!';
  return true;
}

// Tournament table: player plus seven rivals, best fish of the day.
export function tournamentTable(state) {
  const rows = state.tournament.rivals.map((r) => ({
    name: r.name, bestKg: r.bestKg, you: false,
  }));
  rows.push({ name: 'YOU', bestKg: state.tournament.playerBestKg, you: true });
  return rows.sort((a, b) => b.bestKg - a.bestKg);
}

export function questSpeciesName(quest) {
  return quest.speciesId ? SPECIES_BY_ID.get(quest.speciesId).name : '';
}
