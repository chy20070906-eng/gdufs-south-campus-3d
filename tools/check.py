"""Quick checks for this project's Blender export profile. Run: python3 tools/check.py"""

from collections import Counter
from datetime import date
import json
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


def main():
    features = read_features()
    doc, buf = read_glb()
    credit = doc["asset"]["copyright"]
    scene = doc["scenes"][doc["scene"]]
    check("OpenStreetMap contributors" in credit and "ODbL" in credit
          and "占位" in scene["extras"]["notice"], "GLB 缺少署名或占位说明")
    nodes = [doc["nodes"][i] for i in scene["nodes"]]
    kinds = {k: f["kind"] for k, f in features.items()}
    kinds.update(base="base", trees="decor")
    seen, checked = set(), set()
    base = next(n for n in nodes if n["extras"]["siteId"] == "base")
    boundary, _ = cap(list(triangles(doc, buf, base)))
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
        check("占位" in meta["placeholder"], n["name"] + " 缺少占位说明")
        if f["kind"] == "road":
            check(all(inside(x, y, boundary) for t in tris for x, y, _ in t), key + " 道路越出展示底板")
        if f["kind"] == "bridge" or n["name"].endswith("· 体块"):
            rings = [list(map(tuple, r)) for r in [f["outer"], *f["holes"]]]
            boundary_xy, actual = cap(tris)
            expected = {tuple(sorted(e)) for r in rings for e in edges(r)}
            check(boundary_xy == expected, key + " 轮廓或内院边界不符")
            check(abs(actual - sum(map(area, rings))) < .01, key + " 扣除内院后面积不符")
            checked.add(key)
    check(seen == set(kinds), f"缺少场景节点 {set(kinds) - seen}")
    check(checked == {k for k in kinds if kinds[k] in {"building", "bridge"}}, "缺少建筑体块或连廊")
    print(f"通过：{len(features)} 个来源要素，{len(nodes)} 个场景节点，{len(checked)} 个轮廓，8 个内院。")


if __name__ == "__main__":
    main()
