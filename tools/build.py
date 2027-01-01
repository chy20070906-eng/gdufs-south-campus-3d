"""Blender 4.3: blender -b --factory-startup --python-exit-code 1 -P tools/build.py"""
import json
import math
from pathlib import Path
import random
import subprocess
import sys

import bpy
from mathutils import Matrix, Vector
sys.path.insert(0, str(Path(__file__).resolve().parent))

from geometry import (ROOT, DATA, CREDIT, FEATURES, ENTRANCE, POSTS, STEPS, TAU, Z, FLOOR, CEILING, SLAB,
                      arcade_plan, OPEN_GROUND, ENTRY_SHIFT,
                      HEAD, DOOR_WIDTH, WIDTHS, PITCH, BANDS, LISTED, ROAD_WIDTH, Mesh, collection,
                      edges, loop, normal, entrance, inside)
import grounds
import interiors
import lakefront
import landmarks
import auditoria
import library
import bicycles
import gardens
from floorplan import plan_for, LINKS
from architecture import facade_layers, architectural_roof, end_wall, clock, lab_front, Face


RNG = random.Random(178)
PALETTE = {
    "Porcelain": "f4eee0", "Brick": "c2694d", "Ochre": "e69c64",
    "Aluminium": "b9c7cc", "Steel": "70838b", "Rail": "416579",
    "Teal glass": "476879", "Dark glass": "243e4d", "Reflect": "7899aa",
    "Arcade sash":"4b6978","Voile":"b2b2a9","Cornice":"d6cec2","Sheet steel":"748e9e",
    "Lintel":"9b9890","Tiles 95":"f1ebdf","Soffit":"c4beaf","Louvre":"526f80",
    "Powder blue": "8ba4ba", "Tile": "e6e1d5", "Recess": "4f5557", "Curtain": "cad6d3",
    "Ash": "dedcd6", "Granite": "cd9889", "Sandstone": "d9b194",
    "Burnt sienna": "ab543a", "Stone": "b3b2a8", "Cap": "dbd9cc",
    "Apricot": "eb995f", "Sunshade": "ccd3d4", "Arch": "8c918a",
    "Clock": "f6f0df", "Graphite": "273639", "Brick plaza": "ae806c",
    "Court": "b08876", "Dark paving": "806960", "Path": "e1ccb3",
    "Soil": "594537", "Grass": "6b934b", "Shrub": "4c7237", "Boxwood": "799646",
    "Library red": "bc5645", "Roof": "e1ded1", "Rim": "fffaf0",
    "Glass": "477185", "Sky": "84a9b4", "Shade": "395769", "Trim": "acbfc1",
    "Turf":"78984c","Palm scar":"837469","Palm bark":"705744",
    "Ground": "92ac70", "Base": "f6f4ea", "Edge": "b2c9ae", "Gravel": "c6bcaa",
    "Paving": "f6f0e2", "Asphalt": "7d878b", "Stripe": "f6f4df",
    "Water": "518b82", "Ripple": "91b6a0", "Bank": "a8a58b",
    "Bark": "735544", "Leaf1": "3a683d", "Leaf2": "54843b", "Leaf3": "335e3d",
    "Leaf4": "83a14c", "Leaf5": "548a51", "Seam": "c8c8bc",
    "Travertine": "efdfc5", "Grout": "b9aa95", "Teak": "aa6941",
    "Copper": "bb8949", "Frame": "275460", "Lobby glass": "84b9c0",
    "Plaster": "fff9f0", "Lamp": "fff4d4",
    "Rose paving": "ca8b74", "Road gold": "deb14b", "Gate stone": "a85e50",
    "Petal": "c43845", "Coral": "fa6357", "Bloom": "c62480", "Pink": "fc69b8",
    "Terrazzo": "ddd9cb", "Ceiling": "f6f4ef", "Handrail": "5c453a",
    "Caution": "dfa433", "Stair trim": "585e65", "Cream tile": "f2ebdd",
    "Ochre tile": "d99460", "Rose granite": "bc837d", "Shadow glass": "243847",
    "Arcade floor": "e4ddcd", "Slip strip": "a19a8c",
    "Canopy glass": "96c4c2", "Inox": "abbabc", "Barrel": "d6d4c1",
    "Brick paver": "ad7667", "Coursing": "d5c1a7", "Blue road": "99dce8",
    "Canopy rib": "787f80", "Sunlit tile": "fffbf0", "Joint": "a29a88",
    "Hall stone": "ce9184", "Silver zinc": "c6ced6", "Art tile": "c18070",
    "Mirror": "577992", "Enamel": "e2e6e7", "Jade": "376450",
    "Fired brick": "953f2d", "Scarlet": "de2910", "Gold": "ffde00",
    "Frond": "32652e", "Frond shade": "285634", "Palm top": "648e42",
    "Velvet carpet":"87363b","Burgundy":"8c2833","Velvet back":"472837",
    "Stage green":"123e39","Stage green dark":"092925","Night":"161920",
    "Stage wall":"985233","Stage floor":"c18a56","Beech":"d8ac70","Walnut":"673a28",
    "Marble":"e4e2dc","Onyx":"29282a","Quartz":"6c5048","Honey":"ddb277",
    "Chestnut":"966144","Sapele":"7f442a","Brass wood":"b57532",
    "Mist near":"c8d2d0","Mist mid":"9aaab1","Mist far":"718593",
    "Pearl granite":"d6d1c4","Satin metal":"c7c4b3",
}


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene["attribution"] = CREDIT
    scene["notice"] = "教学区外观研究。层高、室内、楼梯、门位、路宽和绿化均为示意占位。非导航地图。"
    scene.view_settings.view_transform = 'Standard'
    bpy.context.preferences.filepaths.save_version = 0
    for name, color in PALETTE.items():
        mat = bpy.data.materials.new(name)
        rgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
        mat.diffuse_color = tuple(((c + .055) / 1.055) ** 2.4 for c in rgb) + (1,)
        mat.roughness = .88
        if name in ("Lobby glass", "Canopy glass", "Lamp"):
            mat.use_nodes = True
            sockets = mat.node_tree.nodes.get("Principled BSDF").inputs
            sockets["Base Color"].default_value = mat.diffuse_color
            if name in ("Lobby glass", "Canopy glass"):
                sockets["Alpha"].default_value = .24 if name=="Lobby glass" else .58
                sockets["Roughness"].default_value = .28
                mat.surface_render_method = 'BLENDED'
            else:
                sockets["Emission Color"].default_value = mat.diffuse_color
                sockets["Emission Strength"].default_value = .85
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.shading.color_type = 'MATERIAL'
            area.spaces.active.overlay.show_overlays = False
            area.spaces.active.clip_end = 5000
            region = area.spaces.active.region_3d
            region.view_location = (22, 76, 3)
            region.view_rotation = Vector((520, 460, -610)).to_track_quat('-Z', 'Y')
            region.view_distance = 635


def write_walk(outline, trees, bridges, plazas, courts, front, arcades, swing, plans, details, yards):
    def xy(v):
        return [round(v.x, 7), round(v.y, 7)]

    doors = []
    for key, edge in ENTRANCE.items():
        c, out = entrance(key)
        doors.append({"id": key, "center": xy(c), "out": xy(out), "edge": edge})
        if key in WIDTHS:
            doors[-1]["width"] = WIDTHS[key]
        if key in OPEN_GROUND:
            doors[-1]["open"] = True
        if key in ENTRY_SHIFT:
            doors[-1]["shift"] = ENTRY_SHIFT[key]
        if key in STEPS:
            doors[-1]["stairs"]=STEPS[key]
    data = {"credit": CREDIT, "source": "campus.json", "license": "ODbL-1.0",
            "placeholder": "室内、门位、楼梯、连廊通行、桥位、广场、绿化及底板边界为演示占位，不可用于实地导航。",
            "storeys":plans, "links":LINKS, "landmarks":details,
            "doors": doors, "bridges": bridges, "plazas": plazas, "posts": POSTS,
            "inferredCourts": courts, "front":front, "arcades":arcades, "gardens":yards, "swing":swing,
            "boundary": list(map(xy, outline)), "trees": [xy(p) for p,r in trees],
            "treeRadii": [round(r,3) for p,r in trees]}
    (ROOT / "data/walk.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def roof_seams(mesh, rings, z):
    """Symbolic standing seams on large roofs, clipped to all rings."""
    a,b = max(edges(rings[0]), key=lambda pair:(pair[1]-pair[0]).length)
    u = (b-a).normalized()
    v = -normal(u)
    uv = [[(p.dot(u),p.dot(v)) for p in ring] for ring in rings]
    xs = [x for x,y in uv[0]]
    for k in range(math.ceil(min(xs)/4), math.ceil(max(xs)/4)):
        t = k*4
        cuts = sorted(y+(t-x)*(w-y)/(r-x) for poly in uv for (x,y),(r,w) in edges(poly)
                      if (x <= t < r) or (r <= t < x))
        for lo,hi in zip(cuts[::2],cuts[1::2]):
            if hi-lo > 3:
                mesh.beam(u*t+v*(lo+.6), u*t+v*(hi-.6), .20, z, .1, "Seam")


def tile_and_light(m, rings, c, u, v, pitch):
    """Clip floor joints and lighting rows by even-odd fill, including all courtyards."""
    step = 1.5
    ceiling=pitch-.40
    for direction, (x_axis, y_axis) in enumerate(((u,v), (v,u))):
        uv = [[((p-c).dot(x_axis), (p-c).dot(y_axis)) for p in poly] for poly in rings]
        xs = [x for x,y in uv[0]]
        for k in range(math.ceil(min(xs)/step), math.ceil(max(xs)/step)):
            t = step*k
            cuts = sorted(y + (t-x)*(w-y)/(r-x) for poly in uv
                          for (x,y),(r,w) in edges(poly) if min(x,r) <= t < max(x,r))
            origin = c + x_axis*t
            for lo, hi in zip(cuts[::2], cuts[1::2]):
                if hi-lo <= .24:
                    continue
                a = origin + y_axis*(lo+.09)
                b = origin + y_axis*(hi-.09)
                m.strip(a, b, .015, FLOOR+.003+direction*.001, "Grout")
                if k % 2 == 0:
                    m.strip(a, b, .024, ceiling-.006-direction*.002, "Seam", down=True)
                if direction == 0 and k % 4 == 0:
                    for j in range(math.ceil((lo+1.05)/6), math.ceil((hi-1.05)/6)):
                        p = origin + y_axis*(6*j)
                        m.box(p, y_axis, 1.7, .54, ceiling-.13, .13, "Seam")
                        m.strip(p-y_axis*.8, p+y_axis*.8, .46, ceiling-.136, "Lamp", down=True)


def lobby_wall(m, a, b, base):
    """Model both faces. Glass is recessed between sill, piers and transom."""
    length = (b-a).length
    u = (b-a).normalized()
    mid = (a+b)*.5
    if length < 2.8:
        m.box(mid, u, length, .34, 0, SLAB, base)
        return
    m.box(mid, u, length, .34, 0, .85, base)
    m.box(mid, u, length, .38, .07, .17, "Frame")
    m.box(mid, u, length, .48, .85, .09, "Stone")
    m.box(mid, u, length, .36, 3.27, SLAB-3.27, "Plaster")
    m.box(mid, u, length, .39, 3.18, .09, "Steel")
    m.box(mid, u, length-.3, .032, .94, 2.24, "Lobby glass")
    m.box(mid, u, length, .13, 2.67, .064, "Steel")
    bays = max(1, round(length/5.3))
    for i in range(bays):
        if i:
            pier = 1.34 if base in ("Apricot","Porcelain","Tile") else .62
            m.box(a+u*(length*i/bays), u, pier, .49, 0, SLAB, base)
        center = a+u*(length*(i+.5)/bays)
        for t in (-.19,0,.19):
            m.box(center+u*(length/bays*t), u, .057, .14, .94, 2.24, "Aluminium")


def portal(m, c, u, out, key):
    """Animated leaves and sign belong to the viewer."""
    width=WIDTHS.get(key,DOOR_WIDTH)
    half = width/2
    for sign in (-1,1):
        p = c + u*(half+.16)*sign
        m.box(p, u, .32, .50, 0, SLAB, "Frame")
        m.box(p, u, .095, .54, FLOOR, HEAD-FLOOR, "Copper")
    m.box(c, u, width, .50, HEAD, SLAB-HEAD, "Frame")
    m.box(c, u, width, .72, .05, FLOOR-.05, "Travertine")
    if key in ("library","hall","art"):
        return
    # An understated metal canopy, flush with the first overhead slab.
    m.box(c+out*1.22, u, 7.82, 2.52, 3.68, .18, "Steel")
    m.box(c+out*2.49, u, 7.93, .12, 3.51, .39, "Aluminium")
    m.box(c+out*1.22, u, 7.69, 2.47, 3.65, .05, "Ash")
    for i in (-1,1):
        p = c+out*1.36+u*(i*1.83)
        m.strip(p-u*.68, p+u*.68, .16, 3.644, "Lamp", down=True)


def lobby(group, f, rings, base, arcades, plan):
    key = f["id"]
    c, out = entrance(key)
    u = -normal(out)
    floor, walls, entry = Mesh(), Mesh(), Mesh()
    floor.prism(rings, .005, FLOOR, "Arcade floor" if key in OPEN_GROUND else "Travertine")
    if key in OPEN_GROUND:
        interiors.pilotis(walls,entry,key,c,u,out,rings,plan)
        note = "博学楼架空层 · 开敞范围、柱距、梁与灯位均为推定占位"
        floor.object(group,"首层地坪",f,note)
        walls.object(group,"架空层柱网与梁",f,note)
        entry.object(group,"架空层导牌",f,note)
        return
    tile_and_light(walls, rings+interiors.voids(plan), c, u, out, plan["pitch"])
    openings={}
    for route in arcades:
        parts=[(route["ring"]+1,route["inner"])]
        if "outer" in route:
            parts.append((0,route["outer"]))
        for ring,part in parts:
            openings[(ring,part["edge"])]=loop([part["center"]])[0],route["width"]
    for r, poly in enumerate(rings):
        for i, (a,b) in enumerate(edges(poly)):
            walls.box(a, (b-a).normalized(), .42, .44, 0, SLAB, "Plaster")
            if (r,i) in openings:
                mid,width=openings[(r,i)]
                axis=(b-a).normalized()
                offset=axis*(width/2+.28)
                lobby_wall(walls,a,mid-offset,base)
                lobby_wall(walls,mid+offset,b,base)
                for sign in (-1,1):
                    walls.box(mid+offset*sign,axis,.56,.56,0,SLAB,"Tile")
                walls.box(mid,axis,width,.54,3.48,.32,"Tile")
            elif r == 0 and end_wall(key,i):
                walls.box((a+b)*.5,(b-a).normalized(),(b-a).length,.36,0,SLAB,base)
            elif r == 0 and i == ENTRANCE[key]:
                offset = u*(WIDTHS.get(key,DOOR_WIDTH)/2+.31)
                lobby_wall(walls, a, c-offset, base)
                lobby_wall(walls, c+offset, b, base)
            else:
                lobby_wall(walls, a, b, base)
    portal(entry, c, u, out, key)
    note = "首层及门位、室内铺装、窗、灯具与雨棚均为占位，非真实室内布局"
    for mesh, part in [(floor, "首层地坪"), (walls, "首层墙窗与天花"), (entry, "入口与雨棚")]:
        mesh.object(group, part, f, note)


def building(f, rings, arcades, yards):
    key = f["id"]
    group = collection(key + " · " + f["name"] + " · 外观研究与细节占位")
    body, facade, roof, apron = Mesh(), Mesh(), Mesh(), Mesh()
    levels = f["levels"] or LISTED.get(key) or BANDS[key]
    pitch = {"library": 4.36, "hall": 6.0, "b8": 5.2}.get(key, PITCH)
    h = levels*pitch + .65
    base = {"library": "Granite", "lab": "Apricot", "art": "Tile",
            "teaching": "Porcelain", "hall": "Sandstone", "b8": "Ash"}.get(key, "Porcelain")
    plan=plan_for(f,levels,pitch,STEPS.get(key,{}).get("rise",0),arcades)
    interiors.shell(body,plan,rings,base,h)
    interiors.add_levels(group,f,plan,rings)
    auditoria.build(group,f,plan)
    library.lobby(group,f,plan)
    lobby(group, f, rings, base, arcades+yards,plan)
    terrace=plan.get("terrace")
    profile=[loop(terrace["upper"])]+rings[1:] if terrace else rings
    roof.prism(profile, h, h+.38, "Rim", "Roof")
    if key in ("library", "hall", "b8", "art"):
        roof_seams(roof, profile, h+.38)
    if terrace:
        for patch in terrace["roofs"]:
            poly=loop(patch)
            z=terrace["low"]*pitch+.21
            roof_seams(roof,[poly],z)
            for a,b in edges(poly):
                roof.beam(a,b,.48,z,.37,"Rim")
    architectural_roof(roof,key,rings[0],h)
    for r, poly in enumerate(rings):
        for i, (a,b) in enumerate(edges(poly)):
            length = (b-a).length
            if length < .2:
                continue
            apron.beam(a,b,4.8,.008,.045,"Gravel",2.7)
            low=terrace and not r and i in terrace["edges"]
            edge_levels=terrace["low"] if low else levels
            edge_h=edge_levels*pitch+.65
            cut=profile[0][-1] if key=="library" and not r and i==8 else b
            if not low:
                roof.beam(a,cut,.38,h+.35,.49,"Tile",.15)
            if key=="lab" and r==0 and i==9:
                lab_front(group,f,a,b,h,plan["gallery"])
                lakefront.facade(group,f,a,b,plan)
                continue
            overhang = 2.35 if key in ("lab","hall","library") else .75
            roof.beam(a,cut,overhang,edge_h-.17-(.4 if low else 0),.46,
                      "Sunshade" if key=="library" else "Rim",overhang*.53)
            if not r and interiors.link_edge(key,i):
                continue
            facade_layers(Face(facade,a,b),Face(roof,a,b),key,r,i,edge_h,pitch,edge_levels,base)
    note = "OSM 轮廓 · 结合公开照片的外观研究，尺寸、不可见立面、屋顶及铺地均为推定占位"
    if key == "library":
        note = "OSM 外轮廓 · 校方索引列六层及三角形留空。内院、层高、幕墙和屋顶细节为推定占位"
    if key in ("art","hall"):
        note = "OSM 轮廓 · 正面与屋顶参考校方航拍，翼楼、背面、高度与室内均为推定占位"
    if key=="b8":
        note = "OSM 轮廓 · 前厅参考新闻照片。两翼、屋面与高度为低置信度占位"
    for mesh, part in [(body, "楼体与窗洞"), (roof, "屋面"), (facade, "立面"), (apron, "铺地")]:
        mesh.object(group, part, f, note)
    if key == "B":
        clock(group,f,rings[0])
    for yard in yards:
        gardens.create(group,f,rings,yard)
    for passage in arcades:
        grounds.covered_walk(group,f,rings,passage)
    if key in STEPS:
        for part in group.objects:
            if not part.name.endswith("铺地"):
                part.location.z += STEPS[key]["rise"]
        grounds.entry_stairs(group,f,rings,STEPS[key])
    return plan


def bridge(group, f, rings):
    m = Mesh()
    for i in range(1, f['levels']):
        z = i * PITCH + FLOOR - .37
        m.prism(rings, z, z+.37, "Porcelain")
        for a, b in edges(rings[0]):
            if (b-a).length > 7:
                bay=Face(m,a,b)
                bay.box(0,0,z+.35,bay.w,.19,.58,"Tile")
                bay.rail(z+.92,.02,"Steel",.56,1.39)
                for j in range(1,4):
                    bay.box((j/4-.5)*bay.w,-.14,z+.36,.29,.29,PITCH-.34,"Tile")
    m.prism(rings, f['levels']*PITCH, f['levels']*PITCH+.5, "Rim", "Roof")
    m.object(group, "连廊", f, "OSM 平面和层数 · 架空、分层与栏杆占位")



def road(group, f):
    m = Mesh()
    line = loop(f["outer"])
    crossing = Vector((*DATA["anchors"]["crossing"]["point"],0))
    # Mitered edges share a cross-section at each centreline sample.
    normals = [normal((b-a).normalized()) for a,b in zip(line,line[1:])]
    joins = [normals[0]]
    for a,b in zip(normals,normals[1:]):
        joins.append((a+b)/max(1+a.dot(b),.5))
    joins.append(normals[-1])
    for i,(a,b) in enumerate(zip(line,line[1:])):
        d = b-a
        for w, z, color in [(ROAD_WIDTH+4, .075, "Paving"), (ROAD_WIDTH, .12, "Asphalt")]:
            u,v = joins[i]*(w/2), joins[i+1]*(w/2)
            m.prism([[a+u,b+v,b-v,a-u]], z-.052, z, color)
        # Low kerbs and intermittent surface drains. Leave breaks near
        # junctions. The segment lengths come from OSM. Pavement, joints,
        # grate spacing and the exact extent of paint are illustrative.
        tangent=d.normalized()
        lab_side=f["id"]=="r1389981432" and a.y>-100 and b.y>-100
        if d.length>6.1:
            for side in [-1,1]:
                w=normal(tangent)*side
                start=a+tangent*(4.12 if (a-crossing).length<.1 else min(4.75 if not i else .30,d.length*.24))
                end=b-tangent*(4.12 if (b-crossing).length<.1 else min(4.75 if i==len(line)-2 else .30,d.length*.24))
                # Finish pavement outside the vehicle surface, without
                # raised geometry across the marked crossing at A.
                m.beam(start+w*4.11,end+w*4.11,.19,.066,.112,"Stone")
                m.strip(start+w*4.243,end+w*4.243,.063,.078,"Dark paving")
                m.strip(start+w*3.708,end+w*3.708,.095,.127,
                        "Road gold" if lab_side else "Stripe")
                for j in range(13,int(d.length)-3,33):
                    p=a+tangent*j+w*3.921
                    m.box(p,tangent,.776,.197,.122,.017,"Graphite")
                    for q in range(-5,6):
                        m.box(p+tangent*(q*.067),tangent,.028,.184,.14,.012,"Steel")
        # The 2022 flyover shows a yellow line by the laboratory.
        if d.length > 10:
            count = int(d.length/6)
            for k in range(count):
                p=a+d*((k+.5)/count)
                if (p-crossing).length<5.7:
                    continue
                m.box(p,tangent,2.8,.157,.128,.01,"Road gold" if lab_side else "Stripe")
    m.object(group, "校内道路", f, "OSM 中心线 · 路宽、铺装、路缘石、水箅与标线占位")


def lake(group, f, rings):
    m = Mesh()
    m.prism(rings, .01, .11, "Bank", "Water")
    for a, b in edges(rings[0]):
        if not grounds.lab_bank(m,a,b):
            m.beam(a, b, .94, .07, .13, "Bank", .3)
    m.object(group, "语心湖", f, "OSM 水域 · 校方照片可见临湖草坡。水位、坡度与植物分布占位。")


# A display plinth around the selected objects, NOT a campus boundary.
BORDER = loop([(-221, 13), (-206, -45), (-161,-111), (-81,-212), (-37,-234),
               (74,-228), (131,-193), (254,-100), (320,24), (233,132),
               (92,331), (84,375), (-132,372), (-190,273), (-219,157)])


def soften(poly):
    return [p for a, b in edges(poly) for p in (a.lerp(b, .13), a.lerp(b, .87))]


def ground(group, outline):
    m = Mesh()
    m.prism([outline], -8.5, -1.4, "Base")
    m.prism([outline], -1.4, 0, "Edge", "Ground")
    m.object(group, "展示底板", {"kind":"base", "id":"base"}, "展示底板非校园边界")


def crown(m, p, r, h, color):
    n = 5
    angle = RNG.uniform(0, TAU)
    pts = []
    for k, (z, radius) in enumerate([(-.87, .52), (-.26, 1), (.47, .81), (.88, .44)]):
        for i in range(n):
            t = i*TAU/n+angle+k*.37
            rr = radius*r*RNG.uniform(.79, 1.14)
            pts.append(p + Vector((rr*math.cos(t), rr*math.sin(t), h*(z+RNG.uniform(-.06,.06)))))
    faces = [tuple(reversed(range(n))), tuple(range(3*n, 4*n))]
    for k in range(3):
        for i in range(n):
            a, b = k*n+i, k*n+(i+1)%n
            faces.extend([(a,b,b+n), (b+n,a+n,a)])
    m.add(pts, faces, color)


def timber(m, p, r):
    """Broadleaf tree with a tapering trunk and several asymmetrical leaders."""
    h=2.62+r*.88
    x=Vector((1,0,0))
    stem=Face(m,p-x,p+x)
    stem.column(0,0,.01,.265,h-.78,"Bark",8)
    stem.column(0,0,.01,.35,.41,"Bark",8)
    phase=RNG.uniform(0,TAU)
    main=RNG.choice((1,2,3,5))
    crown(m,p+Z*(h+.29*r),r*.77,r*.77,"Leaf"+str(main))
    for i in range(4):
        angle=phase+i*TAU/4
        u=Vector((math.sin(angle),math.cos(angle),0))
        d=r*RNG.uniform(.45,.63)
        spread=r*RNG.uniform(.42,.60)
        z=h+RNG.uniform(-.23,.21)*r
        branch=Face(m,p-u,p+u)
        branch.angle(0,0,h*.46,d,z-h*.46,.18,.19,"Bark")
        color=RNG.choice((1,2,main,main,5))
        crown(m,p+u*d+Z*z,spread,spread*.92,"Leaf"+str(color))


# Designed sight lines to the clock and library are open. Rows of trees and
# paving recall the southern plaza photographs. None are survey positions.
PUBLIC_GARDEN = [
    (11,-95,6.35), (5,-113,5.6), (-23,-121,4.8), (11,-107,5.61),
    (7,-77,6.65), (1,-79,4.55), (2,-96,5.3), (-17,-48,4.23),
    (41,-51,4.05), (33,-72,6.38), (44,-94,4.62), (11,-119,6.06),
    (32,-109,5.82), (47,-82,5.73), (47,-106,4.81), (8,-129,5.63),
    (32,-97,6.82), (30,-116,5.86), (30,-128,6.17), (11,-59,5.71),
    (4,-53,5.25), (-99,186,4.46), (-86,185,4.24),
    (-53,143,4.49), (-36,176,4.59), (-38,197,4.24), (14,186,4.24),
    (31,192,4.36), (7,164,4.54), (-51,210,4.39), (-78,187,4.26),
    (79,17,3.75), (54,71,3.8),
]


def landscape(group, outline, polygons, lines, special):
    """Optional, deterministic miniature landscaping, not a tree inventory."""
    m = Mesh()
    borders = list(edges(outline))
    for poly in polygons:
        borders.extend(edges(poly))
    # Quick rejection by projected segment bounding boxes.
    constraints = []
    for segments, margin in ((borders, 1.8), (lines, ROAD_WIDTH/2+2)):
        for a, b in segments:
            axis = (b-a).normalized()
            constraints.append((min(a.x,b.x)-margin-6, max(a.x,b.x)+margin+6,
                                min(a.y,b.y)-margin-6, max(a.y,b.y)+margin+6,
                                a, axis, (b-a).length, margin))
    trees = [(Vector((x,y,0)),r) for x,y,r in PUBLIC_GARDEN]
    entries = [entrance(key) for key in ENTRANCE]

    def plant(p, r):
        for c, out in entries:
            # Keep the approach and the first-person view of each sign clear.
            if -r < (p-c).dot(out) < 22 + r and abs((p-c).dot(normal(out))) < 7 + r:
                return
        for x1,x2,y1,y2,a,u,length,margin in constraints:
            if x1 <= p.x <= x2 and y1 <= p.y <= y2:
                t = max(0, min(length, (p-a).dot(u)))
                if (p-a-u*t).length < r+margin:
                    return
        if not inside(p, outline) or any(inside(p, poly) for poly in polygons):
            return
        if any((p-q).length < .84*(r+s) for q,s in trees):
            return
        trees.append((p,r))

    for a,b in lines:
        for side in (-1, 1):
            for j in range(6, int((b-a).length), 14):
                u = (b-a).normalized()
                plant(a+u*j+normal(u)*(side*11), RNG.uniform(3.4,4.7))
    for _ in range(205):
        center = Vector((RNG.uniform(-218,302), RNG.uniform(-212,362), 0))
        for _ in range(RNG.randrange(2,7)):
            p = center+Vector((RNG.gauss(0, 11), RNG.gauss(0, 11), 0))
            plant(p, RNG.uniform(2.85, 5.85))
    # Keep two open views up the A frontage. The outer foliage is an
    # inferred continuation of campus shade planting, not surveyed tree data.
    anchor,out=entrance("A")
    for offset,depth,r in ((-27.65,22.8,5.81),(-16.18,20.4,4.32),
                           (29.28,19.02,5.29),(17.06,21.16,5.15)):
        special.append((anchor-normal(out)*offset+out*depth,r))
    trees.extend(special)
    for p,r in trees:
        timber(m,p,r)
    m.object(group, "示意绿化", {"kind":"decor", "id":"trees"}, "程序化占位树木 · 无实测树位")
    return trees


def preview_objects():
    """Editable static instances in .blend only. The browser uses dynamic instancing."""
    result = subprocess.run(["node", str(ROOT / "tools/props.mjs"), "--blender"],
                            cwd=ROOT, check=True, capture_output=True, encoding="utf-8")
    data = json.loads(result.stdout)
    layers = {}
    root = collection("漫游陈设 · 占位 · 仅用于编辑预览")
    shapes = [([Vector(v) for v in points], faces) for points, faces in data["shapes"]]
    for group in data["groups"]:
        key, zone = group["id"], group["zone"]
        if key not in layers:
            layers[key] = bpy.data.collections.new(key + " · 漫游陈设")
            root.children.link(layers[key])
        layer = bpy.data.collections.new(key + " · " + zone)
        layers[key].children.link(layer)
        for name, parts in group["parts"].items():
            mesh = Mesh()
            for shape, color, values in parts:
                if color == "glass":
                    mat = "Lobby glass"
                else:
                    mat = "漫游 " + color
                    if mat not in bpy.data.materials:
                        material = bpy.data.materials.new(mat)
                        rgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
                        material.diffuse_color = tuple(((c + .055) / 1.055) ** 2.4 for c in rgb) + (1,)
                        material.roughness = .85
                matrix = Matrix([values[i::4] for i in range(4)])
                points, faces = shapes[shape]
                # Three.js is Y-up, -Z north. Blender is Z-up, +Y north.
                mesh.add([(v.x, -v.z, v.y) for v in (matrix @ pt for pt in points)], faces, mat)
            # Blender 4.3 limits ID names to 63 UTF-8 bytes. Preserve the
            # stable room key and full Chinese label as custom properties.
            display=name
            if "floor" in group and len((key+" · "+name).encode("utf-8"))>63:
                display=zone
            obj = mesh.object(layer, display, FEATURES[key],
                              "网页漫游的静态占位陈设 · 碰撞、门和文字由 Three.js 控制")
            obj["previewOnly"] = True
            if "floor" in group:
                obj["storey"]=group["floor"]
                obj["roomKey"]=zone.split(" · ")[-1]
                obj["roomLabel"]=name


def main():
    setup()
    POSTS.clear()
    outline = soften(soften(BORDER))
    site = collection("场地 · 底板与绿化占位")
    roads = collection("道路 · 宽度占位")
    crossings = collection("连廊 · 架空占位")
    ground(site, outline)
    polygons, lines, plans = [], [], []
    courts=[grounds.library_court()]
    arcades=arcade_plan()
    yards=gardens.plan()
    for f in FEATURES.values():
        if f["kind"] == "road":
            road(roads, f)
            line = loop(f["outer"])
            lines.extend(zip(line, line[1:]))
            continue
        rings = [loop(p) for p in [f["outer"], *f["holes"]]]
        for court in courts:
            if court["id"] == f["id"]:
                rings.append(loop(court["ring"]))
        polygons.append(rings[0])
        if f["kind"] == "building":
            plans.append(building(f,rings,[a for a in arcades if a["id"]==f["id"]],
                                  [r for r in yards if r["id"]==f["id"]]))
        elif f["kind"] == "bridge":
            bridge(crossings, f, rings)
        else:
            lake(site, f, rings)
    bridges = grounds.crossings(crossings)
    plazas = grounds.plaza(site)
    front, avenue = grounds.front_axis(site)
    swing=grounds.pocket_park(site)
    details=landmarks.create(site,front)
    bicycles.build(site,details)
    reserve = [loop(p) for p in plazas]+[avenue]
    reserve.extend(loop(p) for p in details["paths"]+details["blocks"])
    reserve.extend(loop(p) for p in (
        [(-68,-214),(-20,-222),(3,-171),(-52,-177)],
        [(-83,-124),(-58,-124),(-58,-106),(-83,-106)],
        [(-19,-183),(54,-183),(54,-150),(-19,-150)],
        [(-123,94),(-26,109),(-20,146),(-94,154)],
        [(0,128),(39,127),(38,159),(-1,158)]))
    for bridge_data in bridges:
        a,b=loop(bridge_data["approach"])
        v=normal((b-a).normalized())*7.5
        reserve.append([a+v,b+v,b-v,a-v])
    planted = grounds.garden_trees(arcades,front) + grounds.lab_garden(site,bridges)
    planted.extend((loop([p["point"]])[0],p["radius"]) for r in yards for p in r["planting"])
    trees = landscape(site, outline, polygons+reserve, lines, planted)
    write_walk(outline, trees, bridges, plazas, courts, front, arcades, swing, plans,details,yards)
    out = ROOT / "assets"
    out.mkdir(exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(out / "campus.glb"), export_format='GLB',
                              export_extras=True, export_copyright=CREDIT,
                              export_yup=True, export_materials='EXPORT')
    if "--shell-only" not in sys.argv:
        preview_objects()
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "campus.blend"), compress=True)


if __name__ == "__main__":
    main()
