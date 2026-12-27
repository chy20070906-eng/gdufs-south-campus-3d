"""Blender 4.3: blender -b --factory-startup --python-exit-code 1 -P tools/build.py"""
import json
import math
from pathlib import Path
import random
import subprocess
import sys

import bpy
from mathutils import Matrix, Vector
from mathutils.geometry import tessellate_polygon

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "data/campus.json").read_text(encoding="utf-8"))
FEATURES = {f["id"]: f for f in DATA["features"]}
CREDIT = "© OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0"
# Rendering parameters in scene units. These are NOT measurements.
# Level counts preserve OSM tags for A-D. Other facade rhythms are symbolic.
BANDS = {"teaching": 5, "lab": 5, "library": 5, "art": 5, "hall": 3, "b8": 2}
PITCH = 4.2
ROAD_WIDTH = 8.0
# Design choices for the walkable mock-ups, NOT surveyed entrances or interiors.
# Edges are zero-based in each outer ring; the last edge wraps to vertex 0.
ENTRANCE = {"A": 4, "B": 16, "C": 12, "D": 8, "teaching": 16, "lab": 9,
            "library": 8, "hall": 2, "art": 3, "b8": 3}
FLOOR, CEILING, SLAB = .08, 3.76, 3.80
DOOR_WIDTH, HEAD = 4.8, 3.33
RNG = random.Random(178)
TAU = math.tau
Z = Vector((0, 0, 1))
PALETTE = {
    "Porcelain": "fff5de", "Brick": "d77d55", "Ochre": "e69a59",
    "Library red": "bc5645", "Roof": "e1ded1", "Rim": "fffaf0",
    "Glass": "477185", "Sky": "84a9b4", "Shade": "395769", "Trim": "acbfc1",
    "Ground": "d3e4c4", "Base": "f6f4ea", "Edge": "b2c9ae", "Gravel": "ebe4d3",
    "Paving": "f6f0e2", "Asphalt": "a5b2b3", "Stripe": "f6f4df",
    "Water": "62bdc6", "Ripple": "bce6de", "Bank": "e6e8d4",
    "Bark": "946b4e", "Leaf1": "559974", "Leaf2": "7caf67", "Leaf3": "488b71",
    "Leaf4": "a6bd63", "Leaf5": "6aa882", "Seam": "c8c8bc",
    "Travertine": "efdfc5", "Grout": "b9aa95", "Teak": "aa6941",
    "Copper": "bb8949", "Frame": "275460", "Lobby glass": "84b9c0",
    "Plaster": "fff9f0", "Lamp": "fff4d4",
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


def collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def loop(points):
    return [Vector((x, y, 0)) for x, y in points]


def edges(poly):
    return zip(poly, poly[1:] + poly[:1])


def normal(u):
    return Vector((u.y, -u.x, 0))


def entrance(key):
    poly = loop(FEATURES[key]["outer"])
    i = ENTRANCE[key]
    a, b = poly[i], poly[(i+1) % len(poly)]
    return (a+b)/2, normal((b-a).normalized())


def write_walk(outline, trees):
    def xy(v):
        return [round(v.x, 7), round(v.y, 7)]

    doors = []
    for key, edge in ENTRANCE.items():
        c, out = entrance(key)
        doors.append({"id": key, "center": xy(c), "out": xy(out), "edge": edge})
    data = {"credit": CREDIT, "source": "campus.json", "license": "ODbL-1.0",
            "placeholder": "首层、门位、绿化及底板边界为演示占位，不可用于实地导航。",
            "doors": doors, "boundary": list(map(xy, outline)), "trees": list(map(xy, trees))}
    (ROOT / "data/walk.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def area(poly):
    return sum(a.x*b.y-a.y*b.x for a, b in edges(poly)) * .5


def inside(p, poly):
    return sum((a.y > p.y) != (b.y > p.y) and
               p.x < a.x + (p.y-a.y)*(b.x-a.x)/(b.y-a.y)
               for a, b in edges(poly)) % 2 == 1


class Mesh:
    """Batch related parts, retaining one selectable object per editing layer."""
    def __init__(self):
        self.vertices, self.faces, self.slots, self.colors = [], [], [], {}

    def face(self, ids, color):
        self.faces.append(ids)
        self.slots.append(self.colors.setdefault(color, len(self.colors)))

    def add(self, vertices, faces, color):
        offset = len(self.vertices)
        self.vertices.extend(vertices)
        for face in faces:
            self.face([offset+i for i in face], color)

    def box(self, point, axis, length, width, bottom, height, color):
        dx, dy = axis * (length/2), -normal(axis) * (width/2)
        pts = [point-dx-dy, point+dx-dy, point+dx+dy, point-dx+dy]
        self.add([p+Z*z for z in (bottom, bottom+height) for p in pts],
                 [(3,2,1,0), (4,5,6,7), (0,1,5,4), (1,2,6,5), (2,3,7,6), (3,0,4,7)], color)

    def beam(self, a, b, width, bottom, height, color, extension=0):
        self.box((a+b)*.5, (b-a).normalized(), (b-a).length+extension,
                 width, bottom, height, color)

    def strip(self, a, b, width, z, color, down=False):
        # A single coplanar ribbon, e.g. a tile joint or the face of a luminaire.
        d = normal((b-a).normalized()) * (width/2)
        self.add([p+Z*z for p in (a+d, b+d, b-d, a-d)],
                 [(3,2,1,0) if down else (0,1,2,3)], color)

    def prism(self, rings, low, high, side, top=None):
        # Validate cap area so no courtyard gets filled by triangulation.
        refs = [p for poly in rings for p in poly]
        n = len(refs)
        start = len(self.vertices)
        self.vertices.extend(p+Z*z for z in (low, high) for p in refs)
        check = 0
        for i, j, k in tessellate_polygon(rings):
            a, b, c = refs[i], refs[j], refs[k]
            cross = (b-a).cross(c-a).z
            if cross < 0:
                j, k = k, j
            check += abs(cross) / 2
            self.face([start+n+i, start+n+j, start+n+k], top or side)
            self.face([start+k, start+j, start+i], side)
        target = sum(area(poly) for poly in rings)
        if abs(check-target) > .05:
            raise ValueError(f"Cap area mismatch: {check} vs {target}")
        for poly in rings:
            for i in range(len(poly)):
                a, b = start+i, start+(i+1) % len(poly)
                self.face([a, b, b+n, a+n], side)
            start += len(poly)

    def object(self, group, part, feature, note):
        if not self.faces:
            return
        name = feature['id'] + ' · ' + part
        data = bpy.data.meshes.new(name)
        data.from_pydata(self.vertices, [], self.faces)
        for key in self.colors:
            data.materials.append(bpy.data.materials[key])
        data.polygons.foreach_set('material_index', self.slots)
        data.update()
        if data.validate(verbose=True):
            raise ValueError(name + " mesh failed validation")
        obj = bpy.data.objects.new(name, data)
        group.objects.link(obj)
        obj["siteId"] = feature["id"]
        obj["kind"] = feature["kind"]
        obj["placeholder"] = note
        obj["credit"] = CREDIT
        if feature.get("levels"):
            obj["osmLevels"] = feature["levels"]
        if "osm" in feature:
            obj["source"] = f"https://www.openstreetmap.org/{feature['osm']}"
        # Local pivot near the object, preserving the common site datum.
        pivot = sum((Vector(x) for x in obj.bound_box), Vector()) / 8
        pivot.z = 0
        for v in data.vertices:
            v.co -= pivot
        obj.location = pivot
        return obj


def pergola(mesh, a, b, z):
    """Open ochre beams inspired by the B facade. Placement is illustrative."""
    u = (b-a).normalized()
    v = -normal(u)
    c = a + u*min(8.5, (b-a).length/2) + v*.6
    for d in (0, 4):
        mesh.box(c+v*d, u, 12.5, .48, z+2.6, .62, "Ochre")
        for x in (-6, 0, 6):
            mesh.box(c+u*x+v*d, u, .5, .5, z, 2.65, "Ochre")
    for i in range(7):
        mesh.box(c+v*2+u*(i-3)*2, v, 4, .32, z+2.7, .45, "Brick")


def roof_seams(mesh, ring, z):
    """Symbolic standing seams on large roofs, clipped to the exterior."""
    a,b = max(edges(ring), key=lambda pair:(pair[1]-pair[0]).length)
    u = (b-a).normalized()
    v = -normal(u)
    uv = [(p.dot(u),p.dot(v)) for p in ring]
    xs = [x for x,y in uv]
    for k in range(math.ceil(min(xs)/4), math.ceil(max(xs)/4)):
        t = k*4
        cuts = sorted(y+(t-x)*(w-y)/(r-x) for (x,y),(r,w) in edges(uv)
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
    m.box(mid, u, length, .48, .85, .09, "Teak")
    m.box(mid, u, length, .36, 3.27, SLAB-3.27, "Plaster")
    m.box(mid, u, length, .39, 3.18, .09, "Frame")
    m.box(mid, u, length-.3, .032, .94, 2.24, "Lobby glass")
    m.box(mid, u, length, .13, 2.67, .064, "Frame")
    bays = max(1, round(length/4.5))
    for i in range(bays):
        if i:
            m.box(a+u*(length*i/bays), u, .36, .46, 0, SLAB, "Plaster")
        m.box(a+u*(length*(i+.5)/bays), u, .065, .14, .94, 2.24, "Frame")


def portal(m, c, u, out):
    """Clear opening 4.8 × 3.25 m. Animated leaves and sign belong to the viewer."""
    half = DOOR_WIDTH/2
    for sign in (-1,1):
        p = c + u*(half+.16)*sign
        m.box(p, u, .32, .50, 0, SLAB, "Frame")
        m.box(p, u, .095, .54, FLOOR, HEAD-FLOOR, "Copper")
    m.box(c, u, DOOR_WIDTH, .50, HEAD, SLAB-HEAD, "Frame")
    m.box(c, u, DOOR_WIDTH, .72, .05, FLOOR-.05, "Travertine")
    # Suspended canopy, with a front fascia ending exactly 3.5 m outside the wall.
    m.box(c+out*1.8, u, 8, 3.3, 3.54, .56, "Frame")
    m.box(c+out*3.405, u, 8, .19, 3.25, .93, "Frame")
    m.box(c+out*3.49, u, 7.94, .024, 3.27, .035, "Copper")
    m.box(c+out*1.78, u, 7.72, 3.04, 3.48, .07, "Teak")
    for i in range(-13,14):
        m.box(c+out*1.78+u*i*.28, out, 3.02, .046, 3.436, .048, "Copper")
    for i in (-1,1):
        p = c+out*1.76+u*(i*1.96)
        m.box(p, u, 1.5, .23, 3.40, .075, "Frame")
        m.strip(p-u*.68, p+u*.68, .16, 3.396, "Lamp", down=True)


def lobby(group, f, rings, base):
    key = f["id"]
    c, out = entrance(key)
    u = -normal(out)
    floor, walls, entry = Mesh(), Mesh(), Mesh()
    floor.prism(rings, .005, FLOOR, "Travertine")
    walls.prism(rings, CEILING, SLAB, "Plaster")
    tile_and_light(walls, rings, c, u, out)
    for r, poly in enumerate(rings):
        for i, (a,b) in enumerate(edges(poly)):
            walls.box(a, (b-a).normalized(), .42, .44, 0, SLAB, "Plaster")
            if r == 0 and i == ENTRANCE[key]:
                offset = u*(DOOR_WIDTH/2+.31)
                lobby_wall(walls, a, c-offset, base)
                lobby_wall(walls, c+offset, b, base)
            else:
                lobby_wall(walls, a, b, base)
    portal(entry, c, u, out)
    note = "首层及门位、室内铺装、窗、灯具与雨棚均为占位，非真实室内布局"
    for mesh, part in [(floor, "首层地坪"), (walls, "首层墙窗与天花"), (entry, "入口与雨棚")]:
        mesh.object(group, part, f, note)


def building(f, rings):
    key = f["id"]
    group = collection(key + " · " + f["name"] + " · 高度与立面占位")
    body, facade, roof, apron = Mesh(), Mesh(), Mesh(), Mesh()
    levels = f["levels"] or BANDS[key]
    pitch = {"library": 5.1, "hall": 6.0, "b8": 5.2}.get(key, PITCH)
    h = levels*pitch + .65
    base = {"library": "Library red", "lab": "Ochre", "art": "Brick",
            "teaching": "Ochre", "hall": "Porcelain", "b8": "Brick"}.get(key, "Porcelain")
    body.prism(rings, SLAB, h, base, "Roof")
    lobby(group, f, rings, base)
    roof.prism(rings, h, h+.38, "Rim", "Roof")
    if key in ("library", "hall", "b8", "art"):
        roof_seams(roof, rings[0], h+.38)
    # Flat roof parapets, pilasters, windows and recessed blue spandrels.
    for r, poly in enumerate(rings):
        for i, (a, b) in enumerate(edges(poly)):
            length = (b-a).length
            axis = (b-a).normalized()
            out = normal(axis)
            mid = (a+b)/2
            if length < .2:
                continue
            apron.beam(a, b, 4.8, .008, .045, "Gravel", 2.7)
            roof.beam(a, b, .54, h+.34, .64, "Rim", .26)
            overhang = 2.4 if key in ("lab", "hall", "library") else .95
            roof.beam(a, b, overhang, h-.14, .46, "Rim", overhang*.6)
            if length < 7.5:
                continue
            is_glass = (key == "library" and length > 60) or (key == "hall" and length > 32)
            if is_glass:
                width = length * .76
                facade.box(mid+out*.13, axis, width, .42, SLAB, h-SLAB-.64, "Glass")
                n = round(width/3.0)
                for j in range(n+1):
                    facade.box(mid+out*.55+axis*width*(j/n-.5), axis, .48, .86,
                               SLAB, h-SLAB-.52, "Trim" if j % 4 else "Rim")
                for j in range(1, levels):
                    facade.box(mid+out*.4, axis, width, .18, j*pitch, .20, "Shade")
                continue
            bays = max(1, round((length-2)/5.2))
            span = (length-2)/bays
            for j in range(1, levels):
                z = j*pitch+1.4
                facade.box(mid+out*.11, axis, length-1.75, .25, z,
                           pitch*.51, "Glass" if j % 3 else "Sky")
                facade.box(mid+out*.19, axis, length-1.5, .39, z-.3, .32, "Shade")
                if length > 19:
                    facade.box(mid+out*.20, axis, length-.9, .70, z+pitch*.5, .21, "Porcelain")
            for j in range(bays+1):
                point = a+axis*(1+j*span)
                major = j % 4 == 0 or j == bays
                facade.box(point+out*.21, axis, .85 if major else .39,
                           .60 if major else .20, SLAB, h-SLAB-.25, "Porcelain" if major else base)
            if r == 0 and base == "Porcelain" and length > 18:
                facade.box(a+axis*1.4+out*.22, axis, 2.8, .70, SLAB, h-SLAB-.07, "Ochre")
    if key in ("A", "B", "C", "D", "teaching"):
        edge = max(edges(rings[0]), key=lambda pair:(pair[1]-pair[0]).length)
        pergola(roof, *edge, h+.38)
    note = "OSM 轮廓 · 高度、立面、屋面和铺地均为占位"
    for mesh, part in [(body, "体块"), (roof, "屋面"), (facade, "立面"), (apron, "铺地")]:
        mesh.object(group, part, f, note)


def bridge(group, f, rings):
    m = Mesh()
    for i in range(1, f['levels']):
        z = i * PITCH
        m.prism(rings, z, z+.37, "Porcelain")
        for a, b in edges(rings[0]):
            if (b-a).length > 7:
                m.beam(a, b, .25, z+.37, 1.1, "Trim")
                m.beam(a, b, .28, z+1.47, .12, "Shade")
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
    for _ in range(260):
        p = Vector((RNG.uniform(-45,185), RNG.uniform(-157,130), 0))
        d = Vector((1.9, 0, 0))
        if inside(p-d, rings[0]) and inside(p+d, rings[0]):
            m.box(p, Vector((1,0,0)), 3.5, .36, .12, .02, "Ripple")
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
    n = 7
    angle = RNG.uniform(0, TAU)
    pts = []
    for k, (z, radius) in enumerate([(-.87, .52), (-.26, 1), (.47, .81), (.88, .44)]):
        for i in range(n):
            t = i*TAU/n+angle+k*.37
            rr = radius*r*RNG.uniform(.91, 1.09)
            pts.append(p + Vector((rr*math.cos(t), rr*math.sin(t), h*(z+RNG.uniform(-.06,.06)))))
    faces = [tuple(reversed(range(n))), tuple(range(3*n, 4*n))]
    for k in range(3):
        for i in range(n):
            a, b = k*n+i, k*n+(i+1)%n
            faces.extend([(a,b,b+n), (b+n,a+n,a)])
    m.add(pts, faces, color)


def landscape(group, outline, polygons, lines):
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
    trees = []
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
        h = r*RNG.uniform(1, 1.6)
        m.box(p, Vector((1,0,0)), .68, .68, .01, h+1.8, "Bark")
        crown(m, p+Z*(h+2.15), r, h, "Leaf"+str(RNG.randint(1,5)))
        if r > 4.3:
            crown(m, p+Vector((.7*r,-.22*r,h)), r*.62, h*.61, "Leaf"+str(RNG.randint(1,5)))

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
    m.object(group, "示意绿化", {"kind":"decor", "id":"trees"}, "程序化占位树木 · 无实测树位")
    return [p for p, _ in trees]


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
    outline = soften(soften(BORDER))
    site = collection("场地 · 底板与绿化占位")
    roads = collection("道路 · 宽度占位")
    crossings = collection("连廊 · 架空占位")
    ground(site, outline)
    polygons, lines = [], []
    for f in FEATURES.values():
        if f["kind"] == "road":
            road(roads, f)
            line = loop(f["outer"])
            lines.extend(zip(line, line[1:]))
            continue
        rings = [loop(p) for p in [f["outer"], *f["holes"]]]
        polygons.append(rings[0])
        if f["kind"] == "building":
            building(f, rings)
        elif f["kind"] == "bridge":
            bridge(crossings, f, rings)
        else:
            lake(site, f, rings)
    trees = landscape(site, outline, polygons, lines)
    write_walk(outline, trees)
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
