"""Run in Blender with the furnished project already open. See README.md."""
from collections import Counter
import json
from pathlib import Path

import bpy


def verify():
    scene = bpy.context.scene
    data = Path(__file__).resolve().parents[1] / "data/walk.json"
    walk = json.loads(data.read_text(encoding="utf-8"))
    counts = Counter()
    for obj in scene.objects:
        assert obj.type == "MESH" and not obj.library, obj.name
        assert obj.get("placeholder") and obj.get("credit") == walk["credit"], obj.name
        assert obj.data.vertices and obj.data.polygons and not obj.data.validate(), obj.name
        if obj.get("previewOnly"):
            counts[obj["siteId"]] += 1
    assert set(counts) == {door["id"] for door in walk["doors"]}, "缺少首层陈设"
    for door in walk["doors"]:
        key = door["id"]
        x, y = door["center"]
        u, v = door["out"]
        for label, side in [("左门扇", -1), ("右门扇", 1)]:
            obj = scene.objects[key + " · " + label]
            assert obj.get("previewOnly") and obj["siteId"] == key
            # The static preview should leave a 4.8 m central opening.
            points = [obj.matrix_world @ pt.co for pt in obj.data.vertices]
            offsets = [side * ((pt.y-y)*u - (pt.x-x)*v) for pt in points]
            assert min(offsets) >= 2.39 and max(offsets) <= 4.83, obj.name
            floor=.08+door.get("stairs",{}).get("rise",0)
            assert abs(min(pt.z for pt in points)-floor)<.001, obj.name+" 门扇和地面高差不符"
        assert any(o.name.startswith(key + " · 展板 ") for o in scene.objects), key
    for label in ("总服务台","存包柜","自助借还机"):
        assert any(o.name.startswith("library · "+label+" ") for o in scene.objects), label
    print(f"Blender 验证通过，{len(scene.objects)} 个网格，其中含 {sum(counts.values())} 个可编辑陈设。")


verify()
