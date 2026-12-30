// Material detail generated from geometry coordinates. No images, remote
// textures or image-derived colour maps are used.
import * as THREE from 'three';
import { weather } from './daylight.js';

const swatches = {
  Porcelain:[.32,.28,.15,1], Tile:[.30,.30,.2,1], Rim:[.32,.32,.12,1],
  Brick:[.24,.24,.23,1], Apricot:[.24,.24,.18,1], Ochre:[.28,.28,.17,1],
  Granite:[1.15,.78,.25,1], Sandstone:[.90,.6,.23,1], Ash:[.73,.54,.18,1],
  Stone:[.52,.27,.27,2], Cap:[.69,.47,.17,2], Arch:[.57,.29,.20,2],
  'Brick plaza':[.48,.24,.29,2], Court:[.43,.22,.28,2], Path:[.53,.53,.21,1],
  'Dark paving':[.42,.21,.20,2], Paving:[.52,.26,.31,2], Gravel:[.66,.66,.24,1],
  'Rose paving':[.38,.21,.34,2], 'Gate stone':[1,1,.48,7], 'Burnt sienna':[.32,.23,.18,1],
  Travertine:[1.5,1.5,.10,1], Aluminium:[1.2,1.63,.18,1], Sunshade:[1.8,1.8,.21,1],
  'Rose granite':[1.31,.71,.25,1], 'Hall stone':[1.32,.68,.24,1], 'Art tile':[1.26,.695,.23,1],
  'Silver zinc':[1.34,1.92,.18,1], Enamel:[1.82,2.22,.12,1],
  'Fired brick':[.238,.092,.43,2],
  'Stage wall':[.17,2.48,.189,1], 'Stage floor':[1.57,.225,.14,2],
  Beech:[1.49,.16,.053,1], 'Walnut':[.105,1.693,.135,1],
  'Cream tile':[.135,.09,.29,1], 'Ochre tile':[.097,.097,.31,1], 'Terrazzo':[.87,.87,.19,1],
  'Shadow glass':[1.43,1.83,.18,6], Mirror:[1.72,1.968,.31,6],
  Asphalt:[1,1,.26,3], Ground:[1,1,.25,4], Bark:[1,1,.23,5],
  'Teal glass':[1.4,2.11,.21,6], Reflect:[1.4,2.11,.14,6], 'Dark glass':[1.4,2.11,.12,6],
  'Powder blue':[.6,.36,.11,1], Bank:[.6,.4,.25,2],
  Curtain:[.14,2.10,.24,8],
  'Plaster':[.64,.64,.079,1],'Ceiling':[.62,.62,.13,1],
  'Stair trim':[.65,.2,.19,1], 'Frame':[.46,.46,.12,1],
  'Grass':[1,1,.25,4], 'Boxwood':[1,1,.25,4], 'Shrub':[1,1,.23,4], 'Jade':[1,1,.24,4],
  'Lobby glass':[1.2,1.8,.13,6],
  'Pearl granite':[1,1,.38,7], 'Satin metal':[1,1,.21,11],
  'Mist near':[1,1,.062,7],'Mist mid':[1,1,.072,7],'Mist far':[1,1,.069,7],
  Marble:[1,1,.14,9],Onyx:[1,1,.035,9],Quartz:[1,1,.85,9],
  Honey:[1,1,.25,10],Sapele:[1,1,.26,10],Chestnut:[1,1,.24,10],
  Teak:[1,1,.22,10],'Brass wood':[1,1,.31,10],
};

// Bake the occluded sky fraction and contact shadows to a single metric
// field aligned with the north/east ground plane. All input is scene geometry.
const shadeMap={value:null};
export function groundShade(features,walk) {
  const c=document.createElement('canvas');
  const size=c.height=c.width=2048;
  const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,size,size);
  const coord=x=>(x+256)*size/640;
  const path=(poly)=>{
    poly.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](coord(x),coord(y)));
    g.closePath();
  };
  for (const f of features) {
    if (f.kind!=='building') continue;
    g.beginPath(); path(f.outer);
    for (const h of f.holes) path(h);
    for (const {id,ring} of walk.inferredCourts) if(f.id===id) path(ring);
    g.shadowBlur=20;
    g.shadowColor='#141414b0';
    g.fillStyle=['A','C'].includes(f.id)?'#9d9d9d':'#bababa';
    g.fill('evenodd');
    g.shadowColor='transparent';
  }
  const darken=(x,y,r,amt)=>{
    const px=coord(x),py=coord(y),radius=r*size/640;
    const grad=g.createRadialGradient(px,py,.02,px,py,radius);
    grad.addColorStop(0,'rgba(0,0,0,'+amt+')');
    grad.addColorStop(.51,'rgba(0,0,0,'+amt*.35+')');
    grad.addColorStop(1,'transparent');
    g.fillStyle=grad;
    g.fillRect(px-radius,py-radius,2*radius,2*radius);
  };
  for (const [i,[x,y]] of walk.trees.entries()) {
    darken(x,y,walk.treeRadii[i]*1.42,.39);
    darken(x,y,1.83,.71);
  }
  for (const {center,radius} of walk.posts) darken(...center,Math.max(1.14,radius*3.6),.61);
  for (const p of walk.landmarks?.blocks || []) {
    g.beginPath();path(p);
    g.shadowBlur=9;g.shadowColor='#080808b3';g.fillStyle='#444';g.fill();
    g.shadowColor='transparent';
  }
  shadeMap.value=new THREE.CanvasTexture(c);
  shadeMap.value.flipY=false;
}

const hash=`
  float grain(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float field(vec2 p){
    vec2 i=floor(p);
    vec2 a=fract(p);
    a=a*a*(3.-2.*a);
    return mix(mix(grain(i),grain(i+vec2(1,0)),a.x),
               mix(grain(i+vec2(0,1)),grain(i+vec2(1)),a.x),a.y);
  }
`;
const detail=`
  vec3 point=campusPosition;
  vec3 n=normalize(campusNormal);
  vec2 uv=abs(n.y)>.65 ? point.xz : vec2(dot(point.xz,normalize(vec2(-n.z,n.x)+.00001)),point.y);
  float mode=pattern.w;
  float fall=length(cameraPosition-point);
  float fine=1.-smoothstep(16.,59.,fall);
  float dirt=grain(floor(uv*57.))-.5;
  if(mode<2.5) {
    vec2 p=uv/pattern.xy;
    vec2 w=clamp(fwidth(p),.002,1.);
    if(mode>1.5) p.x+=mod(floor(p.y),2.)*.5;
    vec2 q=abs(fract(p)-.5);
    vec2 joints=smoothstep(.48-w*.58,.50+w*.38,q);
    float edge=max(joints.x,joints.y);
    float variation=(grain(floor(p))-.5)*(mode>1.5?.144:.062);
    float visible=1.-smoothstep(.24,.82,max(w.x,w.y));
    float sandstone=.105*(field(uv*vec2(1.4,.77))-.5);
    diffuseColor.rgb*=1.+visible*(variation-pattern.z*edge)+.153*fine*dirt+sandstone;
    if(abs(n.y)<.6) {
      diffuseColor.rgb*=.60+.40*smoothstep(.08,1.47,point.y);
      diffuseColor.rgb*=1.-fine*.17*pow(field(vec2(uv.x*4.1,uv.y*.41)),2.);
    }
  } else if(mode<3.5) {
    float wear=field(.125*uv)+field(uv*2.33)-1.;
    diffuseColor.rgb*=.85+fine*.44*dirt+.22*wear;
  } else if(mode<4.5) {
    float v=.16*field(uv*.56)+.12*field(uv*3.3)+.28*field(uv*.093);
    diffuseColor.rgb*=.54+v+.53*fine*dirt+.15*(field(uv*13.)-.5);
  } else if(mode<5.5) {
    diffuseColor.rgb*=.62+.61*field(vec2(28.,3.)*uv)+fine*.26*dirt;
  } else if(mode>10.5) {
    float band=sin(8.*uv.y+dot(n,normalize(cameraPosition-point))*7.);
    diffuseColor.rgb*=.96+.08*band+fine*.054*dirt;
  } else if(mode>9.5) {
    float u=uv.x+.008*sin(uv.y*2.32+field(uv*1.7)*2.)+.03*field(uv*.88);
    float strand=field(vec2(u*113.,uv.y*2.9));
    float ring=sin(u*208.+field(uv*vec2(19.,1.9))*7.);
    diffuseColor.rgb*=1.+fine*pattern.z*(.49*ring+strand-.51)+.076*dirt;
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.178,.143,.128);
  } else if(mode>8.5) {
    float scatter=field(uv*144.)-.49;
    float veins=field(uv*2.3+field(uv*2.9)*2.);
    diffuseColor.rgb*=1.+pattern.z*(fine*(scatter*1.41+dirt*.65)+.17*veins);
    diffuseColor.rgb+=vec3(.062,.043,.028)*smoothstep(.315,.39,scatter)*fine*pattern.z;
    totalEmissiveRadiance+=diffuseColor.rgb*.119;
  } else if(mode>7.5) {
    float fold=sin(uv.x*43.3+field(uv*.6)*1.6);
    float blend=1.-smoothstep(.25,1.,fwidth(uv.x)*7.);
    diffuseColor.rgb*=.95+blend*.18*fold+.064*field(uv*2.);
  } else if(mode>6.5) {
    diffuseColor.rgb*=.99+fine*pattern.z*dirt+.13*(field(uv*15.)-.5);
  } else {
    vec3 reflected=reflect(normalize(point-cameraPosition),n);
    float skyline=.215*field(reflected.xz*17.+point.xz*.095)-.056;
    skyline+=.059*(field(reflected.xz*61.+point.xz*.83)-.54);
    float horizon=smoothstep(skyline-.012,skyline+.015,reflected.y);
    float pane=grain(floor(uv/pattern.xy));
    float bank=grain(floor(uv/vec2(5.76,4.2)));
    float spec=pow(clamp(1.-abs(dot(normalize(cameraPosition-point),n)),0.,1.),3.);
    vec3 tint=mix(vec3(.032,.067,.055),vec3(.32,.546,.79),horizon);
    tint=mix(tint,tint*vec3(1.52,.878,.726),evening);
    float reflection=.078+.19*spec+.084*pane;
    diffuseColor.rgb=mix(diffuseColor.rgb*.70,tint,pattern.z+.126*pane);
    diffuseColor.rgb*=.67+.32*bank;
    float glow=smoothstep(.40,.52,bank)*(.48+.52*pane);
    totalEmissiveRadiance+=tint*reflection*(1.-darkness*.93);
    totalEmissiveRadiance+=(darkness+.28*evening)*glow*vec3(.526,.357,.17);
    float flint=pow(max(dot(reflected,sunVector),0.),154.);
    totalEmissiveRadiance+=vec3(.8,.718,.53)*flint*(1.-darkness);
  }
  if(point.y<4.1) {
    float e=texture2D(groundLight,(vec2(point.x,-point.z)+256.)/640.).r;
    diffuseColor.rgb*=mix(vec3(e*e,e*e,e),vec3(1.),smoothstep(.08,4.1,point.y));
  }
  if(shelter>.0) {
    float overhead=(.87+.13*n.y);
    diffuseColor.rgb*=mix(1.,overhead,shelter);
    totalEmissiveRadiance+=diffuseColor.rgb*shelter*(.02+darkness*.327+evening*.084)*vec3(1.,.899,.718);
  }
`;

export function finishMaterial(material,indoor=false) {
  const params=swatches[material.name];
  if (!params) return;
  material.customProgramCacheKey=()=> 'surface-2';
  material.onBeforeCompile=shader=>{
    const vary='varying vec3 campusPosition; varying vec3 campusNormal;\n';
    shader.uniforms.pattern={value:new THREE.Vector4(...params)};
    shader.uniforms.groundLight=shadeMap;
    shader.uniforms.shelter={value:Number(indoor)};
    Object.assign(shader.uniforms,weather);
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      campusPosition=(modelMatrix*vec4(position,1.)).xyz;
      campusNormal=mat3(modelMatrix)*normal;
    `);
    shader.fragmentShader=vary+'uniform vec4 pattern; uniform sampler2D groundLight; uniform float shelter, darkness, evening; uniform vec3 sunVector;\n'+hash+
      shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+detail);
  };
}

// Project a reflection rendered from below the lake surface. A single small
// render target is reused. Moving cameras keep the latest valid reflection.
export function makeReflection(scene,renderer,model) {
  let surface;
  model.traverse(o=>{if(o.material?.name==='Water') surface=o;});
  if (!surface) return ()=>{};
  // The virtual camera is below the display plinth. Omit its underside and
  // the bottom of the water prism, retaining bridges and architecture above.
  const excluded=model.children.filter(o=>o.userData.siteId==='base' ||
    (o.userData.siteId==='lake' && !o.name.includes('石拱桥')));
  const target=new THREE.WebGLRenderTarget(512,336);
  const virtual=new THREE.PerspectiveCamera();
  const textureMatrix=new THREE.Matrix4();
  const baseline=.11;
  const enabled={value:0};
  const m=surface.material;
  m.customProgramCacheKey=()=> 'lake-1';
  m.onBeforeCompile=shader=>{
    shader.uniforms.mirror={value:target.texture};
    shader.uniforms.projection={value:textureMatrix};
    shader.uniforms.enabled=enabled;
    shader.vertexShader='varying vec3 lakeP; varying vec4 lakeUV; uniform mat4 projection;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        lakeP=(modelMatrix*vec4(position,1.)).xyz;
        lakeUV=projection*vec4(lakeP,1.);
      `);
    shader.fragmentShader='varying vec3 lakeP; varying vec4 lakeUV; uniform sampler2D mirror; uniform float enabled;\n'+hash+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 uv=lakeUV.xy/max(.001,lakeUV.w)*.5+.5;
        float ripples=field(lakeP.xz*vec2(1.6,7.))-.5;
        float fine=field(lakeP.xz*vec2(4.,18.))-.5;
        uv.y+=ripples*.021 + fine*.009;
        uv.x+=fine*.005;
        float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
        float facing=normalize(cameraPosition-lakeP).y;
        float strength=.24+.51*pow(clamp(1.-facing,0.,1.),3.);
        vec3 lake=outgoingLight*(.57+(.13*ripples+.071*fine));
        vec3 reflection=texture2D(mirror,uv).rgb;
        outgoingLight=mix(lake,reflection,strength*enabled*smoothstep(.0,.045,edge));
        #include <opaque_fragment>
      `);
  };
  const forward=new THREE.Vector3(), up=new THREE.Vector3();
  const frustum=new THREE.Frustum(), matrix=new THREE.Matrix4();
  const lastEye=new THREE.Vector3(1e4,0,0);
  const lastTurn=new THREE.Quaternion();
  const waterBounds=new THREE.Box3().setFromObject(surface);
  return (camera,moving=false)=>{
    if (!camera) {enabled.value=0; return;}
    if (waterBounds.distanceToPoint(camera.position)>85) {enabled.value=0;return;}
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if (!frustum.intersectsBox(waterBounds)) {enabled.value=0;return;}
    if (enabled.value && moving) return;
    if (enabled.value && lastEye.distanceTo(camera.position)<.045 && lastTurn.angleTo(camera.quaternion)<.003) return;
    lastEye.copy(camera.position);
    lastTurn.copy(camera.quaternion);
    virtual.position.copy(camera.position);
    virtual.position.y=2*baseline-virtual.position.y;
    camera.getWorldDirection(forward);
    forward.y*=-1;
    up.set(0,1,0).applyQuaternion(camera.quaternion);
    up.y*=-1;
    virtual.up.copy(up);
    virtual.lookAt(forward.add(virtual.position));
    virtual.projectionMatrix.copy(camera.projectionMatrix);
    virtual.updateMatrixWorld();
    textureMatrix.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
    const old=renderer.getRenderTarget();
    const previous=excluded.map(o=>o.visible);
    for (const part of excluded) part.visible=false;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene,virtual);
      enabled.value=1;
    } finally {
      renderer.setRenderTarget(old);
      excluded.forEach((part,i)=>{part.visible=previous[i];});
    }
  };
}


// Seeded arrays of branch sprays soften the polygonal Blender canopy in close
// views. The physical trunks stay in the GLB and have matching colliders.
export function leafyEdges(group,walk,software=false) {
  if (!walk.treeRadii) return ()=>{};
  let seed=37909;
  const random=()=> (seed=seed*48271%2147483647)/2147483647;
  const c=document.createElement('canvas');
  c.width=c.height=384;
  const g=c.getContext('2d');
  g.lineCap='round';
  // Wide dark inner branches, lighter paired leaflets at the outside.
  // Build the sprays as a single local alpha texture. A dozen small twigs
  // at different depths read as foliage even directly underneath a crown.
  function spray(x,y,a,len,order,light) {
    const u=Math.cos(a),v=Math.sin(a);
    const x2=x+u*len,y2=y+v*len;
    g.strokeStyle=order>0?'#625031':'#8c874b';
    g.lineWidth=.68+order*order*.37;
    g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
    if (!order) {
      const pairs=4+Math.floor(random()*3);
      for(let i=0;i<pairs;i++) for (let s of [-1,1]) {
        const t=(i+random()*.25)/pairs;
        const w=2.04+random()*2.23,h=w*(1.96+random()*.83);
        const b=a+s*(.66+random()*.57-t*.22);
        const px=x+t*len*u+h*.6*Math.cos(b);
        const py=y+t*len*v+h*.6*Math.sin(b);
        const bright=light*(.54+.42*t+.36*random()+.04*s);
        g.save();
        g.translate(px,py);g.rotate(b);
        for(const sign of [-1,1]) {
          const l=bright*(sign===1?.91:1.07);
          g.fillStyle='rgb('+l*1.02+','+l+','+l*.91+')';
          g.beginPath();g.moveTo(-h,0);
          g.bezierCurveTo(-h*.22,w*sign*1.29,h*.39,w*sign*1.16,h,0);
          g.fill();
        }
        g.restore();
      }
    } else {
      for(let j=0;j<3;j++) {
        const t=j===1?.92:.51+random()*.36;
        spray(x+t*len*u,y+t*len*v,a+(j-1)*(.58+random()*.41)+random()*.46-.23,
          len*(.57+random()*.18),order-1,light*(.92+random()*.2));
      }
    }
  }
  for (let i=0;i<15;i++) {
    const a=2.39996*i,r=21+random()*38;
    spray(192+r*Math.cos(a),190+r*Math.sin(a),a,45+random()*25,2,176+random()*55);
  }
  for(let i=0;i<9;i++) {
    const a=i*2.39996;
    spray(192-23*Math.cos(a),190-23*Math.sin(a),a,31+random()*17,2,135+random()*67);
  }
  const texture=new THREE.CanvasTexture(c);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=software?1:4;
  const leaf=new THREE.MeshBasicMaterial({
    map:texture,alphaTest:.34,side:THREE.DoubleSide,
  });
  // Fade sprays seen edge-on so that rotating never reveals needle-like slivers.
  leaf.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,weather);
    const varying='varying float leafFacing, lightCatch;\n';
    shader.vertexShader=varying+'uniform vec3 sunVector;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);
      leafFacing=abs(dot(n,normalize(mvPosition.xyz)));
      vec3 incident=mat3(viewMatrix)*sunVector;
      lightCatch=.28*abs(dot(incident,n))+.39*pow(max(0.,dot(incident,normalize(mvPosition.xyz))),3.);
    `);
    shader.fragmentShader=varying+'uniform float evening, darkness;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
      vec2 a=vMapUv-.5;
      float rim=min(1.,dot(a,a)*5.8);
      diffuseColor.rgb*=.68+.55*rim+lightCatch;
      diffuseColor.rgb+=vec3(.059,.057,.007)*rim*lightCatch;
      diffuseColor.rgb*=mix(vec3(1.),vec3(.98,.65,.40),evening);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.093,.151,.235),darkness);
      diffuseColor.a*=smoothstep(.15,.56,leafFacing);
      #include <alphatest_fragment>
    `);
  };
  const count=software?31:47;
  const patch=new THREE.PlaneGeometry(1,1);
  const cells=new Map();
  const cell=([x,y])=>Math.floor(x/36)*100+Math.floor(y/36);
  for (const t of walk.trees) {
    const k=cell(t);
    if (!cells.has(k)) cells.set(k,{size:0});
    cells.get(k).size+=count;
  }
  for (const item of cells.values()) {
    const batch=new THREE.InstancedMesh(patch,leaf,item.size);
    item.batch=batch;
    item.next=0;
    batch.name='树冠叶簇 · 程序化占位';
    group.add(batch);
  }
  const p=new THREE.Object3D();
  const palette=[0x528c47,0x7ea455,0x6f9d4a,0x60905a,0x92a84f,0x497d50].map(n=>new THREE.Color(n));
  const pigment=new THREE.Color();
  for (const [i,[x,y]] of walk.trees.entries()) {
    const r=walk.treeRadii[i], h=2.62+r*.88;
    const hue=Math.floor(random()*palette.length);
    for (let k=0;k<count;k++) {
      const angle=i*2.13+k*2.4;
      const level=k/count;
      const dz=-.64+level*1.67+random()*.19;
      const d=(.84+random()*.32)*Math.sqrt(1-(level*2-1)**2)*r*(k%4?.97:.55);
      p.position.set(x+d*Math.cos(angle),h+dz*r,-y+d*Math.sin(angle));
      p.rotation.set((random()-.43)*1.86,Math.PI/2-angle+(random()-.5)*1.75,random()*3,'YXZ');
      const size=r*(.99+random()*.43);
      p.scale.set(size,size*.92,1);
      p.updateMatrix();
      const item=cells.get(cell([x,y]));
      const batch=item.batch,index=item.next++;
      batch.setMatrixAt(index,p.matrix);
      pigment.copy(palette[k%4?hue:Math.floor(random()*palette.length)]);
      const sun=.14*Math.sin(angle)+.12*Math.cos(angle);
      batch.setColorAt(index,pigment.multiplyScalar(.49+level*.93+sun+random()*.28));
    }
  }
  for (const {batch} of cells.values()) batch.computeBoundingSphere();
  return (pos,range)=>{
    for (const {batch} of cells.values()) {
      batch.visible=batch.boundingSphere.distanceToPoint(pos)<range;
    }
  };
}
