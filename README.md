# Athena

**综合自我提升平台**：记忆内核 + 行动系统。用 FSRS-6 把知识记牢，用习惯树 / 专注链 / WOOP 把日子过稳。

- **记忆内核**：FSRS-6 调度、交错练习、错题本、28 学科知识卡（考研 / 公考 / 技能 / 语言 / 通识）
- **行动系统**：习惯树（RSIP）· 专注链（CTDP）· WOOP 计划 · 里程碑成就
- **知识库**：原理页五分类可检索，条目标注研究者 / 年份 / 证据等级 🟢🟡⚠️
- **多端**：PWA 离线可用 + GitHub 云同步

## 使用

- **网页 / PWA**：双击 `index.html`，或用 `serve.ps1` 起本地服务器；部署到 HTTPS 静态托管后可「添加到主屏幕」离线使用。
- **多端同步**：设置页配置 GitHub 私仓 Token 后，手机 / 电脑之间合并学习与行动数据（本地优先，断网可用；单向覆盖前先归档，合并边界见下方架构说明）。

## 功能一览

| 模块 | 做什么 |
|---|---|
| **知识卡** | FSRS-6 间隔重复；交错辨析；掌握度与考试日预期；每日新卡上限 / 初学者路径 |
| **错题本** | 真题错题按记忆重现；手动录入错题可关联知识点并联动降级（例题来源不再联动知识点掌握度）；键盘刷卡与回看 |
| **习惯树** | 层级习惯 + 每日检查 / 今日结算；容忍天数与标签组；SVG 思维导图 |
| **专注链** | 任务单元计时；编制树番号（# ● ▲ ◆）；判例与侦查转正；主链 |
| **计划** | WOOP 四步；如果-那么执行意图；环境审计 |
| **里程碑** | 叙事向成就（无积分 / 排行 / 连击惩罚）；主页最多露出 1 条 |
| **原理** | 学习科学 / 习惯 / 动机 / 注意 / 情绪…可检索知识库 |
| **完整备份** | 学习、行动、偏好与会话统一导出；恢复前预览，完成后核对，保留恢复前副本 |
| **统计** | 掌握度趋势、热力图、学习报告、未来负载预测 |

## 技术栈

- 纯静态前端：`index.html` + `style.css` + `app.js` + `sw.js`，零 npm 依赖
- 公式渲染：KaTeX（本地 `katex/`）
- 记忆算法：FSRS-6（官方 21 参数默认权重）
- 内容：`content/` 按学科维护知识、真题和原理的 JSON；构建生成离线可用的数据脚本。行动数据键与学习库隔离。

## 开发与校验

> AI 协作入口见 [`AGENTS.md`](AGENTS.md)（命令速查、禁区、文档地图）；架构 / 数据结构 / 工作流见 [`docs/`](docs/)。

`app.js` 由 `src/` 拼接生成（需 Node ≥ 18，零 npm 依赖）。推荐用 npm 脚本（`package.json` 仅作任务入口，无需 `npm install`）：

```bash
npm run build         # 生成离线内容和 app.js
npm run preview       # 构建并启动本机预览与内容编辑服务
npm test              # 单元测试（FSRS 对拍 / 交错 / 调度状态机 / 错题调度 / 云同步 / 负载预测）
npm run check         # 数据完整性 + 版本一致性 + CHANGELOG/app.js 同步校验
npm run check:render  # 渲染不变量（需 Chrome/Edge）
```

等价的底层命令与工具说明见 `tools/README.md`。推送/PR 时 GitHub Actions 会自动跑构建同步校验、测试与各道闸门（`.github/workflows/ci.yml`）。

## 版本

当前 **v2.8.1**。完整变更见 [`CHANGELOG.md`](CHANGELOG.md)。

[打开 Athena](https://jadelin628-max.github.io/Athena/) 即可使用 Linear 风格界面；旧测试网址与已安装主屏幕应用仍可使用，学习数据继续保留。本机内容编辑器需要在项目所在电脑启动，不能直接在静态网站上修改仓库内容。

## 许可证

应用代码采用 [MIT](LICENSE)。典籍、诗词和部分韩语词汇包含不同来源的内容，分别适用 MIT、CC BY-SA 4.0 或 CC BY-SA 3.0；来源、修改和具体许可见[内容许可说明](content/licenses/README.md)。

## 本机内容编辑

在项目所在电脑运行 `npm run preview`，打开终端显示的本机地址，然后从「设置 → 数据与同步 → 本机内容编辑器」进入；也可以单独运行 `npm run content:editor`，使用终端给出的地址。编辑器支持查找、新增或编辑知识卡和题库真题，并预览公式。服务只在启动它的电脑上可用；关闭终端后会停止。保存后的构建与检查步骤见[内容维护说明](docs/DATA_SCHEMA.md#内容维护与生成)。

## 课程试题授权

题库中标有 MIT OpenCourseWare 的条目来自 [18.05 概率与统计](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/)、[6.006 算法](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/)、[14.01SC 微观经济学](https://ocw.mit.edu/courses/14-01sc-principles-of-microeconomics-fall-2011/)、[15.501 会计](https://ocw.mit.edu/courses/15-501-introduction-to-financial-and-managerial-accounting-spring-2004/) 与 [9.00SC 心理学](https://ocw.mit.edu/courses/9-00sc-introduction-to-psychology-fall-2011/)。作者、试卷和题号见每题出处。Athena 做了中文节译、题型转换、必要条件补录及解析重写。相关改编内容按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 共享，须署名、仅限非商业使用并以相同方式共享，不随程序代码许可重新授权。MIT 未对改编内容作背书。
