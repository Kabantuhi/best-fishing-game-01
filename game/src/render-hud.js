// HUD rendering: top status bar, scale footer, panels, buttons,
// tension meter, catch log, mini-map and forecast/quest panels.
// Panels dock to the edges so the water stays clear in the middle.

import { W, H, HUD_H, FOOTER_H, PALETTE, fmtClock, fmtGold, GOLD_GOAL, SEASON_DAYS } from './config.js';
import { SPOTS, SPOT_BY_ID } from './spots-data.js';
import { envOf, holdCapacity, holdValue, scaleFooter } from './state.js';
import { biteForecast, topSpeciesHere, gearStats } from './water.js';
import { tournamentTable, questProgress } from './market.js';
import { QUEST_BY_ID } from './quests-data.js';
import { drawFish } from './art-fish.js';

export const UI = { buttons: [] };
export function beginFrame() { UI.buttons.length = 0; }

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill(); ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 12, y + 16);
    ctx.strokeStyle = 'rgba(255,201,77,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 10, y + 28); ctx.lineTo(x + w - 10, y + 28); ctx.stroke();
  }
}

export function text(ctx, str, x, y, size = 14, color = PALETTE.paper, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function button(ctx, x, y, w, h, label, action, opts = {}) {
  const disabled = opts.disabled;
  ctx.fillStyle = disabled ? 'rgba(70,90,100,0.85)'
    : opts.primary ? '#c94f38' : opts.active ? '#1b7f8c' : 'rgba(18,64,84,0.95)';
  ctx.strokeStyle = opts.primary ? '#ffb59d' : '#3f96a8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 15,
    disabled ? '#9db4bc' : '#fff7e0', 'center', true);
  if (!disabled) UI.buttons.push({ x, y, w, h, action });
}

export function bar(ctx, x, y, w, h, frac, color, bg = 'rgba(255,255,255,0.16)') {
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fill();
  }
}

export function drawTopHud(ctx, state) {
  const env = envOf(state);
  ctx.fillStyle = 'rgba(8,30,42,0.94)';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = PALETTE.coral;
  ctx.fillRect(0, HUD_H - 3, W, 3);
  text(ctx, 'DAWN REEF HARVEST', 14, 17, 19, PALETTE.gold, 'left', true);
  text(ctx, 'floating-market reef fishery', 14, 38, 11.5, '#9fd4dd');
  const seg = [
    ['DAY ' + state.day + '/' + SEASON_DAYS, PALETTE.paper],
    [fmtClock(state.minutes) + ' ' + env.phase.name, '#ffd76e'],
    [env.tide.name, '#8fd8e8'],
    [env.weather.icon + ' ' + env.weather.name, '#cfe8f2'],
    [env.moon.icon + ' ' + env.moon.name, '#d8dcff'],
  ];
  let x = 252;
  for (const [s, c] of seg) {
    text(ctx, s, x, 17, 15.5, c, 'left', true);
    x += ctx.measureText(s).width + 20;
  }
  text(ctx, 'GOLD ' + fmtGold(state.gold) + ' / ' + fmtGold(GOLD_GOAL), 252, 38, 14, PALETTE.gold, 'left', true);
  bar(ctx, 462, 32, 168, 11, state.gold / GOLD_GOAL, PALETTE.gold);
  text(ctx, 'CAUGHT ' + state.totalCaught, 644, 38, 14, PALETTE.paper, 'left', true);
  text(ctx, 'HOLD ' + state.hold.length + '/' + holdCapacity(state) +
    ' · ' + fmtGold(holdValue(state)) + 'g', 754, 38, 13.5, '#a8e6b0', 'left', true);
  // Screen nav.
  const nav = [['FISH', 'screen:fish'], ['MAP+ALMANAC', 'screen:map'], ['MARKET', 'screen:market']];
  nav.forEach(([label, action], i) => {
    const active = state.screen === action.split(':')[1];
    button(ctx, 928 + i * 104, 8, 98, 36, label, action, { active, size: i === 1 ? 11.5 : 13.5 });
  });
  button(ctx, 1242, 8, 32, 36, state.muted ? '✕' : '♪', 'mute', { size: 16 });
}

export function drawFooter(ctx) {
  ctx.fillStyle = 'rgba(8,30,42,0.96)';
  ctx.fillRect(0, H - FOOTER_H, W, FOOTER_H);
  ctx.fillStyle = PALETTE.teal;
  ctx.fillRect(0, H - FOOTER_H, W, 2);
  text(ctx, scaleFooter(), W / 2, H - FOOTER_H / 2 + 1, 16.5, '#ffe9a8', 'center', true);
}

export function drawMessage(ctx, state, yOverride) {
  if (!state.message) return;
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  const w = Math.min(760, ctx.measureText(state.message).width + 36);
  const x = (W - w) / 2, y = yOverride !== undefined ? yOverride : H - FOOTER_H - 44;
  ctx.fillStyle = 'rgba(8,30,42,0.88)';
  ctx.strokeStyle = 'rgba(255,201,77,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, 32, 9); ctx.fill(); ctx.stroke();
  text(ctx, state.message, W / 2, y + 17, 16, '#fff3d0', 'center', true);
}

// The tension meter: green safe zone, amber, red snap zone marked at
// the equipped line's strength. The heart of the fight, always big.
export function drawTensionMeter(ctx, state, x, y, w) {
  const f = state.fight;
  const gs = gearStats(state);
  panel(ctx, x - 12, y - 34, w + 24, 92, null);
  text(ctx, 'LINE TENSION', x, y - 18, 15, PALETTE.gold, 'left', true);
  text(ctx, Math.round(f.tension) + ' / ' + gs.lineStrength + ' snap',
    x + w, y - 18, 15, f.tension >= gs.lineStrength ? PALETTE.bad : PALETTE.paper, 'right', true);
  const h = 22;
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#3fae5a');
  grad.addColorStop(Math.min(0.95, gs.lineStrength / 115 * 0.82), '#7fe08a');
  grad.addColorStop(Math.min(0.97, gs.lineStrength / 115), '#ffb340');
  grad.addColorStop(1, '#ff5252');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w * Math.min(1, f.tension / 115), h);
  ctx.restore();
  // Snap marker.
  const snapX = x + w * (gs.lineStrength / 115);
  ctx.fillStyle = '#fff';
  ctx.fillRect(snapX - 1.5, y - 4, 3, h + 8);
  text(ctx, 'SNAP', snapX - 6, y + h + 12, 11, PALETTE.bad, 'right', true);
  // Stamina + distance under the meter.
  text(ctx, 'FISH STAMINA', x, y + h + 26, 12, '#9fd4dd', 'left', true);
  bar(ctx, x + 104, y + h + 20, w * 0.28, 11, f.stamina / 100,
    f.stamina <= 0 ? '#8fa3ad' : '#5db9e8');
  text(ctx, f.stamina <= 0 ? 'TIRED!' : Math.round(f.stamina) + '%',
    x + 112 + w * 0.28, y + h + 26, 12.5, PALETTE.paper, 'left', true);
  text(ctx, 'DISTANCE ' + Math.max(0, f.distance).toFixed(0) + 'm', x + w, y + h + 26, 13.5,
    PALETTE.paper, 'right', true);
  if (f.surging > 0) {
    text(ctx, '⚠ SURGE — EASE OFF!', x + w / 2, y - 18, 17, PALETTE.bad, 'center', true);
  }
}

export function drawCatchLogPanel(ctx, state, x, y, w) {
  const rows = state.catchLog.slice(0, 7);
  panel(ctx, x, y, w, 64 + rows.length * 30, 'CATCH LOG · ' + state.totalCaught + ' LANDED');
  if (!rows.length) {
    text(ctx, 'No fish yet — cast!', x + 12, y + 52, 14, '#9db4bc');
  }
  rows.forEach((c, i) => {
    const ry = y + 48 + i * 30;
    const sp = { ...c };
    text(ctx, (c.sold ? '✓ ' : '') + c.name, x + 12, ry, 14.5,
      ['#d7e3e8', '#a8e6b0', '#8fd0f2', '#d3aef2', '#ffb340'][c.rarity], 'left', c.rarity >= 2);
    text(ctx, c.kg.toFixed(1) + 'kg · ' + fmtGold(c.value) + 'g', x + w - 12, ry, 14,
      PALETTE.gold, 'right', true);
    void sp;
  });
  const ly = y + 48 + rows.length * 30 + 2;
  text(ctx, 'Hold value ' + fmtGold(holdValue(state)) + 'g · earned ' +
    fmtGold(state.totalEarned) + 'g', x + 12, ly, 13, '#a8e6b0', 'left', true);
}

export function drawGearPanel(ctx, state, x, y, w) {
  const gs = gearStats(state);
  panel(ctx, x, y, w, 168, 'GEAR');
  const lines = [
    ['Rod', gs.rod.name + ' · pwr ' + gs.power.toFixed(2)],
    ['Reel', gs.reel.name + ' · spd ' + gs.reelSpeed.toFixed(2)],
    ['Line', gs.line.name + ' · holds ' + gs.lineStrength],
    ['Lure', gs.lure ? gs.lure.name + ' · rare x' + gs.rareBoost.toFixed(1) : 'none'],
    ['Bait', (gs.bait ? gs.bait.name : 'none') + ' ×' + state.baitCount],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, x + 12, y + 48 + i * 24, 13.5, '#9fd4dd', 'left', true);
    text(ctx, v, x + w - 12, y + 48 + i * 24, 13.5, PALETTE.paper, 'right');
  });
}

export function drawMiniMap(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(16,80,104,0.9)';
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
  // Island blobs.
  ctx.fillStyle = 'rgba(232,200,122,0.75)';
  for (const [ix, iy, r] of [[0.2, 0.35, 16], [0.55, 0.6, 20], [0.82, 0.3, 14], [0.4, 0.15, 11]]) {
    ctx.beginPath(); ctx.ellipse(x + ix * w, y + iy * h, r, r * 0.55, 0.4, 0, 6.29); ctx.fill();
  }
  for (const spot of SPOTS) {
    const sx = x + spot.x * w, sy = y + spot.y * h;
    const here = spot.id === state.spotId;
    ctx.fillStyle = here ? PALETTE.coral : '#ffe9a8';
    ctx.strokeStyle = '#10222e';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(sx, sy, here ? 7 : 4.5, 0, 6.29); ctx.fill(); ctx.stroke();
    if (here) {
      ctx.strokeStyle = 'rgba(255,122,89,0.7)';
      ctx.beginPath(); ctx.arc(sx, sy, 12, 0, 6.29); ctx.stroke();
    }
  }
}

export function drawSpotPanel(ctx, state, x, y, w) {
  const spot = SPOT_BY_ID.get(state.spotId);
  const fc = biteForecast(state);
  panel(ctx, x, y, w, 316, spot.name.toUpperCase());
  text(ctx, 'depth ' + Math.round(spot.depth * 30) + 'm · ' + spot.type, x + 12, y + 44, 13, '#9fd4dd');
  text(ctx, 'BITE: ' + fc.label + ' x' + fc.mult, x + 12, y + 66, 16,
    fc.mult >= 1.45 ? PALETTE.good : fc.mult >= 1 ? '#ffd76e' : PALETTE.warn, 'left', true);
  text(ctx, 'Likely here now:', x + 12, y + 90, 12.5, '#9db4bc');
  topSpeciesHere(state, spot).forEach((sp, i) => {
    drawFish(ctx, sp, x + 42, y + 112 + i * 30, 38 / Math.max(1, sp.shape.len * 0.8), 1, {});
    text(ctx, sp.name, x + 68, y + 112 + i * 30, 13.5, sp.rarityColor, 'left', sp.rarity >= 2);
  });
  drawMiniMap(ctx, state, x + 12, y + 196, w - 24, 104);
  text(ctx, '12 spots — MAP to travel', x + w / 2, y + 308, 11.5, '#9db4bc', 'center');
}

export function drawQuestTournamentPanel(ctx, state, x, y, w) {
  panel(ctx, x, y, w, 196, 'ORDERS · TOURNAMENT');
  let ly = y + 46;
  if (!state.questsActive.length) {
    text(ctx, 'No orders — visit MARKET', x + 12, ly, 13.5, '#9db4bc');
    ly += 24;
  }
  for (const qa of state.questsActive.slice(0, 2)) {
    const q = QUEST_BY_ID.get(qa.questId);
    const prog = Math.min(questProgress(state, q), q.need);
    text(ctx, q.title, x + 12, ly, 13, PALETTE.paper, 'left', true);
    ly += 19;
    text(ctx, prog + '/' + q.need + ' · ' + fmtGold(q.reward) + 'g · by day ' + qa.expiresDay,
      x + 12, ly, 12.5, prog >= q.need ? PALETTE.good : '#ffd76e');
    ly += 24;
  }
  const table = tournamentTable(state);
  const rank = table.findIndex((r) => r.you) + 1;
  text(ctx, 'Daily tournament: you are #' + rank + ' of 8', x + 12, ly + 2, 13.5,
    rank === 1 ? PALETTE.gold : PALETTE.paper, 'left', true);
  ly += 24;
  table.slice(0, 3).forEach((r, i) => {
    text(ctx, (i + 1) + '. ' + r.name, x + 12, ly, 13, r.you ? PALETTE.gold : '#cfe8f2', 'left', r.you);
    text(ctx, r.bestKg.toFixed(1) + ' kg', x + w - 12, ly, 13, PALETTE.paper, 'right', r.you);
    ly += 20;
  });
  if (rank > 3) {
    const you = table[rank - 1];
    text(ctx, rank + '. YOU', x + 12, ly, 13, PALETTE.gold, 'left', true);
    text(ctx, you.bestKg.toFixed(1) + ' kg', x + w - 12, ly, 13, PALETTE.paper, 'right', true);
  }
}
