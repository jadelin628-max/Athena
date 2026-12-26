# 课程覆盖矩阵

按教学主题对齐，表中卡号用于定位内容源。教材编号按下方指定版本，考试类按大纲能力与教材模块归并，未指定章号的条目属于专题映射。每行列出一组可核查的卡片及下一项需验证的能力，不能据此推定整章已学完。

运行 npm run audit:courses -- --html 生成可离线检索的 backup/course-matrix.html，内含当前卡名和关联。运行 npm run audit:courses 可查看各章活动卡、关联覆盖、具有严格前置和可辨析对象的卡数。运行 node tools/audit-courses.mjs --json 可取得逐卡标题、关系、来源章节和待补项。维护时先更新对应科目 JSON，再同步本表锚点。词汇等独立内容不强制配对。

## 行测 · xingce

[国考公共科目大纲](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)按六部分划分，通用题型另参照[《行测》上下册](https://detail.youzan.com/show/goods?alias=1yhioltnz4l0sze&from_source=gbox_seo)。省考以当地当期大纲为准。政治、法律与经济专题参照[政府工作报告](https://www.miit.gov.cn/xwfb/szyw/art/2025/art_80750bd0f4e54e31b3ceb8d3db3a7672.html)、[立法法第104条](https://www.spp.gov.cn/spp/fl/202303/t20230314_608394.shtml)、[行政处罚法第20、21、37条](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/tzsbs/art/2023/art_3712fbfaaed942b3b6b66f14d5288723.html)、[国家统计局价格口径](https://www.stats.gov.cn/zs/tjws/tjzb/202301/t20230101_1903788.html)。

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
| zl | 资料分析 | zl05 zl18 xcx032 xcx033 xcx044 xcx047 xc5b | 跨期区间比较 |
| ys | 大纲·注意事项与时间管理 | ys01 xcx022 xcx045 | 地区卷模块差异 |

## 申论 · shenlun

以[国考能力要求](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)为主，参照[《申论的规矩》目录](https://blog.sina.com.cn/s/blog_98a89ba70101fhxi.html)按任务拆分。[公共科目考试大纲](https://www.forestry.gov.cn/c/www/gsgg/645383.jhtml)用于核对作答范围。方法卡不代表官方评分细则。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| yd | 阅读理解·任务拆分 | yd09 slx031 slx039 sl5a | 不同来源可信度判断 |
| gk | 归纳概括·变化与特征 | gk07 gk08 slx032 slx040 | 变化中的群体差异 |
| fx | 综合分析·比较与启示 | fx04 fx05 slx033 slx034 slx041 slx048 | 多因一果 |
| dc | 解决问题·权限与执行 | dc12 slx035 slx042 slx049 sl5b | 跨部门执行评估 |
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

主要参照 [OpenStax Principles of Finance](https://assets.openstax.org/oscms-prodcms/media/documents/PrinciplesofFinance-WEB.pdf) 和 [Damodaran 估值讲义](https://pages.stern.nyu.edu/adamodar/pdfiles/eqnotes/dcfall2pg.pdf)。资本预算、融资与现金管理详见 [16.4](https://openstax.org/books/principles-finance/pages/16-4-alternative-methods)、[18.3](https://openstax.org/books/principles-finance/pages/18-3-pro-forma-financials)、[第 19 章](https://openstax.org/books/principles-finance/pages/19-summary)。

控制权与融资专题参照[并购估值](https://pages.stern.nyu.edu/~adamodar/pdfiles/AcqValn.pdf)与[调整现值](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/valquestions/apv.htm)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| tv | 第 7–8 章·时间价值 | tv02 tv03 tv04 cfx037 | 多种计日基准 |
| sec | 第 10–11 章·债券与股票 | sec01 sec04 cfx038 cfx045 cf5a cf5b | 含权债定价 |
| cb | 第 16、18 章·项目评价与预测 | cb01 cfx029 cfx030 cfx031 cfx032 cfx039 cfx046 | 项目终止情景 |
| rr | 第 15 章·风险和收益 | rr02 rr05 cfx040 | 周期行业贝塔 |
| cs | 第 17 章·融资结构 | cs05 ap01 cfx036 cfx041 | 债务重组与税盾 |
| div | 股权估值延伸·股利与回购 | div01 div03 cfx042 | 配股的追溯调整 |
| wc | 第 19 章·营运资本 | wc01 cfx033 cfx034 cfx035 cfx043 | 季节性借款 |
| ma | 治理与并购估值延伸 | ma01 ma03 cfx024 cfx044 | 交易对价分配 |

## 投资学 · inv

指数与组合专题参照[指数计算](https://www.spglobal.com/spdji/tc/documents/methodologies/methodology-index-math.pdf)、[多因子风险](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/using-multifactor-models)与[负债驱动策略](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/liability-driven-index-based-strategies)。

参照 [Bodie 等 Investments 第 13 版](https://info.mheducation.com/rs/128-SJW-347/images/Bodie_Preface_Investments_13e.pdf#page=5)，专题参照 CFA Institute 的[证券指数](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/security-market-indexes)、[投资政策](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/basics-of-portfolio-planning-and-construction)、[期权复制](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/option-replication-using-put-call-parity)和[期货套保](https://www.cfainstitute.org/sites/default/files/-/media/documents/book/rf-publication/2013/rf-v2013-n3-1-pdf.pdf#page=47)。

| 章节 | 教材或大纲单元 | 核查卡 | 待补与深查 |
|---|---|---|---|
| mk | 第 1–4 章·市场与工具 | mk06 ivx034 ivx035 ivx042 | 浮动股本调整 |
| pt | 第 5–7、25 章·组合与分散 | pt01 pt02 pt08 ivx043 ivx050 | 货币叠加策略 |
| cm | 第 8–10、13、17 章·定价与实证 | cm01 cm02 ivx015 ivx044 | 暴露漂移 |
| em | 第 11–12、18 章·效率与估值 | em01 em03 ivx017 ivx045 | 事件聚类 |
| fi | 第 14–16 章·固定收益 | fi02 fi04 ivx033 ivx046 ivx049 | 凸性约束 |
| dr | 第 20–23 章·期权和期货 | dr04 ivx039 ivx040 ivx041 ivx047 | 波动率曲面对冲 |
| pe | 第 24、26–28 章·绩效与政策 | pe02 ivx036 ivx037 ivx038 ivx048 ivx051 iv5a iv5b | 因子预算 |

教材第 19 章财报分析与财报科有交叉，需核对跨科先修，暂不按投资学独立覆盖计入。

## 计量经济学 · metrics

[The Effect](https://www.theeffectbook.net/)

| 章节 | 能力单元 | 卡片锚点 | 后续深化 |
|---|---|---|---|
| unit1 | 因果问题与识别 | metrics01 metrics02 metrics03 metrics04 | 未观测混杂 |
| unit2 | 回归与误差结构 | metrics05 metrics06 metrics07 metrics08 | 定义误差 |
| unit3 | 面板与政策评估 | metrics09 metrics10 metrics11 metrics12 | 动态面板 |
| unit4 | 工具变量 | metrics13 metrics14 metrics15 metrics16 | 多工具检验 |
| unit5 | 断点与局部比较 | metrics17 metrics18 metrics19 metrics20 | 离散门槛 |
| unit6 | 稳健性与推广 | metrics21 metrics22 metrics23 metrics24 | 结构估计 |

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
