# 学科验收规范

内容、教学、考核、效果分别验收。任何一项未验证均保留待核状态。新增学科需先在学科向导声明对象、目标、前备条件、参考书和考核范围。教材与底本见[内容计划](CONTENT-PLAN.md)，教学规则见[建构路径](QUESTION.md)。

## 先修网络复核顺序

每次扩充和检查现有内容都按以下顺序进行。学科有多个独立起点，不要求人为合成一棵树。

1. **定边界。** 以向导声明的入门水平和教材目录为界，先列出必须会的概念和操作，再从目标考核反查隐含前提。未建卡的概念不会出现在图里，须与外部目录逐项对照。
2. **核起点。** 运行 `node tools/audit-network.mjs macro --layers`（替换科目代号，或用 `--all` 汇总）。从内容源列出候选起点、必要前置和直接后继。逐张遮住后文，检查定义、符号、单位、成立条件和边界能否由入门者理解。凡须借助未声明知识才能回答的，补基础或修正前置。语言按音形、语法与交际任务核对，技能按基本动作与反馈核对，独立词条无需强连。背诵科按底本、篇章、顺序及全文核验。
   - 运行 `node tools/audit-network.mjs --all --layers --assessment`，加 `--json` 可逐章查未挂题节点和每题回溯起点。直接标签、仅作前置、未挂题分列。跨科题按目标科目归集，题量按题库与题号去重。可达只能证明结构连通，仍需核原题、答案步骤与边界。无题库的课程按课程任务验收，语言用理解与产出，技能用作品与故障诊断，背诵核底本与整篇回忆。
3. **逐层推进。** 只在一个节点的全部必要前置通过后审它。用前置正文逐步推出结论，查有无跳步、倒置、同义重复、提前考后文。多条路径汇合时缺一支就暂缓该节点及其后继，其他独立支路可继续。对比、应用、延伸不替代前置。缺失或循环导致无法分层时命令以非零状态退出。
4. **回查与交接。** 从独立考题或实际任务反向定位每一步，再按学习顺序正向走通。变更基础卡后复核受影响的后继、练习与题库挂接。提交时按分支报告已核起点、可复算路径、首个未通过节点和待核范围。仅完成结构扫描的一律标为内容待核。

## 每章提交要求

| 检查 | 验收证据 | 退回条件 |
|---|---|---|
| 范围 | 官方大纲年份或教材版次、章节、能力动词、卡片与未覆盖目标 | 只统计卡数或把局部模块称为整项资格 |
| 内容 | 可追溯依据、适用条件、结论、反例或易错边界 | 缺条件导致多解、未经复算、把推测写作事实 |
| 关系 | 依[关联规范](RELATIONS.md)核查依赖方向和易混对象，检查孤点 | 机械串联章节、错误前置、虚构关系 |
| 教学 | 情境、关键理由和结果可顺序复核。完成补步后再换情境 | 把卡片按换行切开充当推演，或迁移直接复述答案 |
| 练习 | 学科向导先提交再核对，按任务类型逐项自评 | 预先展示答案、修改提取评分或以自评代替达标证据 |
| 独立考核 | 保留未参与教学的材料、限时条件、逐项评分和复核人 | 重复同一材料推断迁移或依据自评宣称通过考试 |

## 使用与复核

- 运行 `node tools/audit-coverage.mjs --html` 查看各章有效卡、孤立卡、推演、迁移和真题。跨章题按章计，整库按唯一题目计。背诵篇章允许独立存在。
- 课程锚点用 `node tools/audit-courses.mjs --check` 复核。锚点只覆盖登记课程，不能与全部在用章节混算。
- 原卷须能定位课程、考期、题号、可再分发许可与改编内容。样卷、自拟任务和官方真题分别标明。没有授权时仅提供出处。
- 资格考试按目标年度和卷种复核所有必考模块，使用官方评分规则或明确标出的练习量表。涉及浮动分数线时只报告样本表现。
- 课程与实作提交可复现产物、失败案例和外部评语。用不同材料复测，记录首次用时、次日无提示正确率与一周迁移表现。没有实际记录时不得推断学习效果。
- 审查时在 PR 中逐项填写「学科 / 目标与来源 / 覆盖章节 / 样本与评分 / 证据链接 / 缺口」。不在规范文件内堆积轮次结果。

## 进阶能力与验收

知识卡只承担概念、方法与误区。章节锚点表示有对应内容，不能直接据此判定达标。

| 课程 | 待验证能力 | 核验材料与进阶参考 |
|---|---|---|
| 数三、统计、经济学 | 证明、模型设定、反例与实证复现 | 多元微分、[回归诊断](https://online.stat.psu.edu/stat501/Lesson12)、[外部性](https://ocw.mit.edu/courses/14-01-principles-of-microeconomics-fall-2023/mit14_01_f23_full.pdf) |
| 公司金融、投资学、货币银行 | 独立估值、样本外回测、资产负债表推演 | [终值](https://pages.stern.nyu.edu/~adamodar/pdfiles/DSV2/DSV2.pdf)、[回测](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/backtesting-and-simulation)、[货币创造](https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy) |
| 会计、报表分析 | 从披露还原确认时点和现金流 | IFRS 15、IAS 10、[间接法](https://openstax.org/books/principles-financial-accounting/pages/16-3-prepare-the-statement-of-cash-flows-using-the-indirect-method) |
| 政治、行测、申论 | 在公开真题中区分论证层次、控制估算误差和综合多来源材料 | 矛盾论、国考大纲和历年公开试卷，另核省考差异 |
| 英、日、韩、法、西 | 分别对照 C2、JLPT N1、TOPIK II 6 级、DALF C2、DELE C2，按考试分项验证，另做真实表达评估 | [日语敬语](https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/93927001_09.pdf)、[法语虚拟式](https://francais.lingolia.com/fr/grammaire/les-verbes/subjonctif/declencheurs)、[西语连接词](https://espanol.lingolia.com/es/gramatica/estructura-de-la-oracion/conjunciones)与各考试公开样卷 |
| Python、JS、C、C++、Java、Rust、AI | 代码评审、故障复现、并发与资源管理、独立评测 | [mock](https://docs.python.org/3/library/unittest.mock.html#where-to-patch)、[监听器](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)、[realloc](https://en.cppreference.com/c/memory/realloc)、[reserve](https://en.cppreference.com/cpp/container/vector/reserve)、[原子性](https://docs.oracle.com/javase/tutorial/essential/concurrency/atomic.html)、[Sync](https://doc.rust-lang.org/stable/std/marker/trait.Sync.html)、[忠实度](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) |
| 音乐、社交 | 作品听辨、和声分析、会议主持与反馈复盘 | 真实曲谱、听辨录音与经同意的情境观察 |
| 四书、五经、古诗词 | 完整背诵、章句衔接与异文辨析 | 使用 `content/classics-sources.json` 登记底本，研读提示独立存放 |

## 考核与内容深度

每章至少一次换情境作答与反馈，孤立节点按语义复核。

|方向|验收材料与判据|
|---|---|
|数三、统计、经济学、政治、英语|按目标年度考纲逐项对应题型，做未见过的整卷并按原评分点复核。概率统计挂统计科。|
|公司金融、投资学、货币、经济、统计与计量|参考 [CFA 一级](https://www.cfainstitute.org/programs/cfa-program/candidate-resources/level-i-exam) 的独立题与 [二级](https://www.cfainstitute.org/programs/cfa-program/candidate-resources/level-ii-exam) 的情境分析，核查假设、量纲、数值与解释。另列伦理及资产类别缺口。|
|会计、财报、公司金融|依[中注协专业阶段大纲](https://www.cicpa.org.cn/xxfb/tzgg/202603/t20260304_65840.html)核对会计、财管，分开本地准则与海外案例，要求从业务到报表和决策可追溯。审计、税法、经济法、战略另计。|
|行测、申论|国考分卷限时，省考另查地方要求。申论按材料要点、受众、文种和篇幅分项复核。|
|语言|按目标考试最高等级核查阅读听力与适用的写作口语，使用未见材料和官方量表。|
|编程、算法、AI|交付可运行任务、边界测试和复杂度说明。AI 另验来源、失效案例和人工复核。|
|研究、博弈、认知|复现一份分析、解未见模型或评价一个实验，明确假设与反例。|
|音乐、社交、典籍|听辨与演奏、情境回应与复盘、随机篇章背诵与版本核对，按真实产出评分。|
