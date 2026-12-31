# 三国演义 · 江山如画

[翻开连环画](https://mangooding.github.io/SANGUO/#album/1)　·　[赤壁巡游](https://mangooding.github.io/SANGUO/#lake)　·　[三国群英图](https://mangooding.github.io/SANGUO/#scroll)　·　[人物志](https://mangooding.github.io/SANGUO/#book)

[![曹操、刘备、诸葛亮、孙权与关羽，江天帆影下的五人合绘](art/banner.webp)](https://mangooding.github.io/SANGUO/)

桃园里三人刚拜过天地，江面上王濬的楼船还要近百年才会驶到石头城。六卷二十四幅彩绘，跟着这段故事从头读到尾。也可以从[草船借箭](https://mangooding.github.io/SANGUO/#album/10)翻起，点开鲁肃，看看在雾中陪他坐船的那个人。

## 翻画、游江、认人

- **连环画**选绘百二十回本的二十四个场面，每幅有图说、人物和原著回目。点击画面放大，按左右方向键或在手机上横滑翻页。打开目录可以跳读。每幅都有独立网址。
- **赤壁巡游**共有六景，每景十二秒。从序幕点「赤壁巡游」会同时开启器乐配乐。拖动环视，滚轮或双指缩放，按空格暂停或继续。点场景中的头像查阅人物。没有 WebGL 时自动改用平面插画。
- **三国群英图**合绘全册 1240 人，每人都有单独绘制的彩色绣像。可拖动、缩放、搜索定位，点画像进入人物卡。点「存为画像」可保存单人像，也可[下载整幅群英图](art/scroll.jpg)。
- **人物志**收录 1240 篇人物小传，可按回目翻查，也支持按阵营、姓名、表字、身份和小传中的情节查找。从连环画或群英图点开人物，也能读到小传。48 位主要人物分两段讲述生平。每张卡分列「出场回目」和「仅被提及」。点回目打开本回全文，直接定位至人物相关语句。试读[诸葛亮](https://mangooding.github.io/SANGUO/#book/诸葛亮)、[貂蝉](https://mangooding.github.io/SANGUO/#book/貂蝉)和[祝融夫人](https://mangooding.github.io/SANGUO/#book/祝融夫人)。
- **原著阅读**里，回目和正文中的朱色人名都能点开人物卡，关闭后回到原来的位置。试读[第四十二回](https://mangooding.github.io/SANGUO/reader.html?chapter=42&name=钟绅)，点「张翼德」「刘豫州」或「子龙」看各自的小传。点顶栏「人名」可隐藏或恢复标记。

试着从[刘备的小传](https://mangooding.github.io/SANGUO/#book/刘备)点「关羽」，再从关羽的小传点「曹操」。点左上角的「‹ 关羽」就能回到关羽，再点「‹ 刘备」回到起点。浏览器后退键也能逐级返回，按 Esc 或点「×」直接关闭整组卡片。

小传中的朱色人名和下方的关系图都能打开人物卡。箭头「←」标明从对方名下补入的关系。按左右键换人，返回时会恢复之前的阅读位置、回目折叠状态和关系图页码。

名录按小说情节编写，含 **2,106 条有方向的关联**。同一对人物可以从双方各记一笔。[逐回核对表](research/逐回核对.md)列出各回出场及提及人数。试读[第四十二回](https://mangooding.github.io/SANGUO/#book/42)的[钟缙](https://mangooding.github.io/SANGUO/#book/42/钟缙)和[钟绅](https://mangooding.github.io/SANGUO/#book/42/钟绅)。详见[编目与画稿说明](research/编目与画稿.md)。

## 本地阅读和校订

下载仓库并解压，直接打开 [index.html](index.html) 即可离线阅读。也可在目录中运行 `python -m http.server 8000`，访问 `http://localhost:8000`。插画、字体、三维库、配乐和百二十回原文均在本地。人物卡可离线查阅原文。每回文末另有维基文库对读链接。

| 文件 | 用途 |
| --- | --- |
| [蜀吴南中](data/shu-wu.json) · [魏晋](data/wei-jin.json) · [汉室群雄](data/han-qun.json) | 小传、称谓、回目和人物关系 |
| [补录人物](data/supplement.json) · [逐回索引](data/chapters.json) | 新增小传和各回人物名单 |
| [原文](data/text/) · [阅读页](reader.html) | 各回正文、人物定位词及阅读入口 |
| [称谓校订](data/reader-names.json) · [人名识别](tools/identify.cjs) | 表字、别名、同名辨认和原句例外 |
| [小传称谓校订](data/biography-names.json) · [小传人名识别](tools/biographies.cjs) | 小传内的人名链接、同名人物和地名排除 |
| [人物彩像次序](data/portraits.json) | 名称与图号一一对应，首张图号为 1 |
| [连环画](js/album.js) | 六卷目录、图说、翻页与人物链接 |
| [赤壁](js/lake.js) | 船楼、旗帜、江面倒影、雾气、火光与相机运动 |
| [人物绣像](art/people/) · [群英图](js/group.js) | 1240 幅人物彩像、画卷排布和定位 |

编目工具只用 Node.js 内置模块。在仓库根目录运行 `node tools/catalog.cjs` 校验画像、关系、回目、原文定位、画页和姓名并重建 `data/cast.js` 和 `data/links.js`。运行 `node tools/test-reader.cjs` 检查原文人名链接。替换人物彩像或江景后运行 `node tools/offline.cjs` 更新离线贴图。双击本地 `index.html` 打开离线版，进入「群英图」保存合影并替换 `art/scroll.jpg`。线上版先展示这幅合影，放大后再载入可见人物的单幅彩像。如发现异文或遗漏，欢迎附版本和回目[提出校订](https://github.com/mangooding/SANGUO/issues)。

## 制作与许可

沿用同系列[《水浒世界》](https://github.com/mangooding/SHUIHU)的交互方式。封面、画页、江景和 1240 张人物绣像由 ImageGen 生成。配乐由 Sound 生成。人物容貌、服饰和建筑均为艺术想象。

项目代码采用 [MIT 许可](LICENSE)。小说原著为公版作品，电子文本来源及整理说明见[逐回核对](research/逐回核对.md)。Three.js r160 保留[原 MIT 许可](vendor/THREE-LICENSE.txt)，马善政楷书保留 [SIL Open Font License](type/OFL.txt)。
