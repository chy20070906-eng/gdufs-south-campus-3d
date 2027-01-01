# 教学区平面数据

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)

本目录中的 `campus.json` 是经筛选、裁剪和局部坐标转换的 OSM 数据库，按 ODbL 1.0 共享。
保留了对象的版本和成员引用。在 OSM 网页地址后附上 `osm` 字段即可查阅相应对象，例如
[教学楼 B 栋](https://www.openstreetmap.org/relation/19299171)。
`levels: null` 表示原始对象没有层数标签。两位小数仅为存储精度。

局部坐标按东、北排列，单位为米。面外环逆时针，内环顺时针，闭合时不重复首点。
道路的 `outer` 为开放中心线，`endNodes` 给出所取路段的端点。道路不表示公众通行权。

除 `features` 内 19 个要素外，`anchors` 保留西南门、B 栋打印店、A 座前过街点的 OSM 节点、版本、坐标和相关标签。`footways` 保留两段步行线。字段 `line` 为开放折线，`layer` 和 `informal` 保留原值。没有从这些标签推断隧道或实际通行权。

## 漫游数据

[walk.json](walk.json) 由 [Blender 生成脚本](../tools/build.py) 写出，使用与 `campus.json` 相同的东、北米制坐标。作为依赖 OSM 轮廓的衍生数据，按 ODbL 1.0 共享。这里的内院推定、门位、桥位、树木与范围线是**为演示生成的占位数据**，不能作为现场记录回填地图。

| 字段 | 用途 |
| --- | --- |
| `doors[].id`、`open` | 对应 `campus.json` 中的建筑 ID。A、C 座的 `open` 为真，采用贯通架空层。其余主入口采用可动玻璃门。 |
| `doors[].edge` | 手选外环边的起点索引，从 0 计数。最后一条边连接末点与首点。 |
| `doors[].center`、`out`、`shift` | 选中边中点沿边偏移后的入口和朝建筑外的单位法向量。可选的 `shift` 是沿边偏移量，单位为米。 |
| `boundary` | 展示底板的外环，限制玩家可行走范围，不代表校界。 |
| `trees` | 生成绿化的树干中心，用于碰撞与小地图。树池碰撞单独记录在 `posts`。 |
| `treeRadii` | 树冠尺度，顺序与 `trees` 相同。供网页绘制程序化叶簇。 |
| `posts[]` | 额外的实心障碍，包含廊柱、树池、旗杆基座、湖岸灌木和园灯的 `center`、`radius` 与 `kind`。 |
| `doors[].stairs` | 可选的入口台阶参数。宽 `width`、高差 `rise`、上平台长 `landing`、台阶水平总长 `run`、级数 `count`。按模型需要估算。 |
| `bridges[]` | 三座示意桥，`side` 表示临近的教学楼方向。`a`、`b` 是桥面端点，`approach` 是两端接路范围。宽度 `width` 与拱高 `rise` 均为估值，人物高度随轴线上归一化位置 `t` 按 `4 × rise × t × (1 − t)` 变化。 |
| `plazas` | 语心广场及钟楼前庭的近似铺地范围，用于建模、植被避让与地图底色。 |
| `inferredCourts[]` | 目前仅图书馆一项，`id` 指向建筑，`ring` 是顺时针的示意内环。与 OSM 已有的 8 处内院分开保存。位置计算见 [grounds.py](../tools/grounds.py)。 |
| `arcades[]` | E、F、G 临湖示意通道。外墙与内院开口为 `outer` 和 `inner`，两者分别记录边号、中心及法向。`ring` 从零开始，指向组合轮廓中的内环。`width` 是开口宽度，`planters` 存放树池中心。 |
| `front` | 正门校名墙的中心与朝向。两条步道 `paths` 和墙体、树池等障碍 `blocks` 用多边形表达。仅校道中心线来自 OSM。 |
| `swing` | G 座南侧示意秋千。记录中心、朝向、转轴高度 `height` 和静止时的碰撞范围 `ring`。与 GLB 中带有 `swingSeat` 的网格对应。 |
| `landmarks` | 广场、岗亭、打印店、横道、宣传栏、亲水台、旗台和棕榈等。`blocks` 是实心占位多边形，`paths` 是铺地图形。`racks` 表示 4 处模拟取车点，真实车数和停放范围未知。 |
| `gardens[]` | 新增的 B、D 及崇实楼三个内院。用 `id` 和 `ring` 对应原始建筑及第几个 OSM 内圈，编号从零开始。仅首层开放。`inner.edge`、`center`、`out` 为开口边号、中点、朝内院的单位向量，`width` 为净开口模拟宽度。地图的 `point`、`aim`、植树点 `planting`、草地 `beds` 和碰撞边界 `blocks` 均为推定。 |
| `landmarks.southwest.grille` | 伸缩门的闭合段、单节水平距离、竖向间距和收拢步距。GLB 上的 `foldIndex` 与 `foldSign` 用于确定滑动铰点及交叉杆方向，不能当作现实控制参数。 |
| `landmarks.lawns` | A 座前地被生成范围。稀疏草叶由浏览器从固定随机种子生成，树位和树种未经实测。 |
| `links` | A–B 与 C–D 两端外墙的边号。二至五层可通行是模型设计。 |
| `storeys[]` | 一个单体或组合体的楼层定义。`count` 是模拟层数，`pitch` 是层间高差，`base` 是入口高差，`evidence` 与 `placeholder` 说明依据与局限。`labels` 供楼层地图显示。 |
| `cores`、`lifts`、`wells` | 折返楼梯、电梯井与挑空范围。`wells` 在 `first` 至 `last`（默认 2 至顶层）扣除楼板，`enclosed` 用封墙代替栏杆。南馆门厅与报告厅分别只在二楼、三楼开洞。楼梯的 `steps` 表示一跑的级数，`run` 表示一跑的水平长度，`landing` 是折返平台深度。 |
| `gallery` | 崇实楼临湖外廊。局部 `frame` 的 x 轴朝湖面，t 轴沿立面。`gate` 为各层推定门洞。`stairs` 中 `low`、`high` 是起止层，`straight` 表示直行，`run` 包含休息平台长 `rest`。`floors` 记录每层平台、栏杆和碰撞多边形。 |
| `rooms` | `first` 至 `last` 为起止层，均含在内。`uses[n-first]` 提供第 n 层用途。非空 `ref` 是楼层地图的来源索引，只佐证名称、用途或建设记录。门中心偏移用 `door` 表示，净开口用 `clear` 表示。 |
| `rooms[].uses[]` | `code` 为可选房号，跨建筑可能重名。唯一定位使用 `key` 加楼层。`kind` 和可选的 `fixture` 选择模拟陈设，`also` 是第二来源索引。出处见 [roomindex.mjs](../roomindex.mjs)。 |
| `art`、`scope` | 德馨楼的陈设与资料范围。`room` 有房号，楼层通常按首位数字推定。`floor` 有楼层，`building` 只确认学院有此用途，`shared` 合并表示尚未区分的二楼演出空间。详见[艺术学院资料](../docs/sources.md#德馨楼房号与实景)。 |
| `foyer`、`library` | 南馆入口坐标系与 `points` 互动处。`spot` 为落脚点，`aim` 为视线方向参考，`pitch` 为仰角（弧度）。`uses[].library` 指向对应陈设，`high` 为跨层报告厅。详见[南馆资料](../docs/sources.md#南馆楼层与室内照片)。 |
| `tiers` | A403 和南馆报告厅的阶梯座区。按局部 x 轴从 `start` 起，每排进深 `step`，相邻高差 `rise`，共 `rows` 排。南馆 `stage` 的 `edge` 和 `end` 确定台阶边缘，向内收进 `step` 并升高 `rise`，共 `steps` 级。参数皆为示意，座椅和角色共用这套高度。 |
| `area`、`capacity` | 可选字段，分别存放清单面积值（按平方米理解）和容量人数，`null` 为该表留空。未列出的字段不作推测。矩形面积以墙中线估算，座位摆放示意与人员容量独立。详见[逐室资料](../docs/sources.md#崇实楼和博学楼教室资料)。 |
| `terrace`、`audience` | 图书馆和大会堂退台，场馆观众区、排座、舞台高差和侧通道。仅部分单体有值。 |

楼梯、房间及电梯用局部坐标定义。若原点 `point = [a,b]`，前向 `forward = [u,v]`，向右 x 米、向前 t 米处的东、北坐标为 `[a + vx + ut, b − ux + vt]`。房间原点在入口所在墙中线，向前进入房间。折返楼梯局部 x 小于零的一侧为上行起步方向。直行外梯按 t 增大上行。楼层编号从 1 开始，楼面基准为 `base + (n − 1) × pitch`。Blender 与 JavaScript 中的变换分别见 [floorplan.py](../tools/floorplan.py) 和 [space.mjs](../space.mjs)。

变更轮廓后应重新核对入口边索引，并重新生成模型和漫游数据，避免画面与碰撞位置分离。网页会依据门的开合状态、角色楼层和家具添加动态碰撞。请勿拿推定的房间、设备与路线回填 OpenStreetMap。

## 博学楼 A–D 座房间

`storeys[].rooms[].uses[].west` 是单独查到的教学楼房号。它和实验楼、艺术学院可能同名，不能跨楼合并。房间键配合楼层标识唯一的空间实例。D102 的 `aliases` 收录另一篇报道的称呼。`scope=room` 只确认房号，`uncertain` 表示楼栋归属待核，`event` 表示仅有特定活动记录，`historic` 用于 C103 的历史用途。C201 和 D102 的 `tiers` 为碰撞、相机升降和阶梯座区共用的模拟参数。出处与限制见[实景对照](../docs/sources.md#博学楼-ad-座室内实景对照)。
