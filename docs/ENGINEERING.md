# 工程与验收

从 [AGENTS.md](../AGENTS.md) 确认分支、快照和授权。使用 Node.js 22 或更高版本，无需安装 npm 依赖。`npm run preview` 构建并启动本机预览和内容编辑器。浏览器探针需要 Chrome 或 Edge，可设置 `CHROME_PATH`。只用隔离数据做测试。

## 找到修改位置

| 任务 | 修改入口 | 重点检查 |
|---|---|---|
| 提问与研读 | [提问流程](features/QUESTION.md) | 翻面前不泄题，研读不评分，核对一次给全 |
| 排队与复习 | [队列规则](features/QUEUES.md)、[公式内核](../src/fsrs-core.mjs) | 当前作答连续、每日上限、到期、撤销、刷新 |
| 卡片与关联 | [内容指南](CONTENT.md)、[关系说明](features/RELATIONS.md) | 真实来源、必要依赖、旧 ID |
| 存储、备份、同步 | [数据边界](DATA_SCHEMA.md) | 旧数据净化、恢复失败、双向合并、笔记独立保存 |
| 题库、错题、自测 | [bank](../src/bank.mjs)、[wrong](../src/wrong.mjs)、[quiz](../src/quiz.mjs) | 区分查阅、重做、自测和真实评分 |
| 主页、导航、统计 | [home](../src/home.mjs)、[actions](../src/actions.mjs)、[stats](../src/stats.mjs) | 切科、返回、统计口径、移动端可用性 |
| 行动 | [模块边界](features/ACT.md) | 独立存储、计时、结算和同步 |

## 从源文件生成

- [构建脚本](../tools/build.mjs)按顺序拼接 `src/` 片段，共享同一函数作用域。新增模块先检查加载顺序及导出剥离规则。`app.js` 只由构建生成。
- [内容构建](../tools/build-content.mjs)从 `content/` 生成离线脚本。维护 `subjects/`、`banks/`、[学科清单](../content/manifest.json)、[向导](../content/subject-guides.json)和[应用帮助](../content/app-help.json)。新增科目核对首页加载、图标、校验清单和 [Service Worker](../sw.js) 资源。新增题库同时核对 `BANK_SUBJECT_ORDER` 与离线资源。
- 改源或内容先跑 `npm run build`。涉及知识卡、题库或关系时再跑 `node tools/build-importance.mjs`，卡号或关系变化另跑 `node tools/update-link-signatures.mjs`。签名更新不会重算候选内容。
- 版本变更同步 `src/app.mjs` 的版本与更新条目、`package.json`、`sw.js` 缓存版本和 `index.html` 资源戳。运行 `npm run build` 与 `npm run changelog`，核对生成差异。纯文档改动不生成产物。

## 验收清单

提交前自审完整差异和可回滚性。文档用 `npm run verify-refs` 检查本地 Markdown 路径，另查锚点与正文事实。合并前运行 `npm test`、`npm run check`、`npm run verify-refs`、`git diff --check origin/main`。界面及卡面变更补 `npm run check:render` 和相关浏览器检查。

| 涉及范围 | 追加命令 |
|---|---|
| 课程、前置和题卡引用 | `npm run audit:courses`、`npm run audit:network -- --all --layers --assessment` |
| 学习主流程、题面或建构 | `npm run check-pilot-ui`、`npm run check:construct`、`npm run check:experience` |
| 追溯与跨科查阅 | `node tools/check_experience_ui.mjs --trace-only` |
| 数学笔记预览 | `npm run check:notes` |
| 题库、错题与自测 | `npm run check:wrong-flow`、`npm run check:quiz` |
| 计划、跨设备更新和续学 | 分别运行 `node tools/check_experience_ui.mjs` 加 `--plan-ui-only`、`--plan-sync-only`、`--course-route-only` 和 `--step-only --answer --resume --undo`。计划同步探针使用隔离的模拟云端。 |
| 首页、编辑器、备份 | 分别运行 `npm run check:home`、`npm run check:editor`、`npm run check:backup` |
| 离线或版本升级 | `node tools/check_experience_ui.mjs --offline-only`，将 `ATHENA_PREVIOUS` 指向上版已构建目录后另跑 `node tools/check_experience_ui.mjs --upgrade-only` |
| 全科浏览器回归 | `node tools/check_experience_ui.mjs --courses-only` |

开发期尚未升版时，可用 `--upgrade-only --same-version` 核对前后两份不同的应用脚本。探针比对旧版、故障回退和离线启动时实际提供的脚本摘要。正式发布验收仍使用 `--upgrade-only` 检查版本变化。

命令以 [package.json](../package.json) 和 [CI](../.github/workflows/ci.yml) 为准。发布前检查生成物、真实渲染、综合界面和升级失败回退。失败先复现和定位，不能靠放宽断言过关。浏览器模拟、真实设备和真人学习分别报告。

## 合并与部署

在任务分支提交，按授权推送并建 PR。说明目标、依据、修改边界、兼容性、复验和未决风险。尽量独立审查，只有自审时如实说明。检查针对最新提交通过并解决审查问题后再按授权合并。main 自动触发 CI 与 Pages，核对部署对应的提交与线上文件。合并、创建标签和 GitHub Release 是分别授权的操作。
