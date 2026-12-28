// Both maps share one north-up drawing and one metres-to-pixels transform.
export const fullView = {left:-278,top:397,width:646};
export const mapPoint = (view,x,y) => [(x-view.left)/view.width,(view.top-y)/view.width];
export const worldPoint = (view,u,v) => [view.left+u*view.width,view.top-v*view.width];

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
  return {map,unit,east,north};
}

export function makeMinimap(canvas,features,walk) {
  const {map,unit,east,north}=basemap(features,walk);
  function draw(target,view,x,y,yaw,full) {
    const ctx=target.getContext('2d');
    const {left,top,width}=view;
    const size=target.width;
    const point=(u,v)=>mapPoint(view,u,v).map(n=>n*size);
    ctx.fillStyle='#f6f7ef';
    ctx.fillRect(0,0,size,size);
    ctx.drawImage(map,(left-east)*unit,(north-top)*unit,width*unit,width*unit,0,0,size,size);
    for (const door of walk.doors) {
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
    paint(x,y,yaw) { draw(canvas,{left:x-82.5,top:y+82.5,width:165},x,y,yaw,false); },
    atlas(target,x,y,yaw) { draw(target,fullView,x,y,yaw,true); },
  };
}

// Labels are buttons so the same destinations work by touch and keyboard.
// Labels are editorial positions. Only the landing points use walk geometry.
const labels=[
  ['A','A',29,-152],['B','B',-33,-85],['C','C',-83,-40],['D','D',-140,20],
  ['teaching','E–G',28,-19],['library','图书馆',-126,126],
  ['lab','实验楼',174,65],['art','艺术楼',24,303],
  ['hall','大会堂',-93,268],['b8','B8',79,203],
];
export function makeAtlas(dialog,maps,sites,viewpoints,destination,jump) {
  const canvas=dialog.querySelector('#atlas');
  const status=dialog.querySelector('#travel-status');
  for (const [id,{title}] of Object.entries(viewpoints)) {
    const b=document.createElement('button');
    b.type='button';
    b.textContent=title;
    b.dataset.view=id;
    b.onclick=()=>jump(id);
    dialog.querySelector('#viewpoints').append(b);
  }
  for (const [id,label,x,y] of labels) {
    const button=document.createElement('button');
    button.type='button';
    button.dataset.site=id;
    button.textContent=label;
    button.setAttribute('aria-label','传送到'+sites.get(id).title);
    const [u,v]=mapPoint(fullView,x,y);
    button.style.left=u*100+'%';
    button.style.top=v*100+'%';
    button.onclick=()=>jump(id);
    dialog.querySelector('#atlas-labels').append(button);
  }
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect();
    const p=worldPoint(fullView,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    const target=destination(...p);
    if (target) jump(target);
    else {
      status.textContent='这里无法站立，请点楼栋、道路或空地';
      status.classList.add('invalid');
    }
  };
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if (e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dialog.close();
  });
  return {show(x,y,yaw) {
    status.classList.remove('invalid');
    status.textContent='点楼栋到入口，点道路或空地直接前往';
    maps.atlas(canvas,x,y,yaw);
  }};
}
