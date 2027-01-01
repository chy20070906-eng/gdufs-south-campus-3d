// Both maps share one north-up drawing and one metres-to-pixels transform.
export const fullView = {left:-278,top:397,width:646};
export const mapPoint = (view,x,y) => [(x-view.left)/view.width,(view.top-y)/view.width];
export const worldPoint = (view,u,v) => [view.left+u*view.width,view.top-v*view.width];
const minWidth=fullView.width/8;
const centre=[.5,.5];

// Keep a world point under the cursor or the midpoint of two fingers, even
// when dragging while pinching. Always clip the view to the full square.
export function frameMap(view,from,to=from,scale=1) {
  const [x,y]=worldPoint(view,...from);
  const width=Math.min(fullView.width,Math.max(minWidth,view.width/scale));
  const slack=fullView.width-width;
  return {
    width,
    left:Math.max(fullView.left,Math.min(fullView.left+slack,x-to[0]*width)),
    top:Math.min(fullView.top,Math.max(fullView.top-slack,y+to[1]*width)),
  };
}

function basemap(features,walk) {
  const map=document.createElement('canvas'), unit=3;
  map.width=map.height=780*unit;
  const g=map.getContext('2d');
  const east=-340, north=465;
  function path(ring,close=true) {
    for (const [i,[x,y]] of ring.entries()) {
      if (i===0) g.moveTo(x,y);
      else g.lineTo(x,y);
    }
    if (close) g.closePath();
  }
  function area(ring,color,holes=[]) {
    g.beginPath();
    path(ring);
    for (const h of holes) path(h);
    g.fillStyle=color;
    g.fill('evenodd');
  }
  function line(ring,color,width) {
    g.beginPath();
    path(ring,false);
    g.lineWidth=width;
    g.strokeStyle=color;
    g.stroke();
  }
  g.setTransform(unit,0,0,-unit,-east*unit,north*unit);
  area(walk.boundary,'#deeada');
  g.strokeStyle='#bccdbb';
  g.lineWidth=1.2;
  g.stroke();
  for (const plaza of walk.plazas || []) area(plaza,'#ebdcd1');
  for (const path of walk.landmarks?.paths || []) area(path,'#f1e5d4');
  for (const [x,y] of walk.trees) {
    g.beginPath();
    g.arc(x,y,3.1,0,Math.PI*2);
    g.fillStyle='#a7c69c';
    g.fill();
  }
  for (const f of features) {
    if (f.kind==='water') area(f.outer,'#79b9ca',f.holes);
    if (f.kind==='road') line(f.outer,'#fafaf5',8);
    if (f.kind==='bridge') area(f.outer,'#b59d84');
  }
  for (const bridge of walk.bridges || []) {
    const axis=[bridge.a,bridge.b];
    line(axis,'#ac967d',bridge.width+1.3);
    line(axis,'#f7eddd',bridge.width);
  }
  for (const path of walk.front?.paths || []) area(path,'#e5c6af');
  for (const {ring} of walk.front?.blocks || []) area(ring,'#985b44');
  for (const ring of walk.landmarks?.blocks || []) area(ring,'#ac785f');
  if (walk.landmarks) {
    const {shore: {center:[x,y]},crossing:{center:p},palms}=walk.landmarks;
    for (const [i,j] of palms) {
      g.beginPath();
      g.arc(i,j,1.98,0,Math.PI*2);
      g.fillStyle='#75aa7a';
      g.fill();
    }
    g.beginPath();
    g.arc(x,y,13.5,0,Math.PI);
    g.lineWidth=4.1;
    g.strokeStyle='#c5ac95';
    g.stroke();
    for (let i=-3;i<=3;i++) line([[p[0]-3.5,p[1]+i],[p[0]+3.5,p[1]+i]],'#928b77',.58);
  }
  for (const f of features.filter(f=>f.kind==='building')) {
    g.save();
    g.translate(1.9,-2.2);
    area(f.outer,'#bfb49e',f.holes);
    g.restore();
    area(f.outer,['library','art','hall','b8'].includes(f.id)?'#dab6a1':'#e9c9a7',f.holes);
    g.lineWidth=.92;
    g.strokeStyle='#aa866b';
    g.stroke();
  }
  for (const {ring} of walk.inferredCourts || []) {
    area(ring,'#deeada');
    g.setLineDash([3,2]);
    g.strokeStyle='#ae805b';
    g.stroke();
    g.setLineDash([]);
  }
  for (const {outer,inner,width,planters} of walk.arcades || []) {
    line([outer.center,inner.center],'#fff6dd',width);
    for (const [x,y] of planters) {
      g.beginPath();
      g.arc(x,y,3.1,0,Math.PI*2);
      g.fillStyle='#8ab481';
      g.fill();
    }
  }
  for (const {inner,beds,planting,width} of walk.gardens || []) {
    const {center:[x,y],out:[u,v]}=inner;
    line([[x-u*4,y-v*4],[x+u*4,y+v*4]],'#fff6dd',width);
    for (const ring of beds) area(ring,'#bdd8a8');
    for (const {point:[a,b],radius} of planting) {
      g.beginPath();
      g.arc(a,b,radius*.81,0,Math.PI*2);
      g.fillStyle='#76a678';
      g.fill();
    }
  }
  if (walk.swing) {
    const [x,y]=walk.swing.center;
    g.beginPath();
    g.arc(x,y,6.2,0,Math.PI*2);
    g.fillStyle='#dfa88e';
    g.fill();
  }
  return {map,unit,east,north};
}

export function makeMinimap(canvas,features,walk) {
  const {map,unit,east,north}=basemap(features,walk);
  function draw(target,view,x,y,yaw,full,route) {
    const ctx=target.getContext('2d');
    const {left,top,width}=view;
    const size=target.width;
    const point=(u,v)=>mapPoint(view,u,v).map(n=>n*size);
    ctx.fillStyle='#f6f7ef';
    ctx.fillRect(0,0,size,size);
    ctx.drawImage(map,(left-east)*unit,(north-top)*unit,width*unit,width*unit,0,0,size,size);
    if (route?.length) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(...point(x,y));
      for(const p of route) ctx.lineTo(...point(...p));
      ctx.lineJoin='round';ctx.lineCap='round';
      ctx.lineWidth=11;ctx.strokeStyle='#fff8db';ctx.stroke();
      ctx.lineWidth=6;ctx.strokeStyle='#056657';ctx.stroke();
      ctx.beginPath();ctx.arc(...point(...route.at(-1)),9,0,Math.PI*2);
      ctx.fillStyle='#ee7633';ctx.fill();
      ctx.restore();
    }
    for (const door of [...walk.doors,...(walk.arcades || []).map(a=>({...a.outer,id:a.side}))]) {
      const [u,v]=door.center;
      ctx.beginPath();
      ctx.arc(...point(u,v),full ? 9.7 : 9,0,Math.PI*2);
      ctx.fillStyle='#d86a36';
      ctx.fill();
      ctx.lineWidth=full ? 4.7 : 4;
      ctx.strokeStyle='white';
      ctx.stroke();
      if (full) continue;
      const label=({library:'图书馆',teaching:'E–G',b8:'B8',lab:'实验楼',art:'艺术楼',hall:'大会堂'})[door.id] || door.id;
      const [tx,ty]=point(u-door.out[0]*7,v-door.out[1]*7);
      ctx.fillStyle='#354b43';
      ctx.textBaseline='middle';
      ctx.textAlign='center';
      ctx.font='bold 23px sans-serif';
      ctx.strokeStyle='#fff9e8';
      ctx.strokeText(label,tx,ty);
      ctx.fillText(label,tx,ty);
    }
    ctx.save();
    ctx.translate(...point(x,y));
    ctx.rotate(-yaw);
    const cone=ctx.createRadialGradient(0,0,5,0,0,108);
    cone.addColorStop(0,'#196a66a6');
    cone.addColorStop(1,'#196a6600');
    ctx.fillStyle=cone;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,108,-Math.PI*.72,-Math.PI*.28);
    ctx.fill();
    ctx.fillStyle='#09655a';
    ctx.strokeStyle='white';
    ctx.lineWidth=5;
    ctx.lineJoin='round';
    ctx.beginPath();
    ctx.moveTo(0,-26);
    ctx.lineTo(19,17);
    ctx.lineTo(0,9);
    ctx.lineTo(-19,17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  return {
    paint(x,y,yaw,route) { draw(canvas,{left:x-82.5,top:y+82.5,width:165},x,y,yaw,false,route); },
    atlas(target,view,x,y,yaw) { draw(target,view,x,y,yaw,true); },
    poster() {
      // One locally rendered souvenir map. Never requests a map tile or
      // contacts a printer. The attribution remains on the saved image.
      const page=document.createElement('canvas');
      const w=1632, margin=76, top=199, edge=w-margin*2;
      page.width=w;
      page.height=1854;
      const g=page.getContext('2d');
      g.fillStyle='#faf8f1';
      g.fillRect(0,0,w,page.height);
      g.fillStyle='#16483c';
      g.font='bold 64px system-ui';
      g.fillText('广外大学城校区 · 教学区',margin,97);
      g.fillStyle='#547466';
      g.font='30px system-ui';
      g.fillText('三维漫游示意图    /    非校方发布    /    建筑细节和道路布置有占位，勿作实地导航',margin,158);
      g.font='bold 43px system-ui';
      g.fillText('N ↑',w-margin-89,98);
      const {left,top:n,width}=fullView;
      g.fillStyle='#f1f2ea';
      g.fillRect(margin,top,edge,edge);
      g.drawImage(map,(left-east)*unit,(north-n)*unit,width*unit,width*unit,margin,top,edge,edge);
      const extra=[['gate','正门',109,278],['yard','旗台',19,-88],['sw','西南门',-43,-205],
        ['water','语心湖',66,58],['shop','打印店',-82,-116],['tower','钟楼',-11,-60],
        ...walk.arcades.map(({side,outer:{center:[x,y],out:[u,v]}})=>[side,side,x-15*u,y-15*v])];
      g.textAlign='center';
      g.textBaseline='middle';
      for(const [id,t,x,y] of [...labels,...extra]) {
        const [a,b]=mapPoint(fullView,x,y);
        const xx=margin+edge*a,yy=top+edge*b;
        g.font=(extra.some(l=>l[0]===id)?'600 26px':'700 34px')+' system-ui';
        const label=({hall:'凤鸣会堂',art:'德馨楼',lab:'崇实楼',b8:'语心报告厅'})[id]||t;
        g.fillStyle='#fffdf4';g.strokeStyle='#fffdf4';g.lineWidth=10;g.lineJoin='round';
        g.strokeText(label,xx,yy);
        g.fillStyle=['gate','tower','sw','shop','yard'].includes(id)?'#844228':'#08463e';
        g.fillText(label,xx,yy);
      }
      g.textAlign='left';
      g.fillStyle='#315348';
      g.font='27px system-ui';
      g.fillText('© OpenStreetMap contributors  ·  ODbL 1.0  ·  https://www.openstreetmap.org/copyright',margin,1733);
      g.fillText('广外三维校园  ·  https://github.com/chy20070906-eng/gdufs-south-campus-3d',margin,1780);
      return page;
    },
  };
}

// Labels are buttons so the same destinations work by touch and keyboard.
// Labels are editorial positions. Only the landing points use walk geometry.
const labels=[
  ['A','A',29,-152],['B','B',-33,-85],['C','C',-83,-40],['D','D',-140,20],
  ['teaching','E–G',18,-30],['library','图书馆',-126,126],
  ['lab','实验楼',174,65],['art','艺术楼',24,303],
  ['hall','大会堂',-93,268],['b8','B8',79,203],
];
export function makeAtlas(dialog,maps,sites,viewpoints,portals,parks,destination,jump) {
  const canvas=dialog.querySelector('#atlas');
  const status=dialog.querySelector('#travel-status');
  const wrap=dialog.querySelector('#atlas-wrap');
  const more=dialog.querySelector('#atlas-in'), less=dialog.querySelector('#atlas-out');
  const reset=dialog.querySelector('#atlas-reset');
  const pins=[], pointers=new Map();
  const instructions=status.textContent;
  let view=fullView, visitor, dragged=false, anchor;
  const follow=dialog.querySelector('#walk-map');
  follow.onchange=()=>paint(view);
  const gardens=dialog.querySelector('#atlas-garden');
  gardens.onchange=()=>{
    const choice=gardens.value;
    gardens.selectedIndex=0;
    if (choice) jump(choice);
  };
  for (const [id,{title,garden}] of Object.entries(viewpoints)) {
    if (garden) {
      gardens.add(new Option(title,id));
      continue;
    }
    const b=document.createElement('button');
    b.type='button';
    b.textContent=title;
    b.dataset.view=id;
    b.onclick=()=>jump(id);
    dialog.querySelector('#viewpoints').append(b);
  }
  const entrances=Object.entries(portals).map(([id,{side,center:[x,y],out:[u,v]}])=>
    [id,side,x-10*u,y-10*v]);
  entrances.push(['park','秋千',...parks.park.aim],['cycling','骑行',-72,161]);
  for (const [id,label,x,y] of [...labels,...entrances]) {
    const button=document.createElement('button');
    button.type='button';
    button.dataset.site=id;
    button.textContent=label;
    button.setAttribute('aria-label','前往'+(parks[id] || portals[id] || sites.get(id)).title);
    pins.push({button,x,y});
    button.onclick=()=>jump(id);
    dialog.querySelector('#atlas-labels').append(button);
  }
  function paint(next) {
    view=next;
    more.disabled=view.width===minWidth;
    less.disabled=reset.disabled=view.width===fullView.width;
    status.classList.remove('invalid');
    status.textContent=follow.checked?'选点后沿路步行，移动键或摇杆可中止':
      less.disabled ? instructions : '拖动地图，点楼栋、道路或桥面传送';
    for (const {button,x,y} of pins) {
      const [u,v]=mapPoint(view,x,y);
      button.hidden=u<0 || u>1 || v<0 || v>1;
      button.style.left=u*100+'%';
      button.style.top=v*100+'%';
    }
    maps.atlas(canvas,view,...visitor);
  }
  function relative(e) {
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  }
  more.onclick=()=>paint(frameMap(view,centre,centre,2));
  less.onclick=()=>paint(frameMap(view,centre,centre,.5));
  reset.onclick=()=>paint(fullView);
  wrap.addEventListener('wheel',e=>{
    e.preventDefault();
    const at=relative(e);
    const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?400:1);
    paint(frameMap(view,at,at,Math.exp(-delta*.0028)));
  },{passive:false});
  canvas.onkeydown=e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const by={ArrowLeft:[.67,.5],ArrowRight:[.33,.5],ArrowUp:[.5,.67],ArrowDown:[.5,.33]};
    if (Object.hasOwn(by,e.key)) paint(frameMap(view,centre,by[e.key]));
    else if (e.key==='+' || e.key==='=') more.click();
    else if (e.key==='-') less.click();
    else if (e.key==='Home') reset.click();
    else return;
    e.preventDefault();
  };
  function gesture() {
    const [a,b]=pointers.values();
    if (!b) return {at:a,span:1};
    return {at:[(a[0]+b[0])/2,(a[1]+b[1])/2],
      span:Math.max(.02,Math.hypot(b[0]-a[0],b[1]-a[1]))};
  }
  wrap.onpointerdown=e=>{
    if (e.button!==0 || e.target.closest('select')) return;
    dragged=pointers.size>0;
    pointers.set(e.pointerId,relative(e));
    anchor={...gesture(),view};
    (e.target.closest('button') || e.target).setPointerCapture(e.pointerId);
  };
  wrap.onpointermove=e=>{
    if (!pointers.has(e.pointerId)) return;
    const p=relative(e);
    if (!dragged && Math.hypot(p[0]-anchor.at[0],p[1]-anchor.at[1])*canvas.clientWidth<5) return;
    dragged=true;
    wrap.classList.add('dragging');
    pointers.set(e.pointerId,p);
    const next=gesture();
    paint(frameMap(anchor.view,anchor.at,next.at,next.span/anchor.span));
  };
  wrap.onpointerup=wrap.onpointercancel=wrap.onlostpointercapture=e=>{
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size) anchor={...gesture(),view};
    else wrap.classList.remove('dragging');
    if (dragged || e.type!=='pointerup' || e.pointerType!=='touch') return;
    // Some touch browsers omit the synthetic click right after a pinch.
    // Use the original, sub-pixel pointer location for narrow bridge decks.
    if (e.target===canvas) land(e);
    else e.target.closest('button')?.click();
  };
  // Keep keyboard clicks and suppress clicks following touch or a pan.
  wrap.addEventListener('click',e=>{
    if (e.detail && (dragged || e.pointerType==='touch' || e.sourceCapabilities?.firesTouchEvents)) e.stopPropagation();
  },true);
  function land(e) {
    const p=worldPoint(view,...relative(e));
    const target=destination(...p);
    if (target) jump(target);
    else {
      status.textContent='这里无法站立，请点楼栋、道路或空地';
      status.classList.add('invalid');
    }
  }
  canvas.onclick=land;
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if (e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dialog.close();
  });
  return {show(x,y,yaw) {
    pointers.clear();
    dragged=false;
    wrap.classList.remove('dragging');
    visitor=[x,y,yaw];
    paint(fullView);
  }};
}
