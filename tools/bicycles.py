"""Original city bicycles and pedestrian lights, with shared riding points.

Only the *presence* of parked cycles at the library and hall comes from the
university footage. These are generic designs without a real fleet or brand.
"""
import math
import random

from geometry import entrance, collider, Mesh, TAU
from architecture import Face
from grounds import xy
from landmarks import frame, solid, pavement, DECOR


def ring(f,x,z,r,w,d,mat,n=20):
    # Thin rolled section in the vertical wheel plane.
    pts=[]
    for i in range(n):
        theta=i*TAU/n
        dx,dz=math.cos(theta),math.sin(theta)
        for offset,depth in ((-w,0),(0,-d),(w,0),(0,d)):
            pts.append(f.at(x+(r+offset)*dx,depth,z+(r+offset)*dz))
    faces=[]
    for i in range(n):
        a,b=i*4,(i+1)%n*4
        for j in range(4):
            k=(j+1)%4
            faces.append((a+j,a+k,b+k,b+j))
    f.m.add(pts,faces,mat)


def bicycle(f,paint,front_basket,gear):
    # 26" road wheels, kickstand, chainstays and a step-through frame.
    for x in (-.538,.538):
        ring(f,x,.405,.306,.026,.026,"Night",20)
        ring(f,x,.405,.277,.013,.013,"Aluminium",18)
        for j in range(6):
            angle=TAU*j/12
            u,v=.274*math.cos(angle),.274*math.sin(angle)
            f.angle(x-u,0,.405-v,u*2,v*2,.008,.008,"Aluminium")
        f.box(x,0,.384,.058,.152,.05,"Graphite")
    ring(f,-.113,.386,.097,.016,.018,"Steel",10)
    for d in (-.042,.042):
        f.angle(-.538,d,.405,.311,.511,.027,.027,paint)
        f.angle(-.538,d,.405,.441,-.018,.028,.031,"Steel")
        f.angle(.538,d,.405,-.092,.424,.034,.034,paint)
    f.angle(-.116,0,.386,-.134,.609,.056,.054,"Graphite")
    f.angle(-.115,0,.386,-.097,.421,.063,.063,paint)
    f.angle(-.193,0,.687,.326,-.166,.051,.051,paint)
    f.angle(.129,0,.521,.303,.368,.049,.049,paint)
    f.angle(-.118,0,.386,.322,.174,.064,.061,paint)
    f.angle(-.106,.103,.381,-.046,-.135,.031,.031,"Aluminium")
    f.box(-.148,.133,.236,.11,.129,.032,"Graphite")
    for d in (-.066,.066):
        f.angle(-.17,d,.372,-.114,-.30,.022,.021,"Graphite")
    f.angle(.448,0,.791,-.061,.352,.042,.042,"Steel")
    f.box(.388,0,1.126,.033,.603,.031,"Aluminium")
    for side in (-1,1):
        f.box(.362,.244*side,1.115,.083,.171,.047,"Night")
    f.box(.512,0,.765,.226,.282,.031,"Graphite")
    f.box(-.284,0,.953,.194,.194,.065,"Velvet back")
    f.box(-.181,0,.958,.192,.08,.042,"Night")
    f.box(-.403,0,.901,.057,.059,.058,"Petal")
    if gear:
        f.box(-.615,0,.744,.443,.162,.033,"Steel")
        f.angle(-.794,0,.745,.261,-.338,.026,.028,"Steel")
        f.box(-.807,0,.705,.039,.087,.057,"Caution")
    if front_basket:
        for y in (.854,.975,1.109):
            for s in (-1,1):
                f.box(.598,.173*s,y,.306,.014,.015,"Graphite")
                f.box(.598+s*.147,0,y,.013,.36,.017,"Graphite")
        for i in range(5):
            for s in (-1,1):
                f.box(.45+i*.073,.171*s,.849,.015,.012,.257,"Graphite")
                f.box(.598+.144*s,(i-2)*.076,.849,.012,.012,.257,"Graphite")
        f.box(.598,0,.841,.294,.348,.021,"Steel")


def lamps(f,positions):
    for x,t in positions:
        f.column(x,t,.05,.167,.77,"Steel",9)
        f.column(x,t,.82,.093,6.36,"Enamel",9)
        for s in (-1,1):
            f.angle(x,t,6.41,s*.887,.784,.065,.06,"Aluminium")
            f.box(x+s*.47,t,7.125,.97,.119,.086,"Enamel")
            f.box(x+s*.994,t,7.198,.894,.391,.152,"Steel")
            f.box(x+s*.994,t,7.156,.743,.311,.05,"Lamp")
        collider(f.at(x,t),.174,"广场路灯")


def build(group,data):
    m=Mesh()
    rng=random.Random(745)
    data["racks"]=[]
    palette=["Jade","Copper","Road gold","Mirror","Library red","Rail","Graphite"]
    for key in ("library","hall"):
        c,out=entrance(key)
        f=frame(m,c,out)
        positions=[(-19.61,6.41,8),(20.01,8.28,6),(39.81,9.1,10)] if key=="library" else [
            (-22.31,9.81,8)]
        lamps(f,[(-21.1,15.2),(25,15.2),(54,15.2)] if key=="library" else [
            (-24,17.9),(24,17.9)])
        for x,t,n in positions:
            width=.873*n+.143
            pavement(data,f,x,t,width+.3,2.549,"Stone",.071)
            for i in range(n+1):
                f.box(x+(i-n*.5)*.873,t,.074,.044,2.48,.005,"Stripe")
            for s in (-1,1):
                f.box(x,t+s*1.16,.074,width,.057,.006,"Stripe")
            solid(data,f,x,t,width,2.19)
            data["racks"].append({"site":key,"center":xy(f.at(x,t)),"out":xy(out),
                                  "width":round(width,3),"count":n})
            for i in range(n):
                p=f.at(x+(i+.5-n*.5)*.873,t+.125*rng.uniform(-1,1))
                direction=(out+f.u*(.18+.049*rng.uniform(-1,1))).normalized()
                if i%5 in (2,3):
                    direction=-direction
                q=Face(m,p-direction,p+direction)
                bicycle(q,rng.choice(palette),i%4!=1,i%3!=0)
    m.object(group,"广场自行车与灯柱",DECOR,
             "校方航拍可见自行车与停车带。车型、泊位数量、灯位和取车互动为原创示意占位")
