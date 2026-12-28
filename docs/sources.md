# 大学城校区教学区资料与许可

核查日期为 2026-12-27 至 2026-12-28。平面几何来自 OpenStreetMap。校方网页与照片仅用于核实名称、相对位置和可见外观。仓库不收录参考资料原图、第三方网页截图、地图瓦片或从照片裁出的纹理。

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
| B 座、钟楼 | 上表的 Guangwai.jpg、[校方校园风光](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm)、[校新闻网刊发的钟楼实景](https://news.gdufs.edu.cn/info/1002/921373.htm) | 端墙、上层单窗、下方灰蓝窗带、橙色屋顶格架有照片依据。钟楼可见浅色塔身、橙色侧边、方形钟面、挑檐和玻璃后的折返楼梯。根据中庭建筑相对关系试放在 B 座东北角，具体位置、四面表盘、尺寸和指针时间为推定。 |
| C、D 座 | [庭院和立面照片](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/3.htm)、[校方走访 C、D 座等工程](https://news.gdufs.edu.cn/info/1002/8709.htm)、[D 座活动报道](https://news.gdufs.edu.cn/info/1003/91250.htm) | C 座折角使用庭院可见的橙红色凸出体和竖窗。D 座保留内院，窗带和格架参考同组 B 座。照片不足以逐面指认，尤其不能据这些文字确认 D 座立面。 |
| E–G 与临湖端部 | [校方教学楼与桥景](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/2.htm)、[校园基建改造](https://news.gdufs.edu.cn/info/1003/97395.htm)、[E–G 修缮记录](https://news.gdufs.edu.cn/info/1002/92091.htm) | 橙色端部、竖向百叶、两组带遮阳板的窗、浅色翼楼、灰蓝窗带、顶架和白色外廊可观察。照片中可见局部架空。三座按同组处理，未证实每座端部均完全一致。穿到各内院的路线是交互占位。 |
| 崇实楼，实验楼 | [实验楼图集](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/1.htm)、[临湖视角](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/3.htm)、[暑期更新](https://news.gdufs.edu.cn/info/1002/99562.htm)、[校庆 57 周年图集「大学城校区」](https://news.gdufs.edu.cn/info/1002/94365.htm) | 正面可见三排成对的浅色窗、帘布、蓝灰檐带及上部横向遮阳格。斜侧可见有附加窄窗和竖向格栅的宽墙面、成排圆柱、通长挑檐、开敞外廊和斜向梯段。模型交替安排宽窄墙面，分为五段。具体分座、柱距、梯段数、挑出深度与上层通行关系待核。 |
| 实验楼临湖步道 | 同一校庆图集的正面和湖中倒影视角 | 园灯、树列、低矮灌木、步道和草地有实景依据。以实验楼临湖长边为基准，将铺装与绿化依次排开，避开三个桥头。步道线形、标高、树种和各设施位置均为示意。 |
| 语心湖与桥 | 返校指引、[校方石桥照片](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq.htm)、[拱桥倒影](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/1.htm) | 示意图显示三处连通，照片中清楚的一座为五孔，浅色石栏杆带柱头。三桥暂共用五孔形式，不能证明实桥构造完全相同。代码从 E、F、G 侧向实验楼方向求开放水面交点，生成桥轴与坡面，未量取校方地图。 |
| 图书馆 | [大学城校区楼层指引](https://lib.gdufs.edu.cn/gybg/lczy.htm) 页面第二份 PDF《南馆楼层索引图》、[外墙近景](https://www.gdufs.edu.cn/zjgw/xyfg1/dxcxq/4.htm)、[门口实景](https://news.gdufs.edu.cn/info/1002/935383.htm)、[广场向图书馆视角](https://news.gdufs.edu.cn/info/1002/940013.htm)、[研学活动图书馆前合影](https://news.gdufs.edu.cn/info/1003/95003.htm) | 索引逐页列出 1F 至 6F。可确认首层有总服务台、自助借还和存包等功能。照片可见银灰圆柱、石材分区、入口上方的金色 LIBRARY 字母、竖向遮阳板、门前台阶和挑檐。按系统字体显示普通文字。楼高、台阶、室内排布和屋顶细节推定。 |
| 图书馆三角形留空 | 同一份六页索引、返校图 | 两类资料均能看出内侧留空，OSM 无内环。按内院表达，是否完全露天、各层封闭程度待核。用 OSM 三段外墙向内作平行线并求交的办法构造近似三角形，偏移量为设计参数。仅写入 `walk.json` 的 `inferredCourts`，保留 `campus.json` 不变。 |
| 会堂与语心广场 | [教职工健身活动](https://news.gdufs.edu.cn/info/1003/79241.htm)、[凤鸣会堂报道](https://news.gdufs.edu.cn/info/1003/940643.htm)、[南校区毕业典礼](https://news.gdufs.edu.cn/info/1002/93728.htm)、[广场调研](https://news.gdufs.edu.cn/info/1002/922823.htm) | 可核对会堂名称、演出功能、观众席和活动广场的砖铺、树池。未能确认各面窗墙或舞台塔细节，会堂外形除平面轮廓外仍为低置信度占位。广场实际边界待核。 |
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
- [grounds.py](../tools/grounds.py) 控制拱桥、校名墙、湖畔步道、秋千、广场、旗杆、台阶及三角形留空。桥面和台阶参数同时用于 Blender 与网页碰撞。地图上的 E、F、G 是桥头参照方向，未声称这是官方桥名。

## 首层与交互模型的依据

现有可复用资料足以表示建筑平面外轮廓和内院，无法确认每栋楼的门位、首层隔间、室内陈设和实际通行路线。漫游版沿用同一份 OSM 快照。每个建筑对象选择一段有空间的外壁，在中点开出示意门洞，首层地面按原建筑轮廓扣除内院生成。这些选择和尺寸只服务于演示，均未实测。

- 入口、首层地坪、玻璃幕墙、灯具、室内活动区和门前铺地都是原创占位。门牌文字用于识别模型，不能视为校方指示牌。E–G 座及实验楼仍各按一个组合轮廓建模。E、F、G 临湖通道各取一段外墙的中点，沿内法线延伸至相对的 OSM 内环，得到通道另一端。没有把这些设计开口写回源数据。
- [漫游数据](../data/walk.json) 保留 OSM 署名和 ODbL 1.0 许可，字段约定见[数据说明](../data/README.md)。选点和楼名跳转仅改变虚拟相机位置。
- 家具、花池、雕塑、展板和练习文字由项目创作。浏览器使用系统字体在本地绘制文字。未收录字体文件、校内课程材料、照片、校徽或商用地图。README 中的图片是本项目自己的网页截图。
