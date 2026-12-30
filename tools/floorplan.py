"""Walkable, explicitly conjectural fit-out within OSM plan rings.

The functions are independent of Blender. Frames use [east, north] metres,
positive t forward, x to the visitor's right. The same frames generate the
structural meshes, door motion, labels, furniture, routes and collision graph.
No school floor drawing or image has been vectorised.
"""
from math import ceil, hypot
from studies import laboratories, teaching_rooms
from lakeplan import gallery_plan

# An opening exists only on the upper floors. Both ends are shared OSM edges.
LINKS = {"AB": (("A", 5), ("B", 0)), "CD": (("C", 15), ("D", 19))}
NAMES = {
    "A": "博学楼 A 座", "B": "博学楼 B 座", "C": "博学楼 C 座", "D": "博学楼 D 座",
    "teaching": "博学楼 E–G 座", "lab": "崇实楼", "library": "图书馆",
    "hall": "凤鸣会堂", "art": "德馨楼", "b8": "语心报告厅",
}
FLOORS = {
    "library": ["服务大厅", "自修区", "中文借阅区 1", "外文借阅区 1", "精品图书区", "过刊阅览区"],
    "art": ["展览大厅", "美术教室", "排练室", "画室", "展廊"],
    "hall": ["观众厅", "楼座", "上层看台"],
    "b8": ["报告厅", "楼座"],
    "lab": ["实验教学", "计算机与视听", "法学与语言", "经贸与微格", "演播与艺术"],
}
# These identify a reported use or an identifiable furniture layout. The
# position of every reconstruction in its floor is illustrative.
STUDIES = {
    ("A", "西", 5): ("seminar", "A509 · 会议室", "91809"),
    ("B", "南", 2): ("class", "B208 · 教室", "49732"),
    ("B", "北", 3): ("lecture", "B301 · 教室", "zcc4141"),
    ("C", "西", 2): ("auditorium", "C201 · 会议室", "90780"),
    ("D", "北", 4): ("meeting", "D402 · 会议室", "92366"),
    ("teaching", "E", 2): ("lecture", "E204 · 教室", "944533"),
    ("teaching", "G 东", 3): ("auditorium", "G307 · 报告厅", "zcc7313"),
    ("lab", "丙", 2): ("meeting", "C201 · 会议室", "79421"),
    ("lab", "甲", 4): ("pc", "A403 · 实验室", "92091"),
    ("library", "侧翼", 6): ("exhibit", "校史馆 · 展示厅", "southIndex"),
    ("library", "阅览", 2): ("exhibit", "悦读沙龙室", "southIndex"),
    ("library", "藏书", 4): ("stacks", "中文借阅区 2", "southIndex"),
    ("library", "藏书", 5): ("stacks", "中文借阅区 3", "southIndex"),
    ("library", "侧翼", 5): ("stacks", "外文借阅区 2", "southIndex"),
}
TYPES = {
    "class": "普通教室", "lecture": "多媒体教室", "meeting": "研讨室",
    "pc": "计算机房", "language": "语言实验室", "court": "模拟法庭",
    "reading": "自修区", "stacks": "借阅区", "art": "画室", "exhibit": "展览室",
    "rehearsal": "排练室", "foyer": "休息厅", "project": "放映室",
    "seminar": "会议室",
}


def unit(p):
    d = hypot(*p)
    return [p[0]/d, p[1]/d]


def right(v):
    return [v[1], -v[0]]


def at(frame, x, t):
    a,b = frame["point"]
    u,v = frame["forward"]
    return [round(a+v*x+u*t, 6), round(b-u*x+v*t, 6)]


def rect(frame, x, t, w, d):
    return [at(frame, x+i*w/2, t+j*d/2) for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]]


def frame(p, direction, width, depth):
    return dict(point=[round(k, 6) for k in p], forward=[round(k, 9) for k in unit(direction)],
                width=width, depth=round(depth, 6))


def plan_for(feature, count, pitch, base, portals):
    key = feature["id"]
    ring = feature["outer"]
    # The volume occupied by a stairwell is never used as a room or as a spawn.
    cores, rooms, lifts, wells = [], [], [], []
    evidence = ("OSM 层数标记" if feature.get("levels") else
                "校方南馆索引" if key=="library" else
                "实验室清单有二至五楼房号，分区及上限推定" if key=="lab" else
                "修缮公告提及首层及二至五层" if key=="art" else
                "修缮公告提及 E 座一至五层，F、G 座层数推定" if key=="teaching" else
                "示意层数")
    first = "架空层" if key in ("A","C") else "首层"
    plan = dict(id=key, title=NAMES[key], count=count, pitch=pitch, base=base,
                evidence=evidence, cores=cores, rooms=rooms, lifts=lifts, wells=wells,
                labels=FLOORS.get(key, [first]+["教学层"]*(count-1)),
                placeholder="楼层功能有单独来源时仅核实用途。层高、楼梯、分区、房间和通行关系均为演示占位。")
    # The campus flyover shows lower roofs over the hall's two wings and
    # the library's right-hand return. Keep the OSM outline on lower storeys.
    # Above the setbacks the visible shell and walkable floor both change.
    if key=="hall":
        plan["terrace"]=dict(low=2, edges=[0,4,5,6,10,11],
            upper=[ring[i] for i in (1,2,3,4,7,8,9,10)],
            roofs=[[ring[i] for i in seq] for seq in ((10,11,0,1),(4,5,6,7))],
            returns=[[ring[4],ring[7]],[ring[10],ring[1]]])
    if key=="library":
        axis=unit([b-a for a,b in zip(ring[8],ring[9])])
        t=sum((p-a)*d for p,a,d in zip(ring[1],ring[8],axis))
        end=[round(a+d*t,5) for a,d in zip(ring[8],axis)]
        plan["terrace"]=dict(low=4, edges=[9,0], upper=ring[1:9]+[end],
            roofs=[[end,ring[9],ring[0],ring[1]]], returns=[[end,ring[1]]])

    def edge(i):
        a,b = ring[i], ring[(i+1)%len(ring)]
        u = unit([b[j]-a[j] for j in range(2)])
        return a,u,right(u)

    def stair(tag, p, direction, width=4.14):
        steps = ceil(pitch/.35)
        run = round(.296*steps, 5)
        landing = 2.12
        core = frame(p, direction, width, run+landing)
        core.update(name=tag, run=run, steps=steps, landing=landing, key=key+str(len(cores)))
        cores.append(core)

    def bank(title, p, front, number=2):
        for i in range(number):
            origin = at(frame(p, front, 0, 0), (i-(number-1)*.5)*3.03, 0)
            # Forward goes from the corridor into the car.
            lift = frame(origin, front, 2.73, 2.74)
            lift.update(name=title+(' '+str(i+1) if number>1 else ''), key=key+'L'+str(i))
            lifts.append(lift)

    def room(tag, origin, direction, width, depth, mode="class", start=2, end=None):
        bay = frame(origin, direction, width, depth)
        low=(key=="hall" and tag=="侧翼") or (key=="library" and tag=="北")
        last=end if end is not None else plan["terrace"]["low"] if low else count
        bay.update(zone=tag, key=key+"R"+str(len(rooms)), first=start, last=last,
                   door=round(1.85-width*.5, 3), clear=1.58, uses=[])
        for n in range(start,last+1):
            kind = mode if isinstance(mode,str) else mode[(n-start)%len(mode)]
            title = TYPES[kind]
            if key=="library" and tag=="主":
                title = FLOORS[key][n-1]
            kind,title,ref = STUDIES.get((key,tag,n),(kind,title,None))
            if key=="library" and tag=="主":
                ref="southIndex"
            bay["uses"].append(dict(level=n,kind=kind,title=title,ref=ref))
        rooms.append(bay)
        return bay

    def bay(i, s, width, depth, tag, mode="class", start=2, end=None, setback=.52):
        # Back windows face the wall at arclength s. A circulation aisle runs
        # between the room entrance and the opposite courtyard/window wall.
        a,u,v = edge(i)
        origin = [a[j]+u[j]*s-v[j]*(depth+setback) for j in range(2)]
        return room(tag,origin,v,width,depth,mode,start,end)

    def study(i, s, width, depth, use):
        code=use["code"]
        n=int(code[1])
        o=bay(i,s,width,depth,code[0],start=n,end=n)
        o.update(key=key+code, uses=[dict(level=n,**use)])

    def well(p, direction, width, depth):
        wells.append(frame(p,direction,width,depth))

    east = [1,-.0112]
    west = [-1,.0112]
    if key=="A":
        stair("中庭", [27.75,-146.65], east)
        stair("连廊", [2.0,-146.38], west)
        for tag,s in zip(("西","中西","中东","东一","东二"), (8.1,30.1,40.0,60.9,74.8)):
            bay(2,s,9.28 if 20<s<45 else 12.62,5.48,tag,
                ("lecture","class","class","meeting") if s==30.1 else "class")
    elif key=="B":
        stair("南翼", [-47.4,-109.29], west)
        stair("钟楼侧", [-10.67,-77.8], [.011,1], 3.76)
        bay(16,13.24,13.2,7.18,"南", ("class","lecture"))
        bay(16,27.0,12.47,7.18,"连廊", "class")
        bay(5,16.7,14.58,5.23,"北")
        bay(9,12.4,14.8,8.5,"西", ("lecture","class"),1)
    elif key=="C":
        stair("中庭", [-68.1,-36.94], east)
        stair("西翼", [-108.7,-42.42], west)
        bank("C 座电梯", [-83.65,-36.2], [-.011,-1])
        bay(3,9.25,15.21,10.96,"西", ("lecture","class","meeting","class"))
        bay(6,13.76,13.5,6.5,"南")
        bay(3,33.5,11.33,7.1,"西二")
    elif key=="D":
        stair("北翼", [-157.6,38.63], west)
        stair("连廊", [-110.0,-1.18], west)
        bank("D 座电梯",[-158.41,12.66],west,1)
        bay(8,14.1,16.21,8.34,"北", ("lecture","class"))
        bay(6,20.7,12.8,5.1,"北二")
        bay(18,14.9,15.4,5.8,"南", "class",1)
        bay(11,18.42,10.28,8.2,"西", "class",1)
    elif key=="teaching":
        for portal in portals:
            d=portal["outer"]
            axis=[-v for v in d["out"]]
            # Set the stairs just beyond the through-passage's outer colonnade.
            loc=frame(d["center"],axis,0,0)
            stair(portal["side"]+" 座",at(loc,7.46,22.68),right(axis),3.92)
        stair("F 座南翼", [46.7,-36.3], east)
        bank("F 座客梯",[39.69,-36.23],[-.011,-1],1)
        teaching_rooms(study)
        bay(5,20.4,15.5,5.64,"E","lecture",2,2)
        bay(24,51.21,21.3,7.51,"G 东","class",3,3)
        bay(74,14.6,13.21,6.65,"E 北","class",1,2)
        bay(4,13.1,14.07,5.4,"E 西","class",1,2)
        bay(5,20.4,15.5,5.64,"E",("class","meeting"),4)
        bay(74,14.6,13.21,6.65,"E 北","class",4)
        bay(4,13.1,14.07,5.4,"E 西","class",4)
        bay(16,19.7,14.04,5.93,"F","lecture",4)
        bay(59,16.74,12.6,7.02,"F 北","class",4)
        bay(24,23.6,14.77,6.1,"G","lecture",4)
        bay(24,43.21,16.15,6.1,"G 东","class",5)
        bay(44,12.06,12.0,5.79,"G 北","class",4)
    elif key=="lab":
        a,u,v=edge(9)
        plan["gallery"]=gallery_plan(ring[9],ring[10],frame,at,unit)
        # Five independent routes in the single mapped A–E complex. This
        # segmentation is an aid to exploration, not an asserted letter order.
        for i,s in enumerate((17.9,65.6,131.4,173.3,214.0)):
            p=[a[j]+u[j]*s-v[j]*6.08 for j in range(2)]
            stair("临湖 "+str(i+1),p,u)
        laboratories(study)
        # Keep the two older activity/construction records distinct from
        # the 63 entries in the centre's public laboratory inventory.
        bay(6,63.4,14.56,7.58,"甲","pc",4,4)
        bay(9,105.4,14.98,9.4,"丙","meeting",2,2)
        for i,s,w,d in ((0,31,17,8),(6,29,16,7.34),(6,53,16,7.34),(11,30,17,7.8),
                        (14,13,15,8),(18,12,16,9),(23,31,16,7.8)):
            bay(i,s,w,d,"侧翼","language",1,1)
    elif key=="library":
        a,u,v=edge(8)
        stair("前厅", [a[j]+u[j]*52.5-v[j]*6.8 for j in range(2)],u,4.62)
        stair("侧翼", [-155.5,97.6], [1,.016],4.48)
        bank("读者电梯",[a[j]+u[j]*26-v[j]*12.9 for j in range(2)],[-v[0],-v[1]])
        bay(8,36.2,18.8,10.1,"主",("reading","stacks","stacks","stacks","reading"))
        bay(8,78.4,21.6,9.78,"阅览", ("reading","stacks","reading"),1)
        bay(8,103.8,17.2,8.5,"北", ("reading","exhibit"),1)
        bay(5,19.1,19,9.5,"藏书", ("stacks","reading"),1)
        bay(5,47,22,11.8,"侧翼", ("reading","stacks","reading","stacks","stacks","exhibit"),1)
        bay(2,11.8,14,10.8,"展陈", ("reading","exhibit"),1)
    elif key in ("hall","art","b8"):
        i={"hall":2,"art":3,"b8":3}[key]
        a,u,v=edge(i)
        def location(side,depth):
            mid=[(a[j]+ring[(i+1)%len(ring)][j])*.5 for j in range(2)]
            return [mid[j]+u[j]*side-v[j]*depth for j in range(2)]
        for sign in (-1,1):
            offset = {"hall":12.8,"art":17.8,"b8":11.5}[key]
            depth={"hall":6.5,"art":5.0,"b8":5.7}[key]
            stair("右侧" if sign>0 else "左侧",location(sign*offset,depth),[k*sign for k in u])
        if key=="hall":
            well(location(0,19.5),[-k for k in v],32,32)
            room("前厅",location(0,13),v,17.41,9.28,("foyer","project"))
            for x in (-26,26):
                room("侧翼",location(x,39),[-k for k in v],12.6,10.8,("foyer","exhibit"),1)
        elif key=="b8":
            well(location(0,9.8),[-k for k in v],24,12.97)
            room("前厅",location(0,6.81),v,15.44,5.42,"project")
            for x in (-21,21):
                room("侧翼",location(x,11.7),[-k for k in v],11.3,9.15,("foyer","exhibit"),1)
        else:
            bank("作品货梯（模拟）",[55.71,324.33],[1,.0055],1)
            bay(3,35.4,20.4,7.58,"主",("art","rehearsal","art","exhibit"))
            bay(11,17.65,16.5,10,"北",("exhibit","art","rehearsal"),1)
            bay(11,43,19.5,10,"北二",("rehearsal","art","exhibit"),1)
            bay(1,12.4,12.2,6.45,"西",("art","exhibit"),1)
    return plan
