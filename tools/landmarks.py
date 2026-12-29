"""Landmarks on the teaching side of the campus. See docs/sources.md.

The gate, corner shop and crossing start from OSM nodes. The individual
structures, dressed sets, vegetation and paving are authored estimates.
"""
import math
import random

from mathutils import Vector
from geometry import DATA, FEATURES, Mesh, loop, normal, collider, Z, TAU, entrance, area
from architecture import Face
from grounds import xy

DECOR={"id":"plazas","kind":"decor"}


def rectangle(f,x,d,w,depth):
    return [xy(f.at(x+u*w*.5,d+v*depth*.5)) for u,v in ((-1,1),(1,1),(1,-1),(-1,-1))]


def solid(data,f,x,d,w,depth):
    data["blocks"].append(rectangle(f,x,d,w,depth))


def pavement(data,f,x,d,w,depth,mat="Court",h=.045):
    f.box(x,d,.011,w,depth,h-.011,mat)
    data["paths"].append(rectangle(f,x,d,w,depth))


def frame(m,p,out):
    u=-normal(out)
    return Face(m,p-u,p+u)


def anchor(name):
    return loop([DATA["anchors"][name]["point"]])[0]


def booth(f,data,x,w,desk):
    # White concrete trim above a low plinth, red masonry piers and windows.
    solid(data,f,x,0,w,4.14)
    f.box(x,0,.10,w,4.14,3.96,"Fired brick")
    f.box(x,0,.10,w+.15,4.24,.83,"Tile")
    f.box(x,0,.91,w+.19,4.29,.09,"Porcelain")
    f.box(x,0,3.78,w+.62,4.71,.27,"Rim")
    f.box(x,0,4.05,w-.19,3.97,.39,"Fired brick")
    f.box(x,0,4.44,w+.04,4.12,.13,"Rim")
    f.box(x,0,4.57,w-.46,3.61,.04,"Steel")
    for side in (-1,1):
        # Window in the return facing the lane.
        a=f.at(x+side*w/2,-side*1.43)
        b=f.at(x+side*w/2, side*1.43)
        g=Face(f.m,a,b)
        g.glass(0,.034,1.21,2.8,1.53,.71,1,"Porcelain","Mirror")
        g.box(0,.06,1.12,2.96,.20,.12,"Tile")
    g=Face(f.m,f.at(x+w/2,-2.07),f.at(x-w/2,-2.07))
    g.glass(0,.026,1.23,w-1,1.65,.9,1,"Porcelain","Teal glass")
    if desk:
        f.glass(x-.5,2.09,1.19,2.91,1.52,.83,1,"Porcelain","Mirror")
        f.box(x-.5,2.13,1.11,3.06,.24,.12,"Rim")
        f.box(x+w*.34,2.104,.18,.99,.12,2.44,"Sunshade")
        f.glass(x+w*.34,2.17,1.23,.86,1.29,.88,1,"Tile","Shade")
        f.box(x+w*.34-.31,2.259,1.01,.07,.11,.23,"Steel")
    else:
        f.box(x,2.091,1.36,w-.27,.09,2.04,"Gate stone")
    for sign in (-1,1):
        f.box(x+sign*(w/2-.051),0,.094,.102,4.24,3.65,"Burnt sienna")


def southwest(group,data):
    m=Mesh()
    p=anchor("southwest")
    out=(p-loop(FEATURES["r1389981432"]["outer"])[-2]).normalized()
    f=frame(m,p,out)
    data["southwest"]={"center":xy(p),"out":xy(out)}
    pavement(data,f,0,2.25,32,14.5,"Stone",.062)
    pavement(data,f,0,11.14,34,8.23,"Asphalt",.083)
    f.box(0,3.35,.067,13.21,12.28,.059,"Asphalt")
    for s in (-1,1):
        f.box(s*5.82,2.4,.133,.149,11.74,.01,"Stripe")
        # A short run of fence, stopping at the teaching area.
        f.box(s*15.29,0,.064,4,.32,.35,"Ash")
        f.box(s*15.29,0,1.96,4,.083,.084,"Rail")
        f.box(s*15.29,0,.69,4,.083,.084,"Rail")
        for i in range(18):
            f.box(s*(13.42+i*.22),0,.39,.051,.071,1.72,"Graphite")
        solid(data,f,s*15.29,0,4,.32)
    booth(f,data,-12.13,5.6,True)
    booth(f,data,9.07,5.07,False)
    f.box(-9.42,0,3.77,11.88,5.94,.31,"Tile")
    f.box(-9.42,0,3.99,11.96,6.13,.12,"Rim")
    f.box(-9.42,0,4.11,11.63,5.77,.062,"Silver zinc")
    for d in (-2.08,2.08):
        solid(data,f,-4.32,d,.71,.68)
        f.box(-4.32,d,.102,.59,.60,3.72,"Fired brick")
        f.box(-4.32,d,.093,.73,.69,.87,"Rim")
        f.box(-4.32,d,3.51,.76,.78,.23,"Rim")
        for u in (-1,1):
            f.box(-4.32+u*.29,d,.95,.09,.62,2.66,"Tile")
        f.box(-6.81,d,3.51,4.81,.72,.21,"Rim")
        f.box(-6.81,d+.39,3.44,4.81,.13,.13,"Lamp")
    # Folded grilles either side of the open route. Simulation only, not an
    # assertion that this private entrance is open to visitors.
    for x,n in ((-8.19,2),(-6.56,2),(5.98,7)):
        width=.227*n+.18
        solid(data,f,x,.16,width,.74)
        f.box(x,.16,.14,width,.66,.12,"Steel")
        for i in range(n):
            t=x-width/2+.16+i*.227
            f.box(t,.16,.23,.09,.36,1.14,"Enamel")
            f.box(t,.16,1.14,.091,.38,.15,"Library red")
            for sign in (-1,1):
                f.angle(t,.39,.33,.219*sign,.85,.062,.06,"Aluminium")
    for x in (-13.3,-10.1,-4.97,7.45,11.47):
        f.column(x,3.55,.065,.079,.91,"Graphite")
        f.column(x,3.55,.79,.081,.08,"Caution")
        collider(f.at(x,3.55),.08,"门前立柱")
    for i in range(-11,12):
        f.box(.94*i,10.21,.138,.47,3.64,.01,"Stripe")
        f.box(.94*i+.31,10.27,.14,.143,3.64,.01,"Sky")
    m.object(group,"西南门岗亭与门前铺装",DECOR,
        "OSM 西南门点位 · 据校方改造图示意双岗亭。位置微调、门扇开度和过街布局占位。现实为受限入口。")


def counter(group,data):
    m=Mesh()
    p=anchor("copy")
    a,b=loop(FEATURES["B"]["outer"])[13:15]
    along=(b-a).normalized()
    out=normal(along)
    # OSM locates the shop a fraction of a metre off the B wall.
    p+=out*((a-p).dot(out)+.32)+along*(-1.11)
    f=frame(m,p,out)
    data["copy"]={"center":xy(p),"out":xy(out)}
    f.box(0,.21,.03,5.19,.84,3.45,"Cream tile")
    f.box(0,.27,.07,5.21,.95,.23,"Frame")
    f.box(0,.63,1.02,4.44,.063,1.56,"Shade")
    f.box(0,.66,.91,4.77,.79,.124,"Teak")
    f.box(0,.68,2.66,5.26,.17,.74,"Jade")
    f.box(0,.91,3.41,5.66,2.26,.17,"Aluminium")
    f.box(0,2.039,3.26,5.69,.09,.23,"Frame")
    f.box(0,1.11,3.36,3.44,.24,.071,"Lamp")
    for x in (-2.24,0,2.24):
        f.box(x,.67,1.02,.089,.177,1.64,"Enamel")
    for i in range(5):
        f.box(0,.714,2.09+.104*i,4.54,.128,.089,"Steel")
    for x in (1.07,1.38,1.69):
        f.box(x,.725,1.42,.266,.051,.383,"Plaster")
        for i in range(3):
            f.box(x,.754,1.64-.065*i,.172,.019,.023,"Steel")
    f.box(-1.38,.78,1.03,1.04,.48,.42,"Ash")
    f.box(-1.38,.80,1.44,1.06,.52,.11,"Steel")
    f.box(-1.38,1.029,1.15,.64,.024,.12,"Graphite")
    f.box(-1.38,1.108,1.16,.55,.187,.015,"Enamel")
    pavement(data,f,0,3.39,7.82,6.53,"Travertine")
    # Continue the shop forecourt to the foot of the perpendicular on the
    # service road, across the previously unpaved gap on the B return.
    road=loop(FEATURES["r1389859458"]["outer"])
    start=f.at(0,4.63)
    feet=[]
    for a,b in zip(road,road[1:]):
        v=b-a
        feet.append(a+v*max(0,min(1,(start-a).dot(v)/v.length_squared)))
    foot=min(feet,key=lambda q:(start-q).length)
    end=foot+(start-foot).normalized()*5.48
    path=Face(m,start,end)
    pavement(data,path,0,0,path.w,3.43,"Path",.047)
    for s in (-1,1):
        path.box(0,1.64*s,.047,path.w,.119,.024,"Cap")
    solid(data,f,0,.39,5.24,1.28)
    m.object(group,"B 座打印店示意窗口",DECOR,
             "OSM 打印店点位 · 临墙窗口、店面、打印机和陈设均为交互占位")


def zebra(group,data):
    m=Mesh()
    p=anchor("crossing")
    way=loop(FEATURES["r1389981432"]["outer"])
    out=normal((way[-4]-way[-2]).normalized())
    f=frame(m,p,out)
    data["crossing"]={"center":xy(p),"out":xy(out)}
    # Only the crossing position is supported. Width, lines and the surface
    # treatment of the layer=-1 footway are illustrative, with no tunnel.
    pavement(data,f,0,9,7.36,10,"Path",.061)
    for i in range(-5,6):
        f.box(0,i*.705,.143,6.97,.407,.009,"Stripe")
    for side in (-1,1):
        x=side*4.07
        f.box(x,0,.139,.105,8.07,.009,"Road gold")
        f.box(side*6.09,side*1.84,.145,.44,3.61,.007,"Stripe")
        for d in (-4.91,5.35):
            f.box(0,d,.09,6.7,.57,.021,"Caution")
            for j in range(-12,13):
                for y in (-.135,.135):
                    f.column(j*.256,d+y,.112,.055,.014,"Path",6)
    a,_=entrance("A")
    q=p-out*4.2
    # A single paved aisle to the open columns.
    u=(a-q).normalized()
    w=normal(u)
    g=Face(m,(a+q)*.5-w,(a+q)*.5+w)
    pavement(data,g,0,0,10.71,(a-q).length,"Brick plaza",.056)
    for side in (-1,1):
        for j,mat in ((4.72,"Path"),(5.04,"Dark paving")):
            m.strip(a+w*side*j,q+w*side*j,.19,.062,mat)
    for j in range(1,6):
        center=q+u*j*2.52
        m.strip(center-w*4.72,center+w*4.72,.24,.062,"Path")
    m.object(group,"A 座过街点与步行铺装",DECOR,
             "OSM 过街点，地面衔接、色彩和宽度为示意。没有据 layer=-1 推断隧道形态。")


def waterside(group,data):
    """A radial terrace inside the indentation facing the three crossings."""
    m=Mesh()
    centre=loop([(20.02,135.58)])[0]
    data["shore"]={"center":xy(centre),"radii":[10.7,11.32,11.94,12.56,13.18,15.62,16.24,16.86,17.48],
                   "heights":[.175,.315,.455,.595,.595,.455,.315,.175,.065]}
    f=frame(m,centre,Vector((0,-1,0)))
    def pos(angle,r):
        return f.at(math.cos(angle)*r,-math.sin(angle)*r)
    def band(inner,r,z,mat):
        n=80
        for k in range(n):
            a=k*TAU/n
            b=(k+1)*TAU/n
            c,d=pos(a,r),pos(b,r)
            p,q=pos(a,inner),pos(b,inner)
            # On the lake side keep the bands strictly inside the shoreline.
            if min(c.y,d.y)<133.61 and r>10.7:
                continue
            m.add([p+Z*z,c+Z*z,d+Z*z,q+Z*z],[(0,1,2,3)],mat)
            for x,y in ((c,d),(q,p)):
                m.add([x,y,y+Z*z,x+Z*z],[(0,1,2,3)],"Stone")
            m.strip(c,d,.098,z+.005,"Cap")
    f.column(0,0,.015,10.72,.062,"Brick plaza",80)
    for i,(r,z) in enumerate(zip(data["shore"]["radii"],data["shore"]["heights"])):
        end=(data["shore"]["radii"]+[21])[i+1]
        band(r,end,z,("Ash" if i in (0,1,2,3,5,6,7) else "Dark paving"))
    # Follow the OSM rim rather than fitting a new circle through the water.
    rim=[p.lerp(centre,.075) for p in loop(FEATURES["lake"]["outer"])[21:35]]
    for a,b in zip(rim,rim[1:]):
        rail=Face(m,a,b)
        rail.box(0,0,.065,rail.w+.05,.26,.16,"Cap")
        for z in (.36,.55,.75,.95,1.16):
            rail.box(0,0,z,rail.w+.04,.053,.071 if z>1 else .034,"Steel")
        for s in (-.5,0):
            rail.column(rail.w*s,0,.22,.044,.96,"Rail",7)
        solid(data,rail,0,0,rail.w,.22)
    for x in (-16,16):
        f.column(x,-5,.55,.147,.47,"Graphite")
        f.column(x,-5,.87,.068,5.49,"Steel")
        f.column(x,-5,6.23,.514,.074,"Steel",16)
        f.column(x,-5,6.3,.427,.101,"Lamp",16)
        f.column(x,-5,6.4,.52,.082,"Graphite",16)
        collider(f.at(x,-5),.15,"亲水台灯杆")
    m.object(group,"语心湖弧形亲水台与护栏",DECOR,
             "在 OSM 湖岸内凹处按航拍构建。圆心、层数、高差和护栏为推定占位。")


def court(group,data):
    m=Mesh()
    c=loop([(21.38,-89.79)])[0]
    data["court"]={"center":xy(c)}
    # The dark pavers, diagonal paths and rectangular red foot of the pole
    # are visible in the flyover. The limits of the grass beds are estimates.
    f=frame(m,c,Vector((0,-1,0)))
    for s in (-1,1):
        for d in (-18.4,18.4):
            x=s*12.47
            f.box(x,d,.033,18.67,29.6,.016,"Grass")
            for k in (-1,1):
                f.box(x+9.25*k,d,.047,.196,29.6,.076,"Cap")
                f.box(x,d+14.7*k,.047,18.6,.2,.077,"Cap")
            # Short clipped hedges open onto the middle of each cross-walk.
            for k in (-1,1):
                for j in range(6):
                    t=d+k*(8.97+j*.91)
                    f.box(x,t,.05,1.58,.93,.39,"Shrub")
                    f.box(x,t,.44,1.54,.9,.16+.036*((j+1)%3),"Boxwood")
                solid(data,f,x,d+k*11.245,1.55,5.45)
    for start,end in [((0,-46),(0,47)),((-24,0),(29,0)),
                      ((-22.6,-26.4),(22.65,26.4)),((-22.65,26.4),(22.62,-26.4))]:
        a,b=f.at(*start),f.at(*end)
        u=(b-a).normalized()
        v=normal(u)
        g=Face(m,a,b)
        width=4.4 if start[0]==0 else 2.31
        height=.13 if abs(start[0])>22 and start[1]>0 else .126
        m.strip(a,b,width+.25,height,"Path")
        for s in (-1,1):
            t=v*(width*.5*s)
            m.strip(a+t,b+t,.123,height+.001,"Stone")
        for j in range(1,int(g.w/1.13)):
            pt=a+u*j*1.13
            m.strip(pt-v*(width*.5),pt+v*(width*.5),.028,height+.002,"Dark paving")
        data["paths"].append(rectangle(g,0,0,g.w,width))
    f.box(0,0,.127,11.21,11.21,.02,"Dark paving")
    f.box(0,0,.147,10.69,10.69,.013,"Brick plaza")
    f.box(0,0,.161,3.88,3.18,.181,"Gate stone")
    f.box(0,0,.341,3.51,2.83,.188,"Library red")
    f.box(0,0,.528,3.54,2.86,.078,"Rose granite")
    solid(data,f,0,0,3.88,3.18)
    f.column(0,0,.6,.269,.65,"Steel",16)
    f.column(0,0,1.25,.129,15.61,"Aluminium",16)
    f.column(0,0,16.86,.088,2.1,"Steel",12)
    f.column(0,0,18.95,.132,.2,"Copper",12)
    f.column(.19,0,1.21,.015,17.57,"Steel",6)
    flag(f)
    m.object(group,"A 座中庭与升旗台",DECOR,
             "教学楼庭院实景可见交叉步道、旗杆与红色基座，杆高、花坛、铺地及位置为推定占位")


def flag(f):
    """3 by 2 field and five stars, laid out from the PRC flag specifications."""
    # Parametric points share a finely segmented cloth surface. Both sides
    # face out. A small offset keeps each triangulated star on the material.
    def vertex(x,y,shift=0):
        t=x/30
        d=.249*math.sin(t*7.76+.54)*t+.104*t*math.sin(t*15+y*.117)
        return f.at(.107+.117*x,d+shift,18.84-.117*y-.245*t*t)
    for side in (-1,1):
        for j in range(4):
            for i in range(60):
                p=i*.5
                y=j*5
                pts=[vertex(p,y),vertex(p+.5,y),vertex(p+.5,y+5),vertex(p,y+5)]
                f.m.add(pts,[(0,3,2,1) if side==1 else (0,1,2,3)],"Scarlet")
        for x,y,r in ((5,5,3),(10,2,1),(12,4,1),(12,7,1),(10,9,1)):
            phase=-math.pi*.5 if r==3 else math.atan2(5-y,5-x)
            width=.017*side
            pts=[vertex(x,y,width)]
            for i in range(10):
                a=phase+i*TAU/10
                radius=r*(.381966 if i%2 else 1)
                pts.append(vertex(x+radius*math.cos(a),y+radius*math.sin(a),width))
            f.m.add(pts,[(0,(i+1)%10+1,i+1) if side==1 else (0,i+1,(i+1)%10+1)
                         for i in range(10)],"Gold")


def palm(m,p,h,rng):
    """Feather palms. Arching stems and tapered opposite leaflets."""
    u=Vector((1,0,0))
    stem=Face(m,p-u,p+u)
    stem.column(0,0,.04,.213,h,"Bark",9)
    stem.column(0,0,.04,.296,.63,"Bark",10)
    for i in range(1,int(h/.28)):
        stem.column(0,0,.27*i,.223,.053,"Teak" if i%4 else "Soil",9)
    stem.column(0,0,h-.66,.291,1.03,"Shrub",9)
    phase=rng.uniform(0,TAU)
    scale=min(1.12,h*.165)
    for i in range(14):
        a=phase+i*2.399963
        axis=Vector((math.cos(a),math.sin(a),0))
        across=normal(axis)
        rate=i/14
        spread=scale*(3.53-rate**3*1.74)*rng.uniform(.9,1.1)
        rise=scale*(4.62+1.93*rate)
        droop=scale*(6.9-3.64*rate)
        col=rng.choice(("Frond","Frond","Frond shade") if i<9 else ("Frond","Palm top"))
        def rib(t):
            return p+axis*(spread*t)+Z*(h+rise*t-droop*t*t)
        for j in range(6):
            a,b=rib(j/6),rib((j+1)/6)
            f=Face(m,a-Z*a.z-axis,a-Z*a.z+axis)
            f.angle(0,0,a.z,spread/6,b.z-a.z,.048,.054,"Palm top")
        for j in range(14):
            t=.085+.063*j
            extent=scale*(.28+.466*math.sin(t*math.pi))*(1-.42*t)
            for s in (-1,1):
                a,b=rib(t),rib(t+.066)
                z=rng.uniform(.45,.87)*extent
                c=(a+b)*.5+axis*.381+across*(s*extent)-Z*z
                d=(a+b)*.5+axis*.198+across*(s*extent*.75)-Z*(z*.48)
                # Two faces so underside and tops remain visible in glTF.
                m.add([a,b,c,d],[(0,1,2),(0,2,3)],col)
                m.add([a,b,c,d],[(2,1,0),(3,2,0)],col)
    collider(p,.29,"棕榈")


def greenery(group,data,front):
    m=Mesh()
    rng=random.Random(1844)
    def plant(p,h):
        palm(m,p,h,rng)
        data["palms"].append(xy(p))
    c,out=loop([front["center"],front["out"]])
    f=frame(m,c,out)
    for s in (-1,1):
        for x,d,h in ((3.79,-4.1,7.27),(2.53,-7.23,6.45),(3.61,-14.89,7.21)):
            plant(f.at(x*s,d),h+rng.uniform(-.54,.54))
        for i in range(7):
            x=s*(3.62+.185*math.sin(i*.72))
            d=-1.78-i*1.136
            f.box(x,d,.064,1.83,1.19,.65,"Shrub")
            f.box(x,d,.71,1.793,1.171,.151,"Boxwood")
        solid(data,f,s*3.62,-5.19,1.83,7.96)
    for i in range(14):
        x=(i-6.5)*.404
        f.box(x,-1.58,.065,.432,1.12,.653+.07*math.sin(i*.69),"Shrub")
    solid(data,f,0,-1.53,5.63,1.14)
    c,out=entrance("library")
    f=frame(m,c,out)
    for s in (-1,1):
        for j in range(3):
            d=3.52+3.92*j
            p=f.at(13.86*s,d)
            f.box(s*13.86,d,.025,1.99,2.01,.13,"Stone")
            f.box(s*13.86,d,.151,1.86,1.86,.043,"Soil")
            plant(p,6.24+rng.uniform(-1,1.2))
    c,axis=loop([data["southwest"]["center"],data["southwest"]["out"]])
    f=frame(m,c,axis)
    for x in (-10,10):
        plant(f.at(x,-6.73),7.53)
    # The front courts in the flight over the auditorium and arts building.
    for key,w,d,depth in (("hall",58,12.5,26),("art",33,4,12),("b8",25,4.44,10)):
        c,out=entrance(key)
        f=frame(m,c,out)
        pavement(data,f,0,d,w,depth,"Brick plaza",.051)
        for s in (-1,1):
            f.box(s*(w*.5-.55),d,.052,.27,depth,.008,"Path")
            if key=="hall":
                for i in (0,1):
                    plant(f.at(s*(14.69+i*4.47),4.93),5.7+rng.random()*2.31)
        if key=="hall":
            for d in (10,18,24):
                f.box(0,d,.055,56,.51,.01,"Path")
    c,out=entrance("A")
    f=frame(m,c,out)
    pavement(data,f,0,6.23,82.4,12.1,"Court",.042)
    for s in (-1,1):
        for x,d in ((8.83,6.12),(21.22,11.57),(31.39,6.11)):
            f.box(x*s,d,.024,4.2,3.64,.23,"Stone")
            f.box(x*s,d,.254,4.26,3.73,.096,"Cap")
            f.box(x*s,d,.35,3.84,3.33,.063,"Soil")
            for j in range(21):
                t=j*TAU/21
                a=x*s+1.58*math.cos(t)
                b=d+1.27*math.sin(t)
                f.column(a,b,.41,.36,.36+rng.uniform(0,.17),"Shrub" if j%2 else "Boxwood",7)
            solid(data,f,x*s,d,4.27,3.76)
            plant(f.at(x*s,d),5.78+rng.random()*2)
    m.object(group,"棕榈与入口树池",DECOR,
        "据校方航拍正门、图书馆布置棕榈。数量、间距、铺地以及其余建筑前植物为绿化占位。")


def notice(group,data):
    """Stainless case, between two piers. Graphic content by the viewer."""
    m=Mesh()
    c,out=entrance("A")
    f=frame(m,c+normal(out)*13.92-out*1.06,out)
    data["notice"]={"center":xy(f.o),"out":xy(out)}
    for x in (-2.987,0,2.987):
        f.box(x,0,.08,.169,.23,2.73,"Steel")
        f.box(x,0,.08,.236,.54,.065,"Aluminium")
        f.box(x,0,2.653,.1,.742,.078,"Rail")
    f.box(0,0,.835,6.11,.198,1.563,"Aluminium")
    f.box(0,.043,2.334,6.158,.198,.257,"Steel")
    f.box(0,.03,2.745,6.219,1.061,.105,"Aluminium")
    for x in (-1.47,1.47):
        f.box(x,.112,.938,2.811,.056,1.329,"Jade")
        f.box(x,-.12,.938,2.811,.056,1.329,"Frame")
        f.box(x,.227,2.713,2.193,.129,.051,"Lamp")
    solid(data,f,0,0,6.139,.39)
    m.object(group,"A 座架空层宣传栏",DECOR,
             "参考校方南校区宣传栏照片，具体楼号、摆位和版面均为示意占位")


def create(group,front):
    data={"blocks":[],"paths":[],"palms":[],
          "placeholder":"西南门、B 座打印店和横道采用 OSM 点位，设施细节、景观和步道为占位。"}
    southwest(group,data)
    counter(group,data)
    zebra(group,data)
    waterside(group,data)
    court(group,data)
    notice(group,data)
    greenery(group,data,front)
    return data
