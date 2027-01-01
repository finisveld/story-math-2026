import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, project } from './unit.mjs';
import { createRenderer } from './render.mjs';

function setup(label = '') {
  const rect = { left: 31, top: 97, width: 320, height: 480 };
  const writes = [];
  const announcements = [];

  function node(localName) {
    const attrs = new Map();
    return {
      localName, children: [], parentNode: null,
      getAttribute(name) { return attrs.get(name) ?? null; },
      setAttribute(name, value) { writes.push(name); attrs.set(name, String(value)); },
      appendChild(child) { this.insertBefore(child, null); },
      insertBefore(child, before) {
        assert.equal(child.parentNode, null);
        const at = before ? this.children.indexOf(before) : this.children.length;
        assert.ok(at >= 0);
        writes.push('insert');
        this.children.splice(at, 0, child);
        child.parentNode = this;
      },
      removeChild(child) {
        assert.equal(child.parentNode, this);
        writes.push('remove');
        this.children.splice(this.children.indexOf(child), 1);
        child.parentNode = null;
      },
    };
  }

  const svg = node('svg');
  const buttons = [0, 1].map(() => ({
    style: new Proxy({}, {
      set(style, key, value) { writes.push(key); style[key] = value; return true; },
    }),
  }));
  const board = {
    get clientWidth() { return rect.width; },
    get clientHeight() { return rect.height; },
    getBoundingClientRect: () => ({ ...rect, width: rect.width * 1.45, height: rect.height * 1.45 }),
    querySelector: selector => selector === 'svg' ? svg : null,
    querySelectorAll: selector => selector === '[data-handle]' ? buttons : [],
    ownerDocument: {
      createElementNS(ns, tag) {
        assert.equal(ns, 'http://www.w3.org/2000/svg');
        writes.push('create');
        return node(tag);
      },
    },
  };
  const output = {
    get textContent() { return label; },
    set textContent(value) { writes.push('text'); announcements.push(value); label = value; },
  };
  return { rect, svg, buttons, output, writes, announcements, draw: createRenderer(board, output) };
}

// Identify lines by their actual endpoints, not their order in the SVG.
function frame({ rect, svg, buttons, output, draw }, offset, expected) {
  const ids = expected.split(' ');
  assert.equal(draw(offset), ids.length);
  assert.equal(output.textContent, `${ids.length} 条线`);
  const { width, height } = rect;
  assert.equal(svg.getAttribute('viewBox'), `0 0 ${width} ${height}`);
  const { points } = layout(offset.x, offset.y);
  const [A, B, C, D] = points.map(project(width, height, 24).toScreen);
  const at = { A, B, C, D };
  for (const [button, p] of [[buttons[0], D], [buttons[1], C]]) {
    assert.equal(button.style.left, `${p.x}px`);
    assert.equal(button.style.top, `${p.y}px`);
  }

  const lines = svg.children.filter(n => n.localName === 'line');
  const circles = svg.children.filter(n => n.localName === 'circle');
  assert.equal(lines.length, ids.length);
  assert.equal(circles.length, 2);
  const nodes = { A: circles[0], B: circles[1], C: buttons[1], D: buttons[0] };
  for (const id of ['A', 'B']) {
    assert.equal(nodes[id].getAttribute('r'), '6');
    assert.equal(Number(nodes[id].getAttribute('cx')), at[id].x);
    assert.equal(Number(nodes[id].getAttribute('cy')), at[id].y);
  }
  for (const id of ids) {
    const a = at[id[0]];
    const b = at[id[1]];
    const line = lines.find(n => Number(n.getAttribute('x1')) === a.x && Number(n.getAttribute('y1')) === a.y
      && Number(n.getAttribute('x2')) === b.x && Number(n.getAttribute('y2')) === b.y);
    assert.ok(line, `missing ${id}`);
    assert.equal(line.getAttribute('class'), id === 'AC' || id === 'BD' ? 'extra' : null);
    nodes[id] = line;
  }
  return nodes;
}

function retained(before, after) {
  for (const id of Object.keys(before)) {
    if (after[id]) assert.equal(after[id], before[id], `replaced ${id}`);
  }
}

const square = { x: 0, y: 1 };
const right = { x: 0.5, y: Math.sqrt(3) / 2 };
const left = { x: -0.5, y: right.y };

test('repeated and scrolled frames make no writes, including to a correct initial count', () => {
  const f = setup('4 条线');
  const first = frame(f, square, 'AB AD BC CD');
  assert.deepEqual(f.announcements, []);
  f.writes.length = 0;
  for (let i = 0; i < 5; i++) {
    f.rect.top -= 100;
    retained(first, frame(f, { ...square }, 'AB AD BC CD'));
  }
  assert.deepEqual(f.writes, []);
});

test('resizing reprojects the same SVG nodes and buttons without reannouncing', () => {
  const f = setup();
  const first = frame(f, right, 'AB AD BC BD CD');
  Object.assign(f.rect, { width: 1440, height: 280 });
  retained(first, frame(f, right, 'AB AD BC BD CD'));
  assert.deepEqual(f.announcements, ['5 条线']);
  f.writes.length = 0;
  assert.equal(f.draw(right), 5);
  assert.deepEqual(f.writes, []);
});

test('swap diagonals at the same count and backtrack without replacing shared edges', () => {
  const f = setup();
  const start = frame(f, square, 'AB AD BC CD');
  const r = frame(f, right, 'AB AD BC BD CD');
  const l = frame(f, left, 'AB AC AD BC CD');
  retained(start, r);
  retained(r, l);
  assert.equal(r.BD.parentNode, null);
  retained(r, frame(f, right, 'AB AD BC BD CD'));
  assert.equal(l.AC.parentNode, null);
  retained(start, frame(f, { x: 0.3, y: 0.8 }, 'AB CD'));
  retained(start, frame(f, square, 'AB AD BC CD'));
  assert.deepEqual(f.announcements, ['4 条线', '5 条线', '2 条线', '4 条线']);
});

test('zero or padding-only sizes leave both an empty and a painted board untouched', () => {
  const f = setup();
  for (const [width, height] of [[0, 480], [320, 0], [48, 480], [320, 48]]) {
    Object.assign(f.rect, { width, height });
    assert.equal(f.draw(square), null);
  }
  assert.deepEqual(f.writes, []);
  f.rect.height = 480;
  const first = frame(f, square, 'AB AD BC CD');
  f.writes.length = 0;
  f.rect.width = 0;
  assert.equal(f.draw(left), null);
  f.rect.width = 320;
  retained(first, frame(f, square, 'AB AD BC CD'));
  assert.deepEqual(f.writes, []);
});

test('arbitrary drag offsets include diagonal-only layouts and clamped positions', () => {
  const f = setup();
  const offset = { x: 0.4, y: 0.8 };
  const first = frame(f, offset, 'AB BD CD');
  offset.x = -0.4;
  retained(first, frame(f, offset, 'AB AC CD'));
  retained(first, frame(f, { x: 0.6, y: 0.8 }, 'AB AD BC CD'));
  retained(first, frame(f, { x: -0.231, y: 1.17 }, 'AB CD'));
  frame(f, { x: 4, y: -1 }, 'AB CD');
  f.writes.length = 0;
  frame(f, { x: 0.75, y: 0.55 }, 'AB CD');
  assert.deepEqual(f.writes, []);
});
