# Dawn Reef Harvest

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/Kabantuhi/best-fishing-game-01/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/Kabantuhi/best-fishing-game-01/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Dawn Reef Harvest is a complete original fishing game for the make.fun
[best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200):
a Nusantara floating-market reef fishery at first light. Read the shadow
fish under the surface, cast to the depth where the rare ones live, hook
the bite the instant it strikes, then ride the line tension — reel in the
green zone, ease off when the fish surges and leaps, or the line snaps.

**96 species · 12 spots · 36 gear · 30 market orders · 4 day phases ·
tide + weather + moon · daily tournament vs 7 rivals · 96-entry almanac.**

## How it plays

- **A 14-day season** — earn 50,000 gold before the season ends. Each day
  runs 05:00–23:00 through dawn, day, dusk and night; tide, weather and
  moon phase all bend the bite, and the forecast panel shows how.
- **Read the water** — seven shadow fish swim each spot with their species
  showing; the bite forecast names the three likeliest catches here and
  now. Spots and times matter: arowana rise at the river mouth at dawn,
  barracuda race the moonlit channel under a full moon.
- **Cast with intent** — hold to aim, release to cast. Farther is deeper
  is rarer; rod reach, lure rarity boost and bait affinity all change
  what bites. Press the instant the "!" flashes — early or late loses it.
- **The fight is a reading test** — hold to reel and drain stamina in the
  green tension zone; the fish telegraphs surges with a leap, and holding
  through one pushes tension past your line's strength and snaps it.
  Twelve legendaries (one per family) fight hardest and pay best.
- **The floating market** — prices per family swing daily; sell the hold,
  take buyers' orders (species, family and trophy deliveries), buy 36
  gear items across rod/reel/line/lure/bait plus 6 boat upgrades, and
  chase the daily tournament table against 7 rival anglers.
- **96-entry almanac** — every species drawn from its family silhouette
  (snapper, grouper, mackerel, tuna, barracuda, trevally, parrotfish,
  angelfish, catfish, eel, ray, arowana), tracked with counts and best
  weights across the 12-spot reef chart.

## Details

- Mouse and keyboard (hold/release SPACE to cast and reel, 1/2/3 screens,
  M mute), desktop browser.
- All art is drawn on canvas, all sound is synthesised in WebAudio — no
  network requests, fully offline, no external assets.
- Source is split one job per file under `game/src/` (config, random,
  species-data, spots-data, gear-data, quests-data, state, water, cast,
  reel, market, almanac, audio, art-fish, art-scene, render-hud,
  render-screens, input, shots, main).
- Run locally: `node serve.ts`, then open http://localhost:8080.
