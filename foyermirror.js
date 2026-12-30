// Reflection of the foyer landmark on the entrance stone. Reuse the visible
// geometry, lights and procedural shaders on an isolated camera layer. No
// assets, environment maps or floor geometry are rendered recursively.
import * as THREE from './vendor/three/build/three.module.min.js';

export function foyerMirror(scene,renderer,model,props) {
  const floor=model.children.find(o=>o.name.includes('深浅条带地坪'));
  if (!floor) return ()=>{};
  const bounds=new THREE.Box3().setFromObject(floor);
  const height=bounds.max.y-.003, enabled={value:0};
  const camera=new THREE.PerspectiveCamera();
  const projection=new THREE.Matrix4(), view=new THREE.Vector3(),up=new THREE.Vector3();
  const layer=7;
  camera.layers.set(layer);
  const include=g=>g.traverse(o=>{if(o.isMesh)o.layers.enable(layer);});
  for(const g of model.children) {
    if(g.userData.siteId==='library' && g.userData.upperStorey===2 && g!==floor) include(g);
  }
  for(const g of props.children) if(g.userData.entrance==='library') include(g);
  scene.traverse(o=>{if(o.isLight)o.layers.enable(layer);});
  const target=new THREE.WebGLRenderTarget(576,352);
  const mats=new Set();
  floor.traverse(child=>{
    const m=child.material;
    if(!m || mats.has(m) || !['Onyx','Marble','Quartz'].includes(m.name))return;
    mats.add(m);
    m.customProgramCacheKey=()=> 'foyer-mirror-1';
    const finish=m.onBeforeCompile;
    m.onBeforeCompile=shader=>{
      finish(shader);
      shader.uniforms.reflectOn=enabled;
      shader.uniforms.planeProjection={value:projection};
      shader.uniforms.entranceMirror={value:target.texture};
      shader.uniforms.polish={value:m.name==='Onyx'?.34:m.name==='Marble'?.146:.205};
      shader.fragmentShader=`
        uniform float reflectOn, polish;
        uniform mat4 planeProjection;
        uniform sampler2D entranceMirror;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec4 projected=planeProjection*vec4(campusPosition,1.);
        vec2 tc=.5+.5*projected.xy/max(projected.w,.001);
        float border=min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y));
        vec3 eye=normalize(cameraPosition-campusPosition);
        float fres=pow(clamp(1.-eye.y,0.,1.),3.);
        float gloss=reflectOn*(polish+.29*fres)*smoothstep(.012,.102,border);
        vec2 blur=vec2(.0013,.0033);
        tc.y+=.00072*(grain(floor(campusPosition.xz*161.))-.5);
        vec4 image=.58*texture2D(entranceMirror,tc)+.21*texture2D(entranceMirror,tc-blur)
                    +.21*texture2D(entranceMirror,tc+blur);
        vec3 shine=vec3(.194,.239,.281)*(1.-image.a)*(1.-darkness*.93);
        outgoingLight=mix(outgoingLight,image.rgb+shine,gloss);
        #include <opaque_fragment>
      `);
    };
  });
  const last=new THREE.Matrix4(), frustum=new THREE.Frustum();
  const matrix=new THREE.Matrix4(),clear=new THREE.Color();
  let previousSky=-1;
  return (eye,fast,exposure,force=false)=>{
    if(!eye || eye.position.y-height>4.23 || eye.position.y<=height ||
      !floor.visible || bounds.distanceToPoint(eye.position)>10) {
      enabled.value=0;
      return;
    }
    eye.updateMatrixWorld();
    matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    if(!frustum.intersectsBox(bounds)) {enabled.value=0;return;}
    if(!force && enabled.value && (fast || (last.equals(matrix)&&exposure===previousSky)))return;
    last.copy(matrix);
    previousSky=exposure;
    camera.position.copy(eye.position);
    camera.position.y=height*2-eye.position.y;
    eye.getWorldDirection(view);view.y*=-1;
    up.set(0,1,0).applyQuaternion(eye.quaternion);up.y*=-1;
    camera.up.copy(up);
    camera.lookAt(view.add(camera.position));
    camera.projectionMatrix.copy(eye.projectionMatrix);
    camera.updateMatrixWorld();
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const previous=scene.background,old=renderer.getRenderTarget();
    const alpha=renderer.getClearAlpha(),update=renderer.shadowMap.needsUpdate;
    renderer.getClearColor(clear);
    try {
      scene.background=null;
      renderer.shadowMap.needsUpdate=false;
      renderer.setClearColor(0,0);
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      enabled.value=1;
    } finally {
      renderer.setRenderTarget(old);
      renderer.setClearColor(clear,alpha);
      renderer.shadowMap.needsUpdate=update;
      scene.background=previous;
    }
  };
}
