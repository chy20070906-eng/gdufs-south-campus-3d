// Ground, landings and rooms use the walker's own collision world. Stair
// flights are distinct surfaces and only enter a route at a real landing.
import {at,containsFrame,distance,local} from './space.mjs';
import {stairRoute} from './levels.mjs';

class Heap {
  a=[];
  push(node) {
    let i=this.a.length;
    this.a.push(node);
    while (i>0) {
      const up=(i-1)>>1;
      if (this.a[up].cost<=node.cost) break;
      this.a[i]=this.a[up];
      i=up;
    }
    this.a[i]=node;
  }
  pop() {
    const root=this.a[0],node=this.a.pop();
    if (!this.a.length) return root;
    let i=0;
    while (i*2+1<this.a.length) {
      let j=i*2+1;
      if (j+1<this.a.length && this.a[j+1].cost<this.a[j].cost) j++;
      if (this.a[j].cost>=node.cost) break;
      this.a[i]=this.a[j];
      i=j;
    }
    this.a[i]=node;
    return root;
  }
}

// A horizontal route cannot enter an ascending flight or cut a half-landing.
function enters(a,b,c) {
  if (c.point[0]<Math.min(a[0],b[0])-10 || c.point[0]>Math.max(a[0],b[0])+10 ||
      c.point[1]<Math.min(a[1],b[1])-10 || c.point[1]>Math.max(a[1],b[1])+10) return false;
  const [x,t]=local(c,a), [u,v]=local(c,b);
  let lo=0,hi=1;
  for (const [p,d,l,h] of [[x,u-x,-c.width/2,c.width/2],[t,v-t,0,c.depth]]) {
    if (Math.abs(d)<1e-8) {
      if (p<l || p>h) return false;
    } else {
      const from=(l-p)/d,to=(h-p)/d;
      lo=Math.max(lo,Math.min(from,to));
      hi=Math.min(hi,Math.max(from,to));
      if (lo>hi) return false;
    }
  }
  return true;
}

const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]];
export function pathOnFloor(world,cores,from,to) {
  if (!world.canStand(...from) || !world.canStand(...to) ||
      cores.some(c=>containsFrame(c,to))) return;
  function clear(p,q) {
    if (cores.some(c=>enters(p,q,c))) return false;
    return world.sightline(p,q);
  }
  if (clear(from,to)) return [to];
  // Bound expansions so an unreachable click cannot stall the UI. Use a
  // smaller spacing for corners and doorways than for a cross-campus route.
  function find(scale,limit) {
    const heap=new Heap(),visited=new Map();
    const point=(i,j)=>[from[0]+i*scale,from[1]+j*scale];
    const head={i:0,j:0,id:0,cost:0,total:0,p:from,prev:null};
    heap.push(head);
    visited.set(0,head);
    while (heap.a.length && visited.size<limit) {
      const now=heap.pop();
      if (visited.get(now.id)!==now) continue;
      const remaining=distance(now.p,to);
      if (remaining<scale*2.2 && clear(now.p,to)) {
        const path=[to];
        for (let v=now;v;v=v.prev) path.push(v.p);
        // Elide grid corners only after a complete swept walk test.
        const points=[];
        for (let i=path.length-1;i>0;) {
          let j=i-1;
          while (j>0 && clear(path[i],path[j-1])) j--;
          points.push(path[j]);
          i=j;
        }
        return points;
      }
      for (const [u,v] of directions) {
        const i=now.i+u,j=now.j+v,id=i*16384+j;
        const total=now.total+(u*v?Math.SQRT2:1)*scale;
        const prior=visited.get(id);
        if (prior===null || (prior && prior.total<=total+.0001)) continue;
        const p=prior?.p || point(i,j);
        if (!prior && (!world.canStand(...p) || cores.some(c=>
            Math.abs(c.point[0]-p[0])<10 && Math.abs(c.point[1]-p[1])<10 && containsFrame(c,p)))) {
          visited.set(id,null);
          continue;
        }
        if (!clear(now.p,p)) continue;
        const node={i,j,id,p,total,cost:total+1.15*distance(p,to),prev:now};
        heap.push(node);
        visited.set(id,node);
      }
    }
  }
  const d=distance(from,to);
  return (d>86 && find(1.11,85000)) || find(.466,98000) || (d<62 && find(.279,35000));
}

export function landing(o,type,n,plan) {
  const x=type==='stair'?o.width*(n===plan.count?.25:-.25):type==='room'?o.door:0;
  return o.spot || at(o,x,type==='lift'?-1.4:-1.35);
}


// Return a sequence of *approached* waypoints. A door event opens a sliding
// entrance only when the player has reached the corresponding side. There
// are no position resets on the trip, even for the flight between storeys.
export function journey(actor,walk,origin,destination) {
  if (actor.flight) return;
  const doors=new Map(walk.doors.map(d=>[d.id,d]));
  const cores=walk.storeys.flatMap(p=>[...p.cores.map(c=>({...c,first:1,last:p.count})),
    ...(p.gallery?.stairs||[]).map(c=>({...c,first:c.low,last:c.high}))]);
  const target=destination.point;
  const end=destination.level;
  // An OSM courtyard is outdoors for light, map and room detection. A trip
  // still needs to enter its enclosing building, including opening the
  // entrance door. Resolve both ends symmetrically, even for a map click.
  const world=actor.floorWorld(1);
  const inCourt=actor.level===1 && world.courtyard(...origin);
  const outCourt=end===1 && world.courtyard(...target);
  const planAt=(p,court)=>walk.storeys.find(b=>b.id===(court?.id || world.insideBuilding(...p)));
  const from=actor.siteAt(origin) || (inCourt?planAt(origin,inCourt):undefined);
  const to=destination.plan || (end===1?planAt(target,outCourt):undefined);
  let pos=origin,level=actor.level;
  const steps=[];
  const emit=(q,extra={})=>{
    steps.push({point:q,level,...extra});
    pos=q;
  };
  const route=q=>pathOnFloor(actor.floorWorld(level),cores.filter(c=>c.first<=level&&c.last>=level),pos,q);
  function walkTo(q) {
    const path=route(q);
    if (!path) return false;
    for (const v of path) emit(v);
    return true;
  }
  function climb(plan,n,goal) {
    if (level===n) return true;
    if (!plan || n>plan.count) return false;
    // Minimise the estimated detour at both ends, and try the next core if
    // the chosen one cannot be approached in the current collision world.
    const up=level<n;
    const cost=c=>distance(pos,c.point)+distance(goal,c.point);
    for (const c of plan.cores.slice().sort((a,b)=>cost(a)-cost(b))) {
      const path=stairRoute(c,up);
      if (!walkTo(path[0])) continue;
      while (level!==n) {
        if (distance(pos,path[0])>.02) {
          if (!walkTo(path[0])) return false;
        }
        for (const q of path.slice(1)) emit(q,{flight:up?1:-1});
        level+=up?1:-1;
      }
      return true;
    }
    return false;
  }
  function pass(door,inward) {
    const point=s=>door.center.map((v,i)=>v+door.out[i]*s);
    const side=inward?1:-1;
    if (!walkTo(point(side*1.31))) return false;
    // The main entrance span was split at this exact centre in collision.mjs.
    emit(point(-side*1.31),{door:door.open?undefined:door.id});
    return true;
  }
  function entrances(plan,court) {
    if (!plan) return [null];
    const all=[doors.get(plan.id)];
    if (court?.outer) {
      // The lakeside arcade is convenient from a bridge. From the central
      // court going out via the main entrance can save a trip around a wing.
      all.push({...court.outer,open:true});
      const cost=d=>distance(origin,d.center)+distance(d.center,target);
      all.sort((a,b)=>cost(a)-cost(b));
    }
    return all;
  }
  if (from===to || (from?.id && from.id===to?.id)) {
    if (!climb(from,end,target) || !walkTo(target)) return;
  } else {
    const linked=from && to && Object.values(walk.links).some(l=>
      l.some(([a])=>a===from.id) && l.some(([b])=>b===to.id));
    if (linked && end>1) {
      if (!climb(from,end,target) || !walkTo(target)) return;
    } else {
      // Rebuild only an incomplete plan. No doors have been operated yet.
      for (const exit of entrances(from,inCourt)) for (const entry of entrances(to,outCourt)) {
        pos=origin;
        level=actor.level;
        steps.length=0;
        if (exit && (!climb(from,1,exit.center) || !pass(exit,false))) continue;
        if (entry && (!pass(entry,true) || !climb(to,end,target))) continue;
        if (walkTo(target)) return {steps,level,goal:destination};
      }
      return;
    }
  }
  return {steps,level,goal:destination};
}
