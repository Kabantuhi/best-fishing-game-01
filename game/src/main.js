// Dawn Reef Harvest — boot, game loop, screen routing and actions.
// A 14-day floating-market fishing season: read shadows, cast, hook
// the bite, ride line tension, sell, fill orders, win tournaments.

import { DAY_END_MIN, SEASON_DAYS, TRAVEL_MINUTES, GOLD_GOAL } from './config.js';
import { SPOT_BY_ID } from './spots-data.js';
import { newGame, advanceClock, endDay, holdValue } from './state.js';
import { spawnShadows, stepShadows, beginAim, stepAim, releaseCast, stepCast, pressHook } from './cast.js';
import { stepFight, endFight } from './reel.js';
import { sellAll, buyGear, buyBait, buyBoatUpgrade, acceptQuest, deliverQuest } from './market.js';
import { sfx, setMuted } from './audio.js';
import { attachInput } from './input.js';
import { UI, beginFrame } from './render-hud.js';
import {
  drawFishScreen, drawMarketScreen, drawMapScreen,
  drawTitle, drawDayEnd, drawGameOver,
} from './render-screens.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '20261213', 10);
const shotName = params.get('shot');

let state;
let reeling = false;
let reelTickT = 0;

if (shotName) {
  state = stageShot(shotName, seed);
  render();
  window.__shotReady = true;
} else {
  state = newGame(seed);
  state.ui = {};
  spawnShadows(state);
  attachInput(canvas, { onPress, onRelease, onKey });
  requestAnimationFrame(loop);
}
window.__game = { get state() { return state; } };

function render() {
  beginFrame();
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'market') drawMarketScreen(ctx, state);
  else if (state.screen === 'map') drawMapScreen(ctx, state);
  else if (state.screen === 'dayend') drawDayEnd(ctx, state);
  else if (state.screen === 'gameover') drawGameOver(ctx, state);
  else drawFishScreen(ctx, state);
}

let lastT = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

function update(dt) {
  state.animT += dt;
  if (state.bannerT > 0) state.bannerT -= dt;
  if (state.screen !== 'fish' && state.screen !== 'title') return;
  stepShadows(state, dt);
  const phase = state.fishing.phase;
  if (phase === 'aim') stepAim(state, dt);
  else if (phase === 'wait' || phase === 'bite') {
    const ev = stepCast(state, dt);
    if (ev === 'bite') sfx.bite();
    if (ev === 'missed') sfx.deny();
  } else if (phase === 'fight' && state.fight) {
    const ev = stepFight(state, dt, reeling);
    if (reeling) {
      reelTickT -= dt;
      if (reelTickT <= 0) { sfx.reelTick(); reelTickT = 0.09; }
    }
    if (ev === 'surge') sfx.splash();
    if (ev === 'caught') {
      sfx.catchJingle(state.fight.species.rarity);
      state.bannerT = 4.5;
      endFight(state);
      spawnShadows(state);
      checkDayEnd();
    } else if (ev === 'snapped') {
      sfx.snap();
      endFight(state);
      spawnShadows(state);
      checkDayEnd();
    } else if (ev === 'escaped') {
      sfx.splash();
      endFight(state);
      spawnShadows(state);
      checkDayEnd();
    }
  }
}

function checkDayEnd() {
  if (state.minutes < DAY_END_MIN || state.fishing.phase !== 'idle') return;
  if (state.day >= SEASON_DAYS) {
    state.over = true;
    state.won = state.gold + holdValue(state) >= GOLD_GOAL;
    state.screen = 'gameover';
  } else {
    state.screen = 'dayend';
  }
  sfx.dayEnd();
}

function contextPress() {
  if (state.screen === 'title') { doAction('start'); return; }
  if (state.screen !== 'fish') return;
  const phase = state.fishing.phase;
  if (phase === 'idle') {
    if (beginAim(state)) sfx.click();
  } else if (phase === 'wait' || phase === 'bite') {
    const ev = pressHook(state);
    if (ev === 'hooked') sfx.hook();
    if (ev === 'scared') sfx.deny();
  } else if (phase === 'fight') {
    reeling = true;
  }
}

function contextRelease() {
  reeling = false;
  if (state.screen !== 'fish') return;
  if (state.fishing.phase === 'aim') {
    releaseCast(state);
    sfx.cast();
    setTimeout(() => sfx.plip(), 260);
  }
}

function onPress(x, y) {
  // Topmost button wins (later registrations draw on top).
  for (let i = UI.buttons.length - 1; i >= 0; i--) {
    const b = UI.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      doAction(b.action);
      return;
    }
  }
  contextPress();
}

function onRelease() {
  contextRelease();
}

function onKey(code, down) {
  if (code === 'Space') {
    if (down) contextPress(); else contextRelease();
  } else if (down && code === 'KeyM') {
    doAction('mute');
  } else if (down && code === 'Digit1') doAction('screen:fish');
  else if (down && code === 'Digit2') doAction('screen:map');
  else if (down && code === 'Digit3') doAction('screen:market');
  else if (down && code === 'Enter') {
    if (state.screen === 'title') doAction('start');
    else if (state.screen === 'dayend') doAction('next-day');
    else if (state.screen === 'gameover') doAction('restart');
  }
}

function doAction(action) {
  const [kind, arg] = action.split(/:(.*)/).filter((s) => s !== '');
  if (kind === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (kind === 'start') {
    state.screen = 'fish';
    state.message = 'Dawn at Coral Garden — read the shadows, hold SPACE to cast!';
    sfx.click();
    return;
  }
  if (kind === 'restart') {
    state = newGame(seed + Math.floor(Math.random() * 100000));
    state.ui = {};
    state.screen = 'fish';
    spawnShadows(state);
    return;
  }
  if (kind === 'next-day') {
    endDay(state);
    spawnShadows(state);
    state.message = 'Day ' + state.day + ' — ' + state.weather.name.toLowerCase() +
      ' skies over the reef.';
    return;
  }
  if (kind === 'screen') {
    if (state.fishing.phase === 'fight') { state.message = 'Land this fish first!'; return; }
    if (state.screen === 'title' || state.screen === 'dayend' || state.screen === 'gameover') return;
    state.screen = arg;
    sfx.click();
    return;
  }
  if (kind === 'cast') { contextPress(); return; }
  if (kind === 'hook') { contextPress(); return; }
  if (kind === 'sell-all') { if (sellAll(state) > 0) sfx.coins(); return; }
  if (kind === 'buy') { if (buyGear(state, arg)) sfx.coins(); else sfx.deny(); return; }
  if (kind === 'buy-bait') { if (buyBait(state)) sfx.coins(); else sfx.deny(); return; }
  if (kind === 'boat') { if (buyBoatUpgrade(state, arg)) sfx.coins(); else sfx.deny(); return; }
  if (kind === 'take') { if (acceptQuest(state, arg)) sfx.click(); else sfx.deny(); return; }
  if (kind === 'deliver') { if (deliverQuest(state, arg)) sfx.coins(); else sfx.deny(); return; }
  if (kind === 'select-spot') { state.ui.spotId = arg; sfx.click(); return; }
  if (kind === 'select-species') { state.ui.speciesId = arg; sfx.click(); return; }
  if (kind === 'travel') {
    const spot = SPOT_BY_ID.get(arg);
    if (!spot || spot.id === state.spotId) return;
    if (state.gold < spot.fee) { state.message = 'Need ' + spot.fee + 'g harbour fee.'; sfx.deny(); return; }
    state.gold -= spot.fee;
    state.spotId = spot.id;
    const mins = state.boat.includes('boat-sail') ? TRAVEL_MINUTES / 2 : TRAVEL_MINUTES;
    advanceClock(state, mins);
    spawnShadows(state);
    state.screen = 'fish';
    state.message = 'Sailed to ' + spot.name + '. ' + spot.note;
    sfx.splash();
    checkDayEnd();
  }
}
