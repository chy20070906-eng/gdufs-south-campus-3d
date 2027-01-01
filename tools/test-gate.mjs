// Southwest entry. Exercise the GLB pin origins, scissor linkage and the
// live collision world, including a close command with the visitor in the way.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/build/three.module.min.js';
import {layout} from './props.mjs';
import {createCollision} from '../collision.mjs';
import {foldGate,gatePose} from '../foldgate.mjs';
import {localPoint,viewpoints} from '../outside.js';
import {roomObstacles} from '../roomkit.mjs';

const {features,walk,inside,outside}=layout();
const world=createCollision(features,walk,[...roomObstacles(walk,1),...inside.obstacles,...outside.obstacles]);
const site=walk.landmarks.southwest,gate=site.grille;
const p=(x,d)=>localPoint(site,x,d);
const road=p(.21,gate.offset),wait=p(.21,3.4),to=p(.21,-4.01);
const near=(a,b)=>assert.ok(Math.hypot(...a.map((x,i)=>x-b[i]))<.00014,[a,b].join(' vs '));
const cross=(a,b)=>world.move(...a,b[0]-a[0],b[1]-a[1]);
const file=readFileSync(new URL('../assets/campus.glb',import.meta.url));
const glb=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
const model=new THREE.Group();
for(const {translation,extras} of glb.nodes.filter(n=>n.extras?.foldIndex!==undefined)) {
  const part=new THREE.Object3D();
  part.position.fromArray(translation);
  part.userData=extras;
  assert.ok([0,1,-1].includes(extras.foldSign));
  model.add(part);
}
assert.equal(model.children.length,3*gate.count+1);
function check(open) {
  const pitch=open?gate.folded:gate.pitch;
  const {angle}=gatePose(gate,+open);
  for(const part of model.children) {
    const {foldIndex:index,foldSign:sign}=part.userData;
    const [x,y]=p(gate.anchor+index*pitch,gate.offset);
    near(part.position.toArray(),[x,gate.height,-y]);
    assert.ok(Math.abs(part.quaternion.angleTo(new THREE.Quaternion())-Math.abs(angle*sign))<1e-6);
    if(!sign)continue;
    const v=new THREE.Vector3(-site.out[1]*gate.pitch,sign*gate.rise,-site.out[0]*gate.pitch);
    v.applyQuaternion(part.quaternion);
    assert.ok(Math.abs(Math.hypot(v.x,v.z)-pitch)<1e-5);
  }
}
let msg='';
const motion=foldGate(model,site,world,{shadows(){},sound(){},say(t){msg=t;},wake(){}});
assert.ok(world.canStand(...wait));
assert.ok(!world.canStand(...road));
assert.ok(Math.hypot(...cross(wait,to).map((v,i)=>v-to[i]))>2);
for(const x of [3.903,4.368,4.773])near(cross(p(x,4),p(x,-4)),p(x,-4));
assert.ok(!motion.action(viewpoints.tower.point,false));
assert.match(motion.action(viewpoints.southwest.point,true).title,/收起/);
check(false);
motion.action(wait,false).run();
assert.ok(motion.update(performance.now()+612,false));
assert.ok(!world.canStand(...road) && !motion.action(wait,false));
assert.ok(!motion.update(performance.now()+2660,false));
check(true);
near(cross(wait,to),to);
assert.ok(world.canStand(...road));
motion.action(road,false).run();
assert.match(msg,/范围/);
assert.ok(world.canStand(...road));
check(true);
motion.action(wait,false).run();
assert.ok(!world.canStand(...road));
assert.ok(!motion.update(performance.now(),true));
check(false);
for(let i=0;i<=100;i++) {
  const {run,up}=gatePose(gate,i*.01);
  assert.ok(Math.abs(Math.hypot(run,up)-Math.hypot(gate.pitch,gate.rise))<1e-6);
}
console.log('Verified GLB pin positions, constant bar length, gate collision, safety interlock and side lane.');
