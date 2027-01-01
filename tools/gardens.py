"""Walkable OSM voids. Inferred ground connections and original planting studies.

D's lawn, stone, trees, hedges and light paving border are based on the school
news 943133 photo. The other four garden layouts are wholly illustrative.
No invented portals are added to the source footprint or to the upper storeys.
"""
import math
import random
from geometry import FEATURES, Mesh, TAU, Z, collider, entrance, inside, loop, normal
from architecture import Face
from landmarks import frame, rectangle
from grounds import xy

# Bearing follows the clockwise perimeter of each OSM hole. For the two Boxue
# halls, project the entrance along the axis to the opposite courtyard wall.
# The three lab holes have no evidenced correspondence with lab unit letters.
PORTALS = [
    ("B", 0, 1, "博学楼 B 座内院"),
    ("D", 0, 0, "博学楼 D 座中庭"),
    ("lab", 0, 0, "崇实楼北庭"),
    ("lab", 2, 0, "崇实楼中庭"),
    ("lab", 1, 0, "崇实楼南庭"),
]


def plan():
    routes=[]
    for key,index,edge,label in PORTALS:
        ring=loop(FEATURES[key]["holes"][index])
        a,b=ring[edge],ring[(edge+1)%len(ring)]
        u=(b-a).normalized()
        out=normal(u)
        center=(a+b)*.5
        if key!="lab":
            c,_=entrance(key)
            center+=u*(c-center).dot(u)
        assert inside(center+out,ring) and min((center-p).length for p in (a,b))>4
        route={"id":key,"ring":index,"title":label,"width":4.6,
               "key":f"garden-{key}{index}",
               "inner":{"edge":edge,"center":xy(center),"out":xy(out)},
               "placeholder":"内院轮廓来自 OSM。首层开口、通行、绿化、铺装和设施均为推定占位。",
               "beds":[],"blocks":[],"planting":[]}
        if key=="D":
            route["source"]="https://news.gdufs.edu.cn/info/1002/943133.htm"
        routes.append(route)
    return routes


def threshold(m,r):
    inner=r["inner"]
    c,out=loop([inner["center"],inner["out"]])
    f=frame(m,c,out)
    w=r["width"]
    # Reveal, end grain and a discrete shallow drip rail on the garden side.
    for s in (-1,1):
        x=(w*.5+.28)*s
        f.box(x,0,.076,.595,.595,.33,"Seam")
        f.box(x,0,.406,.62,.62,.054,"Stone")
        f.box(x-s*.278,0,.083,.031,.49,3.41,"Steel")
        f.box(x-s*.20,.283,.46,.071,.054,2.99,"Aluminium")
        f.box(x,.41,3.19,.136,1.17,.18,"Steel")
        f.box(x,.58,3.37,.105,1.51,.073,"Steel")
    f.box(0,.68,3.452,w+1.37,1.42,.113,"Cap")
    f.box(0,1.38,3.416,w+1.39,.061,.162,"Aluminium")
    f.box(0,0,.068,w,.56,.014,"Satin metal")
    for i in range(3):
        f.box(0,.115*(i-1),.082,w,.016,.003,"Graphite")
    f.box(0,-.35,3.36,1.5,.20,.063,"Lamp")


def rock(f,x,d,scale,rng):
    # An irregular low garden stone, independently modelled. Never use an
    # extruded paver as the collision radius of this asymmetrical shape.
    verts=[]
    n=9
    layers=[(-.12,.91),(.31,1),(.76,.78),(.98,.37)]
    for j,(height,r) in enumerate(layers):
        for i in range(n):
            phi=(i+.19*j)*TAU/n
            a=scale*r*rng.uniform(.83,1.14)
            verts.append(f.at(x+a*math.cos(phi)+.14*height,
                              d+a*.72*math.sin(phi),scale*(height+rng.uniform(-.09,.07))))
    for j in range(len(layers)-1):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            # (u,v) is a left-handed frame.
            faces=[(0,2,1),(1,2,3)]
            f.m.add([verts[k] for k in (a,b,a+n,b+n)],faces,
                    rng.choice(("Stone","Satin metal","Seam")) if j else "Arch")
    f.m.add(verts[-n:], [tuple(reversed(range(n)))], "Cap")
    collider(f.at(x,d),scale*1.04,"庭石")


def bed(f,r,x,d,w,depth,trees,hedges,rng):
    corners=rectangle(f,x,d,w,depth)
    ring=loop(FEATURES[r["id"]]["holes"][r["ring"]])
    assert all(inside(p,ring) for p in loop(corners)),r["title"]
    r["beds"].append(corners)
    f.box(x,d,.055,w,depth,.027,"Grass")
    for s in (-1,1):
        f.box(x+s*(w/2-.072),d,.059,.144,depth,.054,"Stone")
        f.box(x,d+s*(depth/2-.072),.059,w-.29,.144,.054,"Cap")
    for a,b,t in trees:
        p=f.at(x+a,d+b)
        r["planting"].append({"point":xy(p),"radius":t})
        f.column(x+a,d+b,.082,.74,.008,"Soil",12)
    for a,b,length in hedges:
        h=round(length/.81)
        x0,d0=x+a,d+b
        f.box(x0,d0,.081,length,.81,.39,"Shrub")
        for i in range(h):
            dx=((i+.5)/h-.5)*length
            f.box(x0+dx,d0,.467,length/h+.009,.816,rng.uniform(.16,.23),"Boxwood")
        r["blocks"].append(rectangle(f,x0,d0,length,.82))


def band(m,a,b,w,level):
    f=Face(m,a,b)
    f.box(0,0,.054,f.w,w,.009+level,"Brick paver")
    for s in (-1,1):
        f.box(0,s*(w*.5-.17),.063+level,f.w,.174,.002,"Coursing")
        f.box(0,s*(w*.5-.31),.063+level,f.w,.043,.002,"Dark paving")


def create(group,feature,rings,r):
    m=Mesh()
    ring=rings[r["ring"]+1]
    # All paving is clipped to the void. No wall overlay inside classrooms.
    m.prism([list(reversed(ring))],.006,.059,"Court","Brick plaza")
    inner=r["inner"]
    c,out=loop([inner["center"],inner["out"]])
    f=frame(m,c,out)
    threshold(m,r)
    rng=random.Random(6742+r["ring"])
    if r["id"]=="D":
        band(m,c,f.at(0,26.4),3.72,.003)
        band(m,f.at(-8.37,12.21),f.at(36.4,12.21),3.6,0)
        # Light edge stripe, short grass, low clipped hedges and shade trees.
        bed(f,r,12,6,18.8,7.5, [(-5,-.6,3.8),(4,1,3.43)],[(0,2.84,16.5)],rng)
        bed(f,r,29.3,6,9.7,7.5, [(1,0,3.69)],[(-.2,2.8,7.1)],rng)
        bed(f,r,18.4,19.58,31.45,9.7, [(-9,1,4.5),(0,.91,3.8),(10,.3,4.3)],
            [(-7,-3.81,13.87),(8,-3.81,13.7)],rng)
        bed(f,r,-4.88,19.42,4.53,9.66, [(0,0,3.12)],[],rng)
        rock(f,4.55,7.94,.98,rng)
        rock(f,5.61,7.74,.48,rng)
        point,aim=f.at(.12,10.88),f.at(16.84,13.2)
    elif r["id"]=="B":
        band(m,c,f.at(0,25.95),3.9,.003)
        band(m,f.at(-17.11,13.26),f.at(17.28,13.26),3.32,0)
        for s in (-1,1):
            for d in (6.76,19.78):
                bed(f,r,9.14*s,d,12.81,8.55, [(-3,1,3.51),(3.4,-.4,3.29)],
                    [(0,3.41 if d<12 else -3.41,10.4)],rng)
        point,aim=f.at(0,7.3),f.at(-3.7,22.6)
    else:
        # The narrow end looks towards the glazed laboratory gallery. Keep
        # the diagonal mouth and the long strip between both beds clear.
        edge=Face(m,ring[3],ring[0])
        depth=(ring[2]-ring[3]).dot(edge.v)
        end=edge.at(-edge.w/2+1.16,depth/2)
        start=edge.at(edge.w/2+8.68,depth/2)
        band(m,start,end,3.71,0)
        band(m,c,f.at(0,7),3.51,.003)
        width=edge.w-7.61
        for s in (-1,1):
            trees=[(w*width,0,rng.uniform(3.14,4.21)) for w in (-.335,0,.335)]
            bed(edge,r,0,depth/2+s*5.99,width,6.81,trees,
                [(-width*.248,-s*2.51,width*.43),(width*.248,-s*2.51,width*.43)],rng)
        point,aim=edge.at(edge.w/2-3.75,depth*.51),end
    r["point"],r["aim"]=xy(point),xy(aim)
    assert inside(point,ring) and inside(aim,ring)
    m.object(group,r["title"]+"地坪与绿化",feature,r["placeholder"])
