# BUILD.md — 构建、闸门与版本（现行口径）

> 上位依据：[`docs/PRINCIPLES.md`](PRINCIPLES.md) §5（工程不变量：构建与闸门、生成物禁改、基线数字不是原则）。硬禁区总表见 [`AGENTS.md`](../AGENTS.md) §3。
> 模块与数据流见 [`docs/ARCHITECTURE.md`](ARCHITECTURE.md)。

## 1. 构建

- `npm run build` 先用 `tools/build-content.mjs` 把 `content/` 中的 JSON 生成浏览器离线脚本，再由 `tools/build.mjs` 拼接 `src/*.mjs`。
- `src/*.mjs` 里带 `export` 的纯函数模块，拼接时由 `stripExports` 剥离 `export` 行，便于 `tests/*.mjs` 以 ESM 单独 import 对拍；`app.js` 是普通 `<script>`，**不是** `type="module"`，产物里残留顶层 `export` 会直接 `SyntaxError` 白屏。
- `npm run build:check`：校验内容脚本及 `app.js` 与各自源文件是否同步。
- `npm run preview`：先构建，再在本机启动应用预览和内容编辑服务；终端关闭后服务停止。若同一工作树的编辑器已在运行，预览会复用它；其他工作树占用端口时会提示先关闭。
- `npm run changelog`：由 `src/app.mjs` 的 `CHANGELOG` 数组生成 `CHANGELOG.md`；`node tools/changelog.mjs --check` 只校验同步。

**生成物禁改**：`app.js`、`CHANGELOG.md` 以及由 `content/` 生成的学科、题库、原理脚本一律由源生成，改源后跑对应生成命令。

## 2. 闸门一览

| 工具 | 拦什么 | 何时 |
|---|---|---|
| `npm test`（`node --test`） | FSRS 对拍、交错、调度状态机、错题、同步、预测、题库、自测、构建产物、导图死链、卡片内容、渲染分段等 | 改调度 / 同步 / 题库 / 自测 / 构建 / 数据后 |
| npm run audit:courses | 课程矩阵内的教材章节和活动卡对应，支持 --json 和 --html | 修改课程内容后 |
| `npm run check` | 课程矩阵 + 数据完整性 + 版本一致性 + `CHANGELOG.md` / `app.js` 同步（总闸） | 发版 / 合并前 |
| `npm run check:render` | 真实 KaTeX 渲染后 katex-error / 残留命令 / 字面 `**` / 字面 `\n`；渲染自检 `problems` 非空即失败 | 改 `data/` 或渲染逻辑后（需 Chrome/Edge） |
| `build.mjs --check` | `app.js` 与 `src/` 不同步 | CI / 提交前 |
| `node tools/check_data.mjs` | 重复 id、`META` 缺失、`REL`/`EXAMPLE` 断裂、非法 `cat`、id 泄漏、`**`/`$` 未闭合、题库结构与题源一致性、卡片形状与静态表护栏（见 `CARD-STANDARD.md` §5） | 改 `data/*.js`（含 `bank_*.js`）后 |
| `node tools/check_render.mjs` | 渲染不变量（同上） | 改 data 或渲染后 |
| `node tools/check_version.mjs` | 版本标记一致 | 升版后 |
| `node tools/changelog.mjs --check` | `CHANGELOG.md` 与 `src/app.mjs` 同步 | 改日志后 |
| `npm run check-pilot-ui` | 综合界面探针（学习自由回忆、建构、错题两阶段、重点队列、外观与统计） | 改对应界面后（Node ≥22，需 Chrome/Edge） |
| `npm run verify-refs` | 现行文档本地 Markdown 链接是否断链（不含取证资料） | 改文档、发版前 |
| `npm run check:backup` | 完整备份、预览取消、恢复、旧格式、写入失败回退与启动恢复的真实浏览器检查 | 改备份 / 恢复 / 存储边界后（Node ≥22，需 Chrome/Edge） |
| `npm run check:classics` | 大容量典籍加载、归档记录保留、手机尺寸翻面与各科学习库写入的隔离浏览器检查 | 典籍大批量变更或相关存储行为修改后（Node ≥22，需 Chrome/Edge） |
| `npm run check:editor` | 隔离副本下的内容编辑、公式预览与移动端浏览器检查 | 改本机内容编辑器后（Node ≥22，需 Chrome/Edge） |
| `npm run check:home` | 首页当前科与跨科任务入口、错题完成提示和移动布局 | 改首页或切科跳转后（Node ≥22，需 Chrome/Edge） |
| `npm run check:linear` | 现行界面的首页任务状态、收起侧栏、学习与评分、题库筛选/重试/返回位置、错题闭环、行动计时、移动布局和离线重新打开 | 改界面样式或应用壳层后（Node ≥22，需 Chrome/Edge） |
| `npm run check:experience` | 独立浏览器实际点击学习、题库、错题、行动、外观和手机控件，覆盖旋转、模拟安全区与短视口 | 改导航、数据条或行动悬浮层后（Node ≥22，需 Chrome/Edge） |
| `npm run check:wrong-flow` | 从真实题库加入错题、刷新、自测、回炉、报告、补卡与重做的完整界面检查 | 改题库 / 错题 / 自测连接后（Node ≥22，需 Chrome/Edge） |
| `npm run check:quiz` | 真实浏览器自测首答 / 回炉 / 提前结束 / 刷新恢复 / 手机宽度检查 | 改自测界面与结算后（Node ≥22，需 Chrome/Edge） |

**渲染自检**：`check_render` 读 `?selftest=1` 回填的 `window.__selftestResult`（只给 `cards / fields / problems`），`problems` 非空即判失败——覆盖 katex-error、字面 `**`、残留 LaTeX 命令、字面 `\n`。
**CI**：`.github/workflows/ci.yml` 在每个 PR 和主分支推送运行全量测试、构建与版本检查、文档引用检查，并使用无头浏览器检查内容渲染、主页、主要交互、错题和内容编辑器。自动检查不能替代独立审查与真实设备测试。

## 3. 改 X 跑 Y

| 改了 | 必跑 |
|---|---|
| `src/*.mjs` | `npm run build` → `npm test` |
| 本机内容编辑器（`tools/content-editor*`、`tools/bank-editor.html`、`tools/editor-*`） | `npm test` + `npm run check:editor` |
| `src/backup.mjs`、备份入口或恢复边界 | 另加 `npm run check:backup` |
| `src/home.mjs`、首页入口或切科跳转 | 另加 `npm run check:home` |
| `src/quiz.mjs` | 另加 `npm run check:quiz` |
| 错题 / 题库 / 自测连接 | 另加 `npm run check:wrong-flow` |
| `content/*.json` | `npm run build` + `npm test` + `npm run check`；卡片或题库内容另加 `npm run check:render` |
| `src/render*.mjs` 或卡面文案结构 | 另加 `npm run check:render` |
| `content/subjects/*.json`、`content/banks/*.json` | `npm run build` + `node tools/check_data.mjs` + `node tools/check_render.mjs` |
| `content/banks/*.json`（题库增删题） | 无需改卡片：学习页「无真题」角标在题库加载后自动判定（`bankHasCardRef`），补题即消失；`node tools/zero-bank.mjs` 仅做离线审计 |
| `content/banks/*.json`（补知识点关联） | `node tools/bank-link-audit.mjs`（只读审计 + 生成 `backup/scratch/t234-patch-auto.json`）→ 人工补丁 `tools/bank-link-manual.json` → `node tools/bank-link-apply.mjs <patch…>`；改完跑 `node tools/build-importance.mjs` |
| `content/subjects/*.json`、`content/banks/*.json`（卡片 / REL / 题库） | 另加 `node tools/build-importance.mjs`：重算 `data/importance.js`（★ 重要度表） |
| 学科卡片 ID 或 REL 变更 | 运行 `node tools/update-link-signatures.mjs` 更新候选表的关系签名；原有候选与建议分数不由此命令重算 |
| 卡片正文 / 卡面语义批次 | 上述两项 + `check-pilot-ui` + 前后对照与回滚点（见 [`CONTENT-PLAN.md`](CONTENT-PLAN.md)） |
| 版本标记 | `node tools/check_version.mjs` |
| `src/app.mjs` 内 `CHANGELOG` | `node tools/changelog.mjs`（生成 `CHANGELOG.md`） |
| 文档 | `npm run verify-refs` |
| 发版 / 合并前 | `npm run check` + `npm test` + `npm run verify-refs` |

**纪律**：改完必过闸门；测试失败先复现根因，禁止连续盲改（两次失败停手重推）；文档任务不跑 `npm run build`、不改版本标记。

## 4. 版本标记

| 处 | 位置 | 说明 |
|---|---|---|
| 应用源 | `src/app.mjs` 的 `VERSION` | 构建进 `app.js`，`check_version` 读的是 `app.js` |
| 更新日志 | `src/app.mjs` 的 `CHANGELOG` 首条 / `CHANGELOG.md` 首条 | `CHANGELOG.md` 由工具生成 |
| 离线缓存 | `sw.js` 的 `VERSION`（`ms3-vN`） | 与应用版本是两套体系，不作强相等判定，但每次发版须手动 +1 |
| 缓存戳 | `index.html` 的 `?v=` | 引用静态资源处须一致 |
| 元数据 | `package.json` 的 `version` | — |

`tools/check_version.mjs` 检查应用版本、日志、缓存戳与元数据的一致性；`sw.js` 缓存戳只发提示、不判失败。SemVer：`patch`=修，`minor`=功能，`major`=破坏；预发布版使用 `2.7.0-alpha.1` 形式，并在更新日志与发布记录中明确标注。

## 5. 新增模块 / 学科的同改点

- **新增 `src/` 模块**：`tools/build.mjs` 的 `ORDER` + `stripExports` 列表 + [`ARCHITECTURE.md`](ARCHITECTURE.md) 的拼接顺序表 + `index.html`（若是数据文件）——四处同改。只加文件不登记 `ORDER`，产物里就缺这段代码；登记了 `ORDER` 却漏进 `stripExports`，产物残留顶层 `export` 会白屏。
- **新增学科**：`content/manifest.json` 和学科 JSON + `content/subject-guides.json` 中的完整向导 + `index.html` 加载清单 + `tools/check_data.mjs` 的 `FILES` + `sw.js` 的 `APP_ASSETS`（data 文件与学科 SVG 两处）+ `src/store.mjs` 的 `SUBJECT_ICON_URLS`。向导字段与校验见 [`DATA_SCHEMA.md`](DATA_SCHEMA.md)。
- **新增题库文件**：`src/bank.mjs` 的 `BANK_SUBJECT_ORDER` + `sw.js` 的 `APP_ASSETS`（题库首屏不加载，进题库视图时按需动态注入）。

离线回归使用 `node tools/check_experience_ui.mjs --offline-only`，在服务工作线程接管后停止本地源站，验证离线研读、题库公式与二次重载。

建构路径变更时运行 npm run check:construct，在隔离的浏览器配置下验证窄屏与桌面上的首次研读、交集筛选及跨科轮换。

## 升级与回滚验收

将上一版已构建的静态目录绝对路径放入环境变量 `ATHENA_PREVIOUS`，运行 `node tools/check_experience_ui.mjs --upgrade-only`。探针使用同一临时源站，先在旧版研读和评分，再模拟核心题库返回 503，核对旧服务仍工作，恢复后停服并离线重载新版，逐条比较评分与研读标记。

## 全科回归

`node tools/audit-coverage.mjs` 输出逐章覆盖，支持 `--json` 和 `--html`。另核对 MIT 试卷题号唯一性及署名。用 `node tools/check_experience_ui.mjs --courses-only` 在临时浏览器配置中逐科打开学习页、每库首题与解析，检查异常和页面横溢。
