import * as THREE from 'three';
import { createWalk } from './walk.js';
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
  lake: '水面边界来自 OSM。校方相册可见湖上拱桥，因缺少开放的桥位数据，首版暂未建模。',
  A: '靠近中环路入口，与 B 栋之间标有连廊。连廊实际连通的楼层待核实。',
  B: '内院轮廓来自 OSM。浅色端墙、橙褐格架与灰蓝窗带参考 Mengyeyue 的照片 Guangwai.jpg，具体位置和尺寸为示意。',
  C: '位于 B 栋与 D 栋之间。北侧有通往 D 栋的楼间连接体，架空高度待核实。',
  D: '位于图书馆以南。模型保留内院，并呈现与 C 栋之间的连廊。',
  teaching: '校方示意图标出 E、F、G 座。OSM 仅提供一个带三个内院的整体轮廓，分座边界及层数待核实。',
  lab: '隔语心湖与教学楼相望。保留整体轮廓和三个内院，分区边界、层数及临湖立面细部待核实。',
  library: '校图书馆开放时间表列有主楼及侧翼五楼。总层数待核实，陶红色墙面和竖向窗格参考校方图集。',
  hall: '位于图书馆以北。名称与外轮廓来自 OSM，建筑内部、层数和屋顶形态待核实。',
  art: '位于教学区北部，校考试中心示意图可核对楼名。转角轮廓来自 OSM，层数待核实。',
  b8: '名称和轮廓采用 OSM 标注。现名、出入口、层数与外观待核实。',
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
    child.castShadow = !['road','water'].includes(kind) && !child.material.transparent;
    child.receiveShadow = true;
    // The architectural palette is matte. Share a lighter shader for each swatch.
    if (!materials.has(child.material)) {
      const source = child.material;
      materials.set(source, new THREE.MeshLambertMaterial({
        color:source.color, emissive:source.emissive, name:source.name,
        emissiveIntensity:source.emissiveIntensity, transparent:source.transparent,
        opacity:source.opacity, depthWrite:!source.transparent,
      }));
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
  drop.querySelector('span').textContent = active ? '取消选点' : '选点步行';
  main.classList.toggle('placing',active);
  tip.hidden = !active;
  tip.textContent = '点击室外空地开始步行';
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
    $('#status').textContent = f.kind==='water' ? 'OSM 水面 · 水位及岸线细节占位' :
      (f.levels ? 'OSM 标注 '+f.levels+' 层' : 'OSM 轮廓')+' · 高度及立面占位';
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
  btn.append(badge, document.createTextNode(f.title));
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
    const extra = f.id === 'teaching' ? '教学楼E栋教学楼F栋教学楼G栋EFG' : '';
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
    if (p && walker.canStartAt(p.x,-p.z)) startWalk([p.x,-p.z]);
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
