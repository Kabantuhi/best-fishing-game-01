// Scene art: dawn/day/dusk/night sky with sun or moon, layered sea
// with sparkle and swell, distant islands, the outrigger boat with
// its angler and bending rod, floating-market stalls and splashes.

import { W, H } from './config.js';

export const HORIZON = 318;

export function drawSky(ctx, env, t) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
  g.addColorStop(0, env.phase.sky[0]);
  g.addColorStop(0.62, env.phase.sky[1]);
  g.addColorStop(1, env.phase.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HORIZON + 40);

  if (env.phase.id === 'night') {
    // Stars + moon with phase shading.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 240;
      ctx.globalAlpha = 0.35 + ((i * 31) % 10) / 16;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    const mx = 768, my = 104;
    const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 90);
    glow.addColorStop(0, 'rgba(240,244,255,0.5)');
    glow.addColorStop(1, 'rgba(240,244,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(mx - 90, my - 90, 180, 180);
    ctx.fillStyle = '#f4f6e8';
    ctx.beginPath(); ctx.arc(mx, my, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(180,190,205,0.5)';
    ctx.beginPath(); ctx.arc(mx - 10, my - 6, 7, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 12, my + 12, 5, 0, 6.29); ctx.fill();
    if (env.moon.id !== 'full') {
      ctx.fillStyle = env.phase.sky[0];
      const off = env.moon.id === 'new' ? 4 : env.moon.id === 'crescent' ? 22 : 38;
      ctx.beginPath(); ctx.arc(mx + off - 34 + 30, my, 32, 0, 6.29); ctx.fill();
    }
  } else {
    // Sun riding at the phase height, with a warm halo.
    const sx = env.phase.id === 'dawn' ? 608 : env.phase.id === 'dusk' ? 360 : 640;
    const sy = HORIZON - 30 - env.phase.sun * 210;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)');
    glow.addColorStop(0.35, 'rgba(255,170,90,0.35)');
    glow.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 190, sy - 190, 380, 380);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.arc(sx, sy, 27, 0, 6.29); ctx.fill();
  }

  // Drifting cloud bands.
  ctx.fillStyle = env.phase.id === 'night' ? 'rgba(30,44,80,0.8)' : 'rgba(255,244,230,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 70 + (i % 3) * 52;
    const s = 0.7 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 86 * s, 17 * s, 0, 0, 6.29);
    ctx.ellipse(cx + 52 * s, cy + 6, 58 * s, 13 * s, 0, 0, 6.29);
    ctx.ellipse(cx - 56 * s, cy + 7, 50 * s, 12 * s, 0, 0, 6.29);
    ctx.fill();
  }

  // Birds at dawn and dusk.
  if (env.phase.id === 'dawn' || env.phase.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,40,60,0.8)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const bx = 180 + i * 74 + Math.sin(t * 0.7 + i) * 12;
      const by = 118 + (i % 3) * 26 + Math.cos(t + i * 2) * 5;
      const flap = Math.sin(t * 6 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

export function drawIslands(ctx, env) {
  const far = env.phase.id === 'night' ? '#16264a' : '#5d7f96';
  const near = env.phase.id === 'night' ? '#0f1e3a' : '#3d6b74';
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.quadraticCurveTo(140, HORIZON - 74, 300, HORIZON - 26);
  ctx.quadraticCurveTo(430, HORIZON - 88, 560, HORIZON - 30);
  ctx.lineTo(560, HORIZON);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(820, HORIZON);
  ctx.quadraticCurveTo(980, HORIZON - 96, 1120, HORIZON - 34);
  ctx.quadraticCurveTo(1210, HORIZON - 60, W, HORIZON - 20);
  ctx.lineTo(W, HORIZON);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON + 6);
  ctx.quadraticCurveTo(90, HORIZON - 40, 210, HORIZON + 2);
  ctx.lineTo(210, HORIZON + 8);
  ctx.closePath(); ctx.fill();
  // Palm silhouettes on the near island.
  ctx.strokeStyle = near;
  ctx.lineWidth = 4;
  for (const px of [58, 104, 150]) {
    const py = HORIZON - 26 - (px % 3) * 6;
    ctx.beginPath();
    ctx.moveTo(px, py + 30);
    ctx.quadraticCurveTo(px + 6, py + 8, px + 12, py - 6);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let fr = 0; fr < 5; fr++) {
      const a = -0.4 - fr * 0.55;
      ctx.beginPath();
      ctx.moveTo(px + 12, py - 6);
      ctx.quadraticCurveTo(px + 12 + Math.cos(a) * 20, py - 6 + Math.sin(a) * 14 - 6,
        px + 12 + Math.cos(a) * 32, py - 2 + Math.sin(a) * 18);
      ctx.stroke();
    }
    ctx.lineWidth = 4;
  }
}

export function drawSea(ctx, env, t) {
  const top = env.phase.id === 'night' ? '#123a5c'
    : env.phase.id === 'day' ? '#2fa8b8' : '#2b7d9b';
  const deep = env.phase.id === 'night' ? '#081f38' : '#0d4d66';
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.25, env.phase.id === 'night' ? '#0d2c4a' : '#17708c');
  g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);

  // Sun/moon glitter path.
  const gx = env.phase.id === 'night' ? 768 : env.phase.id === 'dawn' ? 608
    : env.phase.id === 'dusk' ? 360 : 640;
  ctx.fillStyle = env.phase.id === 'night' ? 'rgba(220,232,255,0.35)' : 'rgba(255,220,140,0.4)';
  for (let i = 0; i < 46; i++) {
    const y = HORIZON + 8 + i * 8.4;
    const spread = 26 + i * 4.6;
    const x = gx + Math.sin(i * 12.9898 + Math.floor(t * 2)) * spread;
    ctx.globalAlpha = 0.5 - i * 0.008;
    ctx.fillRect(x, y, 16 + (i % 5) * 7, 2.4);
  }
  ctx.globalAlpha = 1;

  // Swell lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = HORIZON + 26 + row * 42;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.012 + t * 1.4 + row * 1.7) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  if (env.weather.rain > 0) drawRain(ctx, t, env.weather.rain);
}

export function drawRain(ctx, t, strength) {
  ctx.strokeStyle = 'rgba(200,225,245,0.45)';
  ctx.lineWidth = 1.6;
  const n = strength === 2 ? 170 : 90;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (i * 137 + t * 420) % (W + 60) - 30;
    const y = (i * 211 + t * 640) % H;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 17);
  }
  ctx.stroke();
}

// Outrigger boat + angler. rodBend 0..1 bends the rod toward the fish.
// Returns the rod tip position for line drawing.
export function drawBoat(ctx, x, y, scale, env, rodBend, t, lampOn) {
  const bob = Math.sin(t * 1.6) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(t * 1.3) * 0.012);

  // Reflection.
  ctx.fillStyle = 'rgba(6,40,56,0.35)';
  ctx.beginPath();
  ctx.ellipse(6, 40, 128, 13, 0, 0, 6.29);
  ctx.fill();

  // Outrigger float + spars.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(-6, 30, 92, 8, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-58, 8); ctx.lineTo(-70, 28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, 8); ctx.lineTo(44, 28); ctx.stroke();

  // Hull.
  const hull = ctx.createLinearGradient(0, -16, 0, 34);
  hull.addColorStop(0, '#c47b42');
  hull.addColorStop(1, '#7c4a24');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-118, -12);
  ctx.quadraticCurveTo(-128, 16, -84, 30);
  ctx.lineTo(78, 30);
  ctx.quadraticCurveTo(122, 14, 128, -20);
  ctx.quadraticCurveTo(60, -4, -20, -4);
  ctx.quadraticCurveTo(-80, -4, -118, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8a558';
  ctx.fillRect(-104, -8, 216, 7);
  // Painted stripe + eye of the boat.
  ctx.fillStyle = '#1b7f8c';
  ctx.fillRect(-96, 6, 196, 6);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(96, 2, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(98, 2, 4, 0, 6.29); ctx.fill();
  // Fish crates + coiled net.
  ctx.fillStyle = '#a06a38';
  ctx.fillRect(-92, -30, 44, 22);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 2;
  ctx.strokeRect(-92, -30, 44, 22);
  ctx.beginPath(); ctx.moveTo(-92, -19); ctx.lineTo(-48, -19); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,210,180,0.8)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-18, -10 - i * 4, 22 - i * 4, 6, 0, 0, 6.29);
    ctx.stroke();
  }

  // Angler: legs, sarong, shirt, hat, arms to the rod.
  const ax = 34;
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(ax - 9, -44, 8, 38);
  ctx.fillRect(ax + 3, -44, 8, 38);
  ctx.fillStyle = '#c94f38';
  ctx.beginPath();
  ctx.moveTo(ax - 13, -58); ctx.lineTo(ax + 14, -58);
  ctx.lineTo(ax + 11, -30); ctx.lineTo(ax - 10, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2a65a';
  ctx.fillRect(ax - 13, -52, 27, 5);
  ctx.fillStyle = '#1b7f8c';
  ctx.beginPath();
  ctx.moveTo(ax - 12, -58); ctx.lineTo(ax - 10, -92);
  ctx.quadraticCurveTo(ax, -98, ax + 11, -92);
  ctx.lineTo(ax + 13, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a06a42';
  ctx.beginPath(); ctx.arc(ax, -104, 12, 0, 6.29); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath(); ctx.ellipse(ax, -112, 24, 6, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax, -116, 12, 7, 0, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(ax - 12, -114, 24, 4);

  // Rod: quadratic curve, tip pulled down/right by bend.
  const handX = ax + 26, handY = -84;
  const tipX = handX + 168 - rodBend * 46;
  const tipY = handY - 128 + rodBend * 74;
  ctx.strokeStyle = '#5d3d1e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ax + 8, -70);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.strokeStyle = '#3d2c18';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX - 16, handY + 12);
  ctx.quadraticCurveTo(handX + 96, handY - 96 + rodBend * 30, tipX, tipY);
  ctx.stroke();
  // Arms.
  ctx.strokeStyle = '#a06a42';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 8, -88); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, -80); ctx.lineTo(handX - 14, handY + 10); ctx.stroke();
  ctx.lineCap = 'butt';
  // Reel.
  ctx.fillStyle = '#cfd8dc';
  ctx.beginPath(); ctx.arc(handX - 8, handY + 16, 8, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5d7d88';
  ctx.beginPath(); ctx.arc(handX - 8, handY + 16, 3.5, 0, 6.29); ctx.fill();

  if (lampOn || env.phase.id === 'night') {
    const lx = -104, ly = -64;
    ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-96, -14); ctx.lineTo(lx, ly + 8); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
    glow.addColorStop(0, 'rgba(255,196,80,0.75)');
    glow.addColorStop(1, 'rgba(255,196,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 66, ly - 66, 132, 132);
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.arc(lx, ly, 8, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#4a3421'; ctx.lineWidth = 2;
    ctx.strokeRect(lx - 9, ly - 12, 18, 24);
  }
  ctx.restore();
  return { x: x + (34 + 26 + 168 - rodBend * 46) * scale, y: y + bob + (-84 - 128 + rodBend * 74) * scale };
}

export function drawSplash(ctx, x, y, size, t, color = 'rgba(240,250,255,0.9)') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    const r = size * (0.35 + i * 0.3) * (1 + Math.sin(t * 5 + i) * 0.08);
    ctx.globalAlpha = 0.75 - i * 0.2;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.26, 0, 0, 6.29);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI - Math.PI;
    const d = size * (0.3 + ((i * 37) % 10) / 14);
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.85 - Math.abs(Math.sin(t * 7 + i)) * size * 0.22;
    ctx.beginPath();
    ctx.arc(px, py, 2.6, 0, 6.29);
    ctx.fill();
  }
}

// Floating-market stall row for the market screen backdrop.
export function drawMarketStalls(ctx, y, t) {
  const roofs = ['#c94f38', '#1b7f8c', '#e8a13a', '#7a4a9e', '#3d8b5f', '#c94f38'];
  for (let i = 0; i < 6; i++) {
    const x = 26 + i * 212;
    ctx.fillStyle = '#6e4525';
    ctx.fillRect(x + 8, y + 52, 8, 66);
    ctx.fillRect(x + 168, y + 52, 8, 66);
    ctx.fillStyle = roofs[i];
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 56);
    ctx.lineTo(x + 92, y);
    ctx.lineTo(x + 192, y + 56);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let s = 0; s < 5; s++) {
      ctx.beginPath();
      ctx.moveTo(x + 14 + s * 36, y + 50 - Math.abs(s - 2) * -2);
      ctx.lineTo(x + 30 + s * 36, y + 50);
      ctx.lineTo(x + 92, y + 6);
      ctx.closePath(); ctx.fill();
    }
    // Counter with crates.
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x + 2, y + 96, 180, 14);
    ctx.fillStyle = '#a06a38';
    for (let c = 0; c < 4; c++) ctx.fillRect(x + 10 + c * 44, y + 76, 38, 20);
    // Bunting.
    ctx.strokeStyle = 'rgba(255,243,196,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y + 58);
    ctx.quadraticCurveTo(x + 92, y + 80 + Math.sin(t * 2 + i) * 3, x + 184, y + 58);
    ctx.stroke();
    for (let b = 0; b < 7; b++) {
      const bx = x + 16 + b * 26;
      const by = y + 64 + Math.sin((b / 6) * Math.PI) * 12;
      ctx.fillStyle = roofs[(i + b) % roofs.length];
      ctx.beginPath();
      ctx.moveTo(bx, by); ctx.lineTo(bx + 12, by); ctx.lineTo(bx + 6, by + 13);
      ctx.closePath(); ctx.fill();
    }
  }
}
