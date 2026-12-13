// Fish art: every family drawn from its shape recipe — body proportions,
// tail, snout, fin and pattern — in the variant's colours, so a Crimson
// Snapper, a Midnight Eel and a Dawn Arowana read as different animals.

function bodyPath(ctx, len, hei, snout) {
  const nose = snout === 'beak' ? len * 0.62 : snout === 'point' ? len * 0.56 : len * 0.5;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.quadraticCurveTo(len * 0.18, -hei * 0.62, -len * 0.34, -hei * 0.34);
  ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.34, hei * 0.34);
  ctx.quadraticCurveTo(len * 0.18, hei * 0.62, nose, 0);
  ctx.closePath();
}

function tailPath(ctx, len, hei, tail, wag) {
  const x = -len * 0.4;
  ctx.beginPath();
  if (tail === 'fork') {
    ctx.moveTo(x, 0);
    ctx.lineTo(x - len * 0.3, -hei * 0.62 + wag);
    ctx.lineTo(x - len * 0.2, 0);
    ctx.lineTo(x - len * 0.3, hei * 0.62 + wag);
  } else if (tail === 'fan') {
    ctx.moveTo(x, -hei * 0.2);
    ctx.quadraticCurveTo(x - len * 0.34, -hei * 0.55 + wag, x - len * 0.36, wag);
    ctx.quadraticCurveTo(x - len * 0.34, hei * 0.55 + wag, x, hei * 0.2);
  } else if (tail === 'whip') {
    ctx.moveTo(x, -hei * 0.12);
    ctx.quadraticCurveTo(x - len * 0.5, -hei * 0.3 + wag, x - len * 0.72, wag * 1.6);
    ctx.quadraticCurveTo(x - len * 0.5, hei * 0.18 + wag, x, hei * 0.12);
  } else { // round
    ctx.moveTo(x, -hei * 0.16);
    ctx.quadraticCurveTo(x - len * 0.3, -hei * 0.5 + wag, x - len * 0.32, wag);
    ctx.quadraticCurveTo(x - len * 0.3, hei * 0.5 + wag, x, hei * 0.16);
  }
  ctx.closePath();
}

function pattern(ctx, species, len, hei) {
  const kind = species.shape.pattern;
  const accent = species.colors[1];
  ctx.save();
  bodyPath(ctx, len, hei, species.shape.snout);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.globalAlpha *= 0.55;
  if (kind === 'stripes') {
    for (let i = 0; i < 5; i++) {
      const x = len * (0.34 - i * 0.17);
      ctx.beginPath();
      ctx.moveTo(x, -hei * 0.6);
      ctx.lineTo(x - len * 0.07, hei * 0.6);
      ctx.lineTo(x - len * 0.13, hei * 0.6);
      ctx.lineTo(x - len * 0.06, -hei * 0.6);
      ctx.fill();
    }
  } else if (kind === 'bands') {
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(len * (0.22 - i * 0.26), -hei * 0.62, len * 0.1, hei * 1.24);
    }
  } else if (kind === 'spots') {
    const seed = species.index * 37;
    for (let i = 0; i < 14; i++) {
      const px = -len * 0.35 + ((seed * (i + 3) * 7919) % 100) / 100 * len * 0.8;
      const py = -hei * 0.4 + ((seed * (i + 5) * 104729) % 100) / 100 * hei * 0.8;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.5, hei * 0.07), 0, 6.29);
      ctx.fill();
    }
  } else if (kind === 'scales') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1, hei * 0.035);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(-len * 0.3 + c * len * 0.12, -hei * 0.3 + r * hei * 0.2,
          len * 0.075, 0.2, 2.9);
        ctx.stroke();
      }
    }
  }
  // Belly light.
  ctx.globalAlpha *= 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(len * 0.05, hei * 0.34, len * 0.42, hei * 0.3, 0, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// Draw a fish centred at (x, y), `size` = body length in px, facing
// dir (+1 right, -1 left). opts: silhouette, alpha, wag phase, flipY.
export function drawFish(ctx, species, x, y, size, dir = 1, opts = {}) {
  const shape = species.shape;
  const len = size * shape.len;
  const hei = size * shape.hei * 1.6;
  const wag = Math.sin(opts.wag || 0) * hei * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, opts.flipY ? -1 : 1);
  ctx.rotate(opts.tilt || 0);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const body = opts.silhouette ? 'rgba(6,38,52,0.78)' : species.colors[0];
  const accent = opts.silhouette ? 'rgba(6,38,52,0.78)' : species.colors[1];

  // Tail + dorsal fin behind the body.
  ctx.fillStyle = accent;
  tailPath(ctx, len, hei, shape.tail, wag);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -hei * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -hei * (0.5 + shape.fin * 0.32), -len * 0.3, -hei * 0.36);
  ctx.quadraticCurveTo(-len * 0.05, -hei * 0.3, len * 0.16, -hei * 0.42);
  ctx.fill();

  // Body.
  const grad = ctx.createLinearGradient(0, -hei / 2, 0, hei / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(1, accent);
  ctx.fillStyle = opts.silhouette ? body : grad;
  bodyPath(ctx, len, hei, shape.snout);
  ctx.fill();
  if (!opts.silhouette) pattern(ctx, species, len, hei);

  // Pectoral fin.
  ctx.fillStyle = accent;
  ctx.globalAlpha *= 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.14, hei * 0.08);
  ctx.quadraticCurveTo(-len * 0.02, hei * (0.3 + shape.fin * 0.3), -len * 0.14, hei * 0.34);
  ctx.quadraticCurveTo(len * 0.02, hei * 0.16, len * 0.14, hei * 0.08);
  ctx.fill();
  ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;

  if (!opts.silhouette) {
    // Gill curve + eye + mouth.
    ctx.strokeStyle = 'rgba(10,30,40,0.45)';
    ctx.lineWidth = Math.max(1, hei * 0.04);
    ctx.beginPath();
    ctx.arc(len * 0.26, 0, hei * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.36, -hei * 0.14, Math.max(2, hei * 0.11), 0, 6.29); ctx.fill();
    ctx.fillStyle = '#10222e';
    ctx.beginPath(); ctx.arc(len * 0.38, -hei * 0.14, Math.max(1.2, hei * 0.06), 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(10,30,40,0.6)';
    ctx.beginPath();
    ctx.arc(len * 0.47, hei * 0.06, hei * 0.1, 0.4, 2.2);
    ctx.stroke();
    if (species.family === 'catfish') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(1, hei * 0.03);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, hei * 0.05);
        ctx.quadraticCurveTo(len * 0.62, hei * 0.05 + s * hei * 0.16, len * 0.7, hei * 0.05 + s * hei * 0.3);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
