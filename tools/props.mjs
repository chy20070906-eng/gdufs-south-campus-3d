// Reuse the browser's exact transforms to make editable Blender equivalents.
// No DOM, WebGL or npm packages. Images and browser-rendered text are omitted.
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three/build/three.module.min.js';
import { furnish } from '../furnishings.js';
import { buildOutdoors } from '../outside.js';
import { addRoomFurniture } from '../interior.js';

const data = name => JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url),'utf8'));
export function layout() {
  const {features}=data('campus.json'), walk=data('walk.json');
  const sites=new Map(features.map(f=>[f.id,{title:f.name}]));
  const rooms=new THREE.Group(), entrances=new THREE.Group();
  const inside=furnish(rooms,features,walk.doors,walk.storeys.find(p=>p.id==='library'));
  const outside=buildOutdoors(entrances,walk.doors,sites);
  return {features,walk,inside,outside,rooms,entrances};
}

function geometry(g) {
  // Weld UV seams. Use quads on books, desks, facades etc. for easier editing.
  if (g.type==='BoxGeometry') {
    const {width:w,height:h,depth:d}=g.parameters;
    const pts=[];
    for (const c of [-d/2,d/2]) {
      for (const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) pts.push([a*w/2,b*h/2,c]);
    }
    return [pts,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]];
  }
  const pos=g.attributes.position;
  const pts=[], indices=[], faces=[], unique=new Map();
  for (let i=0;i<pos.count;i++) {
    const point=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(n=>+n.toFixed(7));
    const key=String(point);
    if (!unique.has(key)) {
      unique.set(key,pts.length);
      pts.push(point);
    }
    indices.push(unique.get(key));
  }
  for (let i=0;i<(g.index?.count ?? pos.count);i+=3) {
    const face=[0,1,2].map(k=>indices[g.index ? g.index.getX(i+k) : i+k]);
    if (new Set(face).size===3) faces.push(face);
  }
  return [pts,faces];
}

export function preview({rooms,entrances,outside,walk}) {
  for (const slide of outside.motions.values()) slide(1);
  const suites=new THREE.Group();
  for(const plan of walk.storeys) for (const o of plan.rooms) {
    for(let n=o.first;n<=o.last;n++) {
      const {g}=addRoomFurniture(suites,plan,o,n);
      g.userData.storey=n;
    }
  }
  const shapes=[], indices=new Map(), groups=[];
  const matrix=new THREE.Matrix4(), color=new THREE.Color();
  for (const root of [rooms,entrances,suites]) {
    root.updateMatrixWorld();
    for (const group of root.children) {
      const parts=new Map();
      group.traverse(o=>{
        if (!o.isMesh) return;
        if (!indices.has(o.geometry)) {
          indices.set(o.geometry,shapes.length);
          shapes.push(geometry(o.geometry));
        }
        for (let i=0;i<(o.isInstancedMesh ? o.count : 1);i++) {
          const name=o.userData.parts?.[i] || o.name || o.parent.name;
          if (!name) throw Error('Missing object name');
          if (!parts.has(name)) parts.set(name,[]);
          if (o.isInstancedMesh) {
            o.getMatrixAt(i,matrix);
            o.getColorAt(i,color);
            matrix.premultiply(o.matrixWorld);
          } else {
            matrix.copy(o.matrixWorld);
            color.copy(o.material.color);
          }
          const surface=o.material.transparent ? 'glass' : color.getHexString();
          parts.get(name).push([indices.get(o.geometry),surface,matrix.toArray().map(n=>+n.toFixed(7))]);
        }
      });
      const floor=group.userData.storey;
      const zone=floor?floor+'F · '+group.name.split(' · ').at(-1):root===rooms?'室内':'门外';
      groups.push({id:group.userData.entrance,zone,floor,parts:Object.fromEntries(parts)});
    }
  }
  return {shapes,groups};
}

if (process.argv.includes('--blender')) process.stdout.write(JSON.stringify(preview(layout())));
