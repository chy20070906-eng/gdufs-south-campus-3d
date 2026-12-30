"""Teaching spaces in 德馨楼, using room names documented by the College.

The citations establish the names and some appearances. Placement in each
wing, wall lengths, equipment counts and circulation are illustrative only.
"""
ROOMS = {
    "A301": ("会议室","council",9011,6275),
    "A403": ("讲座厅","recital",7349,8911),
    "A503": ("教室","chalk",9531,None),
    "B201": ("教室","seminarArt",5969,None),
    "B208": ("研讨室","lounge",5931,None),
    "B302": ("教室","chalk",5959,5693),
    "B303": ("教室","desks",5880,None),
    "B304": ("教室","desks",7319,5880),
    "B307": ("会议室","consult",9031,8090),
    "B402": ("教室","timber",9791,5693),
    "B508": ("教室","white",9841,9811),
}
# "building" means only the presence of this activity is attested. The floor
# is a study as well. The two performing spaces are not inferred to be identical.
STUDIOS = {
    "Exhibition": ("一楼展厅","exhibition",6131,6159,"floor"),
    "Concert": ("二楼音乐厅","concert",8791,5609,"shared"),
    "Clay": ("陶艺工作室","clay",9261,7219,"building"),
    "Leather": ("皮雕工作室","leather",7219,8049,"building"),
    "Dance": ("舞蹈室","dance",8771,7219,"building"),
    "Practice": ("琴房","piano",9721,7117,"building"),
    "Design": ("视觉传达设计","design",7117,6159,"building"),
    "Media": ("数字媒体机房","mediaArt",7117,None,"building"),
}


def fit_arts(room,bay):
    def add(label,n,frame):
        """One unique key per room. Never infer a real room number."""
        use=frame["uses"][0]
        if label in ROOMS:
            assert int(label[1])==n
            title,style,ref,other=ROOMS[label]
            use.update(code=label,title=label+" · "+title,scope="room")
            # A403 photo 8911 shows stepped grey flooring, two aisles and
            # three seating blocks. Counts and dimensions are illustrative.
            if label=="A403":
                use["tiers"]=dict(start=-2.174,step=1.46,rows=6,rise=.176)
        else:
            name=label.rstrip("0123456789")
            if name not in STUDIOS:
                frame["key"]="art"+label
                return
            title,style,ref,other,scope=STUDIOS[name]
            if name=="Practice":
                title+=" · 示意 "+label[len(name):]
            use.update(title=title,scope=scope)
        use.update(art=style,ref="arts"+str(ref))
        if other: use.update(also="arts"+str(other))
        frame["key"]="art"+label
    def row(i,s,w,d,tag,entries):
        for n,label in enumerate(entries,1):
            if not label:continue
            fallback=("art" if label.startswith("Drawing") else
                      "exhibit" if label.startswith("Exhibit") else
                      "rehearsal" if label.startswith("Practice") else "class")
            add(label,n,bay(i,s,w,d,tag,fallback,n,n))

    # Three north-facing bays stop short of the existing lift. One row of
    # smaller rooms follows the narrow wing, clear of both stairwells.
    row(11,16.65,15.86,10.75,"北一",("Exhibition","B201","B302","B402","B508"))
    row(11,32.52,14.98,10.75,"北二",("Clay","B208","B303","Drawing41","Drawing51"))
    row(11,49.19,17.28,10.75,"北三",("Leather","Dance","B304","Drawing42","Media"))
    row(1,12.4,12.2,6.45,"侧翼",("Drawing1","Drawing2","B307","Drawing43","Drawing52"))
    for n,label in enumerate(("Concert","A301","A403","A503"),2):
        add(label,n,room("弧面",[42.15,300.97],[1,0],15.42,14.45,"meeting",n,n))
    row(3,29.34,11.17,7.49,"南一",(None,"Practice1","Practice3",None,"Practice5"))
    row(3,41.41,11.17,7.49,"南二",(None,"Practice2","Practice4",None,"Practice6"))
    row(3,35.4,22.73,7.49,"南",(None,None,None,"Design",None))
