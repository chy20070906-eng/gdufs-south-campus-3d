// Run with: node tools/test-walk.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCollision } from '../collision.mjs';

const read = name => JSON.parse(readFileSync(new URL('../data/' + name, import.meta.url), 'utf8'));
const { features } = read('campus.json');
const walk = read('walk.json');
const campus = createCollision(features, walk);

function near([x, y], [a, b]) {
  assert.ok(Math.hypot(x - a, y - b) < 1e-4, `Expected [${a}, ${b}], got [${x}, ${y}]`);
}

// Exercise both directions at model entrances, including the last edge of a
// ring and oblique walls. Check the centre and both sides of the opening.
const buildings = features.filter(f => f.kind === 'building');
assert.deepEqual(walk.doors.map(d => d.id).sort(), buildings.map(f => f.id).sort());
for (const { id, edge, center: [x, y], out: [nx, ny], stairs, shift=0,open,width=4.8 } of walk.doors) {
  const { outer } = buildings.find(f => f.id === id);
  const a = outer[edge], b = outer[(edge + 1) % outer.length];
  near([x, y], [(a[0] + b[0]) / 2-ny*shift, (a[1] + b[1]) / 2+nx*shift]);
  const point = (d, side = 0) => [x + nx * d - ny * side, y + ny * d + nx * side];
  const cross = (d, side) => campus.move(...point(d, side), -2 * d * nx, -2 * d * ny);
  assert.equal(campus.insideBuilding(...point(3)), null, id);
  assert.equal(campus.insideBuilding(...point(-3)), id);
  if (open) {
    assert.ok(['A','C'].includes(id));
    for (const side of [-1.7,0,1.7]) {
      const start=point(6,side), end=point(-13,side);
      assert.equal(campus.insideBuilding(...end),null);
      near(campus.move(...start,end[0]-start[0],end[1]-start[1]),end);
      near(campus.move(...end,start[0]-end[0],start[1]-end[1]),start);
    }
    continue;
  }
  assert.ok(!campus.canStand(x, y), id);
  near(cross(3), point(0.66));
  if (stairs) {
    const {rise,landing,run,width}=stairs;
    for (let i=0;i<=10;i++) {
      const h=campus.heightAt(...point(landing+run*i/10));
      assert.ok(Math.abs(h-rise*(1-i/10))<1e-5,id+' stairs');
    }
    assert.ok(campus.canStand(...point(landing)));
    assert.ok(!campus.canStand(...point(landing,width/2-.24)));
    assert.ok(Math.abs(campus.heightAt(...point(-3))-rise)<1e-5);
  }
  campus.setDoor(id, true);
  assert.ok(campus.canStand(x, y), id);
  const margin=width/2-.9;
  for (const side of [-margin, 0, margin]) {
    near(cross(3, side), point(-3, side));
    near(cross(-3, side), point(3, side));
  }
  assert.ok(!campus.canStand(...point(0,width/2-.15)),id);
  near(cross(3,width/2+.13),point(0.66,width/2+.13));
  campus.setDoor(id, false);
  near(cross(-3), point(-0.66));
}

for (const f of features) {
  if (f.kind === 'water') {
    for (const p of f.outer) {
      if (campus.canStand(...p)) assert.ok(campus.onBridge(...p),'Unprotected shore '+p);
    }
  } else if (f.kind === 'bridge') {
    const centre = f.outer.reduce(([x, y], [u, v]) => [x + u, y + v], [0, 0])
      .map(n => n / f.outer.length);
    assert.ok(campus.canStand(...centre));
    assert.equal(campus.insideBuilding(...centre), null);
  }
}
assert.deepEqual(walk.bridges.map(b=>b.side),['E','F','G']);
const noDecks=createCollision(features,{...walk,bridges:[]});
for (const {a,b,width,side,rise} of walk.bridges) {
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const u=(b[0]-a[0])/length, v=(b[1]-a[1])/length;
  const at=(s,t=0)=>[a[0]+u*s-v*t,a[1]+v*s+u*t];
  const mid=at(length/2);
  assert.equal(campus.onBridge(...mid)?.side,side);
  assert.ok(!noDecks.canStand(...mid));
  assert.ok(Math.abs(campus.heightAt(...mid)-rise)<1e-5);
  for (const direction of [-1,1]) {
    for (const offset of [-1.85,0,1.85]) {
      const from=at(direction===1?-3:length+3,offset);
      const to=at(direction===1?length+3:-3,offset);
      assert.ok(noDecks.canStand(...from) && noDecks.canStand(...to));
      near(campus.move(...from,to[0]-from[0],to[1]-from[1]),to);
    }
    const edge=at(length/2,direction*(width/2-.13-.52));
    near(campus.move(...mid,-v*direction*50,u*direction*50),edge);
    assert.ok(!campus.canStand(...at(length/2,direction*(width/2+1))));
  }
  for (let i=0;i<100;i++) {
    const p=at(i*length/100);
    assert.ok(campus.canStand(...p) && Math.abs(campus.heightAt(...p)-4*rise*(i/100)*(1-i/100))<.0001);
  }
}
for (const p of walk.boundary) assert.ok(!campus.canStand(...p));
for (const enabled of [true, false, true]) {
  campus.setTrees(enabled);
  for (const p of walk.trees) {
    const blocked = walk.posts.some(({center,radius})=>Math.hypot(center[0]-p[0],center[1]-p[1])<radius+.36);
    assert.equal(campus.canStand(...p), !enabled && !blocked);
  }
  for (const {center} of walk.posts) assert.ok(!campus.canStand(...center));
}

// A closed building retains the walker within its own perimeter, including
// its walkable open-air courtyard, even after long oblique movements.
for (const { id, center, out } of walk.doors.filter(d=>!d.open && d.id!=='teaching')) {
  let p = center.map((c, i) => c - 2 * out[i]);
  for (let i = 0; i < 65; i++) {
    const a = 2.4 * i;
    p = campus.move(...p, 17 * Math.cos(a), 17 * Math.sin(a));
    assert.ok(campus.canStand(...p), id);
    assert.equal(campus.insideBuilding(...p) ?? campus.courtyard(...p)?.id, id);
  }
}

// Isolate collision cases with known clearances and deliberately large moves.
const rect = (x, y, u, v) => [[x, y], [u, y], [u, v], [x, v]];
const scene = createCollision([
  { id: 'room', kind: 'building', outer: rect(0, 0, 20, 20), holes: [rect(8, 8, 12, 12)] },
  { kind: 'water', outer: rect(-20, 0, -10, 10) },
], {
  doors: [], boundary: rect(-30, -30, 30, 30), trees: [[0, -10]],
}, [
  rect(4, 3, 4.05, 7), // thin prop
  [[-20, -10], [-15, -5], [-10, -10], [-15, -15]], // rotated table
]);
assert.equal(scene.insideBuilding(10, 10), null);
assert.equal(scene.insideBuilding(10, 5), 'room');
for (const p of [[10, 10], [-15, 5], [-15, -10], [4.02, 6], [31, 0]]) {
  assert.ok(!scene.canStand(...p));
}
near(scene.move(10, 3, 0, 25), [10, 7.34]); // courtyard wall
near(scene.move(2, 6, 25, 0), [3.64, 6]); // thin prop
near(scene.move(-25, 5, 50, 0), [-20.83, 5]); // lake bank
near(scene.move(25, 25, 50, 50), [29.64, 29.64]); // plinth corner
near(scene.move(25, 3, -11, 8), [20.66, 11]); // slide along a wall
near(scene.move(5, 5, -9, -8), [0.66, 0.66]); // slide past the prop into a corner
near(scene.move(-20, -5, 6, -6), [-17.5 - 0.36 / Math.SQRT2, -7.5 + 0.36 / Math.SQRT2]);
near(scene.move(0, -25, 0, 50), [0, -10.36 - 0.35]);
scene.setTrees(false);
near(scene.move(0, -25, 0, 20), [0, -5]);
console.log(`Walk checks passed for ${walk.doors.length} entrances, ${walk.bridges.length} bridges, ${walk.trees.length} trees and obstacle fixtures.`);
