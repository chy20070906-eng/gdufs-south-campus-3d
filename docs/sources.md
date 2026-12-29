# 大学城校区教学区资料与许可

核查日期为 2026-12-27 至 2026-12-29。平面几何来自 OpenStreetMap。校方网页、公开资料、航拍和照片仅用于核实名称、用途、相对位置和可见构造。仓库不收录参考资料原图、视频帧、原声、施工图、第三方网页截图、地图瓦片或照片纹理。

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

### 出入口、商铺及步行线索

以下对象与上表来自同一份 OSM XML，许可相同。来源字段与为场景推定的位置分开保存。

| 对象 | 依据 | 使用边界 |
| --- | --- | --- |
| [西南门](https://www.openstreetmap.org/node/12866752417) | `name=西南门`，别称教学区 A 座门，`access=private` | 校道 1389981432 延至该点。门岗、伸缩门开度和门前铺装为模拟，现实通行以学校规定为准。 |
| [B 栋打印店](https://www.openstreetmap.org/node/12958944874) | `shop=copyshop`，名称可核 | 模型把窗口贴合 B 座墙角，稍移中心。商铺外观、打印机、步道和保存纪念图服务均是互动占位。未验证当前是否营业。 |
| [过街点](https://www.openstreetmap.org/node/13341705183) | `highway=crossing` | 对应 A 座前横道。条纹、触感铺装、与架空层的衔接及雨水箅均为推定。 |
| [步道一](https://www.openstreetmap.org/way/1410302044)及[步道二](https://www.openstreetmap.org/way/1410302050) | 前者带 `layer=-1`，后者带 `informal=yes` | 记录为相对位置线索。未据图层序号推断隧道、垂直高差、开放情况或建筑内的真实穿行方式。 |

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
- [大学城校区图书馆开放时间](https://lib.gdufs.edu.cn/fwzn/fwqykfsj/dxcxqtsgkfsj.htm)（2026-09-09）列出主楼五楼期刊阅览区及侧翼五楼外文图书借阅区，可确认主楼及侧翼均有五楼。下文楼层指引进一步列至六楼，屋顶高度未核实。按[图书馆版权声明](https://lib.gdufs.edu.cn/gybg/bqsm.htm)，不转载表格和图片。

## 公开照片

| 照片或相册 | 作者及许可依据 | 可核实的外观 |
| --- | --- | --- |
| [Guangwai.jpg](https://commons.wikimedia.org/wiki/File:Guangwai.jpg)（2007） | Mengyeyue，文件页提供多种许可，可选 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 图注明确为大学城校区教学楼 B 栋。可见浅色端墙、橙褐色屋顶格架和灰蓝色窗带。 |
| [广外南校区.jpg](https://commons.wikimedia.org/wiki/File:广外南校区.jpg)（2016-09-12） | lovelybaby，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 可见水面、浅色多孔拱桥和暖色建筑。图注未指明楼号或方位。 |
| 广外校园风光 · 大学城校区 [《语心湖》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)、[《实验楼》《桥倒影》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/1.htm)、[《语心湖畔》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/3.htm) | 广东外语外贸大学，页脚 ©2022 GDUFS，未见开放许可 | 湖上可见浅色拱桥，临湖实验楼有暖色墙面、白色柱廊和挑檐。 |
| 广外校园风光 · 大学城校区 [《教学楼》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm)、[《图书馆》](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/4.htm) | 同上 | 教学楼可见橙色格架和浅色墙体。图书馆可见陶红色墙面、竖向分格和宽挑檐。 |

照片仅供观察，不能据此推算整栋尺寸或认定所有立面一致。未核实的高度、窗格、材质、屋顶构造与道路宽度均为示意占位。若后续引入开放许可照片，请逐文件保留作者、原始链接、许可链接和修改说明，改编作品按相应许可要求共享。校徽、题字等标识需另行核查权利。

## 教学区逐项核查

以下学校相册、新闻、返校指引、图书馆索引由广东外语外贸大学或相应机构发布，部分新闻另署摄影者或原媒体。未查到允许把图像、索引图或插画收入本仓库的开放许可。仅用它们确认楼名、楼层、相对关系和照片可观察到的事实。所有三维构件、纹理算法和标牌样式由项目独立编写。未从这些资料提取墙线、像素、测量尺寸或纹理。旧图和新图有时间差，不能由其中一张照片断定各面现状。

### 名称、范围和相对位置

[广外 60 周年校庆公告（第四号）校友返校指引](https://news.gdufs.edu.cn/info/1002/100045.htm) 中有大学城校区平面图及停车示意。图例 4 至 11 依次为博学楼 A–D 座、博学楼 E–G 座、崇实楼 A–E 座、图书馆、凤鸣会堂、德馨楼、语心报告厅、语心广场。结合考试中心示意、OSM 名称和相对位置建立对照。网页保留原有搜索名，新旧名称都可搜索。平面图未转成矢量数据。

| 对象 | 可复核资料 | 采用与限制 |
| --- | --- | --- |
| 教学楼 A 座与中庭 | [校方升旗活动报道](https://news.gdufs.edu.cn/info/1002/49791.htm) | 报道明确活动在 A 座中庭，照片可见方砖、树列、旗杆及钟楼一侧。采用砖铺、浅色分带、金属杆和基座。杆位和各立面对应关系推定。 |
| B 座、钟楼 | 上表的 Guangwai.jpg、[校方校园风光](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm)、[钟楼实景](https://news.gdufs.edu.cn/info/1002/921373.htm)、[2023 年墙钟更换公告](https://zcc.gdufs.edu.cn/info/1049/4410.htm) | 公告明确指向教学楼 B 座五楼楼顶、四面指针钟、直径约 4 米，最终尺寸以现场为准。钟楼按中庭关系布置在 B 座东北角，塔高、具体方位和刻度细节推定。玻璃折返梯作为外观构件。网页用设备时钟显示北京时间，静态模型停在 10 时 10 分。没有报时音乐。 |
| C、D 座 | [庭院和立面照片](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/3.htm)、[校方走访 C、D 座等工程](https://news.gdufs.edu.cn/info/1002/8709.htm)、[D 座活动报道](https://news.gdufs.edu.cn/info/1003/91250.htm) | C 座折角使用庭院可见的橙红色凸出体和竖窗。D 座保留内院，窗带和格架参考同组 B 座。照片不足以逐面指认，尤其不能据这些文字确认 D 座立面。 |
| E–G 与临湖端部 | [校方教学楼与桥景](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm)、[校园基建改造](https://news.gdufs.edu.cn/info/1003/97395.htm)、[E–G 修缮记录](https://news.gdufs.edu.cn/info/1002/92091.htm) | 橙色端部、竖向百叶、两组带遮阳板的窗、浅色翼楼、灰蓝窗带、顶架和白色外廊可观察。照片中可见局部架空。三座按同组处理，未证实每座端部均完全一致。穿到各内院的路线是交互占位。 |
| 崇实楼，实验楼 | [实验楼图集](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/1.htm)、[临湖视角](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/3.htm)、[暑期更新](https://news.gdufs.edu.cn/info/1002/99562.htm)、[校庆 57 周年图集「大学城校区」](https://news.gdufs.edu.cn/info/1002/94365.htm) | 正面可见三排成对的浅色窗、帘布、蓝灰檐带及上部横向遮阳格。斜侧可见有附加窄窗和竖向格栅的宽墙面、成排圆柱、通长挑檐、开敞外廊和斜向梯段。模型交替安排宽窄墙面，分为五段。具体分座、柱距、梯段数、挑出深度与上层通行关系待核。 |
| 实验楼临湖步道 | 同一校庆图集的正面和湖中倒影视角 | 园灯、树列、低矮灌木、步道和草地有实景依据。以实验楼临湖长边为基准，将铺装与绿化依次排开，避开三个桥头。步道线形、标高、树种和各设施位置均为示意。 |
| 语心湖与桥 | 返校指引、[校方石桥照片](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)、[拱桥倒影](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/1.htm) | 示意图显示三处连通，照片中清楚的一座为五孔，浅色石栏杆带柱头。三桥暂共用五孔形式，不能证明实桥构造完全相同。代码从 E、F、G 侧向实验楼方向求开放水面交点，生成桥轴与坡面，未量取校方地图。 |
| 图书馆 | [大学城校区楼层指引](https://lib.gdufs.edu.cn/gybg/lczy.htm) 页面第二份 PDF《南馆楼层索引图》、[外墙近景](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/4.htm)、[门口实景](https://news.gdufs.edu.cn/info/1002/935383.htm)、[广场向图书馆视角](https://news.gdufs.edu.cn/info/1002/940013.htm)、[研学活动图书馆前合影](https://news.gdufs.edu.cn/info/1003/95003.htm) | 索引逐页列出 1F 至 6F。可确认首层有总服务台、自助借还和存包等功能。照片可见银灰圆柱、石材分区、入口上方的金色 LIBRARY 字母、竖向遮阳板、门前台阶和挑檐。按系统字体显示普通文字。楼高、台阶、室内排布和屋顶细节推定。 |
| 图书馆三角形留空 | 同一份六页索引、返校图 | 两类资料均能看出内侧留空，OSM 无内环。按内院表达，是否完全露天、各层封闭程度待核。用 OSM 三段外墙向内作平行线并求交的办法构造近似三角形，偏移量为设计参数。仅写入 `walk.json` 的 `inferredCourts`，保留 `campus.json` 不变。 |
| 会堂与语心广场 | [教职工健身活动](https://news.gdufs.edu.cn/info/1003/79241.htm)、[凤鸣会堂报道](https://news.gdufs.edu.cn/info/1003/940643.htm)、[南校区毕业典礼](https://news.gdufs.edu.cn/info/1002/93728.htm)、[广场调研](https://news.gdufs.edu.cn/info/1002/922823.htm) | 可核对会堂名称、演出功能、红色座席、深色幕布和活动广场的砖铺、树池。正面与拱顶另有下文航拍依据。舞台塔、背面、楼层、座位数和广场实际边界待核。 |
| 德馨楼，艺术楼 | [一楼展览报道](https://news.gdufs.edu.cn/info/1003/79502.htm)、[德馨楼及语心报告厅活动](https://news.gdufs.edu.cn/info/1002/99873.htm)、[艺术楼五楼的校内采访](https://news.gdufs.edu.cn/info/1003/81804.htm) | 一楼大厅曾举办展览，可见浅色柱梁。采访提到艺术楼五楼走廊，不能据此断定总层数。保留 OSM 转折及弧段。临正门面按下文资料推定，其余外廊、玻璃转角与屋面使用低置信度占位构件。 |
| 语心报告厅，B8 | [正面入口照片](https://news.gdufs.edu.cn/info/1002/99873.htm)、[开幕式及会场](https://news.gdufs.edu.cn/info/1002/928143.htm) | 浅色入口框、玻璃前厅、门头字和台阶参考照片，门位和尺寸推定。三面墙体、上部体量和屋顶仍为低置信度占位。 |

### 补充核查的视角与交互

以下报道、照片和图集均由校方公开，未查到可用于分发的开放许可。仅记录所见和出处。项目没有复刻校名书法、商标、校徽、设备界面或照片中的授课内容。

| 对象 | 核对依据 | 如何使用 |
| --- | --- | --- |
| 正门望向图书馆 | [2025 年 9 月校园改造报道](https://news.gdufs.edu.cn/info/1002/99562.htm) 的「大学城校区校门」「大学城校区正门至图书馆路段」 | 近处有八块红色石板、下方英文名和花钵。两侧可见沥青校道、红砖人行道、带方形座沿的树池、修剪过的树和支撑。以两条 OSM 校道 1389981430、1389981431 的中心线确定大致朝向，校名墙取两端点中间往校内偏移的设计位置。文字用系统字体重排。尺寸、灯位、树位与路面图案推定。 |
| 德馨楼与报告厅的临路侧 | 同一报道的两张照片、60 周年返校图和 OSM 轮廓 | 顺校道望向图书馆，右侧高楼有浅橙方格墙框、白色竖向构件和顶端百叶，左侧低楼有红棕墙和灰色横格。结合道路两侧的相对位置，分别试用于德馨楼和报告厅。照片没有直接标楼号，具体对应关系和看不到的各面仍需复核。 |
| 桥灯和开花藤本 | [校方图集「校园风光」的桥景](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/4.htm)、[教学楼桥侧照片](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm) | 可见石栏小灯、桥外侧垂挂的绿植及粉红色花簇。模型只在部分桥段加花，花期、具体桥段、数量和安装方式均为示意。 |
| G 座南侧小园 | [2026 年 2 月校园改造报道](https://news.gdufs.edu.cn/info/1002/920883.htm) | 文字明确提到大学城校区教学楼 G 座南侧小公园增设秋千。以 G 端南侧的模型空地为示意落点，场地边界、形制、摆幅和数量均未核实。 |
| 普通教室 | [资产处 2019 年课桌椅更新记录](https://news.gdufs.edu.cn/info/1003/3303.htm)、[2021 年修缮走访](https://news.gdufs.edu.cn/info/1002/91779.htm) | 可核实当次更换的单人活动课桌宽度为 650 毫米，脚部有防滑胶套。仅把这项宽度用于部分教室，其他尺寸、颜色和排布都是设计参数。报道中的旧图片链接未用作素材。 |
| 多媒体教室 | [2024 年大学城校区多媒体升级](https://news.gdufs.edu.cn/info/1002/97353.htm)、[教学设备更新](https://news.gdufs.edu.cn/info/1002/94625.htm)、[南校区 D312 活动现场](https://news.gdufs.edu.cn/info/1003/92388.htm) | 照片可见成排长桌、吊屏、投影机、浅色墙面与吊扇。将这些特征用于两种首层教室示例，未按某一间课室原样制作，不能据此判断现用设备。 |

### 怎样追溯到模型

- [geometry.py](../tools/geometry.py) 区分 OSM 层数、图书馆 `listedLevels` 和无层数依据时使用的 `BANDS`。建筑保留 `siteId`、`source`、`placeholder`。OSM 网址只标识相应底层地物，不给钟楼、桥梁或推定立面背书。
- [architecture.py](../tools/architecture.py) 的 `facade_layers` 按外轮廓边号分派构造。可单独修改 `clock`、`lab_front`、`library_front` 等。边号依赖当前 OSM 快照。上游改变顶点顺序后要重新核对。
- [grounds.py](../tools/grounds.py) 控制拱桥、校名墙、湖畔步道、秋千、广场、台阶及三角形留空。桥面和台阶参数同时用于 Blender 与网页碰撞。地图上的 E、F、G 是桥头参照方向，未声称这是官方桥名。

## 航拍与地面视角

依据[校方建校 57 周年报道](https://news.gdufs.edu.cn/info/1002/94365.htm)内题为「大学城校区」的约两分钟视频。时间按该视频单独起算，取样精度约 1 秒。校方未给出开放转载许可。下表仅记录可见构造和采用方式，均由代码独立建模。

| 时间 | 可观察的特征 | 对应的修改和保留意见 |
| --- | --- | --- |
| 00:00–00:06 | 分段红石校名墙、棕榈、修剪树篱和至图书馆的轴线 | 以两条 OSM 校道定位，保留 2025 年资料可见的花钵。另见[档案馆的校门史](https://archives.gdufs.edu.cn/info/1061/1754.htm)，旧照中的蓝色水池未按现状处理。 |
| 00:06–00:10，00:43–00:48 | 图书馆非居中的玻璃门廊、四根银灰圆柱、三段雨棚、图书馆竖向楼名、挑檐下退进玻璃带、右侧格栅，广场有自行车、灯和树池 | 修改正立面、低翼转折与屋顶。退台界线、车位、灯位和车数为示意。 |
| 00:10–00:14 | 大会堂四根通高白柱、连成弧形的挑檐、三段外阶、两侧红墙、玻璃角部、金属拱顶及较低翼楼 | 按外轮廓搭建拱顶、翼楼和入口。屋面曲率、开间和各面尺寸未实测。 |
| 00:14–00:17 | 艺术楼弧形立面、成排竖向格栅、上部窄窗、深色入口屏、转角楼名和街侧方格墙 | 沿 OSM 折点分段配立面。屏幕位置和画面为示意。没有使用原校名字形。 |
| 00:17–00:20，00:49–00:52 | 正门至广场的铺装分带，湖畔弧形下沉台阶和栏杆，过湖桥中央孔较高 | 在湖岸内凹处生成亲水台。台阶数量、半径、灯位和材料颜色推定。 |
| 00:53–00:56 | 实验楼外廊、浅色圆柱、外侧楼梯、抬高的护栏通道、坡接、树篱和黄色路面标线 | 临湖外廊作为立面研究，实际可行走楼梯位于模型楼内。标线范围、坡道和高度有推定。 |
| 01:12–01:16 | A–B 连廊的深色顶、庭院十字及斜向步道、红色升旗台，B 座端墙玻璃、空调外机、橙色窗框和屋顶格架 | 对照[校庆倒计时活动的 A 座楼下照片](https://news.gdufs.edu.cn/info/1002/97775.htm)复核中庭朝向及对面成组开窗。未把活动装置当成常设路标。 |
| 01:16–01:20 | 钟楼分色、立体刻度、玻璃楼梯与浅色挑线，临湖教学楼挑出窗组和外廊栏板 | 对照 B 座墙钟公告与 E–G 照片。高处构件外观可见，背面和内部连通不能由镜头确认。 |

未能从当前连接取得可核实的 Google 地图、YouTube 或哔哩哔哩画面，未使用这些网站的图像、模型或瓦片。校方部分工程附件需验证码，未获取图纸。不能把招标范围、历史照片或视频中单个角度当作竣工现状。

## 首层与交互模型的依据

现有资料可描述外轮廓及部分实景特征。首层地面扣除内院，门洞按场景设计选边及偏移量。A、C 座以开敞柱廊贯穿，其他八个组合或单体采用示意玻璃门。门位、梁柱间距、通行方式和场馆座位数未经测量。

- 入口、首层地坪、玻璃幕墙、灯具、室内活动区和门前铺地都是原创占位。门牌文字用于识别模型，不能视为校方指示牌。E–G 座及实验楼仍各按一个组合轮廓建模。E、F、G 临湖通道各取一段外墙的中点，沿内法线延伸至相对的 OSM 内环，得到通道另一端。没有把这些设计开口写回源数据。
- [漫游数据](../data/walk.json) 保留 OSM 署名和 ODbL 1.0 许可，字段约定见[数据说明](../data/README.md)。选点和楼名跳转仅改变虚拟相机位置。
- 家具、花池、雕塑、展板和练习文字由项目创作。浏览器使用系统字体在本地绘制文字。未收录字体文件、校内课程材料、照片、校徽或商用地图。README 中的图片是本项目自己的网页截图。

## 分楼核对的室内与沿途设施

学校新闻、图书馆、档案馆和招标采购中心为下表公开页面的发布者。只提取文字记载的事实及照片中能辨认的构造，未发现允许再分发这些图像的开放许可。**提及房号、采购或改造并不代表设备已经验收、仍在原处或允许访客使用。** 所有门位、楼梯、连廊、电梯、内院通路均属推定，所有房间在楼层里的排布及路线均为原创演示。楼层地图中带「有记录」的条目可点 ↗ 查对应记录。

| 地点 | 参考资料 | 使用范围 |
| --- | --- | --- |
| A、C 首层 | [2023 年校园开放日](https://news.gdufs.edu.cn/info/1002/95526.htm)、[教学楼 E204 与 C 座架空层](https://news.gdufs.edu.cn/info/1003/944533.htm)、[南校区宣传栏](https://news.gdufs.edu.cn/info/1002/91891.htm) | 开放日报道明确大学城教学楼架空层。A 座同时依据项目发起人的现场反馈，C 座另有明确指名。白色梁底、杏色和浅色方柱、深色踢脚参考活动照片。宣传栏照片未指明具体楼号，位置推定。两座开放柱廊均简化了围合范围，[2019 年 C103 报道](https://news.gdufs.edu.cn/info/1002/82610.htm)提示 C 座一层也有房间。 |
| A 座 | [A509 早期照片](https://news.gdufs.edu.cn/info/1010/17132.htm)、[2021 年南校区 A509](https://news.gdufs.edu.cn/info/1002/91809.htm)、[2022 年 A 座 509](https://news.gdufs.edu.cn/info/1003/93559.htm)、[培训场地装修](https://zcc.gdufs.edu.cn/info/1050/5034.htm) | 参考较新的深色会议桌、帘布、桌上投影与立式空调。房间归属教学 A 座为推定，未据培训场地公告虚构具体楼层。 |
| B、C、D 座 | [B208](https://news.gdufs.edu.cn/info/1002/49732.htm)、[B301 装修](https://zcc.gdufs.edu.cn/info/1051/4141.htm)、[教学 C201](https://news.gdufs.edu.cn/info/1002/90780.htm)、[D402 活动一](https://news.gdufs.edu.cn/info/1003/92366.htm)、[活动二](https://news.gdufs.edu.cn/info/1003/92170.htm) | 房号与活动线索。教学 C201 参考红色座椅，D402 参考围合会议桌。与实验楼 C201 分开处理。 |
| E、F、G 座 | [E204](https://news.gdufs.edu.cn/info/1003/944533.htm)、[E301](https://news.gdufs.edu.cn/info/1002/82551.htm)、[E 座修缮二期](https://zcc.gdufs.edu.cn/info/1051/4156.htm)、[F 内庭修缮一期](https://zcc.gdufs.edu.cn/info/1049/6359.htm)、[G307 装修](https://zcc.gdufs.edu.cn/info/1049/2150.htm)、[2025 年设备公告](https://zcc.gdufs.edu.cn/info/1049/7313.htm) | 二期范围包含 E 座 1 至 5 楼走廊，另有 F 座内庭栏杆的记录。G307 按报告厅示意。F 和 G 的总层数、三座划分和设备室位置待核实。 |
| 教室与电梯 | [2019 年验收图](https://zcc.gdufs.edu.cn/info/1038/1463.htm)、[2024 年设备检查](https://zcc.gdufs.edu.cn/info/1038/1452.htm)、[C 座更新](https://news.gdufs.edu.cn/info/1002/920883.htm)、[D 座加建招标结果](https://zcc.gdufs.edu.cn/info/1050/4760.htm) | 普通教室复现 650 毫米宽课桌、桌下篮、灰色提孔椅、浅色帘布。F 座参考主屏、角落副屏与木色讲台。校方提到 C 座更新两台电梯，另有 F 客梯和艺术楼货梯调试待验收的记录。D 座有加建项目记录。图书馆模拟两台读者梯。轿厢运行、停层、所有电梯位置及除 C 座外的总数均为模拟。 |
| 崇实楼 | [实验楼 A302 和 B307 模拟法庭](https://news.gdufs.edu.cn/info/1003/1859.htm)、[实验楼 C201](https://news.gdufs.edu.cn/info/1003/79421.htm)、[A403 建设](https://news.gdufs.edu.cn/info/1002/92091.htm)、[C401 实验室设备](https://zcc.gdufs.edu.cn/info/1049/7313.htm)、[视听说实验室](https://news.gdufs.edu.cn/info/1003/12404.htm)、[上机考试](https://news.gdufs.edu.cn/info/1016/24617.htm) | 设置大小两种模拟法庭、机房及带桌面隔板和耳机的语言实验室。各分区的真实边界、楼层总数、具体用途与设备现状待核。 |
| 图书馆 | [馆方南馆楼层索引](https://lib.gdufs.edu.cn/gybg/lczy.htm) | 一楼服务、自助借还和存包，二楼自修与悦读沙龙，三楼中文借阅一区，四楼中文二区和外文一区，五楼中文三区、外文二区、精品图书，六楼过刊与校史展示。按索引选取部分用途，未按原图描摹平面。书区随时间可能调整。 |
| 德馨楼 | [艺术楼修缮公告](https://zcc.gdufs.edu.cn/info/1051/4233.htm)、上述设备检查 | 公告明确提及首层展览用途、二至五层公共区域及陶瓷和皮雕工作室。此版布置展览、画室和排练示例，没有确认相应工作室所在层、屋面开放情况、最终工程范围和现行货梯使用规则。 |
| 会堂、B8 | 上述毕业典礼与报告厅资料、[会堂舞台照片](https://news.gdufs.edu.cn/info/1003/93653.htm)、[报告厅会议照片](https://news.gdufs.edu.cn/info/1002/26206.htm) | 分别使用红色软座及浅木桌排，设幕墙、灯架、舞台和观众通道。模型中两组排座共 544 席与 110 席，仅为排布参数，不能据此判断实地容量。舞台画面独立创作。 |
| 西南门、路边设施 | [A 座门岗报道](https://news.gdufs.edu.cn/info/1002/91819.htm)、[改造后的教学区西南门](https://news.gdufs.edu.cn/info/1003/99658.htm) | 两座红砖岗亭、浅色压顶、栏杆和单侧顶棚，位置以西南门节点为参照。未把行政区门前的石刻移到这里。图书馆等处的停车带仅参照航拍中车辆的存在，车型、停车数量与借用互动为虚构。 |

## 模型内的追溯方式

[楼层定义](../tools/floorplan.py)用 `STUDIES` 关联部分房间的依据，编号对应[楼层地图](../floormap.js)中的公开链接。入口与结构参考 [interiors.py](../tools/interiors.py)，讲台与课桌参考 [roomkit.mjs](../roomkit.mjs)，场馆见 [auditoria.py](../tools/auditoria.py)，门岗、旗台、宣传栏和亲水台见 [landmarks.py](../tools/landmarks.py)。自行车和灯柱见 [bicycles.py](../tools/bicycles.py)。标识采用系统字体，模拟音效由代码合成。仓库中的预览和离线包不含参考照片、原图描摹、官方题字、教材内容、音乐或录音。
