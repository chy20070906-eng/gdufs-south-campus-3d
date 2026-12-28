import * as THREE from 'three';
import { createCollision } from './collision.mjs';
import { furnish } from './furnishings.js';
import { approach, buildOutdoors, makeSky, lakeSpot, viewpoints } from './outside.js';
import { makeMinimap, makeAtlas } from './minimap.js';
import { makeReflection, leafyEdges } from './surfaces.js';

const $ = selector => document.querySelector(selector);
const touch = matchMedia('(any-pointer:coarse)');
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = THREE.MathUtils.clamp;
const DIST = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);
const motionKeys = ['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown',
  'ArrowRight','ArrowLeft','ShiftLeft','ShiftRight'];
const eyeHeight = 1.70;

export function createWalk({scene,canvas,renderer,sun,features,sites,walk,model}) {
  const group = new THREE.Group();
  group.name = '漫游 · 门位、陈设与铺地占位';
  const sky = makeSky(group);
  leafyEdges(group,walk);
  // Keep the low-poly Blender crowns as shadow casters in the walking view.
  const crowns=[];
  model.traverse(o=>{ if (o.material?.name.startsWith('Leaf')) crowns.push(o.material); });
  function showCrowns(active) {
    for (const m of crowns) m.depthWrite=m.colorWrite=active;
  }
  const reflection = makeReflection(scene,renderer,model);
  const outside = buildOutdoors(group,walk.doors,sites);
  const inside = furnish(group,features,walk.doors);
  const collision = createCollision(features,walk,[...inside.obstacles,...outside.obstacles]);
  const maps = makeMinimap($('#miniature'),features,walk);
  scene.add(group);
  const details = group.children.filter(item => item.userData.entrance);
  const lightOffset = new THREE.Vector3(320,520,365);
  // An L-shaped building's bounding box may extend across a whole plaza.
  // Use distance to the real footprint so we can skip fine detail behind fog.
  const buildings = walk.doors.map(({id}) => {
    const parts=model.children.filter(o => o.userData.siteId===id && !o.userData.previewOnly);
    const body=parts.find(o=>o.name.endsWith('体块'));
    const box=body && new THREE.Box3().setFromObject(body);
    const datum=body?.position.y || 0;
    const outer=sites.get(id).outer;
    const edges=outer.map(([x,y],i) => {
      const [u,v]=outer[(i+1)%outer.length];
      const dx=u-x, dy=v-y;
      return {x,y,dx,dy,len2:dx*dx+dy*dy};
    });
    return {id,parts,body,box,datum,edges};
  });
  function detailLevel({id,parts,body,box,datum,edges},x,y,indoor) {
    let distance=Infinity;
    for (const e of edges) {
      const t=clamp(((x-e.x)*e.dx+(y-e.y)*e.dy)/e.len2,0,1);
      distance=Math.min(distance,Math.hypot(x-e.x-t*e.dx,y-e.y-t*e.dy));
    }
    if (indoor===id) distance=0;
    const visible=distance<fog.far+8;
    // Preserve a full-height silhouette when omitting window and door details.
    const proxy=body && distance>fog.far*.64;
    for (const o of parts) o.visible=visible && (!proxy || o===body || o.name.endsWith('屋面'));
    if (body) {
      body.scale.y=proxy ? box.max.y/(box.max.y-box.min.y) : 1;
      body.position.y=proxy ? (datum-box.min.y)*body.scale.y : datum;
    }
  }
  const previousDetail = new THREE.Vector3(Infinity,0,Infinity);
  function updateLighting() {
    // Keep the shadow texels small near the player and reuse the map as they move.
    const {x,z}=camera.position;
    if (renderer.shadowMap.needsUpdate || Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>36) {
      sun.target.position.set(x,0,z);
      sun.position.copy(sun.target.position).add(lightOffset);
      sun.shadow.normalBias=.065;
      Object.assign(sun.shadow.camera,{left:-92,right:92,top:92,bottom:-92});
      sun.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate=true;
    }
    if (camera.position.distanceToSquared(previousDetail)>4 || renderer.shadowMap.needsUpdate) {
      const indoor=collision.insideBuilding(x,-z);
      for (const building of buildings) detailLevel(building,x,-z,indoor);
      for (const obj of details) {
        obj.visible=Math.hypot(obj.position.x-x,obj.position.z-z)<Math.min(90,fog.far*.78);
      }
      previousDetail.copy(camera.position);
    }
  }
  const camera = new THREE.PerspectiveCamera(72,1,.065,1000);
  camera.rotation.order = 'YXZ';
  const fog = new THREE.Fog(0xe6f0ed,32,222);
  const keys = new Set();
  const joystick = new THREE.Vector2();
  const pad = $('#pad'), stick = $('#stick');
  const flying = new Map();
  const states = new Map(walk.doors.map(d => [d.id,false]));
  const stops = new Map();
  const places = $('#places'), destinations = $('#destinations');
  const hint = $('#hint'), interact = $('#interact'), reading = $('#reading');
  const here = $('#here'), range = $('#range');
  let active=false, queued=false, last=0, step=0, look, padId;
  let position, yaw=0, pitch=0, autoPitch=false, nearby, seat, action;
  let started=false, messageTimer, message='', viewing=null;

  function showPlaces(value) {
    destinations.hidden = !value;
    places.setAttribute('aria-expanded',String(value));
  }

  function releaseCursor() {
    if (document.pointerLockElement===canvas) document.exitPointerLock();
  }
  function resetInput() {
    keys.clear();
    look=null;
    padId=null;
    joystick.set(0,0);
    stick.style.transform='';
    last=0;
  }
  function say(text) {
    message=text;
    clearTimeout(messageTimer);
    messageTimer=setTimeout(() => { message=''; wake(); },2400);
    wake();
  }
  function openDialog(dialog) {
    releaseCursor();
    resetInput();
    showPlaces(false);
    dialog.showModal();
  }
  function canStartAt(x,y) {
    return collision.canStand(x,y) && !collision.insideBuilding(x,y);
  }
  function destination(x,y) {
    // Select an entrance when the hit falls on a building, never spawn inside.
    const site=collision.insideBuilding(x,y);
    if (site) return site;
    const door=walk.doors.find(d=>DIST([x,y],d.center)<=3.1);
    return door?.id || (canStartAt(x,y) ? [x,y] : null);
  }
  const travel=$('#travel'), arrived=$('#arrived');
  let arrivalTimer;
  const atlas=makeAtlas(travel,maps,sites,viewpoints,destination,id=>{
    travel.close();
    startAt(id);
    arrived.textContent=typeof id==='string' ? '已到达 · '+(viewpoints[id] || sites.get(id)).title : '已传送至所选地点';
    arrived.hidden=false;
    clearTimeout(arrivalTimer);
    arrivalTimer=setTimeout(()=>{arrived.hidden=true;},1800);
  });
  function showAtlas() {
    if (!active) return;
    atlas.show(...(seat?.point || position),yaw);
    openDialog(travel);
  }
  $('#mini').onclick=showAtlas;
  function startAt(id) {
    arrived.hidden=true;
    showPlaces(false);
    resetInput();
    seat=null;
    message='';
    viewing=typeof id==='string' && viewpoints[id] ? id : null;
    if (viewing) {
      const view=viewpoints[viewing];
      position=view.point.slice();
      yaw=Math.atan2(position[0]-view.aim[0],view.aim[1]-position[1]);
      pitch=view.pitch;
      autoPitch=true;
    } else if (Array.isArray(id)) {
      position=id;
      const door=walk.doors.reduce((a,b) => DIST(a.center,id)<DIST(b.center,id)?a:b);
      const bridge=collision.onBridge(...position);
      yaw=bridge ? Math.atan2(-bridge.dx,bridge.dy) : Math.atan2(id[0]-door.center[0],door.center[1]-id[1]);
      pitch=bridge ? .1 : .05;
      autoPitch=false;
    } else if (id==='lake') {
      position = lakeSpot.slice();
      yaw = .37;
      pitch = .045;
      autoPitch=false;
    } else {
      const door = walk.doors.find(d => d.id===id);
      const [u,v] = door.out;
      position = approach(door);
      yaw = Math.atan2(u,-v);
      pitch = id==='B' ? .275 : .18;
      autoPitch=true;
    }
    if (!canStartAt(...position)) throw Error('无效的漫游起点 '+id);
    action=null;
    interact.hidden=true;
    hint.hidden=true;
    started=true;
    canvas.focus({preventScroll:true});
    wake();
  }
  for (const f of sites.values()) {
    const b=document.createElement('button');
    const badge=document.createElement('span');
    badge.className='badge';
    badge.textContent=({library:'阅',teaching:'E–G',b8:'B8',lab:'研',art:'艺',hall:'会',lake:'湖'})[f.id] || f.id;
    b.append(badge,document.createTextNode(f.title));
    b.insertAdjacentHTML('beforeend','<svg><use href="#chevron"/></svg>');
    b.onclick=() => startAt(f.id);
    $('#stops').append(b);
    stops.set(f.id,b);
  }

  function faceDoor() {
    if (!nearby) return;
    const [x,y]=seat?.point || position;
    const [cx,cy]=nearby.center;
    yaw=Math.atan2(x-cx,cy-y);
    pitch=0;
    autoPitch=false;
    showPlaces(false);
    canvas.focus({preventScroll:true});
    wake();
  }
  function toggleDoor(door) {
    if (flying.has(door.id)) return;
    const opening = !states.get(door.id);
    if (!opening) {
      const [u,v] = door.out;
      const [x,y] = position;
      const [cx,cy] = door.center;
      if (Math.abs((x-cx)*u+(y-cy)*v)<1.3) {
        say('请先离开门口，再关门');
        return;
      }
      collision.setDoor(door.id,false);
    }
    flying.set(door.id,{opening,start:performance.now()});
    wake();
  }
  function animateDoors(now) {
    for (const [id,{opening,start}] of flying) {
      const t = reduceMotion.matches ? 1 : clamp((now-start)/560,0,1);
      const fraction = t*t*(3-2*t);
      outside.motions.get(id)(opening ? fraction : 1-fraction);
      if (t>=1) {
        states.set(id,opening);
        collision.setDoor(id,opening);
        flying.delete(id);
      }
    }
  }

  function takeSeat(spot) {
    return {title:spot.caption || '坐下休息',run:() => {
      seat={...spot,previousYaw:yaw,previousPitch:pitch};
      yaw=Math.atan2(-seat.dir[0],seat.dir[1]);
      pitch=spot.caption==='坐到课桌前' ? .1 : 0;
      autoPitch=false;
      resetInput();
      wake();
    }};
  }
  function getAction(door, distance, indoor) {
    if (seat) return {title:'起身', run:() => {
      yaw=seat.previousYaw;
      pitch=seat.previousPitch;
      seat=null;
      resetInput();
      wake();
    }};
    if (indoor) {
      const spot=inside.seats.find(s => s.id===indoor && DIST(position,s.point)<1.42);
      if (spot) return takeSeat(spot);
      const item = inside.exhibits.find(a=>a.id===indoor && DIST(position,a.point)<1.32) ||
        inside.actions.find(a=>a.id===indoor && DIST(position,a.point)<2.56);
      if (item) return {title:item.title, run:() => {
        reading.querySelector('h2').textContent=item.heading;
        reading.querySelector('p').textContent=item.text;
        openDialog(reading);
      }};
    }
    if (distance<5.6 && !flying.has(door.id)) {
      const diff = position.map((n,i) => n-door.center[i]);
      const depth = Math.abs(diff[0]*door.out[0]+diff[1]*door.out[1]);
      const side = Math.abs(diff[1]*door.out[0]-diff[0]*door.out[1]);
      const open = states.get(door.id);
      if (side<3.55 && (!open || depth>=1.3)) return {
        title:open?'关闭玻璃门':'打开玻璃门',run:() => toggleDoor(door),
      };
    }
    const bench = outside.benches.find(b => DIST(position,b.point)<2.3);
    if (bench && !indoor) return takeSeat(bench);
    return null;
  }
  function use() {
    if (!active || $('dialog[open]')) return;
    action?.run();
    if (!$('dialog[open]')) canvas.focus({preventScroll:true});
  }

  function refresh() {
    const indoor = collision.insideBuilding(...position);
    let distance = Infinity;
    for (const d of walk.doors) {
      const n = DIST(position,d.center);
      if (indoor ? indoor===d.id : n<distance) {
        distance=n;
        nearby=d;
      }
    }
    const id = nearby.id;
    const bridge = collision.onBridge(...position);
    const atLake = !!bridge || (!indoor && DIST(position,lakeSpot) < Math.min(17,distance));
    if (viewing && DIST(position,viewpoints[viewing].point)>5) viewing=null;
    const label = viewing || (atLake ? 'lake' : id);
    if (here.dataset.site!==label) {
      here.textContent = (viewpoints[label] || sites.get(label)).title;
      here.dataset.site = label;
      for (const [key,button] of stops) button.setAttribute('aria-current',String(key===label));
    }
    const metres = Math.round(distance)+' m';
    range.textContent = indoor ? '首层示意 · 距门 '+metres :
      bridge ? bridge.side+' 座侧桥 · 桥位推定' : viewing ? '地标视角 · 切换地点' :
      atLake ? '湖畔 · 切换地点' : '距示意入口 '+metres;
    action=getAction(nearby,distance,indoor);
    let tip = message;
    if (!tip && !action) {
      if (flying.has(id)) tip = flying.get(id).opening ? '正在开门…' : '正在关门…';
      else if (distance<1.8 && states.get(id)) tip='门已打开，可以通行';
      else if (!indoor && distance<22 && !states.get(id)) {
        const facing=(position[0]-nearby.center[0])*Math.sin(yaw)+(nearby.center[1]-position[1])*Math.cos(yaw);
        if (facing>distance*.84) tip=touch.matches?'推摇杆前进，靠近门后轻触开门':'向前走近玻璃门，按 E 开门';
      }
    }
    interact.hidden = !action || !!message;
    if (action) interact.querySelector('span').textContent = action.title;
    hint.hidden=!tip;
    hint.textContent=tip;
    maps.paint(...(seat?.point || position),yaw);
  }

  function move(dt) {
    if (seat) return false;
    const value=code => +keys.has(code);
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?7.2:3.45;
    const front = value('KeyW')+value('ArrowUp')-value('KeyS')-value('ArrowDown')-joystick.y;
    const side = value('KeyD')-value('KeyA')+joystick.x;
    const length = Math.hypot(front,side);
    if (length<.035) return false;
    const stride=dt*speed/Math.max(1,length);
    const cs=Math.cos(yaw), sn=Math.sin(yaw);
    const next=collision.move(...position,(side*cs-front*sn)*stride,(front*cs+side*sn)*stride);
    const delta=DIST(position,next);
    position=next;
    if (autoPitch) pitch=Math.max(.01,pitch-delta*.018);
    step+=delta*3.8;
    return delta>.001;
  }

  // Adapt the moving image on slow devices only. Repaint at full resolution
  // when the player stops; static views need no continuous rendering.
  let slowFrames=0, restoreTimer;
  function adaptResolution(ms, moving) {
    if (ms>65 && moving) slowFrames=Math.min(5,slowFrames+1);
    if (ms<24 && moving) slowFrames=Math.max(0,slowFrames-.05);
    if (moving) clearTimeout(restoreTimer);
    const full=Math.min(devicePixelRatio,1.5);
    // Constrain the draw distance if the device struggles for multiple frames.
    const limit=slowFrames>=4 ? 102 : slowFrames<1 ? 222 : fog.far;
    if (limit!==fog.far) {
      fog.far=limit;
      previousDetail.x=Infinity;
    }
    if (moving && slowFrames>=2 && renderer.getPixelRatio()===full) {
      renderer.setPixelRatio(Math.min(full,.65*900/Math.max(900,canvas.clientWidth)));
    } else if (!moving && renderer.getPixelRatio()<full) {
      clearTimeout(restoreTimer);
      restoreTimer=setTimeout(() => {
        if (active && renderer.getPixelRatio()!==full) {
          renderer.setPixelRatio(full);
          wake();
        }
      },200);
    }
  }
  function render(now) {
    queued=false;
    if (!active) return;
    const elapsed = last ? now-last : 0;
    const dt = clamp(elapsed/1000,0,.4);
    last=now;
    const turning = +keys.has('ArrowLeft') - +keys.has('ArrowRight');
    yaw+=dt*turning*1.95;
    const moving=move(dt);
    animateDoors(now);
    const p=seat?.point || position;
    const bob = moving && !reduceMotion.matches ? Math.sin(step)*.022 : 0;
    camera.position.set(p[0],(seat?1.24:eyeHeight+bob)+collision.heightAt(...p),-p[1]);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    sky.position.copy(camera.position);
    updateLighting();
    refresh();
    const held=[...keys].some(key=> !key.startsWith('Shift'));
    const running=flying.size || turning || (!seat && (held || joystick.lengthSq()>.001));
    adaptResolution(elapsed, running || look?.travel>4);
    reflection(camera,running || look?.travel>4);
    renderer.render(scene,camera);
    if (running) wake();
    else last=0;
  }
  function wake() {
    if (!queued && active) {
      queued=true;
      requestAnimationFrame(render);
    }
  }
  function resize() {
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    camera.fov=camera.aspect<.85 ? 83 : 66;
    camera.updateProjectionMatrix();
    wake();
  }
  function enter(id) {
    showCrowns(false);
    active=group.visible=true;
    scene.fog=fog;
    renderer.shadowMap.needsUpdate=true;
    $('#hud').hidden=false;
    if (id || !started) startAt(id || 'tower');
    else canvas.focus({preventScroll:true});
    resize();
  }
  function leave() {
    showCrowns(true);
    reflection(null);
    clearTimeout(restoreTimer);
    active=group.visible=false;
    for (const {parts,body,datum} of buildings) {
      for (const o of parts) o.visible=true;
      if (body) {
        body.scale.y=1;
        body.position.y=datum;
      }
    }
    scene.fog=null;
    renderer.shadowMap.needsUpdate=true;
    $('#hud').hidden=true;
    releaseCursor();
    resetInput();
    showPlaces(false);
  }

  // Keyboard, drag-to-look, optional pointer lock, and a second touch on the stick.
  document.addEventListener('keydown',e => {
    if (!active || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.code==='KeyM' && !e.repeat) {
      if (travel.open) travel.close();
      else if (!$('dialog[open]')) showAtlas();
      return;
    }
    if ($('dialog[open]')) return;
    if (e.code==='Escape') { showPlaces(false); return; }
    if (e.code==='KeyF') {
      e.preventDefault();
      if (!e.repeat) faceDoor();
    } else if (e.code==='KeyE') {
      e.preventDefault();
      if (!e.repeat) use();
    } else if (motionKeys.includes(e.code)) {
      e.preventDefault();
      showPlaces(false);
      keys.add(e.code);
      wake();
    }
  });
  document.addEventListener('keyup',e => keys.delete(e.code));
  window.addEventListener('blur',resetInput);
  document.addEventListener('visibilitychange',resetInput);
  canvas.addEventListener('pointerdown',e => {
    if (!active || look || e.button!==0) return;
    if (!destinations.hidden) { showPlaces(false); return; }
    if (document.pointerLockElement===canvas) { use(); return; }
    look={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
    canvas.setPointerCapture(e.pointerId);
  });
  function rotate(dx,dy,scale) {
    yaw-=dx*scale;
    pitch=clamp(pitch-dy*scale,-1.28,1.38);
    autoPitch=false;
    wake();
  }
  canvas.addEventListener('pointermove',e => {
    if (!active || !look || look.id!==e.pointerId || document.pointerLockElement) return;
    const dx=e.clientX-look.x, dy=e.clientY-look.y;
    look.x=e.clientX; look.y=e.clientY;
    look.travel+=Math.hypot(dx,dy);
    if (look.travel>3) rotate(dx,dy,2.65/Math.max(310,canvas.clientHeight));
  });
  canvas.addEventListener('pointerup',e => {
    if (look?.id!==e.pointerId) return;
    const tap=look.travel<5;
    look=null;
    if (tap) use();
    else wake();
  });
  canvas.addEventListener('lostpointercapture',e => { if (look?.id===e.pointerId) look=null; });
  canvas.addEventListener('dblclick',async () => {
    if (active && !action && !$('dialog[open]') && canvas.requestPointerLock && !touch.matches) {
      try { await canvas.requestPointerLock(); }
      catch { say('可按住鼠标拖动转头'); }
    }
  });
  document.addEventListener('mousemove',e => {
    if (active && document.pointerLockElement===canvas) rotate(e.movementX,e.movementY,.0024);
  });
  document.addEventListener('pointerlockchange',() => {
    look=null;
    if (document.pointerLockElement===canvas) say('鼠标已锁定，按 Esc 解除');
    else resetInput();
  });
  function stickInput(e) {
    if (e.pointerId!==padId) return;
    const box=pad.getBoundingClientRect();
    joystick.set((e.clientX-box.left-box.width/2)/34,(e.clientY-box.top-box.height/2)/34);
    joystick.clampLength(0,1);
    stick.style.transform='translate('+joystick.x*34+'px,'+joystick.y*34+'px)';
    wake();
  }
  pad.onpointerdown=e => {
    if (padId!=null) return;
    showPlaces(false);
    padId=e.pointerId;
    pad.setPointerCapture(e.pointerId);
    stickInput(e);
  };
  pad.onpointermove=stickInput;
  pad.onlostpointercapture=e => {
    if (e.pointerId!==padId) return;
    joystick.set(0,0);
    stick.style.transform='';
    padId=null;
  };

  places.onclick=() => { resetInput(); showPlaces(destinations.hidden); };
  $('#face-door').onclick=faceDoor;
  $('#reset-walk').onclick=() => startAt(nearby?.id || 'B');
  $('#instructions').onclick=() => openDialog($('#help'));
  $('#about').onclick=() => openDialog($('#credits'));
  interact.onclick=use;
  $('#fullscreen').hidden=!document.fullscreenEnabled;
  $('#fullscreen').onclick=async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { say('此浏览器未启用全屏'); }
  };
  return {enter,leave,resize,destination,get active(){return active;},
    get position(){return seat?.point || position;}};
}
