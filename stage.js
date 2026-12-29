// Stage displays and interaction, entirely local. No event logos, titles,
// audio or recordings are played in the reconstruction.
import * as THREE from './vendor/three/build/three.module.min.js';
import {at,local,facing} from './space.mjs';

export function aisleSeat(plan,p) {
  const hall=plan?.audience;
  if (!hall) return;
  const [x,t]=local(hall,p);
  let best,score=1.36;
  for (const row of hall.rows) {
    for (const side of [-1,1]) {
      const px=row.x+side*(row.count-1)*row.spacing/2;
      const d=Math.hypot(x-px,t-row.t);
      if (d>score || side*(x-px)<.225) continue;
      score=d;
      const point=at(hall,px,row.t);
      const aim=at(hall,0,hall.screen[1]);
      best={point,dir:[aim[0]-point[0],aim[1]-point[1]],
        caption:'坐到观众席',rise:row.z-planHeight(hall,t),pitch:Math.min(.5,Math.atan2(hall.screen[2]-1.07-row.z,Math.hypot(...aim.map((v,i)=>v-point[i]))))};
    }
  }
  return best;
}

function planHeight(hall,t) {
  return hall.planks.find(([a,b])=>t>=a&&t<b)?.[2] || 0;
}

function poster(title,mode,wide,isHall) {
  const c=document.createElement('canvas');
  const g=c.getContext('2d');
  const w=c.width=1536,h=c.height=wide?96:isHall?852:514;
  g.textBaseline='middle';
  g.textAlign='center';
  if (wide) {
    g.fillStyle='#170f12';g.fillRect(0,0,w,h);
    g.fillStyle='#feae65';
    g.font='600 72px system-ui';
    g.shadowColor='#eb3b0e';g.shadowBlur=13;
    g.fillText(title+'　 · 　'+(mode?'光影演示':'教学区漫游'),w/2,h*.45);
  } else {
    const gradient=g.createLinearGradient(0,0,w,h*.6);
    gradient.addColorStop(0,mode?'#331123':'#14263c');
    gradient.addColorStop(.57,mode?'#af3925':'#135c68');
    gradient.addColorStop(1,mode?'#e78c41':'#368380');
    g.fillStyle=gradient;g.fillRect(0,0,w,h);
    g.fillStyle=mode?'#ffdf95':'#a8e2db';
    g.beginPath();g.arc(w*.809,h*.339,h*.132,0,Math.PI*2);g.fill();
    for (let i=0;i<45;i++) {
      g.beginPath();
      g.strokeStyle=mode?'#ffc37691':'#a7efe383';
      g.lineWidth=i%6?1.9:4.1;
      g.moveTo(-10,h*(.54+i*.011));
      g.bezierCurveTo(.43*w,h*(.91+i*.01),.63*w,h*(.89-i*.015),w+10,h*(.44+i*.026));
      g.stroke();
    }
    g.textAlign='left';
    g.fillStyle='#ffebc3';g.font='500 37px system-ui';
    g.fillText('广外   /   大学城校区　　　　'+title,w*.084,h*.233);
    g.fillStyle='#fffaf0';g.font='700 105px system-ui';
    g.fillText(mode?'光落语心湖':'从校园出发',w*.078,h*.418);
    g.font='500 34px system-ui';
    g.fillText('虚拟舞台   /   灯光与屏幕演示',w*.084,h*.594);
  }
  const tex=new THREE.CanvasTexture(c);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function bloom() {
  const g=new THREE.ConeGeometry(1,1,16,1,true);
  g.translate(0,-.5,0);
  const m=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 uv0;void main(){float v=.093*pow(uv0.y,1.64);gl_FragColor=vec4(1.,.63,.21,v);}',
  });
  return new THREE.Mesh(g,m);
}

export function auditoriums(root,walk,wake) {
  const displays=new Map();
  for (const p of walk.storeys) {
    const a=p.audience;
    if (!a) continue;
    const big=p.id==='hall';
    const parent=new THREE.Group();
    parent.name=p.title+' · 舞台演示';
    parent.position.set(a.point[0],p.base+.08,-a.point[1]);
    parent.rotation.y=facing(a.forward);
    root.add(parent);
    const materials=[],lights=new THREE.Group();
    parent.add(lights);
    function screen([x,t,y,w,h],wide=false) {
      const mat=new THREE.MeshBasicMaterial({map:poster(p.title,false,wide,big)});
      const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
      m.position.set(x,y,-t);
      parent.add(m);
      materials.push([mat,mat.map,poster(p.title,true,wide,big)]);
    }
    screen(a.screen);
    screen(a.banner,true);
    if (big) for(const s of [-1,1]) screen([13.216*s,a.lip-.253,6.53,4.51,2.658]);
    const span=big?9.5:7.20;
    const h=a.banner[2]-1.31;
    const lamp=new THREE.MeshBasicMaterial({color:0xffcd78});
    const beam=bloom();
    for (let i=-4;i<=4;i++) {
      const x=i*span/4;
      const t=a.lip+.74;
      const source=new THREE.Mesh(new THREE.BoxGeometry(.394,.321,.059),lamp);
      source.position.set(x,h,-t);
      lights.add(source);
      const cone=beam.clone();
      cone.position.set(x,h,-t);
      cone.rotation.z=-i*.041;
      cone.scale.set(1.004,h-a.rise,1.004);
      lights.add(cone);
      const circle=new THREE.Mesh(new THREE.CircleGeometry(1,22),
        new THREE.MeshBasicMaterial({color:0xfbc474,transparent:true,
          opacity:.227,blending:THREE.AdditiveBlending,depthWrite:false}));
      circle.rotation.x=-Math.PI/2;
      circle.position.set(x-Math.sin(i*.041)*(h-a.rise),a.rise+.018,-t);
      lights.add(circle);
    }
    lights.visible=false;
    displays.set(p.id,{lights,materials});
  }
  return (plan,level,position)=>{
    if (!plan?.audience || level>1) return;
    const hall=plan.audience;
    const [x,t]=local(hall,position);
    if (Math.abs(x)>hall.width/2+.14 || t< -1.4 || t>hall.depth) return;
    const {lights,materials}=displays.get(plan.id);
    return {title:lights.visible?'还原舞台灯光':'点亮舞台',run:()=>{
      lights.visible=!lights.visible;
      for(const [mat,original,on] of materials) mat.map=lights.visible?on:original;
      wake();
    }};
  };
}
