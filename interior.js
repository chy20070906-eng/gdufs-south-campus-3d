import * as THREE from './vendor/three/build/three.module.min.js';
import {at, local, datum, useAt, distance, containsFrame, facing} from './space.mjs';
import {furnishRoom} from './roomkit.mjs';

const cube=new THREE.BoxGeometry();
const pole=new THREE.CylinderGeometry(.5,.5,1,12);
const oval=new THREE.SphereGeometry(.5,12,8);
const matte=new THREE.MeshLambertMaterial();
const dummy=new THREE.Object3D();
const keys={
  projection:['打开投影','关闭投影'],projector:['开始放映','结束放映'],
  computers:['启动电脑','关闭电脑'],lamps:['点亮阅览灯','熄灭阅览灯'],
  gallery:['切换展画','还原展画'],practice:['打开琴谱架','收起琴谱架'],
  book:['取下样书','放回样书'],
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
    const shape=kind==='pole'?pole:kind==='round'?oval:cube;
    if (!batches.has(kind)) batches.set(kind,{shape,items:[]});
    dummy.position.set(x,y,-t);
    dummy.rotation.set(0,rotation,0);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    batches.get(kind).items.push([dummy.matrix.clone(),color]);
  });
  g.name=n+'F · '+info.use.title+' · '+o.key;
  g.userData.entrance=plan.id;
  for (const [key,{shape,items}] of batches) {
    const material=key==='display'?new THREE.MeshLambertMaterial({emissive:0x000000}):matte;
    const mesh=new THREE.InstancedMesh(shape,material,items.length);
    mesh.name=g.name;
    for (const [i,[matrix,color]] of items.entries()) {
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,new THREE.Color(color));
    }
    mesh.castShadow=mesh.receiveShadow=true;
    if (key==='display') info.display=material;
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

function board(parent,o,use) {
  const w=Math.min(o.depth-.99,3.23), h=1.72;
  const screen=new THREE.Group();
  screen.position.set(-o.width/2+.37,2.775,-o.depth/2);
  screen.rotation.y=Math.PI/2;
  parent.add(screen);
  const c=document.createElement('canvas');
  c.width=1024;c.height=544;
  const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,980,542);
  grad.addColorStop(0,'#eaf2f3');
  grad.addColorStop(1,'#fbfcfa');
  g.fillStyle=grad;
  g.fillRect(0,0,1024,544);
  g.fillStyle='#175866';
  g.fillRect(0,0,1024,78);
  g.font='600 30px system-ui, sans-serif';
  g.fillStyle='white';
  g.fillText('大学城校区    /    漫游演示',54,51);
  g.fillStyle='#194450';
  g.font='700 55px system-ui, sans-serif';
  g.fillText(use.kind==='court'?'模拟法庭  ·  陈述练习':use.title,55,182,922);
  g.fillStyle='#bd7645';
  g.fillRect(56,219,96,6);
  g.font='600 41px system-ui, sans-serif';
  g.fillText('How do I get to the library?',56,320);
  g.fillStyle='#3e545a';
  g.font='33px system-ui, sans-serif';
  g.fillText('穿过钟楼前庭，从语心广场找图书馆。',56,390);
  g.font='25px system-ui, sans-serif';
  g.fillText('校园英语    /    示意课件',57,493);
  g.fillStyle='#205d66';
  for(let i=0;i<11;i++)g.fillRect(829+i*11,481-(i%3)*12,5,12+12*(i%3));
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
  face.position.y=-h/2;
  screen.add(face);
  block(screen,0,0,-h,w+.08,.054,.052,0x212932);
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

function liftDoors(group,o,n) {
  const leaves=[];
  for (let s of [-1,1]) {
    const leaf=block(group,.406*s,0,1.19,.806,.109,2.373,0xa1aeb4);
    leaf.userData.side=s;
    leaves.push(leaf);
  }
  panel(group,0,-.127,2.543,1.83,.241,'↕    '+o.name+'    ·    '+n+'F','',
    {color:'#122329',fg:'#ffcf60',center:true,res:384});
  return t=>{for (const leaf of leaves) leaf.position.x=leaf.userData.side*(.406+.82*t);};
}

function makeRoom(root,plan,o,n) {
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
  panel(g,o.door,-.103,2.67,w+.18,.437,info.use.title,
    n+'F   /   '+(info.use.ref?'资料有记载 · 位置推定':'室内示意'),{res:512});
  const {mode}=info;
  let device;
  if (mode==='projection'||mode==='computers'||mode==='projector') {
    device=board(g,o,info.use);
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
  } else if (mode==='practice') {
    device=block(g,-o.width/2+.825,o.depth*.5,1.137,.07,.799,.496,0xb0834f);
  }
  const fans=info.fans.map(([x,t,y])=>{
    const axis=new THREE.Group();
    g.add(axis);
    axis.position.set(x,y,-t);
    for(let j=0;j<3;j++) {
      const a=j*2*Math.PI/3;
      const blade=block(axis,Math.cos(a)*.35,Math.sin(a)*.35,0,.637,.137,.023,0xced1c7);
      blade.rotation.set(.089,a,0,'YXZ');
    }
    return axis;
  });
  let readingLight;
  if (mode==='lamps') {
    readingLight=new THREE.PointLight(0xffcd83,0,10,2);
    readingLight.position.set(-o.width*.19,1.77,-o.depth*.45);
    g.add(readingLight);
  }
  return {g,info,leaf,o,n,show(on,anim,time) {
    leaf.position.x=o.door+1.72*anim;
    if (device) device.visible=mode==='book'?!on:on;
    if (info.display) info.display.emissive.setHex(on?mode==='lamps'?0xffe9aa:0x449bdc:0);
    if (readingLight) readingLight.intensity=on?32:0;
    if (on) for (const axis of fans) axis.rotation.y=time*.004;
  }};
}

function dispose(group) {
  group.removeFromParent();
  group.traverse(o=>{
    if (o.isInstancedMesh) o.dispose();
    if (o.isLight) o.dispose?.();
    if (!o.isMesh) return;
    if (![cube,pole,oval].includes(o.geometry)) o.geometry.dispose();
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
  function deviceAction(pos,remote=false) {
    const room=current(pos);
    if (!room) return;
    const id=token(room,actor.level), data=cache.get(id);
    if (!data) return;
    const {info}=data;
    if (!remote && distance(pos,info.point)>1.93) return;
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
    if (under) return {title:'沿楼梯'+(under.up?'上':'下')+'至 '+under.target+'F',run:()=>events.guide(under)};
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

  function update(pos,now,ride,reduceMotion) {
    const active=new Set();
    let animate=false;
    const n=actor.level;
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
          item=makeRoom(root,plan,o,k);
        } else {
          const g=place(root,o,datum(plan,k));
          item={g};
          if (type==='lift') item.slide=liftDoors(g,o,k);
          if (type==='stair') tagStair(g,plan,o,k);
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
        if (isOn && item.info.fans.length && !reduceMotion && containsFrame(o,pos,1.63)) animate=true;
        item.show(isOn,amount,reduceMotion?0:now);
      }
    }
    for (const plan of walk.storeys) {
      const visibleLevels=ride?new Set([ride.from,ride.to]):
        actor.flight?new Set([actor.flight.lower,actor.flight.lower+1]):[n];
      for (const k of visibleLevels) {
        if (k>plan.count) continue;
        for (const c of plan.cores) if (distance(pos,c.point)<58) ensure(c,plan,k,'stair');
        for (const o of plan.lifts) if (distance(pos,o.point)<31) ensure(o,plan,k,'lift');
        for (const o of plan.rooms) {
          if (useAt(o,k) && distance(pos,o.point)<Math.max(o.width,28)) ensure(o,plan,k,'room');
        }
      }
    }
    for (const [id,item] of cache) {
      if (active.has(id)) continue;
      item.g.visible=false;
      if (now-item.used>5500 || cache.size>45) {
        dispose(item.g);
        cache.delete(id);
      }
    }
    return moving.size>0 || animate;
  }
  return {action,deviceAction,update,current,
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
