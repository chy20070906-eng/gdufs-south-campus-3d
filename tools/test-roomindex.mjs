import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {floorStops,findStops,stopDetails,source,frameFloor} from '../roomindex.mjs';

const {walk}=layout();
const all=walk.storeys.flatMap(p=>Array.from({length:p.count},(_,i)=>floorStops(p,i+1)).flat());
const result=q=>findStops(all,q).map(g=>g.plan.id+' '+g.n+' '+g.title.split(' · ')[0]);
for(const {use,plan,n} of all) {
  if(!use)continue;
  for (const ref of [use.ref,use.also].filter(Boolean)) {
    assert.match(source(ref).url,/^https:\/\/(news|zcc|etr|lib)\.gdufs\.edu\.cn\//);
  }
  if(use.code) assert.ok(result(use.code).includes(plan.id+' '+n+' '+use.code),use.title);
}
assert.deepEqual(result('C201'),['C 2 C201','lab 2 C201']);
assert.deepEqual(result('Ｅ２０４'),['teaching 2 E204','lab 2 E204']);
assert.deepEqual(result('教学楼 e204'),['teaching 2 E204']);
assert.deepEqual(result('崇实楼 e204'),['lab 2 E204']);
assert.deepEqual(result('博学楼A509'),['A 5 A509']);
assert.deepEqual(result('A304–1'),['lab 3 A304-1']);
assert.deepEqual(result('B306B'),['lab 3 B306b']);
assert.deepEqual(result('绿幕'),['lab 5 E508']);
assert.equal(result('湖岸').length,2);
assert.equal(result('外梯').length,10);
assert.equal(result('临湖外梯 5F').length,2);
assert.deepEqual(result('外梯 １楼'),['lab 1 湖岸外梯 ↑ 2F']);
assert.deepEqual(result('G209'),['teaching 2 G209']);
assert.equal(result('录播').length,14);
assert.equal(result('智慧教室').length,53);
assert.deepEqual(result('Z900'),[]);
assert.match(stopDetails(findStops(all,'E508')[0]),/260 ㎡ · 容量 72 人/);
assert.match(stopDetails(findStops(all,'A304-1')[0]),/容量未列/);
assert.ok(result('语音').length>0);

const full={zoom:1,center:[.5,.5]};
for(const p of [[0,0],[.5,.5],[.72,.37],[1,1]]) {
  for(const z of [.35,1.6,4,6,10]) {
    const view=frameFloor(full,p,p,z);
    assert.equal(view.zoom,Math.max(1,Math.min(z,6)));
    const v=view.center.map((c,i)=>c+(p[i]-.5)/view.zoom);
    assert.ok(v.every((t,i)=>Math.abs(t-p[i])<1e-9));
    assert.deepEqual(frameFloor(view,p,p,.04),full);
  }
}
console.log('Verified '+all.length+' floor destinations, school sources, duplicate room codes and floor-map zoom.');
