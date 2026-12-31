# 数据与恢复

## 内容与身份

知识卡在 `content/subjects/` 中保存。`F(id, cat, title, front, back)` 的五个参数依次为稳定标识、分类、标题、正面和背面。`ctype`、`archived` 等为附加信息。题库在 `content/banks/`，跨科引用带科目标识。构建入口见[工程指南](ENGINEERING.md)。

修改标识前查全题目引用、关系、用户覆盖、笔记和复习状态。迁移要兼容旧备份并验证重复导入。不能仅凭标题相似合并记录。

## 存储边界

- 每科的 `_formula_srs_v1` 保存长期状态，`_formula_session_v2` 保存本机会话。检查键名时包含科目前缀。
- `athena_repair_v1_`、`athena_read_v1_` 和 `athena_active_queue_v1` 分别用于本地临时补卡、研读和当前队列。进入队列或浏览材料不写评分，也不把这些队列当作云端学习进度。
- 错题与知识卡独立调度。兼容旧字段，保留已发生的复习历史。[行动数据](features/ACT.md)独立存储和同步。

## 双向合并

| 段 | 合并规则 |
|---|---|
| `cards` / `wrongs` | 并集。同卡调度按 `stateUpdatedAt` 与 `lastR` 中较新者选边，知识卡与错题笔记按 `noteUpd` 独立选边，同时间戳保留本地非空笔记或另一侧非空笔记 |
| `custom` / `cardOverrides` / `customRel` / `bankNotes` | 并集。带更新时间的同一条目取较新版本，无时间标记时本地优先 |
| `log.daily` / `log.studyTime` | 新增数据按设备增量去重后求和。旧数据以保守基线合并 |
| `log.counts` / `log.detail` | 新增数据逐日逐字段或逐卡按设备增量求和。旧数据以保守基线合并 |
| `log.checkins` | 取「或」 |
| `log.mastery` / `log.metrics` | 取当日 `studyTime` 较长一侧的快照 |
| `log.newIntro.ids` | 并集（本地在前） |
| `log.revlogs` / `revlogUndos` | 按 `t\|cid\|r` 合并撤销标记并剔除对应日志。其余日志去重、按时间排序、超 4 万裁最旧 |
| `log.quiz` | 按 `String(t)` 去重并集（本地在前 → 同 `t` 以本地记录为准）、`t` 升序、超 200 留最新 |
| `settings` | 本地优先（正在使用的设备）。`updatedAt` / `schemaVersion` 取大 |

- 同步时比较合并后的内容。错题、自定义内容、覆盖、关联和题库笔记的删除有时间标记，旧快照不会重新引入已删除项。
- 单向完全上传/下载先归档被覆盖的一侧。归档失败则该项停止，下载时本机发生修改也停止。失败结果逐项报告，不能把一次操作视作跨学科原子事务。
