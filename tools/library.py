"""University Town library. The slatted wall and floor colours are suggested
by the library's article 6625. The mountain relief, timber ornament and
proportions here are new artwork for the model, not a trace of the original.
The service desk, lockers and terminals are defined in libraryfoyer.js.
"""
from math import cos, sin, pi, sqrt, asin
from mathutils import Vector

from geometry import Mesh, FLOOR, Z
from interiors import frame

NOTE="依据南馆大堂照片制作的占位模型。挑空、格栅、铺地、标高为推定。山景和木雕为原创示意。"


def lobby(group,feature,plan):
    if not plan.get("foyer"):
        return
    foyer=plan["foyer"]
    finishes,cladding,detail=Mesh(),Mesh(),Mesh()
    floor=frame(foyer,finishes)
    wall=frame(foyer,cladding)
    phoenix=frame(foyer,detail)
    # Room coordinate t is positive towards the wall. The Face normal is
    # towards the entrance. Leave the pedestrian route to the lifts open.
    floor.box(0,-6.369,FLOOR+.004,17.45,11.711,.011,"Marble")
    for i in range(-6,7):
        x=1.265*i
        hue="Onyx" if i%2 else "Quartz"
        width=.812 if i%2 else .467
        floor.box(x,-5.177,FLOOR+.016,width,9.008,.006,hue)
        for s in [-1,1]:
            floor.box(x+s*(width/2+.013),-5.177,FLOOR+.016,.013,9.013,.005,"Steel")
    for i in range(7):
        floor.box(0,-(1.017+i*1.432),FLOOR+.022,17.415,.01,.002,"Ash")
    for t in (9.773,9.877,10.017):
        floor.box(0,-t,FLOOR+.016,17.411,.024,.005,"Stone")

    # Light stone backdrop. A full height opening in 2F gives the central
    # section its scale. The graphic relief has independent layers.
    high=7.48
    radius=3.065
    zc=2.249
    wall.box(0,-12.317,FLOOR,13.09,.278,high,"Stone")
    wall.box(0,-12.137,FLOOR+.032,12.937,.117,high-.061,"Marble")
    wall.box(0,-11.922,high+.062,13.09,.266,.122,"Teak")
    for s in [-1,1]:
        wall.box(s*6.466,-11.942,FLOOR,.155,.294,high,"Teak")
        for i in range(9):
            x=s*(5.059+.151*i)
            wall.box(x,-11.964,FLOOR,.063,.254,high-.091,
                     ("Honey","Teak","Chestnut")[i%3])
        # Sloping stepped side frames echo the gabled forms visible
        # alongside the round panel in the public wide-angle photograph.
        wall.angle(s*5.047,-11.731,4.522,s*.675,.787,.145,.074,"Honey")
        wall.angle(s*5.722,-11.731,5.309,s*.599,-.69,.145,.074,"Honey")
        for h in [.243,2.913,5.573]:
            wall.box(s*5.703,-11.781,h,1.342,.113,.062,"Honey")
    for i in range(-11,12):
        x=.436*i
        gap=sqrt(max(0,(radius+.111)**2-x*x))
        bottom=zc+gap if gap else FLOOR
        wall.box(x,-11.913,bottom,.136,.259,high-bottom+.087,"Honey")
        wall.box(x+.066,-11.801,bottom,.015,.063,high-bottom+.069,"Chestnut")
        if gap and zc-gap>FLOOR+.032:
            wall.box(x,-11.917,FLOOR,.132,.257,zc-gap-FLOOR,"Honey")
    a0=-asin((zc-FLOOR)/radius)
    def arc(radius,t,hue,size,thickness):
        steps=108
        for i in range(steps):
            a=a0+(pi-2*a0)*i/steps
            b=a0+(pi-2*a0)*(i+1)/steps
            wall.angle(radius*cos(a),-t,zc+radius*sin(a),radius*(cos(b)-cos(a)),
                       radius*(sin(b)-sin(a)),thickness,size,hue)
    arc(radius+.054,11.751,"Teak",.176,.198)
    arc(radius-.032,11.633,"Copper",.034,.056)
    arc(radius+.134,11.738,"Honey",.027,.189)
    for layer,mat in enumerate(["Mist near","Mist mid","Mist far"]):
        offset=12.024-.052*layer
        def profile(x):
            extent=sqrt(max(0,radius*radius-x*x))
            lower=max(FLOOR,zc-extent)
            limit=zc+extent
            ridge=zc+1.729-layer*.845+.439*cos(x*2+.461*layer)+.154*sin(x*5+layer*2.6)
            ridge+=.24*abs(sin(x*3.78-layer))-.134*cos(x*8.47)
            return (lower,min(limit,max(lower,ridge)))
        for j in range(76):
            x=(-.998+1.996*j/76)*radius
            q=x+1.996/76*radius
            y,h=profile(x)
            dy,dh=profile(q)
            if min(h-y,dh-dy)<.001:
                continue
            pts=[wall.at(x,-offset,y),wall.at(q,-offset,dy),
                 wall.at(q,-offset,dh),wall.at(x,-offset,h)]
            cladding.add(pts,[(0,1,2,3)],mat)
    # Marble stand and a layered, original fan-like wooden sculpture.
    for low,height,w,d,mat in [(0,.129,2.207,1.107,"Onyx"),
                               (.129,.548,2.068,1.023,"Graphite"),
                               (.677,.027,2.12,1.079,"Copper"),
                               (.704,.117,2.159,1.113,"Onyx")]:
        wall.box(0,-11.055,FLOOR+low,w,d,height,mat)
    carving(phoenix)
    for m,name in [(finishes,"一楼 · 深浅条带地坪"),(cladding,"一楼 · 圆窗木格与凤凰台"),
                   (detail,"一楼 · 木雕占位")]:
        obj=m.object(group,name,feature,NOTE)
        if obj:
            obj["storey"]=1
            obj["upperStorey"]=2


def carving(f):
    """Hand-built ribbon and branch study. Loops are a stylised tail fan.
    Substantial silhouette and negative space matter more here than filigree.
    Curves are generated directly in local 3-D, with no image derived mesh.
    """
    def branch(points,radii,material):
        path=[f.at(x,-q,FLOOR+y) for x,q,y in points]
        vertices=[]
        faces=[]
        sides=6
        axis=f.v
        for j,(p,r) in enumerate(zip(path,radii)):
            direction=(path[min(len(path)-1,j+1)]-path[max(0,j-1)]).normalized()
            side=direction.cross(axis).normalized()
            axis=side.cross(direction).normalized()
            for i in range(sides):
                angle=pi*2*i/sides
                vertices.append(p+(axis*cos(angle)+side*sin(angle))*r)
                if j:
                    k=(j-1)*sides
                    u=k+i
                    v=k+(i+1)%sides
                    faces.append((u,v,v+sides,u+sides))
        faces.append(tuple(reversed(range(sides))))
        faces.append(tuple(range(len(vertices)-sides,len(vertices))))
        f.m.add(vertices,faces,material)

    # Several roots grow from the dark stand, widening into overlapping
    # feather-shaped loops with independent curvature and depth.
    for j in range(11):
        a=(j-5)*.217
        path=[]
        for k in range(10):
            t=k/9
            path.append((a*(.683+.768*t)+.072*sin(j+t*9),
                         11.003+.148*cos(a*9+t*2.858),
                         .824+t*(1.266-.56*abs(a))+.029*cos(j+t*13)))
        branch(path,[.145-.092*k/9 for k in range(10)],("Chestnut","Sapele","Teak")[j%3])
    for j in range(21):
        a=(j-10)*.176
        h=1.383+.67*cos(a)
        for b in range(2):
            path=[]
            for k in range(19):
                s=k/18*pi*2
                width=(.157+b*.083)*sin(s)*(.642-.358*cos(s))
                length=(.5-.5*cos(s))*(h+.201*b+.103*sin(j*41))
                x=1.064*length*sin(a)+width*cos(a)+.091*sin(j+a*4)
                y=1.268+length*cos(a)-width*sin(a)+.19*abs(sin(a))
                q=10.935+.129*b+.112*sin(s+j)
                path.append((x,q,y))
            branch(path,[.034+.018*(1+cos(k*.57+j)) for k in range(len(path))],
                   ("Chestnut","Brass wood","Sapele","Teak","Honey")[(j+b*2)%5])
    # Profile of a bird suggested by two different arcs. No attempt to
    # reconstruct the original carver's pattern, inscriptions or brushwork.
    branch([(-.52,10.661,1.402),(-.182,10.64,1.589),(.165,10.629,1.922),
            (.283,10.616,2.282),(.185,10.652,2.581),(-.086,10.606,2.657),
            (-.367,10.606,2.541)],
           [.113,.159,.169,.122,.135,.119,.017],"Brass wood")
    for s in [-1,1]:
        for i in range(5):
            points=[]
            for k in range(13):
                t=k/12
                points.append((s*t*(1.626-.107*i),10.623+.104*t+.053*sin(t*6+i),
                               1.903-.137*i+.308*sin(t*pi)+(.673+.033*i)*t*t))
            branch(points,[.083-.062*k/12 for k in range(13)],"Honey" if i%2 else "Teak")
