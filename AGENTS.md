# Athena 协作入口

静态 PWA，无 npm 运行时依赖。先读[设计原则](docs/PRINCIPLES.md)有关章节，再按任务只打开下表对应文件。科学证据优先，其次是工程不变量和具体任务。冲突时按原则调整方案，未决取舍交用户裁定。

## 1. 工作规则

- 每个模型保留独立工作树，每个任务从最新主线开新分支。明确文件边界，检查和审查通过后经 PR 合并。禁止直接在 main 开发或推送。见[工作流程](docs/WORKFLOW.md)。
- 改动前在 backup/ 留本地快照，统一用 UTF-8。维护 src/ 和 content/，禁止手改 app.js、生成的数据脚本和 CHANGELOG.md。
- 保持单一提问路径、F 五参、FSRS-6 官方 21 权重与四档评分、状态隔离。非官方调度改动须先标明并请示。详见原则 §5。
- 全科扩充和存量复核均须先按[学科验收](docs/ASSESSMENT.md)从基础节点逐层向后审查。先补定义、前置和推导断点，再扩后继。不得拿卡数、章节命中或图连通率代替内容验收。
- 人工或 AI 内容均须可核查。例题只用真题，禁编造，题目不混入知识卡。数三只建高数和线代，概率统计卡统一归统计科，数三相应真题用 stats:卡号 跨科挂接。正文不漏内部编号。
- 用自然语言报告学习目的、证据及边界、验证结果与未决问题。界面使用说明收进问号帮助。文档只写现行事实，废弃内容移除，结果与历史留在 PR。保留 docs/refs/ 原始取证资料及测试引用。

## 2. 按需索引

| 任务 | 入口 |
|---|---|
| 提问、建构、调度、知识关联 | [提问](docs/QUESTION.md) · [队列](docs/QUEUES.md) · [关系](docs/RELATIONS.md) |
| 写卡与课程 | [卡片](docs/CARD-STANDARD.md) · [来源与范围](docs/CONTENT-PLAN.md) · [教材矩阵](docs/COURSE-MATRIX.md) · [体系化学科六项验收](docs/ASSESSMENT.md) |
| 数据、同步、架构 | [结构](docs/DATA_SCHEMA.md) · [架构](docs/ARCHITECTURE.md) |
| 错题、统计、外观、行动 | [功能](docs/MODULES.md) · [行动](docs/ACT.md) |
| 用户说明、版本与检查 | [使用](README.md) · [构建](docs/BUILD.md) · [更新](CHANGELOG.md) |

## 3. 验证

改源后运行 npm run build。改版本另跑 npm run changelog。基础检查为 npm test 与 npm run check，界面改动补 npm run check:render 和对应浏览器探针，文档用 npm run verify-refs。完整发布要求见构建规范。
