# 广外三维校园 · 大学城校区

[**下载离线漫游版 ZIP**](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/downloads/campus-walk.zip)　·　[可编辑 Blender 工程](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/assets/campus.blend)　·　[GLB 模型](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/assets/campus.glb)　·　[版本记录](https://github.com/chy20070906-eng/gdufs-south-campus-3d/releases)　·　[实景依据与许可](docs/sources.md)

从博学楼 A 座前出发，走进架空层，沿折返楼梯上楼，开门进教室。也可以在语心湖边骑行，从桥上看实验楼，或去凤鸣会堂坐到观众席上。

这是广东外语外贸大学大学城校区（南校区）的非官方开源三维项目。**第一阶段只建教学区和相邻教学配套，生活区未建模。** v0.4 覆盖 10 个建筑单体或建筑群，均有可步行的楼梯，共 46 个模拟楼层。楼栋轮廓、部分外观和用途有公开依据。室内分隔、门位、楼梯、道路细节等包含大量占位，未经现场测绘。请勿据此实地导航或判断校内通行权限。

![从教学楼 A 座前望向架空层](docs/entrance.png)

平面数据 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [衍生数据库](data/) · [署名与复用](NOTICE.md)

## 直接体验

解压 [离线包](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/downloads/campus-walk.zip)，双击 `campus-walk.html`。使用支持 WebGL 2、import maps 和 DecompressionStream 的新版浏览器，建议开启硬件加速。模型、程序、数据和 Three.js 都已内嵌，无需联网或安装建模软件。浏览器限制本地 HTML 时，可用下方的[本机服务](#从源码运行)。

1. **从 A 座走上二楼。** 按住 W 走进架空层，按 F 面向楼梯。走上第一跑，转过平台再上第二跑。也可以在楼梯口按 E 跟随上楼。A、C 两座可以直接穿过，其他主入口靠近后按 E 开玻璃门。
2. **找到一间教室。** 按 L 打开楼层地图。选博学楼 A 座和 2F，选普通教室到门外。按 E 开门，向里走，按 Q 开投影。切换到博学楼 C 座，在一楼选择电梯，按 E 选层。图书馆可以去六楼。
3. **点地图传送。** 按 M 或点右上角小地图。点建筑到入口外，点道路、空地或桥面落在所选位置。水面、障碍和展示底板外的选点会提示重选。可用滚轮或双指放大至 8 倍，拖动平移。E、F、G 各有一处临湖通道可进入内院。
4. **沿路走到目的地。** 在校园地图或楼层地图勾选「步行前往」，再选目的地。路线会经过沿途的桥梁、入口和楼梯。按移动键、推摇杆或按 Esc 中止。按右下回转箭头回到入口外。
5. **探索校道和会场。** 到 B 座打印店按 E 制作纪念地图，到 G 座小园坐秋千，或在地图点「骑行」后按 E 上车。在大会堂和 B8 的楼层地图选「观众席」或「舞台」，可以入座、切换灯光和登台。

| A 座架空层 | 折返楼梯 | 二楼普通教室 |
| --- | --- | --- |
| [![A 座柱廊](docs/underA.png)](docs/underA.png) | [![从首层向上看楼梯与平台](docs/stairs.png)](docs/stairs.png) | [![开门进教室并打开投影](docs/classroom.png)](docs/classroom.png) |

| 校园地图 | 楼层地图 |
| --- | --- |
| [![点选建筑、地标或可通行地面](docs/map.png)](docs/map.png) | [![选择楼梯、房门或电梯，可勾选步行前往](docs/floors.png)](docs/floors.png) |

### 漫游操作

| 操作 | 键鼠 | 触屏 |
| --- | --- | --- |
| 走动与转头 | WASD，Shift 快走。拖动转头，双击尝试锁定鼠标，Esc 解除 | 左下摇杆走动，另一根手指滑动转头 |
| 互动 | E 开门、上楼、乘梯、入座或起身，Q 操作设备，F 看向入口、楼梯或房门 | 点就近出现的按钮，右下准星转向 |
| 找路 | M 校园地图，L 楼层地图，Esc 关闭 | 右上小地图、左上楼层地图或地点菜单 |
| 骑行 | W 加速，S 刹车，A 和 D 转向，Q 车铃，E 下车 | 摇杆控制，点提示下车 |
| 光照和音效 | T 切换日间、黄昏与夜晚，V 开关本地合成音效 | 右下时段按钮，音效在问号菜单里 |
| 拍照 | H 取景，P 保存含署名的 PNG | 问号菜单进入取景模式，点拍照按钮 |
| 总览 | 顶部切换鸟瞰或俯视，左拖旋转、右拖平移、滚轮缩放 | 单指旋转，双指平移与缩放 |

在鸟瞰中点建筑可查公开资料和推定部分，再点「到这里步行」。俯视图正北向上。绿色人形标记可回到原步行位置。索引支持常用名、校方新名称和楼号。窄屏先点左上角图层按钮。

## 还原到什么程度

楼层图中的「有记录」只表示校方资料提及房号、用途或建设项目，点 ↗ 可查看出处。表中的数量是 **v0.4 的建模参数**。223 间房由 52 个平面单元按楼层展开，其中 23 间附用途或房号来源。房间坐标、楼梯、电梯位置与停层都属于模拟。零台电梯只说明未在模型中布置。

| 建筑 | 楼层 | 梯间 | 电梯 | 房间 | 有依据的部分与待核实项 |
| --- | ---: | ---: | ---: | ---: | --- |
| 博学楼 A 座 | 5 | 2 | 0 | 20 | 五层来自 OSM。架空层结合现场反馈和校方活动照片。中庭旗台、步道、方柱与梁底参考实景。架空边界、柱距及 A509 所属楼栋待核。 |
| 博学楼 B 座 | 5 | 2 | 0 | 17 | 校方公告记载五楼楼顶的四面指针钟，直径约 4 米。网页按设备时间显示北京时间。塔位、玻璃梯构造及打印店外观推定。 |
| 博学楼 C 座 | 5 | 2 | 2 | 12 | 校方明确提及架空层与两部电梯。C201 参考活动照片中的红色座椅。首层实有封闭房间，模型暂扩大了架空范围。 |
| 博学楼 D 座 | 5 | 2 | 1 | 18 | 保留内院，参考 D402 会议桌照片和电梯加建公告。外墙部分借鉴同组建筑，电梯现状待核。 |
| 博学楼 E–G 座 | 5 | 4 | 1 | 38 | 三个内院共用一个 OSM 轮廓。临湖橙色挑出体、遮阳窗和外廊参考照片。修缮文件提及 E 座一至五楼，F、G 层数与分界推定。 |
| 崇实楼 A–E 座（实验楼） | 5 | 5 | 0 | 55 | 组合轮廓含三个内院，参考临湖圆柱、通檐和外侧梯段。模拟法庭、机房和语言实验室有用途线索。层数、分区、位置推定，实际漫游用楼内梯。 |
| 大学城校区图书馆 | 6 | 2 | 2 | 33 | 依据南馆索引安排服务、阅读、借阅与校史展示。四柱偏置门廊、遮阳格栅和退台参考航拍。内侧三角形留空按内院近似，设备位置推定。 |
| 凤鸣会堂（大会堂） | 3 | 2 | 0 | 6 | 按航拍表现通高白柱、弧形挑檐和拱顶，参考典礼照片布置红色座席。侧翼层数、舞台尺寸和容量待核。 |
| 德馨楼（艺术楼） | 5 | 2 | 1 | 19 | 航拍可见弧面格栅和入口大屏。修缮资料提及首层展览及二至五楼。货梯、画室与排练室位置推定。 |
| 语心报告厅（B8） | 2 | 2 | 0 | 5 | 玻璃前厅、浅色门框、木色桌排和舞台参考校方照片。侧背立面、屋顶、层数和容量为占位。 |
| **合计** | **46** | **25** | **7** | **223** | **10 个单体或建筑群，其中两组尚未按每座分别测绘。** |

保留 8 个 OSM 内院，另有 1 个图书馆推定内院。A–B、C–D 连廊在模型的二至五层相通。6 段校道中心线、2 段步道和西南门、B 座打印店、A 座前过街点有 OSM 记录。亲水台、校名墙、门岗、桥灯、旗台、停车带和小园秋千参考校方新闻或航拍。三座桥共用五孔样式。桥位与跨度、道路宽度、标线、铺地、灯具和树位都待复核。

| 教学区西南门 | A 座前横道 | B 座四面钟 |
| --- | --- | --- |
| [![西南门两座门岗](docs/southwest.png)](docs/southwest.png) | [![过街点与 A 座](docs/crossing.png)](docs/crossing.png) | [![庭院钟楼与玻璃梯](docs/tower.png)](docs/tower.png) |
| 正门校名墙 | 语心广场与图书馆 | 湖畔亲水台 |
| [![正门前的红石墙与棕榈](docs/gate.png)](docs/gate.png) | [![图书馆正面](docs/plaza.png)](docs/plaza.png) | [![弧形台阶与石拱桥](docs/lake.png)](docs/lake.png) |
| F 座临湖面 | F 座内院 | G 座小园 |
| [![橙色挑出体与顶架](docs/wingF.png)](docs/wingF.png) | [![穿过架空通道](docs/courtyard.png)](docs/courtyard.png) | [![小园秋千](docs/swing.png)](docs/swing.png) |
| 崇实楼临湖面 | 实验楼入口 | 黄昏骑行 |
| [![通长挑檐和斜梯](docs/facade.png)](docs/facade.png) | [![实验楼首层玻璃门](docs/lab-entry.png)](docs/lab-entry.png) | [![自行车把手与黄昏校道](docs/ride.png)](docs/ride.png) |
| 德馨楼入口 | 凤鸣会堂 | 会堂观众席 |
| [![艺术楼弧面](docs/art.png)](docs/art.png) | [![会堂门廊](docs/hall.png)](docs/hall.png) | [![从红色座席看舞台](docs/venue.png)](docs/venue.png) |
| C 座五楼电梯厅 | D402 会议室示意 | B8 报告厅 |
| [![电梯到站后看向室外](docs/lift.png)](docs/lift.png) | [![会议桌与投影](docs/meeting.png)](docs/meeting.png) | [![木色桌排与舞台](docs/b8.png)](docs/b8.png) |

以上均为本项目网页截图。现实参照见[参考资料与逐项对照](docs/sources.md)，其中包含[校方视频的分段观察](docs/sources.md#航拍与地面视角)、[分楼室内资料](docs/sources.md#分楼核对的室内与沿途设施)和各项使用边界。没有上传参考视频、原声、照片或第三方地图截图。

![教学区鸟瞰与建筑索引](docs/preview.png)

## 从源码运行

从项目根目录启动静态服务。网页运行不依赖 npm、Blender 或外部 CDN。下面使用已有的 Git 和 Python 3，Windows 可将 `python3` 换成 `py -3`。

```sh
git clone https://github.com/chy20070906-eng/gdufs-south-campus-3d.git
cd gdufs-south-campus-3d
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器访问 <http://127.0.0.1:8000/>，结束时按 Ctrl+C。源码中的 `index.html` 需要 HTTP 环境。若只下载了离线 ZIP，也可以在**解压后的目录**运行最后一条命令，再访问 <http://127.0.0.1:8000/campus-walk.html>。此命令仅供本机访问。手机若限制本地 HTML，可通过自己的静态站点访问部署后的网页。

单独打开 GLB 可看建筑和静态场景。门扇、房间陈设、地图、碰撞、设备、音效和照片保存由网页驱动。浏览外部资料链接时才会访问相应网站，漫游不需要校园账号、定位或摄像头。

## 建模与导出

### 资料与坐标

- 建筑、道路、水面和若干地标由 [OpenStreetMap 校区数据](https://www.openstreetmap.org/relation/13900183) 提取。[平面快照](data/campus.json) 保存 19 个主要要素、3 个节点和 2 段步行线，含来源、版本与成员。校道均有私有通行标签。
- [校庆返校指引](https://news.gdufs.edu.cn/info/1002/100045.htm)、[考试中心交通指南](https://gwkszx.gdufs.edu.cn/jtzy/jtzn.htm)、[南馆楼层索引](https://lib.gdufs.edu.cn/gybg/lczy.htm)、[校方航拍](https://news.gdufs.edu.cn/info/1002/94365.htm)和[相册](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)等用于核对名称、相对位置、功能和可观察构造。未发现这些图片和视频有开放转载许可，场景均独立建模。
- 另参考 Wikimedia Commons 的 [B 座照片](https://commons.wikimedia.org/wiki/File:Guangwai.jpg)与[南校区水景](https://commons.wikimedia.org/wiki/File:广外南校区.jpg)。作者、年份、原始许可及采信范围见[资料清单](docs/sources.md)。图中文字由浏览器系统字体绘制。项目未收录校徽、题字、第三方纹理或字体文件。
- 使用局部近似平面，原点为东经 113.3925°、北纬 23.0668°。Blender 的 X 向东、Y 向北、Z 向上，1 单位为 1 米。GLB 和 Three.js 使用 Y 向上、负 Z 向北。未使用实测高程。模型边缘不代表校界。

### 在 Blender 中编辑

1. 用 Blender 打开 [assets/campus.blend](assets/campus.blend)，在大纲视图按楼栋选择主体、立面、挑檐、屋顶、梯间、房间、场馆或铺地。完整工程包含 632 个网格对象，其中 445 个是可编辑陈设。网页生成的标牌文字、灯光效果与动作为运行时内容。
2. [geometry.py](tools/geometry.py) 控制入口、楼层依据和基础几何。[floorplan.py](tools/floorplan.py) 定义房间、梯间和电梯。[architecture.py](tools/architecture.py)、[interiors.py](tools/interiors.py) 和 [auditoria.py](tools/auditoria.py) 生成外立面、门窗、楼板开口、楼梯与会场。[grounds.py](tools/grounds.py)、[landmarks.py](tools/landmarks.py) 和 [bicycles.py](tools/bicycles.py) 生成道路周边、桥、地标与停车带。
3. `siteId`、`source` 和 `placeholder` 标明地物、出处与限制。`osmLevels` 保留原层数标签，图书馆另有 `listedLevels` 和 `floorGuide`。层间距、踏步高、车道宽度等是设计参数。街景和室内的碰撞与楼层参照 [data/walk.json](data/walk.json)，字段见[数据说明](data/README.md)。
4. 手工导出网页模型时排除带 `previewOnly` 的漫游陈设，选择 glTF 2.0、GLB、+Y Up，开启自定义属性并保留署名，关闭 Draco 压缩。保留物体名称、世界位置、秋千转轴与钟表指针原点。改门位、楼层和家具时同步更新生成脚本，否则碰撞和地图会错位。

### 可复现构建

已用 Blender 4.3.2、Node.js 24 和 Python 3 验证。完整构建由 Blender 调用 PATH 中的 `node`，无需安装 npm 包。下列命令会覆盖 `assets/campus.blend`、`assets/campus.glb`、`data/walk.json` 和离线包。请先另存手工编辑的版本。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/build.py
blender -b assets/campus.blend --python-exit-code 1 -P tools/check-blend.py
python3 -B tools/check.py
python3 -B tools/test-headroom.py
npm test
python3 -B tools/pack.py
python3 -B tools/check-package.py
```

只重建建筑和场地时，可在第一条命令末尾加 `-- --shell-only` 跳过 Node.js。此时 Blender 工程省略静态陈设，第二条陈设检查不适用。网页仍会生成家具。仅修改前端或包内文档时，重新运行打包脚本即可。

### 浏览器如何加载场景

- [viewer.js](viewer.js) 通过 Three.js r171 加载 GLB，以正交相机和 OrbitControls 提供鸟瞰、俯视与拾取。[surfaces.js](surfaces.js)、[daylight.js](daylight.js) 与 [optics.js](optics.js) 生成材质、树冠、反射、光照和屏幕空间环境光遮蔽。[visibility.js](visibility.js) 按空间分块裁剪，低帧率时会降低移动中的画质。
- [walk.js](walk.js) 管理第一人称视角和交互。[collision.mjs](collision.mjs) 按区域检测墙体、柱、家具、门扇、树干与栏杆。[levels.mjs](levels.mjs) 记录所处楼层、楼梯及平台。[route.mjs](route.mjs) 搜索可行走的路线，沿途经过与手动移动相同的碰撞检测。
- [minimap.js](minimap.js) 与 [floormap.js](floormap.js) 分别用于校园和楼内选点。[interior.js](interior.js) 和 [roomkit.mjs](roomkit.mjs) 按需实例化房间和设备。[props.mjs](tools/props.mjs) 复用陈设参数，为 Blender 生成静态预览。
- [stage.js](stage.js) 处理场馆灯光与座位，[bicycle.js](bicycle.js) 和 [cycling.mjs](cycling.mjs) 处理骑行。[foley.js](foley.js) 在本机合成脚步、开门和铃声。音效默认关闭，不包含音乐或采样录音。

## 复核与贡献

更新平面数据时，按[原始查询说明](docs/sources.md#平面数据)保存 XML 到仓库外，再生成候选文件比较。提取器默认使用 XML 的 UTC 修改日，也可传 `--retrieved YYYY-MM-DD`。上游变更外环顶点次序后需要复核门位、楼梯、立面和桥位。请勿将推定的门洞、房间或路线回填 OSM。

```sh
python3 -B tools/extract.py ../raw.osm -o ../candidate.json
diff -u data/campus.json ../candidate.json
```

`npm test` 使用 Node.js 检查碰撞、楼梯、房间、骑行、地图投影和路线。`test-headroom.py` 直接在 GLB 网格上检查踏面与净高。测试只能验证虚拟空间的几何和通行。已具备 Python Playwright 与支持 WebGL 2 的 Chromium 时，可从仓库根目录运行浏览器回归。

```sh
# 断网载入 ZIP 中的 HTML，验证地图、进出建筑与交互
python3 -B tools/test-viewer.py
python3 -B tools/test-storeys.py
python3 -B tools/test-storeys.py --phone

# 已在本机 8000 端口启动静态服务时
python3 -B tools/test-travel.py --url http://127.0.0.1:8000/
python3 -B tools/test-storeys.py --url http://127.0.0.1:8000/
```

欢迎提交 [Issue](https://github.com/chy20070906-eng/gdufs-south-campus-3d/issues) 或 Pull Request，注明楼栋、朝向、日期、公开来源、作者、许可和修改点。未获转载许可的材料请只提供可公开访问的出处，避免提交含有可识别人物或个人信息的照片。

**优先补证** 的内容包括 A、C 架空边界与首层房间，B 座钟楼位置，各楼楼梯与连廊，D 座和场馆背立面，E–G 及实验楼分座边界，过湖桥型和路口设施。宿舍、食堂、行政办公区、运动场、校外道路及其他校区不在本阶段范围内。

## 开源许可

原创代码与说明文档采用 [MIT](LICENSE)，原创模型美术及渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，OSM 衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。[Three.js 0.171.0](vendor/three/LICENSE) 保留原 MIT 声明。署名示例、标识和第三方许可范围见 [NOTICE.md](NOTICE.md)。
