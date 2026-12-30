// Small personal objects for the workshop and the display plinths. Sizes
// are original designs in metres. No reference images or fonts are loaded.
import * as THREE from './vendor/three/build/three.module.min.js';

export const contours=[
  ['直颈瓶', [.092,.141,.093,.055,.367]],
  ['敞口碗', [.077,.163,.198,.213,.154]],
  ['小茶罐', [.106,.156,.149,.111,.224]],
];
export const glazes=[['青瓷','#75ac9d'],['霁蓝','#2b5b8b'],['象牙','#f1dec3'],
  ['铁红','#b0523c'],['松烟','#414242']];
export const dyes=[['栲茶','#a85833'],['朱砂','#9c332f'],['靛青','#264660'],
  ['苍松','#356250'],['栗褐','#59362c']];
export const motifNames=['木棉','双叶','波纹','圆章'];
const pi=Math.PI;
export function original(mode) {
  return mode==='clay'?{shape:contours[0][1].slice(),tint:0}:
    {stamps:[[0,.5,.63],[2,.5,.275],[1,.247,.35],[1,.753,.35]],tint:0};
}

// Smoothly change radius along the axis. One continuous section returns
// from the outer wall, over the rounded lip, down to the inner floor.
export function vessel(shape,segments=80) {
  const [foot,belly,shoulder,mouth,h]=shape;
  const knots=[[0,foot],[.038,foot*.976],[.064,foot*1.018],[.412,belly],
    [.744,shoulder],[.922,mouth*.96],[1,mouth]];
  const y=i=>knots[i][0], r=i=>knots[i][1];
  function slope(i) {
    if (i===0 || i===knots.length-1)return 0;
    const left=(r(i)-r(i-1))/(y(i)-y(i-1));
    const right=(r(i+1)-r(i))/(y(i+1)-y(i));
    return left*right<=0?0:2*left*right/(left+right);
  }
  function radius(v) {
    const i=knots.findIndex(([t])=>t>=v)-1;
    if(i<0)return foot;
    const dy=y(i+1)-y(i),f=(v-y(i))/dy,k=1-f;
    return (1+2*f)*k*k*r(i)+f*k*k*dy*slope(i)+(1+2*k)*f*f*r(i+1)-k*f*f*dy*slope(i+1);
  }
  const section=[];
  const p=(x,y)=>section.push(new THREE.Vector2(x,y));
  p(0,.002); p(foot-.008,.002); p(foot-.006,0); p(foot-.002,0);
  const n=64;
  for(let j=0;j<=n;j++)p(radius(j/n),.002+j/n*(h-.007));
  for(let j=1;j<=10;j++)p(mouth-.005+Math.cos(pi*j/10)*.005,h-.005+Math.sin(pi*j/10)*.005);
  for(let j=n-1;j>=0;j--) {
    const v=j/n;
    if (v*h>.014) p(radius(v)-.01,.002+v*(h-.007));
  }
  p(Math.min(foot,radius(.014/h))-.014,.015);p(0,.015);
  const geo=new THREE.LatheGeometry(section,segments);
  // Use the same height, independently of the thickness or profile, for
  // the glaze on both surfaces. Align normals across the lathe seam.
  const {position,uv,normal}=geo.attributes;
  for(let i=0;i<position.count;i++) {
    uv.setY(i,position.getY(i)/h);
    if (Math.abs(position.getX(i))+Math.abs(position.getZ(i))<1e-6)
      normal.setXYZ(i,0,position.getY(i)<.01?-1:1,0);
  }
  return geo;
}

function drawing() {
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const g=c.getContext('2d');
  return {c,g};
}
function map(c,data=false) {
  const tex=new THREE.CanvasTexture(c);
  if(!data)tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function fleck(g,factor,lines=false) {
  // A reproducible, uncorrelated distribution for inclusions in the glaze
  // and marks in the hide. Avoid flicker when inspecting a work in a room.
  let seed=717;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<32000;j++) {
    g.globalAlpha=noise()*factor;
    g.fillStyle=noise()<.6?'#201709':'#fff6eb';
    g.fillRect(noise()*512,noise()*512,noise()*1.8+1,noise()*1.8+1);
  }
  if(lines)for(let i=0;i<96;i++) {
    g.fillStyle=noise()<.52?'#392616':'#ffffff';
    g.globalAlpha=noise()*.069;
    g.fillRect(0,noise()*512,512,noise()*3);
  }
  g.globalAlpha=1;
}
function porcelain({shape,tint}) {
  const {c,g}=drawing();
  g.fillStyle=glazes[tint][1];g.fillRect(0,0,512,512);
  const wash=g.createLinearGradient(0,0,0,512);
  wash.addColorStop(0,'#361c1677');wash.addColorStop(.11,'#f4ffff28');
  wash.addColorStop(.83,'#123c4e15');wash.addColorStop(1,'#08253486');
  g.fillStyle=wash;g.fillRect(0,0,512,512);
  g.fillStyle='#ba8665';g.fillRect(0,490,512,22);
  g.fillStyle='#efd298';g.fillRect(0,0,512,3);g.fillRect(0,19,512,2);
  g.fillStyle='#27150741';g.fillRect(0,5,512,3);g.fillRect(0,23,512,3);
  fleck(g,.17,true);
  const material=new THREE.MeshPhysicalMaterial({map:map(c),roughness:.265,
    metalness:.027,clearcoat:.84,clearcoatRoughness:.114});
  const mesh=new THREE.Mesh(vessel(shape),material);
  mesh.name='手作陶器';
  return mesh;
}

function stamp(g,i,x,y,ink) {
  g.save();g.translate(x,y);
  g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=5;
  g.lineCap=g.lineJoin='round';
  if(i===0) {
    for(let j=0;j<5;j++) {
      g.beginPath();g.moveTo(-4,-8);
      g.bezierCurveTo(-48,-35,-5,-68,0,-50);
      g.bezierCurveTo(10,-62,33,-29,4,-8);
      g.quadraticCurveTo(1,-17,-4,-8);
      g.stroke();
      g.beginPath();g.moveTo(-4,-12);g.lineTo(-9,-32);g.stroke();
      g.rotate(2*pi/5);
    }
    g.beginPath();g.arc(0,0,6,0,2*pi);g.fill();
  } else if(i===1) {
    g.rotate(-.541);
    for(let j=0;j<2;j++){
      g.beginPath();g.moveTo(0,29);
      g.bezierCurveTo(-39,18,-46,-1,-48,-32);
      g.bezierCurveTo(-29,-19,-9,-24,0,29);
      g.moveTo(0,29);g.lineTo(-27,-6);g.stroke();
      g.scale(-1,1);g.translate(0,-16);
    }
    g.beginPath();g.moveTo(0,6);g.lineTo(0,68);g.stroke();
  } else if(i===2) {
    for(let j=0;j<3;j++) {
      g.beginPath();g.moveTo(-47,-21+j*21);
      g.bezierCurveTo(-5,-57+j*21,8,15+j*21,47,-21+j*21);
      g.stroke();
    }
  } else {
    for(const r of [47,37,11]){
      g.beginPath();g.arc(0,0,r,0,pi*2);g.stroke();
    }
    for(let j=0;j<12;j++){
      g.rotate(pi/6);g.beginPath();g.moveTo(0,22);g.lineTo(0,27);g.stroke();
    }
  }
  g.restore();
}

function leatherMap({stamps,tint},depth=false) {
  const {c,g}=drawing();
  g.fillStyle=depth?'#a0a0a0':dyes[tint][1];g.fillRect(0,0,512,512);
  fleck(g,depth?.041:.153);
  for(let i=0;i<3;i++) {
    g.lineWidth=i?4:12;
    g.strokeStyle=depth?'#464646':'#2713058c';
    g.beginPath();
    const t=[8,16,44][i];
    g.roundRect(t,t,512-2*t,512-2*t,36-t*.55);g.stroke();
  }
  g.setLineDash([10,7]);g.lineWidth=4;g.lineCap='round';
  g.strokeStyle=depth?'#eaeaea':'#ffe4ad';
  g.beginPath();g.roundRect(29,29,454,454,20);g.stroke();
  g.setLineDash([]);
  for (const [id,u,v] of stamps) {
    const x=512*u,y=512*(1-v);
    if(!depth) stamp(g,id,x+1.83,y+2.54,'#ffe8a65e');
    stamp(g,id,x,y,depth?'#222222':'#160d05b9');
  }
  return map(c,depth);
}
export const side=.367;
export function hide() {
  const path=new THREE.Shape();
  const d=side/2, r=.033;
  path.moveTo(-d+r,-d);
  path.lineTo(d-r,-d);path.quadraticCurveTo(d,-d,d,-d+r);
  path.lineTo(d,d-r);path.quadraticCurveTo(d,d,d-r,d);
  path.lineTo(-d+r,d);path.quadraticCurveTo(-d,d,-d,d-r);
  path.lineTo(-d,-d+r);path.quadraticCurveTo(-d,-d,-d+r,-d);
  const geo=new THREE.ExtrudeGeometry(path,{depth:.012,bevelSize:.003,bevelThickness:.003,bevelSegments:4,curveSegments:12});
  const {position,uv}=geo.attributes;
  for (let i=0;i<position.count;i++)
    uv.setXY(i,.5+position.getX(i)/side,.5+position.getY(i)/side);
  geo.rotateX(-pi/2);
  geo.translate(0,.003,0);
  return geo;
}
function leather(data) {
  const body=new THREE.MeshStandardMaterial({color:dyes[data.tint][1],roughness:.886});
  const face=new THREE.MeshStandardMaterial({map:leatherMap(data),bumpMap:leatherMap(data,true),
    bumpScale:.0027,roughness:.841});
  const geo=hide();
  // The underside and bevels are untooled.
  const [caps,rim]=geo.groups;
  const {position}=geo.attributes;
  let split=0;
  while(split<caps.count && position.getY(split)<.01)split++;
  geo.clearGroups();
  geo.addGroup(0,split,1);
  geo.addGroup(split,caps.count-split,0);
  geo.addGroup(rim.start,rim.count,1);
  const obj=new THREE.Mesh(geo,[face,body]);
  obj.name='手作皮雕';
  return obj;
}

export function craft(mode,data) {
  const piece=mode==='clay'?porcelain(data):leather(data);
  piece.castShadow=piece.receiveShadow=true;
  return piece;
}
export function recycle(piece) {
  if(!piece)return;
  piece.removeFromParent();
  piece.geometry.dispose();
  for(const m of [piece.material].flat()) {
    m.map?.dispose();m.bumpMap?.dispose();m.dispose();
  }
}


// Export exactly one original exercise. No campus geometry, styles, routes,
// network requests or personal identifiers enter this small glTF 2.0 file.
export function exerciseGLB(mesh,recipe) {
  const {geometry}=mesh,materials=[mesh.material].flat();
  const json={
    asset:{version:'2.0',generator:'Campus studio'},scene:0,scenes:[{nodes:[0]}],
    nodes:[{name:mesh.name,mesh:0,extras:recipe}],meshes:[{primitives:[]}],
    materials:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[],images:[],textures:[],
  };
  const chunks=[];
  function append(bytes,target) {
    const view={buffer:0,byteOffset:json.buffers[0].byteLength,byteLength:bytes.byteLength,target};
    json.buffers[0].byteLength+=Math.ceil(view.byteLength/4)*4;
    chunks.push(bytes);
    return json.bufferViews.push(view)-1;
  }
  function data(array,size,attr={}) {
    const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);
    return json.accessors.push({bufferView:append(bytes,size===1?34963:34962),
      componentType:size===1?5125:5126,count:array.length/size,type:size===1?'SCALAR':'VEC'+size,
      ...attr})-1;
  }
  geometry.computeBoundingBox();
  const {position,normal,uv}=geometry.attributes;
  const {min,max}=geometry.boundingBox,st=uv.array.slice();
  for(let i=1;i<st.length;i+=2)st[i]=1-st[i];
  const attributes={POSITION:data(position.array,3,{min:min.toArray(),max:max.toArray()}),
    NORMAL:data(normal.array,3),TEXCOORD_0:data(st,2)};
  const order=geometry.index?.array;
  const parts=materials.length===1?[{start:0,count:order?.length||position.count,materialIndex:0}]:geometry.groups;
  for(const {start,count,materialIndex:material} of parts) {
    const triangles=[];
    for (let i=start;i<start+count;i+=3) {
      const a=order?order[i]:i,b=order?order[i+1]:i+1,c=order?order[i+2]:i+2;
      // A revolved section has zero-area triangles along its axis.
      if(order && [a,b,c].filter(j=>Math.hypot(position.getX(j),position.getZ(j))<1e-7).length>1)continue;
      triangles.push(a,b,c);
    }
    if(triangles.length)json.meshes[0].primitives.push({attributes,material,indices:data(new Uint32Array(triangles),1)});
  }
  for (const mat of materials) {
    const pbr={baseColorFactor:[...mat.color.toArray(),1],metallicFactor:mat.metalness,roughnessFactor:mat.roughness};
    if(mat.map) {
      const raw=atob(mat.map.image.toDataURL('image/png').split(',')[1]);
      const bufferView=append(Uint8Array.from(raw,c=>c.charCodeAt(0)));
      const source=json.images.push({bufferView,mimeType:'image/png'})-1;
      pbr.baseColorTexture={index:json.textures.push({source})-1};
    }
    json.materials.push({pbrMetallicRoughness:pbr});
  }
  const meta=new TextEncoder().encode(JSON.stringify(json));
  const padded=Math.ceil(meta.length/4)*4,size=json.buffers[0].byteLength;
  const bytes=new Uint8Array(28+padded+size),d=new DataView(bytes.buffer);
  const uint=(offset,n)=>d.setUint32(offset,n,true);
  uint(0,0x46546c67);uint(4,2);uint(8,bytes.length);
  uint(12,padded);uint(16,0x4e4f534a);
  bytes.fill(32,20,20+padded);bytes.set(meta,20);
  uint(20+padded,size);uint(24+padded,0x004e4942);
  chunks.forEach((chunk,i)=>bytes.set(chunk,28+padded+json.bufferViews[i].byteOffset));
  return bytes;
}
