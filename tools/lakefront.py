"""Walkable exterior gallery and straight stair flights in the centre bay."""
from math import ceil
from architecture import Face
from geometry import Mesh, PITCH, FLOOR, loop
from floorplan import at


def facade(group,feature,a,b,plan):
    gallery=plan["gallery"]
    m=Mesh()
    face=Face(m,a,b)
    root=gallery["frame"]
    def v(s,d):
        return loop([at(root,d,s)])[0]
    def box(s,d,z,width,depth,h,mat):
        face.box(s-face.w/2,d,z,width,depth,h,mat)
    def rail(s,d,t,h,z):
        f=Face(m,v(s,d),v(t,h))
        f.box(0,0,z-.04,f.w,.136,.174,"Ash")
        f.box(0,0,z+.093,f.w,.04,.043,"Steel")
        f.box(0,0,z+.613,f.w,.04,.043,"Steel")
        f.box(0,0,z+1.018,f.w,.071,.075,"Aluminium")
        count=max(1,ceil(f.w/1.32))
        for j in range(count+1):
            f.box((j/count-.5)*f.w,0,z,.058,.065,1.067,"Steel")
        for j in range(count):
            for k in range(1,5):
                f.box(((j+k*.2)/count-.5)*f.w,0,z+.119,.021,.032,.901,"Steel")

    for level in gallery["floors"]:
        n=level["n"]
        z=FLOOR+(n-1)*PITCH
        # Concrete landings and gallery. There is no floor across either flight.
        for s,t,d,h in level["panels"]:
            over=d>=4.49
            box((s+t)*.5,(d+h)*.5,z-.434,t-s,h-d,.402,
                "Powder blue" if over else "Porcelain")
            box((s+t)*.5,(d+h)*.5,z-.032,t-s,h-d,.032,"Terrazzo")
            if over:
                box((s+t)*.5,h,z-.57,t-s,.123,.541,"Powder blue")
                box((s+t)*.5,h,z-.073,t-s,.149,.088,"Steel")
        for seg in level["rails"]:
            rail(*seg,z)
        (start,end,_,_)=level["panels"][0]
        portal=gallery["gate"]
        mid=portal["at"]
        half=portal["width"]*.5
        for s,t in ((start,mid-half),(mid+half,end)):
            back=face.offset((s+t-face.w)*.5,.019,t-s)
            back.box(0,.011,z+.008,t-s,.121,.945,"Porcelain")
            back.glass(0,.042,z+.96,t-s-.049,2.165,1.37,2,"Aluminium","Dark glass",False)
            back.box(0,.062,z+3.129,t-s,.187,.516,"Porcelain")
        for k in (-1,1):
            box(mid+half*k,.061,z,.153,.252,3.442,"Tile")
            box(mid+half*k,.065,z,.164,.26,.236,"Stone")
        box(mid,0,z+2.878,portal["width"],.316,1.011,"Porcelain")
        box(mid,0,z+2.797,portal["width"]+.122,.341,.086,"Steel")
        box(mid,0,z-.154,portal["width"],.503,.16,"Stone")
        for s in (124.321,134.694,145.071):
            box(s,1.301,z+3.448,1.294,.512,.111,"Aluminium")
            box(s,1.301,z+3.424,1.191,.426,.033,"Lamp")
        # A rainwater pipe and joints on a pier clear of the connecting route.
        for s in (start+.15,end-.15):
            face.column(s-face.w/2,.256,z,.097,PITCH,"Steel",10)
            for j in (1.15,2.85):
                face.column(s-face.w/2,.256,z+j,.118,.086,"Aluminium",10)

    for c in gallery["stairs"]:
        # Real horizontal treads above the inclined soffit. One flight has a
        # mid-landing. Its height interpolation is shared with levels.mjs.
        width=c["width"]
        count=c["steps"]
        step=(c["run"]-c["rest"])/count
        rise=plan["pitch"]/count
        f=Face(m,*loop([at(c,0,0),at(c,0,c["run"])]))
        x0=-f.w/2
        blue=c["low"]==1
        for n in range(c["low"],c["high"]):
            z=FLOOR+(n-1)*PITCH
            for i in range(count):
                dx=x0+(i+.5)*step+(c["rest"] if i>=count/2 else 0)
                h=z+(i+1)*rise
                f.box(dx,0,h-rise-.031,step+.003,width-.041,rise+.031,"Tile")
                f.box(dx-step*.5+.05,0,h,.065,width-.126,.005,"Stone")
            if c["rest"]:
                f.box(0,0,z+PITCH/2-.073,c["rest"],width-.041,.073,"Tile")
            beams=[(x0,z,f.w,PITCH)] if not c["rest"] else [
                (x0,z,step*count/2,PITCH/2),(-c["rest"]/2,z+PITCH/2,c["rest"],0),
                (c["rest"]/2,z+PITCH/2,step*count/2,PITCH/2)]
            for start,h,run,dz in beams:
                f.angle(start,0,h-.178,run,dz,width,.311,"Ash")
                for sign in (-1,1):
                    y=sign*(width/2-.033)
                    f.angle(start,y,h-.149,run,dz,.144,.505,"Powder blue" if blue else "Porcelain")
                    for height in (.246,.652,1.114):
                        f.angle(start,y,h+height,run,dz,.05,.054,"Steel")
                    divisions=ceil(run/1.07)
                    for j in range(divisions+1):
                        f.box(start+run*j/divisions,y,h+dz*j/divisions,.049,.055,1.157,"Aluminium")
        if blue:
            # A solid base excludes low-headroom space below the ground steps.
            for k in range(count):
                x=x0+(k+.5)*step+(c["rest"] if k>=count/2 else 0)
                f.box(x,0,.01,step+.002,width-.106,max(.057,(k+1)*rise-.21),"Porcelain")
            f.box(0,0,.01,c["rest"],width-.106,PITCH/2-.16,"Porcelain")
            f.box(f.w/2+1.36,0,.004,2.72,width-.15,PITCH-.419,"Porcelain")
    m.object(group,"临湖平台与可步行外梯",feature,gallery["placeholder"])
