// Validate the same door leaves, furnishings and arrival paths used in the browser.
import assert from 'node:assert/strict';
import { layout, preview } from './props.mjs';
import { approach, lakeSpot, localPoint } from '../outside.js';
import { createCollision } from '../collision.mjs';
import { roomObstacles } from '../roomkit.mjs';

const scene=layout();
const {features,walk,inside,outside,entrances}=scene;
const base=createCollision(features,walk);
const obstacles=[...inside.obstacles,...outside.obstacles,...roomObstacles(walk,1)];
const campus=createCollision(features,walk,obstacles);
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
const room=p=>campus.insideBuilding(...p);
const within=(p,q)=>assert.ok(distance(p,q)<.0001,JSON.stringify([p,q]));

assert.ok(campus.canStand(...lakeSpot) && !room(lakeSpot));
// Keep solid planting and lights out of the illustrative 8 m carriageway.
// Some mapped ways have very long edges, so distance to a vertex is not enough.
const roadEdges = features.filter(f=>f.kind==='road')
  .flatMap(({outer})=>outer.slice(1).map((p,i)=>[outer[i],p]));
function offRoad([x,y], radius, name) {
  for (const [[a,b],[c,d]] of roadEdges) {
    const u=c-a, v=d-b;
    const t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)));
    assert.ok(Math.hypot(x-a-t*u,y-b-t*v) >= 4+radius, name+' overlaps the road at '+[x,y]);
  }
}
for (const tree of walk.trees) offRoad(tree,.35,'tree');
for (const {center,radius,kind} of walk.posts) offRoad(center,radius,kind);
for (const {ring,kind} of walk.front.blocks) {
  for (const p of ring) offRoad(p,0,kind);
}
// Walk from the far end of each bridge all the way through the lab's
// new colonnade. Check both margins as well as the centre of the path.
for (const {a, b, approach:ends} of walk.bridges) {
  const axis=b.map((v,i)=>(v-a[i])/distance(a,b));
  for (const offset of [-1.85,0,1.85]) {
    const shift=[-axis[1]*offset,axis[0]*offset];
    const start=a.map((v,i)=>v+shift[i]);
    const end=ends[1].map((v,i)=>v+shift[i]-axis[i]);
    within(campus.move(...start,end[0]-start[0],end[1]-start[1]),end);
    within(campus.move(...end,start[0]-end[0],start[1]-end[1]),start);
  }
}
assert.equal(inside.actions.length,walk.doors.filter(d=>!d.open).length);
assert.deepEqual(walk.doors.filter(d=>d.open).map(d=>d.id),['A','C']);
assert.equal(inside.exhibits.length,5);
for (const {id,point,title,text} of inside.exhibits) {
  assert.ok(title && text && id==='library');
  const door=walk.doors.find(d=>d.id===id);
  const visitor=[point[0]+door.out[0],point[1]+door.out[1]];
  assert.ok(campus.canStand(...visitor) && room(visitor)===id,title);
  assert.equal(campus.heightAt(...visitor),door.stairs.rise);
}
// Exercise the three additional entrances with furnishings and posts enabled.
assert.deepEqual(walk.arcades.map(a=>a.side),['E','F','G']);
for (const {side,id,outer,inner,ring,width,planters} of walk.arcades) {
  const f=features.find(f=>f.id===id);
  const [x,y]=outer.center,[u,v]=outer.out;
  const p=(s,d)=>[x-v*s-u*d,y+u*s-v*d];
  const length=distance(outer.center,inner.center);
  within(p(0,length),inner.center);
  assert.ok(length>20 && length<38 && width>5);
  for (const [wall,{center,edge,out}] of [[f.outer,outer],[f.holes[ring],inner]]) {
    const a=wall[edge],b=wall[(edge+1)%wall.length];
    const n=distance(a,b);
    within(out,[(b[1]-a[1])/n,(a[0]-b[0])/n]);
    assert.ok(Math.abs(distance(a,center)+distance(center,b)-n)<.0001);
  }
  for (const s of [-2,0,2]) {
    const start=p(s,-10),end=p(s,length+5);
    assert.ok(!room(start) && room(p(s,9))===id && !room(end));
    assert.equal(campus.courtyard(...end)?.side,side);
    within(campus.move(...start,end[0]-start[0],end[1]-start[1]),end);
    within(campus.move(...end,start[0]-end[0],start[1]-end[1]),start);
  }
  for (const t of planters) {
    assert.equal(campus.courtyard(...t)?.side,side);
    assert.ok(!campus.canStand(...t));
  }
}
for (const {kind,ring} of walk.front.blocks) {
  const mid=ring.reduce(([x,y],[a,b])=>[x+a/ring.length,y+b/ring.length],[0,0]);
  assert.ok(!campus.canStand(...mid),kind+' missing collision');
}
assert.ok(!campus.canStand(...walk.swing.center));
for (const d of [6.5,4,2.6,1.5,1]) {
  const p=walk.swing.center.map((v,i)=>v+d*walk.swing.out[i]);
  assert.ok(campus.canStand(...p) && !room(p),'G swing approach');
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
  if (door.open) {
    assert.ok(!outside.motions.has(id) && !inside.actions.find(a=>a.id===id));
    const through=localPoint(door,0,-13.3);
    within(campus.move(...p,through[0]-p[0],through[1]-p[1]),through);
    continue;
  }
  const closed=campus.move(...p,-50*nx,-50*ny);
  within(closed,localPoint(door,0,.66));
  const entry=entrances.children.find(o=>o.userData.entrance===id);
  const left=entry.getObjectByName('左门扇'), right=entry.getObjectByName('右门扇');
  assert.equal(left.parent.position.y,door.stairs?.rise || 0,id+' door datum');
  assert.equal(scene.rooms.children.find(o=>o.userData.entrance===id).position.y,.08+(door.stairs?.rise||0));
  for (const t of [0,.5,1]) {
    outside.motions.get(id)(t);
    const w=door.width||4.8;
    assert.ok(Math.abs(left.position.x+w/4+(w/2+.01)*t)<1e-6 && right.position.x===-left.position.x);
  }
  campus.setDoor(id,true);
  const insidePoint=campus.move(...closed,-15*nx,-15*ny);
  assert.equal(room(insidePoint),id);
  const activity=inside.actions.find(a=>a.id===id);
  assert.ok(activity.title && activity.text && distance(insidePoint,activity.point)<2.56,
    id+' interaction must still be available at the front of the lectern');
  const exitDistance=id==="library"?14:8;
  const back=campus.move(...insidePoint,exitDistance*nx,exitDistance*ny);
  assert.ok(campus.canStand(...back) && !room(back),id+' exit');
  campus.setDoor(id,false);
  outside.motions.get(id)(0);
}

const {groups,shapes}=preview(scene);
const suites=walk.storeys.flatMap(p=>p.rooms.flatMap(r=>r.uses));
assert.equal(groups.length,walk.doors.length+inside.actions.length+suites.length);
assert.equal(groups.filter(g=>g.floor).length,suites.length);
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
