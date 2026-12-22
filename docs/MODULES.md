# MODULES.md — 应用功能模块（现行口径）

> 上位依据：[`docs/PRINCIPLES.md`](PRINCIPLES.md) §5（状态边界：外观偏好只落本地键）。调度细节见 [`docs/QUEUES.md`](QUEUES.md)，提问与错因定向见 [`docs/QUESTION.md`](QUESTION.md)，关联数据见 [`docs/RELATIONS.md`](RELATIONS.md)。

## 1. 错题两阶段

`src/wrong.mjs` + `src/actions.mjs` 的错题流程阶段由 0–3 扩为 **0–4**：

| 阶段 | 内容 |
|---|---|
| 0–2 | 重做 → 判断 → 关联卡降级 |
| 3 | **独立自选补卡**（把要补的卡加入重点队列） |
| 4 | **错因评分**（写入 `athena_wrong_cause_v1`，供重点队列入队参考） |

- **错因本地记录** `athena_wrong_cause_v1` 的形状、取值与读写时机见 [`QUESTION.md`](QUESTION.md)；只落本地，不进 `DB` / 云同步 / FSRS 输入。
- **关联知识点联动** `linkedMastery`：`1` = 错题评分影响关联知识卡掌握度，`0` = 只按错题卡自身调度。`defaultWrongCard()` 默认 `1`；例题入错题（`markAsWrong`）自动写 `0`（例题只看自己），手动录入保持 `1`。降级发生在 `demoteLinked(w, rating)`（`r <= 1` 时），三道早退：`linkedMastery === 0`、无 `linked` 关联、`rating > 1`。旧数据缺字段按 `1` 处理。
- **二级导航 = 重做 → 自测 → 浏览 → 统计**（`src/learn.mjs`），错题自测是唯一入口；`wrongQuiz` 导航键映射到视图值 `quiz`，`enterWrongQuiz()` 在无进行中的错题自测会话时才清 `quiz`。
- **入错题查重**与题库同源：`bankSameQuestion` / `markAsWrong` 都按「题干 `trim()` 后严格相等」判定，不产生重复错题。
- 高亮按「模块 + 视图」判定：视图值 `quiz` 在两个模块共用，须先按 `currentModule` 判定，否则错题自测会被高亮成卡片自测。

## 2. 统计页与学习路径分流

趋势图在标题旁显示最新值与实际记录范围；没有记录时明确显示暂无数据，未来负载单独标为预测。

统计页仅展示当前学科的数据，按概览、自测、预测、趋势、日历与分布切换，切换支持键盘。学习卡的记忆信息展示掌握度和调度状态；已有复习状态时展示可提取性、稳定性与难度，评分记录默认折叠。

- **统计页** `src/stats.mjs`：掌握度趋势、热力图、学习报告、未来负载预测、考试日展望；数据来自 `DB.log`（`counts` / `revlogs` / `daily` / `studyTime` / `quiz` 等，形状见 [`DATA_SCHEMA.md`](DATA_SCHEMA.md)）。
- **自测** `src/quiz.mjs`：四维配置 `count`(1–50) / `cats` / `diff`(知识卡星标 ★1–★5) / `mastery`(0–100)，按来源分存 `DB.settings.quizCfg.{cards,wrong}`。
  - **知识卡自测**：经 `buildQuestion()` 呈现正面与完整答案。首答困难 / 良好 / 简单只记报告；首答 Again 先写评分日志并排到卷尾，最多回炉两次。回炉评到其他档，或连续三次 Again，由 `settleQuizCard()` 通过正常评分入口结算一次，并将早于今天结束的到期推到次日。提前结束时，未完成回炉按 Again 结算，未作答卡不评分；每次实际作答只记一条日志。
  - **报告**：知识卡的总张数、四档分布、章节表现和自评回忆率只统计首答；回炉次数、回炉卡数及回炉后能独立想起的张数单列。提前结束同时显示未作答数。新记录标 `reportVersion: 2`，旧记录保留原值，不反推或重写历史计数。
  - **错题自测**：不会 / 思路错回炉一次，报告生成时用 `markCardDueNow()` 提前到期；不改 FSRS 记忆参数、不写评分日志。只有用户勾选的关联知识点入重点队列。回炉不进入原题分母。
  - **本地会话**：`athena_quiz_session_v1:<科目>:<cards|wrong>` 保存进度、已显示答案与待结算回炉。切换来源或科目分别保留，刷新后从自测入口恢复；离线时间不计用时。完成后的报告也可恢复，重复收尾不重复结算或计数。本地会话不进云同步；学习库中产生的评分日志和报告按既有路径同步。
- **学习路径分流**：
  - 全局学科选择 + `queueOrder`（先复习 / 先新学，见 [`QUEUES.md`](QUEUES.md) §3）决定会话切段；
  - 建构会话的 `seed` 由 `constructStartCats()`（`BEGINNER` 声明的章，缺省 `ORDER` 前两章）经 `prereqOrder()` 前置拓扑排序得到（见 [`QUESTION.md`](QUESTION.md) §5），形成「初学走建构、常规走 FSRS 复习」的分流；
  - 原「初学者模式」章节过滤已删除（T232）：新卡引入不再受章节开关限制，起步章只是建构环自己的范围边界。

## 3. 界面与外观全局设置

### `athena_appearance_v1`（单一全局外观键）

```
{ v: 1, cardBadges: ['cat', …], statsTags: ['todayReviewed', …],
  theme: 'light'|'dark', immersive: true|false, sidebarCollapsed: true|false }
```

- `sidebarCollapsed` 记录桌面侧栏的展开状态，旧数据默认展开；中等屏幕自动收起及其临时展开不覆盖桌面偏好。
- **不按科目、不进云同步**。`loadAppearance()` / `saveAppearance()` / `appearanceSanitize()` 负责运行时偏好读取、写入和净化；实验入口在渲染前只读预取侧栏状态以避免闪动。旧档无该键时从 `prefGet('cardBadges')` 与旧 `THEME_KEY` 迁移。
- `applyTheme()` 以该键为真源，旧主题键只作兼容写入；`initApp()` 按 `immersive` 恢复沉浸模式。顶栏主题按钮、沉浸按钮、Esc 退出、设置页开关**全部**写 `saveAppearance()`，不出现第二处直接改主题偏好的路径。
- `cardBadges` 已从 `PREF_OVERLAP_KEYS` 移出，不再有本课 / 全局作用域；`prefDefaults()` / `prefSanitizeGlobal()` 里保留该键只为迁移旧存档。

### 16 项数据标签（`STATS_TAG_DEFS`）

```
todayReviewed / todayNew / todayMin / due / incompleteNew / total / active / avg
graduated / freshNew / goal / lapses / todayWrong / wrongDue / wrongAvg / wrongTotal
```

- `STATS_TAG_DEFAULT` 7 项、`STATS_TAG_MINIMAL = ['todayReviewed','due']`。
- `statsTagsShown()` / `statsTagOn()` 是学习页与错题页统计条的**唯一读取口径**；数据由 `statsTagValues()` 统一生成，以简短名称和数值排成单行，完整含义保留在读屏说明和悬停提示中。设置页 `#stats-tag-config` 逐项勾选并提供两个预设，学习页可从卡片的更多操作进入。手机通过触摸滑动查看，桌面溢出时显示滚动按钮；数据条支持键盘操作，条内手势不会触发卡片翻页。

### 卡面标签 `cardBadges`

- 合法键以 `src/store.mjs` 的 `CARD_BADGE_DEFS` 为唯一真源（现行 6 键：章节 / 重点队列 / 今日新学 / 掌握度 / 星级 / 复习间隔）；默认 = 全部，精简预设 `CARD_BADGE_MINIMAL = ['cat']`。原「提取任务」键已删除（T232，单一路径下恒为「独立回忆」，没有信息量）。
- `sanitizeCardBadges(raw)`：非数组回退默认全集、只认白名单字符串、去重保序、空数组合法。`cardBadgesShown()` / `badgeOn(key)` 是唯一读取口径。
- **只影响显示**，不进队列、评分、FSRS 输入，也不新增独立本地键。

### 专注提醒与移动端操作

专注或预约提醒显示在导航下方。移动端根据提醒实际高度为内容预留空间；收起时重新计算，关闭或任务结束后恢复原有空间，避免遮挡学习数据和操作按钮。

## 4. 导图层

`src/map.mjs` 承担两件事：

1. **原理页**：学习科学 + 认知科学的可检索知识库（内容维护在 `content/principles.json`，其中 `cat: 'release'` 是五条学习科学依据），条目标注研究者 / 年份 / 证据等级；**证据分级照录，不编造研究**。
2. **知识图谱 / 功能导航**：`buildMapPanel()` 以卡片正文与章节树渲染分块视图；功能清单里的每个 `{ label, nav }` 都是深链入口。关联网络的节点与边来自 `REL`（见 [`RELATIONS.md`](RELATIONS.md) §3）。

应用操作与机制在独立帮助导航中维护，相关位置通过问号提供简述和对应条目链接；学科的前备知识、起步方法和资源在各科向导中维护。两者的数据格式见 [`DATA_SCHEMA.md`](DATA_SCHEMA.md)。

**死链护栏**：`tests/map.test.mjs` 把导图里的 `nav` 取值与 `src/actions.mjs` 的 `case 'nav'` / `case 'module'` 取值集合对齐——导图里出现取不到的死值就转红。主要跳转：错题自测 `nav:'wrongQuiz'`、专注链 `nav:'actFocus'`、帮助页 `actHelpNavChip` 生成的 `actFocus` / `actPlan` / `actHabit`；「环境审计」类标签指 `actPlan`（内容已并入计划页）。

## 5. 独立存储键一览

| 键 | 内容 | 权威文档 |
|---|---|---|
| `athena_wrong_cause_v1` | 错因记录 | [`QUESTION.md`](QUESTION.md) |
| `athena_view_state_v1` | L2 视图状态 | [`QUESTION.md`](QUESTION.md) |
| `athena_quiz_session_v1:<科目>:<来源>` | 自测会话 | 本文 §2 |
| `athena_construct_v1` | 建构会话 | [`QUESTION.md`](QUESTION.md) |
| `athena_active_queue_v1` | 重点队列 | [`QUEUES.md`](QUEUES.md) §2 |
| `athena_appearance_v1` | 外观偏好（含 16 项标签 / 卡面标签） | 本文 §3 |
| `athena_act_v1` / `athena_habit_groups_v1` / `athena_focus_v1` / `athena_mile_v1` | 行动模块（WOOP / 习惯树 / 专注链 / 里程碑） | [`ACT.md`](ACT.md) |

行动数据与学习库分键存储，不写入 `*_formula_srs_v1`；行动模块另走 `_act.json` 同步。上表的视图、错因、建构、重点队列、自测会话和外观状态只落本地。

## 6. 完整设备备份与恢复

设置 → 数据与同步提供「导出完整备份」「恢复备份」「下载恢复前副本」。完整备份覆盖学习、行动、偏好与未完成会话；同步凭据仅留本机。单科和全部科目学习备份仍可使用。

恢复分为文件校验 → 内容与本机数量预览 → 用户确认 → 建立恢复前副本 → 恢复并逐项核对 → 重新载入。取消预览不覆盖数据；写入或核对失败回退，恢复中断后下次启动先继续回退。恢复完成后设置页可查看核对摘要。

恢复后的自动同步暂停，用户核对后可手动同步；全部同步成功或重新开启自动同步后解除暂停。数据格式、白名单和恢复保障记录见 `DATA_SCHEMA.md`，执行边界见 `ARCHITECTURE.md`。

## 首页今日任务

首页优先展示当前学科的到期知识卡与错题，并分别进入学习页和错题页；其他科目有到期任务时按科目列出对应入口。知识卡与错题均无到期任务且今天已学时才显示完成提示。学习页和错题页保持一致的主要操作尺寸与键盘焦点样式。

实验首页按当前科待办、其他学科待办、全科概览和今日行动组织内容；平均掌握度与重点队列只描述当前科。全部学科按分类展开，自测和题库保留在学习工具区。实验学习页在评分后显示实际安排及单步撤销；回看历史卡使用「回到当前卡片」。

## 学习仪表盘

首页按当前学科显示平均掌握度与重点队列。初学建构时改用起步章完成度和剩余卡数。右侧全科概览保持跨科汇总。首页和统计概览可切换评分次数与前台时长。近七日按本地自然日统计，近七周从今天向前每七天一组，横轴标示各组末日。点击柱形可核对该组和全期总数。评分按次数计，同一卡多次评分会分别计入。未评分的建构不会增加评分数。

统计概览的卡片状态互斥。提取路径按未学、学习中、待复习、未到期分组。建构路径按待诊断、理解（样例与解释）、练习（补全与辨别）、独立和完成分组。路径栏显示当前卡的六阶段位置，不支持点击跳级。

章节掌握度沿用全科掌握度权重。待复习只计已到期的复习卡。低于目标的分母限于能估计当前回忆率的卡，采用与卡面相同的整数百分比和当前科目的目标。初学建构只统计起步章种子卡的完成情况。点击章节打开相应知识网络，不写入学习记录。

## 知识网络探索

从章节内搜索标题，选择后跨章聚焦直接邻居。详情中的前置沿严格依赖从当前卡追溯到基础，后继沿反向查找受它支撑的知识。两者按最短距离分层，去重且不计起点。图例开关只控制连线显示。小型局部网络在二维视图采用环形或分层排列，全图保留力导向布局。树状全图只显示主干，局部树展示追溯范围内的前置关系。
