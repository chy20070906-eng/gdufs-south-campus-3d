"""South-campus architectural studies. See docs/sources.md for evidence and limits.

All lengths, placements on specific ring edges, module counts and hidden faces
are modelling choices. Never use these dimensions for surveying or directions.
"""
import math
from mathutils import Vector

from geometry import Mesh, PITCH, SLAB, TAU, Z, normal, collider, FEATURES, ENTRY_SHIFT, loop


class Face:
    """A local east/north facade frame. x runs left to right, d faces out."""
    def __init__(self, mesh, a, b):
        self.m = mesh
        self.o = (a+b)*.5
        self.u = (b-a).normalized()
        self.v = normal(self.u)
        self.w = (b-a).length

    def at(self, x, d, z=0):
        return self.o + self.u*x + self.v*d + Z*z

    def offset(self, x, d, w):
        return Face(self.m, self.at(x-w/2, d), self.at(x+w/2, d))

    def box(self, x, d, z, w, depth, h, mat):
        self.m.box(self.at(x, d), self.u, w, depth, z, h, mat)

    def panel(self, x, d, z, w, h, mat):
        # Front of a glazed panel, gasket or joint. Coplanar backs are omitted.
        p = self.at(x-w/2, d, z)
        u = self.u*w
        self.m.add([p, p+u, p+u+Z*h, p+Z*h], [(0,1,2,3)], mat)

    def angle(self, x, d, z, run, rise, depth, thick, mat):
        # Extruded rectangular member from (x,z) to (x+run,z+rise).
        u = self.u*run + Z*rise
        v = self.v.cross(u).normalized()*thick/2
        p = self.at(x, d+depth/2, z)
        q = p + u
        pts = [p-v,q-v,q+v,p+v]
        self.m.add(pts+[a-self.v*depth for a in pts],
                   [(0,1,2,3), (7,6,5,4), (0,4,5,1), (1,5,6,2), (2,6,7,3), (3,7,4,0)], mat)

    def column(self, x, d, z, r, h, mat, sides=12):
        points = [self.at(x+r*math.cos(TAU*i/sides), d-r*math.sin(TAU*i/sides), z)
                  for i in range(sides)]
        faces = [(i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides)]
        self.m.add(points+[p+Z*h for p in points],
                   faces+[tuple(reversed(range(sides))),tuple(range(sides,2*sides))],mat)

    def glass(self, x, d, z, w, h, bay=1.38, rows=1, trim="Aluminium",
              glass="Teal glass", shade=True):
        """A real curtain grid with slender mullions, transoms and head shadows."""
        n = max(1, round(w/bay))
        self.panel(x,d,z,w,h,glass)
        for j in range(rows):
            y = z+(j+1)*h/rows
            if shade:
                self.panel(x,d+.014,y-min(.41,h/rows*.25),w,min(.41,h/rows*.25),"Dark glass")
            self.panel(x,d+.026,y-.09,w,.09,trim)
        self.panel(x,d+.023,z,w,.085,trim)
        for j in range(n+1):
            self.panel(x+w*(j/n-.5),d+.041,z,.065,h,trim)

    def rail(self, z, d, mat="Steel", height=.93, posts=1.65, balusters=False):
        self.box(0,d,z+height-.05,self.w,.081,.08,mat)
        self.box(0,d,z+.11,self.w,.056,.055,mat)
        n = max(1, round(self.w/posts))
        for i in range(n+1):
            self.panel((i/n-.5)*(self.w-.08),d+.03,z,.066,height,mat)
        if balusters:
            for i in range(n):
                for j in range(1,6):
                    self.panel(((i+j/6)/n-.5)*(self.w-.08),d+.018,z+.13,.032,height-.17,mat)
        else:
            self.box(0,d,z+height*.59,self.w,.045,.042,mat)


# Visible end panels and roof frames are supported directly for B.
# A/D and the positions within the E–G footprint are hypotheses.
ENDS = {"A": {1,3}, "B": {9,13}, "C": {2}, "D": {11,15}}
ORANGE = {"B": {2}, "C": {10}, "D": {1}, "teaching": {33,53,68}}
GALLERIES = {"A": {4}, "B": {4,5}, "C": {6,12}, "D": {18},
             "teaching": {4,6,17,44,45,59,60}, "art": {13,21}}
FINS = {"teaching": {27,39,49,57,64,72}}


def end_wall(key, i):
    return i in ENDS.get(key, ())


def roof_frame(f, h, width=None, span=5.8):
    """Open orange concrete frame carried by pale roof piers."""
    w = min(f.w-.6, width or 14)
    n = max(3,round(w/2.05))
    for side in (-1,1):
        f.box(side*(w/2-.21),-span/2,h,.42,span,3.42,"Ochre")
    for d in (-.12,-span+.15):
        f.box(0,d,h+3.07,w,.45,.58,"Brick")
        for t in (-.24,.24):
            f.box(t*w,d,h,.48,.52,3.25,"Tile")
    for j in range(n+1):
        f.box((j/n-.5)*w,-span/2,h+3.07,.38,span+.34,.52,"Ochre")


def blank(f, h, raised=False):
    """Broad unlettered ceramic end wall. No university logo or inscription."""
    w=f.w
    start=SLAB if raised else 0
    f.box(0,.12,start,w,.39,h+.65-start,"Porcelain")
    f.box(0,.16,start+.03,w,.48,.43,"Stone")
    for i in range(1,14):
        if i*(h+.65)/14>start:
            f.panel(0,.32,i*(h+.65)/14,w,.027,"Seam")
    if w > 20:
        for t in (-.43,.43):
            f.glass(t*w,.33,4,2.13,h-6,1.07,4)
            f.box(t*w+1.22,.45,4,.24,.54,h-6,"Tile")


def classroom(f, h, levels, pitch, mat, blue=False, compact=False):
    """Grouped sash windows, deep jambs, sheet-metal aprons and top-floor openings."""
    w = f.w
    if w < 4.7:
        if w > 2.4:
            f.glass(0,.08,SLAB+.45,1.1,h-SLAB-1.75,1.1,levels-1)
        return
    n = max(1,round((w-.85)/5.95))
    step = (w-.85)/n
    for i in range(1, levels):
        z = i*pitch
        top = i == levels-1
        # Inset blue-grey window groups on the lower stories and individual
        # narrow openings in the continuous light tile band on top.
        upper = top and blue and not compact
        a = n*2 if upper else n
        width = step*.5 if upper else step
        glass_width = width*(.58 if upper else .78)
        height = pitch*(.54 if upper else .505)
        if compact or w < 8:
            f.glass(0,.07,z+1,w-1.7,height,1.5,1,glass="Teal glass" if i%2 else "Reflect")
            f.box(0,.19,z+.88,w-1.4,.41,.13,"Steel")
            for j in range(1,n):
                f.box((j/n-.5)*(w-.85),.12,z+.85,.62,.44,height+.26,mat)
            continue
        for j in range(a):
            x = width*(j+.5-a/2)
            color = "Reflect" if (j+2*i)%5==0 or upper else "Teal glass"
            f.glass(x,.081,z+1.04,glass_width,height,1.18,1,glass=color)
            if blue:
                blinds(f,x,.094,z+1.046,glass_width-.033,height*.735,j*23+i*39)
                if not upper and w>18 and (j%3==1 or (j+i)%7==0):
                    air_unit(f,x+glass_width*.289,.542,z+.19)
            f.panel(x,.13,z+1.04+height*.72,glass_width,.06,"Aluminium")
            if not upper and blue:
                f.box(x,.20,z-.23,width-.14,.56,1.26,"Powder blue")
                for k in range(3):
                    f.panel(x,.488,z+.31+k*.22,width-.22,.092,"Rail")
            f.box(x,.18,z+.92,glass_width+.24,.59,.13,"Steel" if blue else "Tile")
            f.box(x,.20,z+height+1.03,glass_width+.25,.69,.13,"Tile")
        if not upper and blue:
            for j in range(n+1):
                x = (j/n-.5)*(w-.85)
                f.box(x,.23,z-.24,.52,.68,pitch,mat if j%3==0 else "Ash")
        else:
            for j in range(a):
                x = width*(j+.5-a/2)
                for side in (-1,1):
                    f.panel(x+side*glass_width/2,.15,z+1.05,.095,height,"Stone")


def south_face(f,h,levels,pitch):
    """A's street wall. Details use the B photo as a visual analogue.

    Recesses, front glazing plane, metal sunshades and the ventilating
    sash are individual parts. Keep the underside of the pilotis clear.
    The repeating module is tied to the existing interior grid, not a survey.
    """
    n=max(1,round((f.w-.85)/5.95))
    step=(f.w-.85)/n
    # Blue-grey spandrels of the lower storeys sit between tiled piers.
    for i in range(1,levels):
        z=i*pitch
        top=i==levels-1
        count=n*2 if top else n
        span=step*.5 if top else step
        sill=z+(1.07 if top else 1.126)
        height=2.219 if top else 2.046
        width=span*(.539 if top else .867)
        # Horizontal return at the top of the recessed glazing.
        f.box(0,.151,z+3.291,f.w-.42,.538,.643,"Tiles 95" if top else "Cornice")
        if top:
            f.box(0,.187,z-.342,f.w-.42,.619,1.43,"Tiles 95")
            f.box(0,.182,z+3.61,f.w-.42,.636,h-z-3.123,"Tiles 95")
        for j in range(count):
            x=(j+.5-count/2)*span
            code=j*23+i*39
            u=width*.5
            for s in (-1,1):
                # White vertical reveal and graphite rubber stops.
                f.box(x+s*(u+.075),.318,sill-.044,.15,.517,height+.127,"Tiles 95")
                f.box(x+s*(u-.028),.164,sill,.063,.16,height,"Aluminium")
                f.panel(x+s*(u-.078),.201,sill,.04,height,"Recess")
            if top:
                for s in (-1,1):
                    fw=(span-width-.297)*.5
                    f.box(x+s*(span-fw)*.5,.189,sill-.016,fw-.009,.632,height+.049,"Tiles 95")
            else:
                # Six powder-coated rails, open at the top and bottom, with
                # narrower supports under each condenser. No printed brands.
                f.box(x,.13,z-.234,span-.328,.496,1.25,"Sheet steel")
                f.panel(x,.387,z+.162,width,.869,"Rail")
                for k in range(6):
                    f.box(x,.484,z+.196+k*.147,width+.092,.197,.079,"Louvre")
                    f.panel(x,.586,z+.245+k*.147,width+.076,.031,"Aluminium")
                for s in (-1,1):
                    f.box(x+s*(u-.166),.424,z+.162,.05,.113,.884,"Rail")
                if j%3==1 or (j+i)%7==0:
                    air_unit(f,x+width*.283,.621,z+.202)
            # Cast stone drip edge, shadow line and underside of the head.
            f.box(x,.337,sill-.118,width+.296,.677,.127,"Stone")
            f.box(x,.423,sill-.012,width+.289,.561,.039,"Cap")
            f.box(x,.271,sill+height,width+.284,.551,.12,"Lintel")
            f.box(x,.431,sill+height+.069,width+.314,.692,.107,"Tiles 95")
            f.box(x,.714,sill+height+.057,width+.295,.073,.064,"Soffit")
            f.panel(x,.096,sill,width,height,"Arcade sash")
            if code%5!=0:
                for q,s in enumerate((-1,1)):
                    w=width*(.087+.063*((code+q*2)%5))
                    dx=x+s*(width-w)*.5
                    f.panel(dx,.108,sill+.021,w,height*.724,"Voile")
                    for k in range(3):
                        f.panel(dx+(k-1)*w*.262,.114,sill+.021,.018,height*.724,"Lintel")
            c=2 if top else 5
            sep=width/c
            for k in range(1,c):
                f.box(x+(k-c*.5)*sep,.164,sill,.061,.113,height,"Aluminium")
                f.panel(x+(k-c*.5)*sep-.024,.224,sill,.017,height,"Enamel")
            f.box(x,.164,sill+height*.718,width,.131,.079,"Aluminium")
            f.box(x,.147,sill+.029,width,.174,.072,"Aluminium")
            f.panel(x,.145,sill+height-.102,width,.108,"Recess")
            # A few awning lights left ajar. Pitch is a rendering choice.
            if code%3==0:
                width2=sep-.065
                px=x+((code%7)%c+.5-c*.5)*sep
                y=sill+height-.066
                a=f.at(px-width2/2,.407,y-.412)
                b=f.at(px+width2/2,.407,y-.412)
                top0=f.at(px-width2/2,.237,y)
                top1=f.at(px+width2/2,.237,y)
                f.m.add([a,b,top1,top0],[(0,1,2,3)],"Reflect")
                f.box(px,.409,y-.463,width2,.059,.053,"Steel")
                for s in (-1,1):
                    x0=px+s*(width2*.5-.019)
                    v=Face(f.m,f.at(x0,.322-1),f.at(x0,.322+1))
                    v.angle(.084,0,y-.439,-.169,.446,.04,.042,"Steel")
    for j in range(n+1):
        x=(j-n*.5)*step
        f.box(x,.286,SLAB,.49,.621,(levels-1)*pitch-SLAB-.25,
              "Tiles 95" if j%4==0 else "Sheet steel")
        for s in (-1,1):
            f.box(x+s*.206,.608,SLAB,.061,.051,(levels-1)*pitch-SLAB-.29,"Aluminium")
        if j%4==2:
            pipe=(levels-1)*pitch-.135
            f.column(x,.712,SLAB,.064,pipe-SLAB,"Enamel",10)
            for k in range(1,levels-1):
                for y in (.15,2.342):
                    f.column(x,.712,k*pitch+y,.075,.076,"Steel",10)
                    f.box(x,.608,k*pitch+y,.161,.21,.058,"Aluminium")
            f.box(x,.632,SLAB,.17,.235,.148,"Enamel")


def blinds(f,x,d,z,w,h,code):
    """Asymmetric pale curtains behind selected window panels."""
    if code%5 in (0,3):
        return
    for i,side in enumerate((-1,1)):
        width=(.13+.041*((code+2*i)%5))*w
        mid=x+side*(w-width)*.5
        f.panel(mid,d,z,width,h,"Curtain" if code%4 else "Sky")
        for j in range(3):
            f.panel(mid+width*(j-1)*.257,d+.005,z,.026,h,"Trim")


def air_unit(f,x,d,z):
    # Mounting brackets, casing, fan, ribs, drain and exposed conduit.
    for sign in (-1,1):
        f.box(x+.41*sign,d+.278,z-.07,.053,.57,.063,"Steel")
        f.box(x+.41*sign,d+.059,z-.07,.053,.117,.33,"Steel")
    f.box(x,d+.289,z,1.116,.44,.72,"Tile")
    f.box(x+.35,d+.519,z+.34,.282,.046,.31,"Enamel")
    f.panel(x+.35,d+.55,z+.382,.189,.051,"Frame")
    # Fan disc in the elevation plane.
    hub=f.at(x-.168,d+.522,z+.351)
    pts=[hub+(f.u*math.cos(i*TAU/14)+Z*math.sin(i*TAU/14))*.302 for i in range(14)]
    f.m.add(pts,[tuple(range(14))],"Graphite")
    for i in range(7):
        f.panel(x-.168,d+.535,z+.092+i*.086,.612,.018,"Aluminium")
    f.panel(x-.16,d+.54,z+.293,.111,.11,"Steel")
    f.box(x+.645,d+.209,z+.144,.204,.121,.153,"Tile")
    f.angle(x+.596,d+.19,z+.172,.288,.61,.079,.074,"Enamel")
    f.box(x+.889,d+.179,z+.764,.072,.077,.492,"Enamel")


def flag_front(f,h):
    """Five pairs on the courtyard side with punched openings above.

    The school flyover at 74 s and the A court anniversary photograph show
    the orange frame with blue spandrels under a pale upper storey. The
    position, scale and unseen returns are design assumptions.
    """
    x=-8.04
    w=35.6
    bay=w/5
    a=x-w/2
    b=x+w/2
    strip=16.61
    f.panel(x,.079,SLAB,w,h-SLAB-.61,"Porcelain")
    f.box(x,.215,strip,w+.42,.66,.453,"Ash")
    f.box(x,.28,12.07,w,.59,1.39,"Ochre")
    f.box(x,.28,15.96,w,.59,.726,"Ochre")
    f.box(x,.31,3.82,w,.67,1.21,"Ochre")
    for j in range(6):
        s=a+j*bay
        f.box(s,.231,3.8,.83,.73,12.87,"Ochre")
        f.box(s,.148,17.07,.389,.45,4.18,"Porcelain")
    for j in range(5):
        s=a+(j+.5)*bay
        f.box(s,.264,13.4,1.38,.602,2.61,"Ochre")
        for side in (-1,1):
            t=s+side*bay/4
            for k in (1,2,3,4):
                z=PITCH*k
                width=1.84 if k==3 else (2.86 if k<3 else 3.03)
                if k==3:
                    f.box(s+side*(bay*.5-.627),.273,13.35,.822,.629,2.66,"Ochre")
                if k<3:
                    f.box(t,.145,z+.11,2.97,.259,.747,"Powder blue")
                    f.panel(t,.307,z+.787,2.89,.073,"Steel")
                f.glass(t,.131,z+.91,width,2.389,1.23,1,"Aluminium",
                        "Teal glass" if (j+k+side)%3 else "Reflect")
                blinds(f,t,.146,z+.91,width,2.035,j*3+k+side)
                f.panel(t,.191,z+2.735,width,.041,"Tile")
                f.box(t,.224,z+.807,width+.157,.539,.101,"Enamel")
        for k in (1,2):
            z=PITCH*k
            f.box(s,.137,z+.103,.234,.387,PITCH-.114,"Tile")
            f.box(s,.194,z+3.283,bay-.72,.49,1.023,"Tile")
            f.box(s,.266,z+3.27,bay-.71,.637,.186,"Enamel")
    f.offset(x,.024,w).rail(17.07,.768,"Steel",.917,1.178,True)
    f.box(x,.241,20.66,w+.88,1.177,.293,"Rim")
    for lo,hi in ((-f.w/2,a-.418),(b+.418,f.w/2)):
        wing=f.offset((lo+hi)/2,0,hi-lo)
        classroom(wing,h,5,PITCH,"Porcelain",False,compact=hi-lo<6)
    for s in (b+.53,b+4.32,b+12.16):
        f.column(s,.472,4.127,.086,16.71,"Porcelain",8)
    for j in (1,2,3):
        air_unit(f,b+1.194,.283,j*PITCH+.19)


def b_return(f,h):
    """Clock-side stair turret and two narrow tiled window stacks."""
    w=f.w
    mid=-w*.031
    f.panel(0,.07,SLAB,w,h-SLAB+.31,"Ochre")
    f.box(mid,.592,SLAB,4.78,1.383,h-SLAB+1.47,"Ochre")
    f.glass(mid,1.306,4.62,2.17,h-4.18,1.1,8,"Aluminium","Shade")
    f.box(mid,.614,h+1.34,4.96,1.55,.181,"Rim")
    for sign in (-1,1):
        x=mid+sign*5.772
        f.box(x,.25,SLAB,6.46,.55,1.07,"Brick")
        for j in range(1,5):
            z=j*PITCH
            f.glass(x,.087,z+1.01,5.71,2.141,1.044,1,"Aluminium","Teal glass")
            blinds(f,x,.105,z+1.021,5.69,2.03,2*j+sign)
            f.box(x,.244,z+3.229,6.46,.511,1.027,"Ochre")
            f.box(x,.331,z+3.143,6.64,.679,.129,"Aluminium")
            f.panel(x,.181,z+2.781,5.68,.06,"Enamel")
            air_unit(f,x+sign*2.25,.292,z+.29)
        for s in (-1,1):
            f.box(x+s*3.031,.21,SLAB,.57,.612,h-SLAB+.22,"Ochre")
        ew=sign*(w/2-(abs(x)+3.31))
        if abs(ew)>.23:
            f.box(sign*w/2-ew*.5,.276,SLAB,abs(ew),.593,h-SLAB+.38,"Ochre")
    f.box(0,.28,h+.311,w+.35,.76,.117,"Rim")



def court_windows(f,h):
    """The orange window wall opposite the clock, visible in the courtyard."""
    w=f.w
    f.box(0,.12,SLAB,w,.43,h-SLAB,"Porcelain")
    f.box(0,.38,SLAB,w*.80,.51,h-7.29,"Brick")
    for j in range(1,5):
        z=j*PITCH+.82
        for k in range(7):
            x=(k-3)*w*.108
            width=w*(.070 if j in (3,4) else .094)
            d=.65 if j<4 else .35
            f.glass(x,d,z,width,2.33,.96,1,glass="Reflect" if j%2 else "Teal glass")
            f.box(x,d+.11,z-.12,width+.13,.51,.15,"Tile")
    f.rail(h-.32,.28,"Steel",.81,1.43)


def gallery(f, h, levels=5, pitch=PITCH, depth=1.88, round_piers=False, portico=False):
    """Projecting exterior corridors with continuous white tile balustrades."""
    w=f.w
    for j in range(1,levels):
        z=j*pitch
        f.panel(0,.045,z-.14,w,pitch-.09,"Recess")
        f.glass(0,.10,z+.67,w-.55,pitch-1.65,1.48,1,glass="Dark glass",trim="Steel")
        f.box(0,depth/2,z-.32,w,depth+.22,.33,"Tile")
        f.box(0,depth-.02,z-.03,w,.19,.79,"Porcelain")
        f.offset(0,0,w-.03).rail(z+.75,depth-.05,"Steel",.37,1.7)
        f.box(0,depth-.15,z+pitch-.55,w,.24,.27,"Tile")
        for t in (.31,.57,.81):
            f.box(0,depth*t,z+pitch-.395,w,.087,.09,"Steel")
    n=max(1,round(w/6))
    for j in range(n+1):
        x=(j/n-.5)*(w-.55)
        if round_piers:
            f.column(x,depth-.36,SLAB,.28,h-SLAB,"Porcelain")
        else:
            f.box(x,depth-.36,SLAB,.49,.48,h-SLAB,"Porcelain")
        if portico and abs(x)>4.9 and 0<j<n:
            f.box(x,depth-.36,.01,.52,.51,SLAB,"Porcelain")
            f.box(x,depth-.36,.03,.57,.56,.39,"Stone")
            collider(f.at(x,depth-.36),.402,"廊柱")
    f.box(0,depth/2,h-.36,w+.32,depth+.81,.49,"Porcelain")


def stair_block(f, h, wide=False, lake=False):
    """Terracotta end return with slim glazing and a shadow gap over the pilotis."""
    w = f.w
    z = 4.37
    d = 1.84 if lake else 1.19
    color = "Apricot" if lake else "Brick"
    f.box(0,d/2,z,w,d,h-z+.87,color)
    f.box(0,d/2,z-.19,w,d,.22,"Ash")
    f.box(0,d/2,h+.83,w+.09,d+.09,.11,"Tile")
    slit = min(5.1 if lake else 3.12, w*.34)
    x = -w*.205 if lake else (-w*.275 if not wide else w*.1)
    if not lake:
        f.glass(x,d+.08,z+1.98,slit,h-z-2.53,1.15,4,glass="Reflect")
        for side in (-1,1):
            f.box(x+side*slit/2,d+.14,z+1.96,.19,.41,h-z-2.42,"Tile")
    if wide:
        for t in (-.37,-.235,.29,.39):
            for j in range(1,5):
                f.glass(w*t,d+.054,j*PITCH+1.17,1.09,1.93,1.1,glass="Dark glass")
        f.box(x,d/2,h+.43,slit+1.55,d+.42,2.0,"Ochre")
    if lake:
        # In the school album's close view the deep vertical screen is
        # next to two recessed groups of windows with metal eyebrow shades.
        # Keep the number of visible apertures separate from the floor bands.
        top=h-1.45
        f.panel(x,d+.032,z+.29,slit+2.13,top-z,"Recess")
        f.glass(x,d+.071,z+.34,slit,top-z-.21,slit/2,3,"Aluminium","Reflect")
        for t in (-1,1):
            f.box(x+t*(slit*.5+.66),d+.38,z,1.06,.98,top-z+.31,"Apricot")
            f.box(x+t*(slit*.5-.04),d+.19,z+.31,.21,.38,top-z-.12,"Aluminium")
        for k in range(67):
            f.panel(x,d+.14,z+.48+k*(top-z-.59)/67,slit,.073,"Steel")
        for k in range(4):
            f.box(x,d+.23,z+.39+k*(top-z-.31)/3,slit,.39,.23,"Sunshade")
        f.box(x,d+.24,z+.19,.17,.39,top-z-.02,"Aluminium")
        f.box(x,d+.41,top+.16,slit+2.46,.86,h-top+.66,"Ochre")
        for zz in (7.21,14.13):
            xw=w*.227
            f.glass(xw,d+.073,zz,w*.279,2.42,.79,1,"Tile","Dark glass")
            f.panel(xw,d+.16,zz+1.86,w*.279,.088,"Tile")
            for i in range(3):
                f.box(xw,d+.48,zz+2.49+i*.071,w*.309,.95,.056,"Rail")
            for t in (-.122,.122):
                f.angle(xw+t*w,d+.52,zz+2.50,.03,.29,.85,.066,"Steel")
        f.box(w*.457,d-.28,z,.59,1.16,h-z+3.46,"Ochre")
        f.box(w*.442,d+.02,z+1.74,w*.072,.75,h-z-1.51,"Apricot")
    # At grade all piers sit within the existing wall buffer.
    for t in (-.45,.45):
        f.box(t*w,.06,0,.67,.46,z,"Porcelain")
        if lake:
            f.box(t*w,d-.24,.03,.58,.56,z-.03,"Tile")
            collider(f.at(t*w,d-.24),.41,"架空柱")


def wing_return(f,h,at_start):
    """Orange side return at the projecting bays, open balconies behind."""
    side=-1 if at_start else 1
    w=min(7.16,f.w-.04)
    edge=f.offset(side*(f.w-w)/2,0,w)
    edge.box(0,.05,4.24,w,.62,h-3.43,"Apricot")
    edge.box(0,.11,4.14,w,.71,.12,"Ash")
    for z in (7.21,14.13):
        edge.glass(0,.40,z,w*.62,2.42,.82,1,"Tile","Dark glass")
        edge.box(0,.62,z+2.49,w*.71,1.12,.14,"Steel")
        edge.panel(0,.48,z+1.86,w*.62,.08,"Tile")
    if f.w-w > 1.0:
        recess=f.offset(-side*w/2,0,f.w-w)
        gallery(recess,h,depth=1.35)
        recess.box(side*recess.w*.19,1.47,6.02,3.03,.42,h-5.27,"Apricot")
        recess.box(side*recess.w*.19,1.53,h,.41,.45,3.45,"Ochre")


def flights(f, z, pitch, run, x, d, depth, step_count=12):
    """Two flights including treads, railings and the half-landing."""
    for k, sign in enumerate((1,-1)):
        bottom = z+k*pitch/2
        y = d-depth*k
        start = x-sign*run/2
        f.angle(start,y,bottom-.12,sign*run,pitch/2,depth,.23,"Ash")
        for j in range(step_count):
            f.box(start+sign*run*(j+.5)/step_count,y,bottom+j*pitch/(2*step_count)-.05,
                  run/step_count+.02,depth,.16,"Tile")
        f.angle(start,y+depth/2,bottom+.87,sign*run,pitch/2,.059,.066,"Steel")
        for j in range(5):
            f.box(start+sign*run*j/4,y+depth/2,bottom+j*pitch/8,.051,.053,.88,"Steel")
        f.box(start-sign*.46,d-depth/2,bottom-.17,1.02,depth*2,.20,"Tile")


def clock(group, feature, ring):
    """Clock and switchback stair visible in two published campus views.

    The school identifies the clock on B's roof, four faces, diameter ~4 m.
    Precise corner alignment and indices are approximate. Hands use the shaft
    as pivot. The web viewer updates them without rotating the entire tower.
    """
    m=Mesh()
    glass=Mesh()
    anchor=ring[5]
    u=(ring[5]-ring[4]).normalized()
    o=anchor-u*3.74-normal(u)*2.13
    f=Face(m,o-u*3.59,o+u*3.59)
    # The clock tower overlaps the circulation core. Its crown is above
    # the occupied levels, never a solid cuboid cutting across the stairwell.
    f.box(0,-.4,21.64,7.12,5.74,14.30,"Tile")
    # Concrete base is recessed to the OSM wall. The projecting stair is above it.
    f.box(0,1.99,0,7.10,.58,SLAB,"Recess")
    f.glass(0,2.39,.32,6.18,3.40,1.29,2,glass="Teal glass")
    f.box(0,2.56,SLAB,6.09,.23,22.6,"Dark glass")
    # Slim glazed shaft and the visible concrete stair zigzags behind the glass.
    for i in range(6):
        flights(f,SLAB+i*3.85,3.85,3.87,0,3.77,.65)
    for i in range(7):
        f.box(-3.05+6.1*i/6,4.22,SLAB,.082,.16,22.94,"Aluminium")
    for i in range(13):
        f.box(0,4.23,SLAB+i*1.90,6.1,.13,.067,"Aluminium")
    glass.box(f.at(0,4.21),u,6.02,.022,SLAB,22.86,"Lobby glass")
    f.box(-3.29,3.21,SLAB,.55,2.24,32.28,"Tile")
    f.box(3.34,3.21,SLAB,.54,2.24,32.30,"Tile")
    f.box(0,3.31,26.56,7.13,1.99,9.50,"Porcelain")
    f.box(3.63,3.31,SLAB,.63,2.25,33.29,"Apricot")
    f.box(-3.61,3.32,SLAB,.35,2.03,32.74,"Ochre")
    f.box(-3.61,-.43,21.62,.35,6.72,14.91,"Ochre")
    f.box(3.63,-.43,21.62,.63,6.72,15.44,"Apricot")
    for side in (-1,1):
        f.box(side*3.98,2.39,SLAB,.08,.12,31.40,"Burnt sienna")
    for z in (28.0,34.0):
        f.box(0,.47,z,8.19,9.39,.24,"Brick")
        f.box(0,.46,z+.23,8.25,9.49,.071,"Ash")
    # Each dial is built from raised indices and two hands in a vertical plane.
    dials=((u,4.33),(-u,3.30),(-f.v,3.99),(f.v,3.82))
    for face,(axis,depth) in enumerate(dials):
        front=o+normal(axis)*depth
        side=Face(m,front-axis*3.20,front+axis*3.20)
        side.box(0,0,28.36,6.4,.094,5.60,"Clock")
        z=31.17
        for j in range(12):
            a=j*TAU/12
            dx,dz=math.sin(a),math.cos(a)
            side.angle(dx*1.51,.113,z+dz*1.51,dx*.49,dz*.49,.14,
                       .214 if j%3==0 else .128,"Graphite")
        for label,j,r,weight,offset in (("时针",10+10/60,1.2,.158,.196),("分针",2,1.71,.106,.296)):
            a=j*TAU/12
            dx,dz=math.sin(a),math.cos(a)
            hand=Face(Mesh(),front-axis,front+axis)
            hand.angle(-.28*dx,offset,z-.28*dz,dx*(r+.28),dz*(r+.28),.068,weight,"Graphite")
            obj=hand.m.object(group,"钟楼"+str(face+1)+label,feature,
                "据校方四面指针型墙钟公告。指针形制为占位，静态模型停在 10:10。")
            pivot=side.at(0,offset,z)
            shift=pivot-obj.location
            for vertex in obj.data.vertices:
                vertex.co-=shift
            obj.location=pivot
            obj["clockHand"]="hour" if label=="时针" else "minute"
            obj["clockNormal"]=[float(k) for k in side.v[:2]]
            obj["clockAngle"]=a
        side.box(0,.366,z-.13,.26,.063,.26,"Steel")
    f.column(3.55,3.71,37,.059,2.96,"Steel")
    note="B 座五楼楼顶，四面指针型墙钟直径约 4 米。具体位置、高度、指针造型和时间为占位。"
    m.object(group,"钟楼与折返楼梯",feature,note)
    glass.object(group,"钟楼玻璃",feature,note)


def lab_wing(f, h, broad, index):
    """Paired ribbon windows, with an additional screened bay on wide blocks."""
    w, d = f.w, 4.64
    f.box(0,d/2,SLAB,w,d,17.10-SLAB,"Apricot")
    f.box(0,d/2,17.10,w,d,.15,"Porcelain")
    # A contrasting blue fascia wraps the cantilever at the first landing.
    f.box(0,d/2,3.61,w+.21,d+.42,.61,"Powder blue")
    f.box(0,d+.21,4.16,w+.21,.14,.085,"Steel")
    if broad:
        centres=(-w*.359, .053*w, .337*w)
        screen=-w*.16
        f.panel(screen,d+.024,4.22,2.84,16.92,"Recess")
        for j in range(9):
            f.box(screen+(j-4)*.32,d+.19,4.22,.074,.34,h-4.7,"Steel")
        for j in range(26):
            f.box(screen,d+.25,4.41+j*.644,2.91,.38,.078,"Aluminium")
    else:
        centres=(-.236*w,.236*w)
    # A mix of light curtains and unobscured panes is visible from the lake.
    for col,x in enumerate(centres):
        width=4.20 if broad and col==0 else 6.13
        for row in range(3):
            z=5.26+row*PITCH
            f.glass(x,d+.025,z,width,2.31,1.03,glass="Reflect",shade=False)
            for k in range(6 if width>5 else 4):
                if (row*11+col*5+index*7+k*3)%8<2:
                    continue
                u=x+(k-(2.5 if width>5 else 1.5))*width/(6 if width>5 else 4)
                cm="Curtain" if (row+k+index)%4 else "Sky"
                f.panel(u,d+.044,z+.08,.935,1.66,cm)
            f.box(x,d+.13,z+1.68,width,.21,.107,"Tile")
            f.box(x,d+.16,z+2.31,width+.22,.46,.13,"Tile")
            f.box(x,d+.12,z-.095,width+.22,.33,.12,"Ash")
            for s in (-1,1):
                f.box(x+s*width/2,d+.11,z,.114,.26,2.32,"Tile")
    f.box(0,(d-.32)/2,17.24,w,d-.32,h-17.58,"Recess")
    f.glass(0,d-.28,17.30,w-.09,h-17.73,1.68,2,"Aluminium","Sky",False)
    for j in range(4):
        f.box(0,d-.034,17.39+j*.94,w+.08,.56,.074,"Steel")
    n=round(w/2.89)
    for j in range(n+1):
        f.box((j/n-.5)*(w-.12),d-.05,17.29,.077,.54,h-17.64,"Steel")
    # The side walls of the orange block are visible from the bridge approaches.
    for side in (-1,1):
        for j in range(1,5):
            f.box(side*(w/2-.045),d*.46,PITCH*j-.23,.12,d*.95,.23,"Ash")


def lab_gallery(f,h,double):
    """An upper exterior gallery, inset behind the exposed stairs and piers."""
    w=f.w
    # The rear of the stair appears light or shaded according to its direction.
    # Its depth and the allocation of single/twin flights remain illustrative.
    f.panel(0,.021,SLAB,w,h-SLAB,"Recess")
    for j in range(1,5):
        z=j*PITCH
        f.glass(0,.061,z+.69,w-.19,2.54,1.32,1,"Aluminium","Dark glass")
        f.box(0,1.065,z-.37,w,2.20,.37,"Porcelain")
        f.box(0,2.03,z,w,.16,.64,"Tile")
        f.offset(0,0,w-.02).rail(z+.63,2.03,"Steel",.46,1.52)
    groups=2 if double else 1
    for k in range(groups):
        x=(k-.5*(groups-1))*w*.445
        run=min(7.86,w*.337)
        for level in range(1,5):
            z=level*PITCH
            # Full-height white landings, slab ends and metal rails.
            for side in (-1,1):
                mid=x+side*(run*.5+.72)
                f.box(mid,3.24,z-.43,1.49,2.61,.43,"Porcelain")
                f.offset(mid,0,1.49).rail(z,4.51,"Steel",1.04,1.1,True)
            if level==4:
                continue
            start=x-run*.5
            # A full flight crosses an entire storey. Top and bottom landings
            # connect to the return walk against the recessed window line.
            f.angle(start,3.37,z-.21,run,PITCH,1.92,.32,"Ash")
            f.angle(start,4.34,z-.15,run,PITCH,.195,.45,"Porcelain")
            for step in range(24):
                f.box(start+(step+.5)*run/24,3.37,z+step*PITCH/24-.076,
                      run/24+.022,1.79,.17,"Tile")
            for rise in (.30,.58,1.0):
                f.angle(start,4.32,z+rise,run,PITCH,.053,.057,"Steel")
            for post in range(9):
                f.box(start+run*post/8,4.32,z+PITCH*post/8,.073,.077,1.02,"Steel")
    if not double:
        for s in (-1,1):
            width=(w-run-2.88)*.5
            sub=f.offset(s*(w-width)/2,0,width)
            for l in range(1,5):
                z=l*PITCH
                sub.box(0,3.24,z-.46,width,2.61,.46,"Porcelain")
                sub.rail(z,4.49,"Steel",1.05,1.41,True)


def lab_front(group,feature,a,b,h,access):
    """Model the changing widths in the 57th anniversary album's lake views."""
    wall,walks,roof=Mesh(),Mesh(),Mesh()
    f,g,r=Face(wall,a,b),Face(walks,a,b),Face(roof,a,b)
    stride=f.w/5
    modules=[]
    for i in range(5):
        centre=(i-2)*stride
        width=stride*(.56 if i%2 else .394)
        modules.append((centre-width*.5,centre+width*.5))
        lab_wing(f.offset(centre,0,width),h,i%2,i)
        r.box(centre,3.04,h-.41,width+.11,6.19,.70,"Rim")
    for i,(left,right) in enumerate(zip(modules,modules[1:])):
        x=(left[1]+right[0])*.5
        gap=right[0]-left[1]
        if i!=2:
            lab_gallery(g.offset(x,0,gap),h,i==1)
        canopy=r.offset(x,0,gap)
        canopy.box(0,1.12,h-.41,gap,2.32,.70,"Rim")
        canopy.box(0,5.41,h-.41,gap,1.56,.70,"Rim")
        for k in range(7):
            canopy.box((k/6-.5)*gap,3.46,h-.41,.58,2.51,.70,"Rim")
        # Stand the piers clear of the model approaches to the bridges.
        for k in range(5):
            t=(k-2)*gap*.166-(2.42 if i==0 else 0)
            if i==2:
                foot=loop([access["towers"][k]])[0]
                t=(foot-canopy.o).dot(canopy.u)
            canopy.column(t,5.29,.02,.375,h-.37,"Porcelain",14)
            canopy.column(t,5.29,.03,.402,.26,"Stone",14)
            collider(canopy.at(t,5.29),.403,"实验楼圆柱")
    for sign in (-1,1):
        width=modules[0][0]+f.w/2
        centre=sign*(f.w-width)/2
        gallery(g.offset(centre,0,width),h,depth=3.92,round_piers=True)
        r.box(centre,3.05,h-.41,width+.18,6.22,.70,"Rim")
        # At each end the oversail runs beyond the last white column.
        r.column(centre,5.29,0,.38,h-.37,"Porcelain",14)
        collider(r.at(centre,5.29),.38,"实验楼圆柱")
    r.box(0,6.17,h-.375,f.w+1.09,.33,.74,"Sunshade")
    r.box(0,6.34,h+.32,f.w+1.10,.09,.085,"Steel")
    note="校方实验楼照片与 57 周年图集可见橙色墙体、宽窄不同的窗组、开敞外梯、圆柱与通檐。分段位置、层高与梯段数量为推定占位。"
    for mesh,title in ((wall,"临湖窗组与百叶"),(walks,"临湖外廊与楼梯"),(roof,"临湖圆柱与挑檐")):
        mesh.object(group,title,feature,note)


def library_front(f,h):
    """South library, plaza side. School flyover 06–10 s and 44 s.

    From left to right: bookend, tall shaded entrance with four silver
    columns, service bays below the fin bank, then the lower return. The
    placement along the OSM wall and every dimension are approximations.
    """
    c=ENTRY_SHIFT["library"]
    stone="Rose granite"
    crown=h-3.22
    left=-f.w/2
    # Meet the setback at the projected return wall, derived from OSM.
    limit=(loop(FEATURES["library"]["outer"])[1]-f.o).dot(f.u)
    def wall(a,b,z,top,d=1.02):
        f.box((a+b)/2,.06,z,b-a,.45,top-z,stone)
        f.box((a+b)/2,(d+.21)/2,max(z,SLAB)-.012,b-a,d-.21,top-max(z,SLAB),stone)
        if z<.2:
            f.box((a+b)/2,.22,.02,b-a,.12,.34,"Stone")
    f.glass((left+limit)/2,.06,SLAB,limit-left-.20,h-SLAB-.19,1.04,10,"Steel","Mirror")
    for j in range(16):
        x=left+1.55+(limit-left-3.1)*j/15
        f.box(x,.18,crown-.02,.54,.51,h-crown,"Enamel")
        f.box(x,.26,crown+1.73,.61,.55,.09,"Steel")
    f.glass(left+3.5,.22,1.12,6.8,crown-1.36,1.29,6,"Aluminium","Shadow glass")
    for j in range(19):
        f.box(left+3.55,.55,2.42+j*1.062,7.07,.65,.14,"Silver zinc")
    a,b=c-12.32,c+12.32
    wall(left+6.89,a,.018,crown,1.72)
    wall(b,-4.16,.02,crown,1.73)
    wall(a,b,crown-2.73,crown,1.74)
    f.box(a-4.78,.97,crown-4.45,9.52,1.64,1.79,"Recess")
    f.glass(a-4.78,1.814,crown-4.32,9.35,1.49,1.86,1,"Steel","Shadow glass")
    f.glass(c,.3,SLAB,b-a,crown-SLAB-2.7,1.59,7,"Steel","Mirror")
    for j in (1,2,3,4):
        z=4.36*j
        f.box(c,.43,z-.29,b-a,.63,.47,"Aluminium")
        f.box(c,.68,z-.04,b-a,.30,.13,"Enamel")
    # Recessed doors and high-level window grids sit behind the columns.
    for sign in (-1,1):
        f.glass(c+sign*7.96,.24,.12,7.86,3.86,1.27,2,"Aluminium","Shadow glass")
        f.box(c+sign*8.02,.29,.14,.108,.17,3.51,"Sunshade")
        f.box(c+sign*8.02,.3,1.14,7.9,.14,.055,"Enamel")
    for j in range(4):
        x=c+(j-1.5)*7.58
        f.column(x,1.77,.08,.54,crown-2.78,"Silver zinc",24)
        collider(f.at(x,1.77),.60,"图书馆 · 金属圆柱")
        f.column(x,1.77,.07,.60,.32,"Steel",20)
        f.column(x,1.77,crown-3.28,.57,.464,"Aluminium",20)
        for k in range(1,11):
            f.column(x,1.77,1.81*k,.546,.037,"Steel",18)
    # Three separate canopies with glazed panels and suspended edge steel.
    for j in (-1,0,1):
        x=c+7.58*j
        f.box(x,2.83,6.189,7.36,5.39,.11,"Reflect")
        for end in (-1,1):
            f.box(x+end*3.67,2.84,5.94,.15,5.71,.41,"Aluminium")
            f.box(x+end*3.67,5.68,5.94,.21,.15,.43,"Steel")
            q=Face(f.m,f.at(x+end*3.55,1.55),f.at(x+end*3.55,5.58))
            q.angle(-q.w/2,.01,7.71,q.w,-1.32,.075,.073,"Steel")
        for k in range(10):
            f.box(x+(k-4.5)*.751,2.85,6.05,.079,5.62,.29,"Silver zinc")
        f.box(x,5.6,6.11,7.48,.22,.25,"Enamel")
        f.box(x,5.61,6.02,7.48,.24,.07,"Steel")
        for k in (1.62,4.79):
            f.box(x,k,5.99,5.84,.092,.064,"Lamp")
    # Five deep openings below one continuous vertical sun screen.
    start,finish=-.75,limit-5.76
    span=finish-start
    mid=(start+finish)*.5
    wall(-3.53,start,.05,crown,.99)
    wall(finish,limit,.05,crown,1.14)
    wall(start,finish,8.01,9.97,1.12)
    f.glass(mid,.25,9.91,span,crown-9.86,1.25,5,"Steel","Mirror")
    for k in range(6):
        x=start+k*span/5
        wall(x-.811,x+.811,.06,8.03,1.04)
        if k<5:
            center=x+span/10
            f.glass(center,.22,.18,span/5-1.61,7.86,1.57,2,"Steel","Shadow glass")
            f.box(center,.66,3.93,span/5-1.55,.93,1.76,stone)
            f.box(center,.68,3.73,span/5-1.62,1.04,.21,"Steel")
    for j in range(17):
        x=start+.46+j*(span-.92)/16
        f.box(x,.94,9.94,.48,1.6,crown-9.94,"Aluminium")
        f.box(x,1.71,9.97,.644,.18,crown-9.95,"Enamel")
        for k in range(1,7):
            f.panel(x,1.824,9.94+k*1.965,.65,.042,"Steel")
    # Lower wing has a deeper rhythm and no red frame.
    right=f.w/2
    center=(right+limit)*.5
    width=right-limit
    f.glass(center,.16,.24,width-.52,16.94,1.28,6,"Steel","Mirror")
    for k in range(11):
        x=limit+.73+(width-1.46)*k/10
        f.box(x,.84,3.89,.482,1.6,13.92,"Aluminium")
        f.box(x,1.68,3.87,.67,.17,13.91,"Enamel")
        if not k%2:
            f.box(x,.17,.1,.61,.48,3.82,"Steel")
    f.box(center,.91,17.32,width,2.08,.58,"Silver zinc")
    # Floating eave with narrow panel divisions and splayed end projection.
    length=limit-left+5.28
    x=(left+limit)/2
    f.box(x,2.32,h-.33,length,6.1,.60,"Silver zinc")
    f.box(x,5.38,h-.31,length,.15,.61,"Steel")
    f.box(x,5.448,h-.23,length,.085,.41,"Sunshade")
    for j in range(55):
        xx=x+(j/54-.5)*(length-.17)
        f.box(xx,2.43,h-.374,.046,6.21,.051,"Steel")
        f.panel(xx,5.509,h-.31,.039,.58,"Steel")


def hall_front(f,h):
    """Flyover 10–14 s. Separate masonry cheeks frame the glazed atrium."""
    half=f.w/2
    stone="Hall stone"
    cap=h-1.95
    f.glass(0,.07,SLAB,26.1,h-SLAB-3.55,1.46,4,"Steel","Shadow glass")
    f.box(0,.68,cap-2.41,25.41,1.55,1.62,"Porcelain")
    f.box(0,.48,cap-.85,28.22,1.06,.178,"Sunshade")
    for side in (-1,1):
        x=side*(half-1.46)
        f.glass(x,.512,.08,2.9,h-.78,1.47,10,"Steel","Mirror")
        f.box(x,.27,.02,3.06,.421,.39,"Stone")
        for j in range(11):
            f.box(x,.608,.17+1.693*j,2.89,.24,.086,"Steel")
        for j in (-1.42,0,1.42):
            f.box(x+j,.61,.09,.083,.272,h-.52,"Steel")
        x=side*(12.75+(half-15.62)*.5)
        w=half-15.58
        f.box(x,.098,.03,w,.47,SLAB,stone)
        f.box(x,.65,SLAB,w,1.54,h-SLAB+.31,stone)
        f.box(x,.297,.02,w,.083,.34,"Stone")
        f.box(side*(half-2.6),.62,h-.88,5.4,1.62,1.29,stone)
        f.box(side*12.88,.61,SLAB,.59,1.78,cap-SLAB+.92,stone)
        f.box(side*9.54,.11,.04,.46,.52,3.92,"Enamel")
        f.box(side*6.56,.11,.04,.62,.52,3.92,"Enamel")
        for dx in (6.56,9.55,12.52):
            f.box(side*dx,.55,SLAB,.66,1.24,cap-4.72,"Porcelain")
        f.box(side*9.51,.56,3.93,6.24,1.18,.79,"Porcelain")
        f.box(side*9.51,.56,7.5,6.24,1.18,.82,"Porcelain")
        f.glass(side*4.39,.186,.12,3.73,3.69,1.21,2,"Steel","Mirror")
    f.box(0,.56,7.91,13.4,1.18,1.02,"Porcelain")
    f.box(0,.74,7.46,13.2,1.69,.45,"Aluminium")
    f.box(0,1.54,7.43,13.2,.27,.24,"Sunshade")
    f.box(0,.64,4,13.18,1.24,.57,"Stone")
    for x in (-9.61,-3.48,3.48,9.61):
        f.column(x,2.62,.056,.462,cap-.24,"Enamel",24)
        f.column(x,2.62,.04,.508,.32,"Stone",20)
        f.column(x,2.62,cap-.46,.535,.31,"Sunshade",24)
        collider(f.at(x,2.62),.51,"凤鸣会堂 · 正面白柱")
    # Shallow oval metal overhang. The fascia is continuous around its ends.
    n=84
    pts=[f.at(16.58*math.cos(i*TAU/n),1.91-3.55*math.sin(i*TAU/n),cap-.24) for i in range(n)]
    f.m.add(pts+[p+Z*.54 for p in pts],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
            +[tuple(reversed(range(n))),tuple(range(n,2*n))],"Silver zinc")
    for x in range(-12,14,2):
        f.box(x,2.22,cap-.299,.102,2.79,.085,"Lamp")


def hall_vault(f,h):
    """Ribbed silver barrel over the deep auditorium, with closed gable ends."""
    span=55
    run=38.4
    q=Face(f.m,f.at(0,-4.6),f.at(0,-4.6-span))
    profile=[]
    for i in range(33):
        t=i/32
        profile.append((span*(t-.5),h+.41+4.52*4*t*(1-t)))
    # Extrude each segment across the entire hall. Narrow raised strips
    # follow the same curve all the way from front parapet to back.
    for (x,z),(u,v) in zip(profile,profile[1:]):
        q.angle(x,0,z,u-x,v-z,run,.126,"Silver zinc")
        for j in range(65):
            d=(j-32)*(run-.20)/64
            a=q.at(x,d-.036,z+.064)
            b=q.at(u,d-.036,v+.064)
            off=q.v*.072
            q.m.add([a,b,b+off,a+off,a+Z*.068,b+Z*.068,b+off+Z*.068,a+off+Z*.068],
                [(0,4,5,1),(4,7,6,5),(3,2,6,7)],"Enamel")
    for side in (-1,1):
        pts=[q.at(x,side*run*.5,z) for x,z in profile]
        pts+=[q.at(span*.5,side*run*.5,h+.27),q.at(-span*.5,side*run*.5,h+.27)]
        q.m.add(pts,[tuple(range(len(pts)))[::side]],"Enamel")
        for i in range(13):
            t=i/12
            d=-1.2-t*11.86
            f.box(side*(14.6-5.34*t),d,h+.35,5.83,1.04,.32+t*1.82,"Rim")


def arts_curve(f,h,i):
    """Short OSM facets form the curve. Keep the entrance open on edge 7."""
    w=f.w
    main=5<=i<=9
    front=i==7
    mat="Art tile"
    if not front:
        f.box(0,.07,.02,w,.39,SLAB,mat)
        f.box(0,.18,.03,w,.24,.27,"Stone")
    f.box(0,.17,SLAB,w+.02,.59,h-SLAB+.22,mat)
    f.box(0,.26,h-.17,w+.04,.69,.39,mat)
    if main:
        width=w-.26
        f.glass(0,.51,4.19,width,12.61,1.04,6,"Steel","Mirror")
        for k in range(3):
            f.box(0,.599,4.22+k*4.2,w,.232,.46,"Aluminium")
        # Vertical fins stop below a row of small punched openings.
        for k in (-1,0,1):
            x=k*w/3
            f.glass(x,.56,17.46,.97,2.63,.96,1,"Aluminium","Shadow glass")
            f.box(x-.56,.54,17.46,.19,.42,2.71,mat)
            f.box(x,.97,3.97,.331,.94,13.66,"Aluminium")
            f.box(x,1.42,3.97,.42,.14,13.76,"Enamel")
            for j in range(4):
                f.panel(x,1.506,5.83+j*3.19,.43,.062,"Steel")
        f.box(0,1.137,3.71,w+.28,2.46,.57,"Stone")
        f.box(0,2.334,3.94,w+.20,.23,.66,"Enamel")
        for j in range(9):
            x=(j/8-.5)*w
            f.box(x,2.04,4.25,.58,.53,.58+.11*math.cos(x*5+i),"Jade")
        if not front:
            f.glass(0,.36,.11,w-.25,3.53,1.18,2,"Steel","Shadow glass")
        else:
            # A dark rectangular display projecting over the recessed portal.
            f.box(0,2.62,3.50,11.58,.52,5.78,"Graphite")
            f.panel(0,2.895,3.71,11.26,5.36,"Graphite")
            f.box(0,2.741,3.464,11.64,.43,.129,"Steel")
            for sign in (-1,1):
                f.box(sign*4.08,2.23,.06,.68,.78,3.92,"Steel")
                f.box(sign*4.08,2.638,.47,.56,.071,2.71,"Enamel")
                f.box(sign*4.08,2.68,.78,.47,.036,.57,"Brick")
                collider(f.at(sign*4.08,2.23),.51,"德馨楼 · 入口屏幕立柱")
    else:
        bays=3 if i==4 else 5
        for j in range(bays):
            x=(j-(bays-1)/2)*2.36
            for k in range(5):
                z=k*PITCH+.93
                f.glass(x,.594,z,1.28,2.52,.66,1,"Steel","Mirror")
                f.box(x,.673,z,.084,.21,2.56,"Steel")
                f.box(x,.636,z-.09,1.34,.29,.118,"Stone")
        sign=-1 if i==4 else 1
        f.box(sign*(w/2-2.22),.138,.07,4.53,.63,h+1.28,mat)
        f.box(sign*(w/2-2.22),.502,SLAB,4.53,.87,h+1.28-SLAB,mat)
        f.box(sign*(w/2-.14),.51,SLAB,.29,1.22,h+1.43-SLAB,mat)
        if i==10:
            f.glass(w/2-2.18,1.01,.36,1.79,h-.8,.896,10,"Steel","Mirror")
            for j in range(5):
                f.box(w/2-2.18,1.16,3.83+4.2*j,2.15,.48,.24,"Steel")



def arts_road_front(f, h):
    """Road-facing study inferred from the official gate and tree-pit views.

    The building on the right looking at the library matches this OSM edge.
    The stone jambs carry small square glass-block inserts. The band of
    louvres across the top returns over the narrow vertical sun screens.
    """
    width=f.w
    frame=width*.75
    clear=frame-13.2
    side=(width-frame)*.5
    for sign in (-1,1):
        end=f.offset(sign*(width-side)/2,0,side)
        for i in range(1,5):
            z=PITCH*i
            end.box(0,.10,z,side,.43,1.18,"Tile")
            end.glass(0,.13,z+1.2,side-.83,2.72,1.34,1,"Aluminium","Reflect")
            end.panel(0,.19,z+3.15,side-.83,.085,"Aluminium")
            end.box(0,.24,z+1.1,side-.2,.46,.12,"Seam")
        x=sign*(frame-6.6)/2
        f.box(x,.08,.03,6.6,.46,h+.18,"Sandstone")
        f.box(x,.37,SLAB,6.6,.82,h+.21-SLAB,"Sandstone")
        for row in range(11):
            z=1.45+row*1.83
            d=.34 if z<SLAB else .806
            for j in (-1,0,1):
                xx=x+j*1.68
                f.panel(xx,d,z,.63,.63,"Steel")
                for i in (1,2):
                    f.panel(xx-.315+i*.21,d+.014,z,.023,.63,"Ash")
                    f.panel(xx,d+.014,z+i*.21,.63,.023,"Ash")
    f.box(0,.31,h-1.29,clear,1.03,1.51,"Sandstone")
    f.glass(0,.11,SLAB,clear-.21,h-SLAB-1.42,1.43,4,"Steel","Reflect")
    for j in range(1,5):
        f.box(0,.24,PITCH*j-.19,clear,.55,.38,"Ash")
    for j in range(16):
        x=(j/15-.5)*(clear-.46)
        f.box(x,.57,SLAB,.34,1.30,h-SLAB-1.44,"Porcelain")
        f.box(x,1.20,SLAB,.36,.15,h-SLAB-1.44,"Sunshade")
        if abs(x)>5.7:
            f.box(x,.01,.04,.37,.49,SLAB,"Ash")
    for j in range(13):
        f.box(0,.72,h-4.92+.27*j,clear,.66,.106,"Sunshade")
    f.box(0,1.09,SLAB,clear,2.39,.44,"Ash")


def civic(f, key, h, front):
    """Incomplete exterior studies. Names and footprint have stronger evidence."""
    w=f.w
    if key=="b8":
        if not front:
            if w > 30:
                f.glass(0,.1,4.43,w-5,4.88,1.53,2)
                for i in range(-5,6):
                    f.box(i*4.68,.22,4.05,.81,.78,5.45,"Sandstone")
            else:
                f.box(0,.08,SLAB,w,.33,h-SLAB,"Sandstone")
                for i in (-.34,.34):
                    f.glass(i*w,.27,SLAB+1,1.68,4.75,.84,2)
            return
        # Glazed lobby with a pale portal. Dark flank colour is inferred
        # from the low building at left in the front-gate photograph.
        centre=22.8
        cheek=(w-centre)/2
        f.glass(0,.077,SLAB,centre,h-SLAB-.74,1.96,3,"Steel","Teal glass")
        for s in (-1,1):
            x=s*(centre+cheek)/2
            f.box(x,.15,.02,cheek,.34,SLAB,"Burnt sienna")
            f.box(x,.47,SLAB,cheek,1.21,h-SLAB+.16,"Burnt sienna")
            f.panel(x,1.10,SLAB+.06,cheek-2.2,1.35,"Recess")
            for j in range(6):
                f.box(x,1.21,SLAB+.15+j*.223,cheek-2.27,.29,.08,"Steel")
            f.box(s*5.71,.05,0,.94,.48,5.29,"Ash")
            f.box(s*5.71,.47,SLAB,.94,1.10,1.48,"Ash")
            for i in (7.9,10.8):
                f.box(s*i,.18,SLAB,.41,.68,h-SLAB-.34,"Aluminium")
            for i in range(6):
                f.panel(s*(6.8+i*.158),.33,SLAB,.062,3.01,"Teak")
        f.box(0,.47,3.37,12.34,1.11,1.91,"Ash")
        f.box(0,2.36,h-.65,centre+2.42,5.11,.98,"Sunshade")
        f.box(0,4.88,h-.68,centre+2.63,.21,.31,"Steel")
    elif front:
        hall_front(f,h)
    elif w > 17:
        n=max(2,round(w/5.25))
        f.box(0,.14,SLAB,w,.46,h-SLAB,"Sandstone")
        for i in range(n):
            x=(i+.5-n*.5)*w/n
            f.glass(x,.38,SLAB+1,1.37,h-SLAB-3,.71,3,"Steel","Dark glass")
            f.box(x-.93,.4,SLAB,.42,.71,h-SLAB-.44,"Granite")


def architectural_roof(roof,key,ring,h):
    """Distinct skyline volumes. The B8 roof steps are conjectural."""
    segment={"hall":2,"b8":3,"art":3,"library":8}.get(key)
    if segment is None:
        return
    f=Face(roof,ring[segment],ring[(segment+1)%len(ring)])
    if key=="hall":
        hall_vault(f,h)
    elif key=="b8":
        for k in range(3):
            f.box(0,-12.4,h+.31+k*.66,48-7*k,18-4*k,.73,"Ash" if k<2 else "Steel")
    elif key=="art":
        for x in (-23.3,22.9):
            f.box(x,-6.6,h+.3,6.43,7.5,2.21,"Tile")
            f.box(x,-6.6,h+2.5,7.0,8.1,.32,"Steel")
    elif key=="library":
        f.box(0,-10.50,h+.35,75,14.2,1.32,"Steel")
        f.box(0,-10.50,h+1.66,76,15.1,.38,"Sunshade")
        for i in range(8):
            f.box((i-3.5)*8.1,-10.50,h+2.03,6.3,11,.14,"Reflect")


def facade_layers(f, roof, key, r, i, h, pitch, levels, base):
    """Dispatch by known footprint edge. All interior courtyards stay open."""
    w=f.w
    if r:
        classroom(f,h,levels,pitch,base,compact=True)
        return
    if end_wall(key,i):
        blank(f,h,key in ("A","C"))
        roof_frame(roof,h+.35)
    elif key=="teaching" and i==16:
        flag_front(f,h)
    elif key=="A" and i==2:
        south_face(f,h,levels,pitch)
        # Mark the ends of the long wall next to the open ground storey.
        for s in (-1,1):
            x=s*(f.w/2-.27)
            f.box(x,.42,SLAB,.59,.96,h-SLAB+.47,"Ochre")
            f.column(x-s*.49,.607,SLAB,.073,h-SLAB+.10,"Enamel",7)
        f.box(0,.40,h-.76,f.w+.15,.95,.26,"Tile")
    elif key=="B" and i==2:
        b_return(f,h)
    elif i in ORANGE.get(key,()):
        stair_block(f,h,wide=key in ("B","D"),lake=key=="teaching")
        if key=="teaching":
            roof_frame(roof,h+.83,width=12.6)
    elif key=="teaching" and any(abs(i-k)==1 for k in ORANGE[key]):
        wing_return(f,h,i-1 in ORANGE[key])
    elif key=="teaching" and i==19:
        court_windows(f,h)
    elif i in GALLERIES.get(key,()):
        # Do not run the corridor slab through the glazed clock stair.
        if key=="B" and i==4:
            gallery(f.offset(-3.72,0,w-7.44),h,levels,pitch,portico=True)
        elif key=="B" and i==5:
            gallery(f.offset(3.66,0,w-7.32),h,levels,pitch)
        else:
            gallery(f,h,levels,pitch,portico=key not in ("A","C") and i in (4,12,16,18,19))
    elif key=="library" and i==8:
        library_front(f,h)
    elif key in ("hall","b8"):
        civic(f,key,h,i==(2 if key=="hall" else 3))
    elif key=="art" and 4<=i<=10:
        arts_curve(f,h,i)
    elif key=="art" and i==3:
        arts_road_front(f,h)
    elif key=="C" and i==11:
        classroom(f,h,levels,pitch,"Tile")
        bay=f.offset(2.5,0,7.6)
        bay.box(0,.51,SLAB,bay.w,1.33,h-SLAB+.30,"Brick")
        bay.glass(0,1.21,SLAB+.88,4.4,h-SLAB-1.97,1.11,4)
        for k in range(4):
            bay.box(0,1.26,k*pitch+SLAB+2.02,4.53,.61,.34,"Tile")
    elif key=="library" and w>15:
        f.glass(0,.08,SLAB+.62,w-2.69,h-SLAB-1.25,1.32,5,"Steel","Teal glass")
        for k in range(15):
            f.box(0,.36,SLAB+1.41+k*1.28,w-2.52,.74,.15,"Aluminium")
        n=round(w/6)
        for j in range(n):
            f.box((j/n-.5)*w+.51,.33,SLAB,.69,1.19,h-SLAB,"Granite")
    else:
        blue=key in ("A","B","C","D") or i in FINS.get(key,())
        classroom(f,h,levels,pitch,base,blue,compact=w<8 or (key=="teaching" and w<10))
