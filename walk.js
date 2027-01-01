import * as THREE from 'three';
import { createTraveller, stairRoute } from './levels.mjs';
import { at, local, aim, facing, useAt, galleryEntrance, datum } from './space.mjs';
import { roomObstacles } from './roomkit.mjs';
import { roomService, createRide } from './interior.js';
import { makeStudio } from './artbench.js';
import { floorGuide } from './floormap.js';
import { furnish } from './furnishings.js';
import { approach, buildOutdoors, makeSky, lakeSpot, viewpoints, gardenViews } from './outside.js';
import { makeMinimap, makeAtlas } from './minimap.js';
import { foyerMirror, streetGlass } from './foyermirror.js';
import {tableReflection} from './joinery.js';
import {foldGate} from './foldgate.mjs';
import { makeReader } from './reader.js';
import { makeReflection, leafyEdges } from './surfaces.js';
import { distantBuilding, motionBatches } from './visibility.js';
import { makeLens } from './optics.js';
import { daylight } from './daylight.js';
import { outdoorActions } from './markers.js';
import { aisleSeat, auditoriums } from './stage.js';
import { journey, landing } from './route.mjs';
import { makeBike } from './bicycle.js';
import { atRack, bikeStop, pedal } from './cycling.mjs';
import { makeFoley } from './foley.js';

const $ = selector => document.querySelector(selector);
const touch = matchMedia('(any-pointer:coarse)');
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = THREE.MathUtils.clamp;
const DIST = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);
const motionKeys = ['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown',
  'ArrowRight','ArrowLeft','ShiftLeft','ShiftRight'];
const eyeHeight = 1.70;

export function createWalk({scene,canvas,renderer,sun,features,sites,walk,model,software=false}) {
  const group = new THREE.Group();
  group.name = '漫游 · 门位、陈设与铺地占位';
  const sky = makeSky(group);
  const showLeaves=leafyEdges(group,walk,software);
  // Keep the low-poly Blender crowns as shadow casters in the walking view.
  const crowns=[];
  model.traverse(o=>{ if (o.material?.name.startsWith('Leaf')) crowns.push(o.material); });
  function showCrowns(active) {
    for (const m of crowns) m.depthWrite=m.colorWrite=active;
  }
  const reflection = makeReflection(scene,renderer,model);
  const lens=makeLens(renderer,software);
  const useBatches=software?motionBatches(model,group):null;
  const outside = buildOutdoors(group,walk.doors,sites,walk.front,walk.arcades,walk.landmarks);
  const portals=Object.fromEntries((walk.arcades || []).map(({outer,side,id,inner})=>{
    const key='arcade'+side;
    return [key,{...outer,side,id,key,inner,title:side+' 座临湖入口'}];
  }));
  const allEntries=[...walk.doors,...Object.values(portals)];
  const swing=walk.swing;
  const park={title:'G 座南侧小园',aim:swing.center,
    point:swing.center.map((v,i)=>v+swing.out[i]*6.5),pitch:-.04};
  const cycling=bikeStop(walk);
  const landmarks={...viewpoints,...gardenViews(walk)};
  const views={...landmarks,park,cycling};
  const swingSeat=model.children.find(o=>o.userData.swingSeat);
  const swingAxis=new THREE.Vector3(-swing.out[1],0,-swing.out[0]).normalize();
  const inside = furnish(group,features,walk.doors,walk.storeys.find(p=>p.id==='library'));
  const southSash=streetGlass(scene,renderer,model,group,sky,walk.doors.find(d=>d.id==='A'),software);
  const echo=foyerMirror(scene,renderer,model,group);
  const tileReflection=foyerMirror(scene,renderer,model,group,true);
  const polish=tableReflection(scene,renderer);
  const actor=createTraveller(features,walk,n=>[
    ...roomObstacles(walk,n),...(n===1?[...inside.obstacles,...outside.obstacles]:[])]);
  const collision=actor.floorWorld(1);
  const gate=foldGate(model,walk.landmarks.southwest,collision,{
    say,wake,sound:playSound,shadows:()=>{renderer.shadowMap.needsUpdate=true;},
  });
  const levels=floorGuide(walk,features,{arrive:goToFloor,open:openDialog,ride:takeLift});
  const reader=makeReader({root:group,plan:walk.storeys.find(p=>p.id==='library'),
    service:inside.service,open:openDialog,go:goToFloor,sound:playSound,wake});
  const rooms=roomService(group,walk,actor,{wake,say,seat:takeSeat,guide:guideStairs,sound:playSound,
    reader,
    studio:makeStudio(openDialog,()=>{
      renderer.shadowMap.needsUpdate=true;
      playSound('switch');
      say('作品已放在工作台和一楼展厅里 · 按 R 近看');
    }),
    lift:(plan,car)=>levels.lift(plan,car,actor.level)});
  const maps = makeMinimap($('#miniature'),features,walk);
  const markerAction=outdoorActions(group,walk,maps,openDialog);
  const stageAction=auditoriums(group,walk,wake);
  scene.add(group);
  const details = group.children.filter(item => item.userData.entrance);
  const lightOffset = new THREE.Vector3(320,520,365);
  // An L-shaped building's bounding box may extend across a whole plaza.
  // Use distance to the real footprint so we can skip fine detail behind fog.
  const buildings = walk.doors.map(({id}) => {
    const parts=model.children.filter(o => o.userData.siteId===id && !o.userData.previewOnly);
    const body=parts.find(o=>o.name.endsWith('楼体与窗洞'));
    const outer=sites.get(id).outer;
    const edges=outer.map(([x,y],i) => {
      const [u,v]=outer[(i+1)%outer.length];
      const dx=u-x, dy=v-y;
      return {x,y,dx,dy,len2:dx*dx+dy*dy};
    });
    const proxy=distantBuilding(sites.get(id),walk.storeys.find(p=>p.id===id));
    group.add(proxy);
    return {id,parts,body,edges,proxy};
  });
  function detailLevel({id,parts,body,edges,proxy},x,y,indoor) {
    let distance=Infinity;
    for (const e of edges) {
      const t=clamp(((x-e.x)*e.dx+(y-e.y)*e.dy)/e.len2,0,1);
      distance=Math.min(distance,Math.hypot(x-e.x-t*e.dx,y-e.y-t*e.dy));
    }
    if (indoor===id) distance=0;
    const visible=distance<fog.far+8;
    const cutoff=software?(fog.far<130?39:111):179;
    const vista=viewing==='gate' && id==='library';
    proxy.visible=visible && distance>cutoff && !vista && (id!=='B' || distance>95);
    for (const o of parts) {
      const floor=o.userData.storey;
      const close=actor.flight ? Math.abs(floor-actor.flight.lower-.5)<1 :
        floor===actor.level || floor===ride?.to ||
        (floor<=actor.level && o.userData.upperStorey>=actor.level);
      const fine=floor ? distance<49 && close :
        o.name.endsWith('楼梯与井道') ? distance<68 :
        distance<Math.max(145,fog.far*.78) || o===body || o.name.endsWith('屋面') ||
          o.name.includes('钟楼') || o.name.endsWith('首层墙窗与天花');
      o.visible=visible && !proxy.visible && (fine || (vista && !floor));
    }
  }
  const previousDetail = new THREE.Vector3(Infinity,0,Infinity);
  function updateLighting() {
    // Keep the shadow texels small near the player and reuse the map as they move.
    const {x,z}=camera.position;
    if (renderer.shadowMap.needsUpdate || Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>36) {
      sun.target.position.set(x,0,z);
      sun.position.copy(sun.target.position).add(lightOffset);
      const extent=software?57:88;
      sun.shadow.normalBias=software?.077:.049;
      Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});
      sun.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate=true;
    }
    if (camera.position.distanceToSquared(previousDetail)>4 || renderer.shadowMap.needsUpdate) {
      const indoor=actor.indoor([x,-z]);
      showLeaves(camera.position,fog.far);
      for (const building of buildings) detailLevel(building,x,-z,indoor);
      for (const obj of details) {
        obj.visible=Math.hypot(obj.position.x-x,obj.position.z-z)<Math.min(90,fog.far*.78);
      }
      previousDetail.copy(camera.position);
    }
  }
  const camera = new THREE.PerspectiveCamera(72,1,.073,234);
  camera.rotation.order = 'YXZ';
  const fog = new THREE.Fog(0xe6f0ed,32,222);
  const light=daylight(scene,sun,fog,group,walk,renderer,lightOffset);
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
  let guided=null,ride=null;
  let bicycle=null, rider=null;
  let capture=false,cut=false;
  const device=$('#device');
  const switchView=$('#room-view');
  let shot=null;
  const plans=new Map(walk.storeys.map(p=>[p.id,p]));
  const effects=makeFoley($('#sound'),say);

  function playSound(kind) {
    if (kind==='door') renderer.shadowMap.needsUpdate=true;
    effects.play(kind);
  }

  // Export this frame immediately after rendering. No permanent GPU buffer,
  // external upload or browser screen-capture permission is required.
  function savePicture() {
    const pic=document.createElement('canvas');
    pic.width=canvas.width;
    pic.height=canvas.height;
    const g=pic.getContext('2d');
    g.drawImage(canvas,0,0);
    const size=Math.max(9,Math.min(23,Math.floor(pic.width/54)));
    g.font='500 '+size+'px system-ui, sans-serif';
    const name='广外教学区 · 非官方示意    '+here.textContent;
    const credit='© OpenStreetMap contributors  ·  openstreetmap.org/copyright';
    const line=pic.width<730*devicePixelRatio;
    g.fillStyle='#0d2925d9';
    g.fillRect(0,pic.height-size*(line?4.47:2.87),pic.width,size*4.47);
    g.fillStyle='white';
    g.fillText(name,size,pic.height-size*(line?2.79:1.04),pic.width*(line?.94:.39));
    if(!line) g.textAlign='right';
    g.fillText(credit,line?size:pic.width-size,pic.height-size*1.04,pic.width*(line?.94:.55));
    pic.toBlob(blob=>{
      if (!blob) return say('未能导出照片');
      const a=document.createElement('a');
      const url=URL.createObjectURL(blob);
      a.href=url;
      a.download='广外教学区-'+here.dataset.site+'-'+Date.now()+'.png';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),20000);
    },'image/png');
  }
  function photograph() {
    resetInput();
    capture=true;
    renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio,1520/canvas.clientWidth),2460/canvas.clientWidth,2710/canvas.clientHeight));
    wake();
  }
  function clearView(enabled) {
    cut=enabled;
    showPlaces(false);
    document.body.classList.toggle('clear-view',enabled);
    if (active) {
      renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      resize();
    }
  }
  $('#compose').onclick=()=>{ $('#help').close();clearView(true); };
  $('#restore-view').onclick=()=>clearView(false);
  $('#photo').onclick=photograph;

  function dismount() {
    if (!rider) return;
    bicycle.stop();
    rider=null;
    effects.play('seat');
    $('#hud').classList.remove('riding');
    resetInput();
    pitch=0;
    wake();
  }
  function mount({yaw:direction}) {
    resetInput();
    bicycle??=makeBike(group);
    rider={yaw:direction,speed:0,lean:0,look:0,steer:0};
    effects.play('bell');
    $('#hud').classList.add('riding');
    yaw=direction;
    pitch=-.198;
    autoPitch=false;
    viewing=null;
    message='';
    wake();
  }
  function stopJourney() {
    shot=null;
    dismount();
    guided=null;
    if (ride) ride.dispose();
    ride=null;
  }
  function showFloors() {
    if (!active || ride) return;
    guided=null;
    const plan=actor.siteAt(position) || plans.get(nearby?.id) || plans.get('A');
    levels.show(plan,actor.level,actor.indoor(position),position);
  }
  $('#floor-picker').onclick=showFloors;
  function goToFloor(plan,n,{o,type,title},walking=$('#walk-floor').checked) {
    if(ride || actor.flight)return false;
    const goal=landing(o,type,n,plan);
    const direction=o.aim?aim(goal,o.aim):facing(o.forward);
    const angle=o.pitch ?? (type==='stair'?(n===plan.count?-.29:.12):0);
    if (walking) {
      return follow({plan:o.straight&&n===1?undefined:plan,point:goal,level:n,yaw:direction,pitch:angle,
        title:n+'F · '+title.replace('  ·  有记录','')});
    }
    if (!actor.place(n,goal)) return false;
    stopJourney();
    shot=seat=viewing=action=null;
    arrived.hidden=interact.hidden=true;
    message='';
    position=goal;
    yaw=direction;
    pitch=angle;
    autoPitch=false;
    resetInput();
    renderer.shadowMap.needsUpdate=true;
    wake();
    return true;
  }
  function takeLift(plan,car,to) {
    resetInput();
    seat=null;
    autoPitch=false;
    ride=createRide(group,plan,car,actor.level,to);
    playSound('lift');
    wake();
  }
  function follow(goal) {
    shot=null;
    if (actor.flight || ride) return false;
    const trip=journey(actor,walk,position,goal);
    if (!trip?.steps.length) return false;
    dismount();
    resetInput();
    message='';
    seat=viewing=action=null;
    autoPitch=false;
    arrived.hidden=interact.hidden=true;
    guided={trip,target:trip.level,points:trip.steps.map(s=>s.point)};
    wake();
    return true;
  }
  function guideStairs({core,up,target}) {
    guided={points:stairRoute(core,up),target,up,core};
    autoPitch=false;
    resetInput();
    wake();
  }
  function autoWalk(dt) {
    if (!dt) return false;
    const goal=guided.points[0];
    const segment=guided.trip?.steps[0];
    if (segment?.door) {
      const id=segment.door;
      if (flying.has(id)) return false;
      if (!states.get(id)) {
        toggleDoor(walk.doors.find(d=>d.id===id));
        return false;
      }
    }
    const len=DIST(position,goal);
    if (len<.0001) {
      guided.points.shift();
      guided.trip?.steps.shift();
      if (!guided.points.length) {
        const n=guided.target;
        if (guided.trip) {
          const target=guided.trip.goal;
          yaw=target.yaw ?? yaw;
          pitch=target.pitch ?? 0;
          viewing=target.viewing || null;
          guided=null;
          if (actor.level===n) say('已走到 '+target.title);
          return false;
        }
        // Look down the most open aisle from a landing instead of facing
        // the back of a classroom wall at arm's length.
        const world=actor.floorWorld(n);
        let best=0;
        // At a straight flight's upper landing turn towards the protected
        // passage by the facade. The lake stairs join this same passage.
        const gallery=guided.core.straight && n>1;
        const exit=facing(guided.core.forward)+(gallery?Math.PI/2:Math.PI);
        for (let i=-4;i<=4;i++) {
          const dir=exit+i*Math.PI/8;
          let len=0;
          for (let k=.23;k<14;k+=.23) {
            if (!world.canStand(position[0]-k*Math.sin(dir),position[1]+k*Math.cos(dir))) break;
            len=k;
          }
          const score=gallery&&i===0&&len>1?18:len-.32*Math.abs(i);
          if (score>best) {best=score;yaw=dir;}
        }
        guided=null;
        pitch=0;
        if (actor.level===n) say('到达 '+n+'F');
      }
      return false;
    }
    const angle=aim(position,goal)-yaw;
    const speed=reduceMotion.matches?5.6:guided.trip && !segment?.flight?4.65:2.55;
    yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*8);
    const incline=actor.flight?((segment?segment.flight>0:guided.up)?.19:-.49):0;
    pitch+=(incline-pitch)*Math.min(1,dt*6);
    const k=Math.min(1,dt*speed/len);
    const q=actor.move(...position,(goal[0]-position[0])*k,(goal[1]-position[1])*k);
    if (DIST(position,q)<.000001 && dt>.0001) {
      guided=null;
      say('前方受阻，可自行移动');
      return false;
    }
    step+=DIST(position,q)*3.8;
    position=q;
    return true;
  }

  function showPlaces(value) {
    destinations.hidden = !value;
    places.setAttribute('aria-expanded',String(value));
  }

  function releaseCursor() {
    if (document.pointerLockElement===canvas) document.exitPointerLock();
  }
  function resetInput() {
    keys.clear();
    if (rider) rider.speed=rider.steer=rider.lean=0;
    look=null;
    padId=null;
    joystick.set(0,0);
    stick.style.transform='';
    last=0;
  }
  function say(text) {
    message=text;
    hint.hidden=false;
    hint.textContent=text;
    interact.hidden=true;
    clearTimeout(messageTimer);
    messageTimer=setTimeout(() => { message=''; wake(); },2400);
    wake();
  }
  function openDialog(dialog) {
    releaseCursor();
    guided=null;
    resetInput();
    showPlaces(false);
    dialog.showModal();
  }
  function canStartAt(x,y) {
    return collision.canStand(x,y) && !collision.insideBuilding(x,y) && !collision.exteriorAt(x,y);
  }
  function destination(x,y) {
    // Select an entrance when the hit falls on a building, never spawn inside.
    const site=collision.insideBuilding(x,y);
    const portal=Object.values(portals).find(d=>DIST([x,y],d.center)<(d.id===site?20:3.1));
    if (portal) return portal.key;
    if (site) return site;
    const door=walk.doors.find(d=>DIST([x,y],d.center)<=3.1);
    return door?.id || (canStartAt(x,y) ? [x,y] : null);
  }
  const travel=$('#travel'), arrived=$('#arrived');
  let arrivalTimer;
  const atlas=makeAtlas(travel,maps,sites,landmarks,portals,{park,cycling},destination,id=>{
    if ($('#walk-map').checked) {
      const view=views[id];
      const d=portals[id] || walk.doors.find(p=>p.id===id);
      const point=Array.isArray(id)?id:view?.point || (id==='lake'?lakeSpot:
        d.side?d.center.map((v,i)=>v+10*d.out[i]):approach(d));
      const lookAt=view?.aim || d?.center;
      const title=(view || portals[id] || sites.get(id))?.title || '所选地点';
      if (follow({point,level:1,viewing:view?id:null,title,pitch:view?.pitch ?? .13,
                  yaw:lookAt?aim(point,lookAt):undefined})) travel.close();
      else {
        const status=$('#travel-status');
        status.classList.add('invalid');
        status.textContent='暂时找不到连续路线。请先开门或走到楼梯平台。';
      }
      return;
    }
    travel.close();
    startAt(id);
    arrived.textContent=typeof id==='string' ? '已到达 · '+(views[id] || portals[id] || sites.get(id)).title : '已传送至所选地点';
    arrived.hidden=false;
    clearTimeout(arrivalTimer);
    arrivalTimer=setTimeout(()=>{arrived.hidden=true;},1800);
  });
  function showAtlas() {
    if (!active || ride) return;
    $('#walk-map').checked=false;
    atlas.show(...(seat?.point || position),yaw);
    openDialog(travel);
  }
  $('#mini').onclick=showAtlas;
  function startAt(id) {
    stopJourney();
    arrived.hidden=true;
    showPlaces(false);
    resetInput();
    seat=null;
    message='';
    viewing=typeof id==='string' && views[id] ? id : null;
    if (viewing) {
      const view=views[viewing];
      position=view.point.slice();
      yaw=Math.atan2(position[0]-view.aim[0],view.aim[1]-position[1]);
      pitch=view.pitch;
      autoPitch=true;
    } else if (Array.isArray(id)) {
      position=id;
      const court=collision.courtyard(...position);
      const door=court?.inner || allEntries.reduce((a,b) => DIST(a.center,id)<DIST(b.center,id)?a:b);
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
      const door = portals[id] || walk.doors.find(d => d.id===id);
      const [u,v] = door.out;
      position = door.side ? [door.center[0]+u*10,door.center[1]+v*10] : approach(door);
      yaw = Math.atan2(u,-v);
      pitch = id==='B' ? .275 : .18;
      autoPitch=true;
    }
    if (!canStartAt(...position) || !actor.place(1,position)) throw Error('无效的漫游起点 '+id);
    renderer.shadowMap.needsUpdate=true;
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
    if (!nearby || ride) return;
    shot=null;
    if (rider) {
      rider.look=0;
      yaw=rider.yaw;
      pitch=-.198;
      wake();
      return;
    }
    const [x,y]=seat?.point || position;
    const room=rooms.current(position);
    const core=actor.level>1 || nearby.open || actor.flight ? actor.closestCore(position) : null;
    const ext=actor.approach(position);
    const gallery=actor.level>1 && actor.siteAt(position)?.gallery;
    const [cx,cy]=ext?.core.straight?at(ext.core,0,ext.core.run*.5):
      gallery && local(gallery.frame,position)[0]>.05?gallery.gate.center:
      room?at(room,room.door,0):core?core.point:
      collision.courtyard(x,y)?.inner.center || nearby.center;
    yaw=Math.atan2(x-cx,cy-y);
    pitch=0;
    autoPitch=false;
    showPlaces(false);
    canvas.focus({preventScroll:true});
    wake();
  }
  function toggleDoor(door) {
    if (door.open || flying.has(door.id)) return;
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
    playSound('door');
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
      effects.play('seat');
      seat={...spot,previousYaw:yaw,previousPitch:pitch,start:performance.now()};
      yaw=Math.atan2(-seat.dir[0],seat.dir[1]);
      pitch=spot.pitch ?? (spot.caption==='坐到课桌前' ? .1 : 0);
      autoPitch=false;
      resetInput();
      wake();
    }};
  }
  // Small-angle damped pendulum. Rotate the exported GLB part about its
  // axle. The seat and the eye share the same arc. Respect reduced motion.
  function sway(now) {
    const t=seat?.swing ? (now-seat.start)/1000 : 0;
    const enabled=seat?.swing && !reduceMotion.matches && t<17;
    const arm=swing.height-.51;
    const angle=enabled ? .154*Math.exp(-.28*t)*Math.sin(Math.sqrt(9.81/arm)*t) : 0;
    if (swingSeat) swingSeat.quaternion.setFromAxisAngle(swingAxis,-angle);
    if (seat?.swing) {
      seat.point=swing.center.map((v,i)=>v+swing.out[i]*Math.sin(angle)*arm);
      seat.rise=arm*(1-Math.cos(angle));
    }
    return enabled;
  }
  function getAction(door, distance, indoor) {
    if (shot) return {title:'返回原位',run:()=>{shot=null;wake();}};
    if (rider) return {title:'下车',run:dismount};
    if (guided?.trip) return {title:'停止步行',run:()=>{guided=null;wake();}};
    if (ride || guided || actor.flight) return null;
    if (seat) return {title:'起身', run:() => {
      yaw=seat.previousYaw;
      pitch=seat.previousPitch;
      seat=null;
      resetInput();
      wake();
    }};
    const floorAction=rooms.action(position,actor.siteAt(position));
    if (floorAction) return floorAction;
    const stair=actor.approach(position);
    if (stair?.core.straight)return {title:'沿外梯'+(stair.up?'上':'下')+'至 '+stair.target+'F',run:()=>guideStairs(stair)};
    if (actor.level>1 || rooms.current(position)) return null;
    if (!indoor) {
      const bike=atRack(walk,collision,position);
      if (bike) return {title:'模拟骑行',run:()=>mount(bike)};
    }
    const atLandmark=markerAction(position,indoor);
    if (atLandmark) return atLandmark;
    if (indoor) {
      const ticket=aisleSeat(plans.get(indoor),position);
      if (ticket) return takeSeat(ticket);
      const spot=inside.seats.find(s => s.id===indoor && DIST(position,s.point)<1.42);
      if (spot) return takeSeat(spot);
      const item = inside.exhibits.find(a=>a.id===indoor && DIST(position,a.point)<1.32) ||
        inside.actions.find(a=>a.id===indoor && DIST(position,a.point)<2.56);
      if (item) return {title:item.title, run:() => {
        if(item.mode==='locker') {
          const open=inside.service.toggle();
          playSound('door');
          say(open?'示意柜已打开':'示意柜已关闭');
          wake();
          return;
        }
        if(item.mode==='desk'||item.mode==='loan') {
          reader.show(item.mode);
          return;
        }
        reading.querySelector('h2').textContent=item.heading;
        reading.querySelector('p').textContent=item.text;
        openDialog(reading);
      }};
    }
    const court=!indoor && collision.courtyard(...position);
    if (court) return {title:'了解内院',run:()=>{
      reading.querySelector('h2').textContent=court.title || '博学楼 '+court.side+' 座内院';
      reading.querySelector('p').textContent=(court.source?
        '校方活动照片可见 D 栋中庭的草坪、景石、树列、修剪过的绿篱和浅色铺装边线。':
        court.id==='lab'?'北庭、中庭、南庭是模型按相对方向设置的称呼，暂未核实与各实验楼座的对应关系。':
        '这里保留了教学楼的内院留空。')+court.placeholder;
      openDialog(reading);
    }};
    if (door.side && distance<5.6) {
      return {title:'查看 '+door.side+' 座说明', run:()=>{
        reading.querySelector('h2').textContent='博学楼 '+door.side+' 座 · 临湖面';
        reading.querySelector('p').textContent='沿这条架空通道直走可以到内院。E、F、G 三座的相对顺序参考校方示意图，内院轮廓来自 OpenStreetMap。橙色挑出体和浅色格架有实景依据，入口、通道及树位是漫游占位。';
        openDialog(reading);
      }};
    }
    if (!door.open && distance<5.6 && !flying.has(door.id)) {
      const diff = position.map((n,i) => n-door.center[i]);
      const depth = Math.abs(diff[0]*door.out[0]+diff[1]*door.out[1]);
      const side = Math.abs(diff[1]*door.out[0]-diff[0]*door.out[1]);
      const open = states.get(door.id);
      if (side<3.55 && (!open || depth>=1.3)) return {
        title:open?'关闭玻璃门':'打开玻璃门',run:() => toggleDoor(door),
      };
    }
    if (!indoor && DIST(position,swing.center)<2.65) {
      return takeSeat({point:swing.center,dir:swing.out,swing:true,caption:'坐上秋千'});
    }
    const bench = outside.benches.find(b => DIST(position,b.point)<2.3);
    if (bench && !indoor) return takeSeat(bench);
    return null;
  }
  function use() {
    if (!active || ride || $('dialog[open]')) return;
    action?.run();
    if (!$('dialog[open]')) canvas.focus({preventScroll:true});
  }

  function refresh() {
    $('#hud').classList.toggle('room-camera',!!shot);
    const atSite=actor.indoor(position);
    const plan=actor.siteAt(position);
    const indoor=plan?.id;
    const room=rooms.current(position);
    const core=actor.closestCore(position,plan);
    const gallery=plan?.gallery && actor.level>1 && local(plan.gallery.frame,position)[0]>.05;
    const court=actor.level===1 && collision.courtyard(...position);
    const link=walk.links[atSite];
    let distance = Infinity;
    for (const d of allEntries) {
      const n = DIST(position,d.center);
      if (n<distance && (!indoor || indoor===d.id) && (!court || (court.side ? court.side===d.side : court.id===d.id))) {
        distance=n;
        nearby=d;
      }
    }
    const id = nearby.id;
    const bridge = actor.level===1 && collision.onBridge(...position);
    const atLake = !!bridge || (!indoor && DIST(position,lakeSpot) < Math.min(17,distance));
    if (viewing && DIST(position,views[viewing].point)>5) viewing=null;
    const atPark=!indoor && (viewing==='park' || DIST(position,swing.center)<6.8);
    const yardKey=court && (court.key || 'garden-'+court.side);
    const label = atPark ? 'park' : yardKey || viewing || (atLake ? 'lake' : nearby.key || id);
    const currentFloor=actor.flight?actor.flight.lower+'–'+(actor.flight.lower+1)+'F':actor.level+'F';
    const name=room?useAt(room,actor.level).title:link?link.map(([k])=>k).join('–')+' 连廊':
      (views[label] || portals[label] || sites.get(label)).title;
    const nameplate=(indoor?currentFloor+' · ':'')+name;
    if (here.dataset.site!==label || here.textContent!==nameplate ||
        here.dataset.room!==(room?.key||'') || here.dataset.level!==String(actor.level)) {
      here.textContent=nameplate;
      here.dataset.site = label;
      here.dataset.level=String(actor.level);
      here.dataset.room=room?.key || '';
      for (const [key,button] of stops) button.setAttribute('aria-current',String(key===label));
    }
    const metres = Math.round(distance)+' m';
    range.textContent = rider ? (rider.blocked?'前方受阻 · 转向或下车':'模拟骑行 · '+Math.round(rider.speed*3.6)+' km/h') :
      guided?.trip?'前往 '+guided.trip.goal.title:ride?'乘梯前往 '+ride.to+'F':
      actor.flight?actor.flight.core.name+(actor.flight.core.straight?'外梯 · 直行':'楼梯 · 半层折返'):
      room?plan.title+(['room','building'].includes(useAt(room,actor.level).scope)?' · 楼层与布局推定':
        useAt(room,actor.level).scope==='shared'?' · 合并示意':' · 布局推定'):
      gallery?'临湖外廊 · 开口推定':
      link?'通行楼层推定 · '+currentFloor:
      indoor && (actor.level>1 || nearby.open) ? (actor.level===1?'架空层':'室内示意')+' · 楼梯 '+Math.round(DIST(position,core.point))+' m' :
      atPark ? '秋千位置与外形示意' : court ? '开口与绿化推定 · 距首层 '+Math.round(DIST(position,court.inner.center))+' m' :
      indoor && nearby.side ? '首层示意 · 距湖侧出口 '+metres :
      indoor ? '首层示意 · 距门 '+metres :
      bridge ? bridge.side+' 座侧桥 · 桥位推定' : viewing ? '地标视角 · 切换地点' :
      nearby.side ? '距示意通道 '+metres :
      atLake ? '湖畔 · 切换地点' : '距示意入口 '+metres;
    action=getAction(nearby,distance,indoor);
    const gateControl=!rider&&!indoor&&!ride&&!guided&&actor.level===1&&
      gate.action(position,viewing==='southwest');
    const returnInside=court && !guided && !ride && !rider && {title:'步行回楼内',run:()=>{
      const {center,out}=court.inner;
      const dest=center.map((x,i)=>x-2.52*out[i]);
      const plan=plans.get(court.id);
      const focus=actor.closestCore(dest,plan)?.point;
      if (!follow({level:1,point:dest,title:plan.title+'首层',yaw:focus?aim(dest,focus):aim(center,dest)}))
        say('请先沿步道走到内院开口附近');
    }};
    const remote=gateControl || returnInside || (rider && effects.enabled ? {title:'响铃',run:()=>effects.play('bell')} :
      gallery && !actor.flight && !guided ? {title:'走入楼内',run:()=>{
        if(!follow({plan,point:galleryEntrance(plan),level:actor.level,
          title:plan.title+' '+actor.level+'F',yaw:facing(plan.gallery.frame.forward)+Math.PI/2}))
          say('请沿外廊走至楼层标牌下方的开口');
      }} :
      room ? rooms.deviceAction(position,true) : stageAction(plan,actor.level,position));
    device.hidden=!remote || !!ride;
    if (remote) {
      device.textContent=remote.title;
      device.onclick=remote.run;
    }
    switchView.hidden=!room || !!ride || !!guided;
    if (!switchView.hidden) {
      const count=rooms.views(room).length;
      switchView.querySelector('span').textContent=shot?'机位 '+(shot.index+1)+' / '+count:'切换机位';
      switchView.dataset.shot=shot?String(shot.index+1):'0';
    }
    $('#floor-picker span').textContent=indoor?currentFloor+' · 楼层地图':'楼层地图';
    $('#floor-picker').disabled=$('#mini').disabled=!!ride;
    let tip = message;
    if (!tip && !action) {
      if (ride) tip='乘梯前往 '+ride.to+'F';
      else if (guided) tip='正在沿楼梯前往 '+guided.target+'F';
      else if (actor.flight) {
        const c=actor.flight.core;
        const [x,t]=local(c,position);
        tip=c.straight?'沿外梯直行至平台':t>=c.run-.3?'走到另一侧，折返继续':'沿台阶前进，平台处'+(x<0?'右':'左')+'转';
      } else if (room) tip=touch.matches?'靠近设备或座椅可互动':'靠近座椅互动 · Q 操作设备';
      else if (gallery) tip=touch.matches?'从标牌下方进楼，或点「走入楼内」':'从标牌下方进楼 · Q 跟随步行';
      else if (indoor && (actor.level>1 || nearby.open)) {
        tip=touch.matches?'点准星朝向楼梯 · 点楼层地图选房间':'F 面向楼梯 · L 选择楼层和房间';
      } else if (atPark) tip='走近秋千，互动坐下';
      else if (court) tip=touch.matches?'点「步行回楼内」返回首层':'F 面向内院开口 · Q 步行回楼内';
      else if (nearby.side) {
        if (!indoor && !court && !viewing && !atLake && distance<14) tip='沿架空通道进入内院 · 通道为示意';
      } else if (nearby.open && !indoor && distance<32) tip='向前穿过架空层 · 楼梯可步行上下';
      else if (remote && plan?.audience) tip=touch.matches?'点左上角切换灯光 · 在过道选座':'沿过道选座 · Q 切换舞台灯光';
      else if (flying.has(id)) tip = flying.get(id).opening ? '正在开门…' : '正在关门…';
      else if (distance<1.8 && states.get(id)) tip='门已打开，可以通行';
      else if (!indoor && !nearby.open && distance<22 && !states.get(id)) {
        const facing=(position[0]-nearby.center[0])*Math.sin(yaw)+(nearby.center[1]-position[1])*Math.cos(yaw);
        if (facing>distance*.84) tip=touch.matches?'推摇杆前进，靠近门后轻触开门':'向前走近玻璃门，按 E 开门';
      }
    }
    interact.hidden = !action || !!message;
    // Drop the previous door label on arrival in an open colonnade.
    const caption=interact.querySelector('span'),labelText=action?.title||'';
    if(caption.textContent!==labelText)caption.textContent=labelText;
    hint.hidden=!tip;
    hint.textContent=tip;
    maps.paint(...(seat?.point || position),yaw,guided?.points);
  }

  // The visitor stays on their original, collision-tested floor. Preview
  // cameras can pan and cycle, but can never be used to jump through walls.
  switchView.onclick=()=>{
    const o=rooms.current(position);
    const poses=rooms.views(o);
    if (!poses.length || ride || guided) return;
    const index=shot?shot.index+1:0;
    resetInput();
    shot=null;
    if (index<poses.length) {
      const a=poses[index],p=at(o,a.x,a.t),q=at(o,a.gx,a.gt);
      shot={o,index,point:p,zoom:a.zoom,y:a.y,yaw:aim(p,q),
        pitch:Math.atan2(a.gy-a.y,DIST(p,q))};
    }
    message='';
    wake();
  };
  function move(dt) {
    if (seat) return false;
    const value=code => +keys.has(code);
    const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?7.2:3.45;
    const front = value('KeyW')+value('ArrowUp')-value('KeyS')-value('ArrowDown')-joystick.y;
    const side = value('KeyD')-value('KeyA')+joystick.x;
    if (rider) {
      const steer=clamp(side+value('ArrowRight')-value('ArrowLeft'),-1,1);
      rider.steer+=(steer-rider.steer)*Math.min(1,dt*11);
      const result=pedal(collision,position,rider.yaw,rider.speed,dt,
        clamp(front,-1,1),rider.steer,speed>4);
      rider.speed=result.speed;
      rider.blocked=result.blocked;
      rider.yaw=result.yaw;
      position=result.point;
      yaw=rider.yaw+rider.look;
      const lean=reduceMotion.matches?0:-rider.steer*Math.min(.11,rider.speed*.018);
      rider.lean+=(lean-rider.lean)*Math.min(1,dt*8);
      if (Math.abs(rider.lean)<.0002) rider.lean=0;
      bicycle.update(position,rider.yaw,rider.steer,rider.lean,result.travel,dt);
      return result.travel>.001;
    }
    const length = Math.hypot(front,side);
    if (length<.035) return false;
    const stride=dt*speed/Math.max(1,length);
    const cs=Math.cos(yaw), sn=Math.sin(yaw);
    const next=actor.move(...position,(side*cs-front*sn)*stride,(front*cs+side*sn)*stride);
    const delta=DIST(position,next);
    position=next;
    if (autoPitch) pitch=Math.max(.01,pitch-delta*.018);
    step+=delta*3.8;
    return delta>.001;
  }

  // Adapt the moving image on slow devices only. Repaint at full resolution
  // when the player stops; static views need no continuous rendering.
  let slowFrames=software?5:0, restoreTimer;
  function adaptResolution(ms, moving) {
    if (ms>65 && moving) slowFrames=Math.min(5,slowFrames+1);
    if (ms<24 && moving) slowFrames=Math.max(0,slowFrames-.05);
    if (moving) clearTimeout(restoreTimer);
    const full=Math.min(devicePixelRatio,1.5);
    // Constrain the draw distance if the device struggles for multiple frames.
    const gateDistance=DIST(position,viewpoints.gate.point);
    const vista=clamp(1-(gateDistance-9)/45,0,1);
    // Keep the far end of the entrance avenue in view from the school name
    // wall. Shorten visibility only during movement on slow hardware.
    const limit=moving && slowFrames>=4 ? (software?65:126) : 222+Math.round(vista*238);
    fog.near=limit>222 ? 32+vista*86 : 32;
    if (limit!==fog.far) {
      fog.far=limit;
      camera.far=limit+12;
      camera.updateProjectionMatrix();
      previousDetail.x=Infinity;
    }
    if (moving && slowFrames>=2 && renderer.getPixelRatio()===full) {
      renderer.setPixelRatio(Math.min(full,(software?.495:.81)*900/Math.max(900,canvas.clientWidth)));
    } else if (!moving && renderer.getPixelRatio()<full) {
      clearTimeout(restoreTimer);
      if (software) {
        renderer.setPixelRatio(full);
        return;
      }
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
    if (!rider) yaw+=dt*turning*1.95;
    const previous=position;
    const moving=ride?false:guided?autoWalk(dt):move(dt);
    if (moving && effects.enabled) {
      effects.step(DIST(previous,position),!!actor.indoor(position),!!actor.flight,!!rider);
    }
    if (ride && ride.update(dt,reduceMotion.matches)) {
      const goal=at(ride.car,0,-1.35);
      if (actor.place(ride.to,goal)) {
        position=goal;
        yaw=facing(ride.car.forward)+Math.PI;
        pitch=0;
      }
      ride.dispose();
      ride=null;
      playSound('lift');
      renderer.shadowMap.needsUpdate=true;
      say('已抵达 '+actor.level+'F');
    }
    animateDoors(now);
    const gateMotion=gate.update(now,reduceMotion.matches);
    const swinging=sway(now);
    const locker=inside.service.animate(now,reduceMotion.matches);
    const movingParts=rooms.update(position,now,ride,reduceMotion.matches,software)||locker||gateMotion;
    if (shot && rooms.current(position)!==shot.o) shot=null;
    const p=shot?.point || ride?.eye || seat?.point || position;
    const bob = moving && !rider && !reduceMotion.matches ? Math.sin(step)*.022 : 0;
    camera.position.set(p[0],(shot?shot.y+.08:seat?1.24+(seat.rise||0):rider?1.553:eyeHeight+bob)+
      (ride?.height??(shot?datum(actor.siteAt(position),actor.level):actor.height(p))),-p[1]);
    if (rider) {
      camera.position.x-=Math.cos(rider.yaw)*rider.lean*1.22;
      camera.position.z-=Math.sin(rider.yaw)*rider.lean*1.22;
    }
    camera.rotation.set(shot?.pitch??(ride?0:pitch),shot?.yaw??ride?.direction??yaw,(rider?.lean||0)*.45,'YXZ');
    // Frame the gate and its sightline to the library. Return to the walk
    // lens over the first few metres, without changing the user's direction.
    // Long lenses should preserve the width of the set in portrait. Cap
    // the vertical field for wider room overviews to prevent distortion.
    const roomScale=shot?camera.aspect*Math.tan(camera.fov*Math.PI/360)/
      (1.82*Math.tan(33*Math.PI/180)):1;
    const zoom=shot?Math.max(.683,shot.zoom*Math.min(1,roomScale)) :
      viewing==='gate' && camera.aspect>1.2 ? 1+.94*clamp(1-DIST(p,viewpoints.gate.point)/4,0,1) : 1;
    if (camera.zoom!==zoom) {
      camera.zoom=zoom;
      camera.updateProjectionMatrix();
    }
    sky.position.copy(camera.position);
    reader.update(camera,actor.level===1 && DIST(inside.service.check,position)<1.32,
      !!(capture||shot||rider||ride||cut),bob);
    const held=[...keys].some(key=> !key.startsWith('Shift'));
    const running=swinging || movingParts || flying.size || guided || ride || turning ||
      (rider && (rider.speed || Math.abs(rider.steer)>.001 || rider.lean)) ||
      (!seat && (held || joystick.lengthSq()>.001));
    const fast=!capture && (moving || !!guided || !!ride || !!turning || !!held || look?.travel>4 || joystick.lengthSq()>.001);
    if (!capture) adaptResolution(elapsed,fast);
    updateLighting();
    refresh();
    if (fast && useBatches) {
      // Rebuild the detailed shadow map when the camera comes to rest.
      useBatches(true);
      renderer.shadowMap.needsUpdate=false;
      try { lens(scene,camera,true,light.exposure); }
      finally { useBatches(false); }
      renderer.shadowMap.needsUpdate=true;
    } else {
      reflection(camera,fast);
      southSash(camera,fast,light.exposure,capture||renderer.shadowMap.needsUpdate);
      echo(camera,fast,light.exposure,capture||renderer.shadowMap.needsUpdate);
      tileReflection(camera,fast,light.exposure,capture||renderer.shadowMap.needsUpdate);
      polish(camera,rooms.occupied(position),fast,capture||renderer.shadowMap.needsUpdate);
      lens(scene,camera,fast,light.exposure);
    }
    if (capture) {
      capture=false;
      savePicture();
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
      wake();
    }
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
    light.enable(true);
    active=group.visible=true;
    scene.fog=fog;
    renderer.shadowMap.needsUpdate=true;
    $('#hud').hidden=false;
    if (id || !started) startAt(id || 'A');
    else canvas.focus({preventScroll:true});
    resize();
  }
  function leave() {
    if (cut) clearView(false);
    capture=false;
    showCrowns(true);
    light.enable(false);
    reflection(null);
    echo(null);
    clearTimeout(restoreTimer);
    active=group.visible=false;
    stopJourney();
    for (const {parts} of buildings) for (const o of parts) o.visible=!o.userData.storey;
    scene.fog=null;
    renderer.shadowMap.needsUpdate=true;
    $('#hud').hidden=true;
    releaseCursor();
    resetInput();
    showPlaces(false);
  }

  // Keyboard, drag-to-look, optional pointer lock, and a second touch on the stick.
  document.addEventListener('keydown',e => {
    if (!active || e.altKey || e.ctrlKey || e.metaKey || e.isComposing ||
        e.target.matches?.('input[type=search],textarea,[contenteditable]')) return;
    if (ride) return;
    if (e.code==='KeyL' && !e.repeat) {
      if ($('#floors').open) $('#floors').close();
      else if (!$('dialog[open]')) showFloors();
      return;
    }
    if (e.code==='KeyM' && !e.repeat) {
      if (travel.open) travel.close();
      else if (!$('dialog[open]')) showAtlas();
      return;
    }
    if ($('dialog[open]')) return;
    if (e.code==='Escape') { guided=shot=null;showPlaces(false);if(cut)clearView(false);wake();return; }
    if (e.code==='KeyR' && !e.repeat && !switchView.hidden) switchView.click();
    if (e.code==='KeyV' && !e.repeat) effects.switchSound();
    if (e.code==='KeyH' && !e.repeat) clearView(!cut);
    if (e.code==='KeyP' && !e.repeat) photograph();
    if (e.code==='KeyT' && !e.repeat) nextLight();
    if (e.code==='KeyQ' && !e.repeat && !device.hidden) device.click();
    if (e.code==='KeyB' && !e.repeat && !$('#carry').hidden && !guided && !ride && !actor.flight)
      $('#carry').click();
    if (e.code==='KeyF') {
      e.preventDefault();
      if (!e.repeat) faceDoor();
    } else if (e.code==='KeyE') {
      e.preventDefault();
      if (!e.repeat) use();
    } else if (motionKeys.includes(e.code)) {
      if (!e.code.startsWith('Shift')) shot=null;
      e.preventDefault();
      showPlaces(false);
      guided=null;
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
    if (shot) {
      shot.yaw-=dx*scale;
      shot.pitch=clamp(shot.pitch-dy*scale,-1.28,1.38);
      wake();
      return;
    }
    if (rider) {
      rider.look=clamp(rider.look-dx*scale,-2.24,2.24);
      yaw=rider.yaw+rider.look;
    } else yaw-=dx*scale;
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
    if (padId!=null || ride) return;
    guided=shot=null;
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
  function nextLight() {
    reflection(null);
    echo(null);
    say('模拟光照 · '+light.next());
  }
  $('#time-light').onclick=nextLight;
  $('#face-door').onclick=faceDoor;
  $('#reset-walk').onclick=() => startAt(nearby?.key || nearby?.id || 'B');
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
  return {enter,leave,resize,destination,repaint:wake,get active(){return active;},
    get position(){return seat?.point || position;}};
}
