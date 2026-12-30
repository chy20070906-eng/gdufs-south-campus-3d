"""Room envelopes, floor assignments and inventory checks. No Blender required."""
from collections import Counter
from itertools import combinations
import json
from math import isclose
from pathlib import Path

from check import edges, inside, ROOT
from floorplan import rect
from studies import LABS, MEDIA
from artplan import ROOMS as ART_ROOMS


def outline(frame, margin):
    return rect(frame, 0, frame["depth"]/2, frame["width"]+2*margin,
                frame["depth"]+2*margin)


def separated(a, b):
    # Separating-axis theorem for two convex polygons or a rectangle and an edge.
    for poly in a, b:
        for (x,y),(u,v) in edges(poly):
            def projection(ring):
                return [p*(v-y)-q*(u-x) for p,q in ring]
            p, q = projection(a), projection(b)
            if max(p) < min(q) or max(q) < min(p):
                return True
    return False


def verify():
    features={f["id"]:f for f in json.loads((ROOT/"data/campus.json").read_text())["features"]}
    walks=json.loads((ROOT/"data/walk.json").read_text())
    problems=set()
    seen={}
    total=0
    for plan in walks["storeys"]:
        key=plan["id"]
        f=features[key]
        courts=f["holes"]+[v["ring"] for v in walks["inferredCourts"] if v["id"]==key]
        permanent=plan["cores"]+plan["lifts"]+plan["wells"]
        for n in range(1,plan["count"]+1):
            terrace=plan.get("terrace")
            outer=terrace["upper"] if terrace and n>terrace["low"] else f["outer"]
            boundary=list(edges(outer))
            for hole in courts:
                boundary.extend(edges(hole))
            rooms=[r for r in plan["rooms"] if r["first"]<=n<=r["last"]]
            total+=len(rooms)
            for o in rooms:
                mark=o["key"]
                use=o["uses"][n-o["first"]]
                assert use["level"]==n,mark
                code=use.get("code")
                if code:
                    index=(key,code)
                    assert index not in seen and int(code[1])==n,index
                    if key=="art":
                        title,style,ref,other=ART_ROOMS[code]
                        expected=dict(code=code,art=style,title=code+" · "+title,ref="arts"+str(ref))
                    else:
                        expected=(MEDIA if key=="teaching" else LABS)[code]
                    assert all(use[k]==v for k,v in expected.items()),index
                    if use.get("area"):
                        assert isclose(o["depth"]*o["width"],use["area"],abs_tol=.001),index
                    seen[index]=use
                ring=outline(o,.13)
                if (not inside(*ring[0],boundary) or
                        any(not separated(ring,[a,b]) for a,b in boundary)):
                    problems.add(mark+" outside wall or in a court")
                for other in permanent:
                    if not other.get("first",1)<=n<=other.get("last",plan["count"]):
                        continue
                    if not separated(ring,outline(other,.1)):
                        problems.add(mark+" overlaps "+other.get("key","atrium"))
            for a,b in combinations(rooms,2):
                if not separated(outline(a,.10),outline(b,.10)):
                    problems.add(a["key"]+" crosses "+b["key"])
    assert Counter(k for k,code in seen)=={"lab":63,"teaching":65,"art":11},len(seen)
    labs=[use for (k,code),use in seen.items() if k=="lab"]
    assert Counter(e["level"] for e in labs)=={2:15,3:19,4:20,5:9}
    assert sum(e["area"] for e in labs)==7999
    assert [e["code"] for e in labs if e["capacity"] is None]==["A304-1"]
    if problems:
        raise ValueError("\n"+"\n".join(sorted(problems)))
    print(f"{total} room envelopes and {len(seen)} indexed teaching and laboratory records verified.")


if __name__=="__main__":
    verify()
