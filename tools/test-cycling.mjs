// Real collision data plus adversarial thin obstructions between frames.
import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {createCollision} from '../collision.mjs';
import {roomObstacles} from '../roomkit.mjs';
import {distance} from '../space.mjs';
import {atRack,bikeStop,canRide,pedal} from '../cycling.mjs';

const {features,walk,inside,outside}=layout();
const world=createCollision(features,walk,[...roomObstacles(walk,1),...inside.obstacles,...outside.obstacles]);
const spot=bikeStop(walk);
assert.ok(canRide(world,spot.point));
assert.equal(walk.landmarks.racks.length,4);
assert.equal(walk.landmarks.racks.reduce((a,r)=>a+r.count,0),32);
for(const rack of walk.landmarks.racks) {
  const p=rack.center.map((u,i)=>u+3.4*rack.out[i]);
  const {yaw}=atRack(walk,world,p);
  assert.ok(!world.canStand(...rack.center));
  let speed=0,q=p;
  for(let i=0;i<11;i++) {
    const r=pedal(world,q,yaw,speed,.29,1,0,true);
    assert.equal(r.blocked,false);
    assert.ok(canRide(world,r.point));
    speed=r.speed;q=r.point;
  }
  assert.ok(distance(p,q)>13 && speed>=9);
  assert.equal(atRack(walk,world,q),undefined);
  for(let i=0;i<5;i++) {
    const r=pedal(world,q,yaw,speed,.33,-1,0,false);
    assert.ok(canRide(world,r.point));
    speed=r.speed;q=r.point;
  }
  assert.equal(speed,0);
  const right=pedal(world,q,yaw,0,.17,1,1,false);
  assert.ok(right.yaw<yaw);
}
for (const d of walk.doors) {
  world.setDoor(d.id,true);
  const q=d.center.map((u,i)=>u-d.out[i]*1.41);
  assert.ok(!canRide(world,q),d.id);
}
for(const {a,b} of walk.bridges) assert.ok(!canRide(world,a.map((x,i)=>(x+b[i])/2)));
for(const obstacle of ['canStand','insideBuilding','onBridge','heightAt']) {
  const hit=(_,y)=>y>1.36 && y<1.58;
  const mock={canStand:()=>true,insideBuilding:()=>null,onBridge:()=>null,heightAt:()=>0};
  mock[obstacle]=(x,y)=>obstacle==='canStand'?!hit(x,y):Number(hit(x,y));
  const result=pedal(mock,[0,0],0,9.45,.4,1,0,true);
  assert.ok(result.blocked && result.point[1]<.31 && result.speed===0,obstacle);
}
console.log('4 cycle racks, acceleration, braking, turning and collision limits verified.');
