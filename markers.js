// Original poster layouts. Source photographs are never loaded by the app.
import * as THREE from 'three';

function noticeCase(root,frame) {
  const board=new THREE.Group();
  const {center:[x,y],out:[u,v]}=frame;
  board.position.set(x,0,-y);
  board.rotation.y=Math.atan2(u,-v);
  function sheet(px,py,z,w,h,draw) {
    const c=document.createElement('canvas');
    c.width=1024;
    c.height=Math.round(c.width*h/w);
    const g=c.getContext('2d');
    g.textBaseline='middle';
    draw(g,c);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
    m.position.set(px,py,z);
    if (z<0) m.rotation.y=Math.PI;
    board.add(m);
  }
  for (const s of [-1,1]) {
    sheet(0,2.464,s*(s>0?.151:.127),6.11,.262,(g,c)=>{
      const metal=g.createLinearGradient(0,0,989,27);
      for(const [t,tint] of [[0,'#9eaaa6'],[.24,'#d4d9cc'],[.53,'#9caaa8'],[.64,'#bec2b6'],[.82,'#979f98'],[1,'#dee4e0']])
        metal.addColorStop(t,tint);
      g.fillStyle=metal;g.fillRect(0,0,1024,c.height);
      g.fillStyle='#8e281e';g.font='bold 34px system-ui';g.textAlign='center';
      g.shadowColor='#63231e77';g.shadowBlur=1;g.shadowOffsetY=2;
      [...'宣传栏'].forEach((letter,i)=>g.fillText(letter,512+(i-1)*202,22));
    });
    for (const j of [-1,1]) {
      const left=s*j<0;
      sheet(j*1.47,1.602,s*.152,2.747,1.272,(g,c)=>{
        g.fillStyle=s===1?(left?'#a31f16':'#be3420'):(left?'#9b3f32':'#104f4c');
        g.fillRect(0,0,1024,c.height);
        g.fillStyle=s===1?'#de5d33':left?'#ca7250':'#23716a';
        for(let i=0;i<26;i++){
          const v=Math.sin(i*.398)*92;
          g.fillRect(i*43,375+v,32,235);
        }
        g.fillStyle='#fee9bb';
        g.font='bold 32px system-ui';
        g.fillText('博学楼   /   A 座      ·      漫游示意',64,69);
        g.fillStyle='#fff8e4';
        g.font='bold 73px system-ui';
        g.fillText(left?'穿过架空层，遇见中庭':'从这里上楼',64,177);
        g.font='36px system-ui';
        g.fillText(left?'庭院中央是升旗台，西侧是 B 座钟楼。':'近楼梯可步行上楼，也可以打开楼层地图。',64,259);
        g.fillText(left?'沿两旁的树列走到十字步道。':'连廊可通往 B 座，通行楼层待核实。',64,327);
      });
    }
  }
  root.add(board);
}

const distance=([a,b],[c,d])=>Math.hypot(a-c,b-d);
export function outdoorActions(root,walk,maps,openDialog) {
  const {landmarks:marks,front}=walk;
  noticeCase(root,marks.notice);
  const keepsake=document.querySelector('#keepsake');
  const save=keepsake.querySelector('#save-map');
  const display=keepsake.querySelector('img');
  function map() {
    if (!save.hasAttribute('href')) display.src=save.href=maps.poster().toDataURL('image/png');
    openDialog(keepsake);
  }
  const notes=[
    [marks.notice,4.6,'阅读宣传栏','博学楼 A 座 · 架空层',
      '穿过柱廊，正前方能看到中庭旗杆。朝左看，钟楼在 B 座一侧。架空层里有两架折返楼梯，走上二楼至五楼可以通过连廊去 B 座。\n\n架空层有实景依据。宣传栏参考校方照片，具体柱位、楼梯、连廊开口和看板摆放均为推定。'],
    [marks.southwest,8,'查看校门','教学区西南门',
      '校方出行改造报道可以看到两座红砖岗亭、白色压顶和一侧的有顶通道。过门沿路往右，在横道向左看即可见 A 座。\n\n门区为模拟复原。地图数据标注为受限入口，请以学校实际通行规定为准。'],
    [marks.court,6.2,'了解中庭','博学楼 · 中庭',
      '学校曾在南校区教学楼 A 座中庭举行升旗活动。校方 2022 年航拍中可见交叉步道、深色砖铺、树冠和红色基座。面向橙色窗框，左边是钟楼。\n\n铺地纹样、旗杆位置和高度尚未实测。'],
    [marks.shore,10,'了解语心湖','语心湖 · 弧形亲水台',
      '校方航拍中可以从弧形平台望向湖面和连续的拱桥。过桥可在博学楼和崇实楼之间穿行。\n\n湖岸来自开放地图。踏步、桥位、护栏与照明为推定占位。'],
    [front,7.7,'阅读校门说明','正门 · 校名墙',
      '校方航拍与 2025 年校道改造照片可见正门校名墙、两列校道与路侧树池。沿中央绿岛和两侧校道能望向图书馆。\n\n文字为系统字体排版，未使用校徽或校名书法。'],
  ];
  return (p,indoor)=>{
    const {center,out}=marks.copy;
    if (!indoor && distance(p,center)<4.52 && (p[0]-center[0])*out[0]+(p[1]-center[1])*out[1]>.9) {
      return {title:'制作纪念地图',run:map};
    }
    const note=notes.find(([m,r])=>(!indoor || m===marks.notice) && distance(p,m.center)<r);
    if (note) return {title:note[2],run(){
      const dialog=document.querySelector('#reading');
      dialog.querySelector('h2').textContent=note[3];
      dialog.querySelector('p').textContent=note[4];
      openDialog(dialog);
    }};
    return null;
  };
}
