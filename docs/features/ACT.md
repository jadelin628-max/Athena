# 行动模块维护

行动与学习库分开存储。习惯结算、专注记录和里程碑不参与知识卡调度。

| 模块 | 修改入口 | 重点边界 |
|---|---|---|
| WOOP 计划 | [act.mjs](../../src/act.mjs) | 愿望、结果、障碍和行动计划。检查外部情境与具体动作能否对应。 |
| 习惯树 | [habit.mjs](../../src/habit.mjs) | 层级和标签组、每日检查、容忍天数与结算。移动节点不能引入环。 |
| 专注链 | [focus.mjs](../../src/focus.mjs) | 任务计时、计划、编制、判例与转正。核对截止和中断后的归属及恢复。 |
| 里程碑 | [mile.mjs](../../src/mile.mjs) | 记录过程反馈，保留用户笔记，合并时避免重复。 |

行动侧的同步与设备备份见[数据边界](../DATA_SCHEMA.md)。修改后可先跑 `node --test tests/act.test.mjs tests/habit.test.mjs tests/focus.test.mjs tests/mile.test.mjs tests/act-settings.test.mjs`，再按[工程指南](../ENGINEERING.md)验收。社区方法的产品实现不能当作同行评议研究证据。
