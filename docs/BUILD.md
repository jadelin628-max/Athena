# BUILD.md — 构建、闸门与版本（现行口径）

> 上位依据：[`docs/PRINCIPLES.md`](PRINCIPLES.md) §5（工程不变量：构建与闸门、生成物禁改、基线数字不是原则）。硬禁区总表见 [`AGENTS.md`](../AGENTS.md) §3。
> 模块与数据流见 [`docs/ARCHITECTURE.md`](ARCHITECTURE.md)，桌面版见 [`docs/DESKTOP.md`](DESKTOP.md)。

## 1. 构建

- `npm run build` = `tools/build.mjs` + `tools/build-tauri.mjs`：把 `src/*.mjs` 按固定顺序拼进 `app.js`（IIFE 内片段，不是 ESM 运行单元），并同步到 `dist/`。
- `src/*.mjs` 里带 `export` 的纯函数模块，拼接时由 `stripExports` 剥离 `export` 行，便于 `tests/*.mjs` 以 ESM 单独 import 对拍；`app.js` 是普通 `<script>`，**不是** `type="module"`，产物里残留顶层 `export` 会直接 `SyntaxError` 白屏。
- `npm run build:check`：仅校验 `app.js` 与 `src/` 是否同步；`npm run build:tauri`：`npm run build` 的显式别名。
- `npm run changelog`：由 `src/app.mjs` 的 `CHANGELOG` 数组生成 `CHANGELOG.md`；`node tools/changelog.mjs --check` 只校验同步。

**生成物禁改**：`app.js`、`CHANGELOG.md`、`dist/` 一律由源生成，改源后跑对应生成命令（AGENTS.md §3）。

## 2. 闸门一览

| 工具 | 拦什么 | 何时 |
|---|---|---|
| `npm test`（`node --test`） | FSRS 对拍、交错、调度状态机、错题、同步、预测、题库、自测、构建产物、导图死链、卡片内容、渲染分段等 | 改调度 / 同步 / 题库 / 自测 / 构建 / 数据后 |
| `npm run check` | 数据完整性 + 版本一致性（含 tauri / dist）+ `CHANGELOG.md` / `app.js` 同步（总闸） | 发版 / 合并前 |
| `npm run check:render` | 真实 KaTeX 渲染后 katex-error / 残留命令 / 字面 `**` / 字面 `\n`；渲染自检 `problems` 非空即失败 | 改 `data/` 或渲染逻辑后（需 Chrome/Edge） |
| `build.mjs --check` | `app.js` 与 `src/` 不同步 | CI / 提交前 |
| `node tools/check_data.mjs` | 重复 id、`META` 缺失、`REL`/`EXAMPLE` 断裂、非法 `cat`、id 泄漏、`**`/`$` 未闭合、题库结构与题源一致性、卡片形状与静态表护栏（见 `CARD-STANDARD.md` §5） | 改 `data/*.js`（含 `bank_*.js`）后 |
| `node tools/check_render.mjs` | 渲染不变量（同上） | 改 data 或渲染后 |
| `node tools/check_version.mjs` | 版本七处一致 | 升版后 |
| `node tools/changelog.mjs --check` | `CHANGELOG.md` 与 `src/app.mjs` 同步 | 改日志后 |
| `check-pilot-ui` | 界面端到端探针（学习页、自由回忆、建构、错题两阶段等） | 改界面 / 交互 / 内容批次后（需 Chrome/Edge） |
| `verify-refs` | 文档交叉引用是否断链 | 改文档、发版前 |

**渲染自检**：`check_render` 读 `?selftest=1` 回填的 `window.__selftestResult`（只给 `cards / fields / problems`），`problems` 非空即判失败——覆盖 katex-error、字面 `**`、残留 LaTeX 命令、字面 `\n`。
**CI**：`.github/workflows/ci.yml` = 上述闸门的无渲染子集。

## 3. 改 X 跑 Y

| 改了 | 必跑 |
|---|---|
| `src/*.mjs` | `npm run build` → `npm test` |
| `src/render*.mjs` 或卡面文案结构 | 另加 `npm run check:render` |
| `data/*.js`（卡片 / 题库） | `node tools/check_data.mjs` + `node tools/check_render.mjs` |
| `data/bank_*.js`（题库增删题） | 无需改卡片：学习页「无真题」角标在题库加载后自动判定（`bankHasCardRef`），补题即消失；`node tools/zero-bank.mjs` 仅做离线审计 |
| `data/bank_*.js`（补知识点关联） | `node tools/bank-link-audit.mjs`（只读审计 + 生成 `backup/scratch/t234-patch-auto.json`）→ 人工补丁 `tools/bank-link-manual.json` → `node tools/bank-link-apply.mjs <patch…>`；改完跑 `node tools/build-importance.mjs` |
| `data/*.js`（卡片 / REL / 题库） | 另加 `node tools/build-importance.mjs`：重算 `data/importance.js`（★ 重要度表） |
| 卡片正文 / 卡面语义批次 | 上述两项 + `check-pilot-ui` + 前后对照与回滚点（见 [`CONTENT-PLAN.md`](CONTENT-PLAN.md)） |
| 版本号（七处） | `node tools/check_version.mjs` |
| `src/app.mjs` 内 `CHANGELOG` | `node tools/changelog.mjs`（生成 `CHANGELOG.md`） |
| 文档 | `verify-refs` |
| 发版 / 合并前 | `npm run check` + `npm test` + `verify-refs` |

**纪律**：改完必过闸门；测试失败先复现根因，禁止连续盲改（两次失败停手重推）；文档任务不跑 `npm run build`、不改版本七处。

## 4. 版本七处

| 处 | 位置 | 说明 |
|---|---|---|
| 应用源 | `src/app.mjs` 的 `VERSION` | 构建进 `app.js`，`check_version` 读的是 `app.js` |
| 更新日志 | `src/app.mjs` 的 `CHANGELOG` 首条 / `CHANGELOG.md` 首条 | `CHANGELOG.md` 由工具生成 |
| 离线缓存 | `sw.js` 的 `VERSION`（`ms3-vN`） | 与应用版本是两套体系，不作强相等判定，但每次发版须手动 +1 |
| 缓存戳 | `index.html` 的 `?v=` | 引用静态资源处须一致 |
| 元数据 | `package.json` 的 `version` | — |
| 桌面版元数据 | `src-tauri/tauri.conf.json` 的 `version` | — |
| 产物 | `app.js` / `dist/` | 由唯一权威构建同步 |

`tools/check_version.mjs` 枚举七处并做内部一致性校验；`sw.js` 缓存戳只发提示、不判失败。SemVer：`patch`=修，`minor`=功能，`major`=破坏。

## 5. 新增模块 / 学科的同改点

- **新增 `src/` 模块**：`tools/build.mjs` 的 `ORDER` + `stripExports` 列表 + [`ARCHITECTURE.md`](ARCHITECTURE.md) 的拼接顺序表 + `index.html`（若是数据文件）——四处同改。只加文件不登记 `ORDER`，产物里就缺这段代码；登记了 `ORDER` 却漏进 `stripExports`，产物残留顶层 `export` 会白屏。
- **新增学科**：`index.html` 加载清单 + `tools/check_data.mjs` 的 `FILES` + `sw.js` 的 `APP_ASSETS`（data 文件与学科 SVG 两处）+ `src/store.mjs` 的 `SUBJECT_ICON_URLS`。
- **新增题库文件**：`src/bank.mjs` 的 `BANK_SUBJECT_ORDER` + `sw.js` 的 `APP_ASSETS`（题库首屏不加载，进题库视图时按需动态注入）。
