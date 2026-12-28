# 广外三维校园 · 大学城校区

[**下载可步行的离线版 ZIP**](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/downloads/campus-walk.zip)　·　[版本记录](https://github.com/chy20070906-eng/gdufs-south-campus-3d/releases)　·　[Blender 工程](assets/campus.blend)　·　[GLB 模型](assets/campus.glb)　·　[实景依据与许可](docs/sources.md)

广东外语外贸大学大学城校区（南校区）教学区的非官方开源三维模型。可以从钟楼前庭出发，走过语心湖上的石桥，穿过博学楼的临湖通道，进入教室坐下。也可以切换到鸟瞰和俯视查看布局。

**第一阶段只建教学区。** 校园外轮廓、建筑高度与通行细节均未经现场测绘。建筑平面主要依据 OpenStreetMap，部分外观按实景特征重建。未核实的楼面、门位、室内和桥位带有占位说明。不能据此导航、施工或判断现场通行权。生活区未建模。

![漫游起点，钟楼前庭、玻璃楼梯和相邻教学楼](docs/entrance.png)

平面数据 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [衍生数据库](data/) · [署名与复用](NOTICE.md)

## 先试试地图传送

1. 下载离线 ZIP，解压后双击 `campus-walk.html`。使用支持 WebGL 2 和 import maps 的现代桌面浏览器。离线版已内嵌 Three.js、模型、样式和数据。
2. 点右上角小地图或按 **M**。点建筑或楼名会到示意入口外。点道路、空地或桥面会直接到选中的位置。落在未开放的内院、水面、树干、栏杆或展示底板外时，地图保持打开并提示重选。用滚轮、双指或加减按钮最多放大 8 倍，拖动查看局部，点「全图」复位。
3. 点地图上的 **F**，按住 **W** 从临湖入口走过架空通道，直达内院。按 **F** 转身朝向出口。**E、F、G** 三个标记分别通往三处内院，**E–G** 标记通往共用示意教室的玻璃门。
4. 想进教室就点地图上的 **B**，按住 **W** 靠近玻璃门。出现「打开玻璃门」时按 **E** 或点提示，等门滑开后继续走。沿地毯靠近讲台可以看黑板，靠近第一排课桌可以坐下，再次互动起身。
5. 在「地标视角」里可以从正门校名墙、钟楼前庭、语心广场、湖畔、实验楼外廊或 E、F、G 三座临湖面出发。三座石桥都可以双向行走。点地图上的「秋千」前往 G 座南侧小园，走近按 **E** 坐下，再按一次起身。

![点击地图传送。深绿箭头表示所在位置和朝向，橙点表示示意入口](docs/map.png)

### 浏览器限制本地 HTML 时

如果设备允许本地网页服务且已装 Python 3，可在**解压后的目录**打开终端运行以下命令。然后访问 <http://127.0.0.1:8000/campus-walk.html>。这条命令只在本机提供解压后的文件，使用完按 Ctrl+C 结束。Windows 可把 `python3` 换成 `py -3`。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

### 漫游操作

| 操作 | 电脑 | 触屏 |
| --- | --- | --- |
| 行走 | WASD，↑ ↓ 前进后退，Shift 快走 | 拖左下摇杆，可同时用另一根手指转头 |
| 环顾 | 鼠标拖动或 ← → 转向。双击尝试锁定鼠标，Esc 解除 | 滑动画面 |
| 传送 | M 或右上小地图，Esc 取消。左上地点菜单也可直达入口 | 点小地图或地点菜单 |
| 调整传送地图 | 滚轮缩放，放大后拖动。地图获焦后也可按 +、−、方向键和 Home | 双指捏合缩放，单指拖动，点「全图」复位 |
| 互动 | E 或点按钮，Esc 关闭弹窗 | 点按钮，点右上角关闭弹窗 |
| 面向最近的门 | F 或右下准星，只转向 | 点右下准星 |
| 回到入口 | 右下回转箭头 | 同左 |
| 浏览全景 | 顶部切换鸟瞰或俯视，左拖旋转、右拖平移、滚轮缩放 | 单指旋转、双指平移和缩放 |

在鸟瞰中点建筑可查看来源和未核实项，再点「到这里步行」。俯视图正北向上，也可以点「地图传送」选落点。绿色人形标记可回到原步行位置。索引可用常用名、校方新名称或楼号查找。窄屏先点左上角图层按钮。

![语心湖、石拱桥与实验楼临湖立面](docs/lake.png)

| 从 F 座侧桥望向教学楼 | 回望实验楼外廊 | 从语心广场看图书馆 |
| --- | --- | --- |
| [![博学楼 F 座的橙色挑出体与顶架](docs/wingF.png)](docs/wingF.png) | [![崇实楼的通长挑檐和折返楼梯](docs/facade.png)](docs/facade.png) | [![图书馆正面、遮阳板和前庭](docs/plaza.png)](docs/plaza.png) |

| 从正门望向图书馆 | 穿过通道进入 F 座内院 | G 座南侧小园 |
| --- | --- | --- |
| [![校名墙和通往图书馆的校道](docs/gate.png)](docs/gate.png) | [![从 F 座架空通道走进内院](docs/courtyard.png)](docs/courtyard.png) | [![可坐下的秋千](docs/swing.png)](docs/swing.png) |

## 怎样理解还原程度

10 个可选建筑对象包括单栋和建筑群，各有一处通往示意首层的玻璃门。保留了开放数据中的 8 个内院，另有 1 个图书馆推定内院。E、F、G 三座各增设了一条可步行进入内院的通道。其余内院、上层、楼内楼梯和楼间连廊尚未开放。

| 对象 | 采用的资料和特征 | 仍需核实的部分 |
| --- | --- | --- |
| 博学楼 A、B、C、D 座 | 各有 OSM 轮廓和五层标记。B、D 有内院。实景可见中庭旗杆、浅色端墙、橙色顶架、蓝灰窗带、外廊与钟楼玻璃楼梯。 | 钟楼具体塔位和高度推定。A、C、D 部分细节参照同组建筑，D 座缺逐面实景。 |
| 博学楼 E–G 座 | OSM 为带三个内院的整体。按校方照片表现临湖橙色挑出体、竖向百叶、成对的遮阳窗组和两侧浅色翼楼。 | 未拆分单座轮廓。三处临湖通道的门位、宽度与通行情况为示意。 |
| 崇实楼 A–E 座（实验楼） | 保留三个内院。按[校方正面和斜侧照片](https://news.gdufs.edu.cn/info/1002/94365.htm)表现临湖橙色墙面、成组浅色窗、蓝灰檐带、圆柱、外廊、百叶、斜向梯段与岸边树列。 | [首层入口](docs/lab-entry.png)、五段立面的宽度、层高、梯段数量、步道和分座边界推定。 |
| 图书馆 | 楼层索引列出 1F 至 6F。照片可见石材分区、圆柱、遮阳板、台阶和挑檐。首层有服务台、自助借还和存包功能。进门后两侧终端可查看楼层索引和借还说明。 | 三角形留空按内院近似，未确认是否完全露天。翼楼细部、设备位置和室内排布推定。终端未连接校方系统。 |
| 凤鸣会堂（大会堂）、德馨楼（艺术楼） | 使用 OSM 外轮廓及校方返校图。活动报道可核实会场和一楼展览功能。德馨楼临路侧的浅橙方格墙框按正门照片推定。 | **低置信度外观占位**，特别是会堂屋面、舞台塔及艺术楼廊窗。照片未直接标注楼号。 |
| 语心报告厅（B8 学术报告厅） | 浅色门框、玻璃前厅、门头字和台阶参考新闻照片。 | 入口尺寸、侧面、背面和屋面仍为占位。 |
| 语心湖、桥与广场 | OSM 水面，校方返校图可见三条过湖通道。照片可见五孔石拱桥、栏杆、广场砖铺和树池。 | 三处均暂用五孔形式。桥位、拱高、跨度、广场范围及树位均为估算。 |
| 楼间连廊与校道 | A–B、C–D 两处楼间连接体和 6 段校内服务道路采用 OSM 平面。 | 连廊实际连接楼层、架空净高、路宽、铺装、标线和支路不完整。 |
| 正门至图书馆、G 座南侧小园 | 参考改造报道中的红石校名墙、红砖步道、树池及修剪过的行道树。校方报道提到小园增设秋千。 | 校名墙采用系统字体排版。校名墙、树木和秋千的尺寸、位置与形制均需复核。 |
| 教室 | 部分单人课桌取自 2019 年更新记录中的 650 毫米宽度。B、D 座示例按公开照片加入长桌、吊屏、吊扇和投影机。 | 两种布局只作体验，未对应具体房间。座位、设备和教室门位待核实。 |

仅纳入教学核心区及相邻教学配套。宿舍、食堂、行政办公区、运动场、校外道路和其他校区均不在本版范围。展示底板的边缘不代表校界。

![教学区鸟瞰、建筑索引及当前步行位置](docs/preview.png)

## 从源码运行

在项目根目录启动静态服务器。也可以直接采用已有静态站点服务。

```sh
git clone https://github.com/chy20070906-eng/gdufs-south-campus-3d.git
cd gdufs-south-campus-3d
python3 -m http.server 8000 --bind 127.0.0.1
```

访问 <http://127.0.0.1:8000/>。Windows 可将 `python3` 换成 `py -3`。按 Ctrl+C 停止服务。源码中的 `index.html` 需要 HTTP 环境，直接双击请用上面的离线版。手机若限制本地 HTML，请通过已托管的网页访问。

运行网页无需安装 Blender、Node.js 或 npm 依赖，不使用外部 CDN。只有主动打开来源、许可或 GitHub 链接时才需要访问外部网站。建议开启浏览器硬件加速。单独打开 GLB 可以查看静态建筑，漫游交互需要运行网页。

![走进教学楼 B 座的占位教室，坐下看向讲台](docs/classroom.png)

## 建模与导出

### 资料与许可

- [OpenStreetMap 校区关系](https://www.openstreetmap.org/relation/13900183) 用于核对校区。[数据快照](data/campus.json) 保存 19 个对象及版本、关系成员和坐标约定。道路均带私有通行属性。
- [校庆返校指引](https://news.gdufs.edu.cn/info/1002/100045.htm)、[校考试中心交通指南](https://gwkszx.gdufs.edu.cn/jtzy/jtzn.htm)、[校图书馆楼层指引](https://lib.gdufs.edu.cn/gybg/lczy.htm)、[校方图集](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)及新闻照片只用于核对可观察的事实。未发现开放复用许可，未复制原图、描摹底图或制作照片贴图。
- 另参考 Wikimedia Commons 的 [B 座照片](https://commons.wikimedia.org/wiki/File:Guangwai.jpg)与[南校区水景](https://commons.wikimedia.org/wiki/File:广外南校区.jpg)。未引入照片、地图瓦片、校徽、题字、第三方纹理或字体文件。具体作者、许可、照片与楼栋的对应关系见[逐项清单](docs/sources.md)。

### 在 Blender 中编辑

1. 打开 [assets/campus.blend](assets/campus.blend)。在大纲视图按建筑选择体块、立面、屋面、首层墙窗和铺地。钟楼与折返梯、拱桥及入口台阶可分别选中。实验楼的临湖窗组、外廊楼梯、圆柱挑檐也可单独编辑。漫游陈设集合按建筑分组，门扇保持打开，标牌不包含浏览器绘制的文字。
2. [geometry.py](tools/geometry.py) 定义坐标、入口边号、层数来源与基本构件。[architecture.py](tools/architecture.py) 按轮廓边分配立面。[grounds.py](tools/grounds.py) 定义桥面、台阶、广场、校名墙、秋千与图书馆留空。[build.py](tools/build.py) 组织场景、导出 GLB 和生成漫游数据。
3. 模型采用局部 WGS84 近似，原点为东经 113.3925°、北纬 23.0668°。Blender 的 X 向东、Y 向北、Z 向上，1 单位为 1 米。GLB 和 Three.js 为 Y 向上、负 Z 向北。未使用实测高程。
4. OSM 层数保存在 `osmLevels`，图书馆楼层指引单独保存为 `listedLevels` 和 `floorGuide`。其余建筑的 `BANDS` 只控制外观节奏。层高、8 米车道宽度、桥宽和台阶高度均为展示参数。对象的 `siteId`、`source`、`placeholder` 记录底层地物与限制。
5. 手工导出网页模型时排除 `漫游陈设` 集合，选择 glTF 2.0、GLB、+Y Up，开启自定义属性并保留署名，关闭 Draco 压缩。保留各物体的世界位置和名称。带 `swingSeat` 属性的座椅原点位于秋千转轴。单独移动 Blender 陈设不会自动改变网页碰撞，需要同步更新相应脚本。

### 从脚本重建

已使用 Blender 4.3.2、Node.js 24 和 Python 3 验证。完整重建时 Blender 会调用 PATH 中的 `node`。以下命令会覆盖两个模型、漫游数据和离线包，手工改动请先另存。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/build.py
blender -b assets/campus.blend --python-exit-code 1 -P tools/check-blend.py
python3 -B tools/check.py
node tools/test-walk.mjs
node tools/test-layout.mjs
node tools/test-map.mjs
node tools/test-connectivity.mjs
python3 -B tools/pack.py
```

只重建建筑和场地时，可在第一条命令末尾加 `-- --shell-only` 跳过 Node.js。此时生成的 Blender 工程会省略静态陈设，专门检查陈设的第二条命令不适用。网页仍能生成陈设。只改前端时可直接重打离线包，若修改家具也请重建 Blender 预览。

### 网页与碰撞

- [viewer.js](viewer.js) 用 Three.js r171 加载自包含的 [GLB](assets/campus.glb)。鸟瞰和俯视使用正交相机、OrbitControls 和射线拾取。[surfaces.js](surfaces.js) 在网页中生成材料纹理、叶簇和水面反射。
- [walk.js](walk.js) 提供透视相机、键鼠、触屏和交互。站姿视高约 1.7 米。[minimap.js](minimap.js) 让随身小地图与传送地图共用一套北向上的坐标换算。
- [collision.mjs](collision.mjs) 按网格查找墙面、树干、廊柱、家具和护栏。人物半径 0.36 米，移动时分小步检测，门扇打开后才能穿过。仅在三座桥面范围内允许越过水域，室外台阶和桥面支持随高度行走。楼上仍未开放。
- [门扇和室外陈设](outside.js)、[室内布置](furnishings.js) 由网页实例化。[props.mjs](tools/props.mjs) 用同一套参数为 Blender 生成可编辑的静态陈设，GLB 省略 `previewOnly` 实例。教室、实验室、阅读内容和展品均为示意。

## 复核与贡献

平面快照已随仓库提供。更新地图时，请按[来源清单](docs/sources.md)下载查询的 XML 到仓库外，先在新文件里检查差异。原始数据会更新，外环边号改变后必须复核门位、立面分配和桥位。请勿提交原始 XML。

```sh
python3 tools/extract.py ../raw.osm -o ../candidate.json
diff -u data/campus.json ../candidate.json
```

提取器默认用 XML 文件的 UTC 修改日，也可传入 `--retrieved YYYY-MM-DD`。脚本检查 19 个来源要素、GLB 内嵌资源、署名、层数、轮廓、内院、门洞和道路。行走、布局和地图测试覆盖滑动、防穿透、开门、家具、楼梯、桥面、护栏、传送视角和地图坐标。[步行连通性测试](tools/test-connectivity.mjs) 使用与网页相同的碰撞逻辑，从钟楼前庭逐米探索，检查不使用传送能否到达各楼门前、桥面、三处内院和其他地标。若已有 Python Playwright 与支持 WebGL 2 的 Chromium，可从根目录运行完整浏览器回归。

```sh
# 在断网的空白页载入离线包内的完整 HTML
python3 tools/test-viewer.py
# 测试已经启动的源码服务器
python3 tools/test-viewer.py --url http://127.0.0.1:8000/
# 检查桌面、模拟触屏和横屏下的地图缩放、平移、选点和复位
python3 tools/test-travel.py --url http://127.0.0.1:8000/
```

欢迎通过 [Issues](https://github.com/chy20070906-eng/gdufs-south-campus-3d/issues) 或 Pull Request 修订。优先补齐会堂、艺术楼、报告厅背面和 A、D 座各朝向照片，实测钟楼位置、桥梁参数、入口、层高、楼梯及步行道路，核对 E–G 和实验楼各座边界。提交时写明对象 ID、日期、朝向、作者、来源、许可及修改方法。没有复用许可的照片和地图只提供出处。生活区留到后续阶段。

## 开源许可

原创代码与文档采用 [MIT](LICENSE)，原创模型美术及渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，OSM 衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。[Three.js 0.171.0](vendor/three/LICENSE) 保留原 MIT 声明。署名示例与范围见 [NOTICE.md](NOTICE.md)。
