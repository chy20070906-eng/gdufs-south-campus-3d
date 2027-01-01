"""Verify stair treads and headroom against the exported GLB, not just the plan.

Cast vertical probes through the actual triangle soup along the walking lines,
including the half-floor turn, level change and both sides of each room door.
"""
from collections import defaultdict
import json
from math import floor

from check import ROOT, read_glb, triangles
from floorplan import at


def probes(plan):
    pitch=plan["pitch"]
    if plan.get("foyer"):
        foyer=plan["foyer"]
        z=plan["base"]+.08
        for p in foyer["points"]:
            yield p["key"],1,*p["spot"],z
        for x in (-1.41,0,1.41):
            for j in range(31):
                yield "门厅中轴",1,*at(foyer,x,.479+.309*j),z
        for x in (-4.8,-1.54,0,1.54,4.8):
            for t in (3.175,5.177,7.079,9.105):
                point=at(foyer,x,t)
                yield "两层挑空",1,*point,z
                for n in range(3,plan["count"]+1):
                    yield "门厅上层",n,*point,z+pitch*(n-1)
    gallery=plan.get("gallery")
    if gallery:
        for c in gallery["stairs"]:
            steps=c["steps"]
            run=(c["run"]-c["rest"])/steps
            for n in range(c["low"],c["high"]):
                z=plan["base"]+.08+(n-1)*pitch
                for s in (-.53,0,.53):
                    for i in range(steps):
                        t=(i+.5)*run+(c["rest"] if i>=steps/2 else 0)
                        yield c["key"],n,*at(c,s,t),z+pitch*(i+1)/steps
                    if c["rest"]:
                        yield c["key"],n,*at(c,s,c["run"]/2),z+pitch*.5
                    if n>1:
                        yield c["key"],n,*at(c,s,-1.087),z
                    yield c["key"],n+1,*at(c,s,c["run"]+1.087),z+pitch
        for f in gallery["floors"]:
            n=f["n"]
            z=plan["base"]+.08+(n-1)*pitch
            for i in range(92):
                yield "外廊",n,*at(gallery["frame"],1.19,123.36+.246*i),z
            for i in range(19):
                yield "进楼开口",n,*at(gallery["frame"],1.19-.21*i,139.536),z
            if n==2:
                for i in range(118):
                    yield "外平台",n,*at(gallery["frame"],6.318,105.68+.245*i),z
    for n in range(1,plan["count"]+1):
        low=plan["base"]+.08+(n-1)*pitch
        for o in plan["rooms"]:
            if not o["first"]<=n<=o["last"]:
                continue
            for x in (-.36,.36):
                for depth in (-.7,0,.7):
                    yield o["key"],n,*at(o,o["door"]+x,depth),low
        if n==plan["count"]:
            break
        for c in plan["cores"]:
            steps=c["steps"]
            h=pitch/2/steps
            for sign in (-1,1):
                for offset in (-.37,0,.37):
                    x=sign*c["width"]/4+offset
                    z=low+(pitch if sign>0 else 0)
                    yield c["key"],n,*at(c,x,-.31),z
                    for i in range(steps):
                        t=c["run"]*(i+.5)/steps
                        yield c["key"],n,*at(c,x,t),z-sign*h*(i+(sign<0))
            for i in range(-5,6):
                yield c["key"],n,*at(c,i*c["width"]/16,
                                      c["run"]+c["landing"]*.5),low+pitch/2


def verify():
    walk=json.loads((ROOT/"data/walk.json").read_text(encoding="utf8"))
    samples=[p for plan in walk["storeys"] for p in probes(plan)]
    # Check across all physical inner archways. The lobby floor is at .08
    # and the outdoor pavers start at .059 with a flush threshold between.
    for r in walk["gardens"]+walk["arcades"]:
        door=r["inner"]
        x,y=door["center"]
        u,v=door["out"]
        for side in (-1.37,0,1.37):
            for i in range(-12,13):
                t=i*.12
                samples.append((r.get("title",r.get("side")),1,
                                x+t*u-side*v,y+t*v+side*u,
                                .08 if t<-.25 else .067))
    # Spatially index the probes, not the triangles. A long slab or beam can
    # cover multiple floors or a whole courtyard without being subdivided.
    buckets=defaultdict(list)
    step=2
    ground=set()
    failures=set()
    doc,buf=read_glb()
    for i,(_,_,x,y,z) in enumerate(samples):
        buckets[(floor(x/step),floor(y/step))].append((i,x,y,z))
    for node in doc["nodes"]:
        name=node["name"]
        for (a,b,h),(c,d,j),(e,f,k) in triangles(doc,buf,node):
            den=(c-a)*(f-b)-(d-b)*(e-a)
            if abs(den)<1e-9 or max(h,j,k)<.045:
                continue
            u,v=floor(min(a,c,e)/step),floor(min(b,d,f)/step)
            for sx in range(u,floor(max(a,c,e)/step)+1):
                for sy in range(v,floor(max(b,d,f)/step)+1):
                    for index,x,y,z in buckets.get((sx,sy),()):
                        s=((x-a)*(f-b)-(y-b)*(e-a))/den
                        if s< -1e-6 or s>1.000001:
                            continue
                        t=((c-a)*(y-b)-(d-b)*(x-a))/den
                        if t< -1e-6 or s+t>1.000001:
                            continue
                        clearance=h+s*(j-h)+t*(k-h)-z
                        if abs(clearance)<.021:
                            ground.add(index)
                        needed=6.93 if samples[index][0]=="两层挑空" else 2.0
                        if .08<clearance<needed:
                            failures.add((index,name,round(clearance,3)))
    for i in sorted(set(range(len(samples)))-ground):
        failures.add((i,"未找到踏面或地面",0))
    if failures:
        for i,name,value in sorted(failures)[:26]:
            print(samples[i],name,value)
        raise ValueError(f"{len(failures)} 处采样与导出几何不一致")
    print(f"GLB 核验通过，{len(samples)} 处踏面、平台和门口有连续支撑，净高均不低于 2 米。")


if __name__=="__main__":
    verify()
