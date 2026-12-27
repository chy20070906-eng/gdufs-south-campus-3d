# 广外三维校园 · 大学城校区

**[下载可步行的离线版 ZIP](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/downloads/campus-walk.zip)**　·　[版本记录](https://github.com/chy20070906-eng/gdufs-south-campus-3d/releases)　·　[Blender 源文件](assets/campus.blend)　·　[建筑 GLB](assets/campus.glb)

这是广东外语外贸大学大学城校区（南校区）教学区的非官方开源三维模型。网页默认从教学楼 B 栋门外进入第一人称视角。你可以步行穿过教学区、打开滑门、走进首层、坐到课桌前，也可以切换到鸟瞰或俯视图核对建筑布局。

**第一阶段只建教学区。** 10 个建筑单体或建筑群各有一处可进入的首层示意空间。平面轮廓有开放数据依据，门位、室内布局和家具均为原创占位设计。上层、楼梯、内院和连廊不开放漫游。生活区未建模。模型不能用于导航、测绘、施工或判断现场通行权。

![第一人称视角，正对教学楼 B 栋的示意入口](docs/entrance.png)

平面数据 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [逐项来源](docs/sources.md) · [署名与复用](NOTICE.md)

## 先走进一间教室

1. 下载上面的离线包，**解压后双击 `campus-walk.html`**。使用支持 WebGL 2 和 import maps 的现代桌面浏览器。离线版已内嵌 Three.js、模型、样式与数据。
2. 从默认位置按住 **W** 直走。看到「打开玻璃门」时松开 W，按 **E** 或点击提示，等门滑开后继续往前走。
3. 沿绿色地毯靠近讲台，按 **E** 查看黑板。关闭内容卡片，走到地毯中段，向右靠近过道旁的第一组课桌，按 **E** 坐下，再按一次起身。
4. 按 **F** 面向出口，沿通道走回室外。想试试其他空间，可点左上角的楼名，选择图书馆、实验楼、艺术楼等地点。

![在 B 栋的首层示意教室坐下后看向黑板和讲台](docs/classroom.png)

| 操作 | 电脑 | 触屏 |
| --- | --- | --- |
| 行走 | WASD 前后左右移动，↑ ↓ 前进后退，按住 Shift 快走 | 拖左下摇杆，可同时用另一根手指转头 |
| 看向四周 | 按住鼠标拖动，← → 转向。空白处双击尝试锁定鼠标，Esc 解除 | 在三维画面上滑动 |
| 面向入口或出口 | F 或点右下准星。只转向，不会穿墙或寻路 | 点右下准星 |
| 互动 | 走近后按 E 或点按钮，Esc 关闭弹窗 | 轻触按钮，点弹窗右上角关闭 |
| 换地点 | 点左上楼名，或从总览选楼后点「到这里步行」 | 同左 |
| 任意室外起点 | 切到俯视，点「选点步行」后点室外空地，Esc 取消 | 同左，点「取消选点」取消 |
| 看地图 | 点击右上小地图展开。北向上，橙点为示意门位，箭头为玩家朝向 | 同左 |
| 回到入口 | 右下回转箭头回到就近的示意入口外，问号打开操作说明 | 同左 |

各处都有对应的室内互动，包括教学楼黑板、实验楼演示、图书馆阅读内容、艺术楼展签和会堂海报。部分课桌、观众席、阅览桌和长椅设有坐姿互动点。文字、展品和示例练习为项目原创，不代表校方课程或活动。

### 鸟瞰与俯视

左键拖动旋转、滚轮缩放、右键平移。触屏支持单指旋转、双指缩放和平移。俯视固定正北朝上，拖动平移。绿色人形标记可返回原步行位置。楼栋索引可以按字母或中文搜索，窄屏可点左上角图层按钮展开。点建筑、标注或语心湖查阅单项证据和 OSM 链接。右侧可开关标注、绿化或复位视图。

![教学区鸟瞰、建筑索引及步行位置](docs/preview.png)

## 从源码运行

克隆仓库，或下载 GitHub 的源代码压缩包并解压。在含有 `index.html` 的项目根目录运行静态服务器。

```sh
git clone https://github.com/chy20070906-eng/gdufs-south-campus-3d.git
cd gdufs-south-campus-3d
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器访问 <http://127.0.0.1:8000/>。Windows 可将 `python3` 换成 `py -3`。按 Ctrl+C 停止服务。也可用现有静态服务器托管。手机若限制本地 HTML，可用支持 WebGL 2 的浏览器打开已托管的项目。

- 直接双击源码里的 `index.html` 会受浏览器的本地文件限制。无需服务器的版本在 [downloads/campus-walk.zip](downloads/campus-walk.zip) 中。
- 运行网页无需 Blender、Node.js、npm 安装或外部 CDN。主动打开来源、许可、GitHub 等外部链接才需要网络。若画面卡顿，建议启用浏览器硬件加速。
- 想直接体验步行，请打开网页。单独的 GLB 适合导入建模软件，不能执行网页中的人物控制和互动逻辑。

## 第一期覆盖了什么

场景含 **10 个建筑单体或建筑群、2 处楼间连廊、6 段校内道路、1 片水域**。10 是可选建筑对象数，不能据此推断实际楼栋总数。

| 对象 | 有依据的部分 | 占位或缺项 |
| --- | --- | --- |
| A、B、C、D 栋 | OSM 分栋轮廓、B 与 D 内院、四栋各 5 层的标签。A 靠近中环路入口，B、C、D 依次向图书馆延伸。 | 楼层高度、窗格、格架位置及各面材质待核。 |
| 教学楼 E、F、G 座 | 校方示意图可核实相对顺序，OSM 为一个有三个内院的组合轮廓。 | 沿用整体轮廓，未划分单座边界，层数待核。 |
| 实验楼 | 与教学楼隔语心湖相对，OSM 组合轮廓含三个内院。 | 内部分区和层数待核。 |
| 图书馆 | OSM 轮廓。校图书馆列出主楼及侧翼五楼，说明至少有五层。 | 总层数待核，竖向分格和挑檐为简化表达。 |
| 大会堂、艺术楼、B8 学术报告厅 | 采用 OSM 名称与轮廓。 | 层数、造型细节和建筑现状待核。 |
| A–B、C–D 连廊 | OSM 标注为楼间连接体，均带 5 层标签。 | 架空高度、栏杆、实际连接楼层待核。 |
| 道路和语心湖 | 道路沿选取的 OSM 校内服务道路中心线生成，湖面取自 OSM 多边形。 | 仅覆盖部分道路。标线、水位、岸线细节均为占位。湖上拱桥有照片依据，缺少可靠桥位，暂未建模。 |

只纳入教学核心区及相邻教学配套。宿舍、食堂、行政办公区、运动场、校外道路和其他校区均不在本版范围。底板边缘用于收束模型，不能当作学校或教学区边界。

## 资料、建模与导出

### 平面资料

- [OpenStreetMap 校区关系](https://www.openstreetmap.org/relation/13900183) 用于核对校区。[数据快照](data/campus.json) 仅含选定的 19 个对象，附来源、版本、关系成员及坐标约定。道路均带私有通行属性。
- [校考试中心交通指南](https://gwkszx.gdufs.edu.cn/jtzy/jtzn.htm)、[校图书馆开放时间](https://lib.gdufs.edu.cn/fwzn/fwqykfsj/dxcxqtsgkfsj.htm)和[校方图集](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)仅用于核对事实。未描摹商业底图。
- 参考 Wikimedia Commons 的 [B 栋照片](https://commons.wikimedia.org/wiki/File:Guangwai.jpg)和[南校区水景](https://commons.wikimedia.org/wiki/File:广外南校区.jpg)观察颜色和形态。未在仓库中收录照片、地图瓦片、校徽或第三方纹理。[逐项证据、署名及许可](docs/sources.md)可供复核。

### 模型和网页如何配合

- [Blender 工程](assets/campus.blend) 包含建筑、可通行门洞、地板、天花、墙窗、道路、水体和绿化。`漫游陈设` 集合按建筑分组，可单选桌椅、灯具、门扇、书架等对象。这里门扇静止在打开位置，标牌不含网页文字。
- [建筑 GLB](assets/campus.glb) 随网页加载，保留有门洞的首层及建筑外壳。为避免重复存储和绘制，GLB 省略 `previewOnly` 陈设，网页通过 [门廊与环境](outside.js)、[室内陈设](furnishings.js) 在运行时实例化它们，绘制文字和控制门扇。Blender 静态陈设由 [props.mjs](tools/props.mjs) 读取同一套摆放参数生成。
- [viewer.js](viewer.js) 通过 Three.js r171 加载 glTF 2.0 模型，在透视漫游与正交总览间切换。总览用 OrbitControls 和射线拾取。步行使用 [walk.js](walk.js) 的独立相机、键鼠与触屏控制和[北向小地图](minimap.js)。站姿相机高度约 1.7 米，属于体验参数。
- [碰撞模块](collision.mjs) 读取 [campus.json](data/campus.json)、[walk.json](data/walk.json) 和陈设的占地轮廓。它用半径 0.36 米的圆表示玩家，按网格查找附近的墙、湖岸、树干与家具，分小步移动并沿障碍表面滑动。门扇打开后才放行。碰撞按单一水平面计算，不能跨楼层，也不代表真实无障碍路线。

### 用 Blender 重建

已用 Blender 4.3.2、Node.js 24 和 Python 3.12 验证。直接编辑现有 `.blend` 只需要 Blender。完整重建时 Blender 的 Python 脚本会调用 PATH 中的 `node` 生成静态陈设，不需要 npm 依赖。以下命令从项目根目录运行，**会覆盖两个模型、漫游数据及离线包**，请先另存手工修改。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/build.py
blender -b assets/campus.blend --python-exit-code 1 -P tools/check-blend.py
python3 -B tools/check.py
node tools/test-walk.mjs
node tools/test-layout.mjs
python3 -B tools/pack.py
```

仅重建建筑和场地时，可在 Blender 命令末尾加 `-- --shell-only` 跳过 Node.js。此时跳过专用于完整工程的 `check-blend.py`。这样保存的 Blender 文件会省略静态陈设，网页仍由脚本生成陈设。只改网页时无需重新导出建筑，修改完可直接重打离线包。修改陈设后请同时重建 Blender 预览。

1. 平面使用以东经 113.3925°、北纬 23.0668° 为原点的 WGS84 局部一阶近似。Blender 的 X 向东、Y 向北、Z 向上，1 单位为 1 米。GLB 转为 Y 向上、负 Z 向北。地面为统一平面，未使用实测高程。
2. 建筑按外环和内环生成立面与顶面，三角化后核对扣除内院的面积。道路按中心线加宽。绿化使用固定种子生成，避开建筑、水体和道路，树位不代表实地树木。
3. `PITCH`、`BANDS`、`ROAD_WIDTH` 和 `building()` 中的参数均服务于展示。A–D 按 OSM 的 5 层标签和 4.2 米占位层高表现。E–G、实验楼、艺术楼采用 5 组窗带，图书馆 5 组，大会堂 3 组，B8 为 2 组。不同窗带间距为 4.2 至 6 米。车行面统一绘为 8 米宽。**窗带数和生成尺寸均不可用作现场数据。**
4. 每座建筑按体块、屋面、立面和铺地分开，可在 Blender 大纲视图中选择集合独立编辑。自定义属性 `siteId` 与 JSON 的 `id` 对应，`source`、`osmLevels`（原数据有值时）、`placeholder` 记录来源与限制。
5. 手工导出网页用模型时排除 `漫游陈设` 集合，选 glTF 2.0、GLB、+Y Up，开启自定义属性并保留署名，关闭 Draco 压缩。若用于其他软件查看完整静态场景，可包含陈设并另存为新文件。
6. 手工移动 Blender 里的桌椅不会自动改变网页陈设或碰撞。请将摆放参数改回对应的 JS 文件。调整门位时同步检查 [build.py](tools/build.py) 的 `ENTRANCE`、道路、室内净空及生成的漫游数据。

### 更新数据与验证

复现本版所需的平面数据已经包含在仓库中。若要更新 OSM 上游数据，按[来源清单](docs/sources.md)下载所列查询的 XML 到仓库之外，先输出到新文件并检查差异。外部脚本使用 Python 3.10 以上标准库。

```sh
python3 tools/extract.py ../raw.osm -o ../candidate.json
diff -u data/campus.json ../candidate.json
```

提取器默认取 XML 文件修改日（UTC），也可显式传入 `--retrieved YYYY-MM-DD`。上游数据会变化，关系拆分或道路节点调整时要先检查白名单和端点。请勿提交原始 XML。

[检查脚本](tools/check.py) 读取 GLB 二进制网格，核对内嵌资源、场景对象、署名、楼层标签、轮廓边线、8 个内院、首层地坪、10 个门洞的净空，以及道路是否落在底板内。脚本针对当前未压缩、无父子层级、仅平移变换的导出结构。若更改结构，请同步维护检查。[行走测试](tools/test-walk.mjs) 覆盖墙面滑动、防穿透、内院、树干和门的双向通行。[布局测试](tools/test-layout.mjs) 把真实渲染所用的陈设加入碰撞，检查每个入口的起点、门扇开合、进出路径、室内互动距离、座位与 Blender 陈设。

发布前请对网页版和离线包各试走一次，检查开门、进室内、阅读、坐下与起身、退回室外、切换视图和地图选点。触屏需检查双指同时移动与转头。可用 `python3 tools/pack.py -o ../test.zip` 将离线包输出到其他路径。

如果已有 Python Playwright 和支持 WebGL 2 的 Chromium，可运行可选的浏览器回归测试。这两项仅用于端到端验证。脚本依次走进 10 处首层，阅读内容，转身走出，再检查从总览进入图书馆。

```sh
# 在禁止网络的空白页载入离线包内的完整 HTML
python3 tools/test-viewer.py
# 也可以先启动本地服务器，再测试源码版
python3 tools/test-viewer.py --url http://127.0.0.1:8000/
```

## 贡献与待办

欢迎通过 [Issues](https://github.com/chy20070906-eng/gdufs-south-campus-3d/issues) 或 Pull Request 提供修订。

- 仍需有明确复用许可的入口、首层隔间、楼梯和实际可通行路径资料。现阶段仅实现首层示意空间，楼上、屋顶和连廊仅作外观展示。
- 优先核对 E–G 各座、实验楼各区的边界与层数，补充允许再利用的楼高、立面尺寸、语心湖桥位和步行道路数据。
- 提交时写明对象 ID、来源链接、采集或核对日期、作者、许可和修改方法。请区分现场记录、资料推断和占位值。没有开放授权的照片和地图仅提供出处，避免上传原件或据此描图。
- 保留来源属性和自定义 ID，附检查结果与前后视图。生活区将在后续阶段独立规划。

## 开源许可

原创代码与文档采用 [MIT](LICENSE)，原创模型美术及渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，OSM 衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。[Three.js 0.171.0](vendor/three/LICENSE) 保留原 MIT 声明。具体适用范围、署名示例和衍生数据获取方式见 [NOTICE.md](NOTICE.md)。
