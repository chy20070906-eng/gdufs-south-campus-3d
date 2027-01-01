# 广外三维校园 · 大学城校区

[**下载离线漫游版 ZIP**](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/downloads/campus-walk.zip)　·　[可编辑 Blender 工程](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/assets/campus.blend)　·　[GLB 模型](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/assets/campus.glb)　·　[版本记录](https://github.com/chy20070906-eng/gdufs-south-campus-3d/releases)　·　[实景依据与许可](docs/sources.md)

从博学楼 A 座前出发，走进架空层，沿折返楼梯上楼，开门进教室。也可以在语心湖边骑行，从桥上看实验楼，或去凤鸣会堂坐到观众席上。

这是广东外语外贸大学大学城校区（南校区）的非官方开源三维项目。**第一阶段只建教学区和相邻教学配套，生活区未建模。** v0.9 覆盖 10 个建筑单体或建筑群，均有可步行的楼梯，共 46 个模拟楼层。楼栋轮廓、部分外观和用途有公开依据。室内分隔、门位、楼梯、道路细节等包含大量占位，未经现场测绘。请勿据此实地导航或判断校内通行权限。

![从教学楼 A 座前望向架空层](docs/entrance.png)

平面数据 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) · [衍生数据库](data/) · [署名与复用](NOTICE.md)

## 直接体验

解压 [离线包](https://raw.githubusercontent.com/chy20070906-eng/gdufs-south-campus-3d/main/downloads/campus-walk.zip)，双击 `campus-walk.html`。使用支持 WebGL 2、import maps 和 DecompressionStream 的新版浏览器，建议开启硬件加速。模型、程序、数据和 Three.js 都已内嵌，无需联网或安装建模软件。浏览器限制本地 HTML 时，可用下方的[本机服务](#从源码运行)。

1. **从 A 座走上二楼。** 按住 W 走进架空层，按 F 面向楼梯。走上第一跑，转过平台再上第二跑。也可以在楼梯口按 E 跟随上楼。A、C 两座可以直接穿过，其他主入口靠近后按 E 开玻璃门。
2. **找到一间教室。** 按 L 打开楼层地图。选博学楼 A 座和 2F，选普通教室到门外。按 E 开门，向里走，按 Q 开投影。切换到博学楼 C 座，在一楼选择电梯，按 E 选层。图书馆可以去六楼。
3. **点地图传送。** 按 M 或点右上角小地图。点建筑到入口外，点道路、空地或桥面落在所选位置。水面、障碍和展示底板外的选点会提示重选。可用滚轮或双指放大至 8 倍，拖动平移。E、F、G 各有一处临湖通道可进入内院。
4. **沿路走到目的地。** 在校园地图或楼层地图勾选「步行前往」，再选目的地。路线会经过沿途的桥梁、入口和楼梯。按移动键、推摇杆或按 Esc 中止。按右下回转箭头回到入口外。
5. **探索校道和会场。** 到 B 座打印店按 E 制作纪念地图，到 G 座小园坐秋千，或在地图点「骑行」后按 E 上车。在大会堂和 B8 的楼层地图选「观众席」或「舞台」，可以入座、切换灯光和登台。

### 穿过架空层与中庭

1. 打开 **M** 地图，点「A 座前横道」。沿砖路直行，在方柱之间穿过架空层。回头可看临街窗框、百叶、遮阳构件与空调外机。
2. 在 **M** 地图左上角选「内院」→「博学楼 D 座中庭」。**E** 看依据，**Q** 沿步道走回楼内。B、D、E、F、G 座及崇实楼三个内院均可传送。勾选「步行前往」后，角色会经由入口和门洞进入。
3. 在 **M** 地图选「教学区西南门」。按 **Q** 收起或展开伸缩门，也可以从旁边的模拟步道走过。门运动时会保留碰撞。此功能仅在模型内生效。
4. 按 **L** 搜「母婴室」找到 C103，或搜「博学楼 B208」「博学楼 E305」看历史课堂布置。实验楼也有 E305，搜房号时可按楼名区分。

| D 座中庭 | 崇实楼中庭 | 西南门伸缩门 |
| --- | --- | --- |
| [![树列、草坪、矮篱与砖路](docs/street-D.png)](docs/street-D.png) | [![模拟内院的首层通行空间](docs/street-lab.png)](docs/street-lab.png) | [![收起门体后的模拟通道](docs/street-gate.png)](docs/street-gate.png) |
| B208 课堂 | 教学楼 E305 | C103 休息室占位 |
| [![右侧幕布与木椅背](docs/street-B208.png)](docs/street-B208.png) | [![两侧课桌和中央走道](docs/street-E305.png)](docs/street-E305.png) | [![C103 历史房号，内部陈设推定](docs/street-C103.png)](docs/street-C103.png) |

八个内院的边界取自 OSM。首层通道、绿化位置、室内分隔和楼梯均属互动占位。[逐项查看架空层、内院、校门及课堂照片依据](docs/sources.md#架空层与八座内院)。

### 从博学楼架空层走到报告厅

按 **L** 搜房号或名称，点击目的地。到门口按 **E** 开门，走进去后按 **Q** 操作设备，按 **R** 切换机位。按 **E** 返回之前站立的位置。想自行走楼梯，可以从 A 座穿过架空层，靠近楼梯后沿左侧上楼，在平台折返。

| 搜索词 | 进门后可以做什么 |
| --- | --- |
| C201 报告厅 | 从舞台一侧沿过道走到最后一排，靠近座席按 E 坐下。Q 启动讲座大屏。单搜 C201 会同时列出崇实楼的同号会议室。 |
| 国际组织实验室 | 到 D102 看圆形分区顶灯与弧形会议桌，试着放下幕布、入座、从后排看讲台。也可搜「国际组织会议室」。 |
| 博学楼 B403、D506 | 打开墙面会议屏。改变视角，观察长桌表面的灯具和屏幕倒影。 |
| D308、D410 | 观察课桌、提手椅和悬吊风扇。Q 可收起投影幕，露出黑板。 |
| 手绘活动 | 在 B109 挂上或取下示意画。校方曾公布活动收件地址，模型中的收件桌与作品是原创占位。 |

| 教学楼 C201 报告厅 | D102 国际组织会议室 | B403 会议室 |
| --- | --- | --- |
| ![红色座席与大屏](docs/west-C201.png) | ![圆形顶灯及弧形会议桌](docs/west-D102.png) | ![顶棚格栅、屏幕与奖牌](docs/west-B403.png) |
| ![侧道、阶梯及首排木桌](docs/west-C201-aisle.png) | ![后排听众席](docs/west-D102-aisle.png) | ![D506 长桌与窗侧](docs/west-D506.png) |

这组[实景对照](docs/sources.md#博学楼-ad-座室内实景对照)记录 16 个房号。A509 的楼栋归属待核。照片无法证明准确排数、尺寸、通行方式或现状。所有会议、课件和屏幕演示只在本机运行。

### 走进大学城图书馆

按 L 输入下表中的地名。点选结果即可传送，勾选「步行前往」可沿通道和楼梯前往。

| 目的地 | 可以做什么 | 资料可核实到哪里 |
| --- | --- | --- |
| 凤凰台 | 从入口看向木格栅和圆窗。沿石材条带走近，观察倒影随视角变化。 | [南馆大堂照片](https://lib.gdufs.edu.cn/info/1133/6625.htm)能看出主题、主色和服务台方向。木雕和山景以原创几何代替。 |
| 总服务台、存包柜 | 在柜前按 E 开关柜门。到服务台按 E 查六层空间或挑选读本。 | [楼层索引](https://lib.gdufs.edu.cn/gybg/lczy.htm)与[读者服务报道](https://lib.gdufs.edu.cn/info/1133/9238.htm)可查用途。 |
| 图书馆 多功能报告厅 | 在二楼开门进入。沿红色台阶上讲台，走中央过道到后排。Q 开投影，R 看不同机位。 | [后排全景](https://news.gdufs.edu.cn/info/1003/92877.htm)和[台前照片](https://news.gdufs.edu.cn/info/1003/95073.htm)能核对座椅、台口和吸声板。席位和高差为估计。 |
| 四人研习舱 | 进三楼研习间，可走进舱内、入座，按 Q 打开研习屏。 | [校方公告](https://lib.gdufs.edu.cn/info/1134/9498.htm)有楼层和类型，舱位、外形和设备示意。 |
| 期刊阅览区 | 到五楼看期刊陈列架，去阅览桌按 E 就座、Q 开台灯。 | 按[2026 年服务区表](https://lib.gdufs.edu.cn/info/1006/9898.htm)更新期刊区，其他用途部分沿用 2022 年索引。 |

**试着借一本书。** 到总服务台选「找一本书」和《走进架空层》，点「前往书架」。按 E 开门、进屋、Q 选书，点「拿起读本」。去一楼自助机，按 E 确认借出。按 B 或点「已借读本」查阅或去还书。六本短读物、封面和借还过程均为本项目原创，只在当前会话保留，不调用学校系统。

| 一楼凤凰台 | 二楼报告厅 | 三楼书架 |
| --- | --- | --- |
| [![大厅圆窗和条带石材](docs/lib-foyer.png)](docs/lib-foyer.png) | [![从后排看讲台](docs/lib-hall.png)](docs/lib-hall.png) | [![中文借阅区的书架](docs/lib-stacks.png)](docs/lib-stacks.png) |

场景截图只用于展示模型效果。楼层和用途依据、时间差异以及尚未核实的部分见[南馆资料表](docs/sources.md#南馆楼层与室内照片)。

### 去德馨楼看讲座厅和工作室

- **走上阶梯座区。** 按 L 搜「德馨楼 A403」，选中结果，按 E 开门并走进房间。灰色阶梯上有两条侧过道，走到后排可入座。按 Q 点亮讲台，按 R 从讲台回望观众席。请在[学院活动照片](https://art.gdufs.edu.cn/info/1065/8911.htm)中核对座区、木墙和四盏舞台灯。照片未能确认实际总排数和标高。
- **动手拉坯。** 按 L 搜「拉坯」，进屋按 Q。选器形，调足、腹、肩、口、器高和釉色。拖动或用方向键转动作品。「导出作品」会下载带颜色的单件 GLB，可以导入 Blender 再编辑。
- **在皮面落印。** 搜「皮雕」，进门按 Q，选图案后轻点皮面，也可以点「落印」。确认后点「放入展厅」。两个工作室的位置和展台互动是示例，未核实实际楼层。
- **回看两件作品。** 搜「一楼展厅」，走进展厅按 R 近看。每个工作室保留一件作品，取消编辑可保留上个版本。作品只存在当前网页内，刷新后恢复样品。要长期留存请先导出。作品不会联网或随校园一起上传。

| A403 阶梯座区 | B402 木色桌椅 | A301 会议室 |
| --- | --- | --- |
| [![从讲台向后看](docs/art-recital.png)](docs/art-recital.png) | [![木桌、吊扇和墙钟](docs/art-class.png)](docs/art-class.png) | [![会议长桌和格网灯带](docs/art-council.png)](docs/art-council.png) |
| 陶艺工作室 | 皮雕工作台 | 一楼展厅 |
| [![调节器形](docs/art-clay.png)](docs/art-clay.png) | [![选择印记和染色](docs/art-leather.png)](docs/art-leather.png) | [![两种作品同台展出](docs/art-show.png)](docs/art-show.png) |

### 从语心湖走进崇实楼

- **走外梯。** 按 L 搜「湖岸」，选 1F。沿台阶上到二楼，或按 E 跟随上楼。到蓝色平台后，沿栏杆走到「崇实楼」标牌下进楼，也可以按 Q 或点「走入楼内」。外廊东西两侧另有直行楼梯通往三至五楼。中途可以原路下行。
- **找演播厅。** 按 L 搜 `E508` 或「绿幕」，选崇实楼五楼。默认传送到门外，勾「步行前往」可看完整路线。按 E 开门并走进去。按 Q 切换绿幕和虚拟布景，按 R 轮换四个机位，拖动环顾。按 E 回到原位。
- **再试几个房间。** 搜「崇实楼 B307」去大模拟法庭，搜 `C401` 看经贸仿真实验室的环形工作台，搜 `D504` 试录音台的模拟信号。输入「博学楼 E204」或「崇实楼 E204」可区分同号房间。楼层图可滚轮或双指放大至 6 倍。

| 临湖外梯 | 二楼外廊 | E508 演播厅 |
| --- | --- | --- |
| [![湖岸入口和半层平台](docs/lake-stair.png)](docs/lake-stair.png) | [![从临湖平台看楼内入口](docs/gallery.png)](docs/gallery.png) | [![从后方看演播区](docs/studio.png)](docs/studio.png) |
| B307 大模拟法庭 | C401 经贸仿真实验室 | E303 语言实验室 |
| [![从审判席看向书记员和旁听席](docs/courtroom.png)](docs/courtroom.png) | [![圆桌、显示器和环形顶灯](docs/trade.png)](docs/trade.png) | [![机位、耳机、桌面隔板与顶灯](docs/language.png)](docs/language.png) |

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
| 找路 | M 校园地图，L 楼层地图。输入房号后用 ↑ ↓ 选择，Enter 前往，Esc 清空或关闭 | 右上小地图、左上楼层地图或地点菜单 |
| 南馆阅读 | B 打开手中读本，Q 在书架旁选书，E 操作自助机 | 点手中读本、选书或借还按钮 |
| 室内机位 | 在房间内按 R 依次切换，拖动视角，E 或移动返回 | 点「切换机位」，滑动环顾，点「返回原位」 |
| 骑行 | W 加速，S 刹车，A 和 D 转向，Q 车铃，E 下车 | 摇杆控制，点提示下车 |
| 光照和音效 | T 切换日间、黄昏与夜晚，V 开关本地合成音效 | 右下时段按钮，音效在问号菜单里 |
| 拍照 | H 取景，P 保存含署名的 PNG | 问号菜单进入取景模式，点拍照按钮 |
| 总览 | 顶部切换鸟瞰或俯视，左拖旋转、右拖平移、滚轮缩放 | 单指旋转，双指平移与缩放 |

在鸟瞰中点建筑可查公开资料和推定部分，再点「到这里步行」。俯视图正北向上。绿色人形标记可回到原步行位置。索引支持常用名、校方新名称和楼号。窄屏先点左上角图层按钮。

## 还原到什么程度

楼层图中的「有记录」只表示校方资料提及房号、用途或建设项目，点 ↗ 可查看出处。表中的数量是 **v0.9 的建模参数**。240 个平面单元按楼层展开为 305 个房间实例，其中 209 个附用途或房号来源。楼层地图可选 477 个地点，室内共有 682 个观察机位。房间坐标、楼梯、电梯位置与停层都属于模拟。零台电梯只说明未在模型中布置。

[逐室记录](docs/sources.md#崇实楼和博学楼教室资料)依据校方[实验室列表](https://etr.gdufs.edu.cn/info/1214/7267.htm)、[实验室概况](https://etr.gdufs.edu.cn/info/1214/7257.htm)、[智慧教室问答](https://etr.gdufs.edu.cn/info/1305/5549.htm)和[录播清单](https://etr.gdufs.edu.cn/info/1181/5689.htm)整理。63 个实验室平面以墙中线面积匹配清单数值，总计 7,999 ㎡。具体长宽、朝向、设备和座位排布无法从这些数字还原。65 个博学楼教学房间与这批实验室共用 21 类陈设配置。所列容量来自资料，不能按场景里的椅子数量推算。电脑、演播和录音操作只显示本地模拟画面，不访问摄像头或麦克风。

| 建筑 | 楼层 | 梯间 | 电梯 | 房间 | 有依据的部分与待核实项 |
| --- | ---: | ---: | ---: | ---: | --- |
| 博学楼 A 座 | 5 | 2 | 0 | 20 | 五层来自 OSM。架空层结合现场反馈和校方活动照片。中庭旗台、步道、方柱与梁底参考实景。朝路侧窗组借鉴 B 座旧照。架空边界、柱距及 A509 所属楼栋待核。 |
| 博学楼 B 座 | 5 | 2 | 0 | 17 | 校方公告记载五楼楼顶的四面指针钟，直径约 4 米。网页按设备时间显示北京时间。B208 参照历史课堂照，B306 与 B403 有会议照片。塔位、玻璃梯构造及打印店外观推定。 |
| 博学楼 C 座 | 5 | 2 | 2 | 13 | 校方明确提及架空层与两部电梯。C201 参考报告厅的两组照片，设可行走的阶梯座区。首层加入 C103，保留通行空间。封闭和架空的分界仍为占位。 |
| 博学楼 D 座 | 5 | 2 | 1 | 18 | 中庭参考活动照中的矮篱、景石和铺地。首层开口推定。参考 D102 弧桌、D402 围桌、D506 长桌及电梯加建公告。外墙部分借鉴同组建筑，电梯现状待核。 |
| 博学楼 E–G 座 | 5 | 4 | 1 | 86 | 三个内院共用一个 OSM 轮廓。临湖橙色挑出体、遮阳窗和外廊参考照片。智慧教室与录播资料去重后有 65 个房号，另有 E204 和 G307。E 座修缮文件提到一至五层，F、G 层数与分界推定。 |
| 崇实楼 A–E 座（实验楼） | 5 | 5 | 0 | 72 | 组合轮廓含三个内院。清单中有 63 个实验室房号，覆盖二至五楼。临湖圆柱、顶架和蓝色梯段有照片依据。另设 3 处可行走外梯，不计入室内梯间数。开口、实际停层与各分区边界推定。 |
| 大学城校区图书馆 | 6 | 2 | 2 | 37 | [南馆门厅、报告厅、研习舱与借阅空间](docs/sources.md#南馆楼层与室内照片)。四柱偏置门廊、遮阳格栅和退台参考航拍。内侧三角形留空按内院近似，设备位置推定。 |
| 凤鸣会堂（大会堂） | 3 | 2 | 0 | 6 | 按航拍表现通高白柱、弧形挑檐和拱顶，参考典礼照片布置红色座席。侧翼层数、舞台尺寸和容量待核。 |
| 德馨楼（艺术楼） | 5 | 2 | 1 | 31 | [艺术学院记录](docs/sources.md#德馨楼房号与实景)有 11 个房号、一楼展厅、二楼演出空间及多种工作室用途。A、B 两区分界、工作室楼层、货梯位置、室内尺寸和排数待核。 |
| 语心报告厅（B8） | 2 | 2 | 0 | 5 | 玻璃前厅、浅色门框、木色桌排和舞台参考校方照片。侧背立面、屋顶、层数和容量为占位。 |
| **合计** | **46** | **25** | **7** | **305** | **10 个单体或建筑群，其中两组尚未按每座分别测绘。** |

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

要行走、开门、上楼和操控设备，请运行网页版。独立 GLB 是供引擎加载的静态建筑与场地，网页按位置添加室内陈设、标牌、交互与碰撞。完整 Blender 工程另附静态陈设，方便逐层编辑。

1. 用 Blender 打开 [assets/campus.blend](assets/campus.blend)，在大纲视图按楼栋选择主体、立面、挑檐、屋顶、梯间、房间、场馆或铺地。完整工程包含 730 个网格对象，其中 502 个是可编辑陈设。网页生成的标牌文字、灯光效果与动作为运行时内容。
2. [geometry.py](tools/geometry.py) 控制入口、楼层依据和基础几何。[floorplan.py](tools/floorplan.py) 定义房间、梯间和电梯。[boxue.py](tools/boxue.py) 记录博学楼 A–D 座房号与参考出处。[studies.py](tools/studies.py) 将实验室与教室记录分配到占位房间。[artplan.py](tools/artplan.py) 定义德馨楼房间与阶梯座区。[libraryplan.py](tools/libraryplan.py) 定义南馆使用分区、报告厅和两处挑空，[library.py](tools/library.py) 生成门厅。[lakeplan.py](tools/lakeplan.py) 和 [lakefront.py](tools/lakefront.py) 联合定义临湖外梯、栏杆和外廊。[architecture.py](tools/architecture.py)、[interiors.py](tools/interiors.py) 和 [auditoria.py](tools/auditoria.py) 生成外立面、门窗、楼板开口、楼梯与会场。[gardens.py](tools/gardens.py) 生成 B、D 和崇实楼内院，开口、绿化和地图落点共用参数。[grounds.py](tools/grounds.py)、[landmarks.py](tools/landmarks.py) 和 [bicycles.py](tools/bicycles.py) 生成道路周边、桥、地标与停车带。
3. `siteId`、`source` 和 `placeholder` 标明地物、出处与限制。`osmLevels` 保留原层数标签，图书馆另有 `listedLevels` 和 `floorGuide`。预览陈设可按 `roomKey` 和 `roomLabel` 检索，长名称会在 Blender 大纲视图中简写。层间距、踏步高、车道宽度等是设计参数。街景和室内的碰撞与楼层参照 [data/walk.json](data/walk.json)，字段见[数据说明](data/README.md)。
4. 手工导出网页模型时排除带 `previewOnly` 的漫游陈设，选择 glTF 2.0、GLB、+Y Up，开启自定义属性并保留署名，关闭 Draco 压缩。保留物体名称、世界位置、秋千转轴、伸缩门铰点和钟表指针原点。改门位、楼层和家具时同步更新生成脚本，否则碰撞和地图会错位。

### 可复现构建

已用 Blender 4.3.2、Node.js 24 和 Python 3 验证。完整构建由 Blender 调用 PATH 中的 `node`，无需安装 npm 包。下列命令会覆盖 `assets/campus.blend`、`assets/campus.glb`、`data/walk.json` 和离线包。请先另存手工编辑的版本。

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/build.py
blender -b assets/campus.blend --python-exit-code 1 -P tools/check-blend.py
python3 -B tools/check.py
python3 -B tools/test-rooms.py
python3 -B tools/test-headroom.py
npm test
python3 -B tools/pack.py
python3 -B tools/check-package.py
```

只重建建筑和场地时，可在第一条命令末尾加 `-- --shell-only` 跳过 Node.js。此时 Blender 工程省略静态陈设，第二条陈设检查不适用。网页仍会生成家具。仅修改前端或包内文档时，重新运行打包脚本即可。

### 浏览器如何加载场景

- [viewer.js](viewer.js) 通过 Three.js r171 加载 GLB，以正交相机和 OrbitControls 提供鸟瞰、俯视与拾取。[surfaces.js](surfaces.js)、[daylight.js](daylight.js) 与 [optics.js](optics.js) 生成材质、树冠、反射、光照和屏幕空间环境光遮蔽。[visibility.js](visibility.js) 按空间分块裁剪，低帧率时会降低移动中的画质。
- [walk.js](walk.js) 管理第一人称视角和交互。[collision.mjs](collision.mjs) 按区域检测墙体、柱、家具、门扇、树干与栏杆。[levels.mjs](levels.mjs) 记录所处楼层、楼梯及平台。[route.mjs](route.mjs) 搜索可行走的路线，沿途经过与手动移动相同的碰撞检测。
- [minimap.js](minimap.js) 与 [floormap.js](floormap.js) 分别用于校园和楼内选点。[roomindex.mjs](roomindex.mjs) 生成楼层索引和出处链接。[interior.js](interior.js)、[roomkit.mjs](roomkit.mjs) 和 [labkit.mjs](labkit.mjs) 按需实例化房间和设备。[artkit.mjs](artkit.mjs) 生成艺术楼陈设，和 [space.mjs](space.mjs) 共用阶梯参数。[artbench.js](artbench.js) 和 [crafts.js](crafts.js) 用旋转面、挤出几何和程序纹理制作、展示及导出手作。独立作品 GLB 保存网格、基础颜色贴图与造型参数，凹凸效果只在预览中显示。[roommedia.js](roommedia.js) 用 Canvas 绘制模拟课件、波形和演播布景。[props.mjs](tools/props.mjs) 复用陈设参数，为 Blender 生成静态预览。
- [boxue.mjs](boxue.mjs) 生成博学楼会议室、报告厅、课桌和顶棚。[joinery.js](joinery.js) 生成木纹和桌面反射。相机移动时暂停反射刷新，静止后只计算所在房间。投影幕依操作展收，Blender 中保留完全展开的形态。
- [librarykit.mjs](librarykit.mjs) 生成阅览区、书库、展陈、报告厅等陈设。[libraryfoyer.js](libraryfoyer.js) 提供读者服务台和柜门，[foyermirror.js](foyermirror.js) 使用独立渲染层生成局部倒影。[reader.js](reader.js) 实现原创读本、取书、随身阅读和归还。
- [stage.js](stage.js) 处理场馆灯光与座位，[bicycle.js](bicycle.js) 和 [cycling.mjs](cycling.mjs) 处理骑行。[foley.js](foley.js) 在本机合成脚步、开门和铃声。音效默认关闭，不包含音乐或采样录音。

## 复核与贡献

更新平面数据时，按[原始查询说明](docs/sources.md#平面数据)保存 XML 到仓库外，再生成候选文件比较。提取器默认使用 XML 的 UTC 修改日，也可传 `--retrieved YYYY-MM-DD`。上游变更外环顶点次序后需要复核门位、楼梯、立面和桥位。请勿将推定的门洞、房间或路线回填 OSM。

```sh
python3 -B tools/extract.py ../raw.osm -o ../candidate.json
diff -u data/campus.json ../candidate.json
```

`npm test` 使用 Node.js 检查碰撞、楼梯、房间、骑行、伸缩门铰点、内院开口、地图投影和路线。`test-rooms.py` 核对逐室记录、面积及墙体是否交叉。`test-headroom.py` 直接在 GLB 网格上检查踏面与净高。测试只能验证虚拟空间的几何和通行。已具备 Python Playwright 与支持 WebGL 2 的 Chromium 时，可从仓库根目录运行浏览器回归。

```sh
# 断网载入 ZIP 中的 HTML，验证地图、进出建筑与交互
python3 -B tools/test-viewer.py
python3 -B tools/test-storeys.py
python3 -B tools/test-storeys.py --phone
python3 -B tools/test-labs.py
python3 -B tools/test-labs.py --phone
python3 -B tools/test-boxue.py
python3 -B tools/test-boxue.py --phone
python3 -B tools/test-arts.py
python3 -B tools/test-arts.py --phone
python3 -B tools/test-library.py
python3 -B tools/test-library.py --phone

# 已在本机 8000 端口启动静态服务时
python3 -B tools/test-travel.py --url http://127.0.0.1:8000/
python3 -B tools/test-storeys.py --url http://127.0.0.1:8000/
```

欢迎提交 [Issue](https://github.com/chy20070906-eng/gdufs-south-campus-3d/issues) 或 Pull Request，注明楼栋、朝向、日期、公开来源、作者、许可和修改点。未获转载许可的材料请只提供可公开访问的出处，避免提交含有可识别人物或个人信息的照片。

**优先补证** 的内容包括 A、C 架空边界与首层房间，B 座钟楼位置，各楼楼梯与连廊，D 座和场馆背立面，E–G 及实验楼分座边界，过湖桥型和路口设施。宿舍、食堂、行政办公区、运动场、校外道路及其他校区不在本阶段范围内。

## 开源许可

原创代码与说明文档采用 [MIT](LICENSE)，原创模型美术及渲染采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，OSM 衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。[Three.js 0.171.0](vendor/three/LICENSE) 保留原 MIT 声明。署名示例、标识和第三方许可范围见 [NOTICE.md](NOTICE.md)。
