import {at, rect, containsFrame, useAt, outlineAt, distance, venueStops} from './space.mjs';

const $=s=>document.querySelector(s);
const colors={stair:'#b36531',room:'#32705e',lift:'#445f98',venue:'#983e46'};
// Site of each published room reference. Links are visited only on request.
const sources={
  91809:'1002/91809',49732:'1002/49732',90780:'1002/90780',92366:'1003/92366',
  944533:'1003/944533',82551:'1002/82551',1859:'1003/1859',79421:'1003/79421',
  92091:'1002/92091',zcc4141:'1051/4141',zcc7313:'1049/7313',
};
function source(ref) {
  if (ref==='southIndex') return 'https://lib.gdufs.edu.cn/gybg/lczy.htm';
  if (!Object.hasOwn(sources,ref)) return;
  return 'https://'+(ref.startsWith('zcc')?'zcc':'news')+'.gdufs.edu.cn/info/'+sources[ref]+'.htm';
}
const button=(name,run)=>{
  const item=document.createElement('button');
  item.type='button';
  item.textContent=name;
  item.onclick=run;
  return item;
};

export function floorGuide(walk,features,events) {
  const dialog=$('#floors'), tabs=$('#floor-tabs'), list=$('#floor-stops');
  const select=$('#floor-site'), canvas=$('#floor-diagram');
  const g=canvas.getContext('2d');
  const W=canvas.width,H=canvas.height;
  let plan,n,player,goals=[];
  for (const p of walk.storeys) select.add(new Option(p.title,p.id));
  select.onchange=()=>{
    plan=walk.storeys.find(s=>s.id===select.value);
    n=1;
    refresh();
  };

  function arrive(goal) {
    const ok=events.arrive(plan,n,goal);
    if (ok) dialog.close();
    else $('#floor-tip').textContent=$('#walk-floor').checked?
      '暂时找不到连续路线。请先开门或走到楼梯平台。':'落脚点被占用，请改选另一扇门或楼梯。';
  }
  function refresh() {
    const f=features.find(f=>f.id===plan.id);
    const xs=f.outer.map(p=>p[0]), ys=f.outer.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.max(...ys);
    const scale=Math.min((W-97)/(Math.max(...xs)-left),(H-122)/(top-Math.min(...ys)));
    const midX=(left+Math.max(...xs))*.5,midY=(top+Math.min(...ys))*.5;
    const pixel=([x,y])=>[W*.5+(x-midX)*scale,H*.5-(y-midY)*scale];
    select.value=plan.id;
    tabs.replaceChildren();
    list.replaceChildren();
    list.scrollTop=0;
    goals=[];
    for (let k=1;k<=plan.count;k++) {
      const key=button(k+'F',()=>{n=k;refresh();});
      key.dataset.level=k;
      key.setAttribute('aria-pressed',String(k===n));
      tabs.append(key);
    }
    g.clearRect(0,0,W,H);
    g.lineWidth=1;
    g.strokeStyle='#e8eee8';
    g.beginPath();
    for (let i=0;i<W;i+=34) {g.moveTo(i,0);g.lineTo(i,H);}
    for (let j=0;j<H;j+=34) {g.moveTo(0,j);g.lineTo(W,j);}
    g.stroke();
    g.font='bold 26px system-ui, sans-serif';
    g.textAlign='left';
    g.fillStyle='#244c42';
    g.fillText(n+'F   '+plan.labels[n-1],26,41);
    g.fillText('↑ N',W-81,41);
    const path=ring=>{
      ring.forEach((p,i)=>i?g.lineTo(...pixel(p)):g.moveTo(...pixel(p)));
      g.closePath();
    };
    g.beginPath();
    path(outlineAt(f,plan,n));
    for (const ring of f.holes) path(ring);
    for (const {ring,id} of walk.inferredCourts) if(id===f.id) path(ring);
    if (n>1) for (const o of plan.wells) path(rect(o,0,o.depth*.5,o.width,o.depth));
    g.fillStyle='#e6e0cd';g.fill('evenodd');
    g.strokeStyle='#9c9c86';g.lineWidth=3;g.stroke();
    function stop(o,type,title,num) {
      const center=pixel(at(o,0,o.depth*.5));
      const goal={o,type,title,center};
      goals.push(goal);
      g.beginPath();
      path(rect(o,0,o.depth/2,o.width,o.depth));
      g.fillStyle=colors[type]+'99';g.fill();
      g.strokeStyle=colors[type];g.lineWidth=1.8;g.stroke();
      const b=button(title,()=>arrive(goal));
      b.dataset.dest=o.key;
      const marker=document.createElement('b');
      marker.style.background=colors[type];
      marker.textContent=num;
      b.prepend(marker);
      b.onmouseenter=b.onfocus=()=>paint(num);
      b.onmouseleave=b.onblur=()=>paint();
      const use=type==='room'?useAt(o,n):null;
      const link=use?.ref && source(use.ref);
      if (link) {
        const row=document.createElement('div');
        const a=document.createElement('a');
        a.textContent='↗';
        a.title='查阅校方记录 · '+use.title;
        a.setAttribute('aria-label',a.title);
        a.href=link;
        a.target='_blank';
        a.rel='noopener noreferrer';
        row.append(b,a);
        list.append(row);
      } else list.append(b);
      Object.assign(goal,{b,num});
    }
    if (n===1) venueStops(plan).forEach((o,i)=>stop(o,'venue',o.label,i===0?'席':'台'));
    plan.cores.forEach((c,i)=>stop(c,'stair',c.name+'楼梯','S'+(i+1)));
    plan.lifts.forEach((c,i)=>stop(c,'lift',c.name,'L'+(i+1)));
    plan.rooms.filter(o=>useAt(o,n)).forEach((o,i)=>{
      const use=useAt(o,n);
      stop(o,'room',use.title+(use.ref?'  ·  有记录':''),String(i+1));
    });
    const saved=g.getImageData(0,0,W,H);
    function paint(hot) {
      g.putImageData(saved,0,0);
      for (const goal of goals) {
        const {center:[x,y],num,type,b}=goal;
        b.classList.toggle('hot',hot===num);
        g.beginPath();
        g.arc(x,y,hot===num?25:19,0,Math.PI*2);
        g.fillStyle=hot===num?'#1a3530':colors[type];
        g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();
        g.font='700 20px system-ui';
        g.textAlign='center';
        g.fillStyle='#fff';
        g.fillText(num,x,y+7);
      }
      if (player.level===n && player.id===plan.id) {
        const [x,y]=pixel(player.pos);
        g.beginPath();g.arc(x,y,10,0,Math.PI*2);
        g.fillStyle='#de4853';g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
      }
    }
    paint();
    function pick(e) {
      const bounds=canvas.getBoundingClientRect();
      const pixelXY=[(e.clientX-bounds.left)*W/bounds.width,(e.clientY-bounds.top)*H/bounds.height];
      const [x,y]=pixelXY;
      const point=[midX+(x-W/2)/scale,midY-(y-H/2)/scale];
      return goals.find(q=>containsFrame(q.o,point)) ||
        goals.filter(q=>distance(q.center,pixelXY)<29)
          .sort((p,q)=>distance(p.center,pixelXY)-distance(q.center,pixelXY))[0];
    }
    canvas.onclick=e=>{const goal=pick(e);if(goal) arrive(goal);};
    canvas.onpointermove=e=>{
      const goal=pick(e);
      canvas.style.cursor=goal?'pointer':'default';
      paint(goal?.num);
    };
    canvas.onpointerleave=()=>paint();
    $('#floor-tip').textContent=plan.evidence+' · 选色块或列表前往，↗ 查看出处。房间位置、楼梯和通行路线均为示意。';
  }
  function show(p,level,id,pos) {
    $('#walk-floor').checked=false;
    plan=p;
    n=Math.min(level,p.count);
    player={level,id,pos};
    refresh();
    events.open(dialog);
  }

  function lift(p,car,from) {
    $('#car-name').textContent=car.name+' · '+from+'F';
    const panel=$('#car-keys');
    panel.replaceChildren();
    for (let i=p.count;i>=1;i--) {
      const b=button(i+'F   '+p.labels[i-1],()=>{
        $('#lift-dialog').close();
        events.ride(p,car,i);
      });
      b.disabled=i===from;
      b.dataset.level=i;
      panel.append(b);
    }
    events.open($('#lift-dialog'));
  }
  return {show,lift};
}
