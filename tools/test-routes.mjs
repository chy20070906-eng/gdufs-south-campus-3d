// Use the same clearance, obstacles and movement as the viewer. Test
// horizontal access without opening an unrelated room or crossing a stair.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {at,containsFrame,distance,venueStops,local} from '../space.mjs';
import {aisleSeat} from '../stage.js';
import {createCollision} from '../collision.mjs';
import {roomObstacles} from '../roomkit.mjs';

const {features,walk,inside,outside}=layout();
const ground=[...inside.obstacles,...outside.obstacles];
const plans=walk.storeys;
const issues=[];
let checked=0;
for (let n=1;n<=Math.max(...plans.map(p=>p.count));n++) {
  const world=createCollision(features,walk,[...roomObstacles(walk,n),...(n===1?ground:[])],n);
  for (const plan of plans) {
    if (n>plan.count) continue;
    const id=plan.id;
    const targets=new Map();
    const door=walk.doors.find(d=>d.id===id);
    if (n===1) targets.set('entry',door.center.map((x,i)=>x-1.1*door.out[i]));
    if (n===1) for (const o of venueStops(plan)) targets.set(o.key,o.spot);
    if (n===1 && plan.audience) {
      const [back,stage]=venueStops(plan);
      const hall=plan.audience;
      const [aisle,t]=local(hall,back.spot);
      for(const x of [aisle,-aisle]) {
        const from=at(hall,x,-.95),to=at(hall,x,hall.lip+.234);
        const actual=world.move(...from,to[0]-from[0],to[1]-from[1]);
        assert.ok(distance(actual,to)<1e-4,plan.id+' blocked aisle '+x);
      }
      const seat=aisleSeat(plan,back.spot);
      assert.ok(seat && !world.canStand(...seat.point));
      assert.ok(Math.abs(world.heightAt(...stage.spot)-plan.base-hall.rise)<1e-5);
    }
    for (const c of plan.cores) {
      for (const sign of [-1,1]) {
        targets.set(c.key+(sign<0?'-L':'-R'),at(c,sign*c.width/4,-1.18));
      }
    }
    for (const l of plan.lifts) targets.set(l.key,at(l,0,-1.4));
    for (const o of plan.rooms) if (o.first<=n && o.last>=n) targets.set(o.key,at(o,o.door,-1.35));
    if (n===1) for (const p of walk.arcades.filter(p=>p.id===id)) {
      targets.set(p.side,p.outer.center.map((x,i)=>x-1.3*p.outer.out[i]));
    }
    if (n>1) for (const [name,links] of Object.entries(walk.links)) {
      const a=links.find(([key])=>id===key);
      if (!a) continue;
      const ring=features.find(f=>f.id===id).outer;
      const v=ring[a[1]],b=ring[(a[1]+1)%ring.length];
      const len=distance(v,b);
      targets.set(name,[(v[0]+b[0])/2-(b[1]-v[1])/len*1.2,(v[1]+b[1])/2+(b[0]-v[0])/len*1.2]);
    }
    const start=targets.values().next().value;
    const size=.44;
    const point=(x,y)=>[start[0]+x*size,start[1]+y*size];
    const index=(x,y)=>x*4096+y;
    const status=new Map([[0,1]]);
    function reaches(p,q) {
      return distance(world.move(...p,q[0]-p[0],q[1]-p[1]),q)<1e-5;
    }
    function live(p) {
      return world.insideBuilding(...p)===id && world.canStand(...p) &&
        !plan.cores.some(c=>containsFrame(c,p));
    }
    assert.ok(live(start),id+' '+n+' start '+start);
    const queue=[[0,0]];
    for (let i=0;i<queue.length;i++) {
      const [x,y]=queue[i],p=point(x,y);
      for (const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
        const j=index(u,v);
        if (status.has(j)) continue;
        const q=point(u,v);
        if (!live(q)) status.set(j,0);
        else if (reaches(p,q)) {
          queue.push([u,v]);
          status.set(j,1);
        }
      }
    }
    for (const [name,p] of targets) {
      const a=Math.round((p[0]-start[0])/size),b=Math.round((p[1]-start[1])/size);
      let ok=false;
      for (let i=a-2;i<=a+2;i++) for (let j=b-2;j<=b+2;j++) {
        if (status.get(index(i,j)) && reaches(point(i,j),p) && reaches(p,point(i,j))) ok=true;
      }
      if (!ok) issues.push(id+' '+n+'F '+name+' at '+p);
      checked++;
    }
  }
}
assert.deepEqual(issues,[]);
console.log('Connected stair landings, doors, lifts and links at '+checked+' indoor waypoints.');
