// World-space vectors are [east, north] metres. See tools/floorplan.py for
// the shared orientation of stairs, rooms, doorways, lifts and floor plates.
export function at({point:[a,b],forward:[u,v]}, x, t) {
  return [a+x*v+t*u, b-x*u+t*v];
}

export function local({point:[a,b],forward:[u,v]}, [x,y]) {
  return [(x-a)*v-(y-b)*u, (x-a)*u+(y-b)*v];
}

export function rect(frame, x, t, w, d) {
  return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>at(frame,x+i*w/2,t+j*d/2));
}

export function containsFrame(frame, point, margin=0) {
  const [x,t]=local(frame,point);
  return Math.abs(x)<frame.width/2+margin && t>=-margin && t<=frame.depth+margin;
}

export const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
export const facing=([x,y])=>Math.atan2(-x,y);
export const aim=(p,q)=>facing([q[0]-p[0],q[1]-p[1]]);
export const datum=(plan,n)=>plan.base+(n-1)*plan.pitch;
export const useAt=(room,n)=>room.uses[n-room.first];
// Short transitions across each stair nose keep the eye stable at walking
// speed. At seats and on the tread centre this is the exact model height.
export function tierRise(tiers,x,t=0) {
  const p=tiers.stage;
  if(p && x<tiers.start) {
    const inset=Math.min(p.edge-x,t-p.end,p.depth-p.end-t);
    const j=Math.round(inset/p.step);
    const f=Math.max(0,Math.min(1,.5+(inset-j*p.step)/.265));
    return p.rise*Math.min(p.steps,Math.max(0,j+f*f*(3-2*f)));
  }
  const u=(x-tiers.start)/tiers.step;
  const i=Math.round(u),f=Math.min(1,Math.max(0,.5+(u-i)*tiers.step/.29));
  return tiers.rise*Math.min(tiers.rows-1,Math.max(0,i-1+f*f*(3-2*f)));
}
export const galleryEntrance=plan=>at(plan.gallery.frame,-2.48,plan.gallery.gate.at);
export const outlineAt=(f,plan,n)=>plan?.terrace && n>plan.terrace.low?plan.terrace.upper:f.outer;

export function venueStops(plan) {
  if(plan.foyer) return plan.foyer.points;
  const hall=plan.audience;
  if (!hall) return [];
  const x=plan.id==='hall'?-6.32:-4.69;
  const t=plan.id==='hall'?2.35:2.56;
  return [
    {point:hall.point,forward:hall.forward,width:hall.width,depth:hall.lip-.6,
     key:plan.id+'Seats',label:'观众席',spot:at(hall,x,t),aim:at(hall,0,hall.lip+1),pitch:.167},
    {point:at(hall,0,hall.lip),forward:hall.forward,width:hall.width,depth:hall.depth-hall.lip,
     key:plan.id+'Stage',label:'舞台',spot:at(hall,0,hall.lip+(plan.id==='hall'?3.28:2.51)),aim:at(hall,0,2),pitch:-.078},
  ];
}

export function guards(o) {
  const p=(x,t)=>at(o,x,t), w=o.width/2;
  if(o.straight) return [[p(-w,0),p(-w,o.run)], [p(w,0),p(w,o.run)]];
  // Side and back rails keep the flight apart from the surrounding floor.
  // The central rail stops short of the far wall to allow a full U-turn.
  return [[p(-w,0),p(-w,o.depth)], [p(w,0),p(w,o.depth)],
    [p(-w,o.depth),p(w,o.depth)], [p(0,0),p(0,o.run)]];
}
