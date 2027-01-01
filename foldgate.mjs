// Offline model only. No access to any actual gate, account or device.
// The fixed dividers, retracted pack and the moving span use one plan.
import * as THREE from './vendor/three/build/three.module.min.js';
import {distance} from './space.mjs';

export function gatePose(grille,fraction) {
  const {pitch,rise,folded}=grille;
  const run=pitch+(folded-pitch)*fraction;
  // Constant bar length. Both ends pivot and slide on the same hoops.
  const up=Math.sqrt(Math.max(0,rise*rise+pitch*pitch-run*run));
  const angle=Math.atan2(up,run)-Math.atan2(rise,pitch);
  return {run,up,angle};
}

export function foldGate(model,site,world,events) {
  const gate=site.grille;
  const moving=model.children.filter(part=>part.userData.foldIndex!==undefined);
  if(!gate || !moving.length)return {action(){},update(){return false;}};
  const [nx,ny]=site.out;
  const axis=new THREE.Vector3(nx,0,-ny).normalize();
  const side=new THREE.Vector3(-ny,0,-nx).normalize();
  const rails=moving.map(part=>({
    part,closed:part.position.clone(),index:part.userData.foldIndex,sign:part.userData.foldSign,
  }));
  let open=false,start=null;

  function apply(fraction) {
    const {run,angle}=gatePose(gate,fraction);
    for(const {part,closed,index,sign} of rails) {
      part.position.copy(closed).addScaledVector(side,(run-gate.pitch)*index);
      if(sign)part.quaternion.setFromAxisAngle(axis,angle*sign);
    }
  }
  function update(now,instant) {
    if(start===null)return false;
    const u=instant?1:Math.min(1,Math.max(0,(now-start)/2170));
    const t=u*u*(3-2*u);
    apply(open?1-t:t);
    if(u===1) {
      open=!open;
      start=null;
      world.setGate(open);
      events.shadows();
      events.say(open?'伸缩门演示 · 已收起':'伸缩门演示 · 已展开，可从侧面步道通过');
    }
    return start!==null;
  }
  function action(player,viewing) {
    if(start!==null || (!viewing && distance(player,site.center)>8.2))return;
    return {title:open?'展开伸缩门':'收起伸缩门',run(){
      if(start!==null)return;
      // Reserve the full sweep before moving. While retracting the barrier
      // remains solid until it is entirely clear. This also guards a late
      // change from a walk to a guided route or a teleport.
      world.setGate(false);
      if(!world.canStand(...player)) {
        world.setGate(open);
        events.say('请先走出伸缩门收展范围');
        return;
      }
      events.sound('door');
      start=performance.now();
      events.wake();
    }};
  }
  return {action,update};
}
