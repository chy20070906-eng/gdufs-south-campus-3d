// Original room studies based on the university's inventory and interior
// photographs. See docs/sources.md for what is and isn't known. Measurements,
// arrangements and the individual workstation meshes are illustrative.
const shell=0xe7e9e6, bone=0xd9d8cf, ash=0xc6cbcc, metal=0x7c888e,
  dark=0x212831, grey=0x3c4750, black=0x15191b, blue=0x24517b,
  sand=0xdfbf92, maple=0xc99a64, cherry=0x85372a, wine=0x632823,
  mint=0x80a8a2, mango=0xe58039, ivory=0xfff9e5;
const tau=Math.PI*2;
const between=(a,b,n)=>Array.from({length:n},(_,j)=>a+(b-a)*(j+.5)/n);
const rgb=(a,b)=>a%2?b[0]:b[1];

// Horizontal frames use the same x,t convention as roomkit.mjs. Cylinders
// point upwards. Pitched stands are approximated by vertical telescopes.
export function fitLab({o,use,box,block,seat,table,chair,write}) {
  const {width:w,depth:d}=o, l=-w*.5,r=w*.5,m=d*.5;
  const f=use.fixture;
  const labPC=['workstation','law','analysis','editing','video','post','psychology'].includes(f);
  const sound=f==='recording'||f==='broadcast';
  const film=f==='studio'||f==='photo';
  const language=use.kind==='language';
  const tribunal=f==='tribunal', trade=f==='trade', pod=f==='accounting';
  const led=(x,t,y,a,b,h,c=ivory,angle=0)=>box(x,t,y,a,b,h,c,'lamp',angle);
  const status=(x,t,y,a,b,h,angle=0)=>box(x,t,y,a,b,h,0x351913,'status',angle);
  const tube=(x,t,y,size,h,c)=>box(x,t,y,size,size,h,c,'pole');
  function offset(x,t,angle) {
    const u=Math.cos(angle),v=Math.sin(angle);
    return (a,b)=>[x+u*a-v*b,t+v*a+u*b];
  }
  function ring(x,t,y,radius,count,width,h,color,key='box') {
    const chord=2*radius*Math.tan(Math.PI/count);
    for(let i=0;i<count;i++){
      const angle=i*tau/count;
      box(x+Math.cos(angle)*radius,t+Math.sin(angle)*radius,y,width,chord+.008,h,color,key,angle);
    }
  }
  function screen(x,t,z,a,b,angle=0) {
    const p=offset(x,t,angle);
    box(x,t,z,.061,a,b,black,'box',angle);
    box(...p(.035,0),z,.013,a-.034,b-.032,0x192d3e,'monitor',angle);
    box(...p(.045,-a*.42),z-b*.471,.006,.019,.006,ash,'display',angle);
  }
  function wallDisplay(width=3.19,h=1.76) {
    box(l+.137,m,1.965,.112,width+.16,h+.146,grey);
    box(l+.202,m,1.965,.024,width+.04,h+.047,black);
    box(l+.219,m,1.965,.016,width,h,0x16313e);
    for (const s of [-1,1]){
      const t=m+s*Math.min(m-.51,width/2+.48);
      box(l+.207,t,2.769,.231,.23,.622,dark);
      box(l+.328,t,2.778,.016,.185,.551,grey);
    }
  }
  function stripGrid() {
    const warm=trade||tribunal;
    const c=film?0x28323d:pod?0x233858:warm?0xba8760:sound?0x515762:
      f==='fusion'?0x555857:0xafb2b3;
    box(0,m,3.669,w-.19,d-.18,.055,c);
    if(film) {
      for(const x of between(l+.17,r-.17,Math.floor(w/.59))) box(x,m,3.562,.043,d-.32,.055,grey);
      for(const t of between(.17,d-.17,Math.floor(d/.59))) box(0,t,3.537,w-.32,.044,.048,metal);
      return;
    }
    if (tribunal) {
      for(const x of between(l+.15,r-.15,Math.ceil(w/3))) {
        box(x,m,3.505,.409,d-.25,.268,0xc18855);
        led(x-.234,m,3.496,.075,d-.62,.036,0xffe7b9);
        for(const t of between(.56,d-.56,6)) led(x,t,3.369,.12,.12,.039);
      }
      return;
    }
    const slats=trade||pod||f==='workstation'||f==='fusion'||sound;
    if (slats) {
      for(const x of between(l+.12,r-.12,Math.ceil(w/.161))) {
        box(x,m,3.595,.072,d-.26,.097,trade?0x64442f:pod?0x182842:sound?dark:0x787d83);
      }
    } else {
      for(const t of between(.15,d-.15,Math.floor(d/.92))) box(0,t,3.624,w-.27,.018,.046,bone);
      for(const x of between(l+.16,r-.16,Math.floor(w/1.31))) box(x,m,3.624,.018,d-.27,.046,shell);
    }
    if(trade) {
      for(const rho of [.65,1.79,3.16]) ring(.5,m+.17,3.441,rho,42,.067,.051,ivory,'lamp');
    } else if(f==='fusion') {
      const count=Math.max(2,Math.floor((w-3.01)/2));
      const span=Math.min(1.73,(w-2.71)/count);
      for(let i=0;i<count;i++) ring((i+.5-count*.5)*span,m,3.474,span*.5,6,.067,.041,ivory,'lamp');
    } else if (pod) {
      const count=Math.round(w/5.2);
      for(let i=0;i<count;i++) {
        const angle=Math.atan2(d-.54,(w-.54)/count);
        for(const sign of [-1,1]) box((i+.5-count/2)*(w-.54)/count,m,3.476,
          Math.hypot((w-.54)/count,d-.54),.127,.188,bone,'box',sign*angle);
      }
    } else if(f==='workstation') {
      for (let j=0;j<(use.capacity>90?2:1);j++) {
        const len=w*.77-j*1.71, size=d*.52-j*1.23;
        for (const k of [-1,1]) {
          led(0,m+k*size*.5,3.486,len,.081,.047);
          led(k*len*.5,m,3.486,.081,size,.047);
        }
      }
    }
    for (const t of [.89,d-.89]) {
      for(const x of between(l+.48,r-.48,Math.max(2,Math.round(w/2.35)))) {
        led(x,t,3.503,1.136,slats?.117:.452,.058);
      }
    }
    if(!slats) for(const x of between(l+.41,r-.41,Math.floor(w/2.6))) led(x,m,3.526,1.01,.432,.066);
  }
  function walls() {
    // Wainscot, track, pleated fabric and ventilator slots.
    const curtain=f==='fusion'?[0x494d56,0x60616b]:tribunal?[0x994c29,0xb06b41]:
      trade?[0x95a1ac,0xabb8c2]:film?[0x252834,0x161821]:
      f==='languageAI'?[0x88a5aa,0x9cb8bc]:[0xb9a997,0xd0c3b0];
    const continuous=film||sound||trade||f==='workstation'||language||f==='digital';
    box(0,d-.267,3.447,w-.316,.119,.131,metal);
    const count=Math.max(2,Math.floor(w/3.4));
    const span=(w-.46)/count;
    for(let i=0;i<count;i++) {
      const n=Math.ceil(span*(continuous?6:2));
      for (let j=0;j<n;j++) {
        const x=l+.23+i*span+(j+.5)*(continuous?span:span*.328)/n;
        box(x,d-.345-.036*(j%2),1.889,.175,.123,3.039,rgb(j,curtain));
      }
    }
    if (film) return;
    if (sound||tribunal) {
      for(let j=0;j<Math.round(d/.467);j++){
        const width=(d-.226)/Math.round(d/.467);
        for(const s of [-1,1]) box((r-.115)*s,.113+width*(j+.5),1.8,.072,width-.012,3.5,
          tribunal?rgb(j,[0xb5683d,0xb9653d]):rgb(j,[0x546478,0x393d4b]));
      }
      box(0,.127,.52,w-5.8,.095,.937,tribunal?cherry:dark);
      if(tribunal) {
        box(l+.205,m,1.781,.162,d*.727,3.48,0x9b452c);
        for (const s of [-1,1]) led(l+.315,m+s*d*.354,1.91,.074,.06,2.82,0xffb562);
        // The warm wood panelling is capped just beneath the ceiling.
        for (const s of [-1,1]) {
          box((r-.207)*s,m,3.375,.119,d-.37,.118,cherry);
          box((r-.216)*s,m,.132,.145,d-.36,.197,wine);
          led((r-.237)*s,m,3.419,.067,d-.41,.018,0xffde9d);
        }
      }
    } else {
      const c=trade?maple:shell;
      for(const s of [-1,1]) {
        box((r-.117)*s,m,3.247,.085,d-.33,.285,c);
        box((r-.131)*s,m,.59,.11,d-.315,.881,c);
      }
      for (const t of [.56,d-.6]) {
        box(0,t,3.282,w-.221,.754,.351,ash);
        for(const x of between(l+.58,r-.58,Math.ceil(w/4))) {
          box(x,t+Math.sign(m-t)*.386,3.279,1.351,.026,.159,grey);
          for(let k=0;k<3;k++) box(x,t+Math.sign(m-t)*.41,3.237+.049*k,1.293,.018,.019,metal);
        }
      }
    }
  }
  function computer(x,t,angle=0,wide=false,tablet=false) {
    const p=offset(x,t,angle);
    const part=(dx,dt,h,a,b,c,col)=>box(...p(dx,dt),h,a,b,c,col,'box',angle);
    part(0,0,.778,.226,.295,.024,dark);
    part(0,0,.901,.048,.077,.259,grey);
    screen(x,t,1.098,wide?.65:.537,wide?.382:.326,angle);
    const size=tablet?.413:.157;
    part(.31,0,.781,size,tablet?.59:.403,.022,black);
    if (tablet) {
      part(.311,0,.795,.33,.508,.008,0x303a49);
      box(...p(.283,.032),.808,.17,.012,.011,ash,'box',angle+.59);
    } else {
      for (const k of [-1,0,1]) part(.312+.043*k,0,.794,.019,.366,.005,grey);
      part(.304,-.29,.79,.099,.07,.049,dark);
    }
  }
  function studentChair(x,t,col,angle=0) {
    const p=offset(x,t,angle);
    const part=(a,b,h,w,d,z,c)=>box(...p(a,b),h,w,d,z,c,'box',angle);
    part(0,0,.435,.446,.46,.054,shell);
    part(-.005,0,.475,.424,.441,.048,col);
    part(.217,0,.667,.046,.461,.366,shell);
    part(.228,0,.855,.043,.426,.098,shell);
    part(.252,0,.835,.011,.21,.031,ash);
    for(const k of [-1,1]){
      part(-.17,k*.2,.228,.034,.034,.407,metal);
      part(0,k*.2,.038,.378,.033,.032,metal);
      part(.176,k*.2,.243,.032,.033,.414,metal);
    }
  }
  function cans(x,t) {
    for(let j=0;j<7;j++) {
      const a=j*Math.PI/6;
      box(x,t+.097*Math.cos(a),1.252+.092*Math.sin(a),.032,.049,.039,black);
    }
    for(const s of [-1,1]) {
      box(x,t+s*.099,1.185,.026,.025,.156,black);
      box(x,t+s*.086,1.101,.091,.051,.128,black);
      box(x,t+s*.054,1.101,.072,.02,.106,grey);
    }
  }
  function lectern() {
    box(l+.51,m,.482,.66,1.32,.929,bone);
    box(l+.51,m,.965,.833,1.459,.072,sand);
    box(l+.821,m,.501,.091,1.207,.766,ash);
    box(l+.849,m,.717,.04,.808,.176,grey);
    box(l+.602,m,1.018,.364,.642,.044,black);
    box(l+.607,m,1.046,.339,.587,.014,blue,'display');
    tube(l+.427,m+.567,1.154,.029,.312,black);
    box(l+.427,m+.567,1.319,.092,.041,.046,black);
    block(l+.5,m,.868,1.473);
  }
  function rows() {
    const micro=f==='micro';
    const split=d>6.4,wide=(['editing','post','digital'].includes(f));
    const gap=split?1.16:0, start=1.368, finish=d-.775;
    const size=(finish-start-gap)/(split?2:1);
    const count=Math.max(1,Math.floor(size/(wide?1.034:micro?.77:.908)));
    const width=size/count;
    const rowCount=Math.max(1,Math.floor((w-3.864)/(micro?1.34:1.652)));
    const spacing=Math.min(2.128,(w-3.864)/rowCount);
    const tint=wide?blue:language?0x8fa8ac:
      use.capacity>70?0x973a30:f==='law'?0x80ab42:mango;
    for(let i=0;i<rowCount;i++) {
      const x=l+3.323+i*spacing;
      for(let line=0;line<(split?2:1);line++) {
        const head=start+line*(size+gap);
        const t=head+size/2;
        block(x+.302,t,micro?1.135:1.358,size);
        if(write) {
          box(x,t,.733,micro?.503:.771,size,.067,language?shell:sand);
          box(x-.177,t,.437,.064,size-.186,.493,ash);
          for(const s of [-1,1]) {
            const a=t+s*(size/2-.061);
            box(x,a,.378,micro?.456:.668,.07,.73,bone);
            box(x,a,.066,micro?.491:.701,.091,.084,metal);
          }
        }
        for(let j=0;j<count;j++){
          const q=head+width*(j+.5), sx=x+(micro?.581:.735);
          if(!j||j===count-1)
            seat(sx,q,-1,0,micro?'坐到听课席':language?'坐到语言终端前':wide?'坐到编辑台前':'坐到电脑前');
          if (!write) continue;
          studentChair(sx,q,tint);
          if (micro) {
            box(x,q,.781,.316,.431,.026,shell);
            box(x-.091,q,.797,.016,.416,.017,dark);
            continue;
          }
          computer(x-.15,q,0,wide,f==='digital');
          if (language) {
            const open=f==='languageAI';
            if (!open) {
              box(x-.357,q,1.021,.048,width,.51,ash);
              for(const k of j===0?[-1,1]:[1]) {
                box(x-.016,q+k*width*.5,1.028,.739,.034,.531,f==='fusion'?sand:bone);
                box(x+.328,q+k*width*.5,.99,.092,.043,.429,f==='fusion'?maple:ash);
              }
            } else {
              box(x-.078,q+width*.378,1.011,.039,.032,.501,grey);
              box(x-.071,q+width*.378,1.25,.117,.043,.034,black);
            }
            cans(open?x-.085:x+.059,q+width*(open?.379:.5));
          }
          if (j%2===0) {
            box(x+.001,q+.339,.362,.466,.185,.644,grey);
            box(x+.245,q+.341,.49,.036,.14,.223,dark);
            status(x+.269,q+.33,.526,.014,.056,.013);
          }
        }
      }
    }
    if (write && f==='languageAI') {
      for (const k of [-1,1]) screen(l+.333,m+k*2.98,1.952,2.373,1.391);
    }
    if(write && (micro||f==='analysis'||f==='editing')){
      screen(r-.24,m,2.267,1.727,.962,Math.PI);
    }
    if (micro) camera(r-.875,m+.467,0,false);
  }
  function island(x,t,radius,count,blueChair) {
    // One collider for the shared table, with individually selectable seats.
    // Leave the outer aisle free, including next to the round setup.
    const size=radius+.672;
    const a=Math.SQRT2*size;
    block(x,t,a,a);
    const inner=radius-.658;
    if(write) {
      tube(x,t,.705,inner*2+.043,.126,blueChair?maple:bone);
      tube(x,t,.371,Math.max(.47,inner*1.79),.681,ash);
      ring(x,t,.723,radius-.344,count,.802,.086,blueChair?maple:shell);
      ring(x,t,.657,radius-.377,count,.689,.046,metal);
    }
    for(let j=0;j<count;j++) {
      const angle=j*tau/count,u=Math.cos(angle),v=Math.sin(angle);
      const point=a=>[x+u*a,t+v*a];
      const sx=radius+.344;
      seat(...point(sx),-u,-v,'坐到小组工位');
      block(...point(radius+.072),.845,.845);
      if(!write) continue;
      computer(...point(radius-.508),angle);
      studentChair(...point(sx),blueChair?mint:mango,angle);
      box(...point(radius-.28),.345,.416,.217,.67,bone,'box',angle);
      box(...point(radius-.064),.468,.034,.169,.301,dark,'box',angle);
    }
  }
  function islands() {
    if(trade) {
      island(.875,m+.342,2.827,16,true);
    } else {
      const count=Math.floor((w-3.85)/4.16);
      for(const x of between(l+3.158,r-.517,count)) {
        for(const t of [3.138,d-2.529]) island(x,t,1.154,6,false);
      }
    }
  }
  function microphone(x,t,h=1.12) {
    tube(x,t,.795,.143,.055,dark);
    tube(x,t,(h+.8)*.5,.016,h-.79,metal);
    box(x,t,h,.114,.063,.057,black);
    status(x+.037,t-.029,h,.032,.008,.016);
  }
  function court() {
    // The school photograph looks from the bench across counsel's desks
    // towards twin banks of light teal seats. A302 uses a shorter gallery.
    const judge=l+3.393;
    wallDisplay();
    function desk(x,t,len,dir,count) {
      const shift=offset(x,t,dir);
      const part=(a,b,y,w,d,h,c)=>box(...shift(a,b),y,w,d,h,c,'box',dir);
      const rot=Math.abs(Math.sin(dir))>.5;
      const span=1.46;
      block(...shift(.274,0),rot?len:span,rot?span:len);
      if (write) {
        part(0,0,.733,.876,len,.07,cherry);
        part(-.378,0,.494,.107,len,1.015,wine);
        part(-.366,0,1.005,.146,len+.055,.045,maple);
        for (const k of [-1,1]) part(0,(len*.5-.053)*k,.389,.836,.071,.747,wine);
      }
      for(const q of between(-len/2+.067,len/2-.067,count)) {
        seat(...shift(.726,q),-Math.cos(dir),-Math.sin(dir),rot?'坐到陈述席':'坐到审判席');
        if (!write) continue;
        chair(...shift(.726,q),0x38272a,dir,.58);
        part(.935,q,.919,.085,.609,.613,cherry);
        part(.885,q,.925,.052,.532,.537,0x362128);
        part(.157,q,.781,.278,.469,.015,ivory);
        microphone(...shift(.05,q-.364));
        screen(...shift(-.168,q+.018),1.01,.564,.331,dir);
      }
    }
    desk(judge,m,4.344,Math.PI,3);
    // Low double-monitor clerk's table in the larger mock courtroom. Leave
    // the walk-through central aisle clear in the smaller A302 study.
    if (d>10) {
      const x=l+5.879;
      block(x-.222,m,1.397,1.782);
      seat(x-.672,m,1,0,'坐到书记员席');
      if (write) {
        chair(x-.672,m,0x502822,Math.PI,.553);
        box(x,m,.74,.838,1.778,.072,cherry);
        box(x+.369,m,.42,.083,1.78,.806,wine);
        box(x+.389,m,.823,.097,1.792,.035,maple);
        box(x-.165,m,.783,.176,.494,.023,dark);
        for (const s of [-1,1]) {
          const q=m+s*.352;
          box(x,m+s*.837,.371,.808,.089,.74,wine);
          box(x+.171,q,.808,.235,.314,.041,black);
          box(x+.197,q,.891,.036,.061,.184,black);
          screen(x+.148,q,1.047,.656,.383,Math.PI);
        }
      }
    }
    for(const k of [-1,1]) {
      desk(l+6.163,m+k*(d*.234),3.558,k*Math.PI*.5,3);
    }
    const span=(d-2.913)*.5;
    const seats=Math.floor(span/.675);
    const rail=l+8.884;
    for (const k of [-1,1]) {
      const t=m+k*(.718+span*.5);
      block(rail,t,.13,span);
      box(rail,t,.407,.115,span,.811,wine);
      box(rail,t,.831,.136,span+.052,.057,maple);
      for (let x=rail+1.051, i=0;x<r-.787;x+=1.028,i++){
        block(x,t,.554,span);
        for (let j=0;j<seats;j++){
          const q=t+span*((j+.5)/seats-.5);
          if(!j||j===seats-1) seat(x,q,-1,0,'坐到旁听席');
          if(!write) continue;
          chair(x,q,mint,0,.57);
          box(x+.205,q,.987,.116,.543,.192,mint);
          box(x,q-.301,.613,.478,.064,.083,maple);
        }
      }
    }
  }
  function stand(x,t,h) {
    tube(x,t,h*.53,.072,h*.923,dark);
    tube(x,t,h*.34,.101,h*.47,black);
    tube(x,t,h*.57,.128,.081,grey);
    for(let i=0;i<3;i++){
      const a=i*tau/3;
      box(x+.187*Math.cos(a),t+.187*Math.sin(a),.063,.421,.061,.081,dark,'box',a);
      tube(x+.369*Math.cos(a),t+.369*Math.sin(a),.042,.101,.078,black);
    }
  }
  function camera(x,t,angle,view=true) {
    const p=offset(x,t,angle);
    block(x,t,.717,.73);
    stand(x,t,1.443);
    const part=(dx,dt,y,a,b,h,c)=>box(...p(dx,dt),y,a,b,h,c,'box',angle);
    part(0,0,1.421,.286,.242,.109,grey);
    part(.045,0,1.62,.417,.277,.266,black);
    part(.05,0,1.826,.229,.055,.057,grey);
    part(-.213,0,1.641,.177,.164,.178,dark);
    part(-.316,0,1.641,.054,.132,.131,blue);
    part(.311,.131,1.473,.312,.037,.045,black);
    status(...p(-.084,0),1.76,.062,.114,.037,angle);
    screen(...p(.269,0),1.639,.197,.131,angle);
    if (view) {
      const [a,b]=p(-.438,0);
      const green=f==='studio' && t<m;
      addView(a,b,1.641,a-5*Math.cos(angle),b-5*Math.sin(angle),green?1.681:1.472,
        green?4.05:f==='studio'?2.548:2.03);
    }
  }
  function light(x,t,side) {
    stand(x,t,2.302);
    block(x,t,.876,.893);
    const a=side*.459;
    box(x,t,2.331,.407,1.01,1.184,black,'box',a);
    box(x-.219*Math.cos(a),t-.219*Math.sin(a),2.328,.048,.916,1.093,ivory,'softbox',a);
    box(x+.276*Math.cos(a),t+.276*Math.sin(a),2.335,.207,.316,.326,grey,'box',a);
  }
  function stage() {
    const tv=f==='studio';
    const hue=tv?0x21b761:0xcdd4d6;
    const len=tv?m-.637:d-1.42;
    const green=tv?len/2+.613:m;
    const anch=tv?m+len/2-.07:m;
    // A cyclorama with a cove, a floor return and fixture grid. The Q key
    // controls a separate virtual scenic wall in the Three.js layer.
    box(l+.187,green,1.694,.12,len,3.332,hue);
    box(l+3.081,green,.01,5.859,len,.018,hue);
    for(let i=0;i<11;i++){
      const q=i*.047;
      const h=.456-Math.sqrt(Math.max(0,.456**2-(.456-q)**2));
      box(l+.267+q,green,.497*h,.053,len,.995*h+.029,hue);
    }
    if (tv) {
      box(l+.56,.424,1.675,.721,.069,3.314,hue);
      box(l+2.461,anch,.016,4.582,len-.053,.029,bone);
      box(l+.202,anch,1.721,.203,len,3.343,shell);
      box(l+.339,anch,1.818,.107,len-.379,1.892,blue);
      for(const i of [-1,1]) led(l+.354,anch,1.818+.98*i,.078,len-.314,.085);
      for (let i=0;i<24;i++) {
        const u=(i-11.5)*.188;
        box(l+.41,anch+u,1.803+.533*Math.sin(i*.281),.014,.157,.026,0x61a5c5);
      }
      // Two independently usable desks, presenter seats and a confidence monitor.
      for (const x of [l+4.1,r-4.28]) {
        const t=x<0?anch:m;
        block(x-.391,t,1.691,3.421);
        box(x,t,.538,.942,3.219,.964,ash);
        box(x,t,.064,1.163,3.49,.099,metal);
        box(x+.463,t,.568,.091,3.127,.699,blue);
        box(x,t,1.046,1.181,3.463,.098,shell);
        led(x+.565,t,.912,.044,3.331,.046);
        for(const s of [-1,1]){
          for(let i=0;i<3;i++) box(x+.53,t+s*(1.106+.14*i),.539,.091,.055,.821,bone);
          chair(x-1.005,t+s*.743,grey,Math.PI);
          seat(x-1.005,t+s*.743,1,0,'坐到演播台');
          box(x-.181,t+s*.743,1.113,.401,.638,.027,black);
          screen(x+.011,t+s*.743,1.312,.637,.399,Math.PI);
        }
      }
      stand(l+12.319,m,1.226);
      screen(l+12.319,m,1.532,1.972,1.14);
      block(l+12.319,m,.448,1.949);
      for(const x of between(l+.32,r-.32,Math.floor((w-.64)/1.145))) {
        for(const t of [green,anch]) box(x,t,.008,1.127,len-.036,.012,0x716a56);
      }
      for(const i of between(l+6.43,r-.61,9)) {
        box(i,m,.029,.017,d-1.296,.014,0xab9657);
      }
    } else {
      // Original geometric still-life for the photo class.
      const x=l+4.559;
      block(x,m,1.432,2.865);
      box(x,m,.443,1.42,2.87,.881,bone);
      tube(x,m,.928,1.218,.093,ash);
      box(x-.19,m-.523,1.237,.521,.502,.514,maple,'box',.367);
      tube(x+.177,m+.44,1.4,.515,.851,blue);
      box(x+.176,m,1.295,.634,.634,.634,0xd45536,'round');
      tube(x+.177,m+.44,1.86,.246,.144,shell);
      table(r-2.07,m,1.232,3.514,bone);
      block(r-1.887,m,1.679,3.514);
      for (const k of [-1,1]) {
        computer(r-2.18,m+k*.741,0,true,true);
        studentChair(r-1.165,m+k*.741,grey);
        seat(r-1.165,m+k*.741,-1,0,'坐到修图席');
      }
      for(const side of [-1,1]) light(l+7.392,m+side*2.269,side);
    }
    for(const x of between(l+.932,r-.932,tv?6:4)){
      for(const t of between(.761,d-.761,tv?5:3)){
        tube(x,t,3.23,.035,.531,grey);
        box(x,t,3.008,.478,.384,.247,dark);
        box(x,t,2.878,.426,.343,.039,ivory,'softbox');
        for(const s of [-1,1]) box(x,t+s*.209,2.927,.501,.039,.285,black);
      }
    }
    const x=l+(tv?10.617:10.268);
    camera(x,green,0);
    if(tv) camera(x,anch,0);
    else camera(x+1.432,m+1.818,.261);
  }
  function soundRoom() {
    const t=m+.512;
    wallDisplay(3.38,1.839);
    const x=l+3.94;
    table(x,t,1.517,4.053,0xad7b57);
    block(x+.09,t,2.773,4.039);
    for (const side of [-1,1]) {
      const q=t+side*1.241;
      for (const k of f==='recording'?[1]:[-1,1]) {
        chair(x+k*1.213,q,dark,k>0?0:Math.PI);
        seat(x+k*1.213,q,-k,0,k===1?'坐到调音席':'坐到播音席');
        if (k===1) computer(x+.131,q,0,true);
        tube(x+k*.465,q+.434,.803,.184,.072,black);
        tube(x+k*.465,q+.434,1.115,.034,.623,grey);
        box(x+k*.465,q+.295,1.419,.041,.319,.042,dark);
        box(x+k*.465,q+.133,1.341,.084,.084,.208,black);
        status(x+k*.465,q+.133,1.372,.089,.089,.035);
        box(x+k*.578,q+.128,1.286,.023,.19,.213,dark,'round');
      }
      box(l+.265,m+side*2.526,1.831,.358,.463,.771,black);
      for(const h of [1.68,2.001]) box(l+.46,m+side*2.526,h,.056,.237,.237,grey,'round');
    }
    box(x+.158,t,.816,.926,1.222,.082,dark);
    for(let i=0;i<12;i++){
      const q=t+.093*(i-5.5);
      box(x+.299,q,.861,.383,.025,.017,black);
      box(x+.177+(i%5)*.066,q,.881,.052,.065,.032,i%3?ash:mango);
      for(let j=0;j<3;j++) tube(x-.223+.095*j,q,.881,.045,.041,[blue,metal,0xae3538][j]);
    }
    if(f==='recording') {
      const dx=r-.478;
      box(dx,t,1.295,.093,3.772,2.586,0x617376);
      box(dx-.06,t,1.695,.041,3.437,1.352,0x364859);
      for(const k of [-1,1]) led(dx-.097,t,1.692+k*.681,.061,3.433,.036,0xd6dfef);
    }
  }
  // The front aisle leads directly from the entrance to the control point.
  // Decorative subassemblies can be skipped for navigation-only callers.
  const views=[];
  function addView(x,t,y,gx,gt,gy,zoom) {
    views.push({x,t,y,gx,gt,gy,zoom});
  }
  if (write) {
    stripGrid();
    walls();
  }
  if (film) stage();
  else if (sound) soundRoom();
  else if (tribunal) court();
  else {
    wallDisplay();
    if (!trade) lectern();
    if (trade||pod) islands();
    else if (labPC||language||f==='digital'||f==='micro') rows();
    else throw new Error('Missing laboratory furniture for '+f);
  }
  if (tribunal) addView(l+2.899,m,1.569,r-2,m,1.13,1.08);
  if (trade) addView(.908,m+.342,1.851,l,m,1.466,1.09);
  // Curated perspectives do not change the walker's physical position.
  // Always include an overview and the instructor's line of sight.
  addView(r-(sound?1.012:.55),film?d-1.089:f==='micro'?m-1.248:m+.317,1.835,l+.5,m,1.161,1.045);
  addView(l+1.089,d-.987,1.694,l+w*.61,m,1.126,1.01);
  const mode=film?f:sound?'mixer':tribunal?'trial':language?'language':
    f==='micro'?'lesson':'computers';
  return {mode,views};
}
