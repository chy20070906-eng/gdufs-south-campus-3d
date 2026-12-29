// Physical stair continuity and accessible room entrances, using the viewer's
// real navigation and furnishing data. Run with node tools/test-levels.mjs.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {at,datum,distance,local} from '../space.mjs';
import {createTraveller,stairRoute} from '../levels.mjs';
import {furnishRoom,roomObstacles} from '../roomkit.mjs';
const {features,walk,inside,outside}=layout();
const ground=[...inside.obstacles,...outside.obstacles];
const actor=createTraveller(features,walk,n=>[...roomObstacles(walk,n),...(n===1?ground:[])]);
const near=(a,b,label)=>assert.ok(distance(a,b)<1e-4,label+' '+JSON.stringify([a,b]));
const check=(p,expect,label)=>assert.ok(Math.abs(actor.height(p)-expect)<1e-5,label+' z='+actor.height(p)+' expected '+expect);
let runs=0,doors=0;
for (const plan of walk.storeys) {
  for (const core of plan.cores) {
    const side=core.width*.25;
    const foot=at(core,-side,-1.24);
    const label=plan.id+' '+core.name;
    assert.ok(actor.place(1,foot),label+' landing');
    let p=foot;
    function walkTo(q) {
      p=actor.move(...p,q[0]-p[0],q[1]-p[1]);
      near(p,q,label+' '+actor.level+'F');
    }
    // Reverse on the first flight, then take the same stairs to the roof
    // storey and all the way down, without a single level teleport.
    walkTo(at(core,-side,core.run*.5));
    check(p,plan.base+.25*plan.pitch,label);
    assert.ok(actor.flight);
    let q=actor.move(...p,...core.forward.map((_,j)=>at(core,side,core.run*.5)[j]-p[j]));
    assert.ok(local(core,q)[0]<0,label+' central rail');
    walkTo(foot);
    assert.equal(actor.flight,null);
    for (const up of [true,false]) {
      for (let k=1;k<plan.count;k++) {
        const start=up?k:plan.count+1-k;
        const end=start+(up?1:-1);
        const tag=label+' '+start+'F→'+end+'F';
        assert.equal(actor.level,start,tag);
        check(p,datum(plan,start),tag);
        const route=stairRoute(core,up);
        walkTo(route[0]);
        const approach=actor.approach(p);
        assert.equal(approach?.target,end,tag);
        for (let i=0;i<2;i++) {
          for (let j=1;j<=core.steps;j++) {
            const fraction=j/core.steps;
            const x=(up===!i?-1:1)*side;
            walkTo(at(core,x,(i?1-fraction:fraction)*core.run));
            check(p,datum(plan,start)+(i+fraction)*.5*plan.pitch*(up?1:-1),tag);
          }
          if (!i) {
            for (const target of route.slice(1,3)) {
              walkTo(target);
              check(p,datum(plan,(start+end)/2),tag);
            }
          }
        }
        walkTo(route[3]);
        assert.equal(actor.flight,null,tag);
        assert.equal(actor.level,end,tag);
        check(p,datum(plan,end),tag);
        runs++;
      }
    }
  }
  for (let n=1;n<=plan.count;n++) {
    const world=actor.floorWorld(n);
    for (const lift of plan.lifts) {
      const p=at(lift,0,-1.4);
      assert.ok(actor.place(n,p),lift.key);
      assert.ok(!world.canStand(...at(lift,0,1)),lift.key+' shaft');
    }
    for (const room of plan.rooms.filter(r=>r.first<=n && r.last>=n)) {
      const tag=n+'F '+room.key;
      const p=at(room,room.door,-1.35), q=at(room,room.door,1.02);
      assert.ok(actor.place(n,p),tag+' approach');
      const dx=q[0]-p[0],dy=q[1]-p[1];
      assert.ok(distance(actor.move(...p,dx,dy),q)>1,tag+' closed door');
      world.setRoom(room.key,true);
      near(actor.move(...p,dx,dy),q,tag+' enter');
      const kit=furnishRoom(room,n);
      assert.ok(world.canStand(...kit.point),tag+' device');
      near(actor.move(...q,kit.point[0]-q[0],kit.point[1]-q[1]),kit.point,tag+' walk to device');
      near(actor.move(...q,-dx,-dy),p,tag+' leave');
      world.setRoom(room.key,false);
      doors++;
    }
  }
}
for (const [id,ends] of Object.entries(walk.links)) {
  const centres=ends.map(([building,i])=>{
    const v=features.find(f=>f.id===building).outer;
    return v[i].map((x,j)=>(x+v[(i+1)%v.length][j])/2);
  });
  const [a,b]=centres, length=distance(a,b), axis=b.map((x,j)=>(x-a[j])/length);
  const p=a.map((x,j)=>x-axis[j]*1.4), q=b.map((x,j)=>x+axis[j]*1.4);
  for (let n=2;n<=5;n++) {
    assert.ok(actor.place(n,p),id+' '+n+'F entry');
    near(actor.move(...p,q[0]-p[0],q[1]-p[1]),q,id);
    near(actor.move(...q,p[0]-q[0],p[1]-q[1]),p,id);
    check(a,4.2*(n-1),id+' datum');
  }
}
console.log('Stairs verified in both directions on '+runs+' floor transitions and '+doors+' interactive doorways.');
