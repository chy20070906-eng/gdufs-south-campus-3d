// The map, player, models and seating must all describe the same A–D rooms.
// Includes the real collision engine and curved desk geometry, without WebGL.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {createTraveller} from '../levels.mjs';
import {at,datum,distance,local} from '../space.mjs';
import {furnishRoom,roomObstacles} from '../roomkit.mjs';
import {findStops,floorStops,source} from '../roomindex.mjs';

const {features,walk,inside,outside}=layout();
const all=walk.storeys.flatMap(p=>Array.from({length:p.count},(_,j)=>floorStops(p,j+1)).flat());
const actor=createTraveller(features,walk,n=>[...roomObstacles(walk,n),
  ...(n===1?[...inside.obstacles,...outside.obstacles]:[])]);
const rooms=all.filter(g=>g.use?.west);
const numbers=new Set(rooms.map(g=>g.use.west));
assert.deepEqual([...numbers].sort(),[
  'A509','B109','B208','B301','B306','B403','C103','C201','C308',
  'D102','D306','D308','D312','D402','D410','D506',
]);
assert.equal(rooms.length,numbers.size);
let samples=0,seats=0,mirrors=0;
for(const {plan,o,n,use} of rooms) {
  const {west:key,tiers}=use;
  assert.equal(key[0],plan.id);
  assert.equal(+key[1],n);
  assert.ok(source(use.ref));
  if(use.also)assert.ok(source(use.also));
  assert.equal(findStops(all,'博学楼'+key)[0].o,o);
  const kit=furnishRoom(o,n);
  const parts=[];
  const rendered=furnishRoom(o,n,(x,t,y,w,d,h,col,kind)=>parts.push({x,t,y,w,d,h,col,kind}));
  assert.deepEqual(kit.blocks,rendered.blocks,key);
  assert.deepEqual(kit.seats,rendered.seats,key);
  if(kit.gloss) {
    mirrors++;
    const surface=parts.filter(p=>p.kind==='polished');
    assert.ok(surface.length);
    for(const p of surface)assert.ok(Math.abs(p.y+p.h/2-kit.gloss)<1e-5);
  }
  if(kit.screen) {
    const size=kit.screen;
    assert.ok(size.y>size.h && size.dx>.1 && size.w<o.depth);
    assert.ok(parts.some(p=>Math.abs(p.x+o.width*.5-size.dx)<.015 && p.d>=size.w));
  }
  if(!tiers)continue;
  const base=datum(plan,n),d=o.depth;
  const front=tiers.start-.127,back=tiers.start+tiers.step*(tiers.rows-.5);
  for(const side of [-1,1]) {
    const aisle=key==='D102'?.784:.879;
    const path=x=>at(o,x,side===1?d-aisle:aisle);
    let q=path(front);
    assert.ok(actor.place(n,q),key+' aisle');
    for(const step of [1,-1]) {
      let previous=actor.height(q);
      for(let j=0;j<=200;j++) {
        const f=step===1?j/200:1-j/200;
        const p=path(front+(back-front)*f);
        q=actor.move(...q,p[0]-q[0],p[1]-q[1]);
        assert.ok(distance(p,q)<.001,key+' blocked aisle '+side+' at '+j);
        const h=actor.height(q);
        assert.ok((h-previous)*step>=-1e-5 && Math.abs(h-previous)<.048,key+' step');
        assert.ok(h-base+1.94<plan.pitch-.48);
        previous=h;
        samples++;
      }
      assert.ok(Math.abs(previous-base-(step===1?(tiers.rows-1)*tiers.rise:0))<1e-5,key+" "+step+" "+previous+" base "+base);
    }
  }
  for(const seat of kit.seats) {
    const [x]=local(o,seat.point),i=Math.max(0,Math.floor((x-tiers.start)/tiers.step));
    assert.ok(Math.abs(actor.height(seat.point)-base-i*tiers.rise)<1e-5,key+' seat');
    assert.ok(Math.abs(Math.hypot(...seat.dir)-1)<1e-6);
    seats++;
  }
}
assert.equal(mirrors,6);
console.log(numbers.size+' Boxue room numbers, '+mirrors+' lacquered tables, '+seats+
  ' C201 and D102 seats, '+samples+' aisle steps verified.');
