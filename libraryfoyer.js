// Library lobby in entrance coordinates. Fixed architectural elements and
// the matching colliders share a frame with tools/library.py.
import * as THREE from './vendor/three/build/three.module.min.js';

const ink=0x27333d,nut=0x6b3828,blue=0x1f6674,paper=0xe9e6db,
  oak=0xa76a44,grey=0xb6bdbc,gold=0xdaa855,stone=0xe2ded6;
const turn=Math.PI/2;

function lettering(room,x,t,y,w,h,value,angle=0,fg='#ffe3a1',background=null) {
  if (typeof document==='undefined')return;
  const c=document.createElement('canvas');
  c.width=768;c.height=Math.max(80,Math.round(c.width*h/w));
  const ctx=c.getContext('2d');
  if(background){ctx.fillStyle=background;ctx.fillRect(0,0,c.width,c.height);}
  ctx.font='600 '+Math.round(c.height*.665)+'px sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
  ctx.fillText(value,c.width*.5,c.height*.5,c.width*.945);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map,transparent:!background,depthWrite:!!background}));
  mesh.rotation.y=angle;
  mesh.position.set(x,y,-t);
  room.add(mesh);
  return mesh;
}

export function installFoyer({room,plan,world,block,box,bench,plant,exhibits}) {
  const post=(x,t,y,w,d,h,c)=>box(x,t,y+.024,w,d,h,c);
  // Fins, screen and sculptural stand are part of the Blender building.
  block(0,12.073,13.152,.773,'文化墙');
  block(0,11.051,2.231,1.161,'凤凰台');
  block(0,10.991,3.857,.877,'木雕示意');
  lettering(room,0,10.533,.395,1.61,.389,'凤    凰    台');
  lettering(room,0,10.431,.112,1.482,.121,'原创示意   /   南馆大堂');

  // Service counter at the right as seen when looking at the round window.
  block(6.529,7.855,1.316,5.801,'总服务台');
  post(6.52,7.855,.527,1.207,5.722,1.035,nut);
  post(6.52,7.855,1.066,1.334,5.828,.096,paper);
  post(5.914,7.855,.173,.062,5.721,.134,grey);
  for(let i=0;i<31;i++)
    post(5.91,5.064+i*.186,.62,.013,.113,.747,0x773e2e);
  post(6.539,7.855,3.333,.889,5.938,.202,oak);
  post(6.046,7.855,3.339,.166,5.981,.419,nut);
  post(6.032,7.855,3.115,.175,5.978,.043,gold);
  lettering(room,5.951,7.855,3.363,5.151,.38,'总服务台     /     READER  SERVICES',-turn);
  for (const t of [5.336,10.372])
    post(6.879,t,2.118,.112,.086,2.075,grey);
  for(let i=0;i<3;i++) {
    const t=5.968+i*1.881;
    post(6.473,t,1.157,.264,.362,.022,ink);
    post(6.473,t,1.297,.074,.056,.251,ink);
    post(6.473,t,1.508,.076,.581,.379,ink);
    post(6.514,t,1.514,.01,.544,.342,blue);
    post(6.77,t,1.133,.15,.45,.028,ink);
    post(6.121,t-.53,1.216,.117,.257,.196,i===2?blue:oak);
    for(let j=0;j<3;j++)
      post(6.142,t+.453,1.127+j*.021,.236,.321,.02,j===2?paper:grey);
  }
  // Self-check units flank the approach with a clear walk down the middle.
  for(const s of [-1,1]) {
    const x=3.327*s,t=4.079;
    block(x,t,1.138,.884,'自助借还机');
    post(x,t,.061,1.054,.828,.115,ink);
    post(x,t+.138,.733,.832,.446,1.282,0xd5d8d5);
    post(x,t-.011,.978,1.128,.846,.12,blue);
    post(x,t-.099,1.049,.533,.478,.014,stone);
    post(x,t+.157,1.552,.969,.255,.969,paper);
    post(x,t+.023,1.599,.803,.043,.54,ink);
    post(x,t-.097,1.218,.44,.102,.067,ink);
    post(x,t-.159,1.218,.317,.025,.023,0xb6d99b);
    post(x,t+.027,1.599,.749,.053,.482,blue);
    lettering(room,x,t-.004,1.599,.721,.229,s>0?'自助借还':'楼层导览',0,'#deffff');
  }

  // Lockers on the approach to the reader lifts. The door marked by the
  // handle is a toy animation with no connection to actual library systems.
  const x=-10.32,t=5.774;
  block(x,t,3.18,.829,'存包柜');
  block(x,t-.632,.492,.477,'活动柜门回转范围');
  box(x,t+.204,1.064,3.18,.399,2.109,ink);
  box(x,t,2.096,3.21,.803,.07,grey);
  box(x,t,.072,3.196,.792,.12,ink);
  for(let col=0;col<7;col++) for(let row=0;row<5;row++){
    const u=x+(col-3)*.45,y=.326+.382*row;
    box(u+.22,t,y,.013,.72,.389,grey);
    box(u,t,y-.189,.45,.716,.017,grey);
    if(col===3&&row===2)continue;
    box(u,t-.357,y,.434,.042,.366,(col+row)%3?stone:grey);
    box(u+.137,t-.396,y,.021,.051,.116,ink);
    box(u-.075,t-.388,y+.098,.131,.021,.046,paper);
  }
  lettering(room,x,t-.419,1.943,.974,.203,'存包处   /   示意',0,'#ecf6f0','#1a505e');
  const holder=new THREE.Group();
  holder.name='存包柜 · 活动门';holder.position.set(x-.222,1.09,-(t-.363));room.add(holder);
  for(const [u,z,w,d,h,col] of [[.221,0,.435,.044,.361,blue],[.36,.038,.028,.048,.118,gold]]) {
    const piece=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:col}));
    piece.position.set(u,0,z);piece.castShadow=piece.receiveShadow=true;
    holder.add(piece);
  }
  box(x,t-.126,.943,.289,.284,.047,0xa53725);
  box(x,t-.124,.985,.255,.274,.031,gold);

  // Set out the reading benches beyond the high central bay.
  for(const s of [-1,1]) {
    bench(s*11.065,1.881);
    plant(s*13.324,2.49);
  }
  plant(7.283,4.249);
  plant(-5.183,11.086);

  const points=Object.fromEntries(plan.foyer.points.map(item=>[item.key,item.spot]));
  const card=(key,title,heading,text,mode)=>exhibits.push({id:'library',
    point:points[key],title,heading,text,mode});
  card('libraryPhoenix','翻开书页','凤凰台与文化墙',
    '南馆在 2022 年完成大堂文化墙。两边是木纹格栅，圆窗里是岭南山景。凤凰根雕和山景在这里用原创几何示意。');
  card('libraryDesk','查看楼层索引','南馆 · 服务台','翻阅六层的服务项目。','desk');
  card('librarySelf','体验自助借还','自助借还','本地模拟借还。','loan');
  card('libraryLockers','打开示意柜门','存包柜','模拟开关柜门。','locker');
  exhibits.push({id:'library',point:world(-3.327,2.887),title:'查看楼层索引',
    heading:'图书馆',text:'查看本层索引。',mode:'desk'});
  const locker=exhibits.find(i=>i.mode==='locker');
  const pad=new THREE.Group();
  pad.position.set(3.327,1.104,-3.931);
  room.add(pad);
  const check=points.librarySelf;
  let open=false,from=0,start=-1;
  return {
    pad,check,
    animate(now,instant=false){
      if(start<0)return false;
      const q=instant?1:Math.max(0,Math.min(1,(now-start)/441));
      holder.rotation.y=from+q*q*(3-2*q)*((open?-1.639:0)-from);
      if(q===1)start=-1;
      return q<1;
    },
    toggle(){
      open=!open;
      from=holder.rotation.y;
      start=performance.now();
      locker.title=open?'关上示意柜门':'打开示意柜门';
      return open;
    },
  };
}
