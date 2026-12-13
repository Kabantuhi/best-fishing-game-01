// Screens: title, the fishing scene (boat, shadows, bobber, leaping
// fish on a taut line), floating market, reef chart + almanac,
// day-end summary and game over. All art is canvas-drawn.

import { W, H, HUD_H, FOOTER_H, PALETTE, fmtGold, GOLD_GOAL, SEASON_DAYS, TRAVEL_MINUTES } from './config.js';
import { SPECIES, SPECIES_BY_ID, FAMILY_LIST, speciesOfFamily } from './species-data.js';
import { SPOTS, SPOT_BY_ID } from './spots-data.js';
import { gearOfSlot, BOAT_UPGRADES } from './gear-data.js';
import { QUEST_BY_ID } from './quests-data.js';
import { envOf, holdValue, holdCapacity } from './state.js';
import { gearStats, biteForecast, topSpeciesHere } from './water.js';
import { questProgress, tournamentTable } from './market.js';
import { almanacProgress, almanacByFamily } from './almanac.js';
import { drawFish } from './art-fish.js';
import { drawSky, drawIslands, drawSea, drawBoat, drawSplash, drawMarketStalls, HORIZON } from './art-scene.js';
import {
  UI, panel, text, button, bar, drawTopHud, drawFooter, drawMessage,
  drawTensionMeter, drawCatchLogPanel, drawGearPanel, drawSpotPanel,
  drawQuestTournamentPanel, drawMiniMap,
} from './render-hud.js';

function clickRegion(x, y, w, h, action) {
  UI.buttons.push({ x, y, w, h, action });
}

function wrap(ctx, str, x, y, maxW, size, color, lineH = 18) {
  ctx.font = size + 'px "Trebuchet MS", Verdana, sans-serif';
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, ly, size, color);
      line = word; ly += lineH;
    } else line = test;
  }
  if (line) text(ctx, line, x, ly, size, color);
  return ly + lineH;
}

// ---------- shared scene ----------
export function shadowPos(s) {
  return { x: 296 + ((s.x - 0.3) / 0.69) * 706, y: 356 + s.y * 188 };
}

export function drawScene(ctx, state) {
  const env = envOf(state);
  const t = state.animT;
  drawSky(ctx, env, t);
  drawIslands(ctx, env);
  drawSea(ctx, env, t);

  // Readable shadow fish under the surface.
  const sonar = state.boat.includes('boat-sonar');
  for (const s of state.shadows) {
    const p = shadowPos(s);
    drawFish(ctx, s.species, p.x, p.y, 58 * s.size, s.dir,
      { silhouette: true, wag: s.wobble, alpha: 0.85 });
    if (s.species.rarity >= 2) {
      ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
      const label = s.species.name + (sonar ? ' · ~' + Math.round(s.species.kgMax) + 'kg' : '');
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(8,30,42,0.72)';
      const lx = Math.min(1002 - w, Math.max(278, p.x - w / 2));
      ctx.beginPath(); ctx.roundRect(lx, p.y + 16 * s.size, w, 17, 8); ctx.fill();
      text(ctx, label, lx + w / 2, p.y + 16 * s.size + 9, 11, s.species.rarityColor, 'center', true);
    }
  }

  const f = state.fight;
  const bend = f ? Math.min(1, f.tension / 95) : state.fishing.phase === 'aim' ? 0.25 : 0.08;
  const tip = drawBoat(ctx, 452, 486, 1.12, env, bend, t, state.boat.includes('boat-lamp'));

  // Bobber + line while waiting / biting.
  const fb = state.fishing;
  if ((fb.phase === 'wait' || fb.phase === 'bite') && fb.bobber) {
    const bx = 296 + ((fb.bobber.x - 0.3) / 0.69) * 706;
    const by = 498 - fb.bobber.depth01 * 66 + Math.sin(t * 3) * 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 46, bx, by);
    ctx.stroke();
    drawSplash(ctx, bx, by + 4, 26, t, 'rgba(240,250,255,0.55)');
    ctx.fillStyle = '#ff5252';
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(bx, by - 3, 4.5, 0, 6.29); ctx.fill();
    if (fb.phase === 'bite') {
      const pulse = 1 + Math.sin(t * 14) * 0.15;
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath(); ctx.arc(bx, by - 46, 21 * pulse, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, '!', bx, by - 44, 30, '#fff', 'center', true);
      drawSplash(ctx, bx, by + 4, 52, t * 2);
    }
  }

  // The hooked fish: taut line, leap, spray.
  if (f) {
    const frac = Math.min(1, f.distance / Math.max(1, f.startDistance));
    const fx = 686 + frac * 226;
    const surfaceY = 478;
    const fy = surfaceY - 16 - f.leap * 168;
    const size = Math.min(192, 74 + f.kg * 7.5);
    if (f.leap > 0.12) drawSplash(ctx, fx, surfaceY + 8, size * 0.55, t * 1.6);
    else drawSplash(ctx, fx, surfaceY + 6, size * 0.34, t);
    const mouthX = fx - size * f.species.shape.len * 0.52;
    const sag = (1 - Math.min(1, f.tension / 100)) * 54;
    ctx.strokeStyle = f.tension >= gearStats(state).lineStrength ? '#ff8a80' : 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + fy) / 2 + sag, mouthX, fy);
    ctx.stroke();
    drawFish(ctx, f.species, fx, fy, size, -1,
      { wag: t * 11, tilt: -0.38 * f.leap + (f.surging > 0 ? -0.14 : 0.1) });
    // Name plate over the fish.
    ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
    const label = f.species.name + ' · ' + f.kg.toFixed(1) + ' kg · ' + f.species.rarityName;
    const w = ctx.measureText(label).width + 26;
    ctx.fillStyle = 'rgba(8,30,42,0.88)';
    ctx.strokeStyle = f.species.rarityColor;
    ctx.lineWidth = 2;
    const px = Math.min(1004 - w, Math.max(280, fx - w / 2));
    ctx.beginPath(); ctx.roundRect(px, fy - size * 0.52 - 44, w, 32, 9); ctx.fill(); ctx.stroke();
    text(ctx, label, px + w / 2, fy - size * 0.52 - 27, 17, f.species.rarityColor, 'center', true);
  }
  return tip;
}

function drawCatchBanner(ctx, state) {
  const c = state.lastCatch;
  if (!c || !(state.bannerT > 0)) return;
  const sp = SPECIES_BY_ID.get(c.speciesId);
  const w = 560, x = (W - w) / 2, y = HUD_H + 12;
  panel(ctx, x, y, w, 104, null);
  ctx.strokeStyle = sp.rarityColor; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, 104, 10); ctx.stroke();
  drawFish(ctx, sp, x + 96, y + 54, 128, 1, { wag: state.animT * 6 });
  text(ctx, 'LANDED! ' + c.name, x + 196, y + 30, 24, sp.rarityColor, 'left', true);
  text(ctx, c.kg.toFixed(1) + ' kg · ' + sp.rarityName + ' · worth ' + fmtGold(c.value) + ' gold',
    x + 196, y + 60, 17, PALETTE.paper, 'left', true);
  text(ctx, 'Hold ' + state.hold.length + '/' + holdCapacity(state) +
    ' · sell at the MARKET before day ' + SEASON_DAYS, x + 196, y + 84, 13.5, '#9fd4dd');
}

// ---------- fishing screen ----------
export function drawFishScreen(ctx, state) {
  drawScene(ctx, state);
  drawTopHud(ctx, state);
  drawCatchLogPanel(ctx, state, 10, 62, 258);
  drawGearPanel(ctx, state, 10, 352, 258);
  drawSpotPanel(ctx, state, 1012, 62, 258);
  drawQuestTournamentPanel(ctx, state, 1012, 388, 258);

  // Controls, bottom-left.
  panel(ctx, 10, 530, 258, 146, 'CONTROLS');
  const phase = state.fishing.phase;
  if (phase === 'idle') {
    button(ctx, 22, 562, 234, 44, '🎣 CAST (hold SPACE)', 'cast', { primary: true, size: 17 });
    text(ctx, 'Release at the power you want —', 22, 624, 13, '#cfe8f2');
    text(ctx, 'farther = deeper = rarer fish.', 22, 642, 13, '#cfe8f2');
    text(ctx, 'Read the shadows before you cast!', 22, 660, 13, '#ffd76e', 'left', true);
  } else if (phase === 'aim') {
    text(ctx, 'Release SPACE / mouse to cast!', 22, 578, 15, '#ffd76e', 'left', true);
    text(ctx, 'Green zone = sweet depth.', 22, 604, 13.5, '#cfe8f2');
  } else if (phase === 'wait') {
    text(ctx, 'Watch the bobber…', 22, 578, 15, PALETTE.paper, 'left', true);
    text(ctx, 'Do NOT press yet — early yank', 22, 604, 13.5, '#cfe8f2');
    text(ctx, 'scares the fish away.', 22, 622, 13.5, '#cfe8f2');
  } else if (phase === 'bite') {
    button(ctx, 22, 562, 234, 48, '⚡ HOOK IT!', 'hook', { primary: true, size: 20 });
    text(ctx, 'Press SPACE the instant it bites!', 22, 632, 13.5, '#ffd76e', 'left', true);
  } else if (phase === 'fight') {
    text(ctx, 'HOLD SPACE / mouse to reel.', 22, 578, 14.5, PALETTE.paper, 'left', true);
    text(ctx, 'Release on SURGE or the line', 22, 602, 13.5, '#cfe8f2');
    text(ctx, 'snaps in the red. Tire it out', 22, 620, 13.5, '#cfe8f2');
    text(ctx, 'in the green zone.', 22, 638, 13.5, '#cfe8f2');
    text(ctx, 'Bait ×' + state.baitCount + ' · sell at MARKET [3]', 22, 662, 12.5, '#9fd4dd');
  }

  // Centre-bottom: power meter / tension meter / prompt.
  if (phase === 'aim') {
    const x = 400, y = 596, w = 480;
    panel(ctx, x - 12, y - 36, w + 24, 84, null);
    text(ctx, 'CAST POWER', x, y - 19, 15, PALETTE.gold, 'left', true);
    const gs = gearStats(state);
    text(ctx, Math.round(state.fishing.power * gs.castRangeM) + 'm / ' + gs.castRangeM + 'm',
      x + w, y - 19, 15, PALETTE.paper, 'right', true);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#5db9e8'); grad.addColorStop(0.55, '#7fe08a');
    grad.addColorStop(0.82, '#ffb340'); grad.addColorStop(1, '#ff7a59');
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 22, 6); ctx.fill();
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(x, y, w * state.fishing.power, 22, 6); ctx.fill();
    text(ctx, 'shallow · common', x, y + 36, 12, '#9fd4dd');
    text(ctx, 'deep · rare', x + w, y + 36, 12, '#ffb340', 'right', true);
  } else if (phase === 'fight' && state.fight) {
    drawTensionMeter(ctx, state, 400, 582, 480);
  }
  drawCatchBanner(ctx, state);
  drawMessage(ctx, state);
  drawFooter(ctx);
}

// ---------- market screen ----------
export function drawMarketScreen(ctx, state) {
  const env = envOf(state);
  drawSky(ctx, env, state.animT);
  drawSea(ctx, env, state.animT);
  drawMarketStalls(ctx, 66, state.animT);
  drawTopHud(ctx, state);

  // Price board.
  panel(ctx, 10, 206, 392, 470, 'PRICE BOARD · DAY ' + state.day);
  text(ctx, 'gold per kg today', 390, 222, 12, '#9db4bc', 'right');
  FAMILY_LIST.forEach((fam, i) => {
    const y = 248 + i * 35;
    const mult = state.prices[fam.id] || 1;
    const avg = Math.round(speciesOfFamily(fam.id)
      .reduce((s, sp) => s + sp.pricePerKg, 0) / 8);
    const rep = speciesOfFamily(fam.id)[2 + (i % 4)];
    drawFish(ctx, rep, 54, y, 46 / Math.max(1, rep.shape.len * 0.8), 1, {});
    text(ctx, fam.name, 92, y, 15.5, PALETTE.paper, 'left', true);
    text(ctx, Math.round(avg * mult) + 'g/kg', 268, y, 15, PALETTE.gold, 'right', true);
    text(ctx, (mult >= 1 ? '▲ ' : '▼ ') + 'x' + mult.toFixed(2), 390, y, 14,
      mult >= 1.15 ? PALETTE.good : mult <= 0.85 ? PALETTE.bad : '#cfe8f2', 'right', true);
    if (i < 11) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.moveTo(22, y + 17); ctx.lineTo(390, y + 17); ctx.stroke();
    }
  });

  // Logbook + hold.
  panel(ctx, 412, 206, 430, 470, 'LOGBOOK · WHAT THE DAY IS WORTH');
  const caughtToday = state.catchLog.filter((c) => c.day === state.day);
  text(ctx, 'Caught today: ' + caughtToday.length + ' fish · hold value ' +
    fmtGold(holdValue(state)) + 'g', 424, 248, 15, '#a8e6b0', 'left', true);
  text(ctx, 'Season: ' + state.totalCaught + ' landed · ' + fmtGold(state.totalEarned) +
    'g earned · ' + state.questsDone + ' orders done', 424, 272, 13.5, '#cfe8f2');
  const table = tournamentTable(state);
  const rank = table.findIndex((r) => r.you) + 1;
  text(ctx, 'Tournament best: ' + state.tournament.playerBestKg.toFixed(1) + ' kg ' +
    (state.tournament.playerBestName || '') + ' — rank #' + rank + '/8', 424, 294, 13.5, '#ffd76e');
  ctx.strokeStyle = 'rgba(255,201,77,0.35)';
  ctx.beginPath(); ctx.moveTo(424, 308); ctx.lineTo(830, 308); ctx.stroke();
  if (!state.hold.length) {
    text(ctx, 'Hold is empty — go catch something!', 424, 336, 15, '#9db4bc');
  }
  state.hold.slice(0, 8).forEach((c, i) => {
    const y = 330 + i * 30;
    const csp = SPECIES_BY_ID.get(c.speciesId);
    drawFish(ctx, csp, 456, y, 44 / Math.max(1, csp.shape.len * 0.8), 1, {});
    text(ctx, c.name, 492, y, 14.5,
      ['#d7e3e8', '#a8e6b0', '#8fd0f2', '#d3aef2', '#ffb340'][c.rarity], 'left', c.rarity >= 2);
    text(ctx, c.kg.toFixed(1) + 'kg', 716, y, 14, PALETTE.paper, 'right');
    text(ctx, fmtGold(c.value) + 'g', 830, y, 14.5, PALETTE.gold, 'right', true);
  });
  if (state.hold.length > 8) {
    text(ctx, '+ ' + (state.hold.length - 8) + ' more in the hold…', 424, 330 + 8 * 30, 13, '#9db4bc');
  }
  button(ctx, 424, 606, 406, 52,
    'SELL WHOLE HOLD · ' + fmtGold(holdValue(state)) + ' GOLD', 'sell-all',
    { primary: true, size: 18, disabled: !state.hold.length });

  // Shop + orders.
  panel(ctx, 852, 206, 418, 282, 'GEAR SHOP · 36 ITEMS');
  const slots = [['rod', 'Rod'], ['reel', 'Reel'], ['line', 'Line'], ['lure', 'Lure'], ['bait', 'Bait']];
  slots.forEach(([slot, label], i) => {
    const y = 248 + i * 40;
    const items = gearOfSlot(slot);
    const owned = items.filter((g) => state.ownedGear.includes(g.id));
    const next = items.find((g) => !state.ownedGear.includes(g.id));
    const current = owned[owned.length - 1];
    text(ctx, label, 864, y, 14, '#9fd4dd', 'left', true);
    if (next) {
      text(ctx, next.name, 916, y - 8, 14.5, PALETTE.paper, 'left', true);
      text(ctx, next.blurb, 916, y + 10, 11.5, '#9db4bc');
      button(ctx, 1168, y - 15, 92, 32, fmtGold(next.price) + 'g', 'buy:' + next.id,
        { size: 13.5, disabled: state.gold < next.price });
    } else {
      text(ctx, current.name + ' — MAX', 916, y, 14.5, PALETTE.gold, 'left', true);
    }
  });
  button(ctx, 864, 448, 190, 32, 'BUY 10 BAIT', 'buy-bait', { size: 13.5 });
  text(ctx, 'bait ×' + state.baitCount, 1066, 464, 13.5, PALETTE.paper);

  panel(ctx, 852, 498, 418, 178, 'BUYERS\' ORDERS · 30 IN SEASON');
  let oy = 540;
  for (const qa of state.questsActive.slice(0, 2)) {
    const q = QUEST_BY_ID.get(qa.questId);
    const prog = Math.min(questProgress(state, q), q.need);
    text(ctx, '★ ' + q.title, 864, oy, 13.5, PALETTE.paper, 'left', true);
    button(ctx, 1168, oy - 14, 92, 30, 'DELIVER', 'deliver:' + q.id,
      { size: 12.5, disabled: prog < q.need });
    text(ctx, q.buyer + ' · ' + prog + '/' + q.need + ' · ' + fmtGold(q.reward) + 'g',
      864, oy + 18, 12, prog >= q.need ? PALETTE.good : '#ffd76e');
    oy += 44;
  }
  for (const qid of state.questBoard.slice(0, state.questsActive.length ? 1 : 2)) {
    const q = QUEST_BY_ID.get(qid);
    text(ctx, q.title, 864, oy, 13.5, '#cfe8f2', 'left', true);
    button(ctx, 1168, oy - 14, 92, 30, 'TAKE', 'take:' + q.id,
      { size: 12.5, disabled: state.questsActive.length >= 3 });
    text(ctx, q.buyer + ' · pays ' + fmtGold(q.reward) + 'g · ' + q.days + ' days',
      864, oy + 18, 12, '#9db4bc');
    oy += 44;
  }
  // Boat upgrades strip.
  const unowned = BOAT_UPGRADES.filter((b) => !state.boat.includes(b.id));
  if (unowned.length) {
    const b = unowned[0];
    text(ctx, 'Boat: ' + b.name, 424, 586, 13, '#9fd4dd', 'left', true);
    button(ctx, 692, 572, 138, 28, 'UPGRADE ' + fmtGold(b.price) + 'g', 'boat:' + b.id,
      { size: 12, disabled: state.gold < b.price });
  } else {
    text(ctx, 'Boat fully upgraded (' + BOAT_UPGRADES.length + '/' + BOAT_UPGRADES.length + ')',
      424, 586, 12.5, PALETTE.gold);
  }
  drawMessage(ctx, state, 166);
  drawFooter(ctx);
}

// ---------- map + almanac ----------
export function drawMapScreen(ctx, state) {
  const env = envOf(state);
  drawSky(ctx, env, state.animT);
  drawSea(ctx, env, state.animT);
  drawTopHud(ctx, state);
  const ui = state.ui || (state.ui = {});
  const selected = SPOT_BY_ID.get(ui.spotId || state.spotId);

  panel(ctx, 10, 62, 604, 614, 'REEF CHART · 12 SPOTS');
  const cx = 26, cy = 104, cw = 572, ch = 392;
  ctx.fillStyle = 'rgba(13,77,102,0.92)';
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill(); ctx.stroke();
  // Depth shading rings + islands.
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = 'rgba(143,216,232,' + (0.16 - i * 0.025) + ')';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(cx + cw * 0.55, cy + ch * 0.5, 90 + i * 62, 60 + i * 44, 0.2, 0, 6.29);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(232,200,122,0.9)';
  for (const [ix, iy, r] of [[0.18, 0.4, 34], [0.5, 0.68, 42], [0.8, 0.34, 30], [0.38, 0.16, 22], [0.66, 0.86, 26]]) {
    ctx.beginPath(); ctx.ellipse(cx + ix * cw, cy + iy * ch, r, r * 0.55, 0.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(61,139,95,0.9)';
    ctx.beginPath(); ctx.ellipse(cx + ix * cw, cy + iy * ch - 3, r * 0.7, r * 0.36, 0.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(232,200,122,0.9)';
  }
  // Routes.
  ctx.strokeStyle = 'rgba(255,233,168,0.4)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 5]);
  for (let i = 0; i < SPOTS.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + SPOTS[i].x * cw, cy + SPOTS[i].y * ch);
    ctx.lineTo(cx + SPOTS[i + 1].x * cw, cy + SPOTS[i + 1].y * ch);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const spot of SPOTS) {
    const sx = cx + spot.x * cw, sy = cy + spot.y * ch;
    const here = spot.id === state.spotId;
    const sel = spot.id === selected.id;
    ctx.fillStyle = here ? PALETTE.coral : sel ? PALETTE.gold : '#fff3d0';
    ctx.strokeStyle = '#10222e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, here || sel ? 10 : 7, 0, 6.29); ctx.fill(); ctx.stroke();
    if (sel) {
      ctx.strokeStyle = 'rgba(255,201,77,0.85)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(sx, sy, 16 + Math.sin(state.animT * 4) * 2, 0, 6.29); ctx.stroke();
    }
    ctx.font = 'bold 12.5px "Trebuchet MS", Verdana, sans-serif';
    const label = spot.name + (here ? ' ⚓' : '');
    const w = ctx.measureText(label).width + 12;
    const lx = Math.min(cx + cw - w - 4, Math.max(cx + 4, sx - w / 2));
    ctx.fillStyle = 'rgba(8,30,42,0.78)';
    ctx.beginPath(); ctx.roundRect(lx, sy + 13, w, 19, 6); ctx.fill();
    text(ctx, label, lx + w / 2, sy + 23, 12.5, here ? '#ffb59d' : '#fff3d0', 'center', true);
    clickRegion(sx - 26, sy - 26, 52, 62, 'select-spot:' + spot.id);
  }
  // Selected spot detail.
  const fc = biteForecast(state);
  text(ctx, selected.name + ' · ' + selected.type + ' · depth ' +
    Math.round(selected.depth * 30) + 'm · fee ' + selected.fee + 'g',
    26, 522, 17, PALETTE.gold, 'left', true);
  wrap(ctx, selected.note, 26, 546, 380, 13.5, '#cfe8f2', 18);
  text(ctx, 'Bite now: ' + fc.label + ' x' + fc.mult, 26, 592, 14,
    fc.mult >= 1.1 ? PALETTE.good : PALETTE.warn, 'left', true);
  topSpeciesHere(state, selected).forEach((sp, i) => {
    drawFish(ctx, sp, 50 + i * 132, 626, Math.max(32, 42 / Math.max(1, sp.shape.len * 0.8)), 1, {});
    text(ctx, sp.name, 82 + i * 132, 626, 11.5, sp.rarityColor, 'left', sp.rarity >= 2);
  });
  const travelMin = state.boat.includes('boat-sail') ? TRAVEL_MINUTES / 2 : TRAVEL_MINUTES;
  button(ctx, 424, 536, 174, 52,
    selected.id === state.spotId ? '⚓ YOU ARE HERE' : 'SAIL HERE · ' + travelMin + 'min',
    'travel:' + selected.id,
    { primary: selected.id !== state.spotId, size: 15,
      disabled: selected.id === state.spotId || state.gold < selected.fee });
  drawMiniMap(ctx, state, 438, 598, 160, 62);

  // Almanac.
  panel(ctx, 624, 62, 646, 614, 'SPECIES ALMANAC · 96 FISH');
  const prog = almanacProgress(state);
  text(ctx, prog.found + '/' + prog.total + ' discovered (' + prog.pct + '%)',
    1258, 78, 15, PALETTE.gold, 'right', true);
  bar(ctx, 636, 94, 622, 10, prog.found / prog.total, PALETTE.gold);
  const rows = almanacByFamily(state);
  const gx = 724, gy = 114, cellW = 66, cellH = 39;
  rows.forEach((row, r) => {
    text(ctx, row[0].species.familyName, 716, gy + r * cellH + cellH / 2, 12.5,
      '#9fd4dd', 'right', true);
    row.forEach((cell, c) => {
      const x = gx + c * cellW, y = gy + r * cellH;
      const found = !!cell.entry;
      ctx.fillStyle = found ? 'rgba(27,127,140,0.55)' : 'rgba(10,34,46,0.75)';
      ctx.strokeStyle = found ? cell.species.rarityColor : 'rgba(120,150,160,0.35)';
      ctx.lineWidth = found && cell.species.rarity >= 3 ? 2.2 : 1.2;
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, cellW - 4, cellH - 4, 6); ctx.fill(); ctx.stroke();
      drawFish(ctx, cell.species, x + cellW / 2, y + cellH / 2 - 2, 44 / Math.max(1, cell.species.shape.len * 0.85), 1,
        found ? {} : { silhouette: true, alpha: 0.55 });
      ctx.fillStyle = cell.species.rarityColor;
      ctx.beginPath(); ctx.arc(x + 9, y + 9, 3.4, 0, 6.29); ctx.fill();
      if (found) {
        text(ctx, '×' + cell.entry.count, x + cellW - 7, y + cellH - 9, 10.5,
          '#fff3d0', 'right', true);
      }
      clickRegion(x, y, cellW, cellH, 'select-species:' + cell.species.id);
    });
  });
  const selSp = ui.speciesId ? SPECIES_BY_ID.get(ui.speciesId) : null;
  const dy = gy + 12 * cellH + 16;
  if (selSp) {
    const entry = state.almanac[selSp.id];
    drawFish(ctx, selSp, 702, dy + 22, 92 / Math.max(1, selSp.shape.len * 0.8), 1, entry ? {} : { silhouette: true });
    text(ctx, selSp.name + ' · ' + selSp.rarityName, 752, dy + 8, 17,
      selSp.rarityColor, 'left', true);
    text(ctx, entry
      ? 'Caught ×' + entry.count + ' · best ' + entry.bestKg.toFixed(1) + ' kg · ' +
        selSp.pricePerKg + 'g/kg · lives: ' + selSp.habitat.join(', ') +
        ' · loves ' + selSp.phasePref
      : 'Not caught yet · ' + selSp.pricePerKg + 'g/kg · lives: ' +
        selSp.habitat.join(', ') + ' · loves ' + selSp.phasePref + ' · up to ' +
        selSp.kgMax.toFixed(1) + ' kg',
      752, dy + 34, 13.5, '#cfe8f2');
  } else {
    text(ctx, 'Click any fish for its page. Gold dots = legendary — one per family!',
      636, dy + 22, 14, '#9db4bc');
  }
  drawFooter(ctx);
}

// ---------- title / day end / game over ----------
export function drawTitle(ctx, state) {
  const env = envOf(state);
  drawSky(ctx, env, state.animT);
  drawIslands(ctx, env);
  drawSea(ctx, env, state.animT);
  for (const s of state.shadows) {
    const p = shadowPos(s);
    drawFish(ctx, s.species, p.x, p.y, 58 * s.size, s.dir, { silhouette: true, wag: s.wobble });
  }
  const tip = drawBoat(ctx, 430, 500, 1.18, env, 0.72, state.animT, false);
  const legend = SPECIES.find((s) => s.id === 'arowana-7');
  const fx = 880, fy = 392 + Math.sin(state.animT * 1.8) * 10;
  drawSplash(ctx, fx, 492, 120, state.animT * 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + fy) / 2 - 30, fx - 92, fy);
  ctx.stroke();
  drawFish(ctx, legend, fx, fy, 205, -1, { wag: state.animT * 9, tilt: -0.42 });

  ctx.textAlign = 'center';
  ctx.font = 'bold 74px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(8,30,42,0.55)';
  ctx.fillText('DAWN REEF HARVEST', W / 2 + 3, 112 + 3);
  const grad = ctx.createLinearGradient(0, 60, 0, 130);
  grad.addColorStop(0, '#fff3c4'); grad.addColorStop(1, '#ffb340');
  ctx.fillStyle = grad;
  ctx.fillText('DAWN REEF HARVEST', W / 2, 112);
  text(ctx, 'Read the shadows. Hook the bite. Ride the tension. Feed the floating market.',
    W / 2, 150, 19, '#fff7e0', 'center', true);
  text(ctx, '14 days to earn ' + fmtGold(GOLD_GOAL) + ' gold — 96 species, 12 spots, ' +
    'one legendary per family.', W / 2, 178, 16, '#d8f2f8', 'center', true);

  panel(ctx, 56, 392, 348, 252, 'HOW TO FISH');
  const lines = [
    '1. Read shadow fish + bite forecast.',
    '2. Hold SPACE to aim, release to cast —',
    '    farther = deeper = rarer.',
    '3. Press SPACE the instant it bites!',
    '4. Hold to reel in the GREEN zone;',
    '    release on SURGE or line snaps.',
    '5. Sell at market, fill buyers\' orders,',
    '    upgrade gear, win the tournament.',
  ];
  lines.forEach((l, i) => text(ctx, l, 72, 432 + i * 25, 15, '#e8f4f8'));
  button(ctx, 472, 596, 336, 58, '🎣 START FISHING', 'start', { primary: true, size: 22 });
  text(ctx, 'Mouse + keyboard · sound on ♪ · fully offline', W / 2, 672, 13, '#cfe8f2', 'center');
  drawFooter(ctx);
}

export function drawDayEnd(ctx, state) {
  const env = envOf(state);
  drawSky(ctx, env, state.animT);
  drawIslands(ctx, env);
  drawSea(ctx, env, state.animT);
  drawBoat(ctx, 452, 500, 1.1, env, 0.05, state.animT, true);
  drawTopHud(ctx, state);
  const caughtToday = state.catchLog.filter((c) => c.day === state.day);
  const table = tournamentTable(state);
  const rank = table.findIndex((r) => r.you) + 1;
  panel(ctx, 340, 120, 600, 430, 'DAY ' + state.day + ' — MARKET CLOSED');
  text(ctx, 'Fish landed today: ' + caughtToday.length, 380, 176, 18, PALETTE.paper, 'left', true);
  text(ctx, 'Hold value (sell tomorrow): ' + fmtGold(holdValue(state)) + 'g', 380, 208, 16, '#a8e6b0');
  text(ctx, 'Gold: ' + fmtGold(state.gold) + ' / ' + fmtGold(GOLD_GOAL) +
    ' · ' + (SEASON_DAYS - state.day) + ' days left', 380, 238, 16, PALETTE.gold, 'left', true);
  bar(ctx, 380, 258, 520, 14, state.gold / GOLD_GOAL, PALETTE.gold);
  text(ctx, 'Tournament: rank #' + rank + '/8 · best ' +
    state.tournament.playerBestKg.toFixed(1) + ' kg ' + state.tournament.playerBestName,
    380, 296, 15.5, '#ffd76e');
  table.slice(0, 4).forEach((r, i) => {
    text(ctx, (i + 1) + '. ' + r.name, 380, 328 + i * 24, 14.5,
      r.you ? PALETTE.gold : '#cfe8f2', 'left', r.you);
    text(ctx, r.bestKg.toFixed(1) + ' kg', 900, 328 + i * 24, 14.5, PALETTE.paper, 'right', r.you);
  });
  const prog = almanacProgress(state);
  text(ctx, 'Almanac: ' + prog.found + '/96 species · orders done: ' + state.questsDone,
    380, 440, 15, '#9fd4dd');
  button(ctx, 470, 472, 340, 54, '☀ START DAY ' + (state.day + 1), 'next-day',
    { primary: true, size: 20 });
  drawFooter(ctx);
}

export function drawGameOver(ctx, state) {
  const env = envOf(state);
  drawSky(ctx, env, state.animT);
  drawIslands(ctx, env);
  drawSea(ctx, env, state.animT);
  drawBoat(ctx, 452, 500, 1.1, env, 0.3, state.animT, true);
  panel(ctx, 320, 110, 640, 460, null);
  text(ctx, state.won ? '🏆 REEF LEGEND!' : 'SEASON OVER', W / 2, 168, 44,
    state.won ? PALETTE.gold : PALETTE.paper, 'center', true);
  text(ctx, state.won
    ? 'You earned ' + fmtGold(state.gold) + ' gold — the floating market tells your story.'
    : 'You finished with ' + fmtGold(state.gold) + ' of ' + fmtGold(GOLD_GOAL) + ' gold.',
    W / 2, 212, 16.5, '#e8f4f8', 'center');
  const prog = almanacProgress(state);
  const stats = [
    ['Fish landed', state.totalCaught],
    ['Gold earned', fmtGold(state.totalEarned)],
    ['Species discovered', prog.found + ' / 96'],
    ['Orders delivered', state.questsDone],
    ['Lines snapped', state.stats.snapped],
    ['Casts made', state.stats.casts],
  ];
  stats.forEach(([k, v], i) => {
    text(ctx, k, 440, 262 + i * 34, 16, '#9fd4dd');
    text(ctx, String(v), 840, 262 + i * 34, 16, PALETTE.paper, 'right', true);
  });
  button(ctx, 470, 484, 340, 54, '🎣 FISH ANOTHER SEASON', 'restart',
    { primary: true, size: 19 });
  drawFooter(ctx);
}
