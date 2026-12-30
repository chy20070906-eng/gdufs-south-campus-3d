// Original College of Art interiors. See tools/artplan.py for the evidence.
// x grows from the teaching wall to the rear. The first 2.5 m of the room
// allow a walking path from the door to the screen, workbench or stage.

const tau=Math.PI*2;
const snow=0xfaf9f3, shell=0xeeeae2, white=0xe7eaeb, grey=0x99a0a1,
  aluminium=0xb5b9be, ivory=0xf0e5cb, linen=0xb4a79b,
  lead=0x373b46, black=0x16191f, lacquer=0x111318, spruce=0x19483d,
  gilt=0xc59b52, maple=0xc18a51, oak=0xddac70, walnut=0x8d532d,
  cream=0xf3c697, cedar=0xb66b39, burgundy=0x841e2e, red=0xab2332,
  azure=0x123a76, cyan=0x187580, amber=0xf8b752, clay=0xba7653;
const seq=(x,y,n)=>Array.from({length:n},(_,i)=>x+(y-x)*(i+.5)/n);
const sides=[-1,1];

export function fitArt({o,use,box,block,seat,table,chair,studentDesk,fans,write}) {
  const {width:w,depth:d}=o,l=-w/2,r=w/2,m=d/2,style=use.art;
  const stage=style==='concert'||style==='recital', small=style==='piano';
  const warm=stage||small||style==='dance'||style==='council';
  const views=[];
  const view=(x,t,y,gx,gt,gy,zoom=1)=>views.push({x,t,y,gx,gt,gy,zoom});
  const led=(x,t,y,a,b,h,c=snow)=>box(x,t,y,a,b,h,c,'lamp');
  const tube=(x,t,y,size,h,c)=>box(x,t,y,size,size,h,c,'pole');
  const oval=(x,t,y,a,b,h,c)=>box(x,t,y,a,b,h,c,'round');
  const on=(x,t,y,a,b,h,c)=>box(x,t,y,a,b,h,c,'display');
  const motor=(x,t)=>{
    tube(x,t,3.375,.035,.572,lead);
    tube(x,t,3.087,.246,.129,0x3b756f);
    tube(x,t,3.026,.157,.076,0x486b64);
    fans.push([x,t,3.096,0x42796d]);
  };
  function ceiling() {
    const grid=style==='council';
    const loft=style==='exhibition'||style==='design';
    const base=loft?0x242731:style==='concert'?0x332b2c:style==='recital'?snow:white;
    box(0,m,3.675,w-.232,d-.277,.04,base);
    const nx=Math.max(3,Math.ceil(w/3.16));
    const ny=Math.max(2,Math.ceil(d/3.27));
    if(loft) {
      for(const t of seq(.2,d-.2,ny+2)) {
        box(0,t,3.526,w-.23,.071,.068,black);
        for(const x of seq(l+.232,r-.232,nx*2)) {
          tube(x,t,3.411,.135,.17,lead);
          led(x,t,3.32,.08,.08,.013,ivory);
        }
      }
    } else if (style==='recital') {
      for(const t of [.674,d-.674]) {
        box(0,t,3.454,w-.247,1.096,.314,snow);
        const edge=t+Math.sign(m-t)*.554;
        for(const x of seq(l+.48,r-.48,5)) {
          box(x,edge,3.445,2.695,.015,.177,lead);
          for(let j=0;j<51;j++)box(x+(j-25)*.052,edge,3.445,.018,.022,.172,aluminium);
        }
      }
      for(const x of [l+1.308,l+5.538,l+9.911,r-1.233]) {
        box(x,m,3.518,1.488,d-.246,.229,snow);
        for(const side of sides)led(x+side*.796,m,3.612,.061,d-.56,.026,0xffefca);
        for(const t of seq(.664,d-.664,9)) {
          tube(x,t,3.414,.162,.043,ivory);
          led(x,t,3.389,.131,.131,.012,0xfcfbf4);
        }
      }
      for(const x of [l+3.372,r-4.716]) {
        box(x,m,3.614,1.028,1.639,.073,white);
        box(x,m,3.57,.908,1.529,.023,lead);
        for(let k=-10;k<=10;k++)box(x+k*.043,m,3.55,.013,1.514,.019,grey);
      }
      // Four barn-door stage lamps on a suspended black pipe (source 8911).
      const x=l+6.19;
      box(x,m,3.305,.082,d-.637,.071,black);
      for(const t of seq(3.512,d-3.512,4)){
        tube(x,t,3.484,.021,.332,black);
        box(x,t,3.144,.032,.034,.361,lead);
        box(x,t,3.038,.433,.328,.334,black);
        box(x-.224,t,3.028,.032,.291,.259,lead);
        oval(x-.248,t,3.024,.081,.222,.222,0xb6b8ac);
        on(x-.284,t,3.024,.017,.151,.157,ivory);
        for(const s of sides)box(x-.272,t+.236*s,3.023,.171,.147,.316,black,'box',s*.65);
        box(x-.265,t,2.835,.218,.244,.052,lead);
      }
    } else if(stage) {
      for(const t of [.825,d-.825]) {
        box(0,t,3.484,w-.191,1.4,.265,ivory);
        led(0,t+Math.sign(t-m)*.023,3.332,w-.191,1.198,.029,0xffedd2);
      }
      for(const t of seq(1.79,d-1.79,3)) {
        for(const x of seq(l+.45,r-.45,nx+2)) {
          tube(x,t,3.6,.17,.078,aluminium);
          led(x,t,3.549,.112,.112,.028,ivory);
        }
      }
      for(const x of [l+.82,l+5.814]) {
        box(x,m,3.384,.145,d-.55,.112,lead);
        for(const t of seq(.67,d-.67,8)) {
          tube(x,t,3.244,.211,.304,black);
          box(x-.093,t,3.146,.217,.193,.17,black);
          on(x-.213,t,3.117,.055,.152,.118,0x704e37);
        }
      }
    } else if(grid) {
      for (const x of seq(l+.2,r-.2,7)) led(x,m,3.529,.093,d-.18,.062);
      for (const t of seq(.2,d-.2,7)) led(0,t,3.524,w-.238,.093,.064);
    } else {
      for (const t of seq(.116,d-.116,ny)) {
        for(const x of seq(l+.116,r-.116,nx)) {
          box(x,t,3.556,1.22,.37,.102,white);
          led(x,t,3.485,1.168,.321,.049);
        }
      }
      for(const t of [1.178,d-1.14]) {
        box(0,t,3.465,w-.217,.629,.349,snow);
        for (const x of seq(l+.31,r-.31,nx)) {
          const q=t+Math.sign(m-t)*.326;
          box(x,q,3.445,1.374,.023,.17,lead);
          for(let k=0;k<4;k++) box(x,q,3.38+.038*k,1.366,.034,.014,grey);
        }
      }
      if(['timber','chalk','desks','clay','leather'].includes(style)) {
        for(const x of seq(l+2.26,r-.66,3)) for(const t of [m*.54,m*1.46])motor(x,t);
      }
    }
    if(warm && style!=='recital') {
      const amount=Math.ceil(d/.224);
      for(let j=0;j<amount;j++){
        const t=.158+(j+.5)*(d-.316)/amount;
        const gap=(d-.316)/amount-.003;
        const wood=stage?[0xc49869,0xbe905b,0xbf8f61]:[0xd7ae76,0xd2ac7e,0xdcbc87];
        box(0,t,.003,w-.214,gap,.015,wood[(j*17)%3]);
      }
    }
  }
  function drape(continuous) {
    box(0,d-.379,3.354,w-.372,.111,.091,aluminium);
    const places=Math.ceil(w/2.75);
    const greyFold=style==='concert'?0x733540:0x8a8887;
    for(let j=0;j<places;j++) {
      const span=(w-.541)/places;
      const count=Math.ceil(span*(continuous?9:3));
      for(let i=0;i<count;i++) {
        const x=l+.271+(j+(i+.5)*(continuous?1:.391)/count)*span;
        box(x,d-.4-(i%2)*.071,1.744,.133,.121,3.121,
          stage?i%2?0x572e2d:0x6c3429:i%2?greyFold:linen);
      }
    }
  }
  function chiller(x,t) {
    block(x,t,.481,.731);
    box(x,t,1.102,.441,.701,2.203,shell);
    for (const s of sides) {
      box(x+s*.228,t,1.852,.015,.621,.429,lead);
      for(let j=0;j<5;j++) box(x+s*.243,t,1.667+j*.091,.021,.657,.029,grey);
      box(x+s*.236,t,1.48,.037,.247,.067,black);
      box(x+s*.257,t,1.477,.009,.063,.026,cyan,'display');
      for(let j=0;j<9;j++) box(x+s*.226,t,.192+j*.051,.014,.57,.017,aluminium);
    }
  }
  function clock(t) {
    // A static classroom wall clock; unrelated to the animated tower dials.
    box(l+.165,t,2.867,.128,.541,.541,grey);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      box(l+.238,t+.206*Math.cos(a),2.867+.206*Math.sin(a),.027,.019,.031,lead);
    }
    box(l+.248,t-.054,2.865,.014,.147,.019,black);
    box(l+.248,t,2.949,.015,.018,.181,black);
  }
  function display(t=m,green=true) {
    const length=Math.min(d-.64,green?6.753:3.795);
    box(l+.152,t,1.873,.097,length,1.83,green?0x2c594f:0x364252);
    for(const s of sides) {
      box(l+.21,t,1.874+s*.91,.123,length+.109,.067,aluminium);
      box(l+.191,t+s*length*.5,1.89,.075,.06,1.867,aluminium);
      box(l+.215,t+s*Math.min(m-.42,length/2+.252),2.769,.207,.244,.549,lead);
    }
    box(l+.23,t,1.913,.074,3.27,1.781,green?0xd9dfd3:0x142338);
    box(l+.278,t,2.828,.126,3.393,.117,lead);
    if(green) {
      box(l+4.693,t,3.281,.046,.045,.741,grey);
      box(l+4.693,t,2.969,.321,.433,.15,shell);
      box(l+4.513,t+.119,2.959,.045,.123,.105,azure,'display');
    }
  }
  function screen(x,t) {
    box(x,t,.79,.24,.362,.027,lead);
    box(x,t,.907,.062,.073,.233,grey);
    box(x,t,1.137,.068,.615,.382,black);
    box(x+.04,t,1.14,.012,.579,.336,0x263e55,'monitor');
    box(x+.276,t,.791,.168,.467,.034,black);
  }
  if(write) {
    ceiling();
    if(!stage) drape(style==='dance'||style==='council');
  }
  let mode='lesson';

  function teaching() {
    const timber=style==='timber';
    const media=style==='mediaArt';
    const steel=style==='chalk'||style==='white'||style==='desks';
    const blue=style==='desks'||style==='white';
    display(m,!media);
    if(timber||style==='chalk') clock(m+(timber?-1:1)*Math.min(m-.46,2.067));
    if(timber) upright(l+.61,d-1.671);
    if (media) mode='computers';
    if (style==='white') {
      // Two door-shaped pale wall panels are observed at the front of B508.
      // The location of the actual operable entry is not known.
      for (const s of sides) {
        box(l+.128,m+s*(m-.982),1.17,.086,1.264,2.323,0xb9b3a5);
        box(l+.192,m+s*(m-.982),1.619,.047,.302,.46,0x9caaa6);
      }
    }
    // The speaker can reach the control point from a clear aisle behind
    // this podium without walking through the front row of desks.
    block(l+2.887,m,.772,1.499);
    box(l+2.887,m,.51,.672,1.481,1.02,blue?maple:0x908776);
    box(l+2.896,m,1.054,.72,1.526,.07,oak);
    box(l+2.589,m,1.124,.059,1.412,.073,steel?lead:cedar);
    box(l+2.727,m-.195,1.174,.063,.346,.19,lead);
    const pitch=media?2.218:timber?2.037:1.907;
    const cols=Math.floor((m-1.319)/(media?.964:timber?.788:.675));
    const span=Math.min(m-1.3,cols*(media?1.022:timber?.838:.723));
    const rows=Math.max(2,Math.floor((w-4.46)/pitch));
    for(const x of seq(l+3.948,r-1.275,rows)) {
      for (const s of sides) {
        const t=m+s*(.711+span/2);
        block(x+.262,t,media?1.573:1.377,span);
        if(media) table(x,t,.916,span,shell);
        if(timber) {
          box(x,t,.753,.611,span,.053,oak);
          box(x-.275,t,.532,.064,span,.401,maple);
          box(x,t,.533,.511,span,.037,maple);
          for(const q of seq(t-span/2,t+span/2,Math.ceil(cols/2))) {
            for(const sign of sides) for(const k of sides)
              box(x+sign*.226,q+k*span/Math.ceil(cols/2)*.44,.356,.068,.065,.703,maple);
          }
        }
        for(const q of seq(t-span/2,t+span/2,cols)) {
          const c=x+(media?.768:timber?.632:.544);
          seat(c,q,-1,0,'坐到课桌前');
          if(!write)continue;
          if(media) {
            screen(x-.107,q);
            chair(c,q,lead);
          } else if(timber) {
            chair(c,q,oak,0,.527);
          } else if(steel) {
            studentDesk((a,b,h,d1,d2,d3,col)=>{
              const tint=col===0x272b2e&&blue?azure:
                col===0xdbc59e?snow:col===0x898d84?grey:col;
              box(x+a,q+b,h,d1,d2,d3,tint);
            });
          }
        }
      }
    }
  }
  function specimen(x,t,y,c=ivory,scale=1) {
    tube(x,t,y+.014*scale,.146*scale,.028*scale,walnut);
    oval(x,t,y+.141*scale,.231*scale,.231*scale,.25*scale,c);
    tube(x,t,y+.246*scale,.096*scale,.116*scale,c);
    tube(x,t,y+.31*scale,.117*scale,.021*scale,c);
    tube(x,t,y+.323*scale,.089*scale,.009*scale,0x564032);
  }
  function shelves(x,t,width,material,books=false) {
    const sign=Math.sign(x);
    block(x,t,.538,width);
    box(x+.18*sign,t,1.311,.106,width,2.519,material);
    const n=Math.round(width/.589);
    for(let i=0;i<=n;i++) {
      box(x,t-width/2+width*i/n,1.302,.512,.041,2.446,material);
    }
    for(let i=0;i<5;i++) {
      const y=i*.485+.148;
      box(x,t,y,.544,width+.05,.049,material);
      if(!write)continue;
      for(let j=0;j<n;j++) {
        const q=t-width*.5+(j+.5)*width/n;
        if(books&&(j*3+i*7)%4<3) {
          for(let k=0;k<8;k++) {
            const dy=q+(k-3.5)*.058;
            const h=.253+.077*Math.sin(i*7+j*53+k*1.78);
            const col=[red,cyan,oak,white,azure][(i+j+2*k)%5];
            box(x,dy,y+.027+h/2,.351,.052,h,col);
            box(x-.181*sign,dy,y+.072,.012,.043,.022,ivory);
          }
        } else {
          specimen(x,q,y+.024,[cream,ivory,clay,cyan,shell][(i*2+j*7)%5],.72+((i*3+j)%4)*.135);
        }
      }
    }
  }
  function conference() {
    const council=style==='council';
    const tableTop=council?oak:lead;
    display(m,false);
    const length=Math.min(w-6.3,8.83),spread=Math.min(m-1.262,1.879);
    const mid=(l+3.822+r-1.586)/2;
    const n=Math.floor(length/.962);
    if(council) {
      shelves(r-.418,m,Math.min(d-2.265,9.216),walnut,true);
      for(const s of sides)chiller(l+.426,m+s*(m-.923));
      box(l+.107,m,1.904,.032,7.492,3.144,ivory);
    } else {
      shelves(r-.36,m+1.12,2.566,lead);
      box(0,d-.556,1.863,w-.84,.059,3.238,burgundy);
      for(const x of seq(l+.76,r-.72,7)) tube(x,d-.676,2.978,.077,.368,gilt);
    }
    for(const s of sides) {
      const t=m+s*spread;
      block(mid,t+s*.282,length,1.674);
      table(mid,t,length,.774,tableTop);
      if(council)box(mid,t-s*.289,.428,length-.074,.063,.721,walnut);
      for(const q of seq(mid-length/2,mid+length/2,n)) {
        const z=t+s*.724;
        chair(q,z,black,s*Math.PI/2,.622);
        seat(q,z,0,-s,'坐到会议桌前');
        box(q,t,.777,.323,.235,.016,shell);
        tube(q+.265,t,.855,.081,.178,0xa1bcb7);
        tube(q+.265,t,.966,.063,.045,ivory);
        box(q,t-s*.188,.819,.24,.043,.103,council?cream:spruce);
      }
    }
    if(council) {
      block(mid,m,length,2*spread-.77);
      table(mid,m,length,2*spread-.77,tableTop);
      for (const dx of sides)box(mid+dx*length*.272,m,.782,.169,2.377,.011,walnut);
      for (const s of sides) {
        const t=m+s*(m-1.02);
        block(mid,t,length,.652);
        for(const x of seq(mid-length/2,mid+length/2,n+1)) {
          chair(x,t,lead,s*Math.PI*.5,.569);
          seat(x,t,0,-s,'坐到旁听席');
        }
      }
    }
    view(mid+length*.43,m+.63,1.812,l,m,1.123,1.132);
  }

  function keyboard(x,t) {
    // 52 light keys and the five raised groups per octave. Visual only.
    box(x,t,.736,.296,1.442,.087,lacquer);
    const unit=1.249/52;
    for(let j=0;j<52;j++) {
      const q=t+(j-25.5)*unit;
      box(x+.048,q,.792,.169,.0224,.034,j%8?snow:ivory);
      if(j!==51 && [0,2,3,5,6].includes(j%7))
        box(x+.003,q+unit*.5,.825,.096,.013,.031,lacquer);
    }
    box(x-.09,t,.791,.03,1.284,.011,red);
    for(const s of sides)box(x+.024,t+s*.663,.798,.26,.071,.084,black);
    for(let i=-1;i<=1;i++)box(x-.107,t+i*.079,.093,.164,.052,.032,gilt);
    box(x-.156,t,.263,.088,.196,.323,lacquer);
    box(x-.105,t,.873,.077,1.456,.101,black);
    box(x-.141,t,1.033,.043,.653,.323,lead);
    box(x-.082,t,.932,.169,.707,.027,lacquer);
  }
  function upright(x,t) {
    block(x+.121,t,.899,1.542);
    box(x,t,.643,.392,1.491,1.217,lacquer);
    box(x,t,1.261,.463,1.568,.044,lead);
    box(x+.203,t,1.173,.028,1.487,.008,gilt);
    for(const s of sides) box(x+.271,t+s*.698,.413,.143,.085,.753,lacquer);
    keyboard(x+.295,t);
  }
  function grand(x,t) {
    // Tapered case with a stepped curved rim. No notes or recordings.
    block(x-1.014,t,2.414,1.564);
    block(x+.672,t,.482,1.007);
    box(x+.672,t,.459,.427,.914,.119,black);
    seat(x+.672,t,-1,0,'坐到琴凳');
    for(const s of sides) for(const k of sides)
      box(x+.672+s*.156,t+k*.374,.238,.052,.052,.462,lacquer);
    keyboard(x,t);
    for (const [dx,dt] of [[-.291,.563],[-.291,-.563],[-2.001,.337]]) {
      box(x+dx,t+dt,.432,.093,.106,.643,lacquer);
      tube(x+dx,t+dt,.124,.112,.086,gilt);
      oval(x+dx,t+dt,.063,.114,.099,.097,lead);
    }
    const n=25,step=2.094/n;
    for(let i=0;i<n;i++) {
      const u=(i+.5)/n;
      const span=1.509-.59*(1-Math.cos(Math.min(1,Math.max(0,(u-.22)/.569))*Math.PI))*.5
        -Math.pow(Math.max(0,(u-.82)/.18),2)*.46;
      const dx=x-.106-u*2.094,dt=t+.753-span*.5;
      box(dx,dt,.829,step+.002,span,.263,lacquer);
      box(dx,dt,.979,step+.002,span+.013,.043,0x232123);
      box(dx,dt,1.007,step+.003,span-.108,.023,0x17161a);
      box(dx,dt-span/2,.923,step+.002,.013,.013,gilt);
    }
  }
  function musicRoom() {
    mode='piano';
    upright(l+.409,m);
    const x=l+1.113;
    block(x,m,.402,.792);
    seat(x,m,-1,0,'坐到琴凳');
    box(x,m,.471,.376,.758,.122,black);
    for(const i of sides) for(const j of sides)box(x+i*.158,m+j*.297,.219,.053,.061,.427,lead);
    chiller(r-.489,d-.923);
    for(const i of sides) {
      const t=m+i*1.758;
      box(l+.172,t,1.94,.106,.964,2.942,walnut);
      box(l+.245,t,1.959,.079,.908,2.761,linen);
      for(const q of seq(t-.432,t+.432,6))box(l+.29,q,1.96,.033,.018,2.756,oak);
    }
    for(const x of [1.65,2.86]) {
      chair(x,m-.661,lead);
      block(x,m-.661,.546,.546);
      seat(x,m-.661,-1,0,'坐到练习座');
      tube(x-.629,m-.661,.631,.046,1.22,black);
      box(x-.641,m-.661,1.279,.043,.465,.292,lead);
      tube(x-.629,m-.661,.061,.267,.056,black);
      block(x-.629,m-.661,.334,.342);
    }
    view(l+2.235,m+.91,1.485,l+.297,m,.849,1.364);
  }
  function stageRoom() {
    const auditorium=style==='concert';
    mode=auditorium?'concert':'recital';
    const hue=auditorium?0x877269:0x951d30;
    const x0=l+5.25;
    // Reflector panels and a staggered row of vertical acoustic fins.
    for(const q of seq(.264,d-.264,11)) {
      const span=(d-.528)/11;
      box(l+.148,q,1.883,.109,span-.011,3.585,walnut);
      for(let k=0;k<9;k++) {
        const a=(k-4)/4;
        box(l+.191+.139*(1-a*a),q+a*span*.44,1.93,.065,span*.113,
          2.764+.26*a*a,(k<3)?0xb97141:0xc47d48);
      }
    }
    if(!auditorium)for(const s of sides) {
      const t=m+s*(m-.241);
      box(2.552,t,1.789,w-5.463,.179,3.297,0xaa6037);
      for(const x of seq(l+5.318,r-.329,9)){
        box(x,t-s*.091,1.902,.009,.025,2.894,walnut);
        box(x,t-s*.107,2.981,.959,.036,.158,0x9e542d);
      }
      for(const x of seq(l+5.941,r-.689,3)) {
        box(x,t-s*.157,2.686,.177,.121,.281,ivory);
        led(x,t-s*.221,2.633,.124,.024,.191,0xffedde);
      }
    }
    if(auditorium)for(const s of sides) {
      const t=m+s*(m-.285);
      box(2.764,t,1.847,w-5.934,.199,3.497,0xa6704b);
      for(const x of seq(l+5.172,r-.282,18)) {
        box(x,t-s*.1,1.001,.421,.077,1.838,cedar);
        box(x,t-s*.176,2.495,.384,.217,1.581,oak);
      }
      for(const x of seq(l+5.427,r-.272,5)) {
        box(x,t-s*.314,2.427,.177,.116,.351,walnut);
        led(x,t-s*.388,2.467,.131,.032,.238,amber);
      }
    }
    // A very low, walkable apron shares the room's navigation datum.
    box(l+2.487,m,.019,4.715,d-.28,.018,oak);
    box(l+4.857,m,.024,.077,d-.358,.019,gilt);
    grand(l+2.964,d-2.926);
    const podium=l+3.635,t1=2.061;
    box(podium,t1,.603,.673,.906,1.146,walnut);
    box(podium,t1,1.172,.788,1.043,.102,cedar);
    box(podium,t1,.398,.696,.913,.71,0x602824);
    tube(podium-.18,t1,1.359,.033,.282,lead);
    box(podium-.189,t1,1.512,.153,.042,.046,black);
    block(podium,t1,.792,1.047);
    box(l+.424,m,1.92,.088,3.354,1.925,0x17273d);
    for(const t of [m-.947,m+.947]) {
      box(l+.455,t,.587,.061,.062,1.028,black);
      box(l+.526,t,.086,.583,.097,.126,lead);
    }
    const tiers=use.tiers;
    if(!auditorium){
      // The camera sees the same carpeted step and seat elevation that
      // collision.mjs uses when the visitor climbs the side aisles.
      box(0,m,.004,w-.245,d-.244,.016,0x95989e);
      for(let j=0;j<tiers.rows;j++){
        const start=tiers.start+j*tiers.step;
        const length=j===tiers.rows-1?r-.116-start:tiers.step;
        const y=j*tiers.rise;
        if(j>0) {
          box(start+length/2,m,.007+y/2,length,d-.261,y,0x686f77);
          box(start+length/2,m,.012+y,length-.002,d-.259,.012,0x999ea3);
          box(start+.024,m,.019+y,.047,d-.292,.009,0xb8b7ae);
        }
      }
      // Alternating concave diffusers in a veneer wall across the back.
      box(r-.169,m,1.916,.078,d-.225,3.478,0xa55f36);
      for(const z of [1.184,2.721])box(r-.211,m,z,.014,d-.23,.011,walnut);
      for(const [i,t] of seq(1.061,d-1.061,7).entries()) {
        const h=i%2?2.423:2.126;
        box(r-.263,t,h/2+.949,.092,.992,h,walnut);
        for(let k=-4;k<=4;k++) {
          const a=k/4;
          box(r-.313-.128*a*a,t+k*.108,h/2+.932,.048,.116,h-.027-.08*(1-a*a),
            0xb66a3a,'box',-a*.51);
        }
      }
    }
    // Partial wings mask the wall edges. Keep the audience and each
    // entry path clear, including behind the piano and lectern.
    for(const s of sides){
      const t=m+s*(m-.223);
      if(!auditorium && s===1)box(l+2.955,t,1.832,5.544,.162,3.491,0xa15b31);
      else box(l+3.806,t,1.832,1.88,.162,3.491,walnut);
      if(auditorium) {
        for(let i=0;i<24;i++) {
          const x=l+2.738+i*.094;
          tube(x,t-s*(.102+.03*Math.sin(i)),1.826,.139,3.513,i%2?0x511a1e:0x833133);
        }
      }
    }
    if(auditorium) {
      for(const t of seq(.342,d-.342,77))
        tube(l+.254,t,3.238,.201,.655,0x5d1a21);
    }
    const unit=auditorium?.696:.763;
    const positions=auditorium?[
      [m-3.33,7],[m+3.33,7]]:[
      [m-5.118,4],[m,6],[m+5.118,4]];
    const xs=auditorium?seq(x0,r-.891,8):
      Array.from({length:tiers.rows},(_,j)=>tiers.start+(j+.5)*tiers.step);
    for(const [j,x] of xs.entries()){
      const y=auditorium?.012:.018+j*tiers.rise;
      for(const [t,num] of positions) {
        const span=num*unit;
        block(x,t,.682,span);
        const frame=auditorium?0x665044:0x1b1e25;
        for(const [i,q] of seq(t-span/2,t+span/2,num).entries()) {
          if(i===0||i===num-1||j===0)seat(x,q,-1,0,'坐到观众席');
          if(!write)continue;
          const color=auditorium?(j%3===1?0x8a7767:hue):hue;
          const width=unit-.112;
          // Upholstered cushions sit on hinged steel forks. Exposed rear
          // shells and curved end-cheeks retain a narrow strip of cloth.
          box(x+.122,q,y+.215,.151,width-.189,.311,frame);
          box(x+.028,q,y+.349,.422,width-.074,.086,frame);
          box(x-.026,q,y+.464,.535,width,.172,color,'seat');
          box(x+.227,q,y+.823,.168,width,.827,color,'backrest');
          box(x+.297,q,y+.779,.065,width-.051,.704,auditorium?0x694635:0x743031,'backrest');
          box(x+.324,q,y+.762,.04,width-.113,.567,auditorium?0x704d39:0x773138,'backrest');
          for(const s of sides) {
            if(s===-1 && i)continue;
            const side=q+s*unit*.5;
            box(x+.012,side,y+.043,.606,.079,.048,black);
            box(x+.125,side,y+.318,.118,.072,.596,black);
            box(x+.014,side,y+.425,.459,.085,.416,frame);
            box(x-.014,side,y+.648,.544,.116,.066,0x743d26,'seat');
            box(x+.118,side-s*.049,y+.392,.121,.022,.122,walnut);
            if(s===-1 || i===num-1) {
              box(x+.031,side+s*.044,y+.426,.381,.041,.337,0x884124,'seat');
              box(x+.031,side+s*.066,y+.423,.298,.013,.233,color,'seat');
            }
          }
        }
      }
    }
    const rise=auditorium?0:(tiers.rows-1)*tiers.rise;
    view(l+(auditorium?2.632:1.698),m,1.651,r,m,1.137+.372*rise,auditorium?1.165:1.246);
    view(r-.778,m,1.719+rise,l+1,m,1.391,1.436);
    view(l+4.385,m+1.317,1.74,l+1.573,d-2.778,.912,1.191);
    if(!auditorium)view(l+4.331,m+3.111,1.624,r-1.121,m+1.208,1.545,1.11);
  }


  function lounge() {
    display(m,false);
    chiller(l+.452,d-.943);
    for(const s of sides) {
      const t=m+s*1.573;
      const x=1.14;
      block(x,t,4.543,.947);
      box(x,t,.326,4.443,.817,.524,burgundy);
      box(x,t+s*.393,.714,4.463,.147,.649,0x802933);
      for(const q of seq(x-2.121,x+2.121,6)) {
        seat(q,t,0,-s,'坐到研讨区');
        box(q,t,.537,.682,.621,.167,red);
      }
    }
    table(1,m,3.75,1.14,white,.439);
    block(1,m,3.75,1.14);
    for (const x of seq(-.751,2.751,6))specimen(x,m,.444,ivory,.716);
    shelves(r-.476,m-1.763,3.16,walnut,true);
  }
  function seminar() {
    display(m,true);
    block(.082,m,6.147,2.313);
    table(.082,m,6.147,2.313,oak);
    for(const s of sides) {
      const t=m+s*1.806;
      block(.082,t,6.144,.617);
      for(const x of seq(-2.92,3.081,7)) {
        chair(x,t,black,s*Math.PI/2);
        seat(x,t,0,-s,'坐到长桌边');
        box(x,t-s*.862,.779,.367,.261,.015,shell);
      }
    }
    box(r-.155,m,1.914,.114,4.041,1.96,spruce);
  }
  function dance() {
    mode='dance';
    // Rehearsal barres along a continuous white shutter and mirror panels.
    for(let i=0;i<38;i++)
      box(0,d-.56,.087+.088*i,w-.308,.062,.078,i%2?shell:white);
    for(const x of seq(l+.553,r-.553,7)){
      tube(x,d-.746,.627,.046,1.229,grey);
      tube(x,d-.746,.06,.227,.077,aluminium);
    }
    for(const y of [1.037,1.234])
      box(0,d-.779,y,w-.657,.067,.078,maple);
    block(0,d-.743,w-.672,.123);
    for(const t of seq(.228,d-.211,7)) {
      box(l+.154,t,1.672,.105,(d-.439)/7-.036,3.026,0xa6bfc7);
      box(l+.221,t,1.526,.025,(d-.439)/7-.043,.061,grey);
      on(l+.221,t,2.987,.038,(d-.439)/7-.043,.117,grey);
    }
    for(const x of seq(l+1.248,r-1.113,8)) {
      for(const t of [3.067,d-3.067]) {
        tube(x,t,.021,.115,.015,cream);
        box(x,t,.03,.078,.021,.006,walnut);
      }
    }
    for(const s of sides) {
      const t=m+s*1.811;
      block(r-.756,t,.809,2.651);
      box(r-.756,t,.256,.809,2.651,.473,oak);
      box(r-.756,t,.495,.814,2.688,.05,walnut);
      for(const q of seq(t-1.217,t+1.217,3))seat(r-.756,q,-1,0,'坐到长凳上');
    }
  }
  // A display alcove and modular panels on black steel uprights. The artwork
  // and painted pottery are invented for this project, not copies of exhibits.
  function exhibition() {
    const design=style==='design';
    mode='gallery';
    const cols=design?4:3;
    const len=Math.min(2.75,m-1.76);
    for (const [i,x] of seq(l+2.993,r-.965,cols).entries()) {
      for(const sign of sides) {
        const t=m+sign*(m*.51);
        block(x,t,.677,len);
        box(x,t,1.643,.146,len,2.993,i%2?ivory:white);
        for (const k of sides) {
          box(x,t+k*(len/2-.044),1.693,.161,.072,3.355,black);
          const side=x+k*.081;
          for(let j=0;j<5;j++) {
            const c=[cyan,red,amber,azure,spruce][(i*7+j*3)%5];
            box(side,t+(j-2)*len*.137,1.932,.013,len*.129,
              .655+.539*Math.abs(Math.sin(j*.726+i*2.34)),c);
          }
          box(side,t,2.721,.017,len*.714,.05,lead);
        }
        box(x,t,3.288,.136,len+.175,.088,lead);
        box(x,t,.567,.679,len-.156,1.03,lead);
        box(x,t,1.101,.693,len-.115,.052,white);
        for(let j=-1;j<=1;j++)specimen(x+.213,t+j*len*.248,1.134,[clay,ivory,cyan][j+1],.915);
      }
    }
    box(l+.227,m,1.734,.137,3.451,1.977,white);
    if (!design) {
      // Two display plinths hold the current clay and leather exercises.
      for (const s of sides) {
        const t=m+s*.925,x=l+.68;
        block(x,t,.713,.783);
        box(x,t,.064,.624,.68,.105,black);
        box(x,t,.601,.701,.756,.986,lead);
        box(x,t,1.118,.718,.779,.058,ivory);
      }
      view(l+3.33,m,1.634,l+.652,m,1.346,1.324);
    }
    const ex=r-.974;
    block(ex,m,.589,1.931);
    table(ex,m,.58,1.918,oak,.473);
    for (const q of seq(m-.747,m+.747,2))seat(ex,q,-1,0,'坐到观展凳');
    view(l+2.323,m,1.503,r,m,1.521,1.042);
  }
  function wheel(x,t) {
    // A shielded low potter's wheel. Its central bowl stays clear so the
    // editable piece sits on a visible rotating platter.
    box(x,t,.213,.511,.634,.406,0xd8dabc);
    tube(x,t,.443,.715,.123,white);
    tube(x,t,.514,.624,.028,grey);
    tube(x,t,.548,.417,.033,lead);
    tube(x,t,.576,.333,.033,aluminium);
    box(x-.239,t-.22,.274,.099,.074,.113,red);
    box(x+.39,t-.231,.069,.27,.131,.058,grey);
    box(x+.793,t,.31,.418,.393,.37,oak);
    box(x+.793,t,.026,.469,.437,.027,walnut);
    box(x+.793,t,.48,.485,.464,.049,maple);
    block(x+.398,t,1.562,.829);
    seat(x+.79,t,-1,0,'坐到拉坯机前');
  }
  function workshop() {
    const ceramics=style==='clay';
    mode=ceramics?'clay':'leather';
    shelves(r-.418,m,d-1.574,cedar);
    chiller(l+.449,d-.922);
    if(ceramics) {
      // Straw-coloured cubbies, stacked samples, low stools and wheel basins.
      shelves(l+.437,m,d-3.242,walnut);
      const x=l+3.337;
      wheel(x,m);
      for(const t of [m-2.894,m+2.894]) {
        wheel(x,t);
        specimen(x,t,.597,t<m?clay:cyan,1.279);
      }
      view(x+1.117,m+.564,1.265,x,m,.736,1.466);
    } else {
      shelves(l+.458,m,d-3.257,lead,true);
      table(l+3.397,m,1.697,3.716,oak);
      block(l+3.397,m,1.726,3.784);
      for(const s of sides){
        const t=m+s*1.212;
        chair(l+4.658,t,lead);
        block(l+4.658,t,.527,.621);
        seat(l+4.658,t,-1,0,'坐到皮雕台前');
        box(l+3.737,t,.779,.641,.781,.016,spruce);
        box(l+3.735,t,.808,.415,.517,.027,walnut);
      }
      view(l+2.162,m-.57,1.642,l+3.157,m,.831,1.294);
    }
    for(const x of [1.414,4.839]) {
      for(const s of sides) {
        const t=m+s*2.537;
        table(x,t,1.736,3.41,ceramics?ivory:maple);
        block(x,t,1.741,3.421);
        for (let j=0;j<4;j++) {
          const q=t+(j-1.5)*.783;
          tube(x+.396,q,.863,.167,.182,[red,spruce,lead,azure][j]);
          tube(x+.396,q,.959,.184,.027,grey);
          if(ceramics) specimen(x-.466,q,.776,[white,cyan,clay,ivory][j],1.148);
          else {
            box(x-.251,q,.779,.812,.701,.021,spruce);
            box(x-.298,q,.798,.566,.461,.013,j%2?oak:walnut);
            box(x-.502,q+.019,.821,.093,.212,.036,ivory);
          }
        }
      }
    }
    view(l+1.366,m-.297,1.591,r-1,m,1.091,1.035);
  }
  switch(style) {
    case 'mediaArt':case 'timber':case 'white':case 'chalk':case 'desks': teaching();break;
    case 'recital':case 'concert':stageRoom();break;
    case 'council':case 'consult':conference();break;
    case 'piano':musicRoom();break;
    case 'exhibition':case 'design':exhibition();break;
    case 'seminarArt':seminar();break;
    case 'lounge':lounge();break;
    case 'dance':dance();break;
    case 'clay':case 'leather':workshop();break;
    default:throw Error('Unrecognised arts room: '+style);
  }
  view(r-.963,m+.181,1.813+(use.tiers?.rise||0)*5,l+.42,m,1.427,1.073);
  view(l+1.289,d-1.14,1.842,r-1,m,1.045,1.025);
  return {mode,views};
}
