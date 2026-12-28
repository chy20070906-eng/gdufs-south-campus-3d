// Validate the same door leaves, furnishings and arrival paths used in the browser.
import assert from 'node:assert/strict';
import { layout, preview } from './props.mjs';
import { approach, lakeSpot, localPoint } from '../outside.js';
import { createCollision } from '../collision.mjs';

const scene=layout();
const {features,walk,inside,outside,entrances}=scene;
const base=createCollision(features,walk);
const obstacles=[...inside.obstacles,...outside.obstacles];
const campus=createCollision(features,walk,obstacles);
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
const room=p=>campus.insideBuilding(...p);
const within=(p,q)=>assert.ok(distance(p,q)<.0001,JSON.stringify([p,q]));

assert.ok(campus.canStand(...lakeSpot) && !room(lakeSpot));
assert.equal(inside.actions.length,walk.doors.length);
assert.equal(inside.exhibits.length,2);
for (const {id,point,title,text} of inside.exhibits) {
  assert.ok(title && text && id==='library');
  const door=walk.doors.find(d=>d.id===id);
  const visitor=[point[0]+door.out[0],point[1]+door.out[1]];
  assert.ok(campus.canStand(...visitor) && room(visitor)===id,title);
  assert.equal(campus.heightAt(...visitor),door.stairs.rise);
}
for (const block of inside.obstacles) {
  const building=room(block[0]);
  assert.ok(building && block.every(p=>room(p)===building && base.canStand(...p)),
    'Furniture crosses an exterior or courtyard wall at '+block[0]);
}
for (const block of outside.obstacles) {
  assert.ok(block.every(p=>!room(p) && base.canStand(...p)), 'Blocked approach at '+block[0]);
}
for (const seat of [...inside.seats,...outside.benches]) {
  assert.equal(room(seat.point),seat.id ?? null);
  assert.ok(!campus.canStand(...seat.point),'Missing seat collider');
  const radius=seat.id?1.4:2.2;
  const accessible=Array.from({length:24},(_,i)=>i*Math.PI/12).some(a=>{
    const p=[seat.point[0]+Math.cos(a)*radius,seat.point[1]+Math.sin(a)*radius];
    return room(p)===room(seat.point) && campus.canStand(...p);
  });
  assert.ok(accessible,'No standing space near '+seat.point);
}

for (const door of walk.doors) {
  const {id,out:[nx,ny]}=door;
  const p=approach(door);
  assert.ok(campus.canStand(...p) && !room(p),id);
  const closed=campus.move(...p,-50*nx,-50*ny);
  within(closed,localPoint(door,0,.66));
  const entry=entrances.children.find(o=>o.userData.entrance===id);
  const left=entry.getObjectByName('左门扇'), right=entry.getObjectByName('右门扇');
  assert.equal(left.parent.position.y,door.stairs?.rise || 0,id+' door datum');
  assert.equal(scene.rooms.children.find(o=>o.userData.entrance===id).position.y,.08+(door.stairs?.rise||0));
  for (const t of [0,.5,1]) {
    outside.motions.get(id)(t);
    assert.ok(Math.abs(left.position.x+1.2+2.41*t)<1e-6 && right.position.x===-left.position.x);
  }
  campus.setDoor(id,true);
  const insidePoint=campus.move(...closed,-15*nx,-15*ny);
  assert.equal(room(insidePoint),id);
  const activity=inside.actions.find(a=>a.id===id);
  assert.ok(activity.title && activity.text && distance(insidePoint,activity.point)<2.56,
    id+' interaction must still be available at the front of the lectern');
  const back=campus.move(...insidePoint,8*nx,8*ny);
  assert.ok(campus.canStand(...back) && !room(back),id+' exit');
  campus.setDoor(id,false);
  outside.motions.get(id)(0);
}

const {groups,shapes}=preview(scene);
assert.equal(groups.length,walk.doors.length*2);
let count=0;
for (const {id,parts} of groups) {
  for (const [name,pieces] of Object.entries(parts)) {
    assert.ok(name && !name.includes('undefined') && pieces.length,id);
    for (const [index,color,matrix] of pieces) {
      assert.ok(shapes[index] && /^(glass|[0-9a-f]{6})$/.test(color));
      assert.ok(matrix.length===16 && matrix.every(Number.isFinite));
    }
    count++;
  }
}
console.log('Layout checks passed for '+inside.actions.length+' activities, '+
  (inside.seats.length+outside.benches.length)+' seats and '+count+' editable prop groups.');
