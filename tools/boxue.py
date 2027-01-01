"""University Town teaching blocks A–D. See docs/sources.md for evidence.
Room numbers are reported. The assignment to bays and the furniture are studies.
Keep laboratory and arts departments with overlapping room codes independent.
"""

# (building, illustrative bay, floor) -> (room, kind, name, main source, second source)
ROOMS = {
    ("A", "西", 5): ("A509", "seminar", "会议室", "91809", "93559"),
    ("B", "西", 1): ("B109", "exhibit", "手绘活动收件点", "98568", None),
    ("B", "南", 2): ("B208", "class", "教室", "49732", "26836"),
    ("B", "北", 3): ("B301", "lecture", "教室", "zcc4141", None),
    ("B", "连廊", 3): ("B306", "meeting", "会议活动", "92362", None),
    ("B", "连廊", 4): ("B403", "meeting", "会议室", "96873", "92735"),
    ("C", "服务", 1): ("C103", "foyer", "爱心妈妈小屋", "82610", None),
    ("C", "西", 2): ("C201", "auditorium", "报告厅", "97083", "92236"),
    ("C", "南", 3): ("C308", "class", "教室", "92401", None),
    ("D", "西", 1): ("D102", "meeting", "国际组织会议室", "99288", "96756"),
    ("D", "南", 3): ("D306", "meeting", "会议活动", "91250", None),
    ("D", "北二", 3): ("D308", "class", "教室", "87787", None),
    ("D", "北", 3): ("D312", "lecture", "课室", "100617", "92293"),
    ("D", "北", 4): ("D402", "meeting", "会议室", "92366", "92170"),
    ("D", "北二", 4): ("D410", "class", "教室", "92371", None),
    ("D", "南", 5): ("D506", "meeting", "学院会议室", "96756", "79244"),
}


def describe_block(bay, building):
    for use in bay["uses"]:
        item = ROOMS.get((building, bay["zone"], use["level"]))
        if not item:
            continue
        code, kind, name, ref, second = item
        use.update(west=code, kind=kind, title=code+" · "+name, ref=ref, scope="room")
        if second:
            use["also"] = second
        if code == "C201":
            # An eight-row interpretation of the raked floor in the 2024
            # photo. Headroom above the final row must accommodate a walker.
            use["tiers"] = dict(start=-bay["width"]/2+4.117, step=1.29, rows=8, rise=.127)
        if code == "D102":
            # Two names on the same campus in 2024 and 2025. One stop.
            use["aliases"] = "国际组织实验室"
            use["tiers"] = dict(start=-bay["width"]/2+6.414, step=1.123, rows=3, rise=.13)
        if code == "A509":
            use["scope"] = "uncertain"
        if code == "B109":
            use["scope"] = "event"
        if code == "C103":
            use["scope"] = "historic"
            use["aliases"] = "职工休息室 母婴室"
