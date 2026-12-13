// Gear catalog: 36 items across five slots, every stat real and used
// by the cast / bite / fight simulation, plus 6 boat upgrades.

const RODS = [
  ['Bamboo Pole', 1, 0.55, 0], ['Teak Rod', 2, 0.65, 180], ['Rattan Rod', 3, 0.75, 420],
  ['Fiberglass Rod', 4, 0.85, 900], ['Carbon Rod', 5, 0.95, 1800],
  ['Graphite Rod', 6, 1.05, 3400], ['Titanium Rod', 7, 1.18, 6500],
  ['Dawnbreaker Rod', 8, 1.32, 12000],
].map(([name, tier, power, price], i) => ({
  id: 'rod-' + i, slot: 'rod', name, tier, price,
  stats: { power, castRange: +(0.6 + tier * 0.09).toFixed(2) },
  blurb: 'Cast power ' + power.toFixed(2) + ' · reach ' + Math.round((0.6 + tier * 0.09) * 40) + 'm',
}));

const REELS = [
  ['Hand Spool', 1, 0.5, 0], ['Wooden Reel', 2, 0.62, 150], ['Brass Reel', 3, 0.74, 380],
  ['Steel Reel', 4, 0.86, 820], ['Ceramic Reel', 5, 0.98, 1600],
  ['Carbon Reel', 6, 1.1, 3100], ['Tournament Reel', 7, 1.24, 6000],
  ['Reef King Reel', 8, 1.4, 11000],
].map(([name, tier, speed, price], i) => ({
  id: 'reel-' + i, slot: 'reel', name, tier, price,
  stats: { reelSpeed: speed, drag: +(0.6 + tier * 0.12).toFixed(2) },
  blurb: 'Reel speed ' + speed.toFixed(2) + ' · smooth drag ' + (0.6 + tier * 0.12).toFixed(2),
}));

const LINES = [
  ['Twine Line', 1, 38, 0], ['Nylon Line', 2, 46, 120], ['Braided Line', 3, 55, 320],
  ['Fluoro Line', 4, 64, 700], ['Kevlar Line', 5, 73, 1400],
  ['Spider Silk Line', 6, 82, 2700], ['Titan Line', 7, 91, 5200],
  ['Unbreakable Line', 8, 100, 9800],
].map(([name, tier, strength, price], i) => ({
  id: 'line-' + i, slot: 'line', name, tier, price,
  stats: { strength },
  blurb: 'Snaps at tension ' + strength + ' — watch the red zone',
}));

const LURES = [
  ['Tin Spoon', 1, 1.0, 1.0, 90], ['Coral Jig', 2, 1.15, 1.1, 260],
  ['Glass Minnow', 3, 1.3, 1.25, 620], ['Glow Squid', 4, 1.45, 1.45, 1350],
  ['Golden Cicada', 5, 1.6, 1.7, 2900], ['Moon Pearl Lure', 6, 1.85, 2.1, 5800],
].map(([name, tier, attraction, rareBoost, price], i) => ({
  id: 'lure-' + i, slot: 'lure', name, tier, price,
  stats: { attraction, rareBoost },
  blurb: 'Bite x' + attraction.toFixed(2) + ' · rare fish x' + rareBoost.toFixed(2),
}));

const BAITS = [
  ['Rice Dough', 1, 1.0, null, 8], ['Shrimp Paste', 2, 1.2, 'snapper', 16],
  ['Crab Meat', 3, 1.35, 'grouper', 28], ['Squid Strips', 4, 1.5, 'tuna', 45],
  ['Live Anchovy', 5, 1.7, 'barracuda', 70], ['Golden Roe', 6, 2.0, 'arowana', 120],
].map(([name, tier, attraction, affinity, price], i) => ({
  id: 'bait-' + i, slot: 'bait', name, tier, price,
  stats: { attraction, affinity },
  blurb: 'Bite x' + attraction.toFixed(2) + (affinity ? ' · loves ' + affinity : ' · any fish') + ' · per cast',
}));

export const GEAR = [...RODS, ...REELS, ...LINES, ...LURES, ...BAITS];
export const GEAR_BY_ID = new Map(GEAR.map((g) => [g.id, g]));
export const GEAR_SLOTS = ['rod', 'reel', 'line', 'lure', 'bait'];

export function gearOfSlot(slot) {
  return GEAR.filter((g) => g.slot === slot);
}

export const BOAT_UPGRADES = [
  { id: 'boat-hold', name: 'Bigger Fish Hold', price: 800, blurb: 'Hold 12 → 20 fish' },
  { id: 'boat-hold2', name: 'Ice Hold', price: 2400, blurb: 'Hold 20 → 32 fish, +10% sale price' },
  { id: 'boat-sail', name: 'Swift Sail', price: 1500, blurb: 'Travel takes half the time' },
  { id: 'boat-lamp', name: 'Harbor Lamp', price: 1100, blurb: 'Night bite +35%' },
  { id: 'boat-net', name: 'Safety Net', price: 2000, blurb: 'One snapped line per day still lands the fish' },
  { id: 'boat-sonar', name: 'Reef Sonar', price: 3600, blurb: 'Shadow labels show species + weight class' },
];
export const BOAT_BY_ID = new Map(BOAT_UPGRADES.map((b) => [b.id, b]));
