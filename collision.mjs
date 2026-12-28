// All coordinates are [east, north] in metres, before the Three.js axis change.
const PLAYER = 0.36;
const WALL = PLAYER + 0.30; // includes the window ledges and facade trim
const HALF_DOOR = 4.8 / 2; // tools/build.py DOOR_WIDTH
const STEP = 0.16;
const CELL = 10;

function contains(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > y) !== (b[1] > y) &&
        x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) inside = !inside;
  }
  return inside;
}

function inArea(area, x, y) {
  return contains(area.outer, x, y) && !area.holes?.some(h => contains(h, x, y));
}

function closestT(s, x, y) {
  const t = ((x - s.x) * s.dx + (y - s.y) * s.dy) * s.invLengthSq;
  return Math.max(0, Math.min(1, t));
}

export function createCollision(features, walk, obstacles = []) {
  const buildings = features.filter(f => f.kind === 'building').map(f => {
    const extra=(walk.inferredCourts || []).filter(c=>c.id===f.id).map(c=>c.ring);
    return extra.length ? {...f,holes:[...(f.holes || []),...extra]} : f;
  });
  const doors = new Map(walk.doors.map(d => [d.id, { ...d, active: true }]));
  const trees = { active: true };
  const water = { active: true };
  const stairs = walk.doors.filter(d=>d.stairs).map(d=>({
    ...d,building:buildings.find(f=>f.id===d.id),
  }));
  const decks = (walk.bridges ?? []).map(({a:[x,y],b:[u,v],width,rise,side})=>{
    const length = Math.hypot(u-x,v-y);
    return {x,y,dx:(u-x)/length,dy:(v-y)/length,length,width,rise,side};
  });

  // Use the same parabola as tools/grounds.py. Only a marked deck can
  // override the water test. Walls, benches and parapets remain solid.
  function onBridge(x,y) {
    return decks.find(b=>{
      const s = (x-b.x)*b.dx+(y-b.y)*b.dy;
      return s>=0 && s<=b.length && Math.abs((x-b.x)*b.dy-(y-b.y)*b.dx)<b.width/2;
    });
  }
  function heightAt(x,y) {
    const b = onBridge(x,y);
    if (b) {
      const t = ((x-b.x)*b.dx+(y-b.y)*b.dy)/b.length;
      return 4*b.rise*t*(1-t);
    }
    // Smooth the camera across the treads. The solid landings, furnishings,
    // doors, and standing or seated eye are all raised by exactly the same rise.
    for (const {building,stairs:s,center:[a,c],out:[u,v]} of stairs) {
      if (inArea(building,x,y)) return s.rise;
      const side = (y-c)*u-(x-a)*v;
      const d = (x-a)*u+(y-c)*v;
      if (Math.abs(side)<s.width/2 && d>=-.01 && d<s.landing+s.run) {
        return s.rise*Math.min(1,(s.landing+s.run-d)/s.run);
      }
    }
    return 0;
  }

  // Index inflated edges in a uniform grid. A tree is a zero-length edge.
  const cells = new Map();
  function index(key, item, x0, y0, x1, y1) {
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) {
      for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) {
        const id = i + ',' + j;
        if (!cells.has(id)) cells.set(id, { edges: [], solids: [] });
        cells.get(id)[key].push(item);
      }
    }
  }

  function segment([x, y], [u, v], r, toggle) {
    const dx = u - x, dy = v - y;
    const invLengthSq = 1 / (dx * dx + dy * dy || 1);
    index('edges', { x, y, dx, dy, invLengthSq, r, toggle },
      Math.min(x, u) - r, Math.min(y, v) - r, Math.max(x, u) + r, Math.max(y, v) + r);
  }

  function wall(ring, radius, door, toggle, passages=[]) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const opening=passages.find(p=>p.edge===i);
      if (!opening && i !== door?.edge) return segment(a, b, radius, toggle);
      const [x, y] = (opening || door).center;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const t = (opening ? opening.width/2 : HALF_DOOR) / Math.hypot(dx, dy);
      const left = [x - dx * t, y - dy * t], right = [x + dx * t, y + dy * t];
      segment(a, left, radius);
      if (!opening) segment(left, right, radius, door);
      segment(right, b, radius);
    });
  }

  function solid(outer, radius, holes = [], toggle) {
    wall(outer, radius, null, toggle);
    for (const hole of holes) wall(hole, radius, null, toggle);
    const xs = outer.map(p => p[0]), ys = outer.map(p => p[1]);
    index('solids', { outer, holes, toggle }, Math.min(...xs), Math.min(...ys),
      Math.max(...xs), Math.max(...ys));
  }

  wall(walk.boundary, PLAYER);
  const courts=[];
  for (const building of buildings) {
    const passages=(walk.arcades || []).filter(r=>r.id===building.id);
    const outer=passages.map(r=>({...r.outer,width:r.width}));
    wall(building.outer, WALL, doors.get(building.id),null,outer);
    for (const [index,hole] of (building.holes ?? []).entries()) {
      const route=passages.find(r=>r.ring===index);
      if (!route) solid(hole, WALL);
      else {
        wall(hole,WALL,null,null,[{...route.inner,width:route.width}]);
        courts.push({hole,route});
      }
    }
  }
  for (const f of features) {
    if (f.kind === 'water') solid(f.outer, PLAYER + 0.47, f.holes, water);
  }
  for (const {x,y,dx,dy,length,width} of decks) {
    for (const side of [-1,1]) {
      const k=side*(width/2-.13);
      const a=x+k*dy, b=y-k*dx;
      segment([a,b],[a+dx*length,b+dy*length],PLAYER+.16);
    }
  }
  for (const {center:[x,y],out:[u,v],stairs:s} of stairs) {
    for (const k of [-1,1]) {
      const a=x-k*v*(s.width/2-.23), b=y+k*u*(s.width/2-.23);
      segment([a,b],[a+u*(s.landing+s.run),b+v*(s.landing+s.run)],PLAYER+.15);
    }
  }
  for (const footprint of obstacles) solid(footprint, PLAYER);
  for (const {ring} of walk.front?.blocks ?? []) solid(ring,PLAYER);
  if (walk.swing) solid(walk.swing.ring,PLAYER);
  for (const {center,radius} of walk.posts ?? []) segment(center,center,PLAYER+radius);
  const trunk=.35; // widest part of the trunk in timber()
  for (const tree of walk.trees) segment(tree, tree, PLAYER+trunk, trees);

  function cellAt(x, y) {
    return cells.get(Math.floor(x / CELL) + ',' + Math.floor(y / CELL));
  }

  function contact(x, y) {
    const cell = cellAt(x, y);
    if (!cell) return null;
    for (const s of cell.edges) {
      if (s.toggle && !s.toggle.active) continue;
      if (s.toggle===water && onBridge(x,y)) continue;
      const t = closestT(s, x, y);
      const a = x - s.x - t * s.dx, b = y - s.y - t * s.dy;
      if (a * a + b * b < s.r * s.r) return s;
    }
    return null;
  }

  function insideBuilding(x, y) {
    return buildings.find(f => inArea(f, x, y))?.id ?? null;
  }

  function courtyard(x,y) {
    return courts.find(({hole})=>contains(hole,x,y))?.route ?? null;
  }

  function canStand(x, y) {
    return contains(walk.boundary, x, y) && !contact(x, y) &&
      !cellAt(x, y)?.solids.some(s => inArea(s, x, y) && (s.toggle!==water || !onBridge(x,y)));
  }

  // Start on a walkable point. The caller defers closing a door or enabling
  // a hidden trunk if it overlaps the player.
  function move(x, y, dx, dy) {
    const steps = Math.ceil(Math.hypot(dx, dy) / STEP);
    if (!steps || !Number.isSafeInteger(steps) || !canStand(x, y)) return [x, y];
    dx /= steps;
    dy /= steps;
    // STEP < PLAYER, so from a valid point no step can skip a blocking edge.
    for (let i = 0; i < steps; i++) {
      let u = x + dx, v = y + dy;
      const oldX = x, oldY = y;
      for (let attempt = 0; attempt < 5; attempt++) {
        const s = contact(u, v);
        if (!s) {
          x = u;
          y = v;
          break;
        }
        // Keep the tangential motion. Project onto the supporting line at
        // the last safe point, including around rounded ends of a segment.
        const t = closestT(s, x, y);
        const nx = x - s.x - t * s.dx, ny = y - s.y - t * s.dy;
        const d = Math.hypot(nx, ny);
        const push = (s.r + 1e-7 - d - ((u - x) * nx + (v - y) * ny) / d) / d;
        u += nx * push;
        v += ny * push;
      }
      if (Math.abs(x - oldX) + Math.abs(y - oldY) < 1e-9) break;
    }
    return [x, y];
  }

  function setDoor(id, passable) {
    const door = doors.get(id);
    if (door) door.active = !passable;
  }

  function setTrees(enabled) {
    trees.active = enabled;
  }

  return { canStand, move, setDoor, setTrees, insideBuilding, courtyard, onBridge, heightAt };
}
