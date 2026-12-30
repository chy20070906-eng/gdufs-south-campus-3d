import {at,rect,containsFrame,outlineAt,distance} from './space.mjs';
import {source,floorStops,findStops,stopDetails,frameFloor} from './roomindex.mjs';

const $=s=>document.querySelector(s);
const colors={stair:'#b36531',room:'#32705e',lift:'#445f98',venue:'#983e46'};
const button=(name,run)=>{
  const item=document.createElement('button');
  item.type='button';
  item.textContent=name;
  item.onclick=run;
  return item;
};
const centre=[.5,.5],full={zoom:1,center:centre};
const mid=o=>at(o,0,o.depth*.5);

export function floorGuide(walk,features,events) {
  const dialog=$('#floors'), tabs=$('#floor-tabs'), list=$('#floor-stops');
  const select=$('#floor-site'), canvas=$('#floor-diagram'), find=$('#floor-find');
  const g=canvas.getContext('2d'), W=canvas.width,H=canvas.height;
  const all=walk.storeys.flatMap(plan=>Array.from({length:plan.count},(_,i)=>floorStops(plan,i+1)).flat());
  const rows=new Map();
  let plan,n,player,goals=[],matches=[],focused,hot;
  let view=full,project,unproject,site;
  for (const p of walk.storeys) select.add(new Option(p.title,p.id));
  select.onchange=()=>refresh(walk.storeys.find(s=>s.id===select.value),1);
  function arrive(goal) {
    if(events.arrive(goal.plan,goal.n,goal)) dialog.close();
    else $('#floor-tip').textContent=$('#walk-floor').checked?
      '暂时找不到连续路线。请先开门或走到楼梯平台。':'落脚点被占用，请改选另一扇门或楼梯。';
  }

  // Result rows refer to specific plan + level + object triples. Identical
  // room codes in the two building groups never resolve to a shared door.
  function item(goal,search=false) {
    const {o,title,type,num,use}=goal;
    const b=button('',()=>arrive(goal));
    b.dataset.dest=o.key;
    b.dataset.site=goal.plan.id;
    b.dataset.floor=goal.n;
    rows.set(goal,b);
    const marker=document.createElement('b');
    marker.style.background=colors[type];
    marker.textContent=num;
    const text=document.createElement('span');
    text.className='stop-title';
    if(search) {
      const loc=document.createElement('small');
      loc.className='match-site';
      loc.textContent=goal.plan.title+'　'+goal.n+'F';
      text.append(loc);
    }
    text.append(title);
    const meta=stopDetails(goal);
    if(meta) {
      const note=document.createElement('small');
      note.textContent=meta;
      text.append(note);
    }
    b.append(marker,text);
    b.onmouseenter=b.onfocus=()=>{
      if(search && focused!==goal) reveal(goal);
      highlight(goal);
    };
    b.onmouseleave=b.onblur=()=>highlight(focused);
    if (!use?.ref) return list.append(b);
    const row=document.createElement('div');
    row.append(b);
    const refs=[use.ref,use.also].map(source).filter(Boolean);
    const links=document.createElement('span');
    links.className='stop-links';
    for(const ref of refs) {
      const a=document.createElement('a');
      a.textContent='↗';
      a.title=ref.name+' · '+title;
      a.setAttribute('aria-label',a.title);
      a.href=ref.url;
      a.target='_blank';
      a.rel='noopener noreferrer';
      links.append(a);
    }
    row.append(links);
    list.append(row);
  }
  function setPlan(next,level) {
    plan=next;n=level;
    goals=all.filter(q=>q.plan===plan && q.n===n);
    site=features.find(f=>f.id===plan.id);
    const xs=site.outer.map(p=>p[0]),ys=site.outer.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.max(...ys);
    const scale=Math.min((W-97)/(Math.max(...xs)-left),(H-91)/(top-Math.min(...ys)));
    const mx=(left+Math.max(...xs))*.5,my=(top+Math.min(...ys))*.5;
    project=([x,y])=>[.5+(x-mx)*scale/W,.5-(y-my)*scale/H];
    unproject=([u,v])=>[mx+(u-.5)*W/scale,my-(v-.5)*H/scale];
    select.value=plan.id;
    tabs.replaceChildren();
    for(let k=1;k<=plan.count;k++) {
      const key=button(k+'F',()=>refresh(plan,k));
      key.dataset.level=k;
      key.setAttribute('aria-pressed',String(k===n));
      tabs.append(key);
    }
    $('#floor-caption').textContent=n+'F · '+plan.labels[n-1];
    $('#floor-tip').textContent=plan.evidence+'。点色块或列表前往，↗ 查出处。面积和容量取自资料，位置、座位与通行均为示意。';
    view=full;
  }
  function reveal(goal) {
    focused=goal;
    if(plan!==goal.plan||n!==goal.n) setPlan(goal.plan,goal.n);
    const zoom=goal.o.straight?5:goals.length>15?2.69:1.68;
    view=frameFloor(full,project(mid(goal.o)),centre,zoom);
    highlight(goal);
  }
  function refresh(next,level,search=false) {
    if(!search) find.value='';
    const searching=!!find.value.trim();
    list.replaceChildren();rows.clear();list.scrollTop=0;
    hot=focused=undefined;
    setPlan(next,level);
    matches=searching?findStops(all,find.value):goals;
    $('#floor-count').textContent=searching?matches.length+' 个结果':goals.length+' 个地点';
    for(const goal of matches) item(goal,searching);
    if (searching && matches.length) return reveal(matches[0]);
    if (!matches.length) {
      const note=document.createElement('p');
      note.textContent='没有找到该房间。试试 E508、C201 或「机房」。';
      const clear=button('清空搜索',()=>{refresh(plan,n);find.focus();});
      list.append(note,clear);
    }
    paint();
  }
  find.oninput=()=>refresh(plan,n,true);
  find.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape' && find.value) {
      e.preventDefault();
      refresh(plan,n);
    }
    if(!matches.length || !find.value.trim()) return;
    if(e.key==='Enter' && focused) {
      e.preventDefault();
      arrive(focused);
    } else if(e.key==='ArrowDown'||e.key==='ArrowUp') {
      e.preventDefault();
      const index=(matches.indexOf(focused)+(e.key==='ArrowUp'?-1:1)+matches.length)%matches.length;
      reveal(matches[index]);
      rows.get(focused)?.scrollIntoView({block:'nearest'});
    }
  };
  const pixel=p=>project(p).map((k,i)=>((k-view.center[i])*view.zoom+.5)*(i?H:W));
  function pick(uv) {
    const point=unproject(uv.map((a,i)=>view.center[i]+(a-.5)/view.zoom));
    const p=[uv[0]*W,uv[1]*H];
    return goals.find(q=>containsFrame(q.o,point)) ||
      goals.filter(q=>distance(pixel(mid(q.o)),p)<27)
        .sort((a,b)=>distance(pixel(mid(a.o)),p)-distance(pixel(mid(b.o)),p))[0];
  }
  function highlight(goal) {
    rows.get(hot)?.classList.remove('hot');
    hot=goal;
    rows.get(hot)?.classList.add('hot');
    paint();
  }
  function paint() {
    g.clearRect(0,0,W,H);
    g.lineWidth=1;g.strokeStyle='#e2eae5';
    g.beginPath();
    for(let i=0;i<W;i+=34){g.moveTo(i,0);g.lineTo(i,H);}
    for(let i=0;i<H;i+=34){g.moveTo(0,i);g.lineTo(W,i);}
    g.stroke();
    const path=ring=>{
      ring.forEach((p,i)=>i?g.lineTo(...pixel(p)):g.moveTo(...pixel(p)));
      g.closePath();
    };
    g.beginPath();path(outlineAt(site,plan,n));
    for (const ring of site.holes) path(ring);
    for (const {ring,id} of walk.inferredCourts) if(id===site.id) path(ring);
    if (n>1) for (const o of plan.wells) {
      if (n>=(o.first??2)&&n<=(o.last??plan.count))path(rect(o,0,o.depth*.5,o.width,o.depth));
    }
    g.fillStyle='#eae3d0';g.fill('evenodd');
    g.strokeStyle='#9c9c86';g.lineWidth=3;g.stroke();
    if(plan.gallery && n>1) {
      const floor=plan.gallery.floors.find(f=>f.n===n);
      g.beginPath();
      for(const ring of floor.decks)path(ring);
      g.fillStyle='#c1d5df';g.fill();
      const gate=plan.gallery.gate;
      g.beginPath();
      for (const k of [-1,1]) {
        const p=pixel(at(plan.gallery.frame,0,gate.at+k*gate.width*.5));
        if(k===-1)g.moveTo(...p);else g.lineTo(...p);
      }
      g.strokeStyle='#066772';g.lineWidth=7;g.stroke();
    }
    for (const goal of goals) {
      const {o,type}=goal;
      g.beginPath();path(rect(o,0,o.depth/2,o.width,o.depth));
      g.fillStyle=hot===goal?'#95caab':colors[type]+'78';g.fill();
      g.strokeStyle=colors[type];g.lineWidth=hot===goal?5:2;g.stroke();
      if (type==='room') {
        const [a,b]=pixel(at(o,o.door,0));
        g.fillStyle='#fff';g.beginPath();g.arc(a,b,5,0,Math.PI*2);g.fill();
        g.strokeStyle=colors[type];g.lineWidth=2;g.stroke();
      }
    }
    const dense=goals.length>15 && view.zoom<1.4;
    // Render the focused pin last so adjacent rooms never obscure it.
    for (const goal of [...goals.filter(o=>o!==hot),...(goals.includes(hot)?[hot]:[])]) {
      const {o,num,type}=goal;
      const [x,y]=pixel(mid(o));
      const active=hot===goal;
      const radius=active?29:dense?14:21;
      g.beginPath();
      g.arc(x,y,radius,0,Math.PI*2);
      g.fillStyle=active?'#123431':colors[type];g.fill();
      g.strokeStyle=active?'#ffce70':'#fff';g.lineWidth=active?6:2.3;g.stroke();
      g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
      g.font='700 '+Math.floor(radius*1.078)+'px system-ui';
      g.fillText(num,x,y,radius*1.749);
      const [label]=goal.title.split(' · ');
      if (active || (view.zoom>2.36 && goal.use?.ref && label.length<8)) {
        g.font='650 23px system-ui';
        const len=Math.min(338,g.measureText(label).width+22);
        const cx=Math.max(len/2+6,Math.min(W-len/2-6,x));
        const cy=y-(radius+27)*(y>74?1:-1);
        if (x>0 && x<W && y>0 && y<H) {
          g.fillStyle=active?'#123431':'#f7fffb';g.fillRect(cx-len/2,cy-18,len,36);
          g.fillStyle=active?'#fffaf0':'#22433b';g.fillText(label,cx,cy,len-12);
        }
      }
    }
    if (player.level===n && player.id===plan.id) {
      const [x,y]=pixel(player.pos);
      g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.fillStyle='#db4856';g.fill();
      g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
    }
    g.textAlign='right';g.font='bold 26px system-ui';g.fillStyle='#244c42';
    g.fillText('↑ N',W-25,34);
    $('#floor-plus').disabled=view.zoom>=6;
    $('#floor-minus').disabled=$('#floor-full').disabled=view.zoom<=1;
    canvas.dataset.zoom=view.zoom.toFixed(2);
  }
  const pointers=new Map();
  const rel=e=>{
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  };
  function gesture() {
    const [a,b]=pointers.values();
    if(!b)return {uv:a,span:0};
    const uv=a.map((v,i)=>(v+b[i])*.5);
    return {uv,span:Math.max(.05,Math.hypot(a[0]-b[0],(a[1]-b[1])*H/W))};
  }
  const adjust=(from,to=from,scale=1)=>{
    view=frameFloor(view,from,to,scale);
    paint();
  };
  let dragged,down;
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,rel(e));
    down=[e.clientX,e.clientY];
    dragged=pointers.size>1;
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId)){
      const goal=pick(rel(e));
      canvas.style.cursor=goal?'pointer':view.zoom>1?'grab':'default';
      if((goal||focused)!==hot)highlight(goal||focused);
      return;
    }
    if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)dragged=true;
    const before=gesture();
    pointers.set(e.pointerId,rel(e));
    const after=gesture();
    if(dragged) adjust(before.uv,after.uv,before.span?after.span/before.span:1);
  };
  canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)||dragged)return;
    const goal=pick(rel(e));
    if(goal)arrive(goal);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.onpointerleave=()=>highlight(focused);
  canvas.onwheel=e=>{
    e.preventDefault();adjust(rel(e),rel(e),Math.exp(-e.deltaY*.00181));
  };
  canvas.onkeydown=e=>{
    const move={ArrowLeft:[.63,.5],ArrowRight:[.37,.5],ArrowUp:[.5,.63],ArrowDown:[.5,.37]}[e.key];
    if(move){e.preventDefault();adjust(centre,move);}
  };
  $('#floor-plus').onclick=()=>adjust(centre,centre,1.68);
  $('#floor-minus').onclick=()=>adjust(centre,centre,1/1.68);
  $('#floor-full').onclick=()=>{view=full;paint();};

  function show(p,level,id,pos) {
    $('#walk-floor').checked=false;
    player={level,id,pos};
    pointers.clear();
    refresh(p,Math.min(level,p.count));
    events.open(dialog);
    dialog.scrollTop=0;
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
