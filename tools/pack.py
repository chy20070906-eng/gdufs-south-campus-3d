"""Bundle the viewer for file:// using an inline import map. Python 3.10+, no npm."""
import argparse
from base64 import b64encode
import json
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
THREE = "vendor/three/"
ADDONS = THREE + "examples/jsm/"
MODULES = {
    "three": THREE + "build/three.module.min.js",
    "three/core": THREE + "build/three.core.min.js",
    "three/addons/controls/OrbitControls.js": ADDONS + "controls/OrbitControls.js",
    "three/addons/loaders/GLTFLoader.js": ADDONS + "loaders/GLTFLoader.js",
    "three/addons/utils/BufferGeometryUtils.js": ADDONS + "utils/BufferGeometryUtils.js",
    **{"campus/" + name: name for name in (
        "viewer.js", "walk.js", "collision.mjs", "outside.js", "furnishings.js", "minimap.js",
        "surfaces.js"
    )},
}
INPUTS = {
    "model": ("model/gltf-binary", "assets/campus.glb"),
    "campus": ("application/json", "data/campus.json"),
    "walk": ("application/json", "data/walk.json"),
}
NOTICES = ["LICENSE", "NOTICE.md", "vendor/three/LICENSE", "docs/sources.md", "data/README.md",
           "data/campus.json", "data/walk.json"]
QUICK_START = """广外三维校园 · 大学城校区（南校区）教学区
解压后双击 campus-walk.html，用支持 WebGL 2 与 import maps 的现代桌面浏览器打开。
漫游本身无需联网。点击网页中的资料来源或 GitHub 等外部链接时才需要网络。

默认在钟楼前庭。按 M 或点右上地图，点 B 栋到入口，点道路、桥面或空地直接传送。
可用滚轮、双指或加减按钮缩放地图。放大后拖动，点「全图」恢复。
地图上的 E、F、G 可分别前往临湖入口，直行可进内院。点「秋千」可去 G 座南侧小园。
点「正门校名墙」可从正门望向图书馆。所有入口、通道和小园设施位置均为示意。
在门前按住 W，靠近玻璃门按 E。等门滑开后继续前进，进教室后按 E 查看黑板。
WASD 行走，按住 Shift 快走，拖动转头。坐下后再按 E 起身。右下角问号可查看帮助。
左上角切换地点，顶部可进入鸟瞰与俯视模式。手机浏览器若限制本地文件，请使用静态网页版本。

非官方模型。各楼外观近似，门位、室内、建筑高度、桥位、内院推定和绿化等含占位，不能用于导航。
项目 https://github.com/chy20070906-eng/gdufs-south-campus-3d
平面数据 © OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0
原创模型与渲染 CC BY 4.0 · 代码 MIT · 完整署名和许可见 NOTICE.md
"""


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def url(mime, data):
    return "data:" + mime + ";base64," + b64encode(data).decode("ascii")


def modules():
    # A data: module has no base directory. Resolve its relative imports back
    # to import map names. Leave the vendored files in the source tree intact.
    names = {(ROOT / path).resolve(): name for name, path in MODULES.items()}
    for name, path in MODULES.items():
        def bare(match):
            target = ((ROOT / path).parent / match[2]).resolve()
            if target not in names:
                raise ValueError(f"Unbundled module in {path} — {match[2]}")
            return match[1] + names[target] + match[3]

        code = re.sub(r"""(\bfrom\s*['"])(\.{1,2}/[^'"]+)(['"])""", bare, read(path))
        yield name, url("text/javascript", code.encode("utf-8"))


def page():
    html = read("index.html")
    header = "<!--\n" + read("LICENSE") + "\n" + read("vendor/three/LICENSE") + "\n-->"
    imports = json.dumps({"imports": dict(modules())}, separators=(",", ":"))
    html, count = re.subn(r'<script type="importmap">.*?</script>',
                           lambda _: header + '\n  <script type="importmap">' + imports + '</script>',
                           html, flags=re.DOTALL)
    if count != 1:
        raise ValueError("Missing import map")
    html = re.sub(r'<link rel="stylesheet" href="\./([\w.-]+\.css)">',
                  lambda m: '<style>\n' + read(m[1]) + '</style>', html)
    icon = url("image/svg+xml", (ROOT / "assets/mark.svg").read_bytes())
    html = html.replace("./assets/mark.svg", icon)
    resources = []
    for key, (mime, path) in INPUTS.items():
        data = url(mime, (ROOT / path).read_bytes())
        resources.append(f'<script type="application/octet-stream" id="offline-{key}">{data}</script>')
    return html.replace('<script type="module">', '\n'.join(resources) + '\n  <script type="module">')


def build(dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    # No absolute paths, wall clock timestamps, or user files in the archive.
    with ZipFile(dest, "w") as archive:
        def add(name, content):
            entry = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, content, compress_type=ZIP_DEFLATED, compresslevel=9)

        add("campus-walk.html", page())
        add("使用说明.txt", QUICK_START)
        for path in NOTICES:
            add(path, (ROOT / path).read_bytes())

    with ZipFile(dest) as archive:
        if archive.testzip() is not None:
            raise ValueError("ZIP verification failed")
    print(f"Offline package — {dest.name} ({dest.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "downloads/campus-walk.zip")
    build(parser.parse_args().output)
