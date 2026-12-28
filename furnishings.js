import * as THREE from './vendor/three/build/three.module.min.js';

// Fictional learning activities. None of these layouts describe real rooms.
const cards = {
  A: ['查看黑板', 'A quarter past eight', '英语里的 8 点 15 分怎么说？除了 eight fifteen，也可以说 a quarter past eight。再试试把分针拨到 45 分，用 a quarter to nine 表达。', '8.15 am', 'What time is it?'],
  B: ['查看黑板', 'By the window', '想象自己坐在窗边，透过窗户看内院。用 by the window 表示你的位置，用 through the window 表示视线经过的地方。', 'Window seats', 'by   /   through'],
  C: ['查看黑板', 'Between', '用英语描述三栋楼的关系，可以说 Building C is between Buildings B and D. 走出教室，试试换用 north of 或 south of。', 'B     C     D', 'between'],
  D: ['查看黑板', 'A courtyard', '从上方看，D 栋的轮廓围出了一个内院。英语里，courtyard 指被建筑物或围墙部分或全部围合的露天空间。', 'Courtyard', 'An open-air space'],
  teaching: ['查看黑板', '一栋还是三座？', '校方示意图标有 E、F、G 座。开放数据把它们合在一个带三个内院的轮廓里。试试回到俯视图，找出这三处留白。', 'E     F     G', 'Three courtyards'],
  lab: ['查看演示', '一张地图如何站起来', '校园的平面坐标以东和北为正。这里把东放在 X 轴，把高度放在 Y 轴。若往北走 5 米，场景中的 Z 坐标就会减少 5。', 'XYZ', '空间坐标实验'],
  library: ['翻开书页', '窗边的读者', '一阵风掠过水面，窗格的倒影晃了晃。你按住书页，在书签上写下一句今天学到的新词。合上书，窗外的影子已经挪过半张桌子。', 'Library', '总服务台   /   1F'],
  hall: ['阅读海报', '说给最后一排听', '想象你要向新同学介绍校园。试着用三句话描述从图书馆到这里的方向，每句话只讲一个地标，让最后一排的听众也能跟上。', 'Open stage', '校园演讲练习'],
  art: ['阅读展签', '湖岸色卡', '画里的蓝绿取自想象中的湖水，橙红让人想到晴天的砖墙。退后几步，看看哪种颜色先吸引了你的目光。', 'Lake study', '湖岸色彩练习'],
  b8: ['阅读海报', '模型里的证据', '哪些细节能从平面图上读出来？外轮廓可用开放地图核对，讲台、座椅和门的位置都是为漫游设计的示例。', 'Model study', '三维建模分享'],
};
const ink = 0x3b4c53, oak = 0xd39760, lightOak = 0xf3c891, teal = 0x327871;
const paper = 0xfff4d8, brick = 0xbd6247, brass = 0xeeae51;
const bindings = [brick, teal, brass, ink, 0x587da2, 0x92ad89, paper, 0x992f42];
const floor = .08;

// Draw an original, readable sign for each station. One texture per room.
function sign(id, classroom) {
  // The editable Blender preview has a solid board, without rasterized text.
  if (typeof document==='undefined') return new THREE.MeshBasicMaterial({color:classroom ? 0x1f514b : 0x173c52});
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const [, , , headline, subtitle] = cards[id];
  ctx.fillStyle = classroom ? '#1f514b' : '#173c52';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#eeb354';
  ctx.fillRect(66, 92, 892, 3);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('广外   /   大学城校区', 66, 68);
  ctx.fillText('室内示意', 824, 68);
  ctx.font = 'bold 90px Georgia, serif';
  ctx.fillStyle = '#fff8df';
  ctx.fillText(headline, 62, 265, 592);
  ctx.font = '45px sans-serif';
  ctx.fillText(subtitle, 65, 355, 570);
  ctx.fillStyle = '#9dd9c1';
  ctx.fillRect(65, 405, 110, 7);
  ctx.fillStyle = '#f5b34c';
  ctx.fillRect(190, 405, 40, 7);
  // Abstract sun, terraces and water, or a blackboard sketch of an open book.
  if (classroom || id === 'library') {
    ctx.strokeStyle = '#fff8df';
    ctx.lineWidth = 6;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(812, 385);
      ctx.lineTo(812, 222);
      ctx.quadraticCurveTo(812 + side * 60, 174, 812 + side * 125, 192);
      ctx.lineTo(812 + side * 125, 355);
      ctx.quadraticCurveTo(812 + side * 60, 340, 812, 385);
      ctx.stroke();
      ctx.fillRect(812 + side * 40, 250, side * 55, 6);
      ctx.fillRect(812 + side * 40, 284, side * 35, 6);
    }
  } else {
    ctx.beginPath();
    ctx.arc(850, 227, 90, 0, 2 * Math.PI);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ['#d56545', '#e6ac6e', '#80c9b3', '#2e908a'][Math.min(i, 3)];
      ctx.fillRect(690 + i % 2 * 45, 279 + i * 23, 225 - i * 15, 18);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map });
}

// Local coordinates are metres right of and inward from the open doorway.
// A padded footprint must be inside the shell and avoid every courtyard edge.
function usableArea(feature, local) {
  const rings = [feature.outer, ...feature.holes].map(r => r.map(local));
  return (x, z, w, d) => {
    const dx = w / 2 + .42, dz = d / 2 + .42;
    let inside = false;
    for (const ring of rings) {
      let [a, b] = ring.at(-1);
      for (const [u, v] of ring) {
        if ((v > z) !== (b > z) && x < u + (a - u) * (z - v) / (b - v)) inside = !inside;
        // Separating axes of the rectangle and the line segment.
        if (Math.min(u, a) <= x + dx && Math.max(u, a) >= x - dx &&
            Math.min(v, b) <= z + dz && Math.max(v, b) >= z - dz &&
            Math.abs((x - u) * (b - v) - (z - v) * (a - u)) <= dx * Math.abs(b - v) + dz * Math.abs(a - u)) return false;
        a = u;
        b = v;
      }
    }
    return inside;
  };
}

export function furnish(root, features, doors) {
  const actions = [], exhibits = [], obstacles = [], seats = [];
  const cube = new THREE.BoxGeometry(), leaf = new THREE.SphereGeometry(.5, 7, 5);
  const pot = new THREE.CylinderGeometry(.5, .35, 1, 12);
  const matte = new THREE.MeshLambertMaterial();
  const part = new THREE.Object3D();
  for (const { id, center: [cx, cy], out: [nx, ny], stairs } of doors) {
    const f = features.find(item => item.id === id);
    if (!cards[id] || !f) continue;
    const world = (x, z) => [cx - ny * x - nx * z, cy + nx * x - ny * z];
    const fits = usableArea(f, ([x, y]) =>
      [-(x - cx) * ny + (y - cy) * nx, -(x - cx) * nx - (y - cy) * ny]);
    const room = new THREE.Group();
    room.name = '室内示意 · ' + f.name;
    room.userData.entrance=id;
    room.position.set(cx, floor+(stairs?.rise || 0), -cy);
    room.rotation.y = Math.atan2(nx, -ny);
    root.add(room);
    const classroom = ['A', 'B', 'C', 'D', 'teaching'].includes(id);
    // Two teaching-room layouts, not observations about specific rooms.
    const lecture = ['B','D'].includes(id);
    const theatre = id === 'hall' || id === 'b8';
    const library = id === 'library', lab = id === 'lab';
    const [title, heading, text] = cards[id];
    actions.push({ id, point: world(0, 4.0), title, heading, text });
    function seatAt(x,z,targetX,targetZ,caption) {
      const point=world(x,z), target=world(targetX,targetZ);
      seats.push({id,point,dir:target.map((p,i) => p-point[i]),caption});
    }
    const batches = new Map();
    // Each collision footprint groups its parts into one editable Blender mesh.
    let partName = '地毯';
    function box(x, z, y, w, d, h, color, geometry = cube, tilt = 0, yaw = 0) {
      part.position.set(x, y, -z);
      part.scale.set(w, h, d);
      part.rotation.set(0,yaw,tilt);
      part.updateMatrix();
      if (!batches.has(geometry)) batches.set(geometry, []);
      batches.get(geometry).push([part.matrix.clone(), color, partName]);
    }
    function block(x, z, w, d, kind) {
      partName = kind + ' ' + (obstacles.length + 1);
      obstacles.push([[-1,-1], [1,-1], [1,1], [-1,1]].map(([u,v]) => world(x + u*w/2, z + v*d/2)));
    }
    function plant(x, z) {
      block(x, z, .62, .62, '绿植');
      box(x, z, .28, .58, .58, .56, paper, pot);
      box(x, z, .56, .51, .51, .03, 0x5b412b, pot);
      for (let i = -2; i <= 2; i++) {
        box(x + i*.12, z + i%2*.13, 1.01 - Math.abs(i)*.074, .34, .28, 1.1 - Math.abs(i)*.15,
          [0x3d8872, 0x75a65b, 0x538350][Math.abs(i)], leaf, -i*.38);
      }
    }
    function chair(x, z, color) {
      box(x, z, .46, .49, .47, .09, color);
      box(x, z-.21, .74, .49, .085, .33, color);
      for (const side of [-1, 1]) {
        box(x + side*.185, z-.19, .35, .036, .036, .7, ink);
        box(x + side*.185, z+.17, .22, .036, .036, .44, ink);
      }
    }
    function table(x, z) {
      if (classroom && !lecture) {
        // The 2019 procurement notice specifies the 650 mm top width only.
        for (const side of [-1,1]) {
          const centre=x+side*.445;
          block(centre,z-.26,.65,1.23,'单人活动课桌椅');
          box(centre,z,.754,.65,.481,.046,lightOak);
          box(centre,z+.19,.59,.59,.034,.27,oak);
          box(centre,z,.611,.55,.385,.029,0x999b99);
          for (const s of [-1,1]) {
            const leg=centre+.258*s;
            box(leg,z,.382,.04,.084,.719,0x70777a);
            box(leg,z,.043,.049,.418,.047,0x737d86);
            for (const k of [-1,1]) box(leg,z+.186*k,.036,.065,.084,.065,ink);
          }
          chair(centre,z-.63,0xb9834a);
          box(centre-.04,z,.789,.25,.32,.023,side<0 ? teal : brick);
          box(centre-.04,z,.802,.237,.302,.007,paper);
          box(centre+.124,z,.785,.014,.16,.014,ink);
        }
        return;
      }
      block(x, z-.265, 1.86, 1.28, '桌椅');
      box(x, z, .76, 1.86, .72, .066, lightOak);
      box(x, z+.25, .57, 1.67, .05, .33, oak);
      for (const side of [-1, 1]) {
        const seat = x + side*.445;
        chair(seat, z-.63, library ? teal : lecture ? 0xb2764a : oak);
        box(x + side*.82, z, .37, .057, .48, .74, ink);
        if (lab) {
          box(seat, z+.16, .97, .08, .08, .34, ink);
          box(seat, z+.16, 1.19, .6, .072, .365, ink);
          box(seat, z+.12, 1.19, .55, .009, .305, 0x6bbeca);
          box(seat, z-.16, .81, .38, .15, .03, ink);
        } else {
          box(seat, z, .81, .24, .292, .035, side < 0 ? brick : teal);
          box(seat, z-.008, .832, .225, .27, .014, paper);
          box(seat+.13, z, .804, .017, .185, .018, brass);
        }
      }
    }
    function mediaRoom() {
      // University renovation photographs show a suspended projector,
      // side displays, light walls and ceiling fans. Keep the exits clear.
      const width=[21.7,17.5,13.4,9.8].find(w=>fits(0,7.89,w,.17));
      if (width) {
        block(0,7.89,width,.17,'教室前墙');
        box(0,7.89,1.73,width,.17,3.45,0xeeeae0);
        box(0,7.79,.54,width,.054,1.08,0xddd6c8);
        box(0,7.75,.087,width,.06,.17,ink);
        box(0,7.745,1.08,width,.058,.042,lightOak);
        for (const s of [-1,1]) {
          box(2.68*s,7.62,2.073,1.14,.14,1.99,0x1c3e39);
          box(3.37*s,7.65,2.07,.19,.18,2.0,0x75858b);
          box(3.87*s,7.645,2.71,.39,.28,.64,ink);
          box(3.87*s,7.492,2.71,.33,.03,.53,0x1e3037);
        }
        box(0,7.45,3.192,7.26,.24,.092,0xdfdfdc);
        box(0,7.39,3.132,7.04,.085,.04,0xfef4dc);
      }
      partName='天花吊扇';
      for (const side of [-1,1]) {
        for (const z of [2.28,5.54]) {
          const x=side*3.95;
          box(x,z,3.36,.058,.058,.53,0x9ea195,pot);
          box(x,z,3.11,.25,.25,.153,0x6eafa4,pot);
          for (let i=0;i<3;i++) {
            const a=i*Math.PI*2/3+z;
            box(x+Math.cos(a)*.393,z+Math.sin(a)*.393,3.117,.68,.144,.029,0x68a49a,cube,0,a);
          }
        }
      }
      if (!lecture) return;
      partName='投影机与吊屏';
      box(0,3.76,3.38,.064,.064,.54,0x888889);
      box(0,3.76,3.069,.50,.37,.17,0xf7f6ed);
      box(.136,3.94,3.063,.118,.082,.109,ink,leaf);
      for (const side of [-1,1]) {
        const x=side*4.69;
        box(x,5.89,3.32,.052,.052,.56,ink);
        box(x,5.9,2.584,1.77,.109,1.007,0x273137);
        box(x,5.84,2.584,1.69,.018,.923,0x2477a2);
        // Hand-drawn interface shapes. No software screenshots or logos.
        for (let j=0;j<3;j++) box(x-.45,5.825,2.86-j*.121,.55-j*.097,.009,.036,0xc3e7ee);
        box(x+.415,5.826,2.573,.45,.009,.39,0x4095b4);
        box(x,5.826,2.155,1.67,.009,.046,0x5798b1);
      }
    }
    function stack(x, z, seed) {
      block(x, z, 2.58, .51, '书架');
      box(x, z+.195, 1.08, 2.58, .075, 2.16, oak);
      for (let i=-1; i<=1; i++) box(x+i*1.25, z, 1.08, .065, .49, 2.16, oak);
      for (let i=0; i<=5; i++) {
        const h = .13+i*.4;
        box(x, z, h, 2.58, .5, .06, lightOak);
        if (i===5) break;
        for (let j=0; j<24; j++) {
          const k = (seed + i*5 + j*3) % bindings.length;
          const height = .21 + (k % 4) * .036, spine = x - 1.16 + j*.097 + (j>11 ? .09 : 0);
          box(spine, z-.039, h+.03+height/2, .088, .32, height, bindings[k]);
          if (j%3===0) box(spine, z-.202, h+.095, .07, .012, .018, brass);
        }
      }
    }
    function bench(x, z) {
      block(x, z, 2.6, .74, '休息座椅');
      seatAt(x, z, x, z-1, '坐下休息');
      box(x, z, .25, 2.45, .64, .46, oak);
      box(x, z+.28, .71, 2.6, .15, .63, teal);
      for (let i=-1; i<=1; i++) box(x+i*.857, z-.06, .5, .84, .58, .14, 0x75a997);
    }

    // Keep the first five metres of the central aisle clear, including the
    // sliding door's travel. The green runner leads to the interactive sign.
    box(0, 3.16, .011, 2.24, 5.18, .01, theatre ? 0x914240 : 0x448280);
    for (const s of [-1, 1]) box(s*1.045, 3.16, .019, .032, 5.03, .005, brass);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), sign(id, classroom));
    if (classroom) mediaRoom();
    panel.position.set(0, 2, -7.44);
    room.add(panel);
    block(0, 7.54, 4.18, .65, '展板');
    panel.name = partName;
    box(0, 7.54, 2, 4.17, .16, 2.17, classroom ? oak : ink);
    for (const s of [-1, 1]) {
      box(s*1.77, 7.54, .52, .07, .07, 1.04, ink);
      box(s*1.77, 7.54, .04, .42, .65, .08, ink);
      plant(s*3.04, 7.4);
    }
    if (id==='art') {
      // Keep the viewer within reach of the label, even if walking forward
      // until stopped. The plinth carries an original miniature sculpture.
      block(0, 6.18, 1.48, .78, '雕塑台');
      box(0, 6.18, .435, 1.36, .7, .87, paper);
      box(0, 6.18, .91, 1.48, .78, .08, ink);
      box(-.19, 6.2, 1.11, .68, .35, .32, teal);
      box(.21, 6.18, 1.19, .43, .34, .52, brick);
      box(-.19, 6.2, 1.445, .35, .35, .35, brass, leaf);
    } else {
      const width = library ? 3.6 : theatre ? .91 : 1.64;
      block(0, 6.18, width, .78, library?'总服务台':'讲台');
      box(0, 6.18, .51, width-.1, .68, 1.02, oak);
      box(0, 6.18, 1.036, width, .76, .076, lightOak);
      box(0, 5.83, .64, width-.23, .025, .53, ink);
      box(0, 5.81, .66, width*.44, .025, .045, brass);
      if (library) {
        for (const s of [-1,1]) {
          box(s*1.1,6.18,1.195,.069,.06,.27,ink);
          box(s*1.1,6.18,1.432,.68,.083,.40,ink);
          box(s*1.1,6.23,1.43,.62,.015,.35,0x568187);
        }
      }
      for (const s of [-1, 1]) box(s*.123, 6.18, 1.103, .23, .31, .055, paper);
    }
    // The university guide confirms these services, not their exact positions.
    if (library) {
      for (const s of [-1,1]) {
        // Accessible freestanding self-check terminals with a reading shelf.
        const x=s*2.65;
        block(x,4.15,.97,.87,'自助借还机');
        box(x,4.15,.07,.89,.79,.14,ink);
        box(x,4.28,.72,.72,.44,1.27,0xe5e3d7);
        box(x,4.11,1.01,.96,.82,.08,teal);
        box(x,4.24,1.47,.86,.245,.86,paper);
        box(x,4.11,1.56,.72,.034,.43,ink);
        box(x,4.088,1.56,.665,.01,.375,0x4a91ad);
        for (let i=0;i<4;i++) box(x-.103,4.079,1.68-i*.05,.32,.008,.017,paper);
        box(x,4.07,1.218,.34,.10,.048,ink);
        box(x,4.01,1.218,.22,.016,.021,0x95dc98);
        // Banks of individual lockers, outside the central circulation aisle.
        const k=s*10.02;
        block(k,5.79,2.88,.61,'存包柜');
        box(k,5.79,1.055,2.88,.61,2.11,0x535e60);
        for (let col=0;col<7;col++) {
          for (let row=0;row<5;row++) {
            const xx=k+(col-3)*.405, hh=.29+.397*row;
            box(xx,5.477,hh,.384,.045,.377,(col+row)%3?0xd7ddd7:0xbacdcc);
            box(xx-.105,5.441,hh+.034,.082,.026,.082,ink);
            box(xx+.10,5.447,hh+.121,.11,.02,.041,paper);
          }
        }
      }
      // Two information stations stay clear of the main reading action.
      exhibits.push({id,point:world(-2.65,4.15),title:'查看楼层索引',heading:'大学城校区图书馆',
        text:'校图书馆的楼层指引列出 1F 至 6F。首层设总服务台、存包和自助借还等服务，二层有自修区，三至五层有借阅区，六层列有过刊阅览区及校史馆。本模型仅开放首层，陈设位置是示意。'});
      exhibits.push({id,point:world(2.65,4.15),title:'体验自助借还',heading:'自助借还演示',
        text:'将书放在台面上，按屏幕提示办理借书或还书，再核对书目。这里演示设备的用途，未连接校方系统，不需要读者证。'});
    }
    for (const s of [-1, 1]) {
      if (classroom || lab) {
        seatAt(s*2.525,3.23,0,7.44,lab?'在电脑前坐下':'坐到课桌前');
        for (const x of [2.97, 5.07, 7.95, 10.05]) {
          for (const z of [1.99, 3.86, 5.73]) if (x>3 || z>2) table(x*s, z);
        }
      } else if (library) {
        seatAt(s*4.215,2.01,s*4.215,7.48,'在阅览桌前坐下');
        for (const x of [4.66, 7.35]) for (const z of [2.64, 4.86]) table(s*x, z);
        for (const z of [7.48, 10.31, 13.14]) {
          for (const x of [5.12, 7.7, 11.92]) stack(s*x, z, Math.round(10*z+x));
        }
      } else if (theatre) {
        seatAt(s*2.37,2.88,0,7.44,'坐到观众席');
        for (const z of [1.63, 2.88, 4.13, 5.38]) {
          const start = z<2 ? 3.81 : 2.37;
          const count = z<2 ? 5 : 7;
          block(s*(start+(count-1)*.36), z, count*.72, .56, '观众席');
          for (let j=0; j<count; j++) chair(s*(start+j*.72), z, id==='hall' ? brick : teal);
        }
        block(s*5.12, 7.56, 2.5, .28, '幕布');
        for (let i=0; i<14; i++) {
          box(s*(3.99+i*.175), 7.54+i%2*.063, 1.68, .18, .18, 3.36, i%2 ? 0x822f35 : brick);
        }
      } else {
        for (let i=0; i<3; i++) {
          const x=s*(5.7+i*3.68);
          block(x, 7.42, 3.2, .4, '展架');
          box(x, 7.42, 1.53, 3.2, .35, 3.06, paper);
          box(x, 7.21, 1.62, 2.22, .095, 1.76, ink);
          for (let j=0; j<5; j++) {
            box(x-.82+j*.41, 7.151, 1.62, .412, .035, 1.6, bindings[(i+j+(s>0?3:0))%8]);
          }
          bench(x, 3.3);
        }
      }
      if (id !== 'art') {
        bench(s*12.2, 3.6);
        plant(s*13.98, 3.6);
      }
      // Side study nooks repeat only where the OSM polygon leaves space.
      for (const x of [19, 30, 41, 52]) {
        if (!fits(x*s, 4.5, 7.6, 7.4)) continue;
        plant(x*s-2.85, 6.9);
        bench(x*s-.82, 6.9);
        if (library) stack(x*s+2.07, 6.9, x);
        else plant(x*s+1.25, 6.9);
        for (const dx of [-1.45, 1.45]) table(x*s+dx, 3.3);
      }
    }
    for (const [shape, instances] of batches) {
      const mesh = new THREE.InstancedMesh(shape, matte, instances.length);
      instances.forEach(([matrix, color], index) => {
        mesh.setMatrixAt(index, matrix);
        mesh.setColorAt(index, new THREE.Color(color));
      });
      if (typeof document==='undefined') mesh.userData.parts=instances.map(item=>item[2]);
      mesh.castShadow=mesh.receiveShadow=true;
      room.add(mesh);
    }
  }
  return { obstacles, actions, exhibits, seats };
}
