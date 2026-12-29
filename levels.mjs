// Physical switchback stairs. Walking onto a flight changes the current
// surface, never the horizontal position. Reversing half-way is supported.
import {createCollision} from './collision.mjs';
import {at, local, guards, containsFrame, datum, distance} from './space.mjs';

export function createTraveller(features,walk,obstaclesFor) {
  let level=1, flight=null;
  const floors=new Map(), wells=new Map();
  const plans=new Map(walk.storeys.map(plan=>[plan.id,plan]));
  const cores=walk.storeys.flatMap(plan=>plan.cores.map(core=>({plan,core})));
  const floorWorld=n=>{
    if (!floors.has(n)) floors.set(n,createCollision(features,walk,obstaclesFor(n),n));
    return floors.get(n);
  };
  function wellWorld(core) {
    if (!wells.has(core.key)) {
      wells.set(core.key,createCollision([], {
        boundary:walk.boundary, doors:[], trees:[], partitions:guards(core),
      }));
    }
    return wells.get(core.key);
  }
  function indoor(pos) {
    return flight?.plan.id || floorWorld(level).insideBuilding(...pos);
  }
  function siteAt(pos) {
    const id=indoor(pos);
    if (walk.links[id]) {
      return plans.get(walk.links[id].map(([key])=>key).reduce((a,b)=>{
        const near=k=>Math.min(...plans.get(k).cores.map(c=>distance(c.point,pos)));
        return near(a)<near(b)?a:b;
      }));
    }
    return plans.get(id);
  }
  function height(pos) {
    if (!flight) return floorWorld(level).heightAt(...pos);
    const {core,plan,lower}=flight;
    const [x,t]=local(core,pos);
    const fraction=Math.max(0,Math.min(1,t/core.run));
    return datum(plan,lower)+plan.pitch*(x<0?.5*fraction:1-.5*fraction);
  }
  function move(x,y,dx,dy) {
    const count=Math.ceil(Math.hypot(dx,dy)/.13);
    if (!count || !Number.isSafeInteger(count)) return [x,y];
    let p=[x,y];
    // The interior of a stair uses a separate surface. A guard on the first
    // floor must never obstruct someone returning to the second-floor landing.
    for (let i=0;i<count;i++) {
      const world=flight?wellWorld(flight.core):floorWorld(level);
      const q=world.move(...p,dx/count,dy/count);
      if (distance(p,q)<1e-10) break;
      if (flight) {
        const [s,t]=local(flight.core,q);
        if (t<=0) {
          const exit=flight.lower+(s>0?1:0);
          if (!floorWorld(exit).canStand(...q)) break;
          level=exit;
          flight=null;
        }
      } else {
        const stair=cores.find(({plan,core})=>level<=plan.count &&
          Math.abs(q[0]-core.point[0])<10 && Math.abs(q[1]-core.point[1])<10 &&
          containsFrame(core,q));
        if (stair) {
          const [s,t]=local(stair.core,q);
          const lower=s<0?level:level-1;
          if (lower<1 || lower>=stair.plan.count || t>.15 || !wellWorld(stair.core).canStand(...q)) break;
          flight={...stair,lower};
        } else if (level>1 && !world.insideBuilding(...q)) break;
      }
      p=q;
    }
    return p;
  }
  function closestCore(pos,plan=siteAt(pos)) {
    if (flight) return flight.core;
    if (!plan) return;
    return plan.cores.reduce((a,b)=>distance(pos,a.point)<distance(pos,b.point)?a:b);
  }
  function approach(pos) {
    const plan=siteAt(pos), core=closestCore(pos,plan);
    if (!core || flight) return;
    const [x,t]=local(core,pos);
    if (t< -3.1 || t>.001 || Math.abs(x)>core.width/2+.16) return;
    const up=level===1 || (level<plan.count && x<=0);
    return {plan,core,up,target:level+(up?1:-1)};
  }
  function place(n,pos) {
    if (!Number.isInteger(n) || n<1 || !walk.storeys.some(s=>s.count>=n) ||
        !floorWorld(n).canStand(...pos) || cores.some(({core})=>containsFrame(core,pos))) return false;
    level=n;
    flight=null;
    return true;
  }
  return {floorWorld,siteAt,indoor,approach,move,height,place,closestCore,
    get level(){return level;}, get flight(){return flight;}};
}

// Optional guided motion follows the same walking API as keyboard and touch.
// Every corner is traversed, including a U-turn on the half-storey landing.
export function stairRoute(core,up) {
  const x=core.width*.25*(up?-1:1);
  const t=core.run+core.landing*.5;
  return [at(core,x,-.93),at(core,x,t),at(core,-x,t),at(core,-x,-1.18)];
}
