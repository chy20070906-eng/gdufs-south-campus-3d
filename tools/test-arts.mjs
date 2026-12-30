// Exercise both A403 aisles with real collision and seating surfaces.
// Additional geometry checks use no DOM, GPU, network access or third-party data.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {createTraveller} from '../levels.mjs';
import {at,datum,distance,local} from '../space.mjs';
import {furnishRoom,roomObstacles} from '../roomkit.mjs';
import {contours,original,vessel,hide,side} from '../crafts.js';

const {features,walk}=layout();
const plan=walk.storeys.find(p=>p.id==='art');
const hall=plan.rooms.find(r=>r.key==='artA403');
const {tiers}=hall.uses[0],level=4;
const base=datum(plan,level);
const actor=createTraveller(features,walk,n=>roomObstacles(walk,n));
const kit=furnishRoom(hall,level);
const front=tiers.start-.596,back=tiers.start+tiers.step*(tiers.rows-.5);
for(const sign of [-1,1]){
  const path=x=>at(hall,x,hall.depth*.5+sign*2.951);
  let q=path(front);
  assert.ok(actor.place(level,q));
  for(const step of [1,-1]) {
    let prev=actor.height(q);
    for (let j=0;j<=180;j++){
      const u=step===1?j/180:1-j/180;
      const p=path(front+(back-front)*u);
      q=actor.move(...q,p[0]-q[0],p[1]-q[1]);
      assert.ok(distance(p,q)<.001,'obstructed side aisle');
      const h=actor.height(q);
      assert.ok((h-prev)*step>=-1e-6 && Math.abs(h-prev)<.06,'abrupt change in height');
      prev=h;
    }
    assert.ok(Math.abs(prev-base-(step===1?tiers.rise*(tiers.rows-1):0))<1e-5);
    assert.equal(actor.level,level);
  }
}
for(const s of kit.seats.filter(s=>s.caption==='坐到观众席')) {
  const [x]=local(hall,s.point);
  const index=Math.floor((x-tiers.start)/tiers.step);
  assert.ok(Math.abs(actor.height(s.point)-base-index*tiers.rise)<.0001);
}
assert.equal(original('clay').shape[1],contours[0][1][1]);
const extents=[[.05,.14],[.055,.215],[.036,.215],[.026,.215],[.132,.448]];
const profiles=contours.map(([,s])=>s);
for(let mask=0;mask<32;mask++)
  profiles.push(extents.map(([a,b],i)=>(mask>>i)&1?a:b));
for(const shape of profiles) {
  const geo=vessel(shape,24);
  geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  assert.ok(Math.abs(min.y)<1e-6&&Math.abs(max.y-shape[4])<1e-6);
  assert.ok(max.x<=.216 && min.x>=-.216);
  const {normal,position}=geo.attributes;
  for(let i=0;i<position.count;i++) assert.ok(Number.isFinite(normal.getY(i)));
  assert.ok(normal.getY(0)<-.96);
  assert.ok(normal.getY(normal.count-1)>.96);
  geo.dispose();
}
const pad=hide();
pad.computeBoundingBox();
assert.ok(Math.abs(pad.boundingBox.max.y-.018)<.0001);
assert.ok(Math.abs(pad.boundingBox.max.x-side/2-.003)<.0001);
assert.ok(pad.groups.length===2 && pad.groups[0].count>0);
pad.dispose();
console.log('A403 steps and seats, 35 wheel profiles, leather surface and edges verified.');
