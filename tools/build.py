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

from geometry import (ROOT, CREDIT, FEATURES, ENTRANCE, POSTS, STEPS, TAU, Z, FLOOR, CEILING, SLAB,
                      arcade_plan, OPEN_WIDTH,
                      HEAD, DOOR_WIDTH, PITCH, BANDS, LISTED, ROAD_WIDTH, Mesh, collection,
                      edges, loop, normal, entrance, inside)
import grounds
from architecture import facade_layers, architectural_roof, end_wall, clock, lab_front, Face


RNG = random.Random(178)
PALETTE = {
    "Porcelain": "f4eee0", "Brick": "c2694d", "Ochre": "e69c64",
    "Aluminium": "b9c7cc", "Steel": "70838b", "Rail": "416579",
    "Teal glass": "476879", "Dark glass": "243e4d", "Reflect": "7899aa",
    "Powder blue": "8ba4ba", "Tile": "e6e1d5", "Recess": "4f5557", "Curtain": "cad6d3",
    "Ash": "dedcd6", "Granite": "cd9889", "Sandstone": "d9b194",
    "Burnt sienna": "ab543a", "Stone": "b3b2a8", "Cap": "dbd9cc",
    "Apricot": "eb995f", "Sunshade": "ccd3d4", "Arch": "8c918a",
    "Clock": "f6f0df", "Graphite": "273639", "Brick plaza": "ae806c",
    "Court": "b08876", "Dark paving": "806960", "Path": "e1ccb3",
    "Soil": "594537", "Grass": "6b934b", "Shrub": "4c7237", "Boxwood": "799646",
    "Library red": "bc5645", "Roof": "e1ded1", "Rim": "fffaf0",
    "Glass": "477185", "Sky": "84a9b4", "Shade": "395769", "Trim": "acbfc1",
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
}


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene["attribution"] = CREDIT
    scene["notice"] = "教学区示意，高度、立面、门位、首层室内、路宽和绿化均为占位。非导航地图。"
    scene.view_settings.view_transform = 'Standard'
    bpy.context.preferences.filepaths.save_version = 0
    for name, color in PALETTE.items():
        mat = bpy.data.materials.new(name)
        rgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
        mat.diffuse_color = tuple(((c + .055) / 1.055) ** 2.4 for c in rgb) + (1,)
        mat.roughness = .88
        if name in ("Lobby glass", "Lamp"):
            mat.use_nodes = True
            sockets = mat.node_tree.nodes.get("Principled BSDF").inputs
            sockets["Base Color"].default_value = mat.diffuse_color
            if name == "Lobby glass":
                sockets["Alpha"].default_value = .24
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


def write_walk(outline, trees, bridges, plazas, courts, front, arcades, swing):
    def xy(v):
        return [round(v.x, 7), round(v.y, 7)]

    doors = []
    for key, edge in ENTRANCE.items():
        c, out = entrance(key)
        doors.append({"id": key, "center": xy(c), "out": xy(out), "edge": edge})
        if key in STEPS:
            doors[-1]["stairs"]=STEPS[key]
    data = {"credit": CREDIT, "source": "campus.json", "license": "ODbL-1.0",
            "placeholder": "首层、门位、桥位、广场、绿化及底板边界为演示占位，不可用于实地导航。",
            "doors": doors, "bridges": bridges, "plazas": plazas, "posts": POSTS,
            "inferredCourts": courts, "front":front, "arcades":arcades, "swing":swing,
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


def tile_and_light(m, rings, c, u, v):
    """Clip floor joints and lighting rows by even-odd fill, including all courtyards."""
    step = 1.5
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
                    m.strip(a, b, .024, CEILING-.006-direction*.002, "Seam", down=True)
                if direction == 0 and k % 4 == 0:
                    for j in range(math.ceil((lo+1.05)/6), math.ceil((hi-1.05)/6)):
                        p = origin + y_axis*(6*j)
                        m.box(p, y_axis, 1.7, .54, 3.65, .11, "Seam")
                        m.strip(p-y_axis*.8, p+y_axis*.8, .46, 3.645, "Lamp", down=True)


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


def portal(m, c, u, out):
    """Clear opening 4.8 × 3.25 m. Animated leaves and sign belong to the viewer."""
    half = DOOR_WIDTH/2
    for sign in (-1,1):
        p = c + u*(half+.16)*sign
        m.box(p, u, .32, .50, 0, SLAB, "Frame")
        m.box(p, u, .095, .54, FLOOR, HEAD-FLOOR, "Copper")
    m.box(c, u, DOOR_WIDTH, .50, HEAD, SLAB-HEAD, "Frame")
    m.box(c, u, DOOR_WIDTH, .72, .05, FLOOR-.05, "Travertine")
    # An understated metal canopy, flush with the first overhead slab.
    m.box(c+out*1.22, u, 7.82, 2.52, 3.68, .18, "Steel")
    m.box(c+out*2.49, u, 7.93, .12, 3.51, .39, "Aluminium")
    m.box(c+out*1.22, u, 7.69, 2.47, 3.65, .05, "Ash")
    for i in (-1,1):
        p = c+out*1.36+u*(i*1.83)
        m.strip(p-u*.68, p+u*.68, .16, 3.644, "Lamp", down=True)


def lobby(group, f, rings, base, arcades):
    key = f["id"]
    c, out = entrance(key)
    u = -normal(out)
    floor, walls, entry = Mesh(), Mesh(), Mesh()
    floor.prism(rings, .005, FLOOR, "Travertine")
    walls.prism(rings, CEILING, SLAB, "Plaster")
    tile_and_light(walls, rings, c, u, out)
    openings={}
    for route in arcades:
        for ring,part in ((0,route["outer"]),(route["ring"]+1,route["inner"])):
            openings[(ring,part["edge"])]=loop([part["center"]])[0]
    for r, poly in enumerate(rings):
        for i, (a,b) in enumerate(edges(poly)):
            walls.box(a, (b-a).normalized(), .42, .44, 0, SLAB, "Plaster")
            if (r,i) in openings:
                mid=openings[(r,i)]
                axis=(b-a).normalized()
                offset=axis*(OPEN_WIDTH/2+.28)
                lobby_wall(walls,a,mid-offset,base)
                lobby_wall(walls,mid+offset,b,base)
                for sign in (-1,1):
                    walls.box(mid+offset*sign,axis,.56,.56,0,SLAB,"Tile")
                walls.box(mid,axis,OPEN_WIDTH,.54,3.48,.32,"Tile")
            elif r == 0 and end_wall(key,i):
                walls.box((a+b)*.5,(b-a).normalized(),(b-a).length,.36,0,SLAB,base)
            elif r == 0 and i == ENTRANCE[key]:
                offset = u*(DOOR_WIDTH/2+.31)
                lobby_wall(walls, a, c-offset, base)
                lobby_wall(walls, c+offset, b, base)
            else:
                lobby_wall(walls, a, b, base)
    portal(entry, c, u, out)
    note = "首层及门位、室内铺装、窗、灯具与雨棚均为占位，非真实室内布局"
    for mesh, part in [(floor, "首层地坪"), (walls, "首层墙窗与天花"), (entry, "入口与雨棚")]:
        mesh.object(group, part, f, note)


def building(f, rings, arcades):
    key = f["id"]
    group = collection(key + " · " + f["name"] + " · 外观研究与细节占位")
    body, facade, roof, apron = Mesh(), Mesh(), Mesh(), Mesh()
    levels = f["levels"] or LISTED.get(key) or BANDS[key]
    pitch = {"library": 4.36, "hall": 6.0, "b8": 5.2}.get(key, PITCH)
    h = levels*pitch + .65
    base = {"library": "Granite", "lab": "Apricot", "art": "Tile",
            "teaching": "Porcelain", "hall": "Sandstone", "b8": "Ash"}.get(key, "Porcelain")
    body.prism(rings, SLAB, h, base, "Roof")
    lobby(group, f, rings, base, arcades)
    roof.prism(rings, h, h+.38, "Rim", "Roof")
    if key in ("library", "hall", "b8", "art"):
        roof_seams(roof, rings, h+.38)
    architectural_roof(roof,key,rings[0],h)
    for r, poly in enumerate(rings):
        for i, (a,b) in enumerate(edges(poly)):
            length = (b-a).length
            if length < .2:
                continue
            apron.beam(a,b,4.8,.008,.045,"Gravel",2.7)
            roof.beam(a,b,.38,h+.35,.49,"Tile",.15)
            if key=="lab" and r==0 and i==9:
                lab_front(group,f,a,b,h)
                continue
            overhang = 2.35 if key in ("lab","hall","library") else .75
            roof.beam(a,b,overhang,h-.14,.46,"Sunshade" if key=="library" else "Rim",overhang*.53)
            facade_layers(Face(facade,a,b),Face(roof,a,b),key,r,i,h,pitch,levels,base)
    note = "OSM 轮廓 · 结合公开照片的外观研究，尺寸、不可见立面、屋顶及铺地均为推定占位"
    if key == "library":
        note = "OSM 外轮廓 · 校方索引列六层及三角形留空。内院、层高、幕墙和屋顶细节为推定占位"
    if key in ("art","hall","b8"):
        note = "OSM 轮廓 · 外立面证据有限，造型、屋面与高度为低置信度占位"
    for mesh, part in [(body, "体块"), (roof, "屋面"), (facade, "立面"), (apron, "铺地")]:
        mesh.object(group, part, f, note)
    if key == "B":
        clock(group,f,rings[0])
    for passage in arcades:
        grounds.covered_walk(group,f,rings,passage)
    if key in STEPS:
        for part in group.objects:
            if not part.name.endswith("铺地"):
                part.location.z += STEPS[key]["rise"]
        grounds.entry_stairs(group,f,rings,STEPS[key])


def bridge(group, f, rings):
    m = Mesh()
    for i in range(1, f['levels']):
        z = i * PITCH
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
        # Graphic centre line for readability; not a record of traffic markings.
        if d.length > 10:
            count = int(d.length/6)
            for k in range(count):
                m.box(a+d*((k+.5)/count), d.normalized(), 2.8, .22, .128, .01, "Stripe")
    m.object(group, "校内道路", f, "OSM 中心线 · 路宽、铺装与标线占位")


def lake(group, f, rings):
    m = Mesh()
    m.prism(rings, .01, .11, "Bank", "Water")
    for a, b in edges(rings[0]):
        m.beam(a, b, .94, .07, .13, "Bank", .3)
    m.object(group, "语心湖", f, "OSM 水域 · 水位、岸线细节占位")


# A display plinth around the selected objects, NOT a campus boundary.
BORDER = loop([(-221, 13), (-206, -45), (-161,-111), (-49,-201),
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
    (10,-99,5.65), (6,-116,4.5), (-23,-121,4.8), (19,-92,4.1),
    (10,-79,5.75), (1,-79,4.55), (2,-90,4.3), (-17,-48,4.23),
    (41,-51,4.05), (21,-53,4.38), (44,-91,4.62), (15,-110,4.6),
    (32,-111,5.2), (47,-82,4.23), (47,-106,4.81), (8,-129,4.5),
    (4,-53,5.25), (-81,141,4.03), (-99,186,4.46), (-86,185,4.24),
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
            obj = mesh.object(layer, name, FEATURES[key],
                              "网页漫游的静态占位陈设 · 碰撞、门和文字由 Three.js 控制")
            obj["previewOnly"] = True


def main():
    setup()
    POSTS.clear()
    outline = soften(soften(BORDER))
    site = collection("场地 · 底板与绿化占位")
    roads = collection("道路 · 宽度占位")
    crossings = collection("连廊 · 架空占位")
    ground(site, outline)
    polygons, lines = [], []
    courts=[grounds.library_court()]
    arcades=arcade_plan()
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
            building(f, rings, [a for a in arcades if a["id"]==f["id"]])
        elif f["kind"] == "bridge":
            bridge(crossings, f, rings)
        else:
            lake(site, f, rings)
    bridges = grounds.crossings(crossings)
    plazas = grounds.plaza(site)
    front, avenue = grounds.front_axis(site)
    swing=grounds.pocket_park(site)
    reserve = [loop(p) for p in plazas]+[avenue]
    for bridge_data in bridges:
        a,b=loop(bridge_data["approach"])
        v=normal((b-a).normalized())*7.5
        reserve.append([a+v,b+v,b-v,a-v])
    planted = grounds.garden_trees(arcades,front) + grounds.lab_garden(site,bridges)
    trees = landscape(site, outline, polygons+reserve, lines, planted)
    write_walk(outline, trees, bridges, plazas, courts, front, arcades, swing)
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
