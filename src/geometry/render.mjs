import { layout, project } from './unit.mjs';

const PADDING = 24;
const SVG_NS = 'http://www.w3.org/2000/svg';

function attr(node, name, value) {
  const text = String(value);
  if (node.getAttribute(name) !== text) node.setAttribute(name, text);
}

/** Create once per board. The SVG fills the board; CSS centers the buttons on left/top. */
export function createRenderer(board, output) {
  const svg = board.querySelector('svg');
  const [left, right] = board.querySelectorAll('[data-handle]');
  const handles = [[left, 3], [right, 2]];
  const make = tag => board.ownerDocument.createElementNS(SVG_NS, tag);
  const circles = [];
  const lines = new Map(); // At most six pairs, including detached lines for reverse seeks.
  let previous = [];

  return function draw(offset) {
    // The camera scales the parent. Both the SVG and the handle offsets
    // must be in the untransformed coordinate system of the board.
    const width = board.clientWidth;
    const height = board.clientHeight;
    if (width <= 2 * PADDING || height <= 2 * PADDING) return null;

    const { points, edges } = layout(offset.x, offset.y);
    const screen = points.map(project(width, height, PADDING).toScreen);
    attr(svg, 'viewBox', `0 0 ${width} ${height}`);

    for (let i = 0; i < 2; i++) {
      if (!circles[i]) {
        circles[i] = make('circle');
        circles[i].setAttribute('r', '6');
        svg.appendChild(circles[i]);
      }
      attr(circles[i], 'cx', screen[i].x);
      attr(circles[i], 'cy', screen[i].y);
    }

    const visible = new Set();
    for (const [i, j] of edges) {
      const key = `${i}-${j}`;
      visible.add(key);
      let line = lines.get(key);
      if (!line) {
        line = make('line');
        if (j - i === 2) line.setAttribute('class', 'extra');
        lines.set(key, line);
      }
      attr(line, 'x1', screen[i].x);
      attr(line, 'y1', screen[i].y);
      attr(line, 'x2', screen[j].x);
      attr(line, 'y2', screen[j].y);
      if (!line.parentNode) svg.insertBefore(line, circles[0]);
    }
    for (const [key, line] of lines) {
      if (line.parentNode && !visible.has(key)) svg.removeChild(line);
    }

    // Compare numeric positions: CSSOM can round fractional pixels on readback.
    for (const [button, i] of handles) {
      if (previous[i]?.x !== screen[i].x) button.style.left = `${screen[i].x}px`;
      if (previous[i]?.y !== screen[i].y) button.style.top = `${screen[i].y}px`;
    }
    previous = screen;
    const label = globalThis.document?.documentElement?.lang==='en' ? `${edges.length} pairs` : `${edges.length} 条线`;
    if (output.textContent !== label) output.textContent = label;
    return edges.length;
  };
}
