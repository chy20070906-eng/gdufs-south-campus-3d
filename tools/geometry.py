"""Shared scene datum, metre-based modelling primitives and editable Blender batches."""
import json
import math
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "data/campus.json").read_text(encoding="utf-8"))
FEATURES = {f["id"]: f for f in DATA["features"]}
CREDIT = "© OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0"
# Rendering parameters in scene units. These are NOT measurements.
# The library's published index lists 1F through 6F. This evidence is kept
# separate from OSM levels (A–D) and the other purely illustrative floor bands.
LIBRARY_GUIDE = "https://lib.gdufs.edu.cn/gybg/lczy.htm"
LISTED = {"library": 6}
BANDS = {"teaching": 5, "lab": 5, "art": 5, "hall": 3, "b8": 2}
PITCH = 4.2
ROAD_WIDTH = 8.0
# Design choices for the walkable mock-ups, NOT surveyed entrances or interiors.
# Edges are zero-based in each outer ring; the last edge wraps to vertex 0.
ENTRANCE = {"A": 2, "B": 16, "C": 12, "D": 8, "teaching": 16, "lab": 9,
            "library": 8, "hall": 2, "art": 7, "b8": 3}
# Along the OSM wall, east towards the middle of the A pilotis, and left of
# the library facade centre as visible in the campus flyover. Not surveyed.
ENTRY_SHIFT = {"A": -2.50, "library": -26.50}
OPEN_GROUND = ("A","C")
FLOOR, CEILING, SLAB = .08, 3.76, 3.80
DOOR_WIDTH, HEAD = 4.8, 3.33
# The recessed opening on the curved arts facade lies in a short OSM segment.
WIDTHS = {"art": 3.48}
# E/F/G front edge, courtyard ring, and the edge facing that front. The
# courtyards exist in OSM. The ground-floor connections are conjectural.
WINGS = {"E": (68,2,2), "F": (53,1,4), "G": (33,0,1)}
OPEN_WIDTH = 6.4
TAU = math.tau
Z = Vector((0, 0, 1))
POSTS = []
STEPS = {
    "library":{"width":24.6, "count":6, "rise":.90, "landing":3.12, "run":3.3},
    "hall":{"width":20.8, "count":10, "rise":1.50, "landing":3.46, "run":5.4},
    "b8":{"width":12.3, "count":5, "rise":.75, "landing":1.8, "run":2.6},
}


def collider(p, radius, kind):
    """Vertical circular obstacle in the same frame as the model."""
    POSTS.append({"center":[round(p.x,6), round(p.y,6)],
                  "radius":round(radius,4), "kind":kind})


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
    axis = (b-a).normalized()
    return (a+b)/2 + axis*ENTRY_SHIFT.get(key,0), normal(axis)


def arcade_plan():
    f=FEATURES["teaching"]
    outer=loop(f["outer"])
    def xy(p):
        return [round(p.x,6),round(p.y,6)]
    def opening(a,b,c,edge):
        if not all((end-c).length>OPEN_WIDTH/2+1 for end in (a,b)):
            raise ValueError("Opening outside edge")
        return {"edge":edge,"center":xy(c),"out":xy(normal((b-a).normalized()))}
    result=[]
    for side,(edge,index,exit_edge) in WINGS.items():
        a,b=outer[edge:edge+2]
        c=(a+b)/2
        out=normal((b-a).normalized())
        ring=loop(f["holes"][index])
        p,q=ring[exit_edge],ring[(exit_edge+1)%len(ring)]
        facing=normal((q-p).normalized())
        length=(c-p).dot(facing)/out.dot(facing)
        if length<=0 or out.dot(facing)>-.95:
            raise ValueError("Courtyard no longer opposite "+side)
        result.append({"side":side, "id":"teaching", "width":OPEN_WIDTH,
                       "outer":opening(a,b,c,edge), "ring":index,
                       "inner":opening(p,q,c-out*length,exit_edge),
                       "placeholder":"内院轮廓来自 OSM。临湖架空入口及与内院之间的首层通道为推定占位。"})
    return result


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
        if feature["id"] in LISTED:
            obj["listedLevels"] = LISTED[feature["id"]]
            obj["floorGuide"] = LIBRARY_GUIDE
        if "osm" in feature:
            obj["source"] = f"https://www.openstreetmap.org/{feature['osm']}"
        # Local pivot near the object, preserving the common site datum.
        pivot = sum((Vector(x) for x in obj.bound_box), Vector()) / 8
        pivot.z = 0
        for v in data.vertices:
            v.co -= pivot
        obj.location = pivot
        return obj
