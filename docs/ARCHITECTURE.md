# ARCHITECTURE — 模块与数据流

> 现行设计原则以 [`docs/PRINCIPLES.md`](PRINCIPLES.md) 为唯一活口径；应用领域总索引见 [`AGENTS.md`](../AGENTS.md) §2。本文件只保留**现行架构**（总览 / 设计系统 / `src/` 拼接顺序 / 存储 / 云同步 / 调度 / 题库 / 校验闸门）。
> 历史派单、实测基线与过程记录不作为现行依据，也不在本文留痕。

> 配合 `AGENTS.md` 使用。字段/卡面约定见 `DATA_SCHEMA.md`，协作纪律见 `WORKFLOW.md`，构建与闸门见 `BUILD.md`。

## 总览

```mermaid
flowchart LR
  subgraph 静态内容
    D["data/*.js\nwindow.SUBJECTS\n+ data/bank_*.js\nwindow.BANK"]
  end
  subgraph 构建
    B["tools/build.mjs"]
    S["src/*.mjs"]
    A["app.js 生成物"]
    T["tools/build-tauri.mjs\n→ dist/"]
    S --> B --> A
    B --> T
  end
  subgraph 运行时
    A --> ST["store: localStorage 主\nIndexedDB 备份"]
    A --> UI["home/learn/wrong/\nbrowse/quiz/bank/\nstats/map/settings"]
    A --> ACT["act.mjs + habit.mjs + focus.mjs\n行动：计划/习惯树/专注链"]
    A --> SY["sync.mjs\nGitHub 私仓"]
    A --> R["render.mjs + KaTeX"]
  end
  D --> UI
  ST <--> SY
  ACT --> UI
```

- **零 npm 运行时依赖**：浏览器直接加载 `index.html` → `data/*.js` → `app.js`。
- **源码拼接**：`src/*.mjs` 不是 ESM 运行单元，而是 IIFE 内片段；带 `export` 的纯函数模块在拼接时剥离 `export` 行（见 `tools/build.mjs` 的 `stripExports`），以便 `tests/*.mjs` 以 ESM 方式单独 import 对拍。
- **构建工具契约**：`tools/build.mjs` 是纯函数模块（`buildProduct` / `buildBody` / `runCli`），`import` 它零副作用，仅在做主模块时执行 CLI（`invokedDirectly` 守卫）；`tests/build.test.mjs` 因此可直接 import 拼装逻辑做对拍。
- **生成物**：`app.js`、`CHANGELOG.md`、`dist/` 不可手改。
- **行动模块规格**：`docs/ACT.md`（WOOP 主干计划 / 习惯树 / 专注链 / 过程反馈红线）。

## 设计系统（2.0）

| Token | 亮色 | 用途 |
|---|---|---|
| `--bg` / `--bg-elevated` / `--bg-sunken` | `#F7F8FA` / `#FFF` / `#EEF0F3` | 层级 |
| `--accent` / `--accent-2` | `#3B82F6` 蓝 / `#D4537E` 粉 | 学习 / 行动·里程碑 |
| 字体 | 系统栈 + PingFang SC（`fonts/inter-*.woff2` 拉丁） | UI 13–14 / 正文 15 |

布局：桌面左侧栏；iOS 底栏 + safe-area；Today 双栏；`Ctrl/⌘+K` 命令面板。空态插画 `assets/empty-*.webp`。

### 卡面文本层（T201，Linear 层次）

- **分段**：`splitAnswerBlocks()`（`src/app.mjs` 的 TESTABLE 块）把正文切成 `point`（①/（1）分点）、`label`（`定义：/条件：/易混：/适用条件：` 等短标签）、`para`（段落）三类，空行与长句再做二级细分。T206 起 `ANS_LABELS` 补齐学科标签（易混/易错/条件/适用/含义/对比/前提/边界/推导/结论/性质/判定/方法/记忆等 90 余词，多字词排在单字词前）；标签必须**裸写**或**成对加粗**（`**定义**：`），`**关键结论：…**` 这类整句加粗不算标签，避免吞掉开头 `**` 造成收尾落单。
- **渲染**：`renderInto()` 支持 `$…$ / $$…$$`（KaTeX）、`**加粗**`、`*斜体*`、`__下划线__`、`==高亮==`，以及 `\textbf / \underline / \textit` 等文本命令；标签块把「标签」拆成 `.ans-label`（等宽、字距放宽、accent 色），其余走 `.ans-label-body`。
- **样式**：`.ans-point` 悬挂缩进（折行对齐正文首字、首字符用 accent 色）；`.ans-section` 左侧 2px 规 + 极浅渐变底；`.kx-block` 公式块独立成面（`--bg-sunken` + 1px 边）；`.front` 用 display 字族、16.5px/1.7、略紧字距，与 `.back` 的 16px/1.9 阅读节奏区分。
- **数据侧**：内联 `。适用：` 这类标签在数据清洗时规范成行首分段（一次完成，渲染层不再猜）；公式卡只留公式本体（见 `CARD-STANDARD.md` §5）。
- **书写约定（T202 第二轮）**：① 每张卡的首句若是定义/结论/分点标题，用 `**…**` 加粗（6–20 字的「…：」标题或 10–40 字的定义句）；② `①②③` 分点各占一行，不在同一行连写；③ 警示语（易错/注意/陷阱）只在整句自洽时用 `==…==` 高亮，且 `==` 不得落进 `$…$`（`check_data` 已加 `==` 成对与「公式内」两条校验）。

**图标与 emoji 政策（2.1.7 起）**：UI 文案里**不得再出现 emoji**（含 ✅❌➕🔊📚🌳 这类在多数系统下渲染成彩色 emoji 的码位）。承担图标职责的用 `src/home.mjs:176` 起的 `UI_ICONS` + `icon(name)`——24×24 单色手绘线稿、`viewBox="0 0 24 24"`、class `ui-icon`、`aria-hidden="true"`；渲染写法是「`appendChild(icon('plus'))` + `appendChild(document.createTextNode(' 文案'))`」（范例 `src/learn.mjs:642-643`），图标名清单：`home / deck / wrong / search / pencil / chart / graph / cap / sliders / help / act / habit / mile / bank / plus / speak / check / cross / archive`。学科图标走 `src/store.mjs` 的 `SUBJECT_ICON_URLS`（`subjectIconUrl(id)` → `assets/subject_icon/icon-<id>.svg`），**数据文件不再带 `icon` 字段**（见 `DATA_SCHEMA.md`）。不承担语义的装饰前缀直接删掉（留文字）；排版符号与纯文字字形不属于 emoji，照旧可用：`→ ← ⇒ ↔ … – — ↻`、`★ ☆ ✓ ✔ ✗ ☰`、乐谱 `♭ ♯ ♮ ♩ ♬`。校验方式：`python backup/scratch/focusplan/verify-emoji-clean.py`（扫 `src/ data/ index.html style.css sw.js`，只放行上面的 KEEP 集；代码注释不计入）。

## `src/` 拼接顺序（`tools/build.mjs` `ORDER`）

| # | 模块 | 职责 |
|---|---|---|
| 1 | `config.mjs` | 全局常量：`GOAL_DEFAULT` / `TARGET_S_DEFAULT` / `DAY` / `dayStart`（须最先） |
| 2 | `app.mjs` | IIFE 开头、`VERSION`、`CHANGELOG` 数组、`bootKatex` / `splitAnswerBlocks`（卡面分段） |
| 3 | `fsrs-core.mjs` | FSRS-6 公式层：权重 `FW`、R(t,S)、间隔、D/S 更新（export 供对拍） |
| 4 | `sched.mjs` | 学习/重学/复习步进状态机 `applySchedRating`（知识卡；export） |
| 5 | `interleave.mjs` | 交错/辨析聚类 `interleaveRelated`（export） |
| 6 | `store.mjs` | 学科切换、DB 读写、sanitize、导入导出、自建卡/覆盖 |
| 7 | `render.mjs` | `renderTex` / `renderProse` / KaTeX 与代码块 `~~~` |
| 8 | `learn.mjs` | **共享学习核心**（文件名易误导）：会话键、掌握度/毕业、评分 `applyRating`、记忆模块 `memoryBox`、`renderApp`/`renderSubnav`/`renderDock` 壳层 |
| 9 | `browse.mjs` | **知识卡学习页 + 卡面编辑**（易误导）：`buildSession`/`renderLearn`/`renderLearnCard`/`doRate`、内置卡编辑弹窗 |
| 10 | `wrong.mjs` | 错题本（录入、重做、浏览、统计）；错题调度 export |
| 11 | `quiz.mjs` | **帮助 + 浏览列表 + 自测**（易误导）：`renderHelp` / `renderBrowse` / `renderQuiz` |
| 12 | `bank.mjs` | **题库 POC**：真题浏览（范围恒等于全局学科选择器；题型/知识点/难度（≥）/年份·卷**四组自绘下拉** + 关键字筛选）与详情、徽标「院校 · 年度 · 题号」、选项 (A)–(D) 与「答案：X」标识、一键入错题；徽标/标签/筛选器选项/选项/答案一律经 `texEl`（KaTeX）渲染；数据读 `window.BANK.<subj>`（export 纯函数 `bank*`） |
| 13 | `settings.mjs` | 设置、更新日志 UI |
| 14 | `stats.mjs` | 统计、负载预测、考试日展望（export） |
| 15 | `map.mjs` | 原理页（学习科学 + 认知科学）+ 知识图谱 |
| 16 | `home.mjs` | **Today 主页**：双栏（左今日复习 due / 右习惯·专注摘要）、里程碑 1 条、快捷入口、学科网格、每日精选 |
| 17 | `sync.mjs` | GitHub 云同步合并 `mergeDb`/`runSync`（export） |
| 18 | `act.mjs` | **行动·计划**：WOOP 主干（P=如果-那么，外部提示并入障碍）、RSIP 设计手册帮助（export 纯校验可测） |
| 19 | `habit.mjs` | **行动·习惯树**：RSIP 层级/每日检查/组 minK/内化/强化（export `evaluateHabitDay` 等） |
| 20 | `focus.mjs` | **行动·专注链**：CTDP 神圣座位 `#N`/下必为例/预约 15 分/侦查/继位；四级（unit→group→corps→army）严格逐级归属、番号最小空缺复用、层级由**树杈引导 + 番号 + 名称**表达（t41 起无彩色/字号/文字标层级规则，风味开启时番号升级为中文序数层级名）、剩余时间悬浮提醒（export 纯函数） |
| 21 | `mile.mjs` | **行动·里程碑**：条件 + 解锁时间 +「这说明…」+ 深链；Def 是代码常量、Hit 记录进云（export 纯函数） |
| 22 | `network.mjs` | **知识网络**（一级模块）：Canvas 2D/3D 关系图。2D 为「前置深度环 × 章节扇区」径向布局，3D 为球面力导向 + 透视投影；显著度 = 入度 + 前置后代数；关系按 `REL_TAG_META.vizColor` 着色、有向边画箭头、对称边虚线；悬停高亮邻居、点击跳 `jumpToCard`、图例过滤、章节筛选、2D/3D 切换与自转；纯函数在 `BEGIN/END TESTABLE network` 块（`tests/network.test.mjs`） |
| 23 | `actions.mjs` | 事件总线 `handleAction`、主题/抽屉/学科下拉、导入导出、`initApp`；键盘刷卡：Space/Enter 显示答案、1-4 评分、←/→ 切卡（learn→goback/gofront，wrong→wgoback/wgofront，输入框焦点不触发） |

**知识网络（T210 / T211）**：`src/network.mjs` 不新增静态数据，运行时读 `DATA` + `REL` 建图；节点指标 `netMetrics`（入度/前置深度/后代数 → score）、关联拆分 `netRelations`（入边/出边，自环剔除）、布局 `netLayout2D`（径向）/`netLayout3D`（球面力导向）、投影 `netProject3D` 均为纯函数；画布层只做绘制与交互。

**点击语义（T211 改）**：点节点第一次**只选中**——节点加虚线圈、其余淡出，右下角 `.net-panel` 先显示「知识点内容」（`front`/`back` 经 `texEl` 走 `renderTex`，支持 KaTeX/分点/结构标签，默认限高 172px、超长可展开），再按「前置（本卡依赖）/ 后继（依赖本卡）/ 其他关联」列出所有关联卡；面板标题、关联卡名与悬停提示同样交给 `netTitleEl` → `texEl`（KaTeX），画布节点标签因 Canvas 无法排版 KaTeX，统一走 `netTexShort` 压成可读 Unicode（上标/下标/分式/希腊字母/函数名，`$x^{n}$` → `xⁿ`）；同一张卡只出现一次，多种关系以小标签标在行尾；再点同一节点、点面板里的任一条目或「进入卡片」才 `jumpToCard`。点空白取消选中，`Esc` 取消、`Enter` 进入（画布 `tabindex=0`）。移动端面板固定贴 Dock 上方（`--dock-h`），避免「进入卡片」被底栏压住。入口在 `index.html` 的侧栏/顶栏/抽屉与 `learn.mjs` 的 `SHELL_NAV`，视图分发在 `browse.mjs` 的 `renderApp`，动作 `netMode` / `netReset` / `netLegend` / `netClear` 在 `actions.mjs`。

**全屏（T212）**：网络页右上角「全屏」调用 `netToggleFullscreen()`，优先 `requestFullscreen()` 全屏 `.network-view`；浏览器不支持或拒绝时退化为伪全屏（`body.net-fauxfull` + `position:fixed; inset:0`）。进入/退出后 `netResize()` + `netPrepareLayout(true)` 重排，`fullscreenchange` / `webkitfullscreenchange` / `Esc` 统一收口；离开网络页由 `renderApp` 调 `netExitFull()` 清理，避免遮罩残留。

**关系不变量（T211）**：`tools/check_data.mjs` 新增前置成环硬校验（只对活动卡做 Kahn 拓扑，残留节点判 `ERR`）。全库 28 科当前 0 环；前置方向统一「后继 → 前置」，互为前置的一对保留更基础的一条、反向降为「延伸」；无法成对翻转的长环边降为「相关」。对称标签要求两向成对；考研五科（数三 / 微观 / 统计 / 政治 / 英语一）孤立活动卡为 0（其余语言/技能科暂无 REL，不在本轮范围）。

**文件名 ≠ 职责**（历史命名）：改知识卡学习 UI 去 `browse.mjs`；改掌握度/评分入口/应用壳层去 `learn.mjs`；改浏览列表或帮助或自测去 `quiz.mjs`；改题库（真题筛选/详情/入错题）去 `bank.mjs`。找错文件是本仓最常见的浪费。

`stripExports`（拼接时去掉 `export`，便于 tests 以 ESM 导入）：`fsrs-core` `interleave` `sched` `store` `wrong` `sync` `stats` `act` `habit` `focus` `mile` `bank`（共 12 项）。

改顺序或增删模块时，必须同步：`tools/build.mjs` `ORDER`、`stripExports` 列表（若需测试导出）、以及本文表格。

**漏登记的后果（2.1.0 的真实起因）**：新模块若只加文件、不登记进 `ORDER`，产物里就缺这段代码；若登记了 `ORDER` 却漏进 `stripExports`，产物里会**残留顶层 `export` 行**——浏览器按普通脚本解析时直接 `SyntaxError`，整站白屏（`app.js` 是普通 `<script>`，不是 `type="module"`）。所以「新增模块」= 文件 + `ORDER` + `stripExports` + 本文表格 + `index.html`（若是数据文件）四处同改。

## 内容加载

`index.html` 按固定列表加载 28 个 `data/*.js`（`math3`…`wujing`，末尾追加 `xingce` / `shenlun`，全清单见 `DATA_SCHEMA.md`），最后加载 `app.js`。每个数据文件写入 `window.SUBJECTS.<id>`。**T180**：这 29 个脚本统一带 `defer`——浏览器并行下载、HTML 解析不再被 4.55 MB 数据阻塞，执行顺序仍按文档顺序（defer 保序），学科注册先于 `app.js` 的关系不变。新增学科须四处同改：`index.html` 加载清单、`tools/check_data.mjs` 的 `FILES`、`sw.js` 的 `APP_ASSETS`（data 文件与学科 SVG 两处）、`src/store.mjs` 的 `SUBJECT_ICON_URLS`。

- **题库数据另成一套（T180 起按需加载）**：三个 `data/bank_*.js` 共 2.06 MB，各自写入 `window.BANK.<subj>`（与 `window.SUBJECTS.<id>` 并列，互不污染；形状见 `DATA_SCHEMA.md`）。**首屏不再加载**：`index.html` 已移除这三条同步脚本，改由 `src/bank.mjs` 的 `bankEnsureData()` 在首次进入题库视图时并行动态注入（`bankLoadAttempted` 保证只尝试一次，某个文件缺失时交给原空态、不死循环）；`renderBank()` 未加载时先显示「题库数据加载中…」，`onload` 后经 `renderApp()` 重渲染。三个文件仍在 `sw.js` 的 `APP_ASSETS` 预缓存清单里，**离线进题库照常可用**。新增题库文件要**两处同改**：`src/bank.mjs` 的 `BANK_SUBJECT_ORDER` + `sw.js` 的 `APP_ASSETS`。
- **Service Worker 缓存策略（T180）**：导航仍网络优先（骨架要新）；`app.js` / `style.css` / `data/*.js` / 图标等静态资源改为**缓存优先 + 后台更新**（stale-while-revalidate）——命中缓存即刻返回，网络请求只把新版本写回缓存、不阻塞渲染。原来一律网络优先，在线刷新时 30+ 个文件仍要逐个回源。发版时 `sw.js` 的 `VERSION` 必须 bump：`activate` 会清掉所有不含新版本号的缓存并重新预缓存，所以缓存优先不会让用户停在旧数据上（这也意味着**同一版本内改静态资源必须同步 bump `ms3-vN`**）。
- `store.setSubject(id)` 切换当前科：绑定 `CATS` / `DATA` / `META` / `EXAMPLE` / `REL` / …，写 `localStorage` 记住上次科目。
- `refreshData()` 把静态卡 + 用户覆盖（`cardOverrides`，可 hidden）+ 自建卡（`custom`）合成当前展示用 `DATA`；`archived` 卡与孤儿 id 会被排除/清理。

## 存储

| 键 | 内容 |
|---|---|
| `<subjId>_formula_srs_v1` | 该科学习库 DB（主存 localStorage） |
| `<subjId>_formula_session_v2` | 学习会话（队列游标等） |
| `ms3_formula_theme` | 明暗主题 |
| `athena_act_v1` | 行动·计划 + 习惯节点（WOOP / habits；旧 ifThen/envAudit 丢弃；见 `ACT.md`；**独立于学习库**） |
| `athena_habit_groups_v1` | 习惯树组配置（minK 等；与学习库、act 隔离，避免被 `actSanitize` 剥掉） |
| `athena_focus_v1` | 专注链 CTDP 状态（链/判例/预约；与学习库及 `athena_act_v1` 隔离） |
| `athena_mile_v1` | 里程碑 Hit 记录（`MILE_KEY`；Def 是 `mile.mjs` 的代码常量，不入存储、不入云） |
| `athena_view_state_v1` / `athena_active_queue_v1` / `athena_wrong_cause_v1` / `athena_construct_v1` / `athena_appearance_v1` | 提问视图 / 重点队列 / 错因 / 建构会话 / 外观偏好的本地轻量状态；**只落本地**，不进 `DB.cards`、云同步载荷、FSRS 输入（见 `QUESTION.md` / `QUEUES.md` / `MODULES.md`） |

**键隔离红线**：`athena_act_v1` / `athena_habit_groups_v1` / `athena_focus_v1` / `athena_mile_v1` 一律**不得**写入 `*_formula_srs_v1`（云同步、导入导出亦只认学习库键）。

IndexedDB `kv` 作为同 key 备份；加载时 `localStorage` 优先，缺失则回退 IDB。写入走 `saveDB` → 100ms 合并 `flushSave`。规范化（`normalizeDB`）会补默认字段、拒收 NaN、修远期 due、删孤儿卡，并以 `saveDB(true)` 回写（**不**刷新 `updatedAt`，避免污染云同步新旧判断）。

## 云同步（`sync.mjs`）

- 通道：用户 GitHub 私仓 `athena-sync/` 目录。**T180 起载荷为 gzip 字节的 base64**（`CompressionStream` 缺席或压缩失败时自动退回明文 JSON），读取侧按 gzip 魔数双读，升级前写入的明文文件照旧读得懂。
- 启动拉取；评分落盘约 30s 后防抖上传；回前台超 5 分钟自动同步。
- **合并**：卡片/错题并集，同卡比 `lastR` 等选边；日志逐日取大/取或；自定义内容冲突本地优先；设置本地优先；覆盖前只在「对侧有本机未见变化」时归档（`archive/` 每科保留最近 10 份）。
- **自测记录**（`log.quiz`）：按 `t` 去重并集（本地在前 → 同 `t` 以本地记录为准）、`t` 升序、超上限只留最新（`SYNC_QUIZ_MAX = 200`）；合并不推进 `updatedAt`（去重键是时间戳，不是计数器）。
- **畸形载荷防御**：`mergeDb` 起手用 `syncSafeMap` / `syncSafeList` 把「非对象 / 非数组」的容器降级为空对象 / 空数组，按「该侧没有这段数据」继续合并，不因 `TypeError` 中断整条同步链路（修复后 `out.log.revlogs` 恒为数组）。口径是**只守外层容器、不深度净化日值**：曾尝试净化 `counts` 日值，会把 `counts: { d2: 4 }` 洗成 `{}`，已回退。
- **行动模块**（`athena-sync/data/_act.json`）：载荷 `{ act, habitGroups, focus, mile, settings }` 一并同步（`runSync` / `forceUploadAll` / `forceDownloadAll` 三条路径共用同一组装/写回漏斗）；里程碑只同步 Hit 记录（`defId` 去重、同 `defId` 取 `at` 较新并集），Def 是代码常量不入云；老云端载荷无 `mile` 字段按空结构 `{ hits: [] }` 处理。
- 同一设备**同一时刻只跑一轮**（`runExclusive` 总闸）；一轮内部由「28 个文件完全串行」改为 `mapLimit(..., SYNC_CONCURRENCY = 4)` 受限并发——不同学科是不同云端文件，互不冲突，每科自己的 409 重拉合并重试照旧；收尾的 `loadDBAsync` / `buildSession` / `renderApp` 仍串行。
- **T180 提速三件套**：
  - **载荷**：`ghPutJson` 用 `CompressionStream('gzip')` 把 DB 压成字节再 base64，`ghGetJson` 按魔数 `1f 8b` 区分为 gzip / 明文两种格式（`syncEncodeContent` / `syncDecodeContent` / `syncIsGzipBytes` 均为可测纯函数）。中文 + 日志重复度高的库实测 821 KB → 45 KB。`b64encodeUtf8` / `b64decodeUtf8` 保留作明文回退与旧格式兼容。**兼容边界**：升级前的旧客户端读到 gzip 会在 `JSON.parse` 处抛错、该科计入 `failed`；异常发生在任何写回之前，**不会用本机旧数据覆盖云端**（fail-safe），所有设备刷新到新版后即恢复，升级窗口内旧设备该科暂不同步。
  - **索引**：一轮开始先 `GET athena-sync/data/`（Contents 目录 API）拿全部文件的 blob sha，与本机 `athena_sync.lastSyncSha` 比对；`syncNeedFetch` 判据是「云端 sha 变了 ∨ 本机 `updatedAt` 自上次同步后有新改动」，两边都没变就整科跳过；「本机无此库 ∧ 云端无此文件」直接跳过，连 404 的 GET 都省掉。刻意**不另维护云端 manifest 文件**：目录 API 是服务端真值，旧版设备直接写 `data/` 也能被立刻发现，还省掉一次 PUT 与一处多设备并发冲突点。目录请求失败 / 404 时退回全量扫描（宁可多拉不可漏拉）。
  - **修剪**：归档修剪只对这一轮确实写了归档的学科跑（`syncSubject` 返回 `archived`），并同样 4 路并发；原来每科无条件 GET 一次归档目录。`forceUploadAll` / `forceDownloadAll` 三条路径一并并发化。
- **实测**（`backup/scratch/perf-loading/probe-sync.mjs`，GitHub API 桩驱动真实 `runSync()`）：3 科样本稳态 **学科 GET 0 / PUT 0**（原来 27 科 GET + 27 次修剪 GET ≈ 56 次串行往返）；一端变更只拉 1 科；本机改动 GET + PUT 各 1 次且 PUT 为 gzip；目录索引 404 时退回全量 3 科。加载侧另有 `backup/scratch/perf-loading/check-loading.mjs`（13 项 PASS：首屏 0 个题库请求、进题库才拉 3 个、全程无未捕获异常）。

## 卡面答案分段（`splitAnswerBlocks` · `app.mjs`）

- 入口：`splitAnswerBlocks(answers)` 把答案串切成块 `{ type, content, label? }`，`type` = `point`（①/（n）分点）/ `label`（结构标签）/ `para`（空行段落或长散文句末细切）/ `text`（其余散文），渲染在 `render.mjs` 的 `renderProse`；`~~~` 围栏在 `renderTex` 层已整块 `<pre>`。优先级 ①分点 ≻ 结构标签 ≻ 空行分段 ≻ 长句细切。
- **标号边界（2.2.0 · T156）**：`ansPointBoundary(str, start)`（`src/app.mjs:277`，引导符表 `ANS_POINT_LEAD = '。！？；!?;：:—→'`）决定一个 `①`/`（n）` 是否算「新分点」——字符串开头、行首（可带空格/Tab/全角空格缩进）、句末标点、列举引导符之后才算；句中同形标号（`由①②③可证`、`第③条`、`条件②③失效`、`X_{(1)}`）不算，否则一句完整的话会被拦腰切成两块。结构标签的同类判断早就有 `ansLabelBoundary`，分点标号此前**没有**边界判断（`pointCuts.push(idx)` 无条件入列，即 T156 修的断点）。
- 保护区：`ansProtectedRanges`（`src/app.mjs:206`）覆盖 `$…$` / `$$…$$` / `\cmd{…}` / `**…**` / `~~~` 围栏，分段不得切在区间内；`ansTrimEdge`（`src/app.mjs:200`）裁边含全角空格 `\u3000`（行首允许全角缩进后，上一块尾部不留悬空空白）。
- 测试：`tests/render-bullets.test.mjs` 用 vm 抽取 `BEGIN/END TESTABLE answer split` 标记块（`src/app.mjs:192` / `:417`，不含 `VERSION`/`CHANGELOG`/bootstrap），覆盖句中/行首两态、公式与加粗保护、`~~~`、空行/标签/长句细切、块契约与「拼回 == 原串」。

## 调度（勿与 FSRS 公式层混淆）

- **公式层** `fsrs-core.mjs`：对齐 FSRS-6 官方，无自创封顶。
- **状态机** `sched.mjs`：Anki 式学习步进（分钟级 steps）+ 复习阶段 FSRS 更新。四档：0 Again / 1 Hard / 2 Good / 3 Easy → G=1..4。
- **毕业/掌握度**：稳定度 S 对目标 `targetS` 的对数压缩（自创展示指标，标 ⚠️）。
- **提前复习接口** `sched.mjs` 的 `markCardDueNow(c, now)`：只把到期时间移到「现在」、**不动记忆历史**（export 供对拍；错题自测入队与浏览页「立即重学」都走它；知识卡自测的 Again 走重点队列，不碰到期时间）。
- **错题卡** `wrong.mjs`：v1.16.0 起纯复习态 FSRS（添加即视为当日遗忘）；失败可降级关联知识卡（受 `linkedMastery` 开关约束，见下）。
- **学习队列顺序**（`browse.mjs` · 偏好键 `queueOrder`，2.2.0 起）：设置项「学习顺序」二选一——`review` 先复习（默认、历史行为）/ `new` 先新学。队列按两个会话切段：**复习会话** = 到期复习（`state=review`）+ 重学步进（`relearning`）；**新学会话** = 未学新卡（`new`）+ 学习步进（`learning`）。唯一的例外是分钟级步进卡：`learning`/`relearning` 受短时记忆步进窗口约束，两种顺序下都立刻回队首（`queueSurfacesNow` 的步进卡短路）。因此两种顺序只差「尚未开始的会话里的到期复习卡是否插队」：判据 `queueCardRank(order, state) ≤ queueSessionRankOf(order, 活动会话)`，默认顺序下活动会话恒为复习会话（rank 0），判据恒真 = 与历史行为逐字一致（回归锁见 `tests/queue-order.test.mjs`）。`buildSession` 拼 `segNew`/`segReview`；`surfaceDue` 把「晚于活动会话」的到期卡**先移出 head** 再经 `queueMergeDeferred` 插回待学区同会话组最前（必须移出再插回，否则它停在 `max(pos,frontier)` 之前永远轮不到、活动会话也被钉死在前一会话）；切换设置调 `reorderQueue()` **只重排未学队列**（head 与 `pos` 原地保留，区别于 `rebuildQueue()` 的重建归零）。队首区（`front`）由 `queueSortFront` 排序：**步进卡整组排在到期复习卡之前**（组内各自按 due 升序）——只按 due 混排会让刚点过「忘记」的学习卡排到逾期数天的复习卡之后，+2/+10 分钟窗口白等，用户进了复习会话就再也等不到它；`surfaceDue` 末尾 `scheduleStepRefresh(now)` 再按最近一张未到点步进卡设一次性定时器（≤15 分钟，单例、每次渲染重设），到点自动重渲染把卡拉回队首，不依赖用户下一次评分。纯函数在 `src/browse.mjs` 的 `BEGIN/END TESTABLE queue order helpers` 标记块（测试用 vm 抽取，不新增模块 → 不动拼接表），偏好净化在 `store.mjs` 的 `PREF_OVERLAP_KEYS` / `prefSanitizeGlobal` / `normalizeDB`（非法值一律回退 `review`）。

- **新卡前置优先**（`browse.mjs` · 2.2.0 · T155）：推送新学卡时按 `REL` 里 `tag === '前置'` 的关系做**稳定拓扑分层**——只保留「本批内 + 未学」的前置边，迭代 Tarjan 收缩强连通分量（互标前置收成同一层，环内边是唯一允许违反的边），层号 = 1 + max(跨分量前置层号)，输出按 `(层, 输入序)` 排（同层保持 `shuffle`/`interleave` 的输入顺序）。`buildSession` 接两次：截断前（`shuffle` 之后）先排，使入选集合成为「层前缀」＝天然前置封闭，不改变 `dailyNew` 数量语义；`interleaveByIds` 之后（`interleave.mjs` 的 `shuffleArr` 会在交错内部二次洗牌）再排一次定最终顺序。无前置边时原样返回（语言/技能等 5 科逐字不变）。纯函数在 `BEGIN/END TESTABLE prereq helpers` 块（`prereqRelOf` / `prereqOf` / `prereqOrder`），测试 `tests/queue-prereq.test.mjs`；真实数据（全池、全新库）环外违规 0、每卡恰一次。已知边界：数据侧互标前置成环时（econ 12 组 / math3 4 组 / stats 15 组）环内顺序由当日洗牌决定，任何拓扑序无解，需改数据标注；`surfaceDue` / `reorderQueue` 不接前置（只改「推送新卡」这一出口）。

### 错题卡 ↔ 知识点联动（`linkedMastery`）

- 字段：错题卡 `linkedMastery`（`store.mjs` `defaultWrongCard()` 默认 **1**；`sanitizeWrongCard` 只在显式 `=== 0` 时保留 0，其余一律收敛为 1）。语义：`1` = 错题评分影响关联知识卡掌握度；`0` = 只按错题卡自身调度，**不**改关联知识点。
- 例题来源自动为 `0`：`wrong.mjs` 的 `markAsWrong(ex, linkedId)` 写 `w.linkedMastery = 0`（例题只看自己）；手动录入的错题（`saveWrongInput`）保持 `1`，行为与既往一致。
- 降级发生在 `demoteLinked(w, rating)`，由 `doWrongRate` 在 `r <= 1`（Again/Hard）时调用；三道早退：`linkedMastery === 0`、无 `linked` 关联、`rating > 1`。
- **旧数据缺字段按 1 处理**（历史得降级行为不回滚）；整卡透传，云同步/导入导出不做字段级改写。

## 自测（`quiz.mjs` · 知识卡自测 / 错题自测）

- **结构**：`src/quiz.mjs` 的 `BEGIN/END TESTABLE quiz core helpers` 纯函数块（配置净化、筛题、组卡、判定、报告、日志聚合、候选、入队），其后是接 DB 与 DOM 的适配层、配置面板与视图。纯函数一律穿过适配层读写 `DB`，所以测试可脱离浏览器对拍。
- **四维配置**：`count`（1–50）/ `cats`（章节）/ `diff`（**知识卡难度标签 ★1–★5**：`QUIZ_DIFF_MIN = 1`、`QUIZ_DIFF_MAX = 5`；缺省空档位 `QUIZ_DEFAULT_DIFF = 3`）/ `mastery`（掌握度 %，0–100）；按来源（知识卡 `cards` / 错题 `wrong`）分别落 `DB.settings.quizCfg.{cards,wrong}`，读写即 `storeQuizCfg` 的不动点（见 `DATA_SCHEMA.md`）。
- **难度口径（t19 起）**：`diff` 取知识卡星标——`quizStarNorm` 与 `learn.mjs` 的 `starText` 同规则；知识卡走 `quizCardCandidates` 的 `starOf`，错题取关联卡 `wrongs[].linked[0]` 的星标、未关联按 `QUIZ_DEFAULT_DIFF` 兜底（`quizWrongCardCandidates`）。FSRS 记忆难度 D **既不参与筛选、也不在卡面展示**；配置页难度行写作「难度范围（★）」+ 提示「知识卡难度标签（★1–★5，取自卡片星标）」，报告筛选范围行同口径。
- **知识卡自测（现行）**：`quizBuildCardQueue(entries, cfg, rnd)` 只抽卡、不生成题面 / 选项；渲染时 `renderQuizCardQuestion` 用 `buildQuestion()` 取题面与答案，与学习页共用同一条提问路径。流程 = 正面 → 独立回忆 → 翻面看全 → 四档自评（Again / Hard / Good / Easy）。**独立测试会话**：不写 `DB.cards` / revlog / 今日复习计数，不改 FSRS 参数、不改到期时间。
- **Again → 重点队列**：`quizBuildCardReport` 只把 `r === 0` 收进 `weakIds`；`finishQuiz` 经 `quizActiveAdd(..., 'quiz')` 用 `queueAdd(source:'wrong', weight: SOURCE_WEIGHT.wrong, from:'quiz')` 写入 `athena_active_queue_v1`，**不新增来源档位**、不改四档权重。`activeQueueSeen` 故意保持旧值，交给 `renderLearn` 的 `syncActiveQueueForUI` 把新卡并入 deck；学习页评分后 `doRate` 自动出队。
- **错题自测（卡片形式）**：`quizWrongCardCandidates` 抽错题元数据 → `quizBuildCardQueue` → `renderQuizWrongCardQuestion` 正面题面、翻面解析 / 巧解、四档自评（不会 / 思路错 / 算错 / 会做对）。不会 / 思路错：同题回炉一次（`quiz.retryIds` 去重）并 `quizEnqueue` + `markCardDueNow` 提前到期；可选 `linked` 知识点卡经 `quizActiveAdd(..., 'quiz-wrong:<wid>')` 入重点队列。报告 = 完全做对率 / 四档分布 / 章节 / 用时 / 回炉与补卡。
- **报告**：知识卡 = 自评回忆率（良好 + 简单）/ 四档分布 / 章节表现 / 用时 / Again 清单；错题 = 完全做对率（会做对）/ 四档分布 / 章节表现 / 用时 / 回炉与提前到期 / 补卡清单。
- **未到期卡的「立即重学」入口在 `browse.mjs`（不在 `quiz.mjs`）**：`browseRelearnEligible(c)` 判 `review`/`learning`/`relearning` 且 `due` 在未来；`decorateBrowseRelearn(list)` 给每张合格卡补一行 `⏰ 立即重学`（原定时间提示 + 提前复习不重置记忆历史），并包装 `buildBrowseList` 使初级视图与局部重绘都走同一路径；装饰抛错时只丢入口，绝不让浏览列表整体崩掉。

## 题库（`bank.mjs` · POC）

- 数据：`data/bank_math3.js` / `bank_econ.js` / `bank_stats.js` → `window.BANK.<subj>`（形状与 `school` 口径见 `DATA_SCHEMA.md`）；`bank.mjs` 只读不写，知识点标签复用 `window.SUBJECTS.<subj>` 的 id（运行时反查，不复制数据）。T201 起只收真题，三科共 **783 题**（math3 385 / econ 207 / stats 191），卡片派生路径已删除；下限护栏在 `tests/bank.test.mjs` 的 `MIN_QUESTIONS`（380 / 200 / 190，合计由三科求和派生）。
- 常量：`BANK_SUBJECT_META`（`:21-26`，科 → label/short/subject）、`BANK_SUBJECT_ORDER = ['math3','econ','stats']`（`:27`）。
- 纯函数块：`src/bank.mjs:30-501` 的 `BEGIN/END TESTABLE bank-helpers`（星级/题型频率/标签归类/匹配/筛选/数据访问/选项/徽标/查重/年份与字母解析），`export` 清单在 `:991-1008`。
- **题库范围恒等于全局学科选择器**（t17 起）：`bankCurrentSubjectId()`（`:37`）只认 `math3`/`econ`/`stats`，页内科目卡（`.bank-subjects`）与 `subject=` 参数已整体下线；三科之外的学科渲染空状态 `bankSubjectEmpty()`（`:593`，`.bank-empty.bank-empty-subject`，提示用顶部学科选择器切到三科之一），不抛错、不残留上一科题目。`bankOpenFromWrong()`（`:572`）从错题入口进题库时，科目不符会先 `switchSubject(q.subject)` 再写 `bankOpen`（顺序不能反，否则被 `resetSessionState()` 清掉）。
- **会话状态不在 `bank.mjs`**：`bankType`/`bankTag`/`bankStar`/`bankYear`/`bankQuery`/`bankOpen`/`bankOnlyWrong` 声明在 `src/learn.mjs:525-531`（全部 `src/*.mjs` 拼进同一 IIFE，重复声明会语法错误），新增状态必须同步补进 `resetSessionState()`（`src/learn.mjs:536-545`，题库四键的复位在 `:543`）。
- **导航接线**：二级导航 `learn.mjs` 的 `renderSubnav`（`:631` 导航项含 `['bank','题库']`、`:636` 图标 `bank: 'bank'`，图标本体是 `src/home.mjs:176` 的 `UI_ICONS.bank`）；视图派发 `src/browse.mjs:7` 的 `else if (currentView === 'bank') renderBank();`；`src/actions.mjs:45` 的 nav 分支把 `bank` 归到 `currentModule = 'cards'`。
- **六个动作**（`src/actions.mjs`）：`bankFilter`（`:174`，解析 `key=value` 的 **type/tag/star/year/query**；页内科目与频率维度已下线、切科不复位筛选，改筛选清 `bankOpen`）、`bankOpen`（`:193`）、`bankStep`（`:200`，先 `bankFilteredQuestions()` 再退化 `bankAllQuestions()`）、`bankBack`（`:219`）、`bankAddWrong`（`:223`，入错题后自行 `renderApp()`）、`bankReset`（`:230`，四组筛选与关键字一并复位，含「已重置题库筛选」toast）。
- **四组自绘下拉筛选**（t7 定稿结构 · t20 落视觉 · t14 加年份；不再是原生 `select`）：`bankFilters()`（`:887`）渲染容器 `.bank-filters`（四块 `.bank-filter`：题型 / 知识点 / 难度（≥）/ 年份·卷，顺序固定，年份追加在难度之后），每块 = `label.bank-filter-label` + **触发按钮** `button.bank-select.bank-select-<key>`（`data-bank-facet` / `data-arg` / `aria-haspopup="listbox"` / `aria-expanded`，内含 `span.bank-select-text`（经 `texEl` 渲染当前值）+ `span.bank-select-caret('▾')`）+ **弹层** `div.bank-select-menu[role="listbox"][data-bank-menu=<key>][aria-hidden]`，选项是 `button.bank-select-option[role="option"][data-value][data-arg=<key>=<v>][data-action="bankFilter"][aria-selected]`（选中项加 `.is-selected`），超限禁用项是 `div.bank-select-option.bank-select-option-more[aria-disabled]`。构件工厂 `bankFilterField(labelText, key, options, current)`（`:830`）；展开/收起 `bankOpenSelect`（`:801`），收起走 `bankCloseSelect`（`:789`，点选项即收起），点外部关闭 / Esc 关闭（并 focus 触发按钮）由文档级 `bankBindSelectDismiss`（`:763`，只绑一次）负责，同一时刻只展开一个（`bankSelectOpen`，`:727`；`renderBank`（`:615`）开头清空）。
- **为什么不用原生 `select`**（t7 的根因）：原生 `<option>` 只能承载纯文本，知识点标签里的公式会以 `$…$` 明文出现；自绘下拉的选项文本经 `texEl`（`src/learn.mjs:555`）进 KaTeX 渲染管线，且能携带随值变化的 `data-arg`——选项点击直接派发 `handleAction('bankFilter', key + '=' + v)`（全局 `[data-action]` 委托在 `src/actions.mjs:360`；动作名与 `type=`/`tag=`/`star=`/`year=` 语义不变）。选项由纯函数 `bankTypeOptions()`（`:260`）/ `bankTagOptions()`（`:308`，超过 `BANK_TAG_OPTION_LIMIT = 60`（`:272`）时附禁用项「其余 N 个知识点（缩小筛选后可见）」）/ `bankStarOptions()`（`:337`，★5→★1）/ `bankYearOptions()`（`:437`）产出；题型频率维度（`.bank-facet-freq`、`typeStar=`）已整体下线，历史参数静默忽略。
- **年份/卷筛选（t14 起）**：状态键 `bankYear`（`src/learn.mjs:528`，`''` = 全部）。取值编码：该年只有一种来源 → **裸年份**（如 `'2013'`）；同一年多来源 → `'年份|来源'`（来源 = `bankSchoolLabel(q)`）。派生与匹配：`bankYearRows`（`:403`，按 (year, school) 聚合出 `{year, school, count}`，年份降序 / 同年来源升序）、`bankYearOptions`（`:437`，首项「全部年份」，选项文案「2013 年 · 8 题」，多来源时「2013 年 · 来源简称 · N 题」——简称由 `bankYearSourceLabel`（`:380`）去掉尾部年份）、`bankYearSelected`（`:385`，含 `|` 时年份 + 来源双匹配）、渲染前自愈 `bankNormalizeYearFilter`（`:457`，`bankListPage` 在 `:638` 调用：切科后残留的旧年份不在本学科选项里就回全选态）。动作分支写状态在 `src/actions.mjs:204`（`'all'` → `''`），复位在 `bankReset`（`:230`）。值编码与校验口径见 `DATA_SCHEMA.md`。
- **列表排序（T201）**：工具条右侧 `bankSortBar()` 提供「年份 / 题号 / 难度 × 正序 / 倒序」，状态为 `bankSort` / `bankSortDir`（`learn.mjs` 声明、`resetSessionState` 复位），比较器 `bankSortCompare()` 的次级键固定为「年份降序 → 题号数值升序 → id」，同键内顺序稳定。
- **概览与命中数是两条口径**：`.bank-count` 恒为「本科目总量」——「数学三 · 共 385 题 · 13 类题型」，不随筛选塌陷；`.bank-hit` 是当前筛选命中数的活数行，未筛选时与总量相等。
- **徽标与详情（一律经渲染管线）**：列表卡与详情页顶部同一套徽标 =「院校 · 年度 · 题号」（`bankSchoolLabel(q)`，`:367`：`q.school` → `q.subjectLabel` → `BANK_SUBJECT_META` 兜底）+ `.bank-badge-year`（`year + ' · ' + no`）+ 题型 `bankTypeName`（`:532`）+ 题型频率星级 `bankTypeStars`（`:57`）+ 库内难度星级；列表卡的徽标与标签 chip（含「+N」）在 `bankItemNode`（`:904`）、详情页同款在 `bankDetailNode`（`:961`）——**全部经 `texEl`（KaTeX）渲染**，含公式的标签（按标签 id 去重、口径 = `bankTagTitle()` 反查到的卡片 `title` 含 `$`：math3 43 条 / econ 8 条 / stats 12 条，量具 `backup/scratch/docs-wave-a/probe-facts-t64.mjs`）渲染后节点文本里不再有明文 `$`（修复前是纯文本 `el()`）。详情页的「来源」整块已移除（t17，注释留痕 `src/bank.mjs:1002-1003`，并说明 `q.src` 仅供数据侧审计），`q.src` 只供数据侧审计（`check_data` / t19 溯源表）与 2.2.0 全量入库。
- **选择题字母与答案标识（t7 起，纯派生、不落盘）**：有 `options` 的题（math3 现 **148 题**，每题恰 4 项；econ/stats 无选择题）选项逐项加 `(A)`–`(D)` 前缀——`div.bank-option[data-option-letter]` > `span.bank-option-letter`（**纯文本** `'(A)'`，不渲染） + `span.bank-option-text`（`texEl`），与答案字母一致的那一项加 `.is-answer`；答案区在散文前多一行 `div.bank-answer-letter`「答案：X」（带 `data-answer-letter`），解析不出字母则不渲染这一行。字母由纯函数 `bankChoiceLetter(q)`（`:513`）从 `answer` 派生，三条正则 `BANK_CHOICE_RES`（`:512`）与 `tests/bank.test.mjs` 期望表护栏的 `letterOf()`（`:717`，正则表 `LETTER_RES` 在 `:716`）同口径；无 `options` 的题、以及解析不出字母的题一律不显示标识（界面不出现空「答案：」）。
- **入错题查重与错题本同源**：`bankSameQuestion`（`:482`）的口径是「题干 `trim()` 后严格相等」（不做全半角/大小写/内部空白归一），与 `src/wrong.mjs` 的 `markAsWrong()` 查重判定逐字镜像；`bankLookupWrongEntry`（`:470`）/ `bankWrongState`（`:483`）委托该判定，列表卡按钮与详情页按钮据此显示「已在错题本」（点按定位到错题本），第二次点击由 `markAsWrong` 的同类查重兜住、不会产生重复错题。

## 错题模块二级导航（错题自测 · t18）

- **二级项 = 重做 → 自测 → 浏览 → 统计**（t18 起）：`src/learn.mjs:628` 的 items `[['wrong','重做'],['wrongQuiz','自测'],['wrongBrowse','浏览'],['wrongStats','统计']]`，图标表 `:633`（`wrongQuiz` 复用与卡片模块自测同一枚 `pencil`）；**页内「错题自测」按钮已在 t28 整体删除**（原 `wrongQuizEntry()` 函数与三处调用一并移除，只留 `src/wrong.mjs` 中「页内入口已删除」的说明注释），二级栏是唯一入口。
- **功能入口清单与死链护栏**：导图两处功能清单都已补「错题自测」（`src/map.mjs:26`「注意三网络」与 `:467`「专注链 · CTDP」的同一条目 `{ label: '错题自测', nav: 'wrongQuiz' }`，紧随「错题本」）；`tests/map.test.mjs`（5 用例）把 map 里的 `nav` 取值与 `src/actions.mjs` 的 `case 'nav'` / `case 'module'` 取值集合对齐——map 里出现取不到的死值就转红（可用 `ATHENA_MAP_FILE` / `ATHENA_ACTIONS_FILE` 指向临时副本反证），`package.json` 的 `test` 脚本已把该文件列进 17 个测试文件。
- **高亮按「模块 + 视图」判定**：`src/learn.mjs:639` 的 `activeKey = (currentModule === 'wrong' && currentView === 'quiz') ? 'wrongQuiz' : currentView`——视图值 `quiz` 在两个模块共用，必须先按模块判定，否则错题自测会被高亮成卡片自测。
- **导航键 `wrongQuiz` → 视图值 `quiz`**：`renderApp` 没有 `wrongQuiz` 分支，故 `src/actions.mjs:43` 的 nav 分支 `currentView = (arg === 'wrongQuiz') ? 'quiz' : arg;`，`:44` 把 `wrongQuiz` 归进错题组（`currentModule = 'wrong'`）；`case 'module'`（`:54`/`:55`）同改写。
- **进入前的会话守卫 `enterWrongQuiz()`**（`src/actions.mjs:33-35`；nav 在 `:48`、module 在 `:56` 调用）：只在「没有进行中的错题自测会话」时清 `quiz`——`quiz.mode === 'wrong'` 的会话（二级项在自测进行中可见，误点不丢进度）与 `mode === 'cards'` 的卡片会话都保留，清掉卡片会话是为了避免错题自测视图里出现知识卡题。**页内入口已删**（t28）：原先 `src/wrong.mjs` 的「重开一场」按钮（`wrongQuizEntry()` 函数 + 调用点 `:165`/`:410`/`:511`）整体移除，因此「重开一场」现在等价于从二级栏重新进入（进行中的会话按上面的守卫保留，要真正重开先退出自测视图）。

## 行动模块导航（顺序与默认视图）

- **二级导航顺序 = 专注链 → 计划 → 习惯树 → 帮助**（t18 起；T151 曾插入「归档」，**T152 已撤下**——归档改为专注链自己的页签）：`src/learn.mjs:630` 的 items `[['actFocus','专注链'],['actPlan','计划'],['actHabit','习惯树'],['actHelp','帮助']]`，图标表在 `src/learn.mjs:635`（`actFocus`/`actPlan` → `act`、`actHabit` → `habit`、`actHelp` → `help`）——改顺序时两处同改。
- **打开「行动」默认落 `actFocus`**：`src/actions.mjs:55` 的 `currentView = (arg === 'wrong') ? 'wrong' : (arg === 'wrongQuiz') ? 'quiz' : (arg === 'act') ? 'actFocus' : 'learn';`；命令面板四条行动条目同序，另有一条「行动 · 归档」直达专注链的归档页签（`src/actions.mjs:716`，调 `focusGoArchive()`）。
- **归档页签是专注链的下一级（T151 建 / T152 移位 / T178 扩到全链单元 / T179 加手动清空 / 2.1.9 / 2.4.1 / 2.4.2）**：不再有 `actArchive` 视图——焦点页签表在 `src/focus.mjs:3098`（`专注 | 状态 | 归档 | 统计`），渲染分支 `focusUiState.tab === 'archive'` 走 `renderFocusArchiveSection`（`src/focus.mjs:4163`）、卡片 `src/focus.mjs:4225`；入口 `focusGoArchive()`（`src/focus.mjs:2941`：`currentModule = 'act'; currentView = 'actFocus'; focusUiState.tab = 'archive'`）。数据写入专注链状态的 archive 字段（默认值 `src/focus.mjs:111`），读入清洗在 `src/focus.mjs:519-524`，上限常量在 `src/focus.mjs:31`；写入方为计划到期结算与 T179 手动清空（见 `ACT.md` §13.7 / §13.8 / §13.9）。**T178**：计划违约时该计划挂靠的普通链整条清空，链上不属于本计划的单元也在归档记录的 `chainUnits[]` 留档、卡片展开后另列一段；其他普通链与预约链不动。**T179**：计划下没有已编入单元时回退到当前座位链，链上「未编入」单元同样移出并留档；另加手动「清空所有链」按钮（带确认窗），把全部非预约链整条清空并写一条 `manual_clear_all` 归档，预约链永不参与。
- **跳转指向**：导图三处「专注链」芯片（`src/map.mjs:258` 注意三网络 / `:345` 专注链 · CTDP / `:498` 功能 ↔ 科学依据）均为 `nav: 'actFocus'`（“环境审计”类标签仍指 `actPlan`，因其内容已并入计划页）；帮助页顶部目录 `.act-help-toc` 与三枚「去专注链 / 去计划 / 去习惯树 →」入口由 `actHelpNavChip`（`src/act.mjs:478`）生成，分别指向 `actFocus`/`actPlan`/`actHabit`；帮助页小节物理顺序 = 专注链 → 计划 → 习惯树（攻略 + 规则）→ 详见知识库，由 `src/act.mjs:614` 的 `[sec2, sec3, sec1, sec4, sec5].forEach(...)` 追加序决定。
- **切科不丢视图**：`switchSubject()`（`src/actions.mjs:572`）在切换前捕获 `const wasBank = currentView === 'bank'`（`:558`），加载完成后 `currentView = wasBank ? 'bank' : 'learn'`（`:565`）——题库页切全局学科后仍停留题库并渲染新学科的题，其它视图仍落学习页。

## 专注链视觉与悬浮提醒（`focus.mjs`）

- **结构契约**：任务树 `#focusTree` 由 `focusTreeRows`（`src/focus.mjs:2062`）出**行视图**，行元素在 `src/focus.mjs:3230` 构造：`data-id` / `data-kind` / `data-depth`（`src/focus.mjs:3232-3234`）+ `data-indent`（`src/focus.mjs:3236`）+ `data-level`（`src/focus.mjs:3242`）+ `focus-level-*` 类（`src/focus.mjs:3243`）+ 树杈引导 span（`src/focus.mjs:3252`）+ 多选框（`src/focus.mjs:3262-3271`）+ 行尾折叠键（`src/focus.mjs:3296`）+ 主行（`src/focus.mjs:3311`）。**行即展开开关**：`focusBindRowExpand`（`src/focus.mjs:3105`）给行加 `role=button` / `tabindex`（`src/focus.mjs:3108-3109`，交互判定在 `focusRowInteractive` `src/focus.mjs:3098`），Enter/Space 等价点击；展开态由 `focusIsExpanded`（`src/focus.mjs:3876`）与 `focusToggleExpanded`（`src/focus.mjs:3090`）管理。
- **层级表达（t41 起）**：层级**不再用颜色**，也不再有「层级文字标 / 层次徽标」元素——`focusLevelBadge` / `focusLevelBadgeEl` 与其 CSS 已整体删除（删除依据注释 `src/focus.mjs:972-974`；死代码守卫 `tests/focus.test.mjs:1550-1583`），只剩三样：**树杈引导线**（同层列宽一致、按 `depth` 递进）、**层级番号**、**名称**。缩进唯一真源是 `FOCUS_TREE_INDENT_PX = 14`（`src/focus.mjs:1034`），渲染端只读容器上的 `--focus-tree-indent` 变量（`src/focus.mjs:3065-3066`），不再硬编码像素。
- **树杈引导（t27）**：纯函数 `focusTreeGuides(rows, indentPx)`（`src/focus.mjs:936`）返回每行要画的字锥；字符表是渲染端常量（`src/focus.mjs:890-893`），列宽 = `depth × FOCUS_TREE_INDENT_PX`（契约注释 `src/focus.mjs:1034-898`）；单行拼接在 `focusTreeGuideLine`（`src/focus.mjs:904`）；引导 span 带 `aria-hidden`（`src/focus.mjs:3253-3258`）。
- **行回收与折叠键**：**默认逐层收起（T157 起）**——`focusTreeRows(state, { expanded })`（`src/focus.mjs:2203`）的 `expanded` 是**显式展开集合**（键 = 编制 id / 伪根 `'__unassigned'`，值严格 `=== true` 才算展开，缺省 `{}`），根层之外的子层只在父级显式展开时才出；`r.collapsed = !focusLevelOpen(id)` 是折叠键/`aria-expanded`/`data-collapsed` 的单一真源（`src/focus.mjs:2233-2235` / `:2238` / `:2264` / `:2275`）。展开态存内存 `focusUiState.foldOpen`（`src/focus.mjs:2925`，**不写 localStorage**，刷新/重进回落全收起）；唯一刻意例外是新建计划节点后展开该节点一级（`src/focus.mjs:4850`）。折叠键唯一构造点 `focusTreeFoldKeyEl(r)`（模块级，`src/focus.mjs:3700`；编制行与「未编入 / 已编入」伪根共用，另有 `:3935` / `:4028` 两处挂载），原生 `button` + `▸/▾` + `aria-expanded` + `data-collapsed` + `data-fold-id`，点击 `focusUiState.foldOpen[r.id] = r.collapsed` 后 `renderApp()` 并 `stopPropagation`（不连带切行详情）。热区由 `focusTreeFoldDefaults(btn)`（`src/focus.mjs:3684`）给内联兜底：桌面 28×28、≤420px 或触屏 40×40，**用 `focusCssDeclared('.focus-tree-row .focus-tree-fold-level')`（`src/focus.mjs:3391`）做「CSS 里已有这条规则就早退」的死代码守卫**；`.focus-tree-fold-level` 规则在 `style.css:2431`，≤420px 放大在 `style.css:2506-2508`。列对齐（T157）：单元行补 `.focus-tree-fold-slot`（28×28，`style.css:2613`）、伪根行补 `.focus-tree-check-slot`（18×18，`style.css:2618`）两个纯占位 span（无监听、不进 tab 序），使「多选框 18 + 折叠键 28」两列在编制 / 单元 / 伪根三类行上一致；窄屏 `style.css:2624` 与触屏 `style.css:2633` 同步放大到 40×40。
- **层级名口径（风味两态 · t41）**：`focusSeqLabel`（`src/focus.mjs:458`）只给「符号 + 序号」（符号表 `FOCUS_SEQ_KEYS` `src/focus.mjs:18`）；`focusUnitLabel`（`src/focus.mjs:495`）风味关＝`#82 · 名称`、风味开＝`第82任务单元 · 名称`（阿拉伯数字）；`focusOrgLabel`（`src/focus.mjs:513`）风味关＝`◆1 总目标`、风味开＝**中文序数 + 层级名 + ` · ` + 自定义名**（`第一任务集团 · 总目标`，风味开**不再输出番号符号**）；中文序数由 `focusChineseNumber`（`src/focus.mjs:466`，1..9999，非法返回空串）与 `focusSeqOrdinalOk`（`src/focus.mjs:487`）给出；序号非法/缺失时降级为不带「第 N 」的层级名（用例 `tests/focus.test.mjs:626-643`）。`focusWorkLabel`（`src/focus.mjs:545`）是单元「形态」文案（`focusPlanNodeFields` `src/focus.mjs:942` 消费）。
- **单元类型标签（t41 建 · t42 视觉）**：`focusUnitTypeTagEl(unit, depth, settings)`（`src/focus.mjs:3974`）渲染 `.focus-unit-type-tag` 元素，挂载在该单元行**上方**（`src/focus.mjs:3397` 先于 `src/focus.mjs:3398` 的行挂载），带 `data-id` / `data-type` / `data-depth` / `data-indent`（`src/focus.mjs:3219-3222`）与 `title`；文本取 `settings.typeNames[typeKey]`，`typeKey` 由 `focusUnitTypeKey`（`src/focus.mjs:529`）按 `FOCUS_TYPE_KEYS`（`src/focus.mjs:14`）白名单归一（白名单外归 `focus`），取不到/为空时由 `focusUnitTypeLabel`（`src/focus.mjs:665`）回退内置「专注」；标签**始终显示**（与风味开关无关，用例 `tests/focus.test.mjs:664-665`）、**不可拖拽**（不设 `draggable`）、**不绑任何监听**（点它不改变展开/选中状态，契约用例 `tests/focus.test.mjs:668-682`）；视觉规则 `.focus-unit-type-tag`（`style.css:2560-2572`，落地说明与死规则清理记录 `style.css:2538-2582`）。
- **两段式面板**：`focusTreeExpandKey`（`src/focus.mjs:1115`）给出行膨胀键（`kind:id`）；第一段 `focusTreeExpandFields`（`src/focus.mjs:1142`）＝状态 + 形态 + 归属（字段与顺序有逐字契约，紧邻该函数上方），单元段与编制段的字段名由同函数产出（「状态」取自 `focusOrgStateLabel` `src/focus.mjs:793`，「是否计划中 / 计划截止日期」来自 `focusPlanNodeFields` `src/focus.mjs:942`）；第二段 `focusExpandTagViews`（`src/focus.mjs:1202`，数据来自 `focusTemplateTriad` `src/focus.mjs:2153`）＝「判例 / 易混 / 记念」三模块，编制另有 `focusExpandModuleViews`＝编制完成度（`focusOrgAggregates` `src/focus.mjs:2090`）/ 下一级完成情况（`focusNextLevelCount` `src/focus.mjs:2051`）/ 成员 / 截止与提醒。面板由 `focusTreeExpandPanelEl`（`src/focus.mjs:3921`）渲染：头部含独立**番号** `src/focus.mjs:3885` / **层次名** `src/focus.mjs:3886` / 标题 `src/focus.mjs:3887`，判例三模块 `src/focus.mjs:3893-3902`，编制模块 `src/focus.mjs:3906-3913`，底部归属行 `src/focus.mjs:3919`（**全仓唯一「归属 」前缀拼接点**；`focusParentAttribution`（`src/focus.mjs:1257`）返回实体，`parentLabel` / `text` 都不含前缀）。
- **番号与层级名**：`focusTreeLabelEl`（`src/focus.mjs:4215`）拼「番号 + 名称」；取号 `focusNextSeq`（`src/focus.mjs:718`）、上限 `focusMaxSeq`（`src/focus.mjs:739`）；`focusNextLevelCount`（`src/focus.mjs:2051`）t41 后只供面板「下一级完成情况」，不再有行内徽标消费方。
- **转正入口与门槛**：行内转正小字由 `focusFormalizeHint`（`src/focus.mjs:841`）给；判定链 `focusCombineReadiness`（`src/focus.mjs:665`）→ `focusIncompleteUnder`（`src/focus.mjs:679`）→ `focusUnitDone`（`src/focus.mjs:640`）/ `focusOrgPending`（`src/focus.mjs:645`）/ `focusNodeDone`（`src/focus.mjs:650`）；编制侧 `focusOrgCanFormalize`（`src/focus.mjs:1982`）/ `focusFormalizeOrg`（`src/focus.mjs:2001`）；多选与拖放挂载点 `src/focus.mjs:3262-3271` / `src/focus.mjs:3275-3290`。
- **悬浮提醒**：`focusReminderInfo`（`src/focus.mjs:1149`）从计划节点算「未完成 / 已过期」清单；提醒箱状态 `focusReminderUiState`（`src/focus.mjs:3416`，读 `src/focus.mjs:2771`）以 `FOCUS_REMINDER_UI_KEY`（`src/focus.mjs:3411`）持久化「已关闭」标记（写入 `src/focus.mjs:2783`，独立保存器 `focusReminderSaveUi` `src/focus.mjs:2780`）；`focusReminderClear`（`src/focus.mjs:3619`）清掉定时器与 `#focusReminder`，`focusReminderStart`（`src/focus.mjs:3663`）起 1s `setInterval`（`src/focus.mjs:2957-2959`）；计时器变量 `focusReminderTimer`（`src/focus.mjs:2764`）、元素 `focusReminderEl`（`src/focus.mjs:2763`）；首挂载由 `focusReminderEnsure`（`src/focus.mjs:2787`）→ `focusReminderSync`（`src/focus.mjs:3575`，`show` 分支 `src/focus.mjs:2907`）。UX 约束：提醒箱 `position: fixed` 锚右上（`style.css:2013`），不遮页头（锚定规则注释 `style.css:2006-2011`）；样式 `style.css:2012-2021`（`head` / `level` / `title` / `.focus-reminder-fold` / `.focus-reminder-close` / `.focus-reminder-clock` / `meta` 分别在 `style.css:2022` / `style.css:2023` / `style.css:2028` / `style.css:2033` / `style.css:2040` / `style.css:2041` / `style.css:2047`）、收起与过期两态 `style.css:2052-2054` / `style.css:2055-2056`、窄屏收紧 `style.css:2080-2081`、已删样式说明 `style.css:2057-2062`。
- **接线**：`src/learn.mjs` 在「错题」之外的主页视图渲染后统一调 `syncFocusReminder`（早退分支 `src/learn.mjs:624`、正常分支 `src/learn.mjs:655`；实现 `src/learn.mjs:658`）；`handleAction('focusCombine' / 'focusFormalize' / 'focusCreateOrg' / 'focusDeleteOrg' / 'focusToggle' / 'focusTick')` 都从 `src/actions.mjs:37` 进（`src/actions.mjs` 只透传参数，不碰树结构）；建编制弹窗的「截止日期」与「可转正最低下一级任务数」两个可选输入在 `src/focus.mjs:3977-3988`（下限 `FOCUS_MIN_CHILD_MIN` `src/focus.mjs:22` / 上限 `FOCUS_MIN_CHILD_MAX` `src/focus.mjs:23`），提交走 `focusCombineNodes`（`src/focus.mjs:1847`，来自计划时 `fromPlan=true`）；显式建/删编制入口 `focusCreateOrg`（`src/focus.mjs:1742`）/ `focusDeleteOrg`（`src/focus.mjs:1791`）。
- **层级视觉样式位置（t23/t24/t42 后现状）**：层级视觉注释块 `style.css:1986-2000`；基础树杈引导规则 `style.css:2003`、视觉切片 `style.css:2409-2414`；层级折叠键规则 `style.css:2420-2427`（注释 `style.css:2416-2419`）；t42 死规则纯减法说明 `style.css:2384-2391`、`.focus-tree-state` `style.css:2392-2398`；t29 树 UI 切片段 `style.css:2346-2499`（含窄屏媒体 `style.css:2495-2499`）。
- **设置侧（风味开关）**：默认值由 `actDefaultFocusSettings` 给（`src/settings.mjs:50`，`flavor: false` 在 `src/settings.mjs:58`）；sanitize 逐字段构造输出（`actSanitizeFocusSettings` `src/settings.mjs:82` / `src/settings.mjs:86-96`），保存写回 `saveActSettings`（`src/settings.mjs:147`）；风味行由 `flavor` 给出（`src/settings.mjs:577`）＝「显示中文序数层级名（第一任务集团 / 第82任务单元）；关闭时只留番号（◆1 总目标 / #82 名称）」；原「层次徽标」开关设置行已删除（`src/settings.mjs:585` 注，设置段只剩 `flavor` / `typeNames` / `levelNames` 三个开关），旧数据携带的 `showLevelTag` 键被 `flavor` 静默忽略（`src/settings.mjs:93`，回归用例与 `focusUnitTypeLabel` / `focusOrgLabel` 同一批：`tests/focus.test.mjs:684-690`）。

## 校验闸门

| 工具 | 拦什么 | 何时 |
|---|---|---|
| `build.mjs --check` | `app.js` 与 `src/` 不同步 | CI / 提交前 |
| `check_data.mjs` | 重复 id、REL/META/EXAMPLE 断裂、非法 cat、id 泄漏、`**`/`$` 未闭合、题库 `window.BANK.<subj>`（结构/题型 key/标签是否真实卡 id/来源字段 `src` 与 `school` 同源）、题源一致性（同一卷子不得两种写法） | 改 `data/`（含 `bank_*.js`） |
| `check_render.mjs` | 真实 KaTeX 渲染后 katex-error / 残留命令 / 字面 `**` | 改 data 或 render |
| `check_version.mjs` | 版本七处一致 | 升版 |
| `changelog.mjs --check` | `CHANGELOG.md` 与 `src/app.mjs` 同步 | 改日志 |
| `node --test tests/…` | FSRS 对拍、交错、调度状态机、错题、同步、预测、习惯/专注/里程碑、题库、自测、构建产物（`package.json` 的 `test` 脚本列全 22 个文件，含 `tests/map.test.mjs`、`tests/card-content.test.mjs`、`tests/queue-order.test.mjs`、`tests/queue-prereq.test.mjs`、`tests/render-bullets.test.mjs`） | 改调度/同步/题库/自测/构建 |
| `node --test tests/bank.test.mjs`（题库答案护栏） | 数学三非卡片派生题（**385 条** = 选择题 148 + 填空/解答 237）的答案被悄悄改写（选择题字母不一致 / 填空与解答题结论锚点丢失）、新增 math3 题没同步补进期望表、选择题选项数不为 4 | 改 `data/bank_math3.js` 或增删 math3 题 |

**版本七处（现行 2.4.3）**：
- 应用源：`VERSION` 在 `src/app.mjs:8`（`const VERSION = '2.4.3';`）；`CHANGELOG` 数组开在 `src/app.mjs:11`、`v` 首条在 `src/app.mjs:12`。
- 缓存戳：`index.html:11-13` 的 `manifest.webmanifest` / `icons/favicon.png` / `icons/apple-touch-icon.png` 三处 `?v=91`（须一致；`style.css` 无戳）。
- 离线缓存：`VERSION` 在 `sw.js:5`（`ms3-v130`）——与应用版本是两套体系，不作强相等判定，但每次发版须手动 +1（`tools/check_version.mjs` 只发提示、不判失败）。
- 元数据：`version` 在 `package.json:3` 与 `src-tauri/tauri.conf.json:4`（均 `2.4.3`）。
- 日志与规则：`CHANGELOG.md` 首条 `## v2.4.3（2026-11）`（全 128 条，由 `tools/changelog.mjs` 生成）；枚举七处见 `tools/check_version.mjs:6-12`、内部一致性规则见 `tools/check_version.mjs:16-18`。
- 产物：`app.js` 与 `dist/` 由唯一权威构建（T116 / t43）同步——文档任务不跑 `npm run build`、不改版本七处。

**题库答案护栏（t30 起 · 第一波终值）**：`tests/fixtures/bank-answer-manifest.json` 是一份**人工逐题转录**的数学三期望答案表（`_meta.provenance` 明确「手工转录、不得由脚本从数据生成」；`_meta.sources` **18 份来源册**、`evidence` **10 条**含 `backup/scratch/bank-fix2/text/*.txt:行`），**385 条期望 = `kind: 'choice'` 148 条记字母 + `kind: 'fill'` 237 条记源解析末式/关键结论锚点**（与 `BANK.math3` 的全部非卡片派生题一一对应）。守卫在 `tests/bank.test.mjs:731-771`（口径注释 `:726-730`），三条断言：① 期望表 id 集合与 `BANK.math3.questions`（`origin !== 'card'`）的 id 集合 `deepEqual`（新增/删除题必须显式补表，否则转红）；② `choice` → `assert.equal(options.length, 4)` 且正文答案字母（`letterOf()`，`:717` 三条正则，与界面侧 `bankChoiceLetter`（`src/bank.mjs:513`）同口径）与期望表一致；③ `fill` → `assert.equal(options.length, 0)` 且 `answer` 含期望锚点（`indexOf(want.anchor) >= 0`）。负向对照（改 1 题字母 / 改锚点必红；仅内容类改动放行）见 `backup/scratch/bank-fix2/`，独立复核见 `backup/scratch/verify-vision2/t31-report.md`。**边界**：期望表只覆盖 math3 线（385 条）；`econ` 179 条 / `stats` 173 条手写真题的答案尚无人工转录表，卡片派生题（math3 169 / econ 161 / stats 201）改由「卡片例题逐题同源」对拍块把关（`tests/bank.test.mjs:97`（stats，期望由 `cardEntryIds` 现算）/`:594-686`（math3 + econ，期望值表 `T49_CARDS` `:581`）），扩表属 2.2.0 后续批次（见 `docs/refs/2.2.0-PLAN.md` §1.2 Q4c/Q6）。 **T160/T161（2.2.2）**：统计科做题面整治后卡片派生题 167 → **201**、真题侧 90 → **170**，三科派生合计 **544**、真题侧合计 **525**；`tests/bank.test.mjs` 的 `cardRows` / `yearRows` 与 `MIN_QUESTIONS.stats` 已同批上调（510→544 / 445→525 / 257→330），题库总量 **1069 题**。

完整闸门命令、版本七处与「改 X 跑 Y」见 [`docs/BUILD.md`](BUILD.md)。

CI（`.github/workflows/ci.yml`）= 上述闸门的无渲染子集。

## 桌面版

`tools/build-tauri.mjs` 把静态前端同步到 `dist/`；`src-tauri` WebView 加载 `dist/index.html`。细节见 `docs/DESKTOP.md`。`frontendDist` 为 `../dist`，不是仓库根。

---

> 本文件只保留现行架构。历史派单、实测基线与过程记录不作为现行依据（见 `AGENTS.md` §6）；提问、队列、关联、内容批次、构建、功能模块的权威文档见 `AGENTS.md` §2。

