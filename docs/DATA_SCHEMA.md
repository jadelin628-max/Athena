# DATA_SCHEMA — 内容与学习库结构

> 现行设计原则以 [`docs/PRINCIPLES.md`](PRINCIPLES.md) 为唯一活口径；应用领域总索引见 [`AGENTS.md`](../AGENTS.md) §2。本文件只保留**现行数据形状**。
> 历史派单、实测基线与过程记录不作为现行依据，也不在本文留痕。

> 写卡、改科、动 DB 字段前读本文。静态内容的唯一维护源是 `content/` 下的 JSON；运行时数据形状与 `src/store.mjs` 的 `defaultCard` / `defaultWrongCard` / `normalizeDB` 共同构成事实源。渲染写法见文末「渲染文本约定」。

## 内容维护与生成

- 运行 `npm run preview` 可构建并同时启动本机应用和内容编辑器；如只需要编辑器，运行 `npm run content:editor`。从「设置 → 数据与同步 → 本机内容编辑器」或终端显示的地址打开，可通过表格和表单维护知识卡及题库真题。卡片列表每页最多显示 80 条，搜索覆盖当前学科的所有页面。卡片正反面、题干、选项和解析提供公式预览（仅预览 `$…$` / `$$…$$`，完整排版以应用为准）。地址包含访问凭证，不要分享；完成后关闭终端。从应用入口进入时沿用应用的明暗主题，编辑器内也可切换；服务未就绪时入口提供说明与重新检测。保存会备份原文件至 `backup/content-editor/`，并检查文件是否被其他操作修改。编辑器的卡片重要度为只读计算结果；内容修改后显示待重算，不提供手动赋星。删除前检查关联引用；删除卡片或题目可能使已有学习记录或错题失去对应。题目必须对照真实题源填写，题型、知识关系等其他内容仍需编辑 JSON。
- 保存后先执行 `npm run build`，再执行 `node tools/build-importance.mjs` 重算重要度，然后再次执行 `npm run build` 同步桌面产物，最后执行 `npm test`、`npm run check`、`npm run check:render`；仅保存不会更新应用。
- 重要度生成时只将未归档的内置卡片计入排名、章节权重与总数；归档卡定义和学习记录仍保留。生成结果记录学科和题库内容签名，编辑器按实际内容比对，避免仅因文件时间变化而误报。统计科的签名还包含数三题库，便于识别跨科真题引用变化。

- `content/subjects/<科目>.json` 保存学科元数据、知识卡、关系、例题、陷阱、口诀和学科文章；`content/banks/<科目>.json` 保存题型和真题；`content/principles.json` 保存原理条目；`content/app-help.json` 保存应用使用帮助；`content/subject-guides.json` 保存各学科向导。`content/manifest.json` 登记学科和题库。
- 每个学科的向导须包含 `prerequisites`、`start`、`path`、`method`、`pitfalls` 与至少一项带 HTTPS 地址的 `resources`；可用 `books` 补充推荐书名，适合考试的学科可填写 `exam`。新增学科时必须同步编写向导，构建会检查登记学科与向导一一对应及必填项。考试信息须注明适用范围并以当年官方通知为准。
- 使用 UTF-8 编辑 JSON；公式中的反斜杠遵循 JSON 转义（例如 `\\sin`）。编辑前按项目约定备份，保留已有科目、卡片和题目 ID，避免既有学习记录失去对应。
- `npm run build` 将 JSON 生成 `data/<科目>.js`、`data/bank_<科目>.js`、`data/principles.js`、`data/app-help.js` 和 `data/subject-guides.js`，再构建应用及桌面目录。生成脚本只供离线浏览器读取，**不要直接编辑**；`npm run build:check` 和 `npm run check` 检查内容与产物是否一致。
- 用户进度、错题、设置与行动数据仍由应用本地存储和既有同步机制管理，不与静态内容 JSON 混写。内容迁移不会重置学习数据。

## 内容范围与编写口径

**学科构成（北大光华 431 + 数三 + 通识）**：

- 431 = 微观经济学 + 数理统计（含计量）；**无宏观 / 金融**。数三 = 高数 + 线代；**概率论与数理统计不单独建科，也不在数三建章，统一由统计科承担**（数三题库里的概率真题用跨科标签挂到统计科卡片，见下文 `tags` 字段）。
- 教材锚点：统计 = 茆诗松 / 何书元 / 陈家鼎 + 古扎拉蒂 / 伍德里奇；微观 = 平新乔十八讲 / 范里安；数三 = 考纲（数学三考纲含概率统计，但知识卡只在统计科维护一份）。
- 例题**仅真实真题**；无真题不配例题（严禁编造）；一道真题可跨知识点复用。
- 卡面加粗 `\textbf{…}` 与 `**…**` 勿混用；正文不得泄漏内部卡片 id（见「校验归属」）。

**技能 / 语言科（教材化 · 面向初学者）**：

| 科 | 教材锚点（目录=章节骨架） | 科 | 教材锚点 |
|---|---|---|---|
| Python | 《Python 编程：从入门到实践》 | 日语 | 《标准日本语》初级 |
| C | K&R《C 程序设计语言》 | 韩语 | 《延世韩国语》1–2 |
| C++ | 《C++ Primer》 | 法语 | 《简明法语教程》 |
| Java | 《Head First Java》 | 西语 | 《现代西班牙语》 |
| JavaScript | 《JavaScript 高级程序设计》 | AI | 自建「原则与实践」（无单一经典） |
| Rust | The Book | | |

- **技能卡三段**：概念定义 → `~~~` 最小可运行示例（含教学注释）→ 要点 / 陷阱。
- **语言卡三段**：规则 → 例句（原文 + 中文翻译）→ 活用限制；朗读走 `SENTENCES`。
- 描述 / 答疑进 `HELP`，不进学习队列；`CATS` / `ORDER` / `BEGINNER` 对齐教材章序。
- **整科重构 = 整科重置**：新卡 id、学习进度重置；只扩不改骨架可保留 id。重构报告必须写明进度策略。

**行动模块**（WOOP / 习惯树 / 专注链 / 里程碑）规格见 [`ACT.md`](ACT.md) 与 [`MODULES.md`](MODULES.md)；证据分级照录，不编造研究。

---

## 学科模块形状（`content/subjects/<科目>.json`）

构建后每个运行时脚本注册 `window.SUBJECTS.<id>`；下列字段与 JSON 数据一致。

### return 字段

| 字段 | 必需 | 类型 | 含义 |
|---|---|---|---|
| `id` | 是 | string | 学科 id，如 `py` / `math3` |
| `name` | 是 | string | 全名 |
| `short` | 是 | string | 短名（选择器） |
| `group` | 是 | `'acad' \| 'skill' \| 'lang' \| 'hobby'` | 主页分组 |
| `kind` | 否 | `'formula' \| 'qa'`（默认 formula） | 公式科 vs 背诵科 UI |
| `CATS` | 是 | `{ [catKey]: 显示名 }` | 章节 |
| `DATA` | 是 | Card[] | 知识卡 |
| `META` | 是 | `{ [id]: [备用星级 1-5, 检索短语] }` | 每张 DATA 卡必须有；重要度以 `data/importance.js` 算法结果为准，缺结果时才回退备用星级 |
| `ORDER` | 是 | string[] | 章节推荐顺序（catKey） |
| `REL` | 否 | `{ [id]: {to, tag}[] }` | 关联；tag 词表与判定规则见 `docs/RELATIONS.md` §2（12 类：前置 / 先修 / 组成 / 理论 / 方法 / 应用 / 同类 / 对比 / 等价变换 / 逆运算 / 上位 / 下位，另加反向读法 `延伸` 与已弃用的 `相关`）。**`前置` 有调度含义（2.2.0 · T155）**：推送新学卡时按「前置未学完的卡不先于其前置」做稳定拓扑分层，因此 `前置` 只标真正的先修关系；教材顺序用 `先修`，不计入调度（互标成环会被收成同层，见 `docs/ARCHITECTURE.md` §调度「新卡前置优先」） |
| `EXAMPLE` | 否 | `{ [id]: Ex \| Ex[] }` | 真题例题（仅 formula 类有） |
| `PITFALL` | 否 | `{ [id]: string }` | 陷阱短文 |
| `MNEM` | 否 | `{ [id]: string }` | 记忆口诀 |
| `HELP` | 否 | `{ id, title, body }[]` | 帮助栏文章（**不**进学习队列） |
| `SENTENCES` | 否 | 语言每日一句 | 仅 lang 科 |
| `PRACTICE` | 否 | object | 以有效卡 id 为键，transfer 是迁移追问与反馈二元组。与 GUIDED 单卡互斥。两者可用 track 指定任务类型，用户改写正文后不再沿用原教学内容。 |
| `GUIDED` | 否 | object | 以有效卡 id 为键。每项含自我解释问题 ask、核对依据 check 和推演 steps（按顺序排列的标题与正文二元组）。可另含 transfer。用户修改题面或答案后回退原文研读。 |
| `BEGINNER` | 否 | string[] | 建构优先章（catKey），其余章节依然入队；缺省取 `ORDER` 前两章 |
| `SOURCE_NOTICE` | 否 | string | 学科中特定内容的署名、许可与来源索引说明；不参与调度 |

`check_data` 强制：`META` 覆盖每张 `DATA` 卡；`REL`/`EXAMPLE`/`PITFALL`/`MNEM` 的 key 与 `to` 必须存在；`cat` 必须在 `CATS`。

> **学科图标不在数据里**（2.1.7 起）：`data/*.js` 不再有 `icon` 字段（旧值多为 emoji）；学科图标统一由 `src/store.mjs` 的 `SUBJECT_ICON_URLS`（学科 id → `assets/subject_icon/icon-<id>.svg`）经 `subjectIconUrl(id)` 提供，新增学科时在那里补一行 SVG 路径。全局 UI 文案**不得再出现 emoji**：图标一律走 `src/home.mjs` 的 `UI_ICONS` / `icon(name)`（见 `docs/ARCHITECTURE.md` §设计）。

### Card（`F(id, cat, title, front, back)`）

| 字段 | 含义 |
|---|---|
| `id` | 科内唯一，风格如 `ba01` / `lim09`（2–4 字母 + 数字） |
| `cat` | `CATS` 的 key |
| `title` | 卡片标题 |
| `front` | 正面问句（题面） |
| `back` | 答案正文；典籍背诵卡为底本原文 |

可选：`ctype`（六类卡间属性，见文末「卡片整体类型」）与 `archived: true`（重构归档，不参与展示与调度）。

### 卡片形状（现行）

`F()` 是五参签名 `F(id, cat, title, front, back)`，产出上表五字段；**可选** `ctype`（六类卡间属性，见文末「卡片整体类型」）与 `archived`。此外没有别的字段，也不挂内部槽位。知识卡由正面问句 `front` 与答案正文 `back` 构成，可由人或 AI 撰写并须核查来源和质量；不从题库派生。典籍和诗词背诵卡的 `back` 使用可追溯底本原文，来源与许可见 [`content/classics-sources.json`](../content/classics-sources.json) 及 [`content/licenses/README.md`](../content/licenses/README.md)。

- **题目相关内容留在题库**：真题题面、解法、陷阱、提示、年份题号、题型标签都放在 `data/bank_*.js` 与 `EXAMPLE` / `PITFALL` / `MNEM` 静态表中，供题库页 / 错题页查阅，不复制进 `front` / `back`（见 `PRINCIPLES.md` §3、`CARD-STANDARD.md` §5）。
- **卡片不渲染例题文本（T200）**：卡片详情不再显示 `EXAMPLE` 的题面/解析，改为按题目 `tags` 索引 `bank_*.js` 的相关题，点击进入题库详情；题库题目上的知识点标签点击回到学习卡片浏览页。`EXAMPLE` 静态表只保留为题库派生题的溯源与再生成源（`tools/bank-cv.mjs`），不进入卡片界面。
- **独立流程卡**：3 条完整通用流程拆成独立程序卡，显式标 `ctype: 'procedure'`，并以 `方法` 边连回原卡；写跨题目通用的动作顺序，与概念卡一样参与正常调度，不含具体题目、数值、年份或题号。
- 卡片统一经 `buildQuestion()`；卡片数量随内容变化，以数据检查结果为准。
- **`archived: true`**：保留静态定义但不参与展示与调度；原有 `DB.cards` 记录保留在学习库中用于备份、同步及日后恢复，不计入当前活动卡的掌握度与待复习数量。只有静态定义和自建卡均不存在的孤儿记录才会清理。

**模块 `return` 保留的静态表**（题目相关内容一律不进卡片正文）：

| 表 | 用途 |
|---|---|
| `DATA` | 知识卡数组，元素形状见上 |
| `CATS` / `ORDER` | 章节字典 / 章节推荐顺序 |
| `META` | `{ [id]: [备用星级 1-5, 检索短语] }`，每张 `DATA` 卡必须有；实际重要度优先读取计算结果 |
| `REL` | 关联边 `{ [id]: { to, tag }[] }`，tag 词表见 `RELATIONS.md` |
| `EXAMPLE` | 真题例题（仅 formula 类有） |
| `PITFALL` / `MNEM` | 陷阱短文 / 记忆口诀 |
| `HELP` / `SENTENCES` / `BEGINNER` | 帮助栏文章 / 语言每日一句 / 建构环起步章 |
| `data/bank_*.js` | 独立于学科数据的题库（形状见下「题库数据」） |
| `data/link_candidates.js` | 重点队列候选精简表：覆盖 12 科学业类、每科 40 条、带 `relSig`（见 `RELATIONS.md` / `QUEUES.md`） |

`check_data` 守住形状护栏：数据模块不导出结构化静态表，卡片对象除五字段与可选 `ctype` / `archived` 外不挂内部槽位（见 `BUILD.md`、`CARD-STANDARD.md` §5）。

### Ex（例题）

```js
{ q, a, src, a2? }
// q 题干 / a 解析 / src「2025 年数三真题」/ a2 另一解
// EXAMPLE[id] 可以是单个 Ex 或 Ex[]
```

**仅真实真题**；无真题不配例题；一道真题可跨卡复用。

### 学科登记

- 运行时卡片仍通过五参工厂 `F(id, cat, title, front, back)` 生成，另保留可选的 `ctype` / `archived` 字段。
- 新增学科需要更新 `content/manifest.json`、`index.html`、`sw.js`、数据校验清单和学科图标映射；运行构建及数据检查。

当前 33 科 id：`math3 econ stats politics en corp inv music poem py mon fsa sishu acct clang cppl java js rust ai social jp kr fr es wujing xingce shenlun metrics dsa research games cognition`。

> **公考两科（2.3.0 新增）**：`xingce`（行政职业能力测验 / 行测）与 `shenlun`（申论）均 `group:'acad'` / `kind:'qa'`，按用户裁定**暂不配 `EXAMPLE`，也不建 `bank_*.js` 题库**。卡片层无独立标签字段：关联走 `REL`、常见陷阱走 `PITFALL`、技巧口诀走 `MNEM`、考查方式走 `META[id][1]`，且只给重点与易混卡配（覆盖约 30–50%）。内容按国考/省考通用大纲与主流备考共识编写，不引教材页码、不编政策文号与年份数据。

## 题库数据（`content/banks/*.json` → `window.BANK`）

题库独立于学科知识卡维护；构建产物 `data/bank_<科目>.js` 写入 `window.BANK.<subj>`，由 `src/bank.mjs` 按需加载，`sw.js` 预缓存以支持离线使用。新增题库需更新内容清单、`BANK_SUBJECT_ORDER` 和 `sw.js`。

### 顶层形状

`window.BANK.<subj> = { id, name, subjectId, sourceNote, types[], questions[] }`

| 字段 | 必需 | 类型 | 含义 |
|---|---|---|---|
| `id` | 是 | string | 必须等于文件名里的 `<subj>`（`bank_math3.js` → `math3`），`check_data` 强制 |
| `name` | 是 | string | 全名，如 `考研数学三` |
| `subjectId` | 是 | string | 对应的 `window.SUBJECTS` 科 id（知识点标签反查用） |
| `sourceNote` | 是 | string | 题源说明（取自哪几本真题册/解析册、文字层可读性、未入库年份及原因） |
| `types` | 是 | Type[] | 题型字典，非空 |
| `questions` | 是 | Question[] | 真题，非空 |

当前三科口径（`node tools/check_data.mjs` 现算）：合计 **783 题** —— `math3` **385 题 / 13 题型**、`econ` **207 题 / 10 题型**、`stats` **191 题 / 11 题型**。三科均为真题（T201 起无 `origin: card`），卡片派生题 0 条。

### Type（题型）

`{ key, name, def, judge, sample }`——`key` 科内唯一（`check_data` 强制），且必须被至少一道题命中；`def` 定义 / `judge` 判据 / `sample` 示例题号（如 `2013-Q1`）。**题型频率（自带五星）不写进数据**：由题库模块按当前学科题库内实际频次统计（`bankTypeStars`：占比 ≥0.18 → 5★、≥0.13 → 4★、否则 3★）；界面按题型频率星级筛选与排序；星级来自题型在当前库的频次，不代表单题出现次数。

### Question（每题）

| 字段 | 必需 | 含义 |
|---|---|---|
| `id` | 是 | 科内唯一。手写真题风格 `<科前缀>-<年>-<序>`，如 `m3-2019-12` / `ec-2016-1` / `st-2016-1`（t19 移除了 `m3-2019-6`、`m3-2019-13`，勿再复用这两个 id）|
| `origin?` | 否 | `'year'`（缺省即为真题）。T201 起题库只收真题，`check_data` 拒绝 `origin: 'card'` |
| `year` / `no` | 是 | 年份 / 题号（如 `二(13)`） |
| `type` | 是 | 必须是本文件 `types[].key`（`check_data` 强制） |
| `tags` | 是 | 知识点标签（**多标签**：这道题实际考察或用到的所有知识点——主考点 + 解题步骤里依赖的条件 / 工具，如成本最小化题同时挂 `pd12`、`pd11`、`pd18`；不是只挂一个主考点）。两种写法：①**本科目卡 id**（如 `pb04`），名字与自带难度在运行时由 `src/bank.mjs` 从 `window.SUBJECTS.<subjectId>` 反查；②**跨科标签** `stats:<卡id>`，用于「本科目不承担该内容」的题——目前只有一种情形：数三考纲含概率论与数理统计，但知识卡统一在统计科，故数三题库的概率真题写 `stats:pb06`、`stats:est06` 这种形式。无前缀即本科目，跨科前缀必须是已知科目且卡 id 真实存在（`check_data` 逐条校验，题库详情点标签会先切科目再定位卡片）。不复制、不改写知识点数据 |
| `star` | 是 | 库内难度 1–5 整数（**不是**知识点自带五星） |
| `stem` | 是 | 题干（LaTeX；源 PDF 文字层残损处按题号与解析上下文复原，依据写在 `src.note`，不虚构条件与结论） |
| `options?` | 否 | 选择题选项——**选择题恰 4 项、填空/解答题不得有选项**，由 `tests/bank.test.mjs` 按期望答案表逐题断言（见「校验归属」）。数据里**只存选项文本**：界面上的 `(A)`–`(D)` 前缀、答案区「答案：X」标识与正确项 `.is-answer` 全部由 `answer` 运行时派生（见下「选择题的字母与答案标识」） |
| `answer` | 是 | 答案与解析 |
| `altAnswer?` | 否 | 另一解：有则渲染为独立「另解」块（`div.bank-alt-answer`），**不另立题目、也不并入 `answer`** |
| `traps` | 条件必需 | 陷阱。**「条件必需」口径**：来源里有则必填非空，来源里没有就**整个字段省略**——不得写空串占位、不得编造。`check_data` 只对「存在但为空串/非字符串」判红，字段缺失合法；真题册题取解析册的陷阱段（解析册没有该段就省略） |
| `hint` | 条件必需 | 提示，口径同 `traps`（真题册题取解析册的提示段） |
| `school` | 是 | 题源院校/科目（t19 起），取自来源册的题块标题、**不得猜测或泛指**，且必须含 `year` 四位数字——如 `北京大学光华-431 金融学统计 2016 年`、`全国硕士研究生入学统一考试-数学三 2012 年`（数学三 2019 / 2023 / 2024 / 2025 年题为 `全国硕士研究生招生考试-数学三 …`，2012 / 2013 年题为 `全国硕士研究生入学统一考试-数学三 …`）。`check_data` 强制非空 + 与 `year` 一致 + 与 `src.file` 同源（规则表见下）；另有**题源一致性**校验：同一 `(subjectId, year, 规范化 school)` 组里不得出现两种原始写法（先规范化全角/空白/连接符/「入学统一考试」↔「招生考试」等变体再分组），同年同卷只允许一种写法——2025 数学三曾有两种写法，t21 已按试题册封面统一为「招生考试」；t32 起统计学科同一年真实存在多份不同来源的卷子（2016 年 9 种），它们规范化后互不相同，属合法形态。**t54 起从真题册增量入库的统计题（`origin: 'year'`，id `st-<年>-<n>`）取「`<院校>-<代码> <专业名> <四位年份> 年`」形态**（如 `上海交通大学-432 统计学 2022 年`、`中国科学技术大学-812 概率论与数理统计 2022 年`），且必须整体命中 `tools/check_data.mjs` 的 **13 个院校组之一**（`JYSG_SCHOOL_GROUPS`，组清单源自 `docs/refs/statq.json` 的 `groups`，组内关键词需全中，命中 0 组报一条 ERR 并点名全部组） |
| `src` | 是 | 出处，`origin === 'card'` 时为 `{ card, note }`（`card` = 来源卡片 id，必须属本学科真实卡片池；`note` 记例题 `src` 原文与缺失字段说明），否则为 `{ file, page, no, note }`——真题出处，`file` 与 `no` 必填（**仅真实真题**，无真题不入库）；`page` 为来源 txt/PDF 页号，`note` 记录文字层残损处的复原依据 |

`school` 的渲染口径：题库徽标「院校 · 年度 · 题号」由 `src/bank.mjs` 的 `bankSchoolLabel(q)` 产出——`q.school`（`trim()` 后非空）→ 兜底 `q.subjectLabel` → `BANK_SUBJECT_META[subject].label` → `q.subject`；`school` 字符串本身已含年份，徽标随后仍单列 `year · no`（如 `…-数学三 2012 年` + `2012 · 一(1)`）。

### 年份/卷筛选的取值编码（t14 起）

状态键是 `src/learn.mjs:528` 的 `bankYear`（`''` = 全部；只存三种形态：`''` / 裸年份 / `年份|来源`），选项与匹配都在 `src/bank.mjs` 的纯函数里，数据文件不存任何筛选态：

- **该年只有一种来源** → 值就是**裸年份**（如 `'2013'`，但统计 2013 年已有 3 种来源故实为 `'2013|…'`），选项文案「2013 年 · 8 题」。
- **该年有多种来源** → 值是 `'<年份>|<完整 school>'`，选项文案用来源简称：`bankYearSourceLabel`（`src/bank.mjs:379`）去掉尾部年份，故显示「2016 年 · 复旦大学 432 统计学真题 · 5 题」。**t32 起统计学科多来源年成为常态**（卡片派生题带入 72 个来源串，13 个年份有多份来源，最多 2021 年 9 种），math3 / econ 仍是单来源年；两种编码都由 `tests/bank.test.mjs` 的年份/来源口径用例逐项对拍。
- 派生：`bankYearOptions`（`:437`）从题目聚合出选项（聚合器 `bankYearRows`，`:403`，年份降序 / 同年来源升序），首项恒为 `{ value: 'all', label: '全部年份' }`；匹配走 `bankYearSelected`（`:385`，含 `|` 时年份 + 来源双匹配）。
- 切换与复位：选项点击派发 `handleAction('bankFilter', 'year=' + v)`（动作分支 `src/actions.mjs:204`，`'all'` 写入 `''`）；切科后残留的旧年份不在新学科选项里 → `bankNormalizeYearFilter`（`:457`，`bankListPage` 在 `:632` 调用）渲染前自愈回全选态；`bankReset`（`:230`）与 `resetSessionState`（`src/learn.mjs:536`，题库四键复位在 `:543`）一并复位。

### 选择题的字母与答案标识（界面派生、不落盘）

- 字母来自 `bankChoiceLetter(q)`（`src/bank.mjs:513`）对 `answer` 的三条正则（`BANK_CHOICE_RES`，`:512`：`选 X` / `答案[：:] X` / 括号 `(X)`），与 `tests/bank.test.mjs` 期望表护栏的 `letterOf()`（`:717`，正则表 `LETTER_RES` `:716`）同口径；解析不出返回 `null`，界面**不渲染空标识**（无 `options` 的题也不显示）。
- `data/bank_*.js` 里没有任何字母字段：字母一律运行时派生，改题只需改 `answer` 散文，护栏用例会同时校验字母与填空/解答题的结论锚点。
- 渲染结构：选项 `div.bank-option[data-option-letter]`（`span.bank-option-letter` 纯文本 `(A)` + `span.bank-option-text` 经 KaTeX），命中答案字母的那项加 `.is-answer`；答案区额外一行 `div.bank-answer-letter[data-answer-letter]`「答案：X」。CSS 由 `style.css` 的 `.bank-option-letter` / `.bank-option-text` / `.bank-option.is-answer` / `.bank-answer-letter` 承担。

### 题目来源（T201 起）

题库只收真题：`origin` 一律为 `year`（缺省即为真题）。卡片例题→题库的派生路径已整体删除（生成器、数据块、测试一并移除），卡片详情改为按 `tags` 索引题库中的相关题（见 §渲染文本约定）。

## 学习库 DB（每科一份）

`localStorage['<subjId>_formula_srs_v1']`，顶层：

```js
{
  schemaVersion: 1,
  cards: { [cardId]: CardState },   // 内置+自建知识卡调度
  settings: { … },
  log: { … },
  wrongs: { [wid]: WrongCard },
  custom: { [cid]: CustomCard },
  cardOverrides: { [cardId]: Override },  // 编辑/隐藏内置卡
  customRel: { [cid]: { to, tag }[] },
  updatedAt: number
}
```

### CardState（`defaultCard`）

| 字段 | 含义 |
|---|---|
| `reps` | 复习次数 |
| `ivl` | 当前间隔（天） |
| `due` | 下次到期（epoch ms） |
| `lapses` | 遗忘次数 |
| `state` | `'new' \| 'learning' \| 'relearning' \| 'review'` |
| `grad` / `step` | 学习步进进度 |
| `diff` | FSRS 难度 D（1–10），算法维护值；**与自测筛选用的「知识卡难度标签 ★1–★5」不是同一维度**（后者取自卡片 `META` 星标，t19 起自测只按星标筛，D 既不参与筛选也不在界面展示） |
| `stab` | FSRS 稳定度 S（天） |
| `fsrsInit` | 0/1，是否已初始化 D/S |
| `notes` | 用户笔记 |
| `hist` | `[{ t, m, ivl? }]` 趋势点 |
| `lastR` | 最近评分时刻；旧数据用它比较调度状态 |
| `stateUpdatedAt` | 调度状态变更时刻；评分撤销也前进，避免旧设备复活被撤销的状态 |
| `ivlR` | 与 lastR 配套的间隔侧写 |

### WrongCard（`defaultWrongCard`）

与 CardState **同构的调度字段**（`reps/ivl/due/lapses/state/grad/step/diff/stab/fsrsInit/hist/lastR/ivlR`），**无** `notes`。内容字段：

| 字段 | 含义 |
|---|---|
| `kind` | 固定 `'错题'`（`难题` 已废除） |
| `q` / `a` / `a2` | 题干 / 解析 / 另一解 |
| `src` | 来源 |
| `linked` | 关联知识卡 id 数组 |
| `linkedMastery` | **关联知识点联动开关**：`1` 开（错题评分影响关联知识卡掌握度）/ `0` 关（只走错题卡自身调度）。默认 `1`；`sanitizeWrongCard` 只在显式 `=== 0` 时保留 0，其余一律收敛为 1——**旧数据缺字段按 1 处理**（历史得降级行为不回滚，新评分按新规则） |
| `errType` | 错误类型标签 |
| `lastSolveMs` | 上次重做用时 |

`linkedMastery = 0` 目前只有一处自动写入：例题入错题（`wrong.mjs` 的 `markAsWrong`）——例题只进错题本、只按自身调度复习，不再改动关联知识点；手动录入的错题（`saveWrongInput`）保持默认 `1`，行为与既往一致。降级调用点在 `demoteLinked(w, rating)`（`r <= 1` 时触发），三道早退：`linkedMastery === 0`、无 `linked` 关联、`rating > 1`。云同步与导入导出**整卡透传**，不做字段级改写。

### settings

| 字段 | 默认 | 含义 |
|---|---|---|
| `dailyNew` | 10 | 每日新卡上限（0=暂停） |
| `queueOrder` | `'review'` | **学习顺序**（2.2.0 起）：`'review'` 先复习 / `'new'` 先新学。白名单净化，非法值一律回退 `'review'`（老库加载即落默认，行为不变）；只影响队列拼装与到期卡插队时机，不改 FSRS 调度。见 `ARCHITECTURE.md` 调度段的「学习队列顺序」 |
| `targetS` | 90 | 毕业目标稳定度（天） |
| `targetLinkExam` | true | 与考试日挂钩 |
| `fdr` | 0.9 | 期望保留率（0.80–0.98） |
| `goalTitle` | `'考研'` | 倒计时目标名 |
| `bareRecall` | false | 裸回忆（隐藏分类徽标） |
| `importanceThreshold` | `'4'` | **重点队列阈值**（`'5'` / `'4'` / `'3'` / `'0'`，`'0'` = 停用重要度路径）。走 `PREF_OVERLAP_KEYS` 的本课 / 全局作用域（作用域表随全局偏好共享，切科不变），非法值回退 `'4'` |
| `quizCfg` | `{ cards: {…}, wrong: {…} }` | **自测配置**，按来源分开存（知识卡 / 错题）。每份 `{ count, cats, diff, mastery }`，缺省 `{ count: 10, cats: [], diff: [1, 5], mastery: [0, 100] }`：`count` 取整夹 1–50；`cats` 只保留非空字符串并去重（分类白名单属学科层知识，store 层不校验，读取侧 `quizSanitizeConfig` 会用当前科 `CATS` 再净化一次）；**`diff` 是知识卡难度标签 ★1–★5 的区间**（t19 起，不再是 FSRS 记忆难度 D）：写入侧夹 1–5（`src/quiz.mjs:247-248` 的 `QUIZ_DIFF_MIN`/`QUIZ_DIFF_MAX`，缺省 `QUIZ_DEFAULT_DIFF = 3` 见 `:251`），读取/导入侧 `src/store.mjs:299-305`/`:305-323` 同样夹 1–5 并按 `storedQuizRange(…, 1, 5, [1, 5])` 补齐——**旧档按新上界夹取迁移**（`[1, 10]` → `[1, 5]`、`[3, 7]` → `[3, 5]`），`normalizeDB` 与 `importDB` 共用同一净化器、结果一致；`mastery` 夹 0–100，区间逆序自动交换。形状由 `storeQuizCfg` / `storeQuizCfgOne` 定义 |

`targetH` 已迁移为 `targetS`（勿再写入）。

### log

| 字段 | 含义 |
|---|---|
| `counts` | `{ [YYYY-MM-DD]: { n, r, w, intro, q } }`：n 新学 / r 复习 / w 错题重做 / intro 当日引入新卡数 / **q 当日自测题数**（与 n/r/w/a 同层，由 `quizSaveRecord` 累加本场 `total`） |
| `revlogs` | 评分日志数组（上限 4 万裁最旧；撤销评分时移除对应记录） |
| `revlogUndos` | `{ [t\|cid\|r]: 撤销时间戳 }`；跨设备去除被撤销的评分记录 |
| `quiz` | **自测记录数组**（`quizSaveRecord` 写入；上限 200 条、超出裁最旧。写入侧常量是 `src/quiz.mjs` 的 `QUIZ_MAX_RECORDS`，读取/导入侧是 `src/store.mjs` 的 `STORED_QUIZ_MAX_RECORDS`，云同步侧是 `src/sync.mjs` 的 `SYNC_QUIZ_MAX`——三处同值 200，改一处必须三处同改）。单条见下 |
| `daily` | 每日计数（`{ [date]: number }`） |
| `studyTime` | `{ [date]: 毫秒 }` 前台学习时长（**不是分钟**；展示时 `/60000`） |
| `detail` | 逐日逐卡计数 |
| `checkins` | 打卡日 |
| `mastery` / `metrics` | 当日快照 |
| `newIntro` | `{ ids: string[] }` **已引入新卡并集**（非「今日」；今日引入数在 `counts[date].intro`） |

`revlogs` 单条（`pushRevlog`）：`{ t, cid, r, st, ivl, k }`——时间戳 / 卡 id / 评分 1–4 / 评分前状态编码（new=0, learning=1, review=2, relearning=3）/ 本次间隔 / 类型 `k`：知识卡 `'k'`、错题重做 `'w'`、知识卡自测 `'q'`。对齐 FSRS 优化器复习日志。

`quiz` 单条（`quizSaveRecord`）：`{ t, mode, total, correct, pct, ms, msAvg, predicted, gap, verdict, byCat, weak, queued, diff, mastery, cats }`——本场开始时刻 / 来源 `'cards' | 'wrong'` / 题数 / 答对 / 正确率 % / 总用时 ms / 每题均时 / 预测掌握度 % / 差距 `pct - predicted` / 档位 / 逐章 `[{ c, n, ok }]` / 表现差入队 id / 入队张数 / 本场配置（难度区间＝知识卡星标 ★1–★5 · 掌握度区间 · 章节；`diff` 记的是**本场筛选区间**，历史记录保留写入当时的旧值、不被迁移回写）。

- **存储层只校验、不解释**：`storedQuizRecordValid` 只要求「普通对象且 `t` 为有限数」（时间戳是云同步去重键），其余字段一律原样保留——存储层二次解释只会在将来加字段时静默丢数据。
- 加载与导入两条路径都过 `storeQuizRecords`：非法元素**单独丢弃**（不整块清空）、逐条深拷贝（导入后不与来源共享引用）、超限只留最新。

新自测报告追加 `reportVersion: 2`、`plannedCount`、`unanswered`、`retryCount`、`retryCards`、`retryRecovered`。知识卡的 `total/correct/pct/byCat/counts` 只统计首答；回炉次数与恢复张数单列。`t` 使用会话固定记录时间，重复收尾不重复落账。旧记录不改写。

自测会话保存在本地键 `athena_quiz_session_v1:<科目>:<cards|wrong>`，形状为 `{ v: 1, savedAt, session }`；不进入学习库或云同步。会话包含题目进度、首答/回炉标记、待结算卡和完成报告。恢复时校验题目存在性、容器、评分与索引，损坏快照不恢复。

### normalizeDB 自愈规则（读旧数据必知）

- 缺字段补默认；数值字段非有限 → 丢弃/拒收。
- 学习/重学卡 `due` 缺失或写到 >1h 之后 → 改为「即刻到期」；自测结算精确推至评分日结束后一分的合法排期保留。
- 静态 `DATA` 中已不存在的 `cards` id → 删除（孤儿）。
- 规范化回写 **保留** 原 `updatedAt`。

## 行动模块存储（独立于学习库）

规格与规则以 [`ACT.md`](ACT.md) 为准。键 `athena_act_v1`（可拆 `athena_habit_v1`）：

```js
{
  // 计划主干 = WOOP；旧 ifThen / envAudit 加载与 mergeActModule 时丢弃
  woops: [{
    id, wish, outcome, obstacle,
    planIf, planThen,
    cues?: [{ text, action: 'remove'|'adapt', note? }],  // 外部提示（原环境审计并入障碍步）
    createdAt, updatedAt
  }],
  habits: [{
    id, title, parentId: string|null, tag?: string,
    toleranceDays: number, missCount: number,
    doneDates: string[],           // YYYY-MM-DD
    createdAt, updatedAt, removedAt?: string
  }]
}
```

- **不写入**各科 `*_formula_srs_v1`；同步合并若扩展须另表，禁止刷新学习库 `updatedAt`。
- 习惯树判定纯函数建议 `evaluateHabitDay`（级联移除 / 容忍天数 / 标签组保护）— 测试在 `tests/habit.test.mjs`。
- 合并 `mergeActModule` 只并 `woops` + `habits`；默认载荷 `{ woops: [], habits: [] }`。

## 云同步合并（摘要）

见 `docs/ARCHITECTURE.md`。逐段口径：

| 段 | 合并规则 |
|---|---|
| `cards` / `wrongs` | 并集；同卡调度按 `stateUpdatedAt` 与 `lastR` 中较新者选边，知识卡与错题笔记按 `noteUpd` 独立选边，同时间戳保留本地非空笔记或另一侧非空笔记 |
| `custom` / `cardOverrides` / `customRel` / `bankNotes` | 并集；带更新时间的同一条目取较新版本，无时间标记时本地优先 |
| `log.daily` / `log.studyTime` | 新增数据按设备增量去重后求和；旧数据以保守基线合并 |
| `log.counts` / `log.detail` | 新增数据逐日逐字段或逐卡按设备增量求和；旧数据以保守基线合并 |
| `log.checkins` | 取「或」 |
| `log.mastery` / `log.metrics` | 取当日 `studyTime` 较长一侧的快照 |
| `log.newIntro.ids` | 并集（本地在前） |
| `log.revlogs` / `revlogUndos` | 按 `t\|cid\|r` 合并撤销标记并剔除对应日志；其余日志去重、按时间排序、超 4 万裁最旧 |
| `log.quiz` | 按 `String(t)` 去重并集（本地在前 → 同 `t` 以本地记录为准）、`t` 升序、超 200 留最新 |
| `settings` | 本地优先（正在使用的设备）；`updatedAt` / `schemaVersion` 取大 |

- 同步比较合并内容而不是只比较两端整体时间；错题、自定义内容、覆盖、关联和题库笔记的删除有时间标记，旧快照不会重新引入已删除项。
- 单向完全上传/下载先归档被覆盖的一侧；归档失败则该项停止，下载时本机发生修改也停止。失败结果逐项报告，不能把一次操作视作跨学科原子事务。
- 设备增量从本版开始记录，历史聚合和旧版设备产生的并发活动无法完全还原；删除和编辑的先后仍受设备时钟偏差影响。建议所有设备更新到同一版本。旧版本产生的错误评分无法自动辨认。
- `log.syncCounterV1` 保存历史基线及每个设备的正负增量；本机设备标识保存在 `athena_sync_device_v1`，不随设备备份迁移。`syncRecordsV1` 保存错题和自定义内容的更新及删除时间。
- 行动模块中的计划与专注节点仍按节点并集合并，尚无统一删除标记；另一设备保留旧副本时，删除的节点可能再次出现。

- **合并不刷新 `updatedAt`**：`updatedAt` 取两端 max，去重键是内容本身（时间戳），不是计数器——写回时不得刷新（见 `ARCHITECTURE.md` §云同步）。
- **畸形载荷防御**：`mergeDb` 起手用 `syncSafeMap`（非对象 → `{}`）/ `syncSafeList`（非数组 → `[]`）把外层容器降级，按「该侧没有这段数据」继续；口径是**只守外层容器、不深度净化日值**（曾净化 `counts` 日值，把 `counts: { d2: 4 }` 洗成 `{}`，已回退）。修复后 `out.log.revlogs` 恒为数组。

## 导出格式

| 格式 | 形状 |
|---|---|
| 单科 | `{ format: 'formula-memory', version: 2, subject, db }` |
| 全科 | `{ format: 'athena-all-backup', version: 1, subjects: { [sid]: db } }` |
| 完整设备 | `{ format: 'athena-device-backup', version: 1, exportedAt, appVersion, storage: { [key]: string } }` |

### 完整设备备份与恢复

- `storage` 白名单以 `src/backup.mjs` 的 `deviceBackupKeys()` 为准：各科学习库、学习会话、两类自测会话；行动、习惯检查、习惯组、专注、里程碑；全局学习偏好、外观、建构、重点队列及移出偏好、错因、视图与学习过程记录。
- 值为原键存储的字符串（JSON 容器在校验后规范化序列化）；学习库业务字段完整透传，保留自测日志来源 `q`、零新卡上限和自建内容等。导出前先落盘，并优先采用较新的 IndexedDB 学习库。
- `athena_sync` 同步账号配置、缓存、无关站点键及恢复控制记录不进入文件；不从文件恢复这些键。完整备份的恢复替换全部白名单项，文件中缺少的对应项清除。
- 旧单科、全部科目、裸学习库或科目映射只替换对应学科，并清除这些科目的旧学习/自测会话；行动、全局设置与其他科目保留。未知格式、版本、科目、键或非法容器拒绝，预览不写入恢复数据。
- 预览显示备份时间、范围、学习库/已开始学习卡/错题/评分记录/自测报告/WOOP/习惯/专注单元/里程碑与本地设置会话数量，并与本机比较；确认后才恢复。
- IndexedDB 的 `kv` 中 `athena_device_restore_v1` 保存唯一一份恢复保障记录：`{ v: 1, phase, at, keys, beforeLocal, beforeMirror, pauseBefore, receipt }`。`phase` 为 `applying / complete / rolled-back`，该记录不进入备份文件或云同步。替换本地数据前必须先持久保存副本与目标学习库镜像；核对失败回退两份存储；启动发现 `applying` 时先继续回退，失败则停止加载数据。
- 完整恢复要求 IndexedDB 可用；恢复前副本建立失败时不覆盖本地数据。完成后的核对摘要保留在 `receipt`，恢复前副本可单独下载。
- 本地控制键 `athena_backup_restore_in_progress_v1` 标记尚未完成的恢复，不进入备份或云同步。恢复中断且 IndexedDB 暂不可读、保障记录缺失或不可识别时，启动停止加载数据并提供重试及下载恢复前副本入口；已完成或已回退的恢复仅清理遗留标记。
- 本地控制键 `athena_backup_sync_pause_v1` 表示恢复后的自动同步暂停，不进入备份或云同步。手动同步全部成功，或用户重新开启自动同步时解除暂停；同步凭据保持本机原值。

## 渲染文本约定（卡面）

| 写法 | 结果 |
|---|---|
| `$..$` / `$$..$$` | KaTeX 数学 |
| `**…**` | 加粗 |
| `\textbf{…}` / `\underline{…}` | 加粗 / 下划线（标题含公式时用 `R\`…\``） |
| `~~~lang` … `~~~` | 等宽代码块（原样，不经数学/加粗） |
| `①②③…` / 全角 `（n）` | 长答案分点 |

### 校验归属（勿混淆）

| 约束 | 工具 | 级别 |
|---|---|---|
| 内部卡片编号泄漏进 title/front/back | `check_data` | **ERR**（exit 1） |
| 结构：重复 id / META 缺失 / REL·EXAMPLE 断裂 / 非法 cat | `check_data` | **ERR** |
| 散文 `**` / `$` 未成对（剥 `~~~` 后） | `check_data` | **WARN**（不致 exit 1） |
| 渲染后 katex-error / 残留 `\textbf`·`\n` 等命令 / 字面 `**` | `check_render` | **ERR** |
| 题库：`BANK_FILES` 未挂载 `window.BANK.<subj>` / `id` 与文件名不符 / 缺 `name`·`sourceNote` / `types`·`questions` 为空 | `check_data`（`BANK_FILES` 见 `tools/check_data.mjs:36`） | **ERR** |
| 题库：题目 id 重复；缺 `stem`/`answer`/`year`/`no`/`type`/`tags`/`school`/`src`；`star` 非 1–5 整数；`type` 不在 `types` 内；`tags` 不是真实卡 id（含跨科标签前缀写错或目标卡不存在）；`src.file`·`src.no` 缺失 | `check_data`（标签池 = 本科目真实卡 id；`stats:<id>` 按前缀到对应科目池校验，故要求 `window.SUBJECTS` 先加载） | **ERR** |
| 题库：`traps`/`hint` **存在但为空串或非字符串**（`traps`/`hint` 为**条件必需**（t58）：来源没有对应内容时整个字段省略——缺失合法，不得编造、不得写空串占位） | `check_data`（判定 `tools/check_data.mjs:225-229`，`for (const fld of ['traps', 'hint'])`；反证 `backup/scratch/bank-validator/prove-conditional.mjs`） | **ERR**（exit 1） |
| 题库：`school` 缺失/空、`school` 不含 `year`、`school` 与 `src.file` 不同源（`SRC_SCHOOL_RULES`：JYSG 真题册 → **13 院校组之一**（`oneOf` 语义＝school 必须同时命中某一组的全部关键词，命中 0 组报一条 ERR 并点名组清单；组清单 `JYSG_SCHOOL_GROUPS` 内联在 `tools/check_data.mjs:41-55`，取自 `docs/refs/statq.json` 的 `groups`）；数学三解析册 → 必含「数学三」；光华历年真题-修订版（微观）→ 必含「光华」+「431」） | `check_data`（`SRC_SCHOOL_RULES` 见 `tools/check_data.mjs:59-62`、应用处 `:265-278`；同源关键词只取自来源册题块标题，不容许猜测/泛指；反证 17 例见 `backup/scratch/bank-statq/check-src-rule.mjs`，日志 `src-rule-proof.txt`） | **ERR** |
| 题库：`src.file` 未被同源规则覆盖；`school` 年份与 `src.file` 四位年份不一致 | `check_data` | **WARN**（不致 exit 1） |
| 题库：同一年同一份卷子出现两种 `school` 写法（先规范化全角/空白/连接符与「入学统一考试↔招生考试」，再按 `(sid, year, 规范化 school)` 分组，同组 ≥2 种原文即 ERR 并打印两种原文与各自题 id） | `check_data`（「题源一致性」段；反证可把 `ATHENA_DATA_DIR` 指向临时副本） | **ERR**（exit 1） |
| 题库：题型 key 重复、题型缺 `name`·`def`·`judge`·`sample` | `check_data` | **ERR** |
| 题库：某题型无任何题目命中 | `check_data` | **WARN**（不致 exit 1） |
| 题库：题干·解析·陷阱·提示泄漏内部编号 / `**`·`$` 未成对 | `check_data` | **ERR** / **WARN** |
| 题库：数学三答案被改写（选择题字母与期望表不符 / 填空·解答题的结论锚点丢失）、新增或删除 math3 题未同步补期望表、选择题选项数不为 4、填空/解答题带了选项 | `tests/bank.test.mjs`（期望表 `tests/fixtures/bank-answer-manifest.json`，181 条 = choice 118 + fill 63，守卫 `:726-760`（口径注释 `:721-725`）；`letterOf()` 正则 `:717`） | **ERR**（`node --test` 失败） |
| 题库：界面选项字母 / 「答案：X」标识与 `answer` 派生结果不一致（含无 `options` 的题不得出现标识） | `tests/bank.test.mjs`（渲染管线贯通 `:1824`、选择题标识 `:1894`） | **ERR**（`node --test` 失败） |
| 题库：题量掉到下限以下（math3 < 380 / econ < 200 / stats < 190 / 合计 < 770） | `tests/bank.test.mjs` 的 `MIN_QUESTIONS` / `MIN_TOTAL`（由三科求和派生）；T201 删除派生题后下限按真题侧实际量重设 | **ERR** |
| 题库：`subOf` 标记不成立——例题标了「已被某条 year 真题覆盖」但缺 `id`/`item`、`subOf.id` 不在本科题库、指向卡片派生题、或声明压制后题库仍收录该卡片派生题 | `tools/check_data.mjs`（subOf 段；计数输出 `小问级不重复收录(subOf 压制)`）+ `tests/bank.test.mjs:433` 不变量用例（三科；`subOf` 目标必须是覆盖该例题的最高覆盖 year 题且 ≥ 0.25；未标记的 `origin==='card'` 行对任何 year 行覆盖 < 0.9） | **ERR** / `node --test` 失败 |
| 题库：学生可见字段（`stem`/`answer`/`traps`/`hint`/`altAnswer`/`options`）里出现开发痕迹（裁片、`backup/`、`scratch/`、参考文件路径、`.png`/`.jpg` 等） | `tests/bank.test.mjs:1174`（唯一允许的例外是 econ 的「答案待批」占位，条数只许减少） | **ERR**（`node --test` 失败） |
| 加粗 `\textbf{}` 与 `**…**` 勿混用 | 风格约定（`AGENTS.md`） | 无工具强制 |

新增/修改字段时：更新本文 + `normalizeDB`/`sanitize*` + 同步合并 + 导入导出，并补 `tests/` 若行为可测。

**答案护栏的期望表是第二个事实源**：`tests/fixtures/bank-answer-manifest.json` 逐题记 `kind`（`choice` → 字母 / `fill` → 锚点）+ 转录出处（`src`），`_meta.provenance` 明写「手工逐题转录、不得由脚本从数据生成」，`_meta.evidence` 指到文本层行号；因此改 `data/bank_math3.js` 的答案必须**同时**改期望表并给出处，否则 `node --test tests/bank.test.mjs` 转红。**第一波终值**：表覆盖 `math3` 全部**非卡片派生题 181 条**（`choice` 118 + `fill` 63）——选择题字母取自 2012/2013/2019 解析册文本层与 2023/2024/2025 扫描件读图，非选择题记源解析末式的关键结论锚点；`econ` 15 条 / `stats` **90 条**手写真题的答案尚无人工转录表（`stats` 手写量为 257 − 167 = 90，与 T142 前 260 − 170 同值：T142 只移除卡片派生题，未动 year 题；t64 期文档写作 92 系 t67 判重删除 2 条 year 题之前的读数），卡片派生题（math3 182 / econ 161 / stats 167）改由「卡片例题逐题同源」对拍块把关（`tests/bank.test.mjs:342`（stats）/`:548`（math3 + econ）），扩表属 2.2.0 后续批次（`docs/refs/2.2.0-PLAN.md` §1.2 Q4c/Q6）。


## 行动侧其它键（与学习库隔离）

| 键 | 内容 | 云同步 |
|---|---|---|
| `athena_habit_groups_v1` | 习惯组 minK 等 | ✅ 载荷 `habitGroups` |
| `athena_habit_state_v1` | 每日检查/结算状态 | ❌ 不参与（打卡日志在 `habits[].doneDates` 内随行动键同步） |
| `athena_focus_v1` | 专注链 · 单元 · 判例 · 编制 | ✅ 载荷 `focus` |
| `athena_mile_v1` | 里程碑 Hit 记录 | ✅ **已接入云同步**：载荷 `mile.hits`，按 `defId` 去重、同 `defId` 取 `at` 较新并集；Def 是代码常量 `MILESTONE_DEFS`，不入云 |
| `athena_act_cfg_v1` | 行动设置 | ✅ 载荷 `settings`（设置本地优先） |
| `athena_global_prefs_v1` | 全局偏好（可重叠项） | ❌ 不参与 |

- 行动设置键 `athena_act_cfg_v1`：专注链那一份只由白名单字段构成——`sanitize` 逐字段构造输出（`flavor` / `typeNames` / `levelNames`），已下线键（如 `showLevelTag`）即使旧数据里存在也被**静默忽略**、不输出也不抛错（`src/settings.mjs:86-96`，注释 `src/settings.mjs:93`）；保存写回 `src/settings.mjs:147` 的 `saveActSettings`，专注链段落盘为 `athena_focus_v1.settings`（`src/settings.mjs:174`）。

行动侧同步载荷字段：`act`（`athena_act_v1`）/ `habitGroups` / `focus` / `mile` / `settings`；`updatedAt` 为组装时刻（`Date.now()`），合并取两端 max。老云端载荷缺少 `mile` 字段时按空结构 `{ hits: [] }` 处理（不抛错），完全下载时与其他行动键同语义单向覆盖。

详见 ACT.md。

---

> 本文件只保留现行数据形状。历史派单、实测基线与过程记录不作为现行依据（见 `AGENTS.md` §6）；卡片粒度见 `CARD-STANDARD.md`，提问 / 队列 / 关联 / 内容批次 / 构建 / 功能模块的权威文档见 `AGENTS.md` §2。



---

## 卡片整体类型（`ctype`）

卡片可带一个可选字段 `ctype`，标明这张卡属于哪一类知识；缺省时由 `src/relations.mjs` 的 `cardTypeOf(card, metaPhrase)` 按标题与检索短语判定。合法值六类：

| ctype | 含义 |
| --- | --- |
| `concept` | 概念 / 定义 |
| `formula` | 公式 / 恒等式 |
| `theorem` | 定理 / 性质 / 规律 |
| `distinction` | 辨析 / 易混 |
| `procedure` | 做题程序 / 方法流程 |
| `application` | 应用 / 题型 |

- 类型是**卡间属性**，不是卡片内部的内容槽位：只用于同类易混聚类、反预热分组键 `章节 | 类型 | 模板前缀`、知识网络节点着色。
- 不用来生成卡片内容，不改变提问方式。
- **程序类卡片**显式标 `ctype: 'procedure'`，与概念卡一样参与正常调度与间隔；完整通用流程拆成独立程序卡，以 `方法` 边连回原卡，内容是跨题目通用的动作顺序，不含具体题目、数值、年份或题号。
- 类型判定规则与关系词表的唯一真源是 `src/relations.mjs`；护栏见 `tests/relations.test.mjs`。
