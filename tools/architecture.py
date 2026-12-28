"""South-campus architectural studies. See docs/sources.md for evidence and limits.

All lengths, placements on specific ring edges, module counts and hidden faces
are modelling choices. Never use these dimensions for surveying or directions.
"""
import math
from mathutils import Vector

from geometry import Mesh, PITCH, SLAB, TAU, Z, normal, collider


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
             "teaching": {4,6,16,17,19,44,45,59,60}, "art": {13,21}}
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


def blank(f, h):
    """Broad unlettered ceramic end wall. No university logo or inscription."""
    w=f.w
    f.box(0,.12,0,w,.39,h+.65,"Porcelain")
    f.box(0,.16,.03,w,.48,.43,"Stone")
    for i in range(1,14):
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
        if not lake:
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

    The photo alignment to B's northeast corner is a hypothesis. The clock
    hands are decorative, and do not display wall time.
    """
    m=Mesh()
    glass=Mesh()
    anchor=ring[5]
    u=(ring[5]-ring[4]).normalized()
    o=anchor-u*3.74-normal(u)*2.13
    f=Face(m,o-u*3.59,o+u*3.59)
    f.box(0,-.4,SLAB,7.12,5.74,32.14,"Tile")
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
    f.box(3.63,.41,SLAB,.63,8.05,33.29,"Apricot")
    f.box(-3.61,.38,SLAB,.35,7.91,32.74,"Ochre")
    for side in (-1,1):
        f.box(side*3.98,.64,SLAB,.08,.12,31.40,"Burnt sienna")
    for z in (28.0,34.0):
        f.box(0,.47,z,8.19,9.39,.24,"Brick")
        f.box(0,.46,z+.23,8.25,9.49,.071,"Ash")
    # Each dial is built from raised indices and two hands in a vertical plane.
    for axis,depth in ((u,4.33),(-u,3.30),(-f.v,3.99),(f.v,3.82)):
        front=o+normal(axis)*depth
        side=Face(m,front-axis*3.20,front+axis*3.20)
        side.box(0,0,28.36,6.4,.094,5.60,"Clock")
        z=31.17
        for j in range(12):
            a=j*TAU/12
            dx,dz=math.sin(a),math.cos(a)
            side.angle(dx*1.66,.113,z+dz*1.66,dx*.56,dz*.56,.14,
                       .24 if j%3==0 else .14,"Graphite")
        for j,r,weight,offset in ((10.14,1.32,.14,.19),(2.0,1.77,.09,.25)):
            a=j*TAU/12
            dx,dz=math.sin(a),math.cos(a)
            side.angle(-.28*dx,offset,z-.28*dz,dx*(r+.28),dz*(r+.28),.10,weight,"Graphite")
        side.box(0,.31,z-.13,.26,.07,.26,"Steel")
    f.column(3.55,3.71,37,.059,2.96,"Steel")
    note="校方钟楼照片可见钟面、浅色塔身、橙色侧板及玻璃楼梯。具体位置、高度、四面表盘和时间均为推定占位。"
    m.object(group,"钟楼与折返楼梯",feature,note)
    glass.object(group,"钟楼玻璃",feature,note)


def lab_front(f,h):
    """Alternating apricot volumes and open circulation bays under one wide eave."""
    w=f.w
    # Number of wings follows the grouped labels A–E. Their widths are inferred.
    stride=w/5
    block=stride*.646
    gap=stride-block
    for i in range(5):
        x=(i-2)*stride
        wing=f.offset(x,0,block)
        wing.box(0,1.33,SLAB,block,2.71,13.39,"Apricot")
        wing.box(0,1.36,16.98,block,2.84,.31,"Tile")
        for j in range(1,4):
            z=j*PITCH
            for t in (-.234,.234):
                width=block*.37
                wing.glass(t*block,2.72,z+1.10,width,1.91,1.35,glass="Reflect")
                wing.panel(t*block,2.77,z+2.44,width,.075,"Aluminium")
                wing.box(t*block,2.82,z+3.02,width+.53,.85,.18,"Tile")
                wing.box(t*block,2.79,z+.99,width+.33,.54,.15,"Ash")
                for k in (-.25,0,.25):
                    wing.box(t*block+k*width,2.81,z+1.04,.093,.26,1.94,"Ash")
        wing.box(0,1.15,17.27,block,2.37,3.69,"Recess")
        wing.glass(0,2.37,17.36,block-.24,3.55,1.47,2,trim="Steel",glass="Teal glass")
        for j in range(7):
            wing.box(0,2.60,17.48+j*.51,block+.08,.53,.081,"Steel")
        for j in range(1,9):
            wing.box((j/9-.5)*block,2.75,17.31,.095,.39,3.79,"Rail")
        wing.box(0,1.58,3.66,block+.66,3.49,.23,"Powder blue")
        for side in (-1,1):
            wing.box(side*(block/2-.17),1.34,17.28,.35,2.71,3.64,"Tile")
        if i == 4:
            continue
        bay=f.offset(x+stride*.5,0,gap)
        # The stairs and the open edge of each balcony are modelled in depth.
        bay.panel(0,.04,SLAB,gap,h-SLAB,"Recess")
        for j in range(1,5):
            z=j*PITCH
            bay.glass(0,.11,z+.42,gap-.32,2.89,1.17,1,glass="Dark glass")
            bay.box(0,1.39,z-.35,gap,2.82,.40,"Porcelain")
            bay.rail(z,2.77,"Steel",1,1.5,True)
            if j<4:
                flights(bay,z,PITCH,6.1,(-1)**i*.88,2.0,1.15)
        for side in (-1,1):
            bay.column(side*(gap/2-.60),2.86,0,.39,h,"Porcelain")
            collider(bay.at(side*(gap/2-.60),2.86),.39,"实验楼圆柱")
            bay.column(side*(gap/2-1.28),2.86,SLAB,.22,h-SLAB,"Porcelain")
        # The projecting concrete eave has real skylight slots.
        bay.box(0,1.1,h-.4,gap,2.28,.66,"Rim")
        for k in range(5):
            bay.box((k/4-.5)*gap,3.23,h-.4,.40,2.10,.66,"Rim")
        bay.box(0,4.36,h-.4,gap+.04,.48,.66,"Rim")
    for sign in (-1,1):
        gallery(f.offset(sign*(w/2-gap/4),0,gap/2),h,depth=2.59,round_piers=True)
    for i in range(5):
        f.box((i-2)*stride,2.09,h-.4,block+.04,5.01,.66,"Rim")
    f.box(0,4.61,h-.38,w+1.1,.27,.65,"Sunshade")
    f.box(0,4.78,h+.21,w+1.1,.075,.12,"Steel")


def library_front(f,h):
    """Granite flanks, tall silver brise-soleil and a floating canopy."""
    w=f.w
    middle=39.0
    flank=12.4
    crown=h-3.31
    f.glass(0,.12,SLAB,w-.4,h-SLAB-.34,1.73,5,"Steel","Dark glass")
    for j in range(5):
        f.box(0,.25,SLAB+j*4.49,w,.43,.17,"Steel")
    for side in (-1,1):
        xc=side*(middle+flank)/2
        f.box(xc,.61,SLAB,flank,1.56,crown-SLAB,"Granite")
        f.box(xc,.005,0,flank,.50,SLAB,"Granite")
        f.box(xc,.71,crown-.29,flank+.08,1.69,.47,"Sandstone")
        x_start=middle*.5+flank
        remaining=w/2-x_start
        xc=side*(x_start+remaining/2)
        f.box(xc,.42,crown-1.68,remaining,.91,1.76,"Granite")
        f.box(side*(w/2-1.82),.47,SLAB,3.64,1.15,crown-SLAB,"Granite")
        for j in range(6):
            x=side*(x_start+1.12+(remaining-5.58)*j/5)
            f.column(x,.035,.08,.47,crown-1.72,"Aluminium",14)
            for k in range(1,9):
                f.column(x,.035,k*2.41,.48,.046,"Steel")
        # One lateral return is sun-screened, the other is open curtain glass.
        if side == 1:
            for j in range(12):
                f.box(xc+j*2.31-12.7,.72,SLAB,.37,1.92,crown-SLAB-1.44,"Sunshade")
        else:
            for j in range(6):
                f.box(xc,.48,SLAB+2.67+j*2.48,remaining-4.75,.65,.094,"Steel")
        f.box(side*(middle/2-.06),.89,8.25,.47,1.93,h-9.32,"Sunshade")
    for j in range(16):
        x=(j/15-.5)*(middle-2.46)
        f.box(x,.95,8.25,.54,1.94,h-9.21,"Aluminium")
        f.box(x,1.89,8.25,.62,.18,h-9.21,"Sunshade")
        for k in (12.70,17.1,21.5):
            f.panel(x,2.0,k,.62,.045,"Steel")
    f.box(0,.89,7.7,middle,1.91,.89,"Granite")
    for x in (-15.8,-9.2,-3.58,3.58,9.2,15.8):
        f.column(x,.02,.09,.50,7.61,"Aluminium",16)
        for k in (1.5,3,4.5,6):
            f.column(x,.02,k,.512,.043,"Steel",16)
    f.box(0,2.57,h-.36,w+6.5,6.39,.59,"Sunshade")
    f.box(0,5.78,h-.33,w+6.62,.15,.58,"Steel")
    for j in range(-21,22):
        f.box(j*2.99,2.64,h-.382,.036,6.15,.031,"Steel")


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
        f.glass(0,.11,SLAB,w-1,h-SLAB-1.12,1.9,4,"Steel","Dark glass")
        for s in (-1,1):
            f.box(s*(w/2-2.27),.53,SLAB,4.54,1.32,h-SLAB+.20,"Granite")
            for i in range(4):
                x=s*(3.45+i*4.12)
                f.box(x,.05,.06,.86,.51,h-1.02,"Sandstone")
                f.box(x,.56,SLAB,.85,.97,h-SLAB-.97,"Sandstone")
        f.box(0,1.87,6.33,w-3.36,4.09,.61,"Ash")
        f.box(0,3.92,6.39,w-3.36,.16,.48,"Steel")
        f.box(0,1.11,h-1.88,w+2.2,2.86,2.07,"Granite")
    elif w > 17:
        n=max(2,round(w/5.25))
        f.box(0,.14,SLAB,w,.46,h-SLAB,"Sandstone")
        for i in range(n):
            x=(i+.5-n*.5)*w/n
            f.glass(x,.38,SLAB+1,1.37,h-SLAB-3,.71,3,"Steel","Dark glass")
            f.box(x-.93,.4,SLAB,.42,.71,h-SLAB-.44,"Granite")


def architectural_roof(roof,key,ring,h):
    """Distinct skyline volumes. The stage-house and roof steps are conjectural."""
    segment={"hall":2,"b8":3,"art":3,"library":8}.get(key)
    if segment is None:
        return
    f=Face(roof,ring[segment],ring[(segment+1)%len(ring)])
    if key=="hall":
        for d,z,w,span,height,c in [(-27,h+.34,38,41,3.4,"Sandstone"),
                                    (-34,h+3.72,30,23,4.5,"Granite"),
                                    (-34,h+8.19,31,24,.38,"Steel")]:
            f.box(0,d,z,w,span,height,c)
        for i in range(5):
            f.box(0,-22.42,h+4.26+i*.44,25,.16,.17,"Steel")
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
        blank(f,h)
        roof_frame(roof,h+.35)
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
            gallery(f,h,levels,pitch,portico=i in (4,12,16,18,19))
    elif key=="lab" and i==9:
        lab_front(f,h)
    elif key=="library" and i==8:
        library_front(f,h)
    elif key in ("hall","b8"):
        civic(f,key,h,i==(2 if key=="hall" else 3))
    elif key=="art" and 5<=i<=9:
        f.glass(0,.07,SLAB+.45,w-.46,h-SLAB-.81,1.26,levels-1)
        f.box(w/2-.14,.21,SLAB,.32,.74,h-SLAB,"Sandstone")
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
