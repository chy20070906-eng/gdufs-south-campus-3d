"""Plazas and the three pedestrian crossings of Yuxin Lake.

Only the presence of the bridges and the visible stone arch vocabulary come
from the school references. All geometry is authored here from the OSM rings,
with guessed spans and alignment. No map pixels or georeferencing imported.
"""
import math


from geometry import FEATURES, Mesh, area, edges, loop, normal, entrance, collider
from architecture import Face

WIDTH=5.8
# Modelling assumptions, also stored in walk.json. The sign of the tangent
# shifts the southern approach back towards the lab instead of beyond its end.
CROSSINGS = (("E",68,0),("F",53,0),("G",33,-13))
TILE_LEVEL=.032


def xy(p):
    return [round(p.x,6),round(p.y,6)]


def crossing_axis(edge, shift):
    teaching=loop(FEATURES["teaching"]["outer"])
    lake=loop(FEATURES["lake"]["outer"])
    a,b=loop(FEATURES["lab"]["outer"])[9:11]
    u=(b-a).normalized()
    v=-normal(u)
    start=(teaching[edge]+teaching[edge+1])*.5 + u*shift
    length=(a-start).dot(v)
    hits=[]
    # Cover the entire bank on both sides, including the player radius.
    for offset in (0, -WIDTH/2-1, WIDTH/2+1):
        anchor=start+u*offset
        intersections=[]
        for p,q in edges(lake):
            x,y=(p-anchor).dot(u),(q-anchor).dot(u)
            if (x>0)!=(y>0):
                t=(p.lerp(q,x/(x-y))-anchor).dot(v)
                if 0<t<length:
                    intersections.append(t)
        if len(intersections)!=2:
            raise ValueError(f"Expected two banks opposite edge {edge}, found {intersections}")
        hits.extend(intersections)
    lo,hi=min(hits)-3.4,max(hits)+3.4
    return start,start+v*lo,start+v*hi,start+length*v


def arch_bridge(m,a,b):
    """Five openings with lighter voussoirs, curb, rails and lantern posts."""
    f=Face(m,a,b)
    n=f.w
    width=WIDTH
    rise=min(3.82,n*.087)
    def top(t):
        return .07 + 4*rise*t*(1-t)
    def point(t,d,z):
        return f.at((t-.5)*n,d,z)
    def quad(p,q,r,s,mat):
        m.add([p,q,r,s],[(0,1,2,3)],mat)
    def span(t,u,l,r,mat,depth):
        lo,hi=top(t),top(u)
        # Surface and soffit run continuously between the two stone parapets.
        for side in (-1,1):
            d=side*width/2
            pts=[point(t,d,l),point(u,d,r),point(u,d,hi-.10),point(t,d,lo-.10)]
            quad(*(pts if side>0 else pts[::-1]),mat)
        h=width/2
        quad(point(t,-h,l),point(u,-h,r),point(u,h,r),point(t,h,l),"Arch")
        quad(point(t,h,lo),point(u,h,hi),point(u,-h,hi),point(t,-h,lo),"Cap")
        for side in (-1,1):
            d=side*(h+.011)
            pts=[point(t,d,lo-.23),point(u,d,hi-.23),point(u,d,hi),point(t,d,lo)]
            quad(*(pts if side>0 else pts[::-1]),"Stone")
            if depth:
                d+=side*.025
                pts=[point(t,d,l),point(u,d,r),point(u,d,r+.19),point(t,d,l+.19)]
                quad(*(pts if side>0 else pts[::-1]),"Cap")
    # Small graded ramps over the bank, then five genuine through-arches.
    stations=[.085,.235,.405,.595,.765,.915]
    for t,u in ((0,stations[0]),(stations[-1],1)):
        for j in range(5):
            span(t+(u-t)*j/5,t+(u-t)*(j+1)/5,.02,.02,"Stone",False)
    for t,u in zip(stations,stations[1:]):
        left,right=t+.009,u-.009
        span(t,left,.02,.02,"Stone",False)
        span(right,u,.02,.02,"Stone",False)
        def soffit(k):
            return .02+(top(k)-.62)*math.sqrt(max(0,1-(2*(k-left)/(right-left)-1)**2))
        for j in range(16):
            s=left+(right-left)*j/16
            e=left+(right-left)*(j+1)/16
            span(s,e,soffit(s),soffit(e),"Stone",True)
    # The guardrails are collision boundaries. End details stay on dry land.
    count=math.ceil(n/2.05)
    for sign in (-1,1):
        d=sign*(width/2-.13)
        for j in range(count+1):
            t=j/count
            x=(t-.5)*n
            z=top(t)
            f.box(x,d,z-.06,.245,.255,1.20,"Cap")
            f.box(x,d,z+1.12,.31,.31,.115,"Stone")
            if j in (0,count) or j%4==0:
                f.column(x,d,z+1.23,.088,.14,"Graphite",8)
                f.column(x,d,z+1.36,.127,.165,"Steel",6)
                f.column(x,d,z+1.52,.155,.063,"Graphite",6)
                f.column(x,d,z+1.57,.047,.085,"Graphite",6)
            if j==count:
                continue
            dz=top((j+1)/count)-z
            for h,depth,thick in ((.095,.32,.20),(.61,.13,.10),(1.02,.165,.13)):
                f.angle(x,d,z+h,n/count,dz,depth,thick,"Cap")
            for s in (1,2):
                f.box(x+n*s/(3*count),d,z+dz*s/3+.13,.122,.151,.91,"Cap")
    return rise


def crossings(group):
    bridges=[]
    f=FEATURES["lake"]
    for label,edge,shift in CROSSINGS:
        start,a,b,end=crossing_axis(edge,shift)
        m=Mesh()
        rise=arch_bridge(m,a,b)
        m.beam(start,a,WIDTH,.014,.054,"Path",.25)
        m.beam(end,b,WIDTH,.014,.054,"Path",.25)
        m.object(group,label+" 侧石拱桥",f,
                 "校方平面图显示三处过湖通道，实景可见五孔拱桥。桥位、桥形、坡度与尺寸均为推定占位。")
        bridges.append({"side":label, "a":xy(a), "b":xy(b), "width":WIDTH,
                        "rise":round(rise,6), "approach":[xy(start),xy(end)]})
    return bridges


def plaza(group):
    """Guessed paving extents. Grade stays below every threshold/indoor floor."""
    m=Mesh()
    anchor,out=entrance("library")
    u=-normal(out)
    arcade=[anchor+u*t+out*d for t,d in
            [(-62,0),(62,0),(62,66),(49,99),(14,102),(-16,84),(-59,29)]]
    court=loop([(-57,-140),(55,-140),(55,-114),(46,-108),(54,-91),
                (54,-46),(45,-39),(-19,-39),(-41,-57),(-41,-103)])
    for p,mat in [(arcade,"Court"),(court,"Brick plaza")]:
        if area(p)<0:
            p.reverse()
        m.prism([p],.005,TILE_LEVEL,mat)
    for t in (-48,-24,0,24,48):
        depth=40 if t==-48 else (73 if t==-24 else 86)
        p=anchor+u*t
        m.strip(p,p+out*depth,2.2,.039,"Path")
        for sign in (-1,1):
            q=p+u*(1.37*sign)
            m.strip(q,q+out*depth,.24,.04,"Dark paving")
    for d,lo,hi in [(9,-57,59),(22,-57,59),(44,-45,60),(66,-25,58),(83,-11,51)]:
        m.strip(anchor+out*d+u*lo,anchor+out*d+u*hi,1.68,.042,"Path")
    for p,q in [((3,-139),(4,-41)),((-37,-65),(53,-66)),
                ((-15,-118),(51,-89)),((1,-62),(48,-109))]:
        a,b=loop([p,q])
        direction=normal((b-a).normalized())
        m.strip(a,b,2.28,.043,"Path")
        for sign in (-1,1):
            offset=direction*(1.33*sign)
            m.strip(a+offset,b+offset,.29,.044,"Dark paving")
    # Raised planters echo the brick court around the library and hall.
    # Their absolute positions and the flagpole location are estimates.
    for xy_pair in [(-99,186),(-86,185),(-53,143),(-36,176),(-38,197),(-51,210)]:
        p=loop([xy_pair])[0]
        planter=Face(m,p-u,p+u)
        planter.column(0,0,.03,1.35,.39,"Stone",8)
        planter.column(0,0,.42,1.40,.11,"Cap",8)
        planter.column(0,0,.53,1.20,.03,"Soil",8)
        collider(p,1.40,"树池")
    # A courtyard. The university flag-raising photos show a tall metal pole.
    p=loop([(8.0,-90.0)])[0]
    shaft=Face(m,p-u,p+u)
    shaft.column(0,0,.03,1.42,.18,"Stone",8)
    shaft.column(0,0,.21,1.19,.20,"Cap",8)
    shaft.column(0,0,.41,.34,.81,"Steel",12)
    shaft.column(0,0,1.22,.119,15.5,"Aluminium",12)
    shaft.column(0,0,16.72,.083,2.14,"Steel",10)
    shaft.column(0,0,18.86,.121,.21,"Copper",10)
    shaft.column(.21,0,1.22,.019,17.57,"Steel",6)
    collider(p,1.42,"旗杆基座")
    m.object(group,"广场铺装",{"id":"plazas","kind":"decor"},
             "语心广场、钟楼前庭铺装与旗杆，位置范围、图案和尺寸均为占位")
    return [[xy(p) for p in points] for points in [arcade,court]]


def entry_stairs(group,f,rings,spec):
    """A level landing and a short flight, fitted to the illustrative doorway."""
    m=Mesh()
    c,v=entrance(f["id"])
    u=-normal(v)
    w=spec["width"]
    n=spec["count"]
    rise=spec["rise"]
    landing=spec["landing"]
    run=spec["run"]
    q=Face(m,c-u*w/2,c+u*w/2)
    m.prism(rings,.003,rise+.006,"Stone")
    # Travertine floor and the adjoining upper landing share the same datum.
    q.box(0,landing/2,.005,w,landing,rise+.075,"Cap")
    for k in range(n):
        s=landing+(k+.5)*run/n
        z=rise*(1-k/n)
        q.box(0,s,.006,w,run/n+.001,z+.073,"Stone")
        q.box(0,s,z+.045,w+.014,run/n+.026,.035,"Cap")
        q.box(0,s+run/(2*n)-.048,z+.08,w,.036,.003,"Steel")
    for side in (-1,1):
        x=(w/2-.23)*side
        frame=Face(m,q.at(x,0),q.at(x,landing+run))
        half=frame.w/2
        frame.box(0,0,.03,frame.w,.30,.21,"Stone")
        frame.box(-run/2,0,rise+1.035,landing,.077,.09,"Steel")
        frame.angle(-half+landing,0,rise+1.035,run,-rise,.077,.092,"Steel")
        for j in range(3):
            h=.32+j*.224
            frame.box(-run/2,0,rise+h,landing,.04,.046,"Aluminium")
            frame.angle(-half+landing,0,rise+h,run,-rise,.044,.046,"Aluminium")
        for j in range(5):
            s=frame.w*j/4
            base=rise*min(1,(frame.w-s)/run)
            frame.column(s-half,0,.08,.055,base+.95,"Steel",8)
    m.object(group,"入口台阶",f,"公开照片可见入口台阶。标高、踏步数、落地位置及栏杆均为占位。")


def library_court():
    """Intersect three independently offset OSM walls. Dimensions are hypotheses.

    The university library guide and anniversary diagram show an internal void.
    This is intentionally absent from campus.json. No tracing or measurement of
    the floor plans was used to infer these vertices.
    """
    ring=loop(FEATURES["library"]["outer"])
    planes=[]
    for edge,depth in ((2,22.),(5,28.),(8,20.)):
        a,b=ring[edge:edge+2]
        n=-normal((b-a).normalized())
        planes.append((n.x,n.y,a.dot(n)+depth))
    points=[]
    for (a,b,c),(d,e,h) in edges(planes):
        det=a*e-b*d
        points.append([round((c*e-h*b)/det,2),round((a*h-d*c)/det,2)])
    if area(loop(points))>0:
        points.reverse()
    return {"id":"library","ring":points,"placeholder":"校方楼层索引可见三角形留空。位置、形状与开放程度为推定占位。"}
