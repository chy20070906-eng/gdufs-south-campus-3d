// Three designed lighting conditions. They are not predictions of the
// actual sun angle, lit windows or operating hours on campus.
import * as THREE from './vendor/three/build/three.module.min.js';

export const weather={
  evening:{value:0}, darkness:{value:0},
  sunVector:{value:new THREE.Vector3()},
};
const presets=[
  {name:'晴天',sun:0xffefd9,power:2.81,sky:0xcaddff,bounce:0xf4d7bd,fill:1.51,
    dir:[-315,526,342],fog:0xe5f0f5,exposure:1.062},
  {name:'傍晚',sun:0xffab68,power:3.68,sky:0xbbd0ff,bounce:0xe2a383,fill:1.28,
    dir:[-573,172,310],fog:0xe5bfb0,exposure:1.15},
  {name:'夜间',sun:0x92b9ff,power:.615,sky:0x789bc5,bounce:0xae998e,fill:.62,
    dir:[425,459,-223],fog:0x182a41,exposure:1.23},
];

function glowTexture() {
  const c=document.createElement('canvas');
  c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [t,alpha] of [[0,1],[.06,.84],[.16,.57],[.35,.27],[.61,.097],[1,0]]) {
    g.addColorStop(t,'rgba(255,255,255,'+alpha+')');
  }
  ctx.fillStyle=g;
  ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}

function streetLights(root,walk) {
  const group=new THREE.Group(), lights=[];
  const texture=glowTexture();
  const glow=new THREE.SpriteMaterial({color:0xffdc9e,map:texture,blending:THREE.AdditiveBlending,
    transparent:true,depthWrite:false});
  const pool=new THREE.MeshBasicMaterial({color:0xffc67f,map:texture,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const circle=new THREE.PlaneGeometry(1,1);
  for(const item of walk.posts) {
    const h={'校道路灯':7.34,'湖岸庭灯':3.44,'步行道庭灯':4.15,
      '亲水台灯杆':6.36,'广场路灯':7.19}[item.kind];
    if (h) lights.push([...item.center,h]);
  }
  for(const door of walk.doors) {
    const [u,v]=door.out;
    const len={library:21,lab:9,art:8,b8:12,B:22}[door.id]||18;
    if (len<14 || ['A','hall','library'].includes(door.id)) continue;
    for(const i of [-1,1]) lights.push([door.center[0]+u*15-v*i*4.5,door.center[1]+v*15+u*i*4.5,4.57]);
  }
  for (const [x,y,h] of lights) {
    const bulb=new THREE.Sprite(glow);
    bulb.position.set(x,h,-y);
    bulb.scale.setScalar(2.51+h*.33);
    const plane=new THREE.Mesh(circle,pool);
    plane.rotation.x=-Math.PI/2;
    plane.position.set(x,.131,-y);
    plane.scale.setScalar(h*2.48);
    group.add(plane,bulb);
  }
  root.add(group);
  return k=>{
    group.visible=k>0;
    pool.opacity=k*.258;
    glow.opacity=k*.47;
  };
}

export function daylight(scene,sun,fog,group,walk,renderer,lightOffset) {
  const fill=scene.children.find(o=>o.isHemisphereLight);
  const lightUp=streetLights(group,walk);
  const control=document.getElementById('time-light');
  let idx=0;
  function set(mode) {
    const active=mode!==null;
    const state=presets[mode||0];
    const evening=Number(mode===1),darkness=Number(mode===2);
    weather.evening.value=evening;
    weather.darkness.value=darkness;
    weather.sunVector.value.fromArray(state.dir).normalize();
    lightUp(darkness+evening*.31);
    fog.color.setHex(state.fog);
    lightOffset.fromArray(state.dir);
    sun.color.setHex(active?state.sun:0xffeed6);
    sun.intensity=active?state.power:2.03;
    fill.color.setHex(active?state.sky:0xf7fbff);
    fill.groundColor.setHex(active?state.bounce:0xffe9cf);
    fill.intensity=active?state.fill:1.96;
    renderer.shadowMap.needsUpdate=true;
    if (active) {
      control.dataset.period=state.name;
      control.querySelector('use').setAttribute('href',['#noon','#dusk','#night'][mode]);
      control.title='模拟时段 · '+state.name+'   切换至'+presets[(mode+1)%3].name+' (T)';
      control.setAttribute('aria-label',control.title);
    }
  }
  return {
    enable:active=>set(active?idx:null),
    next() {
      idx=(idx+1)%presets.length;
      set(idx);
      return presets[idx].name;
    },
    get exposure(){return presets[idx].exposure;},
  };
}
