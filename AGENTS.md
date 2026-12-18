# AGENTS.md — Athena 协作总原则与文档总索引

> 新会话冷启动只读本文件即可开工。**不要整仓通读**：按下面的「应用领域 → 权威文档」总表按需点开对应文档。
>
> **全项目设计决策的唯一活口径是 [`docs/PRINCIPLES.md`](docs/PRINCIPLES.md)**。本文件只做总纲与索引，不重复原则正文；任何改动先对照 PRINCIPLES.md，冲突时以它为准。

Athena：考研 / 技能 / 语言卡片记忆应用 → 综合自我提升平台（记忆内核 + 行动模块）。FSRS-6 调度 + 交错练习 + 错题本 + GitHub 云同步；行动层含 WOOP 计划 / 习惯树 / 专注链 / 里程碑。纯静态前端（零 npm 运行时依赖），可选 Tauri 桌面版。

## 1. 全局优先级链

> **科学验证的设计公理 > 工程不变量 > 具体轮次派单**

- 上位依据见 `docs/PRINCIPLES.md` §1（A/B/C/D 档认知公理）与 §2（本版更新依据）。
- 工程不变量见 `docs/PRINCIPLES.md` §5（单一路径、FSRS-6、状态边界、数据形状、构建闸门）。
- 某轮派单若与上位原则冲突，改派单，不改原则。

## 2. 应用领域 → 权威文档（总索引）

| 应用领域 | 权威文档 | 管什么 |
|---|---|---|
| 协作总原则 / 索引 | **`AGENTS.md`**（本文件） | 优先级链、本表、硬禁区、命令速查、处置规则 |
| 设计原则（唯一活口径） | **`docs/PRINCIPLES.md`** | 认知公理分档、本版五条、跨情境原则、提问范式裁定、工程不变量 |
| 提问 / 建构路径 | `docs/QUESTION.md` | 自由回忆是唯一提取方式、答案一次给全、错因定向、六阶段建构、单一路径 |
| 调度 / 队列 | `docs/QUEUES.md` | FSRS-6、重点队列来源权重、会话编排、交错打散、前置拓扑、`prioritizeActive()` |
| 知识关联 | `docs/RELATIONS.md` | **12 类关系与「四问」判定**（前置 / 先修 / 组成 / 理论 / 方法 / 应用 / 同类 / 对比 / 等价 / 逆运算 / 上下位）、中央 tag 表、交错与队列的消费口径 |
| 内容批次计划 | `docs/CONTENT-PLAN.md` | 科目优先级批次表、已完成 / 待办批次、按章审订清单、跨情境表征 |
| 构建与闸门 | `docs/BUILD.md` | 各命令、版本七处、改什么跑什么 |
| 功能模块（错题 / 统计 / 外观 / 导图） | `docs/MODULES.md` | 错题两阶段、统计页与学习路径分流、`athena_appearance_v1`、16 项数据标签、导图层 |
| 卡片形状、类型与内容层规范 | `docs/CARD-STANDARD.md` | 净字数仅作参考、拆分规则、卡片整体类型、判红规则、**内容层规范十二项（序号 / 分层 / 拆卡 / 禁模块 / 补充归位）** |
| 数据形状 / 内容范围 | `docs/DATA_SCHEMA.md` | 学科模块字段、Card 五参 F、题库形状、学习库 DB、云同步、渲染约定、学科与教材锚点 |
| 架构 / 模块数据流 | `docs/ARCHITECTURE.md` | 总览、设计系统、`src/` 拼接顺序、存储、云同步、调度、题库、校验闸门 |
| 行动模块（WOOP / 习惯树 / 专注链 / 里程碑） | `docs/ACT.md` | 规格与证据分级 |
| 协作工作流 | `docs/WORKFLOW.md` | 独立工作树、任务分支、跨模型交接、审查、PR 合并与闸门 |
| 派单信箱 | `docs/BOARD.md` | 活任务与收口报告（规则头 + 当前轮次） |
| 桌面版 | `docs/DESKTOP.md` | Tauri 打包 |
| 用户向说明 / 版本历史 | `README.md` / `CHANGELOG.md` | `CHANGELOG.md` 为生成物，禁手改 |

## 3. 硬禁区

以下六条与本仓 `docs/PRINCIPLES.md` §5「工程不变量」同源、不另立口径；§5 的其余条目（单一路径、状态边界、`F()` 五参签名、正文人工撰写、题目相关内容不进卡片）同样有效，详见该节。

1. **禁改生成物**：`app.js`、`CHANGELOG.md`、`dist/` 及由 `content/` 生成的学科、题库和原理数据脚本均由源生成；改源后跑对应生成命令（`npm run build` / `npm run changelog`）。
2. **FSRS-6 不动**：官方 ts-fsrs/fsrs-rs v6.x 的 **21 权重**与 **四档评分**（Again / Hard / Good / Easy）不变；不新增评分档，不用 85% 规则改目标回忆率。非官方改动须标 ⚠️ 并先请示。
3. **例题仅真实真题**：严禁编造；无真题不配例题；一道真题可跨知识点复用。
4. **零 npm 运行时依赖**：浏览器直接加载 `index.html` → `data/*.js` → `app.js`；构建零依赖，测试用 `node --test`。
5. **任务隔离与合并**：每个模型长期使用自己的独立工作树，每次新任务新建分支；审查与检查通过后交由审查会话通过 PR 合并，不直接在主分支开发或推送。具体流程见 `docs/WORKFLOW.md`。
6. **科目归属不重复建卡**：**数学三只承担高等数学与线性代数**；概率论与数理统计（含随机变量、数字特征、大数定律与中心极限定理、抽样分布、参数估计、假设检验）**统一由统计科承担**，不得在数三新建同类章节或卡片。数三考纲里的概率统计真题留在数三题库，知识点用跨科标签 `stats:<卡id>` 挂到统计科。`tools/check_data.mjs` 与 `tests/bank.test.mjs` 会判红违反者。

附：正文不得泄漏内部卡片 id；UTF-8 数据文件禁用 PowerShell 默认 GBK 读写（用写入工具或 Python utf-8，改动前备份到 `backup/`）；不同执行者使用各自工作树与任务分支，协调重叠文件和生成物。

## 4. 命令速查（Node ≥ 18，无需 npm install）

```bash
npm run build          # src/ → app.js + 同步 dist/（改 src 后必跑）
npm run build:check    # 仅校验 app.js 与 src/ 是否同步
npm run build:tauri    # 同 npm run build（显式别名）
npm test               # 单元测试
npm run check          # 数据 + 版本 + CHANGELOG + 构建同步（总闸）
npm run check:render   # 渲染不变量（需 Chrome/Edge）
npm run changelog      # 由 src/app.mjs 的 CHANGELOG 生成 CHANGELOG.md
```

分项与「改 X 跑 Y」、版本七处、界面探针（`check-pilot-ui`）、文档引用检查（`verify-refs`）的完整口径见 **`docs/BUILD.md`**。

## 5. 仓库骨架

```
index.html          # 入口：先加载 data/*.js，再加载 app.js
style.css / sw.js   # 样式 / Service Worker（缓存版本跟发版走）
app.js              # 【生成物】tools/build.mjs 拼接 src/，禁止手改
src/*.mjs           # 源模块（固定顺序拼接，见 ARCHITECTURE.md）
content/            # 学科、题库、原理的 JSON 唯一维护源及清单
data/<subj>.js      # 由内容源生成的学科脚本（window.SUBJECTS）；题库与原理同样由内容源生成
tools/              # 构建与校验闸门
tests/              # node:test
docs/               # 上表所列现行权威文档
dist/ src-tauri/    # 桌面版（构建同步，目标产物 gitignore）
backup/             # 本地改动前快照（gitignore，看 backup/README.md）
```

## 6. 历史台账不作为现行依据

`docs/` 下**不再保留**历史轮次台账、派单留痕、实测基线数字与过程记录。判断现行口径一律以本文件总索引指向的权威文档为准；过往任何轮次的「红线」「原则」「基线数字」都不作为约束，也不在文档里留痕。

> 唯一例外：`docs/refs/**` 是 2.2.0 版本的取证参考资料，按用户要求原位保留、不参与本套现行文档体系；`tests/bank.test.mjs` 引用它。

## 7. 文档处置规则

- **废弃原则直接物理删除，连「已删除清单」都不留**：不写留痕横幅、不复述旧裁定、不列迁移记录。
- **不创建**「已删除清单 / 归档说明 / 迁移记录」类文档。
- 旧文档中**仍可保留的现行内容**，先迁移到对应应用领域文档，再删除旧文；迁移以「现行事实」为准，不搬过程叙述。
- 文档与代码冲突时以代码为准，并回写文档。

## 8. 协作约定

- **汇报与请示用自然语言**，不用专业术语和程序代码堆砌。

（此前其它协作约定均已废止；涉及设计取舍或文档处置的不确定项，交由用户裁定。）
