# Athena 协作入口

Athena 是本地优先的静态学习 PWA。先读[设计原则](docs/PRINCIPLES.md)，再按任务选一份指南。涉及学习机制时以可靠证据为先，保留工程不变量，未决取舍由用户裁定。

| 你要做什么 | 从哪里开始 |
|---|---|
| 了解现有功能、启动项目 | [使用说明](README.md) |
| 建课、补内容、审查卡片或知识联系 | [课程与内容](docs/CONTENT.md) |
| 修改程序、数据、构建或发布 | [工程与验收](docs/ENGINEERING.md) |

## 开始工作

1. 确认当前任务、工作树和提交。查看 `git status -sb`、`git worktree list` 和 `git log -3 --oneline`。每个模型独立工作树，同一工作树同一时间只由一个执行者写入。保护已有修改，不重置他人工作。
2. 新任务先 `git fetch origin main`，从最新 `origin/main` 开任务分支。Codex 使用 `D:\codex-worktrees\Athena` 和 `codex/` 前缀。续做未完成任务时核对差异并沿用原分支。禁止直接在 main 开发或推送。
3. 明确文件范围，在 `backup/` 留本地快照，包含相关未提交内容。统一使用 UTF-8。修改 `src/`、`content/` 等源文件，不手改 `app.js`、生成的数据脚本或 `CHANGELOG.md`。

## 改动边界

- 知识卡统一经 `buildQuestion()`，保留 `F()` 五参、FSRS-6 官方 21 权重、四档评分和状态隔离。非官方调度改动先说明影响，单独请示。
- 内容须可核查。例题只收真题，题目与知识卡分开。数三只建高数和线代，概率统计归统计科，数三相应真题用 `stats:卡号` 跨科挂接。
- 以准确、可学、可用审查内容。不要强行拆卡、规定正文模板，或用网络连通率替代内容审查。
- 操作说明进入问号帮助。项目文档只保留现行事实和明确决策，保留取证资料、许可、测试引用和用户学习记录。

## 交付

改源后 `npm run build`，改版本另跑 `npm run changelog`。合并前运行 `npm test`、`npm run check`、`npm run verify-refs`，按[工程指南](docs/ENGINEERING.md)补专项检查。纯文档改动不升版。

检查差异与回滚点，按用户授权推送任务分支、经 PR 审查后合并。合并后核对 CI 和 Pages。建标签、创建 GitHub Release 另需明确授权。用自然语言交代学习目的、证据与局限、验证结果和待裁定问题。过程记录放 PR，勿把本机交接文件当成项目规范。
