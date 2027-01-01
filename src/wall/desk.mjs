// One sheet-width is the world unit. Reserve half a gutter around each cell
// and another 2% of the viewport at each edge of the finished grid.
const ASPECT = Math.SQRT2;
const GUTTER = 0.14;
const CELL_X = 1 + GUTTER;
const CELL_Y = ASPECT + GUTTER;
const USABLE = 0.96;
const PAPER = [0xdc, 0xeb, 0xff];
const VERMILION = [0xff, 0x5a, 0x69];

const clamp = t => Math.max(0, Math.min(1, t));
const zoom = (start, end, t) => t === 1 ? end : start * (end / start) ** t;
const focalCell = cells => Math.floor((cells - 1) / 2);

// Rank by center-to-center distance in the fitted grid, never by the current
// crop. CELL_X < CELL_Y, so prefer left/right, then up/down in source order.
function centralCluster(columns, rows, count) {
  const col = focalCell(columns);
  const focus = focalCell(rows) * columns + col;
  const cells = [focus];
  if (col > 0) cells.push(focus - 1);
  if (col + 1 < columns) cells.push(focus + 1);
  if (focus >= columns) cells.push(focus - columns);
  if (focus + columns < count) cells.push(focus + columns);
  return new Set(cells.slice(0, 3));
}

// Mix the opaque paper itself so clipped edges aren't painted twice.
function paperColor(mark) {
  return '#' + PAPER.map((base, i) => {
    const channel = Math.round(base + mark * (VERMILION[i] - base));
    return channel.toString(16).padStart(2, '0');
  }).join('');
}
const plainPaper = paperColor(0);

// A fixed lattice per axis. At the close end even the near edge of the
// adjacent sheet must be outside the shot. Expand the pitch, NOT the sheet.
function axis(span, cells, closeSize, closePitch, farPitch) {
  const start = Math.max(closePitch, span * 0.51 + closeSize / 2);
  const middle = (cells - 1) / 2;
  const focus = focalCell(cells);
  const settle = (focus - middle) * farPitch;

  return (t, size) => {
    // Interpolating size and pitch in log space keeps pitch/size at least
    // the normal cell ratio. Even grids drift by only half a FINAL cell,
    // rather than magnifying a central gutter at the start of the shot.
    const pitch = zoom(start, farPitch, t);
    const anchor = (span - size) / 2 + t * settle;
    const first = Math.max(0, focus - Math.ceil(anchor / pitch));
    const visible = [];
    for (let i = first; i < cells; i++) {
      const pos = anchor + (i - focus) * pitch;
      if (pos >= span) break;
      if (pos + size > 0) visible.push({ i, pos });
    }
    return visible;
  };
}

/**
 * Positive CSS-pixel dimensions, 1..10000 sheets, finite progress clamped to
 * [0, 1]. Rebuild on size/count changes. A short last row is left aligned.
 * frame() returns whole (possibly off-edge) rectangles, never clipped sizes.
 * paint(context, progress, reduced = false, mark = 0) returns the visible
 * count. The caller supplies the origin and DPR transform. A finite mark
 * fades the central cluster from ordinary paper (0) to vermilion (1),
 * independently of progress and reduced motion. Both inputs are clamped.
 */
export function desk(width, height, count) {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    throw new RangeError('Expected positive finite desk dimensions');
  }
  if (!Number.isInteger(count) || count < 1 || count > 10000) {
    throw new RangeError('Expected 1 to 10000 sheets');
  }

  // Maximize the common paper width over all integer, row-major grids.
  const across = USABLE * width / CELL_X;
  const down = USABLE * height / CELL_Y;
  const close = Math.min(across, down);
  let far = 0;
  let columns, rows;
  for (let c = 1; c <= count; c++) {
    const r = Math.ceil(count / c);
    const fit = Math.min(across / c, down / r);
    if (fit > far) {
      columns = c;
      rows = r;
      far = fit;
    }
  }

  // The upper-left of the central cells always exists, even with a short
  // last row. Keep its source index and both grid dimensions fixed.
  const horizontal = axis(width, columns, close, close * CELL_X, far * CELL_X);
  const vertical = axis(height, rows, close * ASPECT, close * CELL_Y, far * CELL_Y);
  const cluster = centralCluster(columns, rows, count);

  function frame(progress = 0, reduced = false) {
    if (!Number.isFinite(progress)) throw new RangeError('Expected finite progress');
    const t = reduced ? 1 : clamp(progress);
    const w = zoom(close, far, t);
    const h = w * ASPECT;
    const xs = horizontal(t, w);
    const ys = vertical(t, h);
    const pages = [];
    for (const row of ys) {
      for (const col of xs) {
        const index = row.i * columns + col.i;
        if (index >= count) break;
        pages.push({ index, x: col.pos, y: row.pos, width: w, height: h });
      }
    }
    return pages;
  }

  function paint(context, progress, reduced = false, mark = 0) {
    if (!Number.isFinite(mark)) throw new RangeError('Expected finite mark');
    const pages = frame(progress, reduced);
    const accent = mark > 0 ? paperColor(clamp(mark)) : plainPaper;
    // Clip the primitives numerically: unlike drawing state, the caller's
    // current path would NOT be restored by save/restore around beginPath.
    function rect(x, y, w, h) {
      const left = Math.max(0, x);
      const top = Math.max(0, y);
      const right = Math.min(width, x + w);
      const bottom = Math.min(height, y + h);
      if (right > left && bottom > top) {
        context.fillRect(left, top, right - left, bottom - top);
      }
    }

    context.save();
    try {
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      context.shadowColor = 'transparent';
      if ('filter' in context) context.filter = 'none';
      context.clearRect(0, 0, width, height);
      let currentColor;
      for (const p of pages) {
        const color = mark > 0 && cluster.has(p.index) ? accent : plainPaper;
        if (color !== currentColor) {
          context.fillStyle = color;
          currentColor = color;
        }
        rect(p.x, p.y, p.width, p.height);
      }
      context.fillStyle = '#153261';
      for (const p of pages) ink(rect, p);
    } finally {
      context.restore();
    }
    return pages.length;
  }

  return { frame, paint };
}

// No text or image assets. Keep three distinct strokes on miniatures;
// grow finer stationery details continuously as there is room for them.
function ink(rect, { index, x, y, width, height }) {
  const line = (top, length, weight, left = 0.11) =>
    rect(x + left * width, y + top * height, length * width, weight * height);
  const variant = (index * 37 % 101) / 100;
  const minimum = Math.min(0.075, 0.8 / height);
  const body = Math.max(0.011, minimum);
  line(0.19, 0.54 + 0.23 * variant, Math.max(0.036, minimum));
  line(0.37, 0.78 - 0.14 * variant, body);
  line(0.62, 0.61 + 0.17 * variant, body);

  const detail = clamp((width - 16) / 20);
  if (!detail) return;
  const fine = 0.011 * detail;
  line(0.08, 0.06, 0.042 * detail);
  line(0.096, 0.14, fine, 0.75);
  line(0.245, 0.44 - 0.18 * variant, 0.036 * detail);
  for (let i = 1; i <= 4; i++) {
    const base = i === 4 ? 0.35 : 0.68;
    const delta = ((index + i * 7) % 11) / 100;
    line(0.37 + i * 0.04, base + delta, fine);
    line(0.62 + i * 0.04, base + 0.1 - delta, fine);
  }
  line(0.91, 0.18, fine);
}
