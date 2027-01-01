"""Room studies keyed to public university records. See docs/sources.md.

The October 2026 inventory gives codes, areas and capacities but no coordinates.
All edge assignments, room proportions, access and simulated fixtures below
are original and provisional. The positions must not be imported into OSM.
"""
# Group factual numbers by the modeled activity. Capacities describe the
# cited source, independently of the number of meshes in the scene.
LAB_ACTIVITIES = {
    "law": ("法学仿真", "pc", [
        ("A301",134,25), ("A303",108,50), ("A304-1",30,None), ("A304-2",150,36)]),
    "tribunal": ("模拟法庭", "court", [("A302",127,30), ("B307",251,176)]),
    "workstation": ("公共机房", "pc", [
        ("B204",120,66), ("B205",180,109), ("B206",200,128), ("B305",120,64),
        ("B306a",120,64), ("B306b",120,64), ("B404",120,64), ("B406",200,120),
        ("C203",150,90), ("C205",200,128), ("C207",200,128)]),
    "trade": ("经贸仿真", "pc", [
        ("B405a",126,60), ("B405b",126,48), ("C401",126,54), ("C402",126,64)]),
    "psychology": ("心理实验室", "pc", [("C204",150,30)]),
    "accounting": ("会计金融", "pc", [("C404",150,68), ("C406",270,92)]),
    "editing": ("新闻艺术机房", "pc", [
        ("D203",123,64), ("E203",123,64), ("E204",123,64), ("E401a",63,30),
        ("E401b",63,30), ("E410",180,54), ("E505",123,56)]),
    "video": ("网络视听", "pc", [("D204",123,64), ("E205",123,64),
                               ("E206",254,128), ("E208",254,128)]),
    "post": ("广告与非编", "pc", [("D205",134,51)]),
    "fusion": ("多语种融合", "language", [
        ("D303",123,64), ("D304",123,64), ("D305",123,64),
        ("E303",123,64), ("E304",123,64), ("E305",123,64), ("E402",123,60),
        ("E404",68,36), ("E405",68,36), ("E406",68,36), ("E407",68,36)]),
    "micro": ("微格教学", "lecture", [
        ("D405",65,40), ("D406",65,40), ("D407",65,32), ("D408",65,32)]),
    "analysis": ("定量研究", "pc", [("D502",123,48)]),
    "recording": ("录音室", "pc", [("D504",60,8)]),
    "audio": ("数字语言", "language", [("E306",123,64), ("E310",123,64)]),
    "languageAI": ("语言 AI", "language", [("E307",123,60), ("E309",123,54)]),
    "digital": ("艺术数码", "pc", [("E503",67,30)]),
    "photo": ("灯光摄影", "pc", [("E504",134,20)]),
    "studio": ("虚拟演播厅", "pc", [("E508",260,72)]),
    "broadcast": ("播音主持", "pc", [("E510",60,10), ("E511",60,10), ("E512",60,10)]),
}
LABS = {code:dict(title=code+" · "+name, kind=kind, code=code, fixture=fixture,
                  ref="labList", area=area, capacity=cap)
        for fixture,(name,kind,rows) in LAB_ACTIVITIES.items() for code,area,cap in rows}
for code in ("A302","B307"):
    LABS[code]["also"]="1859"
LABS["C401"]["also"]="zcc7313"


def laboratories(add):
    """Group bays in wings around the existing three mapped courts.

    Edge and position are offsets from the outer ring in campus.json. They
    deliberately live apart from the inventory. Match the listed area as
    the product of the two wall-centre dimensions before rounding.
    """
    used=set()

    def run(edge, start, depth, codes):
        for code in codes.split():
            if code in used:
                raise ValueError("Duplicate laboratory "+code)
            used.add(code)
            use=LABS[code]
            width=round(use["area"]/depth,5)
            add(edge,start+width/2,width,depth,use)
            start+=width+.37

    # Second storey. The larger computer rooms use the deeper lake frontage.
    run(6,8.7,8.17,"B204 B205 B206")
    run(0,3.7,9.57,"C203 C204 C205")
    run(9,76.4,10.8,"C207")
    run(23,5,8.74,"D203 D204 D205")
    run(11,2.71,7.97,"E203 E204 E205")
    run(9,184.55,11.58,"E206")
    run(14,1.72,11.78,"E208")
    # Third storey. Historical activity reports identify the two mock courts.
    run(6,4.4,8.26,"A301 A302 A303 A304-2")
    run(6,70.5,5.21,"A304-1")
    run(0,4.8,9.51,"B305 B306a B306b")
    run(9,29.82,10.97,"B307")
    run(23,5,8.74,"D303 D304 D305")
    run(11,2.71,7.97,"E303 E304 E305")
    run(14,1.35,10.95,"E306 E307")
    run(9,181.2,9.84,"E309 E310")
    # Fourth storey. Clusters and desk types are separate from the location.
    run(6,11.8,8.0,"B404 B406")
    run(0,6.6,10.06,"B405a B405b")
    run(9,79.8,10.12,"C401 C402")
    run(9,111.5,10.73,"C404")
    run(9,142.23,11.31,"C406")
    run(23,4.1,7.87,"D405 D406 D407 D408")
    run(11,3.33,7.46,"E401a E401b E402")
    run(9,180.44,9.22,"E404 E405 E406 E407")
    run(14,3.29,10.8,"E410")
    # Fifth storey. Small audio suites and a separate virtual stage.
    run(23,6.8,8.36,"D502 D504")
    run(11,4.01,7.64,"E503 E504 E505")
    run(9,183.5,11.72,"E508")
    run(14,1.7,8.36,"E510 E511 E512")
    if used!=set(LABS):
        raise ValueError("Unplaced laboratories "+str(set(LABS)-used))

# The service's 2024 FAQ identifies F/G smart classrooms by floor.
# The other recording-service table adds historical capacities. Two G rooms
# occur in both sources. Each has one door and both references.
SMART = {
    "F": {1:(1,2,3,4,5,7,8), 2:(1,2,3,4,5,7,8,9,10,11,12,13,14,15),
          3:(1,2,3,4,5,7,9,10,11,12,13,14,15)},
    "G": {1:(5,6,7,8,9,10), 2:tuple(range(1,14))},
}
CAPACITY = {**{"E30"+str(i):v for i,v in [(1,70),(2,70),(3,140),(5,140),(6,40),(7,40),(8,40)]},
            **{"G"+str(i):70 for i in (209,210,309,310,311,312,411)}}
MEDIA = {f"{zone}{n}{id:02d}":dict(title=f"{zone}{n}{id:02d} · 智慧教室", kind="lecture",
         code=f"{zone}{n}{id:02d}", fixture="smart", ref="smartRooms")
         for zone,levels in SMART.items() for n,ids in levels.items() for id in ids}
for code,cap in CAPACITY.items():
    if code in MEDIA:
        MEDIA[code].update(capacity=cap, also="recordRooms")
    else:
        MEDIA[code]=dict(title=code+" · 多媒体教室", kind="lecture", code=code,
                         fixture="recordClass", ref="recordRooms", capacity=cap)
MEDIA["E301"]["also"]="82551"
MEDIA["E305"]["also"]="12182"


def teaching_rooms(add):
    """Fit the E, F and G room codes in illustrative bays of the combined ring."""
    used=set()

    def suite(edge, start, width, depth, codes):
        for code in codes.split():
            if code in used:
                raise ValueError("Duplicate classroom "+code)
            used.add(code)
            add(edge,start+width/2,width,depth,MEDIA[code])
            start+=width+.32

    # Larger recording rooms on the broad outer faces of the E courtyard.
    suite(5,10.40,17.55,6.33,"E303 E305")
    suite(74,1.16,13.11,7.17,"E301 E302")
    suite(4,2.28,10.03,6.68,"E306 E307")
    suite(68,2.28,11.88,9.22,"E308")

    # Leave all three ground-level through-passages and lift landings clear.
    suite(7,1.48,9.47,7.18,"F101 F102 F103")
    suite(59,3.48,9.22,7.02,"F104 F105 F107")
    suite(16,2.24,11.62,6.35,"F108")
    for n in (2,3):
        ids=[f"F{n}{i:02d}" for i in SMART["F"][n]]
        suite(7,1.48,9.47,7.18," ".join(ids[:3]))
        suite(59,3.48,9.22,7.02," ".join(ids[3:6]))
        suite(16,1.6,10.79,6.31," ".join(ids[6:9]))
        suite(53,1.13,7.21,10.72," ".join(ids[9:11]))
        suite(48,1.89,12.13,8.25,ids[11])
        suite(57,1.12,9.36,8.21,ids[12])
        if len(ids)>13:
            suite(15,5.6,11.4,8.6,ids[13])

    suite(24,4.18,10.74,7.15,"G105 G106 G107 G108 G109 G110")
    suite(24,4.18,10.74,7.15,"G201 G202 G203 G204 G205 G206")
    suite(44,1.44,10.36,6.45,"G207 G208")
    suite(19,2.56,9.95,6.18,"G209 G210")
    suite(33,1.02,7.03,10.35,"G211 G212")
    suite(26,4.7,14.68,8.28,"G213")
    suite(44,1.32,10.67,6.36,"G309 G310")
    suite(24,7.6,15.05,7.16,"G311 G312")
    suite(24,39.3,15.06,7.12,"G411")
    if used!=set(MEDIA):
        raise ValueError("Unplaced classrooms "+str(set(MEDIA)-used))
