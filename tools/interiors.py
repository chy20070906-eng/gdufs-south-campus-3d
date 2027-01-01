"""Physical floors, stairwells, rooms and pilotis. Dimensions are design choices.

One plan record drives both Blender and the walker's collision geometry. Levels
are 1-based. All z values in a building are local to its raised entrance datum.
"""
from math import ceil
from mathutils import Vector

from architecture import Face, end_wall
from floorplan import LINKS, at, rect
from geometry import Mesh, edges, inside, loop, normal, Z, FLOOR, CEILING, SLAB, collider

NOTE = "可步行剖面 · 按建筑轮廓设计的互动占位。楼层净高、房间、楼梯与设备位置未实测。"


def link_edge(key, i):
    return any((key, i) in ends for ends in LINKS.values())


def frame(o, m):
    p,v = loop([o["point"],o["forward"]])
    r = normal(v)
    return Face(m, p-r*o["width"]*.5, p+r*o["width"]*.5)


def voids(plan,level=2):
    # Clockwise holes cut the *actual* walking surface. The shaft at ground
    # level still has a solid ground floor, so there is no pit below the stairs.
    return [loop(rect(o, 0, o["depth"]/2, o["width"], o["depth"]))
            for o in plan["cores"]+plan["lifts"]+plan["wells"]
            if o.get("first",2)<=level<=o.get("last",plan["count"])]


def shell(m, plan, rings, base, height):
    """Window openings backed by frames and sills instead of a solid prism.

    Exterior glazed panels are front-facing. Inside, a visitor can see through
    the windows. Dedicated spandrels, lintels and inner piers meet every slab.
    """
    key=plan["id"]
    pitch=plan["pitch"]
    terrace=plan.get("terrace")
    upper=[loop(terrace["upper"])]+rings[1:] if terrace else rings
    m.prism(upper,height-.67,height,base,"Roof")
    def faces(ring,k):
        for i,(a,b) in enumerate(edges(ring)):
            gate=plan.get("gallery",{}).get("gate")
            if gate and k==0 and i==gate["edge"]:
                p=loop([gate["center"]])[0]
                half=(b-a).normalized()*gate["width"]*.5
                yield i,a,p-half,plan["count"]
                yield i,p+half,b,plan["count"]
            elif key=="library" and k==0 and i==8:
                c=upper[0][-1]
                yield i,a,c,plan["count"]
                yield i,c,b,terrace["low"]
            else:
                low=terrace and k==0 and i in terrace["edges"]
                yield i,a,b,terrace["low"] if low else plan["count"]
    for k,ring in enumerate(rings):
        for i,a,b,levels in faces(ring,k):
            height=levels*pitch+.65
            q = Face(m,a,b)
            w=q.w
            if k==0 and link_edge(key,i):
                for s in (-1,1):
                    q.box(s*(w/2-.10),0,SLAB,.20,.31,height-.37-SLAB,"Tile")
                continue
            if w<2.22 or (k==0 and end_wall(key,i)):
                q.box(0,0,SLAB,w,.26,height-.60-SLAB,base)
                continue
            # Single face on the outside closes the space between detailed
            # window groups. It has no back, leaving the outlook clear indoors.
            q.panel(0,.016,SLAB,w,height-.55-SLAB,base)
            if pitch>4.2:
                q.box(0,0,SLAB,w,.23,pitch-.35-SLAB,base)
            bays=max(1, round((w-.85)/5.95))
            narrow=w<4.7
            for j in range(1,levels):
                z=j*pitch
                sill=.98 if not k else .89
                q.box(0,-.083,z+.03,w,.24,sill,base)
                q.box(0,-.19,z+sill,w,.37,.079,"Tile")
                q.box(0,-.225,z+.08,w,.094,.124,"Stone")
                head=z+min(3.28,pitch-.64)
                q.box(0,-.083,head,w,.24,z+pitch-.35-head,"Plaster")
                q.box(0,-.12,head-.11,w,.14,.12,"Aluminium")
                q.box(0,-.126,head-.55,w,.108,.064,"Steel")
            for j in range(bays+1):
                x=(j/bays-.5)*(w-.65)
                q.box(x,-.082,pitch-.1,.51 if narrow else .61,.26,
                      height-pitch-.47,base)
                if j<bays:
                    q.box(x+(w-.65)*.5/bays,-.135,pitch,.072,.117,height-pitch-.60,"Steel")
    if terrace:
        z=terrace["low"]*pitch
        for poly in terrace["roofs"]:
            m.prism([loop(poly)],z-.46,z+.21,base,"Roof")
        for segment in terrace["returns"]:
            q=Face(m,*loop(segment))
            dh=pitch*(plan["count"]-terrace["low"])
            q.box(0,0,z,q.w,.32,dh,"Granite")
            for j in range(plan["count"]-terrace["low"]):
                q.glass(0,.24,z+j*pitch+1.12,q.w-3.1,1.92,1.42,1)


def pilotis(m, entry, key, c, u, out, rings, plan):
    """Open across both facades. Tiled columns, dropped beams and coffer bays.

    Ground-level rows and the extent of the C arcade are approximate. Each pier
    has a collision post. No door leaf or floor-to-ceiling wall spans a bay.
    """
    a,b=loop([[-20.11,-149.41],[63.61,-150.34]])
    axis=(b-a).normalized()
    inward=-normal(axis)
    # Reference a local grid to the verified OSM outline and keep the main
    # entrance on the centreline of a clear structural bay.
    p0=c.copy()
    cuts=voids(plan)
    def clear(p, clearance):
        for o in plan["cores"]+plan["lifts"]+[r for r in plan["rooms"] if r["first"]==1]:
            p1,direction=loop([o["point"],o["forward"]])
            dx,dt=(p-p1).dot(normal(direction)), (p-p1).dot(direction)
            if abs(dx)<o["width"]/2+clearance and -clearance<dt<o["depth"]+clearance:
                return False
        return True
    for a,b in edges(rings[0]):
        m.beam(a,b,.32,3.43,.37,"Plaster")
        m.beam(a,b,.36,3.39,.081,"Tile")
    # Clip every beam at the same shaft edges as the floor above it.
    for direction,perp,spacing,offset in ((inward,axis,6.96,3.48),(inward,axis,6.96,0),
                                          (axis,inward,6.84,1.06 if key=="A" else -1.18)):
        if key=="C" and perp==inward:
            spacing=7.35
        for i in range(-14,15):
            origin=p0+perp*(spacing*i+offset)
            coords=[ [((p-origin).dot(perp), (p-origin).dot(direction)) for p in ring]
                      for ring in rings+cuts ]
            spans=sorted(y-x*(v-y)/(u-x) for ring in coords
                         for (x,y),(u,v) in edges(ring) if min(x,u)<=0<max(x,u))
            for lo,hi in zip(spans[::2],spans[1::2]):
                if hi-lo<.57:
                    continue
                a,b=origin+direction*(lo+.12), origin+direction*(hi-.12)
                if offset==0:
                    m.beam(a,b,.201,3.604,.192,"Plaster")
                    continue
                m.beam(a,b,.435,3.297,.507,"Sunlit tile")
                m.beam(a,b,.454,3.283,.042,"Plaster")
                m.beam(a,b,.537,3.699,.098,"Plaster")
    for i in range(-12,13):
        for j in range(-7,4):
            centre=p0+axis*(6.96*i+3.48)
            d=1.06+j*6.84 if key=="A" else -1.18+j*7.35
            p=centre+inward*d
            if not all(inside(p+axis*x+inward*y,rings[0])
                       for x in (-.50,.50) for y in (-.50,.50)) or not clear(p,1.06):
                continue
            # The 2026 C-block photo has small square ceramic tiles, a
            # straight tile/plaster transition, and a pale beam soffit.
            accent="Ochre tile" if (i//2+j)%4==2 else "Cream tile"
            m.box(p,axis,.696,.696,FLOOR,2.624,accent)
            m.box(p,axis,.738,.738,.08,.161,"Stair trim")
            m.box(p,axis,.727,.727,.227,.026,"Canopy rib")
            m.box(p,axis,.709,.709,2.681,.028,"Joint")
            m.box(p,axis,.677,.677,2.709,.767,"Sunlit tile")
            m.box(p,axis,.696,.696,3.187,.116,"Plaster")
            collider(p,.50,"博学楼 "+key+" 座架空层方柱")
    # Recessed twin tubes centered between the two beam grids. Keep the
    # stair openings, lift car and enclosed room clear of fittings.
    for i in range(-12,13):
        for j in range(-7,4):
            d=4.48+j*6.84 if key=="A" else 2.495+j*7.35
            p=p0+axis*(6.96*i+1.639)+inward*d
            if not clear(p,1.193) or not all(inside(p+inward*k,rings[0]) for k in (-1.135,1.135)):
                continue
            m.box(p,inward,1.331,.246,3.662,.136,"Seam")
            m.box(p,inward,1.378,.275,3.657,.032,"Enamel")
            for side in (-1,1):
                m.box(p+inward*.639*side,inward,.083,.243,3.593,.072,"Inox")
                m.box(p+axis*.072*side,inward,1.194,.044,3.604,.052,"Lamp")
    if key=="A":
        for i in range(-6,7):
            for j in (2.77,5.25):
                p=p0+axis*(i*6.51)+inward*j
                if inside(p,rings[0]):
                    m.strip(p-axis*.614,p+axis*.614,.116,FLOOR+.006,"Slip strip")
                    for t in (-.034,0,.034):
                        q=p+inward*t
                        m.strip(q-axis*.608,q+axis*.608,.012,FLOOR+.008,"Canopy rib")
    for x in (-2.92,2.92):
        entry.box(c+u*x+out*.1, u,.053,.12,2.978,.48,"Steel")
    entry.box(c+out*.135,u,6.12,.226,2.86,.57,"Frame")
    entry.box(c+out*.136,u,6.12,.228,2.86,.039,"Copper")


def stairwell(m,o,plan):
    """Two symmetric flights, continuous landing, handrails and nosings."""
    f=frame(o,m)
    w=o["width"]
    pitch=plan["pitch"]
    run=o["run"]
    n=o["steps"]
    riser=pitch/(2*n)
    tread=run/n
    depth=o["depth"]
    half=w/2
    def incline(x,y,z,dy,dz,width,thick,mat):
        # The perpendicular of forward (v) is the axis of the flight.
        q=Face(m,f.at(x,0),f.at(x,-1))
        q.angle(y-.5,0,z,dy,dz,width,thick,mat)
    for level in range(plan["count"]-1):
        lo=FLOOR+pitch*level
        mid=lo+pitch/2
        f.box(0,-(depth+run)*.5,mid-.225,w,depth-run,.225,"Terrazzo")
        for side in (-1,1):
            rise=-side*riser
            start=lo if side<0 else lo+pitch
            x=side*w/4
            incline(x,0,start-.137,run,-side*pitch/2,half-.064,.18,"Plaster")
            for k in range(n):
                z=start+rise*(k+(side<0))
                t=(k+.5)*tread
                f.box(x,-t,z-riser-.115,half-.062,tread+.002,riser+.11,"Terrazzo")
                f.box(x,-t-side*(tread/2-.049),z-.006,half-.148,.044,.008,
                      "Caution" if k in (0,n-1) else "Stair trim")
            # The slope below exactly interpolates the two adjacent floors.
            for edge in (side*(half-.047),side*.065):
                for h,size,material in ((.21,.037,"Steel"),(.58,.036,"Steel"),(.99,.069,"Handrail")):
                    incline(edge,0,start+h,run,-side*pitch/2,.062,size,material)
                for k in range(6):
                    t=run*k/5
                    f.box(edge,-t,start-side*pitch*.5*k/5-.031,.056,.055,1.016,"Steel")
            edge=side*(half-.045)
            f.box(edge,-(depth+run)*.5,mid,.09,depth-run,.946,"Tile")
            f.box(edge,-(depth+run)*.5,mid+.95,.11,depth-run,.079,"Handrail")
        f.box(0,.025,lo,.118,.118,1.05,"Stair trim")
        # Landing guard, kicker and rear screen.
        f.box(0,-depth+.043,mid,w,.102,1.09,"Tile")
        f.box(0,-depth+.043,mid+1.08,w,.12,.066,"Handrail")
        f.box(0,-depth+.04,mid-.58,w,.12,.36,"Cream tile")
        f.box(0,-depth+.04,mid-.62,w,.12,.039,"Lamp")
        for x in (-half+.07,half-.07):
            f.box(x,-depth+.07,lo,.15,.15,pitch,"Ash")
    # Each storey has a guard facing the void, with access from the front
    # only. The final upper landing has a solid guard above the ascending bay.
    for level in range(plan["count"]):
        z=FLOOR+pitch*level
        for side in (-1,1):
            x=side*(half+.052)
            f.box(x,-depth/2,z,.106,depth,1.03,"Plaster")
            f.box(x,-depth/2,z+1.03,.13,depth,.063,"Handrail")
            f.box(x,-.04,z,.21,.18,pitch-.40,"Tile")
        f.box(0,-depth-.045,z,w+.19,.12,1.03,"Plaster")
        f.box(0,-depth-.045,z+1.03,w+.22,.134,.063,"Handrail")
        if level==0:
            # Close the inaccessible underside of the first descending flight.
            f.box(w*.25,-.045,z,half,.115,pitch-.48,"Cream tile")
        if level==plan["count"]-1:
            f.box(-w*.25,-.02,z,half,.105,1.02,"Plaster")
            f.box(-w*.25,-.02,z+1.02,half,.117,.069,"Handrail")
        f.box(0,.08,z+2.79,w+.22,.265,.568,"Frame")
        f.box(0,.18,z+2.79,w+.23,.13,.038,"Copper")


def lift_shaft(m,o,plan):
    f=frame(o,m)
    w,depth=f.w,o["depth"]
    library=plan["id"]=="library"
    for level in range(plan["count"]):
        z=FLOOR+level*plan["pitch"]
        h=plan["pitch"]-.37
        for s in (-1,1):
            f.box(s*(w*.5-.065),-depth/2,z,.13,depth,h,"Steel")
            f.box(s*(w*.25+.411),-.04,z,w*.5-.82,.14,h,
                  "Pearl granite" if library else "Aluminium")
            f.box(s*.826,.01,z,.085,.17,2.408,"Steel")
        f.box(0,-depth+.074,z,w,.149,h,"Steel")
        f.box(0,-.02,z+2.38,w,.18,h-2.38,"Pearl granite" if library else "Tile")
        if library:
            # Nested stone reveals on the two reader lifts. Visual study
            # from library article 6559, using model clearance dimensions.
            for step in range(4):
                x=.89+step*.129
                rise=2.424+step*.104
                projection=.12+.053*step
                for sign in [-1,1]:
                    f.box(sign*x,projection/2,z,.126,projection,rise,"Pearl granite")
                    f.box(sign*(x-.059),projection,z,.009,.011,rise,"Stone")
                f.box(0,projection/2,z+rise,2*x+.126,projection,.098,"Pearl granite")
                f.box(0,projection,z+rise,2*x-.124,.011,.008,"Stone")
            f.box(1.176,.309,z+.941,.176,.098,.716,"Satin metal")
            f.box(1.176,.367,z+1.421,.151,.011,.209,"Graphite")
            for i in range(2):
                f.box(1.176,.371,z+1.048+i*.148,.097,.021,.084,"Steel")
                f.box(1.176,.385,z+1.059+i*.148,.059,.013,.054,"Lamp")
            f.box(0,.022,z-.047,w,.364,.057,"Satin metal")
            continue
        f.box(0,.086,z+2.395,w*.78,.064,.31,"Graphite")
        f.box(.996,.086,z+1,.117,.063,.42,"Frame")
        f.box(.996,.122,z+1.187,.076,.026,.08,"Lamp")
        f.box(0,.026,z-.046,w,.32,.057,"Steel")


def enclosure(m,room,plan,n):
    """Windowed side-entered room. Movable door panels belong to the viewer."""
    f=frame(room,m)
    w,d=room["width"],room["depth"]
    door,half=room["door"],room["clear"]*.5
    z=FLOOR+(n-1)*plan["pitch"]
    h=plan["pitch"]-.48
    use=room["uses"][n-room["first"]]
    if use.get("west")=="C103":
        # This is a private staff amenity. No real users, personal items,
        # or claimed equipment inventory. Opaque screens on every side.
        for s in (-1,1):
            f.box(s*w/2,-d/2,z,.15,d,h,"Plaster")
            f.box(s*w/2,-d/2,z,.18,d,.162,"Stair trim")
        f.box(0,-d,z,w,.154,h,"Plaster")
        f.box(0,-d,z,w,.186,.162,"Stair trim")
        for a,b in ((-w/2,door-half),(door+half,w/2)):
            f.box((a+b)/2,0,z,b-a,.154,h,"Plaster")
            f.box((a+b)/2,0,z,b-a,.18,.162,"Stair trim")
        f.box(door,0,z+2.335,half*2,.184,h-2.335,"Plaster")
        for s in (-1,1):
            f.box(door+s*half,0,z,.092,.194,2.362,"Enamel")
        f.box(door,0,z+2.324,half*2+.18,.19,.086,"Enamel")
        return
    # Full-height solid end partitions and an internal wall with borrowed light.
    for side in (-1,1):
        f.box(side*w/2,-d*.5,z,.155,d,h,"Plaster")
        f.box(side*w/2,-d*.5,z,.181,d,.17,"Stair trim")
    for left,r in ((-w/2,door-half),(door+half,w/2)):
        if left>=r:
            continue
        x=(left+r)/2
        size=r-left
        f.box(x,0,z,size,.148,1.33,"Plaster")
        f.box(x,0,z,size,.164,.16,"Stair trim")
        f.box(x,0,z+1.33,size,.19,.105,"Stone")
        f.box(x,0,z+1.422,size,.028,.977,"Lobby glass")
        f.box(x,0,z+2.388,size,.14,h-2.388,"Plaster")
        f.box(x,0,z+2.365,size,.163,.089,"Steel")
        count=max(1,round(size/1.8))
        for j in range(count+1):
            f.box(left+size*j/count,0,z+1.372,.068,.083,1.028,"Steel")
    f.box(door,0,z+2.412,2*half,.14,h-2.412,"Plaster")
    f.box(door,0,z+2.325,2*half+.16,.19,.105,"Teak")
    for s in (-1,1):
        f.box(door+s*half,0,z,.084,.193,2.39,"Teak")
    # Large openings to the exterior and curtains. The back is solid below
    # the sash so that the actual walking bounds match the visible geometry.
    f.box(0,-d,z,w,.126,.96,"Plaster")
    f.box(0,-d,z+.94,w,.26,.093,"Stone")
    f.box(0,-d,z+h-.48,w,.13,.48,"Plaster")
    own_fittings=use.get("west") not in (None, "B301", "A509") or (
        use.get("fixture")=="recordClass" and use.get("code")=="E305")
    columns=max(2,round(w/3.1))
    for j in range(columns+1):
        x=(j/columns-.5)*(w-.21)
        f.box(x,-d,z,.117,.153,h,"Aluminium")
        if not own_fittings:
            f.box(x,-d+.16,z+.73,.26,.167,h-1,"Curtain")
    if use.get("ref")=="labList" or use.get("art") or use.get("library") or own_fittings:
        # The labs and arts spaces have their own lighting and ceiling details.
        return
    for j in range(2):
        f.box(0,-d*(.24+.48*j),z+h-.043,w-1,.051,.09,"Aluminium")
        for k in (-.31,0,.31):
            f.box(w*k,-d*(.24+.48*j),z+h-.17,1.38,.364,.112,"Ash")
            f.box(w*k,-d*(.24+.48*j),z+h-.19,1.28,.301,.027,"Lamp")


def add_levels(group,feature,plan,rings):
    count,pitch=plan["count"],plan["pitch"]
    cores=Mesh()
    for o in plan["cores"]:
        stairwell(cores,o,plan)
    for o in plan["lifts"]:
        lift_shaft(cores,o,plan)
    cores.object(group,"楼梯与井道",feature,NOTE)
    floors=Mesh()
    for level in range(1,count):
        holes=voids(plan,level+1)
        z=level*pitch+FLOOR
        terrace=plan.get("terrace")
        profile=rings if not terrace or level<terrace["low"] else [loop(terrace["upper"])]+rings[1:]
        floors.prism(profile+holes,z-.48,z,"Ceiling","Terrazzo")
        for opening in plan["wells"]:
            if not opening.get("first",2)<=level+1<=opening.get("last",count):
                continue
            for a,b in edges(loop(rect(opening,0,opening["depth"]*.5,
                                       opening["width"],opening["depth"]))):
                rail=Face(floors,a,b)
                if opening.get("enclosed"):
                    rail.box(0,0,z-.48,rail.w,.13,pitch,"Plaster")
                    rail.box(0,0,z,rail.w,.163,.147,"Stair trim")
                    continue
                if plan["id"]=="library":
                    # A light parapet and individual teal posts, in the
                    # spirit of the library's photographed open gallery.
                    rail.box(0,0,z-.413,rail.w,.153,.566,"Stone")
                    posts=ceil(rail.w/1.42)
                    for j in range(posts+1):
                        x=(j/posts-.5)*rail.w
                        rail.box(x,0,z,.088,.085,1.146,"Frame")
                        rail.box(x,0,z+.036,.159,.143,.094,"Steel")
                    for y in [.268,.498,.726,.932]:
                        rail.box(0,0,z+y,rail.w,.028,.034,"Aluminium")
                    rail.box(0,0,z+1.119,rail.w,.128,.072,"Handrail")
                    continue
                rail.box(0,0,z-.35,rail.w,.158,.93,"Teak")
                rail.rail(z+.54,.03,"Handrail",.57,1.46)
    floors.object(group,"各层楼板与洞口",feature,NOTE)
    for n in range(1,count+1):
        walls=Mesh()
        for o in plan["rooms"]:
            if o["first"]<=n<=o["last"]:
                enclosure(walls,o,plan,n)
        obj=walls.object(group,str(n)+"F · 室内隔墙",feature,NOTE)
        if obj: obj["storey"]=n
