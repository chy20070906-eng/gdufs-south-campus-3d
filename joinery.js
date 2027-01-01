// Filtered procedural wood for instanced furniture. Coordinates are metres
// in the room; a chopped up wall or a changed camera keeps the same grain.
import * as THREE from './vendor/three/build/three.module.min.js';

const pattern=`
float growth(vec2 q) {
  float curl=.24*sin(1.87*q.y+q.x)+.09*sin(4.2*q.y+1.2*q.x);
  float a=q.x*6.283185+curl;
  float leaf=sin(a*4.+1.45*sin(a*1.4)+.32*cos(a*5.+q.y));
  float band=sin(a*13.+leaf*3.5+q.y*.72);
  float fine=sin(a*76.+band*3.+sin(a*37.))-sin(a*59.+leaf*3.);
  float dp=length(fwidth(q));
  return .98+.047*leaf+.064*band*(1.-smoothstep(.019,.076,dp))
    +.036*fine*(1.-smoothstep(.005,.023,dp));
}
float flute(float v) {
  float dp=clamp(fwidth(v),.002,.5);
  return 1.-smoothstep(.008,.008+dp,abs(fract(v+.5)-.5));
}
`;

export function veneer(kind) {
  const mat=new THREE.MeshLambertMaterial();
  const polished=kind==='polished', wall=kind==='slat';
  const state={mix:{value:0},projection:{value:new THREE.Matrix4()},map:{value:null}};
  if(polished)mat.userData.polish=state;
  mat.customProgramCacheKey=()=> 'campus-furniture-'+kind;
  mat.onBeforeCompile=s=>{
    const vary='varying vec3 roomP,worldP,edgeN,edgeUVW;\n';
    s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      edgeUVW=position;
      roomP=(instanceMatrix*vec4(position,1.)).xyz;
      edgeN=normalize(mat3(instanceMatrix)*normal);
      worldP=(modelMatrix*vec4(roomP,1.)).xyz;
    `);
    const coordinates=wall?
      'vec2 q=vec2(abs(edgeN.x)>.5?roomP.z:roomP.x,roomP.y);':
      'vec2 q=abs(edgeN.y)>.5?roomP.zx:vec2(roomP.y,roomP.x+roomP.z);';
    const detail=wall?`
      float v=q.x*4.91;
      float gap=flute(v)/(1.+fwidth(v)*13.);
      diffuseColor.rgb*=1.-.34*gap+.077*floor(fract(floor(v)*.38196)+.5);
      diffuseColor.rgb*=.81+.19*smoothstep(0.,.38,min(roomP.y,3.52-roomP.y));
      `:'';
    s.fragmentShader=vary+pattern+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${coordinates}
      diffuseColor.rgb*=growth(q*vec2(1.87,.735));
      ${detail}
      vec3 ed=abs(edgeUVW);
      float edge=max(max(min(ed.x,ed.y),min(ed.x,ed.z)),min(ed.z,ed.y));
      diffuseColor.rgb+=vec3(.065,.046,.026)*smoothstep(.492,.5,edge);
    `);
    if(!polished)return;
    s.uniforms.surfaceView=state.projection;
    s.uniforms.reflectionImage=state.map;
    s.uniforms.strength=state.mix;
    s.fragmentShader=`
      uniform sampler2D reflectionImage;
      uniform mat4 surfaceView;
      uniform float strength;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec4 rp=surfaceView*vec4(worldP,1.);
      vec2 coord=.5+.5*rp.xy/max(.001,rp.w);
      float border=min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y));
      vec3 dir=normalize(cameraPosition-worldP);
      float gloss=smoothstep(.02,.14,border)*strength*max(0.,edgeN.y)
        *(.124+.333*pow(clamp(1.-dir.y,0.,1.),3.));
      vec2 blur=vec2(.0016,.0037);
      coord+=.0024*(growth(roomP.zx)-1.);
      vec4 hit=.42*texture2D(reflectionImage,coord)
        +.29*texture2D(reflectionImage,coord+blur)+.29*texture2D(reflectionImage,coord-blur);
      outgoingLight=mix(outgoingLight,hit.rgb+vec3(.54,.512,.48)*(1.-hit.a),gloss);
      #include <opaque_fragment>
    `);
  };
  return mat;
}

// One small render target shared by the occupied room. Clip to the table's
// top so that a chair leg cannot appear to float in the reflection.
export function tableReflection(scene,renderer) {
  const layer=8,cam=new THREE.PerspectiveCamera(),m=new THREE.Matrix4();
  cam.layers.set(layer);
  const target=new THREE.WebGLRenderTarget(512,320);
  const direction=new THREE.Vector3(),normal=new THREE.Vector3(0,1,0);
  const plane=new THREE.Plane(),clip=new THREE.Vector4(),corner=new THREE.Vector4();
  const clear=new THREE.Color(),previous=new THREE.Matrix4();
  let active=null,lastSignal;
  return (eye,item,moving,force=false)=>{
    const next=item?.info?.polished?item:null;
    const changed=active!==next;
    if(changed) {
      if(active)active.info.polished.userData.polish.mix.value=0;
      active=next;
    }
    if(!active)return;
    const {g,info}=active, state=info.polished.userData.polish;
    const height=g.position.y+info.gloss;
    if(eye.position.y<=height) {state.mix.value=0;return;}
    eye.updateMatrixWorld();
    m.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    if(moving && !force) {state.mix.value=0;return;}
    if(!changed&&!force&&state.mix.value&&m.equals(previous)&&lastSignal===item.signal)return;
    previous.copy(m);
    lastSignal=item.signal;
    cam.position.copy(eye.position);
    cam.position.y=height*2-eye.position.y;
    eye.getWorldDirection(direction);
    direction.y*=-1;
    cam.up.set(0,1,0).applyQuaternion(eye.quaternion);
    cam.up.y*=-1;
    cam.lookAt(direction.add(cam.position));
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(eye.projectionMatrix);
    plane.set(normal,-height-.003).applyMatrix4(cam.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    // Replace the near plane in projection space. The x/y projection for
    // sampling the result is otherwise unchanged.
    const a=cam.projectionMatrix.elements;
    corner.set((Math.sign(clip.x)+a[8])/a[0],(Math.sign(clip.y)+a[9])/a[5],-1,(1+a[10])/a[14]);
    clip.multiplyScalar(2/clip.dot(corner));
    a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    state.projection.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    const update=renderer.shadowMap.needsUpdate,bg=scene.background;
    const added=[];
    function include(o) {
      if(!o.layers.isEnabled(layer)) {o.layers.enable(layer);added.push(o);}
    }
    scene.traverseVisible(o=>{if(o.isLight) include(o);});
    g.traverseVisible(o=>{if(o.isMesh && o.material!==info.polished)include(o);});
    renderer.getClearColor(clear);
    try {
      renderer.shadowMap.needsUpdate=false;
      scene.background=null;
      renderer.setClearColor(0,0);
      renderer.setRenderTarget(target);
      renderer.render(scene,cam);
      state.mix.value=1;
      state.map.value=target.texture;
    } finally {
      for(const o of added)o.layers.disable(layer);
      renderer.setRenderTarget(old);
      renderer.setClearColor(clear,alpha);
      renderer.shadowMap.needsUpdate=update;
      scene.background=bg;
    }
  };
}
