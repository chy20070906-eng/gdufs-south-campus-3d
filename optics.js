// Procedural perspective-only camera pipeline. No downloaded LUTs, maps,
// HDR panoramas or reference pixels. Units in reconstruction are metres.
import * as THREE from 'three';

const vertexShader=`
  varying vec2 screenUV;
  void main() {
    screenUV=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }
`;
const reconstruct=`
  varying vec2 screenUV;
  uniform sampler2D distances;
  uniform vec2 texel;
  uniform vec2 slope;
  uniform vec2 planes;
  float metres(vec2 uv) {
    float d=texture2D(distances,uv).x;
    return 1./(planes.y+(1.-d)*planes.x);
  }
  vec3 positionAt(vec2 uv) {
    return vec3((uv*2.-1.)*slope,-1.)*metres(uv);
  }
  float nrand(vec2 v) {
    return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));
  }
`;
// Estimate the visible solid angle from the view-space depth buffer.
// Sampling about the geometric normal leaves flat or sloping floors clear.
// Switch sides at a depth discontinuity rather than darkening a silhouette.
const horizon=reconstruct+`
  vec3 tangentAt(vec2 uv,vec2 delta,vec3 p) {
    vec3 lo=p-positionAt(uv-delta),hi=positionAt(uv+delta)-p;
    return abs(lo.z)<abs(hi.z)?lo:hi;
  }
  void main() {
    vec2 uv=(floor(screenUV/texel)+.5)*texel;
    vec3 p=positionAt(uv);
    float z=-p.z;
    float depth=log2(1.+z)*.104;
    if(z>147.){
      gl_FragColor=vec4(1.,depth,0.,1.);
      return;
    }
    vec3 dx=tangentAt(uv,vec2(texel.x,0.),p);
    vec3 dy=tangentAt(uv,vec2(0.,texel.y),p);
    vec3 n=normalize(cross(dx,dy));
    float r=min(3.9,.91+.065*z);
    float rad=min(152.,r*.5/(texel.y*slope.y*z));
    float angle=nrand(gl_FragCoord.xy)*6.283185;
    vec2 ray=vec2(cos(angle),sin(angle));
    float occlusion=0.;
    for(int i=0;i<16;i++) {
      float t=(float(i)+.68)/16.;
      ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
      vec2 at=uv+round(ray*(1.42+rad*t*t))*texel;
      vec3 to=positionAt(at)-p;
      float rr=dot(to,to)+.000021;
      float v=dot(to,n)*inversesqrt(rr);
      float occ=max(0.,v-.049);
      float valid=step(.001,min(min(at.x,1.-at.x),min(at.y,1.-at.y)));
      occlusion+=occ*max(0.,1.-rr/(r*r))*valid;
    }
    float shade=exp2(-occlusion*.459);
    shade=mix(shade,1.,smoothstep(68.,148.,z));
    gl_FragColor=vec4(clamp(shade,.206,1.),depth,0.,1.);
  }
`;
const grade=reconstruct+`
  uniform sampler2D picture;
  uniform sampler2D ambient;
  uniform vec2 stepAO;
  uniform float amount;
  uniform float exposure;
  float shadeAt(vec2 uv,float z) {
    float sum=0.,weight=0.;
    float reference=log2(1.+z)*.104;
    for(int i=-1;i<=1;i++) {
      for(int j=-1;j<=1;j++) {
        vec2 offset=vec2(float(i),float(j));
        vec2 sampleAO=texture2D(ambient,uv+offset*stepAO*1.12).rg;
        // Do not blur a foreground railing into a bright distant wall.
        float mixWeight=exp2(-.58*dot(offset,offset)-255.*abs(sampleAO.g-reference));
        sum+=mixWeight*sampleAO.r;
        weight+=mixWeight;
      }
    }
    return (sum+.014)/(weight+.014);
  }
  float luma(vec3 rgb){return dot(vec3(.232,.678,.09),rgb);}
  vec3 resolve(vec2 uv) {
    vec3 c=texture2D(picture,uv).rgb;
    vec3 a=texture2D(picture,uv+texel*vec2(-1,0)).rgb;
    vec3 b=texture2D(picture,uv+texel*vec2(1,0)).rgb;
    vec3 u=texture2D(picture,uv+texel*vec2(0,1)).rgb;
    vec3 d=texture2D(picture,uv-texel*vec2(0,1)).rgb;
    float x=luma(a)-luma(b),y=luma(u)-luma(d);
    float variation=dot(vec2(x,y),vec2(x,y));
    if(variation<.004)return max(vec3(0.),c+.13*(c-(u+d+a+b)*.25));
    vec2 axis=normalize(vec2(y,x));
    vec3 smoothed=texture2D(picture,uv+axis*texel*.78).rgb+
                  texture2D(picture,uv-axis*texel*.78).rgb;
    return mix(c,smoothed*.5,.56);
  }
  void main() {
    vec2 uv=screenUV;
    vec3 rgb=resolve(uv);
    float z=metres(uv);
    float ao=amount>0.?shadeAt(uv,z):1.;
    rgb*=mix(vec3(1.),vec3(ao*ao,ao*ao,ao),vec3(.82,.78,.89));
    vec2 off=uv-.5;
    rgb*=exposure*(1.-.31*dot(off,off));
    // Gentle toe and shoulder retain bright skies and warm stone facades.
    rgb=pow(max(rgb,vec3(0.)),vec3(1.085))*1.105;
    vec3 shoulder=max(rgb-.75,0.);
    rgb=min(rgb,vec3(.75))+.25*shoulder/(.25+shoulder);
    rgb=mix(vec3(luma(rgb)),rgb,1.044);
    rgb+=vec3(.006,.009,.014)*max(0.,1.-luma(rgb)*2.);
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(nrand(gl_FragCoord.xy)-.5)*.0066;
  }
`;

export function makeLens(renderer,software) {
  const size=new THREE.Vector2();
  const colour=new THREE.WebGLRenderTarget(1,1,{
    colorSpace:THREE.SRGBColorSpace,
    depthTexture:new THREE.DepthTexture(1,1,THREE.UnsignedIntType),
  });
  const ao=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
  const uniforms={
    distances:{value:colour.depthTexture},
    picture:{value:colour.texture},ambient:{value:ao.texture},
    texel:{value:new THREE.Vector2()},stepAO:{value:new THREE.Vector2()},
    planes:{value:new THREE.Vector2()},slope:{value:new THREE.Vector2()},
    amount:{value:1},exposure:{value:1},
  };
  const view=new THREE.OrthographicCamera(-1,1,1,-1,0,2);
  const program=fragmentShader=>new THREE.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false,toneMapped:false,
  });
  const shadow=program(horizon), composite=program(grade);
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shadow);
  screen.frustumCulled=false;
  return (scene,camera,fast=false,exposure=1)=>{
    // Extremely slow software/WebGL fallbacks skip the extra passes during
    // motion only. The still image returns to the full drawing buffer.
    if (software && fast) return renderer.render(scene,camera);
    renderer.getDrawingBufferSize(size);
    const {x:w,y:h}=size;
    const scale=software?.47:Math.min(.79,1136/h);
    colour.setSize(w,h);
    ao.setSize(Math.ceil(w*scale),Math.ceil(h*scale));
    uniforms.texel.value.set(1/w,1/h);
    uniforms.stepAO.value.set(1/ao.width,1/ao.height);
    uniforms.planes.value.set(1/camera.near-1/camera.far,1/camera.far);
    const p=camera.projectionMatrix.elements;
    uniforms.slope.value.set(1/p[0],1/p[5]);
    uniforms.exposure.value=exposure;
    const old=renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(colour);
      renderer.render(scene,camera);
      renderer.setRenderTarget(ao);
      screen.material=shadow;
      renderer.render(screen,view);
      renderer.setRenderTarget(old);
      screen.material=composite;
      renderer.render(screen,view);
    } finally {
      renderer.setRenderTarget(old);
    }
  };
}
