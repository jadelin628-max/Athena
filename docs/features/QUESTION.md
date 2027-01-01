# 提问与研读的代码入口

| 状态 | 入口 | 维护边界 |
|---|---|---|
| 题面 | [question.mjs](../../src/question.mjs) 的 `buildQuestion()` | 所有知识卡统一返回 `front` 和 `back`。视图信号和错因不改题面。 |
| 首次研读 | [unified.mjs](../../src/unified.mjs) 的 `introduceCard()`、`readingSteps()` | 新卡可直接回想或展开全文。推演与迁移按需展开，保留推演结论，迁移答案单独折叠。正文被用户改写后不套原引导。 |
| 核对与评分 | [browse.mjs](../../src/browse.mjs) 的 `revealCurrent()`、`doRate()` | 遮答时隐藏笔记与关联资料。研读期间不允许评分。独立回想后一次核对完整答案，再四档自评。 |
| 撤销 | `undoLastRating()`、[同步合并](../DATA_SCHEMA.md) | 恢复评分前状态与计数，撤销相应日志，保留评分后新增或清空的笔记及其时间戳。 |

研读标记按科目保存在本机。旧建构记录可供恢复已读状态。首评分组与延迟表现见 [outcomes.mjs](../../src/outcomes.mjs)，分组由用户自选，不能据此认定研读有因果效果。
