"""Quick checks for this project's Blender export profile. Run: python3 tools/check.py"""

from collections import Counter
from datetime import date
import json
import math
from pathlib import Path
import struct

from extract import AREAS, BBOX, ROADS

ROOT = Path(__file__).resolve().parents[1]
OSM = "https://www.openstreetmap.org/"


def check(ok, message):
    if not ok:
        raise ValueError(message)


def read_features():
    data = json.loads((ROOT / "data/campus.json").read_text(encoding="utf-8"))
    s = data["source"]
    date.fromisoformat(s["retrieved"])
    check(s["license"] == "ODbL-1.0" and "OpenStreetMap contributors" in s["attribution"]
          and s["copyright"] == OSM + "copyright"
          and s["url"] == "https://api.openstreetmap.org/api/0.6/map?bbox=" + BBOX, "数据来源或许可缺失")
    expected = AREAS + [(f"r{i}", "road", f"way/{i}") for i in ROADS]
    features = {f["id"]: f for f in data["features"]}
    check(len(features) == len(data["features"]) == len(expected), "教学区要素数量或 ID 重复")
    for key, kind, osm in expected:
        f = features[key]
        check((f["kind"], f["osm"]) == (kind, osm), key + " 超出教学区白名单或类型不符")
        check(f["version"] > 0 and all(w["version"] > 0 for w in f["ways"])
              and bool(f["ways"]) == osm.startswith("relation/"), key + " 缺少 OSM 版本或成员")
        levels = 5 if key in ("A", "B", "C", "D", "AB", "CD") else None
        check(f["levels"] == levels, key + " 层数与已核对的 OSM 标注不符")
    check(sum(len(f["holes"]) for f in features.values()) == 8, "内院数量变化，请复核")
    return features


def read_glb():
    raw = (ROOT / "assets/campus.glb").read_bytes()
    magic, version, size, n, kind = struct.unpack_from("<4sIII4s", raw)
    check((magic, version, size, kind) == (b"glTF", 2, len(raw), b"JSON"), "GLB 头无效")
    doc = json.loads(raw[20:20+n])
    length, tag = struct.unpack_from("<I4s", raw, 20+n)
    buf = memoryview(raw)[28+n:]
    check(tag == b"BIN\0" and length == len(buf), "GLB 二进制块损坏")
    check(len(doc["buffers"]) == 1 and 0 <= length - doc["buffers"][0]["byteLength"] <= 3
          and all("uri" not in r for r in doc["buffers"] + doc.get("images", [])), "预期自包含 GLB")
    return doc, buf


def accessor(doc, buf, index):
    a = doc["accessors"][index]
    v = doc["bufferViews"][a["bufferView"]]
    fmt = {("VEC3", 5126): "<3f", ("SCALAR", 5123): "<H", ("SCALAR", 5125): "<I"}
    item = struct.Struct(fmt[a["type"], a["componentType"]])
    stride, offset = v.get("byteStride", item.size), a.get("byteOffset", 0)
    start, size = v.get("byteOffset", 0), v["byteLength"]
    check(v["buffer"] == 0 and 0 <= start <= len(buf) - size and a["count"] > 0
          and 0 <= offset and item.size <= stride
          and offset + (a["count"] - 1)*stride + item.size <= size, f"accessor {index} 越界")
    return [item.unpack_from(buf, start + offset + i*stride) for i in range(a["count"])]


def triangles(doc, buf, node):
    # Flat hierarchy, translations only. Convert glTF X/Y/Z to east/north/up.
    check(not {"rotation", "matrix", "scale", "children"} & node.keys(), node["name"] + " 需要应用变换")
    x, y, z = node.get("translation", [0, 0, 0])
    for p in doc["meshes"][node["mesh"]]["primitives"]:
        vertices = accessor(doc, buf, p["attributes"]["POSITION"])
        indices = accessor(doc, buf, p["indices"])
        check(p.get("mode", 4) == 4 and len(indices) % 3 == 0 and max(indices)[0] < len(vertices),
              node["name"] + " 三角面索引错误")
        points = [(round(x+u, 2), round(-z-w, 2), y+v) for u, v, w in vertices]
        for i in range(0, len(indices), 3):
            yield [points[j] for j, in indices[i:i+3]]


def edges(poly):
    return zip(poly, poly[1:] + poly[:1])


def area(poly):
    return sum(x*v - y*u for (x, y), (u, v) in edges(poly)) / 2


def cap(tris):
    # Triangulation edges appear twice. All exposed edges describe the exterior and holes.
    high = max(p[2] for tri in tris for p in tri)
    top = [[p[:2] for p in tri] for tri in tris if all(p[2] == high for p in tri)]
    counts = Counter(tuple(sorted(edge)) for t in top for edge in edges(t))
    return {e for e, n in counts.items() if n == 1}, sum(abs(area(t)) for t in top)


def inside(x, y, boundary):
    return sum((b > y) != (d > y) and x < a + (y-b)*(c-a)/(d-b)
               for (a, b), (c, d) in boundary) % 2


def doorway_clear(tri, door):
    """Clip a triangle to the open part of the entrance (metres in the door frame)."""
    datum = door.get("stairs",{}).get("rise",0)
    tri = [(x,y,z-datum) for x,y,z in tri]
    if min(p[2] for p in tri) > 3.18 or max(p[2] for p in tri) < .12:
        return True
    x, y = door["center"]
    u, v = door["out"]
    poly = [((b-y)*u-(a-x)*v, (a-x)*u+(b-y)*v, z) for a, b, z in tri]
    # The undercrofts have a suspended sign and the art building's
    # recessed entrance is narrower than the other glass door pairs.
    half=door.get("width",4.8)*.5-.05
    height=2.78 if door.get("open") else 3.18
    for axis, low, high in [(0, -half, half), (1, -1.8, 3.5), (2, .12, height)]:
        for bound, sign in [(low, 1), (high, -1)]:
            result = []
            for a, b in edges(poly):
                ina = sign*(a[axis]-bound) >= 0
                inb = sign*(b[axis]-bound) >= 0
                if ina:
                    result.append(a)
                if ina != inb:
                    t = (bound-a[axis]) / (b[axis]-a[axis])
                    result.append(tuple(c+(d-c)*t for c, d in zip(a, b)))
            poly = result
            if not poly:
                return True
    return False


def walk_data(features, boundary):
    walk = json.loads((ROOT / "data/walk.json").read_text(encoding="utf-8"))
    check("占位" in walk["placeholder"] and walk["license"] == "ODbL-1.0"
          and "OpenStreetMap contributors" in walk["credit"], "步行数据缺少来源或占位提示")
    outline = [tuple(round(c, 2) for c in pt) for pt in walk["boundary"]]
    check({tuple(sorted(e)) for e in edges(outline)} == boundary, "漫游边界与底板不一致")
    check(all(inside(x,y,boundary) for x,y in walk["trees"]), "树干位置超出底板")
    doors = {d["id"]: d for d in walk["doors"]}
    expected = {k for k, f in features.items() if f["kind"] == "building"}
    check(len(doors) == len(walk["doors"]) and set(doors) == expected, "入口不完整或重复")
    for key, d in doors.items():
        ring = features[key]["outer"]
        i = d["edge"]
        a, b = ring[i], ring[(i+1) % len(ring)]
        c = [(x+y)/2+d.get("shift",0)*(y-x)/math.dist(a,b) for x, y in zip(a, b)]
        normal = [(b[1]-a[1])/math.dist(a,b), (a[0]-b[0])/math.dist(a,b)]
        check(math.dist(c,d["center"]) < .0001 and math.dist(normal,d["out"]) < .0001,
              key+" 门中心或朝向与选中墙段不符")
    courts = walk["inferredCourts"]
    check(len(courts)==1 and courts[0]["id"]=="library" and "占位" in courts[0]["placeholder"],
          "推定内院需保留单独来源说明")
    ring = list(map(tuple,courts[0]["ring"]))
    library = list(map(tuple,features["library"]["outer"]))
    check(len(ring)==3 and area(ring)<0 and all(inside(x,y,edges(library)) for x,y in ring),
          "图书馆内院推定范围越界")
    check(len(walk["trees"])==len(walk["treeRadii"]), "缺少树冠尺度")
    check({b["side"] for b in walk["bridges"]}=={"E","F","G"} and len(walk["bridges"])==3,
          "三处过湖通道数据不完整")
    check(len(walk["arcades"])==3 and all("占位" in r["placeholder"] for r in walk["arcades"]),
          "缺少临湖通道占位说明")
    check("占位" in walk["front"]["placeholder"] and len(walk["front"]["paths"])==2,
          "校名墙或正门步道资料不完整")
    check("占位" in walk["swing"]["placeholder"], "小园秋千需注明依据")
    plans={p["id"]:p for p in walk["storeys"]}
    check(set(plans)==expected and all(p["cores"] and p["count"]==len(p["labels"])
          and (not features[k]["levels"] or p["count"]==features[k]["levels"])
          for k,p in plans.items()),"楼梯或楼层标签不完整")
    check({k for k,d in doors.items() if d.get("open")}=={"A","C"},"架空层缺失")
    return doors, ring, walk["bridges"], walk["arcades"], walk["swing"], plans


def main():
    features = read_features()
    doc, buf = read_glb()
    credit = doc["asset"]["copyright"]
    scene = doc["scenes"][doc["scene"]]
    check("OpenStreetMap contributors" in credit and "ODbL" in credit
          and "占位" in scene["extras"]["notice"], "GLB 缺少署名或占位说明")
    nodes = [doc["nodes"][i] for i in scene["nodes"]]
    kinds = {k: f["kind"] for k, f in features.items()}
    kinds.update(base="base", trees="decor", plazas="decor")
    seen, checked = set(), set()
    base = next(n for n in nodes if n["extras"]["siteId"] == "base")
    boundary, _ = cap(list(triangles(doc, buf, base)))
    doors, inferred, bridges, arcades, swing, plans = walk_data(features, boundary)
    moving=[n for n in nodes if n["extras"].get("swingSeat")]
    for hand in ("minute","hour"):
        hands=[n for n in nodes if n["extras"].get("clockHand")==hand]
        check(len(hands)==4 and len({tuple(h["extras"]["clockNormal"]) for h in hands})==4
              and all(abs(h["translation"][1]-31.17)<.001 for h in hands),
              "四面钟指针或旋转中心缺失")
    x,y=swing["center"]
    check(len(moving)==1 and math.dist(moving[0]["translation"], (x,swing["height"],-y))<.0001,
          "秋千吊椅转轴与漫游中心不一致")
    decks={b["side"]:b for b in bridges}
    required={"B · 钟楼与折返楼梯","B · 钟楼玻璃","library · 入口台阶","b8 · 入口台阶","plazas · 广场铺装"}
    required.update({"plazas · 校名墙与绿化带","plazas · 正门步道与方形树池"})
    required.update({"lab · 临湖窗组与百叶","lab · 临湖外廊与楼梯","lab · 临湖圆柱与挑檐"})
    required.add("plazas · 实验楼临湖步道与绿化")
    required.add("hall · 入口台阶")
    required.update("teaching · "+r["side"]+" 座架空通道与内院" for r in arcades)
    check(required<={n["name"] for n in nodes},"地标构件不完整")
    layers = {key: set() for key in doors}
    for n in nodes:
        meta = n["extras"]
        key = meta["siteId"]
        seen.add(key)
        check(meta["kind"] == kinds[key] and meta["credit"] == credit and meta["placeholder"].strip(),
              n["name"] + " 缺少类型、署名或占位说明")
        tris = list(triangles(doc, buf, n))
        check(tris, n["name"] + " 无网格")
        if key not in features:
            continue
        f = features[key]
        check(meta["source"] == OSM + f["osm"], n["name"] + " 来源链接不符")
        check(meta.get("osmLevels") == f["levels"], n["name"] + " GLB 层数标签不符")
        if key == "library":
            check(meta.get("listedLevels") == 6 and meta.get("floorGuide") ==
                  "https://lib.gdufs.edu.cn/gybg/lczy.htm", "图书馆应单独注明六层索引来源")
        check("占位" in meta["placeholder"], n["name"] + " 缺少占位说明")
        if f["kind"] == "road":
            check(all(inside(x, y, boundary) for t in tris for x, y, _ in t), key + " 道路越出展示底板")
        layer = n["name"].split(" · ")[-1]
        if key=="lake" and layer.endswith("侧石拱桥"):
            spec=decks.pop(layer[0])
            a,b=spec["a"],spec["b"]
            length=math.dist(a,b)
            ux,uy=(b[0]-a[0])/length,(b[1]-a[1])/length
            # Check the physical deck against the curve used for walking, at
            # both banks and at the centre. Rail caps cannot satisfy this test.
            for t in (0,.5,1):
                h=.07+4*spec["rise"]*t*(1-t)
                for side in (-1,1):
                    x=a[0]+ux*t*length+side*uy*spec["width"]/2
                    y=a[1]+uy*t*length-side*ux*spec["width"]/2
                    check(any(math.dist(v,(x,y,h))<.015 for tri in tris for v in tri),
                          "桥面与漫游数据不符 "+layer)
        if key in doors:
            layers[key].add(layer)
            check(all(doorway_clear(tri, doors[key]) for tri in tris), n["name"]+" 挡住门洞")
            if key=="teaching" and layer in ("首层墙窗与天花","立面"):
                for route in arcades:
                    for aperture in (route["outer"],route["inner"]):
                        check(all(doorway_clear(tri,aperture) for tri in tris),
                              n["name"]+" 挡住 "+route["side"]+" 座通道")
            if layer == "首层地坪":
                datum = doors[key].get("stairs",{}).get("rise",0)
                check(abs(max(p[2] for t in tris for p in t)-.08-datum)<.001, key+" 地坪标高不符")
        if f["kind"] == "bridge" or layer in ("楼体与窗洞", "首层地坪"):
            rings = [list(map(tuple, r)) for r in [f["outer"], *f["holes"]]]
            if layer=="楼体与窗洞" and plans[key].get("terrace"):
                rings[0]=[tuple(round(v,2) for v in p) for p in plans[key]["terrace"]["upper"]]
            if key=="library":
                rings.append(inferred)
            boundary_xy, actual = cap(tris)
            expected = {tuple(sorted(e)) for r in rings for e in edges(r)}
            check(boundary_xy == expected, key + " 轮廓或内院边界不符")
            check(abs(actual - sum(map(area, rings))) < .01, key + " 扣除内院后面积不符")
            checked.add(key)
    for key, layers_seen in layers.items():
        entry={"架空层柱网与梁","架空层导牌"} if doors[key].get("open") else {"首层墙窗与天花","入口与雨棚"}
        common={"首层地坪","楼体与窗洞","楼梯与井道","各层楼板与洞口","室内隔墙"}
        check(common | entry <= layers_seen, key+" 缺失建筑分层")
        if doors[key].get("open"):
            check("首层墙窗与天花" not in layers_seen, key+" 架空层被封闭")
    check(not decks, "缺少可通行石拱桥网格")
    check(seen == set(kinds), f"缺少场景节点 {set(kinds) - seen}")
    check(checked == {k for k in kinds if kinds[k] in {"building", "bridge"}}, "缺少建筑体块或连廊")
    print(f"已核对 {len(features)} 个来源要素，{len(nodes)} 个场景节点，{len(checked)} 个轮廓，8 个 OSM 内院和 1 个推定内院，{len(doors)-2} 个玻璃门洞、2 处架空层和 {len(arcades)} 条架空通道。")


if __name__ == "__main__":
    main()
