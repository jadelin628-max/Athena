# Athena

[打开 Athena](https://jadelin628-max.github.io/Athena/) · [当前版本](package.json) · [更新记录](CHANGELOG.md)

Athena 是本地优先的学习应用。首次联网打开并完成缓存后可以离线使用，也可以添加到主屏幕。

## 从一门课开始

1. 选科后查看学科向导，确认基础和目标。初次接触时先研读，尝试用自己的话解释，再合上材料独立回想。
2. 复习时先作答，再翻面核对，按实际提取情况评分。用笔记记录自己的解释和疑问，用知识网络回查依赖。
3. 用题库和自测检查能否独立应用。错题单独复习，手动错题评为「不会」或「思路错」时可以勾选临时补卡。错题评分不会改动关联知识卡的记忆状态。当天已复习的卡会跳过，补卡评分后移出临时队列。

统计可查看学习记录。行动模块单独管理专注与习惯。具体操作见各页面的问号帮助。

## 保留学习记录

学习数据保存在当前浏览器。清除站点数据、换设备或换浏览器前先导出备份。可以选择通过 GitHub 私有仓库同步。覆盖数据前先核对方向并保留可恢复的副本。

## 本机运行与协作

使用 Node.js 22 或更高版本，在仓库根目录运行 `npm run preview`，打开终端显示的本机地址。无需安装 npm 依赖。维护项目从[协作入口](AGENTS.md)开始。

## 许可证

应用代码采用 [MIT](LICENSE)。典籍、诗词和部分韩语词汇包含不同来源的内容，分别适用 MIT、CC BY-SA 4.0 或 CC BY-SA 3.0。来源、修改和具体许可见[内容许可说明](content/licenses/README.md)。

## 本机内容编辑

在项目所在电脑运行 `npm run preview`，打开终端显示的本机地址，然后从「设置 → 数据与同步 → 本机内容编辑器」进入。也可以单独运行 `npm run content:editor`，使用终端给出的地址。编辑器支持查找、新增或编辑知识卡和题库真题，并预览公式。服务只在启动它的电脑上可用。关闭终端后会停止。保存后的构建与检查步骤见[内容维护说明](docs/ENGINEERING.md)。

## 课程试题授权

题库中标有 MIT OpenCourseWare 的条目来自 [18.05 概率与统计](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/)、[6.006 算法](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/)、[14.01SC 微观经济学](https://ocw.mit.edu/courses/14-01sc-principles-of-microeconomics-fall-2011/)、[15.501 会计](https://ocw.mit.edu/courses/15-501-introduction-to-financial-and-managerial-accounting-spring-2004/) 与 [9.00SC 心理学](https://ocw.mit.edu/courses/9-00sc-introduction-to-psychology-fall-2011/)。作者、试卷和题号见每题出处。Athena 做了中文节译、题型转换、必要条件补录及解析重写。相关改编内容按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 共享，须署名、仅限非商业使用并以相同方式共享，不随程序代码许可重新授权。MIT 未对改编内容作背书。
