# ARCHITECTURE — 模块与数据流

> 现行设计原则以 [`docs/PRINCIPLES.md`](PRINCIPLES.md) 为唯一活口径；应用领域总索引见 [`AGENTS.md`](../AGENTS.md) §2。本文件只保留**现行架构**（总览 / 设计系统 / `src/` 拼接顺序 / 存储 / 云同步 / 调度 / 题库 / 校验闸门）。
> 历史派单、实测基线与过程记录不作为现行依据，也不在本文留痕。

> 配合 `AGENTS.md` 使用。字段/卡面约定见 `DATA_SCHEMA.md`，协作纪律见 `WORKFLOW.md`，构建与闸门见 `BUILD.md`。

## 总览

```mermaid
flowchart LR
  subgraph 静态内容
    C["content/ JSON\n学科 / 真题 / 原理"] --> G["tools/build-content.mjs"] --> D["data/*.js\n浏览器离线内容"]
  end
  subgraph 构建
    B["tools/build.mjs"]
    S["src/*.mjs"]
    A["app.js 生成物"]
    S --> B --> A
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
- **生成物**：`app.js`、`CHANGELOG.md` 和由 `content/` 生成的学科、题库及原理脚本不可手改；`data/importance.js` 等派生索引由各自工具生成。
- **行动模块规格**：`docs/ACT.md`（WOOP 主干计划 / 习惯树 / 专注链 / 过程反馈红线）。

## 设计系统（2.0）

| Token | 亮色 | 用途 |
|---|---|---|
| `--bg` / `--bg-elevated` / `--bg-sunken` | `#F7F8FB` / `#FFF` / `#F0F2F6` | 层级 |
| `--accent` / `--accent-2` | `#3565C8` 蓝 / `#B14874` 粉 | 学习 / 行动·里程碑 |
| 字体 | 系统栈 + PingFang SC（`fonts/inter-*.woff2` 拉丁） | UI 14 / 正文 15–16 |

浅色以中性白和浅蓝粉作表面，蓝色用于学习操作，粉色用于重点与行动；深色主题沿用相同层级与独立对比色。知识卡、导航、数据条和本机内容编辑器共享字号、控件与表面样式。

壳层的安全区由 `--safe-inset-*` 统一读取设备值；顶栏、二级导航和底栏尺寸随布局变化重新测量，评分栏跟随底栏。矮横屏触屏设备使用移动导航。行动模块的计划、习惯和专注弹窗共用外壳组件；浮层、按钮和主要内容面板复用表面、圆角与阴影变量；手机输入控件至少 16px，保留页面缩放。主题切换同步浏览器主题色和原生控件配色。

**界面**：Linear 风格是唯一界面，`linear-preview.css` 与基础样式共同构成现行设计系统。首页用 `renderTodayWorkspace()` 将当前科学习、跨科待办和全科摘要分开呈现；全部学科按需展开。桌面侧栏可收起，中等屏幕临时收起不覆盖偏好；手机保留底栏及安全区。学习卡片保留完整问答与四档评分，笔记和关联资料按需展开，手机低频操作放入更多菜单。数据条始终单行，手机可触摸滑动，桌面可使用滚动按钮，键盘也可滚动。专注链计时环按实际经过时间更新，状态树按层级展示任务摘要和按需操作。题库列表展示选择题选项，正确答案在详情显示；筛选支持键盘，详情返回保留列表位置，加载失败可重试。输入弹窗在软键盘缩小可视区域时随之调整。旧测试网址和 `manifest-linear.webmanifest` 保留以兼容已安装的主屏幕应用，均进入当前界面。

**向导与帮助**：`content/subject-guides.json` 是学科向导的维护源，`content/app-help.json` 是应用使用方法与机制的维护源，构建生成离线数据脚本。向导随当前学科切换；帮助导航通过搜索与下拉目录选择主题，就近问号可显示简述并跳到对应条目。`content/principles.json` 保留认知科学与学习理论。统计按当前学科展示，并通过概览、自测、预测、趋势、日历、分布切换模块。状态树以真实任务、编入与计划数量展示摘要，原有层级与专注链规则不变。

**内容编辑器重要度**：卡片星级读取计算出的 `data/importance.js`，而非编辑器人工设定；`tools/importance-signature.mjs` 对学科及相关题库的实际内容计算签名，用于提示计算结果是否过期。旧 `META` 星级保留作兼容回退。

布局：桌面左侧栏；移动端四项底栏（主页、学习、错题、行动）与安全区，其他页面通过顶栏菜单进入；首页提供当前学科任务、卡片数、平均掌握度、重点队列和图标入口。学习工具跳转后同步更新当前导航状态。`Ctrl/⌘+K` 打开命令面板。空态插画保存在 `assets/` 并包含在离线缓存中。

### 卡面文本层（T201，Linear 层次）

- **分段**：`splitAnswerBlocks()`（`src/app.mjs` 的 TESTABLE 块）把正文切成 `point`（①/（1）分点）、`label`（`定义：/条件：/易混：/适用条件：` 等短标签）、`para`（段落）三类，空行与长句再做二级细分。T206 起 `ANS_LABELS` 补齐学科标签（易混/易错/条件/适用/含义/对比/前提/边界/推导/结论/性质/判定/方法/记忆等 90 余词，多字词排在单字词前）；标签必须**裸写**或**成对加粗**（`**定义**：`），`**关键结论：…**` 这类整句加粗不算标签，避免吞掉开头 `**` 造成收尾落单。
- **渲染**：`renderInto()` 支持 `$…$ / $$…$$`（KaTeX）、`**加粗**`、`*斜体*`、`__下划线__`、`==高亮==`，以及 `\textbf / \underline / \textit` 等文本命令；标签块把「标签」拆成 `.ans-label`（等宽、字距放宽、accent 色），其余走 `.ans-label-body`。
- **样式**：`.ans-point` 悬挂缩进（折行对齐正文首字、首字符用 accent 色）；`.ans-section` 左侧 2px 规 + 极浅渐变底；`.kx-block` 公式块独立成面（`--bg-sunken` + 1px 边）；学习卡片正反面共用内容宽度，普通段落顶格，分点保留层级；正面 17–19px，答案 16px，移动端按宽度调整。
- **数据侧**：内联 `。适用：` 这类标签在数据清洗时规范成行首分段（一次完成，渲染层不再猜）；公式卡只留公式本体（见 `CARD-STANDARD.md` §5）。
- **书写约定（T202 第二轮）**：① 每张卡的首句若是定义/结论/分点标题，用 `**…**` 加粗（6–20 字的「…：」标题或 10–40 字的定义句）；② `①②③` 分点各占一行，不在同一行连写；③ 警示语（易错/注意/陷阱）只在整句自洽时用 `==…==` 高亮，且 `==` 不得落进 `$…$`（`check_data` 已加 `==` 成对与「公式内」两条校验）。

**图标与 emoji 政策（2.1.7 起）**：UI 文案里**不得再出现 emoji**（含 ✅❌➕🔊📚🌳 这类在多数系统下渲染成彩色 emoji 的码位）。承担图标职责的用 `src/home.mjs:176` 起的 `UI_ICONS` + `icon(name)`——24×24 单色手绘线稿、`viewBox="0 0 24 24"`、class `ui-icon`、`aria-hidden="true"`；渲染写法是「`appendChild(icon('plus'))` + `appendChild(document.createTextNode(' 文案'))`」（范例 `src/learn.mjs:642-643`），图标名清单：`home / deck / wrong / search / more / pencil / chart / graph / cap / sliders / help / act / habit / mile / bank / plus / speak / check / cross / archive`。学科图标走 `src/store.mjs` 的 `SUBJECT_ICON_URLS`（`subjectIconUrl(id)` → `assets/subject_icon/icon-<id>.svg`），**数据文件不再带 `icon` 字段**（见 `DATA_SCHEMA.md`）。不承担语义的装饰前缀直接删掉（留文字）；排版符号与纯文字字形不属于 emoji，照旧可用：`→ ← ⇒ ↔ … – — ↻`、`★ ☆ ✓ ✔ ✗ ☰`、乐谱 `♭ ♯ ♮ ♩ ♬`。校验方式：`python backup/scratch/focusplan/verify-emoji-clean.py`（扫 `src/ data/ index.html style.css sw.js`，只放行上面的 KEEP 集；代码注释不计入）。

## 源码拼接

模块顺序由 [构建脚本](../tools/build.mjs) 的 `ORDER` 维护。浏览器运行同一作用域下的生成脚本。新增模块时检查名称冲突、初始化依赖、构建同步和浏览器启动。禁止直接修改生成文件。

## 内容加载

`index.html` 按固定列表加载 28 个 `data/*.js`（`math3`…`wujing`，末尾追加 `xingce` / `shenlun`，全清单见 `DATA_SCHEMA.md`），最后加载 `app.js`。每个数据文件写入 `window.SUBJECTS.<id>`。**T180**：这 29 个脚本统一带 `defer`——浏览器并行下载、HTML 解析不再被 4.55 MB 数据阻塞，执行顺序仍按文档顺序（defer 保序），学科注册先于 `app.js` 的关系不变。新增学科须四处同改：`index.html` 加载清单、`tools/check_data.mjs` 的 `FILES`、`sw.js` 的 `APP_ASSETS`（data 文件与学科 SVG 两处）、`src/store.mjs` 的 `SUBJECT_ICON_URLS`。

- **题库数据另成一套**：三个 `data/bank_*.js` 各自写入 `window.BANK.<subj>`，不在首屏加载。进入题库时 `bankEnsureData()` 并行请求尚未载入的数据；未加载、当前科目没有题库、筛选无结果和请求失败分别展示不同状态，失败可手动重试。文件仍由 Service Worker 预缓存。新增题库文件要同步 `src/bank.mjs` 的 `BANK_SUBJECT_ORDER` 与 `sw.js` 的 `APP_ASSETS`。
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

## 完整备份与恢复（`backup.mjs`）

- 设置页的数据与同步栏提供完整设备备份；原单科及全部科目备份入口保留，导入统一先预览再确认。
- 格式、覆盖键与恢复语义见 `DATA_SCHEMA.md` 的导出格式；业务数据仍留在各自本地键，不改变云同步边界。
- 恢复先等待正在执行的同步完成，再结算当前学习计时、落盘并排空延迟备用存储写入；恢复期间禁止旧内存保存、定时重绘和新的同步任务写回。
- IndexedDB 同一事务写入学习库镜像与恢复前副本。随后替换本地存储，逐键核对两份存储，再标记完成；失败回退，启动时先处理未完成恢复，再加载学习库。
- 完成后重新载入以清除各模块内存缓存，自动同步保持暂停；设置页显示核对摘要并可下载恢复前副本。备份与副本不包含同步账号凭据。

## 云同步（`sync.mjs`）

- 通道：用户 GitHub 私仓 `athena-sync/` 目录。**T180 起载荷为 gzip 字节的 base64**（`CompressionStream` 缺席或压缩失败时自动退回明文 JSON），读取侧按 gzip 魔数双读，升级前写入的明文文件照旧读得懂。
- 启动拉取；评分落盘约 30s 后防抖上传；回前台超 5 分钟自动同步。
- **合并**：卡片/错题并集，同卡按 `stateUpdatedAt` 与 `lastR` 比较状态，笔记按 `noteUpd` 独立选边；评分日志按记录键去重并尊重撤销标记；新增日志计数按设备增量去重合并，旧聚合记录使用保守基线，打卡取或；错题及自定义数据的删除标记随数据同步；自定义内容有更新时间时选较新版本，旧数据与设置冲突本地优先。分歧归档，完全上传/下载覆盖前必须归档，失败则对应项不覆盖；常规学科归档保留最近 10 份。
- **自测记录**（`log.quiz`）：按 `t` 去重并集（本地在前 → 同 `t` 以本地记录为准）、`t` 升序、超上限只留最新（`SYNC_QUIZ_MAX = 200`）；合并不推进 `updatedAt`（去重键是时间戳，不是计数器）。
- **畸形载荷防御**：`mergeDb` 起手用 `syncSafeMap` / `syncSafeList` 把「非对象 / 非数组」的容器降级为空对象 / 空数组，按「该侧没有这段数据」继续合并，不因 `TypeError` 中断整条同步链路（修复后 `out.log.revlogs` 恒为数组）。口径是**只守外层容器、不深度净化日值**：曾尝试净化 `counts` 日值，会把 `counts: { d2: 4 }` 洗成 `{}`，已回退。
- **行动模块**（`athena-sync/data/_act.json`）：载荷 `{ act, habitGroups, focus, mile, settings }` 一并同步（`runSync` / `forceUploadAll` / `forceDownloadAll` 三条路径共用同一组装/写回漏斗）；里程碑只同步 Hit 记录（`defId` 去重、同 `defId` 取 `at` 较新并集），Def 是代码常量不入云；老云端载荷无 `mile` 字段按空结构 `{ hits: [] }` 处理。
- 同一设备**同一时刻只跑一轮**（`runExclusive` 总闸）；一轮内部由「28 个文件完全串行」改为 `mapLimit(..., SYNC_CONCURRENCY = 4)` 受限并发——不同学科的读取并发，向云端写文件则在本机排队，降低同一分支并发提交冲突；每科自己的 409 重拉合并重试照旧；收尾的 `loadDBAsync` / `buildSession` / `renderApp` 仍串行。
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
- **知识卡自测**：与学习页共用 `buildQuestion()`。首答遗忘先记录日志，卷尾最多回炉两次；回炉结束通过 `settleQuizCard()` 结算一次。连续三次遗忘或提前结束尚未完成的回炉，按遗忘结算；未作答卡不评分。到期推过评分日结束时，存储层保留这一合法排期。
- **首答报告**：总数、四档分布、章节表现及自评回忆率只取首答；回炉结果单列。日志形状见 `DATA_SCHEMA.md`，流程见 `MODULES.md` §2。
- **错题自测**：不会 / 思路错回炉一次并在收尾时提前到期，可选关联知识点入重点队列；不改记忆参数、不写评分日志。
- **本地恢复**：`athena_quiz_session_v1:<科目>:<来源>` 保存会话。刷新后进入自测即可恢复；来源和科目隔离。评分库先落盘、会话快照后落盘；恢复旧快照时，已更新过的卡不重放排期。报告以会话固定时间戳去重。
- **未到期卡的「立即重学」入口在 `browse.mjs`（不在 `quiz.mjs`）**：`browseRelearnEligible(c)` 判 `review`/`learning`/`relearning` 且 `due` 在未来；`decorateBrowseRelearn(list)` 给每张合格卡补一行 `⏰ 立即重学`（原定时间提示 + 提前复习不重置记忆历史），并包装 `buildBrowseList` 使初级视图与局部重绘都走同一路径；装饰抛错时只丢入口，绝不让浏览列表整体崩掉。

## 题库与考核

- `content/manifest.json` 列出启用的题库。每科 JSON 生成独立脚本，由 `src/bank.mjs` 根据全局学科按需加载。新增题库同步注册元数据、顺序和离线缓存。无库、加载中和加载失败分别处理。
- 类型、年份与试卷、难度、频率和排序只影响当前结果。总量与命中数分开显示。选择题选项在列表展示，答案与原卷授权在详情展示。详情返回保留列表位置，加入错题前按题目身份查重。
- `src/quiz.mjs` 的章节考核按在用卡的独立考核材料分组。背诵从未用作推演的篇目中抽查并核对原文。草稿、选题和自评仅在当前向导视图中存在，不写学习库。详见[学科验收规范](ASSESSMENT.md)。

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
- **切科不丢视图**：`switchSubject()` 默认保留当前页面和模块，显式跨科入口可指定目标；`loadDBAsync()` 丢弃过期的异步读盘结果，避免快速切科时串入其他学科数据。

## 专注链

`src/focus.mjs` 负责计时、编制、生命周期和归档。进入或离开视图时同步悬浮提醒与计时器，避免重复挂载。导航、层级、截止日与提醒行为统一见[行动规范](ACT.md)第 13 节。

## 校验闸门

| 工具 | 拦什么 | 何时 |
|---|---|---|
| `build.mjs --check` | `app.js` 与 `src/` 不同步 | CI / 提交前 |
| `check_data.mjs` | 重复 id、REL/META/EXAMPLE 断裂、非法 cat、id 泄漏、`**`/`$` 未闭合、题库 `window.BANK.<subj>`（结构/题型 key/标签是否真实卡 id/来源字段 `src` 与 `school` 同源）、题源一致性（同一卷子不得两种写法） | 改 `data/`（含 `bank_*.js`） |
| `check_render.mjs` | 真实 KaTeX 渲染后 katex-error / 残留命令 / 字面 `**` | 改 data 或 render |
| `check_version.mjs` | 版本标记一致 | 升版 |
| `changelog.mjs --check` | `CHANGELOG.md` 与 `src/app.mjs` 同步 | 改日志 |
| `node --test tests/…` | FSRS 对拍、交错、调度状态机、错题、同步、预测、习惯/专注/里程碑、题库、自测、构建产物（`package.json` 的 `test` 脚本列出测试文件，含 `tests/map.test.mjs`、`tests/card-content.test.mjs`、`tests/queue-order.test.mjs`、`tests/queue-prereq.test.mjs`、`tests/render-bullets.test.mjs`） | 改调度/同步/题库/自测/构建 |
| `node --test tests/bank.test.mjs`（题库答案护栏） | 数学三非卡片派生题（**385 条** = 选择题 148 + 填空/解答 237）的答案被悄悄改写（选择题字母不一致 / 填空与解答题结论锚点丢失）、新增 math3 题没同步补进期望表、选择题选项数不为 4 | 改 `data/bank_math3.js` 或增删 math3 题 |

**版本与生成物**：版本位置、构建方式及检查命令以 `BUILD.md` 为准；应用版本、缓存版本和资源缓存戳由对应检查核对。

**题库答案护栏**：`tests/fixtures/bank-answer-manifest.json` 为数学三人工核对的答案期望表，`tests/bank.test.mjs` 检查题目集合、选择题字母与非选择题答案锚点。微观、统计的独立人工答案期望表待后续内容批次补齐。

完整闸门命令、版本标记与「改 X 跑 Y」见 [`docs/BUILD.md`](BUILD.md)。

CI（`.github/workflows/ci.yml`）= 上述闸门的无渲染子集。

---

> 本文件只保留现行架构。历史派单、实测基线与过程记录不作为现行依据（见 `AGENTS.md` §6）；提问、队列、关联、内容批次、构建、功能模块的权威文档见 `AGENTS.md` §2。
