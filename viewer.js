import * as THREE from 'three';
import { createWalk } from './walk.js';
import { finishMaterial, groundShade } from './surfaces.js';
import { tileScene, softwareGraphics } from './visibility.js';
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

// The single-file build never contacts the network. Keep the bulk geometry
// gzipped even after unzipping to limit HTML size and peak loader memory.
const file = (name,path) => document.getElementById('offline-'+name)?.textContent || path;
async function campusModel() {
  const loader=new GLTFLoader();
  const payload=document.getElementById('offline-model');
  if (!payload) return loader.loadAsync('./assets/campus.glb');
  const result=await fetch(payload.textContent);
  payload.remove();
  if (!('DecompressionStream' in globalThis)) throw Error('离线包需要支持 gzip 解压的新版浏览器');
  const stream=result.body.pipeThrough(new DecompressionStream('gzip'));
  return loader.parseAsync(await new Response(stream).arrayBuffer(),'');
}
const [asset, data, walk] = await Promise.all([
  campusModel(),
  fetch(file('campus','./data/campus.json')).then(response => response.json()),
  fetch(file('walk','./data/walk.json')).then(response => response.json()),
]);

// Display names and editorial notes are separate from the OSM snapshot.
const notes = {
  lake: '校方返校图显示三条过湖通道。照片可见五孔拱桥、浅石栏杆和灯柱。三处都套用该桥型，桥位、桥宽、拱高与坡度为推定占位。',
  A: '博学楼 A 座。OSM 标五层和 A–B 连廊。首层架空，穿过方柱可到中庭。校方报道与航拍可见旗杆、步道和浅色梁底。临路面窗组借鉴 B 座。柱距、开敞范围、宣传栏和楼梯位置推定。',
  B: '博学楼 B 座。校方公告确认五楼楼顶有四面指针型墙钟，直径约 4 米。玻璃楼梯和立面参考实景，塔位与构造推定。B208 旧课室与 B403 会议室参考校方照片。内院开口推定。网页按设备时间显示北京时间。打印店采用 OSM 点位，外观为示意。',
  C: '博学楼 C 座。校方报道提及架空层和两台电梯。保留折线端部和 C–D 连廊。C201 报告厅配有可走上去的阶梯座席，排数示意。C103 沿用 2019 年报道中的名称。架空范围、房位、电梯位置与通行楼层推定。',
  D: '博学楼 D 座。保留内院及 C–D 连廊。草地、景石与绿篱有照片参考，中庭开口推定。D102 的圆灯和弧桌、D402 的围桌及 D506 的长桌参考活动照片。电梯有加建工程公示。设备现状、通行楼层、窗带与格架仍待核实。',
  teaching: '博学楼 E、F、G 座。临湖挑檐和外廊参考校方相册。E 座修缮文件提及一至五层，F 座有客梯记录。智慧教室与录播服务资料共涉及 65 个不同房号。分座界线、内院通道和房间位置推定。',
  lab: '崇实楼 A–E 座。橙墙、圆柱、通檐与蓝色平台参考校方航拍和湖景照片。楼层地图可搜 63 间实验室或「湖岸」外梯。外廊、内院开口、梯段、各座边界和房间位置均为推定。',
  library: '校图书馆索引列出 1F 至 6F，可见三角形留空。圆柱和竖向遮阳板参考实景。内院边界、楼高及首层服务台、自助借还和存包位置为推定占位。',
  hall: '凤鸣会堂。航拍可见四根白柱、圆弧挑檐、三段阶梯和金属拱顶。红色座席与深色幕布参考毕业典礼照片。侧翼、座席数、舞台尺寸及上层空间均为推定。',
  art: '德馨楼。航拍可见弧形墙、竖向格栅和入口上方大屏。校方记录提及首层展厅、二楼演出空间及 11 个房号。搜「德馨楼 A403」可看阶梯座席，搜「拉坯」可做陶器。工作室楼层与房间排列属推定。',
  b8: '语心报告厅，原 B8 学术报告厅。浅色入口框、玻璃前厅、金色字、浅木桌及舞台参考校方照片。两翼、屋面、层数与座位数仍待核实。',
};
const newNames = { A:'博学楼 A 座', B:'博学楼 B 座', C:'博学楼 C 座', D:'博学楼 D 座',
  teaching:'博学楼 E–G 座', lab:'崇实楼 A–E 座', hall:'凤鸣会堂', art:'德馨楼', b8:'语心报告厅' };
const gallery='https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq';
const news='https://news.gdufs.edu.cn/info/';
const references={
  A:news+'1002/95526.htm',B:'https://zcc.gdufs.edu.cn/info/1049/4410.htm',C:news+'1003/944533.htm',D:news+'1003/92366.htm',
  teaching:gallery+'/2.htm',lab:news+'1002/94365.htm',library:'https://lib.gdufs.edu.cn/gybg/lczy.htm',lake:gallery+'.htm',
  hall:news+'1002/94365.htm',art:news+'1002/94365.htm',b8:news+'1002/99873.htm',
};
const symbols = { teaching:'layers', lab:'lab', library:'book', hall:'hall', art:'art', b8:'hall' };
const buildings = data.features.filter(f => f.kind === 'building');
const sites = [...buildings, data.features.find(f => f.id==='lake')];
const byId = new Map(sites.map(f => [f.id, f]));
const scene = new THREE.Scene();
scene.add(asset.scene);
const probe=document.createElement('canvas').getContext('webgl2');
const software=probe && softwareGraphics({getContext:()=>probe});
probe?.getExtension('WEBGL_lose_context')?.loseContext();
const renderer = new THREE.WebGLRenderer({ canvas, antialias:!software, alpha:true, powerPreference:'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = software?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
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
sun.shadow.mapSize.setScalar(software?1024:3072);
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
groundShade(data.features,walk);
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
      finishMaterial(materials.get(source),!!node.userData.storey || /架空层|楼梯与井道|楼板与洞口|首层/.test(node.name));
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
for (const parent of tileScene(asset.scene)) {
  if (parent.userData.feature) pickable.push(...parent.children);
}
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
  // Measure once per layout change. The lake switches to vertical type on
  // narrow screens. Its centre is positioned differently from a building pin.
  if (!main.classList.contains('walking')) {
    for (const f of sites) f.pin.hidden=false;
    for (const f of sites) {
      f.labelWidth=f.pin.offsetWidth;
      f.labelHeight=f.pin.offsetHeight;
    }
    for (const f of sites) f.pin.hidden=true;
  }
}

function placePins() {
  const w = main.clientWidth, h = main.clientHeight, rail = w-map.clientWidth;
  const used = [];
  const overlaps = (x,y,rx,ry) => x<rx+3 || x>w-rail-rx-3 || y<ry+5 || y>h-ry-5 ||
    used.some(b=>Math.abs(x-b.x)<rx+b.rx+5 && Math.abs(y-b.y)<ry+b.ry+4);
  drop.hidden = !plan || !!selection;
  const root=map.getBoundingClientRect();
  for (const button of [drop,$('#expand'),$('#compass'),$('#tools'),$('#gesture'),$('footer')]) {
    const box=button.getBoundingClientRect();
    if (box.width && box.height) used.push({x:box.left-root.left+box.width/2,
      y:box.top-root.top+box.height/2,rx:box.width/2,ry:box.height/2});
  }
  const [east,north] = walker.position;
  vec.set(east,1.7,-north).project(camera);
  const px=(vec.x+1)*w/2-rail, py=(1-vec.y)*h/2;
  visitor.hidden=!!selection || !toggled($('#labels')) || overlaps(px,py,15,15);
  if (!visitor.hidden) {
    visitor.style.left=px+'px';
    visitor.style.top=py+'px';
    used.push({x:px,y:py,rx:15,ry:15});
  }
  for (const f of sites) {
    const el = f.pin;
    if (!toggled($('#labels')) || (selection && selection !== f)) {
      el.hidden = true;
      continue;
    }
    const rx=f.labelWidth/2, ry=f.labelHeight/2;
    el.hidden=true;
    for (const anchor of f.labelAnchors) {
      const p=vec.copy(anchor).project(camera);
      const x=Math.round((p.x+1)*w/2-rail), top=Math.round((1-p.y)*h/2);
      const y=f.kind==='water'?top:top-13-ry;
      if (overlaps(x,y,rx,ry) || top>h-5) continue;
      el.style.left=x+'px';
      el.style.top=top+'px';
      el.hidden=false;
      used.push({x,y,rx,ry});
      if (f.kind!=='water') used.push({x,y:top-6,rx:4,ry:10});
      break;
    }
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
      f.id==='art'?'校方记录 1–5F': ['hall','b8'].includes(f.id) ? '层数推定' :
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
  f.anchor = f.bounds.getCenter(new THREE.Vector3());
  f.anchor.y = f.bounds.max.y;
  // Text placement within the lake, not a surveyed feature.
  if (f.kind==='water') f.anchor.set(99,1,-33);
  f.labelAnchors=[f.anchor];
  if (f.kind==='water') for (const [x,north] of [[78,58],[145,-13],[25,114],[160,-70]]) {
    f.labelAnchors.push(new THREE.Vector3(x,1,-north));
  }
}

const empty = document.createElement('p');
empty.textContent = '未找到建筑';
empty.hidden = true;
$('#list').append(empty);
$('aside input').oninput = e => {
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
walker=createWalk({scene,canvas,renderer,sun,features:data.features,sites:byId,walk,model:asset.scene,software});
// The browser's clock drives four pairs of hands, independently of the sky
// setting. Update only at minute boundaries or when the tab becomes visible.
const clock=asset.scene.children.filter(o=>o.userData.clockHand).map(o=>{
  const [x,north]=o.userData.clockNormal;
  return {o,axis:new THREE.Vector3(x,0,-north).normalize()};
});
let clockAlarm;
function syncClock() {
  clearTimeout(clockAlarm);
  if (!clock.length || document.hidden) return;
  const now=Date.now();
  const m=Math.floor(now/60000)+8*60;
  for (const {o,axis} of clock) {
    const period=o.userData.clockHand==='hour'?720:60;
    o.quaternion.setFromAxisAngle(axis,o.userData.clockAngle-2*Math.PI*(m%period)/period);
  }
  if (walker.active) walker.repaint();
  else requestRender();
  clockAlarm=setTimeout(syncClock,60050-now%60000);
}
document.addEventListener('visibilitychange',syncClock);
syncClock();
startWalk();
$('#loading').hidden = true;
