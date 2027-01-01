// Original decorative field for a transparent 2D canvas. Sizes are logical CSS pixels.
// The reader owns frame scheduling, clearing, device pixel scaling and resizing.
// Pure rendering: same inputs produce the same paths even when seeking backward.
export function waveLayout(width, height) {
  const narrow = 1 - smooth(0.72, 1.25, Math.min(width / height, width / 600));
  return { narrow, axis: 0.76 + 0.11 * narrow, bottom: 1 - 0.46 * narrow };
}

export function drawWave(ctx, kind, width, height, ms) {
  // kind is "flow" or "zeros". ms starts at impact, settled from 2400 ms.
  if (kind !== 'flow' && kind !== 'zeros') return;
  if (!(width > 0 && height > 0 && Number.isFinite(width + height))) return;

  const t = ms >= 0 ? Math.min(ms, 2400) : 0;
  const aspect = width / height;
  const { narrow, axis, bottom } = waveLayout(width, height);
  // Lift the entire vortex and its front together, not the canvas. Fade the
  // offset out by square so even short landscape viewports keep their framing.
  const lift = kind === 'flow' ? 0.13 * (1 - smooth(0.72, 1, aspect)) : 0;
  const size = Math.min(height, width * 0.82);
  const view = {
    t, width, height, narrow, size,
    x: width * axis, bottom: height * bottom,
    y: height * (0.48 - 0.25 * narrow - lift),
    pen: Math.max(0.68, Math.min(1.45, size / 800)),
  };

  ctx.save();
  try {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 'flow') drawFlow(ctx, view);
    else drawZeros(ctx, view);
  } finally {
    ctx.beginPath();
    ctx.restore();
  }
}

const BLUE = '#59baff';
const ICE = '#a1e6ff';
const WHITE = '#f3fdff';
const LIME = '#daff70';

function unit(value) {
  return Math.max(0, Math.min(1, value));
}

function smooth(start, end, t) {
  const u = unit((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}

function out(u) {
  return 1 - (1 - unit(u)) ** 2;
}

// Index, not frame number, determines the grain of a cut or the birth of a spark.
function grain(index) {
  let n = Math.imul(index + 137, 0x9e3779b1);
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

function stroke(ctx, ink, alpha, width) {
  ctx.strokeStyle = ink;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.stroke();
}

function glow(ctx, x, y, r, color, alpha) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(0.3, color + '58');
  light.addColorStop(1, color + '00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// Fade the ink itself over the reading column, never paint a background or mask.
function wash(ctx, { x, width }, color) {
  const ramp = ctx.createLinearGradient(x - 0.64 * width, 0, x, 0);
  ramp.addColorStop(0, color + '00');
  ramp.addColorStop(0.42, color + '0a');
  ramp.addColorStop(0.62, color + '37');
  ramp.addColorStop(0.82, color + 'e4');
  ramp.addColorStop(1, color);
  return ramp;
}

// Equal steps in log radius resolve the eye without oversampling the outer tails.
const rings = Array.from({ length: 58 }, (_, i) => {
  const r = 0.016 * 1.083 ** i;
  return {
    r,
    turn: 4.2 * Math.log1p(0.68 / (0.035 + r)),
    fan: 1.45 / Math.sqrt(1 + (r / 0.52) ** 2),
  };
});

function drawFlow(ctx, view) {
  const { x, y, size, pen, t } = view;
  const ink = [BLUE, ICE, WHITE, LIME].map(color => wash(ctx, view, color));
  const wind = out(t / 350);
  const drift = out(t / 2400);
  const flash = smooth(0, 155, t) * (1 - smooth(190, 550, t));
  glow(ctx, x, y, size * 0.29, BLUE, 0.16 + 0.08 * flash);
  if (flash) glow(ctx, x, y, size * 0.074, WHITE, 0.85 * flash);

  // The inner radii wind up much faster. Two opposing sheets split into ribs;
  // their spacing breathes along the curl instead of forming concentric rings.
  const phase = rings.map(({ turn }) =>
    0.28 + turn * (1 - 0.043 * (1 - wind) * turn - 0.05 * (1 - drift)));
  const count = 40 + Math.round(26 * unit((size - 280) / 600));
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < count + 28; i++) {
      const key = arm * 1000 + i * 7;
      const shard = i >= count;
      const u = shard ? 2 * grain(key) - 1 : (i + 0.3 * grain(key)) * 2 / count - 1;
      const start = shard ? 5 + Math.floor(35 * grain(key + 1))
        : Math.floor(i % 4 ? 10 + 23 * grain(key + 1) : 10 * grain(key + 1));
      const end = shard ? start + 1 + Math.floor(5 * grain(key + 2))
        : 40 + Math.floor(18 * grain(key + 2));

      ctx.beginPath();
      let px, py;
      for (let j = start; j <= end; j++) {
        const { r, fan } = rings[j];
        const angle = phase[j] + arm * 3.21 + u * fan +
          0.074 * Math.sin(8 * u + j * 0.26 + arm * 1.6 + drift);
        const nx = x + 1.06 * size * r * Math.cos(angle);
        const ny = y + size * r * Math.sin(angle);
        if (j === start) ctx.moveTo(nx, ny);
        else ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
        px = nx;
        py = ny;
      }
      ctx.lineTo(px, py);

      const weight = grain(key + 3);
      if (shard) {
        stroke(ctx, i % 13 === 0 ? ink[3] : ink[2], 0.52 + 0.47 * weight, pen * (0.55 + weight));
      } else if (i % 9 === 0) {
        stroke(ctx, ink[0], 0.09, 5 * pen);
        stroke(ctx, ink[2], 0.85, 1.25 * pen);
      } else {
        stroke(ctx, ink[i % 3 ? 1 : 0], 0.22 + weight * 0.53, pen * (0.48 + weight * 0.56));
      }
    }
  }
  if (t > 95) pressure(ctx, view, ink);
}

// A tilted parabolic front. The control point below gives the exact sub-arc
// between a and b, so even the short broken highlights ride the same edge.
function bow(ctx, x, y, r, a, b) {
  const dx = (u, v) => x + r * (0.82 * u * v + 0.14 * (u + v) - 0.73);
  ctx.beginPath();
  ctx.moveTo(dx(a, a), y + 1.2 * r * a);
  ctx.quadraticCurveTo(dx(a, b), y + 0.6 * r * (a + b), dx(b, b), y + 1.2 * r * b);
}

function pressure(ctx, { x, y, size, pen, t, width }, ink) {
  const rise = smooth(95, 205, t);
  const hot = rise * (1 - smooth(340, 1120, t));
  const r = size * (0.028 + 0.435 * out((t - 95) / 1190));

  // A precursor sweeps past the type while the engraved front stays in frame.
  if (t < 1460) {
    const lead = rise * (1 - smooth(540, 1460, t));
    bow(ctx, x, y, r + 0.62 * width * smooth(205, 1460, t), -1.6, 1.6);
    stroke(ctx, ink[0], 0.16 * lead, 8 * pen);
    stroke(ctx, ink[2], 0.94 * lead, 1.45 * pen);
  }
  for (let i = 1; i <= 14; i++) {
    const a = -1.5 + 1.65 * grain(i);
    bow(ctx, x, y, r * (1 - 0.006 * i ** 1.32), a, a + 0.24 + grain(i + 80));
    stroke(ctx, ink[i % 2], rise * (0.73 - i * 0.036), pen * 0.78);
  }
  bow(ctx, x, y, r, -1.58, 1.47);
  stroke(ctx, ink[0], 0.05 * rise + 0.09 * hot, 15 * pen);
  stroke(ctx, ink[1], 0.13 * rise + 0.26 * hot, 4.5 * pen);
  stroke(ctx, ink[2], rise, (1.2 + 0.8 * hot) * pen);
  for (let i = 0; i < 40; i++) {
    const a = -1.25 + 2.4 * grain(100 + i);
    bow(ctx, x, y, r * (1.005 + 0.08 * grain(170 + i) ** 3), a, a + 0.01 + 0.13 * grain(240 + i));
    stroke(ctx, ink[i % 11 ? 2 : 3], 0.74 * rise, pen);
  }
}

function drawZeros(ctx, view) {
  const { x, y, pen, bottom, t } = view;
  const axis = ctx.createLinearGradient(0, 0, 0, bottom);
  axis.addColorStop(0, BLUE + '00');
  axis.addColorStop(0.15, ICE);
  axis.addColorStop(y / bottom, WHITE);
  axis.addColorStop(0.85, ICE);
  axis.addColorStop(1, BLUE + '00');

  const lit = smooth(30, 260, t);
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, bottom);
  stroke(ctx, axis, 0.055 * lit, 12 * pen);
  stroke(ctx, axis, 0.16 * lit, 3.5 * pen);
  stroke(ctx, axis, 0.21 + 0.64 * lit, pen);

  const step = 7 * pen;
  ctx.beginPath();
  for (let i = 1; i * step < bottom; i++) {
    ctx.moveTo(x + 2 * pen, step * i);
    ctx.lineTo(x + (i % 5 ? 8 : 18) * pen, step * i);
  }
  stroke(ctx, axis, 0.1 + 0.38 * lit, 0.74 * pen);

  // Irregular sites on one single line; the wave of impacts runs outwards
  // from the principal star. Each particle has a closed-form flight to its site.
  const rows = Math.max(17, Math.min(52, Math.round(bottom / 23)));
  for (let i = -rows + 1; i < rows; i++) {
    const z = (i + (i ? 0.78 * (grain(i) - 0.5) : 0)) / rows;
    const py = y + z * (z < 0 ? y : bottom - y);
    const fade = 1 - smooth(0.7, 1, Math.abs(z));
    const hit = i ? 154 + Math.abs(z) * 610 + 156 * grain(i + 120) : 232;
    if (t < hit + 54) particles(ctx, view, i, py, fade, hit);
    if (t > hit - 60) star(ctx, view, i, py, fade, hit);
  }
}

function particles(ctx, { x, width, size, pen, t }, row, y, fade, hit) {
  const count = 10 + Math.round(5 * pen);
  for (let i = 0; i < count; i++) {
    const key = row * 200 + i * 9;
    const arrival = hit + 108 * (grain(key) - 0.5);
    if (t >= arrival) continue;
    const flight = Math.min(arrival, 225 + 210 * grain(key + 1));
    const speed = unit(1 - (arrival - t) / flight);
    const remaining = 1 - speed * speed;
    const side = grain(key + 2) < 0.64 ? -x : width - x + size * 0.08;
    const dx = side * (0.04 + 0.96 * grain(key + 3));
    const dy = size * 0.26 * (grain(key + 4) - 0.5);
    const px = x + dx * remaining;
    const py = y + dy * remaining;
    const light = grain(key + 5);
    const ink = light > 0.975 ? LIME : light > 0.7 ? WHITE : ICE;
    const twinkle = Math.sin(0.025 * t + 6.28 * grain(key + 6));
    const alpha = fade * (0.42 + 0.38 * light + 0.16 * twinkle) *
      (0.02 + 0.98 * smooth(x - width * 0.41, x - width * 0.07, px) ** 2);
    const d = (0.72 + 1.7 * light ** 3) * pen;
    if (speed > 0) {
      const tail = speed * (0.035 + 0.085 * grain(key + 7));
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx * tail, py + dy * tail);
      stroke(ctx, ink, 0.46 * alpha, d * 0.53);
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ink;
    ctx.fillRect(px - d / 2, py - d / 2, d, d);
    if (light > 0.94) {
      ctx.fillRect(px - 2.5 * d, py - 0.3, 5 * d, 0.6);
      ctx.fillRect(px - 0.3, py - 1.8 * d, 0.6, 3.6 * d);
    }
  }
}

function star(ctx, { x, size, pen, t }, row, y, fade, hit) {
  const rise = smooth(hit - 60, hit, t);
  const hot = rise * (1 - smooth(hit, hit + 190, t));
  const echo = rise * (1 - smooth(hit + 130, 2400, t));
  const rank = row === 0 ? 1 : 0.08 + 0.62 * grain(row + 320) ** 3;
  const color = Math.abs(row) % 21 === 5 ? LIME : row % 3 ? ICE : WHITE;
  const r = pen * (0.65 + 2.75 * rank + hot);
  const halo = 0.5 * rank * smooth(0.3, 0.55, rank) * rise + 0.33 * hot;
  if (halo > 0) glow(ctx, x, y, pen * (10 + 40 * rank + 10 * hot), BLUE, fade * halo);

  // A short flash and a slower spreading diffraction spike. Only the brighter
  // sites keep their rays once the impact has died away.
  const rays = Math.max(smooth(0.22, 0.5, rank) * rise, 0.5 * echo, hot);
  if (rays > 0) {
    const reach = size * (0.32 * rank ** 2 + 0.12 * hot + 0.11 * out((t - hit) / 760) * echo);
    const thin = pen * (0.25 + rank + hot);
    ctx.beginPath();
    ctx.moveTo(x - reach, y);
    ctx.lineTo(x, y - thin);
    ctx.lineTo(x + 0.8 * reach, y);
    ctx.lineTo(x, y + thin);
    ctx.globalAlpha = fade * rays * (0.68 + 0.32 * hot);
    ctx.fillStyle = color;
    ctx.fill();
    if (rank > 0.56) {
      const ray = pen * (13 * rank ** 2 + 5 * hot);
      ctx.beginPath();
      ctx.moveTo(x - ray, y - ray);
      ctx.lineTo(x + ray, y + ray);
      ctx.moveTo(x - ray, y + ray);
      ctx.lineTo(x + ray, y - ray);
      stroke(ctx, color, 0.64 * fade * rays, 0.86 * pen);
    }
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.globalAlpha = rise * fade;
  ctx.fillStyle = color;
  ctx.fill();
}
