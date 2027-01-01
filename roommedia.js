// Offline, synthetic displays. No webcam or microphone and no real student
// information. Canvas textures are shared by all monitors within one room.
import * as THREE from './vendor/three/build/three.module.min.js';

const lessons={
  law:['模拟仲裁','观点陈述  /  证据整理  /  合议'],
  tribunal:['模拟法庭 · 庭审练习','陈述观点　　举证质证　　法庭辩论'],
  workstation:['上机练习','认识工作站　 /　文件管理　 /　实践'],
  trade:['模拟交易','需求确认　　报价磋商　　合同草拟'],
  accounting:['模拟账簿','原始凭证　　记账凭证　　分类账'],
  psychology:['认知实验','观察图形　　记忆顺序　　对照结果'],
  editing:['图像编辑','分层　　构图　　色彩校正'],
  video:['分镜练习','全景  /  中景  /  特写'],
  post:['剪辑台','镜头选择　　排列素材　　转场'],
  fusion:['互译练习','How do I get to the library?'],
  micro:['试讲练习','导入　/　课堂讨论　/　教学反思'],
  analysis:['数据练习','分类　　汇总　　趋势图'],
  audio:['听说练习','Welcome to the University Town campus.'],
  languageAI:['对话练习','Which languages are you learning?'],
  digital:['数码绘画','透视　 /　形体　 /　光影'],
  smart:['小组讨论','What makes a place feel familiar?'],
  recordClass:['授课预览','导入　 /　提问　 /　总结'],
};

function surface(resolution=1) {
  const w=768,h=432;
  const c=document.createElement('canvas');
  c.width=w*resolution;c.height=h*resolution;
  const g=c.getContext('2d');
  g.scale(resolution,resolution);
  const rect=(x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,y,w,h);};
  const text=(value,x,y,size,fill='#ffffff',max=w-84)=>{
    g.font='600 '+size+'px system-ui, sans-serif';
    g.fillStyle=fill;g.fillText(value,x,y,max);
  };
  const color=(a,b)=>{
    const grad=g.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,a);grad.addColorStop(1,b);
    return grad;
  };
  const texture=()=>{
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  };
  return {g,rect,text,color,texture};
}

// Illustrative sketches and presentation artwork, generated locally.
// The drawings are intentionally distinct from the referenced photographs.
function westDisplay({g,rect,text,color,texture},use) {
  const room=use.west;
  const formal=room==='C201',diplomacy=room==='D102';
  const tint=formal?'#f1c27d':diplomacy?'#a2d3e8':'#d4efde';
  if(room==='B109') {
    rect(0,0,768,432,'#fff3de');
    rect(23,23,722,296,color('#c9dde2','#ffe9b7'));
    g.fillStyle='#e89b53';g.beginPath();g.arc(592,117,62,0,2*Math.PI);g.fill();
    for(let i=0;i<62;i++) {
      g.fillStyle=i%2?'#b1b78b':'#849985';g.beginPath();
      g.arc(36+11.38*i,217+22*Math.sin(i*1.36),12+i%7,0,2*Math.PI);g.fill();
    }
    rect(23,244,722,75,'#6a856a');
    rect(124,133,508,136,'#cc7d50');
    for(let i=0;i<15;i++) {
      rect(135+i*33,141,28,121,'#e6d9c4');
      for(let j=0;j<4;j++) {
        rect(137+i*33,147+j*24,24,18,'#517079');
        rect(139+i*33,147+j*24,2,18,'#edd1a5');
      }
      rect(135+i*33,244,28,24,'#354540');
    }
    rect(119,128,523,7,'#e4e1c6');
    rect(443,61,59,208,'#d3926d');
    rect(471,119,27,150,'#365867');
    rect(440,55,66,7,'#996752');
    g.fillStyle='#fff6d8';g.beginPath();g.arc(472,87,21,0,Math.PI*2);g.fill();
    g.lineWidth=4;g.strokeStyle='#413a37';g.beginPath();
    g.moveTo(463,83);g.lineTo(472,87);g.lineTo(479,72);g.stroke();
    for(let i=0;i<4;i++) {
      g.fillStyle=i%2?'#26574b':'#446859';g.beginPath();
      g.arc([67,113,633,694][i],239-i*9,42,0,2*Math.PI);g.fill();
    }
    text('下课以后',34,386,36,'#2e5349');
    text('博学楼　/　原创示意画',486,390,20,'#565445');
    return texture();
  }
  const [title,sub]=({
    B306:['观察与写作','用一组照片讲一个故事'],
    B403:['城市与影像','从一条街道开始的田野观察'],
    C201:['语言与世界','人文讲座　　/　　交流与互鉴'],
    D102:['国际组织模拟会议','多边协商　　议题讨论　　成果分享'],
    D306:['法律研讨','案例分析　 /　 分组讨论'],
    D312:['课堂讨论','如何理解一组数据？'],
    D402:['区域与国别','从地理线索认识文化'],
    D506:['社会调查','现场观察　 /　 访谈与记录'],
  })[room]||['课堂练习','如何介绍大学城校区？'];
  rect(0,0,768,432,color(...(formal?['#7c101e','#ca372a']:diplomacy?
    ['#173151','#316889']:['#0f383e','#196c67'])));
  for(let j=0;j<19;j++) {
    g.strokeStyle=tint+'6d';g.lineWidth=1.43;
    g.beginPath();
    if(diplomacy)g.ellipse(711,372,74+j*4,132+j*3,.1*j,0,2*Math.PI);
    else {g.moveTo(-50,357+j*9);g.bezierCurveTo(426,533,714-j*6,355,818,77-j*12);}
    g.stroke();
  }
  text(use.title,50,73,23,tint);
  rect(51,103,54,4,tint);
  text(title,46,221,65,'#fffaf0',643);
  text(sub,51,288,26,tint);
  text('博学楼　 /　 场景模拟',50,381,17,'#fff1de');
  return texture();
}

// A fictional cityscape for the virtual stage. No third-party map tiles,
// production stills, recordings, logos or materials are used.
function skyline({g,color,rect,text},use) {
  rect(0,0,768,432,color('#053170','#2995ca'));
  for(let i=0;i<7;i++) {
    g.lineWidth=1+i%2;
    g.strokeStyle='#91e4ff44';
    g.beginPath();g.ellipse(562,228,245+i*31,245+i*17,.29,0,Math.PI*2);g.stroke();
  }
  rect(0,347,768,85,color('#0e3968','#077fb2'));
  for(let layer=0;layer<2;layer++) {
    const step=layer?31:18;
    for(let i=0;i<44;i++) {
      const x=i*step, h=27+((i+layer)*39%79)+Math.cos(i*.763)*26;
      rect(x,347-h,step-3,h,layer?'#18487e':'#327bb1');
      for(let j=0;j<h/12-1;j++) rect(x+4,352-h+12*j,step*.45,2,'#afd9eda1');
      rect(x+4,355,step*.45,h*.39,'#8fcbee38');
    }
  }
  rect(47,52,9,149,'#f1b647');
  text(use.code+'    /    CAMPUS  STUDIO',88,88,23);
  text('校园演播室',82,170,67);
  text('虚拟布景  ·  模拟信号',87,210,20,'#c4edff');
}

function levels({g,color,rect,text},use) {
  rect(0,0,768,432,color('#1f3249','#101728'));
  text(use.code+'　/　'+(use.fixture==='recording'?'录音室':'播音室'),38,59,36);
  rect(553,30,20,20,'#fe594e');
  text('信号模拟',591,50,24,'#fc9b91');
  for(let i=0;i<126;i++) {
    const h=21+(Math.sin(i*.37)+1)*28+((i*51)%37);
    rect(41+i*5.4,186-h*.5,3,h,'#46c3d6');
  }
  for(let i=0;i<16;i++) {
    const h=18+i*5%7*11+Math.cos(i*2)*13;
    rect(41+i*43,301,31,71,'#112234');
    rect(41+i*43,372-h,31,h,h>75?'#ffb142':'#44d997');
    rect(41+i*43,368-h,31,2,'#efefda');
  }
  for(let i=0;i<4;i++) {
    g.strokeStyle='#bdd6f021';g.beginPath();g.moveTo(38,315+i*15);g.lineTo(729,315+i*15);g.stroke();
  }
}

export function displayTexture(use,monitor=false) {
  const c=surface(use.fixture==='studio' && !monitor?2:1),{g,rect,text,color,texture}=c;
  const f=use.fixture;
  if(use.west) return westDisplay(c,use);
  if(use.library){
    const hall=use.library==='hall';
    const light=hall?'#ffd78c':'#9de5d1';
    rect(0,0,768,432,color(hall?'#832b32':'#124448',hall?'#491e29':'#102b43'));
    for(let i=0;i<12;i++){
      g.strokeStyle=light+'66';g.lineWidth=2;
      g.beginPath();g.ellipse(722,385,71+16*i,92+19*i,.37,0,Math.PI*2);g.stroke();
    }
    rect(47,57,82,6,light);
    text('南馆   /   '+use.level+'F     '+use.title,47,116,25,light,598);
    const [title,sub]=({
      hall:['阅读一座校园','从地图到街景，如何核对空间？'],
      print:['打印预览','A4    /    双面    /    示例文档'],
      terminal:['馆内检索','书名　　 主题　　 语种'],
      pods:['小组研习','选择一条路线，分组记录沿途地标'],
      salon:['悦读沙龙','如何用两种语言介绍同一座建筑？'],
    })[use.library]||['校园阅读计划','读者交流　 /　 讨论记录　 /　 分享'];
    text(title,47,229,67,undefined,596);
    text(sub,47,302,27,light,603);
    text('三维校园    /    模拟画面',47,383,20);
    return texture();
  }
  if (use.art==='concert'||use.art==='recital') {
    const concert=use.art==='concert';
    rect(0,0,768,432,color(concert?'#1a2c45':'#611b32',concert?'#224d64':'#9f343b'));
    const ink=concert?'#ecc077':'#ffd496';
    for(let j=0;j<28;j++) {
      g.strokeStyle=ink+'5d';g.lineWidth=1.55;g.beginPath();
      g.ellipse(614,246,149+j*2.2,246-j*3,-.46+j*.034,0,Math.PI*2);g.stroke();
    }
    rect(53,66,68,5,ink);
    text('德馨楼     /     '+(concert?'二楼':'A403'),53,116,25,ink);
    text(concert?'舞台排练':'讲座演示',49,240,74);
    text(concert?'灯光     ·     色彩     ·     空间':'声音与建筑空间',53,310,28,ink);
    text('场景模拟',54,386,19,'#fff6df');
  } else if (use.art && !monitor) {
    rect(0,0,768,432,color('#f5f1e7','#e4d9c2'));
    rect(437,0,331,432,'#8f4030');
    rect(466,28,277,377,'#f5e9c8');
    for(let j=0;j<11;j++) {
      g.fillStyle=['#c35b3c','#145957','#223658','#d39f48'][j%4];
      g.beginPath();g.arc(604,235,123-j*10,j%2?Math.PI:0,j%2?2*Math.PI:Math.PI);g.fill();
    }
    text(use.title,39,77,29,'#854530',361);
    text('色彩与构成',37,208,56,'#153941',372);
    text('对比    ·    平衡    ·    重复',40,270,25,'#56533e',362);
    text('德馨楼    /    模拟投影',40,387,21,'#874830');
  } else if (f==='studio') skyline(c,use);
  else if (f==='recording'||f==='broadcast') levels(c,use);
  else if (f==='photo') {
    rect(0,0,768,432,color('#354564','#171d2e'));
    rect(63,45,461,345,'#c5cece');
    rect(159,213,103,112,'#b08055');
    rect(294,127,99,198,'#214f7a');
    g.fillStyle='#df5c3a';g.beginPath();g.arc(284,250,75,0,Math.PI*2);g.fill();
    text('光影习作',551,109,37);
    for(let i=0;i<6;i++) {
      rect(551,165+i*34,170,4,'#657792');
      rect(551+(i*71)%161,161+i*34,10,12,'#fdc672');
    }
  } else if(monitor){
    const teal=use.kind==='language';
    const chart=['accounting','trade','analysis'].includes(f);
    const studio=['digital','post','video','editing'].includes(f);
    const a=studio?'#482758':teal?'#083849':'#0d367c';
    rect(0,0,768,432,color(a,studio?'#c47593':teal?'#258f83':'#189fe0'));
    for(let j=0;j<7;j++){
      g.strokeStyle='#f3fdfe22';g.lineWidth=17;g.beginPath();
      g.ellipse(380+j*5,307,243+j*26,103+j*23,-.61,0,Math.PI*2);g.stroke();
    }
    for(let j=0;j<6;j++){
      rect(23,29+j*58,28,23,j%2?'#e0ae5a':'#bbcbea');
      rect(18,61+j*58,36,4,'#ffffffbd');
    }
    rect(0,395,768,37,'#0f2548');
    for(let i=0;i<8;i++) rect(304+i*26,405,17,17,['#5ccfd9','#eedf97','#ee8e82','#a6bfeb'][i%4]);
    rect(148,69,497,270,'#e7f6ff');
    rect(148,69,497,41,'#0c2e55');
    text((use.code||'SIM')+'     ·     示意终端',164,98,22);
    text(lessons[f]?.[0] || use.title,178,173,37,'#134457',422);
    if (studio) {
      for(let j=0;j<6;j++) {
        rect(180+j*69,201,67,85,['#8a4757','#ce9061','#d6c497','#4a999a','#254f63','#6c506d'][j]);
      }
    } else if (chart) {
      for(let j=0;j<12;j++) {
        const h=31+j*33%88;
        rect(178+j*36,313-h,25,h,j%3?'#34629b':'#22a995');
      }
    } else {
      for(let j=0;j<4;j++) rect(181,207+j*28,188+(j*121)%176,11,j?'#9caec3':'#438899');
      rect(492,282,116,30,'#e99a4c');
    }
  } else {
    const lesson=lessons[f] || (use.kind==='meeting'||use.kind==='seminar'?
      ['交流讨论','校园空间与公共文化']:['How do I get to the library?','从语心广场望向图书馆。']);
    rect(0,0,768,432,color('#e4f1f5','#fafbf7'));
    rect(0,0,768,66,'#175866');
    text('大学城校区    /    课堂演示',43,43,25);
    text(use.title,43,145,42,'#194450');
    rect(44,177,82,5,'#ce864b');
    text(lesson[0],44,257,35,'#ae6537');
    text(lesson[1],44,321,28,'#365558');
    text('模拟课件   /   非真实课程',45,396,20,'#547371');
    for(let i=0;i<11;i++)rect(618+i*8,386-(i%3)*9,4,10+9*(i%3),'#205d66');
  }
  return texture();
}
