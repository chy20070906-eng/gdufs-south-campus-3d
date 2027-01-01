// Reflection of the foyer landmark on the entrance stone. Reuse the visible
// geometry, lights and procedural shaders on an isolated camera layer. No
// assets, environment maps or floor geometry are rendered recursively.
import * as THREE from './vendor/three/build/three.module.min.js';

export function foyerMirror(scene,renderer,model,props,arcade=false) {
  const underBlock=o=>o.userData.siteId==='A'||o.userData.siteId==='C';
  const floors=model.children.filter(o=>arcade?
    underBlock(o)&&o.name.includes('首层地坪'):o.name.includes('深浅条带地坪'));
  if(!floors.length)return ()=>{};
  const zones=floors.map(floor=>({floor,bounds:new THREE.Box3().setFromObject(floor)}));
  const height=zones[0].bounds.max.y-.003, enabled={value:0};
  const camera=new THREE.PerspectiveCamera();
  const projection=new THREE.Matrix4(), view=new THREE.Vector3(),up=new THREE.Vector3();
  const layer=arcade?9:7;
  camera.layers.set(layer);
  const include=g=>g.traverse(o=>{if(o.isMesh)o.layers.enable(layer);});
  for(const g of model.children) {
    if(floors.includes(g))continue;
    if(arcade) {
      if((underBlock(g)&&/架空层|楼梯与井道|楼板与洞口|1F · 室内/.test(g.name))||
          g.name.includes('宣传栏')) include(g);
    } else if(g.userData.siteId==='library' && g.userData.upperStorey===2) include(g);
  }
  if(!arcade)for(const g of props.children) if(g.userData.entrance==='library') include(g);
  scene.traverse(o=>{if(o.isLight)o.layers.enable(layer);});
  const target=new THREE.WebGLRenderTarget(576,352);
  const mats=new Set();
  for(const floor of floors)floor.traverse(child=>{
    const m=child.material;
    if(!m || mats.has(m) || !(arcade?m.name==='Arcade floor':['Onyx','Marble','Quartz'].includes(m.name)))return;
    mats.add(m);
    m.customProgramCacheKey=()=> arcade?'arcade-mirror-1':'foyer-mirror-1';
    const finish=m.onBeforeCompile;
    m.onBeforeCompile=shader=>{
      finish(shader);
      shader.uniforms.reflectOn=enabled;
      shader.uniforms.planeProjection={value:projection};
      shader.uniforms.entranceMirror={value:target.texture};
      shader.uniforms.polish={value:arcade?.12:m.name==='Onyx'?.34:m.name==='Marble'?.146:.205};
      shader.uniforms.bounce={value:arcade?.61:1};
      shader.fragmentShader=`
        uniform float reflectOn, polish, bounce;
        uniform mat4 planeProjection;
        uniform sampler2D entranceMirror;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec4 projected=planeProjection*vec4(campusPosition,1.);
        vec2 tc=.5+.5*projected.xy/max(projected.w,.001);
        float border=min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y));
        vec3 eye=normalize(cameraPosition-campusPosition);
        float fres=pow(clamp(1.-eye.y,0.,1.),3.);
        float gloss=reflectOn*(polish+.29*bounce*fres)*smoothstep(.012,.102,border);
        vec2 blur=vec2(.0013,.0033)/bounce;
        tc.y+=.00072*(grain(floor(campusPosition.xz*161.))-.5);
        vec4 image=.58*texture2D(entranceMirror,tc)+.21*texture2D(entranceMirror,tc-blur)
                    +.21*texture2D(entranceMirror,tc+blur);
        vec3 shine=vec3(.194,.239,.281)*(1.-image.a)*(1.-darkness*.93)/bounce;
        outgoingLight=mix(outgoingLight,image.rgb+shine,gloss);
        #include <opaque_fragment>
      `);
    };
  });
  const last=new THREE.Matrix4(), frustum=new THREE.Frustum();
  const matrix=new THREE.Matrix4(),clear=new THREE.Color();
  let previousSky=-1;
  return (eye,fast,exposure,force=false)=>{
    if(!eye || eye.position.y-height>(arcade?3.716:4.23) || eye.position.y<=height ||
      !zones.some(({floor,bounds})=>floor.visible && bounds.distanceToPoint(eye.position)<10)) {
      enabled.value=0;
      return;
    }
    eye.updateMatrixWorld();
    matrix.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    if(!zones.some(({floor,bounds})=>floor.visible && frustum.intersectsBox(bounds))) {enabled.value=0;return;}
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

// Reflect the actual entrance planting and sun sky in the street windows of A.
// This rear-facing capture excludes the entire building, including the mirror
// itself, and restricts the draw list to the street side of its facade plane.
export function streetGlass(scene,renderer,model,group,sky,door,software) {
  const normal=new THREE.Vector3(door.out[0],0,-door.out[1]).normalize();
  const plane=new THREE.Vector3(door.center[0],0,-door.center[1]).addScaledVector(normal,.096);
  const view=new THREE.PerspectiveCamera(), ray=new THREE.Vector3();
  view.layers.set(12);
  const last=new THREE.Matrix4(), clip=new THREE.Matrix4(), reflected=new THREE.Matrix4();
  const bounds=new THREE.Box3(), frustum=new THREE.Frustum();
  const surfaces=new Set(),on={value:0};
  const target=new THREE.WebGLRenderTarget(software?448:896,software?264:532);
  sky.layers.enable(12);
  scene.traverse(o=>{if(o.isLight)o.layers.enable(12);});
  for(const g of model.children) {
    if(g.userData.siteId==='A')g.traverse(o=>{
      if(!['Arcade sash','Voile'].includes(o.material?.name))return;
      surfaces.add(o.material);
      bounds.expandByObject(o);
    });
    if(g.name.includes('棕榈与入口') || g.name.includes('西南门'))
      g.traverse(o=>{if(o.isMesh)o.layers.enable(12);});
  }
  if(!surfaces.size)return ()=>{};
  for(const mesh of group.children) if(mesh.name.includes('树冠叶簇')) {
    if(!mesh.boundingBox)mesh.computeBoundingBox();
    const box=mesh.boundingBox;
    if(box.min.z>plane.z-3) mesh.layers.enable(12);
  }
  for(const m of surfaces) {
    const finish=m.onBeforeCompile;
    m.customProgramCacheKey=()=> 'entrance-sky-1';
    m.onBeforeCompile=shader=>{
      finish(shader);
      shader.uniforms.facingRoad=on;
      shader.uniforms.windowMatrix={value:reflected};
      shader.uniforms.streetScene={value:target.texture};
      shader.uniforms.density={value:m.name==='Voile'?.107:.335};
      shader.fragmentShader=`
        uniform sampler2D streetScene;
        uniform mat4 windowMatrix;
        uniform float facingRoad,density;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec4 tc=windowMatrix*vec4(campusPosition,1.);
        vec2 st=.5+.5*tc.xy/max(.001,tc.w);
        vec2 pane=floor(campusPosition.xy/vec2(1.044,2.11));
        st+=.0032*(vec2(grain(pane),grain(-pane+367.))-.5);
        float clip=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
        float visible=facingRoad*smoothstep(.0,.061,clip);
        vec3 eye=normalize(cameraPosition-campusPosition);
        float fres=pow(1.-clamp(dot(eye,normalize(campusNormal)),.0,1.),3.);
        vec3 mirror=texture2D(streetScene,st).rgb*vec3(.80,.898,.94);
        outgoingLight=mix(outgoingLight,mirror,
          visible*(density+.244*fres)*(1.-.75*darkness));
        #include <opaque_fragment>
      `);
    };
  }
  let previous=-1;
  return (eye,fast,exposure,force=false)=>{
    const depth=ray.copy(eye.position).sub(plane).dot(normal);
    if(depth<=.07 || depth>101 || eye.position.y>36) { on.value=0; return; }
    eye.updateMatrixWorld();
    clip.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip);
    if(!frustum.intersectsBox(bounds)) {on.value=0;return;}
    if(on.value && !force && last.equals(clip) && previous===exposure)return;
    if(fast && software)return;
    previous=exposure;
    last.copy(clip);
    view.position.copy(eye.position).addScaledVector(normal,-2*depth);
    eye.getWorldDirection(ray).reflect(normal);
    view.up.set(0,1,0).applyQuaternion(eye.quaternion).reflect(normal);
    view.lookAt(ray.add(view.position));
    view.projectionMatrix.copy(eye.projectionMatrix);
    view.updateMatrixWorld();
    reflected.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
    const active=renderer.getRenderTarget(),dirty=renderer.shadowMap.needsUpdate;
    try {
      renderer.shadowMap.needsUpdate=false;
      renderer.setRenderTarget(target);
      renderer.render(scene,view);
      on.value=1;
    } finally {
      renderer.shadowMap.needsUpdate=dirty;
      renderer.setRenderTarget(active);
    }
  };
}
