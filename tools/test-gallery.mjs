// Walk the laboratory gallery without floor teleports. Idle world positions
// on the unguarded side of a rail would fall off the visual floor.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {createTraveller,stairRoute} from '../levels.mjs';
import {distance,at,local,datum,galleryEntrance} from '../space.mjs';
import {roomObstacles} from '../roomkit.mjs';
import {canRide} from '../cycling.mjs';
import {journey,landing} from '../route.mjs';
import {floorStops} from '../roomindex.mjs';
import {approach} from '../outside.js';

const {features,walk,inside,outside}=layout();
const actor=createTraveller(features,walk,n=>[...roomObstacles(walk,n),
  ...(n===1?[...inside.obstacles,...outside.obstacles]:[])]);
const plan=walk.storeys.find(p=>p.id==='lab'),g=plan.gallery;
const [lake,west,east]=g.stairs;
let p;
const spot=(s,d)=>at(g.frame,d,s);
const foot=stairRoute(lake,true)[0];
function go(q) {
  const initial=p;
  p=actor.move(...p,q[0]-p[0],q[1]-p[1]);
  assert.ok(distance(p,q)<1e-4,JSON.stringify([actor.level,actor.flight?.core.key,
    ...[initial,q,p].map(v=>local(g.frame,v))]));
}
function checkHeight(z) {
  assert.ok(Math.abs(actor.height(p)-z)<1e-5,actor.height(p)+' '+z);
}
let transitions=0;
for(const core of g.stairs) {
  for(let i=core.low;i<core.high;i++) for (const up of [true,false]) {
    const [from,to]=stairRoute(core,up);
    assert.ok(actor.place(up?i:i+1,from));
    p=from;
    const step=actor.approach(p);
    assert.ok(step && step.up===up && step.core===core,core.key+' at '+actor.level);
    go(at(core,0,core.run*.5));
    assert.ok(actor.flight);
    checkHeight(datum(plan,i+.5));
    // No escape to the outer face of a guardrail from the mid-flight.
    const side=at(core,core.width,core.run*.5);
    const result=actor.move(...p,side[0]-p[0],side[1]-p[1]);
    assert.ok(local(core,result)[0]<core.width/2);
    go(from);
    assert.equal(actor.level,up?i:i+1);
    for(let j=0;j<24;j++) {
      const k=up?j:23-j;
      const t=(core.run-core.rest)*(k+.5)/24+(k>=12?core.rest:0);
      go(at(core,0,t));
      checkHeight(datum(plan,i+(k+.5)/24));
    }
    go(to);
    assert.equal(actor.flight,null);
    assert.equal(actor.level,up?i+1:i);
    transitions++;
  }
}
assert.equal(canRide(actor.floorWorld(1),at(lake,0,1.2)),false);
assert.ok(!actor.place(1,at(lake,0,1.2)));
assert.ok(actor.place(1,foot));p=foot;
go(stairRoute(lake,true)[1]);
go(spot(134.417,6.318));
go(spot(105.68,6.318));
go(spot(134.417,6.318));
go(spot(134.417,3.375));
for(let n=2;n<5;n++) {
  const [a,b]=stairRoute(east,true);
  go(a);go(b);
  assert.equal(actor.level,n+1);
  go(spot(144.977,1.19));
  go(spot(139.536,1.19));
  go(spot(139.536,-2.48));
  go(spot(139.536,1.19));
  if(n<4) {
    go(spot(134.963,1.19));
    go(a);
  }
}
const e508=plan.rooms.find(o=>o.key==='labE508');
const insideRoom=landing(e508,'room',5,plan);
function follow(destination) {
  const trip=journey(actor,walk,p,destination);
  assert.ok(trip,'no walking route to '+destination.point);
  for (const q of trip.steps) {
    if(q.door)actor.floorWorld(1).setDoor(q.door,true);
    go(q.point);
  }
  assert.equal(actor.level,destination.level);
}
follow({plan,level:5,point:insideRoom});
follow({plan,level:2,point:spot(139.536,1.19)});
go(spot(134.417,1.19));
go(spot(134.417,8));
go(foot);
assert.equal(actor.level,1);
const door=approach(walk.doors.find(d=>d.id==='lab'));
for(let level=1;level<=plan.count;level++) for (const stop of floorStops(plan,level)) {
  if(!stop.o.straight)continue;
  assert.ok(actor.place(1,door));p=door;
  follow({plan:level===1?undefined:plan,level,point:landing(stop.o,stop.type,level,plan)});
  assert.equal(actor.approach(p)?.core.key,stop.o.key);
  if(level>1) {
    follow({plan,point:galleryEntrance(plan),level});
    assert.ok(local(g.frame,p)[0]<-2);
  }
  follow({level:1,point:door});
}
console.log(transitions+' exterior stair traversals, reversals, level 2 terrace, paths to the gallery and E508 verified.');
