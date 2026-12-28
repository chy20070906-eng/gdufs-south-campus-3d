import * as THREE from 'three';
import { createWalk } from './walk.js';
import { finishMaterial } from './surfaces.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = selector => document.querySelector(selector);
const main = $('main'), canvas = $('#scene'), map = $('#map');
const compact = matchMedia('(max-width:820px)');
const noMotion = matchMedia('(prefers-reduced-motion:reduce)');
const pressed = (el, value) => el.setAttribute('aria-pressed', String(value));
const toggled = el => el.getAttribute('aria-pressed') === 'true';
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
let walker;
main.classList.toggle('collapsed', compact.matches || innerHeight < 510);

// The standalone build stores the same three files as data URLs.
const file = (name,path) => document.getElementById('offline-'+name)?.textContent || path;
const [asset, data, walk] = await Promise.all([
  new GLTFLoader().loadAsync(file('model','./assets/campus.glb')),
  fetch(file('campus','./data/campus.json')).then(response => response.json()),
  fetch(file('walk','./data/walk.json')).then(response => response.json()),
]);

// Display names and editorial notes are separate from the OSM snapshot.
const notes = {
  lake: '校方返校图显示三条过湖通道。照片可见五孔拱桥、浅石栏杆和灯柱。三处都套用该桥型，桥位、桥宽、拱高与坡度为推定占位。',
  A: '博学楼 A 座。OSM 可核对五层和 A–B 连廊。校方报道确认中庭升旗，方砖与旗杆参照照片。位置、窗格和外廊未逐面核实。',
  B: '博学楼 B 座。照片可见浅色端墙、橙色顶架和蓝灰窗带。钟楼的玻璃楼梯、方形钟面参考校方实景，塔位按庭院关系推定。表针为装饰。',
  C: '博学楼 C 座。保留折线端部和 C–D 连廊。橙红挑出体、竖窗和浅色墙面参照钟楼前庭照片，楼面对应关系及尺寸待核实。',
  D: '博学楼 D 座。保留内院及通往 C 座的连廊。瓷砖端墙、格架和蓝灰窗带借用 B 座可见特征，属于同组推定。',
  teaching: '博学楼 E、F、G 座。临湖橙色挑出体、窗上遮阳板与外廊参考校方相册。分座边界未核实。保留三个内院，各有示意通道，教室共用一个玻璃门入口。',
  lab: '崇实楼 A–E 座。校方 57 周年图集可见橙色外墙、成组浅色窗、圆柱、通檐、外廊和露天楼梯。按带三个内院的组合轮廓建模。窗组、梯段、各座位置和湖边步道均为推定。',
  library: '校图书馆索引列出 1F 至 6F，可见三角形留空。圆柱和竖向遮阳板参考实景。内院边界、楼高及首层服务台、自助借还和存包位置为推定占位。',
  hall: '校方返校图称凤鸣会堂。轮廓与大会堂对应，广场和演出照片仅能核对部分特征。外墙、舞台塔和屋面是低置信度占位。',
  art: '校方返校图称德馨楼，对应艺术楼。正门望向图书馆的照片右侧可见石材边框、方格和白色格栅。推定为该楼临路面，其他窗墙和屋顶仍是低置信度占位。',
  b8: '校方返校图称语心报告厅，对应 B8 学术报告厅。浅色入口框、玻璃前厅与金色字参考新闻照片。两翼色彩按校门左侧低楼推定，其余立面与屋顶为低置信度占位。',
};
const newNames = { A:'博学楼 A 座', B:'博学楼 B 座', C:'博学楼 C 座', D:'博学楼 D 座',
  teaching:'博学楼 E–G 座', lab:'崇实楼 A–E 座', hall:'凤鸣会堂', art:'德馨楼', b8:'语心报告厅' };
const gallery='https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq';
const news='https://news.gdufs.edu.cn/info/';
const homecoming=new URL('1002/100045.htm',news).href;
const references={
  A:news+'1002/49791.htm',B:news+'1002/921373.htm',C:gallery+'/3.htm',D:homecoming,
  teaching:gallery+'/2.htm',lab:news+'1002/94365.htm',library:'https://lib.gdufs.edu.cn/gybg/lczy.htm',lake:gallery+'.htm',
  hall:news+'1003/79241.htm',art:news+'1002/99562.htm',b8:news+'1002/99873.htm',
};
const symbols = { teaching:'layers', lab:'lab', library:'book', hall:'hall', art:'art', b8:'hall' };
const buildings = data.features.filter(f => f.kind === 'building');
const sites = [...buildings, data.features.find(f => f.id==='lake')];
const byId = new Map(sites.map(f => [f.id, f]));
const scene = new THREE.Scene();
scene.add(asset.scene);
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const camera = new THREE.OrthographicCamera(-500,500,500,-500,1,3400);
camera.position.set(-700,850,620);
const controls = new OrbitControls(camera, canvas);
controls.minPolarAngle = .0001;
controls.maxPolarAngle = Math.PI * .443;
controls.screenSpacePanning = false;
controls.maxTargetRadius = 485;
controls.rotateSpeed = .68;
controls.zoomSpeed = 1.15;
controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;

const sun = new THREE.DirectionalLight(0xffeed6, 2.03);
sun.position.set(-435,660,-230);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera, {left:-435, right:435, top:435, bottom:-435, near:10, far:1530});
sun.shadow.normalBias = .36;
sun.shadow.bias = -.00014;
scene.add(sun, sun.target, new THREE.HemisphereLight(0xf7fbff, 0xffe9cf, 1.96));
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),
  new THREE.ShadowMaterial({opacity:.11, color:0x254934}));
shadow.rotation.x = -Math.PI/2;
shadow.position.y = -9;
shadow.receiveShadow = true;
scene.add(shadow);

const pickable = [], trees = [], basePoints = [];
for (const f of sites) {
  f.bounds = new THREE.Box3();
  f.materials = new Set();
  f.title = ({ teaching:'教学楼 E–G 座', library:'图书馆', b8:'B8 学术报告厅' })[f.id]
    || f.name.replace(/教学楼(.)栋/,'教学楼 $1 栋');
}
asset.scene.updateMatrixWorld();
asset.scene.traverse(node => {
  // A manually re-exported Blender file may contain the static prop preview.
  // Use the instanced, interactive equivalents below while walking.
  if (node.userData.previewOnly) {node.visible=false; return;}
  const { siteId, kind } = node.userData;
  if (!siteId) return;
  if (siteId === 'trees') trees.push(node);
  const f = byId.get(siteId);
  if (f) f.bounds.expandByObject(node);
  const materials = new Map();
  node.traverse(child => {
    if (!child.isMesh) return;
    child.castShadow = kind!=='road' && (kind!=='water' || node.name.includes('石拱桥')) && !child.material.transparent;
    child.receiveShadow = true;
    // The architectural palette is matte. Share a lighter shader for each swatch.
    if (!materials.has(child.material)) {
      const source = child.material;
      materials.set(source, new THREE.MeshLambertMaterial({
        color:source.color, emissive:source.emissive, name:source.name,
        emissiveIntensity:source.emissiveIntensity, transparent:source.transparent,
        opacity:source.opacity, depthWrite:!source.transparent,
      }));
      finishMaterial(materials.get(source));
    }
    child.material = materials.get(child.material);
    if (f) {
      if (!child.material.emissive.getHex()) f.materials.add(child.material);
      child.userData.feature = f;
      pickable.push(child);
    }
    if (siteId === 'base') {
      const array = child.geometry.attributes.position;
      for (let i=0; i<array.count; i++) {
        basePoints.push(new THREE.Vector3().fromBufferAttribute(array,i).applyMatrix4(child.matrixWorld));
      }
    }
  });
});
const rad = THREE.MathUtils.degToRad;
let selection, frame, pending = false, plan = false;
const vec = new THREE.Vector3();
const worldUp = new THREE.Vector3(0,1,0);
const visitor = $('#visitor'), drop = $('#place-walker'), tip = $('#place-tip');
const ground = new THREE.Plane(worldUp,0);

function placing(active) {
  pressed(drop,active);
  drop.querySelector('span').textContent = active ? '取消选点' : '地图传送';
  main.classList.toggle('placing',active);
  tip.hidden = !active;
  tip.textContent = '点楼栋到入口，点道路或空地直接前往';
}
drop.onclick = () => placing(!toggled(drop));
visitor.onclick = () => startWalk();

function size() {
  const w = main.clientWidth, h = main.clientHeight, rail = w-map.clientWidth;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(w,h,false);
  // The whole canvas stays interactive underneath the floating building list.
  camera.left = -w/2;
  camera.right = w/2;
  camera.top = h/2;
  camera.bottom = -h/2;
  camera.setViewOffset(w,h,-rail/2,0,w,h);
  controls.minZoom = Math.min(map.clientWidth,h)/1200;
  controls.maxZoom = Math.max(10, h/40);
}

function placePins() {
  const w = main.clientWidth, h = main.clientHeight, rail = w-map.clientWidth;
  const used = [];
  const [east,north] = walker.position;
  vec.set(east,1.7,-north).project(camera);
  const px=(vec.x+1)*w/2-rail, py=(1-vec.y)*h/2;
  visitor.hidden=!!selection || !toggled($('#labels')) || px<18 || px>w-rail-18 || py<18 || py>h-18;
  if (!visitor.hidden) {
    visitor.style.left=px+'px';
    visitor.style.top=py+'px';
    used.push({x:px,y:py+25,radius:15});
  }
  drop.hidden = !plan || !!selection;
  for (const f of sites) {
    const el = f.pin;
    if (!toggled($('#labels')) || (selection && selection !== f)) {
      el.hidden = true;
      continue;
    }
    const p = vec.copy(f.anchor).project(camera);
    const x = Math.round((p.x+1)*w/2-rail), y = Math.round((1-p.y)*h/2);
    const radius = f.labelWidth/2;
    el.hidden = x < radius || x > w-rail-radius || y < 48 || y > h-18 ||
      used.some(other => Math.abs(other.y-y)<35 && Math.abs(other.x-x)<radius+other.radius+4);
    if (el.hidden) continue;
    el.style.left = x+'px';
    el.style.top = y+'px';
    used.push({x,y,radius});
  }
}

function render() {
  pending = false;
  if (walker?.active) return;
  if (frame) {
    const t = Math.min(1,(performance.now()-frame.start)/frame.duration);
    const v = t*t*(3-2*t);
    controls.target.lerpVectors(frame.from,frame.to,v);
    camera.position.lerpVectors(frame.eye,frame.end,v);
    camera.zoom = THREE.MathUtils.lerp(frame.zoom,frame.scale,v);
    camera.updateProjectionMatrix();
    if (t === 1) frame = null;
    controls.update();
    requestRender();
  }
  camera.updateMatrixWorld();
  renderer.render(scene,camera);
  placePins();
  const az = controls.getAzimuthalAngle();
  const north = Math.atan2(Math.sin(az), Math.cos(az)*Math.cos(controls.getPolarAngle()));
  $('#compass svg').style.transform = 'rotate('+north+'rad)';
}
function requestRender() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(render);
  }
}
controls.addEventListener('change',requestRender);
controls.addEventListener('start',() => { frame = null; });

function go(to, direction, scale, smooth = true) {
  const end = to.clone().addScaledVector(direction,1200);
  scale = THREE.MathUtils.clamp(scale,controls.minZoom,controls.maxZoom);
  if (smooth && !noMotion.matches) {
    frame = {start:performance.now(), duration:490, from:controls.target.clone(), to, end,
      eye:camera.position.clone(), zoom:camera.zoom, scale};
  } else {
    frame = null;
    camera.position.copy(end);
    controls.target.copy(to);
    camera.zoom = scale;
    camera.updateProjectionMatrix();
    controls.update();
  }
  requestRender();
}

function fit(smooth = true) {
  const portrait = !selection && map.clientWidth < main.clientHeight*.86;
  const angle = plan ? 0 : rad(portrait ? 38 : -49);
  const direction = new THREE.Vector3().setFromSphericalCoords(1,plan ? .0001 : rad(portrait ? 32 : 45),angle);
  const right = new THREE.Vector3().crossVectors(worldUp,direction).normalize();
  const up = new THREE.Vector3().crossVectors(direction,right);
  const bounds = new THREE.Box2();
  const points = selection ? [] : basePoints;
  if (selection) {
    const {min,max} = selection.bounds;
    for (const x of [min.x,max.x]) for (const y of [min.y,max.y]) for (const z of [min.z,max.z]) {
      points.push(new THREE.Vector3(x,y,z));
    }
  }
  for (const p of points) bounds.expandByPoint(new THREE.Vector2(p.dot(right),p.dot(up)));
  const dims = bounds.getSize(new THREE.Vector2()), center = bounds.getCenter(new THREE.Vector2());
  const height = main.clientHeight;
  const pad = compact.matches ? 30 : 135;
  const offset = selection ? Math.min(.135*height,89) : 0;
  const scale = Math.min((map.clientWidth-pad)/dims.x,Math.max(125,height-138-offset*2)/dims.y)
    * (selection ? .83 : .985);
  const target = right.clone().multiplyScalar(center.x);
  const groundUp = up.clone().setY(0);
  target.addScaledVector(groundUp,(center.y-offset/scale)/groundUp.lengthSq());
  go(target, direction, scale, smooth);
}

function select(f, smooth=true) {
  placing(false);
  if (selection) for (const m of selection.materials) m.emissive.setHex(0);
  selection = f;
  for (const row of sites) {
    if (row.button) pressed(row.button,row===f);
    pressed(row.pin,row===f);
  }
  $('#detail').hidden = !f;
  $('#gesture').hidden = !!f;
  if (f) {
    if (compact.matches) main.classList.add('collapsed');
    size();
    for (const m of f.materials) m.emissive.setHex(0x321508);
    $('#detail-title').textContent = f.title;
    $('#evidence').textContent = notes[f.id];
    $('#status').textContent = f.kind==='water' ? '桥位推定' : f.id==='library' ? '楼层指引 1–6F' :
      ['hall','art','b8'].includes(f.id) ? '外观占位' :
      (f.levels ? 'OSM '+f.levels+' 层' : 'OSM 轮廓')+' · 细节推定';
    $('#reference').href = references[f.id];
    $('#source').href = 'https://www.openstreetmap.org/'+f.osm;
  }
  fit(smooth);
}

for (const f of buildings) {
  const other = symbols[f.id];
  const btn = f.button = document.createElement('button');
  btn.classList.toggle('other', !!other);
  const badge = document.createElement('span');
  badge.className = 'badge';
  if (other) badge.innerHTML = icon(other);
  else {
    badge.textContent = f.id;
    badge.setAttribute('aria-hidden','true');
  }
  const name=document.createElement('span');
  name.textContent=f.title;
  if (newNames[f.id]) {
    const alias=document.createElement('small');
    alias.textContent=newNames[f.id];
    name.append(alias);
  }
  btn.append(badge,name);
  btn.insertAdjacentHTML('beforeend',icon('chevron'));
  btn.onclick = () => select(f);
  $('#list').append(btn);
}
for (const f of sites) {
  const other = symbols[f.id];
  const marker = f.pin = document.createElement('button');
  marker.className = other ? 'pin other' : 'pin';
  marker.textContent = other ? (f.id==='teaching'?'E–G 座':f.title) : f.id+' 栋';
  if (f.kind==='water') {
    marker.className = 'pin water';
    marker.textContent = f.title;
  }
  marker.setAttribute('aria-label','定位'+f.title);
  marker.onclick = () => select(f);
  $('#pins').append(marker);
  f.labelWidth = marker.offsetWidth || 25 + f.title.length*11;
  f.anchor = f.bounds.getCenter(new THREE.Vector3());
  f.anchor.y = f.bounds.max.y;
  // Text placement within the lake, not a surveyed feature.
  if (f.kind==='water') f.anchor.set(99,1,-33);
}

const empty = document.createElement('p');
empty.textContent = '未找到建筑';
empty.hidden = true;
$('#list').append(empty);
$('input').oninput = e => {
  const query = e.target.value.trim().replace(/\s/g,'').toUpperCase();
  let count = 0;
  for (const f of buildings) {
    const extra = (newNames[f.id] || '') + (f.id==='teaching' ?
      '教学楼E栋教学楼F栋教学楼G栋EFG博学楼E座博学楼F座博学楼G座' :
      f.id==='lab' ? '实验楼ABCDE座崇实楼A座崇实楼B座崇实楼C座崇实楼D座崇实楼E座' : '');
    f.button.hidden = !(f.title+f.name+extra).replace(/\s/g,'').toUpperCase().includes(query);
    if (!f.button.hidden) count++;
  }
  $('#count').textContent = count;
  empty.hidden = count !== 0;
};

function view(top) {
  placing(false);
  const fromWalk = walker.active;
  if (fromWalk) {
    walker.leave();
    main.classList.remove('walking');
    controls.enabled=true;
    sun.position.set(-435,660,-230);
    sun.target.position.set(0,0,0);
    sun.shadow.normalBias=.36;
    Object.assign(sun.shadow.camera,{left:-435,right:435,top:435,bottom:-435});
    sun.shadow.camera.updateProjectionMatrix();
    canvas.setAttribute('aria-label','教学区总览，拖动旋转，滚轮缩放，右键平移');
    size();
    for (const f of sites) f.labelWidth = f.pin.offsetWidth || f.labelWidth;
  }
  plan = top;
  pressed($('#walk'),false);
  controls.enableRotate = !plan;
  controls.mouseButtons.LEFT = plan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
  controls.touches.ONE = plan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  pressed($('#oblique'),!top);
  pressed($('#top'),top);
  $('#gesture span').textContent = top ? '拖动平移' : '拖动旋转';
  fit(!fromWalk);
}
function startWalk(id) {
  if (walker.active) return;
  placing(false);
  drop.hidden=true;
  frame=null;
  controls.enabled=false;
  main.classList.add('walking');
  if (selection) {
    for (const m of selection.materials) m.emissive.setHex(0);
    select(null,false);
  }
  for (const tree of trees) tree.visible=true;
  pressed($('#trees'),true);
  pressed($('#oblique'),false);
  pressed($('#top'),false);
  pressed($('#walk'),true);
  canvas.setAttribute('aria-label','步行漫游，WASD 行走，拖动转头，E 互动');

  size();
  walker.enter(id);
}
$('#walk').onclick = () => startWalk(selection?.id);
$('#walk-here').onclick = () => startWalk(selection?.id);
$('#top').onclick = () => view(true);
$('#oblique').onclick = () => view(false);
$('#home').onclick = $('#deselect').onclick = () => select(null);
$('#compass').onclick = () => go(controls.target.clone(),new THREE.Vector3()
  .setFromSphericalCoords(1,controls.getPolarAngle(),0),camera.zoom);
for (const [id,factor] of [['in',1.32],['out',1/1.32]]) {
  $('#'+id).onclick = () => {
    frame = null;
    camera.zoom = THREE.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom);
    camera.updateProjectionMatrix();
    requestRender();
  };
}
for (const id of ['labels','trees']) {
  const control = $('#'+id);
  control.onclick = () => {
    pressed(control,!toggled(control));
    if (id === 'trees') {
      for (const tree of trees) tree.visible = toggled(control);
      renderer.shadowMap.needsUpdate = true;
    }
    requestRender();
  };
}
$('#collapse').onclick = $('#expand').onclick = () => {
  main.classList.toggle('collapsed');
  size();
  fit(false);
};
document.addEventListener('keydown',e => {
  if (!walker.active && e.key==='Escape' && !$('dialog[open]') && e.target.tagName!=='INPUT') {
    if (toggled(drop)) placing(false);
    else select(null);
  }
});
window.addEventListener('resize',() => {
  if (compact.matches) main.classList.add('collapsed');
  size();
  if (walker.active) walker.resize();
  else fit(false);
});
const ray = new THREE.Raycaster();
let down;
canvas.addEventListener('pointerdown',e => {
  if (walker.active) return;
  down = e.button===0 && e.isPrimary ? new THREE.Vector2(e.clientX,e.clientY) : null;
});
canvas.addEventListener('pointerup',e => {
  if (walker.active || !down || down.distanceTo(new THREE.Vector2(e.clientX,e.clientY))>5) return;
  const box = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2),camera);
  if (toggled(drop)) {
    const p=ray.ray.intersectPlane(ground,vec);
    const target = p && walker.destination(p.x,-p.z);
    if (target) startWalk(target);
    else tip.textContent='这里无法站立，请选室外空地';
    return;
  }
  const hit = ray.intersectObjects(pickable,false)[0];
  if (hit) select(hit.object.userData.feature);
  else if (selection) select(null);
});
walker=createWalk({scene,canvas,renderer,sun,features:data.features,sites:byId,walk,model:asset.scene});
startWalk();
$('#loading').hidden = true;
