# QUEUES.md — 调度与队列（现行口径）

> 上位依据：[`docs/PRINCIPLES.md`](PRINCIPLES.md) §1（A1/A4 间隔与提取）、§5（工程不变量：FSRS-6、状态边界）。冲突时以 PRINCIPLES.md 为准。
> 公式与状态机代码位置见 [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) §调度，学习库字段见 [`docs/DATA_SCHEMA.md`](DATA_SCHEMA.md)，提问侧如何消费队列见 [`docs/QUESTION.md`](QUESTION.md)，关联数据见 [`docs/RELATIONS.md`](RELATIONS.md)。

## 1. FSRS-6（公式层与状态机分离）

- **公式层** `src/fsrs-core.mjs`：对齐官方 ts-fsrs/fsrs-rs v6.x，权重 `FW`、`R(t,S)`、间隔、D/S 更新；**21 权重与四档评分不变**（PRINCIPLES.md §5）。无自创封顶，不用 85% 规则改目标回忆率。
- **状态机** `src/sched.mjs`：Anki 式学习步进（分钟级 steps）+ 复习阶段 FSRS 更新。四档 `0 Again / 1 Hard / 2 Good / 3 Easy → G=1..4`。
- **毕业/掌握度**：稳定度 S 对目标 `targetS` 的对数压缩（自创展示指标，标 ⚠️）。
- **提前复习接口** `markCardDueNow(c, now)`：只把到期时间移到「现在」、**不动记忆历史**；自测入队与浏览页「立即重学」都走它。
- **错题卡** `src/wrong.mjs` 采用纯复习态 FSRS，添加即视为当日遗忘。错题评分只更新错题自身。不会或思路错时，勾选的知识卡和错因只进入本地临时补卡队列，今日已评分的跳过。知识卡由独立提取后的评分更新。

### 临时补卡

错题本和错题自测共用本地键 `athena_repair_v1_<科目>`，随设备备份保存，不参与云同步。按本地自然日检查最后评分时间和当日学习明细。已学卡可提前进入复习队列，已到期的只计一次，学习和重学中的卡仍等短步到期。新卡在当日名额内先补必要前置，未完成的保留到下次。一次实际评分后移出，撤销评分恢复。勾选、查看和研读都不改记忆参数或到期时间，长期重点独立保留。

## 2. 重点队列 R4（来源权重）

本地键 `athena_active_queue_v1`：

```
{ v:1, bySubject: { [sid]: { seeded, items: [{ id, source, weight, addedAt, from? }] } } }
```

| `source` | 含义 | 权重 |
|---|---|---|
| `wrong` | 知识卡自测首答遗忘及已有重点记录 | **4** |
| `importance` | 重要度 ≥ 阈值的卡（唯一自动路径） | **3** |
| `user` | 用户自选「加入重点」 | **1** |

即 **wrong 4 > importance 3 > user 1**；同级按 `addedAt` 升序，条目可带 `from`（如 `wrong:<wid>`）回溯入队来源并支持撤销。

`foundation`（按 REL 入度预置）与 `exam`（考纲 / 真题高频）两条自动路径已于 T232 **停用**：`SOURCE_WEIGHT` 里的数值只留给旧存档读取，`activeQueueEnsure()` / `activeQueueReseed()` 重排时会把存量条目直接清出，新队列只由错题、重要度、自选三类组成。

同一对卡在排名图中只记一个邻居，多个关系取最高边权，原始方向与全部标签仍供推送使用。无题库的语言科目使用等章权重，避免大词汇章仅凭词条量挤占语法与读音。真题频次按 log(1 + 次数) 归一，零次为零。内容刷新和阈值重排保留手动移出记录。

**重要度路径**：`source: 'importance'` 的条目由 `data/importance.js` 驱动——`★ ≥ prefGet('importanceThreshold')`（设置页「重点队列阈值」，可选 `5` / `4` / `3` / `0`，缺省 `'4'`，`0` = 关闭）的卡按分数降序**全部入队，不设数量上限**——阈值定的是「多重要才算重点」，不是「重点只留 N 张」；`addedAt` 取 `base - 1000 + i`。阈值走**本课 / 全局**作用域（`PREF_OVERLAP_KEYS`）；作用域本身也随全局偏好共享一份（T233：在任一科目切「全局」，切到其它科目仍显示「全局」，不会回到本课）。改阈值立即 `activeQueueReseed` 重排。

**重要度按科目类型分权重**（T237）：`data/importance.js` 现在覆盖全部 28 科，每科带 `g`（acad / skill / lang / hobby）与 `w`（该科实际权重）。学业·有题库沿用五维（真题 30% / PageRank 30% / 关联 15% / 类型 15% / 章节 10%）；其余科目没有「考频」这一维，按性质重新分配——学业·无题库 38/15/15/32、技能 36/14/20/30（程序卡权重 1.0）、语言 30/15/15/40、兴趣 45/20/15/20。预置签名 `seedSigOf()` = 关系表 `relSig` + 重要度签名 `imp:<张数>:<最高分>:<输入签名>`，两者任一变化即重排；没有关系精简表的 25 科只靠 `imp` 签名，不再因为「读不到候选表」而永远不预置。

**知识卡自测的首答 Again** 复用 `wrong` 的最高权重 4 入队（`from: 'quiz'`），不新增来源档位。首答与回炉分开统计，日志与结算规则见 `MODULES.md` §2。回炉完成的卡今天不再重复复习，但重点身份保留，到期后仍优先安排。**错题自测的关联知识点卡**仅按勾选加入临时补卡队列；错题的不会 / 思路错通过 `markCardDueNow()` 提前到期，不改记忆参数。

- `data/link_candidates.js` 的精简表仍保留 `relSig`，只作为「关系是否变化」的签名：`activeQueueEnsure()` 在签名变化时重算重要度条目，`activeQueueReseed()` 可随时重算，两者都**保留用户手动条目**（`user` / `wrong`）。不再按入度预置 foundation，也不再读候选分数。评分后保留重点身份，用户自选的「加入重点 / 移出重点」写同一份本地状态。
- **`prioritizeActive(deck, activeIds, start)`**：在 `surfaceDue()` / `reorderQueue()` 之后压实 `athena_active_queue_v1` 的优先级，重排后 `saveSession()` 落盘。
- **只落本地**，不进 `DB.cards` / 云同步载荷 / FSRS 输入；不影响卡片数量、`F()` 签名、校验基线。

## 3. 会话编排（学习队列顺序）

偏好键 `queueOrder`（`DB.settings`，白名单净化，非法值回退 `'review'`）：

- `'review'` 先复习（默认）/ `'new'` 先新学；只影响队列拼装与到期卡插队时机，**不改 FSRS 调度**。
- 队列按两个会话切段：**复习会话** = 到期复习（`state=review`）+ 重学步进（`relearning`）；**新学会话** = 未学新卡（`new`）+ 学习步进（`learning`）。`buildSession` 拼 `segNew` / `segReview`。
- **唯一例外是分钟级步进卡**：`learning` / `relearning` 受短时记忆步进窗口约束，两种顺序下都在下一次选题时优先（`queueSurfacesNow` 短路）。
- `surfaceDue`：把晚于活动会话的到期卡**先移出 head** 再经 `queueMergeDeferred` 插回待学区同会话组最前（必须移出再插回，否则它停在 `max(pos,frontier)` 之前永远轮不到）。末尾 `scheduleStepRefresh(now)` 按最近一张未到点步进卡设一次性定时器（≤15 分钟、单例、每次渲染重设），仅空队列到点自动刷新。当前题面、研读和待评分状态不受定时器影响。同日刷新通过本地会话字段 `presentedId` 恢复当前题号，重新遮答。
- `reorderQueue()` **只重排未学队列**（head 与 `pos` 原地保留）；`rebuildQueue()` 才重建归零。
- 队首区 `front` 由 `queueSortFront` 排序：**步进卡整组排在到期复习卡之前**（组内各自按 due 升序），避免刚点过「忘记」的学习卡排到逾期数天的复习卡之后。
- 纯函数在 `src/browse.mjs` 的 `BEGIN/END TESTABLE queue order helpers` 标记块；偏好净化在 `src/store.mjs`；回归锁 `tests/queue-order.test.mjs`。

## 4. 交错打散

- `src/interleave.mjs` 的 `interleaveRelated` / `interleaveByIds`：交错**按「易混对」聚类，不做全随机打散**。依据 B2（交错只对相似且易混、需要辨别的类别有效；词表材料块状反而更好）。
- **交错算法不变**：中央词表的辨析标签（同类 / 对比，见 [`docs/RELATIONS.md`](RELATIONS.md)）→ 并查集聚类（同类边要求两端类型相同，只删边不加边）→ 大簇按 6 切段（`MAX_CLUSTER=6`）→ 分组键 `章节 | 类型 | 模板前缀` 轮转 → 前置拓扑再排一次。
- `shuffleArr` 会在交错内部二次洗牌，因此前置拓扑要在 `interleaveByIds` 之后再排一次（见 §5）。
- `cueLeak(front, back)` 是 `src/interleave.mjs` 的静态护栏，检查正面是否抄了背面结论；护栏在 `tests/interleave.test.mjs`。

## 5. 前置拓扑

数三从函数、极限到求导，韩语从元辅音、拼读到句法。`courseOrder` 在每日截断前和统一选题时按入门路线逐个取目标及批内必要前置，保留前置间的拓扑顺序。续读和明确选择的目标优先，自动重要度留给其余候选。路线仅表达偏好，不写入关系图，不改变到期时间。

新学卡推送时按 `REL` 里 `tag === '前置'` 的关系做**稳定拓扑分层**：

- 只保留「本批内 + 未学」的前置边；迭代 Tarjan 收缩强连通分量（互标前置收成同一层，环内边是唯一允许违反的边）。
- 层号 = `1 + max(跨分量前置层号)`，输出按 `(层, 输入序)` 排（同层保持 `shuffle` / `interleave` 的输入顺序）。
- `buildSession` 接两次：截断前（`shuffle` 之后）先排，在每日额度内优先续接已研读卡，其余名额取未读卡的拓扑前缀，不改变 `dailyNew` 数量语义；`interleaveByIds` 之后再排一次定最终顺序。
- 无前置边时原样返回（语言 / 技能等学科逐字不变）；`surfaceDue` / `reorderQueue` 不接前置（只改「推送新卡」这一出口）。
- 纯函数 `prereqRelOf` / `prereqOf` / `prereqOrder` 在 `BEGIN/END TESTABLE prereq helpers` 块，测试 `tests/queue-prereq.test.mjs`。
- **`前置` 只标真正的先修关系**；互标成环时环内顺序由当日洗牌决定（任何拓扑序无解），需改数据标注。

## 6. 状态边界（工程不变量）

以下本地状态**只落 localStorage**，不写 `DB.cards`、不进云同步载荷、不作为 FSRS 输入（PRINCIPLES.md §5）：

| 键 | 内容 | 权威文档 |
|---|---|---|
| `athena_active_queue_v1` | 重点队列 | 本文 §2 |
| `athena_wrong_cause_v1` | 错因记录 | [`QUESTION.md`](QUESTION.md) |
| `athena_view_state_v1` | L2 视图状态 | [`QUESTION.md`](QUESTION.md) |
| `athena_construct_v1` | 已研读卡兼容读取 | [`QUESTION.md`](QUESTION.md) |
| `athena_appearance_v1` | 外观偏好 | [`MODULES.md`](MODULES.md) |

L1 卡级 FSRS（`DB.cards`）独占时间轴；L2 只记 `{ lastAt, lastResult, streak }`，不跑 FSRS、不产生独立到期日。

## 最终出卡次序

只调整尚未作答的尾部。到期步进优先，其后遵循先复习或先新学设置。本批未接触新卡中，将重点卡与其严格前置按原顺序整体提前，再做拓扑排序。遇到已接触或批外卡停止追溯，普通关联不提权，已研读的前置视作接触过，记忆状态只由评分确定。研读记录按科目写入 athena_read_v1_ 前缀键。跨科计划只协调下一科，不绕过每日上限。用 tests/unified.test.mjs 比较五组重点卡扰动下的前置倒置和卡片守恒。

### 每日新卡额度

按当前学科当天首次评分数扣减。上限接受非负安全整数，零暂停自动引入新卡，到期复习和学习步进照常进行。重点只调整本批新卡顺序。跨日、额度变化或剩余新卡超额时重建队列。只有在正额度下主动选择「再来一批」才额外放行该批，刷新后仅在当天且额度未变时保留。
