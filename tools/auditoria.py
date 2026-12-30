"""Two purpose-built event spaces. Dimensions and seating counts are estimates.

A single parametric profile generates the floor mesh and the data used by the
traveller. No event recording, slide, crest, production artwork or music is
included. News references and observation dates are listed in docs/sources.md.
"""
from floorplan import rect
from geometry import FLOOR, Mesh
from interiors import frame


def build(group,feature,plan):
    if plan["id"] not in ("hall","b8") or not plan["wells"]:
        return
    hall=plan["id"]=="hall"
    room=plan["wells"][0]
    m,seats,stage=Mesh(),Mesh(),Mesh()
    shell,chairs,scene=(frame(room,mesh) for mesh in (m,seats,stage))
    top=plan["count"]*plan["pitch"]-.23
    width,depth=room["width"],room["depth"]
    lip=23.53 if hall else 9.59
    rise=1.02 if hall else .44
    steps=6 if hall else 3
    run=steps*.387
    edge=lip-run
    blocks=[]
    planks=[]
    rows=[]
    audience={**room,"lip":lip,"rise":rise,"run":run,"blocks":blocks,
              "planks":planks,"rows":rows,"steps":steps,
              "placeholder":"舞台、幕布和座椅参考场地活动照片。席位、尺寸、通道和台阶均为推定占位。"}
    plan["audience"]=audience

    def box(face,x,t,z,w,d,h,mat):
        face.box(x,-t,FLOOR+z,w,d,h,mat)
    def block(x,t,w,d):
        blocks.append(rect(room,x,t,w,d))

    # Two side aisles, two interior aisles and an open transverse approach
    # from the actual lobby. The stage is reached by climbing the front steps.
    def tread(a,b,z,mat):
        planks.append([round(a,5),round(b,5),round(z,5)])
        box(shell,0,(a+b)*.5,0,width-.08,b-a,z,mat)
    if hall:
        tread(0,edge,.019,"Velvet carpet")
        for sign in (-1,1):
            for x in (6.87,14.44):
                for s in (-1,1):
                    box(shell,sign*x+s*.96,edge*.5,.02,.037,edge,.006,"Copper")
    else:
        # Short return steps at the rear let the player walk up from the
        # foyer, and descend along either aisle to the front of the hall.
        for i in range(5):
            tread(i*.407,(i+1)*.407,.137*(i+1),"Ash")
        for i in range(5):
            tread(2.035+1.039*i,2.035+1.039*(i+1),.137*(5-i),"Ash")
        tread(7.23,edge,.018,"Ash")
        # Protect the sides of the raised section.
        for sign in (-1,1):
            block(sign*(width*.5-.173),4.17,.259,8.3)
            box(shell,sign*(width*.5-.173),4.17,.017,.252,8.3,1.112,"Teak")

    for i in range(steps):
        a=edge+.387*i
        z=rise*(i+1)/steps
        tread(a,a+.387,z,"Teak" if hall else "Beech")
        box(shell,0,a+.044,z+.002,width-.19,.037,.005,"Copper")
    tread(lip,depth,rise,"Stage floor")
    for i in range(1,round((depth-lip)/.218)):
        box(scene,0,lip+.218*i,rise+.0005,width-.13,.006,.0015,"Teak")
    for s in (-1,1):
        # Guard and wing panel at the side edge of the stage.
        block(s*(width/2-.15),(depth+edge)*.5,.28,depth-edge)
        box(scene,s*(width/2-.15),(depth+edge)*.5,0,.28,depth-edge,rise+1.15,"Stage wall")

    # Rows of folding seats. Only exposed aisle seats are offered for sitting.
    row_count=17 if hall else 5
    gap=.674 if hall else .763
    centers=((0,16),(-10.59,8),(10.59,8)) if hall else ((0,10),(-7.665,6),(7.665,6))
    for i in range(row_count):
        t=1.38+i*1.059 if hall else 2.39+1.039*i
        z=.026 if hall else (5-i)*.137
        for middle,count in centers:
            block(middle,t+(.11 if not hall else 0),count*gap,.636 if hall else .911)
            rows.append({"x":middle,"t":round(t,4),"z":round(z,4),"count":count,"spacing":gap})
            if not hall:
                box(chairs,middle,t+.458,z+.746,gap*count,.284,.046,"Beech")
                box(chairs,middle,t+.548,z+.534,gap*count,.063,.362,"Frame")
            for j in range(count):
                x=middle+(j-(count-1)*.5)*gap
                # Dark backs and red upholstery in the auditorium, lighter
                # wood backs and long writing surfaces in the lecture hall.
                col="Burgundy" if hall else "Graphite"
                box(chairs,x,t,z,.102,.276,.45,"Graphite")
                box(chairs,x,t,z+.412,gap-.098,.491,.109,col)
                box(chairs,x,t-.219,z+.425,gap-.078,.123,.658,col)
                box(chairs,x,t-.293,z+.486,gap-.12,.051,.518,
                    "Velvet back" if hall else "Beech")
                box(chairs,x,t-.325,z+.856,.171,.015,.083,"Copper" if hall else "Steel")
                box(chairs,x+gap/2,t,z+.60,.074,.489,.092,"Teak" if hall else "Graphite")
                box(chairs,x+gap/2,t+.05,z+.012,.048,.082,.609,"Graphite")
                if j==0:
                    box(chairs,x-gap/2,t,z+.60,.074,.489,.092,"Teak")
            if i%2==0:
                for sign in (-1,1):
                    x=middle+sign*(count*gap/2-.091)
                    box(chairs,x,t-.27,z+.191,.049,.046,.059,"Lamp")

    # Separate the foyer and rear wall. The two openings line up with the
    # entrance runners and the aisles. Higher levels look down over the rail.
    aisle=6.68 if hall else 4.64
    clearance=1.856 if hall else 1.663
    offset=aisle-clearance*.5
    side=width/2-aisle-clearance*.5
    upper=plan["pitch"]-.379
    wall="Stage wall" if hall else "Plaster"
    box(shell,0,-.01,3.33,width,.281,upper-3.33,wall)
    for x,w in ((0,offset*2),(-width/2+side/2,side),(width/2-side/2,side)):
        box(shell,x,-.01,0,w,.28,3.334,wall)
        block(x,-.01,w,.28)
        box(shell,x,.154,.014,w,.049,1.44,"Teak" if hall else "Beech")
        for s in (-1,1):
            box(shell,x+s*w*.283,.174,1.976,w*.269,.122,.999,"Night")
            box(shell,x+s*w*.283,.231,2.011,w*.236,.055,.921,"Mirror")
            for sign in (-.22,0,.22):
                box(shell,x+s*w*.283+w*.241*sign,.271,2.011,.043,.031,.926,"Aluminium")
    for s in (-1,1):
        x=aisle*s
        for sign in (-1,1):
            box(shell,x+sign*(clearance+.15)/2,0,0,.15,.56,3.39,"Walnut")
        box(shell,x,0,3.22,clearance+.43,.59,.206,"Walnut")
        box(shell,x,0,3.49,.728,.47,.246,"Jade")
        box(shell,x,0,3.552,.432,.479,.103,"Lamp")
    # Sound-absorbing sidewalls, panel joints and recessed ceiling fixtures.
    for s in (-1,1):
        x=s*(width*.5+.115)
        block(x,depth*.5,.27,depth)
        box(shell,x,depth*.5,0,.27,depth,top-.22,"Stage wall" if hall else "Plaster")
        for j in range(1,18):
            d=depth/18
            box(shell,x-s*.152,d*(j-.5),.13,.085,d-.031,
                top-1.41 if hall else 1.78,"Teak" if hall else "Beech")
            if hall:
                for z in (2.58,5.23,7.88,10.53,13.18):
                    box(shell,x-s*.22,d*(j-.5),z,.056,d-.036,.067,"Aluminium")
            if j%3==2:
                box(shell,x-s*.226,d*(j-.5),2.92,.157,.335,.791,"Graphite")
                box(shell,x-s*.31,d*(j-.5),3.07,.03,.277,.469,"Lamp")
    box(shell,0,depth*.5,top-.21,width,depth,.18,"Ceiling")
    for j in range(8):
        t=1.5+(depth-2.15)*j/8
        box(shell,0,t,top-.45,width-.44,.462,.263,"Ash")
        for i in range(-3,4):
            box(shell,i*width/8,t,top-.504,.849,.309,.064,"Lamp")
        if j%3==1:
            for i in range(7):
                box(shell,0,t+.447+i*.134,top-.24,3.94,.083,.05,"Steel")
    # The proscenium, rear screen, fabric pleats and suspended instruments.
    casing=12.75 if hall else 7.25
    proscenium=10.43 if hall else 8.13
    d=depth-.117
    block(0,d,width,.282)
    box(scene,0,d,0,width,.229,top-.2,"Graphite")
    y=rise+(5.87 if hall else 2.824)
    sw,sh=(14.03,7.78) if hall else (13.42,4.48)
    box(scene,0,d-.21,y-sh/2-.12,sw+.24,.231,sh+.24,"Night")
    box(scene,0,d-.35,y-sh/2,sw,.052,sh,"Shadow glass")
    audience["screen"]=[0,round(d-.42,4),y,sw,sh]
    box(scene,0,lip+.66,casing-.24,width,.345,top-casing-.013,"Graphite")
    box(scene,0,lip+.46,casing-.18,proscenium*2+.44,.15,1.67,"Night")
    audience["banner"]=[0,lip+.371,casing+.59,proscenium*2,.975]
    for s in (-1,1):
        dx=(width/2-proscenium)*.5
        x=(width*.5-dx)*s
        block(x,lip+.78,2*dx,1.22)
        box(scene,x,lip+.78,rise-.01,2*dx,1.213,casing-rise,"Stage wall")
        for j in range(19):
            box(scene,x,lip+.133,rise+.03+j*(casing-rise)/19,2*dx,.072,.043,"Teak")
        if hall:
            box(scene,x,lip+.011,2.7,2.801,.24,7.68,"Night")
            box(scene,x,lip-.116,5.035,4.885,.193,2.976,"Graphite")
            box(scene,x,lip-.22,5.19,4.548,.051,2.69,"Shade")
            for i in range(7):
                box(scene,x-s*2.07,lip-.064,8.75+i*.346,.823,.565,.315,"Night")
        for j in range(2):
            for k in range(12):
                x=s*(proscenium+.26-k*.131-.26*j)
                box(scene,x,lip+1.24+j*1.32+(k%2)*.11,rise,.156,.21,casing-rise,
                    ("Stage green" if k%2 else "Stage green dark") if hall else
                    ("Burgundy" if k%2 else "Velvet back"))
            block(s*(proscenium-.48-.26*j),lip+1.29+j*1.32,1.66,.389)
    # Podium, raised desk, microphones and monitors. No logos or event content.
    desk=-6.66 if hall else -4.96
    t=lip+1.095
    block(desk,t,1.41,.921)
    box(scene,desk,t,rise,1.05,.774,1.157,"Walnut")
    box(scene,desk,t,rise+1.096,1.41,.91,.177,"Teak")
    box(scene,desk,t-.404,rise+.296,.833,.043,.831,"Jade")
    for s in (-1,1):
        scene.column(desk+s*.39,-t,FLOOR+rise+1.264,.017,.46,"Graphite",7)
        box(scene,desk+s*.39,t,rise+1.7,.061,.113,.071,"Night")
    for i in range(-4,5):
        box(scene,i*(proscenium-.93)/4,lip+1.04,casing-1.05,.516,.45,.763,"Night")
        box(scene,i*(proscenium-.93)/4,lip+.793,casing-.904,.418,.058,.368,"Lamp")
    for mesh,label in ((m,"观众厅与台阶"),(seats,"分区观众席"),(stage,"舞台与幕墙")):
        mesh.object(group,label,feature,audience["placeholder"])
