// Reader areas in the University Town library. Original, modular furniture.
// The public index establishes uses by floor. The sizes, seating layouts,
// shelf contents and gallery displays below are illustrative study models.
const charcoal=0x262e32,black=0x171c25,grey=0x9ca19e,aluminium=0xb9c4c3,
  ivory=0xeeeae0,paper=0xfff4d7,white=0xfbf9f5,slate=0x445866,blue=0x245c7a,
  mint=0x7daba0,spruce=0x114d44,coast=0x236865,cherry=0x9b342c,madder=0x942435,
  maple=0xe0ba81,ash=0xcf9454,walnut=0x754537,brass=0xc9944e,ochre=0xeba94f;
const covers=[spruce,ochre,ivory,cherry,paper,slate,mint,ash,blue,0xe07e49,0xded3bd,
  charcoal,0x41538a,aluminium,madder,0x69956f,0xf0d287];
const tau=Math.PI*2,sides=[-1,1];
const row=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n);

export function fitLibrary({o,use,box,block,seat,table,chair,write}) {
  const {width:w,depth:d}=o,l=-w/2,r=w/2,m=d/2,style=use.library;
  const views=[],signs=[];
  const view=(x,t,y,gx,gt,gy,zoom=1)=>views.push({x,t,y,gx,gt,gy,zoom});
  const sign=(x,t,y,a,b,text,subtitle='',turn=0,color='#154b4a')=>
    signs.push({x,t,y,a,b,text,subtitle,turn,color});
  const led=(x,t,y,a,b,h,c=white)=>box(x,t,y,a,b,h,c,'lamp');
  const tube=(x,t,y,a,h,c)=>box(x,t,y,a,a,h,c,'pole');
  const oval=(x,t,y,a,b,h,c)=>box(x,t,y,a,b,h,c,'round');
  const monitor=(x,t,y,a,b,h)=>box(x,t,y,a,b,h,0x192937,'monitor');
  const light=(x,t,y,a,b,h,c=ivory)=>box(x,t,y,a,b,h,c,'display');
  const lecturing=style==='salon';
  const heritage=style==='exhibit'||style==='heritage';
  const stacks=style==='shelves'||style==='archive';
  const lounge=style==='lounge'||style==='cafe';
  const periodicals=style==='periodicals';
  const archive=style==='archive';
  const wood=lounge||heritage||lecturing;
  let mode='lamps';
  function overhead() {
    if(!write)return;
    const nx=Math.round(w/.617),nt=Math.round(d/.617);
    box(0,m,3.716,w-.186,d-.194,.034,wood?0xece5d6:0xf4f4ef);
    for(let i=1;i<nx;i++)
      box(l+w*i/nx,m,3.688,.016,d-.212,.023,wood?0xd2b28c:0xc3c9c8);
    for(let k=1;k<nt;k++) {
      const t=d*k/nt;
      box(0,t,3.689,w-.22,.017,.023,wood?0xd2b28c:0xc3c9c8);
      if(k%4!==2)continue;
      if(heritage) {
        box(0,t,3.504,w-.282,.107,.115,charcoal);
        for(const x of row(l+.331,r-.331,Math.floor(w/1.79))) {
          tube(x,t,3.346,.144,.266,charcoal);
          light(x,t,3.206,.097,.097,.022,paper);
        }
      } else if(wood) {
        box(0,t,3.609,w-.2,.412,.154,white);
        for(const x of row(l+.16,r-.16,Math.ceil(w/2.29))) {
          tube(x,t,3.53,.222,.052,grey);
          led(x,t,3.496,.132,.132,.021,0xfff4d5);
        }
      } else {
        box(0,t,3.629,w-.216,.256,.101,aluminium);
        for(const x of row(l+.125,r-.125,Math.ceil(w/1.22))) {
          const len=(w-.25)/Math.ceil(w/1.22);
          led(x,t,3.567,len-.023,.216,.039);
        }
      }
    }
    for(const x of row(l+.22,r-.22,Math.floor(w/5.3))) {
      box(x,m,3.634,.716,.709,.126,ivory);
      box(x,m,3.551,.622,.619,.044,slate);
      for(let j=-6;j<=6;j++)box(x+j*.046,m,3.515,.026,.594,.043,grey);
    }
    // Brushed aluminium wall guard, power strips and a thin skirting board.
    for(const s of sides) {
      box((r-.119)*s,m,.116,.045,d-.25,.173,wood?walnut:slate);
      box((r-.117)*s,m,.49,.036,d-.21,.069,aluminium);
      for(const t of row(.48,d-.48,Math.ceil(d/2.64)))
        box((r-.147)*s,t,.489,.034,.126,.13,white);
    }
  }
  function folio(x,t,y,c,wide=.295,length=.211) {
    if(!write)return;
    box(x,t,y+.019,wide,length,.038,c);
    box(x+.007,t,y+.02,wide-.004,length-.021,.029,paper);
    box(x,t,y+.043,wide,length,.009,c);
    box(x-.092,t,y+.049,.098,length-.063,.004,0xf4dbc1);
    for(let j=-1;j<=1;j++)box(x-.091,t+.031*j,y+.052,.046,.009,.002,c);
  }
  function lamp(x,t,top=.768) {
    tube(x,t,top+.031,.166,.043,slate);
    tube(x,t,top+.271,.026,.525,grey);
    box(x,t,top+.525,.103,.476,.062,coast);
    light(x,t,top+.483,.091,.427,.038,paper);
  }
  function study(x,t,slots=2) {
    const length=slots*1.13;
    table(x,t,1.426,length,maple);
    block(x,t,2.591,length);
    box(x,t,1.004,.04,length-.017,.483,0xc9dbd8);
    box(x,t,1.249,.057,length-.013,.033,0x96a9a9);
    for(let i=0;i<slots;i++){
      const q=t+1.13*(i-(slots-1)*.5);
      for(const s of sides) {
        const px=x+s*.993;
        chair(px,q,0xa16b3c,s===1?0:Math.PI,.47);
        seat(px,q,-s,0,'坐到阅览桌前');
        box(x+s*.061,q,.821,.066,.187,.084,white);
        for(const j of sides) box(x+s*.091,q+.04*j,.829,.018,.019,.036,slate);
        lamp(x+s*.123,q-.276);
        if((Math.floor(x+t)+i+s)%3)folio(x+s*.45,q+.194,.772,covers[(i+7+3*s)%17]);
      }
    }
  }
  function plant(x,t) {
    block(x,t,.515,.515);
    tube(x,t,.221,.498,.444,ivory);
    tube(x,t,.456,.509,.064,walnut);
    for(let j=0;j<9;j++) {
      const u=Math.cos(j*2.4),v=Math.sin(j*2.4);
      const h=.559+.154*(j%4);
      tube(x+.111*u,t+.111*v,.44+h*.32,.019,h*.65,spruce);
      oval(x+.163*u,t+.163*v,.5+h*.75,.164,.184,h*.72,[mint,0x518551,0x2b604c][j%3]);
    }
  }
  function screen() {
    const x=l+.217;
    box(x,m,1.956,.108,3.436,1.94,charcoal);
    box(x+.071,m,1.956,.044,3.261,1.812,0xeae7db);
    box(x,m,2.945,.287,3.53,.177,ivory);
    const px=l+6.746;
    tube(px,m,3.344,.043,.675,charcoal);
    box(px,m,3.036,.567,.517,.221,white);
    box(px-.294,m+.1,3.035,.055,.158,.151,black);
    light(px-.337,m+.1,3.035,.029,.113,.102,0x99ccec);
  }
  function desktop(x,t) {
    box(x-.108,t,.786,.211,.391,.024,charcoal);
    box(x-.131,t,.894,.061,.092,.241,black);
    box(x-.132,t,1.136,.064,.623,.377,charcoal);
    monitor(x-.093,t,1.139,.017,.586,.331);
    box(x+.218,t,.794,.156,.406,.031,charcoal);
    for(let k=0;k<6;k++) box(x+.165+k*.022,t,.816,.012,.392,.014,slate);
    oval(x+.225,t-.307,.799,.126,.073,.052,charcoal);
  }
  // Both faces are populated, with a light metal frame and dividers.
  // Spines are clusters of volumes so a whole floor stays cheap to edit.
  function stack(x,t,length,index) {
    const a=archive?.79:.595,h=archive?2.531:2.132,rows=archive?7:6;
    const face=archive?0xc1c8c5:0xcdd7d9;
    block(x,t-.062,a+.052,length+.124);
    if(!write)return;
    box(x,t,.082,a+.036,length+.052,.157,slate);
    box(x,t,h/2,.046,length,h,grey);
    for(const s of sides) {
      box(x,t+s*(length/2-.044),h/2,a,.083,h,face);
      box(x,t+s*(length/2-.04),h-.047,a+.024,.086,.069,archive?slate:coast);
    }
    const spans=Math.max(2,Math.floor(length/1.011));
    const gap=(length-.188)/spans,delta=(h-.185)/rows;
    for(let j=1;j<spans;j++) box(x,t+(j-spans/2)*gap,h*.499,a,.021,h-.03,aluminium);
    for(let i=0;i<=rows;i++) {
      const y=.156+delta*i;
      box(x,t,y,a+.012,length,.028,ivory);
      if(i===rows)continue;
      for(let j=0;j<spans;j++) {
        const start=t-length*.5+.103+j*gap;
        const count=7+((index+i+3*j)%4);
        const stride=(gap-.024)/count;
        for(let k=0;k<count;k++) {
          const seed=(k*71+j*251+i*103+index*401+use.level*139);
          if((seed*7)%41<2)continue;
          const q=start+stride*(k+.5);
          const top=delta*(.638+.252*((seed*13)%47)/47);
          const depth=a*(.686+.234*((seed*23)%29)/29);
          box(x,q,y+.013+top/2,depth,stride*.972,top,covers[seed%covers.length]);
          if(seed%2)box(x,q,y+.061,depth+.006,stride*.91,.031,ivory);
          if(seed%5===1)box(x,q,y+top-.04,depth+.008,stride*.573,.015,brass);
        }
      }
    }
    const edge=t-length/2;
    sign(x,edge-.021,1.693,a-.08,.313,'0'+(index+1),'模拟架序',0,archive?'#285474':'#105453');
    if(archive) {
      box(x,edge-.036,.979,.18,.067,.31,charcoal);
      for(let k=0;k<18;k++) {
        const a=k*tau/18;
        oval(x+.193*Math.cos(a),edge-.106,.981+.193*Math.sin(a),.088,.061,.088,black);
      }
      box(x,edge-.106,.981,.341,.06,.031,slate);
      box(x-.19,edge-.143,.981,.048,.156,.047,aluminium);
    } else {
      box(x,edge-.021,1.212,a-.147,.029,.371,grey);
      box(x,edge-.044,1.212,a-.186,.022,.328,paper);
      for(let j=0;j<6;j++)box(x,edge-.06,1.11+j*.041,.286-.021*(j%3),.013,.012,slate);
    }
  }
  function records() {
    mode='shelf';
    const large=w>25,split=d>14;
    const start=l+3.01,finish=r-3.96,cells=Math.max(3,Math.floor((finish-start)/(archive?1.761:2.012)));
    const xs=row(start,finish,cells);
    const width=split?m-3.493:d-4.39;
    const groups=split?[m/2+.184,m*1.5+.078]:[m+.277];
    for(const [i,x] of xs.entries()){
      for(const t of groups)stack(x,t,width,i);
      if(archive && i===0) {
        for(const t of groups)for(const sign of sides)
          box((finish+start)/2,t+sign*(width/2-.395),.018,finish-start,.071,.018,grey);
      }
    }
    const reach=r-2.075;
    for(const t of row(.985,d-.985,large?4:2))study(reach,t);
    // A waist-high book return and selected reading on the front wall.
    const px=l+.655;
    table(px,m,.813,2.956,ash);
    block(px,m,.824,2.954);
    box(l+.151,m,1.835,.096,3.54,1.847,ivory);
    sign(l+.219,m,2.113,3.29,.657,use.title,'漫游读本  /  Q 选书',tau/4);
    for(const s of sides){
      for(let j=0;j<3;j++)folio(px,m+.889*s,.774+.056*j,covers[(j+4+s*2)%17]);
    }
    lamp(px-.211,m+1.251);
    const fx=xs[0]+(xs[1]-xs[0])/2;
    view(l+2.291,1.471,1.646,r-1,m*.785,1.303,1.116);
    view(fx,groups[0]+width/2+1.154,1.702,fx,1.413,1.324,1.017);
    view(r-.574,d-.75,1.772,l+2,.65,1.103,1.13);
  }
  function journals() {
    const first=l+3.921;
    for(const [i,x] of row(first,r-.481,4).entries()){
      const depth=2.682,t=d-2.057;
      block(x,t,depth,.673);
      box(x,t+.162,.87,depth,.177,1.733,walnut);
      box(x,t,.081,depth,.634,.162,ash);
      for(const s of sides)box(x+s*(depth/2-.031),t,.873,.063,.577,1.721,ash);
      for(let k=0;k<4;k++) {
        const y=.153+k*.394;
        box(x,t-.027,y,depth,.476,.036,maple);
        for(let j=-3;j<=3;j++) {
          const a=x+.345*j,c=covers[(k*3+i*11+j+8)%17];
          box(a,t,y+.19,.286,.046,.347,c);
          box(a,t-.03,y+.291,.249,.019,.041,paper);
          box(a,t-.037,y+.134,.184,.018,.142,covers[(k*3+i+j+11)%17]);
          box(a,t-.05,y+.189,.111,.012,.019,grey);
        }
        box(x,t-.269,y+.064,depth,.035,.023,aluminium);
      }
    }
    for(const x of row(l+2.453,r-.413,Math.floor((w-2.91)/3.63)))study(x,2.99);
    view(l+1.856,1.581,1.742,r-3,m,1.082);
    view(r-1.102,d-4.682,1.422,l+2,d-2,1.033,1.157);
    view(r-5.662,d-4.321,1.652,r-8.153,d-1.842,1.091,1.143);
  }
  function pods() {
    mode='meeting';
    // Freestanding four- and six-place ventilated group booths from 9498.
    // Transparent panes use narrow visible mullions. Doorways stay open
    // for the whole visit. The shell collider follows the same opening.
    function pod(x,t,count,finish) {
      const a=4.37,b=count===6?4.73:4.12;
      const front=t-b/2,back=t+b/2,h=2.651;
      box(x,t,.029,a,b,.058,slate);
      box(x,t,h,a,b,.157,finish);
      box(x,t,h+.128,1.127,.744,.104,charcoal);
      box(x,t,h-.101,a-.264,b-.254,.081,ivory);
      for(const s of sides){
        const px=x+s*(a/2-.073);
        box(px,t,h/2,.146,b,h,finish);
        box(px-.091*s,t,h/2,.055,b-.214,h-.154,0xabaeae);
        for(let j=0;j<11;j++)
          box(px-.123*s,t+(j-5)*.309,h/2,.019,.009,h-.325,grey);
        for(const tz of [front+.068,back-.068])box(px,tz,h/2,.176,.182,h,charcoal);
        block(px,t,.19,b);
        const u=x+s*(a+1.323)*.25;
        const side=(a-1.323)*.5;
        box(u,front+.067,.235,side,.121,.381,finish);
        box(u,front+.067,h-.151,side,.118,.265,finish);
        box(x+.69*s,front+.082,1.313,.068,.108,2.479,slate);
        for(let i=0;i<3;i++)box(u,front+.085,1.107+i*.064,side,.038,.03,mint);
        block(u,front+.066,side,.14);
        light(x+s*.848,t,2.487,.122,b-.64,.067,white);
        for(let i=-5;i<=5;i++)
          box(x+s*1.637,t+i*.05,2.492,.398,.031,.033,slate);
      }
      box(x,back-.072,1.346,a-.249,.143,2.556,ivory);
      block(x,back-.088,a,.17);
      box(x,back-.207,1.596,2.146,.149,1.244,black);
      monitor(x,back-.289,1.597,2.041,.023,1.146);
      table(x,t+.165,1.176,count===6?2.388:1.734,maple);
      for(const q of row(t-(count===6?1.194:.867)+.165,t+(count===6?1.194:.867)+.165,count/2)){
        for(const s of sides){
          chair(x+.887*s,q,finish,s===1?0:Math.PI);
          seat(x+.887*s,q,-s,0,'坐进'+count+'人研习舱');
        }
      }
      block(x,t+.165,2.29,count===6?2.401:1.76);
      for(const u of [-.168,.168])folio(x+u,t+.112,.77,coast);
      sign(x,front-.017,2.405,1.835,.262,count===6?'六人研习舱':'四人研习舱','',0,
        count===6?'#8e4731':'#185858');
      view(x,front+.483,1.572,x,t+.613,1.226,.886);
    }
    pod(l+6.299,m,4,coast);
    pod(l+12.162,m,6,cherry);
    study(r-2.641,m);
    plant(l+3.569,d-1.764);
    view(l+2.048,1.786,1.646,r-1.551,m+.653,1.206,1.013);
    views.unshift(views.pop());
    view(r-2.368,1.216,1.662,l+3.571,m-.824,1.22,.998);
  }
  function readers() {
    const nx=Math.max(2,Math.floor((w-2.76)/3.846));
    const nt=Math.floor((d-.714)/3.693);
    const xs=row(l+2.809,r-.344,nx);
    for(const x of xs)for(const t of row(.515,d-.443,nt))study(x,t);
    const px=l+.422;
    box(px,m,1.155,.52,2.474,2.248,0xbeb69d);
    block(px,m,.539,2.509);
    for(let i=0;i<6;i++){
      for(let j=0;j<4;j++){
        const t=m+(j-1.5)*.619,y=.258+i*.362;
        box(px+.276,t,y,.035,.599,.337,ivory);
        box(px+.303,t+.184,y,.017,.055,.029,black);
      }
    }
    sign(px+.303,m,2.473,2.291,.302,'南馆   /   '+use.title,'',tau/4);
    plant(l+.648,d-.781);
    view(l+1.592,1.13,1.626,r-1.18,m+.963,1.04,1.106);
    view(r-.739,d-.816,1.743,l+1.769,m*.84,1.338,1.197);
    view(xs[1]-.946,row(.515,d-.443,nt)[0],1.188,xs[1]+.291,m-.624,.935,1.153);
  }
  function machines() {
    const print=style==='print', large=o.key==='libraryMedia';
    mode=large||print?'terminal':'catalogue';
    if(!print) {
      const nx=large?6:3,slots=large?5:3;
      for(const x of row(l+2.852,r-.345,nx)) {
        for(const center of large?[m*.55,m*1.45]:[m]){
          table(x,center,1.045,slots*1.265,0xe3d8bd);
          block(x+.231,center,1.594,slots*1.265);
          box(x-.456,center,.456,.039,slots*1.265,.537,aluminium);
          for(let i=0;i<slots;i++) {
            const t=center+(i-slots*.5+.5)*1.265;
            desktop(x,t);
            chair(x+.799,t,slate);
            seat(x+.799,t,-1,0,large?'坐到多媒体终端前':'坐到检索机前');
            box(x-.342,t+.449,.386,.303,.179,.621,charcoal);
            box(x-.187,t+.449,.618,.021,.153,.051,grey);
            tube(x+.026,t+.501,.793,.095,.034,slate);
          }
        }
      }
      sign(l+.159,m,1.892,3.42,.75,use.title,'本地模拟  /  不连接馆藏系统',tau/4);
      view(l+2.03,1.411,1.582,r-1.044,m+.861,1.24,1.036);
      view(r-.623,m-.751,1.469,l+.681,m+.438,1.266,1.08);
    } else {
      for(const t of row(1,d-1,4)) {
        const x=l+.637;
        block(x,t,1.006,1.091);
        box(x,t,.496,.928,1.081,.984,ivory);
        for(const s of sides)tube(x+.156,t+s*.417,.049,.114,.093,slate);
        for(let j=0;j<3;j++){
          const y=.195+.186*j;
          box(x+.461,t,y,.033,.981,.173,0xccccbd);
          box(x+.482,t,y+.039,.021,.32,.045,charcoal);
        }
        box(x+.214,t,.845,.561,.736,.309,black);
        box(x,t,1.051,1.011,1.115,.145,grey);
        box(x,t-.085,1.168,.819,.917,.084,ivory);
        box(x,t-.319,1.262,.792,.41,.153,ivory);
        box(x+.47,t+.308,1.137,.221,.361,.27,charcoal);
        monitor(x+.591,t+.308,1.132,.036,.298,.174);
        box(x+.274,t,.721,.387,.293,.066,paper);
      }
      for(const t of [2.468,d-2.469]) {
        table(l+4.654,t,1.124,2.389,maple);
        block(l+4.985,t,1.833,2.386);
        desktop(l+4.538,t);
        chair(l+5.511,t,coast);
        seat(l+5.511,t,-1,0,'坐到打印终端前');
        folio(l+4.585,t+.738,.769,coast);
      }
      plant(r-.875,d-.853);
      view(l+3.267,1.038,1.63,l+.518,m+.618,1.08);
      view(r-1.184,d-.925,1.742,l+.041,2.653,1.06,1.16);
    }
  }
  function coffee() {
    const bar=style==='cafe';
    const finish=bar?0xa86243:coast;
    if(bar) {
      const x=r-2.655;
      block(x,m,1.153,6.023);
      box(x,m,.534,1.053,5.942,1.063,walnut);
      box(x,m,1.077,1.152,6.027,.084,ivory);
      for(let j=0;j<47;j++)box(x-.544,m+(j-23)*.125,.511,.052,.053,.971,ash);
      light(x-.553,m,1.014,.05,5.884,.026,paper);
      box(x,m+1.373,1.123,.696,1.071,.1,slate);
      box(x+.241,m+1.373,1.342,.212,1.071,.468,charcoal);
      box(x,m+1.373,1.569,.695,1.093,.179,black);
      for(let j=-2;j<=2;j++){
        const t=m+1.373+j*.176;
        tube(x-.07,t,1.201,.124,.101,white);
        tube(x-.07,t,1.257,.096,.012,walnut);
        tube(x-.07,t,1.451,.057,.151,grey);
      }
      for(let i=-7;i<0;i++) {
        tube(x,m+.286*i,1.309,.164,.366,i%2?paper:ash);
        tube(x,m+.286*i,1.521,.172,.053,black);
      }
      for(const t of row(m-2.87,m+2.87,5)){
        tube(x,t,3.196,.019,.846,slate);
        oval(x,t,2.775,.421,.421,.302,brass);
        light(x,t,2.669,.381,.381,.141,paper);
      }
      sign(x-.605,m,2.281,2.97,.582,'云 山 书 吧','阅读空间  /  示意',-tau/4,'#55342c');
    }
    const xs=row(l+2.809,r-(bar?4.21:.516),bar?2:3);
    for(const x of xs)for(const t of [d*.284,d*.721]){
      table(x,t,.967,1.794,ash,.469);
      folio(x,t,.469,madder);
      block(x,t,.971,1.797);
      for(const s of sides){
        const a=x+s*1.199;
        block(a,t,.804,1.995);
        box(a,t,.249,.719,1.914,.412,finish);
        box(a+.302*s,t,.591,.19,1.932,.829,finish);
        for(const q of sides){
          box(a,t+q*.924,.49,.749,.135,.333,finish);
          box(a-.066*s,t+q*.43,.481,.592,.818,.107,0xe3b983);
          seat(a,t+q*.43,-s,0,'在休闲区坐下');
        }
      }
    }
    plant(l+.796,d-.821);
    if(!bar){
      box(l+.184,m,1.241,.128,3.366,2.103,walnut);
      sign(l+.267,m,1.671,3.218,.871,'休 闲 阅 读','南馆  /  一层',tau/4);
    }
    view(l+1.59,1.431,1.661,r-1.1,m+.908,1.042,1.048);
    view(xs[0],m,1.433,r-2.189,m+.557,1.142,1.076);
    if(bar)view(r-5.497,m+2.4,1.522,r-2.931,m+.663,1.277,1.108);
  }
  function auditorium() {
    mode='lecture';
    const tiers=use.tiers,p=tiers.stage;
    const rise=p.rise*p.steps;
    // Photo 92877 looks down the centre aisle towards the recessed screen.
    // The approximated speakers and carpet refer to 92877 and 95073.
    const claret=0xb52745,back=0x282429,front=l+3.356;
    for(let j=0;j<p.steps;j++) {
      const x=p.edge-j*p.step,t=p.end+j*p.step;
      box((x+l+.116)/2,m,p.rise*(j+.5),x-l-.116,d-2*t,p.rise,0x9b222a);
      box(x-.031,m,p.rise*(j+1)+.005,.058,d-2*t,.01,0xd05348);
      for(const s of sides)box((x+l+.116)/2,m+(m-t-.032)*s,
        p.rise*(j+1)+.004,x-l-.116,.066,.01,0xc74845);
    }
    const height=6.115;
    box(0,m,height,w-.285,d-.292,.145,ivory);
    box(l+.184,m,height/2,.103,d-.279,height,0x96532f);
    box(r-.175,m,height/2,.106,d-.321,height,0x9b5833);
    for(let i=0;i<5;i++){
      const y=.67+i*1.169;
      for(let j=-4;j<=4;j++){
        box(l+.246,m+j*1.172,y,.06,1.154,1.125,(j+i)%3?0xc6aa8b:0xd4af93);
      }
    }
    // Stage opening, warm timber returns, pairs of suspended loudspeakers.
    for(const s of sides) {
      const t=m+s*(m-1.354);
      const side=m+s*(m-.208);
      const a=2.146;
      // The door remains behind an accessible wing at t=0.
      box(front,t,3.522,.183,a,4.94,0xc1804c);
      box(front-.067,t,.536,.129,a,.991,0x965533);
      block(front,t,.19,a);
      for(let k=-11;k<=11;k++)
        box(front+.098,t+k*.089,3.689,.024,.01,4.181,0xaa7144);
      box(front+.263,t,2.506,.384,.793,1.274,charcoal);
      box(front+.469,t,2.506,.057,.737,1.193,black);
      box(front+.014,t,.683,.385,.69,1.303,black);
      for(let k=-3;k<=3;k++)
        box(front+.228,t,.702+k*.129,.017,.574,.021,charcoal);
      box(front+.138,t,1.493,.418,1.926,.099,ash);
      for(let i=0;i<5;i++){
        const x=l+5.648+i*4.634;
        box(x,side,height/2,4.611,.119,height,ash);
        box(x,side-s*.063,3.152,3.959,.093,3.865,0x826147);
        for(let k=-1;k<=1;k++)for(let j=0;j<3;j++){
          box(x+k*1.313,side-s*.141,1.883+j*1.275,1.292,.079,1.244,
            (k+j)%2?0xc69a79:0xb99275);
        }
        box(x,side-s*.182,.621,3.887,.031,1.033,0xbd8048);
        box(x+2.146,side-s*.176,3.194,.142,.237,.376,ivory);
      }
      const vx=l+1.52;
      if(s===1)box(vx,side,3.079,2.886,.137,5.98,0xb97e41);
      else box(vx,side,4.147,2.886,.137,3.76,0xb97e41);
      const soffit=m+s*(m-.907);
      box(0,soffit,5.674,w-.337,1.366,.631,ivory);
      led(0,soffit-.354*s,5.344,w-.634,.126,.054,paper);
      for(const x of row(l+.614,r-.634,11)) {
        tube(x,soffit,5.331,.229,.065,ash);
        led(x,soffit,5.288,.145,.145,.027,paper);
      }
    }
    box(front,m,5.279,.216,d-.537,1.469,0xb57a44);
    box(front+.141,m,5.254,.138,1.783,1.043,black);
    for(let j=-7;j<=7;j++)box(front+.221,m,5.254+j*.064,.014,1.707,.011,slate);
    // White rolled screen, original presentation image supplied at runtime.
    box(l+.323,m,2.459,.069,4.719,2.987,black);
    box(l+.363,m,2.426,.021,4.531,2.645,0xded3bc);
    box(l+.333,m,4.018,.255,4.946,.136,ivory);
    const q=m+2.858;
    const desk=l+3.319;
    block(desk,q,.762,1.061);
    box(desk,q,rise+.046,.837,1.111,.092,0x502224);
    box(desk,q,rise+.529,.51,.876,.976,0x562326);
    box(desk,q,rise+1.081,.743,1.046,.271,0x68232b);
    tube(desk-.194,q-.255,rise+1.417,.026,.426,black);
    oval(desk-.194,q-.255,rise+1.636,.062,.081,.077,grey);
    box(desk+.397,q,rise+1.508,.04,.138,.096,0x778fd2,'display');
    for(const x of row(l+4.816,r-.733,5)){
      box(x,m,5.764,.91,d-2.309,.559,ivory);
      box(x,m,5.462,.321,d-2.989,.069,walnut);
      for(const t of row(1.954,d-1.954,7)){
        tube(x,t,5.393,.18,.143,brass);
        led(x,t,5.314,.117,.117,.018,paper);
      }
    }
    const proj=l+11.66;
    tube(proj,m,5.077,.116,1.798,aluminium);
    box(proj,m,4.113,.785,.886,.344,white);
    box(proj-.39,m,4.113,.122,.38,.212,slate);
    light(proj-.469,m,4.113,.064,.193,.134,0x649ea2);
    for(let j=0;j<tiers.rows;j++){
      const start=tiers.start+j*tiers.step, y=j*tiers.rise, x=start+.5*tiers.step;
      const span=j===tiers.rows-1?r-.27-start:tiers.step;
      box(start+span*.5,m,y*.5+.008,span,d-.742,y+.016,0x836954);
      box(start+.018,m,y+.022,.037,d-.759,.013,0xb98c67);
      for(const s of sides) {
        const tx=m+2.816*s;
        block(x,tx,.866,4.186);
        for(let k=-3;k<=3;k++){
          const t=tx+k*.592;
          box(x,t,y+.241,.187,.333,.454,black);
          box(x,t,y+.477,.546,.513,.139,claret,'seat');
          box(x+.236,t,y+.827,.171,.528,.813,claret,'backrest');
          box(x+.318,t,y+.803,.068,.51,.687,back,'backrest');
          box(x+.213,t,y+1.077,.196,.422,.279,0xc93b4b,'backrest');
          box(x+.037,t-.282,y+.612,.584,.071,.069,walnut);
          box(x+.01,t-.282,y+.452,.082,.062,.323,black);
          if(k===3)box(x+.021,t+.292,y+.601,.559,.074,.085,walnut);
          seat(x,t,-1,0,'坐进报告厅软座');
        }
        if(j%2===1)led(start+.148,m+s*.594,y+.025,.151,.069,.015,0xf7c378);
      }
    }
    view(r-1.713,m,3.549,l+.468,m,2.394,1.785);
    view(l+1.794,m,2.023,r-.538,m,2.204,1.249);
    view(l+8.14,m-.336,1.728,l+.221,m,2.234,1.047);
    view(r-3.541,d-1.019,3.027,l+1.67,m-2.195,1.998,1.259);
  }
  function meeting() {
    mode='projector';
    screen();
    const salon=style==='salon';
    if(salon) {
      // A front projection screen and microphone appear in article 8386.
      // Number of seats and layout of the audience are modelling choices.
      for(const s of sides) {
        box(l+.191,m+2.992*s,1.694,.174,2.242,2.249,0xe9e7dd);
        box(l+.209,m+2.992*s,2.845,.239,2.273,.108,aluminium);
      }
      for(const x of row(l+4.794,r-.954,6)){
        for(const s of sides){
          const t=m+2.221*s;
          table(x,t,.653,2.977,maple);
          block(x+.283,t,1.244,3.003);
          for(const j of [-1,0,1]) {
            chair(x+.591,t+.914*j,coast);
            seat(x+.591,t+.914*j,-1,0,'坐到沙龙桌前');
          }
        }
      }
      table(l+2.961,m+2.367,.811,1.224,walnut);
      block(l+2.961,m+2.367,.811,1.224);
      tube(l+2.897,m+2.394,1.032,.026,.528,charcoal);
      oval(l+2.897,m+2.394,1.329,.08,.079,.121,slate);
      view(r-1.056,m,1.77,l+.3,m,1.738,1.724);
      view(l+1.056,m-2.133,1.699,r-.314,d-.763,1.199,1.011);
      view(l+5.063,m,1.611,l+.14,m,1.819,1.347);
    } else {
      const length=w*.562,x=.662;
      const n=Math.floor((length-.354)/1.188);
      table(x,m,length,1.897,maple);
      box(x,m,.759,length-.43,.394,.056,ash);
      block(x,m,length+.052,3.184);
      for(const [i,u] of row(x-length/2+.215,x+length/2-.215,n).entries()){
        for(const s of sides) {
          const t=m+s*1.279;
          chair(u,t,walnut,s*tau/4,.52);
          seat(u,t,0,-s,'坐到长桌旁');
          box(u,m+s*.672,.778,.31,.234,.014,white);
          tube(u+.301,m+s*.44,.845,.093,.157,ivory);
        }
        if(i%2) {
          box(u,m,.827,.331,.307,.072,charcoal);
          tube(u,m,.982,.015,.277,black);
          oval(u,m,1.127,.052,.042,.141,slate);
        }
      }
      plant(l+.766,d-.847);
      view(r-1.134,m+.377,1.663,l+.781,m,1.282,1.25);
      view(l+1.333,d-1.175,1.608,r-.82,m*.71,1.006);
    }
  }
  function displays() {
    mode='lights';
    const history=style==='heritage',finish=history?madder:spruce;
    const plinth=(x,t,i)=>{
      block(x,t,2.556,1.023);
      box(x,t,.397,2.437,.929,.784,walnut);
      box(x,t,.821,2.533,.999,.082,ivory);
      box(x,t,.868,2.466,.947,.037,finish);
      for(const s of sides) {
        for(const z of sides)box(x+s*1.237,t+z*.451,1.145,.033,.022,.573,brass);
        box(x,t+s*.451,1.439,2.499,.031,.038,brass);
        box(x+s*1.242,t,1.439,.032,.929,.031,brass);
        light(x,t+s*.428,1.416,2.414,.024,.026);
        const a=x+.667*s;
        folio(a,t,.887,covers[(i*3+6+s)%17],.516,.459);
        box(a,t-.31,.984,.337,.072,.155,paper);
      }
      // Small study of an open volume in a brass-framed case.
      box(x,t,.923,.578,.416,.061,cherry);
      for(const s of sides)box(x+.133*s,t,.966,.257,.382,.039,paper);
    };
    for(let i=0;i<6;i++) {
      const x=l+1.866+(w-3.732)*i/5;
      box(x,d-.463,1.694,2.161,.203,2.878,walnut);
      box(x,d-.576,1.716,2.016,.072,2.76,ivory);
      for(let j=0;j<11;j++){
        const h=.51+Math.cos(i+j*.72)*.348+.342*Math.sin(i*.43+j)*.37;
        box(x+(j-5)*.169,d-.617,.76+h/2,.137,.019,h,covers[(j*3+i*7)%17]);
      }
      box(x,d-.639,1.837,1.841,.023,.221,finish);
      for(let j=0;j<6;j++)
        box(x,d-.63,2.128+j*.098,1.431-.134*(j%3),.019,.031,grey);
      block(x,d-.488,2.179,.361);
    }
    const xs=row(l+3.225,r-.827,Math.floor((w-3.996)/4.39));
    for(const [i,x] of xs.entries()){
      plinth(x,d*.651,i);
      box(x,d*.268,.271,2.287,.813,.451,ash);
      box(x,d*.268,.513,2.32,.856,.074,finish);
      block(x,d*.268,2.32,.856);
      for(const j of [-1,0,1])seat(x+j*.687,d*.268,0,1,'在展柜前坐下');
    }
    box(l+.191,m,1.743,.149,4.631,2.911,finish);
    light(l+.28,m,2.92,.029,4.261,.086,paper);
    sign(l+.28,m,1.759,4.291,1.259,use.title,'展陈示意  /  原创图形',tau/4,history?'#812338':'#114d44');
    view(l+1.727,1.08,1.774,r-1.22,d-.364,1.388,1.107);
    view(r-.602,d*.436,1.681,l+.228,d*.67,1.284,1.153);
    view(xs[0],d*.52,1.514,xs[0],d*.624,.923,1.282);
  }
  if(style!=='hall')overhead();
  if(stacks)records();
  else if(periodicals)journals();
  else if(heritage)displays();
  else if(lounge)coffee();
  else if(style==='pods')pods();
  else if(style==='study')readers();
  else if(style==='hall')auditorium();
  else if(style==='conference'||style==='salon')meeting();
  else machines();
  return {mode,views,signs};
}
