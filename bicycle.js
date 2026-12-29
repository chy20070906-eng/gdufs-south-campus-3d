// A simulated ride, independent of any real campus bike service. The exported
// scene has the racks and parked bicycles. This is the rider's foreground rig.
import * as THREE from './vendor/three/build/three.module.min.js';
import { mergeGeometries } from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';
const {sin,cos}=Math;

// Local Y is height above the ground, -Z faces forward. Horizontal pivots
// preserve the model's physical scale as the user looks down at the bars.
export function makeBike(parent) {
  const body=new THREE.Group(), head=new THREE.Group(), wheel=new THREE.Group();
  parent.add(body);
  body.add(head);
  head.position.set(0,0,-.639);
  head.add(wheel);
  wheel.position.set(0,.412,-.082);
  body.name='模拟骑行';
  body.visible=false;
  const steel=0x9ba6a6,enamel=0x107473,rubber=0x213036,
    leather=0x763e21,basket=0x44575b,chrome=0xd3d4c9,amber=0xe79a30;
  const up=new THREE.Vector3(0,1,0),bins=new Map();
  function draw(obj,color,geom) {
    if (!bins.has(obj)) bins.set(obj,new Map());
    const parts=bins.get(obj);
    if (!parts.has(color)) parts.set(color,[]);
    parts.get(color).push(geom.index?geom.toNonIndexed():geom);
  }
  function rod(a,b,r,color=steel,obj=head,top=r,n=10) {
    const base=new THREE.Vector3(...a),axis=new THREE.Vector3(...b).sub(base);
    const centre=base.clone().addScaledVector(axis,.5);
    draw(obj,color,new THREE.CylinderGeometry(top,r,axis.length(),n)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,axis.normalize()))
      .translate(...centre.toArray()));
  }
  function wire(points,r,c,obj=head) {
    draw(obj,c,new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a))),16,r,6,false));
  }
  function hoop(y,z,r,t,color,obj=wheel) {
    draw(obj,color,new THREE.TorusGeometry(r,t,9,48).rotateY(Math.PI/2).translate(0,y,z));
  }
  // Fork, down tube, fender, wheel rim and two crossing sets of spokes.
  hoop(0,0,.321,.026,rubber);
  hoop(0,0,.294,.011,chrome);
  for (let k=0;k<24;k++) {
    const a=k*Math.PI/12;
    rod([k%2?.025:-.025,.016*cos(a),.016*sin(a)],[0,.29*cos(a+.29),.29*sin(a+.29)],.0017,steel,wheel);
  }
  rod([-.054,0,0],[.054,0,0],.022,steel,wheel);
  rod([0,.48,.05],[0,.894,-.643],.032,enamel,body);
  rod([0,.795,-.702],[0,.92,-.644],.031,enamel,body);
  rod([0,.828,-.04],[0,1.145,.013],.021,chrome);
  rod([0,1.123,.014],[0,1.151,.014],.048,rubber);
  rod([0,1.152,.014],[0,1.157,.014],.039,steel);
  draw(head,enamel,new THREE.TorusGeometry(.383,.034,10,28,2.21).rotateZ(.423).rotateY(Math.PI/2)
    .translate(0,.412,-.082));
  for (const side of [-1,1]) {
    rod([.048*side,.412,-.082],[.021*side,.856,-.023],.013,enamel,head,.021);
    wire([[0,1.126,.018],[side*.108,1.126,.018],[side*.185,1.174,.07],
          [side*.278,1.166,.11]],.0135,chrome);
    const handle=(d)=>[side*(.185+d),1.174-d*.085,.07+d*.341];
    rod(handle(.008),handle(.142),.021,leather,head,.0225,18);
    for (const d of [0,.012,.128,.138]) rod(handle(d),handle(d+.007),.022,rubber);
    rod(handle(.146),handle(.148),.018,chrome);
    for(let i=0;i<12;i++) rod(handle(.017+i*.009),handle(.018+i*.009),.022,0x573727);
    rod([side*.17,1.168,.065],[side*.17,1.135,.013],.012,rubber);
    rod([side*.166,1.135,.013],[side*.285,1.122,.027],.009,steel,head,.007);
    wire([[side*.17,1.137,.021],[side*.099,1.08,-.048],[-side*.068,1.024,-.064],
          [-side*.045,.84,-.069]],.0046,rubber);
    // Tapered rectangular wire basket. Limit draw calls by batching below.
    for(let j=0;j<8;j++) {
      const f=j/7;
      rod([side*.156,.867,-.109-.229*f],[side*.204,1.109,-.094-.3*f],.0028,basket);
      rod([-.156+.312*f,.867,-.224+side*.114],[ -.204+.408*f,1.109,-.244+side*.15],.0028,basket);
    }
    for(let j=0;j<=4;j++) {
      const t=j/4,w=.156+.048*t,d=.114+.036*t,y=.867+.242*t,z=-.224-.02*t,r=j===4?.006:.003;
      rod([w*side,y,z-d],[w*side,y,z+d],r,basket);
      rod([-w,y,z+side*d],[w,y,z+side*d],r,basket);
    }
    rod([side*.128,.85,-.257],[side*.046,.433,-.092],.0055,steel);
  }
  draw(head,basket,new THREE.BoxGeometry(.312,.012,.234).translate(0,.863,-.224));
  rod([-.134,1.139,.029],[-.134,1.193,.029],.009,rubber);
  rod([-.134,1.181,.029],[-.134,1.197,.029],.033,rubber);
  draw(head,amber,new THREE.SphereGeometry(.034,24,12,0,Math.PI*2,0,Math.PI/2)
    .scale(1,.82,1).translate(-.134,1.196,.029));
  rod([-.134,1.22,.029],[-.134,1.228,.029],.007,steel);
  for (const [obj,colors] of bins) {
    for(const [color,parts] of colors) {
      const mesh=new THREE.Mesh(mergeGeometries(parts), new THREE.MeshPhongMaterial({
        color,shininess:color===chrome||color===amber?80:22,
        specular:color===chrome||color===amber?0x909eaa:0x262729,
      }));
      mesh.receiveShadow=true;
      obj.add(mesh);
    }
  }
  let steer=0;
  return {
    stop() { body.visible=false;steer=0; },
    update([x,y],yaw,angle,bank,delta,dt) {
      body.visible=true;
      body.position.set(x,0,-y);
      body.rotation.set(0,yaw,bank,'YXZ');
      steer+=(angle-steer)*Math.min(1,dt*12);
      head.rotation.y=-steer*.27;
      wheel.rotation.x-=delta/.321;
    },
  };
}
