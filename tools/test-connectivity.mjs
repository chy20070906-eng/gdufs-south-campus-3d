// Can a walking visitor reach every outdoor destination without teleporting?
// Flood-fill a one-metre grid. Use the actual player movement for every edge,
// so two legal points on opposite sides of an obstacle do not form a shortcut.
import assert from 'node:assert/strict';
import { layout } from './props.mjs';
import { approach, viewpoints } from '../outside.js';
import { createCollision } from '../collision.mjs';
import { fullView } from '../minimap.js';
import { roomObstacles } from '../roomkit.mjs';

const { features, walk, inside, outside } = layout();
const world = createCollision(features, walk, [...inside.obstacles, ...outside.obstacles,...roomObstacles(walk,1)]);
const { left, top, width } = fullView;
const size = Math.ceil(width) + 1;
const point = i => [left + i % size, top - Math.floor(i / size)];
const index = ([x, y]) => Math.round(x - left) + Math.round(top - y) * size;
const close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-5;
function reaches([x,y], [a,b]) {
  return close(world.move(x, y, a - x, b - y), [a,b]);
}
const targets = new Map(Object.entries(viewpoints).map(([name, view]) => [name, view.point]));
for (const door of walk.doors) targets.set(door.id, approach(door));
for (const { inner, outer, side } of walk.arcades) {
  targets.set('arcade ' + side, outer.center.map((v,i) => v + 10 * outer.out[i]));
  targets.set('court ' + side, inner.center.map((v,i) => v + 4 * inner.out[i]));
}
for (const { side, a, b } of walk.bridges) targets.set('bridge ' + side, a.map((v,i) => (v + b[i]) / 2));
targets.set('swing', walk.swing.center.map((v,i) => v + walk.swing.out[i] * 6.5));

const start = viewpoints.tower.point;
const queue = [index(start)];
const state = new Uint8Array(size * size);
assert.ok(reaches(start, point(queue[0])));
state[queue[0]] = 1;
for (let i = 0; i < queue.length; i++) {
  const cell = queue[i], from = point(cell);
  for (const delta of [1, -1, size, -size]) {
    const next = cell + delta;
    if (state[next]) continue;
    const p = point(next);
    if (!world.canStand(...p)) {
      state[next] = 2;
    } else if (reaches(from, p)) {
      state[next] = 1;
      queue.push(next);
    }
  }
}
for (const [name, p] of targets) {
  let connected = false;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const cell = index(p) + size * i + j;
      if (state[cell] === 1 && reaches(point(cell), p) && reaches(p, point(cell))) connected = true;
    }
  }
  assert.ok(connected, 'No walking path from clock tower to ' + name);
}
console.log('Walking routes from clock tower verified for ' + targets.size + ' destinations with glass doors closed.');
