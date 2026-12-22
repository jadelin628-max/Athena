# 典籍、诗词与韩语词汇的来源和许可

代码与各批内容可能适用不同许可。以下说明适用于本仓库新收录的原文及其整理；原有其他内容的许可不由本说明改变。

## chinese-poetry

四书、《诗经》和部分古诗词使用 [chinese-poetry/chinese-poetry 固定版本](https://github.com/chinese-poetry/chinese-poetry/tree/b8594f81a89752241442f2ce267d6f66f96704ee)的文本。该仓库许可证为 MIT，版权声明及许可原文见 [chinese-poetry-MIT.txt](chinese-poetry-MIT.txt)。各文件路径、来源摘要和具体诗词的对应关系见 [classics-sources.json](../classics-sources.json) 的 `chinesePoetry` 与 `poems`。

处理方式：保留来源文字及标点；按篇、章或原来源的段落拆卡，不把原有节选的学习成绩直接套到整篇卡上。《中庸》章界另外参考同一文本的分章版本核对；《大学》采用古本顺序。《诗经》收录传世的 305 首有辞作品，六篇笙诗有目无辞，未自行补造正文。

## 中文维基文库

《周易》《尚书》《礼记》《春秋经》《左传》，朱熹《格物补传》，以及《木兰诗》《明日歌》的指定版本来自中文维基文库，鸣谢各页面及其历史中的贡献者。页面固定版本、转引页、对应卡片范围和处理后的文字校验值见 [classics-sources.json](../classics-sources.json) 的 `pages`、`transclusions`、`supplements` 和 `poems`；每条记录的链接可进入该页面版本及其历史。《格物补传》是朱熹对佚文的补写，与《大学》古本分开标注。

这些整理过的维基文库文本按 [知识共享署名—相同方式共享 4.0 国际许可协议（CC BY-SA 4.0）](https://creativecommons.org/licenses/by-sa/4.0/)提供；古代原作本身的公有领域状态不因本说明改变。处理包括去除网页导航、注释和其他版本，保留选定传本，按章节拆分；部分网页原文没有自然段标记，长段暂按句末分组，须继续逐篇核对。春秋经文按《左传》经传对照本中的 242 年经文另列，因此与《左传》所含经文有意重复。

本整理不等同于经专家逐字校勘的权威版本。传本、标点和分段存在异文；阅读、背诵或学术引用时请结合页面版本和可靠注疏核对。维基文库的原文页面可能另有特别注明的来源与条件，复用时应一并检查。

已有诗词逐首对照的参考材料、异文及作者归属争议记在 `verifiedExistingPoems`；这些记录表示与参考版本比对，不宣称原有卡片是从该版本导入。《七步诗》现有卡为四句传本，和《世说新语》中的六句传本分开辨认。

`verifiedExistingClassics` 记录已核对的旧典籍卡与其同章版本：原有《中庸》第二十二章是完整章节，恢复旧卡并归档同章重复卡以保留学习记录。

`structuralRepairs` 保存网页控制标记及《周易》引导语卡片与正文卡的对应关系：非正文卡被归档，引导语并入后续正文卡，原卡记录仍可保留。`sourceCorrections` 对已按其他版本核对的个别引号调整记录参考来源；所选底本字词仍保持原样。

`longPassageRepairs` 记录《礼记》中长段按人物问答及通行《中庸》章次拆分后的新旧卡片对应关系。新段落保留原字词顺序，必要时调整跨段引号；旧卡归档但不删除已有记录，新卡独立学习。

`excerptReplacements` 将其余归档选段对应到现行原文卡，并标明部分异文和旧卡所附的解释文字；记录不会将原选段的评分自动转给新卡。

《孟子》的章界参考中文维基文库十四篇固定页面，正文仍使用 chinese-poetry 所选底本；页面、章界、卡片范围、文字摘要及异文脚注移除记录分别见 `mengziChapterReferences` 和 `sourceCorrections`。部分字句存在传本差异，自动对齐和抽样不能替代逐章校勘。

`automaticPoemComparisons` 记录旧诗与 chinese-poetry 固定提交的自动对照：文件路径、摘要及从零开始计数的条目位置可供复查；比较时繁转简并忽略标点与空白。相同的汉字序列不代表标点、版本、署名或篇次均已人工校勘。`poemTitleClarifications` 记录组诗篇次和作者存疑的标示依据。

## 韩语词汇

部分词汇参考 **Open Yonsei Korean Vocabulary contributors, “Open Yonsei Korean Vocabulary dataset”, version 0.1.0**，固定版本见 [korean-sources.json](../korean-sources.json)。该资料按 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)发布；词语中文含义与韩国国立国语院《[韩国语基础词典](https://krdict.korean.go.kr/)》固定镜像的对应词形、中文释义进行匹配。原词典网站资料一般采用 [CC BY-SA 2.0 韩国版](https://creativecommons.org/licenses/by-sa/2.0/kr/)，以该词典的[版权政策](https://krdict.korean.go.kr/kor/openApi/openApiRegister)及具体条目为准。

本项目按词形、候选释义、来源置信状态筛选，排除多种中文释义串、未匹配与缺失数据，重新组织为问答卡，不收录来源教材课文或例题；筛选后的资料按 CC BY-SA 3.0 提供。来源词条、词典记录校验值及修改范围记录在 [korean-sources.json](../korean-sources.json)。这是自动比对后的筛选，并非每个词义都经过独立人工审定，也不代表官方对本应用背书。

`grammarAdditions` 列出中高级语法卡参考的国立国语院词典条目。中文说明与韩语例句由本项目撰写；词典用于核对用法，不表示国立国语院认可本应用。

## 后续维护

修改已收录的原文或词义时，先对照对应固定版本及许可，再同步更新来源清单中的校验值；四书和《诗经》的整部校验值还须同步更新 [原典测试](../../tests/classics-content.test.mjs)。校验值只能发现变动，重算校验值本身不能证明修改正确。

四书五经的学习文本使用 OpenCC t2s 转为简体。原版页名与版本链接保留，来源清单中 sourceTextSha256 记录转换前的正文摘要，textSha256 对应当前简体文本。转换前的原文可按 simplification.sourceCommit 复查。乾卦、地名及部分古字保留原字形。自动转换不能替代对古字、异文和专名的校订。longPassageRepairs 同时记录《左传》的事件分节。
