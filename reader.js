// A local, one-copy reader exercise. Only the teaching-zone viewer owns
// this state. It never talks to a real catalogue, reader account or device.
import * as THREE from './vendor/three/build/three.module.min.js';
import {floorStops} from './roomindex.mjs';

const books=[
  ['Chinese1','走进架空层','建筑笔记','#17625a','#f3d19b',[
    '从南门方向走近教学楼时，先找地面上的影子。墙体把阳光挡在边界外，架空层却把一截路留给了行人。穿过 A 座时，留意脚下的明暗变化，再回头看一眼柱子之间夹住的风景。',
    '试着沿同一条路线走两次。第一次数一数要绕过的柱子，第二次只看头顶的梁。即使穿过同一段空间，两份记录也会很不同。模型按公开影像和口述表现架空层，柱距仍需现场量测。',
  ]],
  ['Foreign1','Along the Lake','双语散步','#304c78','#a0dcc5',[
    'Walk along the lake until a strip of water appears between the trees. Stop at the bridge. Look back. Which building did you notice first on the way here? Is it still the first one you see?',
    '沿着湖岸走，直到树隙里闪过一线水光。在桥边停一停，转过身，先前最显眼的那座教学楼还在视野中心吗？试用 along 描述走向，用 across 描述横穿水面的动作。',
  ]],
  ['Chinese2','窗里的山','空间速写','#994833','#f6dbb0',[
    '从南馆入口看向大堂，竖直的木格栅像书页的边缘。视线来到中间，格栅向两旁让开，围出一扇圆窗。窗里的山不靠远处的天空取景，它有自己的层次和颜色。',
    '往前走，直到圆窗的边缘从视野里消失。再沿着地面的条带往回退。第一条露出边缘的弧线出现在哪里？试着用三条线，画下这个位置的构图。',
  ]],
  ['Chinese3','给地图加上高度','建模手记','#78512e','#f1daa1',[
    '俯视图上的空白，可能是一片内院，也可能是一处跨层挑空。要分清两者，先翻看上下两层。内院的边线常常连续，挑空却可能在某一层突然消失。',
    '回到这座虚拟南馆，在楼层图上来回切换一楼、二楼和三楼。门厅正上方的空白只出现在二楼。支撑脚下的面与挡住去路的边界要一起变化，才不会走到半空。',
  ]],
  ['Foreign2','Changing Light','光影练习','#5d3e60','#f3c8bf',[
    'A shadow slips across the stone. A few steps away, the windows of the library have already turned gold. Keep the camera still and watch the sky change. What stays the same after sunset?',
    '找到同一个台阶，保持视线不变，切换日景、黄昏和夜景。用 golden 描述暮色中的玻璃，用 dim 形容渐暗的路面。灯光会改变空间的层次，建筑轮廓仍然能帮你找路。',
  ]],
  ['Special','沿着钟声找路','观察练习','#7a2932','#f1c78d',[
    '站在开阔的路口，找出最高的一处轮廓，再用它给自己定向。穿进两栋楼之间以后，可能只能看见钟面的一角。试试看，还要转几个弯，它才会重新出现？',
    '打开校园图，找一处远离钟楼的空地，点一下传送过去。用俯视图判断方向，再回到地面验证。模型中的钟楼是按公开资料制作的示意，观察结果只能用来描述这个三维场景。',
  ]],
].map(([key,title,series,ink,foil,pages],i)=>({key:'library'+key,title,series,ink,foil,pages,id:i+1}));

function draw(book) {
  const c=document.createElement('canvas');
  c.width=420;c.height=604;
  const g=c.getContext('2d');
  g.fillStyle=book.ink;g.fillRect(0,0,420,604);
  g.fillStyle=book.foil;g.strokeStyle=book.foil;g.lineWidth=2;
  g.font='600 19px system-ui,sans-serif';
  g.fillText('南馆漫游  /  0'+book.id,46,59);
  g.fillRect(47,83,331,2);
  g.font='bold 49px Georgia,serif';g.fillText(book.title,44,166,332);
  g.font='22px system-ui,sans-serif';g.fillText(book.series,47,221);
  for(let j=0;j<13;j++){
    g.beginPath();
    for(let k=0;k<90;k++){
      const t=k/89;
      const y=432+10*j+56*Math.sin(7*t+book.id+j/7)-21*Math.sin(14*t+book.id);
      if(k)g.lineTo(420*t,y);else g.moveTo(0,y);
    }
    g.stroke();
  }
  g.beginPath();g.arc(301,308,44,0,Math.PI*2);g.fill();
  g.fillStyle='#041b252a';g.fillRect(0,0,20,604);
  g.fillStyle='#fff7b844';g.fillRect(21,0,2,604);
  return c;
}

// Reparent the same physical book onto the check pad, shelf or hand.
function copy(book) {
  const volume=new THREE.Group(),geo=new THREE.BoxGeometry();
  const add=(x,z,w,d,c)=>{
    const piece=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c}));
    piece.scale.set(w,.247,d);
    piece.position.set(x,0,z);
    volume.add(piece);
  };
  add(.002,0,.161,.026,0xfff5dc);
  add(-.081,0,.01,.034,book.ink);
  for(const s of [-1,1])add(0,.015*s,.172,.004,book.ink);
  const texture=new THREE.CanvasTexture(draw(book));
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  const cover=new THREE.Mesh(new THREE.PlaneGeometry(.172,.247),new THREE.MeshBasicMaterial({map:texture}));
  cover.position.z=.0176;
  volume.add(cover);
  return volume;
}

export function makeReader({root,plan,service,open,go,sound,wake}) {
  const byKey=new Map();
  for(let n=1;n<=plan.count;n++) for(const stop of floorStops(plan,n))
    byKey.set(stop.o.key,stop);
  const dialog=document.querySelector('#reader');
  const tabs=dialog.querySelector('#reader-tabs'),title=dialog.querySelector('h2');
  const note=dialog.querySelector('#reader-note'),content=dialog.querySelector('#reader-body');
  const via=dialog.querySelector('#reader-via'),carry=document.querySelector('#carry');
  const assets=new Map();
  const shelves=new Map();
  let held,borrowed=false,origin='',mode='desk',here=1,tab='',item;
  const get=book=>{
    if(!assets.has(book)) assets.set(book,copy(book));
    return assets.get(book);
  };
  function change(book,checked=false) {
    if(held && held!==book) {
      const parent=shelves.get(held.key);
      if(parent) onShelf(parent,held);
      else get(held).removeFromParent();
    }
    held=book;
    borrowed=checked;
    item=held?get(held):null;
    carry.hidden=!held;
    carry.dataset.state=held?(borrowed?'borrowed':'picked'):'empty';
    carry.querySelector('span').textContent=borrowed?'已借读本':'随身读本';
    sound('switch');
    wake();
  }
  function onShelf(group,book) {
    const obj=get(book);
    group.add(obj);
    obj.visible=true;
    obj.position.set(0,.128,0);
    obj.rotation.set(0,Math.PI/2,0);
    obj.scale.setScalar(1);
  }
  function mount(group,o) {
    const book=books.find(b=>b.key===o.key);
    if(!book)return;
    const shelf=new THREE.Group();
    shelf.position.set(-o.width/2+.913,.768,-o.depth/2);
    group.add(shelf);
    shelves.set(o.key,shelf);
    if(held!==book)onShelf(shelf,book);
    return ()=>{
      if(held!==book)get(book).removeFromParent();
      shelves.delete(o.key);
    };
  }
  function update(camera,atPad,hide,bob) {
    if(!item)return;
    item.visible=!hide;
    if(hide)return;
    if(atPad) {
      if(item.parent!==service.pad)service.pad.add(item);
      item.position.set(0,0,0);
      item.rotation.set(-Math.PI/2,0,.12);
      item.scale.setScalar(1);
    } else {
      if(item.parent!==root)root.add(item);
      const h=.324*Math.tan(camera.fov*Math.PI/360)/camera.zoom;
      const a=Math.min(1,camera.aspect);
      item.position.set(h*(.54*camera.aspect),h*(-.561+bob*.711),-.324);
      item.position.applyQuaternion(camera.quaternion).add(camera.position);
      item.quaternion.copy(camera.quaternion);
      item.rotateZ(-.159);
      item.rotateX(-.56);
      item.rotateY(-.155);
      item.scale.setScalar(.455*a);
    }
  }

  function el(parent,name,value,cls) {
    const node=document.createElement(name);
    if(value)node.textContent=value;
    if(cls)node.className=cls;
    parent.append(node);
    return node;
  }
  function button(parent,text,doIt,cls) {
    const b=el(parent,'button',text,cls);
    b.type='button';b.onclick=doIt;
    return b;
  }
  function page(head,section) {
    tab=section;
    title.textContent=head;
    note.textContent='';
    tabs.replaceChildren();
    content.replaceChildren();
    const add=(name,id,fn)=>{
      const b=button(tabs,name,fn);
      b.setAttribute('aria-pressed',String(tab===id));
      b.dataset.page=id;
    };
    add('楼层服务','desk',()=>floors(here));
    add('找一本书','catalogue',list);
    if(held)add(borrowed?'已借读本':'随身读本','held',()=>details(held));
    dialog.scrollTop=0;
  }
  function travel(key){
    const dest=byKey.get(key);
    if(go(plan,dest.n,dest,via.checked)) dialog.close();
    else note.textContent=via.checked?'这里无法开始步行。可取消「步行前往」后直接传送。':'这里暂时不能传送。';
  }
  function floors(n) {
    page('南馆 · 楼层服务','desk');
    const levels=el(content,'div','','reader-floors');
    for(let i=1;i<=plan.count;i++) {
      button(levels,i+'F',()=>floors(i)).setAttribute('aria-pressed',String(i===n));
    }
    const box=el(content,'div','','reader-grid');
    for(const stop of byKey.values()) {
      if(stop.n!==n || !['room','venue'].includes(stop.type)) continue;
      button(box,stop.title,()=>travel(stop.o.key)).dataset.stop=stop.o.key;
    }
    el(content,'small','点名称前往。楼层依据校方公开资料，房间、设备与通道位置为示意。');
  }
  function image(parent,book) {
    const img=el(parent,'img');
    img.alt='';
    img.src=draw(book).toDataURL();
  }
  function list(){
    page('南馆 · 漫游书架','catalogue');
    const grid=el(content,'div','','books');
    for(const book of books) {
      const b=button(grid,'',()=>details(book));
      b.dataset.book=String(book.id);
      image(b,book);
      const caption=el(b,'div',book.title);
      const shelf=byKey.get(book.key);
      const status=held===book?(borrowed?'已借出':'在手中'):origin===book.key?'当前书架':shelf.n+'F · '+shelf.title;
      el(caption,'small',status);
    }
  }
  function details(book) {
    const shelf=byKey.get(book.key);
    const has=held===book,atShelf=origin===book.key,checkout=mode==='loan';
    page(checkout?'南馆 · 自助借还':has?'随身读本':'南馆 · 选书',has?'held':'catalogue');
    const wrap=el(content,'div','','reader-focus');
    image(wrap,book);
    const info=el(wrap,'div');
    el(info,'small',book.series+' · '+shelf.n+'F '+shelf.title);
    el(info,'h3',book.title);
    const status=has?(borrowed?'已借出，随时可以翻阅。':'已取书，可在自助机办理模拟借阅。'):
      atShelf?'就在这张选书桌上。':'到书架所在房间，按 E 开门，走进去后按 Q 取书。';
    el(info,'p',status);
    const tasks=el(info,'div','','reader-choices');
    function action(label,fn,main=false) {
      return button(tasks,label,fn,main?'reader-main':'');
    }
    if(has) {
      if(checkout) {
        if(borrowed)action('归还读本',()=>{
          change(null);list();note.textContent='已归还《'+book.title+'》。';
        },true);
        else action('确认借出',()=>{
          change(book,true);details(book);note.textContent='借阅完成，离开设备后可按 B 翻阅。';
        },true);
      } else {
        action(borrowed?'去自助还书':'去自助借书',()=>travel('librarySelf'),!borrowed);
      }
      action('翻开读本',()=>read(book,0),borrowed&&!checkout);
      if(!borrowed && atShelf)action('放回书架',()=>{change(null);list();note.textContent='读本已放回书架。';});
    } else if(atShelf && !held){
      action('拿起读本',()=>{change(book);details(book);},true);
      action('试读',()=>read(book,0));
    } else if(held){
      el(info,'small','一次可拿一本。请先放回或归还手中的读本。');
      action('查看手中读本',()=>details(held),true);
    } else {
      action('前往书架',()=>travel(book.key),true);
      action('试读',()=>read(book,0));
    }
  }
  function read(book,k) {
    page(book.title,held===book?'held':'catalogue');
    const leaf=el(content,'article','','reader-page');
    el(leaf,'small',book.series+'    /    '+(k+1)+' / '+book.pages.length);
    el(leaf,'p',book.pages[k]);
    const tasks=el(content,'div','','reader-choices');
    button(tasks,'返回封面',()=>details(book));
    if(k)button(tasks,'上一页',()=>read(book,k-1));
    if(k+1<book.pages.length)button(tasks,'下一页',()=>read(book,k+1),'reader-main');
  }
  function show(which,key='',level=1){
    mode=which;origin=key;here=level;
    via.checked=false;
    const local=books.find(b=>b.key===key);
    if(which==='desk')floors(here);
    else if(which==='shelf' && local)details(local);
    else if(held && (which==='loan'||which==='hand'))details(held);
    else {
      list();
      if(which==='loan')note.textContent='手中还没有书。选一本读本，前往书架取书。';
    }
    open(dialog);
  }
  carry.onclick=()=>{if(held)show('hand');};
  return {mount,update,show,selectable:key=>books.some(b=>b.key===key)};
}
