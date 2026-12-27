// All entrance treatments, signs, planting and furniture are illustrative.
import * as THREE from './vendor/three/build/three.module.min.js';

export function localPoint({center:[x,y], out:[u,v]}, side, depth) {
  return [x - v*side + u*depth, y + u*side + v*depth];
}

// Chosen for a clear view of each entrance, not real access points.
export const lakeSpot = [42,87];
export function approach(door) {
  const distance = {lab:7,art:7,b8:10,library:18,B:21.25}[door.id] ?? 15.5;
  return localPoint(door,0,distance);
}

function sign(text, caption) {
  if (typeof document==='undefined') {
    return new THREE.Mesh(new THREE.PlaneGeometry(7.8,.9),new THREE.MeshBasicMaterial({color:0x11574e}));
  }
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = 176;
  const g = c.getContext('2d');
  g.fillStyle = '#11574e';
  g.fillRect(0,0,c.width,c.height);
  g.fillStyle = '#d6b774';
  g.fillRect(0,167,1536,9);
  g.fillRect(46,43,10,87);
  g.textBaseline = 'middle';
  g.fillStyle = '#fffdf4';
  g.font = 'bold 88px "Noto Sans CJK SC", sans-serif';
  g.fillText(text, 100, 78, 750);
  g.textAlign = 'right';
  g.font = 'bold 49px system-ui';
  g.fillStyle = '#c5e6da';
  g.fillText(caption, 1470, 87, 565);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(7.8,.9),
    new THREE.MeshBasicMaterial({map:texture}));
}

function addDoor(parent, title, caption) {
  const plaque = sign(title,caption);
  plaque.position.set(0,3.715,3.53);
  parent.add(plaque);
  const exit=sign('出 口','EXIT');
  exit.scale.set(.59,.49,1);
  exit.rotation.y=Math.PI;
  exit.position.set(0,3.555,-.275);
  parent.add(exit);
  const glass = new THREE.MeshStandardMaterial({color:0x76b2bd, transparent:true,
    opacity:.38, depthWrite:false, roughness:.3, side:THREE.DoubleSide});
  const metal = new THREE.MeshStandardMaterial({color:0x264850});
  const strip = new THREE.MeshBasicMaterial({color:0xfdeed6});
  const leaf = new THREE.Group();
  function bar(x,y,z,w,h,d,material) {
    const part = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    part.position.set(x,y,z);
    leaf.add(part);
  }
  const window = new THREE.Mesh(new THREE.PlaneGeometry(2.34,3.17),glass);
  window.position.y = 1.705;
  leaf.add(window);
  for (const s of [-1,1]) {
    bar(s*1.165,1.705,0,.07,3.25,.10,metal);
    bar(.94,1.28,s*.11,.045,.75,.065,strip);
    for (const h of [1,1.56]) bar(.94,h,s*.06,.04,.045,.12,metal);
  }
  for (const h of [.15,3.27]) bar(0,h,0,2.4,.11,.1,metal);
  for (const h of [1.04,1.16]) bar(0,h,0,2.29,.035,.018,strip);
  const other = leaf.clone();
  other.rotation.y = Math.PI;
  plaque.name='入口标识';
  exit.name='出口标识';
  leaf.name='左门扇';
  other.name='右门扇';
  parent.add(leaf,other);
  return amount => {
    // Slide parallel to the facade, outside its window trim.
    leaf.position.set(-1.2 - amount*2.41,0,.34);
    other.position.set(-leaf.position.x,0,.34);
  };
}

const captions = {
  A:'TEACHING  A', B:'TEACHING  B', C:'TEACHING  C', D:'TEACHING  D',
  teaching:'TEACHING  E – G', lab:'LABORATORY', library:'LIBRARY',
  hall:'AUDITORIUM', art:'ARTS', b8:'LECTURE HALL  B8',
};

export function buildOutdoors(root, doors, sites) {
  const benches = [], obstacles = [];
  const motions = new Map();
  const dummy = new THREE.Object3D();
  const cube = new THREE.BoxGeometry();
  const bush = new THREE.DodecahedronGeometry(1);
  const pole = new THREE.CylinderGeometry(.5,.5,1,9);

  let seed = 135;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const door of doors) {
    const [u,v] = door.out;
    const group = new THREE.Group();
    group.rotation.y = Math.atan2(u,-v);
    group.position.set(door.center[0],0,-door.center[1]);
    const instances = new Map();
    group.userData.entrance=door.id;
    root.add(group);
    const slide = addDoor(group,sites.get(door.id).title,captions[door.id]);
    slide(0);
    motions.set(door.id,slide);

    let partName='门前铺地';
    function piece(x,y,z,w,h,d,color,geometry=cube,tilt=0) {
      dummy.position.set(x,y,z);
      dummy.rotation.set(0,0,tilt);
      dummy.scale.set(w,h,d);
      dummy.updateMatrix();
      if (!instances.has(geometry)) instances.set(geometry,[]);
      instances.get(geometry).push([dummy.matrix.clone(),color,partName]);
    }
    function block(x,z,w,d,kind) {
      partName=kind+' '+(obstacles.length+1);
      obstacles.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) =>
        localPoint(door,x+a*w/2,z+b*d/2)));
    }
    const length = ({library:21,lab:8,art:8,b8:12,B:22})[door.id] || 18;
    // Fine paving joints and contrasting border bands.
    piece(0,.036,length/2,8,.072,length,0xb4b4a7);
    for (let i=0; i<length; i++) {
      for (let k=0; k<5; k++) {
        piece((k-2)*1.44,.067,i+.5,1.416,.024,.979,
          [0xe5e2d6,0xdddacf,0xe4e0d3][(i+k*2)%3]);
      }
    }
    for (const s of [-1,1]) {
      partName='门前铺地';
      piece(s*3.8,.057,length/2,.36,.055,length,0x988574);
      piece(s*3.57,.078,length/2,.08,.023,length,0xe2c28e);
      // Low stone planters, shrubs and small flowers.
      for (const z of (length>14 ? [3.6,11.7] : [3.3])) {
        const x = s*4.5;
        block(x,z,1.26,3.05,'花池');
        piece(x,.25,z,1.16,.5,3,0xcdbfab);
        piece(x,.51,z,1.25,.10,3.04,0xfff0db);
        piece(x,.57,z,1.03,.04,2.87,0x736a56);
        for (let i=0; i<18; i++) {
          const a=x+(random()-.5)*.77, b=z+(random()-.5)*2.56;
          const high=.26+random()*.24;
          piece(a,.65,b,.32,high,.36,[0x699953,0x3b784d,0x90ad52][i%3],bush);
          piece(a,.69+high*.89,b,.119,.102,.11,i%3?0xcf4875:0xf6a36b,bush);
        }
      }
      if (length<14) continue;
      const bx = s*4.3, bz = 7.55;
      benches.push({point:localPoint(door,bx,bz),dir:[s*v,-s*u]});
      block(bx,bz,.82,2.35,'长椅');
      for (let j=-2;j<=2;j++) {
        piece(bx+.128*j,.46,bz,.117,.066,2.3,0xb87040);
      }
      for (const j of [-1,1]) {
        piece(bx,.24,bz+j*.91,.46,.45,.08,0x385152);
        piece(bx+s*.29,.73,bz+j*.91,.055,.61,.075,0x385152);
      }
      for (let j=0;j<3;j++) piece(bx+s*.32,.705+j*.146,bz,.06,.13,2.3,0xb16b37);
      const lx = s*4.5;
      block(lx,15,.45,.45,'庭灯');
      piece(lx,.24,15,.43,.45,.43,0x4c6262,pole);
      piece(lx,2.38,15,.126,4.72,.126,0x3b5459,pole);
      piece(lx,4.54,15,.39,.55,.39,0xfff7d2,pole);
      piece(lx,4.84,15,.62,.105,.62,0x2d4945,pole);
      // Garden trees flank the approach, well clear of the door and road.
      for (const z of [6,14]) {
        const x = s*7.8;
        block(x,z,.64,.64,'门前树');
        piece(x,2.1,z,.5,4.2,.5,0x765344,pole);
        for (let j=0;j<8;j++) {
          const a = Math.PI*j/4;
          const r = 1.56+random()*.61;
          piece(x+Math.sin(a)*1.57,4.9+random()*1.55,z+Math.cos(a)*1.44,
            r,r*.94,r, [0x58a070,0x6a9c5a,0x8ebb69,0x53936b][j%4],bush,a);
        }
      }
    }
    for (const [geometry,batch] of instances) {
      const mesh = new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial(),batch.length);
      batch.forEach(([matrix,color],index) => {
        mesh.setMatrixAt(index,matrix);
        mesh.setColorAt(index,new THREE.Color(color));
      });
      if (typeof document==='undefined') mesh.userData.parts=batch.map(item=>item[2]);
      mesh.receiveShadow = mesh.castShadow = true;
      group.add(mesh);
    }
  }
  return {motions,obstacles,benches};
}

export function makeSky(root) {
  // A distant, non-geographic horizon. Depth write is off so the sky
  // cannot hide a distant campus mesh or affect the overview bounds.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(840,40,20),new THREE.ShaderMaterial({
    side:THREE.BackSide, depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 direction;
      void main(){
        vec3 p=normalize(direction);
        vec3 c=mix(vec3(.92,.965,.935),vec3(.19,.58,.95),smoothstep(.0,.63,p.y));
        float sun=max(dot(normalize(vec3(.7,.55,-.3)),p),0.);
        c+=vec3(.98,.81,.52)*(.3*pow(sun,20.)+.88*pow(sun,900.));
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder=-2;
  root.add(sky);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),
    new THREE.MeshLambertMaterial({color:0xc2d9a9}));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-.05;
  root.add(ground);
  return sky;
}
