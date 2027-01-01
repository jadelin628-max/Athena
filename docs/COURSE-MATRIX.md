# 课程覆盖矩阵

按教学主题对齐，表中卡号用于定位内容源。教材编号按下方指定版本，考试类按大纲能力与教材模块归并，未指定章号的条目属于专题映射。每行列出一组可核查的卡片及下一项需验证的能力，不能据此推定整章已学完。

运行 npm run audit:courses -- --html 生成可离线检索的 backup/course-matrix.html，内含当前卡名和关联。运行 npm run audit:courses 可查看各章活动卡、关联覆盖、具有严格前置和可辨析对象的卡数。运行 node tools/audit-courses.mjs --json 可取得逐卡标题、关系、来源章节和待补项。维护时先更新对应科目 JSON，再同步本表锚点。词汇等独立内容不强制配对。

## 金融综合应用的跨科核对

本表只记录课程间的推导衔接。不同科目保持独立学习状态，跨科阅读不构成调度门槛。

| 主线 | 从基础到应用 | 独立核对与边界 |
|---|---|---|
| 数理 | 数三 lagrams、laproj → 统计 stquad、stinterval、reg05 | [山东大学 2017 统计学](https://www.yz.sdu.edu.cn/__local/D/51/B8/00F899FF87F84217D3428385332_EAFB8B16_6D7BC.pdf) 三（1）至（3）。方差比与均值差的假设不同。 |
| 计量 | 数三 laproj → 计量 mtproj、metricsb4x01、mtdepth2、mtasset | [MIT 广义矩讲义](https://ocw.mit.edu/courses/14-384-time-series-analysis-fall-2013/50b9c41b28a2447a4442069b4b976537_MIT14_384F13_lec6.pdf)。残差化能消掉线性控制项，不能据此证明工具有效。 |
| 资产定价 | 统计 stquad、nc26 → 投资 invb5x03、ivconsume、ivpricegap → 计量 mtasset | [MIT 状态定价](https://live.ocw.mit.edu/courses/15-450-analytics-of-finance-fall-2010/5400591d3f74831b80abc10a288282f6_MIT15_450F10_rec01.pdf)。分别核对可复制性、最优持仓条件和可检验矩限制。 |
| 公司金融 | 投资 ivdepth1 → 公司金融 cfoption。现金流分配经 cs01、cs02 到 cftaxcase | [南京理工大学 2023 金融学综合](https://gs.njust.edu.cn/_upload/article/files/e3/86/bd4e5ac34400905a1d9324e71695/844a04de-c0da-44f7-acf6-bb7b7de87074.pdf) 四（3）与[纽约大学资本结构讲义](https://pages.stern.nyu.edu/~adamodar/pdfiles/cfovhds/cfpacket2spr21.pdf)。分开当期分配和均衡估值。 |
| 宏观与货币 | 宏观 macfiscal、macrob3x02 → 货币 monb7x05、mopolmix | 南京理工大学经济学原理 [2021 卷](https://gs.njust.edu.cn/_upload/article/files/5f/c5/7548303f436597689a6e7ed77163/34e07458-063c-4b6c-a45d-8c6338cd3115.pdf) 二（8）、[2023 卷](https://gs.njust.edu.cn/_upload/article/files/e3/86/bd4e5ac34400905a1d9324e71695/dfae8558-2705-4dbb-96e1-2b1108d72753.pdf) 二（2）及 [MIT 联立均衡讲义](https://ocw.mit.edu/courses/15-012-applied-macro-and-international-economics-spring-2011/34a6d1f233ff0174f9796a0c17f08390_MIT15_012S11_lec03.pdf)。区分利率固定、货币量固定与政策组合。 |

## 行测 · xingce

[国考公共科目大纲](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)按六部分划分，增长贡献和拉动口径见[国家统计局](https://www.stats.gov.cn/zs/tjws/tjbk/202301/t20230101_1912957.html)，通用题型另参照[《行测》上下册](https://detail.youzan.com/show/goods?alias=1yhioltnz4l0sze&from_source=gbox_seo)。省考以当地当期大纲为准。政治、法律与经济专题参照[政府工作报告](https://www.miit.gov.cn/xwfb/szyw/art/2025/art_80750bd0f4e54e31b3ceb8d3db3a7672.html)、[立法法第104条](https://www.spp.gov.cn/spp/fl/202303/t20230314_608394.shtml)、[行政处罚法第20、21、37条](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/tzsbs/art/2023/art_3712fbfaaed942b3b6b66f14d5288723.html)、[国家统计局价格口径](https://www.stats.gov.cn/zs/tjws/tjzb/202301/t20230101_1903788.html)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| cp | 政治理论与哲学基础 | cp01 cp02 xcx034 | 政策工具与约束条件 |
| cl | 常识判断·法律 | cl01 cl11 xcx035 xcx046 | 行政处罚追责期限 |
| ce | 常识判断·经济 | ce01 ce02 xcx036 | 季调与年化比较 |
| ch | 常识判断·人文历史 | ch01 ch02 xcx037 | 历代选官的变化 |
| ct | 常识判断·科技 | ct01 ct02 xcx038 | 电磁感应 |
| cg | 常识判断·地理国情 | cg01 cg02 xcx039 | 地形剖面图 |
| cm | 常识判断·管理 | cm01 cm02 xcx040 | 行政授权与委托 |
| yy | 片段阅读和语句表达 | yy16 yy24 xcx026 xcx027 xcx041 | 多人引语的省略 |
| sl | 行程与工程 | sl11 sl12 xcx030 xcx031 xcx042 | 往返途中折返 |
| pd | 逻辑判断 | pd19 pd27 xcx028 xcx029 xcx043 xc5a | 多重条件的充分性 |
| zl | 资料分析 | xcbasecmp xcroundbound zl05 zl18 xcx032 xcx033 xcx044 xcx047 xc5b | 跨期区间比较 |
| ys | 大纲·注意事项与时间管理 | ys01 xcx022 xcx045 | 地区卷模块差异 |

## 申论 · shenlun

以[国考能力要求](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)为主，参照[《申论的规矩》目录](https://blog.sina.com.cn/s/blog_98a89ba70101fhxi.html)按任务拆分。[公共科目考试大纲](https://www.forestry.gov.cn/c/www/gsgg/645383.jhtml)用于核对作答范围。方法卡不代表官方评分细则。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| yd | 阅读理解·任务拆分 | slproof yd09 slx031 slx039 sl5a | 不同来源可信度判断 |
| gk | 归纳概括·变化与特征 | gk07 gk08 slx032 slx040 | 变化中的群体差异 |
| fx | 综合分析·比较与启示 | fx04 fx05 slx033 slx034 slx041 slx048 | 多因一果 |
| dc | 解决问题·权限与执行 | slactcheck dc12 slx035 slx042 slx049 sl5b | 跨部门执行评估 |
| gc | 贯彻执行·面向公众行文 | gc01 slx016 slx036 slx043 | 图示转文字 |
| wz | 文章写作·论证 | wz28 slx037 slx044 | 反驳中的替代方案 |
| bd | 文字表达·压缩 | bd13 slx038 slx045 | 限字多任务分配 |
| pf | 作答要求与自查 | pf01 pf02 slx046 | 答题卡版面要求 |
| zt | 应用主题·公共治理 | zt01 slx028 slx047 | 政策执行反馈 |

## 韩语 · kr

基础单元参照[世宗韩国语 1A](https://nuri.iksi.or.kr/front/cms/contents/layout2/learningsejong/detail.do?csCmsMastrSeq=15203&menuSn=649)，语法与词条参照[韩国语基础词典](https://krdict.korean.go.kr/)及[逐卡出处](../content/korean-sources.json)。写作参照[TOPIK II 写作说明](https://exam.topik.go.kr/nasdata/webnas/raonkeditordata/uploadId/2024/02/20240227_175504804_07236.pdf)。高级专题独立编排，不按词条数判定等级。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| hw | 1A 入门·韩文字母与读音 | ys04 ys06 ys07 kgl001 | 紧音化听辨 |
| gram | 基础语法·请求许可、禁令、时间 | ys34 kga011 kga012 kga013 kga016 | ㅂ变则 |
| gmid | 中级语法·转换和使令 | krx029 kga014 kga015 kga017 | 多义使动词 |
| gadv | 高级语法·论述语体 | krx039 krx054 kga018 kl5a | 书面因果连接 |
| dial | 1A 自我介绍与生活会话 | ys43 ys44 kgl002 | 临时变更约定 |
| vocab | 1A 人物与日常词汇 | ys69 ys70 kgl003 | 时间段搭配 |
| vadv | 词典·主题词汇 | krx055 krx056 kgl004 | 调查研究术语 |
| topik | TOPIK II 写作·补句、图表、论述 | kgw001 kgw002 kgw003 kgw004 kgw005 kgw006 kl5b | 跨段推论训练 |
| cult | 敬语与称谓 | ys79 ys80 kgl005 | 间接敬语 |

## 公司金融 · corp

投资学与公司金融共用[原卷及公开数据复算](labs/FINANCE-LAB.md)，区分市场数据、课程练习与校方考试。

资本预算与资本结构交叉考核参考纽约大学 Stern [测验二](https://pages.stern.nyu.edu/~adamodar/pdfiles/cfexams/CFQuiz2Spr23.pdf)与[测验三](https://pages.stern.nyu.edu/~adamodar/pdfiles/cfexams/CFQuiz3Spr23.pdf)。

主要参照 [OpenStax Principles of Finance](https://assets.openstax.org/oscms-prodcms/media/documents/PrinciplesofFinance-WEB.pdf) 和 [Damodaran 估值讲义](https://pages.stern.nyu.edu/adamodar/pdfiles/eqnotes/dcfall2pg.pdf)。资本预算、融资与现金管理详见 [16.4](https://openstax.org/books/principles-finance/pages/16-4-alternative-methods)、[18.3](https://openstax.org/books/principles-finance/pages/18-3-pro-forma-financials)、[第 19 章](https://openstax.org/books/principles-finance/pages/19-summary)。

控制权与融资专题参照[并购估值](https://pages.stern.nyu.edu/~adamodar/pdfiles/AcqValn.pdf)与[调整现值](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/valquestions/apv.htm)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| tv | 第 7–8 章·时间价值 | cfbase1 cfbase2 cfbase3 cfbase4 tv02 tv03 tv04 cfx037 corpb3x01 corpb3x09 | 非整期折现 |
| sec | 第 10–11 章·债券与股票 | cfbase11 sec01 sec04 cfx038 cfx045 cf5a cf5b corpb3x02 corpb3x10 | 信用期权联合估值 |
| cb | 第 16、18 章·项目评价与预测 | cfoption cftiming cb01 cfx029 cfx030 cfx031 cfx032 cfx039 cfx046 corpv709 corpb3x11 | 多期放弃权 |
| rr | 第 15 章·风险和收益 | cfbase6 cfbase7 rr02 rr05 cfx040 corpb3x12 | 同业风险调整 |
| cs | 第 17 章·融资结构 | cftaxcase cfdebt1 cfdur1 cfdistress cfbase8 cfbase9 cs05 ap01 cfx036 cfx041 corpb3x05 corpb3x13 | 破产清偿顺序 |
| div | 股权估值延伸·股利与回购 | cfplan2 cfbase12 div01 div03 cfx042 corpb3x06 corpb3x14 | 多次配股衔接 |
| wc | 第 19 章·营运资本 | cfplan1 cfbase5 wc01 cfx033 cfx034 cfx035 cfx043 corpv712 corpb3x15 | 循环授信费用 |
| ma | 治理与并购估值延伸 | cfbase10 ma01 ma03 cfx024 cfx044 corpb3x08 | 或有对价 |

## 投资学 · inv

组合选择、因子暴露与期权参考 [MIT 15.433 试卷及参考解](https://ocw.mit.edu/courses/15-433-investments-spring-2003/pages/exams/)。

复制与扩散定价分别参照 MIT [单期市场模型](https://ocw.mit.edu/courses/18-642-topics-in-mathematics-with-applications-in-finance-fall-2024/mit18_642_f24_lec02_2.pdf)和[随机微积分与期权定价](https://www.ocw.mit.edu/courses/15-450-analytics-of-finance-fall-2010/0d1260b891a96241316d883d4f5bfaec_MIT15_450F10_lec02.pdf)。

指数与组合专题参照[指数计算](https://www.spglobal.com/spdji/tc/documents/methodologies/methodology-index-math.pdf)、[多因子风险](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/using-multifactor-models)与[负债驱动策略](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/liability-driven-index-based-strategies)。

参照 [Bodie 等 Investments 第 13 版](https://info.mheducation.com/rs/128-SJW-347/images/Bodie_Preface_Investments_13e.pdf#page=5)，专题参照 CFA Institute 的[证券指数](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/security-market-indexes)、[投资政策](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/basics-of-portfolio-planning-and-construction)、[期权复制](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/option-replication-using-put-call-parity)和[期货套保](https://www.cfainstitute.org/sites/default/files/-/media/documents/book/rf-publication/2013/rf-v2013-n3-1-pdf.pdf#page=47)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| mk | 第 1–4 章·市场与工具 | ivbase1 ivbase9 mk06 ivx034 ivx035 ivx042 invb3x01 invb3x08 | 指数换样冲击 |
| pt | 第 5–7、25 章·组合与分散 | ivcal1 ivbase2 ivbase3 ivbase4 ivbase10 pt01 pt02 pt08 ivx043 ivx050 invb3x02 invb3x09 | 动态汇率套保 |
| cm | 第 8–10、13、17 章·定价与实证 | ivconsume ivpricegap ivfactor ivneutral ivbase7 ivdepth1 ivdepth2 invb5x01 invb5x03 cm01 cm02 ivx015 ivx044 invb3x03 invb3x10 | 因子轮动 |
| em | 第 11–12、18 章·效率与估值 | em01 em03 ivx017 ivx045 invb3x04 | 事件窗稳健性 |
| fi | 第 14–16 章·固定收益 | ivbase5 fi02 fi04 ivx033 ivx046 ivx049 invb3x05 invb3x11 | 非平行曲线变动 |
| dr | 第 20–23 章·期权和期货 | ivdiv1 ivbase6 ivdepth3 ivdepth4 ivdepth5 ivdepth6 dr04 ivx039 ivx040 ivx041 ivx047 invb3x06 invb3x12 | 障碍期权损益 |
| pe | 第 24、26–28 章·绩效与政策 | ivfee ivbase8 pe02 ivx036 ivx037 ivx038 ivx048 ivx051 iv5a iv5b invb3x07 invb3x13 | 约束风险平价 |

教材第 19 章财报分析与财报科有交叉，需核对跨科先修，暂不按投资学独立覆盖计入。

## 计量经济学 · metrics

[独立数据任务与六项复算](labs/METRICS-LAB.md)单独记录实证能力，原卷覆盖仍按题库统计。

测量误差、控制变量与面板比较对照 [MIT 14.382 2004 年期末卷](https://ocw.mit.edu/courses/14-382-econometrics-spring-2017/fd346353bb7a2807f0c34d429ad206fc_MIT_14_382S17_Final04.pdf) 第 2、3 题。

有限样本推断参考 [MIT 14.382 期中卷](https://ocw.mit.edu/courses/14-382-econometrics-spring-2017/cdc4509ac2df5df8f6f0a018607f92f6_MIT_14_382S17_midterm06.pdf)。

工具变量的解释边界参照 [Imbens 与 Angrist](https://www.nber.org/papers/t0118)，加权与检验参照 [MIT 广义矩讲义](https://www.ocw.mit.edu/courses/14-385-nonlinear-econometric-analysis-fall-2007/2d9ba545c27ee6942947ed6911e333ee_notes_gmm.pdf)。

[The Effect](https://www.theeffectbook.net/)

| 章节 | 能力单元 | 卡片锚点 | 后续深化 |
|---|---|---|---|
| unit1 | 因果问题与识别 | mtbase1 mtbase2 metrics01 metrics02 metrics03 metrics04 metricsb3x01 | 敏感性界限 |
| unit2 | 回归与误差结构 | mepartial meiv mtproj mtblue mtasym mttest mtmin mtbase3 mtbase4 mtbase5 mtbase6 metrics05 metrics06 metrics07 metrics08 metricsb3x02 | 测量误差 |
| unit3 | 面板与政策评估 | mefe mtbase7 metrics09 metrics10 metrics11 metrics12 metricsb3x03 | 动态面板 |
| unit4 | 工具变量 | mtbase8 metrics13 metrics14 metrics15 metrics16 mtdepth1 mtasset mtdepth2 mtdepth3 | 弱识别下的多工具推断 |
| unit5 | 断点与局部比较 | mtbase9 metrics17 metrics18 metrics19 metrics20 metricsb3x05 | 离散门槛偏误界 |
| unit6 | 稳健性与推广 | metrics21 metrics22 metrics23 metrics24 metricsv812 | 结构估计 |

## 数据结构与算法 · dsa

[Open Data Structures](https://opendatastructures.org/)

| 章节 | 能力单元 | 卡片锚点 | 后续深化 |
|---|---|---|---|
| unit1 | 成本模型与线性结构 | dsa01 dsa02 dsa03 dsa04 | 缓存模型 |
| unit2 | 查找与散列 | dsa05 dsa06 dsa07 dsa08 | 布隆过滤器 |
| unit3 | 有序树与优先队列 | dsa09 dsa10 dsa11 dsa12 | 红黑树 |
| unit4 | 排序与分治 | dsa13 dsa14 dsa15 dsa16 | 外部排序 |
| unit5 | 图搜索与优化 | dsa17 dsa18 dsa19 dsa20 | 最大流 |
| unit6 | 动态规划与证明 | dsa21 dsa22 dsa23 dsa24 | 近似算法 |

## 研究设计与学术写作 · research

[Harvard College Writing Center](https://writingcenter.fas.harvard.edu/anatomy-body-paragraph)、[Center for Open Science](https://www.cos.io/initiatives/prereg)

| 章节 | 能力单元 | 卡片锚点 | 后续深化 |
|---|---|---|---|
| unit1 | 问题与理论 | research01 research02 research03 research04 | 理论建模 |
| unit2 | 文献与证据 | research05 research06 research07 research08 | 系统综述 |
| unit3 | 设计与测量 | research09 research10 research11 research12 | 偏差评估 |
| unit4 | 分析计划 | research13 research14 research15 research16 | 贝叶斯分析 |
| unit5 | 论文论证 | research17 research18 research19 research20 | 图表报告 |
| unit6 | 复现与开放研究 | research21 research22 research23 research24 | 复现审查 |

## 博弈论 · games

[MIT 14.12](https://ocw.mit.edu/courses/14-12-economic-applications-of-game-theory-fall-2025/)

| 章节 | 能力单元 | 卡片锚点 | 后续深化 |
|---|---|---|---|
| unit1 | 策略与均衡 | games01 games02 games03 games04 | 均衡存在性 |
| unit2 | 混合与零和 | games05 games06 games07 games08 | 演化稳定性 |
| unit3 | 动态博弈 | games09 games10 games11 games12 | 谈判解 |
| unit4 | 重复与合作 | games13 games14 games15 games16 | 民间定理 |
| unit5 | 不完全信息 | games17 games18 games19 games20 | 完美贝叶斯均衡 |
| unit6 | 机制与拍卖 | games21 games22 games23 games24 | 最优拍卖 |

## 认知心理学 · cognition

[OpenStax Psychology 2e](https://openstax.org/books/psychology-2e/pages/8-1-how-memory-functions)

| 章节 | 能力单元 | 卡片锚点 | 后续深化 |
|---|---|---|---|
| unit1 | 实验与测量 | cognition01 cognition02 cognition03 cognition04 | 扩散模型 |
| unit2 | 知觉与注意 | cognition05 cognition06 cognition07 cognition08 | 注意瞬脱 |
| unit3 | 工作记忆 | cognition09 cognition10 cognition11 cognition12 | 执行控制 |
| unit4 | 长期记忆与学习 | cognition13 cognition14 cognition15 cognition16 | 记忆巩固 |
| unit5 | 概念与推理 | cognition17 cognition18 cognition19 cognition20 | 启发式判断 |
| unit6 | 元认知与调节 | cognition21 cognition22 cognition23 cognition24 | 元认知效率 |

## 货币金融学 · mon

资本监管三支柱参照[巴塞尔委员会框架](https://www.bis.org/publications/200101-consultation-basel-ii-new-basel-capital-accord)。

期限转换与挤兑参照 [Diamond 诺奖讲座](https://www.nobelprize.org/uploads/2025/03/diamond-lecture.pdf)。

[OpenStax 宏观经济学第 3 版](https://openstax.org/books/principles-macroeconomics-3e/pages/15-introduction-to-monetary-policy-and-bank-regulation)、[BIS 稳定融资](https://www.bis.org/committees/bcbs/basel-framework/standard/nsf/20/inforce/2019-12-15/published/2019-12-15)。单元按主题对照，延伸专题不代表指定考试范围。

| 章节 | 教材或专题 | 核查卡 | 待深化 |
|---|---|---|---|
| money | 第14章·货币与货币制度 | mobase1 mo04 monb3x01 | 货币统计重分类 |
| rate | 第15章·利率 | moyield mobase4 ra06 monb3x02 | 通胀互换基差 |
| bank | 第14章·银行与货币创造 | modeposit mobase2 mobase3 ba02 monb3x03 | 日内头寸压力 |
| cb | 第15章·中央银行与货币政策 | mofx2 cb03 monb3x04 | 利率走廊分层 |
| islm | 第12章·IS-LM 与总需求 | mobase6 mobase7 mopolmix is02 monb3x05 | 非线性挤出 |
| infl | 第9章·通货膨胀 | mobase5 in02 monb3x06 | 工资指数化 |
| fx | 第16章·汇率与国际金融 | mofx1 mobase9 fx01 monb3x07 | 多币种敞口 |
| reg | 巴塞尔流动性标准·金融监管与危机 | mopillar mobase8 modepth1 re02 monb3x08 | 压力下存款迁移 |

## 宏观经济学 · macro

跨期与增长考核采用 [MIT 14.05 的两份 2024 年期中卷](https://www.ocw.mit.edu/courses/14-05-intermediate-macroeconomics-fall-2025/lists/exams/)，年份按卷面记录。

[OpenStax 宏观经济学第 3 版](https://openstax.org/details/books/principles-macroeconomics-3e) 与 [MIT 14.02](https://ocw.mit.edu/courses/14-02-principles-of-macroeconomics-spring-2023/)。单元按主题对照，延伸专题不代表指定考试范围。

基础核对用 [BEA 核算口径](https://www.bea.gov/news/gdp-release-additional-information)、[BLS 劳动力定义](https://www.bls.gov/Cps/lfcharacteristics.htm)、[美联储公开市场操作](https://www.federalreserve.gov/monetarypolicy/bst_openmarketops.htm)。[MIT 14.02 课序](https://ocw.mit.edu/courses/14-02-principles-of-macroeconomics-spring-2023/video_galleries/1402-lecture-videos/) 第 2–7 讲对应核算、商品与金融市场，第 8–12 讲对应劳动与通胀，第 13–16 讲对应增长，第 17–21 讲对应开放经济。跨期与实证扩展分别参照 [MIT 14.451 第四章](https://ocw.mit.edu/courses/14-451-macroeconomic-theory-i-spring-2007/notes_ch_4.pdf) 和 [Jordà 与 Taylor 的局部投影综述](https://www.frbsf.org/research-and-insights/publications/working-papers/2023/07/local-projections-for-applied-economics/)。

| 章节 | 教材或专题 | 核查卡 | 待深化 |
|---|---|---|---|
| unit1 | 第6章·国民账户与价格 | macrof01 macrof02 macro01 macrof03 macro02 macrob3x01 | 链式指数 |
| unit2 | 第12章·消费、投资与总需求 | macfiscal maclife macro06 macrof09 macro07 macrof36 macrof38 macrob3x02 | 多期消费中的异质边际消费倾向 |
| unit3 | 第15章·货币、信用与总供求 | macrof33 macrof34 macrof35 macrof37 macro12 macrob3x03 | 非常规政策退出 |
| unit4 | 第8至9章·劳动市场与通胀 | macrof16 macro16 macro17 macro18 macrob3x04 | 失业流量核算 |
| unit5 | 第7章·长期增长与生产率 | macfactor macreturn macrof19 macro21 macro22 macrof39 macrof40 macrob3x05 | 增长路径分解 |
| unit6 | 第17至18章·财政与公共债务 | macro26 macrof22 macro27 macrob3x06 | 随机债务压力 |
| unit7 | 第16章·开放经济与政策约束 | macrof23 macro32 macro34 macrof42 macrob3x07 | 贸易条件冲击 |
| unit8 | 跨期扩展·跨期决策与政策评估 | macrof26 macro36 macro37 macrof27 macrof28 macro39 macrob3x08 | 消费约束异质性 |

## 微观经济学 · econ

[OpenStax 微观经济学第 3 版](https://openstax.org/books/principles-microeconomics-3e/pages/8-key-concepts-and-summary) 与 [MIT 14.01](https://ocw.mit.edu/courses/14-01sc-principles-of-microeconomics-fall-2011/)。单元按主题对照，延伸专题不代表指定考试范围。

| 章节 | 教材或专题 | 核查卡 | 待深化 |
|---|---|---|---|
| production | 第7章·生产理论 | pd09 econb3x01 | 多产出技术 |
| cost | 第7章·成本理论 | ecbase4 pd12 econb3x02 | 成本函数对偶 |
| profit | 第8章·利润最大化与供给 | ecbase5 pd20 econb3x03 | 随机退出 |
| consumer | 第6章·消费者行为理论 | ecbase1 ecbase2 ecbase3 cu08 econb3x04 | 预算折点 |
| demand | 第5章·需求理论 | el04 econb3x05 | 网络需求 |
| slutsky | 消费者选择·斯勒茨基方程与显示偏好 | cu12 econb3x06 | 显示偏好检验 |
| uncertainty | 不确定性·不确定性 | ecbase7 un01 econb3x07 | 随机占优 |
| equilibrium | 交换均衡·一般均衡 | ecbase8 wf08 econb3x08 | 生产交换联立 |
| welfare | 福利分析·福利经济学 | wf03 econb3x09 | 次优问题 |
| competition | 第8章·完全竞争市场 | mk02 econb3x10 | 行业长期供给 |
| monopoly | 第9章·垄断 | mk06 econb3x11 | 耐用品定价 |
| oligopoly | 第10章·寡头垄断 | mk18 econb3x12 | 差异化定价 |
| game | 策略互动·博弈论 | ecbase6 gm02 econb3x13 | 混合策略精炼 |
| moncomp | 第10章·垄断竞争 | mk14 econb3x14 | 进入过度 |
| factor | 第14章·要素市场 | cu35 econb3x15 | 搜寻工资 |
| externality | 第12至13章·外部性与公共物品 | fl02 econb3x16 | 动态排污许可 |
| information | 第16章·信息经济学 | fl12 econb3x17 | 多维筛选 |
| firm | 合约扩展·企业理论 | ec08 econb3x18 | 不完全合约 |
| auction | 拍卖扩展·拍卖理论 | gm16 econb3x19 | 关联价值 |

## 统计学 · stats

[OpenStax 统计学第 2 版](https://openstax.org/details/books/introductory-statistics-2e) 和 [MIT 18.05](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/)。单元按主题对照，延伸专题不代表指定考试范围。

| 章节 | 教材或专题 | 核查卡 | 待深化 |
|---|---|---|---|
| describe | 第2章·描述统计 | stbase1 de01 statsb3x01 | 厚尾位置估计 |
| prob_basic | 第3章·随机事件与概率 | stmove stbase2 pb07 statsb3x02 | 多信号依赖 |
| dist | 第4至6章·随机变量及分布 | rv01 statsb3x03 | 混合分布 |
| multidim | 联合分布·多维随机变量 | mv01 statsb3x04 | 尾部依赖 |
| numchar | 期望与方差·数字特征 | stquad stbase3 nc01 statsb3x05 | 重尾矩条件 |
| limit | 第7章·大数定律与中心极限定理 | stbase7 ll01 statsb3x06 | 非同分布极限 |
| sampling | 第7章·抽样分布 | stinterval stbase4 sm02 statsb3x07 | 有限总体校正 |
| estimation | 第8章·参数估计 | stbase5 est07 statsb3x08 | 轮廓似然 |
| testing | 第9至11章·假设检验 | stbase6 test01 statsb3x09 | 序贯检验 |
| regress | 第12至13章·方差分析与回归 | reg02 statsb3x10 | 异方差检验 |

## 会计学基础 · acct

[OpenStax 财务会计](https://openstax.org/books/principles-financial-accounting/pages/2-key-terms) 与 [IFRS 准则索引](https://www.ifrs.org/issued-standards/list-of-standards/)。单元按主题对照，延伸专题不代表指定考试范围。

| 章节 | 教材或专题 | 核查卡 | 待深化 |
|---|---|---|---|
| gen | 概念框架·总论与信息质量 | acbase1 acbase2 acbase3 ac02 acctb3x01 | 定性重要性复核 |
| dbl | 第3章·借贷记账法 | acbase4 ac05 acctb3x02 | 复合分录 |
| cyc | 第4章·会计循环 | acbase5 ac12 acctb3x03 | 试算表更正 |
| ca | IAS2·流动资产 | ca07 acctb3x04 | 合同存货估计 |
| nca | IAS16·非流动资产 | nc04 acctb3x05 | 分部件折旧 |
| lia | IAS37·负债 | li05 acctb3x06 | 折现率重估 |
| eq | IAS32·所有者权益 | eq04 acctb3x07 | 发行成本分配 |
| rev | IFRS15·收入费用利润 | re01 acctb3x08 | 可变对价约束 |
| rpt | IAS7·财务报告 | acbase6 rp03 acctb3x09 | 筹资负债附注 |
| adj | IAS10·会计调整 | ad02 acctb3x10 | 持续经营判断 |

## 财务报表分析 · fsa

[CFA 一级主题](https://www.cfainstitute.org/sites/default/files/docs/programs/cfa-program/2026-l1-topics-combined.pdf) 和 [OpenStax 金融学](https://openstax.org/details/books/principles-finance)。单元按主题对照，延伸专题不代表指定考试范围。

| 章节 | 教材或专题 | 核查卡 | 待深化 |
|---|---|---|---|
| stmt | 报表勾稽·三大报表结构 | fsbase1 fsbase2 st05 fsab3x01 | 集团抵销 |
| ratio | 第6章·比率分析 | ra01 fsab3x02 | 授信条款约束 |
| dupont | 第6章·杜邦与分析体系 | du02 fsab3x03 | 跨行业拆解 |
| cash | 现金流量表·现金流分析 | fsbase3 fsbase4 ca04 fsab3x04 | 反向保理识别 |
| quality | 报告质量·盈余质量与操纵 | fsbase6 qu02 fsab3x05 | 收入审计抽样 |
| val | 权益估值·估值衔接与行业 | fsbase5 va01 fsab3x06 | 非经营资产重估 |
