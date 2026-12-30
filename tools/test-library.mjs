// Check the two independent openings, high auditorium, booth circulation,
// interaction targets and touch-down points using the actual walk engine.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {createTraveller} from '../levels.mjs';
import {at,datum,distance,local} from '../space.mjs';
import {furnishRoom,roomObstacles} from '../roomkit.mjs';
import {floorStops,source} from '../roomindex.mjs';

const {features,walk,inside,outside}=layout();
const plan=walk.storeys.find(p=>p.id==='library');
const actor=createTraveller(features,walk,n=>[...roomObstacles(walk,n),
  ...(n===1?[...inside.obstacles,...outside.obstacles]:[])]);
// Test the floor opening without upstairs computers occupying the same x,y.
const shell=createTraveller(features,walk,()=>[]);
const room=name=>plan.rooms.find(r=>r.key==='library'+name);
const hall=room('Auditorium'),pods=room('Research');
const all=plan.rooms.flatMap(r=>r.uses);
assert.equal(plan.count,6);
assert.equal(plan.rooms.length,37);
assert.equal(plan.lifts.length,2);
assert.ok(all.every(use=>use.scope==='floor' && source(use.ref) && use.library));
assert.equal(room('Journals').first,5);
assert.equal(pods.first,3);
assert.equal(plan.wells.length,2);
for (const [i,n] of [2,3].entries()) {
  const o=plan.wells[i],point=at(o,0,o.depth/2);
  assert.equal(o.last,n);
  assert.ok(!actor.floorWorld(n).canStand(...point),'accessible fall '+i);
  if(i===0) {
    const foot=at(plan.foyer,0,4.541);
    assert.ok(actor.floorWorld(1).canStand(...foot));
    for(const floor of [3,4,5,6])assert.ok(shell.floorWorld(floor).canStand(...foot));
  }
}
for(const stop of floorStops(plan,1).filter(g=>g.type==='venue')) {
  assert.ok(actor.floorWorld(1).canStand(...stop.o.spot));
  assert.ok(inside.exhibits.some(item=>distance(item.point,stop.o.spot)<.04));
}
const toggle=inside.service.toggle;
assert.equal(toggle(),true);
inside.service.animate(performance.now(),true);
assert.ok(inside.exhibits.find(i=>i.mode==='locker').title.includes('关上'));
assert.equal(toggle(),false);
inside.service.animate(performance.now(),true);
assert.ok(inside.exhibits.find(i=>i.mode==='locker').title.includes('打开'));

let positions=0;
function walkPath(o,points) {
  const n=o.first,base=datum(plan,n);
  let [x,t]=points[0],q=at(o,x,t);
  assert.ok(actor.place(n,q),'first point '+o.key);
  for(const [xx,tt,hh] of points){
    const count=Math.max(1,Math.ceil(Math.hypot(xx-x,tt-t)/.052));
    let prev=actor.height(q);
    for(let i=1;i<=count;i++){
      const target=at(o,x+(xx-x)*i/count,t+(tt-t)*i/count);
      q=actor.move(...q,target[0]-q[0],target[1]-q[1]);
      assert.ok(distance(q,target)<.001,o.key+' blocked near '+local(o,q).join('/'));
      assert.equal(actor.level,n);
      const height=actor.height(q);
      assert.ok(Math.abs(height-prev)<.053,'abrupt change in height');
      prev=height;
      positions++;
    }
    assert.ok(Math.abs(prev-base-hh)<.002,'flight profile '+[o.key,xx,tt,prev-base,hh]);
    [x,t]=[xx,tt];
  }
}
const {tiers}=hall.uses[0],m=hall.depth*.5;
const lastX=tiers.start+tiers.step*(tiers.rows-.5), lastH=(tiers.rows-1)*tiers.rise;
const stage=tiers.stage;
const path=[[hall.door,.689,0],[hall.door,m,stage.rise*stage.steps],
  [tiers.start-.365,m,0],[lastX,m,lastH]];
walkPath(hall,[...path,...path.reverse()]);
const kit=furnishRoom(hall,2);
for(const s of kit.seats) {
  const [x]=local(hall,s.point);
  const index=Math.floor((x-tiers.start)/tiers.step);
  assert.ok(Math.abs(actor.height(s.point)-datum(plan,2)-index*tiers.rise)<.001);
}
const booths=furnishRoom(pods,3);
for(const [offset,number] of [[6.299,4],[12.162,6]]) {
  const x=-pods.width/2+offset;
  const t=pods.depth/2-1.674;
  walkPath(pods,[[x,1.3,0],[x,t,0],[x,1.3,0]]);
  assert.equal(booths.seats.filter(s=>s.caption.includes(number+'人')).length,number);
}
console.log('Six library storeys, '+all.length+' service areas, two separate voids, '+
  kit.seats.length+' simulated auditorium seats and '+positions+' walking samples verified.');
