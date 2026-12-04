/*
 * 统计学 · 知识点数据库（北大光华 431：概率论基础 + 数理统计 + 计量经济）
 * 结构与其他学科一致：id / cat / title / front / back + META[星级, 常考题型]
 */
window.SUBJECTS = window.SUBJECTS || {};
window.SUBJECTS.stats = (function () {
  const R = String.raw;

  const CATS = {
    describe: '描述统计',
    prob_basic: '随机事件与概率',
    dist: '随机变量及分布',
    multidim: '多维随机变量',
    numchar: '数字特征',
    limit: '大数定律与中心极限定理',
    sampling: '抽样分布',
    estimation: '参数估计',
    testing: '假设检验',
    regress: '方差分析与回归'
  };

  const F = (id, cat, title, front, back) => ({ id, cat, title, front, back });


  const DATA = [
    // ============ 随机事件与概率 ============
    F('pb01', 'prob_basic', '样本空间与随机事件',
      R`什么是样本空间与随机事件？事件间有哪些关系与运算？`,
      R`**样本空间 $\Omega$：** 一次试验中\textbf{所有可能结果}的集合（每个结果称一个样本点 $\omega$）；随机事件是 $\Omega$ 的\textbf{子集}，试验结果属于该子集时称事件发生。
- 基本事件：单个样本点；必然事件：$\Omega$；不可能事件：$\varnothing$。
- 运算：交 $AB$、并 $A\cup B$、差 $A-B$、对立 $\bar A$。
- 关系：$A\subset B$；$AB=\varnothing$ 称 $A,B$ \textbf{互斥}；若还有 $A\cup B=\Omega$ 则称\textbf{对立}。
- 对偶律：$\overline{A\cup B}=\bar A\bar B$、$\overline{AB}=\bar A\cup\bar B$。`),
    F('pb01-2', 'prob_basic', '事件运算与对偶律的用法',
      R`事件运算与对偶律怎么用？「互斥」与「对立」怎么区分？`,
      R`**\textbf{运算语义}：** 交 $AB$＝同时发生；并 $A\cup B$＝至少一个发生；差 $A-B$＝$A$ 发生而 $B$ 不发生（$=A\bar B$）；对立 $\bar A$＝$A$ 不发生。
\textbf{对偶律（德摩根）}：$\overline{A\cup B}=\bar A\bar B$、$\overline{AB}=\bar A\cup\bar B$——「至少一个发生」的对立是「都不发生」，把并的对立转成对立的交；多个事件同样成立。
\textbf{互斥 vs 对立}：$AB=\varnothing$ 只说明「不能同时发生」；对立还要求 $A\cup B=\Omega$（合起来覆盖全部结果），即 $B=\bar A$。
\textbf{用法}：求「至少一个发生」的概率常用对偶律转成「都不发生」再算；判断互斥/对立要先看事件能否同时发生、再看并是否为 $\Omega$。`),
        F('pb02', 'prob_basic', '古典概型',
      R`古典概型的概率公式与适用条件`,
      R`$$P(A)=\frac{m}{n}$$（$m$ 为 $A$ 包含的基本事件数，$n$ 为基本事件总数；要求样本空间**有限**且各基本事件**等可能**）`),
    F('pb03', 'prob_basic', '加法公式',
      R`写出概率的加法公式`,
      R`$$P(A\cup B)=P(A)+P(B)-P(AB)$$$$AB=\varnothing\ \Longrightarrow\ P(A\cup B)=P(A)+P(B)$$`),
    F('pb04', 'prob_basic', '条件概率',
      R`条件概率的定义`,
      R`$$P(B\,|\,A)=\frac{P(AB)}{P(A)}\quad(P(A)>0)$$`),
    F('pb05', 'prob_basic', '乘法公式',
      R`写出概率的乘法公式`,
      R`$$P(AB)=P(A)\cdot P(B\,|\,A)$$`),
    F('pb06', 'prob_basic', '全概率公式',
      R`写出全概率公式`,
      R`若 $A_{1},\dots,A_{n}$ 为完备事件组，则$$P(B)=\sum_{i=1}^{n}P(A_{i})P(B\,|\,A_{i})$$`),
    F('pb07', 'prob_basic', '贝叶斯公式',
      R`写出贝叶斯公式`,
      R`$$P(A_{i}\,|\,B)=\frac{P(A_{i})P(B\,|\,A_{i})}{\sum_{j=1}^{n}P(A_{j})P(B\,|\,A_{j})}$$`),
    F('pb08', 'prob_basic', '事件的独立性',
      R`事件独立的定义`,
      R`$$P(AB)=P(A)P(B)$$`),
    F('pb09', 'prob_basic', '对立事件',
      R`对立事件的概率`,
      R`$$P(\bar{A})=1-P(A)$$`),
    F('pb11', 'prob_basic', '概率的公理化性质',
      R`概率的三条公理`,
      R`非负性 $P(A)\ge0$；规范性 $P(\Omega)=1$；可列可加性。`),

    // ============ 随机变量及分布 ============
    F('rv01', 'dist', '分布函数',
      R`分布函数的定义`,
      R`$$F(x)=P(X\le x)$$`),
        F('rv02', 'dist', '分布函数性质',
      R`分布函数有哪些性质？由它能得到什么？`,
      R`① **单调不减**、**右连续**（$F(x+)=F(x)$）、$F(-\infty)=0$、$F(+\infty)=1$、$0\le F(x)\le1$。
② 由 $F$ 求概率：$P(a<X\le b)=F(b)-F(a)$；跳跃量 $F(x)-F(x-)=P(X=x)$。
③ 连续型 $F'(x)=f(x)$（几乎处处）；反之 $F(x)=\int_{-\infty}^{x}f(t)\,dt$。
④ 求 $Y=g(X)$ 的分布：$F_{Y}(y)=P(g(X)\le y)$——分布函数法的入口。`),
    F('rv03', 'dist', '离散型分布律',
      R`离散型随机变量的分布律及其性质`,
      R`若 $X$ 取离散值 $x_{1},x_{2},\dots$，则分布律为$$P(X=x_{k})=p_{k},\qquad k=1,2,\dots$$
\underline{性质}：① $p_{k}\ge0$；
② $\sum_{k}p_{k}=1$（归一性）；
③ 分布函数 $F(x)=\sum_{x_{k}\le x}p_{k}$ 是右连续的分段常值（阶梯）函数，在 $x_{k}$ 处跳变 $p_{k}$。
\underline{常见分布律}：$0\text{-}1$：$P(X=1)=p$；二项 $B(n,p)$：$C_{n}^{k}p^{k}(1-p)^{n-k}$；泊松 $P(\lambda)$：$\dfrac{\lambda^{k}}{k!}e^{-\lambda}$；几何 $G(p)$：$(1-p)^{k-1}p$。`),
    F('rv04', 'dist', '连续型密度函数',
      R`连续型随机变量的密度函数`,
      R`$$P(a<X\le b)=\int_{a}^{b}f(x)\,dx,\qquad \int_{-\infty}^{+\infty}f(x)\,dx=1$$`),
    F('rv05', 'dist', R`$0\text{-}1$ 分布`,
      R`0-1 分布的分布律与数字特征`,
      R`$$P(X=1)=p,\ P(X=0)=1-p,\quad E=p,\ D=p(1-p)$$`),
    F('rv06', 'dist', '二项分布',
      R`二项分布 $X\sim B(n,p)$ 的分布律与数字特征`,
      R`$$P(X=k)=C_{n}^{k}p^{k}(1-p)^{n-k},\quad E=np,\ D=np(1-p)$$`),
    F('rv07', 'dist', '泊松分布',
      R`泊松分布 $X\sim P(\lambda)$ 的分布律与数字特征`,
      R`$$P(X=k)=\frac{\lambda^{k}}{k!}e^{-\lambda},\quad E=\lambda,\ D=\lambda$$`),
    F('rv08', 'dist', '几何分布',
      R`几何分布 $X\sim G(p)$ 的分布律与数字特征`,
      R`$$P(X=k)=(1-p)^{k-1}p,\quad E(X)=\frac{1}{p},\ D(X)=\frac{1-p}{p^{2}}$$`),
    F('rv09', 'dist', '均匀分布',
      R`均匀分布 $U(a,b)$ 的密度与数字特征`,
      R`$$f(x)=\frac{1}{b-a}\ (a<x<b),\quad E=\frac{a+b}{2},\ D=\frac{(b-a)^{2}}{12}$$`),
    F('rv10', 'dist', '指数分布',
      R`指数分布 $E(\lambda)$ 的密度与数字特征`,
      R`$$f(x)=\lambda e^{-\lambda x}\ (x>0),\quad E=\frac{1}{\lambda},\ D=\frac{1}{\lambda^{2}}$$`),
    F('rv11', 'dist', '正态分布',
      R`正态分布 $N(\mu,\sigma^{2})$ 的密度与数字特征`,
      R`$$f(x)=\frac{1}{\sqrt{2\pi}\,\sigma}e^{-\frac{(x-\mu)^{2}}{2\sigma^{2}}},\quad E=\mu,\ D=\sigma^{2}$$`),
    F('rv12', 'dist', '正态标准化',
      R`写出正态分布的标准化`,
      R`若 $X\sim N(\mu,\sigma^{2})$，则$$\frac{X-\mu}{\sigma}\sim N(0,1)$$`),
    F('rv13', 'dist', '标准正态分布',
      R`标准正态分布的密度`,
      R`$$f(x)=\frac{1}{\sqrt{2\pi}}e^{-x^{2}/2}$$`),
    F('rv14', 'dist', '离散型函数分布',
      R`离散型随机变量函数的分布`,
      R`若 $Y=g(X)$，则$$P(Y=y)=\sum_{g(x)=y}P(X=x)$$`),
    F('rv15', 'dist', '连续型函数分布',
      R`连续型随机变量函数的分布`,
      R`**用分布函数法：** $F_{Y}(y)=P(g(X)\le y)$，再求导得密度 $f_{Y}(y)$。`),
    F('rv16', 'dist', '正态分布线性性质',
      R`正态分布的线性变换`,
      R`若 $X\sim N(\mu,\sigma^{2})$，则$$aX+b\sim N(a\mu+b,\ a^{2}\sigma^{2})$$`),

    // ============ 多维随机变量 ============
    F('mv01', 'multidim', '联合分布函数',
      R`二维分布函数的定义与性质`,
      R`$$F(x,y)=P(X\le x,\ Y\le y)$$`),
    F('mv02', 'multidim', '边缘分布',
      R`二维连续型随机变量的边缘密度`,
      R`$$f_{X}(x)=\int_{-\infty}^{+\infty}f(x,y)\,dy,\qquad f_{Y}(y)=\int_{-\infty}^{+\infty}f(x,y)\,dx$$`),
    F('mv03', 'multidim', '条件分布',
      R`离散型的条件分布`,
      R`$$P(Y=y\,|\,X=x)=\frac{P(X=x,\ Y=y)}{P(X=x)}$$`),
    F('mv04', 'multidim', '随机变量独立',
      R`随机变量 $X,Y$ 相互独立的判定`,
      R`$X,Y$ 独立 $\iff F(x,y)=F_{X}(x)F_{Y}(y)\iff f(x,y)=f_{X}(x)f_{Y}(y)$。`),
    F('mv05', 'multidim', '二维正态分布',
      R`二维正态分布及其独立条件`,
      R`$$(X,Y)\sim N(\mu_{1},\mu_{2},\sigma_{1}^{2},\sigma_{2}^{2},\rho)$$`),
    F('mv06', 'multidim', '卷积公式',
      R`独立连续变量和的密度（卷积公式）`,
      R`$$f_{X+Y}(z)=\int_{-\infty}^{+\infty}f_{X}(x)f_{Y}(z-x)\,dx$$`),
    F('mv07', 'multidim', '极值分布',
      R`独立随机变量极大值、极小值的分布`,
      R`$$F_{\max}(z)=\prod_{i}F_{i}(z),\qquad F_{\min}(z)=1-\prod_{i}\left[1-F_{i}(z)\right]$$`),
    F('mv08', 'multidim', '二维均匀分布',
      R`区域 $D$ 上的二维均匀分布`,
      R`$$f(x,y)=\frac{1}{S_{D}},\quad (x,y)\in D$$`),
    F('mv09', 'multidim', '二维函数期望',
      R`二维随机变量函数的期望`,
      R`$$E[g(X,Y)]=\iint g(x,y)f(x,y)\,dx\,dy$$`),

    // ============ 数字特征 ============
    F('nc01', 'numchar', '期望的定义',
      R`期望的定义`,
      R`$$E(X)=\sum_{k}x_{k}p_{k}\quad\text{或}\quad E(X)=\int_{-\infty}^{+\infty}x f(x)\,dx$$`),
    F('nc02', 'numchar', '期望的线性性质',
      R`写出期望的线性性质`,
      R`$$E(aX+b)=aE(X)+b,\qquad E(X+Y)=E(X)+E(Y)$$`),
    F('nc03', 'numchar', '方差的定义',
      R`方差的定义`,
      R`$$D(X)=E\left[X-E(X)\right]^{2}$$`),
    F('nc04', 'numchar', '方差计算式',
      R`写出方差 $D(X)$ 的计算公式`,
      R`$$D(X)=E(X^{2})-[E(X)]^{2}$$`),
    F('nc05', 'numchar', '方差的性质',
      R`写出方差的性质`,
      R`$$D(aX+b)=a^{2}D(X)$$$$D(X\pm Y)=D(X)+D(Y)\pm 2\,\mathrm{Cov}(X,Y)$$`),
    F('nc06', 'numchar', '协方差',
      R`协方差的定义与计算公式`,
      R`$$\mathrm{Cov}(X,Y)=E(XY)-E(X)E(Y)$$`),
    F('nc07', 'numchar', '相关系数',
      R`相关系数 $\rho$ 的公式`,
      R`$$\rho=\frac{\mathrm{Cov}(X,Y)}{\sqrt{D(X)\,D(Y)}}$$`),
    F('nc08', 'numchar', '原点矩与中心矩',
      R`原点矩与中心矩`,
      R`原点矩 $\alpha_{k}=E(X^{k})$；中心矩 $\mu_{k}=E[(X-E(X))^{k}]$。`),
    F('nc10', 'numchar', '独立与不相关',
      R`独立与不相关的关系`,
      R`独立 $\Rightarrow$ 不相关（$\rho=0$）；不相关不一定独立（二维正态除外）。`),
    F('nc11', 'numchar', '条件期望',
      R`条件期望的定义`,
      R`$$E(Y\,|\,X=x)=\int_{-\infty}^{+\infty}y\,f(y\,|\,x)\,dy$$`),
    F('nc12', 'numchar', '协方差性质',
      R`协方差的性质`,
      R`$$\mathrm{Cov}(aX+b,\ cY+d)=ac\,\mathrm{Cov}(X,Y)$$`),
    F('nc13', 'numchar', '常见分布期望方差',
      R`常用分布的期望与方差汇总`,
      R`0-1：$p,\ p(1-p)$；二项：$np,\ np(1-p)$；泊松：$\lambda,\ \lambda$；均匀：$\frac{a+b}{2},\ \frac{(b-a)^{2}}{12}$；指数：$\frac1\lambda,\ \frac1{\lambda^{2}}$；正态：$\mu,\ \sigma^{2}$。`),

    // ============ 大数定律与中心极限定理 ============
    F('ll01', 'limit', '切比雪夫大数定律',
      R`切比雪夫大数定律的条件与结论式是什么？证明骨架是什么？`,
      R`**切比雪夫大数定律**：设 $\{X_n\}$ **两两不相关**且方差**一致有界**（$D(X_n)\le C$ 对一切 $n$），则
$$\frac1n\sum_{i=1}^{n}X_i-\frac1n\sum_{i=1}^{n}E(X_i)\ \xrightarrow{\ P\ }\ 0;$$
特别地，$X_i$ 独立同分布时 $\bar X\xrightarrow{P}\mu$。
**证明骨架**：$D(\bar X)=\frac{1}{n^{2}}\sum_i D(X_i)\le\frac{C}{n}\to0$，再由切比雪夫不等式 $P(|\bar X-E\bar X|\ge\varepsilon)\le\frac{D(\bar X)}{\varepsilon^{2}}\to0$。
**易混**：与辛钦大数定律分辨——切比雪夫型不要求同分布但要有限方差一致有界，辛钦型要求 i.i.d. 但**不要求**方差存在；结论都是依概率收敛。`),
    F('ll01-2', 'limit', '大数定律家族辨析与常见考法',
      R`马尔可夫、辛钦、伯努利、强大数定律与切比雪夫型怎么区分？常见考法是什么？`,
      R`**条件由弱到强**：① **马尔可夫**：只要 $\frac{1}{n^{2}}D\big(\sum_i X_i\big)\to0$；
② **切比雪夫型**：两两不相关 + 方差一致有界；
③ **辛钦**：i.i.d. 且 $E|X_1|<\infty$（**不要求方差存在**）；
④ **伯努利**：频率依概率收敛到概率。把结论加强为「几乎必然收敛」的是**强大数定律**。
**常见考法**：
- 给出相关结构（如 $\rho_{ij}$ 只与 $|i-j|$ 有关）判断是否满足某定律；
- $P(X_n=\pm n^{\delta})=\frac12$ 型例求 $\delta$ 范围：$D(X_n)=n^{2\delta}$，需 $\frac{1}{n^{2}}\sum_i i^{2\delta}$ 收敛，即 $2\delta-1<0\Rightarrow\delta<\frac12$。
**易混**：依概率收敛与几乎必然收敛是两种不同的收敛。`),
    F('ll02', 'limit', '辛钦大数定律',
      R`叙述辛钦大数定律`,
      R`若 $X_{1},\dots,X_{n}$ 独立同分布且 $E(X_{i})=\mu$，则$$\frac{1}{n}\sum_{i=1}^{n}X_{i}\ \overset{P}{\longrightarrow}\ \mu$$`),
    F('ll03', 'limit', '伯努利大数定律',
      R`伯努利大数定律`,
      R`**频率依概率收敛于概率：** $$\frac{n_{A}}{n}\ \overset{P}{\longrightarrow}\ p$$`),
    F('ll04', 'limit', '独立同分布中心极限定理',
      R`叙述独立同分布中心极限定理`,
      R`若 $X_{1},\dots,X_{n}$ 独立同分布，$E(X_{i})=\mu,\ D(X_{i})=\sigma^{2}$，则$$\frac{\sum_{i=1}^{n}X_{i}-n\mu}{\sqrt{n}\,\sigma}\ \overset{d}{\longrightarrow}\ N(0,1)$$`),
    F('ll05', 'limit', '棣莫弗-拉普拉斯定理',
      R`棣莫弗-拉普拉斯中心极限定理`,
      R`二项分布 $B(n,p)$ 当 $n$ 充分大时近似于 $N(np,\ np(1-p))$。`),
            F('ll06', 'limit', '大数定律与中心极限定理的对照',
      R`大数定律与中心极限定理在考察对象、结论类型、适用条件上如何对照？`,
      R`**大数定律（LLN）**：结论是平均值的稳定性——$\frac1n\sum X_i-\frac1n\sum EX_i\xrightarrow{P}0$（依概率收敛到**常数**），辛钦条件 i.i.d. 且 $E|X_1|<\infty$，研究**极限位置**。
**中心极限定理（CLT）**：$EX_i=\mu$、$DX_i=\sigma^{2}\in(0,\infty)$ 时
$$\frac{\sum_{i=1}^{n}X_i-n\mu}{\sqrt n\,\sigma}\xrightarrow{d}N(0,1),$$
刻画**分布形状与波动尺度**（$\bar X$ 的波动量级 $\sigma/\sqrt n$，而 LLN 只说它趋于 0）。
**对照要点**：① LLN 看 $\bar X-\mu$，CLT 看 $\sqrt n(\bar X-\mu)$（不趋于 0 而趋于分布）；
② 依概率收敛 vs 依分布收敛；
③ CLT 需**有限方差**，LLN 的辛钦形式不需要；
④ CLT 成立时 LLN 自动成立。`),
    // ---- ll06-2 LLN 与 CLT 的用法与误读 ----
    F('ll06-2', 'limit', 'LLN 与 CLT 的用法与误读',
      R`大数定律与中心极限定理各用在什么场合？常见误读有哪些？`,
      R`**用法**：LLN 用于说明估计量**相合**、频率稳定等定性结论；CLT 用于**近似计算**大样本概率（离散情形加连续性校正 $\pm\frac12$）与构造近似区间。
**波动尺度**：LLN 说 $\bar X$ 向常数收敛（波动尺度 $O(1)$），CLT 说 $\sqrt n$ 标准化后服从正态（尺度 $\sqrt n$）。
**误读**：①「$n$ 大 ⇒ 原数据服从正态」——错，是标准化的均值渐近正态；
② CLT 要求有限方差，$\sigma^{2}=\infty$ 时不能套用；
③ 依分布收敛到常数蕴含依概率收敛，但反之不成立。`),
    F('ll07', 'limit', '切比雪夫不等式的形式与条件',
      R`切比雪夫不等式的形式、使用条件与等号成立情形分别是什么？`,
      R`**形式**（$\varepsilon>0$）：$$P\big(|X-E(X)|\ge\varepsilon\big)\ \le\ \frac{D(X)}{\varepsilon^{2}},\qquad\text{等价}\quad P\big(|X-E(X)|<\varepsilon\big)\ \ge\ 1-\frac{D(X)}{\varepsilon^{2}}.$$
**来源**：马尔可夫不等式 $P(|Y|\ge a)\le E|Y|/a$ 取 $Y=(X-EX)^{2}$、$a=\varepsilon^{2}$。
**使用条件**：只需**方差存在**——不要求分布/独立/连续；区间须关于 $EX$ **对称**。
**等号成立**：二点分布 $P(X=\pm\varepsilon)=\frac12$ 时取等，故它给的是**上界**。
**应用**：证 $\bar X$ 依概率收敛于 $\mu$；估频率偏离界 $P\big(\big|\tfrac{X}{n}-p\big|\ge\varepsilon\big)\le\frac{p(1-p)}{n\varepsilon^{2}}$。`),
    F('ll07-2', 'limit', '切比雪夫不等式的高频用法',
      R`切比雪夫不等式有哪些高频用法？为什么说它给出的界很松？`,
      R`① 上界估计：$P(|X-\mu|\ge k\sigma)\le 1/k^{2}$；正态实际值 $k=3$ 时为 0.0027，远小于界 0.111——界很松，只适合粗估。
② 求样本量：$P(|\bar X-\mu|\ge\varepsilon)\le\frac{\sigma^{2}}{n\varepsilon^{2}}\le\alpha\Rightarrow n\ge\frac{\sigma^{2}}{\alpha\varepsilon^{2}}$（分布未知时定样本量的通用办法）。
③ 证明切比雪夫大数定律：对 $\bar X$ 施用，条件为两两不相关 + 方差一致有界。
**④ 与已知分布的真实概率对比**，判断某个上界估计是否可用。
**易混**：它是马尔可夫不等式对 $(X-EX)^{2}$ 的推论；等号在两点分布处取得，所以是**可达到的**上界，但一般分布下仍很松；用时不要忘记 $\varepsilon$ 须与 $EX$ 对称。`),
    // ============ 抽样分布 ============
    F('sm01', 'sampling', '总体与样本',
      R`总体与简单随机样本`,
      R`样本 $X_{1},\dots,X_{n}$ 相互独立且与总体同分布。`),
    F('sm02', 'sampling', '样本均值',
      R`样本均值的定义`,
      R`$$\bar{X}=\frac{1}{n}\sum_{i=1}^{n}X_{i}$$`),
    F('sm03', 'sampling', '样本方差',
      R`样本方差的定义`,
      R`$$S^{2}=\frac{1}{n-1}\sum_{i=1}^{n}(X_{i}-\bar{X})^{2}$$`),
    F('sm04', 'sampling', '样本均值的分布',
      R`正态总体样本均值的分布`,
      R`若 $X\sim N(\mu,\sigma^{2})$，则$$\bar{X}\sim N\left(\mu,\ \frac{\sigma^{2}}{n}\right)$$`),
    F('sm05', 'sampling', '卡方分布',
      R`$\chi^{2}$ 分布的定义`,
      R`若 $Z_{1},\dots,Z_{n}\overset{iid}{\sim}N(0,1)$，则$$\sum_{i=1}^{n}Z_{i}^{2}\sim\chi^{2}(n)$$`),
    F('sm06', 'sampling', '样本方差与卡方',
      R`样本方差与 $\chi^{2}$ 分布的关系`,
      R`若 $X\sim N(\mu,\sigma^{2})$，则$$\frac{(n-1)S^{2}}{\sigma^{2}}\sim\chi^{2}(n-1)$$`),
    F('sm07', 'sampling', R`$t$ 分布`,
      R`$t$ 分布的定义`,
      R`若 $Z\sim N(0,1)$，$V\sim\chi^{2}(n)$ 独立，则$$T=\frac{Z}{\sqrt{V/n}}\sim t(n)$$`),
    F('sm08', 'sampling', R`$F$ 分布`,
      R`$F$ 分布的定义与性质`,
      R`若 $U\sim\chi^{2}(m)$、$V\sim\chi^{2}(n)$ 且相互\textbf{独立}，则$$F=\frac{U/m}{V/n}\sim F(m,n)$$
其中第一自由度 $m$ 对应分子、第二自由度 $n$ 对应分母（\textbf{顺序不可颠倒}）。
\underline{性质}：① $F>0$；
② $\dfrac1F\sim F(n,m)$（倒数互换自由度），故 $F_{1-\alpha}(m,n)=\dfrac{1}{F_{\alpha}(n,m)}$；
③ 若 $T\sim t(n)$，则 $T^{2}\sim F(1,n)$。
\underline{应用}：两正态总体方差比 $F=\dfrac{S_{1}^{2}/\sigma_{1}^{2}}{S_{2}^{2}/\sigma_{2}^{2}}$；单因素方差分析 $F=\dfrac{SSA/(k-1)}{SSE/(n-k)}\sim F(k-1,\ n-k)$。`),
    F('sm09', 'sampling', '上侧分位数',
      R`上侧分位数的定义`,
      R`$z_{\alpha}$ 满足 $P(Z>z_{\alpha})=\alpha$；$t_{\alpha}$、$\chi^{2}_{\alpha}$、$F_{\alpha}$ 同理。`),
    F('sm10', 'sampling', '三大抽样分布关系',
      R`三大抽样分布的关系`,
      R`标准正态平方和 $\to\chi^{2}$；正态与 $\sqrt{\chi^{2}/n}$ 之商 $\to t$；两个 $\chi^{2}$ 之比 $\to F$。`),

    // ============ 参数估计 ============
    F('est01', 'estimation', '点估计与估计量',
      R`点估计与估计量`,
      R`用样本统计量 $\hat{\theta}(X_{1},\dots,X_{n})$ 估计总体参数 $\theta$。`),
    F('est02', 'estimation', '无偏性',
      R`无偏性`,
      R`$$E(\hat{\theta})=\theta$$`),
    F('est04', 'estimation', '一致性',
      R`一致性（相合性）`,
      R`$$\hat{\theta}_{n}\ \overset{P}{\longrightarrow}\ \theta$$`),
    F('est05', 'estimation', '矩估计',
      R`叙述矩估计的基本思想`,
      R`**令样本矩等于总体矩，建立方程解得参数的估计量。**\underline{步骤}：设有 $k$ 个未知参数，取总体 $E(X)$、$E(X^2)$、…、$E(X^k)$，令其分别等于样本原点矩 $A_1=\bar X$、$A_2=\frac1n\sum X_i^2$、…，解出 $\hat\theta$。\underline{特点}：计算简单、通常\textbf{相合}；但可能\textbf{无解/多解/不唯一}，且不一定有效。\underline{易混}：矩估计与最大似然结果\textbf{常不相同}（如二阶矩估计用 $A_2$ 时样本方差用 $\frac1n\sum(X_i-\bar X)^2$ 而非 $S^2=\frac{1}{n-1}\sum$）；低阶矩信息少，高阶矩含更多分布信息但噪声大。\underline{应用}：先求 $E(X)$、$E(X^2)$（或利用方差等式）建立若干方程，再联立解参。`),
    F('est06', 'estimation', '最大似然估计',
      R`叙述最大似然估计的基本思想与求解步骤`,
      R`**思想**：把样本联合密度（或分布律）看成参数 $\theta$ 的函数——似然函数 $L(\theta)=\prod f(x_i;\theta)$，取使已观测样本出现概率最大的 $\theta$。
**步骤**：① 写 $L(\theta)$；
② 取对数 $\ell=\ln L$；
③ 解得分方程 $\partial\ell/\partial\theta=0$（多参数联立）；
④ 验证是最大值并检查边界。
**不变性**：若 $\eta=g(\theta)$，则 $\hat\eta=g(\hat\theta)$。
**易错**：支撑含 $\theta$（如 $U(0,\theta)$）时==不能求导==，须直接最大化；多峰时需比较各驻点。`),
    F('est07', 'estimation', '置信区间',
      R`置信区间与置信水平`,
      R`$$P(\theta_{1}<\theta<\theta_{2})=1-\alpha$$（$1-\alpha$ 为置信水平）`),
    F('est08', 'estimation', '均值区间（方差已知）',
      R`正态总体均值区间（$\sigma^{2}$ 已知）`,
      R`$$\bar{X}\pm z_{\alpha/2}\,\frac{\sigma}{\sqrt{n}}$$`),
    F('est09', 'estimation', '均值区间（方差未知）',
      R`正态总体均值区间（$\sigma^{2}$ 未知）`,
      R`$$\bar{X}\pm t_{\alpha/2}(n-1)\,\frac{S}{\sqrt{n}}$$`),
    F('est10', 'estimation', '方差区间',
      R`正态总体方差的置信区间`,
      R`$$\left(\frac{(n-1)S^{2}}{\chi^{2}_{\alpha/2}(n-1)},\ \frac{(n-1)S^{2}}{\chi^{2}_{1-\alpha/2}(n-1)}\right)$$`),
    F('est11', 'estimation', '样本均值与方差独立',
      R`正态总体中 $\bar{X}$ 与 $S^{2}$ 的关系`,
      R`$X\sim N(\mu,\sigma^{2})$ 时，$\bar{X}$ 与 $S^{2}$ 相互独立。`),
    F('est12', 'estimation', '似然函数',
      R`似然函数的定义`,
      R`$$L(\theta)=\prod_{i=1}^{n}f(x_{i};\theta)$$`),
    F('est13', 'estimation', '估计量评选标准',
      R`评价估计量的三个标准`,
      R`无偏性、有效性、一致性。
- **无偏**：$E(\hat\theta)=\theta$；**相合**：$n\to\infty$ 时 $\hat\theta\overset{P}{\to}\theta$。
- **有效**：须同为无偏再比方差，$D(\hat\theta_1)\le D(\hat\theta_2)$ 者更有效，相对有效性 $e=D(\hat\theta_2)/D(\hat\theta_1)$。三层次：**UMVUE**＝无偏中方差一致最小；**有效估计**＝方差达 C-R 下界 $\frac{1}{nI(\theta)}$ 的无偏估计（必为 UMVUE，有效率 $\le1$）；**渐近有效**＝大样本达界（MLE 典型性质）。
- **均方误差**：$\mathrm{MSE}=D(\hat\theta)+b^{2}$（$b=E\hat\theta-\theta$），允许「略偏但更集中」——估正态 $\sigma^{2}$ 时 $\frac1n\sum(X_i-\bar X)^2$ 有偏但 MSE 小于 $S^{2}$；以偏换方差＝岭回归/正则化。判别路线：无偏 → 比方差 → 跨类比 MSE。`),

    // ============ 假设检验 ============
    F('test01', 'testing', '假设检验思想',
      R`假设检验的基本思想`,
      R`小概率原理：先假定 $H_{0}$ 成立，若样本结果是小概率事件则拒绝 $H_{0}$。`),
    F('test02', 'testing', '原假设与备择假设',
      R`原假设与备择假设`,
      R`$H_{0}$ 原假设（待检验的假设），$H_{1}$ 备择假设。`),
    F('test03', 'testing', '两类错误',
      R`假设检验的两类错误`,
      R`**第一类（弃真）：** $P(\text{拒 }H_{0}\,|\,H_{0}\text{ 真})=\alpha$；第二类（取伪）：$\beta$。`),
    F('test04', 'testing', '显著性水平',
      R`显著性水平 $\alpha$ 的含义与取值`,
      R`显著性水平 $\alpha$ 是\textbf{允许犯第一类错误（弃真）的概率上限}，即 $P(\text{拒绝 }H_{0}\,|\,H_{0}\text{ 真})\le\alpha$。常取 $0.05$，也可取 $0.01$ 或 $0.10$。
- 检验规则：当 $p$ 值 $<\alpha$，或检验统计量落入拒绝域，则\textbf{拒绝} $H_{0}$（结果“显著”）；否则“不显著”。
- $\alpha$ 越小越保守（不易拒绝 $H_{0}$），但同时\textbf{增大}第二类错误 $\beta$、降低功效 $1-\beta$——两者此消彼长。
① $\alpha$ 是犯第一类错误的“上限”，\textbf{不是}实际犯错概率，也\textbf{不等于} $p$ 值；
② $\alpha$ 与置信水平 $1-\alpha$ 互为余数；
③“显著”不等于“差异大或重要”，只说明差异不太可能由随机误差造成。`),
    F('test05', 'testing', '单侧与双侧检验',
      R`单侧检验与双侧检验`,
      R`双侧 $H_{1}:\mu\ne\mu_{0}$；单侧 $H_{1}:\mu>\mu_{0}$ 或 $H_{1}:\mu<\mu_{0}$。`),
    F('test06', 'testing', R`$Z$ 检验`,
      R`Z 检验（$\sigma^{2}$ 已知的均值检验）`,
      R`$$Z=\frac{\bar{X}-\mu_{0}}{\sigma/\sqrt{n}}\sim N(0,1)$$`),
    F('test07', 'testing', R`$t$ 检验`,
      R`t 检验（$\sigma^{2}$ 未知的均值检验）`,
      R`$$T=\frac{\bar{X}-\mu_{0}}{S/\sqrt{n}}\sim t(n-1)$$`),
    F('test08', 'testing', '方差检验',
      R`$\chi^{2}$ 检验（方差检验）`,
      R`$$\chi^{2}=\frac{(n-1)S^{2}}{\sigma_{0}^{2}}\sim\chi^{2}(n-1)$$`),
    F('test09', 'testing', R`$p$ 值`,
      R`p 值的含义`,
      R`在 $H_{0}$ 下得到当前或更极端结果的概率；$p<\alpha$ 时拒绝 $H_{0}$。`),
    F('test10', 'testing', '拒绝域',
      R`拒绝域`,
      R`使 $H_{0}$ 被拒绝的检验统计量的取值范围。`),
    F('test11', 'testing', '两样本均值检验',
      R`两正态总体均值差检验（方差已知）`,
      R`$$Z=\frac{\bar{X}-\bar{Y}}{\sqrt{\dfrac{\sigma_{1}^{2}}{n_{1}}+\dfrac{\sigma_{2}^{2}}{n_{2}}}}\sim N(0,1)$$`),

    // ============ 方差分析与回归 ============
    F('reg01', 'regress', '单因素方差分析',
      R`单因素方差分析的目的与基本假定`,
      R`**目的：检验多个正态总体均值是否相等：** $H_{0}:\mu_{1}=\mu_{2}=\cdots=\mu_{k}$。
\textbf{三个基本假定}：① 各水平下观测相互独立；
② 各总体服从正态分布；
③ 各总体方差相等（方差齐性）。
逻辑：若 $H_0$ 真，组间波动与组内波动都只反映随机误差，$F=\dfrac{SSA/(k-1)}{SSE/(n-k)}$ 接近 1；$H_0$ 假时组间波动含处理效应，$F$ 显著大于 1。假定不满足时考虑非参数方法或数据变换。`),
    F('reg02', 'regress', '平方和分解',
      R`方差分析的平方和分解`,
      R`$$SST=SSA+SSE$$`),
    F('reg03', 'regress', R`$F$ 统计量`,
      R`方差分析的 F 统计量`,
      R`$$F=\frac{SSA/(k-1)}{SSE/(n-k)}\sim F(k-1,\ n-k)$$`),
    F('reg04', 'regress', '一元线性回归模型',
      R`一元线性回归模型`,
      R`$$y=\alpha+\beta x+\varepsilon,\qquad \varepsilon\sim N(0,\sigma^{2})$$`),
    F('reg05', 'regress', '最小二乘估计的求解与性质',
      R`最小二乘估计（LSE）怎么求？有哪些基本性质？`,
      R`**求解**：最小化 $RSS(\beta)=\|Y-X\beta\|^{2}$，正规方程 $X'X\beta=X'Y$，故 $\hat\beta=(X'X)^{-1}X'Y$（$X$ 列满秩）。
**一元**：$\hat\beta_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^{2}}$，$\hat\beta_0=\bar y-\hat\beta_1\bar x$。
**性质**：残差和为零、残差与 $X$ 各列正交、$\hat Y$ 是 $Y$ 在 $X$ 列空间的投影。
**无偏**：$E(\hat\beta\mid X)=\beta$（需 $E(\varepsilon\mid X)=0$）；$\operatorname{Var}(\hat\beta\mid X)=\sigma^{2}(X'X)^{-1}$。`),
        F('reg06', 'regress', '判定系数 $R^{2}$',
      R`判定系数 $R^2$ 的含义与局限？`,
      R`**定义**：$$R^{2}=\frac{SSR}{SST}=1-\frac{SSE}{SST}$$ 回归可解释的变异占总变异的比例，$0\le R^{2}\le1$。
**调整 $R^{2}$**：$$\bar R^{2}=1-(1-R^{2})\frac{n-1}{n-p-1}$$（$p$ 为自变量个数）——惩罚变量个数，可能为负；跨模型比较用它。
**易混**：① $R^{2}$ 随自变量增多**单调不减**，不能凭它选模型；② 一元回归 $R^{2}=r^{2}$；③ 只度量**线性**拟合，高 $R^{2}$ 不代表因果或设定正确；④ 无截距回归的 $R^{2}$ 口径不同。
**检验**：整体显著性看 $$F=\frac{R^{2}/p}{(1-R^{2})/(n-p-1)}$$，单个系数看 $t$ 检验。`),
    F('rv17', 'dist', '超几何分布',
      R`超几何分布的分布律与期望`,
      R`$$P(X=k)=\frac{C_{M}^{k}\,C_{N-M}^{n-k}}{C_{N}^{n}},\qquad E(X)=n\frac{M}{N}$$
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('rv18', 'dist', '负二项分布',
      R`负二项（帕斯卡）分布的分布律`,
      R`$$P(X=k)=C_{k-1}^{r-1}\,p^{r}(1-p)^{k-r}\quad(k=r,r+1,\dots)$$
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('rv19', 'dist', '伽马分布',
      R`伽马分布 $\mathrm{Ga}(\alpha,\lambda)$ 的密度、期望方差与常用特例是什么？`,
      R`密度：$$f(x)=\frac{\lambda^{\alpha}}{\Gamma(\alpha)}x^{\alpha-1}e^{-\lambda x},\quad x>0,\ \alpha>0,\ \lambda>0,$$
其中 $\Gamma(\alpha)=\int_0^{+\infty}t^{\alpha-1}e^{-t}\,dt$，且 $\Gamma(n)=(n-1)!$。
$E(X)=\dfrac{\alpha}{\lambda}$，$D(X)=\dfrac{\alpha}{\lambda^{2}}$。
特例：$\alpha=1$ 时 $\mathrm{Ga}(1,\lambda)=\mathrm{Exp}(\lambda)$；$\chi^{2}(n)=\mathrm{Ga}\!\left(\dfrac n2,\dfrac12\right)$。
可加性：$X\sim\mathrm{Ga}(\alpha_1,\lambda)$、$Y\sim\mathrm{Ga}(\alpha_2,\lambda)$ 独立 $\Rightarrow X+Y\sim\mathrm{Ga}(\alpha_1+\alpha_2,\lambda)$。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('rv20', 'dist', '泊松定理',
      R`二项分布的泊松近似（泊松定理）`,
      R`当 $n\to\infty$ 且 $np=\lambda$ 时，$$C_{n}^{k}p^{k}(1-p)^{n-k}\to\frac{\lambda^{k}}{k!}e^{-\lambda}$$`),

    // ============ 补充：多维随机变量 ============
    F('rv21', 'dist', '几何分布的无记忆性',
      R`几何分布的无记忆性如何表述？`,
      R`$$P(X>s+t\mid X>s)=P(X>t)$$（$X\sim G(p)$）——已失败 $s$ 次，再等 $t$ 次才成功的概率与从头等待相同。离散几何是连续指数分布无记忆性的离散对应；含义是「每次试验独立、过去不影响未来」。`),
    F('mv10', 'multidim', '连续型条件密度',
      R`连续型条件密度的公式`,
      R`$$f(y\,|\,x)=\frac{f(x,y)}{f_{X}(x)}$$`),
    F('mv11', 'multidim', '离散型和的分布',
      R`独立离散变量和的分布`,
      R`$$P(X+Y=k)=\sum_{i}P(X=i)\,P(Y=k-i)$$`),

    // ============ 补充：数字特征 ============
    F('mv14', 'multidim', '联合分布函数的性质',
      R`联合分布函数有哪些性质？矩形概率如何计算？`,
      R`① 对每个变量**单调不减**、**右连续**；$F(-\infty,y)=F(x,-\infty)=0$，$F(+\infty,+\infty)=1$。
② **矩形概率公式**：$$P(a<X\le b,\ c<Y\le d)=F(b,d)-F(a,d)-F(b,c)+F(a,c)$$（四个顶点交替加减）。
③ 离散型更常用联合分布律表格：边缘分布律按行/列求和，条件分布律用联合除以边缘。`),
    F('mv13', 'multidim', '二维正态：独立与线性组合',
      R`二维正态下「不相关」与「独立」是什么关系？线性组合服从什么分布？`,
      R`对二维正态，**不相关 ⇔ 独立**（$\rho=0$ 即独立）——这是一般随机变量不具备的性质。
线性组合仍正态：$$aX+bY\sim N\left(a\mu_{1}+b\mu_{2},\ a^{2}\sigma_{1}^{2}+b^{2}\sigma_{2}^{2}+2ab\rho\sigma_{1}\sigma_{2}\right)$$。边缘分布仍正态：$X\sim N(\mu_{1},\sigma_{1}^{2})$、$Y\sim N(\mu_{2},\sigma_{2}^{2})$，$\rho$ 只影响相依结构。`),
    F('nc14', 'numchar', '马尔可夫不等式',
      R`马尔可夫不等式`,
      R`若 $X\ge0$，则对任意 $\varepsilon>0$，$$P(X\ge\varepsilon)\le\frac{E(X)}{\varepsilon}$$`),
    F('nc15', 'numchar', '特征函数',
      R`特征函数的定义`,
      R`$$\varphi(t)=E(e^{itX})$$`),
    F('nc16', 'numchar', '矩母函数',
      R`矩母函数的定义、性质与它和特征函数的关系是什么？`,
      R`**定义**：$M_X(t)=E(e^{tX})$，在 $0$ 的某邻域内有限时称矩母函数存在。
**性质**：$M^{(k)}(0)=E(X^{k})$（求矩）；独立和 $M_{X+Y}=M_XM_Y$；$M_{aX+b}(t)=e^{bt}M_X(at)$。
**与特征函数**：$\varphi_X(t)=E(e^{itX})=M_X(it)$，故 $M$ 存在则 $\varphi$ 必存在，反之不然。
**易混**：$M$ 存在需指数阶矩条件，重尾分布（如柯西）没有矩母函数；$M$ 存在时唯一确定分布。`),

    // ============ 补充：抽样分布 ============
    F('sm11', 'sampling', '样本均值的数字特征',
      R`样本均值的期望与方差`,
      R`$$E(\bar{X})=\mu,\qquad D(\bar{X})=\frac{\sigma^{2}}{n}$$`),

    // ============ 补充：参数估计（茆诗松） ============
    F('est14', 'estimation', '充分统计量',
      R`充分统计量的含义`,
      R`统计量 $T$ 若包含样本中关于参数 $\theta$ 的全部信息（条件分布与 $\theta$ 无关），则为充分统计量。`),
    F('est15', 'estimation', '因子分解定理',
      R`因子分解定理（求充分统计量）`,
      R`$$f(x;\theta)=g(T(x),\theta)\cdot h(x)$$`),
    F('est16', 'estimation', '枢轴量法',
      R`枢轴量法的步骤`,
      R`构造分布与参数无关的枢轴量（如 $\frac{\bar X-\mu}{\sigma/\sqrt n}$），由分位数反解出参数的置信区间。`),
    F('est17', 'estimation', '两均值差区间（方差已知）',
      R`两正态总体均值差区间（方差已知）`,
      R`$$\bar{X}-\bar{Y}\pm z_{\alpha/2}\sqrt{\frac{\sigma_{1}^{2}}{n_{1}}+\frac{\sigma_{2}^{2}}{n_{2}}}$$`),
    F('est18', 'estimation', '两均值差区间（方差未知但相等）',
      R`两正态总体均值差区间（方差未知但相等）`,
      R`$$\bar{X}-\bar{Y}\pm t_{\alpha/2}(n_{1}+n_{2}-2)\,S_{w}\sqrt{\frac{1}{n_{1}}+\frac{1}{n_{2}}}$$`),
    F('est19', 'estimation', '两方差比区间',
      R`两正态总体方差比的置信区间`,
      R`$$\left(\frac{S_{1}^{2}/S_{2}^{2}}{F_{\alpha/2}(n_{1}-1,n_{2}-1)},\ \frac{S_{1}^{2}}{S_{2}^{2}}\cdot F_{\alpha/2}(n_{2}-1,n_{1}-1)\right)$$`),
    F('est20', 'estimation', '费希尔信息量',
      R`费希尔信息量的定义`,
      R`$$I(\theta)=E\left[\left(\frac{\partial}{\partial\theta}\ln f(X;\theta)\right)^{2}\right]$$
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('est21', 'estimation', 'C-R 不等式：内容与条件',
      R`克拉默-拉奥不等式（无偏估计方差下界）`,
      R`**正则条件**：参数支撑与 $\theta$ 无关、求导与积分可交换、Fisher 信息 $I(\theta)\in(0,\infty)$。
**无偏情形**：对 $\theta$ 的无偏估计 $\hat\theta$，
$$D(\hat\theta)\ \ge\ \frac{1}{nI(\theta)},\qquad I(\theta)=E\left[\left(\frac{\partial}{\partial\theta}\ln f(X;\theta)\right)^{2}\right]=-E\left[\frac{\partial^{2}}{\partial\theta^{2}}\ln f(X;\theta)\right].$$
**有偏推广**：$D(\hat\theta)\ge\dfrac{[1+b'(\theta)]^{2}}{nI(\theta)}$，其中 $b(\theta)=E\hat\theta-\theta$ 为偏差（无偏时退回上式）。
**用途**：给无偏估计的方差定下界、判断估计量是否「够好」，或据达界条件识别与构造 UMVUE。
**易混**：C-R 给的是**下界**，不保证存在达界的无偏估计；信息量务必用**样本**信息 $nI(\theta)$ 而不是单样本 $I(\theta)$。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),

    // ============ 补充：假设检验 ============
    F('test12', 'testing', R`两均值差 $t$ 检验`,
      R`两正态总体均值差检验（方差未知但相等）`,
      R`$$T=\frac{\bar{X}-\bar{Y}}{S_{w}\sqrt{\dfrac{1}{n_{1}}+\dfrac{1}{n_{2}}}}\sim t(n_{1}+n_{2}-2)$$`),
    F('test13', 'testing', R`两方差比 $F$ 检验`,
      R`两正态总体方差比检验`,
      R`$$F=\frac{S_{1}^{2}}{S_{2}^{2}}\sim F(n_{1}-1,\ n_{2}-1)$$`),
    F('test14', 'testing', '拟合优度检验',
      R`$\chi^{2}$ 拟合优度检验`,
      R`$$\chi^{2}=\sum_{i}\frac{(n_{i}-np_{i})^{2}}{np_{i}}\sim\chi^{2}(k-1)$$`),
    F('test15', 'testing', '检验功效',
      R`检验的功效（势）`,
      R`$$\text{功效}=1-\beta=P(\text{拒绝 }H_{0}\,|\,H_{1}\text{ 为真})$$`),
    F('test16', 'testing', '正态性检验：作图法',
      R`正态性检验的作图法（正态概率纸、Q-Q 图）怎么画、怎么判？`,
      R`**记法**：排序 $x_{(1)}\le\cdots\le x_{(n)}$，经验分位点用修正频率 $\frac{i-0.375}{n+0.25}$。
**正态概率纸**：纵轴修正频率、横轴 $x_{(i)}$ 描点，近似直线则支持正态；明显弯曲提示偏态或厚尾。
**Q-Q 图**：$x_{(i)}$ 对 $\Phi^{-1}\big(\frac{i-0.375}{n+0.25}\big)$ 描点；上凸右偏、下凹左偏，两端偏离提示厚尾；换其他分布可照做，更通用。
**判读**：直线斜率约 $\sigma$、截距约 $\mu$；S 形弯曲提示偏态，两端同时偏离提示峰度异常。
**定位**：图示法只作佐证、无精确 $p$ 值；需精确结论用 Shapiro–Wilk 或 $K$-$S$ 检验。`),
    // ============ 补充：回归分析 ============
    F('reg07', 'regress', '回归系数显著性检验',
      R`回归系数 $\beta$ 的显著性检验`,
      R`$$t=\frac{\hat{\beta}}{s(\hat{\beta})}\sim t(n-2)$$`),
    F('reg08', 'regress', '回归方程显著性检验',
      R`回归方程整体显著性的 F 检验`,
      R`$$F=\frac{SSR/1}{SSE/(n-2)}\sim F(1,\ n-2)$$`),
    F('reg09', 'regress', '回归预测区间',
      R`一元回归在 $x=x_{0}$ 处的预测区间`,
      R`$$\hat{y}_{0}\pm t_{\alpha/2}(n-2)\,s\sqrt{1+\frac{1}{n}+\frac{(x_{0}-\bar{x})^{2}}{\sum(x_{i}-\bar{x})^{2}}}$$`),
    F('reg10', 'regress', '相关系数检验',
      R`相关系数的显著性检验`,
      R`$$t=\frac{r\sqrt{n-2}}{\sqrt{1-r^{2}}}\sim t(n-2)$$`),

    // ============ 补充：真题补卡（统计真题缺口知识点） ============
    F('sx01', 'testing', '两变量相关性检验',
      R`如何检验两个变量是否线性相关（相关系数的显著性检验）？`,
      R`计算样本相关系数 $r=\dfrac{\sum(x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum(x_i-\bar x)^2\sum(y_i-\bar y)^2}}$，检验 $H_0:\rho=0$ 对 $H_1:\rho\ne0$，统计量$$t=\frac{r\sqrt{n-2}}{\sqrt{1-r^2}}\sim t(n-2)$$当 $|t|>t_{\alpha/2}(n-2)$ 时拒绝 $H_0$，认为两变量显著相关。`),
    F('sx02', 'dist', '贝塔分布',
      R`贝塔分布 $\mathrm{Beta}(\alpha,\beta)$ 的密度与数字特征`,
      R`$$f(x)=\frac{x^{\alpha-1}(1-x)^{\beta-1}}{B(\alpha,\beta)}\quad(0<x<1),\qquad B(\alpha,\beta)=\frac{\Gamma(\alpha)\Gamma(\beta)}{\Gamma(\alpha+\beta)}$$$$E(X)=\frac{\alpha}{\alpha+\beta},\qquad D(X)=\frac{\alpha\beta}{(\alpha+\beta)^{2}(\alpha+\beta+1)}$$
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('sx03-2', 'estimation', 'C-R 达界与有效估计',
      R`无偏估计何时达到 C-R 下界？正则条件省掉会怎样？`,
      R`**有效估计**：无偏估计 $\hat\theta$ 的方差达到 C-R 下界 $\frac{1}{nI(\theta)}$ 时称为该参数的**有效估计**，此时它必是 UMVUE。
**达界的充要条件**：得分函数可写成
$$\frac{\partial}{\partial\theta}\ln L(\theta;x)=a(\theta)\,\big[\hat\theta-\theta\big],$$
即似然对 $\theta$ 的依赖只通过 $\hat\theta$ 体现——**指数族**是典型场景（自然充分统计量即达界估计）。
**正则条件不可省**：$U(0,\theta)$ 的支撑含 $\theta$，C-R 不适用、无有效估计，改用充分完全统计量 + Rao-Blackwell / Lehmann-Scheffé 求 UMVUE。
**易混**：达界是识别工具而非「任何无偏估计都能达界」的保证；与「渐近有效」（只要求大样本渐近方差达界）是两回事。`),
    F('sx04', 'estimation', '先验分布与后验分布',
      R`写出贝叶斯方法中后验分布与先验分布、似然函数的关系`,
      R`$$\pi(\theta\mid x)=\frac{\pi(\theta)\,L(\theta;x)}{\int \pi(\theta)\,L(\theta;x)\,d\theta}\ \propto\ \pi(\theta)\,L(\theta;x)$$
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('sy01', 'estimation', '泊松分布的置信区间',
      R`泊松总体参数 $\lambda$ 的置信区间怎么构造？`,
      R`$\lambda$ 的 MLE 为 $\bar X$，且 $E(\bar X)=\lambda$、$D(\bar X)=\lambda/n$。由中心极限定理 $\sqrt n(\bar X-\lambda)/\sqrt{\lambda}\overset{d}{\to}N(0,1)$，用 $\bar X$ 估计方差得近似区间$$\bar X\pm z_{\alpha/2}\sqrt{\frac{\bar X}{n}}$$`),
    F('sy02', 'estimation', '总体比例的置信区间与检验',
      R`大样本下总体比例 $p$ 的置信区间、假设检验与样本量`,
      R`$\hat p=X/n$，近似 $\hat p\ \dot\sim\ N\left(p,\ \dfrac{p(1-p)}{n}\right)$。置信区间$$\hat p\pm z_{\alpha/2}\sqrt{\frac{\hat p(1-\hat p)}{n}}$$检验 $H_0:p=p_0$ 用$$Z=\frac{\hat p-p_0}{\sqrt{p_0(1-p_0)/n}}\sim N(0,1)$$误差 $d$ 下样本量 $n\ge\dfrac{z_{\alpha/2}^{2}\,p(1-p)}{d^{2}}$`),
    F('sy03', 'regress', '对数线性模型与弹性',
      R`对数线性模型 $\ln y=\alpha+\beta\ln x+\varepsilon$ 的 $\beta$ 为什么是弹性？`,
      R`$\beta$ 是 $y$ 对 $x$ 的弹性：$x$ 每变动 $1\%$，$y$ 平均变动 $\beta\%$。令 $\tilde y=\ln y,\ \tilde x=\ln x$，OLS 估计$$\hat\beta=\frac{\sum(\tilde x_i-\bar{\tilde x})(\tilde y_i-\bar{\tilde y})}{\sum(\tilde x_i-\bar{\tilde x})^2}$$当 $E(\varepsilon\,|\,\ln x)=0$（严格外生）时 $\hat\beta$ 无偏。`),
    F('sy04', 'sampling', '经验分布函数',
      R`经验分布函数的定义与用途`,
      R`$$F_n(x)=\frac{1}{n}\sum_{i=1}^{n}I\{X_i\le x\}$$`),
    F('sy05', 'numchar', '泊松分布的 Stein 等式',
      R`泊松分布的 Stein 等式 $E[X\,g(X)]=\lambda\,E[g(X+1)]$ 为什么成立？`,
      R`$$E[Xg(X)]=\lambda\,E[g(X+1)]$$`),
    F('sy06', 'dist', '泊松分布的可加性',
      R`独立泊松随机变量之和的分布；$2X_1$ 是否仍为泊松？`,
      R`若 $X_1\sim P(\mu_1),\,X_2\sim P(\mu_2)$ 独立，则$$X_1+X_2\sim P(\mu_1+\mu_2)$$但 $2X_1$ 不是泊松分布：它只在偶数点取值（$P(2X_1=1)=0$），而泊松分布在每个非负整数上概率均大于 0。`),
    F('sy07', 'estimation', '均值区间估计的样本量确定',
      R`正态总体均值区间估计的样本量公式`,
      R`给定置信水平 $1-\alpha$ 与误差 $d$，样本量$$n\ge\left(\frac{z_{\alpha/2}\,\sigma}{d}\right)^{2}$$（$\sigma$ 已知时向上取整）。`),

    // ============ 补充：扩展知识点卡 ============
    F('xr01', 'dist', '指数分布的无记忆性',
      R`指数分布为什么“无记忆”？写出无记忆性并说明其含义与用途`,
      R`若 $X\sim E(\lambda)$（密度 $f(x)=\lambda e^{-\lambda x},\ x>0$），则对任意 $s,t>0$ 有
$$P(X>s+t\,|\,X>s)=P(X>t)$$
即「已知已使用了 $s$ 小时、还能再用 $t$ 小时的概率，与从零开始用 $t$ 小时相同」——过去的寿命\textbf{不影响}剩余寿命。
\underline{证明}：$P(X>x)=e^{-\lambda x}$，故
$$P(X>s+t\,|\,X>s)=\frac{P(X>s+t)}{P(X>s)}=\frac{e^{-\lambda(s+t)}}{e^{-\lambda s}}=e^{-\lambda t}=P(X>t)$$`),
    F('xr02', 'testing', '似然比检验',
      R`什么是似然比检验？统计量怎么写、拒绝域怎么定？`,
      R`设检验 $H_{0}:\theta\in\Theta_{0}$ 对 $H_{1}:\theta\in\Theta_{1}$（$\Theta=\Theta_{0}\cup\Theta_{1}$）。似然比统计量为
$$\Lambda=\frac{\sup_{\theta\in\Theta_{0}}L(\theta)}{\sup_{\theta\in\Theta}L(\theta)}=\frac{L(\hat\theta_{0})}{L(\hat\theta)}\in[0,1]$$
其中 $\hat\theta$ 为全参数空间上的 MLE，$\hat\theta_{0}$ 为 $H_{0}$ 约束下的 MLE。$\Lambda$ 越小样本越不利于 $H_{0}$，故\textbf{拒绝域}为 $\Lambda<c$（$c$ 由显著性水平 $\alpha$ 定）。
\underline{要点}：无需构造特定枢轴量或正态统计量，适用于一般复合假设。
\underline{易混}：$\Lambda$ 是「$H_{0}$ 下似然最大值与全空间似然最大值之比」，恒 $\le1$。`),
    F('xr02-2', 'testing', '似然比检验的渐近分布与最优性',
      R`似然比统计量的渐近分布是什么？它与 Neyman-Pearson 引理什么关系？`,
      R`**\underline{渐近分布}：** 在正则条件下，$n$ 充分大时
$$-2\ln\Lambda\ \overset{d}{\longrightarrow}\ \chi^{2}(r),\qquad r=\dim\Theta-\dim\Theta_{0},$$
$r$ 是 $H_{0}$ 下被约束掉的自由参数个数；做近似分布时用 $-2\ln\Lambda$ 而非 $\Lambda$ 本身。
\underline{最优性}：似然比检验是 Neyman-Pearson 引理在复合假设下的推广——简单对简单时即为最优势（MP）检验；复合情况常据此构造一致最优（UMP）检验。
\underline{用法}：小样本用精确分布或模拟定 $c$；大样本直接查 $\chi^{2}(r)$ 上侧分位数。
\underline{易混}：$r$ 由参数空间维数之差给出，不是样本量；参数落在边界时渐近分布不再简单是 $\chi^{2}(r)$。`),
    // ============ 解题模板（方法论） ============
    F('xr03', 'estimation', '区间估计与假设检验的选型框架',
      R`面对一道区间估计/假设检验题，如何两步定位该用哪个公式？`,
      R`按“待估（待检）对象 × 已知条件”两步定位。
\underline{一、定对象}：单总体均值 / 单总体方差 / 两总体均值差 / 两总体方差比。
\underline{二、定已知}：方差是否已知、是否配对、样本量是否相等。
① 单均值 $\mu$：$\sigma^{2}$ 已知 $\Rightarrow\dfrac{\bar X-\mu_{0}}{\sigma/\sqrt n}\sim N(0,1)$（$z$ 型）；$\sigma^{2}$ 未知 $\Rightarrow\dfrac{\bar X-\mu_{0}}{S/\sqrt n}\sim t(n-1)$。
\underline{记忆口诀}：\textbf{均值知（方差已知）用 $z$，均值未知用 $t$；方差用 $\chi^{2}$；方差比用 $F$；配对先作差。}
区间估计与假设检验共用同一枢轴量——前者反解参数写区间，后者代入 $H_{0}$ 下的参数值比较。`),
    F('xr03-2', 'estimation', '检验选型：方差、两均值差与两方差比',
      R`单方差、两均值差、两方差比的枢轴量分别怎么写？`,
      R`② 单方差 $\sigma^{2}$：$\dfrac{(n-1)S^{2}}{\sigma_{0}^{2}}\sim\chi^{2}(n-1)$。
③ 两均值差 $\mu_{1}-\mu_{2}$：方差已知 $\Rightarrow z$ 型 $\dfrac{\bar X-\bar Y}{\sqrt{\sigma_{1}^{2}/n_{1}+\sigma_{2}^{2}/n_{2}}}$；方差未知且相等 $\Rightarrow t(n_{1}+n_{2}-2)$（用合并方差 $S_{p}^{2}$）；\textbf{配对数据} $\Rightarrow$ 对差值 $d_{i}=X_{i}-Y_{i}$ 用单样本 $t(n-1)$。
④ 两方差比 $\sigma_{1}^{2}/\sigma_{2}^{2}$：$\dfrac{S_{1}^{2}}{S_{2}^{2}}\sim F(n_{1}-1,\ n_{2}-1)$。
\underline{要点}：方差未知但不等时 $t$ 型需 Welch 修正（自由度不再是 $n_{1}+n_{2}-2$）；区间估计与检验用同一枢轴量，只差反解与代入 $H_{0}$。`),
    F('ts01', 'prob_basic', '概率计算与分布识别流程',
      R`拿到一道概率题，你按什么流程识别分布并计算？`,
      R`① 识别随机试验与变量类型（离散型看分布律、连续型看密度）；
② 判定事件结构：独立 / 互斥 / 条件；
③ 选公式：古典概型、加（乘）法、全概率 / 贝叶斯、分布律或密度积分；
④ 若为已知分布，直接套用其数字特征与标准化；
⑤ 检验结果（概率在 $[0,1]$、密度积分归 $1$）。`),
    F('ts02', 'numchar', '数字特征计算流程',
      R`求期望、方差、协方差、相关系数的标准流程？`,
      R`① 先写清分布 / 密度（含定义域）；
② 期望：定义式 $\sum x_k p_k$ 或 $\int x f(x)\,dx$，善用线性性 $E(aX+b)$；
③ 方差：优先 $D(X)=E(X^2)-[E(X)]^2$，或 $D(aX+b)=a^2D(X)$；
④ 协方差：$\mathrm{Cov}=E(XY)-E(X)E(Y)$，可用双线性；
⑤ 相关系数：$\rho=\mathrm{Cov}/\sqrt{D(X)D(Y)}$；
⑥ 复合函数用 $E[g(X)]$ 定义式或矩母函数。`),
    F('ts03', 'estimation', '参数估计（矩估计 / MLE）流程',
      R`求矩估计与最大似然估计的完整步骤？`,
      R`矩估计：① 求总体原点矩 $E(X^k)$（含参数）；
② 令样本矩 $\dfrac1n\sum X_i^k$ 等于总体矩；
③ 解方程得 $\hat\theta$（注意可能多解、无解）。MLE：① 写似然 $L(\theta)=\prod f(x_i;\theta)$；
② 取对数 $\ln L$；
③ 对 $\theta$ 求导令 $0$；
④ 验证为极大且检查定义域端点 / 边界解（勿漏 $\hat\theta$ 的支撑集约束）；
⑤ 说明唯一性。`),
    F('ts04', 'testing', '假设检验完整流程',
      R`一道假设检验题的标准解题步骤？`,
      R`① 提出 $H_0$ 与 $H_1$（区分单双侧，把“欲证”放备择）；
② 选检验统计量：均值 $\sigma^2$ 已知用 $Z$、未知用 $t$、方差用 $\chi^2$、方差比用 $F$；
③ 定显著性水平 $\alpha$ 与拒绝域 / 临界值；
④ 由样本算统计量（或 $p$ 值）；
⑤ 比较下结论：拒绝 $H_0$（显著）或未拒绝（不显著），用统计语言表述。`),
    F('ts05', 'estimation', '区间估计（枢轴量法）流程',
      R`求参数置信区间的步骤？`,
      R`① 确定待估参数与置信水平 $1-\alpha$；
② 构造枢轴量 $G$（含参数但分布已知且与参数无关）；
③ 由分位数写出 $P(a\le G\le b)=1-\alpha$；
④ 反解不等式得参数范围 $(\theta_L,\ \theta_U)$；
⑤ 代入样本值写区间端点。常见枢轴量：$\dfrac{\bar X-\mu}{\sigma/\sqrt n}\sim N(0,1)$、$\dfrac{\bar X-\mu}{S/\sqrt n}\sim t(n-1)$、$\dfrac{(n-1)S^2}{\sigma^2}\sim\chi^2(n-1)$。`),
    F('ts06', 'regress', '回归与方差分析流程',
      R`方差分析与回归分析的标准流程？`,
      R`**方差分析：① 提 $H_0$：** 各水平均值相等；
② 平方和分解 $SST=SSA+SSE$；
③ 算 $F=\dfrac{SSA/(k-1)}{SSE/(n-k)}$；
④ 与 $F_\alpha(k-1,n-k)$ 比较下结论。回归：① 建模 $y=\alpha+\beta x+\varepsilon$；
② OLS 估 $\hat\beta=\dfrac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}$、$\hat\alpha=\bar y-\hat\beta\bar x$；
③ 显著性检验（系数 $t$ 检验、方程整体 $F$ 检验）；
④ 拟合优度 $R^2$ 与预测区间。`),
    F('ts07', 'dist', '常用分布识别与计算流程',
      R`拿到分布题，如何识别常用分布并套用其性质？`,
      R`① 离散型：$0\text{-}1$ 分布、二项 $B(n,p)$（$n$ 重伯努利）、泊松 $P(\lambda)$、几何 $G(p)$，先写出分布律。
② 连续型：均匀 $U(a,b)$、指数 $E(\lambda)$、正态 $N(\mu,\sigma^2)$，先写出密度与定义域。
③ 套用数字特征：二项 $E=np,\ D=npq$；泊松 $E=D=\lambda$；均匀 $E=\frac{a+b}2,\ D=\frac{(b-a)^2}{12}$；指数 $E=\frac1\lambda,\ D=\frac1{\lambda^2}$；正态 $E=\mu,\ D=\sigma^2$。
④ 标准化：$X\sim N(\mu,\sigma^2)\Rightarrow\frac{X-\mu}{\sigma}\sim N(0,1)$。
⑤ 特殊性质：指数无记忆性；正态线性变换仍正态；泊松可加性。`),
    F('ts08', 'multidim', '二维变量（边缘/条件/独立）流程',
      R`求二维随机变量的边缘、条件分布与独立性判定的流程？`,
      R`① 求边缘：离散型行（列）相加，$P(X=x_i)=\sum_j p_{ij}$；连续型对另一变量积分，$f_X(x)=\int f(x,y)\,dy$。
② 条件分布：$f(y|x)=\frac{f(x,y)}{f_X(x)}$（或 $P(Y=y_j|X=x_i)=\frac{p_{ij}}{p_{i\cdot}}$）。
③ 独立性判定：$f(x,y)=f_X(x)f_Y(y)$ 对一切 $(x,y)$ 成立（或 $F(x,y)=F_X(x)F_Y(y)$）。
④ 联合分布函数 $F(x,y)=\int_{-\infty}^{x}\int_{-\infty}^{y}f(u,v)\,du\,dv$。
⑤ 由边缘求联合：需额外条件（独立或给定相关结构），否则不唯一。`),
    F('ts09', 'limit', '大数定律/中心极限定理应用流程',
      R`用大数定律与中心极限定理做近似计算的流程？`,
      R`① 切比雪夫不等式：$P(|X-\mu|\ge\varepsilon)\le\frac{\sigma^2}{\varepsilon^2}$（只需方差存在，用于粗估）。
② 大数定律：$\bar X\xrightarrow{P}\mu$，样本均值稳定于期望。
③ 中心极限定理：$X_i$ iid 且方差有限，$n$ 大时 $\frac{\sum X_i-n\mu}{\sqrt n\,\sigma}\xrightarrow{d}N(0,1)$，即 $\sum X_i\approx N(n\mu,n\sigma^2)$、$\bar X\approx N(\mu,\frac{\sigma^2}{n})$。
④ 应用：标准化后查标准正态表求概率。
⑤ 二项分布 $B(n,p)$ 用棣莫弗-拉普拉斯：$\frac{X-np}{\sqrt{npq}}\approx N(0,1)$（$n$ 大）。`),

    // ============ 补充：真题补卡（xt 前缀·次序统计量/完备统计/UMVUE/特征函数/泊松过程/大数定律/多种现实计量/非参数/分布拟合） ============
    F('xt01', 'multidim', '次序统计量的分布与联合分布',
      R`次序统计量 $X_{(k)}$ 的密度、联合密度与 $X_{(1)},X_{(n)}$ 的期望怎么求？`,
      R`**单个**：$f_{X_{(k)}}(x)=\frac{n!}{(k-1)!(n-k)!}f(x)[F(x)]^{k-1}[1-F(x)]^{n-k}$。
**全体联合**：$f(x_{(1)},\dots,x_{(n)})=n!\prod_{i=1}^{n}f(x_{(i)})$，$x_{(1)}<\cdots<x_{(n)}$，$n!$ 来自全排列。
**两端期望**：$E[X_{(1)}]=\int n f(x)[1-F(x)]^{n-1}x\,dx$，$E[X_{(n)}]=\int n f(x)[F(x)]^{n-1}x\,dx$；$U(0,1)$ 时 $E[X_{(k)}]=\frac{k}{n+1}$。
**易混**：密度只在有序区域成立；$X_{(k)}$ 与 $X_{(j)}$ 不独立，联合密度带 $n!$ 与区域约束。`),
    F('xt02', 'multidim', '均匀分布次序统计量与贝塔分布',
      R`均匀总体 $U(0,1)$ 的第 $k$ 个次序统计量服从什么分布？`,
      R`$X_{(k)}\sim\mathrm{Beta}(k,\ n-k+1)$，即
$$f_{X_{(k)}}(x)=\frac{n!}{(k-1)!(n-k)!}x^{k-1}(1-x)^{n-k},\qquad 0<x<1$$
$$E(X_{(k)})=\frac{k}{n+1},\qquad \mathrm{Var}(X_{(k)})=\frac{k(n-k+1)}{(n+1)^{2}(n+2)}$$
关键事实：对\textbf{任意}连续总体 $X$，$F(X)\sim U(0,1)$，故 $F(X_{(k)})\sim\mathrm{Beta}(k,\ n-k+1)$——均匀分布次序统计量是研究一般连续总体次序统计量的“标尺”。
**相关结论**：极差 $X_{(n)}-X_{(1)}$ 的分布为 $\mathrm{Beta}(n-1,\ 2)$；均匀分布次序统计量常与极值、截尾寿命问题相连。`),
    F('xt04', 'estimation', '充分统计量与因子分解定理',
      R`如何用因子分解定理判断一个统计量是否充分？判定步骤是什么？`,
      R`**定义**：$T=T(X)$ 是 $\theta$ 的充分统计量 $\iff$ 给定 $T$ 后样本的条件分布与 $\theta$ 无关（$T$ 含样本中关于 $\theta$ 的**全部**信息）。
**因子分解定理**：$T$ 充分 $\iff$ 联合密度可分解
$$f(x;\theta)=g\big(T(x),\theta\big)\cdot h(x)$$
（$g$ 只含 $T$ 与 $\theta$，$h$ 不含 $\theta$）。这是判定充分性的**唯一判据**。
**判定步骤**：① 写联合密度 $\prod_i f(x_i;\theta)$；
② 把含 $\theta$ 的因子整理成「$T(x)$ 与 $\theta$」的乘积 $g$；
③ 其余与 $\theta$ 无关者归入 $h$。
**例**：$f(x;\theta)=\theta(1-\theta)^{x}$（$x=0,1,2,\dots$），联合密度 $=\theta^{n}(1-\theta)^{\sum x_i}\cdot1$ $\Rightarrow$ $T=\sum_i X_i$ 是 $\theta$ 的充分统计量。`),
    F('xt04-2', 'estimation', '充分统计量的不唯一与完全性',
      R`充分统计量唯一吗？什么是最小充分统计量？充分与完全有何区别？`,
      R`**不唯一**：充分统计量的单值函数仍充分（如 $T=\sum_i X_i$ 与 $\bar X$ 都充分）；其中「压到最简」的是**最小充分统计量**，由因子分解得到的 $T$ 再取单值函数即得，须按**函数关系**判断而不能只比维数。
**指数族结论**：$f(x;\theta)=h(x)c(\theta)\exp\{\pi(\theta)t(x)\}$ $\Rightarrow$ $T=\sum_i t(x_i)$ 是充分统计量，指数族还给出**完全充分**统计量。
**完全性的用途**：保证 UMVUE 的唯一性（配合 Lehmann-Scheffé），也是 Basu 定理证独立性的条件。
**易混**：充分 $\ne$ 完全——完全性是与 $E_\theta[g(T)]=0\ \forall\theta$ 有关的更强条件。`),
    F('xt05', 'estimation', '完备统计量',
      R`什么是完备统计量？如何用指数族判定完备性？它与充分统计量如何配合得到 UMVUE？`,
      R`统计量 $T$ 称为\textbf{完备}（complete）的，若对任意函数 $g$，由 $E_{\theta}[g(T)]=0$ 对一切 $\theta$ 成立，能推出 $g(T)\equiv0$（a.s.）。
\underline{指数族判定}：单参指数族 $f(x;\theta)=h(x)e^{c(\theta)T(x)+d(\theta)}$（$c(\theta)$ 的值域为\textbf{开区间}、含非平凡区间）的 $T=\sum T(x_i)$ 同时是\textbf{充分且完备}的。
\underline{意义}：完备性排除“$T$ 的不能提供任何信息的函数”。若 $T$ \textbf{充分且完备}，则由 \textbf{Lehmann-Scheffé 定理}：设 $\hat\theta$ 是 $g(\theta)$ 的无偏估计且是 $T$ 的函数，则 $\hat\theta$ 是 $g(\theta)$ 的唯一 UMVUE。
常见：$P(\lambda)$ 的 $\sum X_i$、$B(n,p)$ 的 $\sum X_i$、$Exp(\lambda)$ 的 $\bar X$、$U(0,\theta)$ 的 $X_{(n)}$ 均充分完备。`),
    F('xt06', 'estimation', 'UMVUE 与 Lehmann-Scheffé 定理',
      R`求 $\theta$ 的一致最小方差无偏估计（UMVUE）的常用方法`,
      R`\underline{方法一（Lehmann-Scheffé）}：求 $\theta$ 的\textbf{充分}且\textbf{完备}统计量 $T$；再找一个 $g(\theta)$ 的无偏估计 $\hat\theta$ 且它是 $T$ 的函数，则 $\hat\theta$ 为 UMVUE（唯一）。
（等价地：对任一基于 $T$ 的无偏估计，取其在 $T$ 下的\textbf{条件期望}得到 UMVUE。）
\underline{方法二（C-R 下界）}：在正则条件下，若 $\hat\theta$ 无偏且 $\mathrm{Var}(\hat\theta)=\dfrac{1}{nI(\theta)}$ 达到 C-R 下界，则它必为 UMVUE。
\underline{方法三（充分性判别）}：$T$ 是 $\theta$ 的 UMVUE $\iff$ 对任意零的无偏估计 $U$，$\mathrm{Cov}(T,U)=0$。
典型：$B(1,p)$ 中 $p(1-p)$ 的 UMVUE 为 $\dfrac{n}{n-1}\bar X(1-\bar X)$；$P(\lambda)$ 中 $\lambda^3$ 的 UMVUE 为 $\dfrac{T(T-1)(T-2)}{n^{3}}$（$T=\sum X_i$）。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('xt07', 'numchar', '特征函数与矩母函数的一致性',
      R`特征函数与矩母函数的性质如何对照？`,
      R`**存在性**：$\varphi_X(t)=E(e^{itX})$ 对任意随机变量**恒存在**；$M_X(t)=E(e^{tX})$ 只在 $t$ 的某邻域内可能不存在，故普适工具是特征函数。
**性质对照**：① $\varphi(0)=1$、$|\varphi(t)|\le1$、$\varphi(-t)=\overline{\varphi(t)}$；$M(0)=1$，$M$ 存在则 $M(t)>0$。
② 求矩 $E(X^{k})=i^{-k}\varphi^{(k)}(0)=M^{(k)}(0)$。
③ 唯一性：$\varphi$ 或 0 邻域存在的 $M$ 唯一决定分布。
④ 可加：$X,Y$ 独立 $\Rightarrow \varphi_{X+Y}=\varphi_X\varphi_Y$、$M_{X+Y}=M_XM_Y$。
**应用**：求独立和的分布、证可加性，用 $\varphi^{(k)}(0)=i^kEX^k$ 算矩。
**易混**：$\varphi_{X+Y}=\varphi_X\varphi_Y$ **推不出**独立（反例 $X=Y\sim \mathrm{Cauchy}$），判独立须用**联合**特征函数。`),
    F('xt08', 'dist', '泊松过程',
      R`什么是强度为 $\lambda$ 的泊松过程？求 $E[N(s)\,|\,N(t)]$ 与 $N(t)\,|\,N(s)=n$ 的条件分布`,
      R`计数过程 $\{N(t),t\ge0\}$ 为强度 $\lambda$ 的泊松过程：
① $N(0)=0$；
② \textbf{独立增量}；
③ 任一增量 $N(s)-N(t)\sim P(\lambda(s-t))$（$0\le t<s$）。
由独立增量与增量分布：
$$E[N(s)\,|\,N(t)]=N(t)+\lambda(s-t)$$
当 $0<t<s$ 且给定 $N(s)=n$ 时，$N(t)\,|\,N(s)=n$ 服从\textbf{二项分布}
$$N(t)\,|\,N(s)=n\ \sim\ B\!\left(n,\ \frac{t}{s}\right)$$
（$[0,s]$ 内各到达时刻独立均匀分布在 $[0,s]$ 上，落入 $[0,t]$ 的概率为 $\dfrac{t}{s}$。）
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('xt08-2', 'dist', '泊松过程的合成与到达间隔',
      R`两个泊松过程相加是什么过程？到达间隔与到达时刻服从什么分布？`,
      R`**\underline{合成}：** 两\textbf{独立}泊松过程之和仍为泊松过程，强度相加（$\lambda_1+\lambda_2$）——但把一个泊松过程按概率 $p$ 随机稀疏，得到的仍是泊松过程，强度为 $\lambda p$（稀疏性/随机选择）。
\underline{到达间隔}：相邻到达间隔 $T_i$ 独立同分布 $\sim Exp(\lambda)$；第 $n$ 个到达时刻 $\tau_n=\sum_{i=1}^{n}T_i\sim\Gamma(n,\lambda)$。
\underline{含义}：由无记忆性，当前时刻之后「重新开始计时」，这与指数间隔互为因果。
\underline{易混}：独立增量是「不重叠区间」独立，不是「任意两区间」独立；泊松过程是计数过程，均值函数 $\Lambda(t)=\lambda t$ 线性增长。`),
    F('xt10', 'regress', '多元回归 OLS 的抽样分布',
      R`多元回归 OLS 估计量的抽样分布是什么？`,
      R`**模型**：$Y=X\beta+\varepsilon$，$\varepsilon\mid X\sim N(0,\sigma^{2}I)$，$X$ 列满秩，$p=\operatorname{rank}(X)$。
**系数**：$\hat\beta=(X'X)^{-1}X'Y$，$E\hat\beta=\beta$，$\operatorname{Var}(\hat\beta)=\sigma^{2}(X'X)^{-1}$，$\hat\beta\sim N(\beta,\sigma^{2}(X'X)^{-1})$。
**残差**：$e=(I-P)Y$，$RSS=e'e$，$RSS/\sigma^{2}\sim\chi^{2}(n-p)$。
**独立**：$\hat\beta$ 与 $RSS$ 独立（正态下系数空间与残差空间正交）。
**检验**：$t_j=\frac{\hat\beta_j-\beta_j}{\sqrt{\hat\sigma^{2}[(X'X)^{-1}]_{jj}}}$，$\hat\sigma^{2}=RSS/(n-p)$。`),
    F('xt11', 'regress', '多重共线性',
      R`什么是多重共线性？后果与诊断各是什么？`,
      R`**定义**：自变量间存在（近似）线性关系，使 $X^{T}X$ 接近奇异。
**后果**：OLS 仍无偏，但 $\hat\beta$ 方差放大、估计不稳定、符号可能反常，$t$ 检验失效。
**诊断**：两两相关系数高；$VIF_j=\frac{1}{1-R_j^{2}}>10$（$R_j^{2}$ 为 $x_j$ 对其余自变量回归的判定系数）；整体 $F$ 显著而各 $t$ 均不显著。
**处理**：删/并高相关变量、主成分回归、岭回归、增加样本量。
**易混**：共线性不破坏无偏性，只放大方差；$VIF$ 大不等于必须删变量，要看经济含义。`),
    F('xt12', 'regress', '异方差与 White 检验',
      R`线性回归中什么是异方差？简述 White（怀特）检验的步骤与用途`,
      R`**异方差指扰动项方差非常数：** $E(\varepsilon_i^{2})=\sigma_i^{2}\ne\cdots$，违背同方差假设（$E(\varepsilon^{2})=\sigma^{2}$）与无自相关（$\mathrm{Cov}(\varepsilon_i,\varepsilon_j)=0$）。
\underline{后果}：OLS 仍\textbf{无偏、一致}，但 $\hat\beta$ 的方差估计有偏，$t/F$ 检验失效。
\underline{White 检验}（检验 $H_0$：同方差）：① OLS 回归得残差 $\hat e_i$；
② 以 $\hat e_i^{2}$ 对一切解释变量及其平方、交叉项作辅助回归；
③ 用辅助回归判定系数 $R^{2}$ 构造 $W=nR^{2}\sim\chi^{2}(p)$（$p$ 为辅助回归自变量个数），$W>\chi^{2}_{\alpha}(p)$ 则拒绝同方差。
\underline{处理}：方差形式已知用加权最小二乘（WLS/GLS）；未知用 White 一致稳健标准误（或可行 GLS）。特例：线性概率模型 $y\in\{0,1\}$ 必有异方差。`),
    F('xt13', 'testing', '非参数检验与 Wilcoxon 秩和检验',
      R`什么是非参数检验？Wilcoxon 秩和检验的统计量怎么写？`,
      R`**非参数检验**：不依赖总体分布具体形式的推断，用秩、符号等序信息，对分布形态稳健。
**Wilcoxon 秩和**（$H_0:F_X=F_Y$）：合并两样本升序赋秩（相等取平均秩），第一组秩和 $W_X=\sum R(X_i)$；原假设下
$$E(W_X)=\frac{n_1(n_1+n_2+1)}{2},\quad \mathrm{Var}(W_X)=\frac{n_1n_2(n_1+n_2+1)}{12},$$
大样本用 $Z=\frac{W_X-E(W_X)}{\sqrt{\mathrm{Var}(W_X)}}$ 近似 $N(0,1)$。
**拒绝域**：双侧 $|Z|>z_{\alpha/2}$，单侧按方向取分位数。
**易混**：秩和检验比较分布位置而非均值；正态且方差齐时 $t$ 检验功效更高。`),
    F('xt14', 'testing', '分布拟合检验：$K$-$S$ 与 $chi^{2}$',
      R`分布拟合检验的 $\chi^{2}$ 统计量怎么写？与 $K$-$S$ 检验如何取舍？`,
      R`**$\chi^{2}$ 拟合优度**：分 $k$ 组，$n_i$ 为观测频数、$np_i$ 为期望频数，
$$\chi^{2}=\sum_{i=1}^{k}\frac{(n_i-np_i)^{2}}{np_i}\sim\chi^{2}(k-1-r),$$
$r$ 为估计的参数个数（不是 $k-1$）；要求每格期望频数不小于 5，适合大样本与离散数据。
**$K$-$S$**：$D_n=\sup_x|F_n(x)-F_0(x)|$，$F_0$ 参数已知时直接用；参数需估计时用 Lilliefors 修正。
**取舍**：$K$-$S$ 不分组、对小样本更灵敏；$\chi^{2}$ 更通用但依赖分组。
**易混**：自由度漏减 $r$；把 $K$-$S$ 直接用在参数估计后的 $F_0$ 上。`),
    F('xt15', 'testing', '列联表独立性检验（$r\\times c$）',
      R`$r\times c$ 列联表独立性检验的原理与统计量怎么写？`,
      R`**\underline{设定}：** 两个分类变量 $X,Y$ 分别取 $m,n$ 种值，观测频数 $N_{ij}$（$i=1..m,j=1..n$），行合计 $N_{i\cdot}$、列合计 $N_{\cdot j}$、总 $N$。$H_0$：$X$ 与 $Y$ 独立。
\underline{原理}：独立时应有 $\dfrac{N_{ij}}{N}\approx\dfrac{N_{i\cdot}}{N}\cdot\dfrac{N_{\cdot j}}{N}$，即期望频数
$$\hat e_{ij}=\dfrac{N_{i\cdot}N_{\cdot j}}{N},\qquad \chi^{2}=\sum_{i=1}^{m}\sum_{j=1}^{n}\frac{(N_{ij}-\hat e_{ij})^{2}}{\hat e_{ij}}\sim\chi^{2}((m-1)(n-1)).$$
$\chi^{2}>\chi^{2}_{\alpha}((m-1)(n-1))$ 则拒绝 $H_0$，认为 $X,Y$ 不独立。`),
    F('xt15-2', 'testing', '$2\times2$ 列联表的校正与关联强度',
      R`$2\times2$ 列联表有什么特殊性？Yates 校正与 Fisher 精确检验什么时候用？`,
      R`\underline{$2\times2$ 特例}：自由度 $=(2-1)(2-1)=1$；可用\textbf{连续性校正}（Yates）
$$\chi^{2}=\sum_{i,j}\dfrac{(|N_{ij}-\hat e_{ij}|-\tfrac12)^{2}}{\hat e_{ij}},$$
因为 $\chi^{2}$ 是连续分布而频数离散，校正后更接近名义水平。
\underline{关联强度}：$\varphi=\sqrt{\chi^{2}/N}$（$2\times2$ 时与 $\phi$ 系数一致），$r\\times c$ 表用 Cramér's $V=\sqrt{\chi^{2}/(N\min(m-1,n-1))}$。
\underline{适用条件}：一般要求所有 $\hat e_{ij}\ge5$；出现小期望频数时合并类，$2\times2$ 且样本量小则改用 \textbf{Fisher 精确检验}（不依赖渐近分布）。
\underline{易混}：拒绝独立性只说明「有相关」，不说明因果或相关方向；自由度 $(m-1)(n-1)$ 不是 $mn-1$。`),
    F('xt16', 'testing', '卡方同质性检验',
      R`卡方同质性检验与独立性检验有什么区别？`,
      R`**同质性检验**：有 $r$ 个总体，各自独立抽样（样本量 $n_i$ 事先固定），按同一个分类变量分成 $c$ 类，检验各总体的分布是否相同。
**独立性检验**：只从一个总体抽样，同时记录两个分类变量，检验两者是否独立。
**统计量同形**：$$\chi^{2}=\sum_{i=1}^{r}\sum_{j=1}^{c}\frac{(O_{ij}-E_{ij})^{2}}{E_{ij}},\qquad E_{ij}=\frac{R_iC_j}{N},\qquad df=(r-1)(c-1).$$
**区别在抽样设计**：同质性是「行固定、列随机」，独立性是「总数固定、行列都随机」；统计量与拒绝域相同，结论表述不同——「各总体分布相同」与「两变量相互独立」。
**后续**：同质性检验拒绝后，可做卡方分割或两两比较，并用 Bonferroni 控制族错误率。`),
    // ============ 套路卡（ys） ============
    F('ys01', 'dist', '求随机变量函数的分布：一维套路',
      R`求一维随机变量函数的分布，总体思路与关键步骤是什么？`,
      R`**\underline{一维}：** 
\textbf{① 分布函数法}（通用）：先求 $F_Y(y)=P(g(X)\le y)=P\big(X\in g^{-1}(-\infty,y]\big)$，再对 $y$ 求导得 $f_Y(y)=F'_Y(y)$。
\textbf{② 公式法}（$y=g(x)$ 单调可导）：$f_Y(y)=f_X\big(g^{-1}(y)\big)\big|(g^{-1}(y))'\big|$；线性 $Y=aX+b$ 直接 $f_Y(y)=\frac1{|a|}f_X\big(\frac{y-b}{a}\big)$。
\underline{关键}：① 先定 $y$ 的\textbf{取值支撑集}（分段写）；
② 把 $P(g(X)\le y)$ 化成关于 $X$ 的事件；
③ 求导勿漏链式法则；
④ 非线性变换按奇偶/分段处理。`),
    F('ys01-2', 'multidim', '求随机变量函数的分布：多维套路',
      R`求二维函数 $Z=g(X,Y)$ 的分布有哪三条路？各用在什么场合？`,
      R`**\underline{多维}：** \textbf{① 分布函数法}：$F_Z(z)=P(g(X,Y)\le z)$，再对 $z$ 求导（通用，适合 $g$ 含 $\max/\min$ 等不可逆情形）。
\textbf{② 卷积}（独立和）：$f_{X+Y}(z)=\int f_X(x)f_Y(z-x)\,dx$，积分范围由 $z$ 与支撑集共同确定。
\textbf{③ 雅可比}（可逆变换 $(X,Y)\to(U,V)$）：$f_{U,V}=f_{X,Y}(x,y)\,|J|$；只求 $Z=g(X,Y)$ 时可引入辅助变量凑可逆变换，最后对辅助变量积分。
\underline{关键}：新变量的支撑集必须重新映射、分段写；卷积与雅可比都要先画/定支撑区域，再积。`),
    F('ys02', 'estimation', '矩估计 vs 极大似然：选型套路',
      R`给定参数估计问题，如何选择矩估计还是极大似然估计？`,
      R`**\textbf{① 看题问}：** 「用样本矩替换总体矩」$\Rightarrow$ 矩估计；「求 MLE / 最大似然估计」$\Rightarrow$ 极大似然。
\textbf{② 看分布}：参数少、$E(X),E(X^2)$ 易算 $\Rightarrow$ 矩估计快捷（指数、泊松）；总体为\textbf{指数族}或要求「相合且有效（达 C-R 下界）」$\Rightarrow$ 极大似然。
\underline{矩估计}：列 $E(X)=\bar X$、$E(X^2)=A_2$ 等方程解出 $\hat\theta$。优：简单、一定\textbf{相合}；缺：可能\textbf{无解/多解/不唯一}、不一定有效。
\underline{易混}：矩估计的「相合」不保证无偏，也不保证唯一。`),
    F('ys02-2', 'estimation', '极大似然估计的写法与优劣',
      R`极大似然估计的标准步骤是什么？有什么优缺点与常见陷阱？`,
      R`**\underline{步骤}：** 写 $L(\theta)=\prod_i f(x_i;\theta)$，取对数 $\ell=\ln L$，解得分方程 $\dfrac{\partial\ell}{\partial\theta}=0$，再验证是极大值。
\underline{边界/支撑集陷阱}：当支撑含参数时导数法失效，MLE 取在边界——如 $U(0,\theta)$ 的 MLE 是 $X_{(n)}$；此时不能直接求导，需在 $\theta\ge X_{(n)}$ 上比较似然。
\underline{优点}：相合、渐近正态、渐近达 C-R 下界（渐近有效）；\underline{缺点}：计算繁、依赖分布假设、小样本可能有偏。
\underline{易混}：两者常不同；有充分完备统计量时 MLE 是充分统计量的函数，且常为 UMVUE；不开正则条件时 MLE 未必渐近正态。`),
    F('ys03', 'estimation', '区间估计：z / t / χ² 判断套路',
      R`区间估计时，如何判断用 z、t 还是 χ² 分布？`,
      R`先问“估什么、已知什么”。\textbf{估 $\mu$}：$\sigma^2$ \textbf{已知}$\Rightarrow z=\frac{\bar X-\mu}{\sigma/\sqrt n}\sim N(0,1)$，区间 $\bar X\pm z_{\alpha/2}\frac{\sigma}{\sqrt n}$；$\sigma^2$ \textbf{未知}$\Rightarrow t=\frac{\bar X-\mu}{S/\sqrt n}\sim t(n-1)$，区间 $\bar X\pm t_{\alpha/2}(n-1)\frac{S}{\sqrt n}$。\textbf{估 $\sigma^2$}：$\frac{(n-1)S^2}{\sigma^2}\sim\chi^2(n-1)$，区间 $\big(\frac{(n-1)S^2}{\chi^2_{\alpha/2}(n-1)},\ \frac{(n-1)S^2}{\chi^2_{1-\alpha/2}(n-1)}\big)$。
\underline{判断口诀}：均值看方差知否（知 $z$、不知 $t$）；方差一律 $\chi^2$；非正态/大样本用中心极限定理的 $z$ 近似。
\underline{易混}：自由度 $n-1$（单样本），勿写成 $n$；双侧用 $\alpha/2$ 分位；方差区间\textbf{两端分位数顺序要反}。`),
    F('ys04', 'testing', '假设检验：单双尾与统计量选型套路',
      R`假设检验如何判断单尾/双尾，并选择统计量？`,
      R`\textbf{① 定单双尾}（看 $H_1$ 方向）：$H_1:\mu\ne\mu_0$ $\Rightarrow$ 双侧 $|T|>t_{\alpha/2}$；$H_1:\mu>\mu_0$ $\Rightarrow$ 右单侧 $T>t_\alpha$；$H_1:\mu<\mu_0$ $\Rightarrow$ 左单侧 $T<-t_\alpha$。
\textbf{② 选统计量}：单均值、$\sigma$ 已知 $\Rightarrow z$ 检验；$\sigma$ 未知 $\Rightarrow t$ 检验；单方差 $\Rightarrow \chi^2$ 检验；两均值（$\sigma$ 已知）$\Rightarrow z$；两均值（$\sigma$ 未知但相等）$\Rightarrow$ 合并方差 $t$；两方差比 $\Rightarrow F$ 检验。
\textbf{③ 判定}：算 $p$ 值与 $\alpha$ 比，或看统计量是否落入拒绝域；\underline{两类错误} $\alpha=P(\text{拒真})$、$\beta=P(\text{取伪})$，$\alpha\downarrow\Rightarrow\beta\uparrow$。
\underline{易混}：单侧 $p$ 值通常是双侧之半；\textbf{配对样本}用差值 $d_i=X_i-Y_i$ 做 $t$ 检验，勿与两独立样本混用。`),
    F('ys05', 'regress', '一元回归建模与诊断套路',
      R`一元线性回归建模与诊断的完整流程是什么？`,
      R`**\textbf{① 建模}：** $Y=\beta_0+\beta_1X+\varepsilon$，$E(\varepsilon)=0,\ \mathrm{Var}(\varepsilon)=\sigma^2,\ \mathrm{Cov}(\varepsilon_i,\varepsilon_j)=0$；OLS：$\hat\beta_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}$，$\hat\beta_0=\bar y-\hat\beta_1\bar x$。
\textbf{② 显著性检验}：系数 $t=\frac{\hat\beta_1}{\hat\sigma/\sqrt{S_{xx}}}$（$H_0:\beta_1=0$）；整体 $F=\frac{\mathrm{SSR}/1}{\mathrm{SSE}/(n-2)}$；\textbf{一元时 $t^2=F$（等价）}。
\textbf{③ 拟合优度}：$R^2=\mathrm{SSR}/\mathrm{SST}=1-\mathrm{SSE}/\mathrm{SST}$。
\textbf{④ 诊断}：残差图 $\Rightarrow$ 异方差/非线性；DW 检验 $\Rightarrow$ 自相关；相关系数/VIF $\Rightarrow$ 共线性；White 检验 $\Rightarrow$ 异方差。
\textbf{⑤ 改进}：异方差$\Rightarrow$ WLS/GLS 或稳健标准误；自相关$\Rightarrow$ 广义差分；共线性$\Rightarrow$ 剔变量/岭回归；非线性$\Rightarrow$ 加二次项/变量变换。`),

    // ============ 广度/计量补全（jj） ============
    F('jj01', 'prob_basic', '几何概型',
      R`几何概型的适用条件与概率计算公式`,
      R`当试验结果与\textbf{可测区域（长度/面积/体积）}一一对应、样本点在 $\Omega$ 上\textbf{均匀}（等可能）分布时，
$$P(A)=\frac{m(A)}{m(\Omega)}=\frac{\text{$A$ 的长度(面积/体积)}}{\text{$\Omega$ 的长度(面积/体积)}}$$
\underline{适用条件}：① 样本点\textbf{连续}且\textbf{均匀分布}（等可能）；
② 结果集为\textbf{有界可测区域}。\underline{常见}：会面问题、投针（Buffon）、线段分段、随机取点。
\underline{易混}：古典概型用\textbf{计数}（可数、等可能），几何概型用\textbf{测度}（连续、均匀）；若取点\textbf{非均匀}（如密度 $f$ 非常数），不能简单用面积比，需按 $P(A)=\int_A f\,d\mu$。`),
    F('jj02', 'multidim', '二维随机变量的变换（雅可比法）',
      R`二维随机向量 $(X,Y)$ 经可逆变换到 $(U,V)$，如何求其联合密度？`,
      R`设 $(X,Y)\sim f_{X,Y}(x,y)$，$u=g_1(x,y),\ v=g_2(x,y)$ 为\textbf{双射}（可逆），逆函数 $x=h_1(u,v),\ y=h_2(u,v)$，则
$$f_{U,V}(u,v)=f_{X,Y}\big(h_1(u,v),h_2(u,v)\big)\cdot|J|$$
其中
$$J=\dfrac{\partial(x,y)}{\partial(u,v)}=\begin{vmatrix}\dfrac{\partial x}{\partial u}&\dfrac{\partial x}{\partial v}\\[2pt]\dfrac{\partial y}{\partial u}&\dfrac{\partial y}{\partial v}\end{vmatrix}.$$
\underline{易混}：$J$ 是「$x,y$ 对 $u,v$ 的偏导」，与 $\dfrac{\partial(u,v)}{\partial(x,y)}$ 互为倒数，勿写反。`),
    F('jj02-2', 'multidim', '雅可比法的四个关键与辅助变量技巧',
      R`用雅可比法时哪四点最容易错？只求 $Z=g(X,Y)$ 时怎么办？`,
      R`**\underline{四个关键}：** 
① 必须取 $|J|$（雅可比绝对值），行列式可能为负；
② 逆变换须\textbf{唯一}，多值时对多个原像分支\textbf{求和}；
③ 新变量的\textbf{支撑集}由原支撑集映射得到，须\textbf{分段}写出；
④ 密度必须写成 $x=h_1(u,v),y=h_2(u,v)$ 的形式再代入，不能留原变量。
\underline{辅助变量技巧}：只求 $Z=g(X,Y)$ 时，引入一个便于计算的辅助变量 $W$（如 $W=X$）凑成可逆变换，先求 $f_{Z,W}$，再对 $w$ 积分得 $f_Z(z)$。
\underline{易混}：支撑集映射不是简单把不等式里的 $x,y$ 替换掉，边界曲线要逐段解出来；$J=\frac{\partial(u,v)}{\partial(x,y)}$ 时公式里要乘它的倒数而不是它本身。`),
    F('jj03', 'estimation', '成对样本的区间估计与检验',
      R`成对（配对）样本的均值差如何做区间估计与假设检验？`,
      R`对配对观测 $(X_1,Y_1),\dots,(X_n,Y_n)$，令 $D_i=X_i-Y_i$，视 $D_1,\dots,D_n$ 为来自 $N(\mu_D,\sigma_D^2)$ 的样本（$\mu_D=\mu_X-\mu_Y$）。
\underline{区间估计}：$\bar D=\frac1n\sum D_i$，$S_D^2=\frac{1}{n-1}\sum(D_i-\bar D)^2$，则 $\mu_D$ 的 $1-\alpha$ 置信区间
$$\bar D\pm t_{\alpha/2}(n-1)\frac{S_D}{\sqrt n}$$
\underline{检验}：$H_0:\mu_D=0$，$t=\dfrac{\bar D}{S_D/\sqrt n}\sim t(n-1)$，$|t|>t_{\alpha/2}(n-1)$ 拒绝。
\underline{适用}：两样本\textbf{不独立}、来自同一对象或匹配对象（前后对照、双胞胎、A/H 上市），配对可\textbf{消除个体差异}、提高功效。
\underline{易混}：把\textbf{配对样本当两独立样本}合并方差是常见错误；配对 $t$ 要求差值 $D_i$ 近似正态（大样本放宽）。`),
    F('jj06', 'regress', '高斯-马尔可夫定理',
      R`高斯-马尔可夫定理（Gauss–Markov）的条件与结论是什么？`,
      R`**条件**：$Y=X\beta+\varepsilon$，$E(\varepsilon\mid X)=0$，$\operatorname{Var}(\varepsilon\mid X)=\sigma^{2}I$（同方差、无自相关），$X$ 列满秩。
**结论**：OLS 估计 $\hat\beta$ 在 $\beta$ 的一切线性无偏估计中方差最小——BLUE（最佳线性无偏估计）。
**要点**：不需要正态假设；只要上述矩条件成立，OLS 就是最优线性无偏。
**边界**：异方差或自相关时 OLS 仍无偏但不再有效，应改用 GLS/WLS 或稳健标准误。`),
    F('jj08', 'regress', '异方差的诊断与后果',
      R`如何诊断异方差？存在异方差时 OLS 会受到什么影响？`,
      R`**\underline{诊断}：** 
\textbf{a) 残差图}：绘 $e_i$ 对 $\hat y_i$（或 $x_i$）的散点，若呈「漏斗形/喇叭形」发散则疑异方差。
\textbf{b) White 检验}：辅助回归 $e_i^2$ 对 $x,x^2$ 及交叉项，统计量 $W=nR^2\sim\chi^2(p)$（$p$ 为辅助回归中除常数外的回归元个数），显著则拒绝「同方差」。
\textbf{c) 其他}：Goldfeld-Quandt 检验、BP 检验。
\underline{后果}：OLS 仍\textbf{无偏且一致}，但标准误估计有偏、$t$/$F$ 检验失效，估计\textbf{不再有效}。
\underline{易混}：异方差不破坏无偏性与一致性，只破坏\textbf{有效性}与标准误的正确性。`),
    F('jj08-2', 'regress', '异方差的修正：WLS/GLS 与稳健标准误',
      R`存在异方差时怎么修正？WLS 权重与稳健标准误各解决什么？`,
      R`**WLS/GLS**：若 $\mathrm{Var}(\varepsilon_i)=\sigma^{2}w_i$ 已知，两端除以 $\sqrt{w_i}$ 再 OLS，等价于最小化 $\sum_i(y_i-\beta_0-\beta_1x_i)^{2}/w_i$；$w_i$ 正确时 WLS 是 BLUE。
**方差未知**：用 White 稳健标准误修正 $t$/$F$（不改系数），或先估 $w_i$ 再做 FGLS。
**易混**：权重是 $1/w_i$（方差倒数），不是 $w_i$；稳健标准误不消除异方差，也不改变点估计。`),
    F('jj09', 'regress', '自相关与 DW 检验',
      R`什么是自相关？DW 统计量怎么算、怎么判、有什么局限？`,
      R`**定义**：$\mathrm{Cov}(\varepsilon_i,\varepsilon_j)\ne0$（$i\ne j$），多见于时间序列，常设 AR(1)：$\varepsilon_i=\rho\varepsilon_{i-1}+u_i$。后果是 OLS 仍无偏但不有效、标准误失准、$t$/$F$ 失效。
**DW 检验**：$d=\frac{\sum_{i=2}^{n}(e_i-e_{i-1})^{2}}{\sum e_i^{2}}\approx2(1-\hat\rho)$，$d\in[0,4]$；$d\approx2$ 无自相关，$d<d_L$ 正自相关，$d>4-d_L$ 负自相关。
**局限**：只查一阶；模型含滞后因变量时失效。
**修正**：广义差分、Cochrane–Orcutt、Newey–West 稳健标准误。`),
    F('jj10', 'regress', '内生性与工具变量条件',
      R`什么是内生性？工具变量要满足哪两个条件？2SLS 怎么用？`,
      R`**内生性**：$\mathrm{Cov}(x,\varepsilon)\ne0$，破坏外生条件，OLS 有偏且不一致；来源有遗漏变量、联立方程、测量误差、反向因果。
**IV 两条件**：① 相关性 $\mathrm{Cov}(Z,x)\ne0$；
② 外生性 $\mathrm{Cov}(Z,\varepsilon)=0$，且 $Z$ 只通过 $x$ 影响 $y$。
**2SLS**：第一阶段用 $Z$ 回归 $x$ 得 $\hat x$，第二阶段用 $\hat x$ 代回原方程做 OLS；工具多于内生变量时取最佳工具组合。
**易混**：弱工具造成大偏差；外生性不成立则工具无效；工具变量不是随便找一个与 $x$ 相关的变量。`),
    F('jj11', 'regress', '虚拟变量与交互项',
      R`如何在回归中使用虚拟变量（定性变量）与交互项，并解释系数？`,
      R`**\underline{虚拟变量}：** 把定性变量转成 0/1。若分 $k$ 类，只设 $k-1$ 个虚拟变量（\textbf{基准类取 0}），以免完全共线。系数 $\beta_D$ 表示“该类别相对基准类，均值差 $\beta_D$”。\underline{交互项}：$X\cdot D$体现不同组\textbf{斜率差异}；$X_1\cdot X_2$ 体现\textbf{交叉影响}。
\underline{模型}：$Y=\beta_0+\beta_1X+\beta_2D+\beta_3(X\cdot D)+\varepsilon$。
① $D=0$（基准）：$Y=\beta_0+\beta_1X$；
② $D=1$：$Y=(\beta_0+\beta_2)+(\beta_1+\beta_3)X$。
故 $\beta_2$=两组\textbf{截距}之差，$\beta_3$=两组\textbf{斜率}之差。
\underline{注意}：加入交互后 $\beta_1$ 是\textbf{基准组}（$D=0$）的斜率，\textbf{不是}全体平均效果；交互项显著才说明组间斜率/影响不同。`),
    F('jj12', 'regress', '模型设定与变量选择的必要性',
      R`建立多元回归模型时为什么要进行变量选择？选错变量有什么后果？`,
      R`**\underline{必要性}：** 需在「解释力」与「简洁」之间权衡——
- 加入\textbf{多余变量}：损失自由度、增大估计方差、可能造成共线性，且 $R^2$ 必然虚高（$R^2$ 对变量个数单调不减）。
- \textbf{遗漏重要变量}：产生\textbf{遗漏变量偏差}，估计有偏且不一致；偏差方向取决于遗漏变量与已含变量的相关性。
\underline{权衡口径}：调正 $\bar R^2$ 对变量个数作惩罚；AIC/BIC 在拟合与复杂度间折中；检验单个系数显著性用 $t$、联合显著性用 $F$。
\underline{易混}：$R^2$ 增大不等于模型更好——加了无关变量 $R^2$ 也会上升，故要做变量选择、看调整后的准则。`),
    F('jj12-2', 'regress', '变量选择方法：向前 / 向后 / 逐步',
      R`向前、向后、逐步选择各怎么做？判据与风险是什么？`,
      R`**向前**：从常数项起逐个加入最显著变量，直到无可加。
**向后**：从全模型起逐个剔除最不显著变量，直到剩余都显著。
**逐步**：前进与后退结合，每加入一个再检验并剔除变得不显著的。
**判据**：调整 $R^{2}$、AIC/BIC（越小越好）、$F$ 检验/$p$ 值、VIF。
**风险**：数据驱动易过拟合，反复选择使 $p$ 值被低估；应以理论与经济含义为先。`),
    F('test17', 'testing', '两类错误与样本量的确定',
      R`简述假设检验的两类错误及其概率关系；若要同时控制显著性水平 $\alpha$ 并把犯 Ⅱ 类错误的概率压到 $\beta$，应如何确定样本量？`,
      R`**\textbf{两类错误}：** Ⅰ 类错误——$H_0$ 为真却拒绝，$P(\text{Ⅰ 类})=\alpha$（显著性水平）；Ⅱ 类错误——$H_0$ 不真却不拒绝，$P(\text{Ⅱ 类})=\beta$（$1-\beta$ 称检验功效）。
\underline{关系}：$n$ 固定时 $\alpha$ 与 $\beta$ 此消彼长（$\alpha$ 越小临界值越靠外，越难拒绝、$\beta$ 越大）；同时压低两者的唯一途径是\underline{增大样本量} $n$。
\underline{样本量公式}（正态总体、单侧检验、可检测差异 $\delta$）：$$n=\left[\dfrac{(z_\alpha+z_\beta)\,\sigma}{\delta}\right]^{2}\quad(\text{双侧用 } z_{\alpha/2})$$ 
\textbf{易混}：$p$ 值是在给定数据下犯 Ⅰ 类错误的条件度量，与 $\beta$ 无关；功效分析要在收集数据前做。`),
    // ============ 补充：茆诗松教材补全（v1.35.0） ============
    F('pb13', 'prob_basic', '相互独立与两两独立',
      R`相互独立与两两独立的区别`,
      R`**\textbf{两两独立}：** $P(AB)=P(A)P(B)$、$P(AC)=P(A)P(C)$、$P(BC)=P(B)P(C)$ 三式成立。
\textbf{相互独立}：以上三式\textbf{再加} $P(ABC)=P(A)P(B)P(C)$，共四式。
相互独立 $\Rightarrow$ 两两独立，\textbf{反之不成立}。经典反例：掷两枚均匀硬币，$A$=第一枚正面、$B$=第二枚正面、$C$=两枚结果相同——两两独立，但 $P(ABC)=\frac14\ne\frac18=\frac12\cdot\frac12\cdot\frac12$。
- 两两独立时 $P(ABC)$ 可能大于、小于或等于 $P(A)P(B)P(C)$——必须单独验证。
- 实际推断常默认「相互独立」：题目说「独立重复」即指相互独立。`),
    F('ll08', 'limit', '依概率收敛与按分布收敛',
      R`依概率收敛与按分布收敛的定义及关系`,
      R`**\textbf{依概率收敛}：** $\forall\varepsilon>0$，$P(|X_n-X|\ge\varepsilon)\to 0\ (n\to\infty)$，记 $X_n\overset{P}{\longrightarrow}X$——$X_n$ 大幅偏离 $X$ 的可能性随 $n$ 消失。
\textbf{按分布收敛}（弱收敛）：$X_n$ 的分布函数在 $X$ 的每个连续点处收敛于 $F(x)$，记 $X_n\overset{d}{\longrightarrow}X$——只看分布形状。
- 关系：依概率收敛 $\Rightarrow$ 按分布收敛，反之\textbf{不成立}（$X$ 与 $-X$ 同分布即可作反例）。
- 两大极限定理的严格语言：大数定律 = $\bar X_n\overset{P}{\to}\mu$（依概率）；中心极限定理 = 标准化和 $\overset{d}{\to}N(0,1)$（按分布）。
- 依概率收敛的证明主力工具是切比雪夫不等式。`),
    F('ll09', 'limit', '李雅普诺夫中心极限定理',
      R`不同分布下的中心极限定理（李雅普诺夫）`,
      R`设 $X_1,\dots,X_n$ \textbf{相互独立但可不同分布}，期望与方差都存在且方差一致有界，则当 $n$ 充分大：$$\frac{\sum_{i=1}^{n}X_i-\sum_{i=1}^{n}E(X_i)}{\sqrt{\sum_{i=1}^{n}D(X_i)}}\ \overset{\text{近似}}{\sim}\ N(0,1)$$
- 与林德伯格-列维定理（独立同分布）的区别：李雅普诺夫\textbf{不要求同分布}——只要每个 $X_i$ 的方差在总方差中占比都不大（无单项主导），标准化和仍近似正态。
- 直觉：多种来源的独立微小干扰叠加（测量误差 = 仪器误差 + 环境误差 + 人为误差……），总效应趋于正态。
- 应用：不同分布独立变量之和的概率计算——分别算出总期望与总方差后直接套用。`),
    F('sm12', 'sampling', '两正态总体的抽样分布',
      R`两个正态总体下常用统计量的分布（抽样分布定理）`,
      R`设 $X_1,\dots,X_m$ 与 $Y_1,\dots,Y_n$ 分别来自 $N(\mu_1,\sigma_1^2)$、$N(\mu_2,\sigma_2^2)$，两样本相互独立：
① \textbf{均值差}：$\bar X-\bar Y\sim N\!\left(\mu_1-\mu_2,\ \dfrac{\sigma_1^2}{m}+\dfrac{\sigma_2^2}{n}\right)$；
② \textbf{方差相等}（$\sigma_1^2=\sigma_2^2$）时：$$t=\frac{(\bar X-\bar Y)-(\mu_1-\mu_2)}{S_w\sqrt{\dfrac1m+\dfrac1n}}\sim t(m+n-2),\qquad S_w^2=\frac{(m-1)S_1^2+(n-1)S_2^2}{m+n-2}$$（$S_w^2$ 称合并方差/加权平均）
③ \textbf{方差比}：$\dfrac{S_1^2/\sigma_1^2}{S_2^2/\sigma_2^2}\sim F(m-1,\ n-1)$。
是两均值差检验与两方差比检验的抽样分布基础。`),
    F('sm13', 'sampling', '样本中位数与样本极差',
      R`样本中位数与样本极差的定义与用途`,
      R`由次序统计量 $X_{(1)}\le X_{(2)}\le\cdots\le X_{(n)}$ 定义：
\textbf{样本中位数} $Me$：$n$ 为奇数取 $X_{\left(\frac{n+1}{2}\right)}$；$n$ 为偶数取 $\frac{1}{2}\left(X_{\left(\frac n2\right)}+X_{\left(\frac n2+1\right)}\right)$。
\textbf{样本极差} $R$：$X_{(n)}-X_{(1)}$（最大减最小）。
- 中位数对\textbf{离群值稳健}——数据重尾或含异常点时比 $\bar X$ 更能代表中心；正态对称下两者接近。
- 极差是波动的快估计：质量管理中 $\hat\sigma\approx R/d_2$（$d_2$ 查表）；对样本量敏感（$n$ 大时极差高估波动）。
- 与 $\bar X$、$S$ 相比：计算快、稳健，但统计效率低（同等 $n$ 下信息利用不足）。`),
    F('sm14', 'sampling', '频数频率表与直方图',
      R`如何由样本数据作频率直方图？`,
      R`步骤：① 由 $x_{(1)},x_{(n)}$ 确定数据范围；
② 等宽分组（组数经验取 $k\approx\sqrt n$ 或斯特古斯公式）；
③ 数各组的频数 $n_i$，算频率 $f_i=n_i/n$ 与「频率/组距」；
④ 以组距为宽、「频率/组距」为高画矩形。
- \textbf{纵轴必须是频率/组距}：这样各矩形面积 = 组内频率，全部矩形面积之和为 1——直方图整体近似\textbf{密度曲线} $f(x)$（面积法估计分布）。
- 纵轴若用频率，图形形状相同但面积不归一，不能当作密度估计。
- 茎叶图：把每个数据拆成「茎（高位）+ 叶（末位）」按行排列——等价于保留原始数字的直方图，样本量小时信息不丢失。`),
    F('nc18', 'numchar', '偏度与峰度',
      R`偏度系数与峰度系数的定义与解读`,
      R`**\textbf{偏度}（三阶标准化矩）：** $$\mathrm{Sk}=\frac{E[(X-\mu)^3]}{\sigma^3}$$ 衡量\textbf{不对称性}：右偏（右尾长、峰在左）为正；左偏为负；对称分布为 0（正态 $\mathrm{Sk}=0$）。
\textbf{峰度}（四阶标准化矩减 3）：$$\mathrm{Kur}=\frac{E[(X-\mu)^4]}{\sigma^4}-3$$ 衡量\textbf{尾部厚度}（以正态为 0 基准）：$\mathrm{Kur}>0$ 尖峰厚尾（如 $t$ 分布、拉普拉斯分布）；$\mathrm{Kur}<0$ 平峰薄尾（如均匀分布）。
- 快速判断偏态方向：均值与中位数比较——右偏时 $\bar X>Me$（长尾把均值拉向右侧）。
- 样本偏度/样本峰度（用三、四阶样本中心矩代入）是正态性初判的常用统计量。
- \textbf{减 3} 是把正态分布定为 0 基准——有的软件不减（正态报 3），比较数值前先确认定义。`),
    F('nc19', 'numchar', '协方差矩阵',
      R`二维随机变量的协方差矩阵`,
      R`把 $(X,Y)$ 的四个二阶中心矩排成矩阵：$$\Sigma=\begin{pmatrix}\mathrm{Var}(X) & \mathrm{Cov}(X,Y)\\ \mathrm{Cov}(Y,X) & \mathrm{Var}(Y)\end{pmatrix}$$
- 性质：\textbf{对称}、\textbf{半正定}——对任意常向量 $a$，$\mathrm{Var}(a^\top X)=a^\top\Sigma a\ge 0$（线性组合的方差非负）。
- 二维正态的五个参数 $(\mu_1,\mu_2;\sigma_1^2,\sigma_2^2;\rho)$ 中 $\mathrm{Cov}(X,Y)=\rho\,\sigma_1\sigma_2$——由均值向量 + 协方差矩阵完全刻画。
- $n$ 维正态的重要性质：各分量相互独立 $\Leftrightarrow$ $\Sigma$ 为对角阵（两两不相关即独立）——只对正态成立。
- 线性变换：$Y=AX$（$A$ 常数矩阵）时 $\mathrm{Cov}(Y)=A\Sigma A^\top$。`),
        F('est23', 'estimation', '极大似然估计的不变性原则',
      R`极大似然估计的不变性原则`,
      R`若 $\hat\theta$ 是 $\theta$ 的 MLE，则 $g(\theta)$ 的 MLE 就是 $g(\hat\theta)$（$g$ 为任意函数；多对一对应时取使 $L$ 达到最大的那个像点）。
- 免去对 $g(\theta)$ 重新构造似然与求导的麻烦——「先估参数，再代函数」。
- 例：$N(\mu,\sigma^2)$ 中 $\sigma^2$ 的 MLE 为 $\hat\sigma^2=\frac1n\sum(x_i-\bar x)^2$，故标准差 $\sigma$ 的 MLE 即 $\hat\sigma=\sqrt{\hat\sigma^2}$（有偏但 MLE）；$\lambda$ 的 MLE 为 $\bar x$ 时，$e^{-\lambda}$（泊松零概率）的 MLE 即 $e^{-\bar x}$。
- 注意：不变性保证 MLE，\textbf{不}保证无偏——$g(\hat\theta)$ 的期望一般不等于 $g(\theta)$。`),
    F('est24', 'estimation', '单侧置信限',
      R`单侧置信下限与单侧置信上限`,
      R`**实际问题常只需「不低于 / 不高于」一端：** 
① \textbf{单侧置信下限} $\underline\theta$：$P(\theta\ge\underline\theta)=1-\alpha$——如灯泡寿命、合格率的下限；
② \textbf{单侧置信上限} $\bar\theta$：$P(\theta\le\bar\theta)=1-\alpha$——如废品率、有害物含量的上限。
构造：与双侧区间用\textbf{同一个枢轴量}，区别只在把 $\alpha/2$ 换成 $\alpha$。正态 $\sigma^2$ 已知时，$\mu$ 的 $1-\alpha$ 单侧置信下限为 $\bar x-z_{\alpha}\dfrac{\sigma}{\sqrt n}$（双侧区间用 $z_{\alpha/2}$）。
- 与检验的对偶：单侧置信限与同侧的单侧假设检验（水平 $\alpha$）一一对应——下限在 $\mu_0$ 之右 $\Leftrightarrow$ 拒绝 $H_0:\mu\le\mu_0$。`),
    F('reg13', 'regress', '多重比较：LSD 与家族错误率',
      R`方差分析显著后为什么要做多重比较？家族错误率与 Bonferroni 校正是什么？`,
      R`ANOVA 的 $F$ 显著只说明均值不全相等，不指明哪一对不同，需逐对比较，即多重比较。
**家族错误率**：做 $m$ 次独立检验，至少一次误拒的概率为 $1-(1-\alpha)^{m}$，随 $m$ 膨胀；控制的是整族而非单次错误率。
**Bonferroni**：每次用 $\alpha/m$ 作阈值，保证家族错误率不超过 $\alpha$，但保守。
**LSD**：用共同组内方差 $S_w^{2}$ 定临界差，不校正家族错误率，只适合事先指定的少数比较。
Tukey 与 Scheffé 的公式、适用条件见「Tukey HSD 与 Scheffé 的公式与选型」卡。`),
    F('reg14', 'regress', '一元非线性回归',
      R`常见可线性化的一元非线性回归曲线`,
      R`**散点呈曲线形态时：** 选曲线类型 $\to$ \textbf{变量替换}化为线性 $\to$ 最小二乘 $\to$ 反解回原变量。常见曲线：
① 双曲线 $\dfrac1y=a+\dfrac bx$（令 $y'=\dfrac1y,\ x'=\dfrac1x$）；
② 对数曲线 $y=a+b\ln x$（令 $x'=\ln x$）；
③ 指数曲线 $y=ae^{bx}$（两边取对数：$\ln y=\ln a+bx$）；
④ 幂函数曲线 $y=ax^b$（取对数：$\ln y=\ln a+b\ln x$）。
- 选型依据：散点图形态 + 业务机理（如增长饱和选对数、复利式增长选指数）。
- 注意：线性化后拟合的 $R^2$ 是「替换后变量」的判定系数，\textbf{不能}与原尺度的 $R^2$ 直接比较；最终以残差图与业务合理性定案。
- 与对数线性模型（弹性解释）衔接：幂函数取对数后系数 $b$ 即弹性。`),

    // ===== 2.2.0 C1+C2 统计补写（t50） =====
    // ---- pb14 事件域（σ-域）与概率空间 ----
    F('pb14', 'prob_basic', '事件域（σ-域）与概率空间',
      R`事件域（$\sigma$-域）的定义与推论是什么？概率空间由哪三部分组成？`,
      R`**事件域**：$\Omega$ 上的集族 $\mathcal{F}$ 满足 ① $\Omega\in\mathcal{F}$；
② $A\in\mathcal{F}\Rightarrow\bar A\in\mathcal{F}$；
③ 可列并封闭 $A_1,A_2,\dots\in\mathcal{F}\Rightarrow\bigcup A_n\in\mathcal{F}$。
**推论**：对可列交、差、有限并/交封闭，$\varnothing\in\mathcal{F}$。
**概率空间**：$(\Omega,\mathcal{F},P)$ 配套，只有 $A\in\mathcal{F}$ 才谈 $P(A)$；概率有连续性 $A_n\uparrow A\Rightarrow P(A_n)\uparrow P(A)$。
**为什么**：公理化把事件限定为可测集，避免不可测集使概率无从定义；第③条必须是可列并，不能放宽为任意并。`),
    
    // ---- pb16 事件列上下极限 ----
    F('pb16', 'prob_basic', '事件列上下极限',
      R`事件列的上/下极限怎么定义？与概率连续性、Borel–Cantelli 有何联系？`,
      R`**上极限**：$\varlimsup A_n=\{\omega:\omega$ 属于无穷多个 $A_n\}$，记 $A_n\ \mathrm{i.o.}$；**下极限**：$\varliminf A_n=\{\omega:\omega$ 至多不属于有限个 $A_n\}$。
**集合写法**：$\varlimsup A_n=\bigcap_n\bigcup_{k\ge n}A_k$，$\varliminf A_n=\bigcup_n\bigcap_{k\ge n}A_k$；恒有 $\varliminf A_n\subset\varlimsup A_n$。
**单调列**：$A_n\uparrow$ 时极限为 $\bigcup A_n$，$A_n\downarrow$ 时为 $\bigcap A_n$；概率连续即 $P(\lim A_n)=\lim P(A_n)$。
**Borel–Cantelli**：$\sum P(A_n)<\infty$ 时 $P(A_n\ \mathrm{i.o.})=0$；独立且 $\sum P(A_n)=\infty$ 时该概率为 1。
**易混**：上极限是「无穷多次」、下极限是「最终恒发生」，交并顺序别写反。`),
    // ---- pb16-2 概率连续性与 Borel-Cantelli ----------------
    // ---- pb16-3 事件列结论的典型用法 ----------------
    // ---- nc21 特征函数唯一性定理与反演公式 ----
    F('nc21', 'numchar', '特征函数唯一性定理与反演公式',
      R`特征函数的唯一性定理与反演公式各是什么？`,
      R`**唯一性定理**：分布函数由特征函数唯一确定；若 $\varphi_X(t)\equiv\varphi_Y(t)$，则 $X\overset{d}{=}Y$。
**反演公式**：在 $F$ 的连续点 $a<b$，
$$F(b)-F(a)=\frac{1}{2\pi}\lim_{T\to\infty}\int_{-T}^{T}\frac{e^{-ita}-e^{-itb}}{it}\,\varphi(t)\,dt.$$
若 $\int|\varphi|<\infty$，则分布有密度 $f(x)=\frac{1}{2\pi}\int e^{-itx}\varphi(t)\,dt$。
**要点**：唯一性只说同 $\varphi$ 同分布；$\varphi$ 绝对可积是密度存在的充分条件，不是唯一性所需。`),
    // ---- est25 EM 算法的 E 步与 M 步 ----
    F('est25', 'estimation', 'EM 算法的 E 步与 M 步',
      R`EM 算法的 E 步与 M 步各做什么？$Q$ 函数怎样定义、为什么迭代能收敛？`,
      R`**问题**：观测 $Y$ 之外含缺失/隐变量 $Z$ 时，观测似然 $L(\theta;Y)=\int f(Y,z;\theta)\,dz$ 难直接最大化。
**E 步**：在给定 $Y$ 与当前 $\theta^{(t)}$ 下求完全数据对数似然 $\ell_c(\theta)=\ln f(Y,Z;\theta)$ 的条件期望
$$Q(\theta\mid\theta^{(t)})=E_{\theta^{(t)}}[\ell_c(\theta)\mid Y];$$
**M 步**：$\theta^{(t+1)}=\arg\max_\theta Q(\theta\mid\theta^{(t)})$，两步交替至 $Q$ 或观测似然的变化小于阈值。
**收敛**：每轮观测似然不下降（$L(\theta^{(t+1)})\ge L(\theta^{(t)})$），故收敛；但只保证局部最优或鞍点，初值敏感，宜多组初值取最优。
**易混**：$Q$ 用**当前**参数的条件分布求期望，不是观测似然，也不是对 $\theta$ 积分。`),
    // ---- reg15 方差齐性检验：Hartley $F_{max}$ 法 ----
    F('reg15', 'regress', '方差齐性检验：Hartley $F_{max}$ 法',
      R`Hartley $F_{\max}$ 方差齐性检验怎么做？与 Bartlett 检验如何取舍？`,
      R`**设定**：$s$ 个水平、每水平 $r$ 次重复，组内方差 $s_i^{2}$、自由度 $f=r-1$，检验 $H_0:\sigma_1^{2}=\cdots=\sigma_s^{2}$。
**统计量**：$F_{\max}=\frac{\max_i s_i^{2}}{\min_i s_i^{2}}$，超过 $F_{\max,\alpha}(s,f)$ 拒绝；分布只依赖 $(s,f)$，需查表，要求各组样本量相同。
**Bartlett 检验**：用各组方差的对数加权构造 $\chi^{2}$ 统计量，可用于不平衡数据，但对非正态同样敏感。
**取舍**：$F_{\max}$ 简单，$s\le5$ 且样本量相近时稳妥；一般情形优先 Bartlett；两者都怕非正态，拒绝时改用 Welch 或秩检验。
**易混**：它只比最大最小两个方差，不是两方差比的 $F$ 检验。`),
    
    // ---- pb18-2 随机个数 N 的期望与方差 ----------------
    F('pb18-2', 'prob_basic', '随机个数 $N$ 的期望与方差',
      R`令 $N=\sum_i I_{A_i}$ 表示发生的事件个数，$E(N)$ 与 $D(N)$ 怎么算？`,
      R`令 $N=\sum_{i=1}^{n}I_{A_i}$（发生的事件个数），则
$$E(N)=\sum_{i}P(A_i),$$
$$D(N)=\sum_{i}P(A_i)\big(1-P(A_i)\big)+2\sum_{i<j}\big[P(A_iA_j)-P(A_i)P(A_j)\big].$$
**结构**：期望只用到各事件的**边缘**概率；方差多出的成对项 $P(A_iA_j)-P(A_i)P(A_j)$ 正是**协方差**，事件独立时全部为 0，方差退化为 $\sum_i P(A_i)(1-P(A_i))$（二项型）。
**典型场景**：配对问题、生日问题、「至少出现一次」的概率、随机变量的线性组合方差——示性函数把依赖结构压缩为成对项。`),
    // ---- est27 指数族的形式与充分统计量 ----
    F('est27', 'estimation', '指数族的形式与充分统计量',
      R`指数族的标准形式是什么？充分统计量、常见分布归属与好处各是什么？`,
      R`**标准形式**：$f(x;\theta)=h(x)c(\theta)\exp\{\sum_{i=1}^{k}\pi_i(\theta)t_i(x)\}$，$t_i(x)$ 为自然充分统计量，$\pi_i(\theta)$ 为自然参数。
**充分完备**：因子分解定理给出 $T=\sum_j t(X_j)$ 充分；自然参数区域内部时 $T$ 完全充分，是 Lehmann–Scheffé 求 UMVUE 的入口。
**常见归属**：正态（$\sigma^{2}$ 已知）、泊松、二项、负二项、指数、伽马、贝塔均属指数族；$\sigma^{2}$ 未知的正态族**不属**（$c$ 与 $\theta$ 不分离）。
**好处**：充分统计量维数固定；期望、方差可由 $\psi(\theta)=\ln c(\theta)$ 的导数得到；共轭先验易找。
**易混**：指数族不等于指数分布；自然参数空间须为开集。`),
    // ---- est29 辅助统计量与 Basu 定理 ----
    F('est29', 'estimation', '辅助统计量与 Basu 定理',
      R`什么是辅助统计量？Basu 定理的条件、结论与边界是什么？`,
      R`**辅助统计量**：$A(X)$ 的分布不依赖 $\theta$，不含参数信息，与充分统计量恰好互补。
**Basu 定理**：若 $T$ 是 $\theta$ 的完全充分统计量、$A$ 是辅助统计量，则 $T$ 与 $A$ 相互独立（需正则/可测条件）。
**用法**：① 确认 $T$ 充分且完全；
② 证 $A$ 的分布与 $\theta$ 无关；
③ 直接得独立，不必算联合密度。
**经典例**：正态中 $\bar X$ 与 $S^{2}$ 独立；$U(0,\theta)$ 中 $X_{(n)}$ 与 $X_{(1)}/X_{(n)}$ 独立。
**边界**：缺完全性结论不成立（$U(0,\theta)$ 的 $X_{(1)}$ 与 $X_{(n)}$ 并不独立）；辅助统计量不必充分，充分统计量也不必辅助。`),
        
    
    // ---- jj14 无截距项的回归 ----
        F('jj14', 'regress', '无截距项的回归',
      R`模型 $Y_i=\beta X_i+\varepsilon_i$ 的 OLS 解与残差平方和分布是什么？`,
      R`**模型**：$Y_i=\beta X_i+\varepsilon_i,\ i=1,\dots,n$（过原点，无截距项）。
**OLS 解**：最小化 $\sum_i (Y_i-\beta X_i)^{2}$，正规方程 $\sum_i X_i(Y_i-\hat\beta X_i)=0$，得
$$\hat\beta=\frac{\sum_{i=1}^{n}X_iY_i}{\sum_{i=1}^{n}X_i^{2}},\qquad D(\hat\beta)=\frac{\sigma^{2}}{\sum_i X_i^{2}}$$
注意分母是**未中心化**的平方和，与含截距时的 $l_{xx}=\sum(X_i-\bar X)^{2}$ 不同。
**残差平方和分布**：$\dfrac{SSE}{\sigma^{2}}\sim\chi^{2}(n-1)$——自由度是 $n-1$（含截距时为 $n-2$）：无截距时残差不再满足 $\sum e_i=0$，只满足 $\sum X_ie_i=0$ 这一个约束。`),
    // ---- jj14-2 何时可以去掉截距项 ----
    F('jj14-2', 'regress', '何时可以去掉截距项',
      R`什么条件下才该去掉回归的截距项？去掉后有什么后果？`,
      R`**何时可以去掉**：只有当理论上确信 $X,Y$ **完全正比例**（$X=0$ 必有 $E(Y|X=0)=0$）时才去掉。
**后果**：否则截距处的系统性偏置会被强行塞进斜率，$\hat\beta$ 有偏且不一致（除非 $\bar Y=0$ 或真实截距为 0）。
**拟合优度**：去截距后 $R^{2}$ 的定义 $1-SSE/\sum(Y_i-\bar Y)^{2}$ 与含截距情形**不可比**（可能为负），不能再解释为「解释掉均值的比例」。
**易混**：不能因为 $R^2$ 更高就随手删截距；残差自由度是 $n-1$ 而非 $n-2$。`),
        
    
    // ---- jj16 OLS 的投影解释与遗漏变量偏误 ----
            F('jj16', 'regress', 'OLS 的投影解释与遗漏变量偏误',
      R`OLS 的投影（几何）解释是什么？遗漏变量偏误的方向怎么判断？`,
      R`**投影解释**：$P_X=X(X'X)^{-1}X'$ 是向 $\mathrm{span}(X)$ 的**正交投影阵**（$P_X^{2}=P_X$、$P_X'=P_X$），则 $\hat Y=P_XY$、$e=(I-P_X)Y$、$X'e=0$——OLS 是把 $Y$ 垂直投影到 $X$ 张成的子空间。
**易混**：$P=X(X^TX)^{-1}X^T$ 与 $M=I-P$ 都幂等且 $MX=0$；「多放无关变量」只损失效率仍无偏，「漏掉相关变量」才产生偏误。
**遗漏变量偏误方向律**：真实模型含 $X_1,X_2$ 却只回归 $X_1$ 时，偏误符号＝（$X_2$ 对 $Y$ 的净效应符号）×（$X_1,X_2$ 的相关符号）；$X_2$ 与 $X_1$ **正交**时无偏误。`),
    
    
    // ---- est30 共轭先验：定义与 Beta–二项 ----
    F('est30', 'estimation', '共轭先验：定义与 Beta–二项',
      R`什么是共轭先验？Beta–二项、Gamma–泊松、正态–正态的后验各怎么写？`,
      R`**定义**：先验与后验同族，则先验为该似然的共轭先验；后验核＝先验核×似然核。
**Beta–二项**：$\theta\sim Be(a,b)$、$X\mid\theta\sim B(n,\theta)$，成功 $x$ 次 $\Rightarrow\theta\mid x\sim Be(a+x,\,b+n-x)$，$E(\theta\mid x)=\frac{a+x}{a+b+n}$。
**Gamma–泊松**：$\lambda\sim Ga(\alpha,\beta)$、$X_i\sim P(\lambda)$ $\Rightarrow\lambda\mid x\sim Ga(\alpha+\sum x_i,\,\beta+n)$。
**正态–正态**：均值 $\mu\sim N(\mu_0,\tau^{2})$、方差已知时后验仍正态，精度（方差倒数）相加。
**作用与边界**：共轭使后验有闭式、可递推更新；但只是计算便利，不是先验合理性的证明，强先验可压过数据。`),
    // ---- est31 贝叶斯点估计与后验区间 ----
    F('est31', 'estimation', '贝叶斯点估计与后验区间',
      R`贝叶斯点估计怎么定义？后验均值、中位数、最大后验有何区别？`,
      R`**框架**：$\theta$ 视为随机变量，先验 $\pi(\theta)$ 加样本得后验 $\pi(\theta\mid x)\propto\pi(\theta)L(\theta;x)$。
**点估计＝最小后验期望损失**：平方损失 $\Rightarrow$ 后验均值；绝对损失 $\Rightarrow$ 后验中位数；0-1 损失 $\Rightarrow$ 后验众数（MAP，比 MLE 多一个先验项）。
**后验区间**：取后验分位数 $[\theta_{\alpha/2},\theta_{1-\alpha/2}]$，读作「$\theta$ 落入其中的后验概率为 $1-\alpha$」。
**与频率派**：可信区间对参数说概率，置信区间说的是重复抽样覆盖率，二者含义不同；小样本下贝叶斯也能给出概率语句。`),
    // ---- xr04 Neyman-Pearson 引理 ----
        F('xr04', 'testing', 'Neyman-Pearson 引理',
      R`Neyman-Pearson 引理怎么构造最优势检验？离散分布怎么处理水平？`,
      R`**设定**：简单假设 $H_0:\theta=\theta_0$ 对 $H_1:\theta=\theta_1$，似然比 $\Lambda(x)=\dfrac{f(x;\theta_1)}{f(x;\theta_0)}$。
**NP 引理**：给定水平 $\alpha$，最优势（最大功效）检验的拒绝域形如 $\{x:\Lambda(x)\ge k\}$，其中 $k$ 由 $P_{\theta_0}(\Lambda\ge k)\le\alpha$ 定。
**随机化检验**：离散分布时在 $\Lambda=k$ 处以概率 $\gamma$ 拒绝，使 $E_{\theta_0}\phi^{*}=\alpha$——即 $\phi^{*}=1$（$\Lambda>k$）、$=\gamma$（$\Lambda=k$）、$=0$（$\Lambda<k$）。
**操作要点**：先写出 $\Lambda$，再化简为熟悉统计量的单调函数（如 $\bar X$、$\sum X_i$、$X_{(n)}$），最后定临界值。
**易混**：NP 引理只保证「简单对简单」的最优势检验。`),
    // ---- xr04-2 一致最优势检验（UMP）----
    F('xr04-2', 'testing', '一致最优势检验（UMP）',
      R`一致最优势检验的定义是什么？什么条件下存在？`,
      R`**定义**：对复合假设，若同一检验在 $H_1$ 的**每个** $\theta$ 上功效都不小于任意同水平检验，则称**一致最优势检验（UMP）**。
**存在性**：① 单参**指数族** + 单侧假设（$H_0:\theta\le\theta_0$ 对 $H_1:\theta>\theta_0$）在**单调似然比（MLR）**下存在 UMP，拒绝域形如 $\{T(x)\ge c\}$（$T=\sum t(x_i)$ 充分统计量）；
② 双边假设一般**不存在** UMP（$H_1$ 两侧要求相反的拒绝方向），改用**无偏检验（UMPU）**或似然比检验；
③ 非指数族/多参问题常无 UMP。
**易混**：MLR 只是 UMP 存在的充分条件；UMP 要求对一切 $\theta_1\in\Theta_1$ 逐点最优，别与「局部最优」混同。`),
    // ---- xr05 广义似然比统计量与构造步骤 ----
    F('xr05', 'testing', '广义似然比统计量与构造步骤',
      R`广义似然比统计量怎么定义？构造拒绝域的三步是什么？`,
      R`**定义**：$\lambda(x)=\frac{\sup_{\theta\in\Theta_0}L(\theta;x)}{\sup_{\theta\in\Theta}L(\theta;x)}\in[0,1]$，拒绝域取 $\{\lambda\le\lambda_0\}$，等价用 $-2\ln\lambda$。
**三步**：① 求全空间 MLE $\hat\theta$ 与 $H_0$ 下的 MLE $\hat\theta_0$；
② 代入化简为某统计量的单调函数；
③ 用精确分布或渐近 $\chi^{2}$ 定临界值。
**Wilks**：正则条件下 $-2\ln\lambda\xrightarrow{d}\chi^{2}(r)$，$r$ 为约束个数；小样本用精确分布。
**易混**：$\lambda$ 取上确界而非某固定点的似然；含冗余参数时渐近式要修正自由度。`),
    // ---- ll11 Slutsky 定理与收敛的四则运算 ----
    F('ll11', 'limit', 'Slutsky 定理与收敛的四则运算',
      R`Slutsky 定理的内容与成立条件是什么？`,
      R`设 $X_n\xrightarrow{d}X$、$Y_n\xrightarrow{P}c$（常数），则
$$X_n+Y_n\xrightarrow{d}X+c,\quad X_nY_n\xrightarrow{d}cX,\quad \frac{X_n}{Y_n}\xrightarrow{d}\frac{X}{c}\ (c\ne0).$$
**条件**：一个依分布收敛加一个依概率收敛到常数；两者都只有依分布收敛时不能直接套用。
**用途**：把随机分母/尺度换成常数，是 $t$、Wald、$\chi^{2}$ 统计量渐近分布的依据。
**易混**：四则运算归 Slutsky，连续函数变换归连续映射定理。`),
    // ---- ll12 Δ 方法（一阶） ----
    F('ll12', 'limit', 'Δ 方法（一阶）',
      R`一阶 Δ 方法给出什么结论？变换后的渐近方差怎么算？`,
      R`**设定**：$\sqrt n(X_n-\theta)\xrightarrow{d}N(0,\sigma^{2})$，$g$ 在 $\theta$ 可导且 $g'(\theta)\ne0$。
**结论**：$\sqrt n(g(X_n)-g(\theta))\xrightarrow{d}N(0,[g'(\theta)]^{2}\sigma^{2})$，即 $g(X_n)\approx N\big(g(\theta),\frac{[g'(\theta)]^{2}\sigma^{2}}{n}\big)$。
**口诀**：渐近方差＝导数平方×原渐近方差（误差传播的严格版本）。
**例**：$\ln\hat\theta$ 的标准误约 $D(\hat\theta)/\hat\theta$；$g'(\theta)=0$ 时一阶退化，需二阶展开或方差稳定变换。`),
    // ---- ll13 几乎必然收敛的定义与判定 ----
        F('ll13', 'limit', '几乎必然收敛的定义与判定',
      R`几乎必然收敛怎么定义？判定用什么工具？与其它收敛的关系如何？`,
      R`**定义**：$X_n\xrightarrow{a.s.}X\iff P\big(\lim_{n\to\infty}X_n=X\big)=1\iff$ 对任意 $\varepsilon>0$
$$P\Big(\bigcap_{n}\bigcup_{k\ge n}\big\{|X_k-X|\ge\varepsilon\big\}\Big)=0\iff P\big(|X_n-X|\ge\varepsilon\ \mathrm{i.o.}\big)=0,$$
即 $|X_n-X|\ge\varepsilon$ 只发生**有限次**。
**判定（Borel-Cantelli）**：若对每个 $\varepsilon>0$ 有 $\sum_{n}P(|X_n-X|\ge\varepsilon)<\infty$，则 $X_n\xrightarrow{a.s.}X$（最常用的充分条件）。
**与其它收敛的关系**：$a.s.\Rightarrow\xrightarrow{P}$，反之不成立；$L^{p}$ 收敛与 $a.s.$ 收敛互不包含；$\sum_n E|X_n-X|^{p}<\infty$ 可配合马尔可夫不等式推出 $a.s.$ 收敛。
**易混**：$a.s.$ 要求同一条轨道几乎处处收敛，严格强于依概率收敛。`),
    // ---- ll13-2 大数定律：弱与强 ----
    F('ll13-2', 'limit', '大数定律：弱与强',
      R`弱大数定律与强大数定律的条件和结论有何差别？`,
      R`**弱大数定律（LLN）**：$\frac1n\sum X_i\xrightarrow{P}\mu$。辛钦：i.i.d. 且 $E|X_1|<\infty$；切比雪夫形式：两两不相关 + 方差一致有界。
**强大数定律（Kolmogorov）**：i.i.d. 且 $E|X_1|<\infty\Rightarrow\frac1n\sum X_i\xrightarrow{a.s.}E X_1$；条件恰好是「期望有限」。
**经典反例**：i.i.d. 而无期望（Cauchy）时不能 $a.s.$ 收敛——这是强、弱 LLN 条件差异的例证。
**做题口径**：要求「依概率」用切比雪夫或特征函数；要求「概率为 1」用 Borel-Cantelli 或三级数定理；讨论「轨道级」收敛与 $P(\lim_n\bar X_n=\mu)=1$ 用 $a.s.$。`),
    // ---- est32 MLE 的相合性与渐近正态性 ----
    F('est32', 'estimation', 'MLE 的相合性与渐近正态性',
      R`MLE 的相合性、渐近正态性、渐近有效性与不变性各是什么？`,
      R`**正则条件**：参数空间开、密度对 $\theta$ 可导、支撑与 $\theta$ 无关、$0<I(\theta)<\infty$。
**相合**：$\hat\theta_n\xrightarrow{P}\theta$。
**渐近正态**：$\sqrt n(\hat\theta_n-\theta)\xrightarrow{d}N(0,I^{-1}(\theta))$，即 $\hat\theta_n\approx N\big(\theta,\frac{1}{nI(\theta)}\big)$。
**Fisher 信息**：$I(\theta)=E[(\partial_\theta\ln f)^2]=-E[\partial^2_\theta\ln f]$，$n$ 个独立样本为 $nI(\theta)$。
**渐近有效**：方差达到 C-R 下界 $1/(nI(\theta))$；**不变性**：$g(\hat\theta)$ 是 $g(\theta)$ 的 MLE。
**易混**：单样本 $I(\theta)$ 与样本信息 $nI(\theta)$；支撑依赖参数时渐近正态失效。`),
    // ---- jj17 约束回归与线性约束 F 检验 ----
                    F('jj17', 'regress', '约束回归与线性约束 F 检验',
      R`线性约束回归怎么检验？$F$ 统计量的分子分母自由度怎么算？`,
      R`**一般线性约束**：$H_0:R\beta=r$，$R$ 为 $q\times(k+1)$、$\mathrm{rank}(R)=q$；$q$ 为约束个数，$k$ 为解释变量个数（含截距共 $k+1$ 个参数）。
**受约束估计**：在约束下最小化 $SSE$（Lagrange 乘子法或代入消元）得 $\hat\beta_R$ 与 $SSE_R$；无约束 OLS 给 $SSE_U$，恒有 $SSE_R\ge SSE_U$。
**检验统计量**：$$F=\frac{(SSE_R-SSE_U)/q}{SSE_U/(n-k-1)}\ \sim\ F(q,\ n-k-1).$$
**自由度口径（易错）**：分子自由度＝**约束个数** $q=k_U-k_R$，分母自由度＝残差自由度 $n-(k+1)$。
**判读**：$F\ge F_{\alpha}$ 拒绝 $H_0$；$q=1$ 时 $F=t^{2}$。`),
        
    
    F('est06-b', 'estimation', '边界型 MLE：参数出现在支撑里',
      R`参数出现在支撑边界（如 $U(0,\theta)$）时，MLE 怎么求？`,
      R`**识别**：密度可写成 $f(x;\theta)=h(x)I[x\in S(\theta)]$，$\theta$ 藏在示性函数里，$\ln L$ 对 $\theta$ 不可导。
**做法**：不求导，直接最大化似然。$U(0,\theta)$ 时 $L(\theta)=\theta^{-n}I[\theta\ge x_{(n)}]$ 关于 $\theta$ 单调减，故 $\hat\theta=x_{(n)}$。
**同类**：$U(a,b)$ 取 $(\hat a,\hat b)=(x_{(1)},x_{(n)})$；$f=\theta x^{\theta-1}(0<x<1)$ 支撑不含 $\theta$，可正常求导。
**易错**：$\hat\theta=x_{(n)}$ 有偏（$Ex_{(n)}=\frac{n}{n+1}\theta$），无偏需乘 $\frac{n+1}{n}$；示性函数约束不能漏。`),
    F('reg05-b', 'regress', '正规方程与投影解释',
      R`为什么 LSE 满足正规方程？投影（几何）解释怎么证明？`,
      R`**目标函数**：$RSS=(Y-X\beta)'(Y-X\beta)$，对 $\beta$ 求导 $-2X'(Y-X\beta)=0$，得正规方程 $X'X\beta=X'Y$。
**投影**：$X\hat\beta$ 是 $Y$ 在 $\operatorname{span}(X)$ 上的正交投影，残差 $e=Y-X\hat\beta$ 与 $\operatorname{span}(X)$ 正交，即 $X'e=0$。
**算子**：$\hat Y=PY$，$P=X(X'X)^{-1}X'$ 对称幂等；$e=(I-P)Y$。
**推论**：$\operatorname{span}(X)$ 中任一点到 $Y$ 的距离以 $X\hat\beta$ 最小；增加解释变量 $RSS$ 不增。`),
    F('xt10-b', 'regress', 'Var(β̂) 与 E[RSS] 的推导',
      R`怎么推导 $\operatorname{Var}(\hat\beta)=\sigma^{2}(X'X)^{-1}$ 与 $E[RSS]=(n-p)\sigma^{2}$？`,
      R`**方差**：$\hat\beta=\beta+(X'X)^{-1}X'\varepsilon$，故 $\operatorname{Var}(\hat\beta\mid X)=(X'X)^{-1}X'(\sigma^{2}I)X(X'X)^{-1}=\sigma^{2}(X'X)^{-1}$。
**残差**：$e=(I-P)\varepsilon$，$P=X(X'X)^{-1}X'$，$I-P$ 对称幂等，$\operatorname{tr}(P)=p$。
**期望**：$E(RSS)=E[\varepsilon'(I-P)\varepsilon]=\sigma^{2}\operatorname{tr}(I-P)=\sigma^{2}(n-p)$。
**要点**：$\hat\sigma^{2}=RSS/(n-p)$ 无偏；分母是 $n-p$ 而非 $n$，因为估了 $p$ 个参数。`),
    F('jj06-b', 'regress', 'OLS 无偏性与方差的证明',
      R`OLS 的无偏性与方差怎么证明？`,
      R`**无偏**：$\hat\beta=(X'X)^{-1}X'Y=\beta+(X'X)^{-1}X'\varepsilon$，取条件期望 $E(\hat\beta\mid X)=\beta+(X'X)^{-1}X'E(\varepsilon\mid X)=\beta$。
**方差**：$\operatorname{Var}(\hat\beta\mid X)=(X'X)^{-1}X'\operatorname{Var}(\varepsilon\mid X)X(X'X)^{-1}=\sigma^{2}(X'X)^{-1}$。
**线性**：$\hat\beta=AY$，$A=(X'X)^{-1}X'$，是 $Y$ 的线性函数。
**G-M 思路**：任一线性无偏估计 $\tilde\beta=AY$（$AX=I$），$\operatorname{Var}(\tilde\beta)=\sigma^{2}AA'=\sigma^{2}[(X'X)^{-1}+DD']\ge\sigma^{2}(X'X)^{-1}$。`),
    F('mv12', 'multidim', '马尔可夫链：转移矩阵与首达时间',
      R`马尔可夫链的转移矩阵、$n$ 步转移与首达时间怎么算？`,
      R`**定义**：$P(X_{n+1}=j\mid X_n=i,X_{n-1},\dots)=P(X_{n+1}=j\mid X_n=i)=p_{ij}$——未来只依赖现在。
**转移矩阵**：$P=(p_{ij})$ 行和为 $1$；$n$ 步转移概率是 $P^{n}$ 的 $(i,j)$ 元。
**分布**：初始分布 $\pi_0$，则 $\pi_n=\pi_0P^{n}$。
**首达时间**：$T=\min\{n\ge1:X_n=j\}$，$E(T\mid X_0=i)=1+\sum_{k\ne j}p_{ik}E(T\mid X_0=k)$，解线性方程组。
**易错**：$P$ 与 $P^{n}$ 都按“行是出发状态”排列；吸收态 $p_{jj}=1$。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('nc22', 'numchar', '报童模型：随机需求的期望利润最大化',
      R`报童（随机需求、单周期订货）模型怎么求最优订货量？`,
      R`**设定**：订货 $y$，需求 $D$ 的分布函数 $F$，单位进价 $c$、售价 $p$、残值 $s$（$p>c>s$）。
**利润**：$\pi(y)=p\min(D,y)+s(y-D)^{+}-cy$。
**最优**：临界分位数 $F(y^{*})=\frac{p-c}{p-s}$——多订一单位，边际收益 $(p-c)P(D>y)$ 等于边际损失 $(c-s)P(D\le y)$。
**报童版**：成功利润 $6$、失败损失 $a$ 时 $F(y^{*})=\frac{6}{6+a}$，$y^{*}=F^{-1}\big(\frac{6}{6+a}\big)$。
**易混**：$F$ 用需求分布，不是利润分布；离散需求取满足 $F(y)\ge\frac{p-c}{p-s}$ 的最小 $y$。`),
    F('est33', 'estimation', '含个体效应的混合模型：LSE 与 MLE',
      R`面板/混合模型 $Y_{ij}=\alpha_i+\beta x_{ij}+\varepsilon_{ij}$ 的 LSE 与 MLE 怎么求？`,
      R`**模型**：$i=1,\dots,m$ 个体，$j=1,\dots,n$ 期；$\alpha_i$ 为个体效应，$\varepsilon_{ij}$ 独立 $N(0,\sigma^{2})$。
**LSE**：把 $\alpha_i$ 当 $m$ 个参数，设计阵加个体虚拟变量；正规方程给出组内（within）估计
$$\hat\beta=\frac{\sum_i\sum_j(x_{ij}-\bar x_i)(y_{ij}-\bar y_i)}{\sum_i\sum_j(x_{ij}-\bar x_i)^{2}},\qquad \hat\alpha_i=\bar y_i-\hat\beta\bar x_i.$$
**MLE**：正态下 $\hat\beta,\hat\alpha_i$ 与 LSE 相同，$\hat\sigma^{2}=RSS/(mn)$（MLE 除以 $mn$，无偏版本除以 $mn-m-1$）。
**易混**：$\alpha_i$ 固定 vs 随机（随机效应要用 GLS）；自由度别漏掉 $m$ 个个体参数。`),
    F('est34', 'estimation', 'Logistic 回归的对数似然与凹性',
      R`Logistic 回归的似然函数怎么写？为什么 MLE 唯一？`,
      R`**模型**：$\operatorname{logit}p_i=\ln\frac{p_i}{1-p_i}=x_i'\beta$，$p_i=\frac{e^{x_i'\beta}}{1+e^{x_i'\beta}}$，$Y_i\sim B(1,p_i)$。
**对数似然**：$\ell(\beta)=\sum_i\big[y_i\ln p_i+(1-y_i)\ln(1-p_i)\big]=\sum_i\big[y_ix_i'\beta-\ln(1+e^{x_i'\beta})\big]$。
**得分**：$\nabla\ell=\sum_i(y_i-p_i)x_i=X'(y-p)$。
**凹性**：Hessian $=-\sum_i p_i(1-p_i)x_ix_i'=-X'WX$ 负半定，故 $\ell$ 凹；$X$ 列满秩时严格凹，MLE 唯一。
**易混**：Logistic 的 MLE 无闭式，用 Newton/IRLS 迭代。`),
    F('nc23', 'numchar', '蒙特卡洛积分：无偏性与误差',
      R`用蒙特卡洛方法算积分 $\theta=\int f(x)\,dx$ 的原理与误差是什么？`,
      R`**原理**：把积分写成期望 $\theta=\int_0^1 f(u)du=E[f(U)]$，$U\sim U(0,1)$；取 $n$ 个独立 $U_i$，$\hat\theta=\frac1n\sum f(U_i)$。
**性质**：$E\hat\theta=\theta$（无偏）；$\operatorname{Var}(\hat\theta)=\frac1n\operatorname{Var}(f(U))$；由大数定律 $\hat\theta\to\theta$ a.s.。
**误差**：由 CLT，$\hat\theta\approx N\big(\theta,\frac{\hat\sigma^{2}}{n}\big)$，近似 $1-\alpha$ 区间 $\hat\theta\pm z_{\alpha/2}\frac{\hat\sigma}{\sqrt n}$。
**改进**：分层、对偶变量、重要性抽样都能降方差；误差是 $O(n^{-1/2})$，与维数无关。`),
    F('nc24', 'numchar', '重要性抽样：无偏估计与方差',
      R`重要性抽样的估计量为什么无偏？方差与提议分布怎么选？`,
      R`**目标**：$\mu=E[f(Z)]=\int f(z)\,dz$（$Z$ 的密度为 $1$，或写成 $\int\frac{f(z)}{g(z)}g(z)dz$）。
**估计**：取 $Z_i\sim g$（$g>0$ 于 $f$ 的支撑），$\hat\mu=\frac1n\sum\frac{f(Z_i)}{g(Z_i)}$。
**无偏**：$E\hat\mu=\int\frac{f(z)}{g(z)}g(z)dz=\mu$；由大数定律强相合。
**方差**：$\operatorname{Var}(\hat\mu)=\frac1n\big(E\frac{f^{2}(Z)}{g^{2}(Z)}-\mu^{2}\big)$，需 $E[f^{2}/g^{2}]<\infty$。
**选 $g$**：最优 $g\propto|f|$ 时方差为零（不可实现）；实践中选与 $f$ 形状接近、尾部更厚的 $g$。`),
    F('est35', 'estimation', '分位数与可靠寿命的 MLE（不变性）',
      R`总体分位数（如 $P(X>a)=0.05$ 中的 $a$）的 MLE 怎么求？`,
      R`**思路**：分位数是参数的函数 $a=g(\mu,\sigma)$，先求 $\mu,\sigma$ 的 MLE，再用不变性 $\hat a=g(\hat\mu,\hat\sigma)$。
**正态**：$P(X>a)=0.05\Rightarrow a=\mu+z_{0.95}\sigma$，故 $\hat a=\bar X+1.645\hat\sigma$，$\hat\sigma^{2}=\frac1n\sum(X_i-\bar X)^{2}$。
**指数**：$P(X>a)=e^{-\lambda a}=0.05\Rightarrow a=\frac{\ln20}{\lambda}$，故 $\hat a=\ln20\cdot\bar X$。
**区间**：用 Delta 法 $\operatorname{Var}(\hat a)\approx\nabla g'\operatorname{Var}(\hat\theta)\nabla g$ 构造近似区间。
**易错**：$\hat\sigma$ 用除以 $n$ 的 MLE，不是 $n-1$；分位数是参数的函数，须先估参数再用不变性，不能直接对分位数写似然。`),
    F('est36', 'estimation', 'Rao–Blackwell 定理：条件期望改进估计',
      R`Rao–Blackwell 定理怎么用充分统计量改进无偏估计？`,
      R`**定理**：若 $T$ 是 $\theta$ 的充分统计量，$U$ 是 $\theta$ 的无偏估计，令 $U^{*}=E(U\mid T)$，则 $U^{*}$ 仍无偏且 $\operatorname{Var}(U^{*})\le\operatorname{Var}(U)$。
**等号**：当且仅当 $U$ 几乎必然是 $T$ 的函数。
**用法**：先找一个粗糙无偏估计（如示性函数），对充分统计量条件化，得到只依赖 $T$ 的改进估计。
**与 Lehmann–Scheffé 配合**：$T$ 充分完备时，$E(U\mid T)$ 是唯一 UMVUE。
**易错**：条件化只降方差、不改无偏；$T$ 不必完备，完备性用来保证唯一。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('rv22', 'dist', '随机变量的定义',
      R`什么是随机变量？它与样本空间、分布函数是什么关系？`,
      R`**定义**：随机变量 $X$ 是定义在样本空间 $\Omega$ 上的实值函数 $X=X(\omega)$，且对任意实数 $x$，$\{\omega:X(\omega)\le x\}$ 是事件。
**离散型**：取值可列；**连续型**：存在密度 $f$，使 $P(X\in B)=\int_B f(x)\,dx$。
**分布函数**：$F(x)=P(X\le x)$ 完整刻画 $X$ 的分布。
**易混**：随机变量是函数，不是数；要区分 $X(\omega)$ 的取值与 $X$ 的分布。`),

    F('mv15', 'multidim', '二维随机变量的定义',
      R`什么是二维随机变量？联合分布函数如何定义？`,
      R`**定义**：$(X,Y)$ 是定义在 $\Omega$ 上、取值于 $\mathbb{R}^{2}$ 的向量函数，且对任意 $x,y$，$\{X\le x,\ Y\le y\}$ 是事件。
**联合分布函数**：$F(x,y)=P(X\le x,\ Y\le y)$。
**边缘**：$F_X(x)=F(x,+\infty)$，$F_Y(y)=F(+\infty,y)$。
**易混**：联合分布决定边缘分布；边缘分布一般不能决定联合分布（除非独立）。`),

    F('sm15', 'sampling', '统计量与样本矩',
      R`什么是统计量？样本原点矩、样本中心矩如何定义？`,
      R`**统计量**：不含任何未知参数的样本函数 $T(X_1,\dots,X_n)$。
**样本原点矩**：$A_k=\dfrac{1}{n}\sum_{i=1}^{n}X_i^{k}$；**样本中心矩**：$B_k=\dfrac{1}{n}\sum_{i=1}^{n}(X_i-\bar X)^{k}$。
**常用**：$\bar X=A_1$；样本方差 $S^{2}=\dfrac{1}{n-1}\sum_{i=1}^{n}(X_i-\bar X)^{2}$。
**易混**：统计量不能含未知参数；$S^{2}$ 分母取 $n-1$ 才无偏。`),

    F('test19', 'testing', '检验统计量',
      R`什么是检验统计量？它与拒绝域、$p$ 值是什么关系？`,
      R`**定义**：用于检验原假设、只依赖样本且在原假设下有已知分布的统计量。
**拒绝域**：使 $H_0$ 被拒绝的检验统计量取值集合。
**$p$ 值**：在原假设下，检验统计量取到当前值或更极端值的概率。
**易混**：检验统计量与估计量不同，前者要构造已知分布；$p$ 值不是“原假设为真的概率”。`),
  ];


  const META = {
    pb01: [4, '概率基本概念'],
    pb02: [4, '古典概型计算'],
    pb03: [5, '概率计算'],
    pb04: [5, '条件概率计算'],
    pb05: [5, '概率计算（乘法公式）'],
    pb06: [5, '全概率公式应用'],
    pb07: [5, '贝叶斯公式应用'],
    pb08: [4, '事件独立性判定'],
    pb09: [4, '对立事件概率'],
    pb10: [4, '互斥事件概率'],
    pb11: [3, '概率公理'],
    rv01: [5, '分布函数'],
    rv02: [4, '分布函数性质'],
    rv03: [5, '离散型分布律'],
    rv04: [5, '连续型密度'],
    rv05: [4, '0-1 分布'],
    rv06: [5, '二项分布概率计算'],
    rv07: [5, '泊松分布概率计算'],
    rv08: [3, '几何分布'],
    rv09: [5, '均匀分布计算'],
    rv10: [5, '指数分布计算'],
    rv11: [5, '正态分布计算'],
    rv12: [5, '正态标准化'],
    rv13: [4, '标准正态分布'],
    rv14: [4, '离散型函数分布'],
    rv15: [5, '连续型函数分布（分布函数法）'],
    rv16: [4, '正态线性性质'],
    mv01: [5, '二维分布函数'],
    mv02: [5, '边缘分布计算'],
    mv03: [4, '条件分布'],
    mv04: [5, '随机变量独立性'],
    mv05: [4, '二维正态分布'],
    mv06: [5, '卷积公式'],
    mv07: [4, '极值分布'],
    mv08: [4, '二维均匀分布'],
    mv09: [4, '二维函数期望'],
    nc01: [5, '期望计算'],
    nc02: [5, '期望线性性质'],
    nc03: [5, '方差定义'],
    nc04: [5, '方差计算'],
    nc05: [5, '方差性质'],
    nc06: [5, '协方差计算'],
    nc07: [5, '相关系数计算'],
    nc08: [4, '矩的计算'],
    nc10: [4, '独立与不相关'],
    nc11: [3, '条件期望'],
    nc12: [3, '协方差性质'],
    nc13: [5, '分布数字特征汇总'],
    ll01: [4, '切比雪夫大数定律'],
    ll02: [4, '辛钦大数定律'],
    ll03: [4, '伯努利大数定律'],
    ll04: [5, '中心极限定理近似计算'],
    ll05: [4, '二项分布正态近似'],
    ll06: [3, '大数定律与中心极限区别'],
    'll06-2': [3, 'LLN 与 CLT 用法'],
    ll07: [3, '切比雪夫不等式应用'],
    sm01: [4, '总体与样本'],
    sm02: [5, '样本均值'],
    sm03: [5, '样本方差'],
    sm04: [5, '样本均值分布'],
    sm05: [5, '卡方分布'],
    sm06: [5, '样本方差与卡方'],
    sm07: [5, 't 分布'],
    sm08: [4, 'F 分布'],
    sm09: [4, '分位数'],
    sm10: [4, '抽样分布关系'],
    est01: [4, '点估计概念'],
    est02: [5, '无偏性'],
    est04: [4, '一致性'],
    est05: [5, '矩估计'],
    est06: [5, '最大似然估计'],
    est07: [5, '置信区间'],
    est08: [5, '均值区间（方差已知）'],
    est09: [5, '均值区间（方差未知）'],
    est10: [4, '方差区间'],
    est11: [4, '样本均值与方差独立'],
    est12: [4, '似然函数'],
    est13: [4, '估计量评选标准'],
    test01: [5, '假设检验思想'],
    test02: [5, '原假设与备择假设'],
    test03: [5, '两类错误'],
    test04: [4, '显著性水平'],
    test05: [4, '单侧与双侧'],
    test06: [5, 'Z 检验'],
    test07: [5, 't 检验'],
    test08: [4, '方差检验'],
    test09: [4, 'p 值'],
    test10: [4, '拒绝域'],
    test11: [4, '两样本均值检验'],
    reg01: [4, '单因素方差分析'],
    reg02: [4, '平方和分解'],
    reg03: [4, 'F 统计量'],
    reg04: [4, '一元线性回归模型'],
    reg05: [5, '最小二乘估计'],
    reg06: [4, '判定系数'],
    rv17: [3, '超几何分布'],
    rv18: [3, '负二项分布'],
    rv19: [3, '伽马分布'],
    rv20: [4, '二项分布的泊松近似'],
    mv10: [4, '连续型条件密度'],
    mv11: [4, '离散型和的分布'],
    nc14: [4, '马尔可夫不等式'],
    nc15: [3, '特征函数'],
    nc16: [3, '矩母函数'],
    sm11: [5, '样本均值的数字特征'],
    est14: [4, '充分统计量'],
    est15: [4, '因子分解定理'],
    est16: [5, '枢轴量法'],
    est17: [4, '两均值差区间（方差已知）'],
    est18: [4, '两均值差区间（方差未知相等）'],
    est19: [3, '两方差比区间'],
    est20: [3, '费希尔信息量'],
    est21: [3, '克拉默-拉奥下界'],
    test12: [5, '两均值差 t 检验'],
    test13: [4, '两方差比 F 检验'],
    test14: [4, '拟合优度检验'],
    test15: [3, '检验功效'],
    test16: [3, '正态性作图法'],
    test17: [4, '假设检验与样本量'],
    pb13: [4, '相互独立与两两独立'],
    ll08: [4, '依概率收敛'], ll09: [3, '李雅普诺夫CLT'],
    sm12: [5, '两正态总体抽样分布'], sm13: [3, '中位数与极差'], sm14: [3, '直方图'],
    nc18: [3, '偏度与峰度'], nc19: [4, '协方差矩阵'],
    est23: [3, 'MLE不变性'], est24: [3, '单侧置信限'],
    reg13: [3, '多重比较'], reg14: [3, '非线性回归'],
    reg07: [4, '回归系数显著性检验'],
    reg08: [4, '回归方程显著性检验'],
    reg09: [3, '回归预测区间'],
    reg10: [4, '相关系数检验'],
    sx01: [4, '两变量相关性检验'],
    sx02: [3, '贝塔分布计算'],
    sx03: [4, '充分统计量与 C-R 不等式'],
    sx04: [3, '贝叶斯先验后验'],
    sy01: [4, '泊松分布置信区间'],
    sy02: [5, '总体比例区间估计与检验'],
    sy03: [4, '对数线性模型（弹性）'],
    sy04: [4, '经验分布函数'],
    sy05: [4, '泊松Stein等式与矩'],
    sy06: [4, '泊松分布可加性'],
    sy07: [4, '样本量确定'],
    ts01: [5, '解题方法论'],
    ts02: [5, '解题方法论'],
    ts03: [5, '解题方法论'],
    ts04: [5, '解题方法论'],
    ts05: [5, '解题方法论'],
    ts06: [5, '解题方法论'],
    ts07: [5, '解题方法论'],
    ts08: [5, '解题方法论'],
    ts09: [5, '解题方法论'],
    xr01: [4, '指数分布性质'],
    xr02: [4, '似然比检验'],
    xr03: [5, '解题方法论'],
    xt01: [4, '次序统计量密度'],
    xt02: [4, '均匀次序统计量（Beta）'],
    xt04: [4, '充分统计量与因子分解'],
    xt05: [4, '完备统计量'],
    xt06: [5, 'UMVUE 与 C-R 下界'],
    xt07: [4, '特征函数与矩母函数'],
    xt08: [4, '泊松过程'],
    xt10: [4, '多元回归矩阵形式'],
    xt11: [4, '多重共线性'],
    xt12: [4, '异方差与 White 检验'],
    xt13: [4, '非参数检验（秩和）'],
    xt14: [4, '分布拟合检验（K-S/χ²）'],
    xt15: [4, '列联表独立性检验'],
    xt16: [4, '卡方同质性检验'],
    ys01: [5, '解题方法论'], ys02: [5, '解题方法论'], ys03: [5, '解题方法论'], ys04: [5, '解题方法论'], ys05: [5, '解题方法论'],
    jj01: [4, '几何概型计算'], jj02: [4, '二维变换'], jj03: [4, '成对样本区间估计'],
    jj06: [4, '高斯-马尔可夫定理'], jj08: [4, '异方差与 GLS'], jj09: [4, '自相关与 DW'],
    jj10: [4, '工具变量/2SLS'], jj11: [4, '虚拟变量与交互'], jj12: [4, '模型设定与变量选择'],
    pb14: [4, '事件域与事件列极限'],
    pb16: [4, '事件列上下极限'],
    nc21: [4, '特征函数唯一性定理'],
    est25: [4, 'EM 算法（E/M 步）'],
    reg15: [4, '方差齐性检验'],
    'pb18-2': [4, '随机个数 N 的期望与方差'],
    est27: [4, '指数族'],
    est29: [4, '辅助统计量与 Basu'],
    jj14: [4, '无截距项回归'],
    'jj14-2': [4, '去掉截距项的条件'],
    jj16: [2, '投影理论与遗漏变量偏误'],
    est30: [4, '共轭先验'],
    est31: [4, '贝叶斯估计与后验区间'],
    xr04: [4, 'NP 引理与 UMP 检验'],
    'xr04-2': [4, '一致最优势检验'],
    xr05: [4, '似然比检验与 Wilks'],
    ll11: [4, 'Slutsky 定理'],
    ll12: [4, 'Δ 方法'],
    ll13: [3, '强大数定律'],
    'll13-2': [3, '大数定律强弱'],
    est32: [4, 'MLE 渐近性质'],
    jj17: [3, '约束回归 F 检验'],
    'sx03-2': [4, 'C-R 达界与有效估计'],
    'xt04-2': [4, '最小充分与完全性'],
    'll07-2': [3, '切比雪夫不等式用法'],
    'll01-2': [4, '大数定律家族辨析'],
    'xr03-2': [5, '检验选型（方差/两均值）'],
    'ys01-2': [5, '多维函数分布套路'],
    'pb01-2': [4, '事件运算与对偶律'],
    'xr02-2': [4, 'LRT 渐近分布与最优性'],
    'xt08-2': [4, '泊松过程合成与间隔'],
    'xt15-2': [4, '列联表校正与关联强度'],
    'jj02-2': [4, '雅可比法关键与技巧'],
    'jj12-2': [4, '变量选择方法'],
    'jj08-2': [4, '异方差修正（WLS/稳健）'],
    'ys02-2': [5, 'MLE 步骤与陷阱'],
    test18: [3, '概念辨析'],
    est36: [5, 'Rao–Blackwell'],
    est35: [4, '分位数 MLE'],
    nc24: [4, '重要性抽样'],
    nc23: [4, '蒙特卡洛积分'],
    est34: [4, 'Logistic 回归'],
    est33: [5, '混合模型（面板）'],
    nc22: [5, '报童模型'],
    mv12: [4, '马尔可夫链'],
    'jj06-b': [4, 'OLS 无偏性证明'],
    'xt10-b': [4, 'Var(β̂) 推导'],
    'reg05-b': [4, '正规方程与投影'],
    'est06-b': [4, '边界型 MLE'],
    rv21: [4, '几何分布无记忆性'],
    mv13: [4, '二维正态独立与不相关'],
    mv14: [4, '联合分布函数性质'],
  };

  // ============ 经典例题 ============
  // T216：按骨架缺口补充卡的星级/题型
  Object.assign(META, {
    rv22: [4, '概念·随机变量定义'],
    mv15: [4, '概念·二维随机变量'],
    sm15: [4, '概念·统计量与样本矩'],
    test19: [4, '概念·检验统计量']
  });

  const EXAMPLE = {
    "pb01": {"q":"考虑一个包含三个孩子的家庭。假设每个孩子的性别取值服从参数为 $p=\\frac12$ 的伯努利分布（生男、生女的概率均为 $\\frac12$），且各次生育相互独立。求：(1) 该家庭中最多有 1 个女孩的概率；(2) 三个孩子既有男孩又有女孩的概率","a":"样本空间 $\\Omega=\\{BBB,\\ BBG,\\ BGB,\\ GBB,\\ BGG,\\ GBG,\\ GGB,\\ GGG\\}$，$|\\Omega|=2^{3}=8$（古典概型，每个基本事件概率 $\\frac18$）。\n(1) 设 $X$ 为女孩个数，事件 $\\{X\\le1\\}=\\{X=0\\}\\cup\\{X=1\\}$ 是两个互斥事件之并，由加法公式\n$$P(X\\le1)=P(X=0)+P(X=1)=\\frac18+\\frac38=\\frac12$$\n(2) “既有男孩又有女孩”的对立事件是“全是男孩或全是女孩”：\n$$P(B)=1-P(B^{c})=1-\\frac28=\\frac34$$","src":"2026 复旦大学 432 统计学真题"},
    "pb02": {"q":"从 $1,2,\\dots,10$ 中不放回地随机取 3 个数字。求：(1) 最小数字是 5 的概率；(2) 最大数字是 5 的概率","a":"样本点总数 $C_{10}^{3}=120$。\n(1) 最小为 5：必取 5，另两个取自 $\\{6,7,8,9,10\\}$，$P=\\dfrac{C_{5}^{2}}{C_{10}^{3}}=\\dfrac{10}{120}=\\dfrac{1}{12}$。\n(2) 最大为 5：必取 5，另两个取自 $\\{1,2,3,4\\}$，$P=\\dfrac{C_{4}^{2}}{C_{10}^{3}}=\\dfrac{6}{120}=\\dfrac{1}{20}$。","src":"2018 复旦大学 432 统计学真题"},
    "pb03": {"q":"设事件 $A,B,C$ 两两独立，$P(A)=P(B)=P(C)=p<0.5$，$ABC=\\varnothing$，且 $P(A\\cup B\\cup C)=\\frac{9}{16}$。求 $p$","a":"由加法公式（容斥原理）：\n$$P(A\\cup B\\cup C)=P(A)+P(B)+P(C)-P(AB)-P(AC)-P(BC)+P(ABC)$$\n两两独立给出 $P(AB)=P(AC)=P(BC)=p^{2}$，且 $P(ABC)=0$，故\n$$\\frac{9}{16}=3p-3p^{2}\\ \\Rightarrow\\ p=\\frac14\\ \\text{或}\\ \\frac34$$\n由 $p<0.5$ 得 $p=\\dfrac14$。","src":"2017 中国科学技术大学 432 统计学真题"},
    "pb04": {"q":"一家有两个孩子（每个孩子为男或女的概率均为 $\\frac12$，且相互独立）。求：(1) 已知第一个孩子是女孩，第二个孩子也是女孩的概率；(2) 已知至少有一个是女孩，另一个也是女孩的概率","a":"设 $A=$“第一个是女孩”，$B=$“第二个是女孩”。\n(1) 两孩性别独立，$P(B\\,|\\,A)=P(B)=\\dfrac12$。\n(2) “至少一个女孩”有 $\\{$女女, 男女, 女男$\\}$ 三种等可能情形，其中“两个都是女孩”占 1 种，故 $P=\\dfrac13$。\n（用条件概率：$P(\\text{两女}\\,|\\,\\text{至少一女})=\\dfrac{P(\\text{两女})}{P(\\text{至少一女})}=\\dfrac{1/4}{3/4}=\\dfrac13$。）","src":"2020 复旦大学 432 统计学真题"},
    "pb05": {"q":"有一堆球：2 红、3 黑、4 白。随机摸一个球，若为黑色则赢；若为其他颜色则有放回地继续摸，直至重复出现该颜色或黑色为止——若出现第一次摸到的颜色则赢，否则输。求赢的概率","a":"设 $A_k$ 为第 $k$ 次摸球获胜，则 $P(\\text{赢})=\\sum_{k\\ge1}P(A_k)$。第一次摸到黑直接赢：$P(A_1)=\\frac39=\\frac13$。\n第 $k$ 次（$k>1$）赢，由乘法公式需：第一次摸到红或白（且非黑），中间 $k-2$ 次既非黑也非初始色，第 $k$ 次摸回初始色：\n$$P(A_k)=P(R)P(A_k\\,|\\,R)+P(W)P(A_k\\,|\\,W)=\\frac29\\left(\\frac49\\right)^{k-2}\\frac29+\\frac49\\left(\\frac29\\right)^{k-2}\\frac49$$\n故\n$$P(\\text{赢})=\\frac13+\\sum_{k\\ge2}P(A_k)=\\frac13+\\frac{4/81}{1-4/9}+\\frac{16/81}{1-2/9}=\\frac13+\\frac{4}{45}+\\frac{16}{63}=\\frac{71}{105}$$","src":"2018 复旦大学 432 统计学真题"},
    "pb06": {"q":"某工厂甲、乙、丙三个车间生产同一种产品，产量依次占全厂的 45%、35%、20%，各车间次品率分别为 4%、2%、5%。从全厂产品中任取 1 件，求取到次品的概率","a":"由全概率公式：\n$$P(\\text{次品})=0.45\\times0.04+0.35\\times0.02+0.20\\times0.05=0.018+0.007+0.010=0.035$$","src":"考研数学真题（全概率公式）"},
    "pb07": {"q":"接上题，从全厂产品中任取 1 件已知是次品，求它来自甲车间的概率","a":"由贝叶斯公式：\n$$P(\\text{甲}\\,|\\,\\text{次})=\\frac{P(\\text{甲})P(\\text{次}\\,|\\,\\text{甲})}{P(\\text{次})}=\\frac{0.45\\times0.04}{0.035}\\approx0.5143$$","src":"考研数学真题（贝叶斯公式）"},
    "pb08": {"q":"三个人独立地同时破译同一密码，三人能破译的概率分别为 $\\frac15,\\ \\frac13,\\ \\frac14$。求此密码能够被破译的概率","a":"密码被破译 = 至少一人破译。利用独立性取对立事件：\n$$P(\\text{被破译})=1-P(\\text{三人均未破译})=1-\\left(1-\\frac15\\right)\\left(1-\\frac13\\right)\\left(1-\\frac14\\right)=1-\\frac45\\cdot\\frac23\\cdot\\frac34=1-\\frac25=\\frac35$$","src":"2016 复旦大学 432 统计学真题","a2":"巧解（容斥/加法公式）：设 $A,B,C$ 为三人各自破译成功，所求\n$$P(A\\cup B\\cup C)=P(A)+P(B)+P(C)-P(AB)-P(AC)-P(BC)+P(ABC)$$\n由独立性 $=\\dfrac15+\\dfrac13+\\dfrac14-\\dfrac1{15}-\\dfrac1{20}-\\dfrac1{12}+\\dfrac1{60}=\\dfrac35$。"},
    "pb09": {"q":"设 $P(A)=0.3$，且 $A,B$ 互不相容，$P(B)=0.4$，求 $P(B\\,|\\,\\bar{A})$","a":"由 $A,B$ 互不相容，$AB=\\varnothing$，故 $B\\bar{A}=B$。利用对立事件 $\\bar{A}$：\n$$P(B\\,|\\,\\bar{A})=\\frac{P(B\\bar{A})}{P(\\bar{A})}=\\frac{P(B)}{1-P(A)}=\\frac{0.4}{0.7}=\\frac47$$","src":"2022 南开大学 432 统计学真题"},
    "pb11": {"q":"在自然数集 $\\mathbb{N}$ 上定义概率测度：$P(\\{n\\})=\\dfrac{6}{\\pi^{2}n^{2}}$。\\\\\n(1) 对 $p\\in\\mathbb{N}^{+}$，定义 $p\\mathbb{N}^{+}=\\{pk:k\\in\\mathbb{N}^{+}\\}$，求 $P(p\\mathbb{N}^{+})$；\\\\\n(2) 若 $p,q$ 为不相等的质数，证明事件 $p\\mathbb{N}^{+}$ 与 $q\\mathbb{N}^{+}$ 相互独立","a":"(1) 由可列可加性（概率公理）：\n$$P(p\\mathbb{N}^{+})=\\sum_{k=1}^{\\infty}\\frac{6}{\\pi^{2}(pk)^{2}}=\\frac{6}{\\pi^{2}p^{2}}\\sum_{k=1}^{\\infty}\\frac{1}{k^{2}}=\\frac{6}{\\pi^{2}p^{2}}\\cdot\\frac{\\pi^{2}}{6}=\\frac{1}{p^{2}}$$\n(2) $p,q$ 为不同质数时 $p\\mathbb{N}^{+}\\cap q\\mathbb{N}^{+}=pq\\mathbb{N}^{+}$，故\n$$P(p\\mathbb{N}^{+}\\cap q\\mathbb{N}^{+})=P(pq\\mathbb{N}^{+})=\\frac{1}{p^{2}q^{2}}=P(p\\mathbb{N}^{+})\\,P(q\\mathbb{N}^{+})$$\n即两事件相互独立。","src":"2026 复旦大学 432 统计学真题"},
    "rv01": {"q":"设 $\\xi\\sim N(0,1)$，$\\eta\\sim b(1,\\frac12)$，且 $\\xi,\\eta$ 相互独立，$Z=\\xi+\\eta$。(1) 判别 $Z$ 是否为连续型随机变量并证明；(2) 求 $Z$ 的分布函数 $F_Z(z)$","a":"(1) 对任意 $z_0$，$P(Z=z_0)=\\frac12P(\\xi=z_0)+\\frac12P(\\xi=z_0-1)=0$，故 $Z$ 为连续型随机变量（绝对连续测度与任意概率测度的卷积仍绝对连续）。\n(2) 由全概率公式：\n$$F_Z(z)=P(Z\\le z)=\\frac12P(\\xi\\le z)+\\frac12P(\\xi+1\\le z)=\\frac12\\Phi(z)+\\frac12\\Phi(z-1)$$\n其中 $\\Phi$ 为标准正态分布函数。","src":"2026 复旦大学 432 统计学真题"},
    "rv02": {"q":"以下哪条不是概率的公理化定义中概率函数的性质？\\\\\nA. 有限可加性　B. 次可加性　C. 单调性　D. 右连续性","a":"选 D。概率函数的性质有次可加性、单调性、有限可加性、连续性（上/下连续）等；右连续性是\\textbf{分布函数}的性质（单调不减、$F(-\\infty)=0$、$F(+\\infty)=1$、右连续），并非概率函数独有的性质。","src":"2018 中山大学 432 统计学真题"},
    "rv03": {"q":"$X_0,X_1,\\dots$ 是 i.i.d. 的服从 $U(0,1)$ 的随机变量，记 $N=\\inf\\{n\\ge1:X_n>X_0\\}$，求 $N$ 的分布律","a":"给定 $X_0=x$ 时（条件几何型）：\n$$P(N=k\\,|\\,X_0=x)=P(X_1\\le x,\\dots,X_{k-1}\\le x,\\ X_k>x)=x^{k-1}(1-x)$$\n由全概率公式（对 $x$ 积分）：\n$$P(N=k)=\\int_0^1 x^{k-1}(1-x)\\,dx=\\frac{1}{k(k+1)},\\qquad k=1,2,\\dots$$\n且 $\\sum_{k\\ge1}\\frac{1}{k(k+1)}=1$，确为一条分布律。","src":"2021 复旦大学 432 统计学真题"},
    "rv04": {"q":"设 $X_1,X_2$ i.i.d. $\\sim Exp(1)$，求 $W=\\dfrac{X_1}{X_1+X_2}$ 的密度函数","a":"作变换 $U=X_1/(X_1+X_2)$，$V=X_1+X_2$，则 $X_1=UV,\\ X_2=V(1-U)$，雅可比 $|J|=V$。联合密度\n$$f_{U,V}(u,v)=e^{-uv}\\,e^{-v(1-u)}\\cdot v=v\\,e^{-v},\\qquad u\\in(0,1),\\ v>0$$\n对 $v$ 积分得\n$$f_W(u)=\\int_0^{\\infty}v\\,e^{-v}\\,dv=1,\\qquad 0<u<1$$\n即 $W\\sim U(0,1)$（贝塔分布 $Beta(1,1)$），且 $\\int_0^1 1\\,du=1$ 验证了归一化。","src":"2017 复旦大学 432 统计学真题","subOf":{"id":"st-2017-8","item":"整题（2017 年 三：i.i.d. ， （1）求 ； （2）证明 渐近服从…）"}},
    "rv05": {"q":"设 $X\\sim N(0,1)$，$Y\\sim B(1,p)$，且 $X,Y$ 相互独立，求 $X+Y$ 的概率分布","a":"$Y$ 为 0-1 分布：$P(Y=0)=1-p,\\ P(Y=1)=p$。由全概率公式，$Z=X+Y$ 的分布函数\n$$F_Z(z)=(1-p)P(X\\le z)+p\\,P(X\\le z-1)=(1-p)\\Phi(z)+p\\,\\Phi(z-1)$$\n其密度为\n$$f_Z(z)=(1-p)\\,\\varphi(z)+p\\,\\varphi(z-1),\\qquad \\varphi(z)=\\frac{1}{\\sqrt{2\\pi}}e^{-z^{2}/2}$$\n（两个高斯波包的线性叠加），且 $\\int_{-\\infty}^{+\\infty}f_Z(z)\\,dz=(1-p)+p=1$。","src":"2023 复旦大学 432 统计学真题"},
    "rv06": {"q":"甲有 21 个硬币，乙有 20 个硬币，两人同时抛出所有硬币，求甲朝上的硬币数多于乙的概率","a":"设 $X\\sim B(21,\\frac12)$，$Y\\sim B(20,\\frac12)$ 相互独立。令 $X'=21-X\\sim B(21,\\frac12)$，$Y'=20-Y\\sim B(20,\\frac12)$，则\n$$P(X>Y)=P(21-X'<21-Y)=P(X'\\le Y')$$\n由 $(X',Y')$ 与 $(X,Y)$ 同分布，$P(X'>Y')=P(X>Y)$，而 $P(X>Y)+P(X\\le Y)=1$，故 $P(X>Y)=\\dfrac12$。","src":"2020 复旦大学 432 统计学真题"},
    "rv07": [{"q":"某昆虫产在一片树叶上的虫卵数 $X$ 服从参数为 $\\lambda$ 的泊松分布，但只有虫卵数非零时才被记录。用 $Y$ 表示观察到的虫卵数，即 $P(Y=i)=P(X=i\\,|\\,X>0)$。求 $P(Y\\text{为偶数})$ 和 $E(Y)$","a":"$P(X>0)=1-e^{-\\lambda}$，故 $P(Y=i)=\\dfrac{\\lambda^{i}e^{-\\lambda}}{i!(1-e^{-\\lambda})}\\ (i=1,2,\\dots)$。\n$$E(Y)=E(X\\,|\\,X>0)=\\frac{E(X)}{P(X>0)}=\\frac{\\lambda}{1-e^{-\\lambda}}$$\n$P(Y\\text{为偶数})=\\dfrac{\\sum_{k\\ge1}P(X=2k)}{1-e^{-\\lambda}}=\\dfrac{e^{-\\lambda}(\\cosh\\lambda-1)}{1-e^{-\\lambda}}=\\dfrac{1-e^{-\\lambda}}{2}$。","src":"2013 年人大 805 统计学真题"},{"q":"设 $X_1,X_2$ 相互独立，分别服从均值为 $\\mu_1,\\mu_2$ 的泊松分布。(1) 写出 $X_1$ 的分布列；(2) 写出 $X_1+X_2$ 的分布列；(3) $2X_1$ 还服从泊松分布吗？","a":"(1) $P(X_1=k)=e^{-\\mu_1}\\mu_1^{k}/k!$，$k=0,1,2,\\dots$。\n(2) 卷积：$P(X_1+X_2=k)=\\sum_{j=0}^{k}e^{-\\mu_1}\\frac{\\mu_1^{j}}{j!}e^{-\\mu_2}\\frac{\\mu_2^{k-j}}{(k-j)!}=e^{-(\\mu_1+\\mu_2)}\\frac{(\\mu_1+\\mu_2)^{k}}{k!}$，即 $P(\\mu_1+\\mu_2)$。\n(3) 不服从。$2X_1$ 只取偶数，$P(2X_1=1)=0$，而泊松分布在 $1$ 处概率为正；且 $E(2X_1)=2\\mu_1$、$D(2X_1)=4\\mu_1\\ne2\\mu_1$。","src":"2020 北京大学光华 431 统计真题"}],
    "rv08": {"q":"打怪物会爆出装备 1 和装备 2：爆出装备 1 的概率为 0.2，爆出装备 2 的概率为 0.2，什么都不爆的概率为 0.6。设 $\\tau$ 为集齐两件装备所用的次数，求 $E\\tau$ 与 $Var\\,\\tau$","a":"记 $\\xi_1$ 为收集到第一件装备所需次数，$\\xi_1\\sim Ge(0.4)$（每把获得任一装备的概率为 $0.2+0.2=0.4$）；记 $\\xi_2$ 为收集到第一件后获得另一件所需次数，$\\xi_2\\sim Ge(0.2)$。由几何分布 $E\\xi=\\frac1p,\\ Var\\xi=\\frac{1-p}{p^2}$：\n$$E\\tau=E\\xi_1+E\\xi_2=\\frac{1}{0.4}+\\frac{1}{0.2}=2.5+5=7.5$$\n$$Var\\,\\tau=Var\\,\\xi_1+Var\\,\\xi_2=\\frac{0.6}{0.16}+\\frac{0.8}{0.04}=3.75+20=23.75$$","src":"2025 复旦大学 432 统计学真题"},
    "rv09": {"q":"$X_1,X_2,X_3$ 是 i.i.d. 的服从 $U(0,1)$ 的随机变量，求次序统计量 $X_{(1)}=\\min\\{X_1,X_2,X_3\\}$ 的分布函数与期望","a":"由极值分布公式：\n$$F_{X_{(1)}}(x)=1-[1-F(x)]^{3}=1-(1-x)^{3},\\qquad 0<x<1$$\n密度 $f_{X_{(1)}}(x)=3(1-x)^{2}$，故\n$$E[X_{(1)}]=\\int_0^1 3x(1-x)^{2}\\,dx=\\frac14$$\n（一般地 $X_{(1)}\\sim Beta(1,3)$，$E=\\frac{1}{1+3}=\\frac14$。）","src":"2016 复旦大学 432 统计学真题"},
    "rv10": {"q":"某种型号灯泡的寿命 $X$ 服从指数分布，平均寿命为 5000 小时。求 3 个这种灯泡使用了 1000 小时后至少有 2 个仍可继续使用的概率","a":"平均寿命 $5000\\Rightarrow E(X)=\\frac1\\lambda=5000\\Rightarrow\\lambda=\\frac1{5000}$。单个灯泡使用 1000 小时后仍正常：$p=P(X>1000)=e^{-0.2}\\approx0.8187$。设 $Y\\sim B(3,p)$，所求\n$$P(Y\\ge2)=C_{3}^{2}p^{2}(1-p)+p^{3}=3p^{2}-2p^{3}\\approx0.9133$$","src":"考研数学真题（指数分布）"},
    "rv11": {"q":"设 $X\\sim N(3,4)$。求：(1) $P(2<X\\le5)$；(2) $P(|X|>2)$","a":"(1) $P(2<X\\le5)=\\Phi\\left(\\frac{5-3}{2}\\right)-\\Phi\\left(\\frac{2-3}{2}\\right)=\\Phi(1)-\\Phi(-0.5)=\\Phi(1)+\\Phi(0.5)-1=0.8413+0.6915-1=0.5328$。\n(2) $P(|X|>2)=P(X>2)+P(X<-2)=[1-\\Phi(-0.5)]+\\Phi(-2.5)=\\Phi(0.5)+1-\\Phi(2.5)=0.6915+1-0.9938=0.6977$。","src":"考研数学真题（正态分布）"},
    "rv12": {"q":"设 $X\\sim N(\\mu,\\sigma^{2})$，当 $\\sigma$ 增大时，概率 $P(|X-\\mu|<\\sigma)$ 如何变化？\\\\\nA. 增大　B. 减小　C. 不变　D. 无法确定","a":"选 C。标准化后与参数无关：\n$$P(|X-\\mu|<\\sigma)=P\\left(\\left|\\frac{X-\\mu}{\\sigma}\\right|<1\\right)=P(|Z|<1)\\approx0.6827$$\n其中 $Z\\sim N(0,1)$，故 $\\sigma$ 增大时概率不变。","src":"2016 北京师范大学 432 统计学真题"},
    "rv13": {"q":"$X_1,X_2,X_3$ i.i.d. $\\sim N(0,1)$，求：(1) $P(X_1>X_2>X_3)$；(2) $P(X_1>X_2,\\ X_1>X_3)$","a":"(1) 由 $X_1,X_2,X_3$ 独立同分布且为连续型，其大小排序的 $3!=6$ 种情形等可能，故\n$$P(X_1>X_2>X_3)=\\frac{1}{3!}=\\frac16$$\n(2) 每个变量成为最大值的概率相等，故\n$$P(X_1>X_2,\\ X_1>X_3)=P(X_1\\ \\text{为最大值})=\\frac13$$","src":"2017 复旦大学 432 统计学真题"},
    "rv14": {"q":"设 $X$ 取 $-1,0,1$ 的概率分别为 $\\frac14,\\frac12,\\frac14$，求 $Z=X^{2}+1$ 的分布函数","a":"$Z$ 的分布律：$P(Z=2)=P(X=\\pm1)=\\frac14+\\frac14=\\frac12$，$P(Z=1)=P(X=0)=\\frac12$。故\n$$F_Z(z)=\\begin{cases}0,&z<1\\\\[2pt]\\frac12,&1\\le z<2\\\\[2pt]1,&z\\ge2\\end{cases}$$\n（在 $z=1,2$ 处右连续。）","src":"2016 南开大学 432 统计学真题"},
    "rv15": {"q":"设 $X\\sim N(0,1)$，求 $Y=X^{2}$ 的密度函数","a":"对 $y>0$，$F_Y(y)=P(X^2\\le y)=P(-\\sqrt y\\le X\\le\\sqrt y)=2\\Phi(\\sqrt y)-1$。求导：\n$$f_Y(y)=2\\cdot\\frac{1}{\\sqrt{2\\pi}}e^{-y/2}\\cdot\\frac{1}{2\\sqrt y}=\\frac{1}{\\sqrt{2\\pi y}}\\,e^{-y/2},\\quad y>0$$\n即 $Y\\sim\\chi^{2}(1)$（自由度为 1 的卡方分布）。","src":"2016 复旦大学 432 统计学真题","a2":"巧解（卡方定义）：$X\\sim N(0,1)$ 时，由 $\\chi^2$ 分布定义直接得 $Y=X^2\\sim\\chi^2(1)$，密度为\n$$f_Y(y)=\\frac{1}{\\sqrt{2\\pi y}}\\,e^{-y/2}\\quad(y>0)$$\n免去分布函数法求导，一步到位。","subOf":{"id":"st-2023-17","item":"整题（2023 年 一：设 ，求 ．）"}},
    "rv16": {"q":"设随机向量 $\\xi=(X,Y)^{T}\\sim N(0,\\Sigma)$，其中 $\\Sigma=\\begin{pmatrix}1&\\rho\\\\ \\rho&1\\end{pmatrix}$。考虑变换 $Z=\\dfrac{Y-\\rho X}{\\sqrt{1-\\rho^{2}}}$。(1) 求 $Z$ 的边缘分布；(2) 证明 $X$ 与 $Z$ 相互独立","a":"(1) $Z$ 是 $X,Y$ 的线性组合，正态线性变换仍为正态。$E(Z)=\\frac{0-\\rho\\cdot0}{\\sqrt{1-\\rho^{2}}}=0$，\n$$Var(Z)=\\frac{Var(Y)-2\\rho\\,Cov(X,Y)+\\rho^{2}Var(X)}{1-\\rho^{2}}=\\frac{1-2\\rho^{2}+\\rho^{2}}{1-\\rho^{2}}=1$$\n故 $Z\\sim N(0,1)$。\n(2) $Cov(X,Z)=\\dfrac{Cov(X,Y)-\\rho\\,Var(X)}{\\sqrt{1-\\rho^{2}}}=\\dfrac{\\rho-\\rho}{\\sqrt{1-\\rho^{2}}}=0$，而 $(X,Z)$ 服从二维正态分布，不相关即独立，故 $X$ 与 $Z$ 相互独立。","src":"2026 复旦大学 432 统计学真题"},
    "rv17": {"q":"有 2 个五分硬币、3 个二分硬币和 5 个一分硬币，随机抽取 5 个（不放回），求总和大于一角的概率","a":"不放回抽取属于超几何型计数。总和大于一角（$\\ge10$ 分）的可能情况：2 枚五分 + 3 枚其他；1 枚五分 + 3 枚二分 + 1 枚一分；1 枚五分 + 2 枚二分 + 2 枚一分。故\n$$P=\\frac{C_{2}^{2}C_{8}^{3}+C_{2}^{1}C_{3}^{3}C_{5}^{1}+C_{2}^{1}C_{3}^{2}C_{5}^{2}}{C_{10}^{5}}=\\frac{56+10+60}{252}=\\frac{126}{252}=\\frac12$$","src":"2016 南开大学 432 统计学真题"},
    "rv18": {"q":"独立地多次抛掷一枚硬币，每次正面朝上的概率为 $p$，当出现连续 2 次正面朝上时停止抛掷。记 $n$ 为正整数，求抛掷过程中正面朝上的次数大于 $n$ 的概率","a":"设 $X$ 为停止时正面朝上的次数。停止发生在首次出现 $HH$ 时；若首次 $HH$ 是第 $j$ 个与第 $j+1$ 个正面，则 $X=j+1$，故 $X>n\\iff j\\ge n$，即第 $n$ 个正面之后紧跟着出现正面（而前 $n-1$ 个正面之后均跟反面）。由几何分布求和（负二项分布的正则性）：\n$$P(X>n)=\\sum_{j\\ge n}(1-p)^{j-1}p=(1-p)^{n-1}$$","src":"2024 中国科学技术大学 812 概率论与数理统计真题"},
    "rv19": {"q":"设 $X,Y$ 独立，均服从伽马分布 $\\Gamma(2,4)$，则 $X+Y$ 服从的分布是（  ）\\\\\nA. $\\Gamma(4,8)$　B. $\\Gamma(4,4)$　C. $\\Gamma(2,8)$　D. $\\Gamma(2,4)$","a":"选 B。伽马分布具有可加性：若 $X_i\\sim\\Gamma(\\alpha_i,\\lambda)$ 相互独立（比率参数 $\\lambda$ 相同），则\n$$\\sum_i X_i\\sim\\Gamma\\left(\\sum_i\\alpha_i,\\ \\lambda\\right)$$\n故 $X+Y\\sim\\Gamma(2+2,\\,4)=\\Gamma(4,4)$（形状参数相加，比率参数不变）。","src":"2023 中山大学 432 统计学真题"},
    "rv20": {"q":"设 $X_1,\\dots,X_{20}$ 为来自总体 $B(1,0.1)$ 的简单随机样本，$T=\\sum_{i=1}^{20}X_i$。利用泊松分布近似二项分布的方法，求 $P\\{T\\le1\\}$ 的近似值（  ）\\\\\nA. $\\frac1{e^{2}}$　B. $\\frac2{e^{2}}$　C. $\\frac3{e^{2}}$　D. $\\frac4{e^{2}}$","a":"$T\\sim B(20,0.1)$，$n=20$ 大、$p=0.1$ 小，$np=2$。由泊松定理，$T\\ \\dot\\sim\\ P(2)$，故\n$$P(T\\le1)=P(T=0)+P(T=1)\\approx e^{-2}+2e^{-2}=\\frac{3}{e^{2}}$$\n选 C。","src":"2025 考研数学三真题"},
    "mv01": {"q":"以下选项中，不是联合分布函数 $F_{X,Y}(x,y)$ 的性质的是（  ）\\\\\nA. 非负性　B. 单调性　C. 有界性　D. 左连续性","a":"选 D。二维分布函数 $F(x,y)$ 具有：单调不减性、有界性（$0\\le F\\le1$，且 $F(-\\infty,-\\infty)=0$，$F(+\\infty,+\\infty)=1$）、右连续性；而\\textbf{不是}左连续性。","src":"2023 上海财经大学 432 统计学真题"},
    "mv02": {"q":"设二维随机变量 $(X,Y)$ 的联合密度为 $f(x,y)=kxy,\\ 0\\le y\\le x\\le1$（其余为 0）。求：(1) 常数 $k$；(2) 联合分布函数 $F(x,y)$；(3) 边缘密度 $f_X(x)$ 与 $f_Y(y)$","a":"(1) $1=\\int_0^1\\int_0^x kxy\\,dy\\,dx=k\\int_0^1 x\\cdot\\frac{x^2}{2}\\,dx=\\frac{k}{2}\\cdot\\frac14=\\frac k8$，故 $k=8$。\n(2) 当 $0\\le y\\le x\\le1$ 时$$F(x,y)=\\int_0^y\\int_v^x 8uv\\,du\\,dv=2x^2y^2-y^4$$当 $0\\le x<y\\le1$ 时 $F(x,y)=F_X(x)=x^4$；当 $x>1$ 时 $F(x,y)=F_Y(y)=2y^2-y^4\\ (0\\le y\\le1)$；$F(1,1)=1$。\n(3) $f_X(x)=\\int_0^x 8xy\\,dy=4x^3\\ (0<x<1)$；$f_Y(y)=\\int_y^1 8xy\\,dx=4y(1-y^2)\\ (0<y<1)$。","src":"2026 北大光华 431 统计真题","subOf":{"id":"st-2026-11","item":"整题（2026 年 三：设二维随机变量 的联合概率密度函数为 f(x,y)=…）"}},
    "mv03": {"q":"设 $X,Y$ 相互独立，均服从参数为 $p$ 的几何分布，记 $Z=\\max\\{X,Y\\}$。(1) 求 $(Z,X)$ 的联合分布；(2) 求 $X$ 关于 $Z$ 的条件分布","a":"几何分布 $P(X=k)=p(1-p)^{k-1}$，$P(X\\le z)=1-(1-p)^{z}$。\n(1) 当 $x<z$ 时，$Z=z$ 且 $X=x$ 需 $Y=z$：\n$$P(Z=z,\\ X=x)=P(X=x)P(Y=z)=p^{2}(1-p)^{x+z-2}$$\n当 $x=z$ 时：\n$$P(Z=z,\\ X=z)=P(X=z)P(Y\\le z)=p(1-p)^{z-1}\\left[1-(1-p)^{z}\\right]$$\n(2) 条件分布 $P(X=x\\,|\\,Z=z)=\\dfrac{P(Z=z,\\ X=x)}{P(Z=z)}$，其中\n$$P(Z=z)=1-P(X\\le z-1)P(Y\\le z-1)=1-\\left[1-(1-p)^{z-1}\\right]^{2}$$","src":"2020 复旦大学 861 概率论与数理统计真题"},
    "mv04": {"q":"(1) 什么是随机变量 $X$ 和 $Y$ 的相关性？(2) 什么是 $X$ 和 $Y$ 的独立性？(3) 如果 $X$ 和 $Y$ 不相关，那么 $X$ 和 $Y$ 是否独立？请具体论述","a":"(1) 相关性指线性相关程度，用相关系数 $\\rho=\\dfrac{\\mathrm{Cov}(X,Y)}{\\sqrt{D(X)D(Y)}}$ 度量。\n(2) 独立性指一个变量的取值不影响另一个的分布：$F(x,y)=F_X(x)F_Y(y)$（连续型为 $f(x,y)=f_X(x)f_Y(y)$）。\n(3) 不相关不一定独立。独立 $\\Rightarrow$ 不相关（$\\mathrm{Cov}=0$），反之不成立：如 $X\\sim N(0,1)$，$Y=X^{2}$，则 $\\mathrm{Cov}(X,Y)=E(X^{3})=0$ 故不相关，但 $Y$ 完全由 $X$ 决定，二者不独立（仅二维正态分布等特殊场合两者等价）。","src":"2018 北大光华 431 统计真题"},
    "mv05": [{"q":"设 $(X,Y)$ 服从二维正态分布 $N(\\mu_1,\\mu_2,\\sigma_1^{2},\\sigma_2^{2},\\rho)$。证明：$X$ 与 $Y$ 相互独立的充要条件是相关系数 $\\rho=0$","a":"二维正态联合密度为\n$$f(x,y)=\\frac{1}{2\\pi\\sigma_1\\sigma_2\\sqrt{1-\\rho^{2}}}\\exp\\left\\{-\\frac{1}{2(1-\\rho^{2})}\\left[\\frac{(x-\\mu_1)^{2}}{\\sigma_1^{2}}-2\\rho\\frac{(x-\\mu_1)(y-\\mu_2)}{\\sigma_1\\sigma_2}+\\frac{(y-\\mu_2)^{2}}{\\sigma_2^{2}}\\right]\\right\\}$$\n当 $\\rho=0$ 时交叉项消失，$f(x,y)=f_X(x)f_Y(y)$，故 $X,Y$ 独立；反之若 $X,Y$ 独立则 $\\mathrm{Cov}(X,Y)=0$，即 $\\rho=0$。","src":"2013 年人大 805 统计学真题","a2":"巧解（协方差矩阵 / 特征函数）：二维正态的联合特征函数\n$$\\varphi(s,t)=\\exp\\left\\{i(s\\mu_1+t\\mu_2)-\\tfrac12(s^2\\sigma_1^2+2\\rho st\\sigma_1\\sigma_2+t^2\\sigma_2^2)\\right\\}$$\n当 $\\rho=0$ 时 $\\varphi(s,t)=\\varphi_X(s)\\varphi_Y(t)$，由特征函数唯一性即得 $X,Y$ 独立（等价地：协方差矩阵 $\\Sigma$ 为对角阵）。"},{"q":"设 $X,U_1,U_2$ 独立同分布 $N(0,1)$，$W_i=a_iX+\\sqrt{1-a_i^{2}}\\,U_i$（$i=1,2$），求 $(W_1,W_2)$ 的联合密度。","a":"$W_i$ 是独立正态的线性组合，故 $(W_1,W_2)$ 为二维正态。$EW_i=0$，$\\operatorname{Var}(W_i)=a_i^{2}+(1-a_i^{2})=1$，$\\operatorname{Cov}(W_1,W_2)=a_1a_2$。\n所以相关系数 $\\rho=a_1a_2$，联合密度\n$$f(w_1,w_2)=\\frac{1}{2\\pi\\sqrt{1-a_1^{2}a_2^{2}}}\\exp\\Big\\{-\\frac{w_1^{2}-2a_1a_2w_1w_2+w_2^{2}}{2(1-a_1^{2}a_2^{2})}\\Big\\}.$$\n共同因子 $X$ 使两个变量相关；$a_1a_2=0$ 时独立。","src":"2017 北京大学数院 431 统计真题","subOf":{"id":"st-2017-7","item":"整题（2017 年 二：随机变量 i.i.d. ， ， ，求 的联合密度。）"}}],
    "mv06": {"q":"设 $(X,Y)$ 的联合密度为 $f(x,y)=2(x+y),\\ 0\\le x\\le y\\le1$（其余为 0）。求 $Z=X+Y$ 的密度函数","a":"由卷积公式（注意 $0\\le x\\le z-x\\le1$，即 $x\\le\\frac z2$ 且 $x\\ge z-1$）：\n当 $0<z<1$：$f_Z(z)=\\int_0^{z/2}2z\\,dx=z^2$；\n当 $1\\le z<2$：$f_Z(z)=\\int_{z-1}^{z/2}2z\\,dx=2z\\left(1-\\frac z2\\right)=2z-z^2$。\n故\n$$f_Z(z)=\\begin{cases}z^2,&0<z<1\\\\z-z^2,&1\\le z<2\\\\0,&\\text{其他}\\end{cases}$$","src":"2021 北大光华 431 统计真题","subOf":{"id":"st-2021-20","item":"整题（2021 年 一：设 的密度函数是 f(x,y)=2(x+y),\\qq…）"}},
    "mv07": {"q":"设 $X,Y$ 独立同分布于 $N(0,1)$，求 $E[\\max\\{X,Y\\}]$","a":"由 $\\max\\{X,Y\\}=\\dfrac{X+Y+|X-Y|}{2}$ 及 $E(X)=E(Y)=0$：\n$$E[\\max\\{X,Y\\}]=\\frac12 E|X-Y|$$\n$X-Y\\sim N(0,2)$，$E|X-Y|=\\sqrt2\\sqrt{\\dfrac2\\pi}=\\dfrac2{\\sqrt\\pi}$，故$$E[\\max\\{X,Y\\}]=\\frac{1}{\\sqrt\\pi}$$","src":"2024 北大光华 431 统计真题","subOf":{"id":"st-2023-17","item":"整题（2023 年 一：设 ，求 ．）"}},
    "mv08": {"q":"从 $(0,1)$ 中随机地取两个数 $x,y$，求其积不小于 $\\frac3{16}$ 且其和不大于 $1$ 的概率","a":"$(x,y)$ 在单位正方形上均匀分布，所求为区域 $\\{xy\\ge\\frac3{16},\\ x+y\\le1\\}$ 的面积。曲线 $xy=\\frac3{16}$ 与 $x+y=1$ 交于 $x=\\frac14,\\frac34$：\n$$P=\\int_{1/4}^{3/4}\\int_{3/(16x)}^{1-x}dy\\,dx=\\int_{1/4}^{3/4}\\left(1-x-\\frac{3}{16x}\\right)dx=\\left[x-\\frac{x^2}{2}-\\frac{3}{16}\\ln x\\right]_{1/4}^{3/4}=\\frac14-\\frac{3}{16}\\ln 3\\approx0.044$$","src":"2016 复旦大学 432 统计学真题"},
    "mv09": {"q":"设 $X_1,X_2$ i.i.d. $\\sim N(\\mu,\\sigma^{2})$，求 $E[\\max\\{X_1,X_2\\}]$","a":"利用 $\\max\\{X_1,X_2\\}=\\dfrac{X_1+X_2+|X_1-X_2|}{2}$：\n$$E[\\max\\{X_1,X_2\\}]=\\frac{E(X_1)+E(X_2)+E|X_1-X_2|}{2}=\\mu+\\frac12E|X_1-X_2|$$\n$X_1-X_2\\sim N(0,2\\sigma^{2})$，令 $Z=\\dfrac{X_1-X_2}{\\sqrt2\\,\\sigma}\\sim N(0,1)$，$E|Z|=\\sqrt{\\frac2\\pi}$，故\n$$E[\\max\\{X_1,X_2\\}]=\\mu+\\frac12\\cdot\\sqrt2\\,\\sigma\\cdot\\sqrt{\\frac2\\pi}=\\mu+\\frac{\\sigma}{\\sqrt\\pi}$$","src":"2019 复旦大学 432 统计学真题","subOf":{"id":"st-2016-6","item":"整题（2016 年 二：i.i.d. ， ，求： （1）（6 分） 的概率分…）"}},
    "mv10": {"q":"$(X,Y)$ 服从由 $1<x<e^{2}$ 与 $0<y<\\frac1x$ 围成区域上的均匀分布，求 $f_{Y|X=3}(y)$","a":"区域面积 $S_D=\\int_1^{e^2}\\frac1x\\,dx=2$，故联合密度 $f(x,y)=\\frac12$。边缘密度\n$$f_X(x)=\\int_0^{1/x}\\frac12\\,dy=\\frac{1}{2x},\\qquad 1<x<e^{2}$$\n由条件密度公式：\n$$f_{Y|X}(y\\,|\\,x)=\\frac{f(x,y)}{f_X(x)}=\\frac{1/2}{1/(2x)}=x,\\qquad 0<y<\\frac1x$$\n代入 $x=3$ 得 $f_{Y|X=3}(y)=3,\\ 0<y<\\frac13$。","src":"2022 南开大学 432 统计学真题"},
    "mv11": {"q":"随机变量 $X_1,X_2$ 相互独立，分别服从 $P(\\lambda_1),P(\\lambda_2)$，求 $E(X_1\\,|\\,X_1+X_2=n)$","a":"由泊松分布的可加性 $X_1+X_2\\sim P(\\lambda_1+\\lambda_2)$，且给定 $X_1+X_2=n$ 时\n$$X_1\\,|\\,(X_1+X_2=n)\\sim B\\left(n,\\ \\frac{\\lambda_1}{\\lambda_1+\\lambda_2}\\right)$$\n（和的条件下条件分布为二项分布），故\n$$E(X_1\\,|\\,X_1+X_2=n)=n\\cdot\\frac{\\lambda_1}{\\lambda_1+\\lambda_2}$$","src":"2023 上海财经大学 432 统计学真题"},
    "nc01": [{"q":"设 $X\\sim N(0,1)$，求 $E[X^{3}\\,|\\,X\\ge0]$","a":"由期望定义（条件期望）：\n$$E[X^{3}\\,|\\,X\\ge0]=\\frac{\\int_0^{\\infty}x^{3}\\varphi(x)\\,dx}{P(X\\ge0)}=\\frac{\\frac{1}{\\sqrt{2\\pi}}\\int_0^{\\infty}x^{3}e^{-x^{2}/2}\\,dx}{\\frac12}$$\n令 $t=x^{2}/2$（$x^{3}dx=2t\\,dt$），$\\int_0^{\\infty}x^{3}e^{-x^{2}/2}dx=2\\int_0^{\\infty}t\\,e^{-t}dt=2$，故\n$$E[X^{3}\\,|\\,X\\ge0]=\\frac{\\frac{1}{\\sqrt{2\\pi}}\\cdot2}{1/2}=\\frac{4}{\\sqrt{2\\pi}}=2\\sqrt{\\frac2\\pi}$$","src":"2023 北大光华 431 统计真题","subOf":{"id":"st-2023-17","item":"整题（2023 年 一：设 ，求 ．）"}},{"q":"设 $N$ 是只取非负整数的随机变量，证明 $EN^{2}=2\\sum_{n=0}^{\\infty}\\big(n+\\frac12\\big)P(N>n)$。","a":"从右端出发，用尾概率恒等式 $P(N>n)=\\sum_{k=n+1}^{\\infty}P(N=k)$：\n$$2\\sum_{n\\ge0}\\big(n+\\tfrac12\\big)\\sum_{k>n}P(N=k)=2\\sum_{k\\ge1}P(N=k)\\sum_{n=0}^{k-1}\\big(n+\\tfrac12\\big).$$\n内层和 $=\\frac{k(k-1)}{2}+\\frac{k}{2}=\\frac{k^{2}}{2}$，乘 $2$ 得 $\\sum_k k^{2}P(N=k)=EN^{2}$。\n（同理 $EN=\\sum_{n\\ge0}P(N>n)$，本题是其“二阶版本”。）","src":"2022 北京大学数院 431 统计真题","subOf":{"id":"st-2022-27","item":"整题（2022 年 六：设 是只取非负整数的随机变量，试证明： E(N^2)…）"}}],
    "nc02": {"q":"8 个男生、7 个女生坐成一排。设 $X_i=1$ 表示第 $i$ 个位置与第 $i+1$ 个位置坐的是异性，$X_i=0$ 表示同性，$\\xi=\\sum_{i=1}^{14}X_i$，求 $E\\xi$","a":"由期望的线性性质：\n$$E\\xi=\\sum_{i=1}^{14}E(X_i)=14\\,P(\\text{第 }i,i+1\\text{ 位为异性})$$\n$P(\\text{异性相邻})=\\frac{8}{15}\\cdot\\frac{7}{14}+\\frac{7}{15}\\cdot\\frac{8}{14}=\\frac{8}{15}$，故\n$$E\\xi=14\\times\\frac{8}{15}=\\frac{112}{15}$$","src":"2020 复旦大学 432 统计学真题"},
    "nc03": {"q":"离散型随机变量 $X$ 的分布列为 $P(X=a)=P(X=b)=P(X=a+1)=\\frac13$，其中 $a<b<a+1$，求 $D(X)$ 的取值范围","a":"方差平移不变，令 $c=b-a\\in(0,1)$，则 $X$ 取 $0,c,1$ 各 $\\frac13$：\n$$E(X)=\\frac{c+1}{3},\\qquad E(X^{2})=\\frac{c^{2}+1}{3}$$\n$$D(X)=E(X^{2})-[E(X)]^{2}=\\frac{2}{9}\\left[\\left(c-\\frac12\\right)^{2}+\\frac34\\right]\\in\\left[\\frac16,\\ \\frac29\\right)$$\n（最小值在 $c=\\frac12$ 时取到；$c\\to0$ 或 $1$ 时趋近 $\\frac29$ 但不取到。）","src":"2022 复旦大学 432 统计学真题"},
    "nc04": {"q":"设 $X$ 的密度函数为 $f(x)=c(1-x^2),\\ |x|\\le1$（其余为 0）。求：(1) 常数 $c$；(2) $E(X)$ 与 $D(X)$","a":"(1) $1=\\int_{-1}^{1}c(1-x^2)\\,dx=c\\cdot\\frac43$，故 $c=\\frac34$。\n(2) 由对称性 $E(X)=0$；$E(X^2)=\\int_{-1}^{1}\\frac34 x^2(1-x^2)\\,dx=\\frac34\\left(\\frac23-\\frac25\\right)=\\frac15$。\n故 $D(X)=E(X^2)-[E(X)]^2=\\frac15$。","src":"2022 北大光华 431 统计真题"},
    "nc05": {"q":"设 $E(X)=-2,\\ E(X^{2})=5$，则 $Var(100-3X)=$（  ）\\\\\nA. 9　B. 3　C. 1　D. 2","a":"由方差性质 $D(aX+b)=a^{2}D(X)$：\n$$Var(100-3X)=9\\,Var(X)=9\\left[E(X^{2})-[E(X)]^{2}\\right]=9(5-4)=9$$\n选 A。","src":"2023 上海财经大学 432 统计学真题"},
    "nc06": {"q":"设 $X\\sim U(0,1)$，$Z\\sim U(0,\\frac1{10})$，且 $X$ 与 $Z$ 相互独立，令 $Y=X+Z$。求 $\\mathrm{Cov}(X,Y)$ 与 $\\mathrm{Corr}(X,Y)$","a":"$D(X)=\\frac1{12}$，$D(Z)=\\frac{(1/10)^2}{12}=\\frac1{1200}$，且 $X,Z$ 独立。\n$$\\mathrm{Cov}(X,Y)=\\mathrm{Cov}(X,X+Z)=D(X)+\\mathrm{Cov}(X,Z)=\\frac1{12}$$\n$D(Y)=D(X)+D(Z)=\\frac1{12}+\\frac1{1200}=\\frac{101}{1200}$，故\n$$\\mathrm{Corr}(X,Y)=\\frac{\\mathrm{Cov}(X,Y)}{\\sqrt{D(X)D(Y)}}=\\frac{1/12}{\\sqrt{\\frac1{12}\\cdot\\frac{101}{1200}}}=\\frac{10}{\\sqrt{101}}\\approx0.995$$","src":"2026 北大光华 431 统计真题","a2":"巧解（协方差定义直接算）：$\\mathrm{Cov}(X,Y)=E(XY)-E(X)E(Y)$。由 $Y=X+Z$ 与 $X,Z$ 独立：\n$$E(XY)=E(X^2+XZ)=E(X^2)+E(X)E(Z)=\\frac13+\\frac12\\cdot\\frac1{20}=\\frac{43}{120}$$\n$E(X)=\\frac12$，$E(Y)=\\frac12+\\frac1{20}=\\frac{11}{20}$，故 $\\mathrm{Cov}=\\frac{43}{120}-\\frac12\\cdot\\frac{11}{20}=\\frac{10}{120}=\\frac1{12}$，与协方差线性性结果一致。","subOf":{"id":"st-2026-10","item":"整题（2026 年 二：设随机变量 ， ，且 与 相互独立．令 ． (1) …）"}},
    "nc07": {"q":"设随机变量 $X$ 与 $Y$ 的相关系数为 $0.5$，且 $E(X)=E(Y)=0$，$E(X^{2})=E(Y^{2})=2$。求 $E[(X+Y)^{2}]$","a":"由 $E(X)=E(Y)=0$，$D(X)=E(X^{2})=2$，$D(Y)=2$。$\\mathrm{Cov}(X,Y)=\\rho\\sqrt{D(X)D(Y)}=0.5\\times2=1$，且 $E(XY)=\\mathrm{Cov}(X,Y)+E(X)E(Y)=1$。\n$$E[(X+Y)^{2}]=E(X^{2})+E(Y^{2})+2E(XY)=2+2+2=6$$","src":"考研数学真题（相关系数）"},
    "nc08": {"q":"设随机变量 $X$ 的概率密度为 $f(x)=6x(1-x),\\ 0<x<1$，则 $X$ 的三阶中心矩 $E(X-EX)^{3}=$（  ）\\\\\nA. $-\\frac1{32}$　B. 0　C. $\\frac1{10}$　D. $\\frac12$","a":"$E(X)=\\int_0^1 6x^{2}(1-x)\\,dx=6\\left(\\frac13-\\frac14\\right)=\\frac12$，且密度 $f(x)$ 关于 $x=\\frac12$ 对称。\n三阶中心矩 $\\mu_3=E[(X-\\frac12)^{3}]$，而 $(x-\\frac12)^{3}$ 为关于 $x=\\frac12$ 的奇函数，故\n$$E(X-EX)^{3}=0$$\n选 B。","src":"2024 考研数学三真题"},
    "nc10": [{"q":"设 $(X_1,\\dots,X_n)$ 服从 $n$ 维正态分布。证明：各分量相互独立的充要条件是它们两两互不相关","a":"独立 $\\Rightarrow$ 不相关显然。反之，若两两不相关，则协方差矩阵 $\\Sigma$ 为对角阵，其逆 $\\Sigma^{-1}$ 亦为对角阵，联合密度 $f(\\mathbf{x})$ 的二次型中不含交叉项，可分解为各边缘正态密度之积，故各分量相互独立。","src":"2013 年人大 805 统计学真题"},{"q":"对于两个都只取两个值的随机变量 $X,Y$，证明：$X$ 与 $Y$ 相互独立当且仅当它们不相关","a":"独立 $\\Rightarrow$ 不相关显然。反之，设 $X\\in\\{x_1,x_2\\}$、$Y\\in\\{y_1,y_2\\}$，记示性函数 $I_X=\\dfrac{X-x_1}{x_2-x_1}$、$I_Y=\\dfrac{Y-y_1}{y_2-y_1}$。$X,Y$ 都是其示性变量的线性函数，故 $\\mathrm{Cov}(X,Y)=0\\Rightarrow\\mathrm{Cov}(I_X,I_Y)=0\\Rightarrow P(X=x_2,Y=y_2)=P(X=x_2)P(Y=y_2)$；其余三种组合同理成立，故 $X,Y$ 独立。","src":"2016 复旦大学 432 统计学真题"}],
    "nc11": {"q":"设 $X,Y$ 为两个相关的随机变量且二阶矩存在。验证条件方差分解公式 $\\mathrm{Var}(Y)=E[\\mathrm{Var}(Y\\,|\\,X)]+\\mathrm{Var}[E(Y\\,|\\,X)]$，并说明其含义","a":"由全期望公式 $E(Y)=E[E(Y|X)]$、$E(Y^{2})=E[E(Y^{2}|X)]$：\n$$E[\\mathrm{Var}(Y|X)]=E\\{E(Y^{2}|X)-[E(Y|X)]^{2}\\}=E(Y^{2})-E\\{[E(Y|X)]^{2}\\}$$\n$$\\mathrm{Var}[E(Y|X)]=E\\{[E(Y|X)]^{2}\\}-[E(Y)]^{2}$$\n两式相加得 $\\mathrm{Var}(Y)=E(Y^{2})-[E(Y)]^{2}$。\n含义：总方差 = 组内（条件）方差的期望 + 组间（条件期望的）方差。","src":"2013 年人大 805 统计学真题"},
    "nc12": {"q":"设 $X\\sim N(-1,1)$，$Y\\sim N(1,2)$，若 $X$ 与 $X+2Y$ 不相关，则 $X$ 与 $X-Y$ 的相关系数为（  ）\\\\\nA. $\\frac13$　B. $\\frac12$　C. $\\frac23$　D. $\\frac34$","a":"由协方差的线性性（双线性）：\n$$\\mathrm{Cov}(X,X+2Y)=D(X)+2\\mathrm{Cov}(X,Y)=0\\ \\Rightarrow\\ \\mathrm{Cov}(X,Y)=-\\frac12$$\n$$\\mathrm{Cov}(X,X-Y)=D(X)-\\mathrm{Cov}(X,Y)=1+\\frac12=\\frac32$$\n$$D(X-Y)=D(X)+D(Y)-2\\mathrm{Cov}(X,Y)=1+2+1=4$$\n$$\\rho(X,X-Y)=\\frac{3/2}{\\sqrt{1\\times4}}=\\frac34$$\n选 D。","src":"2025 考研数学三真题"},
    "nc13": {"q":"求二项分布、$(a,b)$ 上均匀分布、伽马分布的期望和方差","a":"二项分布 $B(n,p)$：$E=np$，$D=np(1-p)$；\n均匀分布 $U(a,b)$：$E=\\dfrac{a+b}{2}$，$D=\\dfrac{(b-a)^{2}}{12}$；\n伽马分布 $Ga(\\alpha,\\lambda)$（密度 $f(x)=\\frac{\\lambda^{\\alpha}}{\\Gamma(\\alpha)}x^{\\alpha-1}e^{-\\lambda x}$）：$E=\\dfrac{\\alpha}{\\lambda}$，$D=\\dfrac{\\alpha}{\\lambda^{2}}$。","src":"2018 复旦大学 432 统计学真题"},
    "nc14": {"q":"设 $Y$ 是非负随机变量，且 $0<Var(Y)<\\infty$，证明：$P(Y>0)\\ge\\dfrac{(EY)^{2}}{E(Y^{2})}$","a":"对 $Y\\cdot I\\{Y>0\\}$ 用柯西-施瓦茨不等式：\n$$EY=E[Y\\cdot I\\{Y>0\\}]\\le\\sqrt{E(Y^{2})}\\cdot\\sqrt{E[I\\{Y>0\\}^{2}]}=\\sqrt{E(Y^{2})\\,P(Y>0)}$$\n两边平方即得\n$$P(Y>0)\\ge\\frac{(EY)^{2}}{E(Y^{2})}$$\n（恰为马尔可夫型（帕莱-齐格蒙德）不等式的变形。）","src":"2023 复旦大学 432 统计学真题"},
    "nc15": [{"q":"设 $X\\sim N(\\mu,\\sigma^{2})$，求 $X$ 的特征函数","a":"由特征函数定义 $\\varphi(t)=E(e^{itX})$，对正态密度直接积分（指数配方）得\n$$\\varphi(t)=e^{i\\mu t-\\frac{\\sigma^{2}t^{2}}{2}}$$\n特例：$X\\sim N(0,1)$ 时 $\\varphi(t)=e^{-t^{2}/2}$。","src":"2022 南开大学 432 统计学真题"},{"q":"设 $(X,Y)$ 的联合密度为 $f(x,y)=\\frac14\\big[1+\\frac12xy(x^{2}-y^{2})\\big]$，$|x|<1$，$|y|<1$，求 $Y$ 的特征函数。","a":"$\\varphi_Y(t)=E e^{itY}=\\int_{-1}^{1}\\!\\!\\int_{-1}^{1}e^{ity}\\frac14\\big[1+\\frac12xy(x^{2}-y^{2})\\big]dx\\,dy$。\n交叉项含 $\\int_{-1}^{1}x\\,dx=0$，故只剩常数项：$\\varphi_Y(t)=\\frac14\\int_{-1}^{1}e^{ity}\\cdot2\\,dy=\\frac12\\int_{-1}^{1}e^{ity}dy=\\frac{\\sin t}{t}$。\n即 $Y\\sim U(-1,1)$，交叉项只制造相关性、不改变边缘分布。","src":"2018 北京大学数院 431 统计真题","subOf":{"id":"st-2018-7","item":"整题（2018 年 三：， ， ，求 的特征函数。）"}}],
    "nc16": {"q":"设 $X$ 是标准正态随机变量，对 $t\\in\\mathbb{R}$ 定义 $g(x)=e^{tx}$。(1) 计算 $E(g(X))$；(2) 证明 $E(Xg(X))=E(g'(X))$","a":"(1) 由矩母函数定义 $M(t)=E(e^{tX})$，对 $X\\sim N(0,1)$ 指数配方：\n$$E(g(X))=E(e^{tX})=\\int_{-\\infty}^{\\infty}\\frac1{\\sqrt{2\\pi}}e^{tx-x^{2}/2}\\,dx=e^{t^{2}/2}$$\n(2) 对 $t$ 求导（或直接计算）：\n$$E(Xe^{tX})=\\frac{d}{dt}E(e^{tX})=\\frac{d}{dt}e^{t^{2}/2}=t\\,e^{t^{2}/2}=E(t\\,e^{tX})=E(g'(X))$$\n即 Stein 引理 $E[Xg(X)]=E[g'(X)]$ 在 $g(x)=e^{tx}$ 情形的验证。","src":"2024 中国科学技术大学 812 概率论与数理统计真题"},
    "ll01": {"q":"设独立随机变量序列满足 $P(\\xi_n=\\pm n^{\\delta})=\\frac12$。(1) 给出 $\\{\\xi_n\\}$ 服从大数定律的充要条件（即 $\\delta$ 的范围）；(2) 证明结论","a":"(1) 充要条件：$\\delta<\\frac12$。\n(2) $E(\\xi_n)=0$，$Var(\\xi_n)=n^{2\\delta}$。由马尔可夫条件（切比雪夫大数定律的一般形式），\n$$\\sum_{n=1}^{\\infty}\\frac{Var(\\xi_n)}{n^{2}}=\\sum_{n=1}^{\\infty}n^{2\\delta-2}$$\n收敛当且仅当 $2\\delta-2<-1$，即 $\\delta<\\frac12$。此时 $\\frac1n\\sum_{i=1}^{n}\\xi_i\\overset{P}{\\longrightarrow}0$（服从大数定律）；当 $\\delta\\ge\\frac12$ 时级数发散，大数定律不成立。","src":"2024 复旦大学 432 统计学真题"},
    "ll02": [{"q":"设 $X_1,X_2,\\dots$ 是 i.i.d. 的二阶矩存在的随机变量，$Y_n=\\sum_{i=1}^{n}X_i$。问 $\\left\\{\\dfrac{Y_n}{n^{2}}\\right\\}$ 是否服从大数定律？","a":"服从。由辛钦大数定律（二阶矩存在故期望存在），$\\dfrac{Y_n}{n}\\overset{P}{\\longrightarrow}E(X_1)$（实际上几乎必然收敛），于是\n$$\\frac{Y_n}{n^{2}}=\\frac1n\\cdot\\frac{Y_n}{n}\\overset{P}{\\longrightarrow}0\\cdot E(X_1)=0$$\n即 $\\left\\{\\frac{Y_n}{n^{2}}\\right\\}$ 依概率收敛于常数 $0$，服从大数定律。","src":"2022 复旦大学 432 统计学真题"},{"q":"用统计方法求极限 $\\displaystyle\\lim_{n\\to\\infty}3^{n}\\int_0^\\infty\\!\\!\\cdots\\!\\int_0^\\infty \\cos\\frac{x_1+\\cdots+x_n}{n}\\,e^{-3(x_1+\\cdots+x_n)}\\,dx_1\\cdots dx_n$。","a":"把 $3^{n}e^{-3\\sum x_i}$ 看成 $n$ 个 i.i.d. $Exp(3)$ 密度的乘积，积分即 $E\\big[\\cos\\bar X\\big]$，$\\bar X=\\frac1n\\sum X_i$。\n由辛钦大数定律 $\\bar X\\xrightarrow{P}E X_1=\\frac13$，$\\cos$ 连续有界，故 $E\\cos\\bar X\\to\\cos\\frac13$。\n所以原极限 $=\\cos\\frac13$。","src":"2024 北京大学光华 431 统计真题","subOf":{"id":"st-2024-3","item":"整题（2024 年 四：利用统计方法求极限 \\\\lim_{n\\\\to\\\\in…）"}}],
    "ll03": {"q":"设 $X_1,X_2,\\dots,X_n$ i.i.d. $\\sim F(x)$，记 $Y_n(x)=\\sum_{i=1}^{n}I\\{X_i\\le x\\}$，求 $\\lim_{n\\to\\infty}\\dfrac{Y_n(x)}{n}$","a":"对固定的 $x$，$I\\{X_i\\le x\\}$ 为 i.i.d. 的 0-1 变量（伯努利试验），$P(I\\{X_i\\le x\\}=1)=F(x)$。由伯努利大数定律（频率依概率收敛于概率）：\n$$\\frac{Y_n(x)}{n}\\ \\overset{P}{\\longrightarrow}\\ F(x)$$\n即经验分布函数依概率收敛于总体分布函数（格里文科定理的逐点版本）。","src":"2017 复旦大学 432 统计学真题"},
    "ll04": {"q":"某单位有 200 台电话分机，每台分机有 5% 的时间要使用外线，且各分机是否使用外线相互独立。问总机至少需装多少条外线，才能以 90% 的概率保证分机使用外线时不需等候（$z_{0.10}=1.28$）","a":"设使用外线的分机数 $X\\sim B(200,0.05)$，$E(X)=10$，$D(X)=9.5$。由中心极限定理，$\\dfrac{X-10}{\\sqrt{9.5}}$ 近似 $N(0,1)$。设需 $m$ 条外线，要求\n$$P(X\\le m)\\approx\\Phi\\left(\\frac{m-10}{\\sqrt{9.5}}\\right)\\ge0.90\\Rightarrow\\frac{m-10}{\\sqrt{9.5}}\\ge1.28\\Rightarrow m\\ge13.95$$\n故至少需装 $14$ 条外线。","src":"考研数学真题（中心极限定理）","a2":"巧解（泊松近似）：$n=200$ 大、$p=0.05$ 小、$np=10$，由泊松定理 $X\\ \\dot\\sim\\ P(10)$。查表 $P(X\\le13)=0.8645<0.90$，$P(X\\le14)=0.9165\\ge0.90$，故同样得至少 $14$ 条外线，与正态近似一致。"},
    "ll05": {"q":"某调查员调查该地区成年人中购买某商品的比率 $\\theta$，随机调查 $n$ 个顾客（$n$ 较大），购买记为 $x_i=1$，否则 $x_i=0$。求样本比例 $\\bar{x}$ 的近似分布","a":"设 $X=\\sum_{i=1}^n x_i\\sim B(n,\\theta)$，由棣莫弗-拉普拉斯中心极限定理，当 $n$ 充分大时\n$$\\frac{\\bar x-\\theta}{\\sqrt{\\theta(1-\\theta)/n}}=\\frac{X-n\\theta}{\\sqrt{n\\theta(1-\\theta)}}\\ \\overset{d}{\\longrightarrow}\\ N(0,1)$$\n即 $\\bar{x}\\ \\dot\\sim\\ N\\left(\\theta,\\ \\dfrac{\\theta(1-\\theta)}{n}\\right)$。","src":"2020 北大光华 431 统计真题","subOf":{"id":"st-2020-12","item":"整题（2020 年 四：有一位市场调查员，他感兴趣的是该地区成年人中购买某商…）"}},
    "ll06": {"q":"举出一个期望趋于正无穷，却依概率收敛到 0 的随机变量序列 $\\{X_n\\}$","a":"取 $X_n=\\begin{cases}n^{2},& \\text{概率 }\\frac1n\\\\ 0,& \\text{概率 }1-\\frac1n\\end{cases}$。则\n$$E(X_n)=n^{2}\\cdot\\frac1n+0\\cdot\\left(1-\\frac1n\\right)=n\\to+\\infty$$\n而对任意 $\\varepsilon>0$，$P(|X_n-0|\\ge\\varepsilon)=P(X_n=n^{2})=\\frac1n\\to0$，故 $X_n\\overset{P}{\\longrightarrow}0$。\n这说明“期望趋于无穷”与“依概率收敛”刻画的是不同层面的性质（大数定律研究收敛性，与期望的大小无必然关系）。","src":"2020 复旦大学 432 统计学真题"},
    "ll07": [{"q":"设 $X\\sim P(\\lambda)$，以下判断正确的是（  ）\\\\\nA. $P(X>2\\lambda)\\le1-\\frac1\\lambda$　B. $P(X>2\\lambda)\\le\\frac1\\lambda$\\\\\nC. $P(X>2\\lambda)\\ge\\frac1\\lambda$　D. $P(X>2\\lambda)\\ge1-\\frac1\\lambda$","a":"选 B。泊松分布 $E(X)=D(X)=\\lambda$，由切比雪夫不等式（只需方差存在即可估计概率上界）：\n$$P(X>2\\lambda)=P(X-\\lambda>\\lambda)\\le P(|X-\\lambda|>\\lambda)\\le\\frac{D(X)}{\\lambda^{2}}=\\frac1\\lambda$$","src":"2023 上海财经大学 432 统计学真题"},{"q":"设随机变量 $X$ 服从参数为 $2$ 的泊松分布，用切比雪夫不等式估计 $P\\{|X-2|\\ge2\\}$ 的上界","a":"泊松分布 $E(X)=D(X)=\\lambda=2$。\n$$P\\{|X-2|\\ge2\\}\\le\\frac{D(X)}{2^{2}}=\\frac{2}{4}=\\frac12$$","src":"考研数学真题（切比雪夫不等式）","a2":"巧解（精确计算对比）：泊松分布可直接精确算出\n$$P\\{|X-2|\\ge2\\}=1-P(X=1)-P(X=2)-P(X=3)=1-\\frac{16}{3}e^{-2}\\approx0.278$$\n可见切比雪夫上界 $\\tfrac12$ 较为宽松。"},{"q":"设 $X_n\\sim B(n,\\frac12)$，要求 $\\frac{X_n}{n}$ 与 $\\frac12$ 的差距小于 $0.04$ 的概率大于 $0.95$，用切比雪夫不等式求 $n$ 的最小值。","a":"$E\\frac{X_n}{n}=\\frac12$，$D\\frac{X_n}{n}=\\frac{1}{4n}$。切比雪夫：$P\\big(\\big|\\frac{X_n}{n}-\\frac12\\big|\\ge0.04\\big)\\le\\frac{1/(4n)}{0.04^{2}}=\\frac{156.25}{n}$。\n要它 $<0.05$，需 $n>3125$，故最小整数 $n=3126$（$n=3125$ 只保证 $\\le0.05$，不保证严格大于 $0.95$）。","src":"2023 北京大学数院 431 统计真题","subOf":{"id":"st-2023-13","item":"整题（2023 年 六：设 ，如果要求 与 的差距小于 的概率大于 ，求 的…）"}}],
    "sm01": {"q":"调查镜片的曲率，据调查 500 个镜片的平均曲率为 0.5。则调查的总体是（  ）\\\\\nA. 抽查的 500 个镜片　B. 最近 500 个镜片\\\\\nC. 今天销售的所有镜片　D. 该厂生产的所有镜片","a":"选 D。总体是研究对象的全体（该厂生产的所有镜片的曲率），样本是其中被抽取观测的 500 个镜片；样本是总体的一个子集，二者不可混淆。","src":"2023 上海财经大学 432 统计学真题"},
    "sm02": {"q":"根据沪深 300 指数 2020 年和 2023 年的年化日指数收益率：2020 年 $n_1=244$，均值 $26.5\\%$，标准差 $22.3\\%$；2023 年 $n_2=242$，均值 $-11.2\\%$，标准差 $10.1\\%$。将这两年的样本合并，求合并后的均值、标准差","a":"合并均值（按样本量加权）：\n$$\\bar{x}=\\frac{n_1\\bar{x}_1+n_2\\bar{x}_2}{n_1+n_2}=\\frac{244\\times0.265+242\\times(-0.112)}{486}\\approx0.077=7.7\\%$$\n合并标准差：$s^{2}=\\dfrac{(n_1-1)s_1^{2}+(n_2-1)s_2^{2}+n_1(\\bar{x}_1-\\bar{x})^{2}+n_2(\\bar{x}_2-\\bar{x})^{2}}{n_1+n_2-1}\\approx0.0656$，故 $s\\approx0.256=25.6\\%$。","src":"2025 北大光华 431 统计真题","subOf":{"id":"st-2025-17","item":"整题（2025 年 六：根据沪深300 指数在 2020 年和 2023 年…）"}},
    "sm03": {"q":"名词解释：样本均值、样本方差","a":"样本均值 $\\bar{X}=\\dfrac1n\\sum_{i=1}^{n}X_i$——样本观测值的算术平均，是总体均值 $\\mu$ 的估计；\n样本方差 $S^{2}=\\dfrac{1}{n-1}\\sum_{i=1}^{n}(X_i-\\bar{X})^{2}$——用 $n-1$ 作分母（自由度修正）使其成为总体方差 $\\sigma^{2}$ 的无偏估计：$E(S^{2})=\\sigma^{2}$。","src":"2017 复旦大学 432 统计学真题"},
    "sm04": [{"q":"某校学生的成绩服从正态分布 $X\\sim N(\\mu,36)$，在显著性水平 $\\alpha=0.05$ 下，要使估计 $\\mu$ 的测量误差控制在 $\\pm1$ 之内，需要多大的样本量（  ）\\\\\nA. 139　B. 2238　C. 48　D. 934","a":"由 $\\bar{X}\\sim N(\\mu,\\frac{36}{n})$，误差 $\\pm1$ 对应置信区间半宽 $z_{0.025}\\dfrac{6}{\\sqrt n}=1$：\n$$\\sqrt n=1.96\\times6=11.76\\ \\Rightarrow\\ n\\approx138.3$$\n向上取整得 $n=139$，选 A。","src":"2016 北京师范大学 432 统计学真题"},{"q":"设 $X_1,\\dots,X_n$ i.i.d. $\\sim N(0,1)$，判断：A. $\\bar X\\sim N(0,\\frac{1}{n^{2}})$；B. $\\frac{\\sqrt{n}\\bar X}{S}\\sim t(n-1)$；C. $\\sum X_i^{2}\\sim\\chi^{2}(n)$；D. $n\\bar X\\sim N(0,n)$。","a":"$\\bar X\\sim N(0,\\frac1n)$，故 A 的方差写错（应为 $\\frac1n$ 而非 $\\frac1{n^{2}}$），A 错。\n$\\frac{\\sqrt{n}\\bar X}{S}=\\frac{\\bar X}{S/\\sqrt n}$，分子标准正态、分母为 $\\chi^{2}(n-1)/(n-1)$ 的平方根且独立，故 B 对。\n$\\sum X_i^{2}$ 是 $n$ 个独立标准正态平方和，C 对。\n$n\\bar X$ 是 $\\bar X$ 的线性变换，$N(0,n^{2}\\cdot\\frac1n)=N(0,n)$，D 对。答案：B、C、D。","src":"2025 北京大学光华 431 统计真题","subOf":{"id":"st-2025-1","item":"整题（2025 年 一：不定项选择题（多选、少选、错选均不得分，每题 4 分…）"}}],
    "sm05": {"q":"设 $X_1,\\dots,X_n$ 独立同分布于 $N(\\mu,\\sigma^2)$，$F$ 为其分布函数。求 $-2\\sum_{i=1}^{n}\\ln F(X_i)$ 的分布","a":"连续型随机变量经分布函数变换后均匀：$F(X_i)\\sim U(0,1)$。又 $-2\\ln U\\sim\\chi^2(2)$，故\n$$-2\\ln F(X_i)\\sim\\chi^2(2),\\qquad -2\\sum_{i=1}^{n}\\ln F(X_i)\\sim\\chi^2(2n)$$","src":"2022 复旦大学 432 统计学真题"},
    "sm06": {"q":"设 $X_1,\\dots,X_{2n}$ 为来自总体 $X\\sim N(\\mu,\\sigma^2)$ 的样本，$\\bar X$ 为样本均值。求 $E\\left[\\sum_{i=1}^{n}\\left(X_i+X_{n+i}-2\\bar X\\right)^2\\right]$","a":"令 $Y_i=X_i+X_{n+i}$，则 $Y_1,\\dots,Y_n$ 独立同分布于 $N(2\\mu,2\\sigma^2)$，且 $\\bar Y=\\frac1n\\sum_{i=1}^n Y_i=2\\bar X$。于是\n$$\\sum_{i=1}^{n}\\left(X_i+X_{n+i}-2\\bar X\\right)^2=\\sum_{i=1}^{n}(Y_i-\\bar Y)^2=(n-1)S_Y^2$$\n由 $E\\left[(n-1)S_Y^2\\right]=(n-1)\\cdot(2\\sigma^2)$，得所求期望为 $2(n-1)\\sigma^2$。","src":"2016 复旦大学 432 统计学真题"},
    "sm07": {"q":"设 $X_1,\\dots,X_n\\overset{iid}{\\sim}N(0,1)$，$S^2$ 为样本方差。求统计量 $T=\\dfrac{\\sqrt n\\,\\bar X}{S}$ 的分布","a":"$\\bar X\\sim N(0,\\frac1n)$，故 $\\sqrt n\\,\\bar X\\sim N(0,1)$；又 $\\dfrac{(n-1)S^2}{1}\\sim\\chi^2(n-1)$ 且与 $\\bar X$ 独立。由 $t$ 分布定义：\n$$T=\\frac{\\sqrt n\\,\\bar X}{S}=\\frac{\\sqrt n\\,\\bar X}{\\sqrt{\\dfrac{(n-1)S^2}{n-1}}}\\sim t(n-1)$$","src":"2025 北大光华 431 统计真题"},
    "sm08": {"q":"随机变量 $X\\sim F(n,n)$，求 $P(X<1)$","a":"若 $X\\sim F(n,n)$，则 $\\dfrac1X\\sim F(n,n)$（分子分母自由度互换后仍同分布），故\n$$P(X<1)=P\\left(\\frac1X>1\\right)=P(X>1)$$\n又 $P(X<1)+P(X>1)=1$（$X>0$），因此 $P(X<1)=\\dfrac12$。","src":"2017 南开大学 432 统计学真题"},
    "sm09": {"q":"$X_1,\\dots,X_n$ 为来自正态分布 $N(\\mu,1)$ 的简单随机样本。记 $z_{\\alpha}$ 为标准正态分布的 $100\\alpha\\%$ 分位数，则由此样本所构造的置信水平分别为 95% 与 90% 的双侧置信区间长度之比为（  ）","a":"$N(\\mu,1)$ 的\\textbf{单均值}（$\\sigma=1$ 已知）双侧置信区间长度为 $2z_{\\alpha/2}\\cdot\\dfrac{1}{\\sqrt n}$。\n95% 区间长 $=\\dfrac{2z_{0.975}}{\\sqrt n}$，90% 区间长 $=\\dfrac{2z_{0.95}}{\\sqrt n}$，故两者之比为\n$$\\frac{2z_{0.975}/\\sqrt n}{2z_{0.95}/\\sqrt n}=\\frac{z_{0.975}}{z_{0.95}}$$\n即选项 B。关键：区间长度比仅由分位数决定，与样本量 $n$ 无关。","src":"2016 中山大学 432 统计学真题"},
    "sm10": {"q":"下列关于统计学常用分布的判断中，错误的是（  ）\\\\\nA. 若 $Z\\sim F(n_1,n_2)$，则 $\\frac1Z\\sim F(n_2,n_1)$\\\\\nB. 若 $T\\sim t(n)$，则 $T^{2}\\sim F(1,n)$\\\\\nC. 若 $X\\sim N(0,1)$，则 $X^{2}\\sim\\chi^{2}(1)$\\\\\nD. 若 $X\\sim N(0,1)$，$Y\\sim\\chi^{2}(n)$，则 $\\frac{X}{Y}\\sim t(n)$","a":"选 D。$t$ 分布的定义要求 $\\dfrac{X}{\\sqrt{Y/n}}\\sim t(n)$（需 $X,Y$ 独立且 $Y$ 除以自由度后开方），而不是 $X/Y$。A、B、C 均正确：\n$$F(n_1,n_2)\\ \\text{的倒数}\\ \\sim F(n_2,n_1);\\qquad T\\sim t(n)\\Rightarrow T^{2}\\sim F(1,n);\\qquad N(0,1)^{2}\\sim\\chi^{2}(1)$$","src":"2020 中山大学 432 统计学真题"},
    "sm11": {"q":"设有来自方差为 $\\sigma^{2}$ 的总体的随机样本 $X_1,\\dots,X_n$，定义样本均值 $\\bar X$，则 $Var(X_1-\\bar X)=$（  ）","a":"$Var(\\bar X)=\\dfrac{\\sigma^{2}}{n}$，且 $Cov(X_1,\\bar X)=\\dfrac{1}{n}Cov(X_1,X_1)=\\dfrac{\\sigma^{2}}{n}$，故\n$$Var(X_1-\\bar X)=Var(X_1)+Var(\\bar X)-2Cov(X_1,\\bar X)=\\sigma^{2}+\\frac{\\sigma^{2}}{n}-2\\frac{\\sigma^{2}}{n}=\\frac{n-1}{n}\\sigma^{2}$$\n选 D。核心：样本均值是各 $X_i$ 的线性组合，$Cov(X_i,\\bar X)=\\sigma^{2}/n$、$Var(\\bar X)=\\sigma^{2}/n$。","src":"2017 北京师范大学 432 统计学真题"},
    "est01": {"q":"下列说法正确的是（  ）\\\\\nA. 样本量的增加可以提高检验的显著水平\\\\\nB. 经验分布函数是单调增函数\\\\\nC. 样本容量越大，样本方差越小\\\\\nD. 统计量是样本的函数","a":"选 D（官方答案 D 或 BD）。统计量是根据样本数据计算得到的量，是样本的函数，这是点估计的基础（用统计量 $\\hat\\theta(X_1,\\dots,X_n)$ 估计总体参数）。\nA 错：样本量增大提高的是检验功效，显著性水平由研究者设定；C 错：方差反映数据的离散程度，不随样本量必然减小；B 有歧义：经验分布函数为非减右连续函数。","src":"2025 北大光华 431 统计真题"},
    "est02": {"q":"$X_1,\\dots,X_n$ 为总体分布的简单随机样本，下列是总体均值 $\\mu$ 的无偏估计的有（  ）（不定项）\\\\\nA. $X_1$　B. $\\bar{X}$　C. $X_1-X_2+X_n$　D. $10X_1-9X_n$","a":"无偏性要求 $E(\\hat\\theta)=\\mu$：\nA：$E(X_1)=\\mu$ ✓；B：$E(\\bar X)=\\mu$ ✓；C：$E(X_1-X_2+X_n)=\\mu-\\mu+\\mu=\\mu$ ✓；D：$E(10X_1-9X_n)=10\\mu-9\\mu=\\mu$ ✓。\n故 A、B、C、D 均为 $\\mu$ 的无偏估计（线性无偏估计中系数之和为 1 即可）。","subOf":{"id":"st-2025-1","item":"2"},"src":"2025 北大光华 431 统计真题"},
    "est04": {"q":"有来自二阶矩存在总体 $X$ 的随机样本 $X_1,\\dots,X_n$，设 $S^{2}=\\frac{1}{n-1}\\sum(X_i-\\bar{X})^{2}$，则 $S$ 一定是总体标准差 $\\sigma$ 的（  ）\\\\\nA. UMVUE　B. 相合估计　C. 无偏估计　D. MLE","a":"选 B。$S^{2}$ 是 $\\sigma^{2}$ 的相合估计（$S^{2}\\overset{P}{\\to}\\sigma^{2}$），由相合性的连续性（$g$ 连续时 $g(\\hat\\theta_n)\\overset{P}{\\to}g(\\theta)$），$S=\\sqrt{S^{2}}$ 是 $\\sigma$ 的相合估计。但一般 $E(S)\\ne\\sigma$（不是无偏的），也不一定是 UMVUE 或 MLE。","src":"2016 南开大学 432 统计学真题"},
    "est05": [{"q":"设 $Y_1,\\dots,Y_n$ 独立同分布，密度 $f(y;\\theta)=\\dfrac1\\theta\\ (0\\le y\\le\\theta)$，$\\theta>0$ 未知。求 $\\theta$ 的矩估计量，并计算其均方误差（MSE）","a":"$E(Y)=\\dfrac\\theta2$，令 $\\bar Y=\\dfrac\\theta2$，得矩估计 $\\hat\\theta_1=2\\bar Y$。\n$E(\\hat\\theta_1)=2E(\\bar Y)=\\theta$（无偏），$D(\\hat\\theta_1)=4D(\\bar Y)=\\dfrac4n\\cdot\\dfrac{\\theta^{2}}{12}=\\dfrac{\\theta^{2}}{3n}$。\n$$\\mathrm{MSE}(\\hat\\theta_1)=D(\\hat\\theta_1)=\\dfrac{\\theta^{2}}{3n}$$","src":"2021 复旦大学 861 概率论与数理统计真题","a2":"巧解（二阶矩法）：$E(Y^2)=\\dfrac{\\theta^2}{3}$，令样本二阶矩 $\\dfrac1n\\sum Y_i^2=\\dfrac{\\theta^2}{3}$，得另一矩估计 $\\hat\\theta=\\sqrt{\\dfrac3n\\sum Y_i^2}$，说明矩估计随所取矩的阶数不同而不同、不唯一。"},{"q":"设 $X_1,\\dots,X_n$ 来自总体 $X\\sim f(x)=\\theta x^{\\theta-1}\\,I\\{0<x<1\\}$，求 $\\theta$ 的矩估计","a":"$E(X)=\\int_0^1 x\\cdot\\theta x^{\\theta-1}\\,dx=\\frac{\\theta}{\\theta+1}$。令样本一阶矩等于总体一阶矩：\n$$\\bar X=\\frac{\\theta}{\\theta+1}\\ \\Rightarrow\\ \\hat\\theta_{M}=\\frac{\\bar X}{1-\\bar X}$$","src":"2020 复旦大学 432 统计学真题"}],
    "est06": [{"q":"设 $Y_1,\\dots,Y_n$ 独立同分布，密度 $f(y;\\theta)=\\dfrac1\\theta\\ (0\\le y\\le\\theta)$，$\\theta>0$ 未知。求 $\\theta$ 的最大似然估计量，并计算其 MSE","a":"似然 $L(\\theta)=\\prod_{i=1}^{n}\\dfrac1\\theta=\\dfrac1{\\theta^{n}}$（需 $0\\le y_i\\le\\theta$，即 $\\theta\\ge y_{(n)}$）。$L$ 关于 $\\theta$ 递减，故 $\\hat\\theta_2=Y_{(n)}=\\max_{1\\le i\\le n}Y_i$。\n$Y_{(n)}$ 的密度 $f(z)=\\dfrac{n z^{n-1}}{\\theta^{n}}\\ (0\\le z\\le\\theta)$，故 $E(Y_{(n)})=\\dfrac{n}{n+1}\\theta$，$E(Y_{(n)}^{2})=\\dfrac{n}{n+2}\\theta^{2}$。\n$$\\mathrm{MSE}(\\hat\\theta_2)=D+\\mathrm{Bias}^{2}=\\dfrac{n}{(n+2)(n+1)^{2}}\\theta^{2}+\\left(\\dfrac{\\theta}{n+1}\\right)^{2}=\\dfrac{2\\theta^{2}}{(n+1)(n+2)}$$","src":"2021 复旦大学 861 概率论与数理统计真题"},{"q":"设 $X_1,\\dots,X_n$ 来自总体 $X\\sim f(x)=\\theta x^{\\theta-1}\\,I\\{0<x<1\\}$。求 $\\theta$ 的 MLE 并验证无偏性","a":"似然 $L(\\theta)=\\prod_{i=1}^{n}\\theta x_i^{\\theta-1}=\\theta^{n}\\left(\\prod x_i\\right)^{\\theta-1}$，对数似然\n$$\\ln L=n\\ln\\theta+(\\theta-1)\\sum_{i=1}^{n}\\ln x_i\\ \\Rightarrow\\ \\frac{\\partial\\ln L}{\\partial\\theta}=\\frac{n}{\\theta}+\\sum\\ln x_i=0$$\n得 $\\hat\\theta_{MLE}=-\\dfrac{n}{\\sum_{i=1}^{n}\\ln X_i}$。\n无偏性：$-\\ln X\\sim Exp(\\theta)$，故 $-\\sum_{i=1}^{n}\\ln X_i\\sim\\Gamma(n,\\theta)$，$E\\!\\left(\\dfrac{n}{-\\sum\\ln X_i}\\right)=\\dfrac{n\\theta}{n-1}\\ne\\theta$，即 $\\hat\\theta_{MLE}$ 有偏（偏差随 $n$ 增大趋于 0）。","src":"2020 复旦大学 432 统计学真题"},{"q":"设 $X_1,\\dots,X_n$ 是来自 $N(\\mu,\\sigma^{2})$ 的独立样本，$\\mu,\\sigma^{2}$ 均未知。已知 $P(X>a)=0.05$，求 $a$ 的最大似然估计。","a":"把 $a$ 写成参数函数：$0.05=P(X>a)=1-\\Phi\\!\\big(\\frac{a-\\mu}{\\sigma}\\big)$，故 $a=\\mu+z_{0.95}\\sigma$，其中 $z_{0.95}\\approx1.645$ 是标准正态上 $0.05$ 分位数。\nMLE 为 $\\hat\\mu=\\bar X$、$\\hat\\sigma^{2}=\\frac1n\\sum(X_i-\\bar X)^{2}$（注意除以 $n$，不是 $n-1$）。\n由 MLE 的不变性，$\\hat a=\\hat\\mu+z_{0.95}\\hat\\sigma=\\bar X+1.645\\sqrt{\\frac1n\\sum(X_i-\\bar X)^{2}}$。","src":"2024 北京大学光华 431 统计真题","subOf":{"id":"st-2024-2","item":"整题（2024 年 二：设 是来自 的独立样本， 均未知；已知某常数 满足 …）"}}],
    "est07": {"q":"以下关于区间估计的说法正确的是（  ）\\\\\nA. 区间估计是指用一个区间来估计总体参数的真值\\\\\nB. 区间估计是指用一个点来估计总体参数的真值\\\\\nC. 区间估计是指用一个区间来估计样本统计量的真值\\\\\nD. 区间估计是指用一个点来估计样本统计量的真值","a":"选 A。区间估计在点估计的基础上，给出包含未知总体参数真值的一个区间 $(\\hat\\theta_1,\\hat\\theta_2)$，并配以置信水平 $1-\\alpha$（$P(\\hat\\theta_1<\\theta<\\hat\\theta_2)=1-\\alpha$）；它估计的是总体参数而非样本统计量。","src":"2023 上海财经大学 432 统计学真题"},
    "est08": [{"q":"从正态总体 $X\\sim N(\\mu,\\sigma^{2})$ 中抽得容量 $n=36$ 的样本，总体标准差 $\\sigma=6$ 已知，样本均值 $\\bar{x}=50$。求 $\\mu$ 的 95% 置信区间（$z_{0.025}=1.96$）","a":"$$\\bar{x}\\pm z_{\\alpha/2}\\frac{\\sigma}{\\sqrt{n}}=50\\pm1.96\\cdot\\frac{6}{6}=50\\pm1.96=(48.04,\\ 51.96)$$","src":"2013 年中央财经 432 统计学真题"},{"q":"某股票 100 天的数据，年化对数收益率为 15%，标准差为 9%。(1) 求年化对数收益率 95% 的置信区间；(2) 若当前股价为 10 元，求股价 95% 的置信区间","a":"(1) $\\mu$ 的 95% 置信区间：$0.15\\pm1.96\\cdot\\dfrac{0.09}{\\sqrt{100}}=0.15\\pm0.01764=(0.13236,\\ 0.16764)$，即 $(13.24\\%,\\ 16.76\\%)$。\n(2) 未来股价 $P=10\\,e^{r}$（$r$ 为对数收益率），故股价区间为 $(10e^{0.1324},\\ 10e^{0.1676})\\approx(11.42,\\ 11.82)$ 元。","src":"2013 北大光华 431 统计真题"}],
    "est09": {"q":"为检验声波是否对心率有影响，对 9 位测试者测得有声波与无声波时的心率差 $d_i$（有声波－无声波）为 $6,7,-1,13,-5,13,6,2,4$。求心率差均值的 95% 置信区间（$t_{0.975}(8)=2.306$），并判断声波对心率是否有显著影响","a":"$\\bar d=\\frac{45}{9}=5$，$S_d^2=\\frac{280}{8}=35$（$S_d=\\sqrt{35}\\approx5.916$）。\n$$\\bar d\\pm t_{0.975}(8)\\frac{S_d}{\\sqrt n}=5\\pm2.306\\times\\frac{\\sqrt{35}}{3}\\approx5\\pm4.55=(0.45,\\ 9.55)$$\n区间不包含 $0$，故在 $\\alpha=0.05$ 下声波对心率有显著影响。","src":"2021 北大光华 431 统计真题","subOf":{"id":"st-2021-21","item":"整题（2021 年 二：为检验声波是否对心率有影响，对 9 位测试者进行测试…）"}},
    "est10": {"q":"设 $X_1,\\dots,X_n$ 是 i.i.d. 的 $N(\\mu,\\sigma^{2})$，其中 $\\mu$ 已知、$\\sigma^{2}$ 未知。(1) 试用两种方法给出 $\\sigma^{2}$ 的置信区间；(2) 给出 $\\sigma^{4}$ 的置信区间","a":"(1) 方法一（用样本方差）：$\\dfrac{(n-1)S^{2}}{\\sigma^{2}}\\sim\\chi^{2}(n-1)$，得\n$$\\left(\\frac{(n-1)S^{2}}{\\chi^{2}_{\\alpha/2}(n-1)},\\ \\frac{(n-1)S^{2}}{\\chi^{2}_{1-\\alpha/2}(n-1)}\\right)$$\n方法二（$\\mu$ 已知）：$\\dfrac{\\sum_{i=1}^{n}(X_i-\\mu)^{2}}{\\sigma^{2}}\\sim\\chi^{2}(n)$，得\n$$\\left(\\frac{\\sum(X_i-\\mu)^{2}}{\\chi^{2}_{\\alpha/2}(n)},\\ \\frac{\\sum(X_i-\\mu)^{2}}{\\chi^{2}_{1-\\alpha/2}(n)}\\right)$$\n(2) 由 $a<\\sigma^{2}<b\\iff a^{2}<\\sigma^{4}<b^{2}$，将 (1) 中区间端点平方即可。","src":"2021 北京师范大学 432 统计学真题"},
    "est11": {"q":"设 $X_1,\\dots,X_n$ 是从正态总体 $N(\\mu,\\sigma^{2})$ 中抽出的随机样本，证明样本方差 $S^{2}$ 与样本均值 $\\bar X$ 相互独立","a":"令 $\\bar X=\\frac1n\\sum X_i$，$S^{2}=\\frac{1}{n-1}\\sum(X_i-\\bar X)^{2}$。取正交阵 $A$（第一行 $A_{1\\cdot}=\\frac{1}{\\sqrt n}(1,\\dots,1)$），作变换 $Z=AX$，则 $Z_1=\\sqrt n\\,\\bar X$，且 $\\sum_{i=1}^{n}Z_i^{2}=\\sum_{i=1}^{n}X_i^{2}=\\sum_{i=1}^{n}(X_i-\\bar X)^{2}+n\\bar X^{2}=(n-1)S^{2}+Z_1^{2}$。\n由 $X_i$ 独立正态 $\\Rightarrow$ 正交变换下 $Z_1,\\dots,Z_n$ 相互独立。而 $\\sum_{i=2}^{n}Z_i^{2}=(n-1)S^{2}$，故 $Z_1=\\sqrt n\\bar X$ 与 $S^{2}$ 独立。这是后续 $t$、$F$ 分布等抽样分布推导的根基。","src":"2017 中国科学技术大学 432 统计学真题"},
    "est12": {"q":"$X_1,\\dots,X_n$ 为 $F(X,\\theta)$ 的简单随机样本，下列说法正确的是（  ）（不定项）\\\\\nA. 似然函数是 $\\theta$ 的函数\\\\\nB. 似然函数是 $X_1,\\dots,X_n$ 的函数\\\\\nC. $g(\\theta)$ 的极大似然估计是 $g(\\hat\\theta)$，其中 $\\hat\\theta$ 为 $\\theta$ 的 MLE\\\\\nD. 最大似然估计是似然函数的最大值","a":"选 A、C。A：给定样本后 $L(\\theta)=\\prod f(x_i;\\theta)$ 是参数 $\\theta$ 的函数，正确；B 错（是 $\\theta$ 的函数而非样本的函数）；C：MLE 的不变性（$g$ 连续时 $\\widehat{g(\\theta)}=g(\\hat\\theta)$），正确；D 错：最大似然估计是使似然函数取最大值的参数 $\\theta$ 的值，而非似然函数的最大值本身。","subOf":{"id":"st-2025-1","item":"3"},"src":"2025 北大光华 431 统计真题"},
    "est13": [{"q":"有来自总体 $U(\\theta,2\\theta)$ 的随机样本 $X_1,\\dots,X_n$，求 $\\theta$ 的矩估计和 MLE，并验证无偏性和相合性","a":"矩估计：$E(X)=\\frac{3\\theta}{2}$，令 $\\bar X=\\frac{3\\theta}{2}$，得 $\\hat\\theta_M=\\frac{2}{3}\\bar X$。$E(\\hat\\theta_M)=\\theta$ 无偏；由辛钦大数定律 $\\bar X\\overset{P}{\\to}\\frac{3\\theta}{2}$，故 $\\hat\\theta_M\\overset{P}{\\to}\\theta$ 相合。\nMLE：$L(\\theta)=\\frac{1}{\\theta^{n}}$，约束 $\\theta\\le X_{(1)}\\le X_{(n)}\\le 2\\theta$，即 $\\frac{X_{(n)}}{2}\\le\\theta\\le X_{(1)}$。$L(\\theta)=\\theta^{-n}$ 关于 $\\theta$ 单调递减，故 $\\theta$ 取**最小值**时为 MLE，即 $\\hat\\theta_{MLE}=\\frac{X_{(n)}}{2}$。令 $Y_i=\\frac{X_i-\\theta}{\\theta}\\sim U(0,1)$，则 $Y_{(n)}\\sim\\mathrm{Beta}(n,1)$、$E(Y_{(n)})=\\frac{n}{n+1}$，故 $E(\\hat\\theta_{MLE})=\\frac{2n+1}{2n+2}\\theta\\ne\\theta$ 有偏（渐近无偏）；又 $Y_{(n)}\\overset{P}{\\to}1$ 即 $X_{(n)}\\overset{P}{\\to}2\\theta$，故 $\\hat\\theta_{MLE}\\overset{P}{\\to}\\theta$ 相合。","src":"2019 复旦大学 432 统计学真题","subOf":{"id":"st-2021-8","item":"整题（2021 年 十：有来自总体 的 个随机样本 ，求 的最大似然估计，并…）"}},{"q":"设 $X_1,\\dots,X_n$ i.i.d. $\\sim N(\\mu,\\sigma^{2})$，$\\mu$ 已知。证明：(1) $\\dfrac1n\\sum_{i=1}^{n}(X_i-\\mu)^{2}$ 是 $\\sigma^{2}$ 的有效估计；(2) $\\dfrac1n\\sqrt{\\dfrac{\\pi}{2}}\\sum_{i=1}^{n}|X_i-\\mu|$ 是 $\\sigma$ 的无偏估计但不有效","a":"(1) 令 $Z_i=(X_i-\\mu)/\\sigma\\sim N(0,1)$，$\\hat\\sigma_1^{2}=\\frac{\\sigma^{2}}{n}\\sum Z_i^{2}$。$E(\\hat\\sigma_1^{2})=\\sigma^{2}$，$Var(\\hat\\sigma_1^{2})=\\frac{\\sigma^{4}}{n^{2}}\\cdot 2n=\\frac{2\\sigma^{4}}{n}$，达到 C-R 下界 $\\frac{2\\sigma^{4}}{n}$，故有效。\n(2) $E|Z_i|=\\sqrt{\\frac2\\pi}$，故 $E\\left[\\frac1n\\sqrt{\\frac\\pi2}\\sum|X_i-\\mu|\\right]=\\sqrt{\\frac\\pi2}\\cdot\\sigma\\sqrt{\\frac2\\pi}=\\sigma$ 无偏；但其方差大于 C-R 下界，故不有效。","src":"2019 复旦大学 432 统计学真题"},{"q":"对于下述两个命题：命题 A：$\\hat\\theta$ 是 $\\theta$ 的有效估计；命题 B：$\\hat\\theta$ 是 $\\theta$ 的 UMVUE。下列结论正确的是（  ）","a":"有效估计 = 无偏且\\textbf{方差达到 C-R 下界}的估计量，故其方差在所有无偏估计中最小 $\\Rightarrow$ 必为 UMVUE，即 $A\\Rightarrow B$。\n反之，UMVUE 方差最小但不一定达到 C-R 下界（可因信息量未充分利用或非正则情形），故 $B\\not\\Rightarrow A$。选 (b) $A\\Rightarrow B,\\ B\\not\\Rightarrow A$。","src":"2021 南开大学 432 统计学真题"},{"q":"两组独立样本 $x_1,\\dots,x_n\\sim N(\\mu_1,\\sigma_1^{2})$、$y_1,\\dots,y_m\\sim N(\\mu_2,\\sigma_2^{2})$，$\\sigma_1,\\sigma_2$ 已知，$\\theta=\\mu_1-\\mu_2$。若 $n+m=N$ 固定，如何分配 $n,m$ 使 $\\hat\\theta=\\bar x-\\bar y$ 的均方误差最小？","a":"$\\hat\\theta$ 无偏，故 MSE $=\\operatorname{Var}(\\hat\\theta)=\\frac{\\sigma_1^{2}}{n}+\\frac{\\sigma_2^{2}}{m}$。\n在 $n+m=N$ 下用拉格朗日乘子：$-\\frac{\\sigma_1^{2}}{n^{2}}+\\lambda=0$，$-\\frac{\\sigma_2^{2}}{m^{2}}+\\lambda=0$，得 $n:m=\\sigma_1:\\sigma_2$。\n所以 $n=\\frac{\\sigma_1}{\\sigma_1+\\sigma_2}N$，$m=\\frac{\\sigma_2}{\\sigma_1+\\sigma_2}N$——方差大的一组多分样本。","src":"2023 北京大学光华 431 统计真题"}],
    "est14": {"q":"有来自总体 $N(\\mu,1)$ 的 $n$ 个随机样本 $X_1,\\dots,X_n$，证明：$\\bar{X}$ 是充分统计量","a":"样本联合密度\n$$f(x_1,\\dots,x_n;\\mu)=\\frac{1}{(2\\pi)^{n/2}}\\exp\\left\\{-\\frac{1}{2}\\sum_{i=1}^{n}(x_i-\\mu)^{2}\\right\\}$$\n分解为\n$$=\\underbrace{\\frac{1}{(2\\pi)^{n/2}}e^{-\\frac12\\sum(x_i-\\bar x)^{2}}}_{h(x)}\\cdot\\underbrace{e^{-\\frac{n}{2}(\\bar x-\\mu)^{2}}}_{g(\\bar x,\\,\\mu)}$$\n由因子分解定理，$\\bar{X}$ 是 $\\mu$ 的充分统计量（给定 $\\bar X$ 后样本的条件分布与 $\\mu$ 无关）。","src":"2021 复旦大学 432 统计学真题","subOf":{"id":"st-2021-8","item":"整题（2021 年 十：有来自总体 的 个随机样本 ，求 的最大似然估计，并…）"}},
    "est15": {"q":"设有来自 $U(-\\theta,\\theta)$ 的简单随机样本 $X_1,\\dots,X_n$（$\\theta>0$）。(1) 证明 $T=\\max\\{|X_1|,\\dots,|X_n|\\}$ 是 $\\theta$ 的充分统计量；(2) 求 $\\theta$ 的 MLE","a":"(1) 联合密度\n$$f(x_1,\\dots,x_n;\\theta)=\\frac{1}{(2\\theta)^{n}}\\prod_{i=1}^{n}I\\{|x_i|\\le\\theta\\}=\\underbrace{\\frac{1}{(2\\theta)^{n}}I\\{\\max|x_i|\\le\\theta\\}}_{g(T,\\theta)}\\cdot 1$$\n由因子分解定理，$T=\\max\\{|X_i|\\}$ 是 $\\theta$ 的充分统计量。\n(2) 似然 $\\frac{1}{(2\\theta)^n}$ 关于 $\\theta$ 递减且约束 $\\theta\\ge T$，故 $\\hat\\theta_{MLE}=T=\\max\\{|X_1|,\\dots,|X_n|\\}$。","src":"2024 复旦大学 432 统计学真题"},
    "est16": {"q":"$X_1,\\dots,X_n$ 是来自参数为 $\\lambda$ 的指数分布总体的随机样本（密度 $f(x)=\\lambda e^{-\\lambda x},\\ x>0$）。(1) 求 $G=2\\lambda\\sum_{i=1}^{n}X_i$ 的分布；(2) 基于枢轴量 $G$ 给出 $\\lambda$ 的 $1-\\alpha$ 置信水平的置信区间","a":"(1) $\\lambda X_i\\sim Exp(1)$，且 $2\\lambda X_i\\sim\\chi^{2}(2)$，故 $G=2\\lambda\\sum X_i\\sim\\chi^{2}(2n)$。\n(2) $G$ 为枢轴量（分布与 $\\lambda$ 无关）。由 $\\chi^{2}_{1-\\alpha/2}(2n)\\le G\\le\\chi^{2}_{\\alpha/2}(2n)$ 反解 $\\lambda$：\n$$\\frac{\\chi^{2}_{1-\\alpha/2}(2n)}{2\\sum X_i}\\le\\lambda\\le\\frac{\\chi^{2}_{\\alpha/2}(2n)}{2\\sum X_i}$$\n即 $\\lambda$ 的 $1-\\alpha$ 置信区间为 $\\left(\\dfrac{\\chi^{2}_{1-\\alpha/2}(2n)}{2\\sum X_i},\\ \\dfrac{\\chi^{2}_{\\alpha/2}(2n)}{2\\sum X_i}\\right)$。","src":"2020 复旦大学 861 概率论与数理统计真题"},
    "est17": {"q":"设总体 $X\\sim N(\\mu_1,\\sigma_0^{2})$、$Y\\sim N(\\mu_2,\\sigma_1^{2})$ 相互独立，$\\sigma_0^{2}$ 已知，样本量分别为 $n_1,n_2$。若 $\\sigma_0^{2}=\\sigma_1^{2}$，写出 $\\mu_1-\\mu_2$ 的 $1-\\alpha$ 置信区间","a":"两均值差且\\textbf{方差异已知} $\\Rightarrow$ 用 $z$ 型枢轴量\n$$Z=\\frac{\\bar X-\\bar Y-(\\mu_1-\\mu_2)}{\\sqrt{\\sigma_0^{2}/n_1+\\sigma_1^{2}/n_2}}\\sim N(0,1)$$\n故 $\\mu_1-\\mu_2$ 的 $1-\\alpha$ 置信区间为\n$$\\bar X-\\bar Y\\pm z_{\\alpha/2}\\sqrt{\\frac{\\sigma_0^{2}}{n_1}+\\frac{\\sigma_1^{2}}{n_2}}=\\bar X-\\bar Y\\pm z_{\\alpha/2}\\,\\sigma_0\\sqrt{\\frac1{n_1}+\\frac1{n_2}}$$","src":"2017 上海交通大学 432 统计学真题"},
    "est18": [{"q":"设 $X_1,\\dots,X_n$ 与 $Y_1,\\dots,Y_m$ 分别是来自正态总体 $N(\\mu_x,\\sigma_x^{2})$ 与 $N(\\mu_y,\\sigma_y^{2})$ 的随机样本，当 $\\sigma_x,\\sigma_y$ 未知时，给出 $\\mu_x-\\mu_y$ 的 95% 置信区间","a":"方差未知（视为相等）时用合并方差 $S_p^{2}=\\dfrac{(n-1)S_x^{2}+(m-1)S_y^{2}}{n+m-2}$，枢轴量\n$$T=\\frac{\\bar X-\\bar Y-(\\mu_x-\\mu_y)}{S_p\\sqrt{\\frac1n+\\frac1m}}\\sim t(n+m-2)$$\n故 $\\mu_x-\\mu_y$ 的 95% 置信区间为\n$$\\bar X-\\bar Y\\pm t_{0.025}(n+m-2)\\,S_p\\sqrt{\\frac1n+\\frac1m}$$","src":"2002 北京大学光华 统计学真题"},{"q":"为估计两种方法组装产品所需时间的差异，分别给两种方法各随机安排 $12$ 名工人。方法一用时：$28.3,30.1,29.0,37.6,32.1,28.8,36.0,37.2,38.5,34.4,28.0,30.0$；方法二用时：$27.6,22.2,31.0,33.8,20.0,30.2,31.7,26.0,32.0,31.2,33.4,26.5$。假定两组均服从正态分布且方差相等。(1) 以 95% 置信水平建立两种方法平均时间之差的置信区间；(2) 两种方法有无显著差别","a":"$\\bar x=32.5$，$\\sum(x-\\bar x)^{2}=175.96$；$\\bar y=28.8$，$\\sum(y-\\bar y)^{2}=212.94$。合并方差\n$$S_p^{2}=\\frac{175.96+212.94}{12+12-2}=17.68,\\qquad S_p\\approx4.205$$\n均值差 $\\bar x-\\bar y=3.7$，$S_p\\sqrt{\\frac1{12}+\\frac1{12}}=4.205\\sqrt{\\frac16}\\approx1.72$，$df=22$，$t_{0.025}(22)=2.074$。\n(1) 95% 置信区间：$3.7\\pm2.074\\times1.72=(0.14,\\ 7.26)$。\n(2) $t=\\dfrac{3.7}{1.72}=2.156>t_{0.025}(22)=2.074$，拒绝 $H_0:\\mu_1=\\mu_2$，认为两种方法组装时间有显著差别（方法一更慢）。","src":"2021 上海交通大学 432 统计学真题"}],
    "est19": {"q":"$X_1,\\dots,X_6$ 是来自 $N(0,\\sigma_1^{2})$ 的样本，$Y_1,\\dots,Y_9$ 是来自 $N(0,\\sigma_2^{2})$ 的独立样本，$\\sigma_1^{2},\\sigma_2^{2}$ 未知。已知 $\\sum_{i=1}^{6}X_i^{2}/\\sum_{j=1}^{9}Y_j^{2}=1.94$。在 $\\alpha=0.05$ 下检验 $H_0:\\sigma_1^{2}\\le\\sigma_2^{2}$ 对 $H_1:\\sigma_1^{2}>\\sigma_2^{2}$","a":"两总体\\textbf{方差比}用 $F$：$\\dfrac{\\sum X_i^{2}}{\\sigma_1^{2}}\\sim\\chi^{2}(6)$、$\\dfrac{\\sum Y_j^{2}}{\\sigma_2^{2}}\\sim\\chi^{2}(9)$，当 $\\sigma_1^{2}=\\sigma_2^{2}$ 时\n$$F=\\frac{\\sum X_i^{2}/6}{\\sum Y_j^{2}/9}=\\frac{1.94\\times9}{6}=2.91\\sim F(6,9)$$\n拒绝域 $F>F_{0.05}(6,9)$。由 $F$ 分布表 $F_{0.05}(6,9)\\approx3.37$，因 $2.91<3.37$，不拒绝 $H_0$，无充分证据表明 $\\sigma_1^{2}>\\sigma_2^{2}$。","src":"2017 中国科学技术大学 432 统计学真题"},
    "est20": [{"q":"设有来自 $f(x;\\theta)=\\theta x^{\\theta-1}\\ (0<x<1)$ 的 i.i.d. 样本 $X_1,\\dots,X_n$。(1) 求 $g(\\theta)=\\frac1\\theta$ 的 MLE；(2) 该 MLE 是否为有效估计？","a":"(1) 由 $\\hat\\theta_{MLE}=-\\frac{n}{\\sum\\ln X_i}$ 及 MLE 的不变性，$\\hat g_{MLE}=\\dfrac1{\\hat\\theta_{MLE}}=-\\dfrac{\\sum_{i=1}^{n}\\ln X_i}{n}$。\n(2) 计算费希尔信息量：$\\ln f=\\ln\\theta+(\\theta-1)\\ln x$，$\\frac{\\partial\\ln f}{\\partial\\theta}=\\frac1\\theta+\\ln x$，而 $-\\ln X\\sim Exp(\\theta)$ 故 $E(\\ln X)=-\\frac1\\theta$、$Var(\\ln X)=\\frac{1}{\\theta^{2}}$，所以\n$$I(\\theta)=E\\left[\\left(\\frac1\\theta+\\ln X\\right)^{2}\\right]=Var(\\ln X)=\\frac{1}{\\theta^{2}}$$\n$E(\\hat g)=\\frac1\\theta$ 无偏，$Var(\\hat g)=\\frac{1}{n}Var(-\\ln X)=\\frac{1}{n\\theta^{2}}=\\dfrac{1}{nI(\\theta)}$ 达到 C-R 下界，故为有效估计。","src":"2023 复旦大学 432 统计学真题"},{"q":"设 $x_1,\\dots,x_n$ 是来自 $B(r,\\theta)$ 的 i.i.d. 样本，$r$ 已知。(1) 求 Fisher 信息量 $I(\\theta)$；(2) 求 $g(\\theta)$，使 $g(\\theta)$ 的无偏估计的方差下界与 $\\theta$ 无关。","a":"(1) 单个观测的对数似然 $\\ln f=\\ln\\binom{r}{x}+x\\ln\\theta+(r-x)\\ln(1-\\theta)$，得分函数 $\\frac{x}{\\theta}-\\frac{r-x}{1-\\theta}$。\n$I_1(\\theta)=E\\big[\\big(\\frac{X-r\\theta}{\\theta(1-\\theta)}\\big)^{2}\\big]=\\frac{\\operatorname{Var}(X)}{\\theta^{2}(1-\\theta)^{2}}=\\frac{r\\theta(1-\\theta)}{\\theta^{2}(1-\\theta)^{2}}=\\frac{r}{\\theta(1-\\theta)}$，故 $I(\\theta)=\\frac{nr}{\\theta(1-\\theta)}$。\n(2) C-R 下界为 $\\frac{[g'(\\theta)]^{2}}{I(\\theta)}=\\frac{\\theta(1-\\theta)[g'(\\theta)]^{2}}{nr}$。令 $g'(\\theta)=\\frac{c}{\\sqrt{\\theta(1-\\theta)}}$ 可消去 $\\theta$，积分得 $g(\\theta)=2c\\arcsin\\sqrt{\\theta}$（如 $g=\\arcsin\\sqrt\\theta$）。","src":"2023 北京大学数院 431 统计真题","subOf":{"id":"st-2023-14","item":"整题（2023 年 七：设有来自 的 i.i.d. 样本 ，其中 已知。 (…）"}}],
    "est21": [{"q":"叙述 C-R 不等式","a":"在正则条件下（$\\frac{\\partial}{\\partial\\theta}\\ln f(x;\\theta)$ 存在、积分与求导可交换等），设 $X_1,\\dots,X_n$ 为来自 $f(x;\\theta)$ 的样本，$\\hat\\theta$ 为 $\\theta$ 的任一无偏估计，则\n$$D(\\hat\\theta)\\ge\\frac{1}{n\\,I(\\theta)},\\qquad I(\\theta)=E\\left[\\left(\\frac{\\partial}{\\partial\\theta}\\ln f(X;\\theta)\\right)^{2}\\right]=-E\\left[\\frac{\\partial^{2}}{\\partial\\theta^{2}}\\ln f(X;\\theta)\\right]$$\n达到下界的无偏估计称为有效估计。","src":"2021 复旦大学 432 统计学真题"},{"q":"设 $X_1,\\dots,X_n$ 独立同分布于参数为 $\\lambda$ 的指数分布，$\\theta=1/\\lambda$。(1) 验证 $\\bar X$ 是否为 $\\theta$ 的 UMVUE；(2) 求 $I(\\lambda)$；(3) 比较 $\\theta$ 的无偏估计方差下界与 $\\bar X$ 的方差。","a":"(1) $E\\bar X=\\theta$，且指数族完全，$\\bar X$ 为充分统计量，故 $\\bar X$ 是 $\\theta$ 的 UMVUE。\n(2) $\\ln f=-\\ln\\lambda-\\lambda x$，得分 $-\\frac1\\lambda+x$，$I_1(\\lambda)=\\operatorname{Var}(X)=\\frac1{\\lambda^{2}}$，$I(\\lambda)=\\frac{n}{\\lambda^{2}}$。\n(3) $g(\\lambda)=1/\\lambda$，$g'=-1/\\lambda^{2}$，C-R 下界 $\\frac{g'^{2}}{I(\\lambda)}=\\frac{1}{n\\lambda^{2}}$；而 $\\operatorname{Var}(\\bar X)=\\frac{\\theta^{2}}{n}=\\frac{1}{n\\lambda^{2}}$，两者相等，$\\bar X$ 达到下界（有效）。","src":"2024 北京大学数院 431 统计真题","subOf":{"id":"st-2024-20","item":"整题（2024 年 七：设 独立同分布于期望是 的指数分布 。 (1)（5 …）"}}],
    "test01": [{"q":"设随机变量 $X$ 的概率密度为 $f(x;\\theta)=\\theta x^{\\theta-1}\\ (0<x<1)$，$X_1,X_2$ 为来自该总体的样本。考虑假设检验问题 $H_0:\\theta=1$ 对 $H_1:\\theta=2$，否定域 $W=\\{(X_1,X_2)\\,|\\,X_1X_2>\\frac34\\}$，求第一、二类错误的概率","a":"第一类错误（弃真）：$\\theta=1$ 时 $X\\sim U(0,1)$，\n$$\\alpha=P\\left(X_1X_2>\\frac34\\right)=\\int_{3/4}^{1}\\int_{3/(4x_1)}^{1}dx_2\\,dx_1=\\frac14+\\frac34\\ln\\frac34\\approx0.034$$\n第二类错误（取伪）：$\\theta=2$ 时 $f(x)=2x$，\n$$\\beta=P\\left(X_1X_2\\le\\frac34\\right)=\\int_0^{3/4}2x_1\\,dx_1+\\int_{3/4}^{1}\\frac{9}{8x_1}\\,dx_1=\\frac{9}{16}-\\frac98\\ln\\frac34\\approx0.886$$\n（小概率原理：$\\alpha$ 很小，样本落入否定域即拒绝 $H_0$。）","src":"2025 复旦大学 432 统计学真题"},{"q":"有来自总体 $P(\\theta)$（泊松）的 $n$ 个随机样本，考虑检验问题 $H_0:\\theta=2$ 对 $H_1:\\theta=3$，拒绝域 $W=\\{\\bar x\\ge2.8\\}$。(1) $n=5$ 时求两类错误的概率；(2) $n\\to\\infty$ 时两类错误将如何变化","a":"(1) 由泊松可加性 $\\sum_{i=1}^{n}X_i\\sim P(n\\theta)$。\n第一类错误（$\\theta=2$）：$\\alpha=P(\\bar X\\ge2.8\\,|\\,\\theta=2)=P(\\sum X_i\\ge14\\ |\\ \\sum X_i\\sim P(10))$；\n第二类错误（$\\theta=3$）：$\\beta=P(\\bar X<2.8\\,|\\,\\theta=3)=P(\\sum X_i\\le13\\ |\\ \\sum X_i\\sim P(15))$（用泊松分布表或递推求值，$\\bar X\\ge2.8\\iff\\sum X_i\\ge14$）。\n(2) 由大数定律 $\\bar X\\overset{P}{\\to}\\theta$，随 $n\\to\\infty$，$\\alpha\\to0$、$\\beta\\to0$（样本越大两类错误都趋于 0，二者的权衡随 $n$ 增大而消失）。","src":"2021 复旦大学 432 统计学真题"}],
    "test02": [{"q":"收集同一公司两个市场 A、B 的日回报率 $(x_1,\\dots,x_n)$、$(y_1,\\dots,y_n)$。请描述如何检验 A 的回报率是否比 B 的高","a":"同一公司同日的 A、B 市场回报构成配对数据，令 $d_i=x_i-y_i$。提出假设\n$$H_0:\\mu_d\\le0\\quad\\text{对}\\quad H_1:\\mu_d>0$$\n（把“欲证”的 A 比 B 高放在备择假设）。用配对 $t$ 检验：\n$$t=\\frac{\\bar d}{S_d/\\sqrt n}\\sim t(n-1)$$\n当 $t>t_{\\alpha}(n-1)$ 时拒绝 $H_0$，认为 A 市场回报率显著高于 B。","src":"2016 北京大学光华 431 统计真题","subOf":{"id":"st-2016-1","item":"整题（2016 年 一、：收集同一个公司两个市场的日回报率，其中 为 A 市场…）"}},{"q":"甲化肥是某厂研制的畅销款，现研制出改进品种乙化肥，为探究乙化肥是否优于甲化肥。第一组选取 $13$ 块稻田施甲化肥，亩产均值 $12.3$、样本方差 $10$；第二组选取 $11$ 块稻田施乙化肥，亩产均值 $14.4$、样本方差 $7.8$。假设亩产服从正态分布，在 $\\alpha=0.1$ 下：(1) 能否认为两组方差相等？(2) 能否认为乙化肥的均值高于甲化肥？","a":"(1) 两总体方差比用 $F$：$H_0:\\sigma_1^{2}=\\sigma_2^{2}$，$F=\\dfrac{S_1^{2}}{S_2^{2}}=\\dfrac{10}{7.8}\\approx1.28\\sim F(12,10)$。取 $F_{0.05}(12,10)$ 与 $F_{0.95}(12,10)$ 为双侧临界值，$1.28$ 落在其中，不拒绝 $H_0$，可认为方差相等。\n(2) 方差相等（合并）作\\textbf{单侧} $t$ 检验：$H_0:\\mu_1\\ge\\mu_2$ 对 $H_1:\\mu_1<\\mu_2$（欲证“乙更高”）。合并方差\n$$S_p^{2}=\\frac{12\\times10+10\\times7.8}{13+11-2}=\\frac{198}{22}=9.0,\\qquad t=\\frac{\\bar x_1-\\bar x_2}{S_p\\sqrt{\\frac1{13}+\\frac1{11}}}=\\frac{12.3-14.4}{3.0\\times0.4097}\\approx-1.71$$\n$df=22$，$t_{0.1}(22)\\approx1.32$，因 $t=-1.71<-1.32$，拒绝 $H_0$，有理由认为乙化肥亩产均值高于甲。","src":"2021 中国科学技术大学 432 统计学真题"}],
    "test03": {"q":"设 $X_1,\\dots,X_n$ 来自 $N(\\mu,1)$，检验 $H_0:\\mu=1$ 对 $H_1:\\mu=2$，拒绝域 $W=\\{\\bar X>1.6\\}$。求：(1) 两类错误的概率 $\\alpha,\\beta$；(2) 要求 $\\beta\\le0.01$，求样本量 $n$ 的范围","a":"(1) $\\alpha=P(\\bar X>1.6\\,|\\,\\mu=1)=1-\\Phi\\left(\\frac{1.6-1}{1/\\sqrt n}\\right)=1-\\Phi(0.6\\sqrt n)$；\n$$\\beta=P(\\bar X\\le1.6\\,|\\,\\mu=2)=\\Phi\\left(\\frac{1.6-2}{1/\\sqrt n}\\right)=\\Phi(-0.4\\sqrt n)$$\n(2) 要求 $\\Phi(-0.4\\sqrt n)\\le0.01$，即 $0.4\\sqrt n\\ge z_{0.01}=2.326$，得 $n\\ge\\left(\\frac{2.326}{0.4}\\right)^2\\approx33.8$，故 $n\\ge34$。","src":"2019 复旦大学 432 统计学真题"},
    "test04": {"q":"设 $X_1,\\dots,X_n$ 是来自均匀分布 $U(0,\\theta)$ 的简单随机样本，检验 $H_0:\\theta\\le\\frac12$ 对 $H_1:\\theta>\\frac12$，拒绝域 $W=\\{x_{(n)}>c\\}$。(1) 求该检验的功效函数；(2) 找出最小的常数 $c$，使得该检验犯第一类错误的概率不超过 0.05","a":"(1) 功效函数 $\\rho(\\theta)=P_{\\theta}(x_{(n)}>c)=1-\\left(\\dfrac{\\min(c,\\theta)}{\\theta}\\right)^{n}$，即 $\\theta>c$ 时 $\\rho(\\theta)=1-(c/\\theta)^{n}$，$\\theta\\le c$ 时 $\\rho(\\theta)=0$。\n(2) 显著性水平 $\\alpha=\\sup_{\\theta\\le1/2}\\rho(\\theta)$。$\\rho(\\theta)$ 在 $\\theta\\in(c,\\frac12]$ 上关于 $\\theta$ 单调增，故最大值在 $\\theta=\\frac12$ 处取得：要求 $1-(2c)^{n}\\le0.05$，即 $c\\ge\\frac12\\cdot(0.95)^{1/n}$，最小的 $c=\\frac12(0.95)^{1/n}$。","src":"2018 复旦大学 861 概率论与数理统计真题"},
    "test05": {"q":"某调查员想检验一种 coffee 包装是否少于 500g，那么他采取的假设检验应该为（  ）\\\\\nA. 双侧检验　B. 单侧且备择假设为小于 500g\\\\\nC. 单侧且备择假设为大于 500g　D. 单双侧检验均可","a":"选 B。调查员关心的是“是否少于 500g”，即怀疑 $\\mu<500$，故用单侧检验，把欲证结论放在备择假设：\n$$H_0:\\mu\\ge500\\quad\\text{对}\\quad H_1:\\mu<500$$\n（若用双侧 $H_1:\\mu\\ne500$ 则不够针对问题、功效较低。）","src":"2023 上海财经大学 432 统计学真题"},
    "test06": [{"q":"某产品尺寸 $X\\sim N(4.55,0.108^2)$，抽查 $n=9$ 件得平均尺寸 $\\bar x=4.84$。若方差未改变，在 $\\alpha=0.05$ 下检验 $H_0:\\mu=4.55$ 对 $H_1:\\mu\\ne4.55$（$z_{0.025}=1.96$）","a":"$Z=\\dfrac{\\bar x-\\mu_0}{\\sigma/\\sqrt n}=\\dfrac{4.84-4.55}{0.108/3}=\\dfrac{0.29}{0.036}\\approx8.06$。因 $|Z|=8.06>z_{0.025}=1.96$，落入拒绝域，拒绝 $H_0$，认为现在生产的产品平均尺寸已显著异于 4.55。","src":"2023 上海财经大学 432 统计学真题","a2":"巧解（$p$ 值法）：双侧 $p$ 值 $=2P(Z>|8.06|)=2[1-\\Phi(8.06)]\\approx0$。因 $p\\ll\\alpha=0.05$，拒绝 $H_0$，结论与临界值法一致。"},{"q":"两只股票连续两次交易的时间间隔均服从指数分布，现各有一周的全部交易数据。如何检验这两只股票的交易到达率相同？","a":"记股票 $i$ 的到达率为 $\\lambda_i$，观测窗口为 $T_i$，成交次数为 $N_i$，则 $N_i\\sim P(\\lambda_iT_i)$ 且相互独立。\n检验 $H_0:\\lambda_1=\\lambda_2$。在 $H_0$ 下给定总次数 $N=N_1+N_2$，$N_1\\sim B\\big(N,\\frac{T_1}{T_1+T_2}\\big)$——用二项检验（大样本用正态近似）即可，与共同 $\\lambda$ 无关。\n等价地可用条件似然比统计量，拒绝域取双侧；若数据是逐笔间隔，也可先检验指数性（拟合检验）再比较均值。","src":"2018 北京大学光华 431 统计真题","subOf":{"id":"st-2018-4","item":"整题（2018 年 四、(15分)：在股票交易系统中，任何一只股票连续两次交易的时间间隔…）"}}],
    "test07": {"q":"某培训对 10 位分析师预测误差（培训前－培训后）的影响，差值 $d_i$ 为 $0.5,0.3,0.3,0.4,0.2,0.3,0.2,0.4,0.4,0.4$。在 $\\alpha=0.05$ 下用配对 $t$ 检验判断培训是否显著降低预测误差（$t_{0.025}(9)=2.262$）","a":"$\\bar d=0.34$，$S_d^2=\\dfrac{\\sum d_i^2-(\\sum d_i)^2/n}{n-1}=\\dfrac{1.24-1.156}{9}=0.00933$（$S_d\\approx0.0966$）。\n$$t=\\frac{\\bar d}{S_d/\\sqrt n}=\\frac{0.34}{0.0966/\\sqrt{10}}\\approx11.13$$\n因 $|t|=11.13>t_{0.025}(9)=2.262$，拒绝 $H_0$，培训显著降低了预测误差。","src":"2024 北大光华 431 统计真题","a2":"巧解（置信区间法）：$d$ 的 95% 置信区间为\n$$\\bar d\\pm t_{0.025}(9)\\frac{S_d}{\\sqrt n}=0.34\\pm2.262\\times\\frac{0.0966}{\\sqrt{10}}\\approx(0.271,\\ 0.409)$$\n区间不含 $0$，故在 $\\alpha=0.05$ 下拒绝 $H_0$，与 $t$ 检验结论一致。"},
    "test08": {"q":"经调查，健康成年男子脉搏服从正态分布 $N(72,11^{2})$，现测得 16 位慢性铅中毒患者脉搏平均为 67、标准差为 7。在 0.05 置信水平下检验与正常男子脉搏是否有差异（对均值与方差均作检验）。（$t_{0.025}(15)=2.131$，$\\chi^{2}_{0.975}(15)=6.262$，$\\chi^{2}_{0.025}(15)=27.488$）","a":"先检验方差 $H_0:\\sigma=11$ 对 $H_1:\\sigma\\ne11$：\n$$\\chi^{2}=\\frac{(n-1)s^{2}}{\\sigma_0^{2}}=\\frac{15\\times7^{2}}{11^{2}}=\\frac{735}{121}\\approx6.07$$\n拒绝域 $\\chi^{2}>27.488$ 或 $\\chi^{2}<6.262$。因 $6.07<6.262$，拒绝 $H_0$，认为方差有差异。\n再检验均值（方差未知用 $t$ 检验）$H_0:\\mu=72$ 对 $H_1:\\mu\\ne72$：\n$$t=\\frac{\\sqrt n(\\bar x-\\mu_0)}{s}=\\frac{4(67-72)}{7}\\approx-2.857$$\n$|t|=2.857>t_{0.025}(15)=2.131$，拒绝 $H_0$，认为脉搏均值也有差异。","src":"2024 中国科学技术大学 432 统计学真题"},
    "test09": {"q":"对单个总体均值的 $t$ 检验，软件给出 $p$ 值 0.074。(1) 解释 $p$ 值的含义；(2) 若样本均值 $\\bar x>\\mu_0$，如何判断总体均值是否也大于 $\\mu_0$？能得出什么结论？","a":"(1) 0.074 表示在 $H_0:\\mu=\\mu_0$ 成立时，得到当前或更极端（双侧）结果的概率。\n(2) 判断 $\\mu>\\mu_0$ 需用单侧检验：由 $\\bar x>\\mu_0$ 知 $t>0$，单侧 $p$ 值 $=\\dfrac{0.074}{2}=0.037$。在 $\\alpha=0.05$ 下 $0.037<0.05$，拒绝 $H_0$，有充分理由认为 $\\mu>\\mu_0$。","src":"2001 北京大学光华 统计学真题"},
    "test10": {"q":"设 $X\\sim N(\\mu,1)$，考虑假设检验问题 $H_0:\\mu=1$ 对 $H_1:\\mu=2$，拒绝域为 $W=\\{\\bar x>c\\}$，则下列说法不正确的是（  ）\\\\\nA. 功效函数随 $\\mu$ 单调增　B. 功效函数随 $c$ 单调增\\\\\nC. 第一类错误的概率等于 $1-\\Phi(\\sqrt n(c-1))$　D. 第二类错误的概率等于 $\\Phi(\\sqrt n(c-2))$","a":"选 B。功效函数 $\\rho(\\mu)=P_{\\mu}(\\bar X>c)=1-\\Phi(\\sqrt n(c-\\mu))$：随 $\\mu$ 增大而增大（A 对）；随 $c$ 增大而\\textbf{减小}（B 错）。\n$\\alpha=1-\\Phi(\\sqrt n(c-1))$（C 对）；$\\beta=\\Phi(\\sqrt n(c-2))$（D 对）。","src":"2023 上海财经大学 432 统计学真题"},
    "test11": {"q":"设两组独立样本 $x_1,\\dots,x_n\\sim N(\\mu_1,\\sigma_1^{2})$、$y_1,\\dots,y_m\\sim N(\\mu_2,\\sigma_2^{2})$，$\\sigma_1,\\sigma_2$ 已知，记 $\\theta=\\mu_1-\\mu_2$。求：(1) $\\theta$ 的 MLE；(2) 总样本量 $N=n+m$ 固定时使 $\\hat\\theta$ 均方误差最小的 $n,m$；(3) 检验 $H_0:\\theta=0$ 对 $H_1:\\theta\\ne0$ 在水平 $\\alpha$ 下的拒绝域","a":"(1) $\\hat\\theta=\\bar x-\\bar y$，其方差（均方误差）为 $\\dfrac{\\sigma_1^{2}}{n}+\\dfrac{\\sigma_2^{2}}{m}$。\n(2) 令 $m=N-n$，对 $n$ 求导并令 0：$\\dfrac{\\sigma_1^{2}}{n^{2}}=\\dfrac{\\sigma_2^{2}}{(N-n)^{2}}\\Rightarrow\\dfrac{n}{m}=\\dfrac{\\sigma_1}{\\sigma_2}$（按标准差之比分配样本，即内曼分配）。\n(3) 统计量 $Z=\\dfrac{\\bar x-\\bar y}{\\sqrt{\\sigma_1^{2}/n+\\sigma_2^{2}/m}}\\sim N(0,1)$，拒绝域 $|Z|>z_{\\alpha/2}$。","src":"2023 北京大学光华 431 统计真题"},
    "test12": [{"q":"公司甲同时在 A 股、H 股上市，$X_i,Y_i$ 为两市场过去一年每天的回报观测。(1) 给出两种检验方法检验两市场回报均值是否相等；(2) 讨论两种检验的假设条件，哪种更合理？","a":"(1) 方法一（配对 $t$ 检验）：令 $d_i=X_i-Y_i$，$H_0:\\mu_d=0$，$$t=\\frac{\\bar d}{S_d/\\sqrt n}\\sim t(n-1)$$方法二（两独立样本 $t$ 检验）：视 $X,Y$ 为独立样本且方差相等，$$t=\\frac{\\bar X-\\bar Y}{S_p\\sqrt{1/n+1/n}}\\sim t(2n-2)$$\n(2) 配对检验需两市场数据成对且 $d_i$ 独立正态；两样本检验需两总体独立、方差齐。同一公司同一日的两市场回报受共同市场因素影响，配对检验利用了成对结构、消除了共同因素干扰，功效更高，更合理。","src":"2017 北大光华 431 统计真题"},{"q":"为检验声波是否对心率有影响，对 $9$ 位测试者记录接受声波前后的心率，数据成对。写出检验方法与拒绝域（$\\alpha=0.05$）。","a":"同一人前后两次观测相关，不能当两独立样本，应做**配对 $t$ 检验**：令 $d_i=$ 前 $-$ 后（或后 $-$ 前），$i=1,\\dots,9$。\n$H_0:\\mu_d=0$，$H_1:\\mu_d\\ne0$；$t=\\frac{\\bar d}{s_d/\\sqrt{9}}\\sim t(8)$。\n$\\alpha=0.05$ 双侧临界值 $t_{0.975}(8)=2.306$，$|t|>2.306$ 拒绝 $H_0$，认为声波对心率有显著影响。\n若误用两独立样本 $t$ 检验，会丢掉配对信息、增大误差、降低功效。","src":"2021 北京大学光华 431 统计真题","subOf":{"id":"st-2021-21","item":"整题（2021 年 二：为检验声波是否对心率有影响，对 9 位测试者进行测试…）"}}],
    "test13": [{"q":"甲乙两台机床加工同种零件，直径分别服从 $N(\\mu_1,\\sigma_1^{2})$ 与 $N(\\mu_2,\\sigma_2^{2})$。各抽样本得 $n_1=10,\\ s_1^{2}=0.96$；$n_2=8,\\ s_2^{2}=0.30$。在 $\\alpha=0.05$ 下检验 $H_0:\\sigma_1^{2}=\\sigma_2^{2}$ 对 $H_1:\\sigma_1^{2}\\ne\\sigma_2^{2}$（$F_{0.025}(9,7)=4.82$）","a":"统计量 $F=\\dfrac{s_1^{2}}{s_2^{2}}=\\dfrac{0.96}{0.30}=3.2\\sim F(9,7)$。拒绝域 $F>F_{0.025}(9,7)=4.82$ 或 $F<F_{0.975}(9,7)$。因 $3.2<4.82$，不拒绝 $H_0$，无充分证据表明两总体方差不等。","src":"2010 年北大光华金融硕士统计真题"},{"q":"根据沪深 300 指数 2020 年和 2023 年的日指数收益率数据（$n_1=244,\\ s_1=22.3\\%$；$n_2=242,\\ s_2=10.1\\%$），说明如何检验这两年的日指数收益率的标准差是否存在显著差异","a":"两正态总体方差比用 $F$ 检验：$H_0:\\sigma_1^{2}=\\sigma_2^{2}$ 对 $H_1:\\sigma_1^{2}\\ne\\sigma_2^{2}$，统计量\n$$F=\\frac{S_1^{2}}{S_2^{2}}=\\left(\\frac{0.223}{0.101}\\right)^{2}\\approx4.87\\sim F(n_1-1,\\ n_2-1)=F(243,241)$$\n当 $F>F_{\\alpha/2}(243,241)$ 或 $F<F_{1-\\alpha/2}(243,241)$ 时拒绝 $H_0$，认为两年日收益率的标准差存在显著差异。","src":"2025 北大光华 431 统计真题","subOf":{"id":"st-2025-17","item":"整题（2025 年 六：根据沪深300 指数在 2020 年和 2023 年…）"}}],
    "test14": [{"q":"用 $\\chi^{2}$ 检验判断两个分类变量是否独立（列联表独立性检验）。对 $r\\times c$ 列联表写出检验统计量、自由度与拒绝域","a":"统计量 $\\chi^{2}=\\sum_{i=1}^{r}\\sum_{j=1}^{c}\\dfrac{(n_{ij}-\\hat e_{ij})^{2}}{\\hat e_{ij}}$，期望频数 $\\hat e_{ij}=\\dfrac{n_{i\\cdot}\\,n_{\\cdot j}}{n}$。自由度 $(r-1)(c-1)$。当 $\\chi^{2}>\\chi^{2}_{\\alpha}((r-1)(c-1))$ 时拒绝独立性假设 $H_0$。","src":"2010 年北大光华金融硕士统计真题"},{"q":"某公司调查 210 名员工对奖励制度的满意度，按性别整理：男 30 满意、70 不满（共 100），女 45 满意、65 不满（共 110）。在 $\\alpha=0.05$ 下分析男女看法是否有显著差异（$\\chi^2_{0.05}(1)=3.84$）","a":"期望频数：男满意 $\\dfrac{100\\times75}{210}=35.71$、男不满 $64.29$、女满意 $39.29$、女不满 $70.71$。\n$$\\chi^2=\\frac{(30-35.71)^2}{35.71}+\\frac{(70-64.29)^2}{64.29}+\\frac{(45-39.29)^2}{39.29}+\\frac{(65-70.71)^2}{70.71}\\approx2.71$$\n$2.71<\\chi^2_{0.05}(1)=3.84$，不拒绝 $H_0$，无充分证据表明男女对奖励制度的看法存在显著差异。","src":"2019 北大光华 431 统计真题"}],
    "test15": [{"q":"关于假设检验中的概念，以下说法正确的是（  ）\\\\\nA. 第一类错误是指 $H_0$ 为假时接受备择假设\\\\\nB. 第二类错误是指 $H_1$ 为假时接受原假设\\\\\nC. 检验功效是指 $H_0$ 为假时，假设检验拒绝原假设的概率\\\\\nD. 检验功效是指 $H_1$ 为假时，假设检验接受原假设的概率","a":"选 C。检验功效（势）$=1-\\beta=P(\\text{拒绝 }H_0\\,|\\,H_0\\text{ 假})$，即 $H_0$ 为假（$H_1$ 为真）时正确拒绝原假设的概率。\nA、B 对两类错误的表述混乱：第一类错误是 $H_0$ 为真时拒绝 $H_0$（弃真），第二类错误是 $H_0$ 为假时接受 $H_0$（取伪）。","src":"2023 上海财经大学 432 统计学真题"},{"q":"设总体 $X$ 的概率密度为 $f(x;\\theta)=\\theta x^{\\theta-1}\\ (0<x<1)$。又设 $X_1,X_2$ 是取自该总体的简单样本，考虑假设检验 $H_0:\\theta=1$ 对 $H_1:\\theta=2$，其否定域为 $\\{(X_1,X_2):3X_1\\le4X_2\\}$。求此检验的功效函数及两类错误的概率","a":"功效函数 $\\rho(\\theta)=P_{\\theta}(3X_1\\le4X_2)$。\n$H_0$（$\\theta=1$，$X\\sim U(0,1)$）：$\\alpha=\\rho(1)=\\displaystyle\\int_0^{3/4}\\frac{4x_2}{3}\\,dx_2+\\int_{3/4}^{1}1\\,dx_2=\\frac{5}{8}$。\n$H_1$（$\\theta=2$，$f(x)=2x$）：$\\rho(2)=4\\displaystyle\\int_0^{3/4}\\frac{(4x_2/3)^{2}}{2}\\,x_2\\,dx_2+4\\int_{3/4}^{1}\\frac{x_2}{2}\\,dx_2=\\frac{23}{32}$，故 $\\beta=1-\\frac{23}{32}=\\frac{9}{32}$。\n即 $\\rho(1)=\\frac58$、$\\rho(2)=\\frac{23}{32}$；第一类错误 $\\alpha=\\frac58$，第二类错误 $\\beta=\\frac{9}{32}$。","src":"2016 中国科学技术大学 432 统计学真题"}],
    "test16": {"q":"根据沪深 300 指数 2020 年与 2023 年的年化日指数收益率（2020：$n=244$，均值 $26.5\\%$，标准差 $22.3\\%$，偏度 $-0.84$；2023：$n=242$，均值 $-11.2\\%$，标准差 $10.1\\%$，偏度 $0.34$），简要说明这两年日指数收益率分布的差异","a":"分布形态：2020 年偏度为 $-0.84$（明显左偏、厚左尾），2023 年偏度为 $0.34$（略右偏、接近对称）。由偏度系数（正态分布的偏度为 0）可初步判断两年收益率均不严格服从正态分布，且 2020 年偏离对称性更远。\n数值特征：2020 年均值（$26.5\\%$）与标准差（$22.3\\%$）均大于 2023 年（$-11.2\\%$、$10.1\\%$），说明 2020 年收益率整体更高但波动也更大。（可进一步用偏度-峰度检验或 Q-Q 图作正态性检验。）","src":"2025 北大光华 431 统计真题","subOf":{"id":"st-2025-17","item":"整题（2025 年 六：根据沪深300 指数在 2020 年和 2023 年…）"}},
    "reg01": {"q":"为研究三种饲料配方的增肥效果，各喂养 10 只母雏鸡并于 60 天后观测重量（三种饲料各 10 个数据，共 30 个观测）。请对本例进行方差分析，在 $\\alpha=0.05$ 的前提下给出你的结论。（$F_{0.95}(2,27)=3.35$）","a":"单因素方差分析：$H_0:\\mu_1=\\mu_2=\\mu_3$（三种饲料增肥效果无差异）对 $H_1$：不全相等。平方和分解 $SST=SSA+SSE$，计算得 $SSA=11675$、$SSE=5568$、$df_A=2$、$df_E=27$：\n$$F=\\frac{SSA/2}{SSE/27}=\\frac{5837.5}{206.2}\\approx28.3$$\n因 $F=28.3>F_{0.95}(2,27)=3.35$，拒绝 $H_0$，认为三种饲料配方对鸡增肥的效果存在显著差异。","src":"2018 上海交通大学 432 统计学真题"},
    "reg02": {"q":"现有三组数据进行方差分析，样本量均为 $n$，试用每一组的样本方差 $S_i^{2}\\ (i=1,2,3)$、组内均值 $\\bar Y_i$ 与总均值 $\\bar{\\bar Y}$ 给出组内均方 (MSW) 和组间均方 (MSB) 的表达式","a":"组内平方和 $SSW=\\sum_{i=1}^{3}\\sum_{j=1}^{n}(Y_{ij}-\\bar Y_i)^{2}=(n-1)\\sum_{i=1}^{3}S_i^{2}$，自由度 $df_W=3n-3$，故\n$$MSW=\\frac{SSW}{3n-3}=\\frac{(n-1)\\sum S_i^{2}}{3(n-1)}=\\frac{S_1^{2}+S_2^{2}+S_3^{2}}{3}$$\n组间平方和 $SSB=n\\sum_{i=1}^{3}(\\bar Y_i-\\bar{\\bar Y})^{2}$，自由度 $df_B=3-1=2$，故\n$$MSB=\\frac{n\\sum_{i=1}^{3}(\\bar Y_i-\\bar{\\bar Y})^{2}}{2}$$\n（平方和分解 $SST=SSB+SSW$。）","src":"2023 中山大学 432 统计学真题"},
    "reg03": {"q":"单因素方差分析中 $k$ 个水平的样本量分别为 $n_1,\\dots,n_k$（共 $n$ 个观测）。写出组间、组内平方和及检验 $H_0:\\mu_1=\\cdots=\\mu_k$ 的 $F$ 统计量","a":"$SSA=\\sum_{j}n_j(\\bar x_j-\\bar x)^{2}$（组间），$SSE=\\sum_{j}\\sum_{i}(x_{ij}-\\bar x_j)^{2}$（组内），$SST=SSA+SSE$。\n$$F=\\frac{SSA/(k-1)}{SSE/(n-k)}\\sim F(k-1,\\ n-k)$$\n当 $F$ 显著大时拒绝 $H_0$，认为各总体均值不全相等。","src":"2011 年北大光华金融硕士统计真题"},
    "reg04": {"q":"一元线性回归 $y_i=\\alpha+\\beta x_i+\\varepsilon_i$ 中，若存在异方差且 $\\mathrm{Var}(\\varepsilon_i)=\\sigma^{2}x_i$（比例形式、已知）。说明如何用加权最小二乘（GLS）估计 $\\beta$","a":"取权重 $w_i=1/x_i$，最小化 $\\sum w_i(y_i-\\alpha-\\beta x_i)^{2}$，即对变换模型\n$$\\frac{y_i}{\\sqrt{x_i}}=\\alpha\\frac{1}{\\sqrt{x_i}}+\\beta\\sqrt{x_i}+\\frac{\\varepsilon_i}{\\sqrt{x_i}}$$\n做 OLS，此时 $\\mathrm{Var}(\\varepsilon_i/\\sqrt{x_i})=\\sigma^{2}$ 满足同方差。方差形式未知时可用怀特（White）检验诊断异方差。","src":"2011 年北大光华金融硕士统计真题"},
    "reg05": {"q":"对一元线性回归 $y_i=\\alpha+\\beta x_i+\\varepsilon_i\\ (\\varepsilon_i\\overset{iid}{\\sim}N(0,\\sigma^{2}))$，用最小二乘法求 $\\alpha,\\beta$ 的估计，并给出 $\\hat\\beta$ 的期望与方差","a":"最小化 $\\sum(y_i-\\alpha-\\beta x_i)^{2}$，令偏导为 0 得\n$$\\hat{\\beta}=\\frac{\\sum(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum(x_i-\\bar{x})^{2}},\\qquad \\hat{\\alpha}=\\bar{y}-\\hat{\\beta}\\bar{x}$$\n$\\hat\\beta$ 为 $y_i$ 的线性组合且 $\\sum(x_i-\\bar{x})=0$，故 $E(\\hat\\beta)=\\beta$，$D(\\hat\\beta)=\\dfrac{\\sigma^{2}}{\\sum(x_i-\\bar{x})^{2}}$。","src":"2010 年北大光华金融硕士统计真题"},
    "reg06": [{"q":"研究者用 50 家公司数据估计 CEO 年薪回归模型 $y=\\beta_0+\\beta_1x_1+\\cdots+\\beta_5x_5+\\varepsilon$，得 $\\hat\\beta_1=0.3$，相应 $t$ 统计量为 1.5。若进一步随机收集到更多数据共 200 家并重新估计，请判断系数的估计值是否会改变、$t$ 统计量大概会是多少、模型的调整 $R^{2}$ 是否会改变，若改变给出变化关系","a":"估计值会改变：新样本对应新的最小二乘解，$\\hat\\beta$ 一般不同。\n$t$ 统计量：$t=\\frac{\\hat\\beta}{s(\\hat\\beta)}$，而 $s(\\hat\\beta)\\approx\\frac{\\sigma}{\\sqrt{\\sum(x_i-\\bar x)^2}}\\propto\\frac1{\\sqrt n}$（新样本与旧样本分布相似时），样本量由 50 增至 200（约 4 倍），$t$ 统计量约增大 $\\sqrt4=2$ 倍，即约 $t\\approx3$。\n调整 $R^{2}$：$\\bar R^{2}=1-\\frac{SSE/(n-k-1)}{SST/(n-1)}$，样本量增大主要减小估计的方差而非改变拟合优度，$\\bar R^{2}$ 变化不大（新增数据同分布时趋于稳定）。","src":"2017 北大光华 431 统计真题","subOf":{"id":"st-2017-4","item":"整题（2017 年 四、(20分)：变量 为 CEO 年薪，变量 为公司上一年年报收益，…）"}},{"q":"CEO 年薪回归 $y=\\beta_0+\\beta_1x_1+\\cdots+\\beta_4x_4+\\varepsilon$ 只用 $20$ 家公司估计是否合适？若增到 $80$ 家，$\\hat\\beta$、$t$ 值、调整 $R^{2}$ 会怎样变？若 $R^{2}$ 不低但所有系数都不显著，原因是什么？","a":"$n=20$、$5$ 个参数只剩 $14$ 个自由度，估计与检验都不稳，样本量偏少（经验上每个参数至少 $10$ 个观测）。\n$n\\to80$：$\\hat\\beta$ 的期望不变、标准误约乘 $\\sqrt{20/80}=\\frac12$，$t$ 值约翻倍；调整 $R^{2}=1-(1-R^{2})\\frac{n-1}{n-k-1}$ 通常上升。\n$R^{2}$ 高但全不显著，典型原因是**多重共线性**：解释变量高度相关，整体解释力强但各自系数方差大、$t$ 值小；可看 VIF、删冗余变量或增大样本。","src":"2018 北京大学光华 431 统计真题"}],
    "reg07": {"q":"设模型 $y_i=b x_i+\\varepsilon_i$（无截距），$\\varepsilon_i\\overset{iid}{\\sim}N(0,\\sigma^2)$（$\\sigma^2$ 未知）。求：(1) $b$ 的最小二乘估计 $\\hat b$；(2) $\\hat b$ 的期望、方差与分布；(3) 检验 $H_0:b=0$ 对 $H_1:b>0$ 的检验法","a":"(1) 最小化 $\\sum(y_i-bx_i)^2$ 得 $\\hat b=\\dfrac{\\sum x_i y_i}{\\sum x_i^2}$。\n(2) $E(\\hat b)=b$，$D(\\hat b)=\\dfrac{\\sigma^2}{\\sum x_i^2}$，$\\hat b\\sim N\\left(b,\\dfrac{\\sigma^2}{\\sum x_i^2}\\right)$。\n(3) 用 $t$ 检验：$t=\\dfrac{\\hat b}{s/\\sqrt{\\sum x_i^2}}\\sim t(n-1)$，其中 $s^2=\\dfrac{\\sum(y_i-\\hat b x_i)^2}{n-1}$；当 $t>t_{\\alpha}(n-1)$ 时拒绝 $H_0$。","src":"2018 北大光华 431 统计真题"},
    "reg08": {"q":"对回归模型 $grade=\\alpha_0+\\alpha_1 CGPA+\\alpha_2 Skipped+\\varepsilon$，样本量 $n=141$，$R^2=0.234$。在显著性水平 1% 下检验 $H_0:\\alpha_1=\\alpha_2=0$（即 CGPA 与 Skipped 同时无影响）","a":"整体显著性用 $F$ 检验（$k=2$ 个解释变量）：\n$$F=\\frac{R^2/k}{(1-R^2)/(n-k-1)}=\\frac{0.234/2}{0.766/138}\\approx21.1\\sim F(2,138)$$\n因 $F\\approx21.1>F_{0.01}(2,138)\\approx4.79$，拒绝 $H_0$，认为 CGPA 与 Skipped 对 grade 的影响不全为零（单个系数在 1% 下可能不显著，但联合检验显著）。","src":"2016 北大光华 431 统计真题","subOf":{"id":"st-2016-3","item":"整题（2016 年 三、：某老师做研究生成绩 对平时成绩 和逃课率 的回归如下…）"}},
    "reg09": {"q":"对于线性回归模型 $y_i=\\beta x_i+\\varepsilon_i$，其中 $\\varepsilon_i$ 独立同服从 $N(0,\\sigma^{2})$。现有 $n$ 个观测数据。(1) 求 $\\beta$ 的最小二乘估计 $\\hat\\beta$ 及 $\\sigma^{2}$ 的无偏估计；(2) 求 $\\beta$ 的 $1-\\alpha$ 置信区间；(3) 给定 $x_0$，求 $y_0$ 的预测区间","a":"(1) $\\hat\\beta=\\dfrac{\\sum x_i y_i}{\\sum x_i^{2}}$，$E(\\hat\\beta)=\\beta$，$Var(\\hat\\beta)=\\dfrac{\\sigma^{2}}{\\sum x_i^{2}}$；$\\sigma^{2}$ 的无偏估计 $\\hat\\sigma^{2}=\\dfrac{1}{n-1}\\sum_{i}(y_i-\\hat\\beta x_i)^{2}$。\n(2) $\\dfrac{\\hat\\beta-\\beta}{\\hat\\sigma/\\sqrt{\\sum x_i^{2}}}\\sim t(n-1)$，故 $\\beta$ 的 $1-\\alpha$ 置信区间为 $\\hat\\beta\\pm t_{\\alpha/2}(n-1)\\,\\hat\\sigma/\\sqrt{\\sum x_i^{2}}$。\n(3) 对 $x_0$，预测值 $\\hat y_0=\\hat\\beta x_0$，$y_0-\\hat y_0\\sim N(0,\\sigma^{2}(1+\\frac{x_0^{2}}{\\sum x_i^{2}}))$，故 $y_0$ 的 $1-\\alpha$ \\textbf{预测}区间为\n$$\\hat y_0\\pm t_{\\alpha/2}(n-1)\\,\\hat\\sigma\\sqrt{1+\\frac{x_0^{2}}{\\sum x_i^{2}}}$$（比置信区间多出“$+1$”的个体随机项，故更宽。）","src":"2022 北京大学叉院 849 统计学真题"},
    "reg10": {"q":"设 $(X_i,Y_i)^{T}$ i.i.d. 服从二元正态 $N_2(\\mu,\\Sigma)$，$i=1,\\dots,n$，$\\Sigma=\\begin{pmatrix}\\sigma_1^{2}&\\rho\\sigma_1\\sigma_2\\\\\\rho\\sigma_1\\sigma_2&\\sigma_2^{2}\\end{pmatrix}$。(1) 考虑检验问题 $H_0:\\rho=0$，给出其似然比检验并指出检验统计量 $T$；(2) 基于 $T$ 构造水平为 $\\alpha$ 的拒绝域","a":"$H_0:\\rho=0$ 即两变量独立。二元正态的极大似然估计给出 $\\hat\\rho=r$（样本相关系数），似然比检验等价于对 $r$ 检验。在 $H_0$ 下\n$$T=\\frac{r\\sqrt{n-2}}{\\sqrt{1-r^{2}}}\\sim t(n-2)$$\n(2) $T$ 是 $r$ 的单调递增函数，故拒绝域为 $|T|>t_{\\alpha/2}(n-2)$（等价于 $|r|>r_{\\alpha}$；亦可用 Fisher 变换 $z=\\frac12\\ln\\frac{1+r}{1-r}\\approx N(0,\\frac{1}{n-3})$ 作近似正态检验）。","src":"2024 北京大学数院 431 金融学综合真题","subOf":{"id":"st-2024-21","item":"整题（2024 年 八：设 （ ）独立同分布于二维正态 ，其中 ， \\Sig…）"}},
    "sx01": {"q":"收集同一公司两个市场 A、B 的日回报率，$(x_1,\\dots,x_n)$ 为 A 市场回报率，$(y_1,\\dots,y_n)$ 为 B 市场回报率。如何检验 A 与 B 的股票日回报是否相关？","a":"计算样本相关系数 $r=\\dfrac{\\sum(x_i-\\bar x)(y_i-\\bar y)}{\\sqrt{\\sum(x_i-\\bar x)^2\\sum(y_i-\\bar y)^2}}$，检验 $H_0:\\rho=0$ 对 $H_1:\\rho\\ne0$。在 $H_0$ 下$$t=\\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}}\\sim t(n-2)$$若 $|t|>t_{\\alpha/2}(n-2)$ 则拒绝 $H_0$，认为两市场日回报显著相关。（也可用 Fisher $z$ 变换 $z=\\frac12\\ln\\frac{1+r}{1-r}$ 构造近似正态检验。）","src":"2016 北京大学光华 431 统计真题","subOf":{"id":"st-2016-1","item":"整题（2016 年 一、：收集同一个公司两个市场的日回报率，其中 为 A 市场…）"}},
    "sx02": {"q":"两只股票收益率 $\\varepsilon\\sim N(\\mu_1,\\sigma^2)$、$\\theta\\sim N(\\mu_2,\\sigma^2)$ 独立且方差相等，样本为 $(\\varepsilon_1,\\dots,\\varepsilon_n)$、$(\\theta_1,\\dots,\\theta_m)$。求 $\\dfrac{\\sum_{i=1}^{n}(\\varepsilon_i-\\bar\\varepsilon)^2}{\\sum_{i=1}^{n}(\\varepsilon_i-\\bar\\varepsilon)^2+\\sum_{j=1}^{m}(\\theta_j-\\bar\\theta)^2}$ 的概率分布。","a":"令 $U=\\dfrac{\\sum_{i}(\\varepsilon_i-\\bar\\varepsilon)^2}{\\sigma^2}\\sim\\chi^2(n-1)$，$V=\\dfrac{\\sum_{j}(\\theta_j-\\bar\\theta)^2}{\\sigma^2}\\sim\\chi^2(m-1)$，且 $U,V$ 独立。故$$\\frac{\\sum_i(\\varepsilon_i-\\bar\\varepsilon)^2}{\\sum_i(\\varepsilon_i-\\bar\\varepsilon)^2+\\sum_j(\\theta_j-\\bar\\theta)^2}=\\frac{U}{U+V}\\sim\\mathrm{Beta}\\left(\\frac{n-1}{2},\\ \\frac{m-1}{2}\\right)$$","src":"2016 北京大学光华 431 统计真题","subOf":{"id":"st-2016-4","item":"整题（2016 年 四、：设 与 分别是来自两个**相互独立**的正态总体 与…）"}},
    "sx04": {"q":"设总体 $X\\sim U(\\theta,\\theta+1)$，$\\theta$ 的先验分布为 $U(5,8)$，现有观测值 $6.1,6.5,6.7,6.9$。求 $\\theta$ 的后验分布。","a":"似然：需 $\\theta\\le x_i\\le\\theta+1$（$i=1,\\dots,4$），即 $\\theta\\le\\min x_i=6.1$ 且 $\\theta\\ge\\max x_i-1=6.9-1=5.9$，故 $\\theta\\in[5.9,6.1]$ 时似然为常数、否则为 0。先验 $U(5,8)$ 密度为 $\\frac13$。后验$$\\pi(\\theta\\,|\\,x)\\propto \\pi(\\theta)\\,L(\\theta;x)\\propto I_{[5.9,6.1]}(\\theta)$$故 $\\theta\\,|\\,x\\sim U(5.9,\\ 6.1)$。","src":"2023 复旦大学 432 统计学真题"},
    "sy01": {"q":"设 $X\\sim P(\\lambda)$，$x_1,\\dots,x_n$ 为简单随机样本，求 $\\lambda$ 的 95% 置信水平下的置信区间","a":"由中心极限定理 $\\dfrac{\\bar X-\\lambda}{\\sqrt{\\lambda/n}}\\ \\dot\\sim\\ N(0,1)$，用 $\\bar X$ 估计方差，$\\lambda$ 的近似 95% 置信区间为$$\\bar X\\pm 1.96\\sqrt{\\frac{\\bar X}{n}}$$","src":"2014 北大光华 431 统计真题","subOf":{"id":"st-2018-10","item":"整题（2018 年 六：总体 ， 为简单随机样本， （1）（5 分）求 的一…）"}},
    "sy02": {"q":"一家连锁店向其 100 名信用卡顾客分发赠券，结果 13 人使用。(1) 求赠券使用率的 90% 置信区间；(2) 若使用率超过 10% 认为促销成功，在 $\\alpha=0.05$ 下是否应全国推广？（$z_{0.05}=1.645$）","a":"$\\hat p=\\frac{13}{100}=0.13$。\n(1) $0.13\\pm1.645\\sqrt{\\frac{0.13\\times0.87}{100}}=0.13\\pm0.055\\approx(0.075,\\ 0.185)$。\n(2) $H_0:p\\le0.10$ 对 $H_1:p>0.10$，$Z=\\frac{0.13-0.10}{\\sqrt{0.10\\times0.90/100}}=\\frac{0.03}{0.03}=1<z_{0.05}=1.645$，不拒绝 $H_0$，暂无充分证据认为使用率超过 10%，不宜贸然全国推广。","src":"2019 北大光华 431 统计真题"},
    "sy03": {"q":"给定模型 $\\ln y=\\alpha+\\beta\\ln x+\\varepsilon$ 和观测 $(x_i,y_i)_{i=1}^n$。(1) 给出 $\\beta$ 的经济学含义；(2) 给出 $\\beta$ 的一个估计；(3) 验证其无偏性（需给出假设条件）","a":"(1) $\\beta$ 为 $y$ 对 $x$ 的弹性：$x$ 增加 $1\\%$，$y$ 平均增加 $\\beta\\%$。\n(2) 令 $\\tilde x_i=\\ln x_i,\\ \\tilde y_i=\\ln y_i$，$\\hat\\beta=\\dfrac{\\sum(\\tilde x_i-\\bar{\\tilde x})(\\tilde y_i-\\bar{\\tilde y})}{\\sum(\\tilde x_i-\\bar{\\tilde x})^2}$。\n(3) 在 $E(\\varepsilon\\,|\\,\\tilde x)=0$ 且 $\\tilde x$ 与 $\\varepsilon$ 不相关（外生）条件下，$\\hat\\beta$ 是 $y$ 的线性组合且 $E(\\hat\\beta)=\\beta$，故无偏。","src":"2017 北大光华 431 统计真题"},
    "sy04": {"q":"设取值为非负整数的总体，样本容量 $n=800$，取值 $0,1,2,3,4,5$ 的频数分别为 $250,200,180,100,50,20$。(1) 求经验分布函数；(2) 求 $P(X=0)$ 与 $P(2<X\\le4)$","a":"(1) $F_n(x)=\\dfrac{1}{800}\\sum_{i=1}^{800}I\\{X_i\\le x\\}$，在 $0,1,2,3,4,5$ 处依次取值 $0.3125,0.5625,0.7875,0.9125,0.975,1$。\n(2) $P(X=0)=\\dfrac{250}{800}=0.3125$；$P(2<X\\le4)=\\dfrac{100+50}{800}=0.1875$。","src":"2025 北大光华 431 统计真题","subOf":{"id":"st-2025-14","item":"整题（2025 年 二：下列为来自取值为非负整数总体的简单随机样本，样本均值…）"}},
    "sy05": [{"q":"设 $X\\sim P(\\lambda)$。(1) 对期望存在的 $g$，证明 $E[X\\,g(X)]=\\lambda E[g(X+1)]$；(2) 求 $E[X^3]$ 与 $E[X^4]$","a":"(1) $E[Xg(X)]=\\sum_{k\\ge1}k g(k)\\frac{\\lambda^k}{k!}e^{-\\lambda}=\\lambda\\sum_{j\\ge0}g(j+1)\\frac{\\lambda^j}{j!}e^{-\\lambda}=\\lambda E[g(X+1)]$。\n(2) $E[X^2]=\\lambda^2+\\lambda$，$E[X^3]=\\lambda E[(X+1)^2]=\\lambda(\\lambda^2+3\\lambda+1)=\\lambda^3+3\\lambda^2+\\lambda$；$E[X^4]=\\lambda E[(X+1)^3]=\\lambda[(\\lambda^3+3\\lambda^2+\\lambda)+3(\\lambda^2+\\lambda)+3\\lambda+1]=\\lambda^4+6\\lambda^3+7\\lambda^2+\\lambda$。","src":"2026 北大光华 431 统计真题","subOf":{"id":"st-2026-2","item":"(1)(2)"},"a2":"巧解（矩母函数）：$X\\sim P(\\lambda)$ 的矩母函数 $M(t)=e^{\\lambda(e^t-1)}$。逐阶求导：\n$$E[X]=M'(0)=\\lambda,\\quad E[X^2]=M''(0)=\\lambda^2+\\lambda,\\quad E[X^3]=\\lambda^3+3\\lambda^2+\\lambda,\\quad E[X^4]=\\lambda^4+6\\lambda^3+7\\lambda^2+\\lambda$$\n与 Stein 等式递推结果一致，且更便于机械化求高阶矩。"},{"q":"设 $X_1,X_2$ 是来自泊松总体 $P(\\lambda)$ 的简单随机样本，比较 $\\hat\\lambda_1=\\frac{X_1+X_2}{2}$ 与 $\\hat\\lambda_2=\\frac{(X_1-X_2)^{2}}{2}$ 的均方误差。","a":"$\\hat\\lambda_1$：$E\\hat\\lambda_1=\\lambda$，$\\operatorname{Var}=\\frac{\\lambda+\\lambda}{4}=\\frac{\\lambda}{2}$，MSE$_1=\\frac{\\lambda}{2}$。\n$\\hat\\lambda_2$：令 $Y=X_1-X_2$，$EY^{2}=2\\lambda$，故 $E\\hat\\lambda_2=\\lambda$；又 $Y$ 的四阶累积量为 $2\\lambda$，$EY^{4}=2\\lambda+3(2\\lambda)^{2}=2\\lambda+12\\lambda^{2}$，$\\operatorname{Var}(Y^{2})=2\\lambda+8\\lambda^{2}$，MSE$_2=\\frac{\\lambda}{2}+2\\lambda^{2}$。\n故 $\\lambda>0$ 时 MSE$_2>$MSE$_1$，$\\hat\\lambda_1$ 更优。","src":"2026 北京大学光华 431 统计真题","subOf":{"id":"st-2026-2","item":"整题（2026 年 四：设随机变量 服从参数为 的泊松分布． (1) 设 使…）"}}],
    "sy06": {"q":"$X_1,X_2$ 独立同分布的泊松随机变量，均值分别为 $\\mu_1,\\mu_2$。(1) 写出 $X_1$ 的分布列；(2) 写出 $X_1+X_2$ 的分布列；(3) $2X_1$ 还服从泊松分布吗？","a":"(1) $P(X_1=k)=\\dfrac{\\mu_1^k}{k!}e^{-\\mu_1},\\ k=0,1,\\dots$\n(2) $X_1+X_2\\sim P(\\mu_1+\\mu_2)$，$P(X_1+X_2=k)=\\dfrac{(\\mu_1+\\mu_2)^k}{k!}e^{-(\\mu_1+\\mu_2)}$。\n(3) 不是。$2X_1$ 只在偶数点取值，$P(2X_1=1)=0$，不满足泊松分布。","src":"2020 北大光华 431 统计真题","subOf":{"id":"st-2020-13","item":"整题（2020 年 五：假设 和 都是独立同分布的泊松随机变量，均值分别为 …）"}},
    "sy07": {"q":"灯泡寿命 $X\\sim N(\\mu,1000^2)$。(1) 使 95% 置信区间误差控制在 $\\pm200$ 小时，需多少样本？(2) 置信水平改为 99%；(3) 误差改为 $\\pm100$ 小时（$z_{0.025}=1.96,\\ z_{0.005}=2.576$）","a":"$n\\ge\\left(\\dfrac{z_{\\alpha/2}\\sigma}{d}\\right)^2$。\n(1) $n\\ge\\left(\\dfrac{1.96\\times1000}{200}\\right)^2=9.8^2=96.04$，取 $n=97$。\n(2) $n\\ge\\left(\\dfrac{2.576\\times1000}{200}\\right)^2=12.88^2=165.9$，取 $n=166$。\n(3) $n\\ge\\left(\\dfrac{1.96\\times1000}{100}\\right)^2=19.6^2=384.2$，取 $n=385$。","src":"2022 北大光华 431 统计真题"},
    "ts01": {"q":"设二维随机变量 $(X,Y)$ 的联合密度为 $f(x,y)=A\\,e^{-(2x+3y)}\\,I\\{x>0,\\ y>0\\}$。求：(1) 常数 $A$；(2) $P(X<2,\\ Y<1)$；(3) $X$ 的边缘密度；(4) $P(X<3\\,|\\,Y<1)$；(5) 条件密度 $f(x\\,|\\,y)$","a":"识别分布：$f(x,y)=(2e^{-2x})(3e^{-3y})$ 恰为两独立指数密度之积，故 $X\\sim E(2)$、$Y\\sim E(3)$ 且相互独立。\n(1) 归一化：$1=\\int_0^\\infty\\int_0^\\infty A e^{-2x}e^{-3y}\\,dx\\,dy=A\\cdot\\frac12\\cdot\\frac13=\\frac A6$，故 $A=6$。\n(2) $P(X<2,Y<1)=P(X<2)P(Y<1)=(1-e^{-4})(1-e^{-3})$。\n(3) $f_X(x)=\\int_0^\\infty 6e^{-2x}e^{-3y}\\,dy=2e^{-2x}\\ (x>0)$。\n(4) 由独立性 $P(X<3\\,|\\,Y<1)=P(X<3)=1-e^{-6}$。\n(5) 由独立性 $f(x\\,|\\,y)=f_X(x)=2e^{-2x}\\ (x>0)$。","src":"2019 复旦大学 432 统计学真题"},
    "ts02": {"q":"记 $(0,1),(1,0),(0,0)$ 三点围成的区域为 $D$，$(X,Y)$ 服从 $D$ 上的均匀分布。求：(1) $E(X+Y)$ 与 $\\mathrm{Var}(X+Y)$；(2) $X,Y$ 的相关系数","a":"区域 $D=\\{x\\ge0,\\ y\\ge0,\\ x+y\\le1\\}$，面积 $S=\\frac12$，故 $f(x,y)=2$。\n$E(X)=2\\int_0^1 x(1-x)\\,dx=\\frac13$，同理 $E(Y)=\\frac13$，故 $E(X+Y)=\\frac23$。\n$E(X^2)=2\\int_0^1 x^2(1-x)\\,dx=\\frac16$，同理 $E(Y^2)=\\frac16$；$E(XY)=2\\int_0^1\\int_0^{1-x}xy\\,dy\\,dx=\\int_0^1 x(1-x)^2\\,dx=\\frac1{12}$。\n故 $E[(X+Y)^2]=E(X^2)+2E(XY)+E(Y^2)=\\frac16+\\frac16+\\frac16=\\frac12$，\n$$\\mathrm{Var}(X+Y)=E[(X+Y)^2]-[E(X+Y)]^2=\\frac12-\\frac49=\\frac1{18}$$\n$\\mathrm{Cov}(X,Y)=E(XY)-E(X)E(Y)=\\frac1{12}-\\frac19=-\\frac1{36}$；$\\mathrm{Var}(X)=\\frac16-\\frac19=\\frac1{18}$，同理 $\\mathrm{Var}(Y)=\\frac1{18}$。\n$$\\rho=\\frac{\\mathrm{Cov}(X,Y)}{\\sqrt{\\mathrm{Var}(X)\\,\\mathrm{Var}(Y)}}=\\frac{-1/36}{1/18}=-\\frac12$$","src":"2016 复旦大学 432 统计学真题"},
    "ts03": {"q":"设总体为 $(a,b)$ 上的均匀分布（$a<b$），$X_1,\\dots,X_n$ 为该总体的简单随机样本，$a,b$ 为未知参数。(1) 求 $a,b$ 的矩估计；(2) 求 $a,b$ 的极大似然估计；(3) 关于 $a$ 的两个估计量是否无偏？若不是，说明是否存在无偏估计","a":"$E(X)=\\dfrac{a+b}{2}$，$D(X)=\\dfrac{(b-a)^2}{12}$。\n(1) 令 $\\bar X=\\dfrac{a+b}{2}$、$S^2=\\dfrac{(b-a)^2}{12}$（$S$ 为样本标准差），解得$$\\hat a_M=\\bar X-\\sqrt3\\,S,\\qquad \\hat b_M=\\bar X+\\sqrt3\\,S$$\n(2) 似然 $L(a,b)=\\dfrac{1}{(b-a)^n}$，需满足支撑集约束 $a\\le X_{(1)}\\le X_{(n)}\\le b$。$L$ 关于 $b-a$ 递减，故 $b-a$ 取最小：$$\\hat a_{MLE}=X_{(1)},\\qquad \\hat b_{MLE}=X_{(n)}$$\n(3) $E(X_{(1)})=a+\\dfrac{b-a}{n+1}\\ne a$，故 $\\hat a_{MLE}=X_{(1)}$ 有偏；$\\hat a_M=\\bar X-\\sqrt3\\,S$ 一般也有偏。但存在无偏估计$$\\tilde a=\\frac{nX_{(1)}-X_{(n)}}{n-1}$$其期望 $=\\dfrac{n\\left(a+\\frac{b-a}{n+1}\\right)-\\left(b-\\frac{b-a}{n+1}\\right)}{n-1}=a$。","src":"2025 北大光华 431 统计真题","subOf":{"id":"st-2025-16","item":"整题（2025 年 五：设总体为 上的均匀分布， ，设 为该总体的简单随机样…）"}},
    "ts04": {"q":"某电视台考虑缩短广告时间以节约成本，但担心影响广告效果，收集数据如下（$n=200$）：20s 广告有印象 16 人、无印象 44 人；25s 广告有印象 32 人、无印象 38 人；30s 广告有印象 12 人、无印象 58 人。(1) 写出 $H_0$ 与 $H_1$；(2) 求各单元格期望频数；(3) 给出检验结果（$\\chi^2_{0.05}(2)=5.99$）；(4) 给出建议","a":"(1) $H_0$：广告时长与是否有印象相互独立（无关）；$H_1$：两者不独立（有关）。\n(2) 期望频数 $\\hat e_{ij}=\\dfrac{\\text{行合计}\\times\\text{列合计}}{n}$：有印象 60、无印象 140；20s 合计 60、25s 合计 70、30s 合计 70。\n20s 有印象 $18$、无印象 $42$；25s 有印象 $21$、无印象 $49$；30s 有印象 $21$、无印象 $49$。\n(3) $$\\chi^2=\\sum\\frac{(n_{ij}-\\hat e_{ij})^2}{\\hat e_{ij}}=\\frac{(16-18)^2}{18}+\\frac{(44-42)^2}{42}+\\frac{(32-21)^2}{21}+\\frac{(38-49)^2}{49}+\\frac{(12-21)^2}{21}+\\frac{(58-49)^2}{49}\\approx14.06$$\n自由度 $df=(3-1)(2-1)=2$，因 $14.06>\\chi^2_{0.05}(2)=5.99$，拒绝 $H_0$，广告时长与印象显著相关。\n(4) 建议：25s 广告有印象比例最高（$32/70\\approx45.7\\%$），缩短广告时间可能明显降低广告效果，应结合成本与效果权衡后再决定是否缩短。","src":"2021 北大光华 431 统计真题"},
    "ts05": {"q":"从 Wind 资讯随机选取 16 家同时在 A 股、H 股上市的公司股价，经计算 16 家公司 A 股均价为 12.88 元、标准差 10.15 元；H 股均价 10.33 元、标准差 8.36 元。求两个市场股票价格均值的 95% 置信区间（$t_{0.025}(15)=2.131$）","a":"方差未知，用 $t$ 分布，自由度 $df=n-1=15$，枢轴量 $\\dfrac{\\bar X-\\mu}{S/\\sqrt n}\\sim t(15)$。\nA 股：$12.88\\pm2.131\\times\\dfrac{10.15}{\\sqrt{16}}=12.88\\pm5.41$，即 $(7.47,\\ 18.29)$。\nH 股：$10.33\\pm2.131\\times\\dfrac{8.36}{\\sqrt{16}}=10.33\\pm4.45$，即 $(5.88,\\ 14.78)$。\n两区间重叠较大，仅从均值区间看不足以断言两市场定价存在显著差异（严格判断需作两样本或配对均值检验）。","src":"2017 北大光华 431 统计真题"},
    "ts06": {"q":"政府收集 20 个省市的数据研究居民生活水平的影响因素，得到模型 $Y=0.5+0.0976\\,\\mathrm{Income}+0.056\\,\\mathrm{Interest}$（括号内为标准误 $(0.0034)\\ (0.0067)$），$R^2=0.7$。(1) 在显著性水平 10% 下对 Income 的系数作显著性检验；(2) 检验 Income 与 Interest 是否同时为 0（$t_{0.05}(17)=1.740$，$F_{0.10}(2,17)\\approx2.64$）","a":"(1) $H_0:\\beta_{\\mathrm{Income}}=0$ 对 $H_1:\\beta_{\\mathrm{Income}}\\ne0$。$$t=\\frac{0.0976}{0.0034}\\approx28.7$$自由度 $df=n-k-1=20-2-1=17$，因 $|t|=28.7>t_{0.05}(17)=1.740$，拒绝 $H_0$，Income 对 Y 有显著影响。\n(2) $H_0:\\beta_{\\mathrm{Income}}=\\beta_{\\mathrm{Interest}}=0$（联合检验）对 $H_1$：至少一个不为 0。$$F=\\frac{R^2/k}{(1-R^2)/(n-k-1)}=\\frac{0.7/2}{0.3/17}\\approx19.8$$因 $19.8>F_{0.10}(2,17)\\approx2.64$，拒绝 $H_0$，Income 与 Interest 对 Y 的影响不全为零。","src":"2015 北京大学光华 431 统计真题"},
    "ts07": {"q":"(1) 写出 $P(\\lambda)$ 的分布列；(2) 证明 $P(\\lambda)$ 的可加性；(3) 利用中心极限定理证明：$\\lim_{n\\to\\infty}e^{-n}\\sum_{k=0}^{n}\\frac{n^{k}}{k!}=\\frac12$","a":"(1) $P(X=k)=\\dfrac{\\lambda^{k}}{k!}e^{-\\lambda}$，$k=0,1,2,\\dots$，$E(X)=D(X)=\\lambda$。\n(2) 设 $X\\sim P(\\lambda_1)$，$Y\\sim P(\\lambda_2)$ 独立，由卷积：\n$$P(X+Y=k)=\\sum_{i=0}^{k}\\frac{\\lambda_1^{i}}{i!}e^{-\\lambda_1}\\cdot\\frac{\\lambda_2^{k-i}}{(k-i)!}e^{-\\lambda_2}=\\frac{e^{-(\\lambda_1+\\lambda_2)}}{k!}\\sum_{i=0}^{k}C_k^i\\lambda_1^{i}\\lambda_2^{k-i}=\\frac{(\\lambda_1+\\lambda_2)^{k}}{k!}e^{-(\\lambda_1+\\lambda_2)}$$\n即 $X+Y\\sim P(\\lambda_1+\\lambda_2)$。\n(3) 设 $X_1,\\dots,X_n$ i.i.d. $\\sim P(1)$，则 $S_n=\\sum X_i\\sim P(n)$，$P(S_n\\le n)=e^{-n}\\sum_{k=0}^{n}\\frac{n^k}{k!}$。由中心极限定理 $\\frac{S_n-n}{\\sqrt n}\\overset{d}{\\to}N(0,1)$：\n$$\\lim_{n\\to\\infty}e^{-n}\\sum_{k=0}^{n}\\frac{n^{k}}{k!}=\\lim_{n\\to\\infty}P(S_n\\le n)=\\Phi(0)=\\frac12$$","src":"2023 复旦大学 432 统计学真题"},
    "ts08": {"q":"给定二元函数 $f(x,y)=c\\left(e^{-\\frac{x^{2}+y^{2}}{2}}+xy(x^{2}-y^{2})\\sqrt e\\ I_D(x,y)\\right)$，其中 $D=\\{(x,y)\\,|\\,x^{2}+y^{2}\\le1\\}$，$c>0$。(1) 证明 $f(x,y)>0$；(2) 设 $(X,Y)$ 的联合密度为 $f(x,y)$，求 $c$；(3) 求 $X,Y$ 的边缘分布、$Cov(X,Y)$，并判断 $X,Y$ 是否独立","a":"(1) 在 $D$ 外 $f>0$；在 $D$ 内令 $x=\\rho\\cos\\theta,\\ y=\\rho\\sin\\theta$，则 $xy(x^{2}-y^{2})=\\rho^{4}\\cdot\\frac14\\sin4\\theta$：\n$$f/c=e^{-\\rho^{2}/2}+\\frac{\\rho^{4}}{4}\\sin4\\theta\\,\\sqrt e\\ge e^{-\\rho^{2}/2}-\\frac{\\rho^{4}\\sqrt e}{4}>1-\\frac{\\rho^{2}}{2}-\\frac{\\rho^{4}\\sqrt e}{4}\\ge1-\\frac12-\\frac{\\sqrt e}{4}>0$$\n(2) $xy(x^{2}-y^{2})$ 关于各变量为奇函数，$\\iint_D xy(x^{2}-y^{2})\\,dx\\,dy=0$，故\n$$1=c\\int_{\\mathbb R^2}e^{-\\frac{x^{2}+y^{2}}{2}}dx\\,dy=c\\cdot2\\pi\\ \\Rightarrow\\ c=\\frac1{2\\pi}$$\n(3) 边缘密度 $f_X(x)=\\frac{1}{\\sqrt{2\\pi}}e^{-x^{2}/2}$，$f_Y(y)=\\frac{1}{\\sqrt{2\\pi}}e^{-y^{2}/2}$（标准正态）；但 $f(x,y)\\ne f_X(x)f_Y(y)$，故 $X,Y$ 不独立。又 $E(XY)=\\iint xy\\,f(x,y)\\,dx\\,dy=0$（奇函数）、$E(X)=E(Y)=0$，故 $Cov(X,Y)=0$（不相关但不独立）。","src":"2025 复旦大学 432 统计学真题"},
    "ts09": {"q":"设 $EX=0,\\ Var(X)=\\sigma^{2}$，证明对任意 $\\varepsilon>0$：(1) $P(|X|>\\varepsilon)\\le\\dfrac{\\sigma^{2}}{\\varepsilon^{2}}$；(2) $P(X>\\varepsilon)\\le\\dfrac{\\sigma^{2}}{\\sigma^{2}+\\varepsilon^{2}}$","a":"(1) 切比雪夫不等式（马尔可夫不等式取 $g(x)=x^{2}$）：\n$$P(|X|>\\varepsilon)=P(X^{2}>\\varepsilon^{2})\\le\\frac{E(X^{2})}{\\varepsilon^{2}}=\\frac{\\sigma^{2}}{\\varepsilon^{2}}$$\n(2) 单边切比雪夫（坎特利不等式）：对 $t>0$，由 $X>\\varepsilon\\iff X+t>\\varepsilon+t$，\n$$P(X>\\varepsilon)=P(X+t>\\varepsilon+t)\\le\\frac{E(X+t)^{2}}{(\\varepsilon+t)^{2}}=\\frac{\\sigma^{2}+t^{2}}{(\\varepsilon+t)^{2}}$$\n取 $t=\\frac{\\sigma^{2}}{\\varepsilon}$ 使右端最小，得 $P(X>\\varepsilon)\\le\\dfrac{\\sigma^{2}}{\\sigma^{2}+\\varepsilon^{2}}$。","src":"2019 复旦大学 432 统计学真题"},
    "xr01": {"q":"$X_1,X_2,X_3$ 是取自期望为 $\\alpha$ 的指数分布的随机样本。求：(1) $P(X_1<X_2<X_3)$；(2) $X_{(1)}$ 的概率密度","a":"(1) 对 i.i.d. 连续型随机变量，三者次序等可能，故 $P(X_1<X_2<X_3)=\\frac{1}{3!}=\\frac16$。\n(2) 期望为 $\\alpha$ 的指数分布 $X\\sim Exp(\\frac1\\alpha)$，其生存函数 $P(X>x)=e^{-x/\\alpha}$。最小次序统计量 $X_{(1)}$：\n$$P(X_{(1)}>x)=\\left[P(X>x)\\right]^{3}=e^{-3x/\\alpha}$$\n故 $X_{(1)}\\sim Exp(\\frac3\\alpha)$，密度 $f_{X_{(1)}}(x)=\\frac3\\alpha e^{-3x/\\alpha}\\ (x>0)$。","src":"2018 复旦大学 432 统计学真题"},
    "xr02": [{"q":"设有来自总体 $B(1,\\theta)$ 的 $2n$ 个独立样本 $X_1,\\dots,X_{2n}$，其中 $\\theta\\in[\\frac12,1)$。用似然比检验法给出假设检验问题 $H_0:\\theta=\\frac12$ 对 $H_1:\\theta>\\frac12$ 的拒绝域","a":"令 $T=\\sum_{i=1}^{2n}X_i$，则 $T\\sim B(2n,\\theta)$，似然\n$$L(\\theta)=\\theta^{T}(1-\\theta)^{2n-T}$$\n$H_0$ 下 $\\hat\\theta_0=\\frac12$；全空间（$\\theta\\ge\\frac12$）下 $\\hat\\theta=\\max\\{\\frac12,\\ \\bar X\\}$（$\\bar X=\\frac{T}{2n}$）。似然比为\n$$\\Lambda=\\frac{L(\\frac12)}{L(\\hat\\theta)}=\\frac{(1/2)^{2n}}{\\hat\\theta^{T}(1-\\hat\\theta)^{2n-T}}\\le1$$\n$\\Lambda$ 是 $\\bar X$ 的单调下降函数，故拒绝域 $\\Lambda<c$ 等价于 $\\bar X>c'$（似然比单峰族，由单调似然比性质为一致最优）。渐近地\n$$-2\\ln\\Lambda\\ \\overset{d}{\\longrightarrow}\\ \\chi^{2}(1)$$\n故也可取拒绝域 $\\{-2\\ln\\Lambda>\\chi^{2}_{\\alpha}(1)\\}$，即 $\\bar X$ 足够大时拒绝 $H_0:\\theta=\\frac12$。","src":"2021 清华大学 432 统计学真题"},{"q":"设 $(X_i,Y_i)^{\\mathsf T}$，$i=1,\\dots,n$，i.i.d. $\\sim N_2(\\mu,\\Sigma)$，$\\Sigma=\\begin{pmatrix}\\sigma_1^{2}&\\rho\\sigma_1\\sigma_2\\\\ \\rho\\sigma_1\\sigma_2&\\sigma_2^{2}\\end{pmatrix}$。对 $H_0:\\rho=0$ 给出似然比检验统计量与水平 $\\alpha$ 的拒绝域。","a":"在 $H_0$ 下 $\\Sigma$ 对角，似然函数分解为两个一元正态之积，$\\hat\\mu_i=\\bar X_i$、$\\hat\\sigma_i^{2}=\\frac1n\\sum(X_{ij}-\\bar X_i)^{2}$。\n无约束 MLE 用样本协方差阵 $S$。似然比化简为\n$$\\Lambda=\\Big(\\frac{\\hat\\sigma_1^{2}\\hat\\sigma_2^{2}}{\\det S}\\Big)^{n/2}=\\big(1-r^{2}\\big)^{n/2},\\qquad -2\\ln\\Lambda=-n\\ln(1-r^{2}).$$\n大样本下 $-n\\ln(1-r^{2})\\sim\\chi^{2}(1)$，拒绝域 $-n\\ln(1-r^{2})>\\chi^{2}_{1-\\alpha}(1)$（等价 $|r|>r_{\\alpha}$）。","src":"2024 北京大学数院 431 统计真题","subOf":{"id":"st-2024-21","item":"整题（2024 年 八：设 （ ）独立同分布于二维正态 ，其中 ， \\Sig…）"}}],
    "xr03": {"q":"测量一个物体的重量，测量值服从 $N(\\mu,\\sigma^{2})$。独立测量 $10$ 次得样本均值 $\\bar x=10.48$、样本标准差 $s=1.36$。求：(1) 该物体重量 $\\mu$ 的 90% 置信区间；(2) 测量标准差 $\\sigma$ 的 95% 置信区间","a":"$\\sigma^{2}$ 未知，求\\textbf{单均值} $\\mu$ 的区间 $\\Rightarrow$ 用 $t$：枢轴量 $\\dfrac{\\bar X-\\mu}{S/\\sqrt n}\\sim t(n-1)$，$n-1=9$，$t_{0.05}(9)=1.833$。\n$$\\bar x\\pm t_{0.05}(9)\\frac{s}{\\sqrt{10}}=10.48\\pm1.833\\times\\frac{1.36}{\\sqrt{10}}\\approx10.48\\pm0.79=(9.69,\\ 11.27)$$\n求\\textbf{方差/标准差}区间 $\\Rightarrow$ 用 $\\chi^{2}$：$\\dfrac{(n-1)S^{2}}{\\sigma^{2}}\\sim\\chi^{2}(n-1)$，$\\chi^{2}_{0.975}(9)=2.70$、$\\chi^{2}_{0.025}(9)=19.02$：\n$$\\left(\\frac{9\\times1.36^{2}}{19.02},\\ \\frac{9\\times1.36^{2}}{2.70}\\right)\\approx(0.875,\\ 6.17)\\ \\Rightarrow\\ \\sigma\\in(0.94,\\ 2.48)$$\n口诀：\\textbf{均值用 $t$、方差用 $\\chi^{2}$}，二者共用同一“枢轴量反解参数”的流程。","src":"2017 中国科学技术大学 432 统计学真题"},
    "xt01": {"q":"设总体的分布是 $f(x)=3x^{2},\\ 0<x<1$，从中抽取 i.i.d. 样本 $x_1,\\dots,x_n$。求 $(x_{(1)},\\dots,x_{(n)})$ 即次序统计量的密度函数","a":"样本联合密度 $f(x_1,\\dots,x_n)=3^{n}\\prod_{i=1}^{n}x_i^{2}$。由次序统计量密度公式（$n!$ 因子来自全排列）：\n$$p(x_{(1)},\\dots,x_{(n)})=n!\\,3^{n}\\prod_{i=1}^{n}x_{(i)}^{2},\\qquad 0<x_{(1)}<\\cdots<x_{(n)}<1$$","src":"2023 中国科学技术大学 812 概率论与数理统计真题"},
    "xt02": {"q":"设总体的分布函数 $F(x)$ 连续单增，$X_{(1)},\\dots,X_{(n)}$ 是来自该总体的随机样本的次序统计量，$Y_i=F(X_{(i)})$。求 $E(Y_i)$、$\\mathrm{Var}(Y_i)$ 与 $(Y_1,\\dots,Y_n)^{T}$ 的协方差矩阵","a":"因 $F(X)\\sim U(0,1)$，故 $Y_i=F(X_{(i)})$ 恰为 $U(0,1)$ 样本的第 $i$ 个次序统计量，$Y_i\\sim\\mathrm{Beta}(i,\\ n-i+1)$：\n$$E(Y_i)=\\frac{i}{n+1},\\qquad \\mathrm{Var}(Y_i)=\\frac{i(n-i+1)}{(n+1)^{2}(n+2)}$$\n$(Y_i,Y_j)$（$i<j$）的联合密度为 $f_{ij}(x,y)=\\dfrac{n!}{(i-1)!(j-i-1)!(n-j)!}x^{i-1}(y-x)^{j-i-1}(1-y)^{n-j}$，据此积分得协方差矩阵元素。","src":"2019 复旦大学 432 统计学真题"},
    "xt04": [{"q":"设 $X_1,\\dots,X_n$ 为来自总体 $f(x;\\theta)$ 的简单随机样本。叙述充分统计量的定义，并判断 $T=\\sum_{k=1}^{n}X_k$ 是否为 $\\theta$ 的充分统计量（其中 $f(x;\\theta)=\\theta(1-\\theta)^{x},\\ x=0,1,\\dots$）","a":"充分统计量：若给定 $T$ 后样本的条件分布与 $\\theta$ 无关，则 $T$ 为充分统计量。\n$f(x;\\theta)=\\theta(1-\\theta)^{x}$ 的样本联合分布：\n$$f(x_1,\\dots,x_n;\\theta)=\\theta^{n}(1-\\theta)^{\\sum x_i}=\\underbrace{\\theta^{n}(1-\\theta)^{T}}_{g(T,\\theta)}\\cdot\\underbrace{1}_{h(x)}$$\n由因子分解定理，$T=\\sum_{k=1}^{n}X_k$ 是 $\\theta$ 的充分统计量。","src":"2023 复旦大学 432 统计学真题"},{"q":"设 $X_1,\\dots,X_n$ 是来自 $B(1,p)$ 的简单随机样本。求 $p$ 的充分统计量，并求 $p(1-p)$ 的 UMVUE。","a":"联合分布 $P(\\mathbf x)=p^{\\sum x_i}(1-p)^{n-\\sum x_i}$，由因子分解定理 $T=\\sum X_i$ 充分；$B(1,p)$ 为指数族，$T$ 完备。\n$p(1-p)=P(X_1=1,X_2=0)$，故 $I[X_1=1,X_2=0]$ 无偏。对 $T$ 条件化：\n$$\\hat p(1-p)=P(X_1=1,X_2=0\\mid T=t)=\\frac{\\binom{n-2}{t-1}}{\\binom{n}{t}}=\\frac{t(n-t)}{n(n-1)}.$$\n由 Lehmann–Scheffé，它是 UMVUE。","src":"2016 北京大学数院 431 统计真题","subOf":{"id":"st-2016-9","item":"整题（2016 年 五：有来自总体 的 个随机样本，求 的充分统计量以及 的…）"}}],
    "xt05": [{"q":"设 $X_1,X_2,X_3$ 是取自 $f(x;\\theta)=\\theta x^{\\theta-1}\\ (0<x<1)$ 的简单随机样本，$T=\\sum_{i=1}^{n}\\ln X_i$。叙述并运用充分完备统计量判断（或求 UMVUE）","a":"$X\\sim\\mathrm{Beta}(\\theta,1)$ 为指数族，故 $T'=\\sum\\ln X_i$（等价地 $-\\sum\\ln X_i$）是充分完备统计量。又 $Y=-\\ln X\\sim Exp(\\theta)$，$\\sum Y_i\\sim\\Gamma(n,\\theta)$，可由此构造 $\\theta$ 的无偏、基于充分完备统计量的估计，由 Lehmann-Scheffé 定理即得其 UMVUE。","src":"2024 复旦大学 432 统计学真题","a2":"巧解（指数族结论直接判完备）：凡形如 $f(x;\\theta)=h(x)\\exp\\{c(\\theta)T(x)+d(\\theta)\\}$ 的单参指数族，其 $T=\\sum T(x_i)$ 自动满足“充分 $+$ 完备”，无需从头证完备性。"},{"q":"正态总体 $N(\\mu,\\sigma^{2})$，$\\sigma^{2}$ 已知，$n$ 个样本。求 $\\mu^{3}$ 与 $\\mu^{4}$ 的 UMVUE。","a":"$\\bar X$ 是 $\\mu$ 的充分完备统计量且 $\\bar X\\sim N(\\mu,\\frac{\\sigma^{2}}{n})$。用正态矩公式凑无偏：\n$E\\bar X^{3}=\\mu^{3}+3\\mu\\frac{\\sigma^{2}}{n}$，故 $\\widehat{\\mu^{3}}=\\bar X^{3}-3\\frac{\\sigma^{2}}{n}\\bar X$。\n$E\\bar X^{4}=\\mu^{4}+6\\mu^{2}\\frac{\\sigma^{2}}{n}+3\\frac{\\sigma^{4}}{n^{2}}$，故 $\\widehat{\\mu^{4}}=\\bar X^{4}-6\\frac{\\sigma^{2}}{n}\\bar X^{2}+3\\frac{\\sigma^{4}}{n^{2}}$。\n两者都是 $\\bar X$ 的函数、无偏，由 Lehmann–Scheffé 即 UMVUE。","src":"2022 北京大学数院 431 统计真题"}],
    "xt06": [{"q":"设 $X_1,\\dots,X_n$ 是从参数 $\\lambda$ 的 Poisson 分布总体中抽取的一组随机样本，$\\lambda$ 未知。(1) 求 $\\lambda$ 的充分完备统计量；(2) 求 $g_1(\\lambda)=\\lambda^{3}$ 的最小方差无偏估计（UMVUE）","a":"(1) $X\\sim P(\\lambda)$ 为指数族，$T=\\sum_{i=1}^{n}X_i$ 是 $\\lambda$ 的充分完备统计量（且 $T\\sim P(n\\lambda)$）。\n(2) 由 $E\\left[\\frac{T(T-1)(T-2)}{n^{3}}\\right]=\\lambda^{3}$（利用 $E[T^{(3)}]=(n\\lambda)^{3}$ 阶乘矩），故\n$$\\hat g_1(T)=\\frac{T(T-1)(T-2)}{n^{3}}$$\n是基于充分完备统计量的无偏估计，由 Lehmann-Scheffé 定理为 $\\lambda^{3}$ 的 UMVUE。","src":"2018 中国科学技术大学 812 概率论与数理统计真题"},{"q":"设 $X_1,\\dots,X_n$ 来自 $B(1,p)$，$0<m\\le n$。求 $p^{m}$ 的 UMVUE。","a":"$T=\\sum X_i$ 是 $p$ 的充分完备统计量，$T\\sim B(n,p)$。\n先找无偏：$P(X_1=\\cdots=X_m=1)=p^{m}$，故 $I[X_1=\\cdots=X_m=1]$ 无偏。\n对 $T$ 条件化：$E\\big[I[X_1=\\cdots=X_m=1]\\mid T=t\\big]=P(X_1=\\cdots=X_m=1\\mid T=t)=\\frac{\\binom{n-m}{t-m}}{\\binom{n}{t}}$（$t\\ge m$，否则 $0$）。\n由 Lehmann–Scheffé，$\\hat p^{m}=\\frac{\\binom{n-m}{T-m}}{\\binom{n}{T}}I[T\\ge m]$ 是 UMVUE。","src":"2018 北京大学数院 431 统计真题"}],
    "xt07": {"q":"已知命题 $p$：随机变量 $X$ 与 $Y$ 相互独立；命题 $q$：$X+Y$ 的特征函数是 $X$ 与 $Y$ 特征函数的乘积。则（  ）\\\\\nA. $p$ 成立可推出 $q$ 成立，但反之不行\\\\\nB. $q$ 成立可推出 $p$ 成立，但反之不行\\\\\nC. 它们互为充要条件\\\\\nD. 以上说法都不对","a":"选 A。\n$p\\Rightarrow q$ 显然：独立时 $\\varphi_{X+Y}(t)=\\varphi_X(t)\\varphi_Y(t)$。\n但 $q\\not\\Rightarrow p$：取 $X=Y\\sim\\mathrm{Cauchy}(0,1)$，则 $\\varphi_{X+Y}(t)=e^{-2|t|}=\\varphi_X(t)\\varphi_Y(t)$，而 $X,Y$ 显然不独立。判断独立性须用\\textbf{联合}特征函数 $\\varphi_{X,Y}(s,t)=\\varphi_X(s)\\varphi_Y(t)$。","src":"2021 南开大学 432 统计学真题"},
    "xt08": [{"q":"$\\{N(t),t\\ge0\\}$ 是强度为 $\\lambda$ 的泊松过程，当 $0<t<s$ 时，计算 $E[N(s)\\,|\\,N(t)]$ 以及当 $N(s)=n$ 时 $N(t)$ 的条件分布","a":"由独立增量性与增量分布 $N(s)-N(t)\\sim P(\\lambda(s-t))$：\n$$E[N(s)\\,|\\,N(t)]=E[N(t)+N(s)-N(t)\\,|\\,N(t)]=N(t)+\\lambda(s-t)$$\n（条件期望中 $N(t)$ 已知、增量期望为 $\\lambda(s-t)$。）\n$N(t)\\,|\\,N(s)=n\\ \\sim\\ B\\!\\left(n,\\ \\frac{t}{s}\\right)$，因为 $[0,s]$ 内 $n$ 个到达时刻独立均匀分布，落入 $[0,t]$ 的概率为 $\\dfrac{t}{s}$。","src":"2018 北京大学数院 431 金融学综合真题","a2":"巧解（条件分布二项）：把 $N(t)$ 看作 $N(s)$ 个点中落入前 $t$ 段的个数，逐点独立同概率 $p=t/s$，故 $N(t)\\,|\\,N(s)=n\\sim B(n,t/s)$。","subOf":{"id":"st-2018-8","item":"整题"}},{"q":"两家公司的违约次数分别是强度为 $\\lambda$ 的独立泊松过程，$T_i$ 为公司 $i$ 首次违约时刻。已知 $T_1+T_2=t$，求 $T_1$ 的条件分布。","a":"$T_1,T_2$ 独立同分布 $Exp(\\lambda)$，联合密度 $\\lambda^{2}e^{-\\lambda(s+u)}$。\n作变换 $t=s+u$、$s=s$，雅可比为 $1$，故 $(T_1,T_1+T_2)$ 的密度为 $\\lambda^{2}e^{-\\lambda t}$，$0<s<t$。\n边际 $f_{T_1+T_2}(t)=\\lambda^{2}te^{-\\lambda t}$（$Gamma(2,\\lambda)$），相除得\n$$f_{T_1\\mid T_1+T_2=t}(s)=\\frac{1}{t},\\quad 0<s<t,$$\n即条件分布为 $U(0,t)$——与 $\\lambda$ 无关。","src":"2019 北京大学数院 431 统计真题","subOf":{"id":"st-2019-7","item":"整题（2019 年 五：公司 1 和公司 2 是否违约相互独立，发生违约的次…）"}}],
    "xt10": {"q":"考虑多元回归模型 $Z=Y\\beta+e$，其中 $Y=(Y_1^{T},\\dots,Y_n^{T})^{T}$，$Y_i\\in\\mathbb R^{d}$，$E(e)=0$，$\\mathrm{Var}(e)=\\sigma^{2}I_n$，$Y$ 已知且列满秩。若 $\\hat\\beta$ 是 $\\beta$ 的最小二乘估计。(1) 证明 $\\mathrm{Var}(\\hat\\beta)=\\sigma^{2}(Y^{T}Y)^{-1}$；(2) 证明残差平方和 $Q(\\hat\\beta)$ 的期望为 $(n-d)\\sigma^{2}$","a":"(1) $\\hat\\beta=(Y^{T}Y)^{-1}Y^{T}Z$，由 $\\mathrm{Var}(Z)=\\sigma^{2}I_n$：\n$$\\mathrm{Var}(\\hat\\beta)=(Y^{T}Y)^{-1}Y^{T}\\mathrm{Var}(Z)Y(Y^{T}Y)^{-1}=\\sigma^{2}(Y^{T}Y)^{-1}$$\n(2) 残差 $Z-Y\\hat\\beta=(I_n-H)Z$，$H=Y(Y^{T}Y)^{-1}Y^{T}$ 为幂等投影阵且 $\\mathrm{tr}(H)=d$，故 $E\\left[Q(\\hat\\beta)\\right]=\\sigma^{2}\\mathrm{tr}(I_n-H)=\\sigma^{2}(n-d)$。","src":"2024 北京大学数院 431 金融学综合真题","subOf":{"id":"st-2024-22","item":"整题（2024 年 九：考虑多元回归模型 ，其中 ， ， 。此外 ， ，并且…）"}},
    "xt11": {"q":"叙述题：(1) 叙述多重共线性的定义；(2) 如何判断多重共线性；(3) 如何消除多重共线性","a":"(1) 多元回归中自变量间存在（近似）线性相关，使 $X^{T}X$ 接近奇异、$\\hat\\beta$ 方差被放大。\n(2) 判断：自变量两两相关系数高；$VIF_j=\\frac{1}{1-R_j^{2}}>10$；$X^{T}X$ 最小特征值接近 0；整体 $F$ 显著但各系数 $t$ 不显著。\n(3) 消除：删除/合并高相关变量；逐步回归筛选；主成分回归；岭回归；增加样本量。","src":"2023 中国科学技术大学 432 统计学真题"},
    "xt12": {"q":"假设 $y_1,\\dots,y_n$ 独立同服从下述异方差线性回归模型：$y_i=\\beta_0+\\beta_1x_i+\\varepsilon_i$，其中 $\\varepsilon_i\\sim N(0,i^{2})$，$x_1,\\dots,x_n$ 是已知数。(1) 求对数似然函数；(2) 写出 $(\\beta_0,\\beta_1)$ 极大似然估计的数学公式（等价于加权最小二乘）","a":"$\\varepsilon_i\\sim N(0,i^{2})$，$\\mathrm{Var}(\\varepsilon_i)=i^{2}$ 为异方差。对数似然\n$$\\ell(\\beta_0,\\beta_1)=-\\frac{n}{2}\\ln 2\\pi-\\sum_{i=1}^{n}\\ln i-\\frac{1}{2}\\sum_{i=1}^{n}\\frac{(y_i-\\beta_0-\\beta_1x_i)^{2}}{i^{2}}$$\n对 $\\beta$ 求导为 0，得 MLE（即加权最小二乘，权重 $w_i=1/i^{2}$）满足\n$$\\sum\\frac{y_i-\\hat\\beta_0-\\hat\\beta_1x_i}{i^{2}}=0,\\quad \\sum\\frac{x_i(y_i-\\hat\\beta_0-\\hat\\beta_1x_i)}{i^{2}}=0$$\n即对变换 $\\dfrac{y_i}{i}=\\beta_0\\frac1i+\\beta_1\\frac{x_i}{i}+\\dfrac{\\varepsilon_i}{i}$ 做 OLS。","src":"2011 北京大学光华 431 金融学综合真题","a2":"巧解（White 检验对应）：若方差具体形式 $\\mathrm{Var}(\\varepsilon_i)=i^{2}$ 已知，直接用 WLS（等价 GLS）；若未知，则用 White 检验 $W=nR^{2}\\sim\\chi^{2}(p)$ 诊断异方差后取稳健标准误。","subOf":{"id":"st-2020-11","item":"整题（2020 年 三：假设 独立同服从下述异方差线性回归模型： y_i=\\…）"}},
    "xt13": {"q":"公司甲同时在大陆 A 股及香港 H 股上市，现有它在 A 股市场和 H 股市场上过去一年每天的回报观测 $X_i,Y_i$。请给出两种检验方法，检验该股票在 A 股和 H 股上的回报均值（分布）是否相等，并讨论其假设条件","a":"方法一：\\textbf{配对样本 $t$ 检验}。令 $D_i=X_i-Y_i$，$H_0:\\mu_D=0$，$t=\\dfrac{\\bar D}{S_D/\\sqrt n}\\sim t(n-1)$。\n方法二：$n_1,n_2$ 较大时。方法三（\\textbf{非参数——Wilcoxon 秩和检验}，不要求正态）：合并两样本升序排秩 $R_i$，$W_X=\\sum R(X_i)$，\n$$E(W_X)=\\frac{n_1(n_1+n_2+1)}{2},\\quad \\mathrm{Var}(W_X)=\\frac{n_1n_2(n_1+n_2+1)}{12},\\quad Z=\\frac{W_X-E(W_X)}{\\sqrt{\\mathrm{Var}(W_X)}}\\dot\\sim N(0,1)$$\n$|Z|>z_{\\alpha/2}$ 拒绝 $H_0$。\\textbf{讨论}：配对 $t$ 需差 $D_i$ 正态；秩和检验不需要正态（更稳健），但只利用相对次序、损失部分数值信息。本例为明显配对样本，配对 $t$ 检验利用成对结构消除共同因素、更合理。","src":"2017 北京大学光华 431 金融学综合真题","subOf":{"id":"st-2017-1","item":"整题（2017 年 一、(15分)：公司甲同时在大陆 A 股及香港 H 股上市，现有它在…）"}},
    "xt14": {"q":"设总体 $X$ 的概率分布为：$P(X=-1)=2p$，$P(X=0)=1-5p$，$P(X=1)=3p$，其中 $p>0$ 为未知参数。现有一样本容量 $n=60$ 的简单随机样本，其中 0 出现了 30 次，1 和 -1 均出现 15 次。(1) 求 $p$ 的极大似然估计 $\\hat p$；(2) 在显著性水平 $\\alpha=0.05$ 下，用 $\\hat p$ 和拟合优度检验判断该组样本是否来自总体 $X$","a":"(1) 似然 $L(p)\\propto(3p)^{15}(1-5p)^{30}(2p)^{15}$，$\\ln L=30\\ln p+30\\ln(1-5p)+\\text{const}$，令 $\\frac{d}{dp}=0$：\n$$\\frac{30}{p}-\\frac{150}{1-5p}=0\\Rightarrow\\hat p=\\frac{1}{10}=0.1$$\n（$1-5p=0.5\\ge0$ 成立）。\n(2) $\\chi^{2}$ 拟合优度检验：期望频数 $np_i$ 为 $(2\\hat p\\cdot60,\\ (1-5\\hat p)\\cdot60,\\ 3\\hat p\\cdot60)=(12,30,18)$，观测为 $(15,30,15)$：\n$$\\chi^{2}=\\frac{(15-12)^{2}}{12}+\\frac{(30-30)^{2}}{30}+\\frac{(15-18)^{2}}{18}=\\frac{9}{12}+\\frac{9}{18}=1.25$$\n自由度 $=3-1-1=1$（估计了 $p$），$\\chi^{2}_{0.05}(1)=3.84$，因 $1.25<3.84$，\\textbf{不拒绝} $H_0$，可以认为该组样本来自总体 $X$。","src":"2016 中国科学技术大学 812 概率论与数理统计真题","a2":"巧解（K-S/经验分布印证）：拟合优度亦可比较经验分布 $F_n$ 与理论分布 $F_0$（$K$-$S$ 统计量 $D_n=\\sup|F_n-F_0|$），此处用 $\\chi^{2}$ 组合更简单高效。"},
    "xt15": [{"q":"叙述 $2\\times2$ 的列联表独立性检验原理","a":"设有两个分类变量 $X,Y$，各取 $m,n$ 种值，观测频数 $N_{ij}$，行合计 $N_{i\\cdot}$、列合计 $N_{\\cdot j}$、总 $N$。$H_0$：$X$ 与 $Y$ 相互独立。\n独立时 $\\dfrac{N_{ij}}{N}\\approx\\dfrac{N_{i\\cdot}}{N}\\cdot\\dfrac{N_{\\cdot j}}{N}$，即期望频数 $\\hat e_{ij}=\\dfrac{N_{i\\cdot}N_{\\cdot j}}{N}$。以 $\\dfrac{1}{N_{i\\cdot}N_{\\cdot j}}$ 为权重标准化偏离，得\n$$\\chi^{2}=\\sum_{i=1}^{m}\\sum_{j=1}^{n}\\frac{(N_{ij}-\\hat e_{ij})^{2}}{\\hat e_{ij}}\\sim\\chi^{2}((m-1)(n-1))$$\n$\\chi^{2}>\\chi^{2}_{\\alpha}((m-1)(n-1))$ 则拒绝 $H_0$，认为 $X,Y$ 不独立。对 $2\\times2$ 表自由度 $=1$，可用 Yates 连续性校正：$\\chi^{2}_{c}=\\sum\\dfrac{(|N_{ij}-\\hat e_{ij}|-\\frac12)^{2}}{\\hat e_{ij}}$。","src":"2020 中国科学技术大学 432 统计学真题","subOf":{"id":"st-2019-10","item":"整题（2019 年 八：（10 分）叙述 的列联表独立性检验。）"}},{"q":"调查大、中、小型公司各 $200$ 名高管是否已开展大数据项目，回答“是”的比例分别为 $10\\%$、$35\\%$、$26\\%$。在 $5\\%$ 水平下检验三类公司是否存在显著差异。","a":"$3\\times2$ 列联表：观测“是”为 $20,70,52$，“否”为 $180,130,148$；行合计均 $200$，列合计 $142,458$，总计 $600$。\n期望频数 $E_{ij}=\\frac{R_iC_j}{600}$：“是”各为 $47.33$，“否”各为 $152.67$。\n$\\chi^{2}=\\sum\\frac{(O-E)^{2}}{E}\\approx15.8+10.9+0.5+4.9+3.4+0.1\\approx35.5$，自由度 $(3-1)(2-1)=2$。\n$\\chi^{2}_{0.95}(2)=5.991$，$35.5>5.991$，拒绝独立性，三类公司开展比例存在显著差异。","src":"2020 北京大学光华 431 统计真题"}],
    "jj01": {"q":"一条线段随机分成三段，求能组成三角形的概率。","a":"等价于在 $[0,1]$ 上取两个均匀随机点（将其排序后得到三段），即三段长度 $(X_1,X_2,X_3)$、$X_1+X_2+X_3=1$ 在\\textbf{单纯形}上均匀分布。能成三角形 $\\Leftrightarrow$ 最长段 $<\\frac12$，即\\textbf{同时} $X_1,X_2,X_3<\\frac12$。\n在单纯形中 $\\{X_1\\ge\\frac12\\}$ 的“面积”占 $\\frac14$（三个角各 $\\frac14$），故\n$$P(\\text{能成三角形})=1-3\\times\\frac14=\\frac14$$\n答案：$\\frac14$（B）。","src":"南开大学-432 统计学-2021 年"},
    "jj06": {"q":"考虑一元线性回归模型 $Y_i=\\beta x_i+\\varepsilon_i$，$i=1,\\dots,n$，其中 $E(\\varepsilon_i)=0$，$\\mathrm{Var}(\\varepsilon_i)=\\sigma^2$，$\\mathrm{Cov}(\\varepsilon_i,\\varepsilon_j)=0\\ (i\\ne j)$。求 $\\beta$ 的最小二乘估计 $\\hat\\beta$，并证明 $\\hat\\beta$ 为 $\\beta$ 的无偏估计。","a":"OLS：最小化 $\\sum(Y_i-\\beta x_i)^2$，对 $\\beta$ 求导并令为 0：\n$$\\hat\\beta=\\frac{\\sum x_iY_i}{\\sum x_i^2}$$\n无偏性：由 $E(Y_i)=\\beta x_i$，$E(\\hat\\beta)=\\frac{\\sum x_iE(Y_i)}{\\sum x_i^2}=\\frac{\\sum x_i\\cdot\\beta x_i}{\\sum x_i^2}=\\beta$，故 $\\hat\\beta$ 是 $\\beta$ 的无偏估计。又 $\\mathrm{Var}(\\hat\\beta)=\\frac{\\sigma^2}{\\sum x_i^2}$；在题给的“同方差、无自相关、外生（$E(\\varepsilon_i)=0$）”条件下，由 Gauss-Markov 定理知 $\\hat\\beta$ 是 $\\beta$ 的 BLUE。","src":"中国科学技术大学-432 统计学-2016 年"},
    "jj11": {"q":"为研究旅游购物金额 $Y$（美元）与性别 $D$ 的关系，同时纳入月收入 $X$ 及交互项 $X:D$，回归结果（$D=1$ 女、$D=0$ 男，$\\alpha=0.05$，各系数均显著）：Intercept=$57.61$，$X$=$0.0118$，$D$=$31.87$，$X:D$=$-0.0088$。(1) 解释 $D$ 的回归系数；(2) 解释 $X:D$ 的回归系数。","a":"模型 $\\hat Y=57.61+0.0118X+31.87D-0.0088(X\\cdot D)$。\n男（$D=0$）：$\\hat Y=57.61+0.0118X$；女（$D=1$）：$\\hat Y=89.48+0.0030X$。\n(1) $D$ 的系数 $31.87$：女性比男性的基础购物支出（截距）高 $31.87$ 美元；$|t|=8.32>t_{0.025}$，显著，说明性别在截距上有显著差异。\n(2) $X:D$ 的系数 $-0.0088$：收入的边际影响在女性中比男性低 $0.0088$——每增加 1 美元收入，男性购物增加 $0.0118$，女性仅增加 $0.0118-0.0088=0.0030$；$|t|=6.69>t_{0.025}$，显著，说明组间斜率有系统差异（交互效应存在）。","src":"上海交通大学-432 统计学-2020 年"},
    "jj17": [{"q":"CEO 年薪模型 $y=\\beta_0+\\beta_1x_1+\\beta_2x_2+\\beta_3x_3+\\beta_4x_4+\\beta_5x_5+\\varepsilon$。要检验“年薪只与报表收益 $x_1$ 和市场表现 $x_2$ 线性相关”，写出零假设、受约束模型与检验统计量。","a":"$H_0:\\beta_3=\\beta_4=\\beta_5=0$，$H_1$：至少一个不为 $0$；受约束模型 $y=\\beta_0+\\beta_1x_1+\\beta_2x_2+\\varepsilon$。\n$F=\\frac{(RSS_r-RSS_u)/3}{RSS_u/(n-6)}\\sim F(3,n-6)$（无截距时分子自由度仍为约束个数 $3$，分母 $n-6$）。\n给定 $\\alpha$，$F>F_{1-\\alpha}(3,n-6)$ 时拒绝 $H_0$，即认为年薪还受其他变量影响。","src":"2017 北京大学光华 431 统计真题","subOf":{"id":"st-2017-4","item":"整题（2017 年 四、(20分)：变量 为 CEO 年薪，变量 为公司上一年年报收益，…）"}}],
    "jj16": [{"q":"线性模型 $Y=X\\beta+\\varepsilon=(X_1,X_2)\\binom{\\beta_1}{\\beta_2}+\\varepsilon$，$E(\\varepsilon\\mid X)=0$、$\\operatorname{Var}(\\varepsilon\\mid X)=V(X)$ 正定。求分块后 $\\beta_2$ 的最小二乘估计 $\\hat\\beta_2$。","a":"记 $M_1=I-X_1(X_1'X_1)^{-1}X_1'$ 为“剔除 $X_1$ 后”的残差投影。对 $Y$ 与 $X_2$ 分别关于 $X_1$ 回归取残差，得 $M_1Y$、$M_1X_2$。\nFWL 定理：$\\hat\\beta_2=(X_2'M_1X_2)^{-1}X_2'M_1Y$，与把 $M_1Y$ 对 $M_1X_2$ 做无截距回归相同。\n直观：$\\hat\\beta_2$ 只用 $X_2$ 中与 $X_1$ 正交的信息；$\\hat\\beta_1$ 再由 $\\hat\\beta_1=(X_1'X_1)^{-1}X_1'(Y-X_2\\hat\\beta_2)$ 回代。","src":"2023 北京大学光华 431 统计真题","subOf":{"id":"st-2023-2","item":"整题（2023 年 四：设有线性模型 ，其中 列满秩， ， 正定． (1) …）"}}],
    "jj03": [{"q":"10 位分析师接受培训前后的预测误差（美元）配对数据为：前 2.5,3.0,1.8,2.0,2.3,1.5,2.2,2.8,1.7,2.6；后 2.0,2.7,1.5,1.6,2.1,1.2,2.0,2.4,1.3,2.2。取 $\\alpha=0.05$，检验培训是否显著影响预测误差。","a":"配对设计，令 $d_i=$ 前 $-$ 后，$d=(0.5,0.3,0.3,0.4,0.2,0.3,0.2,0.4,0.4,0.4)$，$\\bar d=0.34$，$s_d\\approx0.0966$。\n$t=\\frac{\\bar d}{s_d/\\sqrt{10}}=\\frac{0.34}{0.0306}\\approx11.1$，自由度 $9$，临界值 $t_{0.975}(9)=2.262$。\n$|t|>2.262$，拒绝 $H_0:\\mu_d=0$，培训显著降低了预测误差。","src":"2024 北京大学光华 431 统计真题","subOf":{"id":"st-2024-1","item":"整题（2024 年 一：研究培训对金融分析师预测精度的影响：10 位分析师培…）"}}],
    "est31": [{"q":"$X_1,\\dots,X_n$ i.i.d. $\\sim U(a,b)$，$a,b$ 未知，先验为 $D=\\{(a,b):a\\ge0,\\ b\\le4,\\ a\\le b-2\\}$ 上的均匀分布。求 $(a,b)$ 的后验最大概率估计。","a":"均匀先验下后验密度 $\\pi(a,b\\mid x)\\propto(b-a)^{-n}$，支撑为 $a\\le x_{(1)},\\ b\\ge x_{(n)},\\ a\\ge0,\\ b\\le4,\\ b-a\\ge2$。\n最大化 $ (b-a)^{-n}$ 等价于最小化区间长度 $b-a$：若 $x_{(n)}-x_{(1)}\\ge2$，取 $(\\hat a,\\hat b)=(x_{(1)},x_{(n)})$；否则取长度 $2$ 的区间并尽量右移，$\\hat a=\\min(x_{(1)},2)$、$\\hat b=\\max(\\hat a+2,x_{(n)})$（受 $b\\le4$ 约束）。","src":"2024 北京大学数院 431 统计真题","subOf":{"id":"st-2024-19","item":"整题（2024 年 六：设 独立同分布于 ，其中 未知， 。 (1)（5 分…）"}}],
    "sm12": [{"q":"设两正态总体样本分别为 $\\varepsilon_1,\\dots,\\varepsilon_m$ 与 $\\theta_1,\\dots,\\theta_n$，方差相等。问统计量 $\\frac{\\sum(\\varepsilon_i-\\bar\\varepsilon)^{2}}{\\sum(\\varepsilon_i-\\bar\\varepsilon)^{2}+\\sum(\\theta_j-\\bar\\theta)^{2}}$ 服从什么分布？","a":"记 $A=\\sum(\\varepsilon_i-\\bar\\varepsilon)^{2}$，$B=\\sum(\\theta_j-\\bar\\theta)^{2}$。等方差下 $\\frac{A}{\\sigma^{2}}\\sim\\chi^{2}(m-1)$、$\\frac{B}{\\sigma^{2}}\\sim\\chi^{2}(n-1)$ 且独立。\n于是 $F=\\frac{A/(m-1)}{B/(n-1)}\\sim F(m-1,n-1)$，而所给统计量 $R=\\frac{A}{A+B}=\\frac{F}{F+\\frac{n-1}{m-1}}$。\n特别当 $m=n$ 时 $R=\\frac{F}{F+1}\\sim Beta\\big(\\frac{m-1}{2},\\frac{m-1}{2}\\big)$。","src":"2016 北京大学光华 431 统计真题"}],
    "nc18": [{"q":"沪深 300 指数日收益率：2020 年 $n=244$、均值 $26.5\\%$、标准差 $22.3\\%$、偏度 $-0.84$；2023 年 $n=242$、均值 $-11.2\\%$、标准差 $10.1\\%$、偏度 $0.34$。(1) 说明两年分布差异；(2) 求合并均值与标准差。","a":"(1) 2020 年均值高、波动大约两倍，偏度 $-0.84<0$ 为左偏（左尾长、大跌更多）；2023 年均值为负、波动小，偏度 $0.34>0$ 为右偏。\n(2) 合并均值 $\\bar x=\\frac{244(26.5)+242(-11.2)}{486}\\approx7.73\\%$。\n合并方差用总平方和：$SS=(n_1-1)s_1^{2}+(n_2-1)s_2^{2}+n_1(\\bar x_1-\\bar x)^{2}+n_2(\\bar x_2-\\bar x)^{2}\\approx3.18\\times10^{5}$，$s=\\sqrt{SS/485}\\approx25.6\\%$。\n合并后波动被两年均值差放大，标准差高于任一年。","src":"2025 北京大学光华 431 统计真题","subOf":{"id":"st-2025-17","item":"整题（2025 年 六：根据沪深300 指数在 2020 年和 2023 年…）"}}],
    "ll13": [{"q":"设 $R_1,\\dots,R_n$ 是 i.i.d. 收益率，$ER_1=\\mu$，$\\operatorname{Var}(R_1)=\\sigma^{2}<\\infty$，$1+R_t>0$。(1) 在什么条件下 $\\big(\\prod_{t=1}^{n}(1+R_t)\\big)^{1/n}$ 几乎必然收敛？(2) 收敛时比较极限与 $\\mu$ 的大小。","a":"(1) 取对数：$\\frac1n\\sum\\ln(1+R_t)$。因 $1+R_t>0$ 且 $E|\\ln(1+R_1)|<\\infty$（由二阶矩有限保证），由辛钦大数定律它 a.s. 收敛到 $E\\ln(1+R_1)$。\n再由 $e^{x}$ 连续，$\\big(\\prod(1+R_t)\\big)^{1/n}\\to\\exp\\{E\\ln(1+R_1)\\}$ a.s.。\n(2) 由 Jensen 不等式 $E\\ln(1+R_1)\\le\\ln(1+ER_1)=\\ln(1+\\mu)$，故极限 $\\le 1+\\mu$——波动带来“波动拖累”。","src":"2022 北京大学数院 431 统计真题","subOf":{"id":"st-2022-29","item":"整题（2022 年 八：设 是 i.i.d. 随机变量（收益率）， ， ，且…）"}}],
    "xr04-2": [{"q":"设 $X$ 的密度为 $f(x;\\lambda)=\\lambda m(\\lambda x)^{m-1}e^{-(\\lambda x)^{m}}$，$x>0$，$m>0$ 已知。求 $H_0:\\lambda=\\lambda_0$ 对 $H_1:\\lambda>\\lambda_0$ 的一致最优势检验，并指出统计量的分布。","a":"令 $Y=X^{m}$，则 $f_Y(y)=\\lambda^{m}e^{-\\lambda^{m}y}$，即 $Y\\sim Exp(\\lambda^{m})$，$\\theta=\\lambda^{m}$ 越大分布越随机大。\n这是单参数指数族且 $T=\\sum Y_i=\\sum X_i^{m}$ 关于 $\\theta$ 单调增，故由 Karlin–Rubin，UMP 检验拒绝域为 $T$ 大：$\\{\\sum X_i^{m}>c\\}$。\n在 $H_0$ 下 $2\\lambda_0^{m}\\sum X_i^{m}\\sim\\chi^{2}(2n)$，取 $c=\\chi^{2}_{1-\\alpha}(2n)/(2\\lambda_0^{m})$。","src":"2023 北京大学数院 431 统计真题","subOf":{"id":"st-2023-15","item":"整题（2023 年 八：设随机变量 的分布是 f(x;\\lambda)=\\l…）"}}],
    "xr04": [{"q":"叙述并证明 Neyman–Pearson 基本引理（简单原假设对简单备择假设的最优势检验）。","a":"设样本密度在 $H_0$ 下为 $f_0$、$H_1$ 下为 $f_1$。引理：对给定水平 $\\alpha$，拒绝域 $W=\\{f_1/f_0>c\\}$（离散时边界随机化）是水平 $\\alpha$ 的最优势检验。\n证明：设 $\\varphi^{*}$ 为任一水平 $\\alpha$ 的检验，$\\varphi$ 为上述检验，取 $c$ 使 $E_0\\varphi=\\alpha$。在 $W$ 上 $\\varphi-\\varphi^{*}\\ge0$ 且 $f_1-cf_0>0$，在 $W^{c}$ 上 $\\varphi-\\varphi^{*}\\le0$ 且 $f_1-cf_0\\le0$，故 $(\\varphi-\\varphi^{*})(f_1-cf_0)\\ge0$ 处处成立。\n积分得 $\\int(\\varphi-\\varphi^{*})f_1\\ge c\\int(\\varphi-\\varphi^{*})f_0=c(\\alpha-\\alpha)\\ge0$，即 $\\varphi$ 的功效不小于任何水平 $\\alpha$ 检验。","src":"2016 北京大学数院 431 统计真题","subOf":{"id":"st-2016-11","item":"整题（2016 年 七：（14 分）叙述并证明 Neyman-Pearson…）"}}],
    "est36": [{"q":"设 $X_1,\\dots,X_n$ 来自 $B(1,p)$。用 Rao–Blackwell 定理求 $p(1-p)$ 的改进无偏估计，并说明它是否为 UMVUE。","a":"$T=\\sum X_i$ 充分完备。粗糙无偏估计 $U=I[X_1=1,X_2=0]$，$EU=p(1-p)$。\nRao–Blackwell：$U^{*}=E(U\\mid T=t)=P(X_1=1,X_2=0\\mid T=t)=\\frac{\\binom{n-2}{t-1}}{\\binom{n}{t}}=\\frac{t(n-t)}{n(n-1)}$。\n$U^{*}$ 无偏且方差不超过 $U$；因 $T$ 完备，由 Lehmann–Scheffé 它还是 UMVUE。","src":"2016 北京大学数院 431 统计真题"}],
    "nc24": [{"q":"设 $Z_1,\\dots,Z_n$ iid 密度 $g$，$\\hat\\mu=\\frac1n\\sum\\frac{f(Z_i)}{g(Z_i)}$ 估计 $\\mu=\\int f$。证明 $\\hat\\mu\\to\\mu$ a.s.；并求 $\\operatorname{Var}(\\hat\\mu)=1$ 时 $\\hat\\mu$ 的渐近分布与所需 $n$。","a":"令 $W_i=f(Z_i)/g(Z_i)$，则 $EW_i=\\int\\frac{f}{g}g=\\mu$，由强大数定律 $\\hat\\mu=\\bar W\\to\\mu$ a.s.。\n$\\operatorname{Var}(\\hat\\mu)=\\frac1n\\operatorname{Var}(W)$；若 $\\operatorname{Var}(W)=1$，CLT 给 $\\sqrt n(\\hat\\mu-\\mu)\\Rightarrow N(0,1)$。\n要使 $|\\hat\\mu-\\mu|\\le\\varepsilon$ 约 $95\\%$ 把握，需 $1.96/\\sqrt n\\le\\varepsilon$，即 $n\\ge(1.96/\\varepsilon)^{2}$。","src":"2024 北京大学数院 431 统计真题"}],
    "nc23": [{"q":"设 $U_1,\\dots,U_n$ iid $U(0,1)$，用 $\\hat\\theta=\\frac1n\\sum_{i=1}^{n}f(U_i)$ 估计 $\\theta=\\int_0^1 f(x)dx$。证明 $\\hat\\theta$ 无偏、强相合，并构造 $\\theta$ 的 $95\\%$ 近似置信区间。","a":"无偏：$E\\hat\\theta=\\frac1n\\sum Ef(U_i)=\\int_0^1 f(x)dx=\\theta$。\n强相合：$f(U_i)$ iid 且期望存在，由辛钦大数定律 $\\hat\\theta\\to E f(U)=\\theta$ a.s.。\n区间：$\\operatorname{Var}(\\hat\\theta)=\\frac1n\\operatorname{Var}(f(U))$，用样本方差 $s_f^{2}$ 估计，CLT 给 $\\hat\\theta\\pm1.96\\frac{s_f}{\\sqrt n}$。","src":"2020 北京大学数院 431 统计真题"}],
    "est34": [{"q":"Logistic 回归中 $\\operatorname{logist}(p)=\\ln\\frac{p}{1-p}=x'\\beta$。写出对数似然；并说明当 $x=1$ 时对数似然为何是凹函数、MLE 有何意义。","a":"$\\ell(\\beta)=\\sum_i[y_ix_i'\\beta-\\ln(1+e^{x_i'\\beta})]$，得分 $X'(y-p)$。\n$x=1$ 时 $\\ell(\\beta)=\\sum y_i\\beta-n\\ln(1+e^{\\beta})$，$\\ell''(\\beta)=-n\\frac{e^{\\beta}}{(1+e^{\\beta})^{2}}<0$，严格凹，MLE 唯一。\nMLE 满足 $\\frac{e^{\\hat\\beta}}{1+e^{\\hat\\beta}}=\\bar y$，即拟合概率等于样本频率——把线性预测变成概率的“校准”。","src":"2022 北京大学数院 431 统计真题"}],
    "est33": [{"q":"线性模型 $Y_{ij}=\\alpha_i+\\beta x_{ij}+e_{ij}$，$i=1,\\dots,m$，$j=1,\\dots,n$，$Ee_{ij}=0$、$\\operatorname{Var}(e_{ij})=\\sigma^{2}$，求 $(\\alpha_1,\\dots,\\alpha_m,\\beta)$ 的 LSE。","a":"把 $\\alpha_i$ 视为参数，设计阵含 $m$ 个个体虚拟变量加 $x$。正规方程给出组内变换：\n$\\hat\\beta=\\frac{\\sum_i\\sum_j(x_{ij}-\\bar x_i)(y_{ij}-\\bar y_i)}{\\sum_i\\sum_j(x_{ij}-\\bar x_i)^{2}}$，$\\hat\\alpha_i=\\bar y_i-\\hat\\beta\\bar x_i$。\n直观：$\\beta$ 只用个体内部的时间变化识别，个体固定差异被 $\\alpha_i$ 吸收。","src":"2023 北京大学数院 431 统计真题","subOf":{"id":"st-2023-16","item":"整题（2023 年 九：有线性模型 Y_{ij}=\\alpha_i+\\bet…）"}}],
    "nc22": [{"q":"每吨大米销售成功利润 $6$ 元，失败损失 $a$ 元；只有一个顾客时需求 $X_1\\sim U(0,1)$，应进货几吨？若有两个独立同分布顾客，求总需求的分布。","a":"报童模型：临界分位数 $F(y^{*})=\\frac{6}{6+a}$，$X_1\\sim U(0,1)$ 故 $y^{*}=\\frac{6}{6+a}$。\n两个顾客 $X_1,X_2$ iid $U(0,1)$：$F_{X_1+X_2}(t)=\\frac{t^{2}}{2}$（$0\\le t\\le1$），$=1-\\frac{(2-t)^{2}}{2}$（$1<t\\le2$），密度为三角分布 $\\min(t,2-t)$。\n联合密度 $f(x_1,x_2)=1$（$0<x_1,x_2<1$，独立）。","src":"2017 北京大学数院 431 统计真题"}],
    "mv12": [{"q":"债券评级在 A、B、D 三状态间转移，转移矩阵 $P=\\begin{pmatrix}0.8&0.1&0.1\\\\0.9&0.05&0.05\\\\0&0&1\\end{pmatrix}$。已知第 1、2 次评级为 A、第 4、5 次为 B，求第 3 次评级的分布；又 $T$ 为首达 D 的时刻，求 $E(T\\mid$ 第一次为 $B)$。","a":"第 3 次分布夹在已知的第 2 次 A 与第 4 次 B 之间，用桥式条件：$P(X_3=j\\mid X_2=A,X_4=B)\\propto p_{Aj}p_{jB}$。\n$p_{A\\cdot}=(0.8,0.1,0.1)$，$p_{\\cdot B}=(0.1,0.05,0)$，乘积 $(0.08,0.005,0)$，归一化得 $(0.941,0.059,0)$。\n首达：从 B 出发解 $h_i=1+\\sum_{k\\ne D}p_{ik}h_k$：$h_A=1+0.8h_A+0.1h_B$、$h_B=1+0.9h_A+0.05h_B$，解得 $h_A=10.5$、$h_B=11$（$h_D=0$）。","src":"2017 北京大学数院 431 统计真题","subOf":{"id":"st-2017-10","item":"整题（2017 年 五：表示债券评级从 转到 的概率，已知 \\begin{p…）"}}],
    "pb01-2": {"q":"$A,B,C$ 都是事件，下列关于事件运算的表达式，正确的是（  ）\\\\\nA. $(A-B)-C=A-(B-C)$　B. 若 $AC=\\varnothing,\\ B\\subset A$，则 $BC=\\varnothing$\\\\\nC. $(A\\cup B)-B=A$　D. $(A-B)+B=A$","a":"选 B。因 $B\\subset A$ 且 $AC=\\varnothing$，故 $BC\\subset AC=\\varnothing$，即 $BC=\\varnothing$（互斥关系的传递性）。\n反例排除：C 中 $(A\\cup B)-B=A-B\\ne A$；D 中 $(A-B)+B=A\\cup B\\ne A$；A 一般不成立。","src":"2023 上海财经大学 432 统计学真题"},
    "xt04-2": {"q":"(1) 叙述充分统计量的定义；(2) 设 $X_1,\\dots,X_n$ 为来自 $f(x;\\theta)=\\theta(1-\\theta)^x\\ (x=0,1,\\dots)$ 的 i.i.d. 样本，判断 $T=\\sum_{k=1}^{n}X_k$ 是否为充分统计量。","a":"(1) 若给定 $T$ 后样本的条件分布与 $\\theta$ 无关，则 $T$ 为充分统计量。(2) 联合分布$$f(x_1,\\dots,x_n;\\theta)=\\theta^n(1-\\theta)^{\\sum x_i}=\\underbrace{\\theta^n(1-\\theta)^T}_{g(T,\\theta)}\\cdot\\underbrace{1}_{h(x)}$$由因子分解定理，$T=\\sum_{k=1}^n X_k$ 是 $\\theta$ 的充分统计量。","src":"2023 复旦大学 432 统计学真题"},
  };

  // ============ 知识点关系标签 ============
  const REL = {
  "pb13": [{ to: "pb08", tag: "前置" } ],
  "ll08": [{ to: "ll07", tag: "前置" }, { to: "ll01", tag: "应用" }, { to: "ll13", tag: "对比" }, { to: "ll04", tag: "前置" } ],
  "ll09": [ { to: "ll04", tag: "同类" }, { to: "ll05", tag: "同类" }, { to: "ll04", tag: "前置" } ],
  "sm12": [ { to: "sm07", tag: "前置" }, { to: "sm08", tag: "前置" }, { to: "test11", tag: "应用" }, { to: "test12", tag: "应用" }, { to: "test13", tag: "应用" } ],
  "sm13": [{ to: "xt01", tag: "前置" }, { to: "sm01", tag: "前置" } ],
  "sm14": [{ to: "sm01", tag: "前置" } ],
  "nc18": [{ to: "nc08", tag: "前置" } ],
  "nc19": [ { to: "nc06", tag: "前置" }, { to: "mv05", tag: "应用" } ],
  "est23": [{ to: "est06", tag: "前置" } ],
  "est24": [{ to: "est16", tag: "前置" } ],
  "reg13": [ { to: "reg03", tag: "前置" }, { to: "reg01", tag: "前置" } ],
  "reg14": [{ to: "reg04", tag: "前置" }, { to: "reg05", tag: "前置" } ],
  "pb01": [{ to: "pb02", tag: "延伸" }, { to: "pb11", tag: "同类" }, { to: "pb01-2", tag: "同类", src: "mirror" } ],
  "pb02": [{ to: "jj01", tag: "同类" }, { to: "pb01", tag: "前置" } ],
  "pb03": [{ to: "pb10", tag: "下位", note: "特例" }, { to: "pb04", tag: "同类" }, { to: "pb01", tag: "前置" } ],
  "pb04": [{ to: "pb05", tag: "延伸" }, { to: "pb06", tag: "延伸" }, { to: "pb05", tag: "同类" }, { to: "pb03", tag: "同类", src: "mirror" } ],
  "pb05": [ { to: "pb06", tag: "延伸" }, { to: "pb04", tag: "同类", src: "mirror" }, { to: "pb04", tag: "前置" } ],
  "pb06": [ { to: "pb07", tag: "延伸" }, { to: "pb07", tag: "同类" }, { to: "pb04", tag: "前置" }, { to: "pb05", tag: "前置" } ],
  "pb07": [{ to: "pb06", tag: "同类", src: "mirror" }, { to: "pb06", tag: "前置" } ],
  "pb08": [{ to: "pb05", tag: "下位", note: "特例" }, { to: "pb09", tag: "同类" }, { to: "pb01", tag: "前置" } ],
  "pb09": [{ to: "pb10", tag: "同类" }, { to: "pb08", tag: "同类", src: "mirror" }, { to: "pb01", tag: "前置" } ],
  "pb10": [{ to: "pb03", tag: "下位", note: "特例" }, { to: "pb09", tag: "同类", src: "mirror" } ],
  "pb11": [{ to: "pb01", tag: "同类", src: "mirror" }, { to: "pb01", tag: "前置" } ],
  "rv01": [{ to: "rv02", tag: "同类" } ],
  "rv02": [{ to: "rv01", tag: "前置" }, { to: "rv01", tag: "同类", src: "mirror" } ],
  "rv03": [{ to: "rv04", tag: "同类" }, { to: "rv01", tag: "前置" } ],
  "rv04": [{ to: "rv03", tag: "同类", src: "mirror" }, { to: "rv01", tag: "前置" } ],
  "rv05": [{ to: "rv06", tag: "下位", note: "特例" }, { to: "rv06", tag: "同类", note: "特例" }, { to: "rv03", tag: "前置" } ],
  "rv06": [{ to: "rv05", tag: "延伸", note: "推广" }, { to: "rv07", tag: "同类" }, { to: "rv05", tag: "同类", src: "mirror", note: "推广" }, { to: "rv03", tag: "前置" } ],
  "rv07": [{ to: "ll07", tag: "应用" }, { to: "rv08", tag: "同类" }, { to: "rv06", tag: "同类", src: "mirror" }, { to: "rv03", tag: "前置" } ],
  "rv08": [{ to: "rv18", tag: "下位", note: "特例" }, { to: "rv07", tag: "同类", src: "mirror" }, { to: "rv03", tag: "前置" } ],
  "rv09": [{ to: "rv15", tag: "应用" }, { to: "rv10", tag: "同类" }, { to: "rv04", tag: "前置" } ],
  "rv10": [{ to: "rv19", tag: "下位", note: "特例" }, { to: "rv11", tag: "同类" }, { to: "rv09", tag: "同类", src: "mirror" }, { to: "rv04", tag: "前置" } ],
  "rv11": [{ to: "rv13", tag: "下位", note: "特例" }, { to: "rv12", tag: "延伸" }, { to: "sm04", tag: "理论", note: "结论" }, { to: "rv12", tag: "同类" }, { to: "rv10", tag: "同类", src: "mirror" }, { to: "rv04", tag: "前置" } ],
  "rv12": [{ to: "rv13", tag: "同类" }, { to: "rv11", tag: "同类", src: "mirror" }, { to: "rv11", tag: "前置" } ],
  "rv13": [ { to: "rv11", tag: "前置" }, { to: "rv12", tag: "同类", src: "mirror" } ],
  "rv14": [{ to: "rv03", tag: "前置" }, { to: "rv15", tag: "同类" } ],
  "rv15": [{ to: "ys01", tag: "同类" }, { to: "rv14", tag: "同类", src: "mirror" }, { to: "nc22", tag: "同类", src: "mirror" }, { to: "rv04", tag: "前置" } ],
  "rv16": [{ to: "rv11", tag: "前置" }, { to: "rv17", tag: "同类" } ],
  "rv17": [{ to: "rv18", tag: "同类" }, { to: "rv16", tag: "同类", src: "mirror" }, { to: "rv03", tag: "前置" } ],
  "rv18": [{ to: "rv08", tag: "延伸", note: "推广" }, { to: "rv19", tag: "同类" }, { to: "rv17", tag: "同类", src: "mirror" }, { to: "rv03", tag: "前置" } ],
  "rv19": [{ to: "rv10", tag: "延伸", note: "推广" }, { to: "rv18", tag: "同类", src: "mirror" }, { to: "rv04", tag: "前置" } ],
  "rv20": [{ to: "sx02", tag: "同类" }, { to: "rv06", tag: "前置" }, { to: "rv07", tag: "前置" } ],
  "mv01": [{ to: "mv02", tag: "延伸" }, { to: "mv02", tag: "同类" } ],
  "mv02": [ { to: "mv03", tag: "延伸" }, { to: "mv03", tag: "同类" }, { to: "mv01", tag: "同类", src: "mirror" }, { to: "mv01", tag: "前置" } ],
  "mv03": [{ to: "mv04", tag: "同类" }, { to: "mv02", tag: "前置", src: "mirror" }, { to: "mv02", tag: "同类", src: "mirror" } ],
  "mv04": [{ to: "mv01", tag: "前置" }, { to: "mv03", tag: "同类", src: "mirror" } ],
  "mv05": [{ to: "mv08", tag: "同类" }, { to: "mv01", tag: "前置" }, { to: "rv11", tag: "前置" } ],
  "mv06": [{ to: "mv11", tag: "同类" }, { to: "mv01", tag: "前置" }, { to: "mv11", tag: "前置" } ],
  "mv07": [ { to: "mv01", tag: "前置" }, { to: "rv15", tag: "方法" }, { to: "xt01", tag: "同类" } ],
  "mv08": [{ to: "mv01", tag: "前置" }, { to: "mv05", tag: "同类", src: "mirror" } ],
  "mv09": [{ to: "mv01", tag: "前置" } ],
  "mv10": [{ to: "mv02", tag: "前置" }, { to: "mv03", tag: "前置" } ],
  "mv11": [{ to: "mv01", tag: "前置" }, { to: "mv06", tag: "同类", src: "mirror" } ],
  "nc01": [ { to: "nc02", tag: "延伸" }, { to: "nc03", tag: "延伸" }, { to: "nc03", tag: "同类" }, { to: "nc23", tag: "同类", src: "mirror" } ],
  "nc02": [{ to: "nc05", tag: "同类" }, { to: "nc01", tag: "前置" } ],
  "nc03": [{ to: "ll07", tag: "应用" }, { to: "nc01", tag: "同类", src: "mirror" }, { to: "nc01", tag: "前置" } ],
  "nc04": [{ to: "nc01", tag: "前置" }, { to: "nc03", tag: "前置" } ],
  "nc05": [{ to: "nc03", tag: "前置" }, { to: "nc12", tag: "同类" }, { to: "nc02", tag: "同类", src: "mirror" } ],
  "nc06": [{ to: "nc07", tag: "延伸" }, { to: "nc07", tag: "同类" }, { to: "nc02", tag: "前置" } ],
  "nc07": [{ to: "reg10", tag: "应用" }, { to: "nc10", tag: "同类" }, { to: "nc06", tag: "同类", src: "mirror" }, { to: "nc06", tag: "前置" } ],
  "nc08": [{ to: "nc13", tag: "同类" }, { to: "nc01", tag: "前置" } ],
  "nc10": [{ to: "nc07", tag: "同类", src: "mirror" }, { to: "nc06", tag: "前置" } ],
  "nc11": [{ to: "nc15", tag: "同类" }, { to: "nc01", tag: "前置" } ],
  "nc12": [{ to: "nc05", tag: "同类", src: "mirror" }, { to: "nc06", tag: "前置" } ],
  "nc13": [ { to: "nc01", tag: "前置" }, { to: "nc03", tag: "前置" }, { to: "nc08", tag: "同类", src: "mirror" } ],
  "nc14": [{ to: "nc01", tag: "前置" } ],
  "nc15": [{ to: "nc16", tag: "同类" }, { to: "nc11", tag: "同类", src: "mirror" }, { to: "xt07", tag: "同类", src: "mirror" }, { to: "nc01", tag: "前置" } ],
  "nc16": [{ to: "nc15", tag: "同类" }, { to: "xt07", tag: "同类", src: "mirror" }, { to: "nc01", tag: "前置" } ],
  "ll01": [ { to: "ll02", tag: "同类" }, { to: "ll03", tag: "同类" }, { to: "ll01-2", tag: "同类", src: "mirror" }, { to: "ll07", tag: "前置" } ],
  "ll02": [{ to: "ll01", tag: "同类" }, { to: "ll03", tag: "同类" }, { to: "ll01-2", tag: "对比", src: "mirror" } ],
  "ll03": [{ to: "ll01", tag: "同类" }, { to: "ll02", tag: "同类", src: "mirror" }, { to: "ll01-2", tag: "对比", src: "mirror" }, { to: "ll01", tag: "前置" } ],
  "ll04": [{ to: "ll05", tag: "同类" }, { to: "ll09", tag: "同类", src: "mirror" }, { to: "nc15", tag: "前置" } ],
  "ll05": [{ to: "rv06", tag: "前置" }, { to: "ll09", tag: "同类", src: "mirror" }, { to: "ll04", tag: "同类", src: "mirror" }, { to: "ll04", tag: "前置" } ],
  "ll06": [{ to: "ll07", tag: "同类" }, { to: "ll06-2", tag: "同类" }, { to: "ll01", tag: "前置" }, { to: "ll04", tag: "前置" } ],
  "ll07": [{ to: "ll06", tag: "同类", src: "mirror" }, { to: "ll07-2", tag: "同类", src: "mirror" }, { to: "nc03", tag: "前置" } ],
  "sm01": [ { to: "sm02", tag: "延伸" }, { to: "sm03", tag: "延伸" }, { to: "sm02", tag: "同类" }, { to: "rv01", tag: "前置" } ],
  "sm02": [{ to: "sm03", tag: "同类" }, { to: "sm01", tag: "同类", src: "mirror" }, { to: "sm01", tag: "前置" } ],
  "sm03": [{ to: "sm02", tag: "同类", src: "mirror" }, { to: "sm01", tag: "前置" } ],
  "sm04": [{ to: "rv11", tag: "前置" }, { to: "sm02", tag: "前置" }, { to: "sm11", tag: "同类" } ],
  "sm05": [{ to: "sm06", tag: "延伸" }, { to: "sm06", tag: "同类" }, { to: "rv11", tag: "前置" } ],
  "sm06": [ { to: "sm03", tag: "前置" }, { to: "est10", tag: "应用" }, { to: "sm07", tag: "同类" }, { to: "sm05", tag: "同类", src: "mirror" }, { to: "sm05", tag: "前置" } ],
  "sm07": [{ to: "sm05", tag: "前置" }, { to: "est09", tag: "应用" }, { to: "test07", tag: "应用" }, { to: "sm08", tag: "同类" }, { to: "sm06", tag: "同类", src: "mirror" }, { to: "rv13", tag: "前置" } ],
  "sm08": [{ to: "sm05", tag: "前置" }, { to: "reg03", tag: "应用" }, { to: "test13", tag: "应用" }, { to: "sm07", tag: "同类", src: "mirror" } ],
  "sm09": [{ to: "test06", tag: "应用" }, { to: "sm10", tag: "同类" }, { to: "rv01", tag: "前置" } ],
  "sm10": [ { to: "sm05", tag: "前置" }, { to: "sm07", tag: "前置" }, { to: "sm09", tag: "同类", src: "mirror" }, { to: "sm08", tag: "前置" } ],
  "sm11": [{ to: "nc01", tag: "前置" }, { to: "sm04", tag: "同类", src: "mirror" }, { to: "sm02", tag: "前置" } ],
  "est01": [{ to: "est02", tag: "延伸" }, { to: "est13", tag: "同类" }, { to: "sm01", tag: "前置" } ],
  "est02": [{ to: "est01", tag: "前置" } ],
  "est04": [{ to: "est01", tag: "前置" } ],
  "est05": [{ to: "est06", tag: "同类" }, { to: "est01", tag: "前置" }, { to: "sm02", tag: "前置" }, { to: "sm03", tag: "前置" } ],
  "est06": [ { to: "est05", tag: "同类" }, { to: "ys02", tag: "同类" }, { to: "est12", tag: "前置" } ],
  "est07": [ { to: "est08", tag: "延伸" }, { to: "est16", tag: "方法" }, { to: "est08", tag: "同类" }, { to: "est01", tag: "前置" }, { to: "est16", tag: "前置" } ],
  "est08": [{ to: "sm04", tag: "前置" }, { to: "est09", tag: "同类" }, { to: "est07", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" } ],
  "est09": [{ to: "sm07", tag: "前置" }, { to: "est10", tag: "同类" }, { to: "est08", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" } ],
  "est10": [{ to: "sm06", tag: "前置" }, { to: "est09", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" } ],
  "est11": [{ to: "sm03", tag: "前置" }, { to: "sm02", tag: "前置" } ],
  "est12": [{ to: "est06", tag: "延伸" }, { to: "sm01", tag: "前置" } ],
  "est13": [ { to: "est02", tag: "前置" }, { to: "est01", tag: "同类", src: "mirror" } ],
  "est14": [{ to: "est15", tag: "同类" }, { to: "xt04", tag: "同类", src: "mirror" }, { to: "sm01", tag: "前置" }, { to: "est12", tag: "前置" } ],
  "est15": [{ to: "xt04", tag: "同类" }, { to: "est14", tag: "同类", src: "mirror" }, { to: "est14", tag: "前置" } ],
  "est16": [ { to: "est07", tag: "方法" }, { to: "est08", tag: "应用" }, { to: "ts05", tag: "同类" }, { to: "sm01", tag: "前置" }, { to: "rv11", tag: "前置" } ],
  "est17": [{ to: "est08", tag: "延伸", note: "推广" }, { to: "est18", tag: "同类" }, { to: "sm04", tag: "前置" }, { to: "est07", tag: "前置" } ],
  "est18": [{ to: "sm07", tag: "前置" }, { to: "est19", tag: "同类" }, { to: "est17", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" } ],
  "est19": [{ to: "sm08", tag: "前置" }, { to: "est18", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" } ],
  "est20": [{ to: "est21", tag: "延伸" }, { to: "est21", tag: "同类" }, { to: "est12", tag: "前置" } ],
  "est21": [{ to: "est20", tag: "同类", src: "mirror" }, { to: "est20", tag: "前置" } ],
  "test01": [{ to: "test02", tag: "延伸" }, { to: "test02", tag: "同类" } ],
  "test02": [{ to: "test01", tag: "同类", src: "mirror" }, { to: "test01", tag: "前置" } ],
  "test03": [{ to: "test04", tag: "同类" }, { to: "test01", tag: "前置" }, { to: "test02", tag: "前置" } ],
  "test04": [{ to: "test03", tag: "同类", src: "mirror" }, { to: "test03", tag: "前置" } ],
  "test05": [{ to: "test06", tag: "同类" }, { to: "test02", tag: "前置" }, { to: "test04", tag: "前置" } ],
  "test06": [{ to: "test07", tag: "同类" }, { to: "sm04", tag: "前置" }, { to: "test05", tag: "同类", src: "mirror" }, { to: "test10", tag: "前置" } ],
  "test07": [{ to: "test06", tag: "同类" }, { to: "sm07", tag: "前置" }, { to: "test08", tag: "同类" }, { to: "test10", tag: "前置" } ],
  "test08": [{ to: "sm06", tag: "前置" }, { to: "test07", tag: "同类", src: "mirror" }, { to: "test10", tag: "前置" } ],
  "test09": [{ to: "test10", tag: "同类" }, { to: "test04", tag: "前置" }, { to: "test05", tag: "前置" } ],
  "test10": [{ to: "test09", tag: "同类", src: "mirror" }, { to: "test02", tag: "前置" }, { to: "test04", tag: "前置" } ],
  "test11": [{ to: "test12", tag: "同类" }, { to: "test07", tag: "前置" } ],
  "test12": [ { to: "test11", tag: "同类" }, { to: "test07", tag: "前置" }, { to: "test13", tag: "同类" }, { to: "xt13", tag: "同类", src: "mirror" } ],
  "test13": [{ to: "sm08", tag: "前置" }, { to: "test12", tag: "同类", src: "mirror" }, { to: "test10", tag: "前置" } ],
  "test14": [{ to: "sm05", tag: "前置" }, { to: "xt14", tag: "同类" }, { to: "xt15", tag: "同类", src: "mirror" }, { to: "xt15-2", tag: "同类", src: "mirror" }, { to: "test10", tag: "前置" }, { to: "xt16", tag: "同类" } ],
  "test15": [{ to: "test16", tag: "同类" }, { to: "test03", tag: "前置" }, { to: "test10", tag: "前置" } ],
  "test16": [{ to: "test15", tag: "同类", src: "mirror" }, { to: "sm01", tag: "前置" } ],
  "reg01": [ { to: "reg02", tag: "延伸" }, { to: "reg03", tag: "延伸" }, { to: "reg02", tag: "同类" }, { to: "test01", tag: "前置" } ],
  "reg02": [ { to: "reg03", tag: "延伸" }, { to: "reg03", tag: "同类" }, { to: "reg01", tag: "同类", src: "mirror" }, { to: "reg01", tag: "前置" } ],
  "reg03": [ { to: "sm08", tag: "前置" }, { to: "reg02", tag: "同类", src: "mirror" }, { to: "reg02", tag: "前置" } ],
  "reg04": [{ to: "reg05", tag: "延伸" }, { to: "reg07", tag: "延伸" }, { to: "reg05", tag: "同类" }, { to: "sm01", tag: "前置" } ],
  "reg05": [{ to: "reg07", tag: "延伸" }, { to: "reg04", tag: "同类", src: "mirror" }, { to: "reg04", tag: "前置" } ],
  "reg06": [{ to: "reg07", tag: "同类" }, { to: "jj14", tag: "同类" }, { to: "reg02", tag: "前置" }, { to: "reg05", tag: "前置" } ],
  "reg07": [ { to: "sm07", tag: "前置" }, { to: "reg08", tag: "同类" }, { to: "reg06", tag: "同类", src: "mirror" }, { to: "reg04", tag: "前置" }, { to: "reg05", tag: "前置" } ],
  "reg08": [{ to: "reg09", tag: "同类" }, { to: "reg07", tag: "同类", src: "mirror" }, { to: "reg03", tag: "前置" }, { to: "reg05", tag: "前置" } ],
  "reg09": [{ to: "reg05", tag: "前置" }, { to: "reg10", tag: "同类" }, { to: "reg08", tag: "同类", src: "mirror" }, { to: "sm07", tag: "前置" } ],
  "reg10": [{ to: "reg09", tag: "同类", src: "mirror" }, { to: "sx01", tag: "同类", src: "mirror" }, { to: "nc07", tag: "前置" } ],
  "sx01": [ { to: "reg10", tag: "同类" }, { to: "nc07", tag: "前置" } ],
  "sx02": [{ to: "rv20", tag: "同类", src: "mirror" }, { to: "rv04", tag: "前置" } ],
  "sx03": [{ to: "sx03-2", tag: "同类" } ],
  "sx04": [{ to: "pb07", tag: "前置" } ],
  "sy01": [{ to: "rv07", tag: "前置" }, { to: "ll04", tag: "前置" } ],
  "sy02": [{ to: "ll05", tag: "前置" }, { to: "test06", tag: "应用" } ],
  "sy03": [{ to: "reg05", tag: "前置" } ],
  "sy04": [{ to: "sm01", tag: "前置" } ],
  "sy05": [{ to: "rv07", tag: "前置" } ],
  "sy06": [{ to: "rv07", tag: "前置" } ],
  "sy07": [{ to: "est08", tag: "前置" } ],
  "ts01": [ { to: "pb02", tag: "方法" }, { to: "pb06", tag: "方法" }, { to: "rv01", tag: "方法" }, { to: "pb01", tag: "前置" }, { to: "pb04", tag: "前置" }, { to: "pb08", tag: "前置" } ],
  "ts02": [ { to: "nc01", tag: "方法" }, { to: "nc04", tag: "方法" }, { to: "nc06", tag: "方法" }, { to: "nc01", tag: "前置" }, { to: "nc03", tag: "前置" }, { to: "nc06", tag: "前置" } ],
  "ts03": [ { to: "est05", tag: "方法" }, { to: "est06", tag: "方法" }, { to: "est12", tag: "前置" } ],
  "ts04": [ { to: "test01", tag: "方法" }, { to: "test06", tag: "方法" }, { to: "test07", tag: "方法" }, { to: "test01", tag: "前置" }, { to: "test10", tag: "前置" } ],
  "ts05": [ { to: "est07", tag: "方法" }, { to: "est16", tag: "方法" }, { to: "est08", tag: "应用" }, { to: "ys03", tag: "同类" }, { to: "est16", tag: "同类", src: "mirror" }, { to: "est16", tag: "前置" }, { to: "est07", tag: "前置" } ],
  "ts06": [ { to: "reg01", tag: "方法" }, { to: "reg03", tag: "方法" }, { to: "reg05", tag: "方法" }, { to: "reg01", tag: "前置" }, { to: "reg05", tag: "前置" } ],
  "ts07": [ { to: "rv06", tag: "方法" }, { to: "rv07", tag: "方法" }, { to: "rv10", tag: "方法" }, { to: "rv12", tag: "方法" }, { to: "rv03", tag: "前置" }, { to: "rv04", tag: "前置" } ],
  "ts08": [ { to: "mv02", tag: "方法" }, { to: "mv03", tag: "方法" }, { to: "mv04", tag: "方法" }, { to: "mv01", tag: "前置" }, { to: "mv02", tag: "前置" }, { to: "mv03", tag: "前置" }, { to: "mv04", tag: "前置" } ],
  "ts09": [ { to: "ll01", tag: "方法" }, { to: "ll04", tag: "方法" }, { to: "ll05", tag: "方法" }, { to: "ll07", tag: "前置" }, { to: "ll04", tag: "前置" } ],
  "xr01": [{ to: "rv10", tag: "前置" } ],
  "xr02": [{ to: "est12", tag: "前置" }, { to: "xr02-2", tag: "同类", src: "mirror" }, { to: "test10", tag: "前置" } ],
  "xr03": [ { to: "est08", tag: "方法" }, { to: "est09", tag: "方法" }, { to: "est10", tag: "方法" }, { to: "test06", tag: "方法" }, { to: "test07", tag: "方法" }, { to: "test13", tag: "方法" }, { to: "xr03-2", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" }, { to: "test01", tag: "前置" } ],
  "xt01": [{ to: "mv07", tag: "方法" }, { to: "xt02", tag: "同类" }, { to: "mv07", tag: "同类", src: "mirror" }, { to: "mv01", tag: "前置" } ],
  "xt02": [{ to: "mv07", tag: "方法" }, { to: "xt01", tag: "同类" }, { to: "xt01", tag: "前置" }, { to: "sx02", tag: "前置" } ],
  "xt04": [ { to: "est14", tag: "同类" }, { to: "est15", tag: "方法" }, { to: "xt05", tag: "延伸" }, { to: "xt05", tag: "同类" }, { to: "est15", tag: "同类", src: "mirror" }, { to: "xt04-2", tag: "同类", src: "mirror" }, { to: "est14", tag: "前置" }, { to: "est15", tag: "前置" } ],
  "xt05": [{ to: "xt06", tag: "延伸" }, { to: "xt04", tag: "前置", src: "mirror" }, { to: "xt04", tag: "同类", src: "mirror" } ],
  "xt06": [{ to: "xt05", tag: "前置" } ],
  "xt07": [ { to: "nc15", tag: "同类" }, { to: "nc16", tag: "同类" }, { to: "ll04", tag: "应用" }, { to: "nc15", tag: "前置" }, { to: "nc16", tag: "前置" } ],
  "xt08": [{ to: "rv07", tag: "前置" }, { to: "xt08-2", tag: "同类", src: "mirror" } ],
  "xt10": [{ to: "reg05", tag: "延伸", note: "推广" }, { to: "jj06", tag: "同类" }, { to: "reg05", tag: "前置" } ],
  "xt11": [{ to: "xt12", tag: "同类" }, { to: "xt10", tag: "前置" } ],
  "xt12": [{ to: "reg07", tag: "应用" }, { to: "jj08", tag: "同类" }, { to: "xt11", tag: "同类", src: "mirror" }, { to: "xt10", tag: "前置" }, { to: "jj08", tag: "前置" } ],
  "xt13": [{ to: "test12", tag: "同类" }, { to: "test18", tag: "同类", src: "mirror" }, { to: "test01", tag: "前置" } ],
  "xt14": [ { to: "test14", tag: "同类" }, { to: "sy04", tag: "前置" }, { to: "sm09", tag: "应用" } ],
  "xt15": [{ to: "test14", tag: "同类" }, { to: "sm05", tag: "前置" }, { to: "xt15-2", tag: "同类", src: "mirror" }, { to: "test14", tag: "前置" }, { to: "xt16", tag: "同类" } ],
  "xt16": [{ to: "xt15", tag: "同类" }, { to: "test14", tag: "同类" }],
  "ys01": [{ to: "rv15", tag: "方法" }, { to: "mv06", tag: "方法" }, { to: "jj02", tag: "方法" }, { to: "rv15", tag: "同类", src: "mirror" }, { to: "ys01-2", tag: "同类", src: "mirror" }, { to: "rv14", tag: "前置" }, { to: "rv15", tag: "前置" } ],
  "ys02": [{ to: "est05", tag: "方法" }, { to: "est06", tag: "方法" }, { to: "est12", tag: "前置" }, { to: "est06", tag: "同类", src: "mirror" }, { to: "ys02-2", tag: "同类", src: "mirror" }, { to: "est05", tag: "前置" }, { to: "est06", tag: "前置" } ],
  "ys03": [ { to: "est08", tag: "方法" }, { to: "est09", tag: "方法" }, { to: "est10", tag: "方法" }, { to: "est16", tag: "方法" }, { to: "ts05", tag: "同类", src: "mirror" }, { to: "est07", tag: "前置" }, { to: "sm07", tag: "前置" }, { to: "sm08", tag: "前置" } ],
  "ys04": [ { to: "test06", tag: "方法" }, { to: "test07", tag: "方法" }, { to: "test08", tag: "方法" }, { to: "test12", tag: "方法" }, { to: "test05", tag: "前置" }, { to: "test10", tag: "前置" } ],
  "ys05": [ { to: "reg05", tag: "方法" }, { to: "reg07", tag: "方法" }, { to: "reg08", tag: "方法" }, { to: "xt12", tag: "方法" }, { to: "reg05", tag: "前置" }, { to: "reg06", tag: "前置" }, { to: "reg07", tag: "前置" } ],
  "jj01": [{ to: "pb02", tag: "同类" }, { to: "pb01", tag: "前置" } ],
  "jj02": [{ to: "mv06", tag: "方法" }, { to: "mv01", tag: "前置" }, { to: "jj02-2", tag: "同类", src: "mirror" } ],
  "jj03": [{ to: "est09", tag: "前置" } ],
  "jj06": [{ to: "reg05", tag: "前置" }, { to: "reg04", tag: "前置" }, { to: "xt10", tag: "同类", src: "mirror" } ],
  "jj08": [{ to: "xt12", tag: "同类" }, { to: "reg05", tag: "前置" }, { to: "jj09", tag: "同类" }, { to: "jj08-2", tag: "同类", src: "mirror" } ],
  "jj09": [{ to: "reg04", tag: "前置" }, { to: "jj08", tag: "同类", src: "mirror" }, { to: "reg05", tag: "前置" } ],
  "jj10": [{ to: "reg04", tag: "前置" }, { to: "jj11", tag: "同类" } ],
  "jj11": [{ to: "reg05", tag: "前置" }, { to: "jj12", tag: "同类" }, { to: "jj10", tag: "同类", src: "mirror" } ],
  "jj12": [{ to: "jj11", tag: "同类", src: "mirror" }, { to: "jj12-2", tag: "同类", src: "mirror" }, { to: "reg04", tag: "前置" } ],
  "sx03-2": [{ to: "sx03", tag: "同类" }, { to: "est21", tag: "前置" } ],
  "xt04-2": [ { to: "xt04", tag: "同类" }, { to: "xt05", tag: "延伸" }, { to: "xt04", tag: "前置" } ],
  "ll07-2": [ { to: "ll07", tag: "同类" }, { to: "ll01", tag: "应用" }, { to: "ll07", tag: "前置" } ],
  "ll01-2": [ { to: "ll01", tag: "同类" }, { to: "ll02", tag: "对比" }, { to: "ll03", tag: "对比" }, { to: "ll01", tag: "前置" }, { to: "ll02", tag: "前置" }, { to: "ll03", tag: "前置" } ],
  "xr03-2": [{ to: "xr03", tag: "同类" }, { to: "test07", tag: "方法" }, { to: "xr03", tag: "前置" } ],
  "ys01-2": [ { to: "ys01", tag: "同类" }, { to: "jj02", tag: "方法" }, { to: "mv06", tag: "方法" }, { to: "jj02-2", tag: "同类", src: "mirror" }, { to: "mv01", tag: "前置" } ],
  "pb01-2": [ { to: "pb01", tag: "同类" }, { to: "pb02", tag: "延伸" }, { to: "pb01", tag: "前置" } ],
  "xr02-2": [{ to: "xr02", tag: "同类" }, { to: "est06", tag: "前置" }, { to: "xr02", tag: "前置" } ],
  "xt08-2": [{ to: "xt08", tag: "同类" }, { to: "xr01", tag: "前置" }, { to: "xt08", tag: "前置" } ],
  "xt15-2": [{ to: "xt15", tag: "同类" }, { to: "test14", tag: "同类" }, { to: "xt15", tag: "前置" } ],
  "jj02-2": [ { to: "jj02", tag: "同类" }, { to: "ys01-2", tag: "同类" }, { to: "mv06", tag: "方法" }, { to: "jj02", tag: "前置" } ],
  "jj12-2": [{ to: "jj12", tag: "同类" }, { to: "jj12", tag: "前置" } ],
  "jj08-2": [{ to: "jj08", tag: "同类" }, { to: "jj08", tag: "前置" } ],
  "ys02-2": [{ to: "ys02", tag: "同类" }, { to: "est05", tag: "方法" }, { to: "est06", tag: "前置" } ],
  "test18": [ { to: "test03", tag: "理论", note: "两类错误" }, { to: "xt13", tag: "同类", note: "非参数" }, { to: "nc07", tag: "理论", note: "复相关" } ],
  "est36": [ { to: "xt06", tag: "理论", note: "UMVUE" }, { to: "est14", tag: "理论", note: "充分统计量" }, { to: "est14", tag: "前置" }, { to: "est02", tag: "前置" } ],
  "est35": [ { to: "est06", tag: "理论", note: "不变性" }, { to: "ll12", tag: "方法", note: "Delta 法" }, { to: "est06", tag: "前置" } ],
  "nc24": [ { to: "nc23", tag: "方法", note: "蒙特卡洛" }, { to: "ll02", tag: "理论", note: "强相合" }, { to: "nc23", tag: "前置" } ],
  "nc23": [ { to: "ll02", tag: "理论", note: "大数定律" }, { to: "nc01", tag: "同类", note: "期望" }, { to: "nc01", tag: "前置" }, { to: "nc03", tag: "前置" } ],
  "est34": [ { to: "est06", tag: "方法", note: "MLE" }, { to: "xr02", tag: "理论", note: "似然比" }, { to: "est06", tag: "前置" } ],
  "est33": [ { to: "xt10", tag: "理论", note: "多元回归" }, { to: "jj17", tag: "理论", note: "约束检验" } ],
  "nc22": [ { to: "nc01", tag: "方法", note: "期望最大化" }, { to: "rv15", tag: "同类", note: "需求分布" }, { to: "nc01", tag: "前置" } ],
  "mv12": [{ to: "rv07", tag: "理论", note: "计数过程" }, { to: "mv01", tag: "理论", note: "条件分布" } ],
  "jj06-b": [ { to: "jj06", tag: "理论", note: "定理母卡" }, { to: "xt10", tag: "方法", note: "方差公式" }, { to: "jj06", tag: "前置" } ],
  "xt10-b": [ { to: "xt10", tag: "理论", note: "抽样分布" }, { to: "jj06", tag: "理论", note: "无偏性" }, { to: "xt10", tag: "前置" } ],
  "reg05-b": [ { to: "reg05", tag: "方法", note: "方法母卡" }, { to: "jj16", tag: "方法", note: "投影解释" }, { to: "reg05", tag: "前置" } ],
  "est06-b": [ { to: "est06", tag: "方法", note: "方法母卡" }, { to: "xt01", tag: "理论", note: "次序统计量" }, { to: "est06", tag: "前置" } ],
  "est29": [ { to: "xt05", tag: "前置" }, { to: "est14", tag: "前置" } ],
  "ss12": [ { to: "xt13", tag: "同类" }, { to: "test01", tag: "前置" } ],
  "de04": [{ to: "de01", tag: "前置" }, { to: "de02", tag: "同类" }, { to: "sm03", tag: "方法" }, { to: "test12", tag: "前置" } ],
  "pb14": [ { to: "pb11", tag: "前置" } ],
  "pb16": [ { to: "pb01-2", tag: "前置" } ],
  "pb18-2": [ { to: "nc01", tag: "前置" } ],
  "rv21": [ { to: "rv08", tag: "前置" } ],
  "mv13": [ { to: "mv05", tag: "前置" }, { to: "mv04", tag: "前置" } ],
  "mv14": [ { to: "mv01", tag: "前置" } ],
  "ss10": [ { to: "xt01", tag: "前置" } ],
  "ss01": [ { to: "nc11", tag: "前置" } ],
  "nc21": [ { to: "nc15", tag: "前置" } ],
  "ss07": [ { to: "nc11", tag: "前置" }, { to: "rv11", tag: "前置" } ],
  "ll06-2": [ { to: "ll06", tag: "前置" } ],
  "ll11": [ { to: "ll08", tag: "前置" } ],
  "ll12": [ { to: "ll04", tag: "前置" }, { to: "ll11", tag: "前置" } ],
  "ll13": [ { to: "ll08", tag: "前置" } ],
  "ll13-2": [ { to: "ll13", tag: "前置" }, { to: "ll01", tag: "前置" } ],
  "est30": [ { to: "sx04", tag: "前置" }, { to: "rv06", tag: "前置" } ],
  "est31": [ { to: "est30", tag: "前置" }, { to: "est01", tag: "前置" } ],
  "est32": [ { to: "est06", tag: "前置" } ],
  "est25": [ { to: "est06", tag: "前置" } ],
  "est27": [ { to: "est15", tag: "前置" } ],
  "test17": [ { to: "test03", tag: "前置" } ],
  "xr04": [ { to: "xr02-2", tag: "前置" } ],
  "xr04-2": [ { to: "xr04", tag: "前置" } ],
  "xr05": [ { to: "xr02", tag: "前置" } ],
  "ss05": [ { to: "sy04", tag: "前置" }, { to: "test01", tag: "前置" } ],
  "ss11": [ { to: "reg13", tag: "前置" } ],
  "reg15": [ { to: "reg01", tag: "前置" }, { to: "sm08", tag: "前置" } ],
  "jj14": [ { to: "reg05", tag: "前置" } ],
  "jj14-2": [ { to: "jj14", tag: "前置" } ],
  "jj16": [ { to: "reg05", tag: "前置" } ],
  "jj17": [ { to: "reg05", tag: "前置" }, { to: "reg03", tag: "前置" } ],
  "ss02": [ { to: "reg05", tag: "前置" }, { to: "jj16", tag: "前置" } ],
  "ss03": [ { to: "est06", tag: "前置" } ],
  "ss04": [ { to: "jj09", tag: "前置" } ],
  "ss06": [ { to: "reg04", tag: "前置" }, { to: "xt10", tag: "前置" } ],
  "ss08": [ { to: "reg05", tag: "前置" } ],
  };

  // ===== T216 统计科先修骨架：按「定义 → 公式/定理 → 应用」补前置边 =====
  [
    ['pb01-2', 'pb01'],
    ['pb03', 'pb01'],
    ['pb09', 'pb01'],
    ['pb11', 'pb01'],
    ['pb02', 'pb01'],
    ['jj01', 'pb01'],
    ['pb05', 'pb04'],
    ['pb06', 'pb04'],
    ['pb06', 'pb05'],
    ['pb07', 'pb06'],
    ['pb13', 'pb08'],
    ['pb14', 'pb11'],
    ['pb16', 'pb01-2'],
    ['ts01', 'pb01'],
    ['ts01', 'pb04'],
    ['ts01', 'pb08'],
    ['pb08', 'pb01'],
    ['sx04', 'pb07'],
    ['xt04-2', 'xt04'],
    ['mv12', 'mv01'],
    ['pb18-2', 'nc01'],
    ['rv02', 'rv01'],
    ['rv03', 'rv01'],
    ['rv04', 'rv01'],
    ['rv05', 'rv03'],
    ['rv06', 'rv03'],
    ['rv07', 'rv03'],
    ['rv08', 'rv03'],
    ['rv17', 'rv03'],
    ['rv18', 'rv03'],
    ['rv09', 'rv04'],
    ['rv10', 'rv04'],
    ['rv11', 'rv04'],
    ['rv19', 'rv04'],
    ['sx02', 'rv04'],
    ['rv12', 'rv11'],
    ['rv16', 'rv11'],
    ['rv14', 'rv03'],
    ['rv15', 'rv04'],
    ['ys01', 'rv14'],
    ['ys01', 'rv15'],
    ['rv20', 'rv06'],
    ['rv20', 'rv07'],
    ['rv21', 'rv08'],
    ['sy06', 'rv07'],
    ['xr01', 'rv10'],
    ['xt08', 'rv07'],
    ['xt08-2', 'xt08'],
    ['xt08-2', 'xr01'],
    ['ts07', 'rv03'],
    ['ts07', 'rv04'],
    ['mv02', 'mv01'],
    ['mv03', 'mv02'],
    ['mv04', 'mv01'],
    ['mv07', 'mv01'],
    ['mv08', 'mv01'],
    ['mv09', 'mv01'],
    ['mv11', 'mv01'],
    ['mv10', 'mv03'],
    ['mv05', 'mv01'],
    ['mv05', 'rv11'],
    ['mv13', 'mv05'],
    ['mv13', 'mv04'],
    ['mv06', 'mv01'],
    ['mv06', 'mv11'],
    ['mv14', 'mv01'],
    ['xt01', 'mv01'],
    ['xt02', 'xt01'],
    ['xt02', 'sx02'],
    ['ys01-2', 'mv01'],
    ['jj02', 'mv01'],
    ['jj02-2', 'jj02'],
    ['ss10', 'xt01'],
    ['ts08', 'mv01'],
    ['ts08', 'mv02'],
    ['ts08', 'mv03'],
    ['ts08', 'mv04'],
    ['nc02', 'nc01'],
    ['nc03', 'nc01'],
    ['nc04', 'nc01'],
    ['nc04', 'nc03'],
    ['nc05', 'nc03'],
    ['nc13', 'nc01'],
    ['nc13', 'nc03'],
    ['nc06', 'nc02'],
    ['nc07', 'nc06'],
    ['nc12', 'nc06'],
    ['nc19', 'nc06'],
    ['nc08', 'nc01'],
    ['nc18', 'nc08'],
    ['nc10', 'nc06'],
    ['nc11', 'nc01'],
    ['ss01', 'nc11'],
    ['nc15', 'nc01'],
    ['nc16', 'nc01'],
    ['xt07', 'nc15'],
    ['xt07', 'nc16'],
    ['nc21', 'nc15'],
    ['nc14', 'nc01'],
    ['nc14', 'nc03'],
    ['ts02', 'nc01'],
    ['ts02', 'nc03'],
    ['ts02', 'nc06'],
    ['nc22', 'nc01'],
    ['nc23', 'nc01'],
    ['nc23', 'nc03'],
    ['nc24', 'nc23'],
    ['ss07', 'nc11'],
    ['ss07', 'rv11'],
    ['ll07', 'nc03'],
    ['ll07-2', 'll07'],
    ['ll01', 'll07'],
    ['ll02', 'll07'],
    ['ll03', 'll01'],
    ['ll04', 'nc15'],
    ['ll05', 'll04'],
    ['ll05', 'rv06'],
    ['ll01-2', 'll01'],
    ['ll01-2', 'll02'],
    ['ll01-2', 'll03'],
    ['ll06', 'll01'],
    ['ll06', 'll04'],
    ['ll06-2', 'll06'],
    ['ll08', 'll04'],
    ['ll09', 'll04'],
    ['ll11', 'll08'],
    ['ll12', 'll04'],
    ['ll12', 'll11'],
    ['ll13', 'll08'],
    ['ll13-2', 'll13'],
    ['ll13-2', 'll01'],
    ['ts09', 'll07'],
    ['ts09', 'll04'],
    ['sm01', 'rv01'],
    ['sm02', 'sm01'],
    ['sm03', 'sm01'],
    ['sm04', 'sm02'],
    ['sm04', 'rv11'],
    ['sm05', 'rv11'],
    ['sm06', 'sm03'],
    ['sm06', 'sm05'],
    ['sm07', 'sm05'],
    ['sm07', 'rv13'],
    ['sm08', 'sm05'],
    ['sm10', 'sm05'],
    ['sm10', 'sm07'],
    ['sm10', 'sm08'],
    ['sm12', 'sm07'],
    ['sm12', 'sm08'],
    ['sm09', 'rv01'],
    ['sm11', 'nc01'],
    ['sm11', 'sm02'],
    ['sy04', 'sm01'],
    ['sm14', 'sm01'],
    ['sm13', 'xt01'],
    ['sm13', 'sm01'],
    ['est01', 'sm01'],
    ['est02', 'est01'],
    ['est04', 'est01'],
    ['est05', 'est01'],
    ['est05', 'sm02'],
    ['est05', 'sm03'],
    ['est12', 'sm01'],
    ['est06', 'est12'],
    ['est23', 'est06'],
    ['est14', 'sm01'],
    ['est14', 'est12'],
    ['est15', 'est14'],
    ['xt04', 'est14'],
    ['xt04', 'est15'],
    ['xt05', 'xt04'],
    ['est29', 'xt05'],
    ['est29', 'est14'],
    ['est16', 'sm01'],
    ['est16', 'rv11'],
    ['est07', 'est01'],
    ['est07', 'est16'],
    ['est08', 'sm04'],
    ['est08', 'est07'],
    ['est09', 'sm07'],
    ['est09', 'est07'],
    ['est10', 'sm06'],
    ['est10', 'est07'],
    ['est17', 'sm04'],
    ['est17', 'est07'],
    ['est18', 'sm07'],
    ['est18', 'est07'],
    ['est19', 'sm08'],
    ['est19', 'est07'],
    ['est24', 'est16'],
    ['est11', 'sm03'],
    ['est11', 'sm02'],
    ['est20', 'est12'],
    ['est21', 'est20'],
    ['sx03-2', 'est21'],
    ['est30', 'sx04'],
    ['est30', 'rv06'],
    ['est31', 'est30'],
    ['est31', 'est01'],
    ['est32', 'est06'],
    ['est34', 'est06'],
    ['est35', 'est06'],
    ['est36', 'est14'],
    ['est36', 'est02'],
    ['est25', 'est06'],
    ['est27', 'est15'],
    ['est06-b', 'est06'],
    ['xr03', 'est07'],
    ['xr03', 'test01'],
    ['xr03-2', 'xr03'],
    ['ts05', 'est16'],
    ['ts05', 'est07'],
    ['ys02', 'est05'],
    ['ys02', 'est06'],
    ['ys02-2', 'est06'],
    ['ys03', 'est07'],
    ['ys03', 'sm07'],
    ['ys03', 'sm08'],
    ['jj03', 'est09'],
    ['test01', 'est01'],
    ['test02', 'test01'],
    ['test03', 'test01'],
    ['test03', 'test02'],
    ['test04', 'test03'],
    ['test05', 'test02'],
    ['test05', 'test04'],
    ['test09', 'test04'],
    ['test09', 'test05'],
    ['test10', 'test02'],
    ['test10', 'test04'],
    ['test15', 'test03'],
    ['test15', 'test10'],
    ['test17', 'test03'],
    ['test06', 'sm04'],
    ['test06', 'test10'],
    ['test07', 'sm07'],
    ['test07', 'test10'],
    ['test08', 'sm06'],
    ['test08', 'test10'],
    ['test11', 'test07'],
    ['test12', 'test07'],
    ['test13', 'sm08'],
    ['test13', 'test10'],
    ['test14', 'sm05'],
    ['test14', 'test10'],
    ['xt15', 'sm05'],
    ['xt15', 'test14'],
    ['xr02', 'est12'],
    ['xr02', 'test10'],
    ['xr02-2', 'xr02'],
    ['xr04', 'xr02-2'],
    ['xr04-2', 'xr04'],
    ['xr05', 'xr02'],
    ['ts04', 'test01'],
    ['ts04', 'test10'],
    ['ys04', 'test05'],
    ['ys04', 'test10'],
    ['xt13', 'test01'],
    ['ss05', 'sy04'],
    ['ss05', 'test01'],
    ['ss12', 'test01'],
    ['xt15-2', 'xt15'],
    ['test16', 'sm01'],
    ['reg01', 'test01'],
    ['reg04', 'test01'],
    ['reg04', 'sm01'],
    ['reg05', 'reg04'],
    ['reg02', 'reg01'],
    ['reg03', 'reg02'],
    ['reg03', 'sm08'],
    ['reg06', 'reg02'],
    ['reg06', 'reg05'],
    ['reg07', 'reg05'],
    ['reg07', 'sm07'],
    ['reg08', 'reg03'],
    ['reg08', 'reg05'],
    ['reg09', 'reg05'],
    ['reg09', 'sm07'],
    ['reg10', 'nc07'],
    ['reg13', 'reg03'],
    ['reg13', 'reg01'],
    ['ss11', 'reg13'],
    ['reg14', 'reg05'],
    ['sy03', 'reg05'],
    ['jj06', 'reg05'],
    ['jj06', 'reg04'],
    ['jj08', 'reg05'],
    ['jj08-2', 'jj08'],
    ['jj09', 'reg05'],
    ['jj10', 'reg04'],
    ['jj11', 'reg05'],
    ['jj12', 'reg04'],
    ['jj12-2', 'jj12'],
    ['reg15', 'reg01'],
    ['reg15', 'sm08'],
    ['jj14', 'reg05'],
    ['jj14-2', 'jj14'],
    ['jj16', 'reg05'],
    ['jj17', 'reg05'],
    ['jj17', 'reg03'],
    ['reg05-b', 'reg05'],
    ['xt10', 'reg05'],
    ['xt10-b', 'xt10'],
    ['jj06-b', 'jj06'],
    ['ss02', 'reg05'],
    ['ss02', 'jj16'],
    ['ss03', 'est06'],
    ['ss04', 'jj09'],
    ['ss06', 'reg04'],
    ['ss06', 'xt10'],
    ['ss08', 'reg05'],
    ['xt11', 'xt10'],
    ['xt12', 'xt10'],
    ['xt12', 'jj08'],
    ['ys05', 'reg05'],
    ['ys05', 'reg06'],
    ['ys05', 'reg07'],
    ['ts06', 'reg01'],
    ['ts06', 'reg05']
  ].forEach(function (p) {
    if (!REL[p[0]]) REL[p[0]] = [];
    if (!REL[p[0]].some(function (r) { return r && r.to === p[1] && r.tag === '前置'; })) {
      REL[p[0]].push({ to: p[1], tag: '前置', src: 'T216' });
    }
  });
  // T216：按骨架缺口补充的前置边
  [
    ['rv01', 'rv22'],
    ['rv03', 'rv22'],
    ['rv04', 'rv22'],
    ['rv15', 'rv22'],
    ['mv15', 'rv22'],
    ['mv01', 'mv15'],
    ['mv04', 'mv15'],
    ['mv05', 'mv15'],
    ['sm15', 'sm01'],
    ['est01', 'sm15'],
    ['est05', 'sm15'],
    ['sm02', 'sm15'],
    ['sm03', 'sm15'],
    ['test19', 'test02'],
    ['test19', 'test10'],
    ['test06', 'test19'],
    ['test07', 'test19'],
    ['test08', 'test19']
  ].forEach(function (p) {
    if (!REL[p[0]]) REL[p[0]] = [];
    if (!REL[p[0]].some(function (r) { return r && r.to === p[1] && r.tag === '前置'; })) {
      REL[p[0]].push({ to: p[1], tag: '前置', src: 'T216' });
    }
  });
  const PITFALL = {
    pb03: R`求 $P(A\cup B)$ 当 $A,B$ 不相交时才省略 $-P(AB)$；有交集时必须减去交叉项，避免重复计数。`,
    pb04: R`条件概率分母是“条件事件”的概率：$P(B|A)$ 分母为 $P(A)$，勿把 $P(AB)$ 与 $P(B|A)$ 混淆。`,
    pb06: R`全概率公式要求 $A_i$ 构成完备事件组（互斥且并集为 $\Omega$）；缺项或重叠都会出错。`,
    pb07: R`贝叶斯分母是全概率 $P(B)$ 而非 $P(A_i)$；分子分母的先后顺序（先验与似然）别写反。`,
    rv06: R`“至少 $k$ 次 / 至多 $k$ 次”优先取对立事件；$C_n^k$ 与 $p^k(1-p)^{n-k}$ 的指数别写反。`,
    rv11: R`标准化要除以 $\sigma$（不是 $\sigma^2$）；$\Phi(-x)=1-\Phi(x)$；$P(a<X<b)=\Phi(\tfrac{b-\mu}{\sigma})-\Phi(\tfrac{a-\mu}{\sigma})$。`,
    rv15: R`分布函数法求导时勿漏链式法则（$g(X)\le y$ 的界对 $y$ 求导）；密度定义域要分段写出。`,
    mv02: R`边缘密度积分限由“另一变量”决定，不是常数区间；积分域没画对是最常见错误。`,
    nc04: R`方差 $D(X)=E(X^2)-[E(X)]^2$，勿忘减去期望的平方；$E(X^2)\ne[E(X)]^2$。`,
    nc07: R`相关系数只刻画线性相关，$\rho=0$ 不代表独立；$\mathrm{Cov}$ 有量纲而 $\rho$ 无量纲。`,
    ll04: R`中心极限定理标准化：分子减 $n\mu$、分母除 $\sqrt n\,\sigma$；离散型求概率时常需连续性校正。`,
    sm06: R`样本方差与卡方的自由度是 $n-1$（不是 $n$）；除以的是总体方差 $\sigma^2$ 不是 $S^2$。`,
    sm07: R`$t$ 分布中 $S^2$ 与 $\bar X$ 独立仅对正态总体成立；非正态总体不可直接套用。`,
    est05: R`矩估计用低阶矩最简，但可能无解或多解；选择不同阶矩会得到不同的估计量。`,
    est06: R`对数似然求导后勿漏定义域/边界解（如均匀分布 $U(0,\theta)$ 的 MLE 是 $Y_{(n)}$ 而非使导数为 0 的点）；似然在支撑集外为 0。`,
    est08: R`方差已知用 $z$、未知才用 $t$；别忘除以 $\sqrt n$；分位数用 $z_{\alpha/2}$（双侧）。`,
    est09: R`方差未知的均值区间用 $t$ 分布、自由度 $n-1$；误用 $z$ 或自由度写成 $n$ 是高频错误。`,
    test06: R`区分单双侧：双侧拒绝域 $|Z|>z_{\alpha/2}$，单侧用 $z_\alpha$ 且方向要与 $H_1$ 一致；$p$ 值与显著性水平 $\alpha$ 别混淆。`,
    test12: R`配对样本与两独立样本检验别混用：配对用差值的 $t$ 检验（$d_i=X_i-Y_i$），两独立等方差才合并方差 $S_p^2$。`,
    pb01: R`对立事件 $\bar A$ 必与 $A$ 互斥且 $A\cup\bar A=\Omega$；但互斥只需 $AB=\varnothing$，未必对立（如二者合起来不是全部结果）。勿把“互斥”当“对立”。`,
    rv03: R`分布律须同时满足 $p_k\ge0$ 与 $\sum_k p_k=1$；它只对离散变量定义。连续型用密度 $f(x)$，逐点概率为 0，不能把 $f(x)$ 当概率。`,
    sm08: R`$F$ 分布两个自由度顺序不可颠倒：$F=\dfrac{U/m}{V/n}\sim F(m,n)$。左尾分位数用倒数关系 $F_{1-\alpha}(m,n)=\dfrac{1}{F_{\alpha}(n,m)}$ 求得。`,
    test04: R`$\alpha$ 是犯第一类错误的概率上限，与第二类错误 $\beta$（及功效 $1-\beta$）此消彼长；它与 $p$ 值、置信水平 $1-\alpha$ 均不是一回事。`,
    est10: R`方差置信区间用 $\chi^{2}$ 分布，\textbf{两端分位数顺序要反}：$\left(\dfrac{(n-1)S^{2}}{\chi^{2}_{\alpha/2}(n-1)},\ \dfrac{(n-1)S^{2}}{\chi^{2}_{1-\alpha/2}(n-1)}\right)$，较小分位数放在分母较大的一端。`,
    test09: R`$p$ 值是 $H_{0}$ 为真时得到当前或更极端结果的概率，\textbf{不是} $H_{0}$ 为真的概率；单侧检验的 $p$ 值通常是双侧 $p$ 值之半，且与“发生的概率”无关。`,
    nc10: R`不相关（$\rho=0$）只说明无\textbf{线性}关系，\textbf{不等于}独立；独立必不相关，反之不成立。判定独立看联合分布是否分解 $f(x,y)=f_X(x)f_Y(y)$，而非相关系数。`,
    xt01: R`次序统计量密度公式易漏 $n!$ 因子；且须在 $x_{(1)}<\cdots<x_{(n)}$ 的\textbf{有序}区域上写，区间序写错（如写成 $x_{(1)}>x_{(2)}$）会直接出错。`,
    xt02: R`$U(0,1)$ 的第 $k$ 个次序统计量是 $\mathrm{Beta}(k,\ n-k+1)$，\textbf{不是} $\mathrm{Beta}(k,\ n-k)$；期望 $E=\frac{k}{n+1}$ 而非 $\frac{k}{n}$。`,
    xt04: R`因子分解定理注意 $g$ 与 $h$ 的划分：$g$ 只能是“$T$ 与 $\theta$”的函数、$h$ 是“仅样本、不含 $\theta$”的函数，二者别放反。`,
    xt07: R`$\varphi_{X+Y}=\varphi_X\varphi_Y$ \textbf{推不出} $X,Y$ 独立（反例 $X=Y\sim$ Cauchy）；真正判定独立须用\textbf{联合}特征函数 $\varphi_{X,Y}(s,t)=\varphi_X(s)\varphi_Y(t)$。`,
    xt12: R`White 检验统计量是 $W=nR^{2}\sim\chi^{2}(p)$（$R^{2}$ 为残差平方对解释变量及其平方/交叉的辅助回归判定系数），别把 $R^{2}$ 当原回归判定系数；异方差下 OLS 依然\textbf{无偏}，只是方差估计有偏。`,
    xt14: R`$\chi^{2}$ 拟合优度自由度是 $k-1-r$（$r$ 为\textbf{估计的}参数个数），不是 $k-1$；$K$-$S$ 检验要求 $F_0$ 参数完全已知，参数需估计时必需 Lilliefors 修正。`,
    jj01: R`几何概型要求样本点在 $\Omega$ 上\textbf{均匀/等可能}；若取点密度 $f$ 非常数（非均匀），不能直接用面积比，须按 $P(A)=\int_A f\,d\mu$。且“线段分成三段”、“圆周取点”等须先化为均匀等价模型。`,
    jj02: R`雅可比法必须取 $|J|$（绝对值）；$J=\frac{\partial(x,y)}{\partial(u,v)}$ 是“$x,y$ 对 $u,v$”的偏导（与 $\frac{\partial(u,v)}{\partial(x,y)}$ 互为倒数，勿写反）；逆变换不唯一时需对多个分支求和，且新变量支撑集须重新映射分段写。`,
    jj06: R`Gauss-Markov 定理\textbf{不要求正态性}；“最优”仅在\textbf{线性无偏}类内（BLUE）。若内生（$E(\varepsilon|X)\ne0$）则 OLS $\Rightarrow$ 有偏不一致；若异方差/自相关则仍无偏但\textbf{不有效}。`,
    jj09: R`DW 近似 $\approx2(1-\hat\rho)$，只检验\textbf{一阶}自相关；模型含\textbf{滞后因变量}时 DW 失效。$d$ 靠近 0（正相关）或 4（负相关）才说明显著自相关，$d\approx2$ 无自相关。`,
    jj10: R`工具变量须\textbf{同时}满足“相关性 $\mathrm{Cov}(Z,x)\ne0$”与“外生性 $\mathrm{Cov}(Z,\varepsilon)=0$”；**弱工具变量**会造成严重偏差；工具变量个数须 $\ge$ 内生变量个数才可识别。`,
    pb13: R`两两独立（三式）不蕴含相互独立（四式）——差 $P(ABC)=P(A)P(B)P(C)$ 一式；三事件只验证两两独立是不够的。`,
    ss01: R`全方差公式两项勿交换：$E[\mathrm{Var}(X\mid Y)]$（组内）在前、$\mathrm{Var}[E(X\mid Y)]$（组间）在后——写反了量纲虽对但数值错。`,
    nc18: R`峰度「减 3」才以正态为 0 基准——不同软件/教材定义可能不减 3（正态报 3），跨工具比较先对齐定义。`,
    sm12: R`方差比 $F$ 的自由度顺序：$S_1^2/\sigma_1^2$ 在分子则自由度 $(m-1,\ n-1)$——分子自由度在前；F 分布取倒数时自由度也要倒置。`,
    est24: R`同一置信水平：单侧限用 $z_\alpha$、双侧区间用 $z_{\alpha/2}$——临界值分位不同，勿混用。`,
    reg13: R`比较次数多时 LSD 的整体 Ⅰ 类错误累积膨胀（10 次成对比较远超 5%）——多次比较需 Tukey/Bonferroni 校正。`,
    reg14: R`线性化后的 $R^2$ 是替换后变量的判定系数，与原尺度 $R^2$ 不可直接比较——选型要配合残差图与业务含义。`,
    pb14: R`$\sigma$-域只对**可列**并封闭，不能当成「对任意并封闭」（后者是「$\sigma$-代数」之外的强条件，与可列可加性不匹配）。`,
    pb16: R`上极限含「无穷多个」、下极限含「至多有限个」，两者不要写反。`,
    est25: R`EM 只保证观测似然**不下降**，收敛到的是**局部**极大（初值敏感、可能很慢）；不要声称「收敛到全局最优」。`,
    reg15: R`Hartley 的 $F_{\max}$ 要求**各水平重复数相同**（不平衡别硬套）；它和 Bartlett 都对**非正态**敏感——尾部差异会被误判为方差不齐。`,
    est27: R`均匀分布 $U(0,\theta)$ **不是**指数族（支撑依赖参数），因此对它不能用「指数族⇒完全充分⇒C-R 可达」这套推理。`,
    est29: R`Basu 定理要求 $T$ 是**完全**充分统计量：只充分而不完全（如 $U(\theta,\theta+1)$ 位置族的 $(X_{(1)},X_{(n)})$）时结论不成立。`,
    ll11: R`Slutsky 定理的另一项必须依概率收敛到**常数**；两项都只依分布收敛时不能直接相加/相乘/相除（需 Cramér 定理或连续映射定理）。`,
    'll13-2': R`强大数定律的条件是「i.i.d. **且** $E|X_1|<\infty$」：期望不存在（如 Cauchy）时 $\frac1n\sum X_i$ 不收敛（连弱 LLN 都不成立），不能只写「i.i.d. 就够了」。`,
    est32: R`渐近正态需要支撑与 $\theta$ 无关等正则条件：$U(0,\theta)$ 的 MLE 是 $X_{(n)}$，$\sqrt n(\hat\theta-\theta)$ 不服从正态（要用 $n(\theta-X_{(n)})$ 型极限），不能把「MLE 必渐近正态」当定理用。`,
    jj16: R`遗漏变量偏误的方向律是「$X_2$ 对 $Y$ 的净效应符号 × $X_1,X_2$ 的相关符号」；同时注意 $\alpha=0$（辅助回归系数为 0）时偏误消失——**正交**的控制变量不改变斜率估计，但会改标准误。`,
    'xr04-2': R`双边假设下一般**不存在**一致最优势检验；只有指数族+单侧（或 MLR 结构）才有 UMP，别把单侧结论套到双边（后者需 UMPU 或无偏检验）。`,
  };

  // ============ 助记（MNEM，可选） ============
  const MNEM = {
    pb04: R`条件概率分母是「条件事件」的概率：$P(B|A)$ 分母为 $P(A)$——「谁在竖线后面，谁做分母」。`,
    pb06: R`全概率=「先分完备组，再按组加权求和」：$P(B)=\sum P(A_i)P(B|A_i)$。`,
    pb07: R`贝叶斯=「先验×似然 / 全概率」：分子是其中一条路，分母是全部路加起来。`,
    rv06: R`二项分布记「$C_n^k$ 选 k 次成功，$p^k$ 成功、$(1-p)^{n-k}$ 失败」。`,
    rv11: R`正态密度记「$\frac{1}{\sqrt{2\pi}\sigma}$ 壳、$-\frac{(x-\mu)^2}{2\sigma^2}$ 芯」。`,
    xt01: R`次序统计量 = 「排列数 × 落在 x 附近一个 × 左边 $k-1$ 个、右边 $n-k$ 个」：$\frac{n!}{(k-1)!1!(n-k)!}F^{k-1}(1-F)^{n-k}f$。`,
    xt05: R`指数族「充分+完备」：形如 $h(x)e^{c(\theta)T(x)+d(\theta)}$，其 $T=\sum T(x_i)$ 自动既充分又完备，免去冗长证明。`,
    xt06: R`UMVUE 三招：① 充分完备统计量 $+$ L-S 定理（首选）；② 方差达 C-R 下界；③ 与一切零无偏估计不相关。`,
    xt14: R`拟合优度选型：分布已知、小样本、连续 → $K$-$S$；大样本、分类、含估计参数 → $\chi^{2}$（自由度 $k-1-r$）。`,
    ys03: R`均值区间：方差“知 $z$、不知 $t$”；方差区间一律 $\chi^{2}$。判定“估什么、已知什么”再选分布。`,
    jj06: R`Gauss-Markov = 「线性无偏里最省方差」：外生 + 同方差 + 无自相关 ⇒ OLS 是 BLUE，且\textbf{不需要正态}。`,
    jj08: R`WLS 权重 = 「方差之倒数」$\frac{1}{w_i}$；异方差不坏无偏性、只坏有效性（与标准误），故用 GLS/稳健标准误。`,
  };






  // ===== T199 光华 431 统计范围补齐 =====
  DATA.push(
    F('ss01', 'numchar', '全期望公式与全方差公式',
      R`全期望公式与全方差公式是什么？各用于什么场景？`,
      R`全期望公式：$$E(X)=E\big[E(X\,|\,Y)\big].$$
全方差公式：$$D(X)=E\big[D(X\,|\,Y)\big]+D\big[E(X\,|\,Y)\big],$$
即「组内方差的条件期望」加「组间方差」（条件期望本身的方差）。
`),
    F('ss02', 'regress', 'FWL 定理',
      R`FWL（Frisch-Waugh-Lovell）定理的内容与用途是什么？`,
      R`把 $Y$ 与 $X_1$ 分别对 $X_2$ 回归，取残差 $\tilde Y=M_2Y$、$\tilde X_1=M_2X_1$（$M_2=I-X_2(X_2'X_2)^{-1}X_2'$），再对
$$\tilde Y=\beta_1\tilde X_1+u$$
回归，得到的 $\hat\beta_1$ 与完整多元回归 $Y=X_1\beta_1+X_2\beta_2+\varepsilon$ 中的 $\hat\beta_1$ \textbf{完全相同}。
含义：$\beta_1$ 度量的是「剔除 $X_2$ 影响后」$X_1$ 对 $Y$ 的偏效应。用途：理解控制变量、遗漏变量偏误的方向、面板固定效应的组内变换、双残差回归的等价性。`),
    F('ss03', 'regress', '二值选择模型：Logit 与 Probit',
      R`Logit 与 Probit 模型的形式、区别与边际效应是什么？`,
      R`潜变量模型：$y^*=X\beta+\varepsilon$，$y=1\{y^*>0\}$，则
$$P(y=1\,|\,X)=F(X\beta),$$
Logit 取 $F=\Lambda(z)=\dfrac{e^z}{1+e^z}$（逻辑分布），Probit 取 $F=\Phi(z)$（标准正态）。
区别：两者预测概率通常接近，Logit 系数可转成优势比 $e^{\beta_j}$，Probit 更便于与正态潜变量理论衔接；系数本身都不是边际效应。
边际效应：$\dfrac{\partial P}{\partial x_j}=f(X\beta)\beta_j$，随 $X$ 变化，通常报样本均值处的边际效应。估计用最大似然。`),
    F('ss04', 'regress', '单位根与协整',
      R`什么是单位根？什么是协整？各用什么检验？`,
      R`**\textbf{单位根}：** AR(1) 模型 $y_t=\rho y_{t-1}+\varepsilon_t$ 中 $\rho=1$，序列非平稳，冲击具有永久效应。DF 检验回归 $\Delta y_t=\alpha+\beta t+\gamma y_{t-1}+\cdots$，原假设 $H_0:\gamma=0$（有单位根）；ADF 通过加入滞后差分项处理自相关。非平稳序列直接回归易出现\textbf{伪回归}。
\textbf{协整}：若 $y_{1t},y_{2t}$ 都是 $I(1)$，但存在线性组合 $y_{1t}-\beta y_{2t}\sim I(0)$，则二者协整，存在长期均衡关系。Engle-Granger 两步法：先 OLS 估计协整方程，再对残差做单位根检验；或用误差修正模型（ECM）刻画短期调整。`),
    F('ss05', 'testing', 'Kolmogorov-Smirnov 检验',
      R`K-S 检验的用途、统计量与使用条件是什么？`,
      R`用途：检验样本是否来自某个\textbf{完全指定}的连续分布 $F_0$。
统计量：$$D_n=\sup_{x}\big|F_n(x)-F_0(x)\big|,$$
其中 $F_n$ 为经验分布函数。$D_n$ 过大则拒绝 $H_0$；临界值查 Kolmogorov 分布表（大样本）。
条件与边界：要求 $F_0$ 的参数已知且分布连续；若参数由样本估计，临界值需用 Lilliefors 修正，否则偏保守。
与 $\chi^2$ 拟合优度相比：K-S 直接用个体数据、对位置与形状差异更敏感，但主要用于连续分布；$\chi^2$ 可用于离散/分组数据。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('ss06', 'regress', '固定效应与随机效应',
      R`面板数据中固定效应模型与随机效应模型的区别是什么？如何选择？`,
      R`模型：$y_{it}=\alpha_i+X_{it}\beta+\varepsilon_{it}$。
\textbf{固定效应（FE）}：$\alpha_i$ 与 $X_{it}$ 可以任意相关；用组内变换（减去个体均值）消去 $\alpha_i$，得到一致估计。代价：无法识别不随时间变化的变量，损失部分自由度。
\textbf{随机效应（RE）}：假设 $\alpha_i$ 与 $X_{it}$ 不相关，把 $\alpha_i$ 视为随机误差成分，用 GLS/可行 GLS 估计；若假设成立，比 FE 更有效。
选择：Hausman 检验，$H_0$ 为 RE 一致且有效；拒绝则用 FE。核心问题是 $\alpha_i$ 与解释变量是否相关，而不是样本大小。`),
  );
  ['ss01','ss02','ss03','ss04','ss05','ss06'].forEach(function (id) {
    const c = DATA.find(function (x) { return x.id === id; });
    META[id] = [4, '考点·' + (c ? c.title : id)];
  });

  // ===== T199 新增卡的关联边（同类/对比双向，前置与延伸互逆）=====
  const T199_REL = [
    ['ss01','nc11','前置'],
    ['ss02','jj16','相关'],
    ['ss03','reg01','相关'],
    ['ss04','jj09','相关'],
    ['ss05','test14','同类'],
    ['ss06','est33','延伸'],
  ];
  const T199_REV = { '同类':'同类', '对比':'对比', '前置':'延伸', '延伸':'前置', '方法':'应用', '应用':'方法' };
  function t199Link(from, to, tag) {
    if (!from || !to || from === to) return;
    if (!REL[from]) REL[from] = [];
    if (!REL[from].some(function (r) { return r && r.to === to; }))
      REL[from].push({ to: to, tag: tag, src: 't199' });
  }
  T199_REL.forEach(function (p) {
    t199Link(p[0], p[1], p[2]);
    t199Link(p[1], p[0], T199_REV[p[2]] || p[2]);
  });

  // ===== T199 光华真题细项：截断正态、多项式回归 =====
  DATA.push(
    F('ss07', 'numchar', '截断正态的条件期望',
      R`正态变量在截断条件下（如 $X>a$）的期望是什么？`,
      R`设 $X\sim N(\mu,\sigma^2)$，记 $\alpha=\dfrac{a-\mu}{\sigma}$，$\varphi$、$\Phi$ 为标准正态的密度与分布函数。
上截断（$X>a$）：
$$E(X\,|\,X>a)=\mu+\sigma\,\frac{\varphi(\alpha)}{1-\Phi(\alpha)}.$$
下截断（$X<a$）：
$$E(X\,|\,X<a)=\mu-\sigma\,\frac{\varphi(\alpha)}{\Phi(\alpha)}.$$
其中 $\dfrac{\varphi(\alpha)}{1-\Phi(\alpha)}$ 称为逆米尔斯比。用途：截断样本的均值修正、样本选择模型、条件期望题。`),
    F('ss08', 'regress', '多项式回归',
      R`多项式回归如何设定、估计与选择阶数？`,
      R`模型：$$y=\beta_0+\beta_1x+\beta_2x^2+\cdots+\beta_kx^k+\varepsilon.$$
它仍是\textbf{线性回归}（对参数线性）：把 $x,x^2,\dots,x^k$ 当作 $k$ 个解释变量，用 OLS 估计；正态误差下等价于 MLE。
注意：高阶项之间高度相关，容易\textbf{多重共线}、系数不稳定；可先对 $x$ 中心化（用 $x-\bar x$）降低共线。
阶数选择：看最高次项是否显著、调整 $R^2$、AIC/BIC，或交叉验证；阶数过高会过拟合，且不宜外推。多项式回归不是分段回归，也不改变误差项假设。`),
  );
  ['ss07','ss08'].forEach(function (id) {
    const c = DATA.find(function (x) { return x.id === id; });
    META[id] = [4, '考点·' + (c ? c.title : id)];
  });
  t199Link('ss07', 'nc11', '延伸');
  t199Link('ss08', 'reg14', '延伸');

  // ===== T199 茆诗松/专题讲义补卡：伽马分布、增补变量法、多重比较、游程检验 =====
  DATA.push(
    F('ss10', 'multidim', '增补变量法',
      R`求两个随机变量函数的分布时，增补变量法怎么用？`,
      R`设 $U=g(X,Y)$，引入辅助变量 $V=h(X,Y)$（常取 $V=X$ 或 $V=Y$），使 $(U,V)$ 与 $(X,Y)$ 一一对应。
先由反函数 $x=x(u,v)$、$y=y(u,v)$ 与雅可比 $J=\dfrac{\partial(x,y)}{\partial(u,v)}$ 得
$$f_{U,V}(u,v)=f_{X,Y}\big(x(u,v),y(u,v)\big)\,|J|,$$
再对 $v$ 积分：
$$f_U(u)=\int_{-\infty}^{+\infty}f_{U,V}(u,v)\,dv.$$
适用于 $g$ 不单调、卷积公式不便直接使用的情形；关键是选 $V$ 使反解容易、积分可行。`),
    F('ss11', 'regress', 'Tukey HSD 与 Scheffé 的公式与选型',
      R`Tukey HSD 与 Scheffé 的公式与选型是什么？`,
      R`**Tukey HSD**（两两比较，要求各水平样本量相等）：$$q=\frac{\bar y_{\max}-\bar y_{\min}}{\sqrt{MSE/n}},$$
与 $q_\alpha(k,N-k)$ 比较；等价地，差值 $\bar y_i-\bar y_j$ 的置信区间为
$$(\bar y_i-\bar y_j)\pm\frac{q_\alpha(k,N-k)}{\sqrt2}\sqrt{\frac{MSE}{n}}.$$
**Scheffé**（任意线性对比 $\sum c_i\bar y_i$）：$$F=\frac{\left(\sum c_i\bar y_i\right)^2/(k-1)}{MSE\sum c_i^2/n_i},$$
与 $F_\alpha(k-1,N-k)$ 比较；更保守，适合数据驱动的事后对比。Bonferroni 则把每次检验的水平取 $\alpha/m$。
选型：所有两两比较（等样本量）用 Tukey；任意线性对比、样本量不等用 Scheffé；数据驱动的大量比较优先这两者。`),
    F('ss12', 'testing', '游程检验',
      R`游程检验用于什么？统计量怎么算？`,
      R`用途：检验序列的**随机性**，或检验两个总体是否同分布。
把两类观测按出现顺序排列，连续同类构成的段数称为**游程数** $R$。
在 $n_1,n_2$ 给定的原假设下：
$$E(R)=\frac{2n_1n_2}{n_1+n_2}+1,\qquad
D(R)=\frac{2n_1n_2(2n_1n_2-n_1-n_2)}{(n_1+n_2)^2(n_1+n_2-1)}.$$
$R$ 过大（周期性交替）或过小（前段集中）都拒绝随机性；大样本用正态近似，小样本查游程临界值表（附表 12）。`),
  );
  META['ss10'] = [4, '方法·增补变量法'];
  META['ss11'] = [4, '方法·Tukey HSD 与 Scheffé'];
  META['ss12'] = [3, '考点·游程检验'];
  t199Link('ss10', 'xt01', '前置');
  t199Link('reg13', 'ss11', '延伸');
  t199Link('ss11', 'reg13', '前置');
  t199Link('ss12', 'test18', '同类');
  t199Link('xt01', 'ss10', '方法');
  t199Link('xt13', 'ss12', '同类');
  t199Link('reg06', 'ss13', '延伸');

  // ===== T199 孤立卡归网：按同主题/前后置补边 =====
  [
    ['ll06-2','ll06','同类'], ['test17','test03','延伸'], ['pb14','pb01','延伸'],
    ['pb16','pb01','延伸'], ['nc21','nc15','延伸'], ['est25','est12','延伸'],
    ['pb18-2','nc01','延伸'], ['est27','est14','延伸'], ['jj14','reg06','同类'],
    ['jj14-2','jj14','延伸'], ['est30','sx04','延伸'], ['est31','sx04','延伸'],
    ['xr04','xr02-2','前置'], ['xr04-2','xr04','延伸'], ['xr05','xr02','延伸'],
    ['ll11','ll08','延伸'], ['ll13','ll08','对比'], ['ll13-2','ll13','延伸'],
    ['est32','est12','延伸']
  ].forEach(function (p) { t199Link(p[0], p[1], p[2]); });


  // ===== T199 拆分「概念速查」混装卡：复相关系数平方独立成卡 =====
  DATA.push(
    F('reg16', 'regress', R`矩阵形式的 OLS 与矩阵求导`,
      R`多元回归的矩阵形式如何表示？OLS 估计量与协方差矩阵如何用矩阵写出？`,
      R`模型 $Y=X\beta+\varepsilon$，$X$ 为 $n\times k$，$E[\varepsilon\mid X]=0$，$Var(\varepsilon\mid X)=\sigma^{2}I$。
OLS：$$\hat\beta=(X'X)^{-1}X'Y.$$
拟合值 $\hat Y=PY$、残差 $e=MY$，其中 $P=X(X'X)^{-1}X'$、$M=I-P$ 都是对称幂等矩阵。
方差：$$Var(\hat\beta\mid X)=\sigma^{2}(X'X)^{-1},\qquad \hat\sigma^{2}=\frac{e'e}{n-k}.$$
矩阵求导两条常用规则：$\dfrac{\partial(a'x)}{\partial x}=a$，$\dfrac{\partial(x'Ax)}{\partial x}=(A+A')x$。`),
    F('reg17', 'regress', R`两阶段最小二乘（2SLS）`,
      R`两阶段最小二乘的步骤与适用条件是什么？`,
      R`**适用**：解释变量内生（与扰动项相关），但存在与内生变量相关、与扰动项不相关的工具变量 $Z$。
**步骤**：第一阶段把内生变量对全部外生变量与工具变量回归，得拟合值 $\hat X=Z(Z'Z)^{-1}Z'X$；第二阶段用 $\hat X$ 替代 $X$ 做 OLS：
$$\hat\beta_{2SLS}=(\hat X'\hat X)^{-1}\hat X'Y.$$
**条件**：相关性要求第一阶段工具变量显著（弱工具会使估计有偏、推断失真）；外生性要求工具变量不进入结构方程，主要靠理论论证；过度识别时可做 $J$ 检验。`),
    F('ss14', 'regress', R`AR(1) 的平稳性与自相关`,
      R`AR(1) 模型平稳的条件与自相关函数是什么？`,
      R`$$y_t=c+\phi y_{t-1}+\varepsilon_t,\qquad |\phi|<1.$$
平稳时均值 $\mu=\dfrac{c}{1-\phi}$，方差 $\gamma_0=\dfrac{\sigma^{2}}{1-\phi^{2}}$，自相关函数
$$\rho_k=\phi^{k}\quad(k\ge 0),$$
呈指数衰减；$\phi>0$ 时正相关衰减，$\phi<0$ 时正负交替。冲击的半衰期为 $\ln 0.5/\ln|\phi|$。
$\phi=1$ 为单位根，$|\phi|\ge 1$ 均非平稳（$\phi=-1$ 为确定性交替）；单位根检验与协整见另卡。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`)
  );
  META['reg16'] = [5, '考点·矩阵 OLS 与矩阵求导'];
  META['reg17'] = [4, '考点·两阶段最小二乘'];
  META['ss14'] = [3, '考点·AR(1) 平稳性'];
  t199Link('reg16', 'reg05', '前置');
  t199Link('reg05', 'reg16', '延伸');
  t199Link('reg16', 'xt10', '延伸');
  t199Link('reg17', 'jj10', '前置');
  t199Link('jj10', 'reg17', '延伸');
  t199Link('reg17', 'reg05', '前置');
  t199Link('reg05', 'reg17', '延伸');
  t199Link('ss14', 'jj09', '前置');
  t199Link('jj09', 'ss14', '延伸');
  t199Link('ss14', 'ss04', '延伸');

  // ===== T219 逐卡对照光华 431 考纲：正文修订（覆盖上方同 id 定义） =====
  (function () {
    const U = {
      est02: {
        front: R`什么是无偏估计？无偏性与一致性、有效性有什么区别？`,
        back: R`**定义**：若 $E(\hat\theta)=\theta$ 对一切 $\theta$ 成立，则 $\hat\theta$ 是 $\theta$ 的无偏估计；偏差为 $E(\hat\theta)-\theta$。
**样本方差**：$S^{2}=\frac{1}{n-1}\sum(X_i-\bar X)^{2}$ 是 $\sigma^{2}$ 的无偏估计；分母取 $n$ 的版本有偏，期望偏低 $\sigma^{2}/n$。
**区别**：无偏性看期望，有效性看方差，一致性看 $n\to\infty$ 时依概率收敛；无偏不一定一致，一致也不一定无偏（可渐近无偏）。`
      },
      test03: {
        front: R`假设检验中的两类错误是什么？如何控制？`,
        back: R`**第一类错误（弃真）**：$H_0$ 为真却拒绝，概率为显著性水平 $\alpha$。
**第二类错误（取伪）**：$H_0$ 为假却接受，概率为 $\beta$；$1-\beta$ 为检验功效。
**关系**：样本量固定时，减小 $\alpha$ 通常使 $\beta$ 增大；要同时减小两类错误，只能增大样本量或提高效应量。
**控制**：先固定 $\alpha$（常用 0.05 或 0.01），再在备择假设下计算功效，按目标功效反推样本量。`
      },
      test06: {
        front: R`Z 检验的适用条件、统计量与拒绝域是什么？`,
        back: R`**条件**：总体正态且 $\sigma^{2}$ 已知，或大样本（用样本标准差 $S$ 代替 $\sigma$）。
**统计量**：$$Z=\frac{\bar X-\mu_0}{\sigma/\sqrt n}\sim N(0,1).$$
**拒绝域**：双侧 $|Z|>z_{\alpha/2}$；右侧 $Z>z_{\alpha}$；左侧 $Z<-z_{\alpha}$。
**边界**：小样本且 $\sigma$ 未知时改用 $t$ 检验；总体非正态时依赖大样本近似。`
      },
      test07: {
        front: R`t 检验的适用条件、统计量与拒绝域是什么？`,
        back: R`**条件**：总体正态、$\sigma^{2}$ 未知，用样本方差 $S^{2}$ 代替。
**统计量**：$$t=\frac{\bar X-\mu_0}{S/\sqrt n}\sim t(n-1).$$
**拒绝域**：双侧 $|t|>t_{\alpha/2}(n-1)$；单侧按方向取上侧或下侧分位数。
**配对样本**：先作差 $d_i=x_i-y_i$，再对 $\bar d$ 做单样本 $t$ 检验，自由度为 $n-1$。`
      },
      reg04: {
        front: R`一元线性回归模型的基本假定有哪些？`,
        back: R`$$y_i=\alpha+\beta x_i+\varepsilon_i.$$
**经典假定**：① 线性于参数；② 误差零均值 $E(\varepsilon_i\mid x_i)=0$；③ 同方差 $Var(\varepsilon_i\mid x_i)=\sigma^{2}$；④ 无自相关 $Cov(\varepsilon_i,\varepsilon_j)=0$；⑤ 误差与解释变量不相关（外生）；⑥ 正态性（小样本精确检验用）。
**作用**：前五条保证 OLS 无偏与 Gauss–Markov；正态性只影响精确的 $t/F$ 分布，不影响无偏性。`
      },
      reg07: {
        front: R`回归系数 $\beta$ 的显著性检验如何做？`,
        back: R`**假设**：$H_0:\beta=0$ 对 $H_1:\beta\ne0$（或单侧）。
**统计量**：$$t=\frac{\hat\beta}{s(\hat\beta)}\sim t(n-2),$$
其中 $s(\hat\beta)$ 为 $\hat\beta$ 的标准误；一元时 $s^{2}(\hat\beta)=\hat\sigma^{2}/\sum(x_i-\bar x)^{2}$。
**拒绝域**：$|t|>t_{\alpha/2}(n-2)$；也可用 $F=t^{2}$ 与 $F(1,n-2)$ 对照。
**与区间估计**：$\hat\beta\pm t_{\alpha/2}s(\hat\beta)$ 不含 0，等价于拒绝 $H_0$。`
      },
      test14: {
        front: R`拟合优度检验的统计量与自由度如何确定？`,
        back: R`**用途**：检验总体是否服从某指定分布（多项分布或离散分布）。
**统计量**：$$\chi^{2}=\sum_{i=1}^{k}\frac{(O_i-E_i)^{2}}{E_i}\sim\chi^{2}(k-1-r),$$
其中 $O_i$ 为观测频数、$E_i=n p_i$ 为期望频数、$r$ 为用样本估计的参数个数。
**要求**：各 $E_i$ 不小于 5，否则合并相邻组；拒绝域为 $\chi^{2}>\chi^{2}_{\alpha}$。`
      },
      test15: {
        front: R`检验功效是什么？受哪些因素影响？`,
        back: R`**功效**：$1-\beta=P(\text{拒绝 }H_0\mid H_1\text{ 为真})$。
**影响因素**：效应量 $|\mu_1-\mu_0|$ 越大、$\sigma$ 越小、样本量 $n$ 越大、显著性水平 $\alpha$ 越大，功效越高。
**用途**：样本量设计时先给定 $\alpha$ 与目标功效（常用 0.8），再反推所需样本量。`
      }
    };
    Object.keys(U).forEach(function (id) {
      const c = DATA.find(function (x) { return x.id === id; });
      if (c) Object.assign(c, U[id]);
    });
  })();

  // ===== T219 描述统计补卡 + 时间序列定阶 =====
  DATA.push(
    F('de01', 'describe', R`集中趋势：均值、中位数与众数`,
      R`描述数据集中趋势的指标有哪些？各自适用什么数据？`,
      R`**均值**：$\bar x=\frac1n\sum x_i$，利用全部信息，受极端值影响大，适用于近似对称的定量数据。
**中位数**：排序后中间位置的数（偶数个取中间两数平均），稳健，适用于偏态或有离群值的数据。
**众数**：出现次数最多的值，适用于分类或离散数据，可能不唯一。
**关系**：对称分布均值约等于中位数；右偏时均值大于中位数，左偏时均值小于中位数。`),
    F('de02', 'describe', R`离散程度：极差、四分位距、方差与变异系数`,
      R`描述数据离散程度的指标有哪些？变异系数解决什么问题？`,
      R`**极差**：$R=\max-\min$，只利用两端，受离群值影响大。
**四分位距**：$IQR=Q_3-Q_1$，稳健，常与箱线图配合。
**方差与标准差**：$s^{2}=\frac{1}{n-1}\sum(x_i-\bar x)^{2}$，利用全部信息；标准差与原始数据同单位。
**变异系数**：$CV=s/\bar x$，无量纲，用于比较均值差异较大的两组数据的相对离散程度。`),
    F('de03', 'describe', R`四分位数与箱线图`,
      R`四分位数如何计算？箱线图如何识别离群值？`,
      R`**四分位数**：排序后 $Q_1,Q_2,Q_3$ 分别位于 25%、50%、75% 位置；不同教材的插值规则略有差异，考试按题目要求。
**箱线图**：箱体从 $Q_1$ 到 $Q_3$，中线为 $Q_2$，须线伸到 $1.5IQR$ 内的最远观测值。
**离群值**：小于 $Q_1-1.5IQR$ 或大于 $Q_3+1.5IQR$ 的点；更极端的离群值可用 $3IQR$ 判断。`),
    F('de04', 'describe', R`合并样本的均值与标准差`,
      R`两组样本合并后，均值与标准差怎么算？`,
      R`**合并均值**：设两组样本量为 $n_1,n_2$、均值为 $\bar x_1,\bar x_2$，则
$$\bar x=\frac{n_1\bar x_1+n_2\bar x_2}{n_1+n_2}.$$
**合并方差**：先算两组平方和 $SS_1=(n_1-1)s_1^{2}$、$SS_2=(n_2-1)s_2^{2}$，再补上组均值与合并均值的偏离：
$$SS=SS_1+SS_2+n_1(\bar x_1-\bar x)^{2}+n_2(\bar x_2-\bar x)^{2},$$
样本方差 $s^{2}=SS/(n_1+n_2-1)$；若只做描述统计、把两组当总体，分母取 $n_1+n_2$。
**注意**：两组标准差不能直接取平均；只有两组均值相同，合并方差才等于两组方差的加权平均。
**用途**：题目分别给出两段时期的均值、标准差与样本量，要求合并后的统计量时按上式算。`),
    F('ss15', 'regress', R`ARMA 模型的 ACF/PACF 定阶`,
      R`AR、MA、ARMA 模型如何用自相关与偏自相关函数定阶？`,
      R`**AR(p)**：自相关函数拖尾，偏自相关函数 $p$ 阶截尾。
**MA(q)**：自相关函数 $q$ 阶截尾，偏自相关函数拖尾。
**ARMA(p,q)**：两者均拖尾，需按信息准则（AIC/BIC）或残差诊断定阶。
**平稳性**：AR 部分特征根在单位圆内；MA 部分恒平稳；差分后平稳记为 ARIMA。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`)
  );
  META['de01'] = [4, '描述统计·集中趋势'];
  META['de02'] = [4, '描述统计·离散程度'];
  META['de03'] = [3, '描述统计·箱线图'];
  META['de04'] = [4, '公式·合并样本'];
  META['ss15'] = [3, '时间序列·ARMA 定阶'];
  META['est02'] = [5, '考点·无偏性'];
  META['test03'] = [5, '考点·两类错误'];
  META['test06'] = [4, '考点·Z 检验'];
  META['test07'] = [4, '考点·t 检验'];
  META['reg04'] = [4, '考点·回归模型假定'];
  META['reg07'] = [4, '考点·系数显著性'];
  META['test14'] = [4, '考点·拟合优度'];
  META['test15'] = [3, '考点·检验功效'];
  t199Link('de02', 'de01', '前置');
  t199Link('de01', 'de02', '延伸');
  t199Link('de03', 'de02', '前置');
  t199Link('de02', 'de03', '延伸');
  t199Link('de03', 'sm14', '前置');
  t199Link('sm14', 'de03', '延伸');
  t199Link('ss15', 'ss14', '前置');
  t199Link('ss14', 'ss15', '延伸');
  t199Link('ss15', 'ss04', '延伸');
  // ===== T220 条件期望补齐：离散/连续、性质、条件方差、最佳预测、流程 =====
  (function () {
    const U = {
      nc11: {
        title: R`连续型条件期望`,
        front: R`连续型随机变量的条件期望如何定义？`,
        back: R`$$E(Y\mid X=x)=\int_{-\infty}^{+\infty}y\,f(y\mid x)\,dy,$$
其中 $f(y\mid x)=\dfrac{f(x,y)}{f_X(x)}$ 为条件密度（要求 $f_X(x)>0$）。
**离散型对照**：把积分换成对条件分布律求和，即 $E(Y\mid X=x_i)=\sum_j y_j P(Y=y_j\mid X=x_i)$。
**注意**：条件期望是 $x$ 的函数；$E(Y\mid X)$ 作为随机变量，取值随 $X$ 变化。`
      },
      ss01: {
        front: R`全期望公式与全方差公式是什么？各用于什么场景？`,
        back: R`**全期望**：$$E(Y)=E\big[E(Y\mid X)\big].$$
离散时按 $X$ 的取值分层加权，连续时对 $x$ 积分；它把“先条件化、再平均”变成可算的两步。
**全方差**：$$D(Y)=E\big[D(Y\mid X)\big]+D\big[E(Y\mid X)\big],$$
第一项是组内方差的条件期望，第二项是组间方差（条件期望本身的波动）。
**条件**：各条件期望存在；离散时要求 $P(X=x)>0$。常用于分层抽样、混合分布与递推求期望。`
      }
    };
    Object.keys(U).forEach(function (id) {
      const c = DATA.find(function (x) { return x.id === id; });
      if (c) Object.assign(c, U[id]);
    });
  })();

  DATA.push(
    F('nc25', 'numchar', R`离散型条件期望`,
      R`离散型随机变量的条件期望如何定义与计算？`,
      R`设 $P(X=x_i)>0$，在 $X=x_i$ 下 $Y$ 的条件分布为
$$P(Y=y_j\mid X=x_i)=\frac{P(X=x_i,Y=y_j)}{P(X=x_i)},$$
则条件期望
$$E(Y\mid X=x_i)=\sum_j y_j\,P(Y=y_j\mid X=x_i).$$
对 $Y$ 的函数 $g(Y)$，把 $y_j$ 换成 $g(y_j)$ 再求和；$P(X=x_i)=0$ 时该条件期望无定义。`),
    F('nc26', 'numchar', R`条件期望的性质`,
      R`条件期望有哪些常用性质？`,
      R`- 线性：$E(aY+bZ\mid X)=aE(Y\mid X)+bE(Z\mid X)$；
- 取出已知：$E(g(X)Y\mid X)=g(X)E(Y\mid X)$；
- 塔性质：$E[E(Y\mid X)]=E(Y)$；若 $Z$ 是 $X$ 的函数，则 $E[E(Y\mid X)\mid Z]=E(Y\mid Z)$；
- 独立：$X$ 与 $Y$ 独立时 $E(Y\mid X)=E(Y)$；
- 保号与绝对值：$Y\ge0\Rightarrow E(Y\mid X)\ge0$，且 $|E(Y\mid X)|\le E(|Y|\mid X)$。`),
    F('nc27', 'numchar', R`条件方差`,
      R`条件方差如何定义？全方差公式如何分解？`,
      R`$$D(Y\mid X=x)=E(Y^{2}\mid X=x)-[E(Y\mid X=x)]^{2}.$$
全方差公式：
$$D(Y)=E[D(Y\mid X)]+D[E(Y\mid X)],$$
第一项为组内方差的条件期望，第二项为组间方差（条件期望的波动）。$D(Y\mid X)$ 本身也是随机变量。`),
    F('nc28', 'numchar', R`条件期望作为最佳预测`,
      R`为什么条件期望是最小均方误差预测？`,
      R`对任意函数 $g(X)$，
$$E[(Y-g(X))^{2}]=E[(Y-E(Y\mid X))^{2}]+E[(E(Y\mid X)-g(X))^{2}]\ge E[(Y-E(Y\mid X))^{2}].$$
故 $g(X)=E(Y\mid X)$ 时均方误差最小；条件期望是 $Y$ 在 $X$ 信息集上的正交投影，残差 $Y-E(Y\mid X)$ 与 $X$ 的任何函数不相关。`),
    F('mv16', 'multidim', R`条件分布函数`,
      R`条件分布函数如何统一表示离散与连续情形？`,
      R`$$F(y\mid x)=P(Y\le y\mid X=x).$$
离散：$F(y\mid x)=\sum_{y_j\le y}P(Y=y_j\mid X=x)$；
连续：$F(y\mid x)=\int_{-\infty}^{y}f(t\mid x)\,dt$。
条件分布函数对 $y$ 仍满足分布函数的性质；由它可统一求条件期望 $E(Y\mid X=x)=\int y\,dF(y\mid x)$（离散求和、连续积分）。`),
    F('ts10', 'numchar', R`条件期望计算流程`,
      R`求条件期望与条件方差的通用流程是什么？`,
      R`1. 先判 $X$ 是离散还是连续，写出条件分布律或条件密度；
2. 离散：$E(Y\mid X=x_i)=\sum_j y_j p_{ij}/p_{i\cdot}$；连续：$\int y f(y\mid x)\,dy$；
3. 求 $E(Y)$ 用全期望 $E(Y)=E[E(Y\mid X)]$，按 $X$ 分层加权；
4. 求 $D(Y)$ 用全方差 $D(Y)=E[D(Y\mid X)]+D[E(Y\mid X)]$；
5. 只求数字特征时优先用对称性、独立性与已知分布，避免硬算积分。`)
  );
  META['nc25'] = [5, '考点·离散条件期望'];
  META['nc26'] = [5, '考点·条件期望性质'];
  META['nc27'] = [4, '考点·条件方差'];
  META['nc28'] = [4, '考点·最佳预测'];
  META['mv16'] = [3, '概念·条件分布函数'];
  META['ts10'] = [5, '方法·条件期望流程'];
  META['nc11'] = [5, '考点·连续条件期望'];
  META['ss01'] = [5, '考点·全期望与全方差'];
  t199Link('nc25', 'mv03', '前置');
  t199Link('nc25', 'nc01', '前置');
  t199Link('nc11', 'mv10', '前置');
  t199Link('nc26', 'nc25', '前置');
  t199Link('nc27', 'nc26', '前置');
  t199Link('nc27', 'nc04', '前置');
  t199Link('nc28', 'nc26', '前置');
  t199Link('mv16', 'mv03', '前置');
  t199Link('mv16', 'mv10', '前置');
  t199Link('ts10', 'nc25', '前置');
  t199Link('ts10', 'nc11', '前置');
  t199Link('ts10', 'ss01', '前置');
  t199Link('nc26', 'ss01', '前置');
  ['nc25','nc26','nc27','nc28','mv16'].forEach(function (id) { const c = DATA.find(function (x) { return x.id === id; }); if (c) c.ctype = 'concept'; });
  const ts10c = DATA.find(function (x) { return x.id === 'ts10'; }); if (ts10c) ts10c.ctype = 'procedure';

  // 归档卡不参与展示：清掉指向归档卡的关联边，避免详情页跳到已隐藏的卡
  Object.keys(REL).forEach(function (from) {
    if (!REL[from]) return;
    REL[from] = REL[from].filter(function (r) {
      var t = DATA.find(function (x) { return x.id === r.to; });
      return !(t && t.archived);
    });
  });
  // ===== T221 统计：补条件-全概率的连续版本、正态近似修正、检验对偶、共轭先验、双因素与残差诊断、三条流程 =====
  DATA.push(
    F('pb19', 'prob_basic', R`连续型全概率公式与混合情形`,
      R`全概率公式在 $X$ 为连续型时怎么写？离散与连续混合时呢？`,
      R`**连续型**：若 $X$ 有密度 $f_X$，事件可写成 $\{Y\in B\}$，则
$$P(Y\in B)=\int_{-\infty}^{+\infty}P(Y\in B\mid X=x)f_X(x)\,dx,$$
等价地 $f_Y(y)=\int_{-\infty}^{+\infty}f_{Y\mid X}(y\mid x)f_X(x)\,dx$。
**离散型对照**：$P(Y\in B)=\sum_iP(Y\in B\mid X=x_i)P(X=x_i)$。
**混合情形**：$X$ 离散、$Y$ 连续时按 $X$ 的取值分层，每层用条件密度；如 $Y\mid X=x_i\sim N(\mu_i,\sigma_i^2)$，则 $f_Y(y)=\sum_i p_i\varphi_i(y)$ 为混合正态。
**用途**：分层抽样、随机参数模型、可靠性中的混合寿命。
**易错**：连续型不能写成 $\sum_iP(\cdot\mid X=x_i)P(X=x_i)$，因为单点概率为 $0$；条件密度要求 $f_X(x)>0$。`),
    F('ll14', 'limit', R`二项分布的正态近似与连续性修正`,
      R`二项分布何时可用正态近似？连续性修正怎么加？`,
      R`**适用条件**：$X\sim B(n,p)$，当 $np\ge5$ 且 $n(1-p)\ge5$ 时，
$$\frac{X-np}{\sqrt{np(1-p)}}\approx N(0,1).$$
**连续性修正**：把离散点 $k$ 看成区间 $[k-0.5,k+0.5]$：
$$P(X\le k)\approx\Phi\left(\frac{k+0.5-np}{\sqrt{np(1-p)}}\right),$$
$$P(X\ge k)\approx1-\Phi\left(\frac{k-0.5-np}{\sqrt{np(1-p)}}\right),$$
$$P(a\le X\le b)\approx\Phi\left(\frac{b+0.5-np}{\sqrt{np(1-p)}}\right)-\Phi\left(\frac{a-0.5-np}{\sqrt{np(1-p)}}\right).$$
**为什么**：不加修正会把阶梯形分布当成连续分布，边界概率系统性偏大或偏小。
**边界**：$p$ 接近 $0$ 或 $1$ 时改用泊松近似 $\lambda=np$；连续性修正只对离散分布，不对连续分布使用。`),
    F('test20', 'testing', R`置信区间与假设检验的对偶`,
      R`置信区间与假设检验有什么对偶关系？如何互推？`,
      R`**对偶命题**：对 $H_0:\theta=\theta_0$ 的双侧检验（显著性水平 $\alpha$），不拒绝 $\theta_0$ 当且仅当 $\theta_0$ 落在参数 $\theta$ 的 $1-\alpha$ 置信区间内。
**由检验反推区间**：若接受域为 $\{\theta_0:|T(\theta_0)|\le c\}$，把 $\theta_0$ 换成 $\theta$ 解不等式，即得置信区间。
**由区间判检验**：算出 CI 后看 $\theta_0$ 是否在区间内，等价于看 $p$ 值是否大于 $\alpha$。
**单侧对应**：单侧检验对应单侧置信限（下限或上限），不是双侧区间；把单侧检验的接受域解出来即得单侧限。
**用途**：真题常要求“由区间判断显著性”（如配对 $t$ 检验），比另算 $p$ 值快。
**易错**：区间包含 $\theta_0$ 是“不拒绝”，不是“接受”；多重比较时逐一对每个 $\theta_0$ 用同一 $\alpha$ 会放大第一类错误。`),
    F('est37', 'estimation', R`共轭先验：正态-正态与伽马-泊松`,
      R`正态均值、泊松强度的共轭先验分别是什么？后验如何更新？`,
      R`**正态-正态**：$X_i\sim N(\mu,\sigma^2)$，$\sigma^2$ 已知，先验 $\mu\sim N(\mu_0,\tau^2)$，则
$$\mu\mid x\sim N\left(\frac{\frac{n\bar x}{\sigma^2}+\frac{\mu_0}{\tau^2}}{\frac n{\sigma^2}+\frac1{\tau^2}},\ \left(\frac n{\sigma^2}+\frac1{\tau^2}\right)^{-1}\right).$$
后验均值是样本均值与先验均值按**精度**（方差的倒数）加权，不是简单平均。
**伽马-泊松**：$X_i\sim P(\lambda)$，先验 $\lambda\sim\Gamma(\alpha,\beta)$（率参数），则
$$\lambda\mid x\sim\Gamma\left(\alpha+\sum_{i=1}^n x_i,\ \beta+n\right).$$
**Beta-二项**：$X\sim B(n,p)$，$p\sim\mathrm{Beta}(a,b)$，则 $p\mid x\sim\mathrm{Beta}(a+x,b+n-x)$。
**要点**：共轭先验使后验同族；后验参数等于先验参数加数据充分统计量；正态均值用精度加权。
**易错**：伽马分布的形状、率参数化要与教材统一；后验方差小于先验与似然的方差。`),
    F('reg18', 'regress', R`残差诊断与异常值`,
      R`回归残差图能诊断哪些问题？异常值、杠杆值与 Cook 距离怎么用？`,
      R`**残差**：$e_i=y_i-\hat y_i$；标准化残差 $r_i=\dfrac{e_i}{s\sqrt{1-h_{ii}}}$，$h_{ii}$ 为杠杆值。
**残差图**：$e_i$ 对 $\hat y_i$ 或 $x_i$ 作图——漏斗形说明异方差；曲线说明设定偏误（漏非线性项）；周期性说明自相关；个别远离点说明异常值。
**杠杆值**：$0\le h_{ii}\le1$，$\sum_i h_{ii}=p$；$h_{ii}>\dfrac{2p}{n}$ 视为高杠杆。
**Cook 距离**：$$D_i=\frac{e_i^2}{p s^2}\cdot\frac{h_{ii}}{(1-h_{ii})^2},$$
$D_i>1$（或 $>4/n$）提示强影响点。
**处理**：先核查数据错误；异方差用稳健标准误或 WLS；设定偏误补变量、加非线性项；异常值报告敏感性，不盲目删除。
**易错**：异常值是大残差，高杠杆是 $x$ 极端，强影响点两者兼有；删点前后要报告系数变化。`),
    F('reg19', 'regress', R`双因素方差分析与交互作用`,
      R`双因素方差分析的模型、自由度与 $F$ 检验如何写？交互作用显著说明什么？`,
      R`**模型**：$y_{ijk}=\mu+\alpha_i+\beta_j+(\alpha\beta)_{ij}+\varepsilon_{ijk}$，$i=1,\dots,r$，$j=1,\dots,m$，$k=1,\dots,l$。
**平方和**：$SST=SSA+SSB+SSAB+SSE$。
**自由度**：$df_A=r-1$，$df_B=m-1$，$df_{AB}=(r-1)(m-1)$，$df_E=rm(l-1)$，$df_T=n-1$（$n=rml$）。
**均方与 $F$**：$MS=SS/df$；$F_A=MSA/MSE$，$F_B=MSB/MSE$，$F_{AB}=MSAB/MSE$。
**交互作用**：$F_{AB}$ 显著说明一个因素的效果依赖另一个因素的水平，此时不能只解释主效应，应做简单效应分析或画交互图。
**无重复**（$l=1$）：$df_E=0$，无法估计交互项，只能假定无交互。
**易错**：自由度要与总样本数配平；交互项平方和不能并进残差；主效应显著但交互也显著时，主效应解释要谨慎。`),
    F('ts11', 'regress', R`时间序列建模流程`,
      R`给一组时间序列，从平稳性检验到预测的标准流程是什么？`,
      R`① 画图与平稳性：时序图、ACF；ADF 单位根检验。非平稳先差分（$d$ 阶）或取对数，得 ARIMA$(p,d,q)$。
② 定阶：AR$(p)$ 的 PACF 在 $p$ 阶截尾、ACF 拖尾；MA$(q)$ 的 ACF 在 $q$ 阶截尾、PACF 拖尾；ARMA 两者都拖尾，用 AIC/BIC 比较。
③ 估计：OLS 或极大似然估计 ARMA 系数，检验系数显著性。
④ 诊断：残差白噪声检验（Ljung-Box），ACF/PACF 无显著尖峰；否则回到 ②。
⑤ 预测：用估计方程递推，给出点预测与预测区间；平稳序列的长期预测收敛到均值。
**易错**：先定阶后检验平稳性会得到伪回归；单位根检验式要含常数、趋势；AIC/BIC 只能在同阶差分、同样样本上比较。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('ts12', 'estimation', R`充分统计量与 UMVUE 求解流程`,
      R`求充分统计量、判断完备性、构造 UMVUE 的标准流程是什么？`,
      R`① 写联合分布：$f(x;\theta)=\prod_{i=1}^n f(x_i;\theta)$，整理成 $g(T(x);\theta)h(x)$。
② 因子分解：能分解则 $T$ 充分；指数族 $\exp\{\sum_i\eta_i(\theta)T_i(x)-A(\theta)\}h(x)$ 的自然统计量充分。
③ 判完备：若 $E_\theta[g(T)]=0$ 对一切 $\theta$ 推出 $g=0$（几乎处处），则 $T$ 完备；指数族在参数空间有内点时为完备充分。
④ 构造无偏估计：找 $T$ 的函数 $h(T)$ 使 $E[h(T)]=\theta$（或 $g(\theta)$），由 Lehmann-Scheffé 定理，它就是 UMVUE。
⑤ 改进已有估计：用 Rao-Blackwell 取 $E(\hat\theta\mid T)$，保持无偏且方差下降。
⑥ 验证：与 C-R 下界比较，达界即有效；未达界也可能仍是 UMVUE。
**易错**：充分统计量不唯一（一一变换仍充分）；完备性依赖参数空间；条件期望要能算出。`),
    F('ts13', 'estimation', R`贝叶斯推断流程`,
      R`贝叶斯点估计与可信区间的标准计算流程是什么？`,
      R`① 定先验：按参数范围选共轭先验（Beta-二项、正态-正态、伽马-泊松），写出 $\pi(\theta)$。
② 写似然：$L(\theta)=f(x\mid\theta)=\prod_i f(x_i\mid\theta)$。
③ 求后验：$\pi(\theta\mid x)\propto L(\theta)\pi(\theta)$，配成已知分布或数值归一化。
④ 点估计：后验均值（平方损失）、后验中位数（绝对损失）、后验众数（0-1 损失）；同时报告后验标准差。
⑤ 区间：等尾可信区间取 $\alpha/2$ 与 $1-\alpha/2$ 分位数；HPD 区间取后验密度最高的区域。
⑥ 预测：后验预测 $f(y\mid x)=\int f(y\mid\theta)\pi(\theta\mid x)\,d\theta$。
**易错**：可信区间是参数的后验概率区间，不是频率派置信区间；先验影响小样本后验；后验众数不等于后验均值。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`)
  );
  META['pb19'] = [5, '考点·连续型全概率'];
  META['ll14'] = [4, '考点·正态近似修正'];
  META['test20'] = [5, '考点·区间与检验对偶'];
  META['est37'] = [4, '考点·共轭先验'];
  META['reg18'] = [4, '方法·残差诊断'];
  META['reg19'] = [4, '考点·双因素方差'];
  META['ts11'] = [5, '流程·时间序列建模'];
  META['ts12'] = [5, '流程·充分统计量与 UMVUE'];
  META['ts13'] = [4, '流程·贝叶斯推断'];
  t199Link('pb19', 'pb06', '前置');
  t199Link('pb06', 'pb19', '延伸');
  t199Link('pb19', 'mv10', '前置');
  t199Link('ll14', 'll05', '前置');
  t199Link('ll05', 'll14', '延伸');
  t199Link('ll14', 'rv12', '前置');
  t199Link('test20', 'est07', '前置');
  t199Link('est07', 'test20', '延伸');
  t199Link('test20', 'test05', '前置');
  t199Link('est37', 'est30', '前置');
  t199Link('est30', 'est37', '延伸');
  t199Link('est37', 'sx04', '前置');
  t199Link('reg19', 'reg01', '前置');
  t199Link('reg01', 'reg19', '延伸');
  t199Link('reg19', 'reg02', '前置');
  t199Link('reg18', 'reg05', '前置');
  t199Link('reg05', 'reg18', '延伸');
  t199Link('reg18', 'jj08', '前置');
  t199Link('ts11', 'ss15', '前置');
  t199Link('ss15', 'ts11', '延伸');
  t199Link('ts11', 'ss04', '前置');
  t199Link('ts12', 'xt04', '前置');
  t199Link('xt04', 'ts12', '延伸');
  t199Link('ts12', 'xt06', '前置');
  t199Link('ts13', 'sx04', '前置');
  t199Link('sx04', 'ts13', '延伸');
  t199Link('ts13', 'est31', '前置');
  ['ts11','ts12','ts13'].forEach(function (id) { const c = DATA.find(function (x) { return x.id === id; }); if (c) c.ctype = 'procedure'; });

  // ===== T221 补缺：两总体比例差的检验与区间（单样本比例卡 sy02 的对偶缺口） =====
  DATA.push(
    F('test21', 'testing', R`两总体比例差的检验与区间`,
      R`比较两个总体的比例 $p_1,p_2$，检验与区间怎么做？`,
      R`**检验** $H_0:p_1=p_2$：用合并比例
$$\hat p=\frac{x_1+x_2}{n_1+n_2},\qquad Z=\frac{\hat p_1-\hat p_2}{\sqrt{\hat p(1-\hat p)\left(\frac1{n_1}+\frac1{n_2}\right)}}\approx N(0,1).$$
**区间**（不假设相等，标准误不合并）：
$$(\hat p_1-\hat p_2)\pm z_{\alpha/2}\sqrt{\frac{\hat p_1(1-\hat p_1)}{n_1}+\frac{\hat p_2(1-\hat p_2)}{n_2}}.$$
**条件**：各组 $n_i\hat p_i\ge5$ 且 $n_i(1-\hat p_i)\ge5$；不满足时改用精确检验。
**与单样本对照**：单样本用 $\sqrt{p_0(1-p_0)/n}$，双样本检验用合并比例、区间用各自比例——检验与区间的标准误口径不同，别混用。
**易错**：检验用合并、区间不合并；比例是计数除以样本量，不是百分比；双侧与单侧的拒绝域按方向取分位数。`)
  );
  META['test21'] = [4, '考点·两比例差'];
  t199Link('test21', 'sy02', '前置');
  t199Link('sy02', 'test21', '延伸');
  t199Link('test21', 'test06', '前置');
  (function () { const c = DATA.find(function (x) { return x.id === 'test21'; }); if (c) c.ctype = 'concept'; })();

  // 描述统计接入主图：残差诊断依赖离散程度度量
  t199Link('reg18', 'de02', '前置');
  t199Link('de02', 'reg18', '延伸');
  // ===== T222 统计多问卡拆分（第一批 24 张） =====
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

    // est02 无偏估计的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'est02'; }); if (c) Object.assign(c, { title: R`无偏估计的定义`, front: R`什么是无偏估计？`, back: R`若 $E(\hat\theta)=\theta$ 对一切 $\theta$ 成立，则 $\hat\theta$ 是 $\theta$ 的无偏估计；偏差为 $E(\hat\theta)-\theta$。
样本方差 $S^{2}=\frac1{n-1}\sum(X_i-\bar X)^{2}$ 是 $\sigma^{2}$ 的无偏估计；分母取 $n$ 的版本期望偏低 $\sigma^{2}/n$。` }); })();
    put('est02-q2', 'estimation', R`无偏、有效与一致的区别`, R`无偏性与一致性、有效性有什么区别？`, R`无偏性看期望，有效性看方差，一致性看 $n\to\infty$ 时依概率收敛。
无偏不一定一致，一致也不一定无偏（可渐近无偏）。`, R`拆分·无偏、有效与一致的区别`);
    t222Link('est02', 'est02-q2');

    // ll01 切比雪夫大数定律的条件与结论
    (function () { var c = DATA.find(function (x) { return x.id === 'll01'; }); if (c) Object.assign(c, { title: R`切比雪夫大数定律的条件与结论`, front: R`切比雪夫大数定律的条件与结论式是什么？`, back: R`设 $\{X_n\}$ 两两不相关且方差一致有界（$D(X_n)\le C$），则
$$\frac1n\sum_{i=1}^{n}X_i-\frac1n\sum_{i=1}^{n}E(X_i)\xrightarrow{P}0.$$
特别地，$X_i$ 独立同分布时 $\bar X\xrightarrow{P}\mu$。` }); })();
    put('ll01-q2', 'limit', R`切比雪夫大数定律的证明骨架`, R`切比雪夫大数定律的证明骨架是什么？`, R`$$D(\bar X)=\frac1{n^{2}}\sum_iD(X_i)\le\frac C n\to0,$$
再由切比雪夫不等式
$$P(|\bar X-E\bar X|\ge\varepsilon)\le\frac{D(\bar X)}{\varepsilon^{2}}\to0.$$`, R`拆分·切比雪夫大数定律的证明骨架`);
    t222Link('ll01', 'll01-q2');

    // ll01-2 大数定律家族的区分
    (function () { var c = DATA.find(function (x) { return x.id === 'll01-2'; }); if (c) Object.assign(c, { title: R`大数定律家族的区分`, front: R`马尔可夫、辛钦、伯努利、强大数定律与切比雪夫型怎么区分？`, back: R`条件由弱到强：
① **马尔可夫**：只要 $\frac1{n^{2}}D(\sum_iX_i)\to0$；
② **切比雪夫型**：两两不相关 + 方差一致有界；
③ **辛钦**：i.i.d. 且 $E|X_1|<\infty$（不要求方差存在）；
④ **伯努利**：频率依概率收敛到概率。
把结论加强为几乎必然收敛的是**强大数定律**；依概率收敛与几乎必然收敛不同。` }); })();
    put('ll01-2-q2', 'limit', R`大数定律的常见考法`, R`大数定律的常见考法是什么？`, R`① 给出相关结构（如 $\rho_{ij}$ 只与 $|i-j|$ 有关）判断满足哪条定律；
② $P(X_n=\pm n^{\delta})=\frac12$ 型：$D(X_n)=n^{2\delta}$，需 $\frac1{n^{2}}\sum_i i^{2\delta}$ 收敛，即 $2\delta-1<0\Rightarrow\delta<\frac12$。`, R`拆分·大数定律的常见考法`);
    t222Link('ll01-2', 'll01-2-q2');

    // ll06-2 LLN 与 CLT 的用法
    (function () { var c = DATA.find(function (x) { return x.id === 'll06-2'; }); if (c) Object.assign(c, { title: R`LLN 与 CLT 的用法`, front: R`大数定律与中心极限定理各用在什么场合？`, back: R`LLN 用于说明估计量相合、频率稳定等定性结论；CLT 用于近似计算大样本概率与构造近似区间（离散情形加连续性校正 $\pm\frac12$）。
LLN 说 $\bar X$ 向常数收敛，波动尺度 $O(1)$；CLT 说 $\sqrt n$ 标准化后渐近正态，尺度 $\sqrt n$。` }); })();
    put('ll06-2-q2', 'limit', R`LLN 与 CLT 的常见误读`, R`大数定律与中心极限定理的常见误读有哪些？`, R`① 「$n$ 大 ⇒ 原数据服从正态」——错，是标准化的均值渐近正态；
② CLT 要求有限方差，$\sigma^{2}=\infty$ 时不能套用；
③ 依分布收敛到常数蕴含依概率收敛，但反之不成立。`, R`拆分·LLN 与 CLT 的常见误读`);
    t222Link('ll06-2', 'll06-2-q2');

    // ll07-2 切比雪夫不等式的高频用法
    (function () { var c = DATA.find(function (x) { return x.id === 'll07-2'; }); if (c) Object.assign(c, { title: R`切比雪夫不等式的高频用法`, front: R`切比雪夫不等式有哪些高频用法？`, back: R`① 上界估计：$P(|X-\mu|\ge k\sigma)\le1/k^{2}$；
② 求样本量：$P(|\bar X-\mu|\ge\varepsilon)\le\frac{\sigma^{2}}{n\varepsilon^{2}}\le\alpha\Rightarrow n\ge\frac{\sigma^{2}}{\alpha\varepsilon^{2}}$；
③ 证明切比雪夫大数定律；
④ 与已知分布的真实概率对比，判断上界是否可用。` }); })();
    put('ll07-2-q2', 'limit', R`切比雪夫不等式的界为什么松`, R`为什么说切比雪夫不等式给出的界很松？`, R`它只利用均值与方差，不利用分布形状；正态 $k=3$ 时真实尾概率约 $0.0027$，而界为 $1/9\approx0.111$。
等号在两点分布处取得，所以界可达到，但一般分布下仍偏松，只适合粗估。`, R`拆分·切比雪夫不等式的界为什么松`);
    t222Link('ll07-2', 'll07-2-q2');

    // mv13 二维正态的不相关与独立
    (function () { var c = DATA.find(function (x) { return x.id === 'mv13'; }); if (c) Object.assign(c, { title: R`二维正态的不相关与独立`, front: R`二维正态下「不相关」与「独立」是什么关系？`, back: R`对二维正态，**不相关 ⇔ 独立**（$\rho=0$ 即独立）——这是一般随机变量不具备的性质。` }); })();
    put('mv13-q2', 'multidim', R`二维正态的线性组合`, R`二维正态的线性组合服从什么分布？`, R`仍为正态：
$$aX+bY\sim N\left(a\mu_1+b\mu_2,\ a^{2}\sigma_1^{2}+b^{2}\sigma_2^{2}+2ab\rho\sigma_1\sigma_2\right).$$
边缘分布仍正态：$X\sim N(\mu_1,\sigma_1^{2})$、$Y\sim N(\mu_2,\sigma_2^{2})$，$\rho$ 只影响相依结构。`, R`拆分·二维正态的线性组合`);
    t222Link('mv13', 'mv13-q2');

    // mv14 联合分布函数的性质
    (function () { var c = DATA.find(function (x) { return x.id === 'mv14'; }); if (c) Object.assign(c, { title: R`联合分布函数的性质`, front: R`联合分布函数有哪些性质？`, back: R`对每个变量单调不减、右连续；$F(-\infty,y)=F(x,-\infty)=0$，$F(+\infty,+\infty)=1$。` }); })();
    put('mv14-q2', 'multidim', R`联合分布函数的矩形概率`, R`如何用联合分布函数计算矩形概率？`, R`$$P(a<X\le b,\ c<Y\le d)=F(b,d)-F(a,d)-F(b,c)+F(a,c),$$
四个顶点交替加减。
离散型更常用联合分布律表格：边缘分布律按行/列求和，条件分布律用联合除以边缘。`, R`拆分·联合分布函数的矩形概率`);
    t222Link('mv14', 'mv14-q2');

    // pb01 样本空间与随机事件
    (function () { var c = DATA.find(function (x) { return x.id === 'pb01'; }); if (c) Object.assign(c, { title: R`样本空间与随机事件`, front: R`什么是样本空间与随机事件？`, back: R`**样本空间 $\Omega$**：一次试验中所有可能结果的集合，每个结果称样本点 $\omega$；随机事件是 $\Omega$ 的子集，试验结果属于该子集时称事件发生。` }); })();
    put('pb01-q2', 'prob_basic', R`事件的关系与运算`, R`事件间有哪些关系与运算？`, R`① 基本事件：单个样本点；必然事件 $\Omega$；不可能事件 $\varnothing$；
② 运算：交 $AB$、并 $A\cup B$、差 $A-B$、对立 $\bar A$；
③ 关系：$A\subset B$；$AB=\varnothing$ 称互斥；若还有 $A\cup B=\Omega$ 则称对立；
④ 对偶律：$\overline{A\cup B}=\bar A\bar B$、$\overline{AB}=\bar A\cup\bar B$。`, R`拆分·事件的关系与运算`);
    t222Link('pb01', 'pb01-q2');

    // pb01-2 事件运算与对偶律
    (function () { var c = DATA.find(function (x) { return x.id === 'pb01-2'; }); if (c) Object.assign(c, { title: R`事件运算与对偶律`, front: R`事件运算与对偶律怎么用？`, back: R`交 $AB$＝同时发生；并 $A\cup B$＝至少一个发生；差 $A-B=A\bar B$；对立 $\bar A$＝$A$ 不发生。
对偶律：$\overline{A\cup B}=\bar A\bar B$、$\overline{AB}=\bar A\cup\bar B$——「至少一个发生」的对立是「都不发生」。
求「至少一个发生」的概率常用对偶律转成「都不发生」再算。` }); })();
    put('pb01-2-q2', 'prob_basic', R`互斥与对立的区分`, R`「互斥」与「对立」怎么区分？`, R`$AB=\varnothing$ 只说明不能同时发生；对立还要求 $A\cup B=\Omega$（合起来覆盖全部结果），即 $B=\bar A$。
判断时先看能否同时发生，再看并是否为 $\Omega$。`, R`拆分·互斥与对立的区分`);
    t222Link('pb01-2', 'pb01-2-q2');

    // reg05 最小二乘估计的求解
    (function () { var c = DATA.find(function (x) { return x.id === 'reg05'; }); if (c) Object.assign(c, { title: R`最小二乘估计的求解`, front: R`最小二乘估计（LSE）怎么求？`, back: R`最小化 $RSS(\beta)=\|Y-X\beta\|^{2}$，正规方程 $X'X\beta=X'Y$，故
$$\hat\beta=(X'X)^{-1}X'Y$$
（$X$ 列满秩）。
一元：$\hat\beta_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^{2}}$，$\hat\beta_0=\bar y-\hat\beta_1\bar x$。` }); })();
    put('reg05-q2', 'regress', R`最小二乘估计的性质`, R`最小二乘估计有哪些基本性质？`, R`残差和为零、残差与 $X$ 各列正交、$\hat Y$ 是 $Y$ 在 $X$ 列空间的投影。
无偏：$E(\hat\beta\mid X)=\beta$（需 $E(\varepsilon\mid X)=0$）；$\operatorname{Var}(\hat\beta\mid X)=\sigma^{2}(X'X)^{-1}$。`, R`拆分·最小二乘估计的性质`);
    t222Link('reg05', 'reg05-q2');

    // rv02 分布函数的性质
    (function () { var c = DATA.find(function (x) { return x.id === 'rv02'; }); if (c) Object.assign(c, { title: R`分布函数的性质`, front: R`分布函数有哪些性质？`, back: R`① 单调不减、右连续（$F(x+)=F(x)$）；$F(-\infty)=0$、$F(+\infty)=1$、$0\le F(x)\le1$。` }); })();
    put('rv02-q2', 'dist', R`由分布函数求概率`, R`由分布函数能得到哪些概率？`, R`$$P(a<X\le b)=F(b)-F(a);$$
跳跃量 $F(x)-F(x-)=P(X=x)$。
连续型 $F'(x)=f(x)$（几乎处处），反之 $F(x)=\int_{-\infty}^{x}f(t)\,dt$；求 $Y=g(X)$ 的分布用 $F_Y(y)=P(g(X)\le y)$。`, R`拆分·由分布函数求概率`);
    t222Link('rv02', 'rv02-q2');

    // sx03-2 C-R 下界的达界条件
    (function () { var c = DATA.find(function (x) { return x.id === 'sx03-2'; }); if (c) Object.assign(c, { title: R`C-R 下界的达界条件`, front: R`无偏估计何时达到 C-R 下界？`, back: R`无偏估计 $\hat\theta$ 的方差达到 $\frac1{nI(\theta)}$ 时称为**有效估计**，此时它必是 UMVUE。
达界的充要条件：得分函数可写成
$$\frac{\partial}{\partial\theta}\ln L(\theta;x)=a(\theta)[\hat\theta-\theta],$$
即似然对 $\theta$ 的依赖只通过 $\hat\theta$ 体现；指数族是典型场景。` }); })();
    put('sx03-2-q2', 'estimation', R`C-R 正则条件的作用`, R`C-R 的正则条件能省掉吗？`, R`不能。$U(0,\theta)$ 的支撑含 $\theta$，C-R 不适用、无有效估计，需改用充分完全统计量 + Rao-Blackwell / Lehmann-Scheffé 求 UMVUE。
达界是识别工具，不保证任何无偏估计都能达界；与「渐近有效」也不同。`, R`拆分·C-R 正则条件的作用`);
    t222Link('sx03-2', 'sx03-2-q2');

    // test03 两类错误的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'test03'; }); if (c) Object.assign(c, { title: R`两类错误的定义`, front: R`假设检验中的两类错误是什么？`, back: R`**第一类错误（弃真）**：$H_0$ 为真却拒绝，概率为显著性水平 $\alpha$。
**第二类错误（取伪）**：$H_0$ 为假却接受，概率为 $\beta$；$1-\beta$ 为检验功效。` }); })();
    put('test03-q2', 'testing', R`两类错误的控制`, R`两类错误如何控制？`, R`样本量固定时，减小 $\alpha$ 通常使 $\beta$ 增大；要同时减小两类错误，只能增大样本量或提高效应量。
做法：先固定 $\alpha$（常用 0.05 或 0.01），再在备择假设下计算功效，按目标功效反推样本量。`, R`拆分·两类错误的控制`);
    t222Link('test03', 'test03-q2');

    // test15 检验功效的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'test15'; }); if (c) Object.assign(c, { title: R`检验功效的定义`, front: R`检验功效是什么？`, back: R`$$1-\beta=P(\text{拒绝 }H_0\mid H_1\text{ 为真}).$$` }); })();
    put('test15-q2', 'testing', R`检验功效的影响因素`, R`检验功效受哪些因素影响？`, R`效应量 $|\mu_1-\mu_0|$ 越大、$\sigma$ 越小、样本量 $n$ 越大、显著性水平 $\alpha$ 越大，功效越高。
样本量设计时先给定 $\alpha$ 与目标功效（常用 0.8），再反推所需样本量。`, R`拆分·检验功效的影响因素`);
    t222Link('test15', 'test15-q2');

    // xr02 似然比检验的定义与统计量
    (function () { var c = DATA.find(function (x) { return x.id === 'xr02'; }); if (c) Object.assign(c, { title: R`似然比检验的定义与统计量`, front: R`似然比检验的定义与统计量是什么？`, back: R`设 $H_0:\theta\in\Theta_0$ 对 $H_1:\theta\in\Theta_1$，似然比统计量
$$\Lambda=\frac{\sup_{\theta\in\Theta_0}L(\theta)}{\sup_{\theta\in\Theta}L(\theta)}=\frac{L(\hat\theta_0)}{L(\hat\theta)}\in[0,1],$$
其中 $\hat\theta$ 为全空间 MLE，$\hat\theta_0$ 为 $H_0$ 约束下的 MLE。` }); })();
    put('xr02-q2', 'testing', R`似然比检验的拒绝域`, R`似然比检验的拒绝域怎么定？`, R`$\Lambda$ 越小样本越不利于 $H_0$，拒绝域为
$$\Lambda<c,$$
$c$ 由显著性水平 $\alpha$ 定。无需构造特定枢轴量，适用于一般复合假设。`, R`拆分·似然比检验的拒绝域`);
    t222Link('xr02', 'xr02-q2');

    // xr02-2 似然比统计量的渐近分布
    (function () { var c = DATA.find(function (x) { return x.id === 'xr02-2'; }); if (c) Object.assign(c, { title: R`似然比统计量的渐近分布`, front: R`似然比统计量的渐近分布是什么？`, back: R`正则条件下，$n$ 充分大时
$$-2\ln\Lambda\xrightarrow{d}\chi^{2}(r),\qquad r=\dim\Theta-\dim\Theta_0,$$
$r$ 是 $H_0$ 下被约束掉的自由参数个数；近似时用 $-2\ln\Lambda$ 而非 $\Lambda$ 本身。` }); })();
    put('xr02-2-q2', 'testing', R`似然比检验与 Neyman-Pearson 的关系`, R`似然比检验与 Neyman-Pearson 引理是什么关系？`, R`似然比检验是 Neyman-Pearson 引理在复合假设下的推广：简单对简单时即为最优势（MP）检验；复合情况常据此构造一致最优（UMP）检验。
小样本用精确分布或模拟定 $c$；大样本查 $\chi^{2}(r)$ 上侧分位数。$r$ 由参数空间维数之差给出，不是样本量。`, R`拆分·似然比检验与 Neyman-Pearson 的关系`);
    t222Link('xr02-2', 'xr02-2-q2');

    // xt04 因子分解定理
    (function () { var c = DATA.find(function (x) { return x.id === 'xt04'; }); if (c) Object.assign(c, { title: R`因子分解定理`, front: R`如何用因子分解定理判断统计量是否充分？`, back: R`$T$ 充分 $\iff$ 联合密度可分解
$$f(x;\theta)=g(T(x),\theta)h(x),$$
$g$ 只含 $T$ 与 $\theta$，$h$ 不含 $\theta$。这是判定充分性的唯一判据。` }); })();
    put('xt04-q2', 'estimation', R`因子分解的判定步骤`, R`用因子分解定理判定充分的步骤是什么？`, R`① 写联合密度 $\prod_i f(x_i;\theta)$；
② 把含 $\theta$ 的因子整理成「$T(x)$ 与 $\theta$」的乘积 $g$；
③ 其余与 $\theta$ 无关者归入 $h$。
例：$f(x;\theta)=\theta(1-\theta)^{x}$，联合密度 $=\theta^{n}(1-\theta)^{\sum x_i}$，故 $T=\sum_iX_i$ 充分。`, R`拆分·因子分解的判定步骤`);
    t222Link('xt04', 'xt04-q2');

    // xt04-2 充分统计量的不唯一与最小充分
    (function () { var c = DATA.find(function (x) { return x.id === 'xt04-2'; }); if (c) Object.assign(c, { title: R`充分统计量的不唯一与最小充分`, front: R`最小充分统计量的定义与判定是什么？`, back: R`不唯一：充分统计量的单值函数仍充分（如 $T=\sum_iX_i$ 与 $\bar X$ 都充分）。
其中「压到最简」的是**最小充分统计量**，由因子分解得到的 $T$ 再取单值函数即得；须按函数关系判断，不能只比维数。` }); })();
    put('xt04-2-q2', 'estimation', R`充分与完全的区别`, R`充分统计量与完全统计量有什么区别？`, R`充分 $\ne$ 完全。完全性是与 $E_\theta[g(T)]=0\ \forall\theta$ 有关的更强条件。
指数族 $f(x;\theta)=h(x)c(\theta)\exp\{\pi(\theta)t(x)\}$ 的 $T=\sum_i t(x_i)$ 充分；指数族还给出完全充分统计量，用于保证 UMVUE 唯一性（Lehmann-Scheffé）与 Basu 定理。`, R`拆分·充分与完全的区别`);
    t222Link('xt04-2', 'xt04-2-q2');

    // xt05 完备统计量的定义与判定
    (function () { var c = DATA.find(function (x) { return x.id === 'xt05'; }); if (c) Object.assign(c, { title: R`完备统计量的定义与判定`, front: R`完备统计量的定义与指数族判定是什么？`, back: R`$T$ 完备：由 $E_\theta[g(T)]=0$ 对一切 $\theta$ 成立，能推出 $g(T)\equiv0$（a.s.）。
单参指数族 $f(x;\theta)=h(x)e^{c(\theta)T(x)+d(\theta)}$，若 $c(\theta)$ 的值域为开区间，则 $T=\sum T(x_i)$ 充分且完备。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('xt05-q2', 'estimation', R`完备统计量与 UMVUE`, R`完备统计量如何与充分统计量配合得到 UMVUE？`, R`若 $T$ 充分且完备，Lehmann-Scheffé 定理：设 $\hat\theta$ 是 $g(\theta)$ 的无偏估计且是 $T$ 的函数，则 $\hat\theta$ 是 $g(\theta)$ 的唯一 UMVUE。
常见：$P(\lambda)$ 的 $\sum X_i$、$B(n,p)$ 的 $\sum X_i$、$Exp(\lambda)$ 的 $\bar X$、$U(0,\theta)$ 的 $X_{(n)}$ 均充分完备。`, R`拆分·完备统计量与 UMVUE`);
    t222Link('xt05', 'xt05-q2');

    // xt08-2 泊松过程的合成与稀疏
    (function () { var c = DATA.find(function (x) { return x.id === 'xt08-2'; }); if (c) Object.assign(c, { title: R`泊松过程的合成与稀疏`, front: R`两个泊松过程相加是什么过程？`, back: R`两个独立泊松过程之和仍为泊松过程，强度相加 $\lambda_1+\lambda_2$。
把一个泊松过程按概率 $p$ 随机稀疏，得到的仍是泊松过程，强度为 $\lambda p$（稀疏性）。` }); })();
    put('xt08-2-q2', 'dist', R`泊松过程的到达间隔与时刻`, R`泊松过程的到达间隔与到达时刻服从什么分布？`, R`相邻到达间隔 $T_i$ 独立同分布 $\sim Exp(\lambda)$；第 $n$ 个到达时刻
$$\tau_n=\sum_{i=1}^{n}T_i\sim\Gamma(n,\lambda).$$
由无记忆性，当前时刻之后「重新开始计时」，与指数间隔互为因果。`, R`拆分·泊松过程的到达间隔与时刻`);
    t222Link('xt08-2', 'xt08-2-q2');

    // xt11 多重共线性的定义与后果
    (function () { var c = DATA.find(function (x) { return x.id === 'xt11'; }); if (c) Object.assign(c, { title: R`多重共线性的定义与后果`, front: R`多重共线性的定义与后果是什么？`, back: R`自变量间存在（近似）线性关系，使 $X^{T}X$ 接近奇异。
OLS 仍无偏，但 $\hat\beta$ 方差放大、估计不稳定、符号可能反常，$t$ 检验失效。` }); })();
    put('xt11-q2', 'regress', R`多重共线性的诊断与处理`, R`多重共线性如何诊断与处理？`, R`诊断：两两相关系数高；$VIF_j=\frac1{1-R_j^{2}}>10$；整体 $F$ 显著而各 $t$ 均不显著。
处理：删/并高相关变量、主成分回归、岭回归、增加样本量。共线性不破坏无偏性，只放大方差。`, R`拆分·多重共线性的诊断与处理`);
    t222Link('xt11', 'xt11-q2');

    // xt13 非参数检验的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'xt13'; }); if (c) Object.assign(c, { title: R`非参数检验的定义`, front: R`什么是非参数检验？`, back: R`不依赖总体分布具体形式的推断，用秩、符号等序信息，对分布形态稳健。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('xt13-q2', 'testing', R`Wilcoxon 秩和检验的统计量`, R`Wilcoxon 秩和检验的统计量怎么写？`, R`$H_0:F_X=F_Y$。合并两样本升序赋秩（相等取平均秩），第一组秩和 $W_X=\sum R(X_i)$；原假设下
$$E(W_X)=\frac{n_1(n_1+n_2+1)}2,\quad \operatorname{Var}(W_X)=\frac{n_1n_2(n_1+n_2+1)}{12}.$$
大样本用 $Z=\frac{W_X-E(W_X)}{\sqrt{\operatorname{Var}(W_X)}}$ 近似 $N(0,1)$；双侧 $|Z|>z_{\alpha/2}$。`, R`拆分·Wilcoxon 秩和检验的统计量`);
    t222Link('xt13', 'xt13-q2');

    // xt14 卡方拟合优度统计量
    (function () { var c = DATA.find(function (x) { return x.id === 'xt14'; }); if (c) Object.assign(c, { title: R`卡方拟合优度统计量`, front: R`分布拟合检验的 $\chi^{2}$ 统计量怎么写？`, back: R`分 $k$ 组，$n_i$ 为观测频数、$np_i$ 为期望频数，
$$\chi^{2}=\sum_{i=1}^{k}\frac{(n_i-np_i)^{2}}{np_i}\sim\chi^{2}(k-1-r),$$
$r$ 为估计的参数个数；要求每格期望频数不小于 5，适合大样本与离散数据。` }); })();
    put('xt14-q2', 'testing', R`卡方与 K-S 检验的取舍`, R`$\chi^{2}$ 与 $K$-$S$ 拟合检验如何取舍？`, R`$K$-$S$：$D_n=\sup_x|F_n(x)-F_0(x)|$，$F_0$ 参数已知时直接用；参数需估计时用 Lilliefors 修正。
取舍：$K$-$S$ 不分组、对小样本更灵敏；$\chi^{2}$ 更通用但依赖分组。自由度别漏减 $r$。`, R`拆分·卡方与 K-S 检验的取舍`);
    t222Link('xt14', 'xt14-q2');

    // xt15-2 2×2 列联表的特殊性
    (function () { var c = DATA.find(function (x) { return x.id === 'xt15-2'; }); if (c) Object.assign(c, { title: R`2×2 列联表的特殊性`, front: R`$2	imes2$ 列联表有什么特殊性？`, back: R`自由度 $=(2-1)(2-1)=1$；可用 Yates 连续性校正：
$$\chi^{2}=\sum_{i,j}\frac{(|N_{ij}-\hat e_{ij}|-\frac12)^{2}}{\hat e_{ij}},$$
因为 $\chi^{2}$ 连续而频数离散，校正后更接近名义水平。` }); })();
    put('xt15-2-q2', 'testing', R`Fisher 精确检验与关联强度`, R`Yates 校正与 Fisher 精确检验分别什么时候用？`, R`一般要求所有 $\hat e_{ij}\ge5$；出现小期望频数时合并类，$2\times2$ 且样本量小则改用 **Fisher 精确检验**。
关联强度：$\varphi=\sqrt{\chi^{2}/N}$（$2\times2$ 与 $\phi$ 系数一致）；$r\\times c$ 表用 Cramér's $V=\sqrt{\chi^{2}/(N\min(m-1,n-1))}$。拒绝独立性只说明有相关，不说明因果。`, R`拆分·Fisher 精确检验与关联强度`);
    t222Link('xt15-2', 'xt15-2-q2');
  })();

  // ===== T222 统计多问卡拆分（第一批 24 张） =====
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

    // est25 EM 算法的 E 步与 M 步
    (function () { var c = DATA.find(function (x) { return x.id === 'est25'; }); if (c) Object.assign(c, { title: R`EM 算法的 E 步与 M 步`, front: R`EM 算法的 E 步与 M 步各做什么？`, back: R`E 步：在给定 $Y$ 与当前 $\theta^{(t)}$ 下求完全数据对数似然 $\ell_c(\theta)=\ln f(Y,Z;\theta)$ 的条件期望
$$Q(\theta\mid\theta^{(t)})=E_{\theta^{(t)}}[\ell_c(\theta)\mid Y].$$
M 步：$\theta^{(t+1)}=\arg\max_\theta Q(\theta\mid\theta^{(t)})$，两步交替至 $Q$ 或观测似然变化小于阈值。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('est25-q2', 'estimation', R`EM 算法为什么收敛`, R`EM 算法为什么迭代能收敛？`, R`每轮观测似然不下降：$L(\theta^{(t+1)})\ge L(\theta^{(t)})$，故收敛；但只保证局部最优或鞍点，初值敏感，宜多组初值取最优。
$Q$ 用当前参数的条件分布求期望，不是观测似然，也不是对 $\theta$ 积分。`, R`拆分·EM 算法为什么收敛`);
    t222Link('est25', 'est25-q2');

    // est27 指数族的标准形式
    (function () { var c = DATA.find(function (x) { return x.id === 'est27'; }); if (c) Object.assign(c, { title: R`指数族的标准形式`, front: R`指数族的标准形式是什么？`, back: R`$$f(x;\theta)=h(x)c(\theta)\exp\left\{\sum_{i=1}^{k}\pi_i(\theta)t_i(x)\right\},$$
$t_i(x)$ 为自然充分统计量，$\pi_i(\theta)$ 为自然参数。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('est27-q2', 'estimation', R`指数族的充分统计量与常见分布`, R`指数族的充分统计量、常见分布归属与好处是什么？`, R`因子分解给出 $T=\sum_j t(X_j)$ 充分；自然参数区域内部时 $T$ 完全充分，是 Lehmann–Scheffé 求 UMVUE 的入口。
常见归属：正态（$\sigma^2$ 已知）、泊松、二项、负二项、指数、伽马、贝塔；$\sigma^2$ 未知的正态族不属。
好处：充分统计量维数固定；期望、方差可由 $\psi(\theta)=\ln c(\theta)$ 的导数得到；共轭先验易找。`, R`拆分·指数族的充分统计量与常见分布`);
    t222Link('est27', 'est27-q2');

    // est29 辅助统计量的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'est29'; }); if (c) Object.assign(c, { title: R`辅助统计量的定义`, front: R`什么是辅助统计量？`, back: R`$A(X)$ 的分布不依赖 $\theta$，不含参数信息，与充分统计量恰好互补。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('est29-q2', 'estimation', R`Basu 定理的条件、结论与边界`, R`Basu 定理的条件、结论与边界是什么？`, R`若 $T$ 是 $\theta$ 的完全充分统计量、$A$ 是辅助统计量，则 $T$ 与 $A$ 相互独立（需正则/可测条件）。
用法：确认 $T$ 充分且完全；证 $A$ 的分布与 $\theta$ 无关；直接得独立。
经典例：正态中 $\bar X$ 与 $S^2$ 独立；$U(0,\theta)$ 中 $X_{(n)}$ 与 $X_{(1)}/X_{(n)}$ 独立。
缺完全性结论不成立；辅助统计量不必充分，充分统计量也不必辅助。`, R`拆分·Basu 定理的条件、结论与边界`);
    t222Link('est29', 'est29-q2');

    // est30 共轭先验的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'est30'; }); if (c) Object.assign(c, { title: R`共轭先验的定义`, front: R`什么是共轭先验？`, back: R`先验与后验同族，则先验为该似然的共轭先验；后验核＝先验核×似然核。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('est30-q2', 'estimation', R`三种共轭先验的后验`, R`Beta–二项、Gamma–泊松、正态–正态的后验各怎么写？`, R`Beta–二项：$\theta\sim Be(a,b)$、$X\mid\theta\sim B(n,\theta)$，成功 $x$ 次 $\Rightarrow\theta\mid x\sim Be(a+x,b+n-x)$，$E(\theta\mid x)=\frac{a+x}{a+b+n}$。
Gamma–泊松：$\lambda\sim Ga(\alpha,\beta)$、$X_i\sim P(\lambda)$ $\Rightarrow\lambda\mid x\sim Ga(\alpha+\sum x_i,\beta+n)$。
正态–正态：均值 $\mu\sim N(\mu_0,\tau^2)$、方差已知时后验仍正态，精度（方差倒数）相加。`, R`拆分·三种共轭先验的后验`);
    t222Link('est30', 'est30-q2');

    // est31 贝叶斯点估计的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'est31'; }); if (c) Object.assign(c, { title: R`贝叶斯点估计的定义`, front: R`贝叶斯点估计怎么定义？`, back: R`$\theta$ 视为随机变量，先验 $\pi(\theta)$ 加样本得后验 $\pi(\theta\mid x)\propto\pi(\theta)L(\theta;x)$。
点估计＝最小后验期望损失：平方损失取后验均值，绝对损失取后验中位数，0-1 损失取后验众数（MAP）。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('est31-q2', 'estimation', R`后验均值、中位数与众数的区别`, R`后验均值、中位数、最大后验有何区别？`, R`后验均值对应平方损失；后验中位数对应绝对损失；后验众数（MAP）对应 0-1 损失，比 MLE 多一个先验项。
后验区间取分位数 $[\theta_{\alpha/2},\theta_{1-\alpha/2}]$，读作「$\theta$ 落入其中的后验概率为 $1-\alpha$」；与频率派置信区间的覆盖率含义不同。`, R`拆分·后验均值、中位数与众数的区别`);
    t222Link('est31', 'est31-q2');

    // jj02-2 雅可比法的四个关键
    (function () { var c = DATA.find(function (x) { return x.id === 'jj02-2'; }); if (c) Object.assign(c, { title: R`雅可比法的四个关键`, front: R`用雅可比法时哪四点最容易错？`, back: R`① 必须取 $|J|$（雅可比绝对值），行列式可能为负；
② 逆变换须唯一，多值时对多个原像分支求和；
③ 新变量的支撑集由原支撑集映射得到，须分段写出；
④ 密度必须写成 $x=h_1(u,v),y=h_2(u,v)$ 的形式再代入，不能留原变量。` }); })();
    put('jj02-2-q2', 'multidim', R`只求 $Z=g(X,Y)$ 时的辅助变量技巧`, R`只求 $Z=g(X,Y)$ 时怎么办？`, R`引入一个便于计算的辅助变量 $W$（如 $W=X$）凑成可逆变换，先求 $f_{Z,W}$，再对 $w$ 积分得 $f_Z(z)$。
注意 $J=\frac{\partial(u,v)}{\partial(x,y)}$ 时公式里要乘它的倒数。`, R`拆分·只求 $Z=g(X,Y)$ 时的辅助变量技巧`);
    t222Link('jj02-2', 'jj02-2-q2');

    // jj08 异方差的诊断
    (function () { var c = DATA.find(function (x) { return x.id === 'jj08'; }); if (c) Object.assign(c, { title: R`异方差的诊断`, front: R`如何诊断异方差？`, back: R`① 残差图：$e_i$ 对 $\hat y_i$（或 $x_i$）散点，若呈漏斗形/喇叭形发散则疑异方差；
② White 检验：辅助回归 $e_i^2$ 对 $x,x^2$ 及交叉项，$W=nR^2\sim\chi^2(p)$，显著则拒绝同方差；
③ 其他：Goldfeld-Quandt 检验、BP 检验。` }); })();
    put('jj08-q2', 'regress', R`异方差对 OLS 的影响`, R`存在异方差时 OLS 会受到什么影响？`, R`OLS 仍无偏且一致，但标准误估计有偏、$t$/$F$ 检验失效，估计不再有效。
异方差不破坏无偏性与一致性，只破坏有效性与标准误的正确性。`, R`拆分·异方差对 OLS 的影响`);
    t222Link('jj08', 'jj08-q2');

    // jj08-2 异方差的 WLS/GLS 修正
    (function () { var c = DATA.find(function (x) { return x.id === 'jj08-2'; }); if (c) Object.assign(c, { title: R`异方差的 WLS/GLS 修正`, front: R`存在异方差时 WLS/GLS 怎么修正？`, back: R`若 $\operatorname{Var}(\varepsilon_i)=\sigma^{2}w_i$ 已知，两端除以 $\sqrt{w_i}$ 再 OLS，等价于最小化 $\sum_i(y_i-\beta_0-\beta_1x_i)^{2}/w_i$；$w_i$ 正确时 WLS 是 BLUE。
权重是 $1/w_i$（方差倒数），不是 $w_i$。` }); })();
    put('jj08-2-q2', 'regress', R`稳健标准误解决什么`, R`稳健标准误解决什么问题？`, R`方差未知时用 White 稳健标准误修正 $t$/$F$，不改系数；或先估 $w_i$ 再做 FGLS。
稳健标准误不消除异方差，也不改变点估计，只让推断在异方差下近似可靠。`, R`拆分·稳健标准误解决什么`);
    t222Link('jj08-2', 'jj08-2-q2');

    // jj09 自相关的定义与后果
    (function () { var c = DATA.find(function (x) { return x.id === 'jj09'; }); if (c) Object.assign(c, { title: R`自相关的定义与后果`, front: R`自相关的定义与后果是什么？`, back: R`$\operatorname{Cov}(\varepsilon_i,\varepsilon_j)\ne0$（$i\ne j$），多见于时间序列，常设 AR(1)：$\varepsilon_i=\rho\varepsilon_{i-1}+u_i$。
后果：OLS 仍无偏但不有效、标准误失准、$t$/$F$ 失效。` }); })();
    put('jj09-q2', 'regress', R`DW 统计量的计算与局限`, R`DW 统计量怎么算、怎么判、有什么局限？`, R`$$d=\frac{\sum_{i=2}^{n}(e_i-e_{i-1})^{2}}{\sum e_i^{2}}\approx2(1-\hat\rho),\quad d\in[0,4].$$
$d\approx2$ 无自相关，$d<d_L$ 正自相关，$d>4-d_L$ 负自相关。
局限：只查一阶；模型含滞后因变量时失效。修正用广义差分、Cochrane–Orcutt、Newey–West 稳健标准误。`, R`拆分·DW 统计量的计算与局限`);
    t222Link('jj09', 'jj09-q2');

    // jj10 内生性的含义与来源
    (function () { var c = DATA.find(function (x) { return x.id === 'jj10'; }); if (c) Object.assign(c, { title: R`内生性的含义与来源`, front: R`内生性的含义与来源是什么？`, back: R`$\operatorname{Cov}(x,\varepsilon)\ne0$，破坏外生条件，OLS 有偏且不一致。
来源：遗漏变量、联立方程、测量误差、反向因果。` }); })();
    put('jj10-q2', 'regress', R`工具变量的两个条件与 2SLS`, R`工具变量与 2SLS 的条件是什么？`, R`① 相关性 $\operatorname{Cov}(Z,x)\ne0$；
② 外生性 $\operatorname{Cov}(Z,\varepsilon)=0$，且 $Z$ 只通过 $x$ 影响 $y$。
2SLS：第一阶段用 $Z$ 回归 $x$ 得 $\hat x$，第二阶段用 $\hat x$ 代回原方程做 OLS；工具多于内生变量时取最佳工具组合。
弱工具造成大偏差；外生性不成立则工具无效。`, R`拆分·工具变量的两个条件与 2SLS`);
    t222Link('jj10', 'jj10-q2');

    // jj12 为什么需要变量选择
    (function () { var c = DATA.find(function (x) { return x.id === 'jj12'; }); if (c) Object.assign(c, { title: R`为什么需要变量选择`, front: R`建立多元回归模型时为什么要进行变量选择？`, back: R`需在解释力与简洁之间权衡：加入多余变量损失自由度、增大估计方差、可能造成共线性，且 $R^2$ 必然虚高；遗漏重要变量产生遗漏变量偏差，估计有偏且不一致。` }); })();
    put('jj12-q2', 'regress', R`选错变量的后果`, R`选错变量有什么后果？`, R`多加无关变量：损失效率、方差变大、共线性，$R^2$ 单调不减造成虚高。
遗漏重要变量：遗漏变量偏差，方向取决于遗漏变量与已含变量的相关性。
用调整 $R^2$、AIC/BIC、$t$/$F$ 检验权衡，不能只看 $R^2$。`, R`拆分·选错变量的后果`);
    t222Link('jj12', 'jj12-q2');

    // jj12-2 向前、向后与逐步选择
    (function () { var c = DATA.find(function (x) { return x.id === 'jj12-2'; }); if (c) Object.assign(c, { title: R`向前、向后与逐步选择`, front: R`向前、向后、逐步选择各怎么做？`, back: R`向前：从常数项起逐个加入最显著变量，直到无可加。
向后：从全模型起逐个剔除最不显著变量，直到剩余都显著。
逐步：前进与后退结合，每加入一个再检验并剔除变得不显著的。` }); })();
    put('jj12-2-q2', 'regress', R`变量选择的判据与风险`, R`变量选择的判据与风险是什么？`, R`判据：调整 $R^2$、AIC/BIC（越小越好）、$F$ 检验/$p$ 值、VIF。
风险：数据驱动易过拟合，反复选择使 $p$ 值被低估；应以理论与经济含义为先。`, R`拆分·变量选择的判据与风险`);
    t222Link('jj12-2', 'jj12-2-q2');

    // jj14-2 何时可以去掉截距项
    (function () { var c = DATA.find(function (x) { return x.id === 'jj14-2'; }); if (c) Object.assign(c, { title: R`何时可以去掉截距项`, front: R`什么条件下才该去掉回归的截距项？`, back: R`只有当理论上确信 $X,Y$ 完全正比例（$X=0$ 必有 $E(Y\mid X=0)=0$）时才去掉。` }); })();
    put('jj14-2-q2', 'regress', R`去掉截距项的后果`, R`去掉截距项有什么后果？`, R`否则截距处的系统性偏置会被强行塞进斜率，$\hat\beta$ 有偏且不一致（除非 $\bar Y=0$ 或真实截距为 0）。
去截距后 $R^2$ 的定义与含截距情形不可比（可能为负）；残差自由度是 $n-1$ 而非 $n-2$。不能因为 $R^2$ 更高就随手删截距。`, R`拆分·去掉截距项的后果`);
    t222Link('jj14-2', 'jj14-2-q2');

    // jj16 OLS 的投影解释
    (function () { var c = DATA.find(function (x) { return x.id === 'jj16'; }); if (c) Object.assign(c, { title: R`OLS 的投影解释`, front: R`OLS 的投影（几何）解释是什么？`, back: R`$P_X=X(X'X)^{-1}X'$ 是向 $\operatorname{span}(X)$ 的正交投影阵（$P_X^2=P_X$、$P_X'=P_X$），则 $\hat Y=P_XY$、$e=(I-P_X)Y$、$X'e=0$——OLS 是把 $Y$ 垂直投影到 $X$ 张成的子空间。` }); })();
    put('jj16-q2', 'regress', R`遗漏变量偏误的方向`, R`遗漏变量偏误的方向怎么判断？`, R`真实模型含 $X_1,X_2$ 却只回归 $X_1$ 时，偏误符号＝（$X_2$ 对 $Y$ 的净效应符号）×（$X_1,X_2$ 的相关符号）；$X_2$ 与 $X_1$ 正交时无偏误。
多放无关变量只损失效率仍无偏；漏掉相关变量才产生偏误。`, R`拆分·遗漏变量偏误的方向`);
    t222Link('jj16', 'jj16-q2');

    // ll12 一阶 Δ 方法的结论
    (function () { var c = DATA.find(function (x) { return x.id === 'll12'; }); if (c) Object.assign(c, { title: R`一阶 Δ 方法的结论`, front: R`一阶 Δ 方法给出什么结论？`, back: R`设 $\sqrt n(X_n-\theta)\xrightarrow{d}N(0,\sigma^2)$，$g$ 在 $\theta$ 可导且 $g'(\theta)\ne0$，则
$$\sqrt n(g(X_n)-g(\theta))\xrightarrow{d}N(0,[g'(\theta)]^2\sigma^2).$$` }); })();
    put('ll12-q2', 'limit', R`变换后的渐近方差怎么算`, R`变换后的渐近方差怎么算？`, R`渐近方差＝导数平方×原渐近方差：$g(X_n)\approx N\left(g(\theta),\frac{[g'(\theta)]^2\sigma^2}{n}\right)$。
例：$\ln\hat\theta$ 的标准误约 $D(\hat\theta)/\hat\theta$；$g'(\theta)=0$ 时一阶退化，需二阶展开或方差稳定变换。`, R`拆分·变换后的渐近方差怎么算`);
    t222Link('ll12', 'll12-q2');

    // pb14 事件域的定义与推论
    (function () { var c = DATA.find(function (x) { return x.id === 'pb14'; }); if (c) Object.assign(c, { title: R`事件域的定义与推论`, front: R`事件域（$\sigma$-域）的定义与推论是什么？`, back: R`$\Omega$ 上的集族 $\mathcal F$ 满足：① $\Omega\in\mathcal F$；② $A\in\mathcal F\Rightarrow\bar A\in\mathcal F$；③ 可列并封闭。
推论：对可列交、差、有限并/交封闭，$\varnothing\in\mathcal F$。` }); })();
    put('pb14-q2', 'prob_basic', R`概率空间的三部分`, R`概率空间由哪三部分组成？`, R`$(\Omega,\mathcal F,P)$ 配套：样本空间、事件域、概率测度；只有 $A\in\mathcal F$ 才谈 $P(A)$。
概率有连续性：$A_n\uparrow A\Rightarrow P(A_n)\uparrow P(A)$。
公理化把事件限定为可测集，避免不可测集使概率无从定义；第③条必须是可列并，不能放宽为任意并。`, R`拆分·概率空间的三部分`);
    t222Link('pb14', 'pb14-q2');

    // pb16 事件列的上极限与下极限
    (function () { var c = DATA.find(function (x) { return x.id === 'pb16'; }); if (c) Object.assign(c, { title: R`事件列的上极限与下极限`, front: R`事件列的上/下极限怎么定义？`, back: R`上极限 $\varlimsup A_n=\{\omega:/omega$ 属于无穷多个 $A_n\}$，记 $A_n\ \mathrm{i.o.}$；下极限 $\varliminf A_n=\{\omega:/omega$ 至多不属于有限个 $A_n\}$。
集合写法：$\varlimsup A_n=\bigcap_n\bigcup_{k\ge n}A_k$，$\varliminf A_n=\bigcup_n\bigcap_{k\ge n}A_k$；恒有 $\varliminf A_n\subset\varlimsup A_n$。` }); })();
    put('pb16-q2', 'prob_basic', R`上下极限与概率连续性、Borel–Cantelli`, R`事件列上下极限与概率连续性、Borel–Cantelli 有何联系？`, R`单调列：$A_n\uparrow$ 时极限为 $\bigcup A_n$，$A_n\downarrow$ 时为 $\bigcap A_n$；概率连续即 $P(\lim A_n)=\lim P(A_n)$。
Borel–Cantelli：$\sum P(A_n)<\infty$ 时 $P(A_n\ \mathrm{i.o.})=0$；独立且 $\sum P(A_n)=\infty$ 时该概率为 1。
上极限是「无穷多次」、下极限是「最终恒发生」，交并顺序别写反。`, R`拆分·上下极限与概率连续性、Borel–Cantelli`);
    t222Link('pb16', 'pb16-q2');

    // reg13 方差分析后为什么要多重比较
    (function () { var c = DATA.find(function (x) { return x.id === 'reg13'; }); if (c) Object.assign(c, { title: R`方差分析后为什么要多重比较`, front: R`方差分析显著后为什么要做多重比较？`, back: R`ANOVA 的 $F$ 显著只说明均值不全相等，不指明哪一对不同，需逐对比较，即多重比较。` }); })();
    put('reg13-q2', 'regress', R`家族错误率与 Bonferroni 校正`, R`家族错误率与 Bonferroni 校正是什么？`, R`做 $m$ 次独立检验，至少一次误拒的概率为 $1-(1-\alpha)^{m}$，随 $m$ 膨胀；控制的是整族而非单次错误率。
Bonferroni：每次用 $\alpha/m$ 作阈值，保证家族错误率不超过 $\alpha$，但保守。
LSD 用共同组内方差定临界差，不校正家族错误率，只适合事先指定的少数比较。`, R`拆分·家族错误率与 Bonferroni 校正`);
    t222Link('reg13', 'reg13-q2');

    // reg15 Hartley Fmax 方差齐性检验
    (function () { var c = DATA.find(function (x) { return x.id === 'reg15'; }); if (c) Object.assign(c, { title: R`Hartley Fmax 方差齐性检验`, front: R`Hartley $F_{\max}$ 方差齐性检验怎么做？`, back: R`$s$ 个水平、每水平 $r$ 次重复，组内方差 $s_i^{2}$、自由度 $f=r-1$，检验 $H_0:\sigma_1^{2}=\cdots=\sigma_s^{2}$。
$$F_{\max}=\frac{\max_i s_i^{2}}{\min_i s_i^{2}},$$
超过 $F_{\max,\alpha}(s,f)$ 拒绝；分布只依赖 $(s,f)$，需查表，要求各组样本量相同。` }); })();
    put('reg15-q2', 'regress', R`Fmax 与 Bartlett 的取舍`, R`$F_{\max}$ 与 Bartlett 检验如何取舍？`, R`Bartlett 用各组方差的对数加权构造 $\chi^{2}$ 统计量，可用于不平衡数据，但对非正态同样敏感。
$F_{\max}$ 简单，$s\le5$ 且样本量相近时稳妥；一般情形优先 Bartlett；两者都怕非正态，拒绝时改用 Welch 或秩检验。
$F_{\max}$ 只比最大最小两个方差，不是两方差比的 $F$ 检验。`, R`拆分·Fmax 与 Bartlett 的取舍`);
    t222Link('reg15', 'reg15-q2');

    // xr04 Neyman-Pearson 引理
    (function () { var c = DATA.find(function (x) { return x.id === 'xr04'; }); if (c) Object.assign(c, { title: R`Neyman-Pearson 引理`, front: R`Neyman-Pearson 引理怎么构造最优势检验？`, back: R`简单假设 $H_0:\theta=\theta_0$ 对 $H_1:\theta=\theta_1$，似然比 $\Lambda(x)=f(x;\theta_1)/f(x;\theta_0)$。
给定水平 $\alpha$，最优势检验的拒绝域形如 $\{\Lambda(x)\ge k\}$，$k$ 由 $P_{\theta_0}(\Lambda\ge k)\le\alpha$ 定。
操作：写出 $\Lambda$，化简为熟悉统计量的单调函数（如 $\bar X$、$\sum X_i$、$X_{(n)}$），最后定临界值。` }); })();
    put('xr04-q2', 'testing', R`离散分布如何控制水平`, R`离散分布怎么处理水平？`, R`在 $\Lambda=k$ 处以概率 $\gamma$ 拒绝，使 $E_{\theta_0}\phi^*=\alpha$：
$$\phi^*=1\ (\Lambda>k),\quad \gamma\ (\Lambda=k),\quad 0\ (\Lambda<k).$$
这叫随机化检验；NP 引理只保证简单对简单的最优势检验。`, R`拆分·离散分布如何控制水平`);
    t222Link('xr04', 'xr04-q2');

    // xr04-2 一致最优势检验的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'xr04-2'; }); if (c) Object.assign(c, { title: R`一致最优势检验的定义`, front: R`一致最优势检验的定义是什么？`, back: R`对复合假设，若同一检验在 $H_1$ 的每个 $\theta$ 上功效都不小于任意同水平检验，则称一致最优势检验（UMP）。` }); })();
    put('xr04-2-q2', 'testing', R`UMP 存在的条件`, R`什么条件下存在 UMP？`, R`① 单参指数族 + 单侧假设，在单调似然比（MLR）下存在 UMP，拒绝域形如 $\{T(x)\ge c\}$；
② 双边假设一般不存在 UMP（两侧要求相反拒绝方向），改用无偏检验（UMPU）或似然比检验；
③ 非指数族/多参问题常无 UMP。
MLR 只是充分条件；UMP 要求对一切 $\theta_1\in\Theta_1$ 逐点最优。`, R`拆分·UMP 存在的条件`);
    t222Link('xr04-2', 'xr04-2-q2');

    // xr05 广义似然比统计量的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'xr05'; }); if (c) Object.assign(c, { title: R`广义似然比统计量的定义`, front: R`广义似然比统计量怎么定义？`, back: R`$$\lambda(x)=\frac{\sup_{\theta\in\Theta_0}L(\theta;x)}{\sup_{\theta\in\Theta}L(\theta;x)}\in[0,1],$$
拒绝域取 $\{\lambda\le\lambda_0\}$，等价用 $-2\ln\lambda$。` }); })();
    put('xr05-q2', 'testing', R`广义似然比检验的三步`, R`构造拒绝域的三步是什么？`, R`① 求全空间 MLE $\hat\theta$ 与 $H_0$ 下的 MLE $\hat\theta_0$；
② 代入化简为某统计量的单调函数；
③ 用精确分布或渐近 $\chi^2$ 定临界值。
Wilks：正则条件下 $-2\ln\lambda\xrightarrow{d}\chi^2(r)$，$r$ 为约束个数；小样本用精确分布。`, R`拆分·广义似然比检验的三步`);
    t222Link('xr05', 'xr05-q2');

    // ys01-2 二维函数分布的三条路
    (function () { var c = DATA.find(function (x) { return x.id === 'ys01-2'; }); if (c) Object.assign(c, { title: R`二维函数分布的三条路`, front: R`求二维函数 $Z=g(X,Y)$ 的分布有哪三条路？`, back: R`① **分布函数法**：$F_Z(z)=P(g(X,Y)\le z)$，再对 $z$ 求导；通用，适合 $g$ 含 $\max/\min$ 等不可逆情形。
② **卷积**（独立和）：$f_{X+Y}(z)=\int f_X(x)f_Y(z-x)\,dx$，积分范围由 $z$ 与支撑集共同确定。
③ **雅可比**（可逆变换）：$f_{U,V}=f_{X,Y}(x,y)|J|$；只求 $Z=g(X,Y)$ 时可引入辅助变量凑可逆变换，最后对辅助变量积分。` }); })();
    put('ys01-2-q2', 'multidim', R`三条路各用在什么场合`, R`三条路各用在什么场合？`, R`分布函数法最通用，遇到 $\max/\min$、分段或不可逆函数优先；卷积只用于独立和的密度；雅可比用于可逆变换或能补辅助变量凑成可逆的情形。
共同要点：新变量支撑集必须重新映射、分段写，先定支撑区域再积。`, R`拆分·三条路各用在什么场合`);
    t222Link('ys01-2', 'ys01-2-q2');

    // ys02-2 极大似然估计的标准步骤
    (function () { var c = DATA.find(function (x) { return x.id === 'ys02-2'; }); if (c) Object.assign(c, { title: R`极大似然估计的标准步骤`, front: R`极大似然估计的标准步骤是什么？`, back: R`写 $L(\theta)=\prod_i f(x_i;\theta)$，取对数 $\ell=\ln L$，解得分方程 $\frac{\partial\ell}{\partial\theta}=0$，再验证是极大值。
支撑含参数时导数法失效，MLE 取在边界：如 $U(0,\theta)$ 的 MLE 是 $X_{(n)}$，需在 $\theta\ge X_{(n)}$ 上比较似然。` }); })();
    put('ys02-2-q2', 'estimation', R`极大似然估计的优缺点`, R`极大似然估计有什么优缺点与常见陷阱？`, R`优点：相合、渐近正态、渐近达 C-R 下界（渐近有效）。
缺点：计算繁、依赖分布假设、小样本可能有偏；不开正则条件时未必渐近正态。
有充分完备统计量时 MLE 是充分统计量的函数，且常为 UMVUE。`, R`拆分·极大似然估计的优缺点`);
    t222Link('ys02-2', 'ys02-2-q2');
  })();

  // ===== T222 统计多问卡拆分（第一批 24 张） =====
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

    // de01 集中趋势的指标
    (function () { var c = DATA.find(function (x) { return x.id === 'de01'; }); if (c) Object.assign(c, { title: R`集中趋势的指标`, front: R`描述数据集中趋势的指标有哪些？`, back: R`均值、中位数、众数。` }); })();
    put('de01-q2', 'describe', R`集中趋势指标的适用数据`, R`均值、中位数、众数各自适用什么数据？`, R`均值 $\bar x=\frac1n\sum x_i$ 利用全部信息，受极端值影响大，适用于近似对称的定量数据。
中位数排序后取中间位置，稳健，适用于偏态或有离群值的数据。
众数出现次数最多，适用于分类或离散数据，可能不唯一。
对称分布均值约等于中位数；右偏时均值大于中位数，左偏时均值小于中位数。`, R`拆分·集中趋势指标的适用数据`);
    t222Link('de01', 'de01-q2');

    // de02 离散程度的指标
    (function () { var c = DATA.find(function (x) { return x.id === 'de02'; }); if (c) Object.assign(c, { title: R`离散程度的指标`, front: R`描述数据离散程度的指标有哪些？`, back: R`极差、四分位距、方差与标准差、变异系数。` }); })();
    put('de02-q2', 'describe', R`变异系数解决什么问题`, R`变异系数解决什么问题？`, R`极差 $R=\max-\min$ 只利用两端，受离群值影响大；$IQR=Q_3-Q_1$ 稳健，常与箱线图配合。
方差 $s^2=\frac1{n-1}\sum(x_i-\bar x)^2$ 利用全部信息；标准差与原始数据同单位。
变异系数 $CV=s/\bar x$ 无量纲，用于比较均值差异较大的两组数据的相对离散程度。`, R`拆分·变异系数解决什么问题`);
    t222Link('de02', 'de02-q2');

    // de03 四分位数的计算
    (function () { var c = DATA.find(function (x) { return x.id === 'de03'; }); if (c) Object.assign(c, { title: R`四分位数的计算`, front: R`四分位数如何计算？`, back: R`排序后 $Q_1,Q_2,Q_3$ 分别位于 25%、50%、75% 位置；不同教材的插值规则略有差异，考试按题目要求。` }); })();
    put('de03-q2', 'describe', R`箱线图如何识别离群值`, R`箱线图如何识别离群值？`, R`箱体从 $Q_1$ 到 $Q_3$，中线为 $Q_2$，须线伸到 $1.5IQR$ 内的最远观测值。
小于 $Q_1-1.5IQR$ 或大于 $Q_3+1.5IQR$ 的点为离群值；更极端的可用 $3IQR$ 判断。`, R`拆分·箱线图如何识别离群值`);
    t222Link('de03', 'de03-q2');

    // est34 Logistic 回归的对数似然
    (function () { var c = DATA.find(function (x) { return x.id === 'est34'; }); if (c) Object.assign(c, { title: R`Logistic 回归的对数似然`, front: R`Logistic 回归的似然函数怎么写？`, back: R`模型：$\operatorname{logit}p_i=\ln\frac{p_i}{1-p_i}=x_i'\beta$，$p_i=\frac{e^{x_i'\beta}}{1+e^{x_i'\beta}}$，$Y_i\sim B(1,p_i)$。
对数似然：
$$\ell(\beta)=\sum_i[y_i\ln p_i+(1-y_i)\ln(1-p_i)]=\sum_i[y_ix_i'\beta-\ln(1+e^{x_i'\beta})].$$
得分 $\nabla\ell=\sum_i(y_i-p_i)x_i=X'(y-p)$。` }); })();
    put('est34-q2', 'estimation', R`Logistic 回归 MLE 为什么唯一`, R`Logistic 回归的 MLE 为什么唯一？`, R`Hessian $=-\sum_i p_i(1-p_i)x_ix_i'=-X'WX$ 负半定，故 $\ell$ 凹；$X$ 列满秩时严格凹，MLE 唯一。
MLE 无闭式，用 Newton/IRLS 迭代。`, R`拆分·Logistic 回归 MLE 为什么唯一`);
    t222Link('est34', 'est34-q2');

    // est37 正态-正态共轭先验
    (function () { var c = DATA.find(function (x) { return x.id === 'est37'; }); if (c) Object.assign(c, { title: R`正态-正态共轭先验`, front: R`正态均值的共轭先验与后验是什么？`, back: R`$X_i\sim N(\mu,\sigma^2)$，$\sigma^2$ 已知，先验 $\mu\sim N(\mu_0,\tau^2)$，则
$$\mu\mid x\sim N\left(\frac{\frac{n\bar x}{\sigma^2}+\frac{\mu_0}{\tau^2}}{\frac n{\sigma^2}+\frac1{\tau^2}},\left(\frac n{\sigma^2}+\frac1{\tau^2}\right)^{-1}\right).$$
后验均值是样本均值与先验均值按精度（方差倒数）加权。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('est37-q2', 'estimation', R`伽马-泊松共轭先验`, R`泊松强度的共轭先验与后验是什么？`, R`$X_i\sim P(\lambda)$，先验 $\lambda\sim\Gamma(\alpha,\beta)$（率参数），则
$$\lambda\mid x\sim\Gamma\left(\alpha+\sum_{i=1}^{n}x_i,\ \beta+n\right).$$
Beta-二项：$p\sim\operatorname{Beta}(a,b)$，$p\mid x\sim\operatorname{Beta}(a+x,b+n-x)$。
共轭先验使后验同族；后验参数等于先验参数加数据充分统计量；后验方差小于先验与似然方差。`, R`拆分·伽马-泊松共轭先验`);
    t222Link('est37', 'est37-q2');

    // jj17 线性约束回归的检验
    (function () { var c = DATA.find(function (x) { return x.id === 'jj17'; }); if (c) Object.assign(c, { title: R`线性约束回归的检验`, front: R`线性约束回归怎么检验？`, back: R`一般线性约束 $H_0:R\beta=r$，$R$ 为 $q\times(k+1)$、$\operatorname{rank}(R)=q$；$q$ 为约束个数，$k$ 为解释变量个数。
受约束估计：在约束下最小化 $SSE$ 得 $\hat\beta_R$ 与 $SSE_R$；无约束 OLS 给 $SSE_U$，恒有 $SSE_R\ge SSE_U$。` }); })();
    put('jj17-q2', 'regress', R`线性约束 F 统计量的自由度`, R`线性约束 $F$ 统计量的分子分母自由度怎么算？`, R`$$F=\frac{(SSE_R-SSE_U)/q}{SSE_U/(n-k-1)}\sim F(q,n-k-1).$$
分子自由度＝约束个数 $q=k_U-k_R$，分母自由度＝残差自由度 $n-(k+1)$。
$F\ge F_\alpha$ 拒绝 $H_0$；$q=1$ 时 $F=t^2$。`, R`拆分·线性约束 F 统计量的自由度`);
    t222Link('jj17', 'jj17-q2');

    // ll13 几乎必然收敛的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'll13'; }); if (c) Object.assign(c, { title: R`几乎必然收敛的定义`, front: R`几乎必然收敛怎么定义？`, back: R`$$X_n\xrightarrow{a.s.}X\iff P\left(\lim_{n\to\infty}X_n=X\right)=1,$$
等价于对任意 $\varepsilon>0$，$P(|X_n-X|\ge\varepsilon\ \mathrm{i.o.})=0$，即 $|X_n-X|\ge\varepsilon$ 只发生有限次。` }); })();
    put('ll13-q2', 'limit', R`几乎必然收敛的判定与收敛关系`, R`几乎必然收敛的判定与收敛关系是什么？`, R`判定（Borel-Cantelli）：若对每个 $\varepsilon>0$ 有 $\sum_nP(|X_n-X|\ge\varepsilon)<\infty$，则 $X_n\xrightarrow{a.s.}X$（最常用的充分条件）。
关系：$a.s.\Rightarrow\xrightarrow{P}$，反之不成立；$L^p$ 收敛与 $a.s.$ 收敛互不包含；$\sum_nE|X_n-X|^p<\infty$ 可配合马尔可夫不等式推出 $a.s.$ 收敛。`, R`拆分·几乎必然收敛的判定与收敛关系`);
    t222Link('ll13', 'll13-q2');

    // ll14 二项分布的正态近似条件
    (function () { var c = DATA.find(function (x) { return x.id === 'll14'; }); if (c) Object.assign(c, { title: R`二项分布的正态近似条件`, front: R`二项分布何时可用正态近似？`, back: R`$X\sim B(n,p)$，当 $np\ge5$ 且 $n(1-p)\ge5$ 时，
$$\frac{X-np}{\sqrt{np(1-p)}}\approx N(0,1).$$` }); })();
    put('ll14-q2', 'limit', R`连续性修正怎么加`, R`连续性修正怎么加？`, R`把离散点 $k$ 看成区间 $[k-0.5,k+0.5]$：
$$P(X\le k)\approx\Phi\left(\frac{k+0.5-np}{\sqrt{np(1-p)}}\right),$$
$$P(X\ge k)\approx1-\Phi\left(\frac{k-0.5-np}{\sqrt{np(1-p)}}\right),$$
$$P(a\le X\le b)\approx\Phi\left(\frac{b+0.5-np}{\sqrt{\cdot}}\right)-\Phi\left(\frac{a-0.5-np}{\sqrt{\cdot}}\right).$$
$p$ 接近 0 或 1 时改用泊松近似；修正只对离散分布使用。`, R`拆分·连续性修正怎么加`);
    t222Link('ll14', 'll14-q2');

    // mv15 二维随机变量的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'mv15'; }); if (c) Object.assign(c, { title: R`二维随机变量的定义`, front: R`什么是二维随机变量？`, back: R`$(X,Y)$ 是定义在 $\Omega$ 上、取值于 $\mathbb R^2$ 的向量函数，且对任意 $x,y$，$\{X\le x,\ Y\le y\}$ 是事件。` }); })();
    put('mv15-q2', 'multidim', R`联合分布函数的定义与边缘`, R`联合分布函数的定义与边缘分布怎么求？`, R`$$F(x,y)=P(X\le x,\ Y\le y).$$
边缘：$F_X(x)=F(x,+\infty)$，$F_Y(y)=F(+\infty,y)$。
联合分布决定边缘分布；边缘分布一般不能决定联合分布（除非独立）。`, R`拆分·联合分布函数的定义与边缘`);
    t222Link('mv15', 'mv15-q2');

    // nc24 重要性抽样估计量为什么无偏
    (function () { var c = DATA.find(function (x) { return x.id === 'nc24'; }); if (c) Object.assign(c, { title: R`重要性抽样估计量为什么无偏`, front: R`重要性抽样的估计量为什么无偏？`, back: R`目标 $\mu=E[f(Z)]=\int\frac{f(z)}{g(z)}g(z)\,dz$。取 $Z_i\sim g$（$g>0$ 于 $f$ 的支撑），
$$\hat\mu=\frac1n\sum_i\frac{f(Z_i)}{g(Z_i)}.$$
$$E\hat\mu=\int\frac{f(z)}{g(z)}g(z)\,dz=\mu,$$
由大数定律强相合。` }); })();
    put('nc24-q2', 'numchar', R`重要性抽样的方差与提议分布`, R`重要性抽样的方差与提议分布怎么选？`, R`$$\operatorname{Var}(\hat\mu)=\frac1n\left(E\frac{f^2(Z)}{g^2(Z)}-\mu^2\right),$$
需 $E[f^2/g^2]<\infty$。
最优 $g\propto|f|$ 时方差为零（不可实现）；实践中选与 $f$ 形状接近、尾部更厚的 $g$。`, R`拆分·重要性抽样的方差与提议分布`);
    t222Link('nc24', 'nc24-q2');

    // nc27 条件方差的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'nc27'; }); if (c) Object.assign(c, { title: R`条件方差的定义`, front: R`条件方差如何定义？`, back: R`$$D(Y\mid X=x)=E(Y^2\mid X=x)-[E(Y\mid X=x)]^2.$$` }); })();
    put('nc27-q2', 'numchar', R`全方差公式的分解`, R`全方差公式如何分解？`, R`$$D(Y)=E[D(Y\mid X)]+D[E(Y\mid X)],$$
第一项为组内方差的条件期望，第二项为组间方差（条件期望的波动）。$D(Y\mid X)$ 本身也是随机变量。`, R`拆分·全方差公式的分解`);
    t222Link('nc27', 'nc27-q2');

    // pb19 连续型全概率公式
    (function () { var c = DATA.find(function (x) { return x.id === 'pb19'; }); if (c) Object.assign(c, { title: R`连续型全概率公式`, front: R`全概率公式在 $X$ 为连续型时怎么写？`, back: R`若 $X$ 有密度 $f_X$，则
$$P(Y\in B)=\int_{-\infty}^{+\infty}P(Y\in B\mid X=x)f_X(x)\,dx,$$
等价地 $f_Y(y)=\int f_{Y\mid X}(y\mid x)f_X(x)\,dx$。` }); })();
    put('pb19-q2', 'prob_basic', R`离散与连续混合的全概率`, R`离散与连续混合时全概率公式怎么写？`, R`离散型：$P(Y\in B)=\sum_iP(Y\in B\mid X=x_i)P(X=x_i)$。
混合：$X$ 离散、$Y$ 连续时按 $X$ 的取值分层，每层用条件密度；如 $Y\mid X=x_i\sim N(\mu_i,\sigma_i^2)$，则 $f_Y(y)=\sum_i p_i\varphi_i(y)$。
连续型不能写成 $\sum_iP(\cdot\mid X=x_i)P(X=x_i)$；条件密度要求 $f_X(x)>0$。`, R`拆分·离散与连续混合的全概率`);
    t222Link('pb19', 'pb19-q2');

    // reg05-b 为什么 LSE 满足正规方程
    (function () { var c = DATA.find(function (x) { return x.id === 'reg05-b'; }); if (c) Object.assign(c, { title: R`为什么 LSE 满足正规方程`, front: R`为什么 LSE 满足正规方程？`, back: R`目标函数 $RSS=(Y-X\beta)'(Y-X\beta)$，对 $\beta$ 求导 $-2X'(Y-X\beta)=0$，得正规方程
$$X'X\beta=X'Y.$$` }); })();
    put('reg05-b-q2', 'regress', R`正规方程的投影解释`, R`正规方程的投影（几何）解释怎么证明？`, R`$X\hat\beta$ 是 $Y$ 在 $\operatorname{span}(X)$ 上的正交投影，残差 $e=Y-X\hat\beta$ 与 $\operatorname{span}(X)$ 正交，即 $X'e=0$。
算子：$\hat Y=PY$，$P=X(X'X)^{-1}X'$ 对称幂等；$e=(I-P)Y$。
推论：$\operatorname{span}(X)$ 中任一点到 $Y$ 的距离以 $X\hat\beta$ 最小；增加解释变量 $RSS$ 不增。`, R`拆分·正规方程的投影解释`);
    t222Link('reg05-b', 'reg05-b-q2');

    // reg16 多元回归的矩阵形式
    (function () { var c = DATA.find(function (x) { return x.id === 'reg16'; }); if (c) Object.assign(c, { title: R`多元回归的矩阵形式`, front: R`多元回归的矩阵形式如何表示？`, back: R`模型 $Y=X\beta+\varepsilon$，$X$ 为 $n\times k$，$E[\varepsilon\mid X]=0$，$\operatorname{Var}(\varepsilon\mid X)=\sigma^2I$。
OLS：
$$\hat\beta=(X'X)^{-1}X'Y.$$
拟合值 $\hat Y=PY$、残差 $e=MY$，$P=X(X'X)^{-1}X'$、$M=I-P$ 都是对称幂等矩阵。` }); })();
    put('reg16-q2', 'regress', R`OLS 的协方差矩阵与矩阵求导`, R`OLS 协方差矩阵与常用矩阵求导规则是什么？`, R`$$\operatorname{Var}(\hat\beta\mid X)=\sigma^2(X'X)^{-1},\qquad \hat\sigma^2=\frac{e'e}{n-k}.$$
矩阵求导两条常用规则：$\frac{\partial(a'x)}{\partial x}=a$，$\frac{\partial(x'Ax)}{\partial x}=(A+A')x$。`, R`拆分·OLS 的协方差矩阵与矩阵求导`);
    t222Link('reg16', 'reg16-q2');

    // reg18 残差图能诊断哪些问题
    (function () { var c = DATA.find(function (x) { return x.id === 'reg18'; }); if (c) Object.assign(c, { title: R`残差图能诊断哪些问题`, front: R`回归残差图能诊断哪些问题？`, back: R`残差 $e_i=y_i-\hat y_i$；标准化残差 $r_i=\frac{e_i}{s\sqrt{1-h_{ii}}}$。
残差图：$e_i$ 对 $\hat y_i$ 或 $x_i$ 作图——漏斗形说明异方差；曲线说明设定偏误；周期性说明自相关；个别远离点说明异常值。` }); })();
    put('reg18-q2', 'regress', R`异常值、杠杆值与 Cook 距离怎么用`, R`异常值、杠杆值与 Cook 距离怎么用？`, R`杠杆值 $0\le h_{ii}\le1$，$\sum_i h_{ii}=p$；$h_{ii}>2p/n$ 视为高杠杆。
Cook 距离
$$D_i=\frac{e_i^2}{p s^2}\cdot\frac{h_{ii}}{(1-h_{ii})^2},$$
$D_i>1$（或 $>4/n$）提示强影响点。
异常值是大残差，高杠杆是 $x$ 极端，强影响点两者兼有；删点前后要报告系数变化。`, R`拆分·异常值、杠杆值与 Cook 距离怎么用`);
    t222Link('reg18', 'reg18-q2');

    // reg19 双因素方差分析的模型与自由度
    (function () { var c = DATA.find(function (x) { return x.id === 'reg19'; }); if (c) Object.assign(c, { title: R`双因素方差分析的模型与自由度`, front: R`双因素方差分析的模型、自由度与 $F$ 检验如何写？`, back: R`模型 $y_{ijk}=\mu+\alpha_i+\beta_j+(\alpha\beta)_{ij}+\varepsilon_{ijk}$，$i=1..r,j=1..m,k=1..l$。
平方和 $SST=SSA+SSB+SSAB+SSE$。
自由度 $df_A=r-1$、$df_B=m-1$、$df_{AB}=(r-1)(m-1)$、$df_E=rm(l-1)$、$df_T=n-1$。
$MS=SS/df$；$F_A=MSA/MSE$、$F_B=MSB/MSE$、$F_{AB}=MSAB/MSE$。` }); })();
    put('reg19-q2', 'regress', R`交互作用显著说明什么`, R`交互作用显著说明什么？`, R`$F_{AB}$ 显著说明一个因素的效果依赖另一个因素的水平，此时不能只解释主效应，应做简单效应分析或画交互图。
无重复（$l=1$）时 $df_E=0$，无法估计交互项，只能假定无交互。`, R`拆分·交互作用显著说明什么`);
    t222Link('reg19', 'reg19-q2');

    // rv22 随机变量的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'rv22'; }); if (c) Object.assign(c, { title: R`随机变量的定义`, front: R`什么是随机变量？`, back: R`随机变量 $X$ 是定义在样本空间 $\Omega$ 上的实值函数 $X=X(\omega)$，且对任意实数 $x$，$\{\omega:X(\omega)\le x\}$ 是事件。
离散型取值可列；连续型存在密度 $f$，使 $P(X\in B)=\int_Bf(x)\,dx$。` }); })();
    put('rv22-q2', 'dist', R`随机变量与分布函数的关系`, R`随机变量与样本空间、分布函数是什么关系？`, R`分布函数 $F(x)=P(X\le x)$ 完整刻画 $X$ 的分布。
随机变量是函数，不是数；要区分 $X(\omega)$ 的取值与 $X$ 的分布。`, R`拆分·随机变量与分布函数的关系`);
    t222Link('rv22', 'rv22-q2');

    // sm15 统计量的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'sm15'; }); if (c) Object.assign(c, { title: R`统计量的定义`, front: R`什么是统计量？`, back: R`不含任何未知参数的样本函数 $T(X_1,\dots,X_n)$。` }); })();
    put('sm15-q2', 'sampling', R`样本原点矩与中心矩`, R`样本原点矩、样本中心矩如何定义？`, R`$$A_k=\frac1n\sum_{i=1}^{n}X_i^{k},\qquad B_k=\frac1n\sum_{i=1}^{n}(X_i-\bar X)^{k}.$$
常用：$\bar X=A_1$；样本方差 $S^2=\frac1{n-1}\sum(X_i-\bar X)^2$。
统计量不能含未知参数；$S^2$ 分母取 $n-1$ 才无偏。`, R`拆分·样本原点矩与中心矩`);
    t222Link('sm15', 'sm15-q2');

    // ss01 全期望公式
    (function () { var c = DATA.find(function (x) { return x.id === 'ss01'; }); if (c) Object.assign(c, { title: R`全期望公式`, front: R`全期望公式是什么？`, back: R`$$E(Y)=E[E(Y\mid X)].$$
离散时按 $X$ 的取值分层加权，连续时对 $x$ 积分；把“先条件化、再平均”变成可算的两步。` }); })();
    put('ss01-q2', 'numchar', R`全方差公式`, R`全方差公式及其应用场景是什么？`, R`$$D(Y)=E[D(Y\mid X)]+D[E(Y\mid X)],$$
第一项是组内方差的条件期望，第二项是组间方差（条件期望本身的波动）。
条件：各条件期望存在；离散时要求 $P(X=x)>0$。常用于分层抽样、混合分布与递推求期望。`, R`拆分·全方差公式`);
    t222Link('ss01', 'ss01-q2');

    // ss04 单位根与 DF 检验
    (function () { var c = DATA.find(function (x) { return x.id === 'ss04'; }); if (c) Object.assign(c, { title: R`单位根与 DF 检验`, front: R`单位根的定义与检验是什么？`, back: R`AR(1) 模型 $y_t=\rho y_{t-1}+\varepsilon_t$ 中 $\rho=1$，序列非平稳，冲击具有永久效应。
DF 检验回归 $\Delta y_t=\alpha+\beta t+\gamma y_{t-1}+\cdots$，原假设 $H_0:\gamma=0$（有单位根）；ADF 通过加入滞后差分项处理自相关。非平稳序列直接回归易出现伪回归。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('ss04-q2', 'regress', R`协整与 Engle-Granger 两步法`, R`协整的定义与检验是什么？`, R`若 $y_{1t},y_{2t}$ 都是 $I(1)$，但存在线性组合 $y_{1t}-\beta y_{2t}\sim I(0)$，则二者协整，存在长期均衡关系。
Engle-Granger 两步法：先 OLS 估计协整方程，再对残差做单位根检验；或用误差修正模型（ECM）刻画短期调整。`, R`拆分·协整与 Engle-Granger 两步法`);
    t222Link('ss04', 'ss04-q2');

    // ss06 固定效应与随机效应的区别
    (function () { var c = DATA.find(function (x) { return x.id === 'ss06'; }); if (c) Object.assign(c, { title: R`固定效应与随机效应的区别`, front: R`面板数据中固定效应模型与随机效应模型的区别是什么？`, back: R`固定效应（FE）：$\alpha_i$ 与 $X_{it}$ 可以任意相关；用组内变换消去 $\alpha_i$，得到一致估计；代价是无法识别不随时间变化的变量，损失部分自由度。
随机效应（RE）：假设 $\alpha_i$ 与 $X_{it}$ 不相关，把 $\alpha_i$ 视为随机误差成分，用 GLS/可行 GLS 估计；若假设成立，比 FE 更有效。` }); })();
    put('ss06-q2', 'regress', R`固定效应与随机效应如何选择`, R`固定效应与随机效应模型如何选择？`, R`用 Hausman 检验，$H_0$ 为 RE 一致且有效；拒绝则用 FE。
核心问题是 $\alpha_i$ 与解释变量是否相关，而不是样本大小。`, R`拆分·固定效应与随机效应如何选择`);
    t222Link('ss06', 'ss06-q2');

    // ss12 游程检验的用途
    (function () { var c = DATA.find(function (x) { return x.id === 'ss12'; }); if (c) Object.assign(c, { title: R`游程检验的用途`, front: R`游程检验用于什么？`, back: R`检验序列的随机性，或检验两个总体是否同分布。
把两类观测按出现顺序排列，连续同类构成的段数称为游程数 $R$。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。` }); })();
    put('ss12-q2', 'testing', R`游程检验的统计量`, R`游程检验的统计量怎么算？`, R`在 $n_1,n_2$ 给定的原假设下：
$$E(R)=\frac{2n_1n_2}{n_1+n_2}+1,\qquad D(R)=\frac{2n_1n_2(2n_1n_2-n_1-n_2)}{(n_1+n_2)^2(n_1+n_2-1)}.$$
$R$ 过大（周期性交替）或过小（前段集中）都拒绝随机性；大样本用正态近似，小样本查游程临界值表。`, R`拆分·游程检验的统计量`);
    t222Link('ss12', 'ss12-q2');

    // test19 检验统计量的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'test19'; }); if (c) Object.assign(c, { title: R`检验统计量的定义`, front: R`什么是检验统计量？`, back: R`用于检验原假设、只依赖样本且在原假设下有已知分布的统计量。` }); })();
    put('test19-q2', 'testing', R`检验统计量与拒绝域、p 值的关系`, R`检验统计量与拒绝域、$p$ 值是什么关系？`, R`拒绝域：使 $H_0$ 被拒绝的检验统计量取值集合。
$p$ 值：在原假设下，检验统计量取到当前值或更极端值的概率。
检验统计量与估计量不同，前者要构造已知分布；$p$ 值不是“原假设为真的概率”。`, R`拆分·检验统计量与拒绝域、p 值的关系`);
    t222Link('test19', 'test19-q2');

    // test20 置信区间与检验的对偶关系
    (function () { var c = DATA.find(function (x) { return x.id === 'test20'; }); if (c) Object.assign(c, { title: R`置信区间与检验的对偶关系`, front: R`置信区间与假设检验有什么对偶关系？`, back: R`对 $H_0:\theta=\theta_0$ 的双侧检验（水平 $\alpha$），不拒绝 $\theta_0$ 当且仅当 $\theta_0$ 落在参数 $\theta$ 的 $1-\alpha$ 置信区间内。
若接受域为 $\{\theta_0:|T(\theta_0)|\le c\}$，把 $\theta_0$ 换成 $\theta$ 解不等式即得置信区间。` }); })();
    put('test20-q2', 'testing', R`由置信区间判断显著性`, R`如何由置信区间判断显著性？`, R`算出 CI 后看 $\theta_0$ 是否在区间内，等价于看 $p$ 值是否大于 $\alpha$。
单侧检验对应单侧置信限，不是双侧区间。
区间包含 $\theta_0$ 是“不拒绝”，不是“接受”；多重比较时逐一对每个 $\theta_0$ 用同一 $\alpha$ 会放大第一类错误。`, R`拆分·由置信区间判断显著性`);
    t222Link('test20', 'test20-q2');
  })();

  // ===== T224 题库缺口补卡：随机游走与赌徒破产（2021 真题考过，原库无卡） =====
  DATA.push(
    F('pb20', 'prob_basic', R`随机游走与反射原理`,
      R`对称随机游走中，从 $0$ 出发首次到达 $a$ 或 $-b$ 的概率如何求？`,
      R`设 $S_n=\sum_{i=1}^{n}X_i$，$X_i=\pm1$ 等概率。记 $\tau=\min\{n:S_n=a\ \text{或}\ S_n=-b\}$。
**吸收概率**（用可选停时/鞅）：$E(S_\tau)=0$，故
$$a\,P(S_\tau=a)-b\,P(S_\tau=-b)=0\ \Rightarrow\ P(S_\tau=a)=\frac{b}{a+b}.$$
**反射原理**：从 $0$ 出发、在时刻 $n$ 之前曾到达 $a$ 的路径数，等于从 $2a$ 出发到达 $S_n$ 的路径数；由此可得首达时间的分布
$$P(\tau_a=n)=\frac{a}{n}P(S_n=a).$$
**要点**：先写出停时处的方程（鞅或全期望），再解线性方程组；不要直接套二项分布。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`),
    F('pb21', 'prob_basic', R`赌徒破产问题`,
      R`甲、乙赌博，甲每局赢 1 元的概率为 $p$，输 1 元的概率为 $q=1-p$；甲本金 $k$ 元，乙 $N-k$ 元，输光即停。甲最终赢光乙的概率与平均局数是多少？`,
      R`**破产概率**：设 $u_i$ 为甲本金 $i$ 时最终赢光的概率，则
$$u_i=pu_{i+1}+qu_{i-1},\qquad u_0=0,\ u_N=1.$$
解得
$$u_k=\begin{cases}\dfrac{1-(q/p)^k}{1-(q/p)^N},&p\ne\frac12,\\[4pt]\dfrac{k}{N},&p=\frac12.\end{cases}$$
**平均局数**：$p=\frac12$ 时 $E(\tau)=k(N-k)$；一般情形由同一差分方程的解给出。
**要点**：这是「两端吸收的随机游走」，与对称随机游走是同一模型；$p\le q$ 时长期破产概率趋于 1。
**考纲**：北大 431 统计历年真题未考，属 432/进阶备查，浏览即可。`)
  );
  META['pb20'] = [4, '考点·随机游走'];
  META['pb21'] = [4, '考点·赌徒破产'];
  t199Link('pb20', 'pb02', '前置');
  t199Link('pb02', 'pb20', '延伸');
  t199Link('pb21', 'pb20', '前置');
  t199Link('pb20', 'pb21', '延伸');
  t199Link('pb21', 'rv02', '前置');

  // ===== T221 归档卡处置：重复 / 无效卡彻底移除（元数据与关联边同步清理） =====
  (function () {
    var dead = { pb10: 1, sx03: 1, test18: 1, ss13: 1 };
    for (var i = DATA.length - 1; i >= 0; i--) if (dead[DATA[i].id]) DATA.splice(i, 1);
    Object.keys(dead).forEach(function (id) { delete META[id]; });
    Object.keys(REL).forEach(function (k) {
      if (dead[k]) { delete REL[k]; return; }
      REL[k] = (REL[k] || []).filter(function (e) { return e && !dead[e.to]; });
    });
  })();


  return { id: 'stats', group: 'acad', name: '统计学', short: '统计', CATS: CATS, DATA: DATA, META: META, EXAMPLE: EXAMPLE, REL: REL, PITFALL: PITFALL, MNEM: MNEM, ORDER: ['describe', 'prob_basic', 'dist', 'multidim', 'numchar', 'limit', 'sampling', 'estimation', 'testing', 'regress'] };
})();
