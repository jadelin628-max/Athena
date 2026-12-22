# 五科课程覆盖矩阵

按教学主题对齐，表中卡号用于定位内容源。教材编号按下方指定版本，考试类按大纲能力与教材模块归并，未指定章号的条目属于专题映射。每行列出一组可核查的卡片及下一项需验证的能力，不能据此推定整章已学完。

运行 npm run audit:courses -- --html 生成可离线检索的 backup/course-matrix.html，内含当前卡名和关联。运行 npm run audit:courses 可查看各章活动卡、关联覆盖、具有严格前置和可辨析对象的卡数。运行 node tools/audit-courses.mjs --json 可取得逐卡标题、关系、来源章节和待补项。维护时先更新对应科目 JSON，再同步本表锚点。词汇等独立内容不强制配对。

## 行测 · xingce

[国考公共科目大纲](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)按六部分划分，通用题型另参照[《行测》上下册](https://detail.youzan.com/show/goods?alias=1yhioltnz4l0sze&from_source=gbox_seo)。省考以当地当期大纲为准。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| cp | 政治理论与哲学基础 | cp01 cp02 | 政策原文与适用时间 |
| cl | 常识判断·法律 | cl01 cl11 | 法条生效日与例外 |
| ce | 常识判断·经济 | ce01 ce02 | 宏观统计指标的口径 |
| ch | 常识判断·人文历史 | ch01 ch02 | 同期史实与因果链 |
| ct | 常识判断·科技 | ct01 ct02 | 日常技术原理辨析 |
| cg | 常识判断·地理国情 | cg01 cg02 | 地图与区域推理 |
| cm | 常识判断·管理 | cm01 cm02 | 行政职责边界 |
| yy | 片段阅读和语句表达 | yy16 yy24 xcx026 xcx027 | 跨段观点归属 |
| sl | 行程与工程 | sl11 sl12 xcx030 xcx031 | 多段变速和停工约束 |
| pd | 逻辑判断 | pd19 pd27 xcx028 xcx029 | 多量词的嵌套否定 |
| zl | 资料分析 | zl05 zl18 xcx032 xcx033 | 同期口径变更 |
| ys | 大纲·注意事项与时间管理 | ys01 xcx022 | 分地区考试结构复核 |

## 申论 · shenlun

以[国考能力要求](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)为主，参照[《申论的规矩》目录](https://blog.sina.com.cn/s/blog_98a89ba70101fhxi.html)按任务拆分。方法卡不代表官方评分细则。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| yd | 阅读理解·任务拆分 | yd09 slx031 | 长材料证据追踪 |
| gk | 归纳概括·变化与特征 | gk07 gk08 slx032 | 多阶段变化的取舍 |
| fx | 综合分析·比较与启示 | fx04 fx05 slx033 slx034 | 机制反证 |
| dc | 解决问题·权限与执行 | dc12 slx035 | 资源冲突与优先级 |
| gc | 贯彻执行·面向公众行文 | gc01 slx016 slx036 | 渠道变化与无障碍表达 |
| wz | 文章写作·论证 | wz28 slx037 | 相反材料的完整回应 |
| bd | 文字表达·压缩 | bd13 slx038 | 保留数据比较口径 |
| pf | 作答要求与自查 | pf01 pf02 | 清查未经证实的评分规则 |
| zt | 应用主题·公共治理 | zt01 slx028 | 政策表述时效 |

## 韩语 · kr

基础单元参照[世宗韩国语 1A](https://nuri.iksi.or.kr/front/cms/contents/layout2/learningsejong/detail.do?csCmsMastrSeq=15203&menuSn=649)，语法与词条参照[韩国语基础词典](https://krdict.korean.go.kr/)及[逐卡出处](../content/korean-sources.json)。写作参照[TOPIK II 写作说明](https://exam.topik.go.kr/nasdata/webnas/raonkeditordata/uploadId/2024/02/20240227_175504804_07236.pdf)。高级专题独立编排，不按词条数判定等级。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| hw | 1A 入门·韩文字母与读音 | ys04 ys06 ys07 | 音变听辨 |
| gram | 基础语法·请求许可、禁令、时间 | ys34 kga011 kga012 kga013 | 不规则活用 |
| gmid | 中级语法·转换和使令 | krx029 kga014 kga015 | 使动与被动 |
| gadv | 高级语法·论述语体 | krx039 krx054 | 近义语尾语用差异 |
| dial | 1A 自我介绍与生活会话 | ys43 ys44 | 连续对话修补 |
| vocab | 1A 人物与日常词汇 | ys69 ys70 | 高频搭配与语音 |
| vadv | 词典·主题词汇 | krx055 krx056 | 学术词汇和搭配 |
| topik | TOPIK II 写作·补句、图表、论述 | kgw001 kgw002 kgw003 | 听读整篇与限时写作 |
| cult | 敬语与称谓 | ys79 ys80 | 正式场合称谓选择 |

## 公司金融 · corp

主要参照 [OpenStax Principles of Finance](https://assets.openstax.org/oscms-prodcms/media/documents/PrinciplesofFinance-WEB.pdf) 和 [Damodaran 估值讲义](https://pages.stern.nyu.edu/adamodar/pdfiles/eqnotes/dcfall2pg.pdf)。资本预算、融资与现金管理详见 [16.4](https://openstax.org/books/principles-finance/pages/16-4-alternative-methods)、[18.3](https://openstax.org/books/principles-finance/pages/18-3-pro-forma-financials)、[第 19 章](https://openstax.org/books/principles-finance/pages/19-summary)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| tv | 第 7–8 章·时间价值 | tv02 tv03 tv04 | 非等期现金流 |
| sec | 第 10–11 章·债券与股票 | sec01 sec04 | 期限结构定价 |
| cb | 第 16、18 章·项目评价与预测 | cb01 cfx029 cfx030 cfx031 cfx032 | 循环融资与情景联动 |
| rr | 第 15 章·风险和收益 | rr02 rr05 | 项目贝塔估计 |
| cs | 第 17 章·融资结构 | cs05 ap01 cfx036 | 逐期税盾折现 |
| div | 股权估值延伸·股利与回购 | div01 div03 | 回购后的每股口径 |
| wc | 第 19 章·营运资本 | wc01 cfx033 cfx034 cfx035 | 滚动现金预算 |
| ma | 治理与并购估值延伸 | ma01 ma03 cfx024 | 控制权价值与协同拆分 |

## 投资学 · inv

参照 [Bodie 等 Investments 第 13 版](https://info.mheducation.com/rs/128-SJW-347/images/Bodie_Preface_Investments_13e.pdf#page=5)，专题参照 CFA Institute 的[证券指数](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/security-market-indexes)、[投资政策](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/basics-of-portfolio-planning-and-construction)、[期权复制](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/option-replication-using-put-call-parity)和[期货套保](https://www.cfainstitute.org/sites/default/files/-/media/documents/book/rf-publication/2013/rf-v2013-n3-1-pdf.pdf#page=47)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| mk | 第 1–4 章·市场与工具 | mk06 ivx034 ivx035 | 公司行为与除数调整 |
| pt | 第 5–7、25 章·组合与分散 | pt01 pt02 pt08 | 跨币种风险合成 |
| cm | 第 8–10、13、17 章·定价与实证 | cm01 cm02 ivx015 | 多因子暴露估计 |
| em | 第 11–12、18 章·效率与估值 | em01 em03 ivx017 | 事件窗口污染 |
| fi | 第 14–16 章·固定收益 | fi02 fi04 ivx033 | 多期限负债免疫 |
| dr | 第 20–23 章·期权和期货 | dr04 ivx039 ivx040 ivx041 | 动态对冲误差 |
| pe | 第 24、26–28 章·绩效与政策 | pe02 ivx036 ivx037 ivx038 | 主动风险预算 |

教材第 19 章财报分析与财报科有交叉，需核对跨科先修，暂不按投资学独立覆盖计入。
