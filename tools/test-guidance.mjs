// Follow the public routing API, then walk each segment with an actual
// traveller. Assertions catch corners that would require a position reset.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {createTraveller} from '../levels.mjs';
import {roomObstacles} from '../roomkit.mjs';
import {approach,viewpoints,gardenViews} from '../outside.js';
import {at,distance,venueStops} from '../space.mjs';
import {journey,landing} from '../route.mjs';

const {walk,features,inside,outside}=layout();
const actor=createTraveller(features,walk,n=>[...roomObstacles(walk,n),
  ...(n===1?[...inside.obstacles,...outside.obstacles]:[])]);
const plans=new Map(walk.storeys.map(p=>[p.id,p]));
const start=id=>approach(walk.doors.find(o=>o.id===id));
const issues=[];
let count=0,length=0;
const run=(id,n,p,goal)=>{
  assert.ok(actor.place(n,p),id+' invalid starting position');
  for (const d of walk.doors) actor.floorWorld(1).setDoor(d.id,false);
  const now=performance.now();
  const path=journey(actor,walk,p,goal);
  const elapsed=performance.now()-now;
  if(elapsed>500) console.log('Slow path',id,Math.round(elapsed),'ms');
  if (!path) return issues.push(id+' no route');
  for (const {point,door} of path.steps) {
    if (door) actor.floorWorld(1).setDoor(door,true);
    for (let j=0;distance(p,point)>.000001;j++) {
      const d=distance(p,point);
      const t=Math.min(1,(.24+.171*(j%9))/d);
      const q=actor.move(...p,(point[0]-p[0])*t,(point[1]-p[1])*t);
      if (distance(q,point)>d*(1-t)+.0001 || j>4000) {
        return issues.push(id+' collision '+p+' -> '+point);
      }
      length+=distance(q,p);
      p=q;
    }
  }
  assert.ok(distance(p,goal.point)<.002 && actor.level===goal.level && !actor.flight,id);
  count++;
};

for (const plan of plans.values()) {
  const id=plan.id, from=start(id);
  for (const [type,list] of [['room',plan.rooms],['stair',plan.cores],['lift',plan.lifts],['venue',venueStops(plan)]]) {
    for (const o of list) {
      const n=type==='venue'?1:o.last || plan.count;
      const point=landing(o,type,n,plan);
      run(o.key+' up',1,from,{plan,level:n,point});
      run(o.key+' down',n,point,{level:1,point:from});
    }
  }
  run('Campus A to '+id,1,start('A'),{level:1,point:from});
}
for(const [key,{point}] of Object.entries(viewpoints)) run(key,1,start('A'),{level:1,point});
for (const [key,{point}] of Object.entries(gardenViews(walk))) {
  const yard=actor.floorWorld(1).courtyard(...point);
  assert.equal(yard?.key || 'garden-'+yard?.side,key);
  const {center,out}=yard.inner;
  const lobby=center.map((x,i)=>x-2.52*out[i]);
  run('Garden from A '+key,1,start('A'),{level:1,point});
  run('Inside '+key,1,point,{level:1,point:lobby});
  run('Exit '+key,1,point,{level:1,point:start(yard.id)});
}
for(const links of Object.values(walk.links)) {
  const [p,q]=links.map(([id])=>plans.get(id));
  run('bridge '+p.id+q.id,2,at(p.cores[0],-1,-1.27),
    {level:4,plan:q,point:at(q.cores[0],1,-1.27)});
}
assert.deepEqual(issues,[]);
console.log('Guidance verified on '+count+' journeys, including the stairs, seats, stage, doors and bridges ('+Math.round(length)+' m).');
