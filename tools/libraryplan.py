"""Typical reader functions in the University Town branch.

Titles and storeys follow the public floor index (2022), amended by the
library's announcements 9498 and 9898 for learning spaces and journals (2026).
The circulation scheme, size of void and study areas, and division into rooms
are original modelling choices. No scan or path from the index is bundled.
"""
from math import hypot


def library_spaces(plan,bay,ring,frame,at):
    a,b=ring[8:10]
    axis=[(v-u)/hypot(b[0]-a[0],b[1]-a[1]) for u,v in zip(a,b)]
    inward=[-axis[1],axis[0]]
    offset=hypot(b[0]-a[0],b[1]-a[1])*.5-26.5
    center=[u+v*offset for u,v in zip(a,axis)]
    foyer=frame(center,inward,31.42,18.36)
    plan["foyer"]=foyer

    # Only the 2F floor has a foyer opening. Below it the hall remains
    # walkable. Above it all reading floors are continuous. This double
    # height is a visual interpretation of the lobby photos, not measured.
    opening=frame(at(foyer,.153,2.3),inward,13.972,10.528)
    opening.update(last=2)
    plan["wells"].append(opening)
    foyer["points"]=[]
    def point(tag,mark,name,x,t,w,d,s,q,angle=0,ref="southIndex"):
        loc=frame(at(foyer,x,t-d/2),inward,w,d)
        loc.update(mark=mark,key="library"+tag,label=name,spot=at(foyer,s,q),
                   aim=at(foyer,x,t),pitch=angle,ref=ref)
        foyer["points"].append(loc)
    point("Phoenix","凤","凤凰台 · 文化墙",0,11.68,11.92,1.478,0,1.66,.063,"lib6625")
    point("Desk","台","总服务台",6.529,7.855,1.316,5.801,4.858,7.222,-.121)
    point("Self","借","自助借还书区",3.327,4.079,1.138,.884,3.327,2.887,-.328)
    point("Lockers","柜","存包处",-10.32,5.774,3.18,.829,-10.32,4.028,-.081)

    def row(i,s,width,depth,zone,locations):
        for level,item in enumerate(locations,1):
            if not item:continue
            key,title,mode,*extra=item
            kind={"shelves":"stacks","periodicals":"reading","terminal":"pc",
                  "hall":"lecture","cafe":"foyer","study":"reading",
                  "salon":"meeting","print":"pc","lounge":"foyer",
                  "heritage":"exhibit","exhibit":"exhibit","archive":"stacks",
                  "pods":"meeting","conference":"meeting"}[mode]
            o=bay(i,s,width,depth,zone,kind,level,level)
            o["key"]="library"+key
            use=o["uses"][0]
            current={"Public":"lib9898","Journals":"lib9898","Research":"lib9498"}
            use.update(title=title,ref=current.get(key,"southIndex"),scope="floor",library=mode)
            if extra:use.update(also=extra[0])
            if mode=="hall":
                # The rear view (news 92877) shows a tall, raked auditorium
                # with a centre aisle. A model void supplies its headroom.
                opening=frame(at(o,0,.1),o["forward"],width-.22,depth-.2)
                opening.update(first=3,last=3,enclosed=True,key="libraryUpperHall")
                plan["wells"].append(opening)
                use["high"]=True
                use["tiers"]=dict(start=-width/2+6.492,step=1.346,rows=14,rise=.123,
                    stage=dict(edge=-width/2+4.572,end=1.429,depth=depth,step=.362,steps=3,rise=.126))

    # The front wing, the broad rear reading wing and their corner are
    # assigned related uses without guessing seat capacity or shelf marks.
    row(8,10.29,18.637,9.251,"转角",[
        ("Lounge","休闲区","lounge"),
        ("Salon","悦读沙龙室","salon","lib8386"),
        ("Volunteers","志愿者之家","conference"),
        ("Study4","自修区","study"),
        ("Collection","程贤章收藏陈列室","exhibit"),
        ("Display","展示厅","exhibit"),
    ])
    row(8,36.961,18.155,10.007,"前区",[
        None,None,("Search3","书目检索区 · 咨询处","terminal"),
        ("Search4","书目检索区 · 咨询处","terminal"),
        ("Search5","书目检索区 · 咨询处","terminal"),
        ("Newspaper","广外羊晚图书中心","periodicals"),
    ])
    row(8,65.309,12.734,9.807,"中段",[
        ("Print1","自助打印区","print"),
        ("Print2","自助打印区","print"),
        ("Check3","自助借还书区","terminal"),
        ("Catalog4","中文编目组","conference"),
        ("Catalog5","外文及期刊编目组","conference"),
        ("Office","馆长值班室","conference"),
    ])
    row(8,82.446,20.72,11.719,"阅览",[
        ("Cafe","云山书吧","cafe"),
        ("Reception","接待室","conference"),
        ("Research","研习间 · 四人及六人研习舱","pods"),
        ("Foreign1","外文借阅区 1","shelves","lib9898"),
        ("Foreign2","外文借阅区 2","shelves","lib9898"),
        ("History","校史馆","heritage"),
    ])
    row(8,106.731,26.786,12.417,"端翼",[
        None,("Auditorium","多功能报告厅","hall","92877"),
    ])
    row(5,18.638,21.487,9.478,"端部",[
        ("Public","公共阅览区","study"),
        ("Study2","自修区","study"),
        ("Study3","自修区","study"),None,("Journals","期刊阅览区","periodicals"),
        ("Periodicals","过刊阅览区","periodicals"),
    ])
    row(5,47.064,29.631,17.981,"主阅览",[
        ("Media","多媒体阅览区","terminal"),
        None,("Chinese1","中文借阅区 1","shelves","lib9898"),
        ("Chinese2","中文借阅区 2","shelves","lib9898"),
        ("Chinese3","中文借阅区 3","shelves","lib9898"),
        ("Archive6","密集书库","archive"),
    ])
    row(2,11.8,14,10.8,"内院",[
        ("Study1","自修区","study"),
        ("Service","咨询推广部","conference"),
        ("Buffer","缓存架","shelves"),None,
        ("Special","精品图书区","shelves"),
    ])
