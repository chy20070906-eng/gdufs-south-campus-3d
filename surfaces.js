// Material detail generated from geometry coordinates. No images, remote
// textures or image-derived colour maps are used.
import * as THREE from 'three';

const swatches = {
  Porcelain:[.32,.28,.15,1], Tile:[.30,.30,.2,1], Rim:[.32,.32,.12,1],
  Brick:[.24,.24,.23,1], Apricot:[.24,.24,.18,1], Ochre:[.28,.28,.17,1],
  Granite:[1.15,.78,.25,1], Sandstone:[.90,.6,.23,1], Ash:[.73,.54,.18,1],
  Stone:[.52,.27,.27,2], Cap:[.69,.47,.17,2], Arch:[.57,.29,.20,2],
  'Brick plaza':[.48,.24,.29,2], Court:[.43,.22,.28,2], Path:[.53,.53,.21,1],
  'Dark paving':[.42,.21,.20,2], Paving:[.52,.26,.31,2], Gravel:[.66,.66,.24,1],
  'Rose paving':[.38,.21,.34,2], 'Gate stone':[1,1,.48,7], 'Burnt sienna':[.32,.23,.18,1],
  Travertine:[1.5,1.5,.10,1], Aluminium:[1.2,1.63,.18,1], Sunshade:[1.8,1.8,.21,1],
  Asphalt:[1,1,.26,3], Ground:[1,1,.25,4], Bark:[1,1,.23,5],
  'Teal glass':[1.4,2.11,.21,6], Reflect:[1.4,2.11,.14,6], 'Dark glass':[1.4,2.11,.12,6],
  'Powder blue':[.6,.36,.11,1], Bank:[.6,.4,.25,2],
  Curtain:[.14,2.10,.24,8],
};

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
    diffuseColor.rgb*=1.+visible*(variation-pattern.z*edge)+.087*fine*dirt;
    if(abs(n.y)<.6) diffuseColor.rgb*=.70+.30*smoothstep(0.,1.47,point.y);
  } else if(mode<3.5) {
    diffuseColor.rgb*=.97+fine*.34*dirt+.064*(field(uv*.29)-.5);
  } else if(mode<4.5) {
    float v=.16*field(uv*.56)+.12*field(uv*3.3)+.28*field(uv*.093);
    diffuseColor.rgb*=.62+v+.12*fine*dirt;
  } else if(mode<5.5) {
    diffuseColor.rgb*=.62+.61*field(vec2(28.,3.)*uv)+fine*.26*dirt;
  } else if(mode>7.5) {
    float fold=sin(uv.x*43.3+field(uv*.6)*1.6);
    float blend=1.-smoothstep(.25,1.,fwidth(uv.x)*7.);
    diffuseColor.rgb*=.95+blend*.18*fold+.064*field(uv*2.);
  } else if(mode>6.5) {
    diffuseColor.rgb*=.99+fine*pattern.z*dirt+.13*(field(uv*15.)-.5);
  } else {
    vec3 reflected=reflect(normalize(point-cameraPosition),n);
    float skyline=.27*field(reflected.xz*19.)-.22;
    float horizon=smoothstep(skyline-.12,skyline+.16,reflected.y);
    float variation=grain(floor(uv/pattern.xy));
    vec3 tint=mix(vec3(.033,.063,.069),vec3(.45,.68,.86),horizon);
    diffuseColor.rgb=mix(diffuseColor.rgb,tint,pattern.z+.14*variation);
    diffuseColor.rgb*=.82+.30*variation;
    totalEmissiveRadiance+=tint*.066;
  }
`;

export function finishMaterial(material) {
  const params=swatches[material.name];
  if (!params) return;
  material.customProgramCacheKey=()=> 'surface-1';
  material.onBeforeCompile=shader=>{
    const vary='varying vec3 campusPosition; varying vec3 campusNormal;\n';
    shader.uniforms.pattern={value:new THREE.Vector4(...params)};
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      campusPosition=(modelMatrix*vec4(position,1.)).xyz;
      campusNormal=mat3(modelMatrix)*normal;
    `);
    shader.fragmentShader=vary+'uniform vec4 pattern;\n'+hash+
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
export function leafyEdges(group,walk) {
  if (!walk.treeRadii) return;
  let seed=37909;
  const random=()=> (seed=seed*48271%2147483647)/2147483647;
  const c=document.createElement('canvas');
  c.width=c.height=384;
  const g=c.getContext('2d');
  g.lineCap='round';
  for (let branch=0; branch<18; branch++) {
    const a=branch*2.4, r=72+random()*74;
    const x=192+r*Math.cos(a),y=202+r*Math.sin(a);
    g.strokeStyle='#746956';
    g.lineWidth=2.8;
    g.beginPath();
    g.moveTo(192,219);
    g.lineTo(x,y);
    g.stroke();
    for (let i=0;i<109;i++) {
      const t=random(), s=random()*Math.PI*2;
      const radius=random()*46;
      const px=192+(x-192)*(.63+.37*t)+radius*Math.cos(s);
      const py=192+(y-192)*(.55+.45*t)+radius*.82*Math.sin(s);
      const v=137+random()*114;
      g.fillStyle='rgb('+v+','+v+','+v+')';
      g.beginPath();
      g.ellipse(px,py,2.5+random()*4.3,5.5+random()*7,s,0,Math.PI*2);
      g.fill();
    }
  }
  const texture=new THREE.CanvasTexture(c);
  const leaf=new THREE.MeshBasicMaterial({
    map:texture,alphaTest:.40,side:THREE.DoubleSide,
  });
  // Fade sprays seen edge-on so that rotating never reveals needle-like slivers.
  leaf.onBeforeCompile=shader=>{
    const varying='varying float leafFacing;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);
      leafFacing=abs(dot(n,normalize(mvPosition.xyz)));
    `);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <alphatest_fragment>',`
      diffuseColor.a*=smoothstep(.15,.56,leafFacing);
      #include <alphatest_fragment>
    `);
  };
  const count=45;
  const batch=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),leaf,walk.trees.length*count);
  const p=new THREE.Object3D();
  const palette=[0x4e8642,0x709743,0x609040,0x508546,0x7d9e4c,0x38693f].map(n=>new THREE.Color(n));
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
      const size=r*(.75+random()*.39);
      p.scale.set(size,size*.92,1);
      p.updateMatrix();
      const index=i*count+k;
      batch.setMatrixAt(index,p.matrix);
      pigment.copy(palette[k%4?hue:Math.floor(random()*palette.length)]);
      const sun=.14*Math.sin(angle)+.12*Math.cos(angle);
      batch.setColorAt(index,pigment.multiplyScalar(.49+level*.93+sun+random()*.28));
    }
  }
  batch.name='树冠叶簇 · 程序化占位';
  batch.receiveShadow=true;
  group.add(batch);
}
