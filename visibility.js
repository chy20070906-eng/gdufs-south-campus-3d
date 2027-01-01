import * as THREE from 'three';

// Split extensive single-material GLB primitives into cullable cells. Keep the
// original attributes and indices for picking and editing. No geometry is
// simplified in a close view. The Three.js renderer reuses the shared VBOs.
export function tileScene(scene) {
  const split=[];
  scene.traverse(o=>{
    if (!o.isMesh || o.material?.name==='Water' || o.isInstancedMesh) return;
    const g=o.geometry;
    if (!g.index || g.index.count<3000) return;
    g.computeBoundingBox();
    const s=g.boundingBox.getSize(new THREE.Vector3());
    if (s.x+s.z>=75) split.push(o);
  });
  const p=new THREE.Vector3();
  for (const o of split) {
    const g=o.geometry, positions=g.attributes.position, index=g.index.array;
    const bins=new Map();
    const width=o.material.name.startsWith('Leaf')||o.material.name==='Bark'?76:43;
    for (let i=0;i<index.length;i+=3) {
      const key=Math.floor(positions.getX(index[i])/width)*100+Math.floor(positions.getZ(index[i])/width);
      if (!bins.has(key)) bins.set(key,{box:new THREE.Box3(),indices:[]});
      const bin=bins.get(key);
      bin.indices.push(index[i],index[i+1],index[i+2]);
      for (let j=i;j<i+3;j++) bin.box.expandByPoint(p.fromBufferAttribute(positions,index[j]));
    }
    if (bins.size<2) continue;
    // Keep the transform on the parent. Only the tiles draw and receive hits.
    g.setDrawRange(0,0);
    for (const {box,indices} of bins.values()) {
      const mesh=new THREE.BufferGeometry();
      for (const [key,attribute] of Object.entries(g.attributes)) mesh.setAttribute(key,attribute);
      mesh.setIndex(indices);
      mesh.boundingBox=box;
      mesh.boundingSphere=box.getBoundingSphere(new THREE.Sphere());
      const sub=new THREE.Mesh(mesh,o.material);
      sub.castShadow=o.castShadow;
      sub.receiveShadow=o.receiveShadow;
      sub.userData.feature=o.userData.feature;
      sub.name='分区';
      o.add(sub);
    }
  }
  return split;
}

// In the distance only the outline and window rhythms are resolvable. A
// coarse shell with the same footprint avoids rendering concealed stairwells.
export function distantBuilding(feature,plan) {
  const vertices=[],colors=[];
  const base=plan.base, story=plan.pitch, h=base+plan.count*story+.8;
  const tints={library:0xba847e,lab:0xd9986c,hall:0xb88073,art:0xbd8172,b8:0xaa6456};
  const tint=tints[feature.id]||0xebebe2;
  function quad(a,b,z,y,color) {
    const c=new THREE.Color(color);
    for (const [p,k] of [[a,z],[b,z],[b,y],[a,z],[b,y],[a,y]]) {
      vertices.push(p[0],k,-p[1]); colors.push(c.r,c.g,c.b);
    }
  }
  for (const ring of [feature.outer,...feature.holes]) {
    for (let i=0;i<ring.length;i++) {
      const a=ring[i],b=ring[(i+1)%ring.length];
      quad(a,b,0,base+.1,tint);
      for(let k=0;k<plan.count;k++) {
        if (k===0 && ['A','C'].includes(feature.id)) continue;
        const z=base+story*k;
        quad(a,b,z,z+1.01,tint);
        quad(a,b,z+1.01,z+story-.96,0x7593a0);
        quad(a,b,z+story-.96,z+story,tint);
      }
      quad(a,b,h-.8,h,0xd9dcce);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  const proxy=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));
  proxy.name='远景 · '+feature.id;
  proxy.castShadow=true;
  return proxy;
}

export function softwareGraphics(renderer) {
  // Query the local WebGL implementation only for a software-renderer
  // fallback. No hardware data is transmitted or stored.
  const gl=renderer.getContext();
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const driver=gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER);
  return /swiftshader|llvmpipe|software|softpipe|basic render/i.test(driver);
}

// A reduced-cost path for software WebGL. Draw one coloured, lit batch per
// spatial cell instead of submitting a draw per swatch, per building part.
// Never used in still frames, photographs or the exported editing model.
// Reuse the original floor visibility, origins and animated pivot transforms.
export function motionBatches(model,parent) {
  const root=new THREE.Group();
  root.name='移动预览';
  root.visible=false;
  parent.add(root);
  const paint=new THREE.MeshLambertMaterial({vertexColors:true});
  const batches=[];
  const up=new THREE.Vector3(),pos=new THREE.Vector3();
  const m=new THREE.Matrix4(),normal=new THREE.Matrix3();
  for (const node of model.children) {
    if (node.userData.previewOnly) continue;
    const set=new THREE.Group();
    set.name=node.name;
    set.position.copy(node.position);
    set.scale.copy(node.scale);
    root.add(set);
    const inv=node.matrixWorld.clone().invert(),cells=new Map();
    node.traverse(mesh=>{
      // The full-quality tiler leaves a non-drawing parent with shared
      // attributes. Read that geometry once, not its generated tile copies.
      if (!mesh.isMesh || mesh.name==='分区' || mesh.material.transparent ||
          mesh.material.name.startsWith('Leaf')) return;
      const geometry=mesh.geometry;
      if (!geometry.index || !geometry.attributes.normal) return;
      const p=geometry.attributes.position,norm=geometry.attributes.normal;
      const idx=geometry.index.array;
      const tone=mesh.material.color.clone().add(mesh.material.emissive);
      const c=tone.toArray().map(v=>Math.round(255*Math.min(1,v)));
      m.multiplyMatrices(inv,mesh.matrixWorld);
      normal.getNormalMatrix(m);
      // Each vertex has one colour within a primitive. Index by its source
      // location separately in each cell to avoid copying repeated corners.
      const local=new Map();
      for (let i=0;i<idx.length;i+=3) {
        const a=idx[i],b=idx[i+1],d=idx[i+2];
        const ax=p.getX(a),ay=p.getY(a),az=p.getZ(a);
        const bx=p.getX(b),by=p.getY(b),bz=p.getZ(b);
        const dx=p.getX(d),dy=p.getY(d),dz=p.getZ(d);
        // Suppress sub-decimetre details (e.g. grilles) on the move.
        if (Math.max(Math.abs(ax-bx),Math.abs(ay-by),Math.abs(az-bz),
          Math.abs(ax-dx),Math.abs(ay-dy),Math.abs(az-dz))<.123) continue;
        const id=Math.floor((ax+bx+dx)/81)*100+Math.floor((az+bz+dz)/81);
        if (!cells.has(id)) cells.set(id,{indices:[],points:[],normals:[],colors:[]});
        const cell=cells.get(id);
        if (!local.has(id)) local.set(id,new Map());
        const offsets=local.get(id);
        for(let j=i;j<i+3;j++) {
          const k=idx[j];
          if (!offsets.has(k)) {
            offsets.set(k,cell.points.length/3);
            pos.fromBufferAttribute(p,k).applyMatrix4(m);
            up.fromBufferAttribute(norm,k).applyNormalMatrix(normal);
            cell.points.push(pos.x,pos.y,pos.z);
            cell.normals.push(Math.round(127*up.x),Math.round(127*up.y),Math.round(127*up.z));
            cell.colors.push(c[0],c[1],c[2]);
          }
          cell.indices.push(offsets.get(k));
        }
      }
    });
    for(const cell of cells.values()) {
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(cell.points,3));
      g.setAttribute('normal',new THREE.Int8BufferAttribute(cell.normals,3,true));
      g.setAttribute('color',new THREE.Uint8BufferAttribute(cell.colors,3,true));
      g.setIndex(cell.indices);
      g.computeBoundingSphere();
      set.add(new THREE.Mesh(g,paint));
    }
    batches.push({set,node});
  }
  return enabled=>{
    model.visible=!enabled;
    root.visible=enabled;
    if (enabled) for (const {set,node} of batches) {
      set.visible=node.visible;
      set.position.copy(node.position);
      set.quaternion.copy(node.quaternion);
    }
  };
}
