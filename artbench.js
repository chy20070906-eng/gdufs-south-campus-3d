import * as THREE from './vendor/three/build/three.module.min.js';
import {contours,glazes,dyes,motifNames,original,craft,recycle,exerciseGLB} from './crafts.js';

const clamp=(value,a,b)=>Math.min(b,Math.max(a,value));
const ranges=[
  ['足径',.05,.14],['腹径',.055,.215],['肩径',.036,.215],
  ['口径',.026,.215],['器高',.132,.448],
];
const $=id=>document.getElementById('craft'+(id?'-'+id:''));
const round=value=>Number(value.toFixed(3));
const cm=v=>Number((v*100).toFixed(1))+' cm';
const key=k=>k==='clay'?'陶艺':'皮雕';

function button(row,label,click) {
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.onclick=click;
  row.append(b);
  return b;
}
function select(row,i) {
  [...row.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
}

// Small independent preview. Allocate once, on the first studio visit. Only
// render after camera or object changes. It never captures the walking view.
function preview(canvas) {
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(29,1,.01,12);
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const light=(color,power,x,y,z)=>{
    const d=new THREE.DirectionalLight(color,power);
    d.position.set(x,y,z);scene.add(d);
  };
  light(0xfff6e4,2.175,-3,5,4);
  light(0xe5f6ff,1.744,2,4,-2);
  light(0xfffbf3,.55,3,1,2);
  scene.add(new THREE.HemisphereLight(0xf1fcff,0xffe8d2,1.324));
  const studio=document.createElement('canvas');
  studio.width=512;studio.height=256;
  const g=studio.getContext('2d');
  g.fillStyle='#484848';g.fillRect(0,0,512,256);
  for (const x of [41,248,417]) {
    g.fillStyle='#ffffff';g.fillRect(x,34,43,96);
    g.fillStyle='#333333';g.fillRect(x+13,34,2,96);
  }
  const env=new THREE.CanvasTexture(studio);
  env.colorSpace=THREE.SRGBColorSpace;
  env.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=env;
  scene.environmentIntensity=.656;
  const surface=document.createElement('canvas');
  surface.width=surface.height=128;
  const ctx=surface.getContext('2d'),shade=ctx.createRadialGradient(64,64,1,64,64,64);
  shade.addColorStop(0,'#342518a8');shade.addColorStop(.511,'#34251856');shade.addColorStop(1,'#34251800');
  ctx.fillStyle=shade;ctx.fillRect(0,0,128,128);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(surface),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.001;scene.add(shadow);
  let obj,yaw=0,pitch=0,mode='clay',target=0;
  const ray=new THREE.Raycaster();
  function paint() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||!obj)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const dist=(mode==='clay'?1.257:1.197)/Math.min(1,camera.aspect);
    const a=dist*Math.cos(pitch);
    camera.position.set(a*Math.sin(yaw),dist*Math.sin(pitch)+target,a*Math.cos(yaw));
    camera.lookAt(0,target,0);
    renderer.render(scene,camera);
  }
  new ResizeObserver(paint).observe(canvas);
  return {
    replace(m,data) {
      recycle(obj);
      mode=m;
      obj=craft(m,data);
      scene.add(obj);
      target=m==='clay'?data.shape[4]*.47:.013;
      shadow.scale.setScalar(m==='clay'?data.shape[0]*4.63:.647);
      paint();
    },
    drop(){recycle(obj);obj=null;},
    home(m){yaw=0;pitch=m==='clay'?.339:1.289;paint();},
    spin(dx,dy){yaw-=dx;pitch=clamp(pitch+dy,.065,Math.PI*.499);paint();},
    hit(x,y) {
      const box=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(x-box.left)/box.width-1,y:1-2*(y-box.top)/box.height},camera);
      return ray.intersectObject(obj,false).find(h=>h.face.normal.y>.96)?.uv;
    },
    export:data=>exerciseGLB(obj,data),
  };
}

// State is local to one visit. Rebuild both table and gallery on save. A
// room can be evicted and recreated without losing the current exercises.
export function makeStudio(openDialog,notify) {
  const dialog=$(''),canvas=$('canvas'),shape=$('shape'),colors=$('colors'),info=$('info');
  const works=new Map();
  const mounts=new Set();
  let mode,model,modeled,camera,stamp,move,undo,inputs,presets,showIndex;

  function install(group,art,o) {
    const gallery=art==='exhibition';
    if(!gallery && art!=='clay' && art!=='leather')return;
    const l=-o.width/2,m=o.depth/2;
    const objects=new Map();
    function refresh(kind) {
      if(!gallery && art!==kind)return;
      recycle(objects.get(kind));
      const piece=craft(kind,works.get(kind)||original(kind));
      objects.set(kind,piece);
      if (gallery) {
        const clay=kind==='clay';
        piece.position.set(l+.68,clay?1.148:1.322,-m+(clay?.925:-.925));
        if(!clay)piece.rotation.set(0,Math.PI/2,-1.218,'ZXY');
      } else if(kind==='clay'){
        piece.position.set(l+3.337,.593,-m);
      } else {
        piece.position.set(l+3.397,.769,-m);
        piece.rotation.y=-Math.PI/2;
      }
      group.add(piece);
    }
    mounts.add(refresh);
    refresh('clay');refresh('leather');
    return ()=>{
      mounts.delete(refresh);
      for (const piece of objects.values())recycle(piece);
    };
  }
  function show() {
    if (!dialog.open)return;
    const clay=mode==='clay',palette=clay?glazes:dyes;
    select(colors,model.tint);
    if(clay) {
      inputs.forEach(([input,value],i)=>{
        input.value=Math.round(model.shape[i]*1000);
        value.value=cm(model.shape[i]*(i===4?1:2));
        input.setAttribute('aria-valuetext',value.value);
      });
      const index=contours.findIndex(([,p])=>p.every((v,i)=>model.shape[i]===v));
      select(presets,index);
      info.textContent=palette[model.tint][0]+'釉   ·   '+(index<0?'自选器形':contours[index][0]);
    } else {
      select(presets,stamp);
      undo.disabled=!model.stamps.length;
      info.textContent=palette[model.tint][0]+'   ·   '+motifNames[stamp]+'   ·   印记 '+model.stamps.length+' / 32';
    }
    // Coalesce fast touch and keyboard input before allocating a texture.
    if(!modeled)modeled=requestAnimationFrame(()=>{
      modeled=0;
      if(dialog.open)camera.replace(mode,model);
    });
  }
  function add(u,v) {
    if(model.stamps.length>=32) {
      info.textContent='已放满 32 个印记，撤销一个可继续。';return;
    }
    model.stamps.push([stamp,round(clamp(u,.2,.8)),round(clamp(v,.2,.8))]);
    show();
  }
  function controls() {
    shape.replaceChildren();colors.replaceChildren();
    const clay=mode==='clay';
    presets=document.createElement('div');
    shape.append(presets);
    if(clay) {
      contours.forEach(([label,a])=>button(presets,label,()=>{model.shape=a.slice();show();}));
      inputs=ranges.map(([caption,min,max],i)=>{
        const label=document.createElement('label'),input=document.createElement('input'),
          name=document.createElement('span'),value=document.createElement('output');
        name.textContent=caption;
        input.type='range'; input.setAttribute('aria-label',caption);
        input.min=Math.round(min*1000);input.max=Math.round(max*1000);input.step=1;
        input.oninput=()=>{model.shape[i]=input.valueAsNumber/1000;show();};
        label.append(name,input,value);shape.append(label);return [input,value];
      });
    } else {
      motifNames.forEach((name,i)=>button(presets,name,()=>{stamp=i;show();}));
      const row=document.createElement('div');
      shape.append(row);
      button(row,'落印',()=>{
        const places=[[.5,.49],[.25,.67],[.75,.67],[.5,.77],[.25,.27],[.75,.27],[.5,.22]];
        add(...places[showIndex++%places.length]);
      });
      undo=button(row,'撤销一枚',()=>{model.stamps.pop();show();});
      button(row,'清空',()=>{model.stamps=[];showIndex=0;show();});
    }
    for(const [index,[name,c]] of (clay?glazes:dyes).entries()) {
      const swatch=document.createElement('i');
      swatch.style.setProperty('--swatch',c);
      const b=button(colors,name,()=>{model.tint=index;show();});
      b.prepend(swatch);
    }
  }


  function edit(m) {
    if(dialog.open)return;
    mode=m;
    const clay=m==='clay';
    model=structuredClone(works.get(mode)||original(mode));
    stamp=showIndex=0;
    dialog.dataset.kind=m;
    $('title').textContent=clay?'陶艺工作室  /  拉坯与上釉':'皮雕工作室  /  压印与染色';
    $('guide').textContent=clay?'拖动或按方向键旋转 · 调节器形与釉色':'轻点皮面落印 · 拖动或按方向键旋转';
    $('export').title='保存带颜色的 GLB 三维作品';
    if(!camera)camera=preview(canvas);
    camera.home(m);
    controls();
    openDialog(dialog);
    dialog.scrollTop=0;
    show();
  }
  canvas.onpointerdown=e=>{
    if(move || e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    move={id:e.pointerId,x:e.clientX,y:e.clientY,path:0};
  };
  canvas.onpointermove=e=>{
    if(move?.id!==e.pointerId)return;
    const dx=e.clientX-move.x,dy=e.clientY-move.y;
    move.path+=Math.hypot(dx,dy);
    move.x=e.clientX;move.y=e.clientY;
    if(move.path>4)camera.spin(dx*.012,dy*.01);
  };
  canvas.onpointerup=e=>{
    if(move?.id!==e.pointerId)return;
    if(move.path<=4 && mode==='leather') {
      const uv=camera.hit(e.clientX,e.clientY);
      if(uv)add(uv.x,uv.y);
    }
    move=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=()=>{move=null;};
  canvas.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      camera.spin(({ArrowLeft:-.195,ArrowRight:.195})[e.key]||0,
        ({ArrowUp:.14,ArrowDown:-.14})[e.key]||0);
    }
  };
  $('home').onclick=()=>camera.home(mode);
  $('reset').onclick=()=>{model=original(mode);stamp=showIndex=0;show();};
  $('save').onclick=()=>{
    works.set(mode,model);
    for(const update of mounts)update(mode);
    dialog.close();
    notify();
  };
  $('export').onclick=()=>{
    if(modeled) {
      cancelAnimationFrame(modeled);modeled=0;camera.replace(mode,model);
    }
    const glb=camera.export({kind:mode,...model});
    const url=URL.createObjectURL(new Blob([glb],{type:'model/gltf-binary'}));
    const anchor=document.createElement('a');
    anchor.download='德馨楼-'+key(mode)+'习作.glb';
    anchor.href=url;anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  dialog.addEventListener('close',()=>{
    move=null;
    if(modeled)cancelAnimationFrame(modeled);
    modeled=0;
    camera?.drop();
  });
  return {install,edit,saved:m=>works.has(m)};
}
