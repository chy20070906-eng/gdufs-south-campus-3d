# 广外三维校园 · 大学城校区

广东外语外贸大学大学城校区（南校区）教学区的非官方开源三维模型。首版用真实来源的平面轮廓表达建筑、道路与语心湖的相对位置，支持在网页中旋转、缩放、切换俯视和逐栋核对资料。

**仅建教学区，生活区未建模。** 所有建筑高度、立面细节、道路宽度、绿化和展示底板均为占位。模型不适用于导航、测绘、施工或通行判断。

![教学区网页实机截图，左侧为建筑索引，右侧为带标注的三维场景](docs/preview.png)

平面数据 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [来源清单](docs/sources.md) · [署名与复用](NOTICE.md)

## 运行网页版

下载 [GitHub Release](https://github.com/chy20070906-eng/gdufs-south-campus-3d/releases) 中的源代码压缩包并解压，或克隆仓库。单独下载模型只适合建模软件和 3D 查看器。

```sh
git clone https://github.com/chy20070906-eng/gdufs-south-campus-3d.git
cd gdufs-south-campus-3d
python3 -m http.server 8000 --bind 127.0.0.1
```

用支持 WebGL 2 和 import maps 的现代浏览器打开 <http://127.0.0.1:8000/>。Windows 可将 `python3` 换成 `py -3`。按 Ctrl+C 停止服务。直接双击 HTML 会受浏览器的本地文件限制。也可以用现有静态服务器托管项目目录。

网页附带 Three.js r171 和 GLB，无需构建、安装 npm 包或运行 Blender。首次加载也不依赖外部 CDN。只有主动打开资料、许可或仓库链接时才需要访问这些网站。

| 操作 | 使用方法 |
| --- | --- |
| 查看全景 | 左键拖动旋转，滚轮缩放，右键拖动平移。触屏用单指旋转、双指缩放或平移。 |
| 查找建筑 | 在建筑索引输入楼名或字母，点击结果、模型或标注。窄屏可点左上角图层按钮展开索引。 |
| 核对依据 | 点选楼栋或语心湖查看来源、占位说明和对应 OSM 对象。右上角书本按钮可查许可。 |
| 比较布局 | 切换俯视进入正北向视图，拖动平移。三维模式下点击指南针可转向正北。可分别隐藏标注和占位绿化。 |
| 返回全景 | 点右侧复位按钮、关闭详情卡片或按 Esc。 |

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

### 用 Blender 重建

[tools/build.py](tools/build.py) 读取仓库自带的 JSON，在 Blender 中生成分组网格，保存[可编辑场景](assets/campus.blend)并导出 [glTF 2.0 二进制文件](assets/campus.glb)。已用 Blender 4.3.2 验证。以下命令在仓库根目录运行，**会覆盖这两份模型文件**，请先另存手工修改。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/build.py
python3 -B tools/check.py
```

1. 平面使用以东经 113.3925°、北纬 23.0668° 为原点的 WGS84 局部一阶近似。Blender 的 X 向东、Y 向北、Z 向上，1 单位为 1 米。GLB 转为 Y 向上、负 Z 向北。地面为统一平面，未使用实测高程。
2. 建筑按外环和内环生成立面与顶面，三角化后核对扣除内院的面积。道路按中心线加宽。绿化使用固定种子生成，避开建筑、水体和道路，树位不代表实地树木。
3. `PITCH`、`BANDS`、`ROAD_WIDTH` 和 `building()` 中的参数均服务于展示。A–D 按 OSM 的 5 层标签和 4.2 米占位层高表现。E–G、实验楼、艺术楼采用 5 组窗带，图书馆 5 组，大会堂 3 组，B8 为 2 组。不同窗带间距为 4.2 至 6 米。车行面统一绘为 8 米宽。**窗带数和生成尺寸均不可用作现场数据。**
4. 每座建筑按体块、屋面、立面和铺地分开，可在 Blender 大纲视图中选择集合独立编辑。自定义属性 `siteId` 与 JSON 的 `id` 对应，`source`、`osmLevels`（原数据有值时）、`placeholder` 记录来源与限制。
5. 手工导出时选 glTF 2.0、GLB、+Y Up，开启自定义属性并保留署名，关闭 Draco 压缩。建议将可复现的修改回写生成脚本，避免下次重建丢失。网页通过 [GLTFLoader、OrbitControls 和射线拾取](viewer.js) 加载与选择模型。

### 更新数据与验证

复现本版只需现有 JSON。若要更新 OSM 上游数据，按[来源清单](docs/sources.md)下载所列查询的 XML 到仓库之外，先输出到新文件并检查差异。外部脚本使用 Python 3.10 以上标准库。

```sh
python3 tools/extract.py ../raw.osm -o ../candidate.json
diff -u data/campus.json ../candidate.json
```

提取器默认取 XML 文件修改日（UTC），也可显式传入 `--retrieved YYYY-MM-DD`。上游数据会变化，关系拆分或道路节点调整时要先检查白名单和端点。请勿提交原始 XML。

[检查脚本](tools/check.py) 读取 GLB 二进制网格，核对内嵌资源、场景对象、署名、楼层标签、轮廓边线、8 个内院及道路是否落在底板内。脚本针对当前未压缩、无父子层级、仅平移变换的导出结构。若更改结构，请同步维护检查。还应在浏览器中试选建筑、开关标注与绿化，并在手机宽度检查是否遮挡。

## 贡献与待办

欢迎通过 [Issues](https://github.com/chy20070906-eng/gdufs-south-campus-3d/issues) 或 Pull Request 提供修订。

- 优先核对 E–G 各座、实验楼各区的边界与层数，补充允许再利用的楼高、立面尺寸、语心湖桥位和步行道路数据。
- 提交时写明对象 ID、来源链接、采集或核对日期、作者、许可和修改方法。请区分现场记录、资料推断和占位值。没有开放授权的照片和地图仅提供出处，避免上传原件或据此描图。
- 保留来源属性和自定义 ID，附检查结果与前后视图。生活区将在后续阶段独立规划。

## 开源许可

原创代码与文档采用 [MIT](LICENSE)，原创模型美术及渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，OSM 衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。[Three.js 0.171.0](vendor/three/LICENSE) 保留原 MIT 声明。具体适用范围、署名示例和衍生数据获取方式见 [NOTICE.md](NOTICE.md)。
