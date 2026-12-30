"""Plazas and the three pedestrian crossings of Yuxin Lake.

Only the presence of the bridges and the visible stone arch vocabulary come
from the school references. All geometry is authored here from the OSM rings,
with guessed spans and alignment. No map pixels or georeferencing imported.
"""
import math
import random

from geometry import ENTRY_SHIFT, FEATURES, TAU, Z, Mesh, area, edges, loop, normal, entrance, collider, inside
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
                # Slightly projecting individual arch stones. The joints
                # diverge towards the extrados, even at the springings.
                d+=side*.033
                run=(u-t)*n
                dz=r-l
                scale=.207/math.hypot(run,dz)
                v=Z*(run*scale)-f.u*(dz*scale)
                p=point(t,d,l)
                q=point(u,d,r)
                joint=(q-p).normalized()*.012
                pts=[p+joint,q-joint,q+v-joint*1.28,p+v+joint*1.28]
                quad(*(pts if side>0 else pts[::-1]),"Cap")
                back=f.v*side*.066
                for i,j in ((0,1),(2,3)):
                    edge=[pts[j],pts[i],pts[i]-back,pts[j]-back]
                    quad(*(edge if side>0 else edge[::-1]),"Stone")
    # Small graded ramps over the bank, then five genuine through-arches.
    stations=[.085,.235,.405,.595,.765,.915]
    for t,u in ((0,stations[0]),(stations[-1],1)):
        for j in range(5):
            span(t+(u-t)*j/5,t+(u-t)*(j+1)/5,.02,.02,"Stone",False)
    for t,u in zip(stations,stations[1:]):
        left,right=t+.009,u-.009
        span(t,left,.02,.02,"Stone",False)
        span(right,u,.02,.02,"Stone",False)
        # Keep a vertex at the exact centre of the walkway's parabolic
        # crest. The navigation profile and the GLB share that point.
        segments=24
        def soffit(j):
            theta=j*math.pi/segments
            k=left+(right-left)*(.5-.5*math.cos(theta))
            return k,.02+(top(k)-.62)*math.sin(theta)
        for j in range(segments):
            s,z=soffit(j)
            e,h=soffit(j+1)
            span(s,e,z,h,"Stone",True)
    # A pale projecting drip ledge and paired horizontal rail members are
    # visible above the arch spandrels in the school lake photograph.
    # The guardrails are collision boundaries. End details stay on dry land.
    count=math.ceil(n/2.05)
    for sign in (-1,1):
        d=sign*(width/2-.13)
        for j in range(count+1):
            t=j/count
            x=(t-.5)*n
            z=top(t)
            f.box(x,d,z-.06,.245,.255,1.20,"Cap")
            f.box(x,d,z+.127,.289,.309,.191,"Stone")
            f.box(x,d,z+1.062,.28,.293,.063,"Cap")
            f.box(x,d,z+1.12,.31,.31,.115,"Stone")
            if j in (0,count) or j%3==0:
                f.column(x,d,z+1.23,.096,.062,"Graphite",8)
                f.column(x,d,z+1.29,.103,.185,"Lamp",6)
                f.column(x,d,z+1.475,.149,.065,"Graphite",6)
                f.column(x,d,z+1.54,.041,.061,"Graphite",6)
                for k in (-1,1):
                    f.box(x+k*.097,d,z+1.29,.022,.10,.19,"Graphite")
            if j==count:
                continue
            dz=top((j+1)/count)-z
            f.angle(x,d+sign*.158,z-.134,n/count,dz,.295,.157,"Cap")
            f.angle(x,d+sign*.163,z-.221,n/count,dz,.246,.045,"Arch")
            for h,depth,thick in ((.095,.32,.20),(.61,.13,.10),(1.02,.165,.13)):
                f.angle(x,d,z+h,n/count,dz,depth,thick,"Cap")
            for s in (1,2):
                y=z+dz*s/3
                f.box(x+n*s/(3*count),d,y+.13,.122,.151,.91,"Cap")
                f.box(x+n*s/(3*count),d,y+.79,.161,.177,.183,"Stone")
    return rise


def bridge_flowers(m,a,b,rise,side):
    """Small original sprays on the outside of the stone parapets.

    The album shows flowering vines on a bridge. Which span, how many
    planters and the seasonal distribution are illustrative.
    """
    f=Face(m,a,b)
    rng=random.Random(133+ord(side))
    for sign in (-1,1):
        for t in ([.15,.27,.57,.73,.895] if side=="F" else [.24,.71] if side=="E" else []):
            x=(t-.5)*f.w
            z=.07+4*rise*t*(1-t)
            d=sign*(WIDTH/2+.13)
            f.box(x,d,z+.50,1.33,.43,.29,"Brick")
            f.box(x,d,z+.78,1.42,.49,.075,"Burnt sienna")
            for j in range(11):
                dx=rng.uniform(-1.15,1.15)
                dz=rng.uniform(.27,1.19) if side=="F" else rng.uniform(.19,.55)
                f.angle(x,d,z+.84,dx,dz,.033,.031,"Bark")
                for k in range(7):
                    fraction=(k+1)/7
                    origin=f.at(x+dx*fraction,d+rng.uniform(-.20,.20),z+.84+dz*fraction)
                    for r in range(3):
                        theta=r*TAU/3+k*2.40
                        vec=f.u*math.cos(theta)+f.v*math.sin(theta)
                        edge=normal(vec)*rng.uniform(.049,.086)
                        tip=vec*rng.uniform(.15,.29)+Z*rng.uniform(-.09,.18)
                        ridge=origin+tip*.53+Z*.029
                        color=rng.choice(("Bloom","Pink","Bloom")) if k>3 else rng.choice(("Shrub","Grass"))
                        points=[origin,ridge+edge,origin+tip,ridge-edge,ridge+Z*.023]
                        m.add(points,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],color)


def crossings(group):
    bridges=[]
    f=FEATURES["lake"]
    for label,edge,shift in CROSSINGS:
        start,a,b,end=crossing_axis(edge,shift)
        m=Mesh()
        rise=arch_bridge(m,a,b)
        bridge_flowers(m,a,b,rise,label)
        m.beam(start,a,WIDTH,.014,.054,"Path",.25)
        if shift:
            # The G bridge lies off axis. Connect to the centre of the
            # pilotis bay across the dry apron, leaving both rails untouched.
            ring=loop(FEATURES["teaching"]["outer"])
            centre=(ring[edge]+ring[edge+1])*.5
            vector=normal((ring[edge+1]-ring[edge]).normalized())
            bend=centre+vector*7.1
            m.beam(centre,bend,WIDTH,.012,.057,"Path",.4)
            m.beam(bend,a,WIDTH,.014,.052,"Path",.42)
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
    anchor-=u*ENTRY_SHIFT["library"]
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
    # Raised planters echo the brick court around the library and hall.
    # Their absolute positions and the flagpole location are estimates.
    for xy_pair in [(-99,186),(-86,185),(-53,143),(-36,176),(-38,197),(-51,210)]:
        p=loop([xy_pair])[0]
        planter=Face(m,p-u,p+u)
        planter.column(0,0,.03,1.35,.39,"Stone",8)
        planter.column(0,0,.42,1.40,.11,"Cap",8)
        planter.column(0,0,.53,1.20,.03,"Soil",8)
        collider(p,1.40,"树池")
    m.object(group,"广场铺装",{"id":"plazas","kind":"decor"},
             "语心广场、钟楼前庭铺装，位置范围、图案和尺寸均为占位")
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
        if f["id"]=="hall":
            # Low planters divide the entrance flight into three paths.
            for sign in (-1,1):
                x=3.48*sign
                q.box(x,s,z-.06,.79,run/n+.007,.39,"Stone")
                q.box(x,s,z+.33,.842,run/n+.013,.061,"Cap")
                q.box(x,s,z+.39,.72,run/n,.09,"Soil")
                q.box(x,s,z+.48,.679,run/n,.19+.081*math.sin(k*3),"Jade")
                if k>4:
                    for j in (-1,0,1):
                        q.box(x+j*.221,s,z+.68,.202,.4,.107,"Petal")
                collider(q.at(x,s),.42,"凤鸣会堂 · 台阶花池")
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


def front_axis(group):
    """Interpret the view from the main gate looking towards the library.

    Anchor to the OSM carriageways. All offsets, heights and numbers of trees
    are hypotheses. No coordinates were read from school maps or photographs.
    """
    east=loop(FEATURES["r1389981430"]["outer"])
    west=loop(FEATURES["r1389981431"]["outer"])
    outward=((east[-1]-east[-2])+(west[0]-west[1])).normalized()
    across=-normal(outward)
    origin=(east[-1]+west[0])*.5
    centre=origin-outward*11.9
    wall=Mesh()
    f=Face(wall,centre-across*6,centre+across*6)
    data={"center":xy(centre),"out":xy(outward),"blocks":[],"paths":[],
          "placeholder":"正门校名墙与临路铺装参照校方实景。以两条 OSM 校道定位，具体位置、尺寸、树木和灯位为推定占位。"}
    def rectangle(frame,x,d,w,depth):
        return [xy(frame.at(x+u*w*.5,d+v*depth*.5)) for u,v in ((-1,1),(1,1),(1,-1),(-1,-1))]
    def footprint(frame,kind,x,d,w,depth):
        data["blocks"].append({"kind":kind,"ring":rectangle(frame,x,d,w,depth)})
    # Eight individual red granite panels over the continuous English plinth.
    # Neutral system lettering is drawn by the web client, never traced.
    f.box(0,0,.04,11.59,1.16,.16,"Burnt sienna")
    f.box(0,0,.20,11.53,1.01,.49,"Gate stone")
    f.box(0,0,.69,11.55,1.04,.045,"Recess")
    for i in range(8):
        x=(i-3.5)*1.439
        f.box(x,0,.735,1.41,1.12,1.26,"Gate stone")
        f.box(x,0,1.995,1.39,1.10,.023,"Granite")
    footprint(f,"校名墙",0,0,11.59,1.16)
    f.box(0,.57,.012,12.33,4.73,.11,"Grass")
    for x in (-5.58,-3.26,-.92,1.35,3.81,5.41):
        f.box(x,1.57,.12,.28,.34,.12,"Graphite")
        f.box(x,1.59,.24,.24,.22,.19,"Rail")
        f.box(x,1.59,.43,.21,.20,.025,"Lamp")
    for x in (-4.52,-1.97,.18,2.55,4.82):
        f.column(x,2.14,.11,.46,.11,"Tile")
        f.column(x,2.14,.22,.43,.035,"Soil")
        for j in range(10):
            a=j*2.4
            r=.38*math.sqrt((j+1)/10)
            xx=x+r*math.cos(a)
            dd=2.14+r*math.sin(a)
            top=.256+.058*(1-r)+.015*math.sin(a)
            f.column(xx,dd,.25,.13,top-.21,"Shrub",5)
            f.column(xx,dd,top+.037,.092,.054,"Petal" if j%4 else "Coral",5)
        collider(f.at(x,2.14),.46,"门前花钵")
    # The grass median tapers towards the fork in front of the library.
    f.box(0,-30.1,.008,9.22,57.1,.07,"Grass")
    for sign in (-1,1):
        f.box(sign*4.6,-30.1,.05,.24,57.1,.16,"Cap")
        for d in (-15,-28,-61):
            s=sign*15.5
            f.column(s,d,.08,.17,.71,"Graphite")
            f.column(s,d,.77,.084,6.38,"Steel")
            f.column(s,d,7.14,.15,.13,"Rail")
            for q in (-1,1):
                f.angle(s,d,6.98,q*1.24,.51,.115,.115,"Steel")
                f.box(s+q*1.27,d,7.40,.87,.36,.149,"Steel")
                f.box(s+q*1.27,d,7.37,.77,.33,.031,"Lamp")
            collider(f.at(s,d),.18,"校道路灯")
    wall.object(group,"校名墙与绿化带",{"id":"plazas","kind":"decor"},data["placeholder"])

    entrance_art,_=entrance("art")
    entrance_hall,_=entrance("b8")
    road=Mesh()
    # Red pavers, square stone tree seats and braced, pruned trunks are visible
    # in the school's photograph of this particular approach to the library.
    for sign,start,end in ((-1,east[-1],east[-2]),(1,west[0],west[1])):
        frame=Face(road,end,start)
        x=frame.w/2-4
        frame.box(0,sign*6.35,.032,frame.w-1,4.58,.063,"Rose paving")
        frame.box(0,sign*4.06,.042,frame.w-1,.17,.121,"Cap")
        frame.box(0,sign*8.73,.02,frame.w-1,.18,.094,"Cap")
        frame.box(0,sign*3.76,.123,frame.w-1,.12,.008,"Road gold")
        data["paths"].append(rectangle(frame,0,sign*6.35,frame.w-1,4.58))
        for j in range(9):
            # Keep the first raised seat out of the intersecting road.
            t=x-j*8.28-(2.9 if j==0 else 0)
            d=sign*5.47
            point=frame.at(t,d)
            if min((point-entrance_point).length for entrance_point in
                   [entrance_art,entrance_hall]) < 11:
                continue
            frame.box(t,d,.06,1.86,1.86,.39,"Seam")
            frame.box(t,d,.45,1.96,1.96,.07,"Cap")
            frame.box(t,d,.52,1.46,1.46,.06,"Soil")
            footprint(frame,"方形树池",t,d,1.96,1.96)
            trunk=Face(road,point-across,point+across)
            trunk.column(0,0,.57,.212,2.76,"Bark",8)
            trunk.column(0,0,1.68,.223,.14,"Shrub",8)
            for k in range(5):
                axis=across*math.cos(TAU*k/5)+outward*math.sin(TAU*k/5)
                twig=Face(road,point-axis,point+axis)
                height=.66+.18*((k+j)%3)
                twig.angle(0,0,2.84,.43,height,.18,.168,"Bark")
                twig.angle(.405,0,2.82+height,.17,.59,.12,.11,"Bark")
                twig.angle(.32,0,2.83+height*.75,-.05,.53,.112,.11,"Bark")
                if k<3:
                    twig.angle(.67,0,.57,-.48,1.18,.051,.05,"Shrub")
    road.object(group,"正门步道与方形树池",{"id":"plazas","kind":"decor"},data["placeholder"])
    reserve=rectangle(f,0,-30,42,83)
    return data,loop(reserve)


def arcade_frame(route,m):
    c,out,inner=loop([route["outer"]["center"],route["outer"]["out"],route["inner"]["center"]])
    u=-normal(out)
    return Face(m,c-u,c+u),(inner-c).length


def lab_bank(m,a,b):
    """Low, grassy lip on the long straight shore opposite the lab.

    The water polygon stays intact. Put the highest strip within the bank
    setback excluded by collision.mjs, tapering to the lawn on dry land.
    """
    f=Face(m,a,b)
    centre=f.w/2
    edge=loop(FEATURES["lab"]["outer"])[9:11]
    u=(edge[1]-edge[0]).normalized()
    if f.w<120 or f.u.dot(u)>-.99:
        return False
    # Suppress tall plants where the stone bridges meet the bank.
    ends=[(crossing_axis(i,shift)[2]-a).dot(f.u) for _,i,shift in CROSSINGS]
    rng=random.Random(1929)
    count=math.ceil(f.w/.58)
    previous=None
    for i in range(count+1):
        t=f.w*i/count
        near=min(abs(t-x) for x in ends)
        w=min(1, max(0,(near-3.41)*.59))
        z=.126+w*(.099+.026*math.sin(.671*t)+rng.uniform(-.016,.017))
        row=[f.at(t-centre,d,h) for d,h in ((-.083,.078),(.092,.151),(.324,z),
             (.634,z*.569),(.904,z*.285),(1.34,.002))]
        if previous:
            for j,mat in enumerate(("Soil","Shrub","Grass","Grass","Ground")):
                m.add([previous[j],row[j],row[j+1],previous[j+1]],
                      [(3,2,1),(3,1,0)],mat)
        previous=row
        if w<.2:continue
        for _ in range(2):
            base=f.at(t-centre+rng.uniform(-.21,.21),rng.uniform(.042,.556),.11)
            height=w*rng.uniform(.096,.283)*(1+.47*math.sin(t*1.051))
            for j in range(6):
                r=rng.uniform(.61,1.11)
                angle=j*TAU/6+rng.random()*.54
                lean=math.cos(angle)*f.u+math.sin(angle)*f.v
                side=normal(lean)*rng.uniform(.018,.043)
                tip=base+Z*height*r+lean*height*rng.uniform(.249,.775)
                mid=base.lerp(tip,.487)+Z*.047
                verts=[base-side,base+side,mid+side*.67,tip,mid-side*.67]
                faces=[(0,1,2,4),(2,3,4),(4,3,2,1,0)]
                m.add(verts,faces,rng.choice(("Shrub","Grass","Grass","Boxwood")))
    return True


def lab_garden(group,bridges):
    """Soft bank, pedestrian strip and rows of shrubs seen in the lake photos.

    Place geometry relative to the lab edge. The offsets, plant types and
    arrangement are illustrative, and no photographic pixels are used.
    """
    rng=random.Random(94365)
    a,b=loop(FEATURES["lab"]["outer"])[9:11]
    m=Mesh()
    f=Face(m,a,b)
    trees=[]
    exits=[(loop([item["approach"][1]])[0]-a).dot(f.u) for item in bridges]
    def clear(x,radius):
        return all(abs(x-stop)>4.1+radius for stop in exits) and abs(x-f.w/2)>5.2+radius
    # Way 1389981432 runs parallel to this wall. Put the paving on the
    # building side and the planting on the water side of both sidewalks.
    f.box(0,3.87,.009,f.w,3.32,.031,"Gravel")
    f.box(0,6.53,.013,f.w,2.25,.041,"Path")
    for d in (5.42,7.64):
        f.box(0,d,.011,f.w,.22,.052,"Stone")
    for i in range(1,31):
        f.box((i/31-.5)*f.w,6.53,.046,.13,2.13,.011,"Gravel")
    for i in range(1,23):
        x=i*f.w/23+rng.uniform(-.65,.65)
        if clear(x,2.47):
            trees.append((f.at(x-f.w/2,rng.uniform(20.32,20.74)),rng.uniform(2.39,3.37)))
    # Pale T-headed lamp posts are separate from the smaller bridge lights.
    for u in (15,46,83,104,135,168,199,217):
        x=u-f.w/2
        d=20.17
        f.column(x,d,.02,.095,3.16,"Powder blue",8)
        f.column(x,d,.02,.16,.51,"Aluminium",8)
        f.box(x,d,3.17,.61,.43,.119,"Ash")
        f.box(x,d,3.27,.42,.29,.35,"Lamp")
        f.box(x,d,3.62,.61,.41,.07,"Aluminium")
        collider(f.at(x,d),.165,"湖岸庭灯")
    # Clusters of differently sized clipped shrubs. Preserve the open
    # approaches and publish the large shrub footprints as collision posts.
    for i in range(33):
        u=(i+.69)*f.w/33
        if not clear(u,2.1):
            continue
        d=rng.uniform(22.07,22.30 if u<40 else 23.72)
        for j in range(rng.randint(2,4)):
            x=u+(j-1.5)*1.16-f.w/2
            y=d+rng.uniform(-.69,.69)
            radius=rng.uniform(.57,1.08)
            height=rng.uniform(.42,.86)*radius
            centre=f.at(x,y)
            if any((centre-tree).length<radius+.4 for tree,_ in trees):
                continue
            collider(centre,radius*.91,"湖岸灌木")
            mat=rng.choice(("Shrub","Grass","Boxwood"))
            for k in range(4):
                angle=k*TAU/4+rng.uniform(-.29,.29)
                offset=(math.cos(angle)*f.u+math.sin(angle)*f.v)*(.39*radius)
                line=centre+offset
                z=height*rng.uniform(.92,1.36)
                color=mat if k<3 else "Shrub"
                pts=[]
                for r,h in ((.56,.013),(.65,z*.54),(.44,z*.86)):
                    for t in range(6):
                        theta=t*TAU/6+angle
                        delta=math.cos(theta)*f.u-math.sin(theta)*f.v
                        pts.append(line+delta*(r*radius*rng.uniform(.89,1.10))+Z*h)
                pts.append(line+Z*z)
                faces=[(12+l,12+(l+1)%6,18) for l in range(6)]
                for l in range(12):
                    other=l+1 if l%6<5 else l-5
                    faces.append((l,other,other+6,l+6))
                m.add(pts,faces,color)
    m.object(group,"实验楼临湖步道与绿化",{"kind":"decor","id":"plazas"},
             "校方湖畔照片可见草地、树列、园灯和修剪的灌木。步道宽度、植物及灯位为推定占位。")
    return trees


def garden_trees(arcades,front):
    """Hand placed landscape studies, with no survey claim."""
    trees=[]
    for route in arcades:
        for point in route["planters"]:
            trees.append((loop([point])[0],3.3))
    center,out=loop([front["center"],front["out"]])
    for x,d,r in ((-22,-2,5.1),(-21,-16,4.7),(-21,-26,4.2),(-21,-62,4.9),
                  (20,-12,3.8),(20,-23,3.3),(20,-60,3.7)):
        trees.append((center+out*d-normal(out)*x,r))
    return trees


def covered_walk(group,feature,rings,route):
    """Independent pilotis and tunnel between two real footprint edges.

    The complete walking route is a demonstration. Keep the OSM building
    and void unchanged, including the geometry of the upper storeys.
    """
    m=Mesh()
    f,depth=arcade_frame(route,m)
    ring=rings[route["ring"]+1]
    m.prism([list(reversed(ring))],.006,.064,"Court","Rose paving")
    # A flush crosswalk and two contrasting stone strips lead into the court.
    for x,w,color in [(0,4.8,"Path"),(-2.58,.22,"Steel"),(2.58,.22,"Steel")]:
        f.box(x,-depth/2,.062,w,depth+1.6,.036,color)
    for i in range(1,5):
        d=-depth*i/5
        f.box(0,d,3.395,9.79,.56,.34,"Tile")
        for s in (-1,1):
            x=s*4.31
            f.box(x,d,.08,.64,.59,3.44,"Porcelain")
            f.box(x,d,.09,.69,.64,.43,"Stone")
            f.box(s*1.61,d,3.366,1.91,.29,.031,"Lamp")
            collider(f.at(x,d),.472,"架空通道方柱")
    f.box(0,1.28,3.34,6.65,.21,.41,"Frame")
    # Two circular tree seats stay off the route centreline.
    route["planters"]=[]
    for x,z in ((10,8.4),(20.5,15.3)):
        p=f.at(x,-depth-z)
        assert inside(p,ring),route["side"]+" courtyard planter"
        f.column(x,-depth-z,.063,1.52,.36,"Seam",12)
        f.column(x,-depth-z,.423,1.58,.091,"Cap",12)
        f.column(x,-depth-z,.514,1.14,.025,"Soil",12)
        collider(p,1.58,"内院树池")
        route["planters"].append(xy(p))
    m.object(group,route["side"]+" 座架空通道与内院",feature,route["placeholder"])


def pocket_park(group):
    """A small interactive resting spot south of G, as mentioned in news 920883."""
    point=loop([(97.,-138.)])[0]
    u=loop([(-.6,.8)])[0]
    f=Face(Mesh(),point-u,point+u)
    site={"id":"plazas","kind":"decor"}
    note="校方报道指 G 座南侧小公园设有秋千。具体位置、数量、式样、朝向、尺度和铺装均为推定占位。"
    f.column(0,0,.003,6.12,.026,"Path",36)
    f.column(0,0,.03,5.65,.018,"Rose paving",36)
    f.column(0,0,.05,3.75,.013,"Soil",28)
    f.column(0,0,.064,3.65,.016,"Gravel",28)
    # Set the editable origin of the moving part on the axle. Three.js can
    # then animate the actual imported model without re-creating the geometry.
    top=3.21
    for side in (-1,1):
        s=side*1.53
        a=f.at(s,-1.04)
        b=f.at(s,1.04)
        frame=Face(f.m,a,b)
        for k in (-1,1):
            frame.box(k,0,.069,.42,.40,.26,"Cap")
            frame.angle(k,0,.11,-k,top-.11,.185,.20,"Teak")
            frame.angle(k,0,.11,-k*.083,.26,.206,.23,"Rail")
            collider(frame.at(k,0),.306,"秋千支架")
        frame.box(0,0,1.26,1.39,.13,.14,"Frame")
        f.column(s,0,top-.083,.159,.23,"Rail",8)
        f.box(side*.85,0,top-.117,.11,.196,.233,"Rail")
    f.box(0,0,top-.076,3.72,.158,.152,"Teak")
    f.m.object(group,"G 座南侧小园与秋千架",site,note)
    seat=Face(Mesh(),point-u,point+u)
    for j in range(6):
        seat.box(0,(j-2.5)*.114,.46,1.96,.102,.063,"Teak")
    for j in range(4):
        seat.box(0,-.321,.602+j*.127,1.94,.069,.105,"Teak")
    for side in (-1,1):
        x=.85*side
        seat.box(x,.02,.39,.085,.82,.081,"Rail")
        seat.box(x,-.32,.448,.068,.073,.65,"Rail")
        seat.box(x,.289,.45,.07,.076,.326,"Rail")
        seat.box(x,0,.755,.101,.694,.065,"Teak")
        wire=Face(seat.m,seat.at(x,-1),seat.at(x,1))
        for j in (-1,1):
            wire.angle(.355*j,0,.429,-.355*j,top-.429,.032,.032,"Steel")
    obj=seat.m.object(group,"秋千吊椅",site,note)
    pivot=f.at(0,0,top)
    offset=pivot-obj.location
    for vertex in obj.data.vertices:
        vertex.co-=offset
    obj.location=pivot
    obj["swingSeat"]=True
    return {"center":xy(point),"out":xy(f.v),"height":top,"placeholder":note,
            "ring":[xy(f.at(a,b)) for a,b in ((-1,.42),(1,.42),(1,-.42),(-1,-.42))]}
