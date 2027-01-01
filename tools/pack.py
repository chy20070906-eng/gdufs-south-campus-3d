"""Bundle the viewer for file:// using an inline import map. Python 3.10+, no npm."""
import argparse
from base64 import b64encode
import gzip
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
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
        "surfaces.js", "floormap.js", "interior.js", "levels.mjs", "space.mjs", "roomkit.mjs",
        "visibility.js", "optics.js", "daylight.js", "markers.js", "stage.js", "route.mjs",
        "cycling.mjs", "bicycle.js", "foley.js", "labkit.mjs", "roommedia.js", "roomindex.mjs",
        "artkit.mjs", "crafts.js", "artbench.js", "libraryfoyer.js", "foyermirror.js",
        "librarykit.mjs", "reader.js", "boxue.mjs", "joinery.js", "foldgate.mjs"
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
解压后双击 campus-walk.html，用支持 WebGL 2、import maps 与 DecompressionStream 的新版浏览器打开。
漫游本身无需联网。点击网页中的资料来源或 GitHub 等外部链接时才需要网络。

从 A 座出发，按 W 直走穿过架空层。按 F 看向楼梯，手动上楼或在梯口按 E 跟随。
按 L 打开楼层地图，搜 E508 或「绿幕」，点崇实楼五楼的演播厅。点 ↗ 可查资料。
按 E 开门，走进房间按 Q 操作设备。按 R 切换机位，拖动环顾，按 E 回到原位。
想沿临湖外梯上楼，可按 L 搜「湖岸」，选 1F，按 E 或直接走到二楼外廊，按 Q 走入楼内。
按 L 搜「C201 报告厅」「国际组织实验室」「博学楼 B403」或「手绘活动」。
教学楼与实验楼各有一个 C201，请按楼名选择。按 Q 开关讲座屏、收放投影幕或挂上样稿。
按 L 搜「凤凰台」「多功能报告厅」「研习舱」。到南馆总服务台按 E 选书，到书架开门，走进后按 Q 取书。
按 B 打开随身读本，去一楼自助机按 E 模拟借还。内容仅本次会话保留，不连接学校系统。
按 L 搜「德馨楼 A403」去阶梯讲座厅，搜「拉坯」或「皮雕」，进房后按 Q 制作作品。
可以导出 GLB。点「放入展厅」后，按 L 搜「一楼展厅」，进门按 R 近看。仅当次漫游保留。
按 M 打开校园地图。点楼栋、道路、桥面或空地传送。两个地图都可选「步行前往」。
点地图左上角「内院」可选八处中庭。E 看资料，Q 沿模型开口走回楼内。首层开口是占位。
在「教学区西南门」按 Q 收展伸缩门。仅作本地演示，门岗和侧道不代表实地通行条件。
按 L 搜「母婴室」去 C103，历史房号有报道，室内为占位。B208 和教学楼 E305 参考旧课堂照片。
按方向键、推摇杆或按 Esc 可中止自动步行。E、F、G 临湖入口分别通往三个内院。
按 E 开门、乘梯、操作秋千、坐下或起身。到 B 座打印店可以制作纪念地图。
点地图「骑行」按 E 上车，W 前进、S 刹车、A D 转向、E 下车。骑行仅为模拟。
WASD 行走，Shift 快走，拖动转头。手机用左下摇杆移动。右下角问号可查看帮助。
T 切换时段，V 开关本机模拟音效，H 隐藏界面，P 保存带署名的场景照片。
顶部可切换鸟瞰与俯视。手机若限制本地文件，请使用静态网页版本。

非官方模型。楼层图标为「有记录」的名称或用途可点 ↗ 查出处。门位、房间位置、楼梯、
建筑高度、通行、桥位、内院推定和绿化均含占位。不能用于现实导航或判断开放权限。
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
        raw = (ROOT / path).read_bytes()
        if key == "model":
            # Avoid inflating an 80 MB base64 string on the browser's main
            # thread. Zero mtime keeps the local archive reproducible.
            raw = gzip.compress(raw, compresslevel=6, mtime=0)
            mime = "application/gzip"
        data = url(mime, raw)
        resources.append(f'<script type="application/octet-stream" id="offline-{key}">{data}</script>')
    return html.replace('<script type="module">', '\n'.join(resources) + '\n  <script type="module">')


def write_archive(dest):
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


def build(dest):
    # Don't serve a half-written file or lose the previous working download
    # when validation fails. Stage on the same filesystem for atomic rename.
    dest.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=dest.parent) as directory:
        pending = Path(directory) / dest.name
        write_archive(pending)
        pending.replace(dest)
    print(f"Offline package — {dest.name} ({dest.stat().st_size:,} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "downloads/campus-walk.zip")
    build(parser.parse_args().output)
