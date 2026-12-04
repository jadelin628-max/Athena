/*
 * 考研英语（一）· 非词汇知识点数据库
 * 覆盖：语法 / 常用短语搭配 / 作文句式 / 作文模板 / 各题型答题技巧
 * 说明：不收录单词表；作文模板给骨架与可替换句，不提供“万能整篇”范文。
 * 结构与其他学科一致：id / cat / title / front / back + META / REL / PITFALL / MNEM
 */
window.SUBJECTS = window.SUBJECTS || {};
window.SUBJECTS.en = (function () {
  'use strict';
  const R = String.raw;

  const CATS = {
    grammar: '语法',
    phrase: '常用短语搭配',
    sentence: '作文句式',
    template: '作文模板',
    skill: '各题型答题技巧'
  };

  const F = (id, cat, title, front, back) => ({ id, cat, title, front, back });

  const DATA = [
    // ==================== 语法 ====================
    F('eg01', 'grammar', '五个基本句型与句子成分',
      R`英语的五个基本句型是什么？划分句子成分的入手点在哪里？`,
      R`**五个基本句型**：主谓（SV）、主谓宾（SVO）、主系表（SVP）、主谓双宾（SVOO）、主谓宾补（SVOC）。
入手点：先找谓语动词，再向前找主语；动词后按“及物/不及物、能否带双宾、是否需要补语”确定宾语、表语或补语。定语修饰名词，状语修饰动词、形容词或整句。`),
    F('eg02', 'grammar', '谓语与非谓语的分界',
      R`一个句子里如何判断哪个动词是谓语？其余动词怎么处理？`,
      R`**看连词与从句引导词**：一个简单句只能有一个谓语动词。出现第二个动词时，必须满足其一：
- 有并列连词（and/but/or）或从属连词、关系词，构成并列句或从句；
- 变为非谓语（to do / doing / done）；
- 用于“谓语动词 + 宾语 + 补语”结构时，补语位置可用非谓语。
考场上先划出所有动词，再找连接词，主干自然显现。`),
    F('eg03', 'grammar', '一般过去时与现在完成时',
      R`一般过去时与现在完成时的核心区别是什么？`,
      R`**一般过去**：过去某一时点发生，与现在没有直接联系，常带 yesterday、last year、in 2019 等明确过去时间。
**现在完成**：过去动作对现在造成影响，或从过去持续到现在，常带 already、yet、just、ever、never、since、for、so far、recently。
判断口诀：有明确过去时间点用一般过去；强调“现在的结果或持续”用现在完成。`),
    F('eg04', 'grammar', '过去完成时',
      R`过去完成时表示什么？有哪些常见触发结构？`,
      R`**过去的过去**：在过去某一时点或动作之前已经完成。
常见触发：by the time + 一般过去时；before/after 引导的时间状语；hardly...when、no sooner...than（主句用过去完成）；said、thought、knew 等过去时动词后的宾语从句表示更早动作。`),
    F('eg05', 'grammar', '将来时的替代表达',
      R`除 will 外，英语还有哪些将来表达？各自侧重什么？`,
      R`- be going to do：已有计划，或眼下有明显迹象；
- be to do：按安排、规定、义务应当做；
- be about to do：即将发生，通常不接具体时间状语；
- 一般现在时：时刻表、日程表等既定安排；
- 现在进行时：已安排好的近期将来。`),
    F('eg06', 'grammar', '被动语态',
      R`被动语态如何构成？什么情况下优先用被动？`,
      R`**构成**：be + 过去分词，时态体现在 be 上；情态动词后用 be + done；完成式用 have been done。
优先被动：执行者未知或不重要、强调受事、正式客观文体、避免频繁更换主语。翻译时汉语常转成主动句或无主句。`),
    F('eg07', 'grammar', '虚拟语气：if 条件句',
      R`if 虚拟条件句的三种时间形式分别是什么？`,
      R`- 与现在相反：if + 一般过去时（be 用 were），主句 would/could/might + 动词原形；
- 与过去相反：if + had done，主句 would/could/might have done；
- 与将来相反：if + were to do / should do / 一般过去时，主句 would/could/might + 动词原形。
省略 if 时，had、should、were 提到主语前构成倒装。`),
    F('eg08', 'grammar', '虚拟语气：名词性从句',
      R`哪些动词或形容词后的名词性从句要用（should）do？`,
      R`**一坚持**：insist；**二命令**：order、command；**三建议**：suggest、advise、propose、recommend；**四要求**：demand、require、request、ask、desire。
形容词：It is important/necessary/essential/vital/imperative that...。
以上从句用 (should) + 动词原形，should 可省略；suggest 表“暗示”、insist 表“坚持说”时用陈述语气。`),
    F('eg09', 'grammar', 'wish、would rather 与 as if',
      R`wish、would rather、as if 后的从句时态如何退一步？`,
      R`与现在相反：过去式（be 用 were）；
与过去相反：had done；
与将来相反：would/could/might + 动词原形。
would rather + 从句同样退一步；as if/as though 的时态选择与 wish 一致。`),
    F('eg10', 'grammar', '定语从句：关系词选择',
      R`定语从句的关系代词与关系副词如何选择？`,
      R`**看先行词在从句中作什么成分**：
- 作主语或宾语：who、whom、which、that；作定语：whose；
- 作状语：when（时间）、where（地点）、why（原因），都可换成“介词 + which”。
介词提前时只能用 whom/which；that 不能紧跟介词。`),
    F('eg11', 'grammar', '限制性与非限制性定语从句',
      R`限制性与非限制性定语从句有什么区别？`,
      R`**限制性**：紧跟先行词，不用逗号，不能省略，用来限定范围；that 可用。
**非限制性**：用逗号隔开，补充说明，去掉后主句仍成立；that 不可用；which 可指代整个主句，as 也可。`),
    F('eg12', 'grammar', 'as 引导的定语从句',
      R`as 引导定语从句有哪两种位置与含义？`,
      R`**限制性**：such...as、the same...as，表示“与……相同的”，as 在从句中作成分。
**非限制性**：as is known to all、as has been said、as often happens，位置可在句首、句中或句末，指代整个主句。`),
    F('eg13', 'grammar', '名词性从句',
      R`主语、宾语、表语、同位语从句的引导词如何选择？`,
      R`- that：无词义、不作成分，只起连接作用；
- whether/if：表示“是否”，if 只能引导宾语从句；
- 连接代词：what、who、which、whose、whatever 等，在从句中作成分；
- 连接副词：when、where、why、how。
所有名词性从句一律用陈述语序，不用疑问语序。`),
    F('eg14', 'grammar', '同位语从句与定语从句',
      R`同位语从句与定语从句如何区分？`,
      R`看 that 在从句中是否充当成分：
- 同位语从句解释 news、fact、idea、belief、evidence、hope 等抽象名词的**内容**，that 不作成分、通常不可省；
- 定语从句修饰先行词，that 作主语或宾语，可用 which/whom 替换。`),
    F('eg15', 'grammar', '状语从句的九种类型',
      R`状语从句有哪些类型？各举两个常用连接词。`,
      R`- 时间：when、while、as、before、after、until；
- 条件：if、unless、as long as、provided that；
- 原因：because、since、as、now that；
- 让步：although、though、even if、while；
- 结果：so...that、such...that；
- 目的：so that、in order that；
- 方式：as、as if；
- 比较：than、as...as；
- 地点：where、wherever。`),
    F('eg16', 'grammar', '主将从现',
      R`时间和条件状语从句中如何表达将来？`,
      R`**主将从现**：主句用一般将来时，从句用一般现在时表将来（when、if、unless、before、after、as soon as、until）。
从句若强调将来某时之前完成，用现在完成时：We will start when he has finished.`),
    F('eg17', 'grammar', '非谓语：to do / doing / done',
      R`非谓语三种形式 to do、doing、done 的核心含义如何区分？`,
      R`- to do：目的、将来、一次性具体动作；
- doing：主动、进行、习惯性；
- done：被动、完成。
作定语：the man standing there（主动、进行）；the letter written yesterday（被动、完成）；the next train to arrive（将来）。`),
    F('eg18', 'grammar', '非谓语的逻辑主语',
      R`非谓语作状语时逻辑主语如何确定？怎样避免悬垂修饰？`,
      R`非谓语的逻辑主语默认是**主句主语**。若不一致，改用独立主格（with + 名词 + 分词等）或状语从句。
避免悬垂：Walking down the street, I saw a tree. 正确；Walking down the street, the tree looked green. 错误，因为树不会走路。`),
    F('eg19', 'grammar', '独立主格',
      R`独立主格的结构与作用是什么？`,
      R`**结构**：名词或代词 + 分词、不定式、形容词、副词或介词短语；逻辑主语与主句不同。
**作用**：作状语，表时间、原因、条件、伴随。
例：Weather permitting, we will go out. / With the work done, he went home. / He sat there, eyes closed.`),
    F('eg20', 'grammar', '倒装结构',
      R`考研常考的倒装结构有哪些？`,
      R`- 否定词或半否定词置句首：never、hardly、seldom、little、not only、no sooner，部分倒装；
- only + 状语置句首：部分倒装；
- so/neither/nor 表示“也一样/也不”：部分倒装；
- 虚拟条件句省略 if：had、should、were 提前；
- here/there/out/in/away 等方位词置句首：完全倒装，谓语多为 be/come/go。`),
    F('eg21', 'grammar', '强调句',
      R`强调句 It is/was...that 如何判断与使用？`,
      R`**判断**：去掉 It is/was 和 that 后，剩余部分仍能组成完整句子，即为强调句。
可强调主语、宾语、状语；不能强调谓语，谓语用 do/does/did。
区分：定语从句中 that 作成分，去掉框架后句子不完整。`),
    F('eg22', 'grammar', '省略',
      R`状语从句与非谓语中的省略规则是什么？`,
      R`**状语从句**：主语与主句一致且含 be 时，可省略“主语 + be”：When (he was) asked, he kept silent. / If (it is) necessary, ...
**不定式**：保留 to，省略后面重复动词：You may go if you want to.
**并列结构**：重复的助动词、宾语、主语可省略。`),
    F('eg23', 'grammar', '主谓一致',
      R`主谓一致的三个高频难点是什么？`,
      R`- **就近原则**：not only...but also、either...or、neither...nor、there be；
- **就远原则**：as well as、together with、along with、rather than、except；
- **数量表达**：the number of + 复数用单数；a number of + 复数用复数；分数或百分数 + of + 不可数用单数；each、every 用单数。`),
    F('eg24', 'grammar', '平行结构',
      R`平行结构的要求与常见失配是什么？`,
      R`并列连词 and/or/but/not only...but also 连接的成分要在词性、形式、时态上一致。
常见失配：to do 与 doing 并列、名词与从句并列、主动与被动并列、比较对象不对等。
写作中平行结构是加分项：名词对名词、分词对分词、从句对从句。`),
    F('eg25', 'grammar', '比较结构的特殊含义',
      R`考研常考的比较结构有哪些特殊含义？`,
      R`- no more than = 仅仅，强调少；not more than = 至多；
- no less than = 多达；not less than = 不少于；
- not so much A as B = 与其说 A 不如说 B；
- the more..., the more... = 越……越……；
- A is to B what C is to D = A 之于 B 如同 C 之于 D。`),
    F('eg26', 'grammar', '代词替代：it / that / one / those',
      R`it、that、one、those 的替代区别是什么？`,
      R`- it：指同一事物；
- that：指同类不同物，常带后置定语，如 the climate of Beijing is colder than that of Shanghai；
- one：指同类可数单数，泛指；
- those：指同类复数。
阅读中代词指代题回到上文，找最近且单复数一致的先行词。`),
    F('eg27', 'grammar', '部分否定与否定转移',
      R`部分否定、全部否定与否定转移如何识别？`,
      R`- 部分否定：all、both、every、each + not，表示“并非都”；
- 全部否定：none、neither、nor、no，表示“都不”；
- 否定转移：I do not think he is right 意为“我认为他不对”；not...because 可表示“并非因为”。
翻译时先判断否定词实际修饰哪一部分。`),
    F('eg28', 'grammar', '长难句拆解四步',
      R`考场拆解长难句的四步是什么？`,
      R`1. 找谓语动词，确定主句；
2. 划出连词、关系词、引导词，切分从句；
3. 识别非谓语、插入语、同位语，先括起来；
4. 回到主干，按“谁做什么”翻译，再逐层补修饰。
口诀：先主干、后枝叶；先谓语、后非谓语。`),

    // ==================== 常用短语搭配 ====================
    F('ep01', 'phrase', '动词 + about / for',
      R`高频「动词 + about/for」搭配有哪些？`,
      R`- care about 关心；complain about 抱怨；concern about 担忧；
- account for 解释、占……比例；allow for 考虑到、留出；
- call for 要求、需要；provide for 供养、为……做准备；strive for 争取。`),
    F('ep02', 'phrase', '动词 + with',
      R`高频「动词 + with」搭配有哪些？`,
      R`- cope with 应对；comply with 遵守；interfere with 妨碍；
- associate with 与……联系；equip with 装备；charge with 指控；
- confront with 面对；coincide with 与……一致。`),
    F('ep03', 'phrase', '动词 + to',
      R`高频「动词 + to」搭配有哪些？`,
      R`- adapt to 适应；adhere to 坚持；attribute to 归因于；
- contribute to 促成、有助于；object to 反对；resort to 诉诸；
- subject to 使遭受、取决于；yield to 屈服。`),
    F('ep04', 'phrase', '动词 + of',
      R`高频「动词 + of」搭配有哪些？`,
      R`- accuse of 指控；approve of 赞成；convince of 使确信；
- deprive of 剥夺；dispose of 处理；inform of 通知；
- remind of 提醒；suspect of 怀疑。`),
    F('ep05', 'phrase', '动词 + in / on',
      R`高频「动词 + in/on」搭配有哪些？`,
      R`- persist in 坚持；result in 导致；specialize in 专攻；succeed in 成功；
- depend on 依赖；impose on 强加；insist on 坚持；rely on 依靠；comment on 评论。`),
    F('ep06', 'phrase', '形容词 + 介词',
      R`高频「形容词 + 介词」搭配有哪些？`,
      R`- be aware of 意识到；be capable of 能够；be consistent with 与……一致；
- be subject to 易受……影响；be immune to 不受……影响；be indifferent to 漠不关心；
- be responsible for 负责；be superior to 优于。`),
    F('ep07', 'phrase', '名词 + 介词',
      R`高频「名词 + 介词」搭配有哪些？`,
      R`- access to 接近、获得；approach to 方法；attitude to/towards 态度；
- capacity for 能力；concern about 担忧；evidence for 证据；
- solution to 解决方案；tendency to 倾向。`),
    F('ep08', 'phrase', '逻辑连接：转折与让步',
      R`表示转折、让步的逻辑连接词有哪些？`,
      R`转折：however、nevertheless、nonetheless、whereas、while、in contrast、on the contrary、by contrast。
让步：although、though、even if、despite、in spite of、admittedly、it is true that。
阅读中转折词后常是作者观点，完形中先判前后语义方向。`),
    F('ep09', 'phrase', '逻辑连接：因果与结果',
      R`表示因果与结果的逻辑连接词有哪些？`,
      R`原因：because、since、as、for、in that、now that。
结果：therefore、thus、hence、consequently、as a result、accordingly、in consequence。
导致：lead to、result in、give rise to、bring about、contribute to。`),
    F('ep10', 'phrase', '逻辑连接：递进、举例与总结',
      R`表示递进、举例、总结的连接词有哪些？`,
      R`递进：moreover、furthermore、in addition、besides、what is more。
举例：for instance、for example、such as、to illustrate。
总结：in conclusion、to sum up、overall、in short、on the whole。`),
    F('ep11', 'phrase', '学术写作：表明与显示',
      R`学术写作中表示「表明、显示、证明」的动词有哪些？`,
      R`- indicate、suggest、show、demonstrate、reveal、illustrate：表明、显示；
- imply：暗示；confirm、verify：证实；
- tend to、appear to、seem to：趋于、似乎。
写作中避免反复用 say，按证据强度从弱到强选用。`),
    F('ep12', 'phrase', '学术写作：动词 + 名词',
      R`学术写作中常见「动词 + 名词」搭配有哪些？`,
      R`- play a role in 起作用；make a contribution to 做贡献；
- have an impact on 影响；raise concerns about 引发担忧；
- draw a distinction between 区分；place emphasis on 强调；
- take measures to 采取措施；attach importance to 重视。`),
    F('ep13', 'phrase', '因果与影响表达',
      R`表达「导致、造成、受影响」的高级搭配有哪些？`,
      R`- give rise to 引起；be attributed to 归因于；stem from 源于；
- be subject to 受制于；be vulnerable to 易受……伤害；
- have a bearing on 与……有关；exert an influence on 施加影响。`),
    F('ep14', 'phrase', '观点与态度表达',
      R`表达「支持、反对、中立」的短语有哪些？`,
      R`- be in favor of 支持；advocate for 倡导；be opposed to 反对；object to 反对；
- take a neutral stance 保持中立；be skeptical of 怀疑；be indifferent to 漠不关心；
- be committed to 致力于；be reluctant to 不愿。`),
    F('ep15', 'phrase', '易混：account for / allow for / provide for',
      R`account for、allow for、provide for 有什么区别？`,
      R`- account for：解释、占……比例；
- allow for：考虑到、留出；
- provide for：供养、为……做准备。
另有 make for 有助于、go for 选择、stand for 代表。`),
    F('ep16', 'phrase', '易混：result in / result from',
      R`result in 与 result from 的方向如何区分？`,
      R`result in + 结果，意为“导致”；result from + 原因，意为“由……造成”。
同类：lead to、contribute to 后接结果；arise from、stem from 后接原因；be attributed to 后接原因。`),
    F('ep17', 'phrase', '易混：subject to / object to / be subjected to',
      R`subject to、object to、be subjected to 有什么区别？`,
      R`- be subject to：易受……影响、取决于，形容词短语；
- object to：反对，动词短语，to 是介词，后接名词或 doing；
- be subjected to：遭受，被动结构。
写作中 be subject to 常用来表达“受制于”。`),
    F('ep18', 'phrase', '时间、频率与程度短语',
      R`考研阅读中常见的时间、频率、程度短语有哪些？`,
      R`- in the long run 从长远看；in the short term 短期；over time 随着时间；
- at intervals 间歇；so far 迄今为止；in the meantime 与此同时；
- to a large extent 在很大程度上；by and large 总的来说；more often than not 往往。`),
    // ==================== 作文句式 ====================
    F('ew01', 'sentence', '开头：现象引入',
      R`引出社会现象或普遍话题的句式有哪些？`,
      R`- In recent years, ... has become a topic of widespread concern.
- There is a growing awareness that ...
- Few issues are more controversial than ...
用法：开头只负责引出话题，不急着表态；第一句点题，第二句缩小范围。`),
    F('ew02', 'sentence', '开头：观点引入',
      R`引出争议并表明立场的句式有哪些？`,
      R`- Views on ... vary from person to person.
- While some argue that ..., others hold the opposite view.
- As far as I am concerned, ...
用法：先摆双方，再亮立场；立场句放段末，后文按理由展开。`),
    F('ew03', 'sentence', '开头：名言与数据引入',
      R`用名言或数据开头的句式有哪些？`,
      R`- As the saying goes, "..."
- According to a recent survey, ...
- A striking statistic reveals that ...
用法：名言要贴题，不要硬套；数据不确定时用 roughly、nearly、about，避免编造精确数字。`),
    F('ew04', 'sentence', '描述图画',
      R`图画作文第一段如何描述图画？`,
      R`- As is vividly depicted in the picture, ...
- The drawing presents a sharp contrast between ... and ...
- What catches our attention is that ...
用法：一般现在时；先整体后细节，2 至 3 句足够，不逐笔描写。`),
    F('ew05', 'sentence', '描述图表趋势',
      R`图表作文如何描述上升、下降与占比？`,
      R`- The chart shows a marked upward/downward trend in ...
- ... rose steadily from ... to ...
- ... accounted for the largest share, at ...
补充：peak at 达到峰值；bottom out at 触底；remain stable at 稳定在。`),
    F('ew06', 'sentence', '描述对比',
      R`描述两个对象差异的句式有哪些？`,
      R`- A is ..., while B is ...
- Compared with ..., ... is more ...
- The gap between ... and ... has widened/narrowed.
注意：比较对象要平行，不能拿 A 的数量比 B 的价格。`),
    F('ew07', 'sentence', '原因分析',
      R`分析现象原因的句式有哪些？`,
      R`- Several factors contribute to this phenomenon.
- The primary reason lies in ...
- This can be attributed to ...
- ... is partly responsible for ...
用法：原因分个人、社会、制度三个层面，每点一句解释，不堆形容词。`),
    F('ew08', 'sentence', '影响分析',
      R`分析现象影响的句式有哪些？`,
      R`- This trend has a profound impact on ...
- It may give rise to ...
- The consequences can be both positive and negative.
用法：影响分积极与消极、短期与长期；每写一条影响，跟一句“对谁、通过什么机制”。`),
    F('ew09', 'sentence', '举例论证',
      R`举例论证的句式有哪些？`,
      R`- A case in point is ...
- Take ... as an example.
- This is well illustrated by ...
用法：例子一句话讲完，后面必须补一句回扣论点，避免“有例无证”。`),
    F('ew10', 'sentence', '让步与转折',
      R`让步转折的句式有哪些？`,
      R`- Admittedly, ...; however, ...
- While it is true that ..., it does not mean that ...
- Despite the benefits, ... should not be ignored.
用法：先承认对方合理处，再转折；让步句不超过一句，重点在转折后。`),
    F('ew11', 'sentence', '对比论证',
      R`对比论证的句式有哪些？`,
      R`- In contrast to ..., ...
- The advantages of ... outweigh its disadvantages.
- ... is not so much a ... as a ...
用法：对比要落在同一维度；避免绝对化，用 tend to、in most cases 留余地。`),
    F('ew12', 'sentence', '建议与措施',
      R`提出建议与措施的句式有哪些？`,
      R`- It is high time that we took effective measures to ...
- The government should strengthen ...
- Individuals are also advised to ...
注意：It is high time that 后接一般过去时；措施按政府、社会、个人分主体。`),
    F('ew13', 'sentence', '呼吁与结论',
      R`结尾呼吁与总结的句式有哪些？`,
      R`- Only in this way can we ...
- It is everyone's responsibility to ...
- There is no doubt that ...
用法：结论段回扣主题、重申立场，不引入新论点；Only 置句首时主句倒装。`),
    F('ew14', 'sentence', '强调句',
      R`写作中可用的强调句式有哪些？`,
      R`- It is ... that ...
- What matters most is ...
- Not until ... did ...
注意：强调句不能强调谓语；What 从句作主语视为单数；Not until 置句首时主句倒装。`),
    F('ew15', 'sentence', '倒装句',
      R`写作中可用的倒装句式有哪些？`,
      R`- Only when ... can we ...
- Not only ... but also ...
- So ... that ...
注意：Only + 状语置句首才倒装；Not only 置句首时前倒后不倒；So + 形容词置句首时主句倒装。`),
    F('ew16', 'sentence', '被动句',
      R`写作中可用的被动句式有哪些？`,
      R`- ... is widely regarded as ...
- Measures should be taken to ...
- It is generally acknowledged that ...
用法：被动让语气客观，适合背景句与措施句；一段中不要连续三句被动。`),
    F('ew17', 'sentence', '分词状语',
      R`写作中可用的分词状语有哪些？`,
      R`- Faced with ..., we should ...
- Considering ..., ...
- Given ..., ...
注意：分词逻辑主语必须与主句主语一致；否则改用状语从句或独立主格。`),
    F('ew18', 'sentence', 'with 复合结构',
      R`写作中 with 复合结构怎么用？`,
      R`- With the development of ..., ...
- With ... growing, ...
- With ... taken into account, ...
结构：with + 名词 + 分词、形容词、副词或介词短语，表伴随、原因或条件。`),
    F('ew19', 'sentence', '虚拟语气句式',
      R`写作中可用的虚拟语气句式有哪些？`,
      R`- If ... were ..., ... would ...
- Had it not been for ..., ...
- It is essential that ... (should) ...
用法：用于反事实假设或建议；考场作文一两句即可，不必通篇虚拟。`),
    F('ew20', 'sentence', '数据表达',
      R`描述数据变化与倍数的句式有哪些？`,
      R`- ... increased by ...%, to ...
- ... is twice as high as ...
- ... accounts for ...% of the total.
注意：by 表增幅，to 表达终点；倍数可用 twice、three times、double；占比用 account for、make up。`),
    F('ew21', 'sentence', '定义与解释',
      R`解释概念、下定义的句式有哪些？`,
      R`- ... refers to ...
- By ... we mean ...
- ... is defined as ...
用法：定义后接同位语或定语从句，再用一句话说明它“不是什么”，边界更清楚。`),
    F('ew22', 'sentence', '段间过渡',
      R`段落之间可用的过渡句式有哪些？`,
      R`- To understand this, we need to look at ...
- This raises a question: ...
- It is worth noting that ...
用法：过渡句承接上段、引出下段，一段一句即可，不堆砌连接词。`),

    // ==================== 作文模板 ====================
    F('ez01', 'template', '书信格式',
      R`英语一小作文书信的格式与段落骨架是什么？`,
      R`**称呼**：Dear Sir or Madam, 或 Dear Mr. Smith,
**正文三段**：第一段说明写信目的；第二段具体说明事由、细节或建议；第三段表达期待、感谢或歉意。
**结尾**：称呼用具体姓名时用 Yours sincerely；称呼用 Dear Sir or Madam 时用 Yours faithfully。换行签名 Li Ming。
注意：正式书信不用缩写；考研一般不写地址与日期；称呼后逗号，结尾署名不加句号。`),
    F('ez02', 'template', '告示与通知格式',
      R`告示、通知类小作文的格式与骨架是什么？`,
      R`**标题**：Notice 或 Announcement，居中。
**正文**：目的（This notice is to inform you that...）+ 时间地点内容（The activity will take place at ... on ...）+ 要求（All those who are interested are welcome to... / Please sign up before...）。
**落款**：组织名称 + 日期，右下角。
注意：通知面向群体，语气正式但不写个人地址；标题首字母大写。`),
    F('ez03', 'template', '建议信',
      R`建议信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to offer some suggestions on ... / I would like to propose that ...
第二段：First and foremost, ... / In addition, ... / It would be advisable to ...
第三段：I hope you will find these suggestions helpful. / Thank you for your consideration.
注意：建议要具体可执行，两到三条即可；语气委婉，不用 you must。`),
    F('ez04', 'template', '感谢信',
      R`感谢信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to express my sincere gratitude for ...
第二段：It was very kind of you to ... / Your help has made a great difference to ...
第三段：Again, thank you for your generosity. / I hope I can repay your kindness someday.
注意：感谢要落到具体帮助上，避免只写 thank you very much。`),
    F('ez05', 'template', '道歉信',
      R`道歉信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to apologize for ... / I am terribly sorry that ...
第二段：说明原因，不找借口；提出补救：To make up for my mistake, I would like to ...
第三段：I sincerely hope you can forgive me. / I assure you that it will not happen again.
注意：道歉信的核心是“认错 + 补救”，原因只占一句。`),
    F('ez06', 'template', '推荐信',
      R`推荐信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to recommend ... for ...
第二段：He/She has demonstrated ... / In particular, ...（举一个具体事例）
第三段：I am confident that ... / I would appreciate it if you could take my recommendation into consideration.
注意：推荐信要有具体事例支撑，不能只堆形容词。`),
    F('ez07', 'template', '申请信',
      R`申请信（求学、奖学金、项目）的段落骨架是什么？`,
      R`第一段：I am writing to apply for ... / I am writing in response to your advertisement for ...
第二段：I believe I am qualified for ... because ...（资格 + 经历 + 能力）
第三段：I would be grateful if you could ... / I look forward to hearing from you.
注意：申请信要对应招募条件逐条回应，不写与申请无关的个人故事。`),
    F('ez08', 'template', '邀请信',
      R`邀请信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to invite you to ...
第二段：The event will be held at ... on ... / The activity will include ...
第三段：We would be honored if you could attend. / Please let me know at your earliest convenience.
注意：时间、地点、活动内容三要素齐全；结尾给对方留拒绝余地。`),
    F('ez09', 'template', '投诉信',
      R`投诉信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to complain about ...
第二段：The problem is that ...（时间、地点、具体情况）+ 造成的影响
第三段：I would like to request ... / I look forward to a prompt reply and a satisfactory solution.
注意：投诉信要冷静具体，写清“发生了什么、造成什么、希望怎么解决”。`),
    F('ez10', 'template', '咨询信',
      R`咨询信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to inquire about ...
第二段：I would like to know ... / Could you please tell me ...（两到三个具体问题）
第三段：I would appreciate it if you could reply at your earliest convenience.
注意：问题要具体、可回答；不要一次问十个问题。`),
    F('ez11', 'template', '求职信',
      R`求职信的段落骨架与常用句是什么？`,
      R`第一段：I am writing to apply for the position of ... / I learned from ... that your company is recruiting ...
第二段：My qualifications include ... / I have gained experience in ...（能力 + 经历）
第三段：I would welcome the opportunity to discuss ... / Thank you for your time and consideration.
注意：求职信要匹配岗位要求，突出可迁移能力，不写空泛的自我评价。`),
    F('ez12', 'template', '图画作文三段式',
      R`英语一图画作文的三段式骨架是什么？`,
      R`第一段描述图画：As is vividly depicted in the picture, ... / What catches our attention is that ...（2 至 3 句）
第二段解释寓意：The picture is intended to show ... / Several factors account for ... / A case in point is ...
第三段评论建议：In my view, ... / It is high time that we took measures to ...
篇幅：全文 160 至 200 词，描述不超过三分之一，重点在第二、三段。`),
    F('ez13', 'template', '图表作文',
      R`图表作文的三段式骨架是什么？`,
      R`第一段描述图表：The chart illustrates ... / ... rose from ... to ... / ... accounted for ...
第二段分析原因：Several factors contribute to ... / First ... Second ...
第三段结论预测：In conclusion, ... / If this trend continues, ...
注意：数据不必逐条罗列，抓总体趋势、极值与对比；英语一偶考，英语二常考。`),
    F('ez14', 'template', '现象解释型',
      R`现象解释型作文的三段式骨架是什么？`,
      R`第一段引出现象：In recent years, ... has become increasingly common. / This phenomenon has aroused widespread concern.
第二段分析原因与影响：Several factors contribute to ... / It may give rise to ...
第三段表明看法：In my view, ... / Only in this way can we ...
注意：现象要具体，原因两条即可，不要写成“万能原因”。`),
    F('ez15', 'template', '观点论证型',
      R`观点论证型作文的三段式骨架是什么？`,
      R`第一段引出争议并亮明观点：Those who ... argue that ... However, I firmly believe that ...
第二段两条理由 + 例证：First and foremost, ... / In addition, ... / A case in point is ...
第三段重申并建议：In conclusion, ... / It is advisable that ...
注意：立场要单一，不要既支持又反对；每条理由后跟一句解释或例子。`),
    F('ez16', 'template', '利弊分析型',
      R`利弊分析型作文的三段式骨架是什么？`,
      R`第一段引出话题：... has both advantages and disadvantages. / Whether ... depends on how it is used.
第二段分析利与弊：On the one hand, ... / On the other hand, ...
第三段权衡结论：While ..., its benefits outweigh its drawbacks. / Therefore, ... should be encouraged with proper regulation.
注意：利弊要落在同一对象上，结论要给出权衡标准。`),

    // ==================== 各题型答题技巧 ====================
    F('ek01', 'skill', '题型与分值',
      R`考研英语一各题型的分值与题量是多少？`,
      R`- 完形填空：10 分，20 题，每题 0.5 分；
- 阅读 Part A：40 分，4 篇，每篇 5 题；
- 阅读 Part B（新题型）：10 分，5 题；
- 翻译：10 分，5 句；
- 小作文：10 分，约 100 词；
- 大作文：20 分，160 至 200 词。
总分 100，考试时间 180 分钟。`),
    F('ek02', 'skill', '时间分配与答题顺序',
      R`英语一考场时间如何分配？推荐什么答题顺序？`,
      R`**总原则**：把写作放在精力最好的时段，完形放最后。
推荐：作文（小 20 分钟 + 大 35 分钟）→ 阅读（每篇 15 至 18 分钟）→ 新题型（15 分钟）→ 翻译（20 分钟）→ 完形（15 分钟）→ 检查（5 分钟）。
也可先阅读后作文；一旦选定顺序，平时模考就按同一顺序练。`),
    F('ek03', 'skill', '完形：逻辑关系',
      R`完形填空的逻辑关系题怎么做？`,
      R`1. 先读首句，确定主题与基调；
2. 看空格前后是转折、因果、并列还是递进；
3. 先做逻辑虚词题（however、therefore、moreover、instead），再做实词题；
4. 代入选项通读，检查语义方向是否一致。`),
    F('ek04', 'skill', '完形：词汇复现与搭配',
      R`完形填空的词汇题有哪些线索？`,
      R`- **复现**：原词、同义词、反义词在上下文中重复出现；
- **搭配**：动词 + 介词、形容词 + 名词、名词 + 介词；
- **语义场**：同一话题的词聚在一起，偏离话题的选项先排除。
不要只看空格所在句，至少回看上一句和下一句。`),
    F('ek05', 'skill', '阅读：主旨题',
      R`阅读主旨题（main idea / title）怎么做？`,
      R`- 看首段转折、各段首句、反复出现的主题词；
- 主旨 = 讨论对象 + 作者态度或结论；
- 排除只覆盖一段、范围过大或过小的选项；
- 标题题还要看是否吸引人且不夸大。`),
    F('ek06', 'skill', '阅读：细节题',
      R`阅读细节题怎么做？`,
      R`1. 用题干中的人名、数字、专有名词定位；
2. 读定位句及上下各一句；
3. 比对选项，正确答案多为同义替换；
4. 注意因果、条件、比较、否定等逻辑词，偷换其中一个即错。`),
    F('ek07', 'skill', '阅读：推断题',
      R`阅读推断题（infer / imply / suggest）怎么做？`,
      R`答案必须由原文推出，不能凭空补充；
注意转折、程度词、时间对比、因果链；
排除“原文直接陈述”的选项，那不是推断；
排除过度推断，正确答案通常留有余地（may、tend to、some）。`),
    F('ek08', 'skill', '阅读：态度题',
      R`阅读态度题（attitude / tone）怎么做？`,
      R`- 找评价性形容词、副词与转折后的态度；
- 选项分正面、负面、客观、漠不关心；
- 作者写文章通常有关切，漠不关心多为干扰项；
- 区分作者态度与他人态度，注意引号内的反讽。`),
    F('ek09', 'skill', '阅读：词义句意题',
      R`阅读词义句意题怎么做？`,
      R`回到上下文找线索：同义解释、并列或对比结构、举例、定语从句；
不选该词最常见的字面义，除非上下文支持；
代词指代回到上文找最近且单复数一致的先行词；
选项代入原句，看逻辑是否通顺。`),
    F('ek10', 'skill', '阅读：例证题',
      R`阅读例证题（作者为何提某个例子）怎么做？`,
      R`答案在例子前后的**论点句**，不在例子本身；
注意 for example、for instance、such as 前的观点；
例子中的细节常被做成干扰项；
先判断例子证明的是哪一段的主旨。`),
    F('ek11', 'skill', '阅读：干扰项特征',
      R`阅读干扰项有哪些常见类型？`,
      R`- 偷换概念：主体、对象、时间、范围被替换；
- 过度推断：原文可能，选项说必然；
- 以偏概全：只覆盖一段或一个细节；
- 正反混淆：把支持说成反对；
- 无中生有：原文没有的比较或因果；
- 张冠李戴：把 A 的观点安到 B 头上。
正确项常带 may、some、often、in most cases 等限定。`),
    F('ek12', 'skill', '阅读：定位与同义替换',
      R`阅读定位与同义替换的通用步骤是什么？`,
      R`1. 从题干取关键词（名词优先，避开全文高频词）；
2. 回文定位到句，读该句及上下句；
3. 比对选项，识别同义替换：词性转换、上下义、正反说、句式改写；
4. 找不到定位时，退回段落主旨或转折句。
不要凭印象选“看起来对”的选项。`),
    F('ek13', 'skill', '阅读：转折与让步信号',
      R`阅读中哪些信号词提示重点？`,
      R`转折：but、however、yet、while、whereas、in fact、actually；
让步：although、though、despite、in spite of、admittedly；
转折后常是作者观点，也是出题重点；
让步前是铺垫，读的时候可以快，转折后要慢。`),
    F('ek14', 'skill', '新题型：7 选 5',
      R`新题型 7 选 5 怎么做？`,
      R`1. 看空格位置：段首接主旨，段中接逻辑，段末接总结；
2. 找代词（this、these、such）、冠词（the）、重复词、逻辑连接；
3. 先做有明显线索的空，再用排除法；
4. 选完通读，检查每段首尾是否连贯。`),
    F('ek15', 'skill', '新题型：排序',
      R`新题型段落排序怎么做？`,
      R`1. 先找首段：无指代、无 however、引入话题；
2. 找尾句与下段首句的衔接：代词、重复词、时间顺序；
3. 用已知段落锚定前后，逐步排除；
4. 排完通读，检查逻辑链是否单线。`),
    F('ek16', 'skill', '新题型：小标题',
      R`新题型小标题怎么做？`,
      R`概括段落主旨，不选只覆盖细节的标题；
看段落首尾句、转折句、反复出现的主题词；
标题要能覆盖全段，范围过大或过小都错；
先做主题最鲜明的段，再用排除法。`),
    F('ek17', 'skill', '翻译：评分与断句',
      R`翻译题的评分点与断句步骤是什么？`,
      R`按句给分，采分点通常是动词、从句、逻辑关系与关键词；
步骤：找谓语 → 划从句与非谓语 → 确定主干 → 逐层翻译；
直译为主，意译为辅；宁可译得通顺，不要留空白；
每句 2 至 3 个采分点，先保证主谓宾完整。`),
    F('ek18', 'skill', '翻译：被动转主动',
      R`翻译中英语被动句如何处理？`,
      R`- 译成汉语主动句，补“人们、我们、大家”等泛指主语；
- 译成无主句：It is said that... 译为“据说”；
- by 短语可提作主语；
- 不必强行保留“被”，汉语被动过多会别扭。`),
    F('ek19', 'skill', '翻译：定语从句处理',
      R`翻译中定语从句如何处理？`,
      R`- 短定语放名词前，加“的”；
- 长定语拆成独立句，用“这、它、该”承接；
- 非限制性定语从句通常后置；
- which 指代整个主句时译“这一点、这”；
- 先译主句，再补从句，避免头重脚轻。`),
    F('ek20', 'skill', '翻译：增删词与专有名词',
      R`翻译中增删词与专有名词要注意什么？`,
      R`英语冠词、代词、连词在汉语中常可省略；
汉语需要补主语、量词、范畴词（如“工作”“情况”）；
专有名词按通用译名，不确定时音译并保持前后一致；
数字、年份、百分比必须准确，单位不要漏。`),
    F('ek21', 'skill', '写作：评分标准',
      R`写作评分看哪几个维度？`,
      R`- **内容**：切题、要点齐全、立场清楚；
- **结构**：三段清晰、衔接自然、段落主题句明确；
- **语言**：句式多样、语法准确、词汇丰富、拼写正确。
先保准确，再求亮点；小作文约 100 词，大作文 160 至 200 词。`),
    F('ek22', 'skill', '写作：模板的用法',
      R`作文模板应该怎么用才不扣分？`,
      R`模板只提供骨架，考场必须替换主题词与具体细节；
一篇作文最多用两三个模板句，其余用自己的话；
避免所有考生同款开头，模板句要与上下文衔接；
模板句的语法必须准确，否则不如不用。`),
    F('ek23', 'skill', '写作：亮点句与检查清单',
      R`写作中如何安排亮点句？交卷前检查什么？`,
      R`亮点句：强调句、倒装句、分词状语、with 复合结构、虚拟语气，全文两到三处即可。
检查清单：主谓一致、时态、冠词、单复数、拼写、字数、题目要求是否逐条回应、段落是否三段。`),
    F('ek24', 'skill', '考场细节与答题卡',
      R`英语一考场有哪些容易丢分的细节？`,
      R`- 答题卡分区分块，先看清题号再填；
- 作文先列提纲再写，避免大段涂改；
- 阅读做完一篇涂一篇，不要最后集中涂；
- 翻译写清题号，句子之间留空；
- 留 5 分钟检查拼写、时态与答题卡。`),
  ];

  // ===== 关系边：语法 → 短语 → 句式 → 模板 → 题型，全部零环 =====
  const REL = {};
  function addRel(from, to, tag) {
    if (!from || !to || from === to) return;
    if (!REL[from]) REL[from] = [];
    if (REL[from].some(function (e) { return e.to === to && e.tag === tag; })) return;
    REL[from].push({ to: to, tag: tag, src: 't218' });
  }
  const REL_EDGES = [
    // 语法主干
    ['eg02', 'eg01', '前置'], ['eg03', 'eg02', '前置'], ['eg04', 'eg03', '前置'],
    ['eg05', 'eg03', '前置'], ['eg06', 'eg02', '前置'], ['eg07', 'eg03', '前置'],
    ['eg08', 'eg07', '前置'], ['eg09', 'eg07', '前置'], ['eg10', 'eg01', '前置'],
    ['eg11', 'eg10', '前置'], ['eg12', 'eg10', '前置'], ['eg13', 'eg01', '前置'],
    ['eg14', 'eg13', '前置'], ['eg15', 'eg01', '前置'], ['eg16', 'eg15', '前置'],
    ['eg17', 'eg02', '前置'], ['eg18', 'eg17', '前置'], ['eg19', 'eg18', '前置'],
    ['eg20', 'eg17', '前置'], ['eg21', 'eg13', '前置'], ['eg22', 'eg15', '前置'],
    ['eg23', 'eg01', '前置'], ['eg24', 'eg01', '前置'], ['eg25', 'eg24', '前置'],
    ['eg26', 'eg01', '前置'], ['eg27', 'eg01', '前置'],
    ['eg28', 'eg10', '前置'], ['eg28', 'eg17', '前置'], ['eg28', 'eg13', '前置'],
    ['eg01', 'eg28', '延伸'],
    // 短语内部延伸链
    ['ep01', 'ep02', '延伸'], ['ep02', 'ep03', '延伸'],
    ['ep04', 'ep05', '延伸'], ['ep06', 'ep07', '延伸'],
    ['ep08', 'ep09', '延伸'], ['ep09', 'ep10', '延伸'],
    ['ep11', 'ep12', '延伸'], ['ep12', 'ep13', '延伸'],
    ['ep14', 'ep15', '延伸'], ['ep15', 'ep16', '延伸'], ['ep16', 'ep17', '延伸'],
    ['ep18', 'ep12', '延伸'],
    // 句式依赖语法
    ['ew01', 'eg01', '前置'], ['ew02', 'eg01', '前置'], ['ew03', 'eg01', '前置'],
    ['ew04', 'eg01', '前置'], ['ew05', 'eg01', '前置'], ['ew06', 'eg01', '前置'],
    ['ew07', 'eg01', '前置'], ['ew08', 'eg01', '前置'], ['ew09', 'eg01', '前置'],
    ['ew10', 'eg01', '前置'], ['ew11', 'eg01', '前置'], ['ew12', 'eg01', '前置'],
    ['ew13', 'eg01', '前置'], ['ew14', 'eg21', '前置'], ['ew15', 'eg20', '前置'],
    ['ew16', 'eg06', '前置'], ['ew17', 'eg18', '前置'], ['ew18', 'eg19', '前置'],
    ['ew19', 'eg07', '前置'], ['ew20', 'eg01', '前置'], ['ew21', 'eg13', '前置'],
    ['ew22', 'eg01', '前置'],
    // 模板依赖句式
    ['ez01', 'ew01', '前置'], ['ez02', 'ew01', '前置'], ['ez03', 'ew12', '前置'],
    ['ez04', 'ew01', '前置'], ['ez05', 'ew01', '前置'], ['ez06', 'ew06', '前置'],
    ['ez07', 'ew01', '前置'], ['ez08', 'ew01', '前置'], ['ez09', 'ew08', '前置'],
    ['ez10', 'ew22', '前置'], ['ez11', 'ew01', '前置'],
    ['ez12', 'ew04', '前置'], ['ez12', 'ew07', '前置'], ['ez12', 'ew13', '前置'],
    ['ez13', 'ew05', '前置'], ['ez13', 'ew20', '前置'],
    ['ez14', 'ew01', '前置'], ['ez14', 'ew07', '前置'],
    ['ez15', 'ew02', '前置'], ['ez15', 'ew10', '前置'],
    ['ez16', 'ew10', '前置'], ['ez16', 'ew11', '前置'],
    // 题型技巧依赖短语 / 语法 / 其他技巧
    ['ek02', 'ek01', '前置'], ['ek03', 'ep08', '前置'], ['ek04', 'ep01', '前置'],
    ['ek05', 'ek12', '前置'], ['ek06', 'ek12', '前置'], ['ek07', 'ek12', '前置'],
    ['ek08', 'ek12', '前置'], ['ek09', 'ek12', '前置'], ['ek10', 'ek12', '前置'],
    ['ek11', 'ek12', '前置'], ['ek12', 'ek01', '前置'], ['ek13', 'ep08', '前置'],
    ['ek14', 'ek05', '前置'], ['ek15', 'ek05', '前置'], ['ek16', 'ek05', '前置'],
    ['ek17', 'eg01', '前置'], ['ek18', 'eg06', '前置'], ['ek19', 'eg10', '前置'],
    ['ek20', 'ek17', '前置'], ['ek21', 'ek01', '前置'], ['ek22', 'ek21', '前置'],
    ['ek23', 'ek21', '前置'], ['ek24', 'ek02', '前置'],
    ['ek01', 'ek02', '延伸'],
    // 章间桥：把完形、阅读、短语与写作接到语法主干，避免网络碎片化
    ['ek12', 'eg28', '前置'], ['ek05', 'ek01', '前置'], ['ek03', 'eg15', '前置'],
    ['ek03', 'ek04', '同类'], ['ek04', 'ek03', '同类'], ['ek04', 'ep04', '前置'],
    ['ew07', 'ep11', '前置'], ['ew10', 'ep14', '前置'], ['ew20', 'ep18', '前置'], ['ek12', 'ep06', '前置']
  ];
  REL_EDGES.forEach(function (e) {
    addRel(e[0], e[1], e[2]);
    if (e[2] === '前置') addRel(e[1], e[0], '延伸');
  });

  // ===== 卡片类型（网络着色与交错聚类用；不生成内容） =====
  DATA.forEach(function (c) {
    if (c.cat === 'skill' || c.cat === 'template') c.ctype = 'procedure';
    else if (c.cat === 'sentence') c.ctype = 'application';
    else if (c.id === 'eg11' || c.id === 'eg14') c.ctype = 'distinction';
    else c.ctype = 'concept';
  });

  // ===== 星级与考查方式（默认 3 星，重点卡上调） =====
  const TYPE_BY_CAT = { grammar: '语法', phrase: '搭配', sentence: '写作句式', template: '写作模板', skill: '题型技巧' };
  const META = {};
  DATA.forEach(function (c) { META[c.id] = [3, TYPE_BY_CAT[c.cat] || '基础']; });
  Object.assign(META, {
    eg07: [4, '语法·虚拟'], eg10: [5, '语法·从句'], eg13: [4, '语法·从句'],
    eg17: [5, '语法·非谓语'], eg18: [4, '语法·非谓语'], eg20: [4, '语法·倒装'],
    eg21: [4, '语法·强调'], eg28: [5, '语法·长难句'],
    ew04: [5, '写作·图画'], ew05: [4, '写作·图表'], ew07: [5, '写作·原因'],
    ew12: [4, '写作·建议'], ew13: [4, '写作·结论'], ew14: [4, '写作·句式'],
    ew15: [4, '写作·句式'], ew19: [4, '写作·句式'],
    ez01: [5, '写作·书信'], ez03: [4, '写作·建议信'], ez12: [5, '写作·大作文'],
    ez13: [4, '写作·图表'], ez15: [4, '写作·观点'],
    ek01: [5, '阅读·题型'], ek02: [4, '考场·时间'], ek05: [5, '阅读·主旨'],
    ek06: [5, '阅读·细节'], ek07: [4, '阅读·推断'], ek08: [4, '阅读·态度'],
    ek11: [5, '阅读·干扰项'], ek12: [5, '阅读·定位'], ek14: [4, '新题型'],
    ek15: [4, '新题型'], ek16: [4, '新题型'], ek17: [4, '翻译'],
    ek18: [4, '翻译'], ek19: [5, '翻译'], ek21: [5, '写作·评分'], ek22: [4, '写作·模板']
  });

  // ===== T222 英语 8 张多问卡拆分 =====
  (function () {
    function t222Link(a, b) {
      if (!a || !b || a === b) return;
      if (!REL[a]) REL[a] = [];
      if (!REL[a].some(function (r) { return r && r.to === b && r.tag === '前置'; })) REL[a].push({ to: b, tag: '前置', src: 't222-split' });
      if (!REL[b]) REL[b] = [];
      if (!REL[b].some(function (r) { return r && r.to === a && r.tag === '延伸'; })) REL[b].push({ to: a, tag: '延伸', src: 't222-split' });
    }
    function put(id, cat, title, front, back, note) {
      DATA.push({ id: id, cat: cat, title: title, front: front, back: back, ctype: 'concept' });
      var st = (META[id.split('-q')[0]] && META[id.split('-q')[0]][0]) || 3;
      META[id] = [st, note || '拆分·' + title];
    }

    // eg01 五个基本句型
    (function () { var c = DATA.find(function (x) { return x.id === 'eg01'; }); if (c) Object.assign(c, { title: R`五个基本句型`, front: R`英语的五个基本句型是什么？`, back: R`主谓（SV）、主谓宾（SVO）、主系表（SVP）、主谓双宾（SVOO）、主谓宾补（SVOC）。` }); })();
    put('eg01-q2', 'grammar', R`句子成分的划分入手点`, R`划分句子成分的入手点在哪里？`, R`先找谓语动词，再向前找主语；动词后按“及物/不及物、能否带双宾、是否需要补语”确定宾语、表语或补语。
定语修饰名词，状语修饰动词、形容词或整句。`, R`拆分·句子成分的划分入手点`);
    t222Link('eg01', 'eg01-q2');

    // eg02 谓语的判断
    (function () { var c = DATA.find(function (x) { return x.id === 'eg02'; }); if (c) Object.assign(c, { title: R`谓语的判断`, front: R`一个句子里如何判断哪个动词是谓语？`, back: R`一个简单句只能有一个谓语动词。先划出所有动词，再找连词与从句引导词，主干自然显现。` }); })();
    put('eg02-q2', 'grammar', R`其余动词的处理`, R`句子中其余动词怎么处理？`, R`出现第二个动词时，必须满足其一：
① 有并列连词（and/but/or）或从属连词、关系词，构成并列句或从句；
② 变为非谓语（to do / doing / done）；
③ 用于“谓语动词 + 宾语 + 补语”结构时，补语位置可用非谓语。`, R`拆分·其余动词的处理`);
    t222Link('eg02', 'eg02-q2');

    // eg04 过去完成时的含义
    (function () { var c = DATA.find(function (x) { return x.id === 'eg04'; }); if (c) Object.assign(c, { title: R`过去完成时的含义`, front: R`过去完成时表示什么？`, back: R`**过去的过去**：在过去某一时点或动作之前已经完成。` }); })();
    put('eg04-q2', 'grammar', R`过去完成时的触发结构`, R`过去完成时有哪些常见触发结构？`, R`① by the time + 一般过去时；
② before/after 引导的时间状语；
③ hardly...when、no sooner...than（主句用过去完成）；
④ said、thought、knew 等过去时动词后的宾语从句表示更早动作。`, R`拆分·过去完成时的触发结构`);
    t222Link('eg04', 'eg04-q2');

    // eg05 将来时的替代表达
    (function () { var c = DATA.find(function (x) { return x.id === 'eg05'; }); if (c) Object.assign(c, { title: R`将来时的替代表达`, front: R`除 will 外，英语还有哪些将来表达？`, back: R`be going to do、be to do、be about to do、一般现在时、现在进行时。` }); })();
    put('eg05-q2', 'grammar', R`各将来表达的侧重`, R`这些将来表达各自侧重什么？`, R`① be going to do：已有计划，或眼下有明显迹象；
② be to do：按安排、规定、义务应当做；
③ be about to do：即将发生，通常不接具体时间状语；
④ 一般现在时：时刻表、日程表等既定安排；
⑤ 现在进行时：已安排好的近期将来。`, R`拆分·各将来表达的侧重`);
    t222Link('eg05', 'eg05-q2');

    // eg06 被动语态的构成
    (function () { var c = DATA.find(function (x) { return x.id === 'eg06'; }); if (c) Object.assign(c, { title: R`被动语态的构成`, front: R`被动语态如何构成？`, back: R`be + 过去分词，时态体现在 be 上；情态动词后用 be + done；完成式用 have been done。` }); })();
    put('eg06-q2', 'grammar', R`优先使用被动的场合`, R`什么情况下优先用被动？`, R`执行者未知或不重要、强调受事、正式客观文体、避免频繁更换主语。
翻译时汉语常转成主动句或无主句。`, R`拆分·优先使用被动的场合`);
    t222Link('eg06', 'eg06-q2');

    // eg18 非谓语的逻辑主语
    (function () { var c = DATA.find(function (x) { return x.id === 'eg18'; }); if (c) Object.assign(c, { title: R`非谓语的逻辑主语`, front: R`非谓语作状语时逻辑主语如何确定？`, back: R`非谓语的逻辑主语默认是**主句主语**。` }); })();
    put('eg18-q2', 'grammar', R`避免悬垂修饰`, R`怎样避免悬垂修饰？`, R`若逻辑主语与主句主语不一致，改用独立主格（with + 名词 + 分词等）或状语从句。
正例：Walking down the street, I saw a tree.
反例：Walking down the street, the tree looked green.（树不会走路）`, R`拆分·避免悬垂修饰`);
    t222Link('eg18', 'eg18-q2');

    // ek02 英语一考场时间分配
    (function () { var c = DATA.find(function (x) { return x.id === 'ek02'; }); if (c) Object.assign(c, { title: R`英语一考场时间分配`, front: R`英语一考场时间如何分配？`, back: R`总原则：把写作放在精力最好的时段，完形放最后。
作文小 20 分钟 + 大 35 分钟；阅读每篇 15 至 18 分钟；新题型 15 分钟；翻译 20 分钟；完形 15 分钟；检查 5 分钟。` }); })();
    put('ek02-q2', 'skill', R`推荐答题顺序`, R`推荐的答题顺序是什么？`, R`作文（小 + 大）→ 阅读 → 新题型 → 翻译 → 完形 → 检查。
也可先阅读后作文；一旦选定顺序，平时模考就按同一顺序练。`, R`拆分·推荐答题顺序`);
    t222Link('ek02', 'ek02-q2');

    // ek23 写作亮点句的安排
    (function () { var c = DATA.find(function (x) { return x.id === 'ek23'; }); if (c) Object.assign(c, { title: R`写作亮点句的安排`, front: R`写作中如何安排亮点句？`, back: R`强调句、倒装句、分词状语、with 复合结构、虚拟语气，全文两到三处即可。` }); })();
    put('ek23-q2', 'skill', R`交卷前的检查清单`, R`交卷前检查什么？`, R`主谓一致、时态、冠词、单复数、拼写、字数、题目要求是否逐条回应、段落是否三段。`, R`拆分·交卷前的检查清单`);
    t222Link('ek23', 'ek23-q2');
  })();

  const PITFALL = {
    eg07: R`if 从句与过去相反才用 had done；与现在相反用过去式，不要把 were 写成 was（正式语体）。`,
    eg10: R`介词提前时不能用 that；先行词是 way 时关系词用 that、in which 或省略。`,
    eg17: R`一个简单句出现两个谓语动词必错，先把第二个改成非谓语或放进从句。`,
    eg20: R`Only 修饰主语时不倒装，只有 Only + 状语置句首才部分倒装。`,
    ek11: R`选项大量照抄原文原词时先怀疑，正确项多为同义改写。`,
    ek22: R`模板句堆得越多越像模板作文，主题词与细节必须替换。`,
    ew12: R`It is high time that 后接一般过去时，不是 should do；should 只在少数正式用法中出现。`,
    ez12: R`图画描述不要逐笔翻译，篇幅控制在全文三分之一以内，重点留给寓意与评论。`
  };

  const MNEM = {
    eg10: R`定语从句看成分：缺主缺宾用代词，缺状用副词，缺定语用 whose。`,
    eg13: R`名词性从句三句话：that 无义不作成分，whether 表是否，what 自带成分。`,
    eg17: R`to do 目的将来，doing 主动进行，done 被动完成。`,
    ek05: R`主旨看首尾、转折、重复词；细节看定位、替换、逻辑词。`,
    ek11: R`干扰项六兄弟：偷换、过度、以偏、正反、无中生有、张冠李戴。`,
    ez01: R`书信五件套：称呼、目的、细节、期待、署名。`
  };

  return { id: 'en', group: 'acad', name: '英语', short: '英语', kind: 'qa', CATS: CATS, DATA: DATA, META: META, REL: REL, PITFALL: PITFALL, MNEM: MNEM, ORDER: ['grammar', 'phrase', 'sentence', 'template', 'skill'] };
})();
