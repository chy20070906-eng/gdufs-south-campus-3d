// Room-scale studies of the A–D teaching blocks and E305. The photos identify a limited
// number of fixtures, not dimensions, capacities or exact current locations.
// Each visible desk or rostrum shares its layout with the collision model.
const ivory=0xf3f0e8, plaster=0xebe6d9, shell=0xede9df, black=0x1d2023,
  leather=0x282525, steel=0x8c9093, chrome=0xc5c9c8, gold=0xb38845, ink=0x15262b,
  oak=0xd5ac71, elm=0xb27540, maple=0xe2c48d, walnut=0x844529, redwood=0x842f21,
  wine=0x872039, ochre=0xbd8137, cyan=0x336d71, screen=0x131d24;
const {sin,cos,PI}=Math, tau=2*PI;

export function fitBoxue({o,use,box,block,seat,table,studentDesk,fans,write}) {
  const id=use.west||use.code, half=o.width/2, d=o.depth, w=o.width;
  const l=-half,r=half, mid=d*.5, top=3.648;
  const views=[],signs=[];
  let mode='projection', display, gloss;
  const side=[-1,1];
  function camera(x,t,y,gx,gt,gy,zoom=1.15) {
    views.push({x,t,y,gx,gt,gy,zoom});
  }
  // Planar off-axis details in the room frame. Local +x points towards a
  // chair back, local +t along the desktop. That convention also orients E.
  function frame(x,t,angle,z=0) {
    const c=cos(angle),s=sin(angle);
    return (u,v,h,a,b,k,col,type='box',turn=0)=>
      box(x+c*u-s*v,t+s*u+c*v,h+z,a,b,k,col,type,angle+turn);
  }
  function crown(h=3.534) {
    box(0,mid,h+.031,w-.18,d-.17,.061,ivory);
    for(const sign of side) {
      box(0,mid+sign*(mid-.203),h-.04,w-.18,.225,.151,plaster);
      box(0,mid+sign*(mid-.346),h-.025,w-.27,.052,.03,0xffe4ab,'lamp');
      box((r-.182)*sign,mid,h-.046,.183,d-.19,.146,plaster);
    }
  }
  function wall(x,t,span,height,col,step=.55) {
    if(!write) return;
    if(step<.3) {
      box(x,t,height/2,.078,span,height,col,'slat');
      return;
    }
    const count=Math.ceil(span/step);
    for(let i=0;i<count;i++) {
      const y=t+span*((i+.5)/count-.5);
      box(x,y,height/2,.078,span/count-.01,height,col,'grain');
      box(x,y+span/count/2,height/2,.064,.014,height,0x72513d);
    }
  }
  function drape(x,t,size,height,hue,folds=7,z=.107) {
    if(!write) return;
    const y=height/2+z,step=size/folds;
    box(x,t,y,size,.047,height,hue);
    for(let i=0;i<folds;i++) {
      const q=x+(i+.5-folds*.5)*step;
      box(q,t-.04,y,step*.737,.092,height,hue,'box',.341);
      box(q+step*.37,t-.068,y,step*.386,.064,height,hue,'box',-.52);
    }
  }
  function curtains(col=0xe2c9ae,closed=false) {
    box(0,d-.3,3.208,w-.286,.068,.105,plaster);
    const count=Math.max(2,Math.round(w/3.1)),step=(w-.344)/count;
    for(let i=0;i<count;i++) {
      for(const s of side) {
        const span=closed?step*.504:.486;
        drape(l+.176+(i+.5)*step+s*(step-span)/2,d-.32,span,3.078,col,closed?14:5);
      }
    }
  }
  function light(x,t,y,rad=.095) {
    box(x,t,y,rad*2.35,rad*2.35,.031,steel,'pole');
    box(x,t,y-.022,rad*2,rad*2,.022,0xffefd4,'lampDisc');
  }
  function grille(x,t,y,width,depth) {
    box(x,t,y,width,depth,.081,plaster);
    box(x,t,y-.043,width-.056,depth-.046,.019,0x443f38);
    for(let i=-3;i<=3;i++)
      box(x,t+(depth-.058)*i/7,y-.057,width-.074,.021,.036,0xbabbb5);
  }
  function squareLights(h=3.516,rows=3) {
    const count=Math.floor(w/2.11);
    for(let i=0;i<count;i++) for(let j=0;j<rows;j++) {
      const x=w*((i+.5)/count-.5),t=d*(j+.5)/rows;
      box(x,t,h,.667,.667,.051,0xc8c6be);
      box(x,t,h-.029,.588,.588,.024,0xfff6e4,'lamp');
      for(const s of side) box(x+s*.106,t,h-.043,.014,.589,.008,plaster);
    }
  }
  function ac(x,t,side=-1) {
    const part=frame(x,t,side<0?0:PI);
    part(0,0,2.826,.282,1.016,.34,ivory);
    part(.142,0,2.733,.026,.929,.096,0x71726e);
    part(.156,0,2.718,.052,.904,.027,plaster);
    part(.147,-.359,2.862,.015,.065,.026,0x7bc99c,'lamp');
    part(.145,0,2.779,.013,.99,.006,0xb2b2a5);
  }
  function rails(fanColor=0x79a7a0) {
    const wt=Math.min(mid-.64,d*.317),n=Math.round(w/2.8);
    for(const s of side) {
      const t=mid+wt*s;
      box(0,t,3.462,w-.196,.857,.33,ivory);
      for(let i=0;i<n;i++) grille((i-(n-1)/2)*(w-1.5)/n,t,3.284,1.19,.455);
      for(let j=0;j<n;j++) {
        const x=(j-(n-1)/2)*(w-.43)/n,v=mid+s*d*.173;
        for(const sign of side) {
          box(x+sign*.566,v,3.451,.018,.018,.422,steel);
          box(x,v+sign*.047,3.161,1.351,.04,.042,0xfff9f1,'lamp');
        }
        box(x,v,3.215,1.438,.183,.086,plaster);
      }
    }
    for(const x of [-w*.263,0,w*.263]) {
      box(x,mid,3.376,.031,.031,.554,fanColor,'pole');
      box(x,mid,3.105,.25,.25,.133,fanColor,'pole');
      box(x,mid,3.021,.175,.175,.063,fanColor,'pole');
      fans.push([x,mid,3.04,fanColor]);
    }
  }
  function media(span=3.255,h=1.82,y=2.776,type='screen',inset=.291,mid=d*.5) {
    const tv=type==='tv',led=type==='led';
    const x=l+inset;
    const roll=!(tv||led), sheet=roll?'roller':'box';
    display={w:span,h,y,dx:inset+.038,t:mid,led,tv,roll};
    box(x,mid,y-h/2,.056,span+.094,h+.09,black,sheet);
    box(x+.0295,mid,y-h/2,.008,span,h,tv||led?screen:0xdeddd5,sheet);
    if(tv||led) {
      box(x+.035,mid+span*.435,y-h-.023,.014,.036,.012,0xd3482d,'status');
      return;
    }
    box(x,mid,y+.068,.176,span+.207,.114,0x353a3b);
    box(x+.009,mid,y-h-.036,.075,span+.183,.052,black,sheet);
    // Projector on its own arm, just off the line of any ceiling fan.
    const q=l+w*.356;
    box(q,mid,3.421,.038,.038,.398,steel);
    box(q,mid,3.212,.332,.444,.132,ivory);
    box(q-.171,mid-.101,3.221,.033,.136,.108,0x423d38);
    box(q-.192,mid-.101,3.221,.017,.084,.076,0x7e99ad,'display');
    for(let i=0;i<6;i++)box(q-.168,mid+.029+i*.026,3.21,.011,.013,.094,steel);
  }
  function speaker(t,y=2.495,x=l+.325) {
    box(x,t,y,.234,.342,.593,black);
    box(x+.113,t,y,.031,.311,.544,0x2f3337);
    for(const [a,b] of [[.107,.129],[-.096,.23]])
      box(x+.138,t,y+a,.039,b,b,black,'round');
  }
  function office(x,t,angle,chair='board',z=0) {
    const p=frame(x,t,angle,z);
    const visitor=chair==='visitor',fold=chair==='fold';
    const color=visitor?0x253039:leather;
    p(0,0,.461,.494,.52,.123,color,'seat');
    p(.211,0,.751,.149,.51,fold?.401:.581,color,'backrest');
    if(!visitor && !fold) {
      p(.244,0,1.069,.148,.529,.307,0x342a28,'backrest');
      p(.17,0,.792,.083,.411,.459,0x312a27,'backrest');
    }
    for(const s of side) {
      p(.029,s*.266,.67,.375,.065,.06,fold?black:walnut,'seat');
      p(-.12,s*.259,.527,.04,.037,.256,fold?black:chrome);
      p(.18,s*.259,.585,.036,.036,.235,fold?black:chrome);
      p(-.164,s*.203,.218,.036,.038,.415,fold?black:chrome);
      p(.025,s*.203,.035,.406,.038,.039,fold?black:chrome);
      if(fold)p(.18,s*.203,.231,.037,.039,.429,black);
    }
    seat(x,t,-cos(angle),-sin(angle),visitor?'加入圆桌讨论':'坐到会议桌前');
  }
  function notebook(x,t,angle=0,y=.805,idx=0) {
    if(!write)return;
    const p=frame(x,t,angle+.042*sin(idx*3.4),y);
    p(0,0,.013,.237,.314,.018,[0x215952,0x982d23,0x505654][idx%3]);
    p(0,0,.024,.23,.297,.009,ivory);
    p(0,0,.031,.232,.012,.006,0xc6c5bb);
    for(let k=0;k<4;k++)p(-.06+.021*k,-.069,.031,.003,.099,.003,0xb2ae9f);
    p(0,.199,.012,.161,.014,.014,0x192c37);
    p(-.072,.199,.013,.02,.015,.015,gold);
    if(idx%3!==1) {
      p(-.187,-.223,.06,.074,.074,.11,ivory,'pole');
      p(-.187,-.223,.116,.086,.086,.012,ivory,'pole');
      p(-.187,-.223,.127,.023,.023,.019,ivory,'pole');
    }
  }
  function rostrum(x,t,col) {
    block(x,t,.671,.837);
    const p=frame(x,t,0);
    p(0,0,.067,.646,.811,.113,col);
    p(0,0,.618,.392,.623,1.049,col,'grain');
    p(0,0,1.071,.48,.716,.127,col);
    p(0,0,1.17,.672,.805,.122,col);
    for(const s of side)p(.203,.27*s,.598,.022,.024,.916,gold);
    p(.238,0,1.184,.204,.871,.235,col);
    p(.261,0,1.061,.117,.851,.03,gold);
    p(.059,0,1.356,.017,.02,.267,black);
    p(.013,0,1.482,.129,.036,.033,black);
  }
  function tiers(color) {
    const {rows,start,step,rise}=use.tiers;
    for(let i=1;i<rows;i++) {
      const a=start+step*i, b=i===rows-1?r-.099:a+step, bottom=i*rise;
      box((a+b)/2,mid,bottom/2,b-a,d-.19,bottom,color);
      box(a+.044,mid,bottom-.004,.085,d-.19,.01,0x86745f);
      for(const k of side) {
        box(a,mid+(mid-.674)*k,bottom-.057,.017,.224,.064,0xdcce9b,'lamp');
      }
    }
  }
  function auditorium() {
    const wineRed=0xa5233b, crimson=0x762133;
    const {rows,start,step,rise}=use.tiers;
    crown(3.568);
    mode='forum';
    tiers(0xcab9a2);
    // 2024 audience photograph. Boxed recesses with red curtains between
    // wall piers, illuminated coves and decorated timber desk fronts.
    for(const s of side) {
      const t0=mid+s*(mid-.25);
      const count=4;
      for(let i=0;i<count;i++) {
        const unit=(w-.27)/count, x=l+.135+unit*(i+.5);
        const y=i>=2?.698:.125;
        if(s<0 && !i)continue;
        drape(x,t0,unit-.423,3.065-y,crimson,21,y);
        for(const sign of side)
          box(x+sign*(unit/2-.127),t0,1.706,.254,.442,3.412,plaster);
        box(x,t0,3.176,unit,.396,.217,plaster);
        box(x,t0-s*.198,3.051,unit-.216,.062,.029,0xffde9e,'lamp');
      }
      for(let i=0;i<2;i++) box(l+3.917+i*7.426,t0-s*.238,2.468,.344,.144,.555,0x312834);
      box(0,mid+s*2.34,3.466,w-.324,.157,.128,0xb7a99c);
      box(0,mid+s*2.34,3.391,w-.324,.078,.031,0xfdedc3,'lamp');
    }
    for(let j=-2;j<=2;j++) {
      const t=mid+j*2.05;
      for(let i=-3;i<=3;i++) {
        const x=i*2.017;
        if(j%2 && i%2)grille(x,t,3.497,.84,.282);
        else light(x,t,3.519,.095);
        if(i%2===0) box(x,t+.682,3.493,1.169,.17,.044,0xfff8e8,'lamp');
      }
    }
    box(l+.135,mid,1.744,.104,d-.4,3.47,0x87575c);
    for(let i=0;i<9;i++)box(l+.208,mid,.306+i*.348,.052,d-.573,.063,0x382431);
    for(const sign of side) {
      for(const delta of [3.601,4.894]) box(l+.226,mid+sign*delta,1.741,.219,.248,3.47,plaster);
      box(l+.185,mid+sign*4.214,1.714,.224,.958,3.399,0x91676a);
      speaker(mid+sign*4.214,2.343,l+.424);
    }
    box(l+.224,mid,3.299,.213,d-.588,.325,ivory);
    box(l+.339,mid,3.105,.097,5.524,.056,gold);
    media(4.657,2.427,3.052,'led',.374);
    rostrum(l+.901,mid+3.104,redwood);
    const to=mid;
    for(let i=0;i<rows;i++) {
      const x=start+(i+.283)*step,z=i*rise, n=i?12:10;
      const pitch=.682, length=pitch*n+.143;
      block(x+.258,to,1.155,length);
      const p=frame(x,to,0,z);
      const col=i?0x792c20:0x913024;
      p(0,0,.749,.554,length,.071,col,'grain');
      p(-.222,0,.374,.084,length-.058,.704,col);
      p(-.249,0,.123,.06,length-.054,.123,0x622419);
      p(-.268,0,.679,.028,length-.053,.039,0xbc7053);
      for(let k=0;k<n/2;k++) {
        const v=(k+.5-n/4)*pitch*2;
        p(-.267,v,.403,.036,pitch*2-.138,.425,0x632217);
        p(-.286,v,.403,.022,pitch*2-.201,.366,redwood);
        if(!i)for(const s of side)for(const u of side)
          p(-.301,v+.182*s,.403+.068*u,.023,.363,.018,0xb7633b,s*u>0?'inlayL':'inlayR');
        p(.006,v+pitch,.372,.503,.043,.731,col);
      }
      for(let j=0;j<n;j++) {
        const q=to+(j+.5-n*.5)*pitch;
        const a=frame(x+.571,q,0,z);
        const c=i?wineRed:0x212c34;
        a(.051,0,.247,.076,.117,.449,black);
        a(0,0,.07,.312,.156,.084,steel);
        a(0,0,.464,.486,.596,.125,c,'seat');
        a(.194,0,.798,.169,.62,.674,c,'backrest');
        a(.265,0,.748,.096,.566,.562,0x64241f,'backrest');
        a(.255,0,.968,.082,.165,.066,gold);
        for(const s of side)a(.047,.293*s,.626,.337,.047,.068,0x4d281d,'seat');
        if((i*3+j)%5===1) notebook(x,q,0,z+.79,j);
        seat(x+.571,q,-1,0,'坐到报告厅座席');
      }
    }
    camera(r-1.716,mid-.742,2.565,l+.319,mid,1.525,1.536);
    camera(l+2.218,1.16,1.67,r-3.763,mid+1.997,1.258,1.053);
    camera(start+step*2.719,mid+.691,1.496,l+.417,mid,1.655,1.03);
    camera(l+.983,mid-.817,1.782,r-1.868,mid,1.412,1.28);
  }
  function council() {
    mode='council';
    const center=l+4.501;
    tiers(0xc6b69e);
    // The D102 rear angle shows pale slatted walls and a round table.
    // The 2025 front angle also shows an eight-part circular ceiling light.
    wall(l+.128,mid,d-.173,3.56,oak,.203);
    wall(r-.128,mid,d-.173,3.56,oak,.258);
    // Rear panels in the reverse shot are visual details only. There is
    // no evidence of a particular corridor beyond them in our plan.
    for(const [t,a] of [[mid-2.118,1.424],[mid+2.613,.998]]) {
      const back=frame(r-.185,t,PI,.26);
      back(0,0,1.153,.036,a+.105,2.292,0x97663d);
      for(const s of side) {
        back(.025,s*a/4,1.141,.037,a/2-.019,2.241,0xba905f,'grain');
        back(.064,s*.051,.983,.052,.022,.308,chrome);
      }
      back(.036,0,2.474,.086,.314,.129,0x1e453d);
      back(.083,0,2.482,.019,.14,.032,0x6ca797,'lamp');
    }
    for(const s of side) {
      const t=mid+s*(mid-.231), edge=s>0?l+.138:l+2.906;
      const end=r-.159;
      if(s<0)box((edge+end)/2,t,1.775,end-edge,.14,3.55,0xcba678,'slat');
      else {
        const a=r-4.225,b=r-2.216;
        for(const [x,q] of [[edge,a],[b,end]])
          box((x+q)/2,t,1.775,q-x,.14,3.55,0xcba678,'slat');
        box((a+b)/2,t,.61,b-a,.14,1.22,0xcba678,'slat');
        box((a+b)/2,t,3.171,b-a,.14,.758,0xcba678,'slat');
        for(const x of [a,(a+b)/2,b])box(x,t,2.013,.064,.182,1.631,chrome);
        for(const y of [1.223,2.355,2.797])box((a+b)/2,t,y,b-a,.226,.054,chrome);
      }
      box((edge+r-.159)/2,t-s*.087,.109,r-.159-edge,.054,.178,0x875d35);
      speaker(mid+s*2.815,2.399,l+.235);
    }
    crown(3.549);
    const X=center+.125;
    box(X,mid,3.485,4.711,4.711,.125,0x5d4950,'disc');
    box(X,mid,3.414,4.59,4.59,.048,0xfff5e9,'lampDisc');
    box(X,mid,3.369,2.257,2.257,.044,0x755857,'disc');
    box(X,mid,3.343,2.172,2.172,.036,0xfff5e9,'lampDisc');
    box(X,mid,3.321,1.729,1.729,.022,0x8a6b65,'disc');
    box(X,mid,3.304,1.668,1.668,.019,0xfff9f1,'lampDisc');
    for(let i=0;i<8;i++) {
      const a=i*PI/4;
      box(X+1.727*cos(a),mid+1.727*sin(a),3.393,1.219,.029,.022,0x5b4646,'box',a);
    }
    for(const s of side) {
      box(0,mid+s*3.487,3.277,w-.252,.952,.483,ivory);
      for(let i=-4;i<=4;i++)light(i*.979,mid+s*3.381,3.032,.073);
      grille(l+2.873,mid+s*3.621,3.007,.814,.371);
    }
    // Rounded illuminated ceiling reveal, with a suspended projector.
    for(let i=0;i<78;i++) {
      const a=i*tau/78, b=(i+1)*tau/78;
      const xx=q=>l+1.242+Math.sign(cos(q))*.828*Math.sqrt(Math.abs(cos(q)));
      const yy=q=>mid+Math.sign(sin(q))*2.961*Math.sqrt(Math.abs(sin(q)));
      const dx=xx(b)-xx(a),dt=yy(b)-yy(a);
      box(xx(a)+dx*.5,yy(a)+dt*.5,3.321,Math.hypot(dx,dt)+.01,.049,.031,
        0xffe3b4,'lamp',Math.atan2(dt,dx));
    }
    for(let i=0;i<5;i++)light(r-.977,mid+(i-2)*1.249,3.511);
    media(2.904,1.848,2.909,'screen',.274);
    rostrum(l+.934,mid+2.328,redwood);
    block(l+3.327,mid,.51,.798);
    box(l+3.327,mid,.486,.444,.712,.972,walnut,'grain');
    box(l+3.327,mid,1.007,.517,.812,.083,0x95522c,'grain');
    // Span each pair of points with a tangent chord. Small overlapping
    // collision boxes follow the curve and leave a break on the podium side.
    gloss=.79;
    const xx=a=>center+1.378*cos(a), tt=a=>mid+2.145*sin(a);
    const first=-PI+.428, last=PI-.466, slices=56;
    for(let i=0;i<slices;i++) {
      const a=first+(last-first)*i/slices,b=first+(last-first)*(i+1)/slices;
      const dx=xx(b)-xx(a),dt=tt(b)-tt(a);
      const tang=Math.atan2(dt,dx),len=Math.hypot(dx,dt);
      const x=xx(a)+dx/2,t=tt(a)+dt/2;
      block(x,t,.698,.699);
      const p=frame(x,t,tang);
      p(0,0,.751,len+.047,.733,.078,walnut,'polished');
      p(0,.276,.421,len+.009,.063,.617,0x76361f,'grain');
      p(0,.278,.11,len+.005,.066,.077,0x49291e);
      p(0,-.345,.698,len+.062,.043,.061,0x552b1d);
      p(0,.336,.815,len+.019,.046,.071,0xa06640);
      if(i%7===0) p(0,-.009,.394,.068,.561,.748,walnut);
    }
    for(let i=0;i<13;i++) {
      const a=first+.19+(last-first-.38)*i/12;
      const angle=Math.atan2(1.378*sin(a),2.145*cos(a));
      const x=xx(a),t=tt(a),u=x+.712*cos(angle),v=t+.712*sin(angle);
      block(u,v,.569,.579);
      office(u,v,angle,'visitor');
      notebook(x,t,angle,.79,i);
      const p=frame(x,t,angle);
      p(.084,.292,.803,.187,.103,.026,black);
      p(.021,.292,.898,.018,.018,.208,ink,'pole');
      p(.076,.292,.993,.127,.026,.03,black);
      p(.132,.292,.994,.029,.032,.033,0xc42628,'status');
    }
    const {rows,start,step,rise}=use.tiers;
    for(let i=0;i<rows;i++) {
      for(let j=0;j<8;j++) {
        const x=start+step*(i+.54),t=mid+(j-3.5)*.696,z=rise*i;
        const p=frame(x,t,0,z);
        block(x,t,.619,.633);
        p(0,0,.466,.493,.587,.143,0x72757a,'seat');
        p(.238,0,.802,.156,.609,.802,0x8a9094,'backrest');
        p(.18,0,1.003,.127,.534,.308,0x969da0,'backrest');
        p(.165,0,.211,.131,.155,.423,steel);
        for(const s of side)p(.015,s*.308,.621,.462,.045,.063,0x48332b,'seat');
        seat(x,t,-1,0,'坐到后排听众席');
      }
    }
    camera(r-.738,mid-.242,1.932,l+.284,mid,1.69,1.277);
    camera(l+1.958,mid-3.31,1.493,r-1.531,mid+.93,1.178,1.057);
    camera(center+.508,mid+.042,1.492,l+.164,mid,2.048,1.039);
    camera(r-1.278,mid+3.17,2.243,center-.539,mid-.146,1.138,1.141);
  }
  function plant(x,t,h=.37) {
    box(x,t,h+.083,.138,.138,.155,0xd7c3a0,'pole');
    box(x,t,h+.164,.148,.148,.031,plaster,'pole');
    for(let j=0;j<9;j++) {
      const a=j*2.398, scale=j%2?.17:.104;
      box(x+cos(a)*.065,t+sin(a)*.064,h+.205+.021*(j%4),
        scale,.054,.067,[0x244e31,0x597e3b,0x427340][j%3],'round',a);
    }
  }
  function boardroom() {
    const honours=id==='B403',project=id==='D506',b306=id==='B306';
    const finish=honours?0x873f1c:b306?0x8d461e:project?0xb96428:0xd29a43;
    const x=.564, length=w-5.206, count=Math.round(length/1.03), offset=Math.min(mid-.75,1.322);
    const span=2*offset-.632;
    mode=honours||project?'meetingTV':'projection';
    crown();
    curtains(honours?0xe6c9a6:project?0xc5bab7:0xdbc1af,b306);
    if(!honours) {
      squareLights(3.493,2);
      for(const s of side) {
        grille(s*w*.317,mid,3.477,.559,.588);
        speaker(mid+s*(mid-.612),2.599);
      }
      if(!project) ac(l+.242,d-.95);
      if(b306) {
        // Only graphic masses are modelled. No reproductions of notices.
        box(.43,.177,1.837,5.012,.076,1.278,0x9c2a25);
        for(let i=0;i<5;i++) {
          const u=.43+(i-2)*.933;
          box(u,.223,1.763,.832,.033,.947,0xf1e0c5);
          for(let j=0;j<5;j++)box(u,.243,2.141-j*.146,.598,.013,.023,0xc4a079);
        }
        box(r-.137,mid+.745,1.954,.114,.852,1.076,steel);
      }
      media(project?2.158:3.035,project?1.236:1.727,project?2.522:2.799,project?'tv':'screen');
    } else {
      // The 2024 meeting photo shows a high dark grid, hanging lights
      // and a line of awards at both sides of a wall-mounted screen.
      wall(l+.158,mid,d-.208,3.511,0xf1e2c6,.935);
      box(0,mid,3.469,w-1.74,d-1.624,.095,0x39312f);
      const span=w-1.561;
      for(let j=-14;j<=14;j++)box(j*span/29,mid,3.397,.052,d-1.55,.102,0xdad2c3);
      for(let j=-7;j<=7;j++)box(0,mid+j*(d-1.531)/15,3.392,span,.056,.108,0xe3daca);
      for(const j of [-1,0,1]) {
        const q=j*2.53;
        box(q,mid,3.068,.027,.027,.715,black,'pole');
        box(q,mid,2.747,.274,.274,.326,ink,'pole');
        box(q,mid,2.586,.458,.458,.112,black,'pole');
        box(q,mid,2.526,.399,.399,.028,0xffe8b5,'lampDisc');
      }
      for(const s of side) {
        for(let j=-4;j<=4;j++)light(j*1.16,mid+(mid-.593)*s,3.494,.087);
        for(const j of [1,2])light(l+.518,mid+s*j*1.29,3.472,.078);
      }
      box(l+.254,mid,2.934,.112,d-.867,.383,0x322124);
      signs.push({x:l+.318,t:mid,y:2.934,a:d-.952,b:.32,text:'B403　　　学 术 交 流　　　会议演示',
        color:'#602023',turn:PI/2});
      box(l+.353,mid,.384,.475,d-1.245,.721,oak,'grain');
      block(l+.353,mid,.479,d-1.245);
      box(l+.374,mid,.765,.527,d-1.175,.066,elm);
      for(let i=-5;i<=5;i++) {
        const t=mid+i*.488,h=.263+.054*((i+6)*3%4);
        box(l+.596,t,.418,.018,.459,.594,0xe8c486,'grain');
        box(l+.43,t,.851,.243,.383,.112,walnut);
        box(l+.384,t,.851+h/2,.083,.35,h,0x9e6725);
        box(l+.43,t,.85+h/2,.031,.311,h-.049,gold);
        box(l+.449,t,.92+h/2,.013,.214,.038,0xf2c56d);
      }
      media(2.273,1.274,2.623,'tv',.316);
    }
    // Book-matched lacquered slabs and a recessed wiring channel.
    gloss=.79;
    const left=x-length/2;
    for(const s of side) {
      const y=mid+s*span*.25;
      box(x,y,.742,length,span*.5,.096,finish,'polished');
      box(x,y,.668,length-.087,span*.5-.032,.059,walnut);
      box(x,y,.415,length-.448,.059,.595,walnut,'grain');
      for(let j=0;j<count;j++) {
        const u=left+(j+.5)*length/count;
        if(j>0)box(u-length/count/2,y,.791,.007,span*.5,.003,walnut);
        office(u,mid+s*offset,s*PI/2);
        if(j%4!==2)notebook(u,mid+s*(span/2-.227),s*PI/2,.79,j+(s>0?3:0));
      }
    }
    block(x,mid,length+.121,offset*2+.673);
    for(let j=-1;j<=1;j++)
      box(x+j*(length*.466),mid,.358,.151,span-.237,.703,
        project?0x373536:walnut,'grain');
    box(x,mid,.794,length-.853,.233,.014,0x352f2c);
    for(let i=-3;i<=3;i++)box(x,mid+i*.029,.804,length-.883,.012,.011,0x616263);
    for(let j=-1;j<=1;j++) {
      const u=x+j*length*.31;
      if(project) plant(u,mid,.82);
      else {
        box(u,mid,.824,.218,.284,.048,black);
        box(u,mid,.857,.174,.23,.032,ink);
        box(u,mid-.078,.881,.057,.013,.012,0xcd4533,'status');
      }
    }
    camera(r-.669,mid+.266,1.437,l+.3,mid,1.516,1.526);
    camera(l+1.402,d-.611,1.563,1.196,mid-.42,1.115,1.052);
    camera(.195,.701,1.371,l+1.496,mid+.434,1.132,1.047);
  }
  function horseShoe() {
    const span=Math.min(9.72,w-6.14);
    const start=l+3.186,x=start+span/2;
    const offset=2.267;
    rails(0xd2ccbb);
    media(2.886,1.693,2.79);
    for(const s of side) {
      ac(l+.261,mid+2.582*s);
      speaker(mid+3.495*s,2.774);
      const t=mid+offset*s;
      block(x,t+s*.329,span,1.557);
      for(let i=0;i<5;i++) {
        const p=frame(start+(i+.5)*span/5,t,0);
        p(0,0,.764,span/5-.012,.817,.081,maple,'polished');
        p(0,0,.705,span/5-.039,.79,.044,0xb4936a);
        p(0,-.146*s,.499,span/5-.045,.038,.38,plaster);
        for(const k of side) {
          p(.804*k,0,.38,.068,.068,.728,steel);
          p(.804*k,0,.042,.069,.66,.045,steel);
        }
      }
      for(let i=0;i<9;i++) {
        const pos=start+(i+.5)*span/9;
        office(pos,t+s*.719,s*PI/2,'fold');
        notebook(pos,t+.125*s,s*PI/2,.809,i);
      }
    }
    const front=start+.444, len=offset*2-.858;
    table(front,mid,.864,len,maple,.804);
    block(front-.289,mid,1.452,len);
    for(let i=-1;i<=1;i++) {
      office(front-.822,mid+i*.984,PI,'fold');
      notebook(front,mid+i*.984,PI,.808,i+1);
    }
    gloss=.8045;
    curtains(0xc8b9ac);
    camera(r-1.036,mid+.314,1.524,l+.217,mid,1.552,1.423);
    camera(l+.813,mid-3.223,1.622,r-2.927,mid,1.117,1.083);
    camera(x+.71,mid-.663,1.229,l+.164,mid,1.294,1.098);
  }
  function legacyRoom(recorded) {
    // B208: the published 2013 class has wooden backs in a pale metal
    // surround, open drapes and a screen to the right of the chalkboard.
    // E305: 2017 lecture, two blocks of varnished timber benches with a
    // centre aisle. Never substitute the unrelated laboratory of that name.
    curtains(recorded?0xc7b49a:0xc2b8a2);
    rails(recorded?0xefdaad:0xecf1e6);
    const chalk=recorded?mid:mid-.21;
    const span=recorded?4.72:4.88;
    box(l+.14,chalk,1.815,.078,span+.117,1.453,0x687778);
    box(l+.186,chalk,1.815,.027,span,1.365,0x133b33);
    box(l+.198,chalk,1.093,.159,span+.128,.058,chrome);
    for(let j=0;j<4;j++) box(l+.246,chalk-1.36+j*.161,1.137,.025,.12,.025,[ivory,0xffc597,0xe1ffb5,ivory][j]);
    box(l+.228,chalk-1.714,1.156,.091,.187,.076,0x733b22);
    for (const s of side) {
      box(l+.27,chalk+s*1.43,2.77,.113,1.43,.067,ivory);
      box(l+.282,chalk+s*1.43,2.733,.085,1.357,.015,0xfff8dc,'lamp');
      if(!recorded) speaker(mid+s*(mid-.471),2.66);
    }
    media(recorded?2.36:2.447,recorded?1.804:1.787,2.827,'screen',.357,recorded?mid:mid+1.198);
    // The service table is evidence of historic capacity only. Leave the
    // entrance, side aisles and central walking path clear in the model.
    const n=recorded?10:6, cols=recorded?4:6;
    const pitch=(w-5.59)/(n-1);
    const light=0xb8bebd, wood=recorded?0xc2844b:0xcf8d64, tube=recorded?0x242d36:light;
    for(let k=0;k<n;k++) for(let j=0;j<cols;j++) {
      const x=l+3.483+pitch*k, half=j+.5-cols/2;
      const t=mid+half*.645+(recorded?Math.sign(half)*.612:0);
      const p=frame(x,t,0);
      block(x+.262,t,1.087,.644);
      seat(x+.524,t,-1,0,'坐到课桌前');
      if(!write) continue;
      p(0,0,.756,.451,.643,.046,recorded?0xd49555:0xe0bd92,'grain');
      p(-.178,0,.569,.049,.613,.334,wood,'grain');
      p(.007,0,.548,.351,.594,.021,tube);
      p(.523,0,.446,.392,.51,.043,wood,'grain');
      for(const sign of side) {
        p(0,sign*.282,.38,.051,.042,.706,tube);
        p(-.007,sign*.28,.03,.423,.046,.048,tube);
        p(.711,sign*.238,.449,.038,.036,.839,tube,'pole');
        p(.358,sign*.209,.211,.032,.032,.39,tube);
        p(.532,sign*.219,.039,.431,.035,.047,tube);
      }
      if(recorded) {
        for(let q=0;q<3;q++) p(.714,0,.576+q*.109,.054,.528,.087,wood,'grain');
        for(const sign of side) p(.743,.212*sign,.794,.011,.027,.027,tube,'round');
      } else {
        p(.712,0,.737,.057,.508,.237,wood,'grain');
        p(.707,0,.861,.052,.499,.037,tube);
        for(const sign of side) p(.742,.211*sign,.751,.01,.017,.017,0x948f82);
      }
      if((j+3*k)%7===0) notebook(x,t,0,.781,k);
    }
    if(!recorded) {
      // Narrow ventilation slots are visible above the right-hand curtains.
      for(let j=-1;j<=1;j++) {
        box(w*j*.282,d-.39,3.378,1.45,.147,.273,plaster);
        box(w*j*.282,d-.47,3.373,1.37,.019,.196,ink);
        for(let i=-2;i<=2;i++) box(w*j*.282,d-.483,3.373+i*.036,1.363,.013,.009,steel);
      }
      camera(r-1.11,mid+.237,1.623,l+.521,mid+.63,1.693,1.191);
      camera(1.736,d-1.018,1.737,l+.317,mid,1.444,1.146);
    } else {
      camera(r-1.222,mid,1.58,l+.731,mid,1.261,1.936);
      camera(-2.539,mid,1.427,l+.348,mid,1.63,1.316);
    }
    camera(l+1.469,d-.934,1.637,r-1.051,mid,1.247,1.069);
  }
  function course() {
    const latest=id==='D312', chalk=id==='C308';
    curtains(latest?0xe0c3ab:chalk?0xd1cabd:0xc7bcb1,!latest && !chalk);
    if(latest) {
      mode='teaching';
      crown(3.546);
      squareLights(3.503);
      for(let i=0;i<58;i++) {
        const a=(i+.5)*PI/58;
        box(l+.18+sin(a)*2.939,mid+cos(a)*2.939,3.39,.119,.167,.21,plaster,'box',a-PI/2);
        box(l+.18+sin(a)*2.881,mid+cos(a)*2.881,3.333,.039,.158,.075,0xffd088,'lamp',a-PI/2);
      }
      for(const sign of side) {
        grille(0,mid+sign*1.346,3.477,1.483,.346);
        speaker(mid+sign*3.487,2.517);
      }
      wall(l+.127,mid,d-.258,3.22,0xe9e1d2,.878);
      media(4.096,2.091,2.924,'led',.277);
    } else {
      rails(chalk?0xb4bcaa:0x559c8c);
      const span=d-1.213;
      box(l+.139,mid,1.743,.109,span,1.357,steel);
      box(l+.192,mid,1.743,.035,span-.092,1.271,0x183736);
      box(l+.218,mid,1.04,.157,span,.054,chrome);
      box(l+.247,mid-.83,1.108,.087,.174,.068,0x866136);
      media(2.753,1.544,2.665);
      for(const s of side)speaker(mid+s*(mid-.437),2.582);
    }
    const deskX=l+1.352,q=mid+Math.min(2.41,mid-1.096);
    block(deskX,q,.776,1.349);
    box(deskX,q,.536,.612,1.272,1.03,chalk?0xc5c5af:oak,'grain');
    box(deskX,q,1.075,.757,1.321,.087,chalk?0xdee0d2:elm);
    box(deskX+.294,q,1.167,.132,1.321,.134,0xbfc4b9);
    for(const s of side) {
      box(deskX+.121,q+s*.438,1.267,.021,.021,.29,black,'pole');
      box(deskX+.086,q+s*.438,1.413,.118,.031,.035,ink);
    }
    const rows=latest?8:6, range=w-4.296;
    const size=latest?5:4, gap=latest?1.421:.051;
    for(let i=0;i<rows;i++) {
      const x=l+3.499+range*i/rows;
      for(let j=0;j<(latest?size*2:size);j++) {
        const n=latest?size*2:size;
        const t=mid+(j+.5-n/2)*.677+(j<n/2?-1:1)*gap/2;
        block(x+.267,t,1.125,.663);
        seat(x+.541,t,-1,0,'坐到课桌前');
        if(!write)continue;
        if(latest) {
          const p=frame(x,t,0);
          p(0,0,.743,.482,.676,.064,oak,'grain');
          p(-.214,0,.531,.046,.665,.367,0x4a494a);
          p(0,0,.355,.087,.093,.683,black);
          p(.521,0,.458,.485,.574,.101,0x313336,'seat');
          p(.734,0,.703,.108,.571,.532,0x222631,'backrest');
          p(.598,0,.224,.091,.111,.445,steel);
        } else studentDesk(frame(x,t,0));
        if((j+3*i)%7===0)notebook(x,t,0,.775,i);
      }
    }
    camera(r-1.062,mid+.259,1.699,l+.344,mid,1.386,1.61);
    camera(l+1.49,.753,1.643,r-1.238,mid+.944,1.056,1.072);
    camera(.248,d-.764,1.351,l+.33,mid-.061,1.736,1.119);
  }
  function collection() {
    // The submission notice describes a temporary activity only. The
    // boards, sample artwork and collection desk are original placeholders.
    mode='drawings';
    crown(); squareLights(); curtains();
    box(l+.16,mid,1.839,.093,4.404,2.189,walnut,'grain');
    box(l+.219,mid,1.836,.056,4.291,2.088,0xd3ba96);
    signs.push({x:l+.23,t:mid,y:3.165,a:4.302,b:.322,text:'手绘活动　 /　 收件场景示意',
      turn:PI/2,color:'#5b392c'});
    table(-1.234,mid,1.065,4.697,oak,.78);
    block(-.943,mid,1.822,4.697);
    for(let j=-2;j<=2;j++) {
      const t=mid+.923*j;
      office(-.371,t,0,'fold');
      box(-1.271,t,.813,.458,.659,.064,0xe4cca0);
      box(-1.284,t,.855,.402,.611,.019,ivory);
      box(-1.287,t,.872,.373,.074,.017,0xa94936);
    }
    for(let i=0;i<3;i++) {
      const x=1.78+i*1.723;
      block(x,mid,.723,5.883);
      for(let j=0;j<8;j++) {
        const t=mid+(j-3.5)*.712;
        office(x,t,0,'fold');
      }
    }
    camera(1.155,mid,1.469,l+.185,mid,1.535,1.695);
    camera(l+1.656,d-.734,1.463,.541,mid-.412,1.073,1.219);
  }
  function restRoom() {
    // Only the room number, date, purpose and a white wall near the plaque
    // come from the source. This neutral, empty lounge is illustrative.
    mode='quiet';
    crown();
    for(const s of side)for(const x of [-2,0,2]) light(x,mid+s*1.244,3.509,.104);
    for(const s of side) {
      const t=mid+s*1.012;
      block(r-.72,t,1.114,1.733);
      box(r-.681,t,.223,.933,1.602,.346,0x967455);
      box(r-.71,t,.469,.902,1.684,.216,0x88a599,'seat');
      box(r-.312,t,.846,.39,1.679,.947,0x628278,'backrest');
      for(const v of side)
        box(r-.739,t+.747*v,.619,.983,.197,.405,0x6a897e,'seat');
      seat(r-.627,t,-1,0,'坐下休息');
    }
    block(.753,mid,.936,1.636);
    table(.753,mid,.931,1.631,maple,.487);
    plant(.746,mid+.302,.488);
    box(.768,mid-.312,.507,.28,.389,.034,0x9a7351);
    block(l+.396,mid,.475,3.287);
    box(l+.397,mid,.518,.462,3.218,.962,0xd9bb94,'grain');
    box(l+.398,mid,1.021,.534,3.254,.071,ivory);
    for(let i=-2;i<=2;i++) {
      box(l+.643,mid+i*.628,.549,.053,.619,.891,plaster);
      box(l+.688,mid+i*.628-.187,.804,.049,.165,.029,chrome);
    }
    const p=frame(l+.395,mid,0,1.057);
    p(0,0,.043,.307,.307,.076,oak,'pole');
    p(0,0,.263,.034,.034,.456,steel,'pole');
    p(0,0,.498,.426,.419,.276,0xffe2ba,'display');
    signs.push({x:l+.147,t:mid,y:2.373,a:2.576,b:.548,text:'C103　 /　 爱心妈妈小屋',
      subtitle:'2019 年有记录　 ·　 内部陈设为占位',color:'#48675a',turn:PI/2});
    camera(l+.982,.753,1.59,r-1.074,mid+.181,1.126,1.044);
    camera(r-1.392,d-.622,1.499,l+.217,mid-.342,1.435,1.134);
  }
  if(id==='C103') restRoom();
  else if(id==='C201') auditorium();
  else if(id==='B208'||id==='E305') legacyRoom(id==='E305');
  else if(id==='D102') council();
  else if(id==='D402') horseShoe();
  else if(id==='B109') collection();
  else if(use.kind==='meeting') boardroom();
  else course();
  return {views,signs,mode,display,gloss};
}
