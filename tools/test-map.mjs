// The utility is shared by click, pointer and touch input. Validate the actual
// opening scale and the minimum phone size without launching a browser.
import assert from 'node:assert/strict';
import { layout } from './props.mjs';
import { createCollision } from '../collision.mjs';
import { viewpoints, gardenViews, localPoint } from '../outside.js';
import {roomObstacles} from '../roomkit.mjs';
import { fullView, mapPoint, worldPoint, frameMap } from '../minimap.js';

const {features,walk,inside,outside} = layout();
const campus = createCollision(features,walk,[...inside.obstacles,...outside.obstacles]);
const upstairs=createCollision(features,walk,roomObstacles(walk,2),2);
const centre=[.5,.5];
for (const anchor of [centre,[0,0],[1,1],[.2,.7],mapPoint(fullView,112,25)]) {
  const point=worldPoint(fullView,...anchor);
  for (const zoom of [1.18,2,4,8,20]) {
    const view=frameMap(fullView,anchor,anchor,zoom);
    const p=worldPoint(view,...anchor);
    assert.ok(Math.hypot(p[0]-point[0],p[1]-point[1])<1e-7);
    assert.equal(view.width,fullView.width/Math.min(8,zoom));
    assert.deepEqual(frameMap(view,anchor,anchor,.01),fullView);
  }
}
const mid=frameMap(fullView,centre,centre,2);
const pan=frameMap(mid,centre,[.65,.55],1.5);
assert.ok(worldPoint(pan,.65,.55).every((v,i)=>Math.abs(v-worldPoint(mid,...centre)[i])<1e-7));
const corner=frameMap(mid,centre,[-2,2]);
assert.equal(corner.left,fullView.left+fullView.width/2);
assert.equal(corner.top,fullView.top);
function checkPoint(p) {
  const uv = mapPoint(fullView,...p);
  assert.ok(uv.every(u=>u>=0 && u<=1), 'Map clipped at '+p);
  const [x,y] = worldPoint(fullView,...uv);
  assert.ok(Math.hypot(x-p[0],y-p[1])<.00001);
}
for (const p of walk.boundary) checkPoint(p);
for (const {id,center,open} of walk.doors) {
  checkPoint(center);
  assert.equal(campus.canStand(...center),!!open,id+' entrance state');
}
for (const [name,{point,aim,pitch}] of Object.entries(viewpoints)) {
  checkPoint(point);
  const [x,y] = point;
  assert.ok(campus.canStand(x,y) && !campus.insideBuilding(x,y),name);
  assert.ok(Math.hypot(aim[0]-x,aim[1]-y)>10 && Math.abs(pitch)<1,name);
  const side = name.startsWith('wing') ? name.slice(-1) : name==='facade' ? 'F' : undefined;
  assert.equal(campus.onBridge(x,y)?.side,side,name);
}
const gardens=gardenViews(walk);
assert.equal(Object.keys(gardens).length,8);
for (const [key,{point}] of Object.entries(gardens)) {
  checkPoint(point);
  const yard=campus.courtyard(...point);
  assert.equal(yard.key || 'garden-'+yard.side,key);
  assert.ok(yard.placeholder.includes('占位'));
  assert.ok(campus.canStand(...point) && !upstairs.canStand(...point));
  for (const s of [-1.34,0,1.34]) {
    const p=localPoint(yard.inner,s,-1.35),q=localPoint(yard.inner,s,1.35);
    assert.equal(campus.insideBuilding(...p),yard.id);
    assert.equal(campus.insideBuilding(...q),null);
    assert.ok(campus.sightline(p,q) && !upstairs.canStand(...q),key);
    assert.equal(campus.courtyard(...q),yard);
  }
  if (!yard.blocks) continue;
  for (const ring of yard.blocks) {
    const center=ring[0].map((x,i)=>(x+ring[2][i])*.5);
    assert.ok(!campus.canStand(...center));
  }
  for (const tree of yard.planting) {
    assert.ok(!campus.canStand(...tree.point));
    assert.equal(campus.courtyard(...tree.point),yard);
  }
}
for (const {side,a,b} of walk.bridges) {
  for (const t of [.25,.5,.75]) {
    const mid=a.map((v,i)=>v+(b[i]-v)*t);
    checkPoint(mid);
    for (const size of [250,315,348,615,660,1440]) {
      const uv=mapPoint(fullView,...mid).map(n=>Math.round(n*size)/size);
      const p=worldPoint(fullView,...uv);
      assert.ok(campus.canStand(...p) && campus.onBridge(...p)?.side===side,side+' bridge at '+size);
    }
  }
}
for (const p of [[100,30],[107,38],[94,44],[-180,325]]) {
  assert.equal(campus.insideBuilding(...p),null);
  assert.ok(!campus.canStand(...p),'Invalid landing '+p);
}
for (const {ring,placeholder} of walk.inferredCourts) {
  assert.ok(placeholder.includes('占位'));
  const centroid = ring.reduce(([a,b],[x,y])=>[a+x/ring.length,b+y/ring.length],[0,0]);
  assert.ok(!campus.canStand(...centroid) && !campus.insideBuilding(...centroid));
}
assert.ok(campus.canStand(0,200));
console.log('Map checks passed for '+Object.keys(viewpoints).length+
  ' viewpoints, zoom and pan, invalid landings and all bridge centres at six display sizes.');
