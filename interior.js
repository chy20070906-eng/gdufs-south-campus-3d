import * as THREE from './vendor/three/build/three.module.min.js';
import {at, local, datum, useAt, distance, containsFrame, facing} from './space.mjs';
import {furnishRoom} from './roomkit.mjs';
import {displayTexture} from './roommedia.js';
import {veneer} from './joinery.js';

const cube=new THREE.BoxGeometry();
const pole=new THREE.CylinderGeometry(.5,.5,1,12);
const disc=new THREE.CylinderGeometry(.5,.5,1,80);
const oval=new THREE.SphereGeometry(.5,12,8);
function cushion(back) {
  const geo=new THREE.BoxGeometry(1,1,1,5,5,5);
  geo.type=back?'TaperedBackrest':'RoundedSeat';
  const {position,normal}=geo.attributes;
  const p=new THREE.Vector3(),q=new THREE.Vector3();
  const half=back?new THREE.Vector3(.245,.367,.355):new THREE.Vector3(.389,.204,.39);
  const radius=half.clone().multiplyScalar(-1).addScalar(.5);
  const lower=half.clone().negate();
  for(let i=0;i<position.count;i++) {
    p.fromBufferAttribute(position,i).multiplyScalar(1.39);
    q.copy(p).clamp(lower,half);
    p.sub(q).divide(radius).normalize();
    const direction=p.clone().divide(radius).normalize();
    p.multiply(radius).add(q);
    if(back) {
      // Narrow shoulders and a slightly reclined seat back.
      p.x=p.x*.721+p.y*.236;
      p.z*=.954-.065*p.y;
      direction.y-=.326*direction.x;
      direction.normalize();
    }
    position.setXYZ(i,p.x,p.y,p.z);
    normal.setXYZ(i,direction.x,direction.y,direction.z);
  }
  return geo;
}
const seat=cushion(false),backrest=cushion(true);
const matte=new THREE.MeshLambertMaterial();
const dummy=new THREE.Object3D();
const keys={
  projection:['打开投影','关闭投影'],projector:['开始放映','结束放映'],
  council:['开始圆桌会议','结束圆桌会议'],forum:['开始讲座','结束讲座'],
  drawings:['挂上手绘样稿','取下手绘样稿'],meetingTV:['点亮会议屏','关闭会议屏'],
  teaching:['点亮教学屏','关闭教学屏'],
  quiet:['点亮台灯','关闭台灯'],
  computers:['启动电脑','关闭电脑'],lamps:['点亮阅览灯','熄灭阅览灯'],
  gallery:['切换展画','还原展画'],practice:['打开琴谱架','收起琴谱架'],
  book:['取下样书','放回样书'],
  shelf:['挑选读本','继续选书'],catalogue:['查找读本','检索读本'],
  meeting:['启动研习屏','关闭研习屏'],lights:['打开展柜灯','关闭展柜灯'],
  terminal:['启动终端','关闭终端'],lecture:['打开报告厅投影','关闭报告厅投影'],
  lesson:['开启授课预览','结束授课预览'],language:['开启语言终端','关闭语言终端'],
  studio:['切入虚拟布景','切回绿幕'],photo:['开启摄影灯','关闭摄影灯'],
  mixer:['开启模拟信号','关闭模拟信号'],trial:['开始庭审演示','结束庭审演示'],
  clay:['动手拉坯','继续拉坯'],leather:['制作皮雕','修改皮雕'],
  recital:['点亮讲台','关闭讲台灯'],concert:['点亮舞台','关闭舞台灯'],
  piano:['开琴灯','关琴灯'],dance:['打开排练灯','关闭排练灯'],
};

function place(parent,o,z) {
  const group=new THREE.Group();
  group.position.set(o.point[0],z+.08,-o.point[1]);
  group.rotation.y=facing(o.forward);
  parent.add(group);
  return group;
}

// This also runs under Node for the editable Blender furniture preview.
export function addRoomFurniture(root,plan,o,n) {
  const batches=new Map(), g=place(root,o,datum(plan,n));
  const info=furnishRoom(o,n,(x,t,y,w,d,h,color,kind='box',rotation=0)=>{
    const shape=kind==='pole'?pole:kind==='disc'||kind==='lampDisc'?disc:
      kind==='round'?oval:kind==='seat'?seat:kind==='backrest'?backrest:cube;
    if (!batches.has(kind)) batches.set(kind,{shape,items:[]});
    dummy.position.set(x,y,-t);
    dummy.rotation.set(kind==='inlayL'?-.357:kind==='inlayR'?.357:0,rotation,0);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    batches.get(kind).items.push([dummy.matrix.clone(),color]);
  });
  g.name=n+'F · '+info.use.title+' · '+o.key;
  g.userData.entrance=plan.id;
  for (const [key,{shape,items}] of batches) {
    const powered=key==='monitor'||key==='status';
    const material=powered || key==='lamp' || key==='lampDisc'|| key==='softbox' ? new THREE.MeshBasicMaterial() :
      key==='display'?new THREE.MeshLambertMaterial():
      ['slat','grain','polished'].includes(key)?veneer(key):matte;
    const mesh=new THREE.InstancedMesh(shape,material,items.length);
    mesh.name=g.name;
    for (const [i,[matrix,color]] of items.entries()) {
      mesh.setMatrixAt(i,matrix);
      // Node exports the unpowered surfaces to Blender without a canvas.
      mesh.setColorAt(i,new THREE.Color(powered && typeof document!=='undefined'?0xffffff:color));
    }
    mesh.castShadow=mesh.receiveShadow=true;
    if(key==='roller')info.roller=mesh;
    if (material!==matte) info[key]=material;
    g.add(mesh);
  }
  return {g,info};
}

function block(parent,x,t,y,w,d,h,color,bright=false) {
  const material=bright?new THREE.MeshBasicMaterial({color}):new THREE.MeshLambertMaterial({color});
  const part=new THREE.Mesh(cube,material);
  part.position.set(x,y,-t);
  part.scale.set(w,h,d);
  part.receiveShadow=true;
  parent.add(part);
  return part;
}

function panel(parent,x,t,y,width,height,text,small='',options={}) {
  const c=document.createElement('canvas');
  c.width=options.res||640;
  c.height=Math.min(512,Math.max(64,Math.round(c.width*height/width)));
  const g=c.getContext('2d'), w=c.width, h=c.height;
  const font=(size,weight=600)=>weight+' '+size+'px system-ui, sans-serif';
  g.fillStyle=options.color||'#203c44';
  g.fillRect(0,0,w,h);
  g.fillStyle=options.accent||'#efb85f';
  g.fillRect(0,0,w*.018,h);
  g.fillStyle=options.fg||'#fff8e8';
  g.textAlign=options.center?'center':'left';
  g.textBaseline='middle';
  const tx=options.center?w/2:w*.053;
  g.font=font(Math.round(h*(small?.39:.55)),700);
  g.fillText(text,tx,h*(small?.345:.49),w*.89);
  if (small) {
    g.fillStyle=options.accent||'#efc57e';
    g.font=font(Math.round(h*.222),500);
    g.fillText(small,tx,h*.774,w*.89);
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map}));
  face.position.set(x,y,-t);
  face.rotation.y=options.turn||0;
  parent.add(face);
  return face;
}

function board(parent,o,use,size) {
  const tv=use.fixture==='studio';
  const stage=use.art==='recital'||use.art==='concert';
  const hall=use.library==='hall';
  const w=size?.w??(hall?4.501:tv?o.depth*.5-.672:Math.min(o.depth-.99,3.23));
  const h=size?.h??(hall?2.573:tv?3.174:1.72);
  const screen=new THREE.Group();
  const t=size?.t??(tv?o.depth*.25+.295:o.depth*.5);
  const z=size?.y??(hall?3.71:tv?3.305:use.ref==='labList'?2.825:2.775);
  screen.position.set(-o.width/2+(size?.dx??(tv?.461:stage?.48:hall?.394:.37)),z,-t);
  screen.rotation.y=Math.PI/2;
  parent.add(screen);
  const map=displayTexture(use);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
  face.position.y=-h/2;
  screen.add(face);
  if(!size)block(screen,0,0,-h,w+.08,.054,.052,0x212932);
  return screen;
}

function tagStair(group,plan,o,n) {
  panel(group,0,-.244,3.086,o.width-.18,.466,n+'F     '+o.name+'   ·   '+(n<plan.count?'左侧上楼':'顶层')+(n>1?'    右侧下楼':''),'',
    {center:true,color:'#263f4e'});
  if (n===1) {
    panel(group,o.width*.25,-.117,1.71,o.width*.39,1.01,'↑   2F',plan.title+'  /  示意',
      {center:true,color:'#335450',res:384});
  }
  if (n<plan.count) {
    panel(group,0,o.depth-.124,plan.pitch*.5+.59,1.67,.57,n+' F    →    '+(n+1)+' F',
      '半层平台   /   向右折返',{center:true,res:384});
  }
}

function tagGallery(group,plan,n) {
  const frame=plan.gallery.frame;
  const t=plan.gallery.gate.at;
  const opt={turn:Math.PI/2,center:true,color:'#153e52',accent:'#9adfea'};
  panel(group,.228,t,3.103,3.024,.564,'崇实楼    '+n+'F','外廊入口   /   通道示意',opt);
  panel(group,-.248,t,3.103,3.024,.564,'语心湖    ·    外廊',
    n+'F    /    通道示意',{...opt,turn:-opt.turn});
  for(const stair of plan.gallery.stairs.slice(1)) {
    const [,base]=local(frame,stair.point);
    for(const up of [false,true]) {
      if(n===(up?stair.high:stair.low))continue;
      const s=base+(up?-1.076:stair.run+1.076);
      panel(group,.225,s,.714,1.801,.436,n+'F    '+(up?'↑':'↓')+'    '+(n+(up?1:-1))+'F',
        stair.name+'梯  /  示意',opt);
      // The arrows face occupants coming perpendicular to the window wall.
      panel(group,.225,s,3.272,2.074,.372,s<t?'楼内入口    →':'←    楼内入口','',opt);
    }
  }
}

function liftDoors(group,o,n,plan) {
  const leaves=[];
  const granite=plan.id==='library';
  for (let s of [-1,1]) {
    const leaf=block(group,.406*s,0,1.19,.806,.109,2.373,granite?0xbbb9aa:0xa1aeb4);
    if (granite) {
      leaf.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 toEye=normalize(vViewPosition);
          float u=dot(normal,toEye);
          float sheen=pow(abs(sin(6.5*u+1.27*toEye.y)),6.);
          float fine=.99+.012*sin(gl_FragCoord.y*1.57);
          outgoingLight=(outgoingLight+.053*vec3(1.,.92,.69)+.11*sheen)*fine;
          #include <opaque_fragment>
        `);
      };
      block(group,s*.806,-.072,1.19,.014,.057,2.38,0x3c3935);
    }
    leaf.userData.side=s;
    leaves.push(leaf);
  }
  if (granite) {
    panel(group,1.176,-.382,1.518,.153,.2,String(n),'',
      {color:'#101317',fg:'#fff5db',center:true,res:144});
    panel(group,-1.129,-.283,1.436,.419,.242,o.name,n+'F  /  示意',
      {color:'#ce8c3f',fg:'#342218',accent:'#392c1c',center:true,res:256});
  } else {
    panel(group,0,-.127,2.543,1.83,.241,'↕    '+o.name+'    ·    '+n+'F','',
      {color:'#122329',fg:'#ffcf60',center:true,res:384});
  }
  return t=>{for (const leaf of leaves) leaf.position.x=leaf.userData.side*(.406+.82*t);};
}

function makeRoom(root,plan,o,n,studio,reader) {
  const {g,info}=addRoomFurniture(root,plan,o,n);
  const w=o.clear;
  const leaf=new THREE.Group();
  leaf.position.x=o.door;
  g.add(leaf);
  block(leaf,0,.154,1.153,w+.045,.095,2.306,0x986139);
  for (const s of [-1,1]) {
    block(leaf,s*(w*.5-.062),.153,1.17,.078,.121,2.25,0x744524);
    block(leaf,s*.101,.155,1.686,.643,.107,.775,0x824e29);
    block(leaf,0,.155+s*.061,1.735,.716,.012,.615,0x537985);
    block(leaf,-w*.32,.154+s*.084,1.067,.065,.068,.343,0xe0bf79);
    block(leaf,0,.155+s*.051,.21,w-.14,.016,.224,0xb79872);
  }
  const note=info.use.scope==='room'?'房号有记录 · 楼层推定':
    info.use.scope==='uncertain'?'房号有记录 · 楼栋待核':
    info.use.scope==='event'?'活动记录 · 现状待核':
    info.use.scope==='historic'?'2019 年记录 · 内部示意':
    info.use.scope==='building'?'用途有记录 · 楼层推定':
    info.use.scope==='shared'?'两种称呼 · 合并示意':
    info.use.ref?'资料有记载 · 位置推定':'室内示意';
  panel(g,o.door,-.103,2.67,w+.18,.437,info.use.title,n+'F   /   '+note,{res:512});
  const {mode}=info;
  for(const s of info.signs) {
    panel(g,s.x,s.t,s.y,s.a,s.b,s.text,s.subtitle,
      {turn:s.turn,center:true,color:s.color,res:s.a>1.74?768:224});
  }
  const unmount=info.use.library ? reader?.mount(g,o) : studio?.install(g,info.use.art,o);
  if(info.use.art==='exhibition') {
    for(const s of [-1,1])
      panel(g,-o.width/2+1.037,o.depth/2+s*.925,.945,.578,.186,
        s<0?'拉坯作品':'皮雕作品','工作室  /  模拟展品',
        {center:true,turn:Math.PI/2,res:320,color:'#253636'});
  }
  let device;
  if (mode==='drawings') {
    device=board(g,o,info.use,{w:3.456,h:1.944,y:2.806,dx:.258});
  } else if (info.screen || ['projection','computers','projector','mixer','trial','language','lesson','studio','concert','recital','lecture'].includes(mode)) {
    device=board(g,o,info.use,info.screen);
  } else if (mode==='book') {
    device=block(g,-o.width/2+.779,o.depth*.56,1.21,.34,.112,.282,0xdcb16a);
  } else if (mode==='gallery') {
    device=new THREE.Group();
    g.add(device);
    block(device,-o.width/2+.359,o.depth*.5,1.614,.04,3.02,1.58,0x263959);
    for (let i=0;i<8;i++) {
      const bar=block(device,-o.width/2+.396+i*.007,o.depth*.5+(i-3.5)*.321,
        1.672,.023,.318,1.12-Math.cos(i)*.37,[0xc05745,0xf1be68,0x338a83,0x7e97ac][i%4]);
      bar.rotation.x=Math.sin(i)*.55;
    }
  } else if (mode==='piano') {
    const x=-o.width/2+.493, t=o.depth/2;
    block(g,x,t,1.302,.171,.182,.04,0x3d4242);
    block(g,x,t,1.401,.02,.02,.187,0xa07b43);
    block(g,x+.081,t,1.489,.18,.02,.02,0xa07b43);
    block(g,x+.168,t,1.487,.077,.662,.04,0x2c3130);
    device=block(g,x+.168,t,1.464,.061,.64,.012,0xfff6d8,true);
  } else if (mode==='practice') {
    device=block(g,-o.width/2+.825,o.depth*.5,1.137,.07,.799,.496,0xb0834f);
  }
  const fans=info.fans.map(([x,t,y,color=0xced1c7])=>{
    const axis=new THREE.Group();
    g.add(axis);
    axis.position.set(x,y,-t);
    for(let j=0;j<3;j++) {
      const a=j*2*Math.PI/3;
      const blade=block(axis,Math.cos(a)*.35,Math.sin(a)*.35,0,.637,.137,.023,color);
      blade.rotation.set(.089,a,0,'YXZ');
    }
    return axis;
  });
  let lastOn,from=0,progress=0,start=-Infinity;
  return {g,info,leaf,o,n,unmount,show(on,anim,time,now,instant) {
    leaf.position.x=o.door+1.72*anim;
    if (on!==lastOn) {
      start=lastOn===undefined?-Infinity:now;
      from=progress;
      if (device) device.visible=mode==='book'?!on:on;
      if (info.monitor) {
        if(on && !info.monitor.map) {
          info.monitor.map=displayTexture(info.use,true);
          info.monitor.needsUpdate=true;
        }
        info.monitor.color.setHex(on?0xffffff:0x0e171b);
        // Disable the simulated signal when powered down. Do not leave a
        // faint copy of the chart on the panel when cycling Q repeatedly.
        if(!on && info.monitor.map) {
          info.monitor.map.dispose();
          info.monitor.map=null;
          info.monitor.needsUpdate=true;
        }
      }
      if (info.status) info.status.color.setHex(on?0xff4c30:0x522b27);
      if (info.softbox) info.softbox.color.setHex(on?0xffffff:0x646a75);
      if (info.display) info.display.emissive.setHex(on?mode==='lamps'||mode==='quiet'?0xffe9aa:0x449bdc:0);
      lastOn=on;
    }
    if (on) for (const axis of fans) axis.rotation.y=time*.004;
    if(info.roller) {
      const phase=instant?1:Math.min(1,(now-start)/905);
      progress=from+(Number(on)-from)*phase*phase*(3-2*phase);
      const scale=.018+progress*.982;
      // Pivot about the casing, fully extended in the Blender preview.
      info.roller.position.y=info.screen.y*(1-scale);
      info.roller.scale.y=scale;
      device.scale.y=scale;
      device.visible=progress>.055;
      return phase<1;
    }
  }};
}

function dispose(group) {
  group.removeFromParent();
  group.traverse(o=>{
    if (o.isInstancedMesh) o.dispose();
    if (o.isLight) o.dispose?.();
    if (!o.isMesh) return;
    if (![cube,pole,disc,oval,seat,backrest].includes(o.geometry)) o.geometry.dispose();
    if (o.material!==matte) {
      o.material.map?.dispose();
      o.material.dispose();
    }
  });
}


// Fine props are built near the current level. Doors and appliance state
// live independently, so leaving and returning cannot reset a classroom.
export function roomService(root,walk,actor,events) {
  const cache=new Map(), open=new Set(), powered=new Set(), moving=new Map();
  const token=(o,n)=>o.key+'@'+n;
  // Reuse the same three lights for the occupied room. Creating lights in
  // every nearby classroom recompiles shaders when the cache changes size.
  const lightRig=new THREE.Group();
  const lamps=[0,1,2].map(i=>new THREE.PointLight(0xffffff,0,9,i===2?2:1.07));
  lightRig.add(...lamps);
  root.add(lightRig);
  function illuminate(item) {
    lightRig.visible=!!item;
    if(!item)return;
    const {g,info,o,n}=item;
    lightRig.position.copy(g.position);
    lightRig.rotation.copy(g.rotation);
    const {mode}=info, stage=mode==='concert'||mode==='recital';
    const warm=mode==='trial'||mode==='lamps'||stage||mode==='piano'||mode==='forum'||mode==='council';
    const on=powered.has(token(o,n));
    for(let i=0;i<2;i++) {
      const lamp=lamps[i];
      lamp.position.set((i-.5)*o.width*.498,mode==='lecture'?4.56:2.882,-o.depth*.5);
      lamp.color.setHex(mode==='recital'?0xfffaf4:warm?0xffdca1:0xfff9f2);
      lamp.distance=mode==='lecture'?13.92:info.use.west?Math.max(5.76,o.depth*.912):Math.min(9.6,o.depth*.711);
      lamp.intensity=Math.min(1,o.width*o.depth/113)*
        (mode==='lecture'?(on?22:31):mode==='trial'?19:mode==='mixer'?3:mode==='recital'?(on?12:15):stage?(on?6:10):mode==='dance'&&on?23:
          mode==='studio'||mode==='photo'?5:mode==='forum'?(on?8:17):info.use.west?17:10);
    }
    const spot=lamps[2];
    const dx=mode==='piano'?.865:stage||mode==='lecture'?3.194:6.39;
    spot.position.set(mode==='lamps'?-o.width*.19:-o.width*.5+dx,
      mode==='piano'?1.387:stage?3.059:mode==='lecture'?4.132:2.22,-o.depth*.5);
    spot.color.setHex(mode==='recital'?0xfff7e6:warm?0xffce8f:0xfff6ee);
    if(info.screen)spot.position.set(-o.width*.5+1.982,2.324,-o.depth*.5);
    if(mode==='forum')spot.color.setHex(0xff8672);
    if(mode==='quiet') {
      spot.position.set(-o.width*.5+.527,1.512,-o.depth*.5);
      spot.color.setHex(0xffc786);
    }
    spot.intensity=on?({lamps:32,lecture:27,photo:77,studio:37,concert:42,recital:29,piano:2.67,dance:66,
      forum:6,council:4,meetingTV:3,teaching:5,quiet:3.187}[mode]||0):0;
  }
  function setDoor(o,n,p) {
    const id=token(o,n);
    if (moving.has(id)) return;
    const closing=open.has(id);
    const [x,t]=local(o,p);
    if (closing && Math.abs(t)<.83 && Math.abs(x-o.door)<1.28) {
      events.say('先退出门扇范围，再关门');
      return;
    }
    if (closing) actor.floorWorld(n).setRoom(o.key,false);
    moving.set(id,{o,n,closing,start:performance.now()});
    events.sound('door');
    events.wake();
  }
  function visibleRooms(n,pos,touching=false) {
    const plan=actor.siteAt(pos);
    if (!plan || n>plan.count) return [];
    return plan.rooms.filter(o=>useAt(o,n) && containsFrame(o,pos,touching?.27:0));
  }
  function current(pos) {
    return !actor.flight && visibleRooms(actor.level,pos)[0];
  }
  function views(o) {
    if (!o) return [];
    return cache.get(token(o,actor.level))?.info.views || [];
  }
  function deviceAction(pos,remote=false) {
    const room=current(pos);
    if (!room) return;
    const id=token(room,actor.level), data=cache.get(id);
    if (!data) return;
    const {info}=data;
    if (!remote && distance(pos,info.point)>1.93) return;
    if((info.mode==='catalogue'||info.mode==='shelf') && events.reader) {
      const local=events.reader.selectable(room.key);
      return {title:local?'挑选读本':'查找读本',
        run:()=>events.reader.show(info.mode,room.key,actor.level)};
    }
    if(info.mode==='clay'||info.mode==='leather') {
      const studio=events.studio;
      if (!studio) return;
      return {title:keys[info.mode][+studio.saved(info.mode)],run:()=>studio.edit(info.mode)};
    }
    const on=powered.has(id);
    return {title:keys[info.mode][+on],run:()=>{
      if (on) powered.delete(id); else powered.add(id);
      if (info.mode==='book') events.say(on?'样书已归位':'取出了一本样书，书架上留出了空位');
      events.sound('switch');
      events.wake();
    }};
  }
  function action(pos,plan) {
    if (!plan || actor.flight) return;
    const n=actor.level;
    for (const car of plan.lifts) {
      const [x,t]=local(car,pos);
      if (Math.abs(x)<1.44 && t>-2.38 && t<.05)
        return {title:'乘坐'+car.name,run:()=>events.lift(plan,car)};
    }
    const under=actor.approach(pos);
    if (under) return {title:(under.core.straight?'沿外梯':'沿楼梯')+(under.up?'上':'下')+'至 '+under.target+'F',run:()=>events.guide(under)};
    for (const o of plan.rooms) {
      if (!useAt(o,n)) continue;
      const [x,t]=local(o,pos);
      const id=token(o,n), ready=open.has(id);
      if (Math.abs(x-o.door)<1.44 && Math.abs(t)<(ready?1.45:2.49) &&
          (!ready||Math.abs(t)>.87) && !moving.has(id)) {
        return {title:ready?'关闭房门':'进入'+useAt(o,n).title,run:()=>setDoor(o,n,pos)};
      }
    }
    const room=current(pos);
    if (room) {
      const data=cache.get(token(room,n));
      const device=deviceAction(pos);
      if (device) return device;
      const spot=data?.info.seats.filter(s=>distance(pos,s.point)<1.59)
        .sort((a,b)=>distance(pos,a.point)-distance(pos,b.point))[0];
      if (spot) return events.seat(spot);
    }
  }

  function update(pos,now,ride,reduceMotion,software=false) {
    const active=new Set();
    let animate=false;
    const n=actor.level;
    const occupied=current(pos);
    for (const [id,state] of moving) {
      const t=reduceMotion?1:Math.min(1,(now-state.start)/490);
      state.progress=t*t*(3-2*t);
      if (t<1) continue;
      if (state.closing) open.delete(id);
      else {
        open.add(id);
        actor.floorWorld(state.n).setRoom(state.o.key,true);
      }
      moving.delete(id);
    }
    function ensure(o,plan,k,type) {
      const id=token(o,k);
      active.add(id);
      let item=cache.get(id);
      if (!item) {
        if (type==='room') {
          item=makeRoom(root,plan,o,k,events.studio,events.reader);
        } else {
          const g=place(root,o,datum(plan,k));
          item={g};
          if (type==='lift') item.slide=liftDoors(g,o,k,plan);
          if (type==='stair') tagStair(g,plan,o,k);
          if (type==='gallery') tagGallery(g,plan,k);
        }
        cache.set(id,item);
      }
      item.g.visible=true;
      item.used=now;
      if (item.slide) item.slide(ride?.car===o && (k===ride.from||k===ride.to)?ride.door:0);
      if (type==='room') {
        const state=moving.get(id);
        let amount=open.has(id)?1:0;
        if (state) amount=state.closing?1-state.progress:state.progress;
        const isOn=powered.has(id);
        // On CPU WebGL keep doorways and room signs in the corridor.
        // Do not redraw thousands of desks inside other closed rooms.
        if(software) for (const child of item.g.children) {
          if(child.isInstancedMesh) child.visible=!occupied || occupied===o || amount>0;
        }
        const spin=!reduceMotion && !software && isOn && containsFrame(o,pos,1.63);
        if (spin && item.info.fans.length) animate=true;
        if(item.show(isOn,amount,spin?now:0,now,reduceMotion || occupied!==o))animate=true;
        item.signal=item.info.roller?.scale.y??isOn;
      }
    }
    for (const plan of walk.storeys) {
      const visibleLevels=ride?new Set([ride.from,ride.to]):
        actor.flight?new Set([actor.flight.lower,actor.flight.lower+1]):[n];
      for (const k of visibleLevels) {
        if (k>plan.count) continue;
        if(plan.gallery && k>1 && distance(pos,plan.gallery.gate.center)<58)
          ensure({...plan.gallery.frame,key:plan.id+'Gallery'},plan,k,'gallery');
        for (const c of plan.cores) if (distance(pos,c.point)<58) ensure(c,plan,k,'stair');
        for (const o of plan.lifts) if (distance(pos,o.point)<31) ensure(o,plan,k,'lift');
        for (const o of plan.rooms) {
          if (useAt(o,k) && distance(pos,o.point)<Math.max(o.width,28)) ensure(o,plan,k,'room');
        }
      }
    }
    illuminate(occupied && cache.get(token(occupied,n)));
    for (const [id,item] of cache) {
      if (active.has(id)) continue;
      item.g.visible=false;
      if (now-item.used>5500 || cache.size>45) {
        item.unmount?.();
        dispose(item.g);
        cache.delete(id);
      }
    }
    return moving.size>0 || animate;
  }
  return {action,deviceAction,update,current,views,
    occupied:pos=>cache.get(token(current(pos)||{},actor.level)),
    isOpen:o=>open.has(token(o,actor.level)),isOn:o=>powered.has(token(o,actor.level))};
}

// A physical lift cab with a mirrored door pair at each served level. The
// camera starts and ends on the landing. Only the cab travels in the shaft.
export function createRide(root,plan,car,from,to) {
  const g=place(root,car,0);
  const w=car.width,d=car.depth;
  block(g,0,d*.5,-.06,w-.27,d-.18,.12,0x947e69);
  block(g,0,d*.5,2.454,w-.26,d-.17,.127,0xc5d5db);
  block(g,0,d*.5,2.38,1.22,1.46,.04,0xfff6dc,true);
  for (const sign of [-1,1]) {
    block(g,sign*(w/2-.169),d*.5,1.216,.094,d-.21,2.423,0xacb7b4);
    block(g,sign*(w/2-.267),d*.5,.96,.073,d-.46,.055,0x414f56);
    block(g,sign*.98,.147,1.206,.327,.082,2.412,0xded7c6);
  }
  block(g,0,d-.17,1.208,w-.30,.071,2.414,0xb2bab9);
  const leaves=[-1,1].map(s=>block(g,s*.402,.183,1.21,.807,.066,2.424,0x8f9ea3));
  const dial=panel(g,0,.239,1.79,1.27,.37,'↑  '+to+'F','',{turn:Math.PI,center:true});
  const ride={car,plan,from,to,door:0,progress:0,height:datum(plan,from),
    dispose:()=>dispose(g)};
  const seconds=2.7+Math.abs(from-to)*.82;
  ride.update=(dt,reduce)=>{
    ride.progress=reduce?seconds:Math.min(seconds,ride.progress+dt);
    const t=ride.progress,left=seconds-t;
    const ease=v=>{v=THREE.MathUtils.clamp(v,0,1);return v*v*(3-2*v);};
    const near=Math.min(t,left);
    ride.door=ease(near/.35)*(1-ease((near-1.03)/.30));
    ride.height=datum(plan,from)+(to-from)*plan.pitch*ease((t-1.33)/(seconds-2.66));
    g.position.y=ride.height+.08;
    for (const [i,part] of leaves.entries()) part.position.x=(i*2-1)*(.405+.823*ride.door);
    dial.visible=ride.door<.02;
    ride.eye=at(car,0,-1.35+3.24*ease((near-.35)/.675));
    ride.direction=facing(car.forward)+Math.PI*ease((t-.76)/.58);
    return left<=0;
  };
  return ride;
}
