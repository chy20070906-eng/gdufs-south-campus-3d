// Bicycle handling and shared stand locations, tested without WebGL.
import { facing, local } from './space.mjs';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cos=Math.cos,sin=Math.sin;
const forward=(p,yaw,r)=>[p[0]-r*sin(yaw),p[1]+r*cos(yaw)];
export function bikeStop(walk) {
  const rack=walk.landmarks.racks[1];
  return {title:'图书馆自行车停车区',aim:rack.center,
    point:forward(rack.center,facing(rack.out),3.4),pitch:-.218};
}

export function canRide(world,p) {
  return world.canStand(...p) && !world.insideBuilding(...p) &&
    !world.onBridge(...p) && !world.exteriorAt?.(...p) && world.heightAt(...p)<.075;
}

function clear(world,p,yaw) {
  // Sample the wheelbase as well as the player. The collision API already
  // includes a pedestrian radius which covers the grips on each side.
  return [0,.29,.56,.82,1.07].every(d=>canRide(world,forward(p,yaw,d)));
}

export function atRack(walk,world,p) {
  for (const {center:point,out:direction,width} of walk.landmarks.racks) {
    const [x,t]=local({point,forward:direction},p);
    if (Math.abs(x)>width*.5+1.45 || Math.abs(t)>3.91 || Math.abs(t)<1.25) continue;
    const yaw=facing(direction)+(t<0 ? Math.PI : 0);
    if (clear(world,p,yaw)) return {yaw};
  }
}

// A stationary rider can turn within the same clear swept arc. Breaking up
// long steps prevents a thin rail or wall being crossed on a slow GPU.
export function pedal(world,p,heading,speed,dt,power,steer,fast) {
  const n=Math.max(1,Math.ceil(dt/.013));
  const h=dt/n;
  let blocked=false,travel=0;
  for(let i=0;i<n;i++) {
    const decay=power<0?8.8*Math.abs(power):power===0?1.66:0;
    speed=decay ? Math.max(0,speed-decay*h) :
      speed+clamp(power*(fast?9.45:6.25)-speed,-2.4*h,3.36*h);
    const next=heading-clamp(steer,-1,1)*h*(1.97-.075*speed);
    if (next!==heading && clear(world,p,next)) heading=next;
    if (!speed) continue;
    const step=h*speed;
    const target=forward(p,heading,step);
    if (clear(world,target,heading)) {
      p=target;
      travel+=step;
    } else {
      blocked=true;
      speed=0;
    }
  }
  return {point:p,yaw:heading,speed,travel,blocked};
}
