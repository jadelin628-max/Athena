# CONTENT-PLAN.md — 内容批次计划（现行口径）

> 上位依据：[`docs/PRINCIPLES.md`](PRINCIPLES.md) §1（认知公理）、§3（卡片形状与内容归位）、§4（提问范式）、§5（基线数字不是原则）。冲突时以 PRINCIPLES.md 为准。
> 卡片结构规范见 [`docs/CARD-STANDARD.md`](CARD-STANDARD.md)，数据形状与静态表见 [`docs/DATA_SCHEMA.md`](DATA_SCHEMA.md)。

## 1. 现行口径

- **卡片形状**：一张卡只有 `{ id, cat, title, front, back }` 五字段（可选 `ctype` / `archived`），`front` 是正面问句、`back` 是答案正文；知识卡可由人或 AI 撰写并须核验来源和质量。一张知识卡只讲一个知识点；典籍与诗词背诵卡依可追溯的许可底本收录原文。不从题库派生卡片正文。
- **内容归位**：题目相关内容（真题题面、解法、陷阱、提示、年份题号、题型标签）完整留在 `content/banks/*.json` 与 `EXAMPLE` / `PITFALL` / `MNEM` 静态表中，供题库页 / 错题页查阅，不复制进卡片正文。确实独立的通用流程与辨析命题另立新卡，并用关系边连回原卡。
- **自由回忆是唯一提取方式**：题面恒为 `front`、翻面答案一次给全 `back`、四档评分；不提供线索、不按卡片类型出题、不追加回忆后追问（见 [`docs/QUESTION.md`](QUESTION.md)）。
- **卡片整体类型** `ctype` 六类（概念 / 公式 / 定理 / 辨析 / 做题程序 / 应用）是卡间属性，不是内部槽位，不生成内容（见 [`docs/DATA_SCHEMA.md`](DATA_SCHEMA.md)）。
- **内容排序**：先处理已确认的事实或呈现错误，再结合使用需求、内容缺口、时效和核查条件安排批次；用户当前重点是行测、申论、韩语、公司金融、投资学，以及四书五经与古诗词的完整收录。
- **内容批次可增删改卡**；每批须有前后对照、回滚点与可复跑校验。卡片数、渲染字段数、题目数都是当轮实测值，**不写进约束**（PRINCIPLES.md §5）。

## 2. 优先级与核查方法

1. **先处理已确认的错误**，无论属于哪个学科；标记“待核查”的问题在对照可靠来源前不得写成确定错误。
2. **优先满足当前使用需求**：先按行测与申论、韩语、公司金融与投资学的顺序安排内容核查；四书五经补全与古诗词整篇收录作为独立内容批次并行推进。不同批次可按来源、依赖与审查条件调整先后。
3. **其他学科**按实际使用需求、错误风险、时效与缺口安排；没有用户使用数据时不虚构需求排序。政治时政、法律法规、技术版本与考试规则须注明适用时间，适时复核。
4. **盘点不等于逐条认证**：以章节目录和数据完整性检查覆盖所有学科，再按学科类型、章节与风险抽样，针对异常查源；覆盖率、卡片数量、关系边数量均不能代替内容质量判断。

每科记录实际范围、适用对象、需核实的问题、来源、需求及后续动作。真题只采用可核验的真实题源；暂时没有题库的学科不因缺题就自动判为低质量，也不为凑数编题。

## 3. 全学科维护清单

表中是现有范围和优先检查方向，并非对全体卡片准确性的结论；具体章节以 `content/subjects/` 和学科向导为准。

| 学科 | 现有范围与下一步 |
|---|---|
| [行测](../content/subjects/xingce.json) | 常识、言语、数量、判断、资料分析和策略；优先核对目标考试类别、法律政策时效与方法的适用边界。 |
| [申论](../content/subjects/shenlun.json) | 审题、归纳、分析、对策、应用文和文章论述；优先核对题型要求、格式规则与不同岗位的适用范围。 |
| [韩语](../content/subjects/kr.json) | 文字发音、初中高级语法、会话、主题词汇和 TOPIK II 方法；高级词汇、听写、真实阅读与写作练习仍需继续补足，并逐项复核语言用法。 |
| [公司金融](../content/subjects/corp.json) | 估值、资本预算、风险、资本结构、股利、营运资本和并购；继续核对模型假设、税制与课程案例。 |
| [投资学](../content/subjects/inv.json) | 市场工具、组合、因子模型、固定收益、衍生品和绩效评估；继续核对模型假设并补充课程案例。 |
| [四书](../content/subjects/sishu.json) | 按固定底本收录《大学》《中庸》《论语》《孟子》原文并记录章目，另收朱熹《格物补传》；《孟子》十四篇按参考版本标出章次，继续核对异文、分段和原文准确性。 |
| [五经](../content/subjects/wujing.json) | 收录《周易》《尚书》《礼记》《诗经》《春秋经》与《左传》的指定传本；完整性按来源和章节检查，部分长篇的句群分组及原文字句仍待逐篇校订。 |
| [古诗词](../content/subjects/poem.json) | 覆盖先秦至清代的选目，以单首完整作品为单位；继续核对旧作品、同名作品和异文。 |
| [数学三](../content/subjects/math3.json) | 高等数学、线性代数及经济应用；保留真题库，检查公式条件和渲染。概率统计知识统一归统计科。 |
| [统计学](../content/subjects/stats.json) | 概率、推断、方差分析与回归；保留真题库，区分考纲主线和进阶内容。 |
| [微观经济学](../content/subjects/econ.json) | 消费、生产、市场结构、博弈、福利与信息；保留真题库，合并或辨明重复问句，并核对模型假设。 |
| [政治](../content/subjects/politics.json) | 基础理论、时政和冲刺内容；区分稳定知识、当年事实与复习建议，按考试年份核查。 |
| [英语](../content/subjects/en.json) | 语法、搭配、写作与题型技巧；现行范围不含单词表，按实际目标核对要求和例句。 |
| [会计学基础](../content/subjects/acct.json) | 记账、资产负债、损益和报告；核对会计准则版本与预期信用损失的适用口径。 |
| [财务报表分析](../content/subjects/fsa.json) | 报表、比率、现金流和盈余质量；核对准则及使用权资产与租赁负债的初始计量条件。 |
| [货币金融学](../content/subjects/mon.json) | 货币、利率、银行、政策与国际金融；区分模型假设、制度背景和经验判断。 |
| [Python](../content/subjects/py.json) | 基础语法、容器、函数、面向对象、文件和测试；按官方文档核验版本与代码片段。 |
| [C 语言](../content/subjects/clang.json) | 基础语法、指针、结构、输入输出及 UNIX 接口；标注标准 C 与平台接口的边界。 |
| [C++](../content/subjects/cppl.json) | 类型、容器、类、内存、泛型与现代 C++；核对语言标准版本与示例依赖。 |
| [Java](../content/subjects/java.json) | 语法、面向对象、集合、异常和并发；核对 JDK 版本、可达性与垃圾回收表述。 |
| [JavaScript](../content/subjects/js.json) | 语言、函数、对象、DOM、事件、异步与模块；区分语言标准和浏览器 API。 |
| [Rust](../content/subjects/rust.json) | 所有权、类型、集合、错误、泛型和并发；区分安全 Rust 防止数据竞争与互斥锁仍可能产生死锁。 |
| [AI 基础](../content/subjects/ai.json) | 模型原理、提示、工具和局限；核对时效与过度概括，区分模型开放程度和实际部署是否本地。 |
| [日语](../content/subjects/jp.json) | 文字发音、语法、词汇与文化；抽样核对例句、语用与变形。 |
| [法语](../content/subjects/fr.json) | 语音、名词、变位、句型与词汇；核对发音规则的例外和例句语境。 |
| [西班牙语](../content/subjects/es.json) | 语音、名词、变位、句型与词汇；核对地域差异、拼写和例句。 |
| [乐理](../content/subjects/music.json) | 记谱、节奏、音程、调性和和弦；按实际学习目标核对谱例与适用场景。 |
| [社交礼仪](../content/subjects/social.json) | 沟通、职场、餐桌与人情；保留情境和文化差异，避免把建议写成普遍规则。 |

## 4. 典籍与诗词的完整性要求

- 四书五经按可追溯版本建立完整目录，覆盖各篇章原文；长章按自然段拆分并保留顺序，不以选段冒充完整篇章。明确版本、异文及《春秋》经传范围。
- 古诗词一首一张、答案展示完整原文；先核对已有选段和未标注的不完整条目，再补充新作品。不把组诗的独立作品误判为残篇。
- 大规模变更前核查来源、授权、篇章完整性和重复；保留已有学习数据，制定可审查、可回滚的旧卡迁移方式，不把对节选的旧评分直接宣称为对整篇的掌握。
- 原文、目录、学习卡和题库各自定位；选用可再分发的来源，保留必要的署名和来源信息。自动对照只能筛选候选，不能单凭脚本或模型编造原文、断言校勘完成。
- 四书古本与《诗经》采用 chinese-poetry 的固定版本；朱熹《格物补传》、其余五经和少量诗词采用中文维基文库的固定页面版本。各页、校验值、许可和处理方式见 [典籍来源](../content/classics-sources.json)与[许可说明](../content/licenses/README.md)。部分底本没有自然段，长段按句末暂分组，仍须逐篇核订；自动计数和校验值不能证明版本已经逐字校勘。[中国哲学书电子化计划的条款](https://ctext.org/faq)限制自动下载和再发布，不用于批量导入。

### 已核实问题的主要依据

- 韩语报时参见[韩语时间表达教材](https://mlp-resources.fltrp.com/data/User/mlp_hanyu/home/52132071/xinbiaohan1zl.pdf#page=30)。AI 部署方式参见 [Hugging Face 推理服务说明](https://huggingface.co/docs/huggingface_hub/main/guides/inference)。

- [韩国政府网站：韩文创制与颁布](https://www.korea.net/K-InfoHub/SubMainDetail/view?articleId=4023&contentLanguage=korean&headwordCd=52&headwordGroupCd=23&pageIndex=1)。
- 韩语发音：[韩国国立国语院标准发音规则](https://korean.go.kr/kornorms/m/m_regltn.do?regltn_code=0002)、[国立国语院连音说明](https://m.korean.go.kr/kornorms/regltn/regltnView.do?regltn_code=0002&regltn_no=346)及[韩国语教材中的读音示例](https://epstopik.hrdkorea.or.kr/epstopik/eps_klt/EPS-TOPIK_textbook1.pdf#page=45)；[国立国语院辅音说明](https://www.korean.go.kr/hangeul/principle/002.html)与[罗马字表记法](https://news.seoul.go.kr/culture/archives/527247)。逐卡依据见[韩语来源](../content/korean-sources.json)。
- [美国证券交易委员会：ETF 的持仓](https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-2)；[圣路易斯联储：收益率曲线倒挂](https://www.stlouisfed.org/open-vault/2022/apr/what-bond-yields-signal-about-economy)。
- 行测法学卡片以[立法法](https://www.stats.gov.cn/gk/tjfg/xgfxfg/202503/t20250312_1958940.html)第 98—106 条、[民法典](https://www.spp.gov.cn/zdgz/202006/t20200602_463886.shtml)第 188、192、1165、1186 条、[刑法](https://www.sdcourt.gov.cn/jningweisfy/385991/385992/7418190/index.html)第 22—24 条、[行政诉讼法](https://nmca.miit.gov.cn/zwgk/zcwj/flfg/art/2021/art_d7c3a6d6938f42b881e7a98d69a37810.html)第 26、34—36 条与[个人信息保护法](https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm)第 13、28—29 条为依据；具体考试以适用时的法律和公告为准。
- 申论作答依据[国考报考指南](https://shanghai.chinatax.gov.cn/xxgk/rsxx/202610/t481764.html)和[公共科目考试大纲](https://www.forestry.gov.cn/c/www/gsgg/645383.jhtml)区分官方要求与备考方法；不推定每题采用同一种评分结构或超字扣分公式。
- 公司金融的增量现金流依据[资本预算教材](https://lmsspada.kemdiktisaintek.go.id/pluginfile.php/649788/mod_resource/content/2/13.%20Capital%20Budgeting%20R.pdf#page=53)，权益与企业估值口径参照[纽约大学估值课程](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/AppldCF/derivn/ch12deriv.html)，债务与个人税条件参照[公司税课程资料](https://www.ic.keio.ac.jp/en/download/jjwbgsp/description/F4_Corporate%20Taxation.pdf#page=16)。投资学的债券风险参照[美国证券交易委员会](https://www.investor.gov/introduction-investing/investing-basics/investment-products/bonds-or-fixed-income-products/bonds)，信息比率参照[CFA Institute](https://rpc.cfainstitute.org/-/media/documents/code/gips/sharpe-ratio-and-the-information-ratio.pdf)。
- [Rust 官方教程：互斥锁与死锁](https://doc.rust-lang.org/stable/book/ch16-03-shared-state.html)。
- [财政部：应收款项预期信用损失](https://www.mof.gov.cn/gkml/caizhengwengao/wg2023/wg202312/202402/t20240208_3928616.htm)；[IFRS 16：使用权资产与租赁负债](https://www.ifrs.org/content/dam/ifrs/meetings/2024/september/ifric/ap5-ifrs-16-pir.pdf)。

### 重点学科的参考与核验范围

[课程覆盖矩阵](COURSE-MATRIX.md)将教材单元、活动卡与待补内容对应。修改知识点时检查前置、对比、方法与应用标签，运行 npm run audit:courses 复核。

- 行测、申论：[中央机关及其直属机构 2027 年度招录公告](https://shanghai.chinatax.gov.cn/tax/xxgk/rsxx/202610/t481763.html)与[公共科目大纲](https://jy.slu.edu.cn/2026/1014/c557a58735/page.htm)用于确定岗位类别、能力范围和当年口径；地方考试以目标省份当期公告为准。[公务员考试阅卷公开报道](https://www.wzdj.gov.cn/system/2011/12/14/102908861.shtml)说明曾结合试题设计与考生作答制定评分标准，[北京市人事考评办公室的答题提醒](https://www.bjfsh.gov.cn/zsk/bmwd/202511/t20251126_40109096.shtml)要求遵守字数与答题区域；不能由此臆定所有考试的固定扣分公式。应用当前不提供完整的官方真题库。
- 韩语：[韩国国立国语院韩国语学习词典](https://krdict.korean.go.kr/)、[国立国语院韩国语教学资料](https://klp.korean.go.kr/kcenter/search/dgrammar.do)、[TOPIK 官方网站](https://www.topik.go.kr/)及[在线世宗学堂](https://www.iksi.or.kr/)用于核对词义、语法、课程和当期考试信息。部分词汇筛选自开放词表，并和词典中文释义匹配；新增中高级语法卡注明词典条目并使用自拟例句。固定版本、筛选规则与许可见[韩语来源](../content/korean-sources.json)和[内容许可](../content/licenses/README.md)。自动比对不等于逐条人工认证；词汇、听力、阅读和写作训练尚不能视作 TOPIK II 全部能力的完整覆盖。
- 公司金融：[OpenStax Principles of Finance](https://openstax.org/details/books/principles-finance)，重点参照资本结构、资本成本、预算与营运资本章节；模型需要保留其假设和税制条件。
- 投资学：[美国证券交易委员会投资者教育：资产配置与分散化](https://www.investor.gov/introduction-investing/getting-started/asset-allocation?view=full)、[OpenStax Principles of Finance](https://openstax.org/details/books/principles-finance)用于核对基础概念；工具定价、风险和绩效评估还需结合教材逐章审订。

这些资料提供可追溯的课程边界和主要事实依据，不表示每张新卡都已经过独立专家逐字审核，也不以新增数量证明一门课程已完整。

## 5. 内容层现行原则

- **简洁、划分精确**：知识点尽量拆得够细，一张卡只讲一件事；**不设正文字数硬上限**，判断只看有没有把互不依赖的结论混装，并列且互不依赖的结论必须拆卡。重复标注、具体算例、破损公式一律清出正文。
- **不从题目生成卡面内容**：题库题面、例题题面、题型标签都不参与卡片复习的题面；卡片题面恒为正面问句，题库只在查阅、演练与错题核对时出现。
- **程序类知识独立成卡**：题型思路与做题程序属于程序性知识，应写成跨题目通用的动作顺序，显式标 `ctype: 'procedure'`，与概念卡一样参与调度。
- **内容处置**：公式 / 定义 / 定理卡只留本体，`适用 / 易混 / 条件 / 含义` 等解释段迁到概念、方法卡或另立主题卡；非公式卡的结构标签只作加粗前缀，统一用 `① ② ③` 分点；`易混/易错/要点/常见陷阱` 不再作为卡片模块。卡片数量随内容更新，以数据检查结果为准。
- **卡片整体分类**：`ctype` 用于同类易混聚类、反预热分组与知识网络节点着色，不用来生成内容、不改变提问方式。
- **来源与质量审订**：人或 AI 可按章节撰写知识内容；须记录可靠来源、核查事实和适用条件，无法核实的内容留待核查。原典可从有许可的底本导入，并以章目、校验值和抽样核对辅助审订，不将自动检查描述成逐字人工校勘。

## 6. 内容维护

按本文件的质量风险与用户需求安排内容批次，不以逐题审查作为默认工作方式。关系只在有明确依据时补充；每批收口须有前后对照、回滚点，并跑 [`docs/BUILD.md`](BUILD.md) 列出的校验闸门。

## 7. 考纲与参考教材（审订依据）

技能课程的入门章序参考《Python 编程：从入门到实践》、K&R《C 程序设计语言》、《C++ Primer》、《Head First Java》、《JavaScript 高级程序设计》和 The Rust Programming Language。外语基础章参考《标准日本语》初级、《延世韩国语》1–2、《简明法语教程》和《现代西班牙语》。这些是入门锚点，高级能力另按目标考试验证。

编程卡优先给可运行的小例子和失败边界。语言卡给语境、译义和搭配限制，朗读素材归 SENTENCES。调整章节时核对 CATS、ORDER、BEGINNER 与学科向导。保留已有卡号，若必须更换则先评估进度迁移并说明影响。

> 教材用于确定**章节、考点与事实依据**；知识卡正文可由人或 AI 撰写，不照抄教材例题、页码或课后题。典籍背诵原文按所选底本及许可处理。

### 数学三（303）

- **考纲结构**：高等数学约 60%、线性代数约 20%、概率论与数理统计约 20%；数三不考空间解析几何、三重积分、曲线曲面积分、傅里叶级数，也**不考区间估计与假设检验**；独有差分方程（一阶/二阶常系数线性）与经济应用（边际、弹性、消费者剩余、生产者剩余、条件极值的经济背景）。
- **主流教辅**：李永乐《复习全书》、张宇《基础 30 讲》《高数 18 讲》《线代 9 讲》《概率 9 讲》、武忠祥《高等数学辅导讲义》、汤家凤《1800 题》。用于核对章节覆盖与题型，不搬题目。

### 北大光华金融硕士 431（2025 起统一命题）

- **结构**：微观经济学 75 分 + 统计学 75 分，共 150 分；不再考金融学部分。
- **微观参考书**：平新乔《微观经济学十八讲》（章节骨架）、范里安《微观经济学：现代观点》、尼科尔森《微观经济理论：基本原理与扩展》、朱善利《微观经济学》。
- **统计参考书**：茆诗松《概率论与数理统计教程》、陈家鼎《数理统计学讲义》、何书元《概率论》、韦来生《数理统计》；计量部分参考古扎拉蒂《计量经济学基础》、伍德里奇《计量经济学导论》。
- **官方目录**：[2026 年光华招生专业目录](https://admission.pku.edu.cn/zsxx/sszs/zyml/2026/yx/zsml_ss_yx_00028.pdf) · [2025 年](https://admission.pku.edu.cn/zsxx/sszs/zyml/2025/yx/zsml_ss_yx_00028.pdf)（原文：「本专业考试科目 4 金融学综合，包括微观经济学、统计学」）。
- **官方口径（2025 / 2026 招生专业目录）**：光华 025100 金融硕士的 431 金融学综合只含「微观经济学、统计学」，金融学部分自 2025 年起取消；初试四门为 101 政治、201 英语（一）、303 数学（三）、431 金融学综合。本应用的考研主线据此定为政治、英语一、数三、统计、微观五科；货币金融学 / 公司理财 / 投资学 / 财报分析 / 会计保留为金融通识与其他院校 431 备查，不计入光华 431 范围。
- **真题范围**（据 2011–2026 公开考点整理）：概率分布、数字特征、大数/中心极限、抽样分布、点估计与区间估计、假设检验、方差分析、列联表、回归与计量（异方差、自相关、多重共线、工具变量、面板、二值选择、单位根/协整）、经验分布与次序统计量、贝塔分布、截断正态、FWL 等。

### 统计与微观的审订范围

- 统计：描述统计、概率、随机变量及多维分布、数字特征、大数定律与中心极限定理、抽样分布、参数估计、假设检验、方差分析、回归与计量。
- 微观：消费者与需求、显示偏好、不确定性、生产与成本、市场结构、博弈、要素市场、企业、一般均衡、福利、外部性、信息及拍卖。
- 已有的随机过程和部分 432 边界知识作为进阶保留，不以此扩展当前考研主线范围。

- 随机游走与吸收时间的首步分解参见 [Illinois ECE 534 讲义](https://courses.grainger.illinois.edu/ece534/fa2026/Notes2026/ECE534L17%2C18.pdf)。

### 考研英语（一）

考试包括完形、阅读、新题型、翻译和大小作文。知识卡关注语法、常用短语、句式、模板与题型动作，不提供整篇套用的范文。

银行账簿利率风险对照 [BIS 的收入与价值视角](https://www.bis.org/publications/qr-202309/interest-rate-risk-management-eme-banks)，公开市场操作以[人民银行 2024 年第二季度货币政策执行报告](https://www.pbc.gov.cn/zhengcehuobisi/125207/125227/125957/5347949/2025100917195573922/2025081217013923839.pdf)为制度背景。宏观模型和计量推断分别参考 [MIT 14.02](https://ocw.mit.edu/courses/14-02-principles-of-macroeconomics-spring-2023/) 与 [MIT 14.382](https://ocw.mit.edu/courses/14-382-econometrics-spring-2017/pages/exams/)，按原卷学期记录年份。

资产定价参考 [MIT 15.450](https://ocw.mit.edu/courses/15-450-analytics-of-finance-fall-2010/)，跨币种基差与银行资本缓冲分别参考 [BIS 工作论文 590](https://www.bis.org/publications/working-paper-590-failure-covered-interest-parity-fx-hedging-demand-and-costly-balance-sheets) 和 [BCBS 逆周期缓冲定义](https://data.bis.org/help/glossary?item=Countercyclical+capital+buffer+%28CCyB%29)。减值计量注明 [IFRS 9 一般模型](https://www.ifrs.org/content/dam/ifrs/project/fi-impairment/ifrs-standard/published-documents/project-summary-july-2014.pdf)，历史退出政策以[美联储正常化记录](https://www.federalreserve.gov/monetarypolicy/policy-normalization-discussions-communications-history.htm)为准。

金融推导可对照 [MIT 15.401](https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/) 的组合、固定收益和衍生品单元，断点估计与推断参照 [rdrobust](https://github.com/rdpackages/rdrobust)。推导卡须明确约束、口径和失效条件，原卷小问的题号、署名和来源逐题保留在题库。

### 题库覆盖与补录

项目估值对照 [MIT 15.402 讲义](https://ocw.mit.edu/courses/15-402-finance-theory-ii-spring-2003/51227cf624ebb0b4043c743d84e1335d_lec14awaccapv.pdf)。该课 2002 年原卷单独标记 John Chalmers 授权提供，不沿用网站通用许可。片商估值须明示补充假设。平台案例按[交易所历史决定](https://www.sse.com.cn/disclosure/announcement/general/c/c_20201103_5253315.shtml)区分事实和推断。宏观计量参照[局部投影](https://www.frbsf.org/research-and-insights/publications/working-papers/2023/07/local-projections-for-applied-economics/)，货币理论区分[中性与超中性](https://files.stlouisfed.org/files/htdocs/wp/1994/94-011.pdf)。

山东大学、南京理工大学 431 归入初试。美国西北大学计量资格考试补充离散断点和非线性投影，AQA 经济学卷用于企业理论中的可竞争市场基础辨析，不能替代研究生难度的企业边界考核。原题链接、年份、题号跟随题目，来源另由构建检查核验。

题库科目以 [内容清单](../content/manifest.json) 为准。优先选目标院校及高水平院校公开原卷，其他院校优选推导可复核、考点有代表性且不重复的经典题。标明初试、复试或课程考试，独立解析与校方答案分开标识。只收录可核实的真实试题，样卷、撤题与不可辨识的扫描题留空。高校课程卷保留院校、课程、年份和题号，不能标为国内复试真题。MIT OpenCourseWare 节译题逐题保留署名、原卷链接和 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 许可，分拆小问需保留独立作答条件。历史会计题按原卷口径核对。

## 政治时政与冲刺内容来源

政治科时政与冲刺卡以公开权威材料为事实依据，分析题组织方式仅作复习建议，不代表试题或命中预测。临近考试的新闻是否进入试卷，取决于实际命题时间，不作保证。

- [二十届五中全会公报](https://www.miit.gov.cn/xwfb/szyw/art/2026/art_c014c0ef0fd0425e94af43d63d3b5f18.html)：2026 年全会与全面从严治党。
- [全国人大批准“十五五”规划纲要的决议](https://www.ln.gov.cn/web/qmzx/2026qglh/hydt/2026031310030648625/index.shtml)：规划审批和 2026—2030 年规划期。
- [2026 年中央经济工作会议](https://www.mofcom.gov.cn/xwfb/ldrhd/art/2026/art_b1de8a12b69c42719a086d87166a9669.html)：会议时间、2027 年经济工作方向；会议临近考试，仅作为时效补充。
- [外交部介绍 APEC《深圳展望》](https://pk.china-embassy.gov.cn/chn/fyrth/202611/t20261120_12063932.htm)：区域合作成果。
- [新东方考研政治时政复习清单](https://kaoyan.xdf.cn/202612/15557886.html)：公开复习建议，涉及主题是备考参考，不是命题依据。

## 专题卡核验依据

- 行测贡献率与拉动点采用[国家统计局定义](https://www.stats.gov.cn/zs/tjws/tjbk/202301/t20230101_1912957.html)，零增长和负值情形按分母及符号推导。
- 申论归纳与证据归属依据[国考公共科目笔试大纲](https://www.forestry.gov.cn/c/www/gsgg/645383.jhtml)的阅读理解与表达要求设计，属于作答建议，不推定评分细则。
- 韩语状态变化与近似表达参见韩国国立国语院[지다](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=77247)和[-다시피](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=80319)，例句自拟。
- 公司金融折现口径与终值参见 [Damodaran 现金流折现讲义](https://pages.stern.nyu.edu/adamodar/pdfiles/eqnotes/dcfall2pg.pdf)。
- 投资学基点价值参见 [CFA Institute 久期计量](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/yield-based-bond-duration-measures-and-properties)，净值敏感性按资产减负债推导。

### 编程、模型评估与乐理专题

- Python 的容器复制、参数、生成器、异常和测试隔离（pp61–pp68）参照 [copy](https://docs.python.org/3/library/copy.html)、[函数定义](https://docs.python.org/3/tutorial/controlflow.html)、[生成器](https://docs.python.org/3/tutorial/classes.html#generators)、[异常](https://docs.python.org/3/tutorial/errors.html)与 [unittest](https://docs.python.org/3/library/unittest.html)。
- JavaScript 的对象复制、异步链与请求生命周期（ja78–ja85）参照 MDN 的[结构化克隆](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm)、[Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) 与 [Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)。
- AI 的数据切分、验证、分类指标及评估（pr17–pr22、fr08）参照 [scikit-learn 数据泄漏](https://scikit-learn.org/stable/common_pitfalls.html)、[交叉验证](https://scikit-learn.org/stable/modules/cross_validation.html)和 [Google 分类指标](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall)。fr09 结合本科检索增强和模型评估知识拆解误差来源。
- 乐理的分组、转位、和声终止与调性辨认（rh06–rh08、ch08–ch11、ke08）参照 Open Music Theory 的[节拍](https://openmusictheory.github.io/meter.html)、[数字低音](https://viva.pressbooks.pub/app/uploads/sites/12/2021/10/WK-Inversion-and-Figured-Bass-1.pdf)和[终止式](https://hybrid-pedagogy.github.io/openmusictheory/cadenceTypes.html)。

## 学科验收

见[统一学科验收规范](ASSESSMENT.md)。章节清单以内容源和覆盖工具为准。

## 金融与公共部门备考

- 宏观经济学按 [MIT 14.02](https://ocw.mit.edu/courses/14-02-principles-of-macroeconomics-spring-2023/) 和 [OpenStax](https://openstax.org/details/books/principles-macroeconomics-3e) 组织。利率、信用、政策与开放经济按模型假设核对。MIT 课程卷仅作为对应知识点的课程考核。
- 复试重在现金流估值、组合风险、报表核验与因果答辩。参考 [MIT 金融课](https://ocw.mit.edu/courses/15-402-finance-theory-ii-spring-2003/pages/exams/) 和 [光华历年细则](https://www.gsm.pku.edu.cn/__local/9/0C/96/057915E45FAA59758ABE272FF1C_7EEBD5B5_159D4.pdf)。面试素材参照 [OPM 结构化访谈](https://www.opm.gov/frequently-asked-questions/assessment-policy-faq/structured-interviews/what-is-a-structured-interview/) 设计自查维度。
- 地区金融调查与沟通采用[分支机构公开职责](https://huhehaote.pbc.gov.cn/huhehaote/129797/129848/4541094/5482943/5827620/2025090415074812369.pdf)及[统计口径](https://www.stats.gov.cn/zs/tjws/tjbk/202301/t20230101_1912960.html)。盟市案例和口试任务为原创训练，不计真题。考试范围以当年公告为准。

- 衍生品按 [MIT 15.401](https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/c40ecc0cc0dce0fbf2d229bc4027c43b_MIT15_401F08_lec10.pdf) 核对复制条件，融资按 [MIT 15.402](https://live.ocw.mit.edu/courses/15-402-finance-theory-ii-spring-2003/e6663e5bfc2815a6f16fdfdeb7f48c48_lec10awrapupfinancing.pdf) 区分经营与融资现金流。市场操作参考[货币网产品指南](https://www.chinamoney.com.cn/dqs/cm-s-notice-query/fileDownLoad.do?contentId=3092650&mode=save&priority=0#page=86)。

- 行测核对[统计公报初步核算值](https://www.stats.gov.cn/sj/zxfb/202502/t20250228_1958817.html)，区分现价金额和可比价增速。申论使用[国务院政务服务指导意见第四项](https://app.www.gov.cn/govdata/gov/202401/16/511211/article.html)，区分文件要求、实施动作与已证实的成效。
- Python 依据[对象与复制](https://docs.python.org/3/library/copy.html)、[真值测试](https://docs.python.org/3/library/stdtypes.html#truth-value-testing)和[函数默认参数](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values)。算法的存储、搜索树、图及动态规划参考 [MIT 6.006 课程讲义](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/)。
- 韩语助词与接续按[国立国语院韩国语基础词典](https://krdict.korean.go.kr/)对应词条复核。研究方法区分[预注册与探索性分析](https://www.cos.io/blog/answering-your-preregistration-questions)，注意[等效性检验的边界](https://doi.org/10.1177/1948550617697177)。
