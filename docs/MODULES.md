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

- **统计页** `src/stats.mjs`：掌握度趋势、热力图、学习报告、未来负载预测、考试日展望；数据来自 `DB.log`（`counts` / `revlogs` / `daily` / `studyTime` / `quiz` 等，形状见 [`DATA_SCHEMA.md`](DATA_SCHEMA.md)）。
- **自测** `src/quiz.mjs`：四维配置 `count`(1–50) / `cats` / `diff`(知识卡星标 ★1–★5) / `mastery`(0–100)，按来源分存 `DB.settings.quizCfg.{cards,wrong}`。
  - **知识卡自测**：`quizBuildCardQueue` 抽卡 → 正面独立回忆 → 翻面看全 → 四档自评；题面 / 答案经 `buildQuestion()`，与学习页同一条提问路径。独立测试会话：**不写** `DB.cards` / revlog / 今日复习计数，不改 FSRS 参数、不改到期时间。**只有 Again 档**以 `source:'wrong'`（`from:'quiz'`）加入 `athena_active_queue_v1` 重点队列，学习页按既有 `mergeQueues` / `syncActiveIntoDeck` 排到队首；报告 = 自评回忆率 / 四档分布 / 章节表现 / 用时 / Again 清单。
  - **错题自测**：`quizWrongCardCandidates` 抽错题 → 正面重做 → 翻面看解析 / 巧解 → 四档自评（不会 / 思路错 / 算错 / 会做对）。**不会 / 思路错**：本轮回炉一次，并在报告生成时用 `markCardDueNow` 提前到期（只改 due、不动记忆历史）；可勾选 `linked` 关联知识点卡加入 `athena_active_queue_v1` 重点队列（可选，不选也能继续）。报告 = 完全做对率 / 四档分布 / 章节表现 / 用时 / 回炉与提前到期 / 补卡清单。
  - 两种来源都**不写评分日志**（`revlog`）、不改 FSRS 参数；知识卡自测只改重点队列，错题自测只改 `DB.wrongs[].due` 与重点队列（用户勾选时）。
- **学习路径分流**：
  - 全局学科选择 + `queueOrder`（先复习 / 先新学，见 [`QUEUES.md`](QUEUES.md) §3）决定会话切段；
  - 建构会话的 `seed` 由 `constructStartCats()`（`BEGINNER` 声明的章，缺省 `ORDER` 前两章）经 `prereqOrder()` 前置拓扑排序得到（见 [`QUESTION.md`](QUESTION.md) §5），形成「初学走建构、常规走 FSRS 复习」的分流；
  - 原「初学者模式」章节过滤已删除（T232）：新卡引入不再受章节开关限制，起步章只是建构环自己的范围边界。

## 3. 界面与外观全局设置

### `athena_appearance_v1`（单一全局外观键）

```
{ v: 1, cardBadges: ['cat', …], statsTags: ['todayReviewed', …],
  theme: 'light'|'dark', immersive: true|false }
```

- **不按科目、不进云同步**。`loadAppearance()` / `saveAppearance()` / `appearanceSanitize()` 是唯一读写入口；旧档无该键时从 `prefGet('cardBadges')` 与旧 `THEME_KEY` 迁移。
- `applyTheme()` 以该键为真源，旧主题键只作兼容写入；`initApp()` 按 `immersive` 恢复沉浸模式。顶栏主题按钮、沉浸按钮、Esc 退出、设置页开关**全部**写 `saveAppearance()`，不出现第二处直接改主题偏好的路径。
- `cardBadges` 已从 `PREF_OVERLAP_KEYS` 移出，不再有本课 / 全局作用域；`prefDefaults()` / `prefSanitizeGlobal()` 里保留该键只为迁移旧存档。

### 16 项数据标签（`STATS_TAG_DEFS`）

```
todayReviewed / todayNew / todayMin / due / incompleteNew / total / active / avg
graduated / freshNew / goal / lapses / todayWrong / wrongDue / wrongAvg / wrongTotal
```

- `STATS_TAG_DEFAULT` 7 项、`STATS_TAG_MINIMAL = ['todayReviewed','due']`。
- `statsTagsShown()` / `statsTagOn()` 是学习页与错题页统计条的**唯一读取口径**，`statsTagText()` 负责取值；设置页 `#stats-tag-config` 逐项勾选并提供两个预设，齿轮动作 `statstagcfg` 直达。

### 卡面标签 `cardBadges`

- 合法键以 `src/store.mjs` 的 `CARD_BADGE_DEFS` 为唯一真源（现行 6 键：章节 / 重点队列 / 今日新学 / 掌握度 / 星级 / 复习间隔）；默认 = 全部，精简预设 `CARD_BADGE_MINIMAL = ['cat']`。原「提取任务」键已删除（T232，单一路径下恒为「独立回忆」，没有信息量）。
- `sanitizeCardBadges(raw)`：非数组回退默认全集、只认白名单字符串、去重保序、空数组合法。`cardBadgesShown()` / `badgeOn(key)` 是唯一读取口径。
- **只影响显示**，不进队列、评分、FSRS 输入，也不新增独立本地键。

## 4. 导图层

`src/map.mjs` 承担两件事：

1. **原理页**：学习科学 + 认知科学的可检索知识库（`KB_ENTRIES`，其中 `cat: 'release'` 是本版更新依据五条），条目标注研究者 / 年份 / 证据等级 🟢🟡⚠️；**证据分级照录，不编造研究**。
2. **知识图谱 / 功能导航**：`buildMapPanel()` 以卡片正文与章节树渲染分块视图；功能清单里的每个 `{ label, nav }` 都是深链入口。关联网络的节点与边来自 `REL`（见 [`RELATIONS.md`](RELATIONS.md) §3）。

**死链护栏**：`tests/map.test.mjs` 把导图里的 `nav` 取值与 `src/actions.mjs` 的 `case 'nav'` / `case 'module'` 取值集合对齐——导图里出现取不到的死值就转红。主要跳转：错题自测 `nav:'wrongQuiz'`、专注链 `nav:'actFocus'`、帮助页 `actHelpNavChip` 生成的 `actFocus` / `actPlan` / `actHabit`；「环境审计」类标签指 `actPlan`（内容已并入计划页）。

## 5. 本地状态键一览（只落本地，不进云同步）

| 键 | 内容 | 权威文档 |
|---|---|---|
| `athena_wrong_cause_v1` | 错因记录 | [`QUESTION.md`](QUESTION.md) |
| `athena_view_state_v1` | L2 视图状态 | [`QUESTION.md`](QUESTION.md) |
| `athena_construct_v1` | 建构会话 | [`QUESTION.md`](QUESTION.md) |
| `athena_active_queue_v1` | 重点队列 | [`QUEUES.md`](QUEUES.md) §2 |
| `athena_appearance_v1` | 外观偏好（含 16 项标签 / 卡面标签） | 本文 §3 |
| `athena_act_v1` / `athena_habit_groups_v1` / `athena_focus_v1` / `athena_mile_v1` | 行动模块（WOOP / 习惯树 / 专注链 / 里程碑） | [`ACT.md`](ACT.md) |

行动数据与学习库分键存储，**一律不得**写入 `*_formula_srs_v1`，也不要污染其 `updatedAt`（云同步、导入导出只认学习库键）。
