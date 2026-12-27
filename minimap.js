// North-up inset. The scenery is drawn once and reused as the camera moves.
export function makeMinimap(canvas, features, walk) {
  const map = document.createElement('canvas');
  const unit = 3;
  map.width = map.height = 720*unit;
  const draw = map.getContext('2d');
  const east = -310, north = 430;
  const path = (ring, close=true) => {
    for (let i=0; i<ring.length; i++) {
      const [x,y] = ring[i];
      if (!i) draw.moveTo(x,y); else draw.lineTo(x,y);
    }
    if (close) draw.closePath();
  };
  draw.setTransform(unit,0,0,-unit,-east*unit,north*unit);
  draw.fillStyle = '#dcead4';
  draw.beginPath();
  path(walk.boundary);
  draw.fill();
  draw.fillStyle = '#a1c18d';
  for (const [x,y] of walk.trees) {
    draw.beginPath();
    draw.arc(x,y,3.6,0,Math.PI*2);
    draw.fill();
  }
  for (const f of features) {
    draw.beginPath();
    path(f.outer,f.kind!=='road');
    for (const hole of f.holes) path(hole);
    if (f.kind==='road') {
      draw.lineWidth = 8;
      draw.strokeStyle = '#fffdf6';
      draw.stroke();
    } else {
      draw.fillStyle = ({water:'#78bec8',bridge:'#b79b80',building:'#e5c5a9'})[f.kind];
      draw.strokeStyle = f.kind==='water'?'#70b4b3':'#a58d74';
      draw.fill('evenodd');
      draw.lineWidth = .75;
      draw.stroke();
    }
  }
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const button = canvas.parentElement;
  let wide = false;
  let last;
  button.onclick = () => {
    wide = !wide;
    button.setAttribute('aria-expanded',String(wide));
    if (last) paint(...last);
  };
  function paint(x,y,yaw) {
    last = [x,y,yaw];
    const width = wide ? 662 : 165;
    const left = wide ? 40-width/2 : x-width/2;
    const top = wide ? 72+width/2 : y+width/2;
    const px = v => (v-left)*size/width;
    const py = v => (top-v)*size/width;
    ctx.fillStyle = '#f6f7ef';
    ctx.fillRect(0,0,size,size);
    ctx.drawImage(map,(left-east)*unit,(north-top)*unit,width*unit,width*unit,0,0,size,size);
    for (const door of walk.doors) {
      const [u,v] = door.center;
      ctx.beginPath();
      ctx.arc(px(u),py(v),wide ? 4.5 : 9,0,Math.PI*2);
      ctx.fillStyle = '#d86a36';
      ctx.fill();
      ctx.lineWidth = wide ? 1.5 : 4;
      ctx.strokeStyle = 'white';
      ctx.stroke();
      const factor = wide ? 1 : 1.5;
      const label = ({library:'图书馆',teaching:'E–G',b8:'B8',lab:'实验楼',art:'艺术楼',hall:'大会堂'})[door.id] || door.id;
      const tx=px(u-door.out[0]*6), ty=py(v-door.out[1]*6);
      ctx.fillStyle='#354b43';
      ctx.textBaseline='middle';
      ctx.textAlign='center';
      ctx.font='bold '+factor*13+'px sans-serif';
      ctx.lineWidth=3;
      ctx.strokeStyle='#fff9e8';
      ctx.strokeText(label,tx,ty);
      ctx.fillText(label,tx,ty);
    }
    ctx.save();
    ctx.translate(px(x),py(y));
    ctx.rotate(-yaw);
    if (wide) ctx.scale(.65,.65);
    const cone = ctx.createRadialGradient(0,0,5,0,0,108);
    cone.addColorStop(0,'#196a66a6');
    cone.addColorStop(1,'#196a6600');
    ctx.fillStyle=cone;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,108,-Math.PI*.72,-Math.PI*.28);
    ctx.fill();
    ctx.fillStyle='#09655a';
    ctx.strokeStyle='white';
    ctx.lineWidth=5;
    ctx.lineJoin='round';
    ctx.beginPath();
    ctx.moveTo(0,-26);
    ctx.lineTo(19,17);
    ctx.lineTo(0,9);
    ctx.lineTo(-19,17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  return paint;
}
