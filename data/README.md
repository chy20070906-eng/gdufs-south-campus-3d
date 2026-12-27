# 教学区平面数据

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)

本目录中的 `campus.json` 是经筛选、裁剪和局部坐标转换的 OSM 数据库，按 ODbL 1.0 共享。
保留了对象的版本和成员引用。在 OSM 网页地址后附上 `osm` 字段即可查阅相应对象，例如
[教学楼 B 栋](https://www.openstreetmap.org/relation/19299171)。
`levels: null` 表示原始对象没有层数标签。两位小数仅为存储精度。

局部坐标按东、北排列，单位为米。面外环逆时针，内环顺时针，闭合时不重复首点。
道路的 `outer` 为开放中心线，`endNodes` 给出所取路段的端点。道路不表示公众通行权。
