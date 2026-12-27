# 大学城校区教学区资料与许可

核查日期为 2026-12-27。平面几何来自 OpenStreetMap。校方网页与照片仅用于核实名称、相对位置和可见外观。仓库不收录参考资料原图、网页截图、第三方地图瓦片或从照片裁出的纹理。

## 平面数据

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [原始查询（OSM API 0.6，实时 XML）](https://api.openstreetmap.org/api/0.6/map?bbox=113.3800,23.0580,113.4000,23.0740)

[教学区数据](../data/campus.json) 是筛选、裁切、拼环并转换为局部米制坐标的衍生数据库，按 ODbL 1.0 提供。公开展示时请保留可见的 OpenStreetMap 署名及许可链接。公开使用修改后的数据库或其生成的作品时，应按许可提供相应的衍生数据库或变更文件。详见 [OSMF 署名指南](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)。

| 数据中的 `id` | 对应的 OSM 对象 | 可核实信息与限制 |
| --- | --- | --- |
| `A`、`B`、`C`、`D` | [A](https://www.openstreetmap.org/way/1410412694)、[B](https://www.openstreetmap.org/relation/19299171)、[C](https://www.openstreetmap.org/way/1410412691)、[D](https://www.openstreetmap.org/relation/19299170) | 四栋教学楼均标有 `building:levels=5`。B、D 有内院。层高及总高度待核实。 |
| `teaching`、`lab` | [教学楼](https://www.openstreetmap.org/relation/4105730)、[实验楼](https://www.openstreetmap.org/relation/4105911) | 各为一个带三个内院的组合轮廓，未提供各座或各区的独立边界及层数。 |
| `library`、`hall`、`art`、`b8` | [大学城校区图书馆](https://www.openstreetmap.org/way/307250998)、[大会堂](https://www.openstreetmap.org/way/307250997)、[艺术楼](https://www.openstreetmap.org/way/1389970391)、[B8 学术报告厅](https://www.openstreetmap.org/way/651642991) | 有名称和外轮廓，均无 OSM 层数标签。 |
| `AB`、`CD` | [A 与 B 之间](https://www.openstreetmap.org/way/1410412692)、[C 与 D 之间](https://www.openstreetmap.org/way/1410412690) | 两处楼间连接体标注为 `building=bridge`，层数标签为 5。实际连通楼层和架空净高待核实。 |
| `lake` | [语心湖](https://www.openstreetmap.org/relation/19177031) | 有水面边界。湖上拱桥与上面的楼间连接体分属不同对象，数据中未提取拱桥。 |
| `r` 加 way 编号 | [1389859458](https://www.openstreetmap.org/way/1389859458)、[1389880224](https://www.openstreetmap.org/way/1389880224)、[1389981429](https://www.openstreetmap.org/way/1389981429)、[1389981430](https://www.openstreetmap.org/way/1389981430)、[1389981431](https://www.openstreetmap.org/way/1389981431)、[1389981432](https://www.openstreetmap.org/way/1389981432) | 六段校内道路中心线，原数据均标有 `highway=service` 和 `access=private`。路宽为占位值，不能据此判断通行权限。 |

### 如何复核

1. 查阅 `source` 中的查询地址和获取日期。按 `features[].osm`、`version` 核对对象历史，关系成员记录在 `ways`，道路选取的起止节点记录在 `endNodes`。
2. [提取脚本](../tools/extract.py) 检查查询范围、道路类型和多边形闭合情况。`outer` 保存外环或道路折线，`holes` 保存内环。坐标按向东、向北排列，保留两位小数仅为存储精度。
3. 从仓库根目录用同一份 XML 重建并比较。首版已核对全部 19 个要素。若重新下载，请将原始查询结果保存为 `raw.osm` 并改用实际获取日期。实时查询会随上游编辑变化，若结果不同，请检查对象、成员及节点的位置变化，不要直接覆盖旧数据。

```sh
python3 tools/extract.py raw.osm --retrieved 2026-12-27 -o check.json
diff -u data/campus.json check.json
```

## 学校公开资料

- [广东外语外贸大学考试中心《广外考点交通指南》](https://gwkszx.gdufs.edu.cn/jtzy/jtzn.htm) 的大学城校区示意图标出教学楼 A 至 G 座。中环路入口附近有 A 座，沿西侧依次为 B、C、D，湖边另一列从图书馆一端依次为 E、F、G，实验楼隔湖相对。仅核实楼名及相对顺序。考试中心声明版权所有，底图另有搜狗地图署名，未见开放许可，未复制或描摹。
- [大学城校区图书馆开放时间](https://lib.gdufs.edu.cn/fwzn/fwqykfsj/dxcxqtsgkfsj.htm)（2026-09-09）列出主楼五楼期刊阅览区及侧翼五楼外文图书借阅区，可确认图书馆至少有五层。总层数、屋顶高度仍待核实。按[图书馆版权声明](https://lib.gdufs.edu.cn/gybg/bqsm.htm)，不转载表格和图片。

## 公开照片

| 照片或相册 | 作者及许可依据 | 可核实的外观 |
| --- | --- | --- |
| [Guangwai.jpg](https://commons.wikimedia.org/wiki/File:Guangwai.jpg)（2007） | Mengyeyue，文件页提供多种许可，可选 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 图注明确为大学城校区教学楼 B 栋。可见浅色端墙、橙褐色屋顶格架和灰蓝色窗带。 |
| [广外南校区.jpg](https://commons.wikimedia.org/wiki/File:广外南校区.jpg)（2016-09-12） | lovelybaby，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 可见水面、浅色多孔拱桥和暖色建筑。图注未指明楼号或方位。 |
| 广外校园风光 · 大学城校区 [《语心湖》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)、[《实验楼》《桥倒影》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/1.htm)、[《语心湖畔》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/3.htm) | 广东外语外贸大学，页脚 ©2022 GDUFS，未见开放许可 | 湖上可见浅色拱桥，临湖实验楼有暖色墙面、白色柱廊和挑檐。 |
| 广外校园风光 · 大学城校区 [《教学楼》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm)、[《图书馆》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/4.htm) | 同上 | 教学楼可见橙色格架和浅色墙体。图书馆可见陶红色墙面、竖向分格和宽挑檐。 |

照片仅供观察，不能据此推算整栋尺寸或认定所有立面一致。未核实的高度、窗格、材质、屋顶构造与道路宽度均为示意占位。若后续引入开放许可照片，请逐文件保留作者、原始链接、许可链接和修改说明，改编作品按相应许可要求共享。校徽、题字等标识需另行核查权利。

## 首层与交互模型的依据

现有可复用资料足以表示建筑平面外轮廓和内院，无法确认每栋楼的门位、首层隔间、室内陈设和实际通行路线。漫游版沿用同一份 OSM 快照。每个建筑对象选择一段有空间的外壁，在中点开出示意门洞，首层地面按原建筑轮廓扣除内院生成。这些选择和尺寸只服务于演示，均未实测。

- 入口、首层地坪、玻璃幕墙、灯具、室内活动区和门前铺地都是原创占位。门牌文字用于识别模型，不能视为校方指示牌。E–G 座及实验楼仍各按一个组合轮廓建模。
- [漫游数据](../data/walk.json) 保留 OSM 署名和 ODbL 1.0 许可，字段约定见[数据说明](../data/README.md)。选点和楼名跳转仅改变虚拟相机位置。
- 家具、花池、雕塑、展板和练习文字由项目创作。浏览器使用系统字体在本地绘制文字。未收录字体文件、校内课程材料、照片、校徽或商用地图。README 中的图片是本项目自己的网页截图。
