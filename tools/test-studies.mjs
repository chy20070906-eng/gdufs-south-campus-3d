// Check the generated 3D furniture in addition to the navigation colliders.
// In particular, a scenic panel that has no collider must not hide an open door.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {furnishRoom,roomObstacles} from '../roomkit.mjs';
import {createTraveller} from '../levels.mjs';
import {distance,local,tierRise} from '../space.mjs';

const {features,walk,inside,outside}=layout();
const actor=createTraveller(features,walk,n=>[...roomObstacles(walk,n),
  ...(n===1?[...inside.obstacles,...outside.obstacles]:[])]);
const modes=new Map();
let poses=0,count=0,bySource=0,records=0;
const issues=new Set();
function blocked(parts,x,t,bottom,top,r) {
  return parts.find(p=>{
    if(p.y+p.h*.5<bottom || p.y-p.h*.5>top) return false;
    const dx=x-p.x,dt=t-p.t;
    const u=Math.cos(p.angle),v=Math.sin(p.angle);
    return Math.abs(u*dx+v*dt)<p.w/2+r && Math.abs(-v*dx+u*dt)<p.d/2+r;
  });
}
function seatInReach(o,kit,world) {
  return kit.seats.some(s=>{
    for(let j=0;j<36;j++){
      const a=j*Math.PI/18;
      const p=s.point.map((c,k)=>c+1.322*(k?Math.sin(a):Math.cos(a)));
      const [x,t]=local(o,p);
      if(Math.abs(x)>o.width*.5-.4||t<.46||t>o.depth-.46||
          !world.canStand(...p)||distance(p,kit.point)<1.94) continue;
      if(kit.seats.some(t=>t!==s && distance(t.point,p)<1.321))continue;
      return true;
    }
    return false;
  });
}
for(const plan of walk.storeys) for (const o of plan.rooms) for (const use of o.uses) {
  const parts=[];
  const n=use.level, tag=o.key+' '+n+'F';
  const kit=furnishRoom(o,n,(x,t,y,w,d,h,c,k='box',angle=0)=>{
    parts.push({x,t,y,w,d,h,c,k,angle});
  });
  count++;
  if(use.ref)bySource++;
  assert.ok(kit.views.length>=2,tag);
  for(const v of kit.views) {
    poses++;
    if(Math.abs(v.x)>=o.width/2 || v.t<=0 || v.t>=o.depth || !Number.isFinite(v.zoom) ||
       blocked(parts,v.x,v.t,v.y-.079,v.y+.079,.078)) issues.add(tag+' blocked camera');
  }
  // Full path from the door to the device, including the user's eye height.
  const [gx,gt]=local(o,kit.point);
  for(let k=0;k<=40;k++) {
    const t=gt*k/40, x=o.door+(gx-o.door)*Math.max(0,(t-1.02)/(gt-1.02));
    const ground=use.tiers?tierRise(use.tiers,x,t):0;
    if(blocked(parts,x,t,ground+.099,ground+1.928,.242)) {
      // The collision radius may span the next step as the camera rises.
      const upper=use.tiers?.stage?.rise??0;
      if(!upper || blocked(parts,x,t,ground+.099+upper,ground+1.928,.242))
        issues.add(tag+' obstructed entrance');
    }
  }
  if(!use.fixture && !use.art && !use.library && !use.west)continue;
  if(use.fixture)records++;
  modes.set(use.fixture||use.art||use.library||use.west,kit.mode);
  if(!seatInReach(o,kit,actor.floorWorld(n)))issues.add(tag+' seat access');
  if(use.ref==='labList') {
    assert.ok(parts.some(p=>p.k==='monitor'),tag+' missing simulated screen');
    assert.ok(parts.some(p=>p.k==='lamp'||p.k==='softbox'),tag+' missing lighting');
  }
  for(const {x,t,y,w,d,h,angle} of parts) {
    const u=Math.abs(Math.cos(angle)),v=Math.abs(Math.sin(angle));
    if(w<=0||d<=0||h<=0||!Number.isFinite(x+t+y+w+d+h+angle)||
        Math.abs(x)+w*u/2+d*v/2>o.width*.5 || t-w*v/2-d*u/2<0 ||
        t+w*v/2+d*u/2>o.depth || y+h/2>plan.pitch*(use.high?2:1)-.454 || y-h/2<-.015) {
      issues.add(tag+' furniture beyond shell');
    }
  }
}
assert.deepEqual([...issues],[]);
assert.equal(modes.get('studio'),'studio');
assert.equal(modes.get('tribunal'),'trial');
assert.equal(modes.get('broadcast'),'mixer');
assert.equal(modes.get('fusion'),'language');
assert.equal(modes.get('micro'),'lesson');
assert.equal(modes.get('photo'),'photo');
assert.equal(records,128);
console.log(count+' furnished rooms, '+bySource+' referenced uses, '+poses+
  ' camera poses. Checked '+modes.size+' classroom and lab configurations.');
