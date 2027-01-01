import {useAt,venueStops} from './space.mjs';

// Only links are stored. They are never preloaded by the viewer.
const news={
  82610:'1002/82610',
  91809:'1002/91809',49732:'1002/49732',26836:'1002/26836',12182:'1003/12182',90780:'1002/90780',92366:'1003/92366',
  944533:'1003/944533',82551:'1002/82551',1859:'1003/1859',79421:'1003/79421',
  92091:'1002/92091',92877:'1003/92877',95073:'1003/95073',
  93559:'1003/93559',98568:'1003/98568',92362:'1003/92362',96873:'1003/96873',
  92735:'1003/92735',97083:'1003/97083',92236:'1002/92236',92401:'1003/92401',
  96756:'1010/96756',99288:'1003/99288',91250:'1003/91250',87787:'1003/87787',
  92293:'1003/92293',100617:'1003/100617',92371:'1003/92371',92170:'1003/92170',
  79244:'1003/79244',
};
const records={
  lib6625:['南馆文化墙','lib.gdufs.edu.cn/info/1133/6625'],
  lib8386:['悦读沙龙','lib.gdufs.edu.cn/info/1133/8386'],
  lib1026:['报告厅管理条例','lib.gdufs.edu.cn/info/1039/1026'],
  lib9498:['研习舱公告','lib.gdufs.edu.cn/info/1134/9498'],
  lib9898:['服务区与开放时间','lib.gdufs.edu.cn/info/1006/9898'],
  southIndex:['南馆楼层索引','lib.gdufs.edu.cn/gybg/lczy'],
  zcc4141:['修缮公告','zcc.gdufs.edu.cn/info/1051/4141'],
  zcc7313:['设备公告','zcc.gdufs.edu.cn/info/1049/7313'],
  labList:['实验室列表','etr.gdufs.edu.cn/info/1214/7267'],
  smartRooms:['智慧教室','etr.gdufs.edu.cn/info/1305/5549'],
  recordRooms:['录播清单','etr.gdufs.edu.cn/info/1181/5689'],
};
export function source(ref) {
  const arts=/^arts(\d{4,5})$/.exec(ref);
  if(arts) {
    const section=({5609:1064,7117:1192})[arts[1]]||1065;
    return {name:'艺术学院',url:'https://art.gdufs.edu.cn/info/'+section+'/'+arts[1]+'.htm'};
  }
  if (Object.hasOwn(news,ref)) return {name:'校方报道',url:'https://news.gdufs.edu.cn/info/'+news[ref]+'.htm'};
  if (Object.hasOwn(records,ref)) {
    const [name,path]=records[ref];
    return {name,url:'https://'+path+'.htm'};
  }
}

export function floorStops(plan,n) {
  const goals=[];
  const add=(o,type,title,num,use)=>goals.push({plan,n,o,type,title,num,use});
  if(n===1) venueStops(plan).forEach((o,i)=>add(o,'venue',o.label,o.mark||(i===0?'席':'台'),
    o.ref?{title:o.label,ref:o.ref,scope:'floor'}:undefined));
  for (const [i,c] of (plan.gallery?.stairs||[]).entries()) {
    if(n<c.low || n>c.high)continue;
    const up=n<c.high;
    const offset=up?-1.087:c.run+1.087;
    const spot=c.point.map((v,j)=>v+c.forward[j]*offset);
    const aim=c.point.map((v,j)=>v+c.forward[j]*c.run*.5);
    add({...c,spot,aim,pitch:up?.145:-.342},'stair',
      c.name+(i===0?'外梯':'梯')+(up?' ↑ ':' ↓ ')+(n+(up?1:-1))+'F','外'+(i+1));
  }
  plan.cores.forEach((c,i)=>add(c,'stair',c.name+'楼梯','S'+(i+1)));
  plan.lifts.forEach((c,i)=>add(c,'lift',c.name,'L'+(i+1)));
  plan.rooms.filter(o=>useAt(o,n)).forEach((o,i)=>{
    const use=useAt(o,n);
    add(o,'room',use.title,String(i+1),use);
  });
  return goals;
}

export function stopDetails({use}) {
  if(!use) return '';
  const labels=[];
  if (use.ref) labels.push(use.scope==='room'?'房号有记录 · 楼层推定':
    use.scope==='uncertain'?'房号有记录 · 楼栋待核':
    use.scope==='event'?'活动记录 · 现状待核':
    use.scope==='historic'?'2019 年记录 · 位置及现状待核':
    use.scope==='floor'?'楼层有记录 · 位置推定':
    use.scope==='building'?'用途有记录 · 楼层推定':
    use.scope==='shared'?'二楼有记录 · 两种称呼合并示意':'有记录');
  if (use.area) labels.push(use.area+' ㎡');
  if (use.capacity) labels.push('容量 '+use.capacity+' 人');
  if (use.capacity===null) labels.push('容量未列');
  if (use.also==='recordRooms') labels.push('录播');
  if (use.aliases) labels.push('另见「'+use.aliases+'」');
  return labels.join(' · ');
}

const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·座栋区楼层–—\-_]/g,'');
export function findStops(all,value) {
  const query=value.normalize('NFKC').trim().split(/\s+/).map(v=>clean(v.replace(/^(\d+)[层楼]$/,'$1f'))).filter(Boolean);
  if(!query.length) return [];
  const ranked=[];
  for(const goal of all) {
    const {o,use,title,plan,n}=goal;
    const code=clean(use?.code||title.match(/^[A-G][0-9]+[a-b]?/i)?.[0]||'');
    const alias=({teaching:'教学楼 博学楼',lab:'实验楼 崇实楼',hall:'大会堂',
      b8:'B8 报告厅',art:'艺术楼',library:'图书馆 南馆'})[plan.id]||'教学楼';
    const names=clean([plan.title,alias,code,title,use?.aliases||'',o.zone||'',n+'F',
      o.straight?'临湖外梯 外廊 语心湖':'',
      use?.art==='concert'?'小剧场 音乐会':'',
      use?.library==='cafe'?'书咖 咖啡':'',o.key==='libraryPhoenix'?'根雕 一楼大堂 大厅':'',
      use?.library==='pods'?'群组讨论室 研修区 四人研习舱 六人研习舱 学习空间':'',
      use?.library==='shelves'&&/^[中外]文借阅/.test(title)?title.slice(0,2)+'图书借阅区':'',
      o.key==='librarySelf'?'还书 借书 自助机':'',o.key==='libraryLockers'?'存包柜 寄存':'',
      use?.art==='clay'?'制陶 拉坯 陶瓷':'',use?.art==='leather'?'手工 皮具':'',
      use?.art==='recital'?'报告厅 讲堂':'',use?.art==='piano'?'钢琴 练琴':'',
      plan.id==='art'?'艺术学院 艺术楼'+code+' 德馨楼'+code:'',
      use?.ref==='recordRooms'||use?.also==='recordRooms'?'录播':'',
      use?.fixture==='studio'?'演播室 绿幕':'',use?.fixture==='workstation'?'计算机房':'',
      use?.ref==='labList'?'实验室':'',use?.kind==='language'?'语音室 语言实验室':'',
      plan.title.startsWith('博学楼')?'博学楼'+code+'|教学楼'+code:'',
      plan.id==='lab'?'崇实楼'+code+'|实验楼'+code:'',
      plan.title+title,code+n+'F'].join('|'));
    if (!query.every(q=>/^\d+f$/.test(q)?q===n+'f':names.includes(q)))continue;
    const rank=code && query.includes(code)?0:clean(title).includes(query[0])?1:2;
    ranked.push({goal,rank});
  }
  return ranked.sort((a,b)=>a.rank-b.rank).map(o=>o.goal);
}

// The diagram is rectangular. Use a pixel viewport that can be panned and
// zoomed with mouse or touch while preserving the point between the fingers.
const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
export function frameFloor(view,from,to,scale=1) {
  const zoom=limit(view.zoom*scale,1,6);
  const center=from.map((p,i)=>limit(view.center[i]+(p-.5)/view.zoom-(to[i]-.5)/zoom,.5/zoom,1-.5/zoom));
  return {zoom,center};
}
