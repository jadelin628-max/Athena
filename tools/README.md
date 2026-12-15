# tools/ —— 工程校验工具

零 npm 依赖（Node ≥18；渲染校验需本机装有 Chrome 或 Edge）。

| 脚本 | 作用 | 命令 |
|---|---|---|
| `check_pilot_ui.mjs` | 综合界面流程：自由回忆 / 错题两阶段 / 建构 / 队列与外观（Node ≥22） | `npm run check-pilot-ui` |
| `check_backup_ui.mjs` | 备份 / 恢复真实界面：预览、取消、核对、旧格式、失败与中断回退（独立临时浏览器，Node ≥22） | `npm run check:backup` |
| `check_quiz_ui.mjs` | 自测真实操作：首答 / 回炉 / 提前结束 / 刷新恢复 / 手机布局（Node ≥22；独立临时浏览器） | `npm run check:quiz` |
| `verify-refs.mjs` | 现行文档本地 Markdown 链接检查 | `npm run verify-refs` |
| `check_data.mjs` | 数据完整性 & 内容不变量（结构 + 正文泄漏内部编号 + `**`/`$` 未闭合） | `node tools/check_data.mjs` |
| `check_render.mjs` | 渲染不变量：headless Chrome 跑真实 `renderTex`+KaTeX，断言 0 katex-error / 0 字面 `**` / 0 残留 LaTeX 命令 | `node tools/check_render.mjs` |
| `check_version.mjs` | 版本标记一致性七处（app.js VERSION+CHANGELOG / sw.js / index.html ?v= / package.json / tauri.conf.json / dist/app.js） | `node tools/check_version.mjs` |
| `build.mjs` | 零依赖构建：按固定顺序拼接 `src/*.mjs` → 根目录 `app.js`；`--check` 只校验同步、不写盘 | `node tools/build.mjs` / `npm run build:check` |
| `check_home_ui.mjs` | 首页任务直达、跨科切换、错题完成提示与移动端布局的浏览器检查 | `npm run check:home` |
| `check_home_ui.mjs --linear` / `check_experience_ui.mjs --linear` / `check_wrong_flow_ui.mjs --linear` | 实验外观的双主题、屏幕适配、离线加载与真实操作 | `npm run check:linear` |
| `check_experience_ui.mjs` | 独立浏览器实际点击主要学习与行动流程，检查手机布局和控件遮挡 | `npm run check:experience` |
| `check_wrong_flow_ui.mjs` | 真题进入错题后的自测、回炉、补卡及重做检查 | `npm run check:wrong-flow` |
| `check_content_editor_ui.mjs` | 使用隔离副本检查卡片和真题编辑、公式预览及移动端布局 | `npm run check:editor` |
| `content-editor.mjs` | 本机知识卡与题库表格编辑、公式预览，保存前备份并检查并发更改 | `npm run content:editor` |
| `preview.mjs` | 仅本机访问的应用预览，并启动或复用内容编辑服务 | `npm run preview` |
| `build-content.mjs` | JSON 内容源生成浏览器离线脚本，`--check` 核对是否同步 | `node tools/build-content.mjs` |
| `build-tauri.mjs` | 把运行时文件同步到 `dist/`，供 Tauri 桌面版打包（`npm run build` 已串接） | `node tools/build-tauri.mjs` |
| `changelog.mjs` | 由 `src/app.mjs` 的 `CHANGELOG` 数组生成根目录 `CHANGELOG.md`；`--check` 校验一致性 | `node tools/changelog.mjs` |
| `athena-cli.mjs` | 终端数据编辑 CLI（阶段 A：Git 即数据库） | `node tools/athena-cli.mjs` |
| `audit-network.mjs` | 知识网络覆盖审查：从「前置」根出发看能否推导全科，输出连通分量、链覆盖、分章入口可达与缺口；`--json` 出机器可读报告 | `node tools/audit-network.mjs math3` |
| `refs-extract.mjs` / `refs-vision.py` | 参考资料取证流水线：扫描版 PDF → 可检索文本 + 质量报告 / 读图裁定裁片（离线取证用，不参与日常闸门） | 见各脚本头部注释 |

（历史一次性脚本 `check_math3.py` 已删除；`bank-cv.mjs` 与 `backup/scratch/bank-cv{,2,3}/` 的派生题生成器随 T201 删除派生路径一并停用，仅作历史留档。）

## 何时跑

- **改 `content/` 内容之后**：`npm run build` + `node tools/check_data.mjs` + `node tools/check_render.mjs`；生成的数据脚本不可手改。
- **改 `src/` 渲染逻辑之后**：先运行 `npm run build`，再运行 `node tools/check_render.mjs`
- **升版本号之后**：`node tools/check_version.mjs`

三者全绿才算改完。

## 原理（为什么要"不变量"而非"枚举规则"）

- `check_data.mjs` 的**结构检查**（重复 id / 关系断裂 / 缺元数据 / 非法 cat）是**通用不变量**，不依赖"犯过哪种错"。
- `check_render.mjs` 直接跑**生产渲染管线**，断言"渲染后无 katex-error、散文里无残留 `\xxx` 命令、无字面 `**`"。这是**可提取性不变量**：将来内容出现任何新写法，只要破坏渲染就报错，**无需预先想到具体错误**。
- 注意：KaTeX 渲染的 DOM 里，`.katex-mathml` 的 `<annotation>` 本就含原始 TeX 源码，所以不能简单用 `textContent` 判残留——脚本只检查**散文文本节点**（排除 `.katex` 子树）。

## 备份归档

数据文件的历史备份统一放 `../backup/`，不再散落在 `data/` 里。
