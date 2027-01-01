// Reusable room studies. All dimensions in metres. Geometry and collision
// footprints are generated together. Rendering may be deferred independently.
import {at,rect,useAt} from './space.mjs';
import {fitLab} from './labkit.mjs';
import {fitLibrary} from './librarykit.mjs';
import {fitArt} from './artkit.mjs';
import {fitBoxue} from './boxue.mjs';

const steel=0x67747a, black=0x242e38, white=0xf1efe5, oak=0xc88e56,
  beech=0xe0b778, walnut=0x824532, charcoal=0x38424d, red=0x8e2d31,
  navy=0x2e4861, teal=0x2e6261, brass=0xb98c4e, paper=0xfff6de;
const spines=[0x4f695c,0xb68654,0xb73945,0x253b54,0xe8dcba,0x657e8d,0x925247,0xd7b06a,0x65736d];

// Southern campus, 2019. The procurement office gives a 650 mm top and
// shows a black sled frame, basket and grey chairs with carrying slots.
// +x faces the seated student. All other dimensions are estimates.
export function studentDesk(part,offset=.544) {
  const frame=0x272b2e,top=0xdbc59e,seat=0x898d84,edge=0x606663;
  part(0,0,.749,.476,.65,.033,top);
  part(0,0,.726,.464,.643,.018,frame);
  part(.218,0,.766,.025,.338,.003,edge);
  part(-.008,0,.562,.364,.526,.019,frame);
  for (const s of [-1,1]) {
    const a=.269*s;
    part(-.04,a,.39,.045,.035,.66,frame);
    part(.022,a,.049,.446,.035,.041,frame);
    part(-.004,a,.683,.408,.035,.056,frame);
    part(.006,a,.562,.411,.023,.031,frame);
    for (const k of [-1,1]) {
      part(.022+.202*k,a,.034,.091,.048,.051,edge);
      part(.184*k,a,.634,.017,.017,.146,frame);
    }
    part(offset+.168,.17*s,.396,.031,.03,.713,frame);
    part(offset-.153,.163*s,.247,.032,.031,.421,frame);
    part(offset,.17*s,.034,.409,.031,.03,frame);
    part(offset+.196,.138*s,.821,.048,.145,.075,seat);
  }
  part(offset,0,.448,.412,.437,.052,seat);
  part(offset,0,.41,.392,.411,.031,edge);
  part(offset+.192,0,.678,.047,.424,.215,seat);
  part(offset+.198,0,.865,.046,.398,.042,seat);
}

// Each part uses a centre position, three dimensions and an optional primitive.
// A null writer performs exactly the same layout for collision and route tests.
export function furnishRoom(o,n,write=null) {
  const use=useAt(o,n);
  const {kind}=use;
  const blocks=[],seats=[],fans=[],lights=[];
  const box=write || (()=>{});
  const w=o.width,d=o.depth, l=-w/2,r=w/2;
  const fLecture=use.fixture==='smart' || (o.zone==='F' && kind==='lecture');
  const recording=use.ref==='recordRooms' || use.also==='recordRooms';
  const lab=use.ref==='labList';
  let views=[],signs=[];
  let display,gloss;
  const west=use.west && !['A509','B301'].includes(use.west);
  const recordedE=use.fixture==='recordClass' && use.code==='E305';
  const cabinet=(x,t,b,h,a,c,col)=>box(x,t,b+h/2,a,c,h,col);
  const block=(x,t,a,b)=>blocks.push(rect(o,x,t,a,b));
  const seat=(x,t,dx,dt,caption='坐下')=>seats.push({
    point:at(o,x,t),dir:[dx*o.forward[1]+dt*o.forward[0],dt*o.forward[1]-dx*o.forward[0]],caption,
  });
  let mode='projection';
  let deviceX=l+1.74, deviceT=d*.5;
  // Fine hardware, end caps, shelf stripes, curtains, under-desk shadows.
  function chair(x,t,col,angle=0,wide=.52) {
    const offset=(dx,dy)=>[x+Math.cos(angle)*dx-Math.sin(angle)*dy,
      t+Math.sin(angle)*dx+Math.cos(angle)*dy];
    for (const s of [-1,1]) {
      box(...offset(.17,.39*wide*s),.39,.039,.041,.75,black,'box',angle);
      box(...offset(-.17,.39*wide*s),.225,.036,.038,.437,black,'box',angle);
    }
    box(x,t,.458,.456,wide,.092,col,'box',angle);
    box(...offset(.201,0),.736,.087,wide,.398,col,'box',angle);
    box(...offset(.192,0),.934,.069,wide-.025,.025,steel,'box',angle);
  }
  function table(x,t,a,b,col=beech,h=.768) {
    box(x,t,h-.037,a,b,.074,col);
    box(x,t,h-.086,a-.038,b-.038,.027,walnut);
    for (const side of [-1,1]) {
      const y=t+side*(b/2-.085);
      for (const s of [-1,1]) box(x+s*(a/2-.069),y,h*.47,.04,.045,h*.94,steel);
      box(x,y,.115,a-.137,.036,.04,steel);
    }
  }
  function monitor(x,t) {
    box(x,t,.796,.23,.355,.034,charcoal);
    box(x,t,.886,.044,.075,.206,black);
    box(x,t,1.105,.081,.59,.356,black);
    box(x+.043,t,1.108,.014,.546,.313,0x172d38,'display');
    box(x+.309,t,.797,.156,.388,.026,charcoal);
    for (let i=-2;i<=2;i++) box(x+.308+i*.026,t,.813,.013,.319,.006,0x65727c);
    box(x+.309,t-.286,.803,.097,.064,.046,black,'round');
  }
  // Desk dividers and headsets visible in the school's 2017 lab tour.
  function booth(x,t,width,first) {
    const grey=0xc5ccd0;
    box(x-.376,t,1.02,.043,width,.57,grey);
    for (const k of first?[-1,1]:[1]) {
      const q=t+k*(width+.021)*.5;
      box(x-.032,q,1.02,.79,.032,.565,grey);
      box(x+.382,q,.982,.053,.032,.476,grey);
      box(x+.027,q-.019,1.224,.112,.015,.073,white);
      box(x+.027,q-.028,1.219,.066,.008,.022,charcoal);
    }
    box(x+.18,t-.304,.773,.242,.263,.008,0x267bb0);
    const p=t+(width+.021)*.5;
    // Band curves over the partition. One cup hangs on either side.
    for (let j=0;j<11;j++) {
      const a=j*Math.PI/10;
      box(x+.138,p+.088*Math.cos(a),1.253+.077*Math.sin(a),.027,.031,.027,black);
    }
    for (const k of [-1,1]) {
      box(x+.138,p+.088*k,1.212,.022,.022,.095,black);
      box(x+.138,p+.075*k,1.143,.104,.055,.138,black,'round');
      box(x+.138,p+.056*k,1.14,.094,.053,.117,0x3f464c,'round');
    }
  }
  function sketch(x,t,width,h,i) {
    box(x,t,h,.115,width,1.68,oak);
    box(x+.065,t,h,.045,width-.073,1.58,paper);
    for (let k=0;k<5;k++) {
      const q=(k-2)*.174*width;
      const a=.38+((i+k*3)%7)*.157;
      box(x+.095,t+q,h-.69+a/2,.017,.18*width,a,spines[(i+k)%spines.length]);
    }
    box(x+.114,t-width*.17,h+.23,.03,.29,.29,0xf1b56a,'round');
  }
  function stack(x,t,size,i) {
    const h=2.0;
    block(x,t,.51,size);
    box(x,t,1,.075,size,h,walnut);
    for (const s of [-1,1]) box(x,t+s*(size/2-.025),1,.48,.05,h,oak);
    for (let j=0;j<6;j++) {
      const y=.10+.38*j;
      box(x,t,y,.528,size,.046,beech);
      if (j===5 || !write) continue;
      const count=Math.max(8,Math.round(size/.155));
      const width=(size-.19)/count;
      for (let k=0;k<count;k++) {
        const a=j*19+i*5+k*3;
        const height=.225+.015*(a%7);
        const s=t+(k-(count-1)*.5)*width;
        const thick=.388+.019*(a%4);
        box(x,s,y+.02+height/2,thick,width*.957,height,spines[(a+k+3)%9]);
        if (k%3!==0) box(x,s,y+.084,thick+.007,width*.72,.034,paper);
      }
    }
  }
  function study(x,t,k) {
    table(x,t,.88,1.38);
    chair(x+.75,t,teal);
    block(x+.32,t,1.48,1.35);
    seat(x+.73,t,-1,0,'坐到阅览桌前');
    box(x+.08,t,.797,.37,.55,.042,paper);
    box(x+.08,t,.821,.38,.016,.009,0x98816c);
    for (let j=0;j<7;j++) box(x-.057+j*.045,t+.13,.825,.007,.158,.003,steel);
    box(x-.16,t-.42,.806,.178,.177,.052,brass,'pole');
    box(x-.16,t-.42,1.034,.032,.032,.451,brass,'pole');
    box(x-.16,t-.42,1.284,.212,.415,.109,teal);
    box(x-.16,t-.42,1.233,.181,.38,.026,0xffffdc,'display');
    if(k%2) box(x,t+.48,.827,.41,.21,.105,spines[k%9]);
  }
  function projector() {
    const length=Math.min(5.65,d-.88);
    if (fLecture) {
      // F wing check of September 2024. Main display, smaller corner
      // monitor and two-tone lectern. No school seals or vendor decals.
      box(l+.154,d/2,1.908,.128,3.36,1.862,black);
      box(l+.223,d/2,1.908,.013,3.26,1.757,0x182227);
      box(l+.26,d-.634,1.963,.131,.921,.591,black);
      box(l+.333,d-.634,1.963,.016,.861,.524,0x192836,'display');
      box(l+.242,d-.69,1.005,.041,.044,1.16,white);
    } else {
      box(l+.11,d/2,1.742,.081,length,1.606,0x35454a);
      box(l+.156,d/2,1.748,.019,length-.098,1.51,0x24544c);
      box(l+.19,d/2,.952,.214,length,.05,steel);
      box(l+.173,d/2,2.789,.25,Math.min(3.58,length),.145,0xc9cec7);
    }
    for (const s of [-1,1]) {
      box(l+.185,d/2+s*(length*.44),2.977,.24,.284,.492,steel);
      box(l+.31,d/2+s*(length*.44),2.977,.018,.197,.425,charcoal);
    }
    box(l+.544,d/2,.436,.68,1.21,.872,fLecture?charcoal:walnut);
    box(l+.544,d/2,.927,.788,1.357,.131,fLecture?0xc07337:oak);
    if (fLecture) {
      for (const side of [-1,1]) {
        box(l+.55,d*.5+.638*side,.554,.736,.075,.982,white);
        box(l+.55,d*.5+.678*side,.977,.73,.011,.039,0xbe7335);
        for(let j=-3;j<=3;j++) box(l+.59+j*.046,d*.5+.68*side,.71,.021,.009,.19,steel);
      }
      box(l+.63,d*.5,1.01,.376,.637,.027,black);
      box(l+.632,d*.5,1.03,.322,.566,.008,0x203445,'display');
      box(l+.93,d*.5,.861,.075,1.243,.216,0xac5525);
      box(l+.934,d*.5,.069,.07,1.276,.119,black);
    }
    box(l+.39,d/2-.44,1.143,.022,.023,.385,black,'pole');
    box(l+.39,d/2-.44,1.343,.097,.06,.057,black,'round');
    block(l+.54,d/2,.797,1.36);
    const x=l+Math.min(w*.38,4.51);
    if (!fLecture) {
      box(x,d/2,3.194,.049,.049,.822,white,'pole');
      box(x,d/2,2.777,.371,.458,.149,white);
      box(x-.196,d/2+.111,2.777,.047,.117,.098,black);
    }
    for (const side of [-1,1]) {
      const t=d*.5+side*Math.min(1.94,d*.29);
      box(.21,t,3.314,.041,.041,.641,steel,'pole');
      box(.21,t,3.024,.278,.278,.098,white,'pole');
      fans.push([.21,t,3.013]);
    }
  }
  function audience(kind) {
    const pc=kind==='pc'||kind==='language';
    const hall=kind==='auditorium';
    const narrow=kind==='class';
    const pitch=hall?.99:pc?1.95:1.312;
    const first=l+(hall?3.04:3.44);
    let row=0;
    for (let x=first;x<r-(pc?1.62:1.26);x+=pitch) {
      const columns=hall?Math.floor((d-2.93)/.68):Math.max(2,Math.floor((d-2.41)/(pc?1.26:.95)));
      for (let j=0;j<columns;j++) {
        const split=columns>=5 && j>=columns/2;
        const t=1.673+(j+.5)*((d-2.121-(columns>=5?1.08:0))/columns)+(split?1.08:0);
        const width=(d-2.121-(columns>=5?1.08:0))/columns;
        if (hall) {
          chair(x,t,red,0,.592);
          block(x,t,.528,.601);
          box(x,t-.32,.591,.48,.083,.072,walnut);
          if (row%2===0) seat(x,t,-1,0,'坐到报告席');
          continue;
        }
        const size=pc?width-.022:narrow?.65:width-.026;
        const sx=x+(pc?.82:.544);
        if (narrow) {
          if (write) studentDesk((a,b,...p)=>box(x+a,t+b,...p));
        } else {
          table(x,t,pc?.762:.482,size,kind==='language'?white:pc?0xc2b9a6:beech);
          box(x-.169,t,.48,.052,size-.12,.30,pc?steel:oak);
          chair(sx,t,kind==='language'?0xbfc9d1:pc?charcoal:navy);
        }
        block((sx+x)/2,t,sx-x+(pc?.74:.49),Math.max(.55,size));
        if (j===0 || j===columns-1 || (columns>=5 && j===Math.ceil(columns*.5))) {
          seat(sx,t,-1,0,pc?'坐到电脑前':'坐到课桌前');
        }
        if (pc) {
          monitor(x-.137,t);
          if (kind==='language') booth(x,t,size,j===0 || (columns>=5 && j===Math.ceil(columns/2)));
        }
        else if ((row*3+j)%5===1) {
          box(x,t,.791,.278,.371,.047,spines[(j+row)%9]);
          box(x,t,.819,.244,.314,.011,paper);
        }
      }
      row++;
    }
    if (hall) for (const sign of [-1,1]) {
      for(let i=0;i<11;i++) box(l+.23+(i%2)*.047,d/2+sign*(d/2-.12-i*.162),
        1.746,.239,.181,3.49,i%2?0x7c272f:red);
    }
    if (kind==='lecture' && !fLecture) {
      box(.37,d-1.047,3.07,.065,.063,.89,charcoal);
      box(.37,d-1.047,2.67,.17,1.22,.73,black);
      box(.463,d-1.047,2.67,.029,1.16,.66,navy,'display');
    }
    if (write && (narrow || fLecture)) {
      box(0,d-.247,3.472,w-.39,.045,.036,steel);
      const segments=Math.max(3,Math.round(w/3.32));
      for(let j=0;j<=segments;j++) {
        const start=l+.83+(w-1.66)*j/segments;
        for(let k=0;k<9;k++) {
          const dx=k-4;
          box(start+.057*dx,d-.198-.042*(k%2),2.093,.072,.091,2.728,
            fLecture?k%2?0x919693:0xb1b8b8:k%2?0xc6a783:0xe4c9a9);
        }
      }
    }
  }
  if (west || recordedE) {
    ({mode,views,signs,display,gloss}=fitBoxue({o,use,box,block,seat,table,studentDesk,fans,write}));
  } else if (use.library) {
    ({mode,views,signs}=fitLibrary({o,use,box,block,seat,table,chair,write}));
  } else if (use.art) {
    ({mode,views}=fitArt({o,use,box,block,seat,table,chair,studentDesk,fans,write}));
  } else if (lab) {
    ({mode,views}=fitLab({o,use,box,block,seat,table,chair,write}));
  } else if (kind==='seminar') {
    // A509, 2021 event. Deep red panel desks, a tabletop projector,
    // rows at the back, a standing AC unit, pale drapes and square lights.
    const veneer=0x763326;
    const front=l+3.34;
    box(l+.16,d*.53,2.787,.18,3.48,.171,white);
    box(l+.135,d*.53,1.878,.039,3.39,1.776,0xdfded9);
    function desk(x,t,len,count) {
      block(x+.31,t,1.31,len);
      box(x,t,.765,.681,len,.08,veneer);
      box(x-.271,t,.414,.049,len-.084,.64,0x65271d);
      box(x-.286,t,.492,.039,len-.13,.024,0x894334);
      for (const k of [-1,1]) box(x,t+k*(len*.5-.054),.363,.634,.076,.726,veneer);
      for (let j=0;j<count;j++) {
        const q=t+(j+.5-count/2)*(len-.137)/count;
        chair(x+.625,q,0x30242a,0,.528);
        box(x+.81,q,.894,.096,.594,.56,veneer);
        box(x+.734,q,.911,.074,.492,.426,0x332c2a);
        seat(x+.625,q,-1,0,'坐到会议桌前');
        box(x+.086,q,.815,.279,.337,.019,paper);
        box(x+.08,q+.188,.824,.164,.018,.017,black);
        box(x-.143,q-.29,.924,.085,.085,.24,teal,'pole');
        box(x-.143,q-.29,1.053,.036,.036,.052,white,'pole');
      }
    }
    desk(front,d*.54,3.88,4);
    box(front-.014,d*.556,.91,.312,.445,.158,white);
    box(front-.187,d*.556,.913,.061,.125,.105,black);
    box(front-.219,d*.556,.916,.018,.092,.087,0x93a2a6,'display');
    box(front,d*.808,.828,.238,.363,.031,steel);
    box(front-.122,d*.808,.949,.028,.363,.244,0x343e47);
    for (const delta of [2.42,4.03,5.64,7.25]) {
      desk(front+delta,1.825,1.57,2);
      desk(front+delta,4.31,1.57,2);
    }
    for (let j=0;j<10;j++) {
      const x=l+.84+j*(w-1.68)/9;
      box(x,d-.192,1.846,.81,.124,3.43,0xc5b7ab);
      for (let k=-3;k<=3;k++) box(x+.109*k,d-.267,1.847,.047,.065,3.43,0xd3c6bb);
    }
    const ac=front+1.66;
    block(ac,d-.449,.715,.493);
    box(ac,d-.449,1.047,.715,.493,2.094,white);
    box(ac,d-.717,1.719,.554,.058,.493,0x485054);
    for (let k=0;k<7;k++) box(ac,d-.752,1.51+k*.065,.54,.022,.022,0xb7bfbf);
    for (let k=-2;k<=2;k++) {
      for (const t of [1.54,d-1.54]) box(k*2.33,t,3.584,.68,.68,.085,paper);
    }
  } else if (kind==='meeting'||kind==='court') {
    projector();
    const trial=kind==='court';
    const span=Math.min(7.3,w-5.87);
    const half=Math.min(d*.258,2.31);
    const offset=l+3.59+span*.5;
    const col=trial?walnut:beech;
    if (trial) {
      box(l+.25,d/2,1.921,.13,d-1.4,3.28,walnut);
      for (let j=-5;j<=5;j++) box(l+.32,d/2+j*.448,1.727,.065,.018,2.65,oak);
      box(l+1.08,d/2,.481,.74,4.16,.962,walnut);
      box(l+1.08,d/2,.991,.81,4.26,.071,oak);
      block(l+1.08,d/2,.89,4.26);
      deviceX=l+2.42;
    }
    for (const side of [-1,1]) {
      const t=d/2+half*side;
      table(offset,t,span,.77,col);
      block(offset,t+.31*side,span,1.44);
      for (let i=0;i<6;i++) {
        const x=offset+(i-2.5)*(span-.36)/6;
        chair(x,t+.781*side,black,side*Math.PI/2);
        seat(x,t+.79*side,0,-side,'坐到会议桌前');
        box(x,t,.79,.209,.29,.034,paper);
        box(x+.34,t,.89,.076,.076,.233,0x81a9a4,'pole');
        box(x+.34,t,1.017,.037,.036,.028,teal,'pole');
        if (i%2===0) {
          box(x-.28,t,.883,.021,.021,.237,black,'pole');
          box(x-.28,t,.997,.051,.067,.06,black,'round');
        }
      }
    }
    for (const side of [-1,1]) {
      const x=offset+side*(span/2-.387);
      table(x,d/2,.767,2*half-.77,col);
      block(x,d/2,.78,2*half-.77);
    }
    box(-.22,.49,3.242,w-1.61,.893,.539,white);
    for (let j=0;j<6;j++) box(-.22,.22+j*.091,2.972,w-2,.029,.006,steel);
  } else if (['class','pc','lecture','language','auditorium'].includes(kind)) {
    projector();
    audience(kind);
    if (kind==='pc'||kind==='language') mode='computers';
  } else if (kind==='reading'||kind==='stacks') {
    mode=kind==='reading'?'lamps':'book';
    for (let i=0,x=l+3.42;x<r-1.61;x+=2.44,i++) {
      if (kind==='stacks' && i%3!==0) {
        stack(x,d*.5+.57,d-3.28,i);
      } else {
        for (let t=2.45;t<d-.94;t+=1.73) study(x,t,i);
      }
    }
    stack(l+.484,d*.56,Math.min(4.68,d-.91),7);
    deviceT=d*.56;
  } else if (kind==='art'||kind==='exhibit') {
    mode='gallery';
    sketch(l+.15,d*.5,Math.min(d*.62,3.69),1.614,7);
    for(let i=0,x=l+4.34;x<r-1;x+=3.34,i++) {
      const t=d*.70;
      cabinet(x,t,0,.25,1.14,1.46,walnut);
      cabinet(x,t,.25,1.37,.138,.113,oak);
      sketch(x,t,1.47,1.72,i+1);
      block(x,t,1.17,1.52);
      if (kind==='art') {
        table(x,2.14,1.32,.73);
        block(x,2.14,1.31,.73);
        for(let j=0;j<6;j++) box(x+.16*(j-2.5),2.14,.821,.11,.11,.12,spines[j],'pole');
      } else {
        box(x,2.44,.237,.623,1.95,.463,oak);
        block(x,2.44,.62,1.94);
        seat(x,2.44,0,1,'在展廊坐下');
      }
    }
  } else if (kind==='rehearsal') {
    mode='practice';
    // Upright piano and music stands. No score, sampled audio or music.
    box(l+.45,d*.5,.65,.656,1.633,1.302,black);
    box(l+.86,d*.5,.709,.426,1.618,.134,walnut);
    for (let j=0;j<52;j++) {
      const t=d*.5+(j-25.5)*.028;
      box(l+.937,t,.802,.251,.026,.053,white);
      if (j<51 && ![2,6].includes(j%7)) box(l+.874,t+.014,.844,.154,.016,.058,black);
    }
    block(l+.632,d*.5,.93,1.718);
    for(let i=0,x=l+4.65;x<r-1.62;x+=2.08,i++) {
      for(let t=2.76;t<d-.92;t+=2.05) {
        chair(x,t,black);
        box(x-.668,t,.55,.041,.041,1.10,black,'pole');
        box(x-.669,t,1.061,.072,.697,.486,black);
        block(x-.35,t,1.139,.62);
        seat(x,t,-1,0,'在排练室坐下');
      }
    }
  } else {
    mode='projector';
    projector();
    for(let x=l+4.21;x<r-1.4;x+=3.64) {
      box(x,d*.58,.253,.87,2.61,.501,teal);
      box(x+.32,d*.58,.758,.213,2.61,.606,teal);
      block(x,d*.58,.87,2.61);
      seat(x,d*.58,-1,0,'坐到沙发上');
      table(x-1.25,d*.58,.79,1.79,beech,.457);
      block(x-1.25,d*.58,.79,1.79);
    }
  }
  if (recording || fLecture) {
    // Room references establish services, not camera positions. These
    // virtual views never access a microphone, camera or network service.
    if (!recordedE) views.push({x:r-.517,t:d*.5,y:2.312,gx:l+.327,gt:d*.5,gy:1.763,zoom:1.46},
      {x:l+.986,t:d-.899,y:1.702,gx:r-2,gt:d*.4,gy:1.067,zoom:1.02});
    if (recording) {
      mode='lesson';
      box(r-.163,d*.5,2.854,.152,.381,.461,steel);
      box(r-.326,d*.5,2.843,.318,.316,.237,black);
      box(r-.496,d*.5,2.821,.053,.154,.14,0x274558);
      box(r-.455,d*.5,2.969,.043,.112,.018,0x471215,'status');
      box(l+.161,.744,2.671,.168,.447,.317,black);
      box(l+.247,.742,2.679,.023,.349,.21,0x284052,'monitor');
    }
  }
  if (write && !lab && !use.art && !use.library && !west && !recordedE && kind!=='seminar') {
    for (const sign of [-1,1]) {
      const x=(w*.5-.248)*sign;
      box(x,d-.69,2.92,.32,.855,.522,white);
      box(x-sign*.168,d-.69,2.842,.03,.788,.113,steel);
    }
  }
  if (!views.length) {
    views.push({x:r-.602,t:d*.57,y:1.797,gx:l+.579,gt:d*.5,gy:1.321,zoom:1.07},
      {x:l+1.713,t:d-.853,y:1.731,gx:r-.847,gt:d*.338,gy:1.138,zoom:1.02});
  }
  return {blocks,seats,fans,lights,use,mode,views,signs,screen:display,gloss,point:at(o,deviceX,deviceT)};
}

export function roomObstacles(walk,n) {
  const blocks=[];
  for (const plan of walk.storeys) {
    if (n>plan.count) continue;
    for (const room of plan.rooms) {
      if (useAt(room,n)) blocks.push(...furnishRoom(room,n).blocks);
    }
  }
  return blocks;
}
