# 教学区平面数据

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)

本目录中的 `campus.json` 是经筛选、裁剪和局部坐标转换的 OSM 数据库，按 ODbL 1.0 共享。
保留了对象的版本和成员引用。在 OSM 网页地址后附上 `osm` 字段即可查阅相应对象，例如
[教学楼 B 栋](https://www.openstreetmap.org/relation/19299171)。
`levels: null` 表示原始对象没有层数标签。两位小数仅为存储精度。

局部坐标按东、北排列，单位为米。面外环逆时针，内环顺时针，闭合时不重复首点。
道路的 `outer` 为开放中心线，`endNodes` 给出所取路段的端点。道路不表示公众通行权。

## 漫游数据

[walk.json](walk.json) 由 [Blender 生成脚本](../tools/build.py) 写出，使用与 `campus.json` 相同的东、北米制坐标。作为依赖 OSM 轮廓的衍生数据，按 ODbL 1.0 共享。这里的门位、树木与范围线是**为演示生成的占位数据**，不能作为现场记录回填地图。

| 字段 | 用途 |
| --- | --- |
| `doors[].id` | 对应 `campus.json` 中的建筑 ID，每个单体或建筑群一处示意入口。 |
| `doors[].edge` | 手选外环边的起点索引，从 0 计数。最后一条边连接末点与首点。 |
| `doors[].center`、`out` | 选中边的中点与朝建筑外的单位法向量。用于门洞、门扇、到达朝向及家具的相对摆放。 |
| `boundary` | 展示底板的外环，限制玩家可行走范围，不代表校界。 |
| `trees` | 生成绿化的树干中心，用于碰撞与小地图。门廊两侧的近景树由 [outside.js](../outside.js) 单独生成。 |

变更轮廓后应重新核对入口边索引，并重新生成模型和漫游数据，避免画面与碰撞位置分离。
