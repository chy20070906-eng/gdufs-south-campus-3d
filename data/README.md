# 教学区平面数据

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)

本目录中的 `campus.json` 是经筛选、裁剪和局部坐标转换的 OSM 数据库，按 ODbL 1.0 共享。
保留了对象的版本和成员引用。在 OSM 网页地址后附上 `osm` 字段即可查阅相应对象，例如
[教学楼 B 栋](https://www.openstreetmap.org/relation/19299171)。
`levels: null` 表示原始对象没有层数标签。两位小数仅为存储精度。

局部坐标按东、北排列，单位为米。面外环逆时针，内环顺时针，闭合时不重复首点。
道路的 `outer` 为开放中心线，`endNodes` 给出所取路段的端点。道路不表示公众通行权。

## 漫游数据

[walk.json](walk.json) 由 [Blender 生成脚本](../tools/build.py) 写出，使用与 `campus.json` 相同的东、北米制坐标。作为依赖 OSM 轮廓的衍生数据，按 ODbL 1.0 共享。这里的内院推定、门位、桥位、树木与范围线是**为演示生成的占位数据**，不能作为现场记录回填地图。

| 字段 | 用途 |
| --- | --- |
| `doors[].id` | 对应 `campus.json` 中的建筑 ID，每个单体或建筑群一处示意玻璃门。 |
| `doors[].edge` | 手选外环边的起点索引，从 0 计数。最后一条边连接末点与首点。 |
| `doors[].center`、`out` | 选中边的中点与朝建筑外的单位法向量。用于门洞、门扇、到达朝向及家具的相对摆放。 |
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

变更轮廓后应重新核对入口边索引，并重新生成模型和漫游数据，避免画面与碰撞位置分离。
