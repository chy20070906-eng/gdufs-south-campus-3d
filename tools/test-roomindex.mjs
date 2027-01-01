import assert from 'node:assert/strict';
import {layout} from './props.mjs';
import {floorStops,findStops,stopDetails,source,frameFloor} from '../roomindex.mjs';

const {walk}=layout();
const all=walk.storeys.flatMap(p=>Array.from({length:p.count},(_,i)=>floorStops(p,i+1)).flat());
const result=q=>findStops(all,q).map(g=>g.plan.id+' '+g.n+' '+g.title.split(' · ')[0]);
for(const {use,plan,n} of all) {
  if(!use)continue;
  for (const ref of [use.ref,use.also].filter(Boolean)) {
    assert.match(source(ref).url,/^https:\/\/(news|zcc|etr|lib|art)\.gdufs\.edu\.cn\//);
  }
  if(use.code) assert.ok(result(use.code).includes(plan.id+' '+n+' '+use.code),use.title);
}
assert.deepEqual(result('母婴室'),['C 1 C103']);
assert.deepEqual(result('博学楼 B208'),['B 2 B208']);
assert.deepEqual(result('E305'),['teaching 3 E305','lab 3 E305']);
assert.deepEqual(result('博学楼 E305'),['teaching 3 E305']);
assert.deepEqual(result('C201'),['C 2 C201','lab 2 C201']);
assert.deepEqual(result('C201 报告厅'),['C 2 C201']);
assert.deepEqual(result('国际组织会议室'),['D 1 D102']);
assert.deepEqual(result('国际组织实验室'),['D 1 D102']);
assert.deepEqual(result('博学楼 B403'),['B 4 B403']);
assert.match(stopDetails(findStops(all,'博学楼 B109')[0]),/活动记录/);
assert.deepEqual(result('Ｅ２０４'),['teaching 2 E204','lab 2 E204']);
assert.deepEqual(result('教学楼 e204'),['teaching 2 E204']);
assert.deepEqual(result('崇实楼 e204'),['lab 2 E204']);
assert.deepEqual(result('博学楼A509'),['A 5 A509']);
assert.deepEqual(result('A304–1'),['lab 3 A304-1']);
assert.deepEqual(result('B306B'),['lab 3 B306b']);
assert.deepEqual(result('绿幕'),['lab 5 E508']);
assert.deepEqual(result('B307'),['lab 3 B307','art 3 B307']);
assert.deepEqual(result('艺术楼 B402'),['art 4 B402']);
assert.deepEqual(result('德馨楼A403'),['art 4 A403']);
assert.deepEqual(result('小剧场'),['art 2 二楼音乐厅']);
assert.match(stopDetails(findStops(all,'陶艺')[0]),/楼层推定/);
assert.equal(result('湖岸').length,2);
assert.equal(result('外梯').length,10);
assert.equal(result('临湖外梯 5F').length,2);
assert.deepEqual(result('外梯 １楼'),['lab 1 湖岸外梯 ↑ 2F']);
assert.deepEqual(result('G209'),['teaching 2 G209']);
assert.deepEqual(result('南馆 期刊阅览区'),['library 5 期刊阅览区']);
assert.deepEqual(result('四人研习舱'),['library 3 研习间']);
assert.deepEqual(result('凤凰台'),['library 1 凤凰台']);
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
