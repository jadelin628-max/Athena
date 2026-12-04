/*
 * 考研数学三 · 关键公式数据库
 * 字段：id（唯一）、cat（分类）、title（简短名称，用于自测选项）、
 *       front（回忆提示）、back（答案，可含 LaTeX）
 * 所有含 LaTeX 的字符串均使用 String.raw 模板，避免反斜杠转义问题。
 */
window.SUBJECTS = window.SUBJECTS || {};
window.SUBJECTS.math3 = (function () {
  const R = String.raw;

  const CATS = {
    limit: '极限与连续',
    infinitesimal: '等价无穷小',
    derivative: '导数公式',
    drule: '求导法则',
    integral: '积分公式',
    taylor: '泰勒公式',
    mvt: '中值定理',
    trig: '三角公式',
    inequality: '常用不等式',
    series: '无穷级数',
    ode: '微分方程与差分方程',
    multi: '多元函数',
    doubleint: '二重积分',
    linalg: '线性代数',
    econapp: '经济应用',
  };

  const F = (id, cat, title, front, back) => ({ id, cat, title, front, back });


  const DATA = [
    // ============ 极限与连续 ============
    F('lim01', 'limit', '第一重要极限 · sin x 与 x 之比',
      '第一重要极限：正弦函数与自变量之比在自变量趋于零时的极限值是多少？',
      R`$$\lim_{x\to 0}\frac{\sin x}{x}=1$$`),
    F('lim02', 'limit', '重要极限 · tan x 与 x 之比',
      '重要极限：正切函数与自变量之比在自变量趋于零时的极限值是多少？',
      R`$$\lim_{x\to 0}\frac{\tan x}{x}=1$$`),
    F('lim03', 'limit', '重要极限 · arcsin x 与 x 之比',
      '重要极限：反正弦函数与自变量之比在自变量趋于零时的极限值是多少？',
      R`$$\lim_{x\to 0}\frac{\arcsin x}{x}=1$$`),
    F('lim04', 'limit', '重要极限 · arctan x 与 x 之比',
      '重要极限：反正切函数与自变量之比在自变量趋于零时的极限值是多少？',
      R`$$\lim_{x\to 0}\frac{\arctan x}{x}=1$$`),
    F('lim05', 'limit', '重要极限 · 1 减 cos x 与 x 平方之比',
      '重要极限：一减余弦函数与自变量平方之比在自变量趋于零时的极限值是多少？',
      R`$$\lim_{x\to 0}\frac{1-\cos x}{x^{2}}=\frac{1}{2}$$`),
    F('lim06', 'limit', '重要极限 · ln(1+x) 与 x 之比',
      '对数函数 ln(1+x) 与自变量之比在自变量趋于零时的重要极限及其等价无穷小形式。',
      R`$$\lim_{x\to 0}\frac{\ln(1+x)}{x}=1$$`),
    F('lim07', 'limit', '重要极限 · e 的 x 次幂减 1 与 x 之比',
      '指数函数 e 的 x 次幂减一后与自变量之比在自变量趋于零时的重要极限。',
      R`$$\lim_{x\to 0}\frac{e^{x}-1}{x}=1$$`),
    F('lim08', 'limit', '重要极限 · 幂函数差商与任意指数',
      '一加 x 的任意次幂减一后与自变量之比在自变量趋于零时的重要极限。',
      R`$$\lim_{x\to 0}\frac{(1+x)^{\alpha}-1}{x}=\alpha$$`),
    F('lim09', 'limit', '第二重要极限 · 1 加 1/x 的 x 次幂',
      '第二重要极限的数列形式：一加自变量的倒数再取自变量次幂，在自变量趋于无穷时的极限。',
      R`$$\lim_{x\to \infty}\left(1+\frac{1}{x}\right)^{x}=e$$`),
    F('lim10', 'limit', '第二重要极限 · 1 加 x 的 1/x 次幂',
      '第二重要极限的函数形式：一加 x 后取 x 的倒数次幂，在 x 趋于零时的极限。',
      R`$$\lim_{x\to 0}(1+x)^{\frac{1}{x}}=e$$`),
    F('lim11', 'limit', '第二重要极限 · 含常数 a 的推广',
      '第二重要极限的推广：一加常数除以自变量再取自变量次幂时的极限及其依赖参数。',
      R`$$\lim_{x\to \infty}\left(1+\frac{a}{x}\right)^{x}=e^{a}$$`),

    // ============ 等价无穷小 ============
    F('inf01', 'infinitesimal', R`等价：$\sin x\sim x$`,
      R`$$x\to 0:\quad \sin x \sim\ ?$$`,
      R`$$\sin x \sim x$$`),
    F('inf02', 'infinitesimal', R`等价：$\tan x\sim x$`,
      R`$$x\to 0:\quad \tan x \sim\ ?$$`,
      R`$$\tan x \sim x$$`),
    F('inf03', 'infinitesimal', R`等价：$\arcsin x\sim x$`,
      R`$$x\to 0:\quad \arcsin x \sim\ ?$$`,
      R`$$\arcsin x \sim x$$`),
    F('inf04', 'infinitesimal', R`等价：$\arctan x\sim x$`,
      R`$$x\to 0:\quad \arctan x \sim\ ?$$`,
      R`$$\arctan x \sim x$$`),
    F('inf05', 'infinitesimal', R`等价：$\ln(1+x)\sim x$`,
      R`$$x\to 0:\quad \ln(1+x) \sim\ ?$$`,
      R`$$\ln(1+x) \sim x$$`),
    F('inf06', 'infinitesimal', R`等价：$e^{x}-1\sim x$`,
      R`$$x\to 0:\quad e^{x}-1 \sim\ ?$$`,
      R`$$e^{x}-1 \sim x$$`),
    F('inf07', 'infinitesimal', R`等价：$a^{x}-1\sim x\ln a$`,
      R`$$x\to 0:\quad a^{x}-1 \sim\ ?$$`,
      R`$$a^{x}-1 \sim x\ln a\quad(a>0,\ a\neq1)$$`),
    F('inf08', 'infinitesimal', R`等价：$1-\cos x\sim \frac{x^{2}}{2}$`,
      R`$$x\to 0:\quad 1-\cos x \sim\ ?$$`,
      R`$$1-\cos x \sim \frac{1}{2}x^{2}$$`),
    F('inf09', 'infinitesimal', R`等价：$(1+x)^{\alpha}-1\sim \alpha x$`,
      R`$$x\to 0:\quad (1+x)^{\alpha}-1 \sim\ ?$$`,
      R`$$(1+x)^{\alpha}-1 \sim \alpha x$$`),
    F('inf10', 'infinitesimal', R`等价：$x-\sin x\sim \frac{x^{3}}{6}$`,
      R`$$x\to 0:\quad x-\sin x \sim\ ?$$`,
      R`$$x-\sin x \sim \frac{x^{3}}{6}$$`),
    F('inf11', 'infinitesimal', R`等价：$\tan x-x\sim \frac{x^{3}}{3}$`,
      R`$$x\to 0:\quad \tan x - x \sim\ ?$$`,
      R`$$\tan x - x \sim \frac{x^{3}}{3}$$`),
    F('inf12', 'infinitesimal', R`等价：$x-\ln(1+x)\sim \frac{x^{2}}{2}$`,
      R`$$x\to 0:\quad x-\ln(1+x) \sim\ ?$$`,
      R`$$x-\ln(1+x) \sim \frac{x^{2}}{2}$$`),
    F('inf13', 'infinitesimal', R`等价：$x-\arctan x\sim \frac{x^{3}}{3}$`,
      R`$$x\to 0:\quad x-\arctan x \sim\ ?$$`,
      R`$$x-\arctan x \sim \frac{x^{3}}{3}$$`),

    // ============ 导数公式 ============
    F('d01', 'derivative', R`$(x^{n})$ 求导`,
      R`基本求导公式：$$f(x)=x^{n}$$`,
      R`$$f'(x)=n\,x^{n-1}$$`),
    F('d02', 'derivative', R`$(e^{x})$ 求导`,
      R`基本求导公式：$$f(x)=e^{x}$$`,
      R`$$f'(x)=e^{x}$$`),
    F('d03', 'derivative', R`$(a^{x})$ 求导`,
      R`基本求导公式：$$f(x)=a^{x}$$`,
      R`$$f'(x)=a^{x}\ln a\quad(a>0,\ a\neq1)$$`),
    F('d04', 'derivative', R`$(\ln x)$ 求导`,
      R`基本求导公式：$$f(x)=\ln x$$`,
      R`$$f'(x)=\frac{1}{x}$$`),
    F('d05', 'derivative', R`$(\log_{a} x)$ 求导`,
      R`基本求导公式：$$f(x)=\log_{a} x$$`,
      R`$$f'(x)=\frac{1}{x\ln a}$$`),
    F('d06', 'derivative', R`$(\sin x)$ 求导`,
      R`基本求导公式：$$f(x)=\sin x$$`,
      R`$$f'(x)=\cos x$$`),
    F('d07', 'derivative', R`$(\cos x)$ 求导`,
      R`基本求导公式：$$f(x)=\cos x$$`,
      R`$$f'(x)=-\sin x$$`),
    F('d08', 'derivative', R`$(\tan x)$ 求导`,
      R`基本求导公式：$$f(x)=\tan x$$`,
      R`$$f'(x)=\sec^{2} x=\frac{1}{\cos^{2}x}$$`),
    F('d09', 'derivative', R`$(\cot x)$ 求导`,
      R`基本求导公式：$$f(x)=\cot x$$`,
      R`$$f'(x)=-\csc^{2} x=-\frac{1}{\sin^{2}x}$$`),
    F('d10', 'derivative', R`$(\sec x)$ 求导`,
      R`基本求导公式：$$f(x)=\sec x$$`,
      R`$$f'(x)=\sec x\tan x$$`),
    F('d11', 'derivative', R`$(\csc x)$ 求导`,
      R`基本求导公式：$$f(x)=\csc x$$`,
      R`$$f'(x)=-\csc x\cot x$$`),
    F('d12', 'derivative', R`$(\arcsin x)$ 求导`,
      R`基本求导公式：$$f(x)=\arcsin x$$`,
      R`$$f'(x)=\frac{1}{\sqrt{1-x^{2}}}$$`),
    F('d13', 'derivative', R`$(\arccos x)$ 求导`,
      R`基本求导公式：$$f(x)=\arccos x$$`,
      R`$$f'(x)=-\frac{1}{\sqrt{1-x^{2}}}$$`),
    F('d14', 'derivative', R`$(\arctan x)$ 求导`,
      R`基本求导公式：$$f(x)=\arctan x$$`,
      R`$$f'(x)=\frac{1}{1+x^{2}}$$`),
    F('d15', 'derivative', R`$(\operatorname{arccot} x)$ 求导`,
      R`基本求导公式：$$f(x)=\operatorname{arccot} x$$`,
      R`$$f'(x)=-\frac{1}{1+x^{2}}$$`),

    // ============ 求导法则 ============
    F('dr01', 'drule', '线性法则',
      R`写出函数和差与数乘的求导法则`,
      R`$$(u\pm v)'=u'\pm v',\qquad (Cu)'=C u'$$`),
    F('dr02', 'drule', '乘法法则',
      R`写出乘积的求导法则`,
      R`$$(uv)'=u'v+uv'$$`),
    F('dr03', 'drule', '除法法则',
      R`写出商的求导法则`,
      R`$$\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^{2}}$$`),
    F('dr04', 'drule', '链式法则',
      R`写出复合函数求导的链式法则`,
      R`$$\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}$$`),
    F('dr05', 'drule', '反函数求导',
      R`写出反函数的求导法则`,
      R`$$\left[f^{-1}(y)\right]'=\frac{1}{f'(x)}\quad\text{其中 }x=f^{-1}(y)$$`),
    F('dr06', 'drule', '参数方程求导',
      R`参数方程求导：$$x=x(t),\ y=y(t)$$`,
      R`$$\frac{dy}{dx}=\frac{dy/dt}{dx/dt}$$`),

    // ============ 积分公式 ============
    F('int01', 'integral', R`$\int k\,dx$`,
      R`基本积分公式：$$\int k\,dx$$`,
      R`$$\int k\,dx=kx+C$$`),
    F('int02', 'integral', R`$\int x^{n}\,dx$`,
      R`基本积分公式：$$\int x^{n}\,dx$$`,
      R`$$\int x^{n}\,dx=\frac{x^{n+1}}{n+1}+C\quad(n\neq -1)$$`),
    F('int03', 'integral', R`$\int \frac{1}{x}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{x}\,dx$$`,
      R`$$\int \frac{1}{x}\,dx=\ln|x|+C$$`),
    F('int04', 'integral', R`$\int e^{x}\,dx$`,
      R`基本积分公式：$$\int e^{x}\,dx$$`,
      R`$$\int e^{x}\,dx=e^{x}+C$$`),
    F('int05', 'integral', R`$\int a^{x}\,dx$`,
      R`基本积分公式：$$\int a^{x}\,dx$$`,
      R`$$\int a^{x}\,dx=\frac{a^{x}}{\ln a}+C\quad(a>0,\ a\neq1)$$`),
    F('int06', 'integral', R`$\int \sin x\,dx$`,
      R`基本积分公式：$$\int \sin x\,dx$$`,
      R`$$\int \sin x\,dx=-\cos x+C$$
负号最易漏（$\sin x$ 的原函数是 $-\cos x$）；$\int\cos x\,dx=\sin x+C$ 无负号，两者对比记。`),
    F('int07', 'integral', R`$\int \cos x\,dx$`,
      R`基本积分公式：$$\int \cos x\,dx$$`,
      R`$$\int \cos x\,dx=\sin x+C$$
$\sin$、$\cos$ 互为原函数时 $\sin$ 要配负号（$\int\sin x\,dx=-\cos x+C$），$\cos$ 无负号；勿忘任意常数 $C$。`),
    F('int08', 'integral', R`$\int \tan x\,dx$`,
      R`基本积分公式：$$\int \tan x\,dx$$`,
      R`$$\int \tan x\,dx=-\ln|\cos x|+C$$`),
    F('int09', 'integral', R`$\int \cot x\,dx$`,
      R`基本积分公式：$$\int \cot x\,dx$$`,
      R`$$\int \cot x\,dx=\ln|\sin x|+C$$`),
    F('int10', 'integral', R`$\int \sec x\,dx$`,
      R`基本积分公式：$$\int \sec x\,dx$$`,
      R`$$\int \sec x\,dx=\ln|\sec x+\tan x|+C$$`),
    F('int11', 'integral', R`$\int \csc x\,dx$`,
      R`基本积分公式：$$\int \csc x\,dx$$`,
      R`$$\int \csc x\,dx=\ln|\csc x-\cot x|+C$$`),
    F('int12', 'integral', R`$\int \sec^{2}x\,dx$`,
      R`基本积分公式：$$\int \sec^{2}x\,dx$$`,
      R`$$\int \sec^{2}x\,dx=\tan x+C$$`),
    F('int13', 'integral', R`$\int \csc^{2}x\,dx$`,
      R`基本积分公式：$$\int \csc^{2}x\,dx$$`,
      R`$$\int \csc^{2}x\,dx=-\cot x+C$$`),
    F('int14', 'integral', R`$\int \sec x\tan x\,dx$`,
      R`基本积分公式：$$\int \sec x\tan x\,dx$$`,
      R`$$\int \sec x\tan x\,dx=\sec x+C$$`),
    F('int15', 'integral', R`$\int \csc x\cot x\,dx$`,
      R`基本积分公式：$$\int \csc x\cot x\,dx$$`,
      R`$$\int \csc x\cot x\,dx=-\csc x+C$$`),
    F('int16', 'integral', R`$\int \frac{1}{1+x^{2}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{1+x^{2}}\,dx$$`,
      R`$$\int \frac{1}{1+x^{2}}\,dx=\arctan x+C$$`),
    F('int17', 'integral', R`$\int \frac{1}{\sqrt{1-x^{2}}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{\sqrt{1-x^{2}}}\,dx$$`,
      R`$$\int \frac{1}{\sqrt{1-x^{2}}}\,dx=\arcsin x+C$$`),
    F('int18', 'integral', R`$\int \frac{1}{a^{2}+x^{2}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{a^{2}+x^{2}}\,dx$$`,
      R`$$\int \frac{1}{a^{2}+x^{2}}\,dx=\frac{1}{a}\arctan\frac{x}{a}+C\quad(a\neq0)$$`),
    F('int19', 'integral', R`$\int \frac{1}{x^{2}-a^{2}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{x^{2}-a^{2}}\,dx$$`,
      R`$$\int \frac{1}{x^{2}-a^{2}}\,dx=\frac{1}{2a}\ln\left|\frac{x-a}{x+a}\right|+C$$`),
    F('int20', 'integral', R`$\int \frac{1}{a^{2}-x^{2}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{a^{2}-x^{2}}\,dx$$`,
      R`$$\int \frac{1}{a^{2}-x^{2}}\,dx=\frac{1}{2a}\ln\left|\frac{a+x}{a-x}\right|+C$$`),
    F('int21', 'integral', R`$\int \frac{1}{\sqrt{x^{2}\pm a^{2}}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{\sqrt{x^{2}\pm a^{2}}}\,dx$$`,
      R`$$\int \frac{1}{\sqrt{x^{2}\pm a^{2}}}\,dx=\ln\left|x+\sqrt{x^{2}\pm a^{2}}\right|+C$$`),
    F('int22', 'integral', R`$\int \frac{1}{\sqrt{a^{2}-x^{2}}}\,dx$`,
      R`基本积分公式：$$\int \frac{1}{\sqrt{a^{2}-x^{2}}}\,dx$$`,
      R`$$\int \frac{1}{\sqrt{a^{2}-x^{2}}}\,dx=\arcsin\frac{x}{a}+C\quad(a>0)$$`),

    // ============ 泰勒公式 ============
    F('tay01', 'taylor', R`麦克劳林：$e^{x}$`,
      R`写出 $e^{x}$ 的麦克劳林展开式`,
      R`$$e^{x}=1+x+\frac{x^{2}}{2!}+\frac{x^{3}}{3!}+\cdots+\frac{x^{n}}{n!}+o(x^{n})$$`),
    F('tay02', 'taylor', R`麦克劳林：$\sin x$`,
      R`写出 $\sin x$ 的麦克劳林展开式`,
      R`$$\sin x=x-\frac{x^{3}}{3!}+\frac{x^{5}}{5!}-\cdots+(-1)^{n}\frac{x^{2n+1}}{(2n+1)!}+o(x^{2n+1})$$`),
    F('tay03', 'taylor', R`麦克劳林：$\cos x$`,
      R`写出 $\cos x$ 的麦克劳林展开式`,
      R`$$\cos x=1-\frac{x^{2}}{2!}+\frac{x^{4}}{4!}-\cdots+(-1)^{n}\frac{x^{2n}}{(2n)!}+o(x^{2n})$$`),
    F('tay04', 'taylor', R`麦克劳林：$\ln(1+x)$`,
      R`写出 $\ln(1+x)$ 的麦克劳林展开式`,
      R`$$\ln(1+x)=x-\frac{x^{2}}{2}+\frac{x^{3}}{3}-\cdots+(-1)^{n-1}\frac{x^{n}}{n}+o(x^{n})$$`),
    F('tay05', 'taylor', R`麦克劳林：$(1+x)^{\alpha}$`,
      R`写出 $(1+x)^{\alpha}$ 的麦克劳林展开式`,
      R`$$(1+x)^{\alpha}=1+\alpha x+\frac{\alpha(\alpha-1)}{2!}x^{2}+\cdots+\frac{\alpha(\alpha-1)\cdots(\alpha-n+1)}{n!}x^{n}+o(x^{n})$$`),
    F('tay06', 'taylor', R`麦克劳林：$\frac{1}{1-x}$`,
      R`写出 $\dfrac{1}{1-x}$ 的麦克劳林展开式`,
      R`$$\frac{1}{1-x}=1+x+x^{2}+\cdots+x^{n}+o(x^{n})$$`),
    F('tay07', 'taylor', R`麦克劳林：$\frac{1}{1+x}$`,
      R`写出 $\dfrac{1}{1+x}$ 的麦克劳林展开式与收敛域（并与 $\dfrac{1}{1-x}$ 区分）`,
      R`$$\frac{1}{1+x}=1-x+x^{2}-x^{3}+\cdots+(-1)^{n}x^{n}+o(x^{n})$$`),
    F('tay08', 'taylor', R`麦克劳林：$\tan x$`,
      R`写出 $\tan x$ 的麦克劳林展开式（并说明其来源与收敛区间）`,
      R`$$\tan x=x+\frac{x^{3}}{3}+\frac{2x^{5}}{15}+\frac{17x^{7}}{315}+o(x^{7})$$`),
    F('tay11', 'taylor', '常用麦克劳林展开的收敛域',
      R`常用麦克劳林展开的收敛域与端点行为是什么？`,
      R`$$\begin{array}{c|c}\hline e^{x},\ \sin x,\ \cos x & (-\infty,+\infty)\\[2pt] \ln(1+x) & -1<x\le1\ (x=1\ \text{条件收敛},\ x=-1\ \text{发散})\\[2pt] (1+x)^{\alpha} & |x|<1\ (\alpha\notin\mathbb{N};\ \text{端点看}\ \alpha)\\[2pt] \dfrac{1}{1-x},\ \dfrac{1}{1+x} & |x|<1\ (\text{后者端点均发散})\\[2pt] \tan x & |x|<\dfrac{\pi}{2}\ \text{（到最近奇点）}\end{array}$$`),

    F('tay09', 'taylor', R`麦克劳林：$\arcsin x$`,
      R`写出 $\arcsin x$ 的麦克劳林展开式（前几项）`,
      R`$$\arcsin x=x+\frac{x^{3}}{6}+\frac{3x^{5}}{40}+o(x^{5})$$`),
    F('tay10', 'taylor', R`麦克劳林：$\arctan x$`,
      R`写出 $\arctan x$ 的麦克劳林展开式（前几项）`,
      R`$$\arctan x=x-\frac{x^{3}}{3}+\frac{x^{5}}{5}-\frac{x^{7}}{7}+\cdots$$`),

    // ============ 中值定理 ============
    F('mvt01', 'mvt', '罗尔定理',
      R`叙述罗尔定理的条件与结论`,
      R`若 $f(x)$ 在 $[a,b]$ 上连续，在 $(a,b)$ 内可导，且 $f(a)=f(b)$，则存在 $\xi\in(a,b)$，使 $f'(\xi)=0$。`),
    F('mvt02', 'mvt', '拉格朗日中值定理',
      R`叙述拉格朗日中值定理`,
      R`若 $f(x)$ 在 $[a,b]$ 上连续，在 $(a,b)$ 内可导，则存在 $\xi\in(a,b)$，使$$f(b)-f(a)=f'(\xi)(b-a)$$`),
    F('mvt03', 'mvt', '柯西中值定理',
      R`叙述柯西中值定理`,
      R`若 $f,g$ 在 $[a,b]$ 上连续，在 $(a,b)$ 内可导且 $g'(x)\neq 0$，则存在 $\xi\in(a,b)$，使$$\frac{f(b)-f(a)}{g(b)-g(a)}=\frac{f'(\xi)}{g'(\xi)}$$`),
    F('mvt04', 'mvt', '泰勒中值定理',
      R`写出带拉格朗日余项的泰勒公式`,
      R`$$f(x)=\sum_{k=0}^{n}\frac{f^{(k)}(x_{0})}{k!}(x-x_{0})^{k}+R_{n}(x),$$其中$$R_{n}(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-x_{0})^{n+1}$$`),

    // ============ 三角公式 ============
    F('trig01', 'trig', R`平方关系 $\sin^{2}x+\cos^{2}x$`,
      R`写出基本平方关系式`,
      R`$$\sin^{2}x+\cos^{2}x=1$$`),
    F('trig02', 'trig', R`平方关系 $1+\tan^{2}x$`,
      R`写出 $\tan x$ 与 $\sec x$ 的平方关系`,
      R`$$1+\tan^{2}x=\sec^{2}x$$`),
    F('trig03', 'trig', R`平方关系 $1+\cot^{2}x$`,
      R`写出 $\cot x$ 与 $\csc x$ 的平方关系`,
      R`$$1+\cot^{2}x=\csc^{2}x$$`),
    F('trig04', 'trig', R`和角 $\sin(a+b)$`,
      R`写出 $\sin(a+b)$ 的展开式`,
      R`$$\sin(a+b)=\sin a\cos b+\cos a\sin b$$`),
    F('trig05', 'trig', R`和角 $\cos(a+b)$`,
      R`写出 $\cos(a+b)$ 的展开式`,
      R`$$\cos(a+b)=\cos a\cos b-\sin a\sin b$$`),
    F('trig06', 'trig', R`二倍角 $\sin 2x$`,
      R`写出二倍角公式 $\sin 2x$`,
      R`$$\sin 2x=2\sin x\cos x$$`),
    F('trig07', 'trig', R`二倍角 $\cos 2x$`,
      R`写出二倍角公式 $\cos 2x$ 的三种形式`,
      R`$$\cos 2x=\cos^{2}x-\sin^{2}x=2\cos^{2}x-1=1-2\sin^{2}x$$`),
    F('trig08', 'trig', R`二倍角 $\tan 2x$`,
      R`写出二倍角公式 $\tan 2x$`,
      R`$$\tan 2x=\frac{2\tan x}{1-\tan^{2}x}$$`),
    F('trig09', 'trig', R`半角 $\sin^{2}\frac{x}{2}$`,
      R`写出半角公式 $\sin^{2}\frac{x}{2}$`,
      R`$$\sin^{2}\frac{x}{2}=\frac{1-\cos x}{2}$$`),
    F('trig10', 'trig', R`半角 $\cos^{2}\frac{x}{2}$`,
      R`写出半角公式 $\cos^{2}\frac{x}{2}$`,
      R`$$\cos^{2}\frac{x}{2}=\frac{1+\cos x}{2}$$`),
    F('trig11', 'trig', R`积化和差 $\sin a\cos b$`,
      R`写出积化和差公式 $\sin a\cos b$`,
      R`$$\sin a\cos b=\frac{1}{2}\left[\sin(a+b)+\sin(a-b)\right]$$`),
    F('trig12', 'trig', R`和差化积 $\sin a+\sin b$`,
      R`写出和差化积公式 $\sin a+\sin b$`,
      R`$$\sin a+\sin b=2\sin\frac{a+b}{2}\cos\frac{a-b}{2}$$`),
    F('trig13', 'trig', '辅助角公式',
      R`写出辅助角公式 $a\sin x+b\cos x$`,
      R`$$a\sin x+b\cos x=\sqrt{a^{2}+b^{2}}\,\sin(x+\varphi)$$其中 $\varphi$ 由$$\sin\varphi=\frac{b}{\sqrt{a^{2}+b^{2}}},\quad \cos\varphi=\frac{a}{\sqrt{a^{2}+b^{2}}}$$确定（即 $\tan\varphi=\frac{b}{a}$，且 $\varphi$ 所在象限由 $a,b$ 的符号决定）。`),

    // ============ 常用不等式 ============
    F('ineq01', 'inequality', R`$|\sin x|\le |x|$`,
      R`写出 $|\sin x|\le|x|$ 的成立条件、等号条件与常见用途`,
      R`$$|\sin x|\le|x|\quad(x\in\mathbb{R})$$（等号仅当 $x=0$）`),
    F('ineq02', 'inequality', R`$\sin x<x<\tan x$`,
      R`在 $(0,\frac{\pi}{2})$ 内，$\sin x、x、\tan x$ 的大小关系`,
      R`$$\sin x<x<\tan x\qquad\left(0<x<\frac{\pi}{2}\right)$$`),
    F('ineq03', 'inequality', R`$e^{x}\ge 1+x$`,
      R`写出 $e^{x}$ 的常用不等式`,
      R`$$e^{x}\ge 1+x\qquad(x\in\mathbb{R})$$`),
    F('ineq04', 'inequality', R`$\ln(1+x)\le x$`,
      R`写出 $\ln(1+x)$ 的常用不等式`,
      R`$$\ln(1+x)\le x\qquad(x>-1)$$`),
    F('ineq05', 'inequality', R`基本不等式 $a+b\ge 2\sqrt{ab}$`,
      R`写出基本不等式（均值不等式）`,
      R`$$\frac{a+b}{2}\ge\sqrt{ab}\qquad(a,b>0)$$`),
    F('ineq06', 'inequality', '柯西不等式',
      R`写出柯西不等式`,
      R`$$(a^{2}+b^{2})(c^{2}+d^{2})\ge(ac+bd)^{2}$$`),

    // ============ 无穷级数 ============
    F('ser01', 'series', '几何级数收敛条件',
      R`几何级数 $\sum_{n=0}^{\infty}q^{n}$ 的收敛条件与和`,
      R`$$\sum_{n=0}^{\infty}q^{n}\ \text{收敛}\iff |q|<1,\quad \text{和为}\ \frac{1}{1-q}$$`),
    F('ser02', 'series', 'p级数收敛条件',
      R`$p$ 级数 $\sum_{n=1}^{\infty}\frac{1}{n^{p}}$ 的收敛条件`,
      R`$$\sum_{n=1}^{\infty}\frac{1}{n^{p}}\ \text{收敛}\iff p>1$$`),
    F('ser03', 'series', '等比数列求和',
      R`写出等比数列前 $n$ 项和公式`,
      R`$$S_{n}=\frac{a_{1}(1-q^{n})}{1-q}\quad(q\neq 1)$$`),
    F('ser04', 'series', '调和级数发散',
      R`调和级数 $\sum_{n=1}^{\infty}\frac{1}{n}$ 的敛散性`,
      R`$$\sum_{n=1}^{\infty}\frac{1}{n}\ \text{发散}$$`),
    F('ser05', 'series', '交错级数莱布尼茨判别法',
      R`叙述交错级数的莱布尼茨判别法`,
      R`若 $\{u_{n}\}$ 满足：$u_{n}\ge0$，单调递减（从某项起即可）且 $\lim_{n\to\infty}u_{n}=0$，则 $\sum (-1)^{n}u_{n}$ 收敛。`),
    F('ser06', 'series', '比值判别法',
      R`叙述正项级数的比值（达朗贝尔）判别法`,
      R`设 $\lim_{n\to\infty}\dfrac{u_{n+1}}{u_{n}}=\rho$，则 $\rho<1$ 收敛，$\rho>1$ 发散，$\rho=1$ 无法判定。`),
    F('ser07', 'series', '根值判别法',
      R`叙述正项级数的根值（柯西）判别法`,
      R`设 $\lim_{n\to\infty}\sqrt[n]{u_{n}}=\rho$，则 $\rho<1$ 收敛，$\rho>1$ 发散，$\rho=1$ 无法判定。`),
    F('ser08', 'series', R`常用和 $\frac{1}{n^{2}}$`,
      R`级数 $\sum_{n=1}^{\infty}\frac{1}{n^{2}}$ 的和`,
      R`$$\sum_{n=1}^{\infty}\frac{1}{n^{2}}=\frac{\pi^{2}}{6}$$`),
    F('ser09', 'series', R`常用和 $\frac{1}{n(n+1)}$`,
      R`级数 $\sum_{n=1}^{\infty}\frac{1}{n(n+1)}$ 的和`,
      R`$$\sum_{n=1}^{\infty}\frac{1}{n(n+1)}=1$$`),

    // ============ 微分方程 ============
    F('ode01', 'ode', '可分离变量方程',
      R`可分离变量方程 $\dfrac{dy}{dx}=f(x)g(y)$ 的解法`,
      R`分离变量：$$\frac{dy}{g(y)}=f(x)\,dx,\quad \text{两边积分}$$`),
    F('ode02', 'ode', '一阶线性通解公式',
      R`一阶线性微分方程 $y'+P(x)y=Q(x)$ 的通解公式`,
      R`$$y=e^{-\int P\,dx}\left[\int Q\,e^{\int P\,dx}\,dx+C\right]$$`),
    F('ode03', 'ode', '二阶常系数齐次（特征方程）',
      R`二阶常系数齐次方程 $y''+py'+qy=0$ 的特征方程与解`,
      R`**特征方程 $r^{2}+pr+q=0$：** 两不等实根→$y=C_{1}e^{r_{1}x}+C_{2}e^{r_{2}x}$；重根 $r$→$y=(C_{1}+C_{2}x)e^{rx}$；共轭复根 $\alpha\pm\beta i$→$y=e^{\alpha x}(C_{1}\cos\beta x+C_{2}\sin\beta x)$。`),
    F('ode04', 'ode', '一阶差分方程通解',
      R`一阶常系数线性差分方程 $y_{x+1}+ay_{x}=0$ 的通解`,
      R`$$y_{x}=C(-a)^{x}$$`),

    // ============ 多元函数 ============
    F('multi01', 'multi', '全微分公式',
      R`写出二元函数 $z=f(x,y)$ 的全微分`,
      R`$$dz=\frac{\partial z}{\partial x}dx+\frac{\partial z}{\partial y}dy$$（$f$ 在点 $(x,y)$ 可微）`),
    F('multi02', 'multi', '隐函数求导公式',
      R`方程 $F(x,y)=0$ 确定的隐函数求导公式`,
      R`$$\frac{dy}{dx}=-\frac{F_{x}}{F_{y}}$$`),
    F('multi03', 'multi', '二元极值判别式',
      R`写出二元函数极值的判别式`,
      R`记 $A=f_{xx},\ B=f_{xy},\ C=f_{yy}$，判别式 $\Delta=AC-B^{2}$。驻点处：$\Delta>0$ 且 $A>0$→极小；$\Delta>0$ 且 $A<0$→极大；$\Delta<0$→非极值；$\Delta=0$→无法判定。`),
    F('multi04', 'multi', '拉格朗日乘数法',
      R`写出条件极值的拉格朗日乘数法`,
      R`求 $f(x,y)$ 在 $\varphi(x,y)=0$ 下的极值：构造 $L=f+\lambda\varphi$，解方程组 $L_{x}=L_{y}=L_{\lambda}=0$。`),
    F('multi05', 'multi', '多元复合函数链式法则',
      R`$z=f(u,v),\ u=u(x,y),\ v=v(x,y)$ 的链式法则`,
      R`$$\frac{\partial z}{\partial x}=\frac{\partial z}{\partial u}\frac{\partial u}{\partial x}+\frac{\partial z}{\partial v}\frac{\partial v}{\partial x}$$`),

    // ============ 线性代数 ============
    F('la01', 'linalg', '行列式乘法定理',
      R`方阵乘积的行列式`,
      R`$$|AB|=|A|\cdot|B|$$（$A,B$ 需为同阶方阵）`),
    F('la02', 'linalg', '逆矩阵（伴随矩阵法）',
      R`用伴随矩阵求逆的公式与步骤`,
      R`$$A^{-1}=\frac{1}{|A|}A^{*}\qquad(|A|\neq 0)$$
步骤：① 算 $|A|$，确认非零；
② 求各元素的代数余子式并按「行列互换」排成 $A^{*}$（注意 $A_{ij}$ 写在 $(j,i)$ 位置，符号 $(-1)^{i+j}$ 勿漏）；
③ 代入公式。
对比：$[A\mid E]\xrightarrow{\text{初等行变换}}[E\mid A^{-1}]$ 适合数字矩阵；伴随法适合低阶或含参数。`),
    F('la03', 'linalg', '克莱姆法则',
      R`叙述克莱姆法则，并写出 $AB=O$ 的常用推论`,
      R`非齐次 $Ax=b$（$n$ 个方程 $n$ 个未知数）：若 $D=|A|\neq 0$，则有唯一解$$x_{i}=\frac{D_{i}}{D}\ (i=1,2,\dots,n)$$其中 $D_{i}$ 是把 $A$ 的第 $i$ 列换成常数列 $b$ 后的行列式。若 $D=0$，则无解或有无穷多解。
齐次 $Ax=0$：$D\neq0\Rightarrow$ 只有零解；$D=0\Rightarrow$ 有非零解（反之亦成立）。`),
    F('la19', 'linalg', '$AB=O$ 的常用结论',
      R`由 $AB=O$ 能推出哪些结论？`,
      R`设 $A$ 为 $m\times n$、$B$ 为 $n\times s$，且 $AB=O$。
① $B$ 的每一列都是齐次方程 $Ax=0$ 的解，故 $r(B)\le n-r(A)$；
② 若 $B\neq O$，则 $Ax=0$ 有非零解，从而 $r(A)<n$（$A$ 的列向量组线性相关）；
③ 若 $A$ 是 $n$ 阶可逆矩阵，则 $B=O$；同理 $B$ 可逆时 $A=O$。
常用形式：$A(\beta_1,\dots,\beta_s)=O$ $\iff$ 每个 $\beta_j$ 都是 $Ax=0$ 的解。`),

    F('la04', 'linalg', '特征方程',
      R`特征方程与特征值的求法`,
      R`$$|\lambda E-A|=0$$
$\lambda$ 为特征值 $\iff$ 该行列式为 $0$；$n$ 阶矩阵在复数域内恰有 $n$ 个特征值（含重数）。特征向量是 $(\lambda E-A)x=0$ 的非零解。`),
    F('la05', 'linalg', '转置运算',
      R`矩阵乘积的转置（注意反序）`,
      R`$$(AB)^{T}=B^{T}A^{T}$$`),
    F('la06', 'linalg', '逆运算',
      R`矩阵乘积的逆（需均可逆，注意反序）`,
      R`$$(AB)^{-1}=B^{-1}A^{-1}$$`),
    F('la07', 'linalg', '秩的不等式',
      R`写出矩阵秩的常用不等式`,
      R`设 $A$ 为 $m\times n$、$B$ 为 $n\times s$ 矩阵（$n$ 为 $A$ 的列数 = $B$ 的行数），则$$r(A)+r(B)-n\ \le\ r(AB)\ \le\ \min\{r(A),\,r(B)\}$$（Sylvester 不等式）。`),
    F('la08', 'linalg', '行列式按行展开',
      R`$n$ 阶行列式按某行（列）展开，并写出代数余子式的线性组合公式`,
      R`按行展开：$$|A|=\sum_{k=1}^{n}a_{ik}A_{ik}=\sum_{k=1}^{n}a_{kj}A_{kj}\quad(A_{ij}=(-1)^{i+j}M_{ij})$$
异行（列）错位展开恒为零：$$\sum_{k=1}^{n}a_{ik}A_{jk}=0\ (i\ne j),\qquad \sum_{k=1}^{n}a_{ki}A_{kj}=0\ (i\ne j)$$
代数余子式的线性组合（大 A 配小 a）：$$k_{1}A_{i1}+\cdots+k_{n}A_{in}=\begin{vmatrix}\ \text{第 }i\ \text{行换成 }(k_{1},\dots,k_{n})\ \\ \text{其余行不变}\end{vmatrix}$$
若系数向量与另一行（列）相同，结果为 $0$。有余子式 $M_{ij}$ 时先按 $A_{ij}=(-1)^{i+j}M_{ij}$ 转化再用。
展开原则：选零最多的行（列）降阶；展到「12+1 型」（如上三角、副对角、范德蒙）可直接套结论。`),
    F('la09', 'linalg', '二次型正定判定',
      R`实对称矩阵（二次型）正定的判定：充要条件与必要条件`,
      R`定义：对任意 $x\neq0$ 恒有 $x^{T}Ax>0$，则称二次型正定、$A$ 正定。
充要条件（任选其一）：① 定义；
② 正惯性指数 $=n$；
③ 存在可逆 $D$ 使 $A=D^{T}D$；
④ $A$ 与单位矩阵合同；
⑤ 特征值全 $>0$；
⑥ 各阶顺序主子式全 $>0$。
必要条件：主对角线元素全 $>0$；$|A|>0$。
判定流程：优先顺序主子式全 $>0$（只需算 $n$ 个）；含参数或已给特征值时用特征值全正。`),

    // ============ 补充：极限与连续 ============
    F('lim12', 'limit', '夹逼准则（两边夹）',
      '夹逼准则：两侧夹住目标函数的条件、结论，以及它在哪类极限题里该被优先想到。',
      R`若 $g(x)\le f(x)\le h(x)$，且 $\lim g(x)=\lim h(x)=A$，则 $\lim f(x)=A$。`),
    F('lim13', 'limit', '单调有界准则',
      '单调有界准则：数列收敛的充分条件、单调方向如何配界，以及求极限时的后续动作。',
      R`单调递增且有上界（或单调递减且有下界）的数列必收敛。`),
    F('lim14', 'limit', 'n 次根号下 n 的数列极限',
      'n 次根号下 n 在 n 趋于无穷时的极限、两条推导思路及可推广的边界。',
      R`$$\lim_{n\to\infty}\sqrt[n]{n}=1$$
思路一（取对数）：$\ln\sqrt[n]{n}=\frac{\ln n}{n}\to0$，故原式 $=e^{0}=1$。
思路二（放缩）：设 $\sqrt[n]{n}=1+h_{n}\ (h_{n}>0)$，由 $(1+h_{n})^{n}\ge\frac{n(n-1)}{2}h_{n}^{2}$ 可推 $h_{n}\to0$。`),
    F('lim15', 'limit', 'n 次根号下正常数 a 的极限',
      'n 次根号下固定正常数在 n 趋于无穷时的极限及其对参数的依赖。',
      R`$$\lim_{n\to\infty}\sqrt[n]{a}=1$$`),
    F('lim16', 'limit', '函数在一点连续的定义',
      '函数在某点连续的完整定义：三个同时成立的条件，以及它与极限存在的关系。',
      R`$$\lim_{x\to x_{0}}f(x)=f(x_{0})$$（有定义、极限存在、极限值等于函数值，三者同时成立）`),
    F('lim17', 'limit', '间断点的分类判据',
      '间断点的分类标准：第一类与第二类的划分依据，以及各自的子型。',
      R`**第一类（左右极限都存在）：** 可去型、跳跃型；第二类（左右极限至少一个不存在）：无穷型、振荡型。`),

    // ============ 补充：求导法则 ============
    F('dr07', 'drule', '莱布尼茨高阶导数',
      R`写出乘积 $uv$ 的 $n$ 阶导数（莱布尼茨公式）`,
      R`$$(uv)^{(n)}=\sum_{k=0}^{n}C_{n}^{k}\,u^{(n-k)}v^{(k)}$$`),
    F('dr08', 'drule', '微分定义',
      R`写出微分 $dy$ 与导数 $f'(x)$ 的关系`,
      R`$$dy=f'(x)\,dx$$（可微与可导等价）`),
    F('dr09', 'drule', '可导与连续',
      R`可导与连续的关系`,
      R`可导必连续，但连续不一定可导。`),
    F('dr10', 'drule', R`$(\sin x)$ 的 n 阶导`,
      R`写出 $(\sin x)^{(n)}$ 的公式`,
      R`$$(\sin x)^{(n)}=\sin\left(x+\frac{n\pi}{2}\right)$$`),
    F('dr11', 'drule', R`$(\cos x)$ 的 n 阶导`,
      R`写出 $(\cos x)^{(n)}$ 的公式`,
      R`$$(\cos x)^{(n)}=\cos\left(x+\frac{n\pi}{2}\right)$$`),
    F('dr12', 'drule', R`$(a^{x})$ 的 n 阶导`,
      R`写出 $(a^{x})^{(n)}$ 的公式`,
      R`$$(a^{x})^{(n)}=a^{x}(\ln a)^{n}$$`),

    // ============ 补充：积分公式 ============
    F('int23', 'integral', '牛顿-莱布尼茨公式',
      R`写出牛顿–莱布尼茨公式`,
      R`$$\int_{a}^{b}f(x)\,dx=F(b)-F(a),\quad \text{其中 } F'(x)=f(x)$$
要求 $f$ 在 $[a,b]$ 上连续，$F$ 是 $f$ 在该区间上的一个原函数；定积分的值只与端点有关，与积分变量记号无关。`),
    F('int24', 'integral', '分部积分公式',
      R`写出分部积分公式`,
      R`$$\int u\,dv=uv-\int v\,du$$
定积分版本：$\int_a^b u\,dv=uv\big|_a^b-\int_a^b v\,du$；选 $u$ 的顺序「反对幂指三」，其余部分为 $dv$。`),
    F('int25', 'integral', '变限积分求导',
      R`写出变上限积分的求导公式`,
      R`$$\frac{d}{dx}\int_{a}^{g(x)}f(t)\,dt=f(g(x))\,g'(x)$$
要求 $f$ 在包含 $a$、$g(x)$ 的区间上连续，$g$ 可导；下限为变量时取负号，上下限均可变时两项相减。`),
    F('int26', 'integral', '对称区间定积分',
      R`对称区间上奇、偶函数的定积分`,
      R`偶函数：
$$\int_{-a}^{a}f(x)\,dx=2\int_{0}^{a}f(x)\,dx$$
奇函数：
$$\int_{-a}^{a}f(x)\,dx=0$$`),
    F('int27', 'integral', 'p 积分收敛条件',
      R`反常积分 $\int_{1}^{+\infty}\frac{1}{x^{p}}\,dx$ 的收敛条件`,
      R`$$\int_{1}^{+\infty}\frac{1}{x^{p}}\,dx\ \text{收敛}\iff p>1$$`),
    F('int28', 'integral', '定积分求面积',
      R`由 $y=f(x),\,y=g(x),\,x=a,\,x=b$ 围成的平面图形面积`,
      R`$$A=\int_{a}^{b}\left|f(x)-g(x)\right|\,dx$$（若在 $[a,b]$ 上恒有 $f(x)\ge g(x)$，则为$$\int_{a}^{b}[f(x)-g(x)]\,dx$$）`),
    F('int29', 'integral', '旋转体体积',
      R`曲线 $y=f(x)\ (a\le x\le b)$ 绕 $x$ 轴旋转所得旋转体体积`,
      R`$$V=\pi\int_{a}^{b}\left[f(x)\right]^{2}\,dx$$
要求 $f$ 在 $[a,b]$ 上连续；绕 $y$ 轴旋转用柱壳法 $V=2\pi\int_a^b x|f(x)|\,dx$（$x\ge0$）。`),

    // ============ 补充：二重积分 ============
    F('dbi01', 'doubleint', '二重积分·直角坐标',
      R`二重积分化为累次积分（直角坐标，$D$ 为 X 型区域）`,
      R`$$\iint_{D}f(x,y)\,dxdy=\int_{a}^{b}dx\int_{\varphi_{1}(x)}^{\varphi_{2}(x)}f(x,y)\,dy$$
其中 $D$ 为 X 型区域：$a\le x\le b$，$\varphi_1(x)\le y\le\varphi_2(x)$；先对 $y$ 积分、再对 $x$ 积分。Y 型区域交换积分次序。`),
    F('dbi02', 'doubleint', '二重积分·极坐标',
      R`写出二重积分的极坐标变换`,
      R`$$x=r\cos\theta,\quad y=r\sin\theta,\qquad dx\,dy=r\,dr\,d\theta$$$$\iint_{D}f=\iint_{D}f(r\cos\theta,r\sin\theta)\,r\,dr\,d\theta$$`),
    F('dbi03', 'doubleint', '交换积分次序',
      R`交换二次积分次序的关键步骤`,
      R`由积分限画出积分区域 $D$，再按另一积分次序重新写出累次积分。`),

    // ============ 补充：无穷级数 ============
    F('ser10', 'series', '幂级数收敛半径',
      R`幂级数 $\sum a_{n}x^{n}$ 的收敛半径公式`,
      R`当 $\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_{n}}\right|$ 存在（或为 $+\infty$）时，$$R=\frac{1}{\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_{n}}\right|}$$（极限不存在时用根值法或其它方法判断；根值法$$\rho=\lim_{n\to\infty}\sqrt[n]{|a_{n}|}$$ 同理）。`),
    F('ser11', 'series', '阿贝尔定理',
      R`叙述阿贝尔定理（幂级数收敛性）`,
      R`阿贝尔定理：若幂级数 $\sum a_{n}x^{n}$ 在 $x_0\neq0$ 处收敛，则在 $|x|<|x_0|$ 内绝对收敛；若在 $x_1$ 处发散，则在 $|x|>|x_1|$ 处发散。推论：存在收敛半径 $R$，$|x|<R$ 内绝对收敛、$|x|>R$ 发散；端点 $x=\pm R$ 需单独判断（可能条件收敛）。`),
    F('ser12', 'series', '幂级数逐项求导',
      R`幂级数在收敛区间内的逐项求导与逐项积分性质`,
      R`**在收敛区间内可逐项求导与逐项积分，且收敛半径不变——这是求幂级数和函数的常用手段。**`),
    F('ser13', 'series', '交错级数余项估计',
      R`交错级数 $\sum (-1)^{n}u_{n}$ 的余项估计`,
      R`$$|R_{n}|\le u_{n+1}$$（用部分和 $S_{n}$ 近似和 $S$ 的误差不超过第 $n+1$ 项的绝对值）`),

    // ============ 补充：微分方程 ============
    F('ode05', 'ode', '非齐次方程特解',
      R`二阶常系数非齐次方程 $y''+py'+qy=f(x)$ 特解 $y^{*}$ 的设定规则`,
      R`设 $f(x)=e^{\lambda x}P_{m}(x)$：若 $\lambda$ 不是特征根，取 $y^{*}=e^{\lambda x}Q_{m}(x)$；若 $\lambda$ 是 $k$ 重特征根，取 $y^{*}=x^{k}e^{\lambda x}Q_{m}(x)$，其中 $Q_{m}(x)$ 为待定的 $m$ 次多项式。`),
    F('ode06', 'ode', '伯努利方程',
      R`伯努利方程 $y'+P(x)y=Q(x)y^{n}$ 的解法`,
      R`令 $z=y^{1-n}$，方程化为关于 $z$ 的一阶线性方程再求解。`),
    F('ode07', 'ode', '齐次微分方程',
      R`齐次方程 $\dfrac{dy}{dx}=f\left(\dfrac{y}{x}\right)$ 的解法`,
      R`令 $u=\dfrac{y}{x}$，则 $y=xu$，化为可分离变量方程求解。`),

    // ============ 补充：线性代数 ============
    F('la10', 'linalg', '矩阵可逆条件',
      R`$n$ 阶矩阵 $A$ 可逆的充要条件`,
      R`$$|A|\neq 0\iff A\ \text{可逆}\iff \text{秩为 }n\iff \text{特征值全非零}$$`),
    F('la11', 'linalg', '伴随矩阵性质',
      R`写出伴随矩阵的基本性质`,
      R`$$AA^{*}=A^{*}A=|A|E,\qquad |A^{*}|=|A|^{n-1}\quad(n\ge2)$$（$n=1$ 时约定 $A^{*}=(1)$，公式另计。）`),
    F('la12', 'linalg', '特征值性质',
      R`写出特征值与迹、行列式的关系，以及特征向量的基本性质`,
      R`$$\sum_{i=1}^{n}\lambda_{i}=\mathrm{tr}(A)=\sum a_{ii},\qquad \prod_{i=1}^{n}\lambda_{i}=|A|$$
特征向量：必须**非零**；是 $(\lambda E-A)x=0$ 的非零解。$k$ 重特征值至多有 $k$ 个线性无关的特征向量。
属于不同特征值的特征向量线性无关；属于同一特征值的特征向量的非零线性组合仍是该特征值的特征向量；不同特征值的特征向量的系数非零的线性组合**不是**任何特征值的特征向量；一个特征向量不能属于两个不同特征值。
$|A|\neq0\Leftrightarrow$ 特征值全非零；$A$ 奇异 $\Leftrightarrow$ $0$ 是特征值。`),
    F('la13', 'linalg', '可对角化条件',
      R`$n$ 阶矩阵可相似对角化的充要与充分条件`,
      R`两个充要：① $A$ 有 $n$ 个线性无关的特征向量；
② 每个 $k$ 重特征值恰有 $k$ 个线性无关的特征向量（即 $r(\lambda_{i}E-A)=n-k$）。
两个充分：① 有 $n$ 个互异特征值；
② $A$ 为实对称矩阵（必可正交对角化）。
步骤（已知可对角化）：求特征值 $\to$ 求线性无关特征向量拼成 $P$ $\to$ $P^{-1}AP=\Lambda$（$P$ 不唯一，列与 $\Lambda$ 对角元一一对应）。
反求：$A=P\Lambda P^{-1}$，$A^{n}=P\Lambda^{n}P^{-1}$，$f(A)=Pf(\Lambda)P^{-1}$。`),
    F('la14', 'linalg', '实对称矩阵的性质',
      R`实对称矩阵有哪些重要性质？`,
      R`① 特征值全为实数，特征向量可取实向量；
② 属于不同特征值的特征向量相互正交；
③ 必可正交对角化：存在正交矩阵 $Q$ 使 $Q^{T}AQ=Q^{-1}AQ=\Lambda$。
特例：两实对称矩阵 $A,B$ 有相同特征值 $\Leftrightarrow$ $A\sim B$；实对称矩阵相似必合同。`),
    F('la14-2', 'linalg', '实对称矩阵的正交对角化步骤',
      R`如何把实对称矩阵正交对角化？`,
      R`步骤：① 求特征值；
② 对每个特征值求线性无关的特征向量；
③ **同特征值内部**作施密特正交化再单位化（不同特征值的向量已正交）；
④ 以所得标准正交向量为列得 $Q$，则 $Q^{T}AQ=\Lambda$（$Q$ 不唯一，列与对角元一一对应）。
反求：$A=Q\Lambda Q^{T}$，$A^{n}=Q\Lambda^{n}Q^{T}$。`),
    F('la15', 'linalg', '施密特正交化',
      R`写出施密特正交化公式`,
      R`$$\beta_{1}=\alpha_{1},\qquad \beta_{k}=\alpha_{k}-\sum_{j=1}^{k-1}\frac{(\alpha_{k},\beta_{j})}{(\beta_{j},\beta_{j})}\,\beta_{j}$$`),
    F('la16', 'linalg', '线性相关定义',
      R`向量组线性相关 / 无关的定义，以及与线性表示的关系`,
      R`相关：存在不全为零的数 $k_{1},\dots,k_{s}$ 使 $k_{1}\alpha_{1}+\cdots+k_{s}\alpha_{s}=0$；无关：只有全为零时该组合才为零。
充要刻画：向量组相关 $\Leftrightarrow$ 其中至少有一个向量可由其余向量线性表示；无关 $\Leftrightarrow$ 任一向量都不能由其余向量表示。
速判：含零向量或有成比例向量必相关；单个非零向量、两个不成比例向量必无关。
几何：无关 $\Leftrightarrow$ 向量张成的图形体积非零 $\Leftrightarrow$ 无冗余方向；相关则至少有一个向量「多余」。`),
    F('la17', 'linalg', '基础解系',
      R`齐次线性方程组 $Ax=0$ 的基础解系、通解与解的性质`,
      R`解的性质：解向量的任意线性组合仍是解（构成解空间，维数 $=n-r(A)$）。
基础解系（$n-r$ 个向量）须同时满足：① 是解；
② 线性无关；
③ 任一解可由其线性表示。
通解：$x=k_{1}\xi_{1}+\cdots+k_{n-r}\xi_{n-r}$（基础解系的所有线性组合）。
求法：$A$ 化行阶梯形/最简形，定秩 $r$ 与自由变量，逐个取自由变量得基础解系。`),
    F('la18', 'linalg',
      R`正交矩阵`,
      R`正交矩阵的定义与等价条件？`,
      R`$A$ 为正交矩阵 ⇔ $A^{T}A=E$ ⇔ $A^{-1}=A^{T}$ ⇔ $A$ 的行向量（或列向量）组为标准正交基。`),
    F('kn67', 'linalg',
      R`正交矩阵的性质`,
      R`正交矩阵有哪些重要性质？`,
      R`① $|A|=\pm1$；
② $A$ 的逆、转置 $A^{T}$ 仍为正交矩阵；
③ 正交变换**保持内积与长度**：$\|Ax\|=\|x\|$（几何上是旋转/反射）；
④ 实对称矩阵正交对角化所用的 $Q$ 必为正交矩阵。
判定：验证 $A^{T}A=E$，或看各行/列是否两两正交且单位化。`),

    // ============ 广度拓展：幕布版补充考点 ============
    F('ext01', 'drule', R`导数定义式 $f'(x_0)$`,
      R`写出函数 $f(x)$ 在点 $x_0$ 处可导的定义式`,
      R`$$f'(x_0)=\lim_{\Delta x\to0}\frac{f(x_0+\Delta x)-f(x_0)}{\Delta x}=\lim_{x\to x_0}\frac{f(x)-f(x_0)}{x-x_0}$$`),
    F('ext02', 'limit', '洛必达法则的适用条件',
      '洛必达法则：允许使用的未定式类型、可导与导数比极限存在等前提，以及失效时的处理。',
      R`适用于 $\frac00$ 或 $\frac\infty\infty$ 型；分子分母在去心邻域内可导，且 $\lim\frac{f'(x)}{g'(x)}$ 存在或为 $\infty$，则$$\lim\frac{f(x)}{g(x)}=\lim\frac{f'(x)}{g'(x)}$$
注意：先用等价替换、分离非零因子再求导；求导后极限不存在（且非 $\infty$）时==不能断言原极限不存在==。`),
    F('ext03', 'limit', '极限的唯一性、局部有界与保号性',
      '极限的三条基本性质：唯一性、局部有界性与局部保号性的叙述及各自适用前提。',
      R`唯一性：若极限存在则唯一。
局部有界性：若 $\lim f(x)=A$，则 $f$ 在 $x_0$ 某去心邻域内有界。
保号性：若 $\lim f(x)=A>0$，则存在去心邻域使 $f(x)>0$；反之若 $f(x)\ge0$ 且 $\lim f(x)=A$，则 $A\ge0$。`),
    F('ext04', 'limit', '闭区间连续函数的介值与零点定理',
      '闭区间上连续函数的介值定理、零点定理与最值定理：前提、结论与证明存在性时的用法。',
      R`介值定理：$f\in C[a,b]$，对介于 $f(a)$ 与 $f(b)$ 之间的任意 $c$，存在 $\xi\in[a,b]$ 使 $f(\xi)=c$。
零点定理：$f(a)\cdot f(b)<0$ ⇒ 存在 $\xi\in(a,b)$ 使 $f(\xi)=0$。
最值定理：闭区间上连续函数必有最大、最小值且有界。`),
    F('ext05', 'derivative', R`单调性与极值判别`,
      R`写出单调性判别与极值的第一、第二充分条件`,
      R`单调性：$f'(x)>0$ ⇒ 递增，$f'(x)<0$ ⇒ 递减。极值必要条件：极值点处 $f'(x_0)=0$ 或不存在。第一充分条件：$x_0$ 两侧 $f'$ 变号（左正右负极大、左负右正极小）。第二充分条件：$f'(x_0)=0$ 且 $f''(x_0)\ne0$，$f''(x_0)<0$ 极大、$f''(x_0)>0$ 极小。`),
    F('ext06', 'derivative', R`凹凸性、拐点与渐近线`,
      R`写出凹凸性判别、拐点定义与三类渐近线的求法`,
      R`凹凸：$f''>0$ 凹（上凹），$f''<0$ 凸（下凹）。拐点：$f$ 在 $x_0$ 连续，$f''(x_0)=0$ 或不存在，且两侧 $f''$ 变号。渐近线：水平 $\lim_{x\to\infty}f(x)=b$；垂直：无定义点处 $\lim f=\infty$；斜 $y=kx+b$，$k=\lim_{x\to\infty}\frac{f(x)}{x}$，$b=\lim_{x\to\infty}[f(x)-kx]$（$x\to\pm\infty$ 两侧分别讨论）。`),
    F('ext07', 'derivative', R`函数的最大值与最小值`,
      R`闭区间上连续函数的最值求法；实际问题最值的要点`,
      R`**闭区间 $[a,b]$：** 比较全部驻点、不可导点、端点处的函数值，最大者为最大值、最小者为最小值。实际问题：若存在唯一驻点且实际意义表明最值存在，则该驻点即最值点。`),
    F('ext08', 'derivative', R`边际分析与需求弹性`,
      R`写出边际函数与需求价格弹性的定义及增收判定`,
      R`边际：$C'(q),R'(q),L'(q)$。总收益 $R=pQ$；利润最大条件 $R'(Q)=C'(Q)$。需求价格弹性$$\eta=-\frac{p}{Q}\cdot\frac{dQ}{dp}$$
$|\eta|>1$ 富有弹性（降价增收）；$|\eta|<1$ 缺乏弹性（提价增收）；$|\eta|=1$ 时收益最大。`),
    F('ext09', 'integral', R`换元积分法（两类）`,
      R`第一类换元（凑微分）与第二类换元（三角代换）的要点`,
      R`第一类（凑微分）：$\int f(\varphi(x))\varphi'(x)dx=\int f(u)du$；常用 $x\,dx=\frac12 d(x^2)$、$\frac{dx}{x}=d\ln x$、$e^{x}dx=de^{x}$ 等。
第二类（三角代换）：$\sqrt{a^2-x^2}$ 令 $x=a\sin t$；$\sqrt{x^2+a^2}$ 令 $x=a\tan t$；$\sqrt{x^2-a^2}$ 令 $x=a\sec t$。`),
    F('ext10', 'integral', R`华里士（点火）公式`,
      R`写出 $\int_0^{\pi/2}\sin^{n}x\,dx$ 的华里士公式`,
      R`$$\int_0^{\frac\pi2}\sin^{n}x\,dx=\int_0^{\frac\pi2}\cos^{n}x\,dx=\begin{cases}\dfrac{(n-1)!!}{n!!},&n\ \text{为奇数}\\\dfrac{(n-1)!!}{n!!}\cdot\dfrac{\pi}{2},&n\ \text{为偶数}\end{cases}$$`),
    F('ext11', 'integral', R`积分中值定理`,
      R`叙述积分中值定理`,
      R`若 $f\in C[a,b]$，则存在 $\xi\in[a,b]$，使$$\int_a^b f(x)\,dx=f(\xi)(b-a)$$其中 $f(\xi)$ 为 $f$ 在 $[a,b]$ 上的平均值。`),
    F('ext12', 'integral', R`瑕积分收敛基准 $\int_0^1\frac{dx}{x^p}$`,
      R`写出瑕积分 $\int_0^1\frac{dx}{x^{p}}$ 的收敛条件`,
      R`$$\int_0^1\frac{dx}{x^{p}}\ \text{收敛}\iff p<1$$（对照无穷积分 $\int_1^{+\infty}\frac{dx}{x^p}$ 收敛 $\iff p>1$）`),
    F('ext13', 'multi', R`偏导连续⇒可微⇒连续`,
      R`写出偏导连续、可微、连续、偏导存在之间的关系及可微判定式`,
      R`关系链：偏导连续 ⇒ 可微 ⇒ 连续且偏导存在；偏导存在 $\not\Rightarrow$ 连续、$\not\Rightarrow$ 可微。可微判定：$$\lim_{\substack{\Delta x\to0\\\Delta y\to0}}\frac{\Delta z-f_x\Delta x-f_y\Delta y}{\sqrt{(\Delta x)^2+(\Delta y)^2}}=0$$`),
    F('ext14', 'multi', R`多元隐函数求偏导公式`,
      R`写出 $F(x,y,z)=0$ 确定的隐函数偏导公式`,
      R`$$F(x,y,z)=0\ \Rightarrow\ \frac{\partial z}{\partial x}=-\frac{F_x}{F_z},\qquad \frac{\partial z}{\partial y}=-\frac{F_y}{F_z}\quad(F_z\neq0)$$`),
    F('ext15', 'series', R`比较判别法（正项级数）`,
      R`叙述正项级数的比较判别法及其极限形式`,
      R`直接形式：$0\le u_n\le v_n$，$\sum v_n$ 收敛 ⇒ $\sum u_n$ 收敛；$\sum u_n$ 发散 ⇒ $\sum v_n$ 发散。极限形式：设 $\lim\frac{u_n}{v_n}=l$，$0<l<\infty$ 时同敛散；$l=0$ 且 $\sum v_n$ 收敛 ⇒ $\sum u_n$ 收敛；$l=\infty$ 且 $\sum v_n$ 发散 ⇒ $\sum u_n$ 发散。`),
    F('ext16', 'series', R`绝对收敛与条件收敛`,
      R`叙述绝对收敛、条件收敛的定义与判别流程`,
      R`绝对收敛：$\sum|u_n|$ 收敛 ⇒ $\sum u_n$ 收敛。条件收敛：$\sum u_n$ 收敛但 $\sum|u_n|$ 发散。流程：先判 $\sum|u_n|$（正项级数方法），发散时再看是否交错且满足莱布尼茨条件。`),
    F('ext17', 'series', R`函数展开成幂级数（间接法）`,
      R`函数展开成幂级数的间接展开法思路与常用展开式收敛域`,
      R`利用已知展开式 $\frac1{1-x}=\sum_{n=0}^\infty x^n\ (|x|<1)$、$e^x,\sin x,\cos x$、$\ln(1+x)=\sum\frac{(-1)^{n-1}x^n}{n}\ (-1<x\le1)$、$(1+x)^\alpha\ (|x|<1)$，通过换元、逐项求导、逐项积分得到目标展开式并注明收敛域。`),
    F('ext18', 'series', R`永续年金现值（复利贴现）`,
      R`每年年末支付 $a$ 元、年利率 $r$ 的 $n$ 年年金与永续年金现值`,
      R`$n$ 年年金现值 $\sum_{k=1}^n\frac{a}{(1+r)^k}=a\cdot\frac{1-(1+r)^{-n}}{r}$；永续年金（$n\to\infty$）现值$$\sum_{k=1}^{\infty}\frac{a}{(1+r)^k}=\frac{a}{r}$$`),
    F('ext19', 'ode', R`差分方程非齐次特解设法`,
      R`一阶常系数差分方程 $y_{t+1}-ay_t=f(t)$ 的非齐次特解设法`,
      R`齐次通解 $y_t=Ca^t$。特解：若右侧函数为$d^t\cdot P_m(t)$，$d$为非零常数：若$a+d\ne0$，则特解形式为$d^t\cdot Q_m(t)$，若$a+d=0$，则特解形式为$td^t\cdot Q_m(t)$；若右侧函数为$b_1coswt+b_2sinwt,w\ne0$且$b_1、b_2$为不同时为零的常数：若$(a+cosw)^2+sin^2w\ne0$，则特解形式为$\alpha coswt+\beta sinwt，\alpha,\beta$为待定常数，若$(a+cosw)^2+sin^2w=0$，则特解形式为$t(\alpha coswt+\beta sinwt)，\alpha,\beta$为待定常数。`),
    F('ext20', 'ode', R`微分方程的经济应用`,
      R`连续复利增长与价格调整两类经济建模模型`,
      R`**连续复利增长：** $\frac{dA}{dt}=rA\Rightarrow A(t)=A_0e^{rt}$。价格调整：$\frac{dp}{dt}=k(Q_D-Q_S)$，代入线性供需函数化为可分离变量方程；均衡价格由 $Q_D=Q_S$ 解得，解 $p(t)$ 随时间趋于均衡价格。`),
    F('ext21', 'integral', R`由边际函数求总量（经济）`,
      R`已知边际收益/边际成本，如何求总收益/总成本`,
      R`$$R(Q)=R(0)+\int_0^Q R'(q)\,dq,\qquad C(Q)=C_0+\int_0^Q C'(q)\,dq$$其中 $C_0=C(0)$ 为固定成本。`),
    F('ext22', 'series', R`缺项幂级数求收敛域`,
      R`缺项幂级数（如只含偶次幂）如何求收敛区间`,
      R`缺项级数不能直接套系数比 $R=\frac1\rho$；应对通项 $u_n(x)$ 直接列$$\lim_{n\to\infty}\left|\frac{u_{n+1}(x)}{u_n(x)}\right|<1$$解出 $|x|<r$，再单独判定端点，得收敛域。`),
    F('ext23', 'ode', R`非齐次特解·正弦余弦型`,
      R`$f(x)=e^{\lambda x}[P_l\cos\omega x+P_n\sin\omega x]$ 时的特解设法`,
      R`设$$y^{*}=x^{k}e^{\lambda x}\left[Q_m(x)\cos\omega x+R_m(x)\sin\omega x\right],\quad m=\max\{l,n\}$$当 $\lambda+i\omega$ 是特征根时 $k=1$，否则 $k=0$；代入方程比较系数定 $Q_m,R_m$。`),
    F('ext24', 'drule', R`反函数与复合函数`,
      R`反函数存在的条件、求法，以及复合函数定义域的限制`,
      R`反函数：严格单调函数必有反函数（非严格单调可能在某区间取常值，无反函数）；$y=f(x)$ 与 $y=f^{-1}(x)$ 的图像关于直线 $y=x$ 对称；求法：由 $y=f(x)$ 解出 $x=g(y)$，再交换 $x,y$ 得 $y=f^{-1}(x)$。复合函数 $f(g(x))$ 要求内层值域 $\subseteq$ 外层定义域。`),
    F('ext25', 'trig', R`反三角恒等式 $\arcsin x+\arccos x$`,
      R`写出常用反三角函数的恒等式`,
      R`$$\arcsin x+\arccos x=\frac{\pi}{2},\qquad \arctan x+\operatorname{arccot}x=\frac{\pi}{2}$$$$\sin(\arcsin x)=x,\quad \cos(\arccos x)=x,\quad \tan(\arctan x)=x$$`),
    F('ext26', 'multi', R`二重极限与路径`,
      R`如何证明二重极限 $\lim_{(x,y)\to(x_0,y_0)}f(x,y)$ 不存在`,
      R`若点沿不同路径（如 $y=kx$、$y=x^2$）趋近时得到不同极限值，则二重极限不存在；仅沿某一条路径极限存在不能说明二重极限存在（要求"任意方式"趋近同一常数）。`),
    F('ext27', 'doubleint', R`二重积分的对称性`,
      R`写出二重积分的奇偶对称性与轮换对称性`,
      R`奇偶对称性：$D$ 关于 $x$ 轴对称时，$f$ 关于 $y$ 为奇函数则积分 $=0$、为偶函数则积分 $=2\times$（上半区域积分）；关于 $y$ 轴对称同理。轮换对称性：$D$ 关于 $y=x$ 对称时，$$\iint_D f(x,y)\,d\sigma=\iint_D f(y,x)\,d\sigma$$`),
    F('ext28', 'ode', R`线性方程解的结构`,
      R`叙述线性微分方程解的结构（齐次解叠加、非齐次通解）`,
      R`**齐次方程任意两个解的线性组合仍是解。**非齐次方程的通解＝对应齐次方程的通解＋非齐次方程的一个特解。$n$ 阶方程通解含 $n$ 个独立任意常数。`),

    // ============ 2016–2025 真题全覆盖补充 ============
    F('ms02', 'integral', '变限积分函数的性质',
      R`由 $F(x)=\int_a^x f(t)\,dt$ 讨论奇偶性、极值与拐点的方法`,
      R`**由 $F'(x)=f(x)$：** 用 $f$ 的符号判单调与极值，用 $f'$ 的符号判凹凸与拐点；$f$ 为奇函数时 $F$ 为偶函数。`),
    F('ms03', 'linalg', '二次型规范形与惯性指数',
      R`如何求二次型的规范形与正、负惯性指数？惯性定理说了什么？`,
      R`标准形：只含平方项、无交叉项。规范形：标准形系数只取 $1,-1,0$（经伸缩变换得到）。
惯性定理：无论选怎样的可逆线性变换，正项个数 $p$（正惯性指数）与负项个数 $q$（负惯性指数）不变；$p+q=$ 秩，$p-q$ 也是合同不变量。
求法：正交变换下标准形系数 $=$ 特征值，故 $p=$ 正特征值个数，$q=$ 负特征值个数；再缩放为规范形 $y_{1}^{2}+\cdots+y_{p}^{2}-y_{p+1}^{2}-\cdots-y_{p+q}^{2}$。
两二次型合同 $\Leftrightarrow$ 秩与正惯性指数相同（或正负惯性指数分别相同，或正负特征值个数分别相同）。`),

    // ============ 解题模板（方法论/套路） ============
    F('tp01', 'limit', '求极限的七种方法框架',
      '求极限的七种常用方法组成的解题框架：每类方法的适用对象与先后次序。',
      R`① 直接代入：连续点先代值。
② 等价无穷小替换：只换乘除因式。
③ 洛必达法则：$0/0$、$\infty/\infty$ 型。
④ 两个重要极限：$\frac{\sin x}{x}\to1$、$(1+x)^{1/x}\to e$（含 $1^\infty$ 型）。
⑤ 泰勒展开：分母是 $x^k$ 就展到 $x^k$ 阶。
⑥ 夹逼 / 单调有界：数列极限。
⑦ 变形技巧：有理化、通分、提取主部、幂指型取对数。`),
    F('tp02', 'integral', '积分计算五大技巧',
      R`写出不定积分/定积分计算的常用套路`,
      R`① 直接套基本积分表。
② 第一类换元（凑微分）：$\int f(g)g'\,dx=\int f(u)\,du$。
③ 第二类换元（三角/根式代换）：$\sqrt{a^2-x^2}$ 令 $x=a\sin t$ 等。
④ 分部积分：按"反对幂指三"选 $u$，$\int u\,dv=uv-\int v\,du$。
⑤ 有理函数拆部分分式；三角幂用降幂/华里士公式。`),
    F('tp03', 'mvt', '中值定理证明套路',
      R`证明"存在 $\xi$ 使 …"类题目的通用套路`,
      R`① 看结论定定理：只含一个函数 $f'(\xi)$ → 罗尔/拉格朗日；含两个函数 → 柯西；含 $f''$ 或高阶 → 泰勒。
② 构造辅助函数 $F(x)$：把目标式移项、积分、乘积分因子，凑出 $F'(\xi)=0$。
③ 验证 $F$ 满足罗尔三条件（连续、可导、端点值相等）。
④ 由罗尔得 $F'(\xi)=0$，整理即目标等式。`),
    F('tp04', 'linalg', '特征值·对角化大题流程',
      R`写出"求特征值与特征向量并（正交）对角化"的标准流程`,
      R`① 解特征方程 $|\lambda E-A|=0$ 得特征值（含重数）。
② 对每个 $\lambda_i$ 解 $(\lambda_i E-A)x=0$，基础解系即特征向量。
③ 判可对角化：$k$ 重特征值恰有 $k$ 个线性无关特征向量。
④ 实对称矩阵：不同特征值的向量已正交；同特征值内部施密特正交化。
⑤ 单位化得正交矩阵 $Q$，则 $Q^{-1}AQ=Q^{T}AQ=\Lambda$。
⑥ 二次型：令 $x=Qy$ 化标准形，再缩放得规范形、定惯性指数。`),
    F('tp05', 'series', '级数审敛与求和流程',
      R`写出判断级数敛散性与求和的完整流程`,
      R`① 先看通项：$u_n$ 不趋于 $0$ 必发散。
② 正项级数：先与几何/p 级数比较，再用比值/根值（含阶乘、幂次用比值）。
③ 交错级数：莱布尼茨（$u_n$ 单调递减趋于 0）。
④ 任意项级数：先判绝对收敛，发散再判条件收敛。
⑤ 幂级数：求收敛半径 $R$，端点单独判。
⑥ 求和函数：逐项求导/积分化到已知展开 $\frac1{1-x}$、$\ln(1-x)$、$e^x$、$\arctan x$。`),
    F('tp06', 'multi',
      R`多元极值·条件极值流程`,
      R`写出求二元函数极值与条件极值的完整流程`,
      R`① 无条件极值：解 $f_x=f_y=0$ 得驻点。
② 算 $A=f_{xx},\ B=f_{xy},\ C=f_{yy}$，得判别式 $\Delta=AC-B^{2}$。
③ 用 $\Delta$ 与 $A$ 的符号判定极值类型（详见二元极值判别式）。
④ 条件极值：构造 $L=f+\lambda\varphi$，解 $L_x=L_y=L_\lambda=0$。
⑤ 比较全部候选点的函数值得最值。`),
    F('tp07', 'ode', '微分方程解法流程',
      R`写出各类一阶、二阶微分方程的判别与解法流程`,
      R`① 一阶可分离变量：$\frac{dy}{dx}=f(x)g(y)$ → 分离后两边积分。
② 一阶线性 $y'+Py=Q$ → 通解公式 $y=e^{-\int P}\left[\int Qe^{\int P}dx+C\right]$。
③ 齐次 $dy/dx=f(y/x)$ → 令 $u=y/x$。
④ 伯努利 $y'+Py=Qy^n$ → 令 $z=y^{1-n}$ 化线性。
⑤ 二阶常系数齐次 → 特征方程（两实根/重根/共轭复根三种通解）。
⑥ 二阶非齐次 → 按 $f(x)$ 形式设特解（$e^{\lambda x}P_m$ 或三角型，共振乘 $x^k$）。
⑦ 通解 = 齐次通解 + 特解，代初值定常数。`),
    F('tp08', 'doubleint', '二重积分计算套路',
      R`写出计算二重积分的完整套路（选系、定限、换序、对称性）`,
      R`① 画积分区域 $D$，判断形状。
② 选坐标系：直角坐标（边界为直线/抛物线/一般曲线）；极坐标（圆、扇形、环域，或被积函数含 $x^2+y^2$）。
③ 直角坐标定限：$X$ 型（先 $y$ 后 $x$）或 $Y$ 型（先 $x$ 后 $y$），由「穿入线→穿出线」定内层上下限。
④ 极坐标：面积元 $r\,dr\,d\theta$，由射线穿入穿出定 $r$ 上下限，勿漏乘 $r$。
⑤ 对称性：$D$ 关于 $x$/$y$ 轴对称 + 被积函数奇偶性可化简。
⑥ 换序：先积不出的（如 $\int\frac{\sin y}{y}\,dy$）交换积分次序。`),
    F('tp09', 'linalg', '线性方程组求解套路',
      R`写出解线性方程组（含参数）的完整套路`,
      R`① 写增广矩阵 $(A\mid b)$，初等行变换化行阶梯/最简形。
② 判解：$r(A)<r(A\mid b)$ 无解；$r(A)=r(A\mid b)=n$ 唯一解；$r(A)=r(A\mid b)<n$ 无穷多解。
③ 齐次 $Ax=0$：基础解系含 $n-r(A)$ 个线性无关解向量。
④ 非齐次通解 = 一个特解 + 齐次通解。
⑤ 含参数：令 $|A|=0$ 找临界参数，再逐段讨论秩的变化。`),
    F('tp10', 'taylor', '泰勒公式应用套路',
      R`写出泰勒公式在求极限、求高阶导、近似计算中的用法`,
      R`① 熟记常用麦克劳林展开：$e^x$、$\sin x$、$\cos x$、$\ln(1+x)$、$(1+x)^\alpha$、$\frac1{1-x}$。
② 求极限：分母是 $x^k$ 阶，分子就展到 $x^k$ 阶（带 $o(x^k)$ 或 $O(x^{k+1})$）。
③ 求高阶导 $f^{(n)}(x_0)$：与展开式系数比对，$n!\,a_n=f^{(n)}(x_0)$。
④ 近似计算：截断到所需精度，用拉格朗日余项估误差。
⑤ 抽象函数：用泰勒把 $f$ 与 $f'$、$f''$ 联系起来（常配中值定理）。`),

    // ============ 新增：方向导数与梯度 / 可降阶方程 / 反常积分判别 ============
    F('wr01', 'multi',
      R`方向导数`,
      R`写出 $f(x,y)$ 在点 $(x_0,y_0)$ 处沿单位方向 $\vec l$ 的方向导数公式。`,
      R`设 $f$ 在点 $(x_0,y_0)$ **可微**，沿单位方向 $\vec l=(\cos\alpha,\cos\beta)$：
$$\frac{\partial f}{\partial l}=\nabla f\cdot\vec l=\frac{\partial f}{\partial x}\cos\alpha+\frac{\partial f}{\partial y}\cos\beta$$
方向导数 $=\nabla f\cdot\vec l_0$，其中 $\vec l_0$ 必须**单位化**。
易错：上式仅在 $f$ **可微**时成立；仅偏导存在时方向导数不一定等于该内积。`),
    F('kn42', 'multi',
      R`梯度`,
      R`梯度的定义与几何性质？`,
      R`$$
abla f=\left(\frac{\partial f}{\partial x},\frac{\partial f}{\partial y}\right)\quad(\text{三元：}\nabla f=(f_x,f_y,f_z))$$
性质：
① 梯度方向为函数**增长最快**的方向，方向导数的最大值为 $|\nabla f|$；
② $|\nabla f|=\sqrt{f_x^{2}+f_y^{2}}$；
③ $\nabla f$ **垂直于** $f$ 的等值线（面）。`),
    F('wr02', 'ode', R`可降阶的高阶微分方程`,
      R`写出三种可降阶高阶微分方程的解法：$y''=f(x)$、$y''=f(x,y')$、$y''=f(y,y')$。`,
      R`① $y''=f(x)$：连续积分两次，$y'=\int f\,dx+C_1$，$y=\int\Bigl[\int f\,dx\Bigr]dx+C_1x+C_2$。
② 缺 $y$ 型 $y''=f(x,y')$：令 $p=y'$，则 $y''=p'$，化为 $p'=f(x,p)$ 解出 $p$，再积分一次得 $y$。
③ 缺 $x$ 型 $y''=f(y,y')$：令 $p=y'$，用 $y''=p\frac{dp}{dy}$，化为 $p\frac{dp}{dy}=f(y,p)$ 解出 $p$，再由 $\frac{dy}{dx}=p(y)$ 分离变量积分。
注意：② 以 $x$ 为自变量；
③ 以 $y$ 为自变量，$y''=p\frac{dp}{dy}$ 是换元核心。`),
    F('wr03', 'integral',
      R`反常积分敛散性判别套路`,
      R`写出判断反常积分（无穷积分与瑕积分）敛散性的完整流程。`,
      R`① 定性：看区间是否含无穷（$\int_a^{+\infty}$）或瑕点（被积函数在区间内某点趋于无穷）。
② 能积则积：先求原函数，用牛莱＋取极限直接定值。
③ 积不出用比较判别法，对齐 $p$ 积分基准（无穷积分 $p>1$ 收敛，瑕积分 $p<1$ 收敛）。
④ 抓主部：$x\to\infty$ 与 $\frac{1}{x^p}$ 比阶，瑕点处与 $\frac{1}{(x-a)^p}$ 比阶。
⑤ 拆分区间：两段都要收敛整体才收敛。
⑥ 陷阱：两个 $p$ 条件方向相反，最易记反。`),

    // ============ 新增：定积分性质 / 范德蒙 / 初等变换 / 向量组秩 / 非齐次解 / 求逆 / A^n / 伴随矩阵秩 ============
    F('zb01', 'limit', R`定积分定义求数列和极限`,
      R`用定积分定义求数列和极限：$$\lim_{n\to\infty}\frac{1}{n}\sum_{k=1}^{n}f\left(\frac{k}{n}\right)$$`,
      R`**把和式按定积分定义改写：** $$\lim_{n\to\infty}\frac{1}{n}\sum_{k=1}^{n}f\!\left(\frac{k}{n}\right)=\int_{0}^{1}f(x)\,dx$$
识别：和式中每项含 $\frac1n$ 因子，且 $f$ 的自变量为 $\frac{k}{n}$（等分分点）。`),
    F('zb02', 'integral',
      R`定积分的保序性`,
      R`若 $f(x)\le g(x)$，两定积分的大小关系？`,
      R`若 $f(x)\le g(x)$ 且 $a<b$，则$$\int_{a}^{b}f(x)\,dx\le\int_{a}^{b}g(x)\,dx$$
用途：判断同一区间上两定积分的大小（先比较被积函数，常配 $\ln(1+x)<x$、$\sin x<x$、单调性）。`),
        F('kn46', 'integral',
      R`定积分的估值定理`,
      R`定积分的估值定理是什么？`,
      R`若 $m\le f(x)\le M$，则$$m(b-a)\le\int_{a}^{b}f(x)\,dx\le M(b-a)$$`),
    F('zb03', 'linalg',
      R`行列式的转置与交换变号`,
      R`行列式转置值如何？交换两行（列）呢？`,
      R`① 转置值不变 $|A^{T}|=|A|$（行列地位等价，行上成立的性质列上也成立）。
② 交换两行（列）**变号**；换奇数次反号、偶数次不变。
几何：行列式是以各列（行）向量为棱的 $n$ 维平行多面体的**有向体积**。`),
    F('kn30', 'linalg',
      R`行列式提取公因数`,
      R`行列式某行有公因数怎么处理？|kA| 等于什么？`,
      R`某行（列）有公因数 $k$ 可提出；逆用：$k|A|$ 只能把 $k$ 乘到某**一**行（列）。
$$|kA|=k^{n}|A|\quad(n\text{ 阶})$$`),
    F('kn31', 'linalg',
      R`行列式倍加不变性`,
      R`行列式倍加变换值变吗？有何用？`,
      R`某行（列）的 $k$ 倍加到另一行（列），**值不变**。
最常用：先把它行化零，造「只有一个非零元」再展开，或化上三角求对角线积。`),
    F('kn32', 'linalg',
      R`行列式拆行可加性`,
      R`行列式某行是两数之和，怎么拆？`,
      R`某行（列）均为两数之和时可拆成两个行列式之和（其他行不变）。
反用：仅一行（列）不同的两行列式可对应相加。`),
    F('kn33', 'linalg',
      R`行列式为零的判定`,
      R`什么情况下行列式为零？`,
      R`① 某行（列）全为零 ⇒ $|A|=0$；
② 两行（列）相等或对应成比例 ⇒ $|A|=0$。
$|A|=0$ ⇔ 组成向量线性相关 ⇔ 体积为零。`),
    F('kn34', 'linalg',
      R`三角行列式与副对角行列式`,
      R`三角行列式、副对角行列式的值？`,
      R`上（下）三角行列式 = **对角线元素之积**；
副对角线行列式 $=(-1)^{n(n-1)/2}\times$ **副对角线元素之积**。`),
    F('zb04', 'linalg', R`范德蒙德行列式`,
      R`写出 $n$ 阶范德蒙德行列式及其值`,
      R`$$V_{n}=\begin{vmatrix}1&x_{1}&x_{1}^{2}&\cdots&x_{1}^{n-1}\\1&x_{2}&x_{2}^{2}&\cdots&x_{2}^{n-1}\\\vdots&\vdots&\vdots&&\vdots\\1&x_{n}&x_{n}^{2}&\cdots&x_{n}^{n-1}\end{vmatrix}=\prod_{1\le i<j\le n}(x_{j}-x_{i})$$
当且仅当 $x_{1},\dots,x_{n}$ 两两不同时 $V_{n}\neq0$。
识别：第 $j$ 行是某个 $x_{i}$ 的 $0,1,2,\dots,n-1$ 次幂（每行等比、公比不同）。
用途：① 含参数行列式（如各行成 $\alpha^{k}$）凑成范德蒙形式求值；
② 由 $|A|\neq0$ 判含参线性方程组有唯一解（配克莱姆法则）。`),
    F('zb05', 'linalg',
      R`三种初等变换`,
      R`矩阵的三种初等行（列）变换是什么？`,
      R`① 对换两行（列）；
② 某行（列）乘非零数 $k$；
③ 某行（列）的 $k$ 倍加到另一行（列）。
——化行阶梯形、求秩、求逆的基础操作。`),
    F('kn35', 'linalg',
      R`初等矩阵`,
      R`什么是初等矩阵？左乘右乘有何效果？`,
      R`初等矩阵：单位阵 $E$ 经**一次**初等变换得到。
左乘 $A$（$PA$）作相应**行**变换，右乘 $A$（$AQ$）作**列**变换。
初等矩阵均可逆，且逆仍是同类初等矩阵；可逆矩阵 = 有限个初等矩阵之积。`),
    F('kn36', 'linalg',
      R`行阶梯形与行最简形`,
      R`行阶梯形、行最简形的定义？`,
      R`**行阶梯形**：非零行在上、零行在下；非零行首非零元列指标严格增大。
**行最简形**：在行阶梯形基础上，首非零元均为 $1$，且这些 $1$ 所在列的其他元素全为 $0$。
任何矩阵均可经有限次初等行变换化为行最简形；可逆矩阵的行最简形为 $E$。`),
    F('kn37', 'linalg',
      R`矩阵的秩`,
      R`矩阵秩的定义与求法？`,
      R`$r(A)=k$ ⇔ 存在 $k$ 阶子式不为零而所有 $k+1$ 阶子式全为零 ⇔ 有 $k$ 个线性无关的行（列）向量且任意 $k+1$ 个线性相关。
求法：化行阶梯形，**非零行数 = r(A)**。
关键结论：初等变换不改变秩。`),
    F('kn38', 'linalg',
      R`矩阵的等价标准形`,
      R`矩阵的等价标准形是什么？`,
      R`$$A\cong\begin{pmatrix}E_{r}&O\\O&O\end{pmatrix}\quad(\text{同型}),\quad r=r(A)$$
$A$ 可逆 ⇔ $A$ 可化为 $E$ ⇔ $r(A)=n$ ⇔ $|A|\neq0$。`),
    F('zb06', 'linalg', R`向量组的极大线性无关组与秩`,
      R`叙述向量组极大线性无关组的定义、求法及向量组的秩（三秩相等）`,
      R`**极大线性无关组：** 向量组 $\alpha_{1},\dots,\alpha_{s}$ 中一个线性无关子组，添加组中任一其它向量后即线性相关。
向量组的秩 $=$ 极大线性无关组所含向量个数；仅含零向量的组没有极大无关组。
求法：把向量作为列排成矩阵 $A$，作初等行变换化行阶梯形，主元所在列对应的**原向量**即构成一个极大线性无关组；非零行数 $=$ 向量组的秩 $=r(A)$。
性质：**三秩相等**——矩阵的秩 $=$ 行向量组的秩 $=$ 列向量组的秩。
依据：行变换不改变行向量组（等价），且保持对应的部分列向量组的相关性。`),
    F('zb07', 'linalg', R`向量组等价与线性表示`,
      R`写出「线性表示」「向量组等价」的定义、判定与秩的关系`,
      R`$B$ 能由 $A$ 线性表示：$B$ 中每个向量都是 $A$ 中向量的线性组合。
等价：$A$ 与 $B$ 互相能线性表示（反身、对称、传递）。
判定（等价）：$r(A)=r(B)=r(A\cup B)$，或「秩相等 + 可单方向表示」。
线性表示的等价刻画：$\beta$ 可由 $\alpha_{1},\dots,\alpha_{s}$ 表示 $\Leftrightarrow$ 非齐次方程组 $(\alpha_{1},\dots,\alpha_{s})x=\beta$ 有解 $\Leftrightarrow$ $r(\alpha_{1},\dots,\alpha_{s})=r(\alpha_{1},\dots,\alpha_{s},\beta)$。不可表示 $\Leftrightarrow$ 无解 $\Leftrightarrow$ 添入后秩变大。
秩的关系：若 $B$ 能由 $A$ 表示，则 $r(B)\le r(A)$（以少表多，多的相关）。`),
    F('zb08', 'linalg', R`非齐次线性方程组解的判定与结构`,
      R`写出 $Ax=b$ 有解、唯一解、无穷多解的秩判据及通解结构（对照齐次）`,
      R`设 $A$ 为 $m\times n$ 矩阵，$r=r(A)$，$r_{b}=r(A\mid b)$：
$\bullet$ $r<r_{b}$：无解；
$\bullet$ $r=r_{b}=n$：唯一解；
$\bullet$ $r=r_{b}<n$：无穷多解，通解 $=$ 一个特解 $\eta^{*}$ $+$ 齐次 $Ax=0$ 的通解（基础解系含 $n-r$ 个向量）。
解的性质：两个特解之差是对应齐次方程组的解；特解加齐次解仍是非齐次解。
齐次对照：只有零解 $\iff r(A)=n$；有非零解 $\iff r(A)<n$。
方阵：$|A|\neq0$ 有唯一解；$|A|=0$ 再讨论秩；含参数先找临界参数再分段讨论。
求特解技巧：令自由变量全为 $0$ 往往最简。`),
    F('zb09', 'linalg', R`初等行变换求逆矩阵`,
      R`写出用初等行变换求 $A^{-1}$ 的方法`,
      R`对 $[A\mid E]$ 作初等行变换，当左半块化为 $E$ 时右半块即为 $A^{-1}$：$$[A\mid E]\xrightarrow{\text{初等行变换}}[E\mid A^{-1}]$$
原理：$A^{-1}$ 是一串初等矩阵的乘积，把这串行变换同样作用于 $E$ 即得 $A^{-1}$。
适用：$A$ 可逆（$|A|\neq0$）。
对比：伴随矩阵法 $A^{-1}=\frac{1}{|A|}A^{*}$ 适合低阶、含参数；该法适合一般数字矩阵。`),
    F('zb10', 'linalg', R`相似对角化求 $A^{n}$`,
      R`如何用相似对角化快速计算 $A^{n}$ 与 $f(A)$，并反求 $A$`,
      R`若 $A$ 可对角化：$A=P\Lambda P^{-1}$，$\Lambda=\operatorname{diag}(\lambda_{1},\dots,\lambda_{n})$，则$$A^{n}=P\Lambda^{n}P^{-1},\qquad f(A)=P f(\Lambda)P^{-1}$$其中 $\Lambda^{n}=\operatorname{diag}(\lambda_{1}^{n},\dots,\lambda_{n}^{n})$，$f(\Lambda)=\operatorname{diag}(f(\lambda_{i}))$。
反求 $A$：由 $A=P\Lambda P^{-1}$ 得 $A$；反求 $A^{k}$ 或 $f(A)$ 同理。
步骤：① 求特征值与特征向量，构造 $P$；
② 写 $A=P\Lambda P^{-1}$；
③ 代入计算。
适用：高次幂、$A^{n}$ 的极限或周期性、递推数列。`),
    F('zb11', 'linalg', R`伴随矩阵的秩与行列式`,
      R`写出 $r(A^{*})$ 与 $r(A)$ 的关系及 $|A^{*}|$`,
      R`设 $A$ 为 $n$ 阶方阵（$n\ge2$），则$$r(A^{*})=\begin{cases}n,&r(A)=n\\1,&r(A)=n-1\\0,&r(A)<n-1\end{cases}$$且 $|A^{*}|=|A|^{n-1}$，$AA^{*}=A^{*}A=|A|E$。
理由：$r(A)=n-1$ 时 $|A|=0$ 但存在 $n-1$ 阶非零子式，故 $A^{*}\neq O$ 且秩为 $1$；$r(A)<n-1$ 时所有 $n-1$ 阶子式全为 $0$，故 $A^{*}=O$。
用途：已知 $Ax=0$ 的基础解系个数反推 $r(A)$，再求 $r(A^{*})$、$|A^{*}|$。`),

    // ============ 新增：方法/技巧套路卡 ============
    F('zt01', 'limit', R`数列求和型极限套路`,
      R`写出求"通项之和"型数列极限的完整套路（夹逼 / 定积分定义 / 裂项）`,
      R`① 夹逼（两边夹）：$g_{n}\le x_{n}\le h_{n}$，且两边极限相等。
② 定积分定义：和式能写成 $\frac1n\sum f\!\left(\frac{k}{n}\right)$ 时，化为 $\int_{0}^{1}f(x)\,dx$。
③ 裂项相消：$\frac{1}{k(k+1)}=\frac1k-\frac1{k+1}$ 等，前 $N$ 项和折抵后取极限。
④ 判断：看通项形态——含 $\frac{k}{n}$ 与 $\frac1n$ 归定积分定义；含阶乘/幂试夹逼；其余优先裂项。
易错：用定积分定义时漏提 $\frac1n$，或把 $\frac{k}{n}$ 误当作定积分的自变量。`),
    F('zt02', 'linalg',
      R`二次型·标准形与正定判定套路`,
      R`写出「求二次型的标准形/规范形并判定正定性」的完整套路（含配方法要点）`,
      R`① 写出二次型 $f(x)=x^{T}Ax$ 的对称矩阵 $A$（平方项系数进对角元，交叉项系数对称平分）。
② 化标准形：正交变换 $x=Qy$（系数即特征值），或配方法（可逆线性变换）。
③ 规范形：标准形再作伸缩，系数只取 $1,-1,0$。
④ 判定正定性：顺序主子式 / 特征值 / 正惯性指数，三选一。
⑤ 惯性指数：由标准形正负系数个数定 $p,q$。
易错：==二次型矩阵必须对称；配方法要配完所有交叉项。==`),
    F('kn68', 'linalg',
      R`二次型的惯性指数`,
      R`什么是正、负惯性指数？与秩的关系？`,
      R`标准形中正系数个数 $p$ 称**正惯性指数**，负系数个数 $q$ 称**负惯性指数**。
$$p+q=r(A)=\text{秩}$$
惯性定理：可逆线性变换不改变 $p,q$。`),
    F('zt03', 'inequality', R`证明不等式套路`,
      R`写出证明 $f(x)\le g(x)$ 类不等式或常数值不等式的完整套路`,
      R`① 移项作差，构造 $F(x)=f(x)-g(x)$，研究 $F$ 的单调性（$F'$ 符号）或最值。
② 若 $F(a)=F(b)$（端点相等），可二次求导判 $F''$ 符号；若 $F(a)=F'(a)=0$ 则看 $F''$。
③ 中值定理：拉格朗日 $f(b)-f(a)=f'(\xi)(b-a)$ 把差式化为导数，再用导数范围放缩。
④ 泰勒展开到足够阶，用余项估计（目标式含 $f$ 与 $f'$、$f''$ 时）。
⑤ 直接借用已知不等式 $\ln(1+x)<x$、$e^{x}\ge1+x$、$\sin x<x$、$\frac{a+b}{2}\ge\sqrt{ab}$、柯西不等式。
总体思路：能求导的画最值/单调；含"差值"用中值；含"二阶导"用泰勒。`),
    F('zt04', 'derivative', R`一元函数分析套路`,
      R`写出求函数的单调区间、极值、最值、凹凸、拐点与渐近线的完整流程`,
      R`① 求定义域。
② 求 $f'$：解 $f'(x)=0$ 得驻点，把 $f'$ 不存在的点一并列入 $f'$ 符号表，按变号定极值。
③ 最值：闭区间上比较驻点、不可导点与端点值；实际问题用唯一驻点法。
④ 求 $f''$：按符号定凹凸，按两侧变号定拐点。
⑤ 渐近线：水平、垂直、斜三类分别求（$x\to\pm\infty$ 两侧分别讨论）。
易错：==勿漏不可导点==；拐点看 $f''$ 变号而非仅在 $f''=0$ 处；最值要比较端点。`),
    F('zt05', 'linalg',
      R`向量组·秩综合套路`,
      R`写出「向量组相关性/秩/极大无关组/向量组等价」类线代大题的完整套路`,
      R`① 把向量作为列排成矩阵 $A$，作初等行变换化行阶梯形。
② 秩：非零行数 $=r(A)$ $=$ 向量组的秩。
③ 相关性：$r(A)<$ 向量个数则线性相关；$r(A)=$ 向量个数则线性无关。
④ 极大无关组：主元列对应的原向量即构成一个极大线性无关组。
⑤ 需要时用秩的不等式估计 $r(AB)$ 或 $r(A\cup B)$。
⑥ 向量组等价：比较三块秩是否相同。
含参：先找临界参数，再分段讨论秩。`),

    // ============ 新增：函数性质 / 无穷小比较 / 弧长 / 平均值 / 二重积分应用 / 级数性质 / 微分方程应用 / 分块矩阵 / 矩阵乘法 / 向量空间 / 合同 ============
    F('zb12', 'limit',
      R`函数的奇偶性`,
      R`奇函数、偶函数的定义？奇函数在 $0$ 处的值？`,
      R`$f(-x)=f(x)$ **偶函数**（关于 $y$ 轴对称）；$f(-x)=-f(x)$ **奇函数**（关于原点对称）。
奇函数若定义域含 $0$ 则 $f(0)=0$。`),
    F('kn39', 'limit',
      R`函数的单调性`,
      R`函数单调的定义？导数如何判单调？`,
      R`$x_{1}<x_{2}\Rightarrow f(x_{1})<f(x_{2})$ 严格增。
$f'(x)>0$（或 $f'\ge0$ 且零点不构成区间）⇒ 严格增；反之严格减。
$f'(x)\ge0$ 仅保证**不减**（非严格）。`),
    F('kn40', 'limit',
      R`函数的有界性`,
      R`函数有界的定义？`,
      R`存在 $M$ 使 $|f(x)|\le M$。
闭区间上连续函数必有界（且有最值）。谈有界先指明区间。`),
    F('kn41', 'limit',
      R`函数的周期性`,
      R`周期函数的定义？周期与最小正周期？`,
      R`存在 $T>0$ 使 $f(x+T)=f(x)$，则 $T$ 为周期；最小正者称**最小正周期**（若存在）。`),
    F('zb13', 'infinitesimal', R`无穷小的比较与阶`,
      R`写出无穷小比较（同阶/等价/高阶/k 阶）的定义及无穷大比较的要点`,
      R`设 $\alpha,\beta$ 为 $x\to$ 某点时的无穷小，记 $\lim\frac{\beta}{\alpha}=l$：$l=0$ 时 $\beta$ 是比 $\alpha$ 高阶的无穷小（记 $\beta=o(\alpha)$）；$l=\infty$ 时 $\beta$ 是低阶无穷小；$l=c\neq0$ 时同阶；$l=1$ 时等价（$\beta\sim\alpha$）；若 $\beta$ 与 $\alpha^{k}$ 同阶，则 $\beta$ 是 $\alpha$ 的 $k$ 阶无穷小。
等价替换只适用于乘除因式（如 $\frac{\alpha}{\beta}$ 或 $\alpha\cdot\beta$），加减项不能分别替换。
无穷大比较（$x\to\infty$）：$(\ln x)^{a}\ll x^{b}\ll e^{cx}\ll x^{x}$（$a,b,c>0$），抓主部、取对数常用。`),
    F('zb14', 'integral', R`定积分求平面曲线弧长`,
      R`写出平面曲线弧长公式（直角/参数/极坐标）`,
      R`直角坐标 $y=f(x),\ a\le x\le b$：$$s=\int_{a}^{b}\sqrt{1+[f'(x)]^{2}}\,dx$$
参数方程 $x=\varphi(t),\ y=\psi(t),\ \alpha\le t\le\beta$：$$s=\int_{\alpha}^{\beta}\sqrt{[\varphi'(t)]^{2}+[\psi'(t)]^{2}}\,dt$$
极坐标 $\rho=\rho(\theta),\ \alpha\le\theta\le\beta$：$$s=\int_{\alpha}^{\beta}\sqrt{[\rho(\theta)]^{2}+[\rho'(\theta)]^{2}}\,d\theta$$
`),
    F('zb15', 'integral', R`定积分求平均值（均值）`,
      R`写出函数 $f(x)$ 在 $[a,b]$ 上的平均值公式`,
      R`$$\bar{f}=\frac{1}{b-a}\int_{a}^{b}f(x)\,dx$$（$f\in C[a,b]$）
即积分中值定理中的 $f(\xi)$。
应用：求变化率的平均水平、平均产品成本/产量、判断 $\bar{f}$ 与某点值的关系（配合中值定理）。
易混：平均值是积分值除以区间长度 $b-a$，不是除以端点；$f\equiv c$ 时$$\bar{f}=\frac{1}{b-a}\int_a^b c\,dx=c$$（仍需除以 $b-a$，结果恰为常数 $c$）。`),
    F('zb16', 'doubleint', R`二重积分的应用（面积/体积）`,
      R`写出用二重积分求平面图形面积与曲面下体积的公式`,
      R`**平面区域 $D$ 的面积：** $$S=\iint_{D}1\,d\sigma=\iint_{D}d\sigma$$
曲面 $z=f(x,y)$ 在 $D$ 上的体积（$f\ge0$）：$$V=\iint_{D}f(x,y)\,d\sigma$$
（几何意义：$f\ge0$ 时 $\iint_{D}f\,d\sigma$ 表示以 $D$ 为底、曲面 $z=f(x,y)$ 为顶的曲顶柱体体积。）
应用：先确定区域 $D$，再选坐标系（圆/扇形域用极坐标），常与对称性、交换积分次序结合。
易混：$f\ge0$ 时才等于体积；$f$ 有正有负时是"有向体积代数和"。`),
    F('zb17', 'series',
      R`级数收敛的必要条件`,
      R`$\sum u_n$ 收敛，通项 $u_n$ 必须怎样？`,
      R`$\sum u_{n}$ 收敛 ⇒ $u_{n}\to0$。
**反之不成立**——$u_{n}\to0$ 只是必要条件。`),
        F('kn49', 'series',
      R`级数的线性性质`,
      R`收敛级数的和差与数乘？`,
      R`$\sum u_{n},\sum v_{n}$ 收敛 ⇒ $\sum(u_{n}\pm v_{n})$ 收敛、$\sum c\,u_{n}=c\sum u_{n}$。`),
    F('kn50', 'series',
      R`收敛级数的加括号性质`,
      R`级数加括号后敛散性如何变化？`,
      R`收敛级数任意加括号仍收敛且和不变；但**加括号后收敛不能反推**原级数收敛。`),
    F('kn51', 'series',
      R`绝对收敛蕴含收敛`,
      R`$\sum|u_n|$ 收敛与 $\sum u_n$ 收敛的关系？`,
      R`$\sum|u_{n}|$ 收敛 ⇒ $\sum u_{n}$ 收敛（绝对收敛 ⇒ 收敛）。
反之不然：$\sum\frac{(-1)^n}{n}$ 条件收敛。`),
    F('zb18', 'ode', R`微分方程的应用建模`,
      R`写出微分方程应用题的建模思路（几何/变化率/经济）`,
      R`① 设未知函数 $y=y(x)$ 或 $y=y(t)$；
② 由题意列导数与函数/自变量之间的关系（切线斜率、法线、面积、体积、增长率、衰减率）；
③ 建立微分方程；
④ 用可分离变量或一阶线性公式求解；
⑤ 代初值定常数。
常见模型：连续复利 $\frac{dA}{dt}=rA\Rightarrow A=A_{0}e^{rt}$；增长/衰减正比于当前量；价格调整 $\frac{dp}{dt}=k(Q_{D}-Q_{S})$；切线/法线与坐标轴围成的几何量。`),
    F('zb19', 'linalg', R`分块矩阵及其运算`,
      R`写出分块矩阵的乘法、行列式、逆与伴随运算`,
      R`分块相乘：各块按普通矩阵乘法规则运算（对应维度须可乘）。常见结论：
$$\begin{pmatrix}A&O\\O&B\end{pmatrix}^{-1}=\begin{pmatrix}A^{-1}&O\\O&B^{-1}\end{pmatrix},\qquad \begin{pmatrix}A&C\\O&B\end{pmatrix}^{-1}=\begin{pmatrix}A^{-1}&-A^{-1}CB^{-1}\\O&B^{-1}\end{pmatrix}$$
分块上（下）三角行列式：$$\begin{vmatrix}A&O\\C&B\end{vmatrix}=|A|\,|B|\qquad(A,B\ 为方阵)$$
用途：分块求行列式、逆、伴随，简化大矩阵运算（2023 数三考过）。`),
    F('zb20', 'linalg',
      R`矩阵乘法的运算律`,
      R`矩阵乘法满足哪些运算律？`,
      R`结合律：$(AB)C=A(BC)$。
分配律：$A(B+C)=AB+AC$。
单位元：$AE=EA=A$。`),
    F('kn43', 'linalg',
      R`矩阵乘法的陷阱`,
      R`矩阵乘法有哪些常见陷阱？`,
      R`① 不满足交换律，一般 $AB\neq BA$；
② $AB=O$ 推不出 $A=O$ 或 $B=O$；
③ $AB=AC$ 推不出 $B=C$（消去律不成立，除非 $A$ 可逆）；
④ 反序律：$(AB)^{T}=B^{T}A^{T}$、$(AB)^{-1}=B^{-1}A^{-1}$；
⑤ $A^{2}=O$ 推不出 $A=O$。`),
    F('kn44', 'linalg',
      R`方阵幂与方阵多项式`,
      R`方阵幂有哪些运算律？方阵多项式怎么写？`,
      R`方阵幂：$A^{m}A^{n}=A^{m+n}$，$(A^{m})^{n}=A^{mn}$；
但一般 $(AB)^{m}\ne A^{m}B^{m}$、$(A+B)^{2}\ne A^{2}+2AB+B^{2}$。
方阵多项式：$f(A)=a_{k}A^{k}+\cdots+a_{1}A+a_{0}E$（常数项必须写成 $a_{0}E$）。
同底多项式可像数一样运算：$f(A)g(A)=g(A)f(A)$。
秩 1 分解：$r(A)=1$ 时 $A=\alpha\beta^{T}$。`),
    F('zb21', 'linalg', R`向量空间、基、维数与坐标`,
      R`叙述向量空间、基、维数、坐标及基变换与坐标变换公式`,
      R`$n$ 维向量空间 $\mathbb{R}^{n}$：所有 $n$ 维实向量，维数为 $n$。
基、维数：$\mathbb{R}^{n}$ 中 $n$ 个线性无关向量 $\{\alpha_{1},\dots,\alpha_{n}\}$ 是一组基；维数 $=n$。子空间的基、维数同理（极大无关组即基）。
坐标：任一向量 $\alpha=x_{1}\alpha_{1}+\cdots+x_{n}\alpha_{n}$，系数 $(x_{1},\dots,x_{n})^{T}$ 为 $\alpha$ 在该基下的坐标。求法：把基按列排成 $P$，解 $Px=\alpha$ 得 $x=P^{-1}\alpha$。
基变换与坐标变换：设 $(\beta_{1},\dots,\beta_{n})=(\alpha_{1},\dots,\alpha_{n})C$，$C$ 为过渡矩阵（可逆），则坐标变换 $x=Cy$ 或 $y=C^{-1}x$（新坐标 $y$、旧坐标 $x$）。
应用：判一组向量能否作基（线性无关且个数 $=$ 维数）、求新基下坐标、求过渡矩阵。
易混：基必须线性无关且张成全空间；坐标依赖所选基。
**考纲**：数三不考向量空间（基、维数、过渡矩阵、坐标变换），属数一内容，浏览即可。`),
    F('zb22', 'linalg',
      R`合同、等价、相似三者关系`,
      R`矩阵的相似、合同、等价三者有何蕴含关系？`,
      R`相似 ⇒ 等价（反之不然）。
实对称矩阵：**相似一定合同**；**合同不一定相似**（只要求正负惯性指数相同）。
一般的合同与相似互不蕴含。正交变换（$Q^{-1}=Q^{T}$）既是相似又是合同。`),
    F('kn54', 'linalg',
      R`矩阵的合同`,
      R`矩阵合同的定义与判定？`,
      R`**合同**：存在可逆 $C$ 使 $B=C^{T}AC$（二次型可逆线性变换对应合同）。
性质：反身、对称、传递；合同矩阵**秩相同**；与对称矩阵合同的矩阵也必对称。
判合同（实对称）：看**秩与正惯性指数**是否分别相同。`),
    F('kn55', 'linalg',
      R`矩阵的等价`,
      R`矩阵等价的定义与判定？`,
      R`**等价**：存在可逆 $P,Q$ 使 $B=PAQ$。
同型矩阵等价 ⇔ **秩相等**；等价标准形 $\operatorname{diag}(E_{r},O)$。`),
    
    // ============ 新增：方法/技巧套路卡 ============
    F('zt06', 'limit', R`幂指型极限套路`,
      R`写出求 $u(x)^{v(x)}$ 型极限（$1^\infty$、$0^0$、$\infty^0$）的完整套路`,
      R`① 先判型：$\lim u^{v}$。$1^\infty$：$u\to1$ 且 $v\to\infty$；$0^0$：$u\to0,\ v\to0$；$\infty^0$：$u\to\infty,\ v\to0$。
② 通用法：取对数 $u^{v}=e^{v\ln u}$，求 $\lim v\ln u$（用等价无穷小、洛必达、泰勒处理 $\ln u$）。
③ $1^\infty$ 快捷法：因 $\ln u\sim u-1$（当 $u\to1$），$u^{v}\sim e^{v(u-1)}$，即 $\lim u^{v}=e^{\lim v(u-1)}$。
④ 凑重要极限：写成 $\left(1+\frac{1}{A}\right)^{A}\to e$ 的形式。
易错：先取对数求 $\lim v\ln u$，最后写回 $e^{\cdots}$；$1^\infty$ 不能用普通极限四则运算。`),
    F('zt07', 'series', R`幂级数求和函数套路`,
      R`写出求幂级数和函数 $S(x)$ 的完整流程`,
      R`① 求收敛域 $|x|<R$（比值/根值），端点单独判定敛散。
② 熟记基本展开：$\frac{1}{1-x}=\sum x^{n}$、$e^{x}$、$\sin x,\cos x$、$\ln(1+x)=\sum\frac{(-1)^{n-1}x^{n}}{n}$、$\arctan x=\sum\frac{(-1)^{n}x^{2n+1}}{2n+1}$、$(1+x)^{\alpha}$。
③ 化已知型：分母含 $n$ 或 $(2n+1)$ → 先逐项求导消分母（如 $\sum\frac{x^{2n+1}}{2n+1}$ 求导得 $\sum x^{2n}=\frac{1}{1-x^{2}}$）；分子含 $n$ → 先逐项积分消分子。
④ 一级处理：先导后积或先积后导，代回 $S(x)$，用 $S(0)$ 定常数；端点的和函数值用极限确定。
易错：先积后导勿漏 $S(0)$ 常数；注意收敛域端点的和函数取值；分母有阶乘/系数时先归入哪类展开。`),
    F('zb23', 'linalg', R`特征值的继承性质`,
      R`写出特征值的「继承」性质（多项式、逆、伴随）`,
      R`设 $\lambda$ 是 $A$ 的特征值，对应特征向量为 $\xi$：① 多项式 $f(A)$ 有特征值 $f(\lambda)$（特征向量仍为 $\xi$）；
② 若 $A$ 可逆，则 $A^{-1}$ 有特征值 $\frac{1}{\lambda}$、$A^{*}$ 有特征值 $\frac{|A|}{\lambda}$（特征向量仍为 $\xi$）。`),
    F('zb24', 'linalg', R`秩的其余常用不等式`,
      R`写出秩的几条常用等式与不等式`,
      R`$$r(A^{T})=r(A)=r(A^{T}A)=r(AA^{T})$$$$r(A+B)\le r(A)+r(B),\qquad r\begin{pmatrix}A\\B\end{pmatrix}\ge \max\{r(A),\,r(B)\}$$`),
    F('zb25', 'linalg', R`相似矩阵的性质`,
      R`写出相似矩阵的定义、保持的不变量、运算性质与判别方法`,
      R`定义：$A\sim B\Leftrightarrow$ 存在可逆 $P$ 使 $B=P^{-1}AP$。
性质：反身、对称、传递。
不变量（必要条件）：特征值、特征多项式、迹、行列式、秩、可对角化性；各阶主子式之和也相等。
运算：$A^{k}\sim B^{k}$、$f(A)\sim f(B)$；若可逆则 $A^{-1}\sim B^{-1}$、$A^{*}\sim B^{*}$；$A^{T}\sim B^{T}$；分块对角相应相似。
特征向量：若 $A\xi=\lambda\xi$，则 $B$ 对应特征向量为 $P^{-1}\xi$（一般不直接相同）。
判别：① 定义法（找 $P$）；
② 传递性（同相似于对角阵则互似）；
③ 不变量（仅可判**不相似**，并可反求参数）。`),
    F('zb26', 'linalg', R`伴随矩阵的运算公式`,
      R`写出伴随矩阵的运算公式`,
      R`设 $A$ 为 $n$ 阶可逆方阵：$$(kA)^{*}=k^{n-1}A^{*},\qquad (AB)^{*}=B^{*}A^{*},\qquad (A^{*})^{*}=|A|^{n-2}A\ (n\ge2),\qquad (A^{*})^{-1}=\frac{A}{|A|}$$`),
    F('zb27', 'linalg', R`拉普拉斯展开（分块行列式）`,
      R`写出分块对角/反对角行列式的拉普拉斯展开`,
      R`$$\begin{vmatrix}A&O\\C&B\end{vmatrix}=|A|\,|B|,\qquad \begin{vmatrix}A&C\\O&B\end{vmatrix}=|A|\,|B|$$$$\begin{vmatrix}O&A\\B&O\end{vmatrix}=(-1)^{mn}|A|\,|B|\quad(A\ \text{为}\ m\ \text{阶},\ B\ \text{为}\ n\ \text{阶})$$`),
    F('zb28', 'series', R`常用数值级数的和`,
      R`写出几个由幂级数端点代值得出的常用级数和`,
      R`$$\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{n}=\ln 2,\qquad \sum_{n=0}^{\infty}\frac{(-1)^{n}}{2n+1}=\frac{\pi}{4},\qquad \sum_{n=1}^{\infty}\frac{1}{n^{2}}=\frac{\pi^{2}}{6},\qquad \sum_{n=1}^{\infty}\frac{1}{(2n)^{2}}=\frac{\pi^{2}}{24}$$`),
    F('zb29', 'infinitesimal', R`等价：$\tan x-\sin x\sim\frac{x^{3}}{2}$`,
      R`$$x\to0:\quad \tan x-\sin x \sim\ ?$$`,
      R`$$\tan x-\sin x \sim \frac{x^{3}}{2}$$`),
    F('zb30', 'integral', R`极坐标下平面图形面积`,
      R`写出极坐标曲线围成的平面图形面积公式`,
      R`$$\rho=\rho(\theta),\ \alpha\le\theta\le\beta$$ 所围扇形区域面积：$$A=\frac12\int_{\alpha}^{\beta}\rho^{2}(\theta)\,d\theta$$`),
    F('zb31', 'integral', R`柱壳法求旋转体体积`,
      R`曲线 $y=f(x)\ (0\le a\le x\le b)$ 绕 $y$ 轴旋转的体积（柱壳法）`,
      R`$$V=2\pi\int_{a}^{b}x\,f(x)\,dx$$（适用：区域绕 $y$ 轴旋转且 $f(x)\ge0$；当 $x$ 不易反解成 $y$ 的函数时比圆盘法更简。）`),
    F('zb32', 'integral', R`$\int\ln x\,dx$ 与循环分部积分`,
      R`写出 $\int\ln x\,dx$ 与 $\int e^{ax}\sin bx\,dx$ 的成品结果`,
      R`$$\int\ln x\,dx=x\ln x-x+C$$$$\int e^{ax}\sin bx\,dx=\frac{e^{ax}(a\sin bx-b\cos bx)}{a^{2}+b^{2}}+C$$$$\int e^{ax}\cos bx\,dx=\frac{e^{ax}(a\cos bx+b\sin bx)}{a^{2}+b^{2}}+C$$`),
    F('zb33', 'linalg',
      R`线性方程组的同解`,
      R`$Ax=b$ 与 $Bx=c$ 同解的充要条件是什么？`,
      R`**同解** ⇔ $r(A)=r(B)=r\begin{pmatrix}A\\B\end{pmatrix}=r\begin{pmatrix}A&b\\B&c\end{pmatrix}$。
等价说法：两方程组各自的解也是对方的解；或两系数矩阵秩相等且一方的解是另一方的解。`),
    F('kn57', 'linalg',
      R`线性方程组的公共解`,
      R`两线性方程组的公共解怎么求？`,
      R`**公共解**：联立 $\begin{pmatrix}A\\B\end{pmatrix}x=\begin{pmatrix}b\\c\end{pmatrix}$ 解之。
若已知一方的基础解系与另一方的表达式，先写出通解再代入另一方定系数。
两条路：① 联立求解；
② 两通解相等，解出系数关系。`),
    F('kn58', 'linalg',
      R`$Ax=0$ 与 $A^{T}Ax=0$ 同解`,
      R`$Ax=0$ 与 $A^{T}Ax=0$ 有什么关系？`,
      R`$Ax=0$ 与 $A^{T}Ax=0$ 是**同解**方程组，故 $r(A^{T}A)=r(A)$。`),
    F('zb34', 'multi', R`一阶全微分形式不变性`,
      R`叙述一阶全微分形式不变性`,
      R`对 $z=f(u,v)$，无论 $u,v$ 是自变量还是中间变量（$u=u(x,y),v=v(x,y)$），都有$$dz=\frac{\partial z}{\partial u}du+\frac{\partial z}{\partial v}dv$$（即一阶全微分的形式不随 $u,v$ 角色改变）。`),
    F('mvt05', 'mvt', '中值定理：严格单调与差商不等式',
      R`导数严格单调与割线斜率递增为什么等价？`,
      R`**直观**：割线斜率 $\frac{f(x_2)-f(x_1)}{x_2-x_1}$ 是区间平均斜率，它随区间右移递增 ⇔ 曲线越往右越陡，与“逐点斜率 $f'$ 递增”是同一件事。
**桥梁**：拉格朗日中值定理把差商写成中间点的导数——$\frac{f(x_2)-f(x_1)}{x_2-x_1}=f'(\xi_1)$、$\frac{f(x_3)-f(x_2)}{x_3-x_2}=f'(\xi_2)$，且 $x_1<\xi_1<x_2<\xi_2<x_3$。
**两向互推**：$f'$ 严格增 ⇒ $f'(\xi_1)<f'(\xi_2)$；反之令三点无限接近得 $f'$ 单调不减，再补严格性——若某区间上 $f'$ 为常数则 $f$ 线性、割线斜率相等，与严格不等式矛盾。`),
    F('int33', 'integral', '变限积分函数：极值判别',
      R`含变限积分定义的函数，如何判别极值点？`,
      R`核心工具：**变限积分求导**——$F(x)=\int_a^x f(t)\,dt$ 且 $f$ 连续时，$F'(x)=f(x)$。
判别：$F'(x_0)=f(x_0)=0$，且 $f$ 在 $x_0$ 两侧**变号**（负变正为极小，正变负为极大）——极值问题化归为被积函数的符号分析。
高阶判据：逐阶求导（每次把积分上限代入被积函数）至首个非零的 $F^{(k)}(x_0)$：$k$ 为偶数时必为极值点（$F^{(k)}(x_0)>0$ 极小、$<0$ 极大），$k$ 为奇数时不是极值点。
陷阱：==一阶导为零**不等于**极值点==，必须验证两侧变号；$F'(x_0)=0$ 且 $F'$ 两侧同号时 $x_0$ 不是极值点，而 $(x_0,F(x_0))$ 可能恰是拐点。`),
    F('int33-2', 'integral', '变限积分函数：拐点判别',
      R`含变限积分定义的函数，如何判别拐点？`,
      R`核心工具：**变限积分求导**——$F(x)=\int_a^x f(t)\,dt$ 且 $f$ 连续时，$F'(x)=f(x)$。
判别：$F''(x)=f'(x)$，看 $f'$ 在 $x_0$ 两侧是否**变号**，变号则 $(x_0,F(x_0))$ 为拐点。
若 $f'$ 仍含变限积分，则**逐阶求导**化归，用首个非零的 $F^{(k)}(x_0)$ 判别：$k$ 为奇数（$k\ge3$）时为拐点。
常用配合：被积函数的奇偶性传递到 $F$（注意下限与常数项，按定义核对）；$F(a)=0$ 的初值条件常用于定符号区间。
陷阱：$F''(x_0)=0$ 只是必要条件，须两侧变号；$x_0$ 不是极值点时 $(x_0,F(x_0))$ 仍可能恰是拐点。`),
    F('ser18', 'series', '抽象级数敛散判别：定阶与莱布尼茨',
      R`通项含 $\ln$、变限积分等构造的抽象级数，敛散性如何判别？`,
      R`① **定阶**：用等价无穷小估通项的阶——$\ln(1+x)\sim x$、$\ln\left(1+\frac{k}{n^2}\right)\sim\frac{k}{n^2}$；比较对象首选调和级数与 $p$ 级数——$\sum|u_n|$ 与调和级数同阶 ⇒ 发散。
② **交错级数**：莱布尼茨判别法——$u_n\to0^+$ 且**单调递减**；单调性把通项**连续化后求导**验证（看导数何时变负）。
③ **抽象级数的一般武器**：部分和数列的极限与有界性、加括号不改变敛散（收敛级数）、与已知敛散级数的线性组合。
④ 陷阱：绝对收敛 ⇒ 收敛，反之不然（条件收敛）；$(-1)^n$ 因子不是收敛的保证——$u_n$ 不趋于 $0$ 直接发散；正项用比较/比值，交错先绝对后莱布尼茨。`),

    // ==================== 高等数学补充（对照资料 16 章逐点补全）· 函数极限与数列极限 ====================
    F('gx01', 'limit', '反函数：存在判定与图像关系',
      R`什么样的函数有反函数？反函数的图像与原函数什么关系？`,
      R`**严格单调函数必有反函数**（有反函数的不一定单调——如分段且分段单调衔接的函数）；判定用**水平线检验法**：任意水平线与图像至多交一点。
$$y=f(x)\ \text{的反函数}\ x=f^{-1}(y)$$
- 反函数（以 $y$ 为自变量的写法）与直接函数的图像**完全重合**；把 $x,y$ 互换后（$y=f^{-1}(x)$）图像才关于 $y=x$ 对称。
- 反双曲正弦：$\ln\left(x+\sqrt{x^{2}+1}\right)$ 是奇函数——常作辅助函数出现。`),
    F('gx02', 'limit',
      R`函数的奇偶分解`,
      R`任何函数如何写成奇函数与偶函数之和？`,
      R`① $f(x)+f(-x)$ 必为**偶函数**，$f(x)-f(-x)$ 必为**奇函数**；
② 故**任何函数都可写成一个奇函数与一个偶函数之和**：
$$f(x)=\frac{f(x)+f(-x)}{2}+\frac{f(x)-f(-x)}{2}$$`),
    F('kn01', 'limit',
      R`复合函数的奇偶性`,
      R`复合函数 f(g(x)) 的奇偶性如何由内外层决定？`,
      R`**内偶则偶，内奇同外**：
① 内层 g 为**偶函数** ⇒ f(g(x)) 为**偶函数**（与 f 无关）；
② 内层 g 为**奇函数** ⇒ f(g(x)) 的奇偶性与外层 f **相同**（f 偶则复合偶，f 奇则复合奇）。`),
    F('kn02', 'limit',
      R`求导与积分的奇偶性互换`,
      R`可导函数求导一次，奇偶性如何变？原函数与变限积分呢？`,
      R`可导函数**求导一次，奇偶性互换**：
① f 奇 ⇒ f' 偶；f 偶 ⇒ f' 奇；
② 原函数与变限积分函数的奇偶性也与被积/被导函数**互换**（注意积分下限带来的常数项，按定义核对）。`),
    F('kn03', 'limit',
      R`可加函数必为奇函数`,
      R`若对任意 x,y 都有 f(x+y)=f(x)+f(y)，f 的奇偶性如何？`,
      R`若对任意 x,y 都有 f(x+y)=f(x)+f(y)，则 f 是**奇函数**。
推导：令 y=-x 得 f(0)=0；再令 y=-x 得 f(x)+f(-x)=f(0)=0，即 f(-x)=-f(x)。`),
    F('kn04', 'limit',
      R`$\ln\left(x+\sqrt{x^{2}+1}\right)$ 是奇函数`,
      R`$\ln\left(x+\sqrt{x^{2}+1}\right)$ 的奇偶性`,
      R`$$f(-x)=\ln\left(-x+\sqrt{x^{2}+1}\right)=-\ln\left(x+\sqrt{x^{2}+1}\right)=-f(x)$$
故为**奇函数**——直接当结论用。`),
    F('gx03', 'limit',
      R`闭区间连续函数必有界`,
      R`闭区间上的连续函数有界吗？`,
      R`**闭区间上连续** ⇒ 必有界（且有最值）。
这是有界性判定的首选；开区间需另加端点极限条件。`),
    F('kn05', 'limit',
      R`开区间连续函数的有界条件`,
      R`开区间 $(a,b)$ 上连续的函数，加什么条件才必有界？`,
      R`**开区间 $(a,b)$ 上连续**，且 $\lim_{x\to a^{+}}f(x)$ 与 $\lim_{x\to b^{-}}f(x)$ **都存在** ⇒ 必有界。
——端点极限存在是开区间有界的关键补充条件（仅有连续不够，如 $\frac1x$ 在 $(0,1)$）。`),
    F('kn06', 'limit',
      R`有界函数的四则运算`,
      R`有界函数的和、差、积、商是否仍有界？`,
      R`有界函数的**和、差、积仍有界**；**商不一定**（反例：$1$ 与 $x$ 在 $(0,1)$ 都有界，但 $\frac1x$ 无界）。`),
    F('kn07', 'limit',
      R`无穷大与无界的关系`,
      R`无穷大与无界是什么关系？`,
      R`**无穷大必无界**；**无界不一定是无穷大**（如 $x\sin x$ 在 $x\to\infty$ 时无界，但不趋于 $\infty$）。
无穷大量是**极限过程**的描述：$|f(x)|$ 无限增大；无界只要求函数值可任意大，不要求持续增大。`),
    F('gx04', 'limit', '局部保号性的脱帽与戴帽',
      '局部保号性中「脱帽」与「戴帽」的区别：严格不等号在极限与函数之间如何升降级。',
      R`**脱帽**：若 $\lim_{x\to x_0}f(x)=A>0$，则存在去心邻域使 $f(x)>\dfrac{A}{2}>0$——由极限的**严格**不等号可得函数的严格不等号。
**戴帽**：若在去心邻域内恒有 $f(x)\ge0$，则取极限只能得 $\lim f(x)\ge0$——函数的**非严格**不等号取极限后仍非严格（$f(x)>0$ 取极限只保证 $\ge0$，可能等于 $0$，如 $f(x)=x^{2}$ 在 $x\to0$）。
口诀：**脱帽后严格性升级可用；戴帽后严格性必降级**。逆否运用：由极限 $\le0$ 推邻域内函数 $\le0$。`),
    F('gx05', 'infinitesimal',
      R`有界量乘无穷小`,
      R`有界函数乘无穷小，极限是什么？`,
      R`**有界函数 × 无穷小 = 无穷小**（如 $x\sin\frac1x\to0$）——求极限的常用武器。`),
    F('kn08', 'infinitesimal',
      R`无穷小的和与积`,
      R`无穷小的和、积是否仍是无穷小？`,
      R`**有限个**无穷小的和、积仍是无穷小；**无限个不一定**（反例：$\sum_{i=1}^{n}\frac1n\to1$）。
常数 $0$ 是最高阶的无穷小。`),
    F('kn09', 'infinitesimal',
      R`无穷大的倒数与无穷小`,
      R`无穷大与无穷小的倒数关系？`,
      R`同一过程中**无穷大的倒数是无穷小**（无穷小 $\ne 0$ 时倒数是无穷大）。
无穷大必无界，无界未必无穷大；谈无穷大必须指明极限过程。`),
    F('gx06', 'limit', '名义复合函数求 $f$',
      R`复合函数等式 $f(g(x))=h(x)$ 如何反求 $f$？`,
      R`**换元法**：令 $t=g(x)$，若 $g$ 可反解出 $x=\varphi(t)$，代入右端即得 $f(t)=h(\varphi(t))$。
**凑形法**：$g$ 不能反解时（如 $g(x)=x+\frac{1}{x}$ 这类对称式），把右端恒等变形凑成 $g(x)$ 的表达式：$x^{2}+\frac{1}{x^{2}}=\left(x+\frac{1}{x}\right)^{2}-2$。
**辅助技巧**：把 $x$ 换成 $-x$ 或 $\frac{1}{x}$ 再与原式联立，消去多余项。
**核心思想**：把括号内的整体视为新自变量，右端必须恒等变形为该整体的函数，缺一不可。`),
    F('gx07', 'limit',
      R`连续函数的四则运算`,
      R`连续函数的和、差、积、商是否连续？`,
      R`连续函数的和、差、积在该点**连续**；商连续要求**分母在该点不为零**。`),
    F('kn63', 'limit',
      R`连续函数的复合与反函数`,
      R`复合函数、反函数的连续性法则？`,
      R`**复合**：内函数在 $x_0$ 连续、外函数在 $u_0=f(x_0)$ 连续，则复合函数在 $x_0$ 连续。
**反函数**：直接函数在某区间**单调且连续**，则反函数在对应区间上连续且**单调性相同**。`),
    F('kn64', 'limit',
      R`初等函数的连续性`,
      R`初等函数在何处连续？`,
      R`一切**初等函数在其定义区间内连续**——讨论连续性只需盯住**无定义点与分段点**。`),
    F('gx08', 'limit', '子列与数列收敛',
      R`子列收敛与数列收敛之间有哪些判定关系？`,
      R`① 数列收敛 $\Rightarrow$ **任何子列**都收敛且极限相同；
② **奇子列与偶子列都收敛且极限相等** $\iff$ 原数列收敛于该极限；
③ 找到一个**发散的子列**，或两个**收敛到不同极限**的子列 $\Rightarrow$ 原数列发散；
④ 注意：存在收敛的子列**不能**推出原数列收敛。
应用：讨论 $\lim_{n\to\infty}q^{n}$（$|q|<1$ 收敛、$|q|\ge1$ 且 $q\ne1$ 发散——$q=-1$ 时奇偶子列极限不同）、$(-1)^{n}\frac{n}{n+1}$ 型判发散。`),
    F('gx09', 'limit', '海涅定理（归结原则）',
      '海涅定理：函数极限与数列极限等价转换的表述，以及它证明极限不存在的用法。',
      R`**海涅定理**：$\lim_{x\to x_0}f(x)=A\ \iff$ 对**任何** $x_n\to x_0$（$x_n\ne x_0$）都有 $\lim_{n\to\infty}f(x_n)=A$。
$$\lim_{x\to x_0}f(x)=A\iff\forall\{x_n\to x_0\},\ \lim_{n\to\infty}f(x_n)=A$$
用途（多证"不存在"）：取**两个**趋于 $x_0$ 但函数值极限不同的数列，或一个函数值极限不存在的数列，即证 $f$ 在 $x_0$ 无极限。
例：$\lim_{x\to0}\sin\frac{1}{x}$ 不存在——取 $x_n=\frac{1}{2n\pi}$ 与 $y_n=\frac{1}{2n\pi+\pi/2}$，函数值极限分别为 $0$ 与 $1$。`),
    F('gx10', 'limit', 'n 项和的抓大头公式',
      'n 项和取 n 次根的抓大头公式：结论、最大项提出的推导，以及含系数时的推广。',
      R`$$\lim_{n\to\infty}\sqrt[n]{a_{1}^{n}+a_{2}^{n}+\cdots+a_{m}^{n}}=\max\{a_{1},a_{2},\dots,a_{m}\}\qquad(a_i\ge0)$$
原理：提出最大项 $M$ 后，$\sqrt[n]{M^{n}\left[\left(\frac{a_1}{M}\right)^{n}+\cdots+1\right]}=M\cdot\sqrt[n]{1+\cdots}\to M$（其余项比值 $<1$，$n$ 次幂趋于 $0$）。
变体：$\lim_{n\to\infty}\left(a^{n}+b^{n}\right)^{\frac{1}{n}}=\max\{a,b\}$；含系数同法（系数不影响最大项归属时）。`),
    F('gx11', 'limit', '压缩映射原理',
      R`递推数列 $x_{n+1}=f(x_{n})$ 怎么证明收敛到 $f$ 的不动点？`,
      R`**原理**：若 $f$ 可导、$a$ 是 $f(x)=x$ 的唯一解，且 $|f'(x)|\le k<1$（$k$ 为常数），则递推数列 $x_{n+1}=f(x_n)$ 收敛于 $a$。
证明骨架：由拉格朗日中值定理
$$|x_{n+1}-a|=|f(x_n)-f(a)|=|f'(\xi)|\,|x_n-a|\le k\,|x_n-a|$$
逐次压缩得 $|x_n-a|\le k^{n-1}|x_1-a|\to0$。
两个常用形态：① $|x_{n+1}-a|\le k|x_n-a|$（$0<k<1$）直接压缩；
② 先证有界、再证单调（结合单调有界准则）。`),
    F('gx12', 'limit', '递推数列单调性的判定',
      R`$x_{n+1}=f(x_{n})$ 型数列，怎么快速判断它是否单调？`,
      R`设 $f$ 可导：
① $f'(x)>0$（恒正）$\Rightarrow$ 数列**单调**：$x_2>x_1$ 时单调**增**，$x_2<x_1$ 时单调**减**（归纳：$x_{n+1}-x_n$ 与 $x_n-x_{n-1}$ 同号）；
② $f'(x)<0$ $\Rightarrow$ 数列**不单调**（振荡），此时改走子列（奇子列、偶子列各单调）或压缩映射。
配合套路：先证**有界**（归纳或放缩），再证**单调**，用单调有界准则取极限；最后对递推式两边取极限解出 $a$（**唯一性**由 $f(x)=x$ 解的讨论保证）。`),
    // ==================== 高等数学补充 · 微分学的概念与计算 ====================
    F('gx13', 'drule', '左右导数与可导的充要条件',
      R`函数在某点可导的充要条件是什么？`,
      R`$$f_{-}'(x_0)=\lim_{h\to0^{-}}\frac{f(x_0+h)-f(x_0)}{h},\qquad f_{+}'(x_0)=\lim_{h\to0^{+}}\frac{f(x_0+h)-f(x_0)}{h}$$
$$f\ \text{在}\ x_0\ \text{可导}\iff f_{-}'(x_0)\ \text{与}\ f_{+}'(x_0)\ \text{都存在且相等}$$
- 本质与"极限存在 $\iff$ 左右极限存在且相等"对应——导数定义就是极限。
- 应用：**分段函数分段点**必须用定义求左右导数；非分段点用求导公式。
- 易混：$f'(x_0)$ 存在 $\ne$ 左右导数"都存在"（还需**相等**）。`),
    F('gx14', 'drule', '$f(x)$ 与 $|f(x)|$ 的可导性',
      R`$f$ 可导时 $|f|$ 何时可导？"绝对值函数可导能推出原函数可导吗"？`,
      R`设 $f$ 在 $x_0$ 可导：
① $f(x_0)\ne0$ $\Rightarrow$ $|f|$ 在 $x_0$ 可导，且 $|f|'(x_0)=\operatorname{sgn}\bigl(f(x_0)\bigr)\cdot f'(x_0)$；
② $f(x_0)=0$ 且 $f'(x_0)=0$ $\Rightarrow$ $|f|$ 在 $x_0$ **可导**且导数为 $0$；
③ $f(x_0)=0$ 且 $f'(x_0)\ne0$ $\Rightarrow$ $|f|$ 在 $x_0$ **不可导**（如 $|x|$ 在 $0$）。
④ $|f|$ 在 $x_0$ 可导 **推不出** $f$ 在 $x_0$ 可导。
另：$f$ 连续 $\Rightarrow|f|$ 连续，反之不真。典型例：$f(x)=\cos\sqrt{|x|}$ 在 $x=0$ 的左右导数讨论。`),
    F('kn65', 'drule',
      R`$|f|$ 可导推不出 $f$ 可导`,
      R`$|f|$ 在 $x_0$ 可导，能推出 $f$ 在 $x_0$ 可导吗？`,
      R`**不能**。反例构造：取 $f$ 在 $x_0$ 变号且不可导，但 $|f|$ 抹去变号后可导。
另：$f$ 连续 ⇒ $|f|$ 连续，反之不真。`),
    F('gx15', 'drule', '切线与导数：无穷导数',
      R`"切线存在"与"导数存在"等价吗？`,
      R`**不等价**，方向不对称：
① 导数存在（有限）$\Rightarrow$ 切线存在（斜率为 $f'(x_0)$）；
② 切线存在 $\not\Rightarrow$ 导数存在——两种情形：**角点**（左右切线不同，如 $y=|x|$ 在原点）无切线也无导数；**竖直切线**（导数为无穷，如 $y=\sqrt[3]{x}$ 在原点）有切线（竖直）但**导数不存在**。`),
    F('gx16', 'drule', '高阶导数的存在性推论',
      R`$f$ 在某点有 $n$ 阶导数，能推出什么？`,
      R`**逐级退化**：若 $f$ 在 $x_0$ 处有 $n$ 阶导数，则 $f$ 在 $x_0$ 的**某邻域内**有 $1,\dots,n-1$ 阶导数，且 $f$ 在该邻域内（含 $x_0$）连续；特别地 $n-1$ 阶导函数在 $x_0$ 处**连续**。
注意措辞：只能保证 $x_0$ 的**某个邻域**内低阶导数存在，不能保证邻域内 $n$ 阶可导。
常用于：题设"$f$ 在 $x_0$ 二阶可导"时，$f'$ 在 $x_0$ 连续——泰勒展开、洛必达的合法性检查点。`),
    F('gx17', 'drule', '可微的判别（四步法）',
      R`怎么按定义判别二元或一元函数在某点可微？`,
      R`**四步法**：① 写出**全增量** $\Delta y=f(x_0+\Delta x)-f(x_0)$；
② 写出**线性增量** $A\,\Delta x$（$A=f'(x_0)$，一元时）；
③ 作极限
$$\lim_{\Delta x\to0}\frac{\Delta y-A\,\Delta x}{\Delta x}$$
④ 极限为 $0$ 则**可微**（此时 $A\,\Delta x$ 就是微分），否则不可微。
一元：可微 $\iff$ 可导。几何含义：用**切线段近似代替曲线段**，误差是 $\Delta x$ 的高阶无穷小。$dx=1\cdot\Delta x$。`),
    F('gx18', 'drule', '反函数的二阶导数',
      R`反函数的二阶导数公式是什么？`,
      R`一阶：$\left[f^{-1}\right]^{'}(y)=\dfrac{1}{f'(x)}$；再对 $y$ 求导（注意 $\dfrac{dx}{dy}=\dfrac{1}{f'(x)}$ 仍是 $y$ 的复合函数）：
$$\left[f^{-1}\right]^{''}(y)=-\frac{f^{''}(x)}{\left[f^{'}(x)\right]^{3}}$$
推导：$\dfrac{d}{dy}\left(\dfrac{1}{f'(x)}\right)=\dfrac{d}{dx}\left(\dfrac{1}{f'(x)}\right)\cdot\dfrac{dx}{dy}=\dfrac{-f''(x)}{[f'(x)]^{2}}\cdot\dfrac{1}{f'(x)}$。`),
    F('gx19', 'drule', '对数求导法与幂指函数',
      R`多项乘除开方的式子、$u(x)^{v(x)}$ 型函数怎么求导？`,
      R`**对数求导法**：先取对数再求导——多项乘除、开方乘方时各项变成加减，导数好算：
$$y=f_1^{a}f_2^{b}g^{c}\ \Rightarrow\ \ln y=a\ln f_1+b\ln f_2+c\ln g\ \Rightarrow\ \frac{y'}{y}=\cdots$$
**幂指函数** $u(x)^{v(x)}$ 两条路：① 对数求导法；
② 指数化 $u^{v}=e^{v\ln u}$ 后用链式法则。
另：$\ln|x|$ 求导时绝对值"视而不见"——$(\ln|x|)'=\dfrac{1}{x}$ 对 $x\ne0$ 恒成立。`),
    F('gx20', 'drule', '一元微分形式不变性',
      R`无论 $u$ 是自变量还是中间变量，$dy=f'(u)\,du$ 都成立意味着什么？`,
      R`**微分形式不变性**：若 $y=f(u)$，无论 $u$ 是自变量还是中间变量（$u=\varphi(x)$），都有
$$dy=f'(u)\,du$$
对中间变量：$dy=f'(u)\,du=f'(u)\,\varphi'(x)\,dx$——与链式法则一致。
用途：① 复杂复合函数求微分时"一层一层往外写"；
② 反向凑微分求积分的理论依据（$\int f(\varphi)\,d\varphi$ 的写法）；
③ 隐函数求微分时两边同时取 $d$，不必先解出 $y$。`),
    // ==================== 高等数学补充 · 微分学的应用与中值定理 ====================
    F('gx21', 'derivative', '极值概念的边界情形',
      R`端点、间断点能是极值点吗？常数函数呢？`,
      R`极值是**局部概念**：某点邻域内函数值都不大于（不小于）该点。
① 极值点要求**双侧邻域有定义**——**区间端点不讨论极值**；
② **间断点可以是极值点**（只要该点有定义且单侧邻域函数值不越过去）；
③ **常数函数处处是极值**（处处既是极大又是极小）；
④ 常考"理想极值点"：两侧单调性相反且该点可导；但**不可导点**（角点）同样是极值可疑点。
极值点写**横坐标**，拐点写**坐标对** $(x_0,f(x_0))$。`),
    F('gx22', 'derivative', '极值与拐点的高阶充分条件',
      R`二阶导判不了时怎么办？$n$ 阶判别法怎么用？`,
      R`**极值第三充分条件**：$f$ 在 $x_0$ 处 $n$ 阶可导，$f'(x_0)=\cdots=f^{(n-1)}(x_0)=0$ 而 $f^{(n)}(x_0)\ne0$：
- $n$ 为**偶数**：$f^{(n)}(x_0)<0$ 取**极大**，$>0$ 取**极小**；
- $n$ 为**奇数**：不是极值点，但 $(x_0,f(x_0))$ 是**拐点**。
**拐点第二充分条件**：$f''(x_0)=0$ 且 $f'''(x_0)\ne0$ $\Rightarrow$ 拐点。**拐点第三充分条件**：前 $n-1$ 阶导为零（一阶无需为零）、$n$ 阶非零，$n$ 为奇数时是拐点。
统一记忆：**第一个不等于零的导数阶数 $k$——$k$ 偶为极值（看正负定极大极小），$k$ 奇为拐点**。`),
    F('gx23', 'derivative', '多项式函数的极值点与拐点计数',
      R`$f(x)=(x-a)^{n}g(x)$ 的极值拐点怎么一眼判定？`,
      R`设 $f(x)=(x-a)^{n}g(x)$，$n>1$，$g(a)\ne0$：
- $n$ 为**偶数**：$x=a$ 是**极值点**（两侧同号不变号→极值，符号由 $g(a)$ 定极大极小）；
- $n$ 为**奇数**：$(a,0)$ 是**拐点**（两侧变号）。
**计数公式**：$f(x)=\prod (x-a_i)^{n_i}$（各 $a_i$ 互异），记 $k_1$=单根（$n=1$）个数、$k_2$=偶数重根（$n\ge2$ 偶）个数、$k_3$=奇数重根（$n\ge3$ 奇）个数，则
$$\text{极值点个数}=k_1+2k_2+k_3-1,\qquad\text{拐点个数}=k_1+2k_2+3k_3-2$$
适用`),
    F('gx24', 'mvt', '费马定理与导数零点定理',
      R`费马定理说了什么？导数也有"零点定理"吗？`,
      R`**费马定理**：$f$ 在 $x_0$ 可导且取极值 $\Rightarrow f'(x_0)=0$（驻点）。由导数定义与保号性证明。
**导数零点定理**：$f$ 在 $[a,b]$ 可导，若 $f_{+}'(a)\cdot f_{-}'(b)<0$，则存在 $\xi\in(a,b)$ 使 $f'(\xi)=0$。
它是罗尔定理的"去掉端点值相等条件"版本——配合**达布定理**（导数有介值性）证明。
用途：证明 $f'$ 的零点存在而不必知道 $f$ 端点值。`),
    F('gx25', 'mvt', '罗尔原话与奇次方程实根',
      R`"若 $f^{(n)}$ 至多有 $k$ 个根，则 $f$ 至多有几个根"？`,
      R`**罗尔原话**：若 $f^{(n)}(x)$ 至多有 $k$ 个根，则 $f(x)=0$ 至多有 $k+n$ 个根。
原理：反证——若 $f$ 有 $k+1$ 个根，反复用罗尔定理 $n$ 次得 $f^{(n)}$ 至少 $k+1$ 个根，矛盾。
推论链：$f^{(n)}$ 无零点 $\Rightarrow f$ 至多 $n$ 个零点。
**实系数奇次方程至少有一个实根**：奇次项首尾异号 + 零点定理（连终值趋于异号无穷）。
用法：讨论方程根的个数题——先用罗尔原话框上界，再用零点定理/单调性证存在与唯一。`),
    F('gx26', 'mvt', '辅助函数构造口诀',
      R`见到什么结构就令什么辅助函数？`,
      R`**乘积求导公式逆用**（目标含 $f\cdot f'$、$f'\pm fg'$ 等）：
- 见 $f f'$ + 端点值 → 令 $F=f^{2}$；
- 见 $f'^{2}+f f''$ → 令 $F=f f'$；
- 见 $f'+f\,g'$ → 令 $F=f\,e^{g}$（积分因子）。
**商求导公式逆用**（目标含 $\dfrac{f'}{f}$ 型）：
- 见 $x f'-f$ → 令 $F=\dfrac{f}{x}$；
- 见 $f f''-(f')^{2}$ → 令 $F=\dfrac{f'}{f}$；
- 见 $f f''-(f')^{2}$ 且 $f>0$ → 也可令 $F=\ln f$。
口诀本质：**要证的式子 = 某个 $F'$ 的展开**。这些构造同样服务拉格朗日/柯西的证明。`),
    F('gx27', 'derivative', '复利与连续复利',
      R`一年计息 $n$ 次的本金翻滚，$n\to\infty$ 时余额是多少？`,
      R`复利公式：本金 $p$、每期利率 $r$、共 $n$ 期，余额 $p(1+r)^{n}$；一年计 $m$ 次利率 $r$、$t$ 年后余额
$$p\left(1+\frac{r}{m}\right)^{mt}\ \xrightarrow{m\to\infty}\ p\,e^{rt}$$
原理：第二重要极限 $\lim_{m\to\infty}\left(1+\frac{r}{m}\right)^{\frac{m}{r}}=e$。
连续复利 $pe^{rt}$ 可反推本金（贴现）：$p=Pe^{-rt}$。
考试形态：给"年利率 $r$ 连续复利"，求若干年后余额/现值——直接套 $e^{rt}$，别再用离散公式。`),
    F('gx28', 'derivative',
      R`经济函数的自变量约定`,
      R`需求、供给、成本、收益、利润函数的自变量各是什么？`,
      R`**自变量约定**（无特别说明时）：需求 $Q=Q(p)$、供给以**价格** $p$ 为自变量；成本 $C=C(q)$、收益 $R=R(q)$、利润 $L=L(q)$ 以**产量** $q$ 为自变量。
$$C(q)=C_0+C_1(q)\ (\text{固定成本}+\text{可变成本}),\qquad \bar C(q)=\frac{C(q)}{q},\qquad R(q)=p\,q,\qquad L(q)=R(q)-C(q)$$`),
    F('kn10', 'derivative',
      R`边际 = 导数`,
      R`经济中的「边际」指什么？`,
      R`**边际 = 导数**：边际成本 $C'$、边际收益 $R'$、边际利润 $L'$。
边际值近似「再生产一单位所增加的量」——$C'(q)\approx C(q+1)-C(q)$。`),
    F('kn11', 'derivative',
      R`利润最大化条件`,
      R`利润最大的一阶与二阶条件是什么？`,
      R`利润 $L(q)=R(q)-C(q)$。最大利润条件：
① 一阶：$R'(q)=C'(q)$（即 $L'=0$，边际收益 = 边际成本）；
② 二阶：$L''<0$（或 $R''<C''$）。`),
    F('kn12', 'derivative',
      R`弹性与需求价格弹性`,
      R`弹性的定义？需求价格弹性为何加负号？`,
      R`弹性定义：$\eta=\dfrac{x}{y}\,y'$（相对变化率之比）。
需求价格弹性加负号：$\eta=-\dfrac{p}{Q}Q'$（因 $Q'<0$，加负号使 $\eta>0$ 便于比较）。
$|\eta|>1$ 时降价可增收（需求富有弹性）。`),
    // ==================== 高等数学补充 · 积分学的概念、计算与应用 ====================
    F('gx29', 'integral', '原函数存在定理',
      R`什么函数一定有原函数？什么函数一定没有？`,
      R`① **连续函数必有原函数**（变上限积分 $\int_a^x f(t)\,dt$ 就是其一）；
② 含**第一类间断点**（可去/跳跃）或**无穷间断点**的函数，在包含该间断点的区间内**必无原函数**（反证：导数有介值性——达布定理）；
③ 含**振荡间断点**的函数**可能有也可能没有**原函数（如 $f(x)=2x\sin\frac1x-\cos\frac1x$ 在 $x\ne0$，$x=0$ 处定义——有原函数 $x^{2}\sin\frac{1}{x}$）。
推论：**导函数无第一类间断点**；可导函数的导函数要么连续、要么只含振荡（第二类）间断点。`),
    F('gx30', 'integral', '定积分的可积性条件',
      R`哪些函数定积分一定存在？必要条件是什么？`,
      R`**充分条件**（任一成立即可积）：
① 闭区间上**连续**；
② 闭区间上**单调**；
③ **有界且只有有限个间断点**（不含无穷间断点）；
④ 有有限个第一类间断点。
**必要条件**：可积必**有界**（无界函数谈常义定积分无意义——那是反常积分）。
常义可积 = 区间有限 + 函数有界；与反常积分（区间无穷/函数无界）区分。`),
    F('gx31', 'integral', '变限积分与间断点',
      R`被积函数有跳跃间断点时，变限积分在该点可导吗？`,
      R`设 $f$ 在区间上**可积**，$F(x)=\int_a^x f(t)\,dt$：
① $f$ 可积 $\Rightarrow$ $F$ **连续**（不管 $f$ 是否连续）；
② $f$ 在 $x_0$ **连续** $\Rightarrow$ $F$ 在 $x_0$ **可导**且 $F'(x_0)=f(x_0)$；
③ $x_0$ 是 $f$ 的**跳跃间断点** $\Rightarrow$ $F$ 在 $x_0$ **不可导**，但 $F_{-}'(x_0)=f(x_0^{-})$、$F_{+}'(x_0)=f(x_0^{+})$（左右导数 = 左右极限）；
④ $x_0$ 是 $f$ 的**可去间断点** $\Rightarrow$ $F$ 在 $x_0$ **可导**且 $F'(x_0)=\lim_{x\to x_0}f(x)\ne f(x_0)$（若 $f(x_0)$ 有定义）。
口诀：**变限积分是"要求更宽松的特殊原函数"——可积即可用，连续才可导**。`),
    F('gx32', 'integral', '反常积分奇偶性结论：偶函数减半、奇函数为零（须半区间收敛）',
      R`无穷区间上奇偶函数的反常积分有什么结论？`,
      R`设 $f$ 在 $(-\infty,+\infty)$ 上连续：
① $f$ 为**偶函数**：$\int_{0}^{+\infty}f\,dx$ **收敛** $\Rightarrow$ $\int_{-\infty}^{+\infty}f\,dx=2\int_{0}^{+\infty}f\,dx$；
② $f$ 为**奇函数**：$\int_{0}^{+\infty}f\,dx$ **收敛** $\Rightarrow$ $\int_{-\infty}^{+\infty}f\,dx=0$。
注意：==**前提是半区间积分收敛**==——否则两侧都发散时不能凑 $0$。反例：$\int_{-\infty}^{+\infty}x\,dx$ 奇函数但发散，不能说等于 $0$。
变限积分版本：连续奇函数的**全体原函数都是偶函数**；连续偶函数的原函数中只有 $\int_0^x f$ 是奇函数。`),
    F('gx33', 'integral', '含 $\ln x$ 的 $p$ 积分判敛',
      R`$\displaystyle\int_{0}^{1}\frac{\ln x}{x^{p}}dx$ 与 $\displaystyle\int_{1}^{+\infty}\frac{\ln x}{x^{p}}dx$ 的敛散性？`,
      R`**四个基准（与普通 $p$ 积分对照记）：** 
$$\int_{0}^{1}\frac{\ln x}{x^{p}}dx\colon\ \text{收敛}\iff 0\le p<1;\qquad\int_{1}^{+\infty}\frac{\ln x}{x^{p}}dx\colon\ \text{收敛}\iff p>1$$
即 **$\ln x$ 因子不改变临界指数**，只影响收敛速度（$\ln x$ 在 $0$ 处是低阶无穷小、在 $\infty$ 处是低阶无穷大，被 $x^{\pm\varepsilon}$ 吸收）。
推广：与 $x^{\pm\varepsilon}$ 速度相当的因子均可忽略——判敛只看**主部阶数**。普通 $p$ 积分：$\int_0^1\frac{dx}{x^p}$ 收敛 $\iff p<1$；$\int_1^{+\infty}\frac{dx}{x^p}$ 收敛 $\iff p>1$。`),
    F('gx34', 'integral', '有理函数的积分：部分分式',
      R`$\dfrac{P_n(x)}{Q_m(x)}$ 型积分的标准流程？`,
      R`**假分式先除**化为"多项式 + 真分式"；真分式分母因式分解后拆**部分分式**：
- 单因式 $(ax+b)$ $\to$ 一项 $\dfrac{A}{ax+b}$；
- $k$ 重因式 $(ax+b)^{k}$ $\to$ $k$ 项 $\dfrac{A_1}{ax+b}+\cdots+\dfrac{A_k}{(ax+b)^{k}}$；
- 单二次因式 $(px^2+qx+r)$ $\to$ 一项 $\dfrac{Ax+B}{px^2+qx+r}$；
- $k$ 重二次因式 $\to$ $k$ 项 $\dfrac{A_jx+B_j}{(px^2+qx+r)^{j}}$。
系数用**待定系数法**（通分比较）或**赋值法**（代特殊 $x$ 值）。
三角有理式 $R(\sin x,\cos x)$：万能代换 $t=\tan\frac{x}{2}$（$\sin x=\frac{2t}{1+t^2},\cos x=\frac{1-t^2}{1+t^2}$）化为有理函数；凑微分捷径：关于 $\sin$ 奇→令 $t=\cos x$，关于 $\cos$ 奇→令 $t=\sin x$，关于两者都奇偶不变→令 $t=\tan x$。`),
    F('gx35', 'integral', '分部积分的 $u,v$ 选取与表格法',
      R`"反对幂指三"是什么？多项式乘指数怎么快速积？`,
      R`**$u,v$ 选取口诀：反、对、幂、指、三**（越靠前越适合作 $u$，越靠后越适合作 $v$）：
- 多项式 × 指数/三角：多项式作 $u$（求导降次）；
- 多项式 × 对数/反三角：对数/反三角作 $u$；
- 指数 × 三角：任取，**两次分部后解方程**（循环回原积分移项）。
**表格法**（分部积分推广公式）：$u$ 列反复求导至零，$v$ 列反复积分，斜对角相乘带正负号相加：
$$\int uv^{(n+1)}=uv^{(n)}-u'v^{(n-1)}+u''v^{(n-2)}-\cdots$$
适用于"多项式 × 可无限积分函数"。`),
    F('gx36', 'integral', '区间再现公式',
      R`$\displaystyle\int_a^b f(x)\,dx=\int_a^b f(a+b-x)\,dx$ 怎么用？`,
      R`**区间再现**：令 $x=a+b-t$，积分区间不变（端点互换）、$dx=-dt$，得
$$\int_a^b f(x)\,dx=\int_a^b f(a+b-x)\,dx$$
**用途**：当 $f(x)$ 难积而 $f(x)+f(a+b-x)$ 简单时，
$$\int_a^b f(x)\,dx=\frac12\int_a^b\left[f(x)+f(a+b-x)\right]dx$$
经典：$\int_0^{\pi}\dfrac{x\sin x}{1+\cos^{2}x}\,dx$（$x$ 与 $\pi-x$ 互换后相加消 $x$）。
配套结论：连续周期函数在**任意一个周期长度区间**上的积分相等（与起点无关）；对称区间奇偶性结论（奇函数为 $0$、偶函数加倍）。`),
    F('gx37', 'integral', '$\\Gamma$ 函数',
      R`$\Gamma(\alpha)=\displaystyle\int_0^{+\infty}x^{\alpha-1}e^{-x}dx$ 的常用性质？`,
      R`**定义**：$\Gamma(\alpha)=\int_0^{+\infty}x^{\alpha-1}e^{-x}\,dx$（$\alpha>0$ 收敛），换元 $x=t^{2}$ 得
$$\Gamma(\alpha)=2\int_0^{+\infty}t^{2\alpha-1}e^{-t^{2}}\,dt$$
**递推**：$\Gamma(\alpha+1)=\alpha\,\Gamma(\alpha)$；**常用值**：
$$\Gamma(1)=1,\quad \Gamma\left(\frac12\right)=\sqrt{\pi},\quad \Gamma(n+1)=n!,\quad \Gamma\left(\frac32\right)=\frac{\sqrt{\pi}}{2},\quad \Gamma\left(\frac52\right)=\frac34\sqrt{\pi}$$
`),
    F('gx38', 'integral',
      R`积分不等式的证明套路`,
      R`证明积分不等式（含 $\int$ 的不等式）有哪几条路线？`,
      R`① **变限变量化**：把上限换成 $x$ 构造 $F(x)=\int_a^x[f-g]$，由 $F'$ 符号与 $F(a)=0$ 判号——条件含「连续」时首选；
② **拉格朗日中值定理**：条件含「一阶可导 + 端点值简单」；
③ **泰勒公式**：条件含「二阶可导 + 某点函数值/导数值已知」；
④ **积分法**：对已知微分不等式两边积分；
⑤ **牛顿-莱布尼茨**：$f(x)-f(a)=\int_a^x f'$ 后放缩。`),
    F('kn69', 'integral',
      R`推广的积分中值定理`,
      R`积分中值定理中的 $\xi$ 能否取在开区间内？`,
      R`设 $f$ 在 $[a,b]$ **连续**，则存在 $\xi\in(a,b)$ 使$$\int_a^b f=f(\xi)(b-a)$$
——比闭区间结论更强，证明常用（造辅助函数用罗尔）。`),
    F('gx39', 'integral', '平面曲线绕任意直线旋转的体积',
      R`曲线绕斜线（如 $y=x$）旋转的体积怎么算？`,
      R`曲线 $y=f(x)$（$x\in[a,b]$）绕直线 $Ax+By+C=0$ 旋转，条件：过直线上任一点的垂线与曲线至多一个交点。
$$V=\frac{\pi}{\left(A^{2}+B^{2}\right)^{\frac32}}\int_a^b\left[Ax+Bf(x)+C\right]^{2}\left|Af'(x)-B\right|dx$$
原理：微元弧段上的点到直线距离 $d(x)=\dfrac{|Ax+Bf(x)+C|}{\sqrt{A^{2}+B^{2}}}$，体积微元 $\pi d^{2}\,ds$，弧长微元 $ds=\sqrt{1+f'^{2}}\,dx$ 化简即得。
常用特例：绕 $y=x$ 旋转（$A=1,B=-1,C=0$）。基础特例：绕 $x$ 轴 $\pi\int y^2 dx$、绕 $y$ 轴柱壳 $2\pi\int x|y|dx$。`),
    // ==================== 高等数学补充 · 多元微分、二重积分、微分方程与级数 ====================
    F('gx40', 'multi', '偏导数连续的判别步骤',
      R`怎么验证 $f_{x},f_{y}$ 在某点是否连续？`,
      R`**四步**：① 用**定义**求出该点的偏导数值 $f_x(x_0,y_0),f_y(x_0,y_0)$；
② 用**公式**（求导法则）求出该点邻域内的偏导函数；
③ 求 $\lim_{(x,y)\to(x_0,y_0)}f_x(x,y)$ 与 $\lim f_y(x,y)$；
④ 比较极限与①的值——**相等即连续**。
背景：**偏导连续 $\Rightarrow$ 可微**，但偏导存在推不出可微；可微推不出偏导连续。
配套链：偏导连续 $\Rightarrow$ 可微 $\Rightarrow$ 连续且偏导存在；可微判定式 $\lim\limits_{\rho\to0}\dfrac{\Delta z-(f_x\Delta x+f_y\Delta y)}{\rho}=0$。`),
    F('gx41', 'multi', '二元函数的拉格朗日定理',
      R`$f_x=f_y=0$ 处处成立能推出 $f$ 是常数吗？`,
      R`**二元拉格朗日定理**：设 $f$ 在**区域** $D$ 内 $f_x=f_y=0$，且 $D$ 具有性质"**对区域内任意两点，其水平线段与竖直线段仍在 $D$ 内**"（先水平后竖直可连通行走），则 $f$ 在 $D$ 内恒为常数。
反例警示：仅 $f_x=0$ 只能说 $f$ **与 $x$ 无关**（$f$ 只是 $y$ 的函数 $\varphi(y)$）——但不能写 $f=\varphi(y)$ 就当常数；若 $D$ 不是"矩形状"区域（如圆环），$f_x=0$ 也推不出与 $x$ 无关的简单结论。
本质：把一元"导数为零则常数"定理沿水平/竖直两个方向分别应用。`),
    F('gx42', 'multi', '最远最近点的垂线原理',
      R`曲线外一点到曲线的最远/最近点处有什么几何性质？`,
      R`**垂线原理**：$Q$ 是光滑闭曲线外一点，$P_1,P_2$ 是曲线上距 $Q$ **最远/最近**的点，则
$$P_1Q\perp\text{曲线在}\ P_1\ \text{处的切线},\qquad P_2Q\perp\text{曲线在}\ P_2\ \text{处的切线}$$
两条光滑闭曲线之间的最远/最近点连线是**公垂线**（同时垂直于两侧切线）。
原理：距离平方函数 $d^{2}(P)=(x-x_Q)^{2}+(y-y_Q)^{2}$ 在极值点沿曲线方向的方向导数为零。
应用：条件极值几何题——先把"最值点"翻译成"切线垂直"条件再列方程。`),
    F('gx43', 'doubleint',
      R`二重积分的面积意义与线性性`,
      R`$\iint_D 1\,d\sigma$ 等于什么？二重积分有线性性吗？`,
      R`① $\iint_D 1\,d\sigma=$ **区域 $D$ 的面积**；
② **线性性**与**区域可加性**（$D$ 分割成两块则积分相加）；
③ 可积必有界；有界闭区域上连续函数二重积分必存在。`),
    F('kn52', 'doubleint',
      R`二重积分的保号性与估值`,
      R`二重积分的保号性与估值定理？`,
      R`**保号性**：$f\le g$ 则 $\iint f\le\iint g$（连续且不恒等时**严格**小于）。
**估值定理**：$S_D\cdot m\le\iint_D f\,d\sigma\le S_D\cdot M$（$m,M$ 为 $f$ 在 $D$ 上的最小最大值）。`),
    F('kn53', 'doubleint',
      R`二重积分的中值定理`,
      R`二重积分中值定理的条件与结论？`,
      R`$f$ 在有界闭区域**连续** ⇒ 存在 $(\xi,\eta)\in D$ 使$$\iint_D f\,d\sigma=f(\xi,\eta)\cdot S_D$$`),
    F('gx44', 'doubleint', '二重积分的换元法（雅可比）',
      R`二重积分换元 $x=x(u,v),y=y(u,v)$ 后被积式怎么变？`,
      R`$$\iint_D f(x,y)\,dx\,dy=\iint_{D'}f\bigl(x(u,v),y(u,v)\bigr)\left|\frac{\partial(x,y)}{\partial(u,v)}\right|du\,dv$$
其中**雅可比行列式** $J=\begin{vmatrix}x_u & x_v\\ y_u & y_v\end{vmatrix}$。
极坐标是特例：$x=r\cos\theta,y=r\sin\theta$，$|J|=r$——故 $dx\,dy=r\,dr\,d\theta$。
与概率论二维随机变量变换的密度公式同源（$|J|$ 的倒数关系）。
做题口诀：**换区域、换函数、换微元**——三处一个都不能漏。`),
    F('gx45', 'ode',
      R`微分方程的阶与线性性`,
      R`微分方程的「阶」「线性」各指什么？`,
      R`① **阶**：方程中未知函数**最高阶导数**的阶数；
② **线性**：未知函数及其各阶导数都是一次的（系数可为 $x$ 的函数）；系数全为常数称**常系数**。`),
    F('kn13', 'ode',
      R`齐次与非齐次微分方程`,
      R`微分方程的「齐次」指什么？`,
      R`线性方程右端为零称**齐次**，否则**非齐次**。
「齐次」在线性方程中指右端 =0（与「齐次方程 $dy/dx=f(y/x)$」是不同概念，勿混）。`),
    F('kn14', 'ode',
      R`微分方程的通解与特解`,
      R`什么是通解？什么是特解？`,
      R`**通解**：所含**独立任意常数的个数 = 方程的阶数**的解。
**特解**：由**初始条件**（函数值与各阶导数值）确定常数后的解。`),
    F('gx46', 'ode', '换元后可分离的方程',
      R`$y'=f(ax+by+c)$ 型方程怎么解？`,
      R`令 $u=ax+by+c$（$a,b$ 不全为零），则 $u'=a+by'$，即 $y'=\dfrac{u'-a}{b}$，代入原方程：
$$\frac{u'-a}{b}=f(u)\ \Rightarrow\ u'=a+b f(u)$$
成为**可分离变量**方程，分离积分即解，最后回代 $u=ax+by+c$。
同族：**齐次方程** $y'=f\left(\dfrac{y}{x}\right)$ 令 $u=\dfrac{y}{x}$，则 $y'=u+xu'$，代入得 $xu'+u=f(u)$，分离积分。
识别信号：导数右端是"整体 $ax+by+c$"或"$y/x$"的函数——一律换元化可分离。`),
    F('gx47', 'ode', '$n$ 阶常系数齐次方程的特解写法',
      R`特征根是 $k$ 重根时，通解里要写几项？`,
      R`**按特征根类型写通解项：** 
① **单实根** $r$：一项 $Ce^{rx}$；
② **$k$ 重实根** $r$：$k$ 项 $(C_1+C_2x+\cdots+C_kx^{k-1})e^{rx}$；
③ **单复根** $\alpha\pm\beta i$：两项 $e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x)$；
④ **$k$ 重复根**：$2k$ 项 $e^{\alpha x}\left[(C_1+C_3x+\cdots)\cos\beta x+(C_2+C_4x+\cdots)\sin\beta x\right]$。
原则：**每个根贡献"重数"个独立解**，总项数 = 阶数。二阶情形是它的特例（$\Delta>0$ 两单实根；$\Delta=0$ 二重根 $(C_1+C_2x)e^{rx}$；$\Delta<0$ 共轭复根）。`),
    F('gx48', 'ode', '欧拉方程（拓展）',
      R`$x^{2}y''+pxy'+qy=f(x)$ 型方程怎么解？`,
      R`**欧拉方程**：各阶导数前系数是 $x$ 的同次幂。解法（$x>0$）：
① 令 $x=e^{t}$（即 $t=\ln x$），则 $\dfrac{dy}{dx}=\dfrac{1}{x}\dfrac{dy}{dt}$，$x^{2}\dfrac{d^{2}y}{dx^{2}}=\dfrac{d^{2}y}{dt^{2}}-\dfrac{dy}{dt}$；
② 方程化为**常系数线性方程**：
$$\frac{d^{2}y}{dt^{2}}+(p-1)\frac{dy}{dt}+qy=f(e^{t})$$
③ 按常系数方程求解后，回代 $t=\ln x$。
$x<0$ 时令 $x=-e^{t}$（$t=\ln(-x)$）同法。属数三大纲外拓展（数一内容），但解法是"变系数→常系数"思想的代表。`),
    F('gx49', 'series', '正项级数的收敛原则与积分判别法',
      R`部分和有上界说明什么？积分判别法怎么用？`,
      R`**收敛原则**：正项级数 $\sum u_n$ 收敛 $\iff$ 部分**和数列有上界**（部分和单调增，单调有界必收敛）——正项级数一切判别法的总根源。
**积分判别法**：$f$ 在 $[1,+\infty)$ 上**单调减少、非负、连续**，且 $f(n)=u_n$，则
$$\sum_{n=1}^{\infty}u_n\ \text{与}\ \int_1^{+\infty}f(x)\,dx\ \text{敛散性相同}$$
典型：$\sum\frac{1}{n\ln n}$（令 $f=\frac{1}{x\ln x}$，积分发散 → 级数发散）——比值/根值失效（极限为 1）时的补充武器。`),
    F('gx50', 'series', '正项级数收敛 ⇒ 平方与任意子列级数都收敛',
      R`$\sum a_n$ 收敛，$\sum a_n^{2}$、$\sum a_{2n}$ 也收敛吗？`,
      R`设 $\sum a_n$ 为**正项**（或至少非负）级数且收敛，则
$$\sum a_n^{2},\quad \sum a_n^{3},\quad \sum a_{2n},\quad \sum a_{2n+1}\ \text{都收敛}$$
理由：$n$ 充分大时 $a_n<1\Rightarrow a_n^{2}\le a_n$（比较判别）；$\sum a_{2n}$ 的部分和不超过原级数隔项和（收敛正项级数任意"抽子列"求和仍收敛）。
反向不真：$\sum a_n^2$ 收敛推不出 $\sum a_n$ 收敛（$\sum\frac{1}{n^2}$ vs $\sum\frac1n$）。
**任意项级数无此结论**——如 $\sum\frac{(-1)^n}{\sqrt n}$ 条件收敛但 $\sum\frac{1}{n}$ 发散。`),
    F('gx51', 'series', '绝对收敛时正负项子级数都收敛；条件收敛时都发散',
      R`绝对收敛与条件收敛的级数，正项子列、负项子列各如何？`,
      R`把级数按符号拆成**正项子级数** $\sum p_n$ 与**负项子级数** $\sum q_n$（$u_n=p_n-q_n$）：
- **绝对收敛** $\Rightarrow$ $\sum p_n$ 与 $\sum q_n$ **都收敛**；
- **条件收敛** $\Rightarrow$ $\sum p_n$ 与 $\sum q_n$ **都发散**（都趋于 $+\infty$）。
配套运算规则：绝对 + 绝对 = 绝对；绝对 + 条件 = 条件；条件 + 条件 = 不定（可能绝对也可能条件）。
**判别死区**：$\sum|u_n|$ 发散不能断定原级数发散——**除非**发散是由**比值/根值判别法**得出（此时 $|u_n|\not\to0$，原级数必发散）。
交错 $p$ 级数 $\sum\frac{(-1)^{n-1}}{n^{p}}$：$p>1$ 绝对收敛，$0<p\le1$ 条件收敛。`),
    F('gx52', 'series',
      R`幂级数的和差运算`,
      R`两个幂级数相加减，收敛半径怎么定？`,
      R`设 $\sum a_nx^n$、$\sum b_nx^n$ 的收敛半径为 $R_1,R_2$，则和/差的收敛半径 $R=\min(R_1,R_2)$。
若 $R_1=R_2$，和级数收敛半径 $\ge R_1$（系数相消可能变大）。
常数因子可提出；乘以 $(x-x_0)^{k}$、平移不改变收敛半径。`),
    F('kn59', 'series',
      R`幂级数的柯西乘积`,
      R`两个幂级数相乘，系数与收敛半径怎么写？`,
      R`$$\left(\sum a_nx^n\right)\left(\sum b_nx^n\right)=\sum_{n=0}^{\infty}\left(\sum_{k=0}^{n}a_k b_{n-k}\right)x^{n}$$
收敛半径 $=\min(R_1,R_2)$——记法：**对角线划线取和**。`),
    F('kn60', 'series',
      R`幂级数和差的收敛半径`,
      R`两个幂级数相加减，收敛半径怎么变？`,
      R`设收敛半径为 $R_1,R_2$：
① **和/差**：$R=\min(R_1,R_2)$；若 $R_1=R_2$ 则和级数收敛半径 $\ge R_1$（系数相消可能变大）；
② 常数因子可提出；乘以 $(x-x_0)^{k}$ 因式、平移**不改变**收敛半径。`),
    F('gx53', 'series', '幂级数下标的恒等变形',
      R`$\sum_{n=k}^{\infty}a_nx^{n}$ 的下标怎么平移、通项怎么替换？`,
      R`求和函数时的三种变形（核心是**通项与下标必须同步**）：
① **一起变**：$\displaystyle\sum_{n=k}^{\infty}a_nx^{n}=\sum_{n=k+l}^{\infty}a_{n-l}x^{n-l}$（$l$ 可正可负可为零——令 $n\to n-l$）；
② **只变下标**（拆出头几项）：$\displaystyle\sum_{n=0}^{\infty}a_nx^{n}=a_0+a_1x+\cdots+a_{k-1}x^{k-1}+\sum_{n=k}^{\infty}a_nx^{n}$；
③ **只变通项**：$\displaystyle\sum_{n=k}^{\infty}a_nx^{n}=x^{l}\sum_{n=k}^{\infty}a_nx^{n-l}$。
用途：逐项求导/积分后对齐 $\sum a_nx^n$ 的标准形态，合并同类幂次——求和函数题的组装步骤。`),
    F('gx54', 'series', '和函数的连续性与端点定理',
      R`幂级数的和函数在收敛域上有什么性质？端点处逐项求导积分还成立吗？`,
      R`① 和函数 $S(x)$ 在**收敛域上连续**（其他函数项级数无此保证）；若在收敛区间**端点收敛**，则 $S$ 在该端点**单侧连续**；
② 逐项求导/逐项积分：收敛半径不变，**收敛域可能缩小（求导）/扩大（积分）**；
③ **端点处成立定理**：逐项求导/积分后的级数若在端点**收敛**，且被展开函数在该端点**单侧连续**，则等式在端点也成立——求和函数时"算完区间别忘了补端点"。
配合：先导后积用 $\int_0^x$（下限取使原函数为零的点，自动消常数项）。`),
    F('gx55', 'limit', '常用数列前 $n$ 项和公式',
      R`$\sum k$、$\sum k^{2}$、$\sum\frac{1}{k(k+1)}$ 的公式？`,
      R`$$\sum_{k=1}^{n}k=\frac{n(n+1)}{2}\qquad\sum_{k=1}^{n}k^{2}=\frac{n(n+1)(2n+1)}{6}\qquad\sum_{k=1}^{n}\frac{1}{k(k+1)}=\frac{n}{n+1}$$
用途：① 定积分定义求和（分子分母整理出 $\frac{1}{n}$ 结构）；
② 裂项求和 $\frac{1}{k(k+1)}=\frac1k-\frac1{k+1}$；
③ 数列放缩的中间量。`),
    F('gx56', 'derivative', '函数作图的一般步骤',
      R`完整作出 $y=f(x)$ 图像的流程？`,
      R`① **定义域**与对称性：先查奇偶性、周期性，用图像变换（平移/翻转）减少工作量；
② **一阶导数**：定单调区间与极值点（驻点 + 不可导点）；
③ **二阶导数**：定凹凸区间与拐点；
④ **渐近线**：先铅直（无定义点/分段点/区间端点），再水平（无穷处极限），最后斜渐近线；
⑤ 补特殊点（截距、端点值）后连线作图。
参数方程曲线：描点法或化为直角/极坐标方程。常用曲线（心形线、星形线、摆线）的图形与方程建议单独过一遍。`),
    F('gx57', 'ode', '追及问题的建模要点',
      R`自行车追及类微分方程的核心几何条件是什么？`,
      R`核心条件：**追及点到被追及点的连线方向 = 追及点的运动方向（切线方向）**。
$$\frac{dy}{dx}\ \text{由"连线斜率与速度方向的几何关系"列出}$$
建模套路：① 建立坐标系，写出两动点的坐标（含时间参数或直接消去）；
② "连线即切线"给出 $\dfrac{dy}{dx}$ 的表达式；
③ 结合速度大小关系（路程守恒）消参数；
④ 得到可解的一阶方程（可分离/齐次/线性）。
与「变化率建模」的应用卡同族——几何应用（切线、法线、正比于）是微分方程应用题的三大来源之一。`),
    // ==================== 高等数学补充 · 收尾批（取整/双曲/高阶导表/多元/级数概念） ====================
    F('gx58', 'limit',
      R`取整函数的定义与不等式`,
      R`$[x]$ 表示什么？$[x]$ 与 $x$ 的不等式？`,
      R`$[x]$ 表示不超过 $x$ 的最大整数：
$$x-1<[x]\le x$$
夹逼求含 $[x]$ 的极限时常用此不等式。`),
    F('kn15', 'limit',
      R`取整函数的平移与小数部分`,
      R`$[x+n]$ 与 $[x]$ 什么关系？小数部分怎么定义？`,
      R`① $[x+n]=[x]+n$（$n$ 为整数）；
② $x-[x]=\{x\}\in[0,1)$ 为小数部分；
③ $Y=i+1\iff i\le X<i+1$（$i$ 整数），即 $Y=[X]+1$，常用于离散化计数。`),
    F('kn16', 'limit',
      R`取整函数的单侧极限`,
      R`$\lim_{x\to0}[x]$ 存在吗？`,
      R`单侧极限：$\lim\limits_{x\to0^{+}}[x]=0$，$\lim\limits_{x\to0^{-}}[x]=-1$（跳跃间断）。
$[x]$ 在整数点跳跃；求含 $[x]$ 的极限常用夹逼 $x-1<[x]\le x$。`),
    F('gx59', 'limit',
      R`双曲函数`,
      R`双曲正弦、双曲余弦的定义与性质？`,
      R`$$\sinh x=\frac{e^{x}-e^{-x}}{2}\ (\text{奇}),\qquad \cosh x=\frac{e^{x}+e^{-x}}{2}\ (\text{偶})$$
$$\cosh^{2}x-\sinh^{2}x=1$$
应用：$\sum_{n=0}^{\infty}\frac{x^{2n}}{(2n)!}=\cosh x$、$\sum_{n=0}^{\infty}\frac{x^{2n+1}}{(2n+1)!}=\sinh x$（2023 数三求和函数即此）。`),
    F('kn62', 'limit',
      R`双曲函数的导数与反函数`,
      R`双曲函数的导数？反双曲正弦？`,
      R`$(\sinh x)'=\cosh x$，$(\cosh x)'=\sinh x$。
反双曲正弦：$\operatorname{arcsinh}\,x=\ln\left(x+\sqrt{x^{2}+1}\right)$（奇函数）。`),
    F('gx60', 'drule',
      R`$\frac{1}{x+a}$ 的 $n$ 阶导数`,
      R`$\frac{1}{x+a}$ 的 $n$ 阶导数公式`,
      R`$$\left(\frac{1}{x+a}\right)^{(n)}=\frac{(-1)^{n}\,n!}{(x+a)^{n+1}}$$`),
    F('kn17', 'drule',
      R`$\ln(1+x)$ 的 $n$ 阶导数`,
      R`$\ln(1+x)$ 的 $n$ 阶导数公式`,
      R`$$\left(\ln(1+x)\right)^{(n)}=\frac{(-1)^{n-1}(n-1)!}{(1+x)^{n}}\quad(n\ge1)$$`),
    F('kn18', 'drule',
      R`$\frac{1}{1-x}$ 的 $n$ 阶导数`,
      R`$\frac{1}{1-x}$ 的 $n$ 阶导数公式`,
      R`$$\left(\frac{1}{1-x}\right)^{(n)}=\frac{n!}{(1-x)^{n+1}}$$`),
    F('kn19', 'drule',
      R`幂函数 $x^{m}$ 的 $n$ 阶导数`,
      R`$x^{m}$ 的 $n$ 阶导数公式`,
      R`$$\left(x^{m}\right)^{(n)}=\frac{m!}{(m-n)!}x^{m-n}\quad(n\le m)$$
$n>m$ 时为 $0$——多项式导 $n$ 次后为零。`),
    F('gx61', 'multi', '混合偏导数与求导次序无关',
      R`$f_{xy}$ 与 $f_{yx}$ 什么时候相等？`,
      R`**定理**：若 $f_{xy}$ 与 $f_{yx}$ 都在点 $(x_0,y_0)$（或区域）内**连续**，则二者相等——混合偏导与求导次序无关。
$$f_{xy}(x_0,y_0)=f_{yx}(x_0,y_0)\quad\Leftarrow\quad \text{两者在}\ (x_0,y_0)\ \text{连续}$$
无连续性保证时可能不等（经典反例 $f(x,y)=\frac{xy(x^{2}-y^{2})}{x^{2}+y^{2}}$ 在原点 $f_{xy}\ne f_{yx}$）。
用途：极值判别中 $B=f_{xy}=f_{yx}$（AC−B² 判别式的前提）；二阶混合偏导计算时可自由选择求导顺序（先易后难）。`),
    F('gx62', 'doubleint', '极坐标与直角坐标的选择原则',
      R`二重积分什么时候用极坐标？`,
      R`满足以下**任一条**优先极坐标，否则优先直角坐标：
① 被积函数含 $f\left(x^{2}+y^{2}\right)$、$f\left(\dfrac{y}{x}\right)$、$f\left(\dfrac{x}{y}\right)$ 等结构；
② 积分区域是**圆或圆的一部分**（环、扇、圆域）。
极坐标定限：一般先积 $r$ 后积 $\theta$（$r$ 的限是曲线解析式，$\theta$ 的限是边界两点与原点连线的角度）。
反过来，被积函数含 $\frac{y}{x}$ 或圆域——出现 $x^{2}+y^{2}$ 被积结构时，$r$ 能把根式与平方和"吸收"，这正是极坐标的威力所在。`),
    F('gx63', 'series', '函数项级数与幂级数的概念',
      R`什么是收敛点、收敛域？幂级数展开的系数怎么确定？`,
      R`**函数项级数** $\sum u_n(x)$：$x$ 取定值时变为常数项级数——使收敛的 $x$ 叫**收敛点**，发散的叫**发散点**，全部收敛点的集合称**收敛域**。
**幂级数**：$u_n(x)=a_n(x-x_0)^{n}$ 的特殊函数项级数（标准形 $\sum a_nx^{n}$）。
**展开唯一性**：若 $f$ 能在 $x_0$ 处展开为幂级数，则
$$a_n=\frac{f^{(n)}(x_0)}{n!}$$
与展开方式无关（直接法、间接法、待定系数法结果一致）——"比较系数法求高阶导数"的依据：$f^{(n)}(0)=n!\,a_n$。
注意幂级数与泰勒公式的对比：泰勒公式是有限项+余项，幂级数是无穷项+收敛域。`),
    F('gx64', 'limit', '等差数列与等比数列公式',
      R`等差、等比数列的通项与求和公式？`,
      R`**等差**：通项 $a_n=a_1+(n-1)d$；前 $n$ 项和 $S_n=\dfrac{n(a_1+a_n)}{2}=\dfrac{n[2a_1+(n-1)d]}{2}$。
**等比**：通项 $a_n=a_1q^{n-1}$（$q\ne0$）；前 $n$ 项和（$q\ne1$）
$$S_n=\frac{a_1(1-q^{n})}{1-q}$$
$|q|<1$ 时无穷等比和 $S=\dfrac{a_1}{1-q}$（级数 $\sum x^{n}$ 收敛域 $|x|<1$ 的原型）。
用途：定积分定义求和的分子整理、级数部分和、错位相减型极限。`),

    // ============ 线代六章对照补充（笔记 → 新卡） ============
    F('ln01', 'linalg', R`行列式的几何意义`,
      R`行列式的几何意义是什么？与线性相关有何关系？`,
      R`二阶行列式 $=$ 两向量张成的平行四边形面积；三阶 $=$ 平行六面体体积；$n$ 阶 $=$ $n$ 个 $n$ 维向量张成的平行多面体的**有向**体积。
$|A|\neq0\Leftrightarrow$ 体积非零 $\Leftrightarrow$ 各行（列）向量线性无关；$|A|=0\Leftrightarrow$ 至少降一维（体积为零）$\Leftrightarrow$ 线性相关。
行列式也是线性变换 $x\mapsto Ax$ 对体积的伸缩因子：变换后体积 $=|A|\times$ 原体积（$|A|<0$ 表示定向翻转）。
应用：理解 $|AB|=|A||B|$（体积伸缩相乘）、$|kA|=k^{n}|A|$（$n$ 维每棱都拉 $k$ 倍）。`),

    F('ln02', 'linalg', R`逆序数法定义 $n$ 阶行列式`,
      R`用排列与逆序数写出 $n$ 阶行列式的定义式`,
      R`排列：由 $1,\dots,n$ 组成的有序数组，共 $n!$ 个。逆序：前面的数大于后面的数构成一对逆序。逆序数 $\tau$ $=$ 逆序总对数；$\tau$ 为奇（偶）数时称奇（偶）排列。自然排序 $12\cdots n$ 的 $\tau=0$。
定义：$$|A|=\sum_{j_{1}\cdots j_{n}}(-1)^{\tau(j_{1}\cdots j_{n})}\,a_{1j_{1}}a_{2j_{2}}\cdots a_{nj_{n}}$$即对所有 $n$ 级排列求和，共 $n!$ 项；每项是取自不同行不同列的 $n$ 个元之积，符号由列下标排列的逆序数决定。一阶行列式规定为其元素本身。
用途：理论证明（如转置不变、变号性）；考试中直接按性质/展开算更常用。`),

    F('ln03', 'linalg', R`余子式与代数余子式`,
      R`写出余子式、代数余子式的定义及二者的换算`,
      R`**余子式 $M_{ij}$：** 去掉 $a_{ij}$ 所在行、列后剩下的 $n-1$ 阶行列式。
代数余子式 $A_{ij}=(-1)^{i+j}M_{ij}$。
换算：$M_{ij}=(-1)^{i+j}A_{ij}$（$i+j$ 为偶则同号，为奇则反号）。
展开定理：$|A|=\sum_{k}a_{ik}A_{ik}$；错位和为零 $\sum_{k}a_{ik}A_{jk}=0\ (i\ne j)$。
线性组合：$k_{1}A_{i1}+\cdots+k_{n}A_{in}$ 等于把 $A$ 的第 $i$ 行换成 $(k_{1},\dots,k_{n})$ 后的行列式（大 A 配小 a）；若 $k$ 的组合与另一行相同则值为零（k 把小 a 吃）。`),

    F('ln04', 'linalg',
      R`特殊行列式计算套路`,
      R`写出爪形 / X 型 / 类对称 / 递推等特殊行列式的处理套路`,
      R`总体思路：化为「基本型」（上/下三角、副对角、范德蒙、拉普拉斯）再套结论。
① 各行（列）和相等：其余列（行）都加到第一列（行），提公因式后化三角。
② 第一列大部分相同、各行差别不大：第一行的 $-1$ 倍加到其余行，化简后转基本型。
③ 爪形：用斜爪消竖爪（或相反），化为三角。
④ X 型 / 类对称型 / 三对角递推：套对应公式（见专卡）。
含参：解 $|A(x)|=0$ 得根。`),
    F('kn70', 'linalg',
      R`X 型行列式`,
      R`主对角全 $a$、副对角全 $b$ 的行列式值？`,
      R`主对角全 $a$、副对角全 $b$ 的 $2k$ 阶为 $(a^{2}-b^{2})^{k}$；
主副不同时为 $\prod_{i=1}^{k}(a_{i}a_{2k+1-i}-b_{i}b_{2k+1-i})$。`),
    F('kn71', 'linalg',
      R`类对称行列式`,
      R`主对角全 $a$，左下全 $c$，右上全 $b$ 的行列式值？`,
      R`$$b=c\text{ 时：}\ [a+(n-1)b](a-b)^{n-1}$$
$$b\ne c\text{ 时：}\ \dfrac{b(a-c)^{n}-c(a-b)^{n}}{b-c}$$`),
    F('kn72', 'linalg',
      R`三对角行列式的递推公式`,
      R`主对角 $k$、邻斜线 $b,c$ 的三对角行列式值？`,
      R`**记 $\delta=k^{2}-4bc$：** 
$$\delta=0:\ (n+1)(k/2)^{n}\qquad \delta\ne0:\ \dfrac{(k+\sqrt{\delta})^{n+1}-(k-\sqrt{\delta})^{n+1}}{2^{n+1}\sqrt{\delta}}$$`),

    F('ln05', 'linalg', R`矩阵方程解法`,
      R`如何解矩阵方程 $AX=B$、$XA=B$、$AXB=C$？`,
      R`原则：恒等变形化成三种标准型再求解（注意乘法不交换，**左乘/右乘不能混**）。
① $AX=B$：若 $A$ 可逆，则 $X=A^{-1}B$（左乘）。
② $XA=B$：$X=BA^{-1}$（右乘）。
③ $AXB=C$：$X=A^{-1}CB^{-1}$。
不可逆或含参数时：把 $X$ 的元素设为未知数，化为线性方程组求解；或用行变换直接处理增广形式。`),

    F('ln06', 'linalg',
      R`对称矩阵`,
      R`对称矩阵的定义与基本性质？`,
      R`**对称**：$A^{T}=A$（主对角上下对称）。
基本性质：特征值为实数；可正交对角化。`),
    F('kn20', 'linalg',
      R`反对称矩阵`,
      R`反对称矩阵的定义与分解？`,
      R`**反对称**：$A^{T}=-A$（主对角线必为 $0$）。
任意方阵可唯一分解：$A=\dfrac{A+A^{T}}{2}+\dfrac{A-A^{T}}{2}$（对称部分 + 反对称部分）。`),
    F('kn21', 'linalg',
      R`数量矩阵与对角矩阵`,
      R`数量矩阵有什么特殊性质？`,
      R`数量矩阵 $kE$ 与**任何同阶方阵可交换**：$(kE)A=A(kE)$。
对角矩阵：乘法、幂、逆（对角元非零时）仍为对角，对应运算到对角元上。`),
    F('kn22', 'linalg',
      R`三角矩阵的运算性质`,
      R`上（下）三角矩阵的积、逆、行列式？`,
      R`上（下）三角矩阵之**积、逆仍为同型三角**；行列式 = **对角元之积**。`),
    F('kn23', 'linalg',
      R`$A^{T}A$ 与 $A+A^{T}$ 必对称；$A+B$ 对称 ⇔ $AB=BA$`,
      R`对称矩阵还有哪些常用结论？`,
      R`① $A^{T}A$、$AA^{T}$、$A+A^{T}$ 必对称；
② $A,B$ 对称时，$A+B$ 为对称 ⇔ $AB=BA$（可交换）；
③ 对称矩阵的特征值为**实数**，特征向量可取实向量。`),

    F('ln07', 'linalg', R`向量内积·正交·标准正交基`,
      R`写出向量的内积、模、正交、单位化与标准正交基的定义`,
      R`**内积（点积）：** $(\alpha,\beta)=\alpha^{T}\beta=\sum a_{i}b_{i}$；夹角 $\cos\theta=\dfrac{(\alpha,\beta)}{\|\alpha\|\cdot\|\beta\|}$（余弦相似度，描述相关程度）。
模：$\|\alpha\|=\sqrt{(\alpha,\alpha)}$；$\|\alpha\|=1$ 为单位向量；单位化 $\alpha^{0}=\dfrac{\alpha}{\|\alpha\|}$。
正交：$(\alpha,\beta)=0$（二维/三维即垂直）。含零向量的组必相关，谈正交时常默认非零。
标准正交向量组（规范正交基）：两两正交且每个向量模为 $1$，即 $\alpha_{i}^{T}\alpha_{j}=\delta_{ij}$。
Gram 矩阵 $A^{T}A$：刻画向量间两两内积；列标准正交时 $A^{T}A=E$（即 $A$ 为正交矩阵）。
由普通基造标准正交基：施密特正交化 $\to$ 单位化（见「施密特正交化」）。`),

    F('ln08', 'linalg',
      R`线性相关与线性表示`,
      R`向量组线性相关与线性表示的基本等价关系？`,
      R`**相关 ⇔ 至少一个向量可由其余向量线性表示（无关则任一向量都不能）。**`),
    F('kn24', 'linalg',
      R`添向量后相关则表示唯一`,
      R`无关组添一向量后变相关，所添向量如何表示？`,
      R`无关组添一向量后相关 ⇒ 所添向量可由原组表示，且表示法**唯一**。`),
    F('kn25', 'linalg',
      R`以少表多则多的相关`,
      R`向量组个数与线性表示的关系？`,
      R`若 $B$ 可由 $A$ 表示且 $|B|>|A|$（个数），则 $B$ 相关。
等价：若 $B$ 可由 $A$ 表示且 $B$ 无关，则 $|B|\le|A|$。`),
    F('kn26', 'linalg',
      R`向量个数与维数的秩判据`,
      R`$m$ 个 $n$ 维向量何时相关？`,
      R`$m$ 个 $n$ 维向量相关 ⇔ 齐次方程组有非零解 ⇔ 秩 $<m$。
推论：$m>n$ 必相关；$m=n$ 看行列式；无关 ⇔ 只有零解 ⇔ 秩 $=m$。`),
    F('kn27', 'linalg',
      R`线性表示的秩判据`,
      R`$\beta$ 能否由向量组表示，怎么判？`,
      R`$\beta$ 可由向量组表示 ⇔ 非齐次方程组有解 ⇔ 秩 $=$ 添入 $\beta$ 后的秩；不可表示则秩变大。`),
    F('kn28', 'linalg',
      R`部分与整体的相关性`,
      R`部分相关与整体相关有何蕴含关系？`,
      R`**部分相关 ⇒ 整体相关**；**整体无关 ⇒ 任一部分无关**（逆向均不成立）。`),
    F('kn29', 'linalg',
      R`延长与缩短的相关性`,
      R`向量加长分量或缩短分量，相关性怎么变？`,
      R`原来**无关**，延长（各加相同个数分量）**必无关**；
原来**相关**，缩短（各去掉相同分量）**必相关**。`),

    F('ln09', 'linalg', R`特征向量与特征值的继承`,
      R`写出常用矩阵（多项式/逆/伴随/相似）的特征值与特征向量对应关系`,
      R`设 $A\xi=\lambda\xi$（$\xi\ne0$）：
$\bullet$ $f(A)$ 的特征值 $f(\lambda)$，特征向量仍为 $\xi$；
$\bullet$ $kA$ 的特征值 $k\lambda$，特征向量仍为 $\xi$；
$\bullet$ $A^{m}$ 的特征值 $\lambda^{m}$，特征向量仍为 $\xi$；
$\bullet$ $A^{-1}$ 的特征值 $\dfrac{1}{\lambda}$（$A$ 可逆），特征向量仍为 $\xi$；
$\bullet$ $A^{*}$ 的特征值 $\dfrac{|A|}{\lambda}$，特征向量仍为 $\xi$；
$\bullet$ 若 $B=P^{-1}AP$，则 $B$ 的特征值仍为 $\lambda$，特征向量为 $P^{-1}\xi$。
速算含义：求 $f(A)$、$A^{n}$、伴随的特征值时不必重解特征方程，直接改写 $\lambda$。`),

    F('ln10', 'linalg', R`二次型的定义与矩阵表示`,
      R`什么是二次型？如何写出它的矩阵表示 $f=x^{T}Ax$？`,
      R`定义：$n$ 元变量的二次齐次多项式$$f(x_{1},\dots,x_{n})=\sum_{i,j}a_{ij}x_{i}x_{j}\quad(\text{只含二次项})$$系数全为实数时称实二次型。
矩阵表示：$f(x)=x^{T}Ax$，其中 $A$ 必为**对称矩阵**（二次型的矩阵唯一指这个对称阵）。
写法：$x_{i}^{2}$ 的系数 $=a_{ii}$；交叉项 $2a_{ij}x_{i}x_{j}$ 的系数对半分给 $a_{ij}$ 与 $a_{ji}$（即 $a_{ij}=a_{ji}=\dfrac{\text{交叉项系数}}{2}$）。
线性变换 $x=Cy$（$C$ 可逆）把 $f$ 化为新二次型 $y^{T}(C^{T}AC)y$，对应矩阵合同。`),

    F('ln11', 'linalg', R`配方法化标准形`,
      R`用配方法把二次型化为标准形与规范形的步骤与要点`,
      R`步骤：反复把**某个变量的平方项及其所有相关交叉项**一次配成完全平方，再作可逆线性变换消元；每配完一次减少一个未配平方的变量，最终平方项个数 $\le$ 变量个数（保证变换可逆）。
例：$x_{1}^{2}+2x_{1}x_{2}+2x_{2}^{2}=(x_{1}+x_{2})^{2}+x_{2}^{2}$，令 $y_{1}=x_{1}+x_{2},\ y_{2}=x_{2}$。
标准形 $\to$ 规范形：再作伸缩，把平方项系数化为 $1,-1,0$。
要点：交叉项必须配进某一个完全平方，不能留下混合项；若某变量无平方项，可先用「平方差」交叉换元制造平方项。`),

    // ===== T215：按骨架推导补充的基础定义卡 =====
    F('lim18', 'limit', '数列极限的 ε-N 定义',
      R`用 ε-N 语言写出数列 $\{a_n\}$ 收敛于 $A$ 的定义，并说明收敛与有界的关系。`,
      R`**定义**：$\forall\varepsilon>0$，$\exists N\in\mathbb{N}$，当 $n>N$ 时，$|a_n-A|<\varepsilon$，则称 $\lim_{n\to\infty}a_n=A$。
**要点**：$\varepsilon$ 任意小、$N$ 只依赖 $\varepsilon$；改变前有限项不影响极限。
**性质**：收敛 $\Rightarrow$ 有界；有界不一定收敛（如 $(-1)^n$）。
**易混**：$\varepsilon$ 是任意给定的正数，不是某个固定的“很小”的数；例如对 $a_n=1/n$，证明中取 $N=\lfloor 1/\varepsilon\rfloor+1$ 即可。`),

    F('lim19', 'limit', '函数极限的定义与左、右极限',
      R`写出 $x\to x_0$ 时函数极限的 ε-δ 定义，并说明左、右极限与极限存在的关系。`,
      R`**定义**：$\forall\varepsilon>0$，$\exists\delta>0$，当 $0<|x-x_0|<\delta$ 时，$|f(x)-A|<\varepsilon$，则 $\lim_{x\to x_0}f(x)=A$。
**单侧**：左极限 $\lim_{x\to x_0^-}f(x)$；右极限 $\lim_{x\to x_0^+}f(x)$。
**充要条件**：$\lim_{x\to x_0}f(x)=A$ $\iff$ 左、右极限都存在且都等于 $A$。
**易混**：去心邻域不含 $x_0$ 本身；$x\to\infty$ 用 ε-X 语言。`),

    F('lim20', 'limit', '极限的四则运算法则',
      R`极限的四则运算法则成立的条件是什么？商的极限要注意什么？`,
      R`若 $\lim f=A$，$\lim g=B$（均存在），则
$$\lim(f\pm g)=A\pm B,\quad \lim(fg)=AB,\quad \lim\frac{f}{g}=\frac{A}{B}\ (B\ne0).$$
**条件**：参与运算的极限都存在；商的分母极限不为 $0$。
**推广**：有限个函数的情形；常数因子可提出。
**易混**：$\frac{0}{0}$、$\frac{\infty}{\infty}$ 不能直接用四则运算，需先变形或用洛必达。`),

    F('lim21', 'limit', '无穷小与无穷大的定义',
      R`什么是无穷小、无穷大？它们与极限、有界性是什么关系？`,
      R`**无穷小**：若 $\lim\alpha=0$，则 $\alpha$ 为无穷小。
**无穷大**：若 $\forall M>0$，存在时刻使 $|\beta|>M$，则 $\beta$ 为无穷大（记 $\lim\beta=\infty$，$\infty$ 不是数）。
**关系**：$\beta$ 为无穷大且 $\beta\ne0$ $\Rightarrow$ $1/\beta$ 为无穷小；$\alpha$ 为无穷小且 $\alpha\ne0$ $\Rightarrow$ $1/\alpha$ 为无穷大。
**性质**：有限个无穷小的和、积仍为无穷小；有界量乘无穷小为无穷小。
**易混**：无穷大不等于无界；无界不一定趋于无穷（如 $x\sin x$）。`),

    F('lim22', 'limit', '基本初等函数与初等函数',
      R`基本初等函数包括哪五类？初等函数如何构成？`,
      R`**五类**：幂函数 $x^\alpha$、指数函数 $a^x$（$a>0,a\ne1$）、对数函数 $\log_a x$、三角函数、反三角函数。
**初等函数**：由基本初等函数经有限次四则运算与复合，且能用一个解析式表示的函数。
**要点**：初等函数在其定义区间内连续；分段函数一般不是初等函数。
**易混**：$x^x$、$|x|$ 由基本初等函数复合而成，在定义区间内仍属初等函数。`),

    F('dr13', 'drule', '一元隐函数求导',
      R`方程 $F(x,y)=0$ 确定的隐函数 $y=y(x)$，如何求 $\frac{dy}{dx}$？`,
      R`**方法**：两边对 $x$ 求导，把 $y$ 看作 $x$ 的函数（用链式法则），再解出 $y'$。
$$F_x+F_y\,y'=0\quad\Longrightarrow\quad y'=-\frac{F_x}{F_y}\quad(F_y\ne0).$$
（$F_x,F_y$ 分别为 $F$ 对 $x,y$ 的偏导。）
**二阶**：对 $y'$ 再求导，注意 $y'$ 仍是 $x$ 的函数。
**易混**：$F_y=0$ 时不能直接除，需按隐函数定理讨论或另作处理。`),

    F('dr14', 'drule', '切线方程与法线方程',
      R`曲线 $y=f(x)$ 在点 $(x_0,f(x_0))$ 处的切线、法线方程分别是什么？`,
      R`**切线**：$y-f(x_0)=f'(x_0)(x-x_0)$。
**法线**：$y-f(x_0)=-\dfrac{1}{f'(x_0)}(x-x_0)$（$f'(x_0)\ne0$）；若 $f'(x_0)=0$，法线为 $x=x_0$。
**参数方程**：$x=\varphi(t),y=\psi(t)$，切线斜率 $\dfrac{\psi'(t_0)}{\varphi'(t_0)}$（$\varphi'(t_0)\ne0$）。
**易混**：导数不存在时切线可能是竖直线，不能套点斜式。`),

    F('int34', 'integral', '不定积分的定义与性质',
      R`什么是原函数与不定积分？不定积分有哪些基本性质？`,
      R`**原函数**：若 $F'(x)=f(x)$，则 $F$ 是 $f$ 的一个原函数。
**不定积分**：$\int f(x)\,dx=F(x)+C$（全体原函数，$C$ 为任意常数）。
**性质**：$\left(\int f\,dx\right)'=f$；$\int f'\,dx=f+C$；$\int(\alpha f+\beta g)\,dx=\alpha\int f\,dx+\beta\int g\,dx$。
**易混**：不定积分带任意常数 $C$；连续函数必有原函数，但原函数不一定能写成初等函数。`),

    F('int35', 'integral', '定积分的定义与几何意义',
      R`定积分 $\int_a^b f(x)\,dx$ 的定义（分割—近似—求和—取极限）与几何意义是什么？`,
      R`**定义**：分割 $[a,b]$，任取 $\xi_i\in[x_{i-1},x_i]$，作和 $\sum f(\xi_i)\Delta x_i$；当最大子区间长度 $\lambda\to0$ 时，若和趋于同一常数 $I$，则 $\int_a^b f(x)\,dx=I$。
**几何**：$f\ge0$ 时为曲边梯形面积；$f$ 变号时为代数面积（$x$ 轴上方为正、下方为负）。
**可积**：连续、单调、有界且只有有限个间断点的函数可积。
**易混**：定积分是一个数，与积分变量记号无关；不定积分是函数族。`),

    F('int36', 'integral', '定积分的线性性与区间可加性',
      R`定积分的线性性、区间可加性怎么叙述？上下限互换有什么符号变化？`,
      R`**线性**：$\int_a^b(\alpha f+\beta g)\,dx=\alpha\int_a^b f\,dx+\beta\int_a^b g\,dx$。
**区间可加**：$\int_a^b f\,dx=\int_a^c f\,dx+\int_c^b f\,dx$（各积分存在即可）。
**上下限**：$\int_a^b f\,dx=-\int_b^a f\,dx$；$\int_a^a f\,dx=0$。
**保序**：$f\le g$ $\Rightarrow$ $\int_a^b f\,dx\le\int_a^b g\,dx$。`),

    F('int37', 'integral', '反常积分的定义',
      R`反常积分有哪两类？收敛的定义是什么？`,
      R`**无穷区间**：$\int_a^{+\infty}f\,dx=\lim_{b\to+\infty}\int_a^b f\,dx$；$\int_{-\infty}^{+\infty}f\,dx$ 需拆成两个都收敛的积分。
**无界函数（瑕积分）**：若 $f$ 在 $b$ 附近无界，$\int_a^b f\,dx=\lim_{\varepsilon\to0^+}\int_a^{b-\varepsilon}f\,dx$。
**收敛**：上述极限存在且有限；否则发散。
**易混**：$\int_{-\infty}^{+\infty}$ 不能写成 $\lim_{R\to\infty}\int_{-R}^{R}$（那是柯西主值），必须两边分别收敛。`),

    F('multi06', 'multi', '偏导数的定义与几何意义',
      R`二元函数 $z=f(x,y)$ 的偏导数如何定义？几何意义是什么？`,
      R`**定义**：$f_x(x_0,y_0)=\lim_{\Delta x\to0}\dfrac{f(x_0+\Delta x,y_0)-f(x_0,y_0)}{\Delta x}$；$f_y$ 同理。
**几何**：$f_x$ 是曲面与平面 $y=y_0$ 的交线在 $x$ 方向的切线斜率；$f_y$ 类似。
**要点**：偏导存在只说明沿坐标轴方向的变化率存在，不保证连续，更不保证可微。
**易混**：偏导存在 $\not\Rightarrow$ 连续；可微 $\Rightarrow$ 偏导存在。`),

    F('dbi04', 'doubleint', '二重积分的定义与几何意义',
      R`二重积分 $\iint_D f(x,y)\,d\sigma$ 的定义与几何意义是什么？`,
      R`**定义**：分割区域 $D$ 为 $n$ 个小块 $\Delta\sigma_i$，任取 $(\xi_i,\eta_i)\in\Delta\sigma_i$，作和 $\sum f(\xi_i,\eta_i)\Delta\sigma_i$；当最大直径 $\lambda\to0$ 时，若和趋于同一常数 $I$，则 $\iint_D f\,d\sigma=I$。
**几何**：$f\ge0$ 时是以 $D$ 为底、曲面 $z=f$ 为顶的曲顶柱体体积；$f=1$ 时为 $D$ 的面积。
**可积**：有界闭区域上的连续函数必可积。
**易混**：二重积分是数；$d\sigma$ 是面积元素，极坐标下为 $r\,dr\,d\theta$。`),

    F('ser19', 'series', '常数项级数的定义与部分和',
      R`常数项级数收敛的定义是什么？部分和数列起什么作用？`,
      R`**定义**：$\sum_{n=1}^{\infty}u_n$ 的部分和 $S_n=u_1+\cdots+u_n$；若 $\{S_n\}$ 收敛于 $S$，则级数收敛，$S$ 为级数的和；否则发散。
**必要条件**：收敛 $\Rightarrow$ $u_n\to0$（逆不成立，调和级数）。
**性质**：收敛级数可线性组合；收敛级数加括号仍收敛（去括号可能改变）。
**易混**：$u_n\to0$ 只是必要条件，不能用来判定收敛。`),

    F('ser20', 'series', '幂级数的逐项积分',
      R`幂级数在收敛区间内可以逐项积分吗？积分后收敛半径如何变化？`,
      R`**定理**：幂级数 $\sum a_nx^n$ 在收敛区间 $(-R,R)$ 内可逐项积分：
$$\int_0^x\sum_{n=0}^{\infty}a_nt^n\,dt=\sum_{n=0}^{\infty}\frac{a_n}{n+1}x^{n+1}.$$
**收敛半径**：逐项积分后不变（端点需单独讨论）。
**用途**：由已知展开式求积分型函数的幂级数（如 $\ln(1+x)$、$\arctan x$）。
**易混**：逐项求导/积分后端点敛散性可能改变，收敛半径不变。`),

    F('la20', 'linalg', '矩阵的加法与数乘',
      R`矩阵的加法与数乘如何定义？有哪些运算律？`,
      R`**加法**：同型矩阵对应元素相加；$A+B=B+A$，$(A+B)+C=A+(B+C)$。
**数乘**：$kA$ 的每个元素乘 $k$；$k(A+B)=kA+kB$，$(k+l)A=kA+lA$，$k(lA)=(kl)A$。
**与乘法**：$A(B+C)=AB+AC$，$(A+B)C=AC+BC$；但一般 $AB\ne BA$。
**易混**：不同型矩阵不能相加；$|kA|=k^n|A|$，与数乘矩阵不是一回事。`),

    F('ea05', 'econapp', '成本、收益与利润函数',
      R`成本函数、收益函数、利润函数如何定义？边际与平均意义下分别是什么？`,
      R`**成本**：$C(x)=$ 固定成本 $+$ 可变成本；平均成本 $\bar C=C(x)/x$；边际成本 $MC=C'(x)$。
**收益**：$R(x)=p(x)x$；边际收益 $MR=R'(x)$。
**利润**：$L(x)=R(x)-C(x)$；利润最大必要条件 $L'(x)=0$，即 $MR=MC$。
**易混**：最大利润不是“单位利润最大”，要看边际；价格由需求函数 $p(x)$ 决定。`),

    F('ode08', 'ode', '差分方程的基本概念',
      R`什么是差分、差分方程？差分方程的阶与通解如何理解？`,
      R`**差分**：$\Delta y_t=y_{t+1}-y_t$；二阶差分 $\Delta^2y_t=\Delta(\Delta y_t)$。
**差分方程**：含 $y_t$、$\Delta y_t$ 或 $y_{t+1}$ 等未知序列的方程；阶数为最高下标与最低下标之差。
**通解**：含独立任意常数的解；初始条件确定特解。
**易混**：差分方程与微分方程结构相似，但自变量是离散整数 $t$。`),
    // ===== T216：数学三按骨架缺口补充 =====
    F('lim23', 'limit', '函数的概念与分段函数',
      R`函数的三要素是什么？分段函数与复合函数如何理解？`,
      R`**定义**：设 $D$ 为非空数集，若对每个 $x\in D$，按法则 $f$ 有唯一实数 $y$ 与之对应，则称 $y=f(x)$ 为定义在 $D$ 上的函数；$D$ 为定义域，$f(D)=\{f(x):x\in D\}$ 为值域。
**三要素**：定义域、对应法则、值域；前两者确定一个函数。
**分段函数**：在定义域的不同部分用不同解析式表示，仍是一个函数，定义域为各段定义域的并集。
**复合函数**：$y=f(u)$，$u=g(x)$，且 $g$ 的值域落在 $f$ 的定义域内，则 $y=f(g(x))$。
**易混**：两个函数相同要求定义域与对应法则都相同；分段函数不是“几个函数”。`),

    F('multi07', 'multi', '多元函数的概念与二元函数的连续性',
      R`二元函数的定义域、几何意义是什么？二元函数在一点连续如何定义？`,
      R`**定义**：设 $D\subset\mathbb{R}^{2}$，对每个 $(x,y)\in D$ 有唯一 $z=f(x,y)$ 对应；定义域是平面点集，图形是空间曲面 $z=f(x,y)$。
**连续**：$\lim_{(x,y)\to(x_0,y_0)}f(x,y)=f(x_0,y_0)$（有定义、极限存在、极限值等于函数值）。
**有界闭区域**：连续函数必有最大值、最小值（有界性与最值定理）。
**易混**：二元函数连续与偏导存在互不蕴含；偏导存在也不保证连续。`),

    F('dr15', 'drule', '高阶导数的定义',
      R`高阶导数的定义是什么？$f^{(n)}(x)$ 与低阶导数是什么关系？`,
      R`**定义**：$f''=(f')'$，$f^{(n)}=(f^{(n-1)})'$（$n\ge2$），即逐阶求导。
**存在性**：$f^{(n)}(x_0)$ 存在要求 $f^{(n-1)}$ 在 $x_0$ 的某邻域内可导。
**记法**：$y^{(n)}$、$\dfrac{d^{n}y}{dx^{n}}$；$n$ 阶导数在一点存在，只保证低阶导数在该点邻域存在，不保证高阶连续。
**易混**：$f^{(n)}$ 与 $(f(x))^{n}$ 不同；分段函数在分界点处要用定义逐阶讨论。`),

    F('la21', 'linalg', '矩阵的概念',
      R`矩阵的概念是什么？方阵、单位矩阵、零矩阵这些基本术语如何理解？`,
      R`**定义**：由 $m\times n$ 个数排成的 $m$ 行 $n$ 列数表称为 $m\times n$ 矩阵，记 $A=(a_{ij})$。
**基本术语**：行数、列数、元素；行数与列数相等时称为方阵；主对角线、单位矩阵 $E$、零矩阵 $O$。
**相等**：同型且对应元素相等。
**易混**：矩阵是数表，不是数；矩阵没有“值”，行列式才是一个数。`),
  ];

  // 元数据：[重要程度 1~5 星, 常考题型]
  const META = {

    gx01: [3, '概念·反函数'], gx02: [4, '概念·奇偶推论'], gx03: [4, '概念·有界判定'], gx04: [5, '概念·保号性'], gx05: [4, '概念·无穷小'], gx06: [3, '方法·求 f'], gx07: [3, '概念·连续运算'], gx08: [4, '方法·子列'], gx09: [4, '定理·海涅'], gx10: [4, '方法·抓大头'], gx11: [3, '方法·压缩映射'], gx12: [4, '方法·单调判定'],
    gx13: [5, '概念·左右导数'], gx14: [5, '概念·f 与绝对值'], gx15: [3, '概念·切线'], gx16: [3, '概念·高阶存在'], gx17: [3, '概念·可微判别'], gx18: [3, '公式·反函数二阶'], gx19: [4, '方法·对数求导'], gx20: [3, '概念·微分不变性'],
    gx21: [3, '概念·极值边界'], gx22: [4, '定理·n 阶判别'], gx23: [5, '结论·极值拐点计数'], gx24: [3, '定理·费马'], gx25: [4, '结论·罗尔原话'], gx26: [5, '方法·辅助函数口诀'], gx27: [4, '概念·连续复利'], gx28: [3, '概念·经济函数族'],
    gx29: [5, '定理·原函数存在'], gx30: [3, '概念·可积性'], gx31: [5, '结论·变限与间断'], gx32: [3, '结论·反常奇偶'], gx33: [3, '结论·ln p 积分'], gx34: [4, '方法·有理函数'], gx35: [4, '方法·反对幂指三'], gx36: [5, '方法·区间再现'], gx37: [3, '工具·Γ 函数'], gx38: [4, '方法·积分不等式'], gx39: [2, '公式·绕斜线旋转'],
    gx40: [3, '方法·偏导连续'], gx41: [3, '定理·二元拉格朗日'], gx42: [2, '结论·垂线原理'], gx43: [3, '概念·二重性质'], gx44: [2, '方法·二重换元'], gx45: [3, '概念·方程族'], gx46: [4, '方法·换元可分离'], gx47: [4, '结论·n 阶特解'], gx48: [2, '方法·欧拉方程'], gx49: [3, '方法·积分判别'], gx50: [4, '结论·衍生收敛'], gx51: [4, '结论·子级数'], gx52: [3, '结论·幂级数运算'], gx53: [4, '方法·下标平移'], gx54: [3, '结论·和函数端点'],
    gx55: [3, '公式·求和'], gx56: [2, '方法·作图'], gx57: [3, '方法·追及建模'],
    gx58: [3, '概念·取整函数'], gx59: [3, '概念·双曲函数'], gx60: [4, '公式·n 阶导表'], gx61: [4, '定理·混合偏导'], gx62: [3, '方法·坐标选择'], gx63: [3, '概念·函数项级数'], gx64: [2, '公式·等差等比'],
    // 极限与连续
    lim01: [5, '求极限：0/0 型，直接用重要极限'],
    lim02: [4, '求极限：三角函数比值'],
    lim03: [3, '求极限：反三角比值'],
    lim04: [3, '求极限：反三角比值'],
    lim05: [4, '求极限：1-cosx 型'],
    lim06: [4, '求极限：对数型'],
    lim07: [4, '求极限：指数型'],
    lim08: [4, '求极限：幂指型'],
    lim09: [5, '求极限：1^∞ 型'],
    lim10: [5, '求极限：1^∞ 型'],
    lim11: [4, '求极限：1^∞ 型推广'],
    lim12: [4, '数列极限证明 / 求和型极限'],
    lim13: [4, '数列极限存在性证明'],
    lim14: [3, '求数列极限'],
    lim15: [2, '求数列极限'],
    lim16: [3, '分段函数连续性讨论'],
    lim17: [4, '分段函数间断点判断'],
    // 等价无穷小
    inf01: [5, '极限计算：等价无穷小替换'],
    inf02: [4, '极限计算：等价无穷小替换'],
    inf03: [4, '极限计算：等价无穷小替换'],
    inf04: [4, '极限计算：等价无穷小替换'],
    inf05: [5, '极限计算：等价无穷小替换'],
    inf06: [5, '极限计算：等价无穷小替换'],
    inf07: [3, '极限计算：等价无穷小替换'],
    inf08: [5, '极限计算：等价无穷小替换'],
    inf09: [5, '极限计算：等价无穷小替换'],
    inf10: [4, '极限计算：加减法中的高阶无穷小'],
    inf11: [3, '极限计算：加减法中的高阶无穷小'],
    inf12: [3, '极限计算：加减法中的高阶无穷小'],
    inf13: [3, '极限计算：加减法中的高阶无穷小'],
    // 导数公式
    d01: [5, '求导 / 求微分'],
    d02: [5, '求导 / 求微分'],
    d03: [3, '求导 / 求微分'],
    d04: [5, '求导 / 求微分'],
    d05: [3, '求导 / 求微分'],
    d06: [5, '求导 / 求微分'],
    d07: [5, '求导 / 求微分'],
    d08: [4, '求导 / 求微分'],
    d09: [3, '求导 / 求微分'],
    d10: [2, '求导 / 求微分'],
    d11: [2, '求导 / 求微分'],
    d12: [4, '求导 / 求微分'],
    d13: [3, '求导 / 求微分'],
    d14: [5, '求导 / 求微分'],
    d15: [2, '求导 / 求微分'],
    // 求导法则
    dr01: [5, '求导：和差与数乘'],
    dr02: [5, '求导：乘积'],
    dr03: [5, '求导：商'],
    dr04: [5, '求导：复合函数'],
    dr05: [3, '求导：反函数'],
    dr06: [3, '求导：参数方程'],
    dr07: [3, '高阶导数计算'],
    dr08: [3, '微分定义 / 近似计算'],
    dr09: [3, '可导性与连续性判断'],
    dr10: [3, '高阶导数计算'],
    dr11: [3, '高阶导数计算'],
    dr12: [2, '高阶导数计算'],
    // 积分公式
    int01: [4, '不定积分计算'],
    int02: [5, '不定积分计算'],
    int03: [5, '不定积分计算'],
    int04: [5, '不定积分计算'],
    int05: [3, '不定积分计算'],
    int06: [5, '不定积分计算'],
    int07: [5, '不定积分计算'],
    int08: [4, '不定积分计算'],
    int09: [3, '不定积分计算'],
    int10: [3, '不定积分计算'],
    int11: [3, '不定积分计算'],
    int12: [4, '不定积分计算'],
    int13: [3, '不定积分计算'],
    int14: [3, '不定积分计算'],
    int15: [2, '不定积分计算'],
    int16: [5, '不定积分 / 定积分计算'],
    int17: [4, '不定积分 / 定积分计算'],
    int18: [4, '不定积分 / 定积分计算'],
    int19: [4, '不定积分 / 定积分计算'],
    int20: [3, '不定积分 / 定积分计算'],
    int21: [4, '不定积分 / 定积分计算'],
    int22: [4, '不定积分 / 定积分计算'],
    int23: [5, '定积分计算'],
    int24: [5, '积分计算：乘积型 / 反三角'],
    int25: [5, '变限积分求导 / 极限综合'],
    int26: [4, '对称区间定积分化简'],
    int27: [4, '反常积分敛散性判断'],
    int28: [4, '定积分应用：平面面积'],
    int29: [4, '定积分应用：旋转体体积'],
    // 泰勒公式
    tay01: [5, '泰勒展开 / 求极限 / 高阶导'],
    tay02: [5, '泰勒展开 / 求极限 / 高阶导'],
    tay03: [5, '泰勒展开 / 求极限 / 高阶导'],
    tay04: [5, '泰勒展开 / 求极限 / 高阶导'],
    tay05: [4, '泰勒展开 / 求极限'],
    tay06: [4, '泰勒展开 / 级数求和'],
    tay07: [3, '泰勒展开 / 级数求和'],
    tay08: [3, '泰勒展开（低阶）'],
    tay09: [3, '泰勒展开（低阶）'],
    tay10: [4, '泰勒展开 / 级数求和'],
    // 中值定理
    mvt01: [4, '证明题：存在 ξ 使 f\'(ξ)=0'],
    mvt02: [5, '证明题：中值等式 / 不等式'],
    mvt03: [3, '证明题：两个函数的中值关系'],
    mvt04: [4, '证明题 / 高阶泰勒估计'],
    // 三角公式
    trig01: [5, '三角化简 / 积分计算'],
    trig02: [4, '三角化简 / 积分计算'],
    trig03: [3, '三角化简 / 积分计算'],
    trig04: [4, '三角化简 / 求导积分'],
    trig05: [4, '三角化简 / 求导积分'],
    trig06: [5, '三角化简 / 积分降幂'],
    trig07: [5, '三角化简 / 积分降幂'],
    trig08: [3, '三角化简'],
    trig09: [4, '积分：半角降幂'],
    trig10: [4, '积分：半角降幂'],
    trig11: [3, '三角积分'],
    trig12: [3, '三角化简'],
    trig13: [3, '三角型函数最值 / 化简'],
    // 常用不等式
    ineq01: [3, '证明不等式 / 放缩'],
    ineq02: [3, '证明不等式 / 比较大小'],
    ineq03: [4, '证明不等式 / 放缩'],
    ineq04: [4, '证明不等式 / 放缩'],
    ineq05: [4, '证明不等式 / 最值'],
    ineq06: [4, '证明不等式 / 最值'],
    // 无穷级数
    ser01: [5, '级数求和 / 敛散性判断'],
    ser02: [5, '正项级数敛散性判断'],
    ser03: [4, '数列求和'],
    ser04: [4, '级数敛散性判断'],
    ser05: [4, '交错级数敛散性判断'],
    ser06: [5, '正项级数敛散性判断'],
    ser07: [3, '正项级数敛散性判断'],
    ser08: [3, '数项级数求和'],
    ser09: [3, '数项级数求和（裂项）'],
    ser10: [5, '幂级数收敛域'],
    ser11: [3, '幂级数收敛性讨论'],
    ser12: [4, '幂级数求和函数'],
    ser13: [2, '交错级数近似计算'],
    // 微分方程
    ode01: [5, '解微分方程'],
    ode02: [5, '解一阶线性微分方程'],
    ode03: [5, '解二阶常系数齐次方程'],
    ode04: [4, '数三：解差分方程'],
    ode05: [5, '解二阶常系数非齐次方程'],
    ode06: [3, '解伯努利方程'],
    ode07: [3, '解齐次方程'],
    // 多元函数
    multi01: [5, '求全微分 / 偏导数'],
    multi02: [5, '隐函数求导'],
    multi03: [5, '二元函数极值判定'],
    multi04: [4, '条件极值'],
    multi05: [4, '多元复合函数求偏导'],
    // 二重积分
    dbi01: [5, '二重积分计算（直角坐标）'],
    dbi02: [5, '二重积分计算（极坐标）'],
    dbi03: [5, '二重积分：交换积分次序'],
    // 线性代数
    la01: [5, '行列式计算'],
    la02: [5, '求逆矩阵'],
    la03: [3, '解线性方程组'],
    la04: [5, '求特征值与特征向量'],
    la05: [4, '矩阵运算'],
    la06: [4, '矩阵运算'],
    la07: [3, '矩阵秩的讨论'],
    la08: [5, '行列式按行展开计算'],
    la09: [4, '二次型正定判定'],
    la10: [5, '矩阵可逆性判定'],
    la11: [3, '伴随矩阵计算'],
    la12: [4, '特征值性质（迹/行列式）'],
    la13: [4, '矩阵对角化'],
    la14: [4, '实对称矩阵正交对角化'],
    la15: [3, '向量组正交化'],
    la16: [4, '向量组线性相关性'],
    la17: [4, '齐次方程组基础解系'],
    la18: [3, '正交矩阵判定'],
    // 广度拓展
    ext01: [5, '导数定义求极限 / 分段函数可导性'],
    ext02: [4, '未定式极限计算（洛必达）'],
    ext03: [4, '极限性质命题真假判断'],
    ext04: [4, '证明方程根的存在性（构造辅助函数）'],
    ext05: [5, '求单调区间与极值'],
    ext06: [5, '求渐近线、拐点（选择/填空）'],
    ext07: [5, '最值应用题（几何/经济优化）'],
    ext08: [5, '数三经济应用：边际与弹性'],
    ext09: [5, '积分计算：换元法'],
    ext10: [4, '定积分计算（含 sin^n/cos^n）'],
    ext11: [4, '证明题 / 积分平均值估计'],
    ext12: [4, '反常积分（瑕积分）敛散性判断'],
    ext13: [5, '可微性判定 / 偏导与全微分'],
    ext14: [5, '隐函数求偏导（含二阶）'],
    ext15: [5, '正项级数敛散性判断'],
    ext16: [5, '任意项级数敛散性分类'],
    ext17: [5, '幂级数求和 / 函数展开成幂级数'],
    ext18: [4, '数三经济应用：复利贴现'],
    ext19: [5, '数三：差分方程求通解'],
    ext20: [5, '数三解答题：微分方程经济建模'],
    ext21: [4, '数三经济应用：由边际求总量'],
    ext22: [4, '幂级数收敛域（缺项情形）'],
    ext23: [5, '解二阶常系数非齐次方程（三角函数型）'],
    ext24: [3, '求反函数 / 讨论复合函数定义域'],
    ext25: [3, '三角/反三角化简'],
    ext26: [3, '判断二重极限是否存在（选择题）'],
    ext27: [4, '利用对称性化简二重积分'],
    ext28: [3, '验证解 / 通解结构（选择题）'],
    ms01: [3, '选择题：定积分比较大小'],
    ms02: [4, '选择题：变限积分综合（极值/拐点/奇偶性）'],
    ms03: [4, '二次型标准形/规范形/惯性指数'],
    // 解题模板
    tp01: [5, '解答题框架：求极限'],
    tp02: [5, '解答题框架：积分计算'],
    tp03: [5, '证明题框架：中值定理'],
    tp04: [5, '线代大题：特征值/对角化'],
    tp05: [5, '级数审敛与求和'],
    tp06: [5, '多元极值/条件极值'],
    tp07: [5, '解微分方程'],
    tp08: [5, '解答题框架：二重积分'],
    tp09: [5, '线代大题：线性方程组'],
    tp10: [5, '解答题框架：泰勒公式应用'],
    // 新增知识点
    wr01: [4, '多元微分：方向导数与梯度（选择/填空）'],
    wr02: [4, '解微分方程：可降阶高阶方程'],
    wr03: [5, '选择+分析：反常积分敛散性判别'],
    // 新增：定积分性质 / 范德蒙 / 初等变换 / 向量组秩 / 非齐次解 / 求逆 / A^n / 伴随矩阵秩
    zb01: [5, '数列求极限：定积分定义（求和型）'],
    zb02: [4, '选择题：定积分比较大小 / 估值'],
    zb03: [5, '行列式计算 / 化简（性质应用）'],
    zb04: [4, '行列式计算（范德蒙）'],
    zb05: [5, '矩阵的秩 / 初等变换'],
    zb06: [5, '向量组的极大无关组与秩'],
    zb07: [4, '向量组等价 / 线性表示'],
    zb08: [5, '线性方程组解的判定 / 含参讨论'],
    zb09: [4, '求逆矩阵（初等行变换法）'],
    zb10: [4, '求矩阵的幂 A^n / 递推数列'],
    zb11: [4, '伴随矩阵的秩 / 行列式'],
    // 新增：方法/技巧套路卡
    zt01: [5, '数列求极限：求和型套路'],
    zt02: [5, '线代大题：二次型 / 正定判定'],
    zt03: [4, '证明题：证明不等式'],
    zt04: [5, '解答题框架：函数分析（单调/极值/最值/凹凸/渐近线）'],
    zt05: [5, '线代大题：向量组 / 秩 / 极大无关组'],
    // 新增：函数性质 / 无穷小比较 / 弧长 / 平均值 / 二重积分应用 / 级数性质 / 微分方程应用 / 分块矩阵 / 矩阵乘法 / 向量空间 / 合同
    zb12: [4, '函数性质判断（奇偶/单调/有界/周期）'],
    zb13: [4, '无穷小比较 / 阶 / 等价替换'],
    zb14: [3, '定积分应用：平面曲线弧长'],
    zb15: [3, '定积分应用：平均值'],
    zb16: [4, '二重积分应用：面积 / 体积'],
    zb17: [4, '级数基本性质 / 收敛必要条件'],
    zb18: [4, '数三应用题：微分方程建模'],
    zb19: [4, '分块矩阵运算（逆/行列式/伴随）'],
    zb20: [4, '矩阵运算性质判真伪'],
    zb21: [3, '向量空间 / 基 / 维数 / 坐标'],
    zb22: [4, '矩阵合同 / 等价 / 相似'],
    // 新增：方法/技巧套路卡
    zt06: [5, '极限计算：幂指型 1^∞ / 0^0 / ∞^0'],
    zt07: [4, '级数大题：幂级数求和函数'],
    // 补缺：特征值继承 / 秩不等式 / 相似性质 / 伴随运算 / 拉普拉斯 / 级数和 / 组合等价无穷小 / 极坐标面积 / 柱壳法 / 分部成品 / 方程组同解 / 全微分不变性
    zb23: [5, '特征值继承性质（填空/选择高频）'],
    zb24: [4, '秩的等式与不等式'],
    zb25: [5, '相似矩阵不变性质'],
    zb26: [4, '伴随矩阵运算公式'],
    zb27: [5, '分块行列式（拉普拉斯展开）'],
    zb28: [4, '幂级数端点求和的常用级数和'],
    zb29: [4, '组合型等价无穷小'],
    zb30: [3, '极坐标平面图形面积'],
    zb31: [4, '旋转体体积（柱壳法）'],
    zb32: [4, '分部积分成品公式'],
    zb33: [5, '线性方程组同解/公共解'],
    zb34: [3, '一阶全微分形式不变性'],
    mvt05: [5, '中值定理证明题'],
    int33: [5, '变限积分函数极值判别'],
    'int33-2': [5, '变限积分函数拐点判别'],
    ser18: [5, '级数敛散性判别'],
    // 线代六章对照补充
    ln01: [4, '概念·行列式几何意义 / 体积'],
    ln02: [2, '定义·逆序数法 / n 阶行列式'],
    ln03: [5, '行列式计算·余子式与代数余子式线性组合'],
    ln04: [4, '行列式计算·爪形 / X 型 / 类对称 / 递推'],
    ln05: [4, '矩阵方程 AX=B / AXB=C'],
    ln06: [3, '概念·对称反对称 / 特殊矩阵'],
    ln07: [4, '向量·内积 / 正交 / 标准正交基'],
    ln08: [5, '向量组·线性相关判别七大定理'],
    ln09: [5, '特征值·多项式 / 逆 / 伴随继承'],
    ln10: [4, '二次型·定义与矩阵表示'],
    ln11: [4, '二次型·配方法化标准形'],
    kn01: [3, '概念·复合奇偶'],
    kn02: [4, '概念·导数奇偶'],
    kn03: [3, '概念·可加奇函数'],
    kn04: [3, '结论·对数奇函数'],
    kn05: [4, '概念·开区间有界'],
    kn06: [3, '概念·有界四则'],
    kn07: [4, '概念·无穷大无界'],
    kn08: [3, '概念·无穷小和积'],
    kn09: [3, '概念·倒数关系'],
    kn10: [3, '概念·边际'],
    kn11: [4, '结论·利润最大'],
    kn12: [4, '概念·弹性'],
    kn13: [3, '概念·齐次方程'],
    kn14: [4, '概念·通解特解'],
    kn15: [3, '概念·取整平移'],
    kn16: [3, '概念·取整极限'],
    kn17: [3, '公式·ln n阶导'],
    kn18: [3, '公式·几何n阶导'],
    kn19: [3, '公式·幂函数n阶导'],
    kn20: [3, '概念·反对称'],
    kn21: [3, '概念·数量对角阵'],
    kn22: [3, '概念·三角阵'],
    kn23: [3, '结论·对称阵'],
    kn24: [3, '定理·表示唯一'],
    kn25: [3, '定理·以少表多'],
    kn26: [4, '定理·个数维数'],
    kn27: [4, '定理·表示判据'],
    kn28: [3, '定理·部分整体'],
    kn29: [3, '定理·延长缩短'],
    kn30: [3, '性质·提公因式'],
    kn31: [4, '性质·倍加不变'],
    kn32: [3, '性质·拆行可加'],
    kn33: [3, '性质·零值判定'],
    kn34: [3, '公式·三角行列式'],
    kn35: [4, '概念·初等矩阵'],
    kn36: [4, '概念·阶梯最简'],
    kn37: [5, '概念·矩阵的秩'],
    kn38: [3, '概念·等价标准形'],
    kn39: [3, '概念·单调性'],
    kn40: [3, '概念·有界性'],
    kn41: [3, '概念·周期性'],
    kn42: [4, '概念·梯度'],
    kn43: [4, '陷阱·矩阵乘法'],
    kn44: [3, '公式·方阵幂'],
    kn46: [3, '性质·估值定理'],
    kn47: [4, '定理·积分中值'],
    kn49: [3, '性质·线性'],
    kn50: [3, '性质·加括号'],
    kn51: [3, '性质·绝对收敛'],
    kn52: [3, '性质·二重估值'],
    kn53: [3, '定理·二重中值'],
    kn54: [4, '概念·合同'],
    kn55: [3, '概念·等价'],
    kn57: [3, '方法·公共解'],
    kn58: [3, '结论·ATA同解'],
    kn59: [3, '公式·柯西乘积'],
    kn60: [3, '结论·和差半径'],
    kn61: [3, '概念·双曲函数'],
    kn62: [3, '公式·双曲导数'],
    kn63: [3, '法则·复合反函数'],
    kn64: [4, '结论·初等连续'],
    kn65: [3, '结论·绝对值可导'],
    kn66: [4, '概念·内积正交'],
    kn67: [3, '性质·正交矩阵'],
    kn68: [4, '概念·惯性指数'],
    kn69: [3, '定理·开区间中值'],
    kn70: [3, '公式·X型行列式'],
    kn71: [3, '公式·类对称行列式'],
    kn72: [3, '公式·三对角行列式']
  };

  // T215：按骨架推导补充卡的星级/题型
  Object.assign(META, {
    lim18: [4, '概念·数列极限定义'], lim19: [4, '概念·函数极限定义'],
    lim20: [4, '法则·极限四则运算'], lim21: [4, '概念·无穷小与无穷大'],
    lim22: [3, '概念·基本初等函数'],
    dr13: [4, '方法·一元隐函数求导'], dr14: [4, '公式·切线与法线'],
    int34: [4, '概念·不定积分'], int35: [4, '概念·定积分定义'],
    int36: [3, '性质·定积分线性与可加'], int37: [4, '概念·反常积分'],
    multi06: [4, '概念·偏导数'], dbi04: [4, '概念·二重积分定义'],
    ser19: [4, '概念·级数定义'], ser20: [4, '性质·幂级数逐项积分'],
    la20: [3, '运算·矩阵加法与数乘'], ea05: [4, '应用·成本收益利润'],
    ode08: [3, '概念·差分方程']
  });

  // T216：按骨架缺口补充卡的星级/题型
  Object.assign(META, {
    lim23: [4, '概念·函数与分段函数'],
    multi07: [4, '概念·多元函数连续'],
    dr15: [4, '概念·高阶导数定义'],
    la21: [3, '概念·矩阵']
  });

  // ============ 经典例题（题目 + 解析） ============
  const EXAMPLE = {
    "lim09": {"q":"求 $\\lim_{x\\to\\frac{\\pi}{4}}(\\tan x)^{\\frac{1}{\\cos x-\\sin x}}$","a":"这是 $1^{\\infty}$ 型极限。令 $t=x-\\frac{\\pi}{4}\\to0$，则 $\\tan x=\\tan\\left(\\frac{\\pi}{4}+t\\right)\\sim1+2t$，且 $\\cos x-\\sin x=\\sqrt2\\cos\\left(x+\\frac{\\pi}{4}\\right)=-\\sqrt2\\sin t\\sim-\\sqrt2\\,t$。故$$\\frac{\\ln\\tan x}{\\cos x-\\sin x}\\sim\\frac{\\tan x-1}{\\cos x-\\sin x}\\sim\\frac{2t}{-\\sqrt2\\,t}=-\\sqrt2$$所以原式 $=e^{-\\sqrt2}$。","src":"2012 年数三真题","a2":"$\\tan x-1=\\dfrac{\\sin x-\\cos x}{\\cos x}=-\\dfrac{\\cos x-\\sin x}{\\cos x}$，故$$\\frac{\\ln\\tan x}{\\cos x-\\sin x}\\sim\\frac{\\tan x-1}{\\cos x-\\sin x}=-\\frac{1}{\\cos x}\\to-\\sqrt2$$于是原式 $=e^{-\\sqrt2}$（无需换元 $t=x-\\frac\\pi4$）。","subOf":{"id":"m3-2012-9","item":"整题"}},
    "lim07": {"q":"（2012 数三）求极限 $\\lim_{x\\to0}\\dfrac{e^{x^{2}}-e^{2-2\\cos x}}{x^{4}}$","a":"令 $u=x^{2},\\ v=2-2\\cos x$，则 $u,v\\to0$，故$$e^{u}-e^{v}=e^{v}\\left(e^{u-v}-1\\right)\\sim u-v=x^{2}-(2-2\\cos x)=x^{2}-2(1-\\cos x)$$由 $1-\\cos x=\\dfrac{x^{2}}{2}-\\dfrac{x^{4}}{24}+o(x^{4})$，得 $2(1-\\cos x)=x^{2}-\\dfrac{x^{4}}{12}+o(x^{4})$，故分子 $x^{2}-2(1-\\cos x)\\sim\\dfrac{x^{4}}{12}$。于是$$\\lim_{x\\to0}\\frac{e^{x^{2}}-e^{2-2\\cos x}}{x^{4}}=\\frac{1}{12}$$","src":"2012 年数三真题","subOf":{"id":"m3-2012-15","item":"整题（2012 年 三(15)：求极限 .）"}},
    "inf08": [{"q":"（2025 数三）当 $x\\to0^{+}$ 时，下列无穷小量中与 $x$ 等价的是：(A) $e^{-\\sin x}-1$；(B) $\\sqrt{x+1}-\\cos x$；(C) $1-\\cos\\sqrt{2x}$；(D) $1-\\dfrac{\\ln(1+x)}{x}$","a":"由 $1-\\cos u\\sim\\dfrac{u^{2}}{2}$ 得 $1-\\cos\\sqrt{2x}\\sim\\dfrac{(\\sqrt{2x})^{2}}{2}=x$，故选 (C)。其余：$e^{-\\sin x}-1\\sim-\\sin x\\sim-x$；$\\sqrt{x+1}-\\cos x\\sim\\dfrac{x}{2}$；$1-\\dfrac{\\ln(1+x)}{x}\\sim\\dfrac{x}{2}$。","src":"2025 年数三真题"},{"q":"（2013 数三）当 $x\\to0$ 时，$1-\\cos x\\cdot\\cos 2x\\cdot\\cos 3x$ 与 $a x^{n}$ 为等价无穷小，求 $n$ 与 $a$ 的值。","a":"裂项并用 $1-\\cos u\\sim\\dfrac{u^{2}}{2}$：$$1-\\cos x\\cos2x\\cos3x=(1-\\cos x)+\\cos x(1-\\cos2x)+\\cos x\\cos2x(1-\\cos3x)$$$$\\sim\\frac{x^{2}}{2}+\\frac{(2x)^{2}}{2}+\\frac{(3x)^{2}}{2}=7x^{2}$$故 $n=2,\\ a=7$。","src":"2013 年数三真题","subOf":{"id":"m3-2013-15","item":"整题"}}],
    "d14": {"q":"（2020 数三）设 $z=\\arctan\\bigl[xy+\\sin(x+y)\\bigr]$，则 $dz\\big|_{(0,\\pi)}=$____","a":"由 $(\\arctan u)'=\\dfrac{u'}{1+u^{2}}$，在 $(0,\\pi)$ 处 $xy+\\sin(x+y)=0$：$$z_x=\\frac{y+\\cos(x+y)}{1+[xy+\\sin(x+y)]^{2}}\\Big|_{(0,\\pi)}=\\pi-1,\\qquad z_y=\\frac{x+\\cos(x+y)}{1+[xy+\\sin(x+y)]^{2}}\\Big|_{(0,\\pi)}=-1$$故$$dz\\big|_{(0,\\pi)}=(\\pi-1)dx-dy$$","src":"2020 年数三真题","subOf":{"id":"m3-2020-9","item":"整题（2020 年 二(9)：设 ，则 ______.）"}},
    "int16": {"q":"（2025 数三）计算 $\\int_{0}^{1}\\dfrac{1}{(x+1)(x^{2}-2x+2)}\\,dx$","a":"设 $\\dfrac{1}{(x+1)(x^{2}-2x+2)}=\\dfrac{A}{x+1}+\\dfrac{Bx+C}{x^{2}-2x+2}$，解得 $A=\\dfrac15,\\ B=-\\dfrac15,\\ C=\\dfrac35$。故$$\\int_{0}^{1}\\frac{1}{(x+1)(x^{2}-2x+2)}dx=\\frac15\\int_{0}^{1}\\frac{dx}{x+1}+\\frac15\\int_{0}^{1}\\frac{-x+3}{x^{2}-2x+2}dx$$由 $x^{2}-2x+2=(x-1)^{2}+1$，令 $u=x-1$ 得 $\\dfrac{-x+3}{x^{2}-2x+2}=\\dfrac{2-u}{u^{2}+1}$，故$$\\int\\frac{-x+3}{x^{2}-2x+2}dx=2\\arctan(x-1)-\\frac12\\ln(x^{2}-2x+2)$$于是原式 $=\\dfrac15\\left[\\ln(x+1)+2\\arctan(x-1)-\\dfrac12\\ln(x^{2}-2x+2)\\right]_{0}^{1}=\\dfrac{3}{10}\\ln 2+\\dfrac{\\pi}{10}$。","src":"2025 年数三真题","subOf":{"id":"m3-2025-17","item":"整题（2025 年 三(17)：计算 。）"}},
    "int24": {"q":"求 $\\lim_{n\\to\\infty}\\frac{1}{n^{2}}\\left(\\sin\\frac{1}{n}+2\\sin\\frac{2}{n}+\\cdots+n\\sin\\frac{n}{n}\\right)$","a":"由定积分定义：$$\\lim_{n\\to\\infty}\\sum_{k=1}^{n}\\frac{k}{n^{2}}\\sin\\frac{k}{n}=\\int_{0}^{1}x\\sin x\\,dx$$再由分部积分：$$\\int_{0}^{1}x\\sin x\\,dx=-x\\cos x\\Big|_{0}^{1}+\\int_{0}^{1}\\cos x\\,dx=\\left[-x\\cos x+\\sin x\\right]_{0}^{1}=\\sin1-\\cos1$$","src":"2016 年数三真题","subOf":{"id":"m3-2016-10","item":"整题"}},
    "int25": [{"q":"设 $F(x)=\\int_{x}^{x^{2}}\\frac{\\sin t}{t}\\,dt$，求 $F'(x)$（综合：变限积分求导与上下限均含 $x$）","a":"由莱布尼茨公式：$$F'(x)=\\frac{\\sin(x^{2})}{x^{2}}\\cdot(x^{2})'-\\frac{\\sin x}{x}\\cdot(x)'=\\frac{\\sin(x^{2})}{x^{2}}\\cdot2x-\\frac{\\sin x}{x}=\\frac{2\\sin(x^{2})}{x}-\\frac{\\sin x}{x}$$","src":"2013 年数三真题"},{"q":"（2026 数三）设 $f(x)=\\int_{1}^{x^{3}}\\dfrac{e^{t}}{1+t^{2}}\\,dt$，$g(x)$ 为 $f(x)$ 的反函数，则 $g'(0)=$____","a":"由 $f(1)=\\int_1^1=0$ 知 $g(0)=1$。由变限积分求导：$$f'(x)=\\frac{e^{x^{3}}}{1+x^{6}}\\cdot 3x^{2}$$故 $f'(1)=\\dfrac{3e}{2}$。由反函数求导公式 $g'(0)=\\dfrac{1}{f'(g(0))}=\\dfrac{1}{f'(1)}=\\dfrac{2}{3e}$。","src":"2026 年数三真题","subOf":{"id":"m3-2026-3","item":"整题（2026 年 一(3)：已知函数 ， 是 的反函数，则（ ））"}}],
    "int28": {"q":"求 $y=x^{2}$ 与 $y=x$ 所围平面图形的面积，并求该图形绕 $x$ 轴旋转所得旋转体的体积","a":"交点 $x=0,1$。面积：$$S=\\int_{0}^{1}(x-x^{2})\\,dx=\\left[\\frac{x^{2}}{2}-\\frac{x^{3}}{3}\\right]_{0}^{1}=\\frac{1}{6}$$体积（圆环法）：$$V=\\pi\\int_{0}^{1}\\left[x^{2}-(x^{2})^{2}\\right]dx=\\pi\\int_{0}^{1}(x^{2}-x^{4})\\,dx=\\pi\\left(\\frac13-\\frac15\\right)=\\frac{2\\pi}{15}$$","src":"2011 年数三真题","subOf":{"id":"m3-2019-17","item":"整题（2019 年 三(17)：设函数 是微分方程 满足条件 的特解。 （Ⅰ）求 ；…）"}},
    "tay01": {"q":"求 $\\lim_{x\\to0}\\frac{e^{x}-1-x}{x^{2}}$","a":"由 $e^{x}=1+x+\\dfrac{x^{2}}{2}+o(x^{2})$，得$$\\lim_{x\\to0}\\frac{e^{x}-1-x}{x^{2}}=\\frac{1}{2}$$","src":"2017 年数三真题","a2":"两次洛必达：$$\\lim_{x\\to0}\\frac{e^x-1-x}{x^2}=\\lim_{x\\to0}\\frac{e^x-1}{2x}=\\lim_{x\\to0}\\frac{e^x}{2}=\\frac12$$（无需记忆 $e^x$ 展开式）"},
    "tay04": {"q":"设幂级数 $\\sum_{n=0}^{\\infty}a_{n}x^{n}$ 的和函数为 $\\ln(2+x)$，求 $\\sum_{n=0}^{\\infty}n\\,a_{2n}$","a":"$$\\ln(2+x)=\\ln 2+\\ln\\left(1+\\frac{x}{2}\\right)=\\ln 2+\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{n}\\left(\\frac{x}{2}\\right)^{n}$$故 $a_{0}=\\ln 2$，$a_{n}=\\dfrac{(-1)^{n-1}}{n\\cdot2^{n}}\\ (n\\ge1)$。于是$$a_{2n}=\\frac{(-1)^{2n-1}}{2n\\cdot2^{2n}}=-\\frac{1}{2n\\cdot4^{n}}\\quad(n\\ge1)$$所以$$\\sum_{n=0}^{\\infty}n\\,a_{2n}=\\sum_{n=1}^{\\infty}n\\left(-\\frac{1}{2n\\cdot4^{n}}\\right)=-\\frac{1}{2}\\sum_{n=1}^{\\infty}\\frac{1}{4^{n}}=-\\frac{1}{2}\\cdot\\frac{1/4}{1-1/4}=-\\frac{1}{6}$$","src":"2024 年数三真题","a2":"令 $S(x)=\\ln(2+x)=\\sum a_nx^n$。由偶部 $\\frac{S(x)+S(-x)}{2}=\\sum a_{2n}x^{2n}$，两边求导并令 $x=1$：$$2\\sum n\\,a_{2n}=\\frac{S'(1)-S'(-1)}{2}=\\frac{\\frac13-1}{2}=-\\frac13$$故 $\\sum n\\,a_{2n}=-\\frac16$，不必逐项求 $a_{2n}$。","subOf":{"id":"m3-2024-4","item":"整题（2024 年 一(4)：设幂级数 的和函数为 ，则 （ ））"}},
    "mvt02": {"q":"证明：当 $x>0$ 时，$\\dfrac{x}{1+x}<\\ln(1+x)<x$","a":"对 $f(t)=\\ln(1+t)$ 在 $[0,x]$ 用拉格朗日中值定理：存在 $\\xi\\in(0,x)$ 使 $\\ln(1+x)=\\dfrac{x}{1+\\xi}$；由 $0<\\xi<x$ 得 $\\dfrac{x}{1+x}<\\dfrac{x}{1+\\xi}<x$，即证。","src":"2016 年数三真题","a2":"用已知不等式 $\\ln(1+x)<x$；又 $1+x=\\dfrac{1}{1-\\frac{x}{1+x}}$，故 $\\ln(1+x)=-\\ln\\left(1-\\dfrac{x}{1+x}\\right)>\\dfrac{x}{1+x}$（用到 $-\\ln(1-u)>u$，$0<u<1$）。合起来即 $\\dfrac{x}{1+x}<\\ln(1+x)<x$，无需构造辅助函数。"},
    "ser10": {"q":"求幂级数 $\\sum_{n=1}^{\\infty}\\frac{x^{n}}{n}$ 的收敛域，并在收敛域内求其和函数","a":"$$R=\\lim_{n\\to\\infty}\\left|\\frac{a_{n}}{a_{n+1}}\\right|=\\lim_{n\\to\\infty}\\frac{n+1}{n}=1$$端点 $x=-1$ 为交错级数收敛，$x=1$ 为调和级数发散，故收敛域 $[-1,1)$。设和函数 $S(x)=\\sum_{n=1}^{\\infty}\\frac{x^{n}}{n}$，则$$S'(x)=\\sum_{n=1}^{\\infty}x^{n-1}=\\frac{1}{1-x}\\ (|x|<1)$$积分并由 $S(0)=0$ 得$$S(x)=-\\ln(1-x),\\quad x\\in[-1,1)$$","src":"2009 年数三真题","a2":"由已知展开 $\\ln(1-x)=-\\sum_{n=1}^{\\infty}\\frac{x^n}{n}\\ (|x|<1)$ 直接得 $S(x)=-\\ln(1-x)$；端点 $x=-1$ 处为交错级数收敛，$x=1$ 处发散，故收敛域 $[-1,1)$。免去逐项求导再积分。"},
    "ode02": [{"q":"求一阶线性方程 $y'+y=x$ 的通解","a":"$$y=e^{-x}\\left[\\int x\\,e^{x}\\,dx+C\\right]=e^{-x}\\left[(x-1)e^{x}+C\\right]=(x-1)+Ce^{-x}$$","src":"2022 年数三真题","a2":"设特解 $y^*=ax+b$（右端为一次多项式），代入 $y'+y=x$ 得 $a+ax+b=x$，比较系数 $a=1,\\ a+b=0\\Rightarrow b=-1$。齐次解 $Ce^{-x}$，故通解 $y=x-1+Ce^{-x}$，免去积分。"},{"q":"（2023 数三）设某公司在 $t$ 时刻的资产为 $f(t)$，从 $0$ 时刻到 $t$ 时刻的平均资产等于 $\\dfrac{f(t)}{t}-t$。已知 $f(t)$ 连续且 $f(0)=0$，则 $f(t)=$____","a":"由 $\\dfrac{1}{t}\\int_{0}^{t}f(s)ds=\\dfrac{f(t)}{t}-t$ 得 $\\int_{0}^{t}f(s)ds=f(t)-t^{2}$，两边求导：$$f(t)=f'(t)-2t\\ \\Rightarrow\\ f'-f=2t$$一阶线性方程，通解 $f=e^{t}\\left(C+\\int 2te^{-t}dt\\right)=Ce^{t}-2t-2$。由 $f(0)=0$ 得 $C=2$，故$$f(t)=2e^{t}-2t-2$$","src":"2023 年数三真题","subOf":{"id":"m3-2023-14","item":"整题（2023 年 二(14)：设某公司在 时刻的资产为 ，从 0 时刻到 时刻的平…）"}},{"q":"（2016 数三）设函数 $f(x)$ 在 $[0,+\\infty)$ 上连续，且满足 $\\int_{0}^{x}f(x-t)\\,dt=\\int_{0}^{x}(x-t)f(t)\\,dt+e^{-x}-1$，求 $f(x)$ 的表达式。","a":"令 $u=x-t$，左边 $=\\int_{0}^{x}f(u)du$；右边 $\\int_{0}^{x}(x-t)f(t)dt=x\\int_{0}^{x}f(t)dt-\\int_{0}^{x}tf(t)dt$。两边求导得$$f(x)=\\int_{0}^{x}f(t)dt-e^{-x}$$再求导：$f'(x)=f(x)+e^{-x}$，即 $f'-f=e^{-x}$。由公式得$$f(x)=e^{x}\\left(C+\\int e^{-x}e^{-x}dx\\right)=Ce^{x}-\\frac{e^{-x}}{2}$$又由原式取 $x=0$ 得 $f(0)=-1$，故 $C=-\\frac12$，$$f(x)=-\\frac{e^{x}+e^{-x}}{2}$$","src":"2016 年数三真题","subOf":{"id":"m3-2016-18","item":"整题（2016 年 三(18)：设函数 连续，且满足 ，求 .）"}}],
    "dbi02": {"q":"计算二重积分 $\\iint_{D}x\\,dxdy$，其中 $D$ 由 $(x-1)^{2}+y^{2}\\le 1$ 围成","a":"区域为以 $(1,0)$ 为圆心、半径 $1$ 的圆：$(x-1)^{2}+y^{2}\\le1\\iff x^{2}+y^{2}\\le 2x$。极坐标下 $r\\le 2\\cos\\theta$，$\\theta\\in\\left[-\\frac{\\pi}{2},\\frac{\\pi}{2}\\right]$，$x=r\\cos\\theta$，故$$\\iint_{D}x\\,dxdy=\\int_{-\\pi/2}^{\\pi/2}d\\theta\\int_{0}^{2\\cos\\theta}r\\cos\\theta\\cdot r\\,dr=\\frac{8}{3}\\int_{-\\pi/2}^{\\pi/2}\\cos^{4}\\theta\\,d\\theta=\\frac{8}{3}\\cdot\\frac{3\\pi}{8}=\\pi$$","src":"2023 年数三真题","a2":"区域 $D$ 是圆心在 $(1,0)$、半径 $1$ 的圆，面积 $S=\\pi$，形心横坐标 $\\bar x=1$。由$$\\iint_D x\\,d\\sigma=\\bar x\\cdot S(D)=1\\cdot\\pi=\\pi$$一步得解，无需极坐标积分。","subOf":{"id":"m3-2023-19","item":"整题（三(19)：区域 $(x-1)^{2}+y^{2}\\le1$ 上的二重积分）"}},
    "la04": {"q":"求矩阵 $A=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$ 的特征值与特征向量，并求可逆矩阵 $P$ 使 $P^{-1}AP$ 为对角阵","a":"$$|\\lambda E-A|=\\begin{vmatrix}\\lambda-2&-1\\\\-1&\\lambda-2\\end{vmatrix}=(\\lambda-2)^{2}-1=0\\Rightarrow \\lambda_{1}=1,\\ \\lambda_{2}=3$$对 $\\lambda=1$：解 $(A-E)x=0$ 得特征向量 $\\alpha_{1}=(1,-1)^{T}$；对 $\\lambda=3$：解 $(A-3E)x=0$ 得 $\\alpha_{2}=(1,1)^{T}$。取$$P=\\begin{pmatrix}1&1\\\\-1&1\\end{pmatrix}\\Rightarrow P^{-1}AP=\\begin{pmatrix}1&0\\\\0&3\\end{pmatrix}$$","src":"2010 年数三真题","a2":"$A$ 为实对称矩阵，特征值满足$$\\lambda_1+\\lambda_2=\\operatorname{tr}A=4,\\qquad \\lambda_1\\lambda_2=|A|=3$$解得 $\\lambda_1=1,\\lambda_2=3$，省去解特征方程；实对称矩阵不同特征值的特征向量自动正交，直接取 $\\alpha_1=(1,-1)^T,\\alpha_2=(1,1)^T$。","subOf":{"id":"m3-2021-21","item":"整题（2021 年 三(21)：设矩阵 仅有两个不同的特征值，若 相似于对角矩阵，求…）"}},
    "multi03": [{"q":"求 $f(x,y)=x^{3}+y^{3}-3xy$ 的极值（判断驻点是否为极值点）","a":"由 $f_{x}=3x^{2}-3y=0,\\ f_{y}=3y^{2}-3x=0$ 得 $y=x^{2},\\ x=y^{2}$，故 $x^{4}=x$，驻点为 $(0,0)$ 与 $(1,1)$。$$f_{xx}=6x,\\ f_{xy}=-3,\\ f_{yy}=6y,\\ \\Delta=AC-B^{2}=36xy-9$$在 $(0,0)$：$\\Delta=-9<0$，为鞍点，非极值；在 $(1,1)$：$\\Delta=27>0$ 且 $A=6>0$，取极小值 $f(1,1)=1+1-3=-1$。","src":"2012 年数三真题"},{"q":"（2020 数三）求函数 $f(x,y)=x^{3}+8y^{3}-xy$ 的极值。","a":"由 $f_{x}=3x^{2}-y=0,\\ f_{y}=24y^{2}-x=0$ 得 $y=3x^{2},\\ x=24y^{2}$，故 $x=216x^{4}$，即 $x=0$ 或 $x=\\frac16$，驻点为 $(0,0)$ 与 $\\left(\\frac16,\\frac{1}{12}\\right)$。$$f_{xx}=6x,\\ f_{xy}=-1,\\ f_{yy}=48y,\\quad \\Delta=AC-B^{2}=288xy-1$$在 $(0,0)$：$\\Delta=-1<0$，非极值；在 $\\left(\\frac16,\\frac{1}{12}\\right)$：$\\Delta=3>0$ 且 $A=1>0$，取极小值 $f\\left(\\frac16,\\frac{1}{12}\\right)=\\frac{1}{216}+\\frac{1}{216}-\\frac{1}{72}=-\\frac{1}{216}$。","src":"2020 年数三真题","subOf":{"id":"m3-2020-16","item":"整题"}},{"q":"（2024 数三）函数 $z=2x^{3}-9x^{2}-6y^{4}+12x+24y$ 的极值点是____","a":"$z_{x}=6x^{2}-18x+12=6(x-1)(x-2)$，$z_{y}=-24y^{3}+24=-24(y^{3}-1)$。令 $z_{x}=z_{y}=0$ 得 $x=1,2,\\ y=1$，驻点为 $(1,1),(2,1)$。$$z_{xx}=12x-18,\\quad z_{xy}=0,\\quad z_{yy}=-72y^{2},\\quad \\Delta=z_{xx}z_{yy}$$在 $(1,1)$：$z_{xx}=-6,\\ z_{yy}=-72$，$\\Delta=432>0$ 且 $z_{xx}<0$，为极大值点。在 $(2,1)$：$z_{xx}=6,\\ z_{yy}=-72$，$\\Delta=-432<0$，非极值点。故极值点为 $(1,1)$。","src":"2024 年数三真题","subOf":{"id":"m3-2024-13","item":"整题"}}],
    "lim05": {"q":"（2017 数三）设 $f(x)=\\begin{cases}\\dfrac{1-\\cos\\sqrt{x}}{ax},&x>0\\\\b,&x\\le0\\end{cases}$ 在 $x=0$ 处连续，则 $ab=$____","a":"由 $1-\\cos\\sqrt{x}\\sim\\dfrac{x}{2}$ 得$$\\lim_{x\\to0^{+}}f(x)=\\lim_{x\\to0^{+}}\\frac{1-\\cos\\sqrt{x}}{ax}=\\frac{1}{2a}$$连续要求 $\\lim_{x\\to0^{+}}f(x)=f(0)=b$，故 $\\dfrac{1}{2a}=b$，即 $ab=\\dfrac12$。","src":"2017 年数三真题","subOf":{"id":"m3-2017-1","item":"整题"}},
    "lim11": {"q":"（2011 数三）设 $f(x)=\\lim_{t\\to0}x(1+3t)^{\\frac{x}{t}}$，则 $f'(x)=$____","a":"由第二重要极限 $(1+\\frac{a}{u})^{u}\\to e^{a}$ 得 $\\lim_{t\\to0}(1+3t)^{\\frac{1}{t}}=e^{3}$，故$$f(x)=x\\,e^{3x}$$于是$$f'(x)=e^{3x}+3x\\,e^{3x}=e^{3x}(1+3x)$$","src":"2011 年数三真题","subOf":{"id":"m3-2011-9","item":"整题"}},
    "lim12": {"q":"求 $\\lim_{n\\to\\infty}\\sqrt[n]{2^{n}+3^{n}}$","a":"由 $3=\\sqrt[n]{3^{n}}\\le\\sqrt[n]{2^{n}+3^{n}}\\le\\sqrt[n]{2\\cdot3^{n}}=3\\sqrt[n]{2}\\to3$，夹逼得极限 $=3$。","src":"2003 年数三真题","a2":"提取最大项：$$\\sqrt[n]{2^n+3^n}=3\\sqrt[n]{1+\\left(\\tfrac23\\right)^n}\\to3\\cdot1=3$$比构造双边夹逼更直接。"},
    "inf01": {"q":"（2011 数三）当 $x\\to0$ 时，$3\\sin x-\\sin 3x$ 与 $c x^{k}$ 为等价无穷小，求 $k$ 与 $c$ 的值。","a":"由 $\\sin 3x=3\\sin x-4\\sin^{3}x$ 得$$3\\sin x-\\sin 3x=4\\sin^{3}x\\sim4x^{3}$$故与 $4x^{3}$ 等价，$k=3,\\ c=4$。","src":"2011 年数三真题"},
    "inf06": {"q":"求 $\\lim_{x\\to0}\\frac{e^{x}-e^{\\sin x}}{x-\\sin x}$（综合：$e^{x}-1\\sim x$ 与 $\\sin x\\sim x$）","a":"$$e^{x}-e^{\\sin x}=e^{\\sin x}\\left(e^{x-\\sin x}-1\\right)$$令 $t=x-\\sin x\\to0$，则 $e^{t}-1\\sim t$，故$$\\lim_{x\\to0}\\frac{e^{x}-e^{\\sin x}}{x-\\sin x}=\\lim_{x\\to0}e^{\\sin x}\\cdot\\frac{e^{x-\\sin x}-1}{x-\\sin x}=e^{0}\\cdot1=1$$","src":"2021 年数三真题","a2":"对 $f(u)=e^u$ 在 $[\\sin x,x]$ 用拉格朗日中值：$$e^x-e^{\\sin x}=e^{\\xi}(x-\\sin x),\\quad \\xi\\ \\text{介于}\\ \\sin x\\ \\text{与}\\ x\\ \\text{之间}$$当 $x\\to0$ 时 $\\xi\\to0$，故$$\\lim_{x\\to0}\\frac{e^x-e^{\\sin x}}{x-\\sin x}=\\lim_{x\\to0}e^{\\xi}=1$$"},
    "dr02": {"q":"设 $f(x)=(e^{x}-1)(e^{2x}-2)\\cdots(e^{nx}-n)$，其中 $n$ 为正整数，求 $f'(0)$","a":"由乘积求导法则，$f'(0)$ 为各项分别求导后其余项取 $x=0$ 的值之和。当 $x=0$ 时 $e^{kx}-k=1-k$，故除第一项 $(e^{x}-1)$（其值为 $0$）外，其余各项求导产生的乘积都含因子 $(e^{x}-1)\\big|_{x=0}=0$。故$$f'(0)=(e^{x})'\\big|_{x=0}\\cdot(1-2)(1-3)\\cdots(1-n)=(-1)^{n-1}(n-1)!$$","src":"2012 年数三真题","a2":"由定义 $f'(0)=\\lim_{x\\to0}\\frac{f(x)-f(0)}{x}$，而 $f(0)=0$（首因子 $(e^x-1)|_{x=0}=0$）。故$$f'(0)=\\lim_{x\\to0}\\frac{e^x-1}{x}\\cdot(e^{2x}-2)\\cdots(e^{nx}-n)=1\\cdot(1-2)\\cdots(1-n)=(-1)^{n-1}(n-1)!$$","subOf":{"id":"m3-2012-2","item":"整题（2012 年 一(2)：设函数 ，其中 为正整数，则 （ ））"}},
    "int02": {"q":"（2026 数三）$\\int_{0}^{1}x(x-1)\\left(x-\\dfrac{1}{2}\\right)dx=$____","a":"令 $u=x-\\dfrac12$，则 $x=u+\\dfrac12,\\ x-1=u-\\dfrac12,\\ x-\\dfrac12=u$，故$$I=\\int_{-1/2}^{1/2}u\\left(u+\\frac12\\right)\\left(u-\\frac12\\right)du=\\int_{-1/2}^{1/2}u\\left(u^{2}-\\frac14\\right)du$$被积函数 $u^{3}-\\frac14 u$ 为奇函数，在对称区间上积分为 $0$。故 $I=0$。","src":"2026 年数三真题","subOf":{"id":"m3-2026-11","item":"整题（2026 年 二(11)：______。）"}},
    "int03": {"q":"（2025 数三）设 $\\int_{1}^{+\\infty}\\dfrac{a}{x(2x+a)}\\,dx=\\ln 2$，则 $a=$ ____","a":"由 $\\dfrac{a}{x(2x+a)}=\\dfrac{1}{x}-\\dfrac{2}{2x+a}$，得$$\\int_{1}^{+\\infty}\\left(\\frac{1}{x}-\\frac{2}{2x+a}\\right)dx=\\left[\\ln x-\\ln(2x+a)\\right]_{1}^{+\\infty}=\\left[\\ln\\frac{x}{2x+a}\\right]_{1}^{+\\infty}=\\ln\\frac12-\\ln\\frac{1}{2+a}=\\ln\\frac{2+a}{2}$$令其 $=\\ln 2$，得 $\\dfrac{2+a}{2}=2$，故 $a=2$。","src":"2025 年数三真题","subOf":{"id":"m3-2025-12","item":"整题（2025 年 二(12)：设 ，则 ______。）"}},
    "int23": [{"q":"（2024 数三）当 $x\\to0$ 时，$\\int_{0}^{x}\\dfrac{(1+t^{2})\\sin t^{2}}{1+\\cos^{2}t}\\,dt$ 与 $x^{k}$ 是同阶无穷小，则 $k=$____","a":"当 $t\\to0$ 时 $\\sin t^{2}\\sim t^{2}$，$\\dfrac{1+t^{2}}{1+\\cos^{2}t}\\to\\dfrac12$，故被积函数 $\\sim\\dfrac{t^{2}}{2}$，于是$$\\int_{0}^{x}\\frac{(1+t^{2})\\sin t^{2}}{1+\\cos^{2}t}dt\\sim\\int_{0}^{x}\\frac{t^{2}}{2}dt=\\frac{x^{3}}{6}$$与 $x^{3}$ 同阶，$k=3$。","src":"2024 年数三真题","subOf":{"id":"m3-2024-11","item":"整题（2024 年 二(11)：时， 与 是同阶无穷小，则 ______.）"}},{"q":"（2016 数三）设函数 $f(x)=\\int_{0}^{1}|t^{2}-x^{2}|\\,dt$（$x>0$），求 $f(x)$ 的最小值点与最小值。","a":"当 $0<x\\le1$ 时：$$f(x)=\\int_{0}^{x}(x^{2}-t^{2})dt+\\int_{x}^{1}(t^{2}-x^{2})dt=\\frac{4}{3}x^{3}-x^{2}+\\frac{1}{3}$$当 $x>1$ 时：$f(x)=\\int_{0}^{1}(x^{2}-t^{2})dt=x^{2}-\\dfrac13$。对 $0<x<1$：$f'(x)=4x^{2}-2x=2x(2x-1)$，驻点 $x=\\dfrac12$，且 $f''(x)=8x-2>0$；$x>1$ 时 $f'(x)=2x>0$。故 $x=\\dfrac12$ 为最小值点，最小值 $f\\left(\\dfrac12\\right)=\\dfrac{4}{3}\\cdot\\dfrac18-\\dfrac14+\\dfrac13=\\dfrac14$。","src":"2016 年数三真题","subOf":{"id":"m3-2016-17","item":"整题（2016 年 三(17)：设函数 ，求 ，并求 的最小值。）"}}],
    "int26": {"q":"（2017 数三）计算 $\\int_{-\\pi}^{\\pi}\\left(\\sin^{3}x+\\sqrt{\\pi^{2}-x^{2}}\\right)dx$","a":"$\\sin^{3}x$ 是奇函数，在对称区间上积分为 $0$；$\\sqrt{\\pi^{2}-x^{2}}$ 表示上半圆，其面积为 $\\dfrac12\\pi\\cdot\\pi^{2}=\\dfrac{\\pi^{3}}{2}$，故$$\\int_{-\\pi}^{\\pi}\\left(\\sin^{3}x+\\sqrt{\\pi^{2}-x^{2}}\\right)dx=\\frac{\\pi^{3}}{2}$$","src":"2017 年数三真题","subOf":{"id":"m3-2017-9","item":"整题"}},
    "int27": {"q":"设 $p$ 为常数，求反常积分 $\\int_{0}^{+\\infty}\\frac{\\arctan x}{x^{p}(1+x)}\\,dx$ 收敛时 $p$ 的取值范围","a":"分为 $[0,1]$ 与 $[1,+\\infty)$ 两段。当 $x\\to0^{+}$ 时，$\\arctan x\\sim x$，被积函数 $\\sim\\frac{x}{x^{p}}=\\frac{1}{x^{p-1}}$，由瑕积分 $\\int_{0}^{1}\\frac{dx}{x^{q}}$ 收敛 $\\iff q<1$，得 $p-1<1$，即 $p<2$。当 $x\\to+\\infty$ 时，$\\arctan x\\to\\frac{\\pi}{2}$，被积函数 $\\sim\\frac{\\pi/2}{x^{p+1}}$，由 $\\int_{1}^{+\\infty}\\frac{dx}{x^{q}}$ 收敛 $\\iff q>1$，得 $p+1>1$，即 $p>0$。综上 $0<p<2$。","src":"2026 年数三真题","subOf":{"id":"m3-2026-13","item":"整题（2026 年 二(13)：设 为常数，若反常积分 收敛，则 的取值范围是___…）"}},
    "int29": [{"q":"设平面区域 $D$ 由曲线 $y=\\sqrt{x}\\sin(\\pi x)\\ (0\\le x\\le1)$ 与 $x$ 轴围成，求 $D$ 绕 $x$ 轴旋转所得旋转体的体积","a":"$$V=\\pi\\int_{0}^{1}\\left[\\sqrt{x}\\sin(\\pi x)\\right]^{2}dx=\\pi\\int_{0}^{1}x\\sin^{2}(\\pi x)\\,dx$$由 $\\sin^{2}(\\pi x)=\\frac{1-\\cos(2\\pi x)}{2}$，得$$\\int_{0}^{1}x\\sin^{2}(\\pi x)\\,dx=\\frac12\\int_{0}^{1}x\\,dx-\\frac12\\int_{0}^{1}x\\cos(2\\pi x)\\,dx=\\frac14-0=\\frac14$$故$$V=\\frac{\\pi}{4}$$","src":"2021 年数三真题","subOf":{"id":"m3-2021-13","item":"整题（2021 年 二(13)：设平面区域 由曲线 与 轴围成，则 绕 轴旋转所成的…）"}},{"q":"（2023 数三）设平面区域 $D=\\{(x,y)\\mid 0\\le y\\le\\dfrac{1}{x\\sqrt{1+x^{2}}},\\ x\\ge1\\}$。(Ⅰ) 求 $D$ 的面积；(Ⅱ) 求 $D$ 绕 $x$ 轴旋转所得旋转体的体积。","a":"(Ⅰ) $S=\\int_{1}^{+\\infty}\\dfrac{dx}{x\\sqrt{1+x^{2}}}$。令 $x=\\tan\\theta$，则 $S=\\int\\csc\\theta\\,d\\theta=\\ln\\frac{\\sqrt{1+x^{2}}-1}{x}$，故$$S=\\left[\\ln\\frac{\\sqrt{1+x^{2}}-1}{x}\\right]_{1}^{+\\infty}=0-\\ln(\\sqrt2-1)=\\ln(\\sqrt2+1)$$(Ⅱ) $$V=\\pi\\int_{1}^{+\\infty}\\dfrac{dx}{x^{2}(1+x^{2})}=\\pi\\int_{1}^{+\\infty}\\left(\\dfrac{1}{x^{2}}-\\dfrac{1}{1+x^{2}}\\right)dx=\\pi\\left[-\\frac1x-\\arctan x\\right]_{1}^{+\\infty}=\\pi\\left(-\\frac{\\pi}{2}\\right)-\\pi\\left(-1-\\frac{\\pi}{4}\\right)=\\pi\\left(1-\\frac{\\pi}{4}\\right)$$","src":"2023 年数三真题","subOf":{"id":"m3-2023-18","item":"整题（2023 年 三(18)：已知平面区域 。 （Ⅰ）求 的面积； （Ⅱ）求 绕 …）"}}],
    "tay02": {"q":"求 $\\lim_{x\\to0}\\frac{\\sin x-x}{x^{3}}$","a":"由 $\\sin x=x-\\dfrac{x^{3}}{6}+o(x^{3})$，得$$\\lim_{x\\to0}\\frac{\\sin x-x}{x^{3}}=-\\frac{1}{6}$$","src":"2002 年数三真题","a2":"三次洛必达：$$\\lim_{x\\to0}\\frac{\\sin x-x}{x^3}=\\lim_{x\\to0}\\frac{\\cos x-1}{3x^2}=\\lim_{x\\to0}\\frac{-\\sin x}{6x}=-\\frac16$$（中间步也可用 $1-\\cos x\\sim\\frac{x^2}{2}$ 加速）"},
    "mvt01": {"q":"设 $f(x)$ 在 $[0,\\pi]$ 上连续，且 $\\int_{0}^{\\pi}f(x)\\cos x\\,dx=\\int_{0}^{\\pi}f(x)\\sin x\\,dx=0$，证明 $f(x)$ 在 $(0,\\pi)$ 内至少有两个零点。（2000 年数三真题）","a":"反证：由 $\\int_{0}^{\\pi}f\\sin x\\,dx=0$ 且 $\\sin x>0$，知 $f$ 在 $(0,\\pi)$ 内至少有一个零点；设其恰有一个零点 $x_{0}$。令 $g(x)=f(x)\\sin(x-x_{0})$，则 $g$ 在 $(0,\\pi)$ 上不变号且不恒为零，故 $\\int_{0}^{\\pi}g\\,dx\\neq0$。但 $\\sin(x-x_{0})=\\sin x\\cos x_{0}-\\cos x\\sin x_{0}$，由题设两积分为 $0$ 得 $\\int_{0}^{\\pi}g\\,dx=0$，矛盾。故至少两个零点。","src":"2000 年数三真题"},
    "ser01": {"q":"（2019 数三）求曲线 $y=e^{-x}\\sin x\\ (x\\ge0)$ 与 $x$ 轴之间图形的面积。","a":"分部积分得 $\\int e^{-x}\\sin x\\,dx=-\\dfrac{e^{-x}}2(\\sin x+\\cos x)+C$。在 $[n\\pi,(n+1)\\pi]$ 上 $|\\sin x|=(-1)^{n}\\sin x$，故第 $n$ 段面积为 $\\dfrac12\\left(e^{-n\\pi}+e^{-(n+1)\\pi}\\right)$。总面积是两个公比 $e^{-\\pi}$ 的几何级数之和：$$S=\\sum_{n=0}^{\\infty}\\frac12\\left(e^{-n\\pi}+e^{-(n+1)\\pi}\\right)=\\frac12\\left(\\frac{1}{1-e^{-\\pi}}+\\frac{e^{-\\pi}}{1-e^{-\\pi}}\\right)=\\frac{e^{\\pi}+1}{2(e^{\\pi}-1)}$$","src":"2019 年数三真题","subOf":{"id":"m3-2019-18","item":"整题（2019 年 三(18)：求曲线 与 轴之间图形的面积。）"}},
    "ode01": {"q":"（2015 数三）设函数 $y=f(x)$ 可导且 $f(0)=2$。曲线 $y=f(x)$ 在点 $(x_0,f(x_0))$ 处的切线与 $x$ 轴交于点 $\\left(x_0-\\dfrac{f(x_0)}{f'(x_0)},0\\right)$，且该切线与 $x$ 轴及直线 $x=x_0$ 所围三角形的面积为 $4$，求 $f(x)$。","a":"三角形面积 $=\\dfrac12\\cdot\\left|\\dfrac{f(x_0)}{f'(x_0)}\\right|\\cdot|f(x_0)|=4$，即 $\\dfrac{f^{2}}{|f'|}=8$，取 $y'=\\dfrac{y^{2}}{8}$（符号由面积取绝对值吸收）。分离变量：$$\\frac{dy}{y^{2}}=\\frac{dx}{8}\\ \\Rightarrow\\ -\\frac{1}{y}=\\frac{x}{8}+C$$由 $f(0)=2$ 得 $C=-\\frac12$，故$$f(x)=\\frac{8}{4-x}$$","src":"2015 年数三真题"},
    "ode03": [{"q":"已知微分方程 $y''+ay'+by=ce^{x}$ 的通解为 $y=(C_{1}+C_{2}x)e^{-x}+e^{x}$，求 $a,b,c$","a":"齐次通解 $(C_{1}+C_{2}x)e^{-x}$ 表明 $-1$ 是特征方程 $r^{2}+ar+b=0$ 的二重根，故特征方程为 $(r+1)^{2}=r^{2}+2r+1=0$，得 $a=2,\\ b=1$。又 $y^{*}=e^{x}$ 是非齐次方程的特解，代入 $y''+2y'+y$ 得 $(1+2+1)e^{x}=4e^{x}$，故 $c=4$。","src":"2019 年数三真题","subOf":{"id":"m3-2019-3","item":"整题（2019 年 一(3)：已知微分方程 的通解为 ，则 依次为（ ））"}},{"q":"（2020 数三）设函数 $y=f(x)$ 满足 $y''+2y'+5y=0$，$f(0)=1,\\ f'(0)=-1$，求 $f(x)$ 的表达式。","a":"特征方程 $r^{2}+2r+5=0$，解得 $r=-1\\pm2i$，故$$f(x)=e^{-x}(C_{1}\\cos2x+C_{2}\\sin2x)$$由 $f(0)=C_{1}=1$。$f'(x)=e^{-x}\\left[(-C_{1}+2C_{2})\\cos2x+(-C_{2}-2C_{1})\\sin2x\\right]$，由 $f'(0)=-C_{1}+2C_{2}=-1$ 得 $-1+2C_{2}=-1$，即 $C_{2}=0$。故$$f(x)=e^{-x}\\cos2x$$","src":"2020 年数三真题","subOf":{"id":"m3-2020-17","item":"整题（2020 年 三(17)：设函数 满足 ， ， .(Ⅰ) 求 的表达式.(Ⅱ)…）"}}],
    "ode05": {"q":"求微分方程 $y''-2y'=e^{x}$ 满足 $y(0)=1,\\ y'(0)=1$ 的特解","a":"特征方程 $r^{2}-2r=0$ 得 $r_{1}=0,\\ r_{2}=2$，齐次通解 $y=C_{1}+C_{2}e^{2x}$。设特解 $y^{*}=Ae^{x}$，代入得 $-Ae^{x}=e^{x}\\Rightarrow A=-1$，故通解 $y=C_{1}+C_{2}e^{2x}-e^{x}$。由 $y(0)=1$ 得 $C_{1}+C_{2}-1=1$；由 $y'(0)=1$ 得 $2C_{2}-1=1\\Rightarrow C_{2}=1,\\ C_{1}=1$。故$$y=1+e^{2x}-e^{x}$$","src":"2026 年数三真题","subOf":{"id":"m3-2026-14","item":"整题（2026 年 二(14)：已知微分方程 ，求满足 的解 ______。）"}},
    "multi01": {"q":"（2023 数三）已知函数 $f(x,y)$ 满足 $df(x,y)=\\dfrac{x\\,dy-y\\,dx}{x^{2}+y^{2}}$，$f(1,1)=\\dfrac{\\pi}{4}$，则 $f(\\sqrt3,3)=$ ____","a":"由 $\\dfrac{x\\,dy-y\\,dx}{x^{2}+y^{2}}=d\\left(\\arctan\\dfrac{y}{x}\\right)$，故 $f(x,y)=\\arctan\\dfrac{y}{x}+C$。由 $f(1,1)=\\arctan1+C=\\dfrac{\\pi}{4}+C=\\dfrac{\\pi}{4}$ 得 $C=0$。于是$$f(\\sqrt3,3)=\\arctan\\frac{3}{\\sqrt3}=\\arctan\\sqrt3=\\frac{\\pi}{3}$$","src":"2023 年数三真题","subOf":{"id":"m3-2023-12","item":"整题（2023 年 二(12)：已知函数 满足 ， ，则 ______.）"}},
    "multi02": {"q":"已知可导函数 $y=y(x)$ 由方程 $a\\,e^{x}+y^{2}+y-\\ln(1+x)\\cos y+b=0$ 确定，且 $y(0)=0,\\ y'(0)=0$。(1) 求 $a,b$ 的值；(2) 判断 $x=0$ 是否为 $y(x)$ 的极值点","a":"(1) 将 $x=0,y=0$ 代入方程得 $a+b=0$。方程两边对 $x$ 求导：$$a e^{x}+2yy'+y'-\\frac{\\cos y}{1+x}+\\ln(1+x)\\cdot y'\\sin y=0$$代入 $x=0,y=0,y'=0$ 得 $a-1=0$，故 $a=1,\\ b=-1$。(2) 再对 $x$ 求导，代入 $x=0,y=0,y'=0$ 并利用 $a=1$，得 $1+y''(0)+1=0$（两个 $1$ 分别来自 $e^{x}$ 项与 $\\frac{\\cos y}{1+x}$ 求导项），故 $y''(0)=-2<0$。由极值的第二充分条件，$x=0$ 为 $y(x)$ 的极大值点。","src":"2023 年数三真题","subOf":{"id":"m3-2023-17","item":"整题（2023 年 三(17)：已知可导函数 满足 ，且 ， 。 （Ⅰ）求 的值； …）"}},
    "dbi01": {"q":"设 $D=\\{(x,y)\\mid 0\\le x\\le1,\\ 0\\le y\\le1\\}$，计算 $\\iint_{D}\\frac{y}{(1+x^{2}+y^{2})^{3/2}}\\,dxdy$","a":"化为累次积分并先对 $y$ 积分：$$\\iint_{D}\\frac{y}{(1+x^{2}+y^{2})^{3/2}}dxdy=\\int_{0}^{1}dx\\int_{0}^{1}\\frac{y}{(1+x^{2}+y^{2})^{3/2}}dy$$内层 $\\int\\frac{y}{(1+x^{2}+y^{2})^{3/2}}dy=-(1+x^{2}+y^{2})^{-1/2}$，故原式$$=\\int_{0}^{1}\\left[\\frac{1}{\\sqrt{1+x^{2}}}-\\frac{1}{\\sqrt{2+x^{2}}}\\right]dx=\\left[\\ln\\left(x+\\sqrt{1+x^{2}}\\right)-\\ln\\left(x+\\sqrt{2+x^{2}}\\right)\\right]_{0}^{1}=\\ln\\frac{2+\\sqrt2}{1+\\sqrt3}$$","src":"2026 年数三真题","subOf":{"id":"m3-2026-20","item":"整题（2026 年 三(20)：设区域 ，求二重积分 。）"}},
    "la01": [{"q":"（2020 数三）行列式 $\\begin{vmatrix}a&0&-1&1\\\\0&a&1&-1\\\\-1&1&a&0\\\\1&-1&0&a\\end{vmatrix}=$____","a":"把第 2 行加到第 1 行、第 3 行加到第 4 行：$$\\begin{vmatrix}a&0&-1&1\\\\0&a&1&-1\\\\-1&1&a&0\\\\1&-1&0&a\\end{vmatrix}=\\begin{vmatrix}a&a&0&0\\\\0&a&1&-1\\\\-1&1&a&0\\\\0&0&a&a\\end{vmatrix}$$按第一行展开并化简（两 $3\\times3$ 行列式）得 $a^{2}(a^{2}-4)$。","src":"2020 年数三真题","subOf":{"id":"m3-2020-13","item":"整题"}},{"q":"（2025 数三）已知 $f(x)=\\begin{vmatrix}2x+1&3&2x+1&1\\\\2x&-3&4x&-2\\\\2x+1&2&2x+1&1\\\\2x&-4&4x&-2\\end{vmatrix}$，$g(x)=\\begin{vmatrix}2x+1&1&2x+1&3\\\\5x+1&-2&4x&-3\\\\0&1&2x+1&2\\\\2x&-2&4x&-4\\end{vmatrix}$，则方程 $f(x)=g(x)$ 的不同的根的个数为____","a":"对 $f(x)$：$r_1-r_3=(0,1,0,0)$，按第 1 行展开后剩下的 $3\\times3$ 行列式第 1、3 行相同，故 $f(x)\\equiv0$。对 $g(x)$：$r_1-r_3=(2x+1,0,0,1)$，按第 1 行展开得$$g(x)=(2x+1)\\begin{vmatrix}-2&4x&-3\\\\1&2x+1&2\\\\-2&4x&-4\\end{vmatrix}-\\begin{vmatrix}5x+1&-2&4x\\\\0&1&2x+1\\\\2x&-2&4x\\end{vmatrix}=-2x(4x+1)$$故 $f(x)=g(x)\\iff -2x(4x+1)=0$，有两个不同的根 $x=0,\\ x=-\\frac14$。","src":"2025 年数三真题","subOf":{"id":"m3-2025-15","item":"整题"}},{"q":"（2023 数三）已知线性方程组 $\\begin{cases}ax_1+x_3=1\\\\x_1+ax_2+x_3=0\\\\x_1+2x_2+ax_3=0\\\\ax_1+bx_2=2\\end{cases}$ 有解。若 $\\begin{vmatrix}a&0&1\\\\1&a&1\\\\1&2&a\\end{vmatrix}=4$，则 $\\begin{vmatrix}1&a&1\\\\1&2&a\\\\a&b&0\\end{vmatrix}=$____","a":"记 $D_1=\\begin{vmatrix}a&0&1\\\\1&a&1\\\\1&2&a\\end{vmatrix}=(a-1)^{2}(a+2)=4$，得 $a=2$ 或 $a=-1$。由方程组有解，第 4 行是前 3 行的线性组合 $r_4=2r_1+\\beta r_2+\\gamma r_3$（右端 $2=2\\cdot1+0+0$），解得 $b=-4$（$a=2$）或 $b=\\dfrac72$（$a=-1$），代入$$\\begin{vmatrix}1&a&1\\\\1&2&a\\\\a&b&0\\end{vmatrix}=a^{3}-2a+b(1-a)$$两种情况均得 $8$。","src":"2023 年数三真题","subOf":{"id":"m3-2023-15","item":"整题"}}],
    "la13": [{"q":"设 $A$ 为 3 阶矩阵，$\\Lambda=\\operatorname{diag}(1,-1,0)$，则 $A$ 的特征值为 $1,-1,0$ 的充分必要条件是什么？","a":"充分必要条件：$A$ 与 $\\Lambda$ 相似，即存在可逆矩阵 $P$，使 $A=P\\Lambda P^{-1}$。理由：3 阶矩阵 $A$ 有 3 个互异特征值 $1,-1,0$，故有 3 个线性无关的特征向量，从而可对角化，且相似于以其特征值为对角元的对角阵 $\\Lambda$；反之相似矩阵有相同特征值。\n注意：存在可逆 $P,Q$ 使 $A=P\\Lambda Q$ 是\"等价\"，存在可逆 $P$ 使 $A=P\\Lambda P^{T}$ 是\"合同\"，均非特征值条件。","src":"2022 年数三真题","subOf":{"id":"m3-2022-5","item":"整题（2022 年 一(5)：设 为 3 阶矩阵， ，则 的特征值为 的充分必要条…）"}},{"q":"（2025 数三）「$A^{3}-A^{2}$ 可对角化」是「$A$ 可对角化」的（ ）(A) 充分不必要 (B) 必要不充分 (C) 充分必要 (D) 既不充分也不必要","a":"若 $A$ 可对角化，则 $A$ 的多项式 $A^{3}-A^{2}=A^{2}(A-E)$ 也可对角化，故是必要条件。反之，取幂零 Jordan 块 $A=\\begin{pmatrix}0&1\\\\0&0\\end{pmatrix}$，则 $A^{2}=O$，$A^{3}-A^{2}=O$ 可对角化，但 $A$ 不可对角化，故不充分。选 (B)。","src":"2025 年数三真题","subOf":{"id":"m3-2025-6","item":"整题（2025 年 一(6)：设 为 3 阶矩阵，则「 可对角化」是「 可对角化」…）"}}],
    "dr09": {"q":"（2018 数三）设 $f(x)=\\cos\\sqrt{|x|}$，求 $f$ 在 $x=0$ 处的左、右导数，并判断 $f$ 在 $x=0$ 处是否可导。","a":"用 $1-\\cos u\\sim\\frac{u^{2}}{2}$：$$f_+'(0)=\\lim_{x\\to0^{+}}\\frac{\\cos\\sqrt{x}-1}{x}=\\lim_{x\\to0^{+}}\\frac{-\\frac{x}{2}}{x}=-\\frac12,\\qquad f_-'(0)=\\lim_{x\\to0^{-}}\\frac{\\cos\\sqrt{-x}-1}{x}=\\lim_{x\\to0^{-}}\\frac{\\frac{x}{2}}{x}=\\frac12$$左右导数不相等，故 $f$ 在 $x=0$ 处不可导（即当年选择题的 D 选项）。","src":"2018 年数三真题"},
    "int06": {"q":"（2024 数三）设 $I=\\int_{\\alpha}^{\\alpha+k\\pi}|\\sin x|\\,dx$，$k$ 为整数，则 $I$ 的值（ ）(A) 只与 $\\alpha$ 有关；(B) 只与 $k$ 有关；(C) 与 $\\alpha$ 和 $k$ 均有关；(D) 与 $\\alpha$ 和 $k$ 均无关","a":"$|\\sin x|$ 是以 $\\pi$ 为周期的函数，且 $\\int_{0}^{\\pi}|\\sin x|\\,dx=\\int_{0}^{\\pi}\\sin x\\,dx=2$。任意长度为 $k\\pi$ 的区间（无论起点如何）上 $|\\sin x|$ 的积分都等于 $k\\cdot2=2k$，仅取决于 $k$。故选 (B)。","src":"2024 年数三真题","subOf":{"id":"m3-2024-2","item":"整题（2024 年 一(2)：设 ， 为整数，则 的值（ ））"}},
    "int18": {"q":"（2022 数三）计算 $\\int_{0}^{2}\\dfrac{2x-4}{x^{2}+2x+4}\\,dx$","a":"$2x-4=(2x+2)-6$，故$$\\int\\frac{2x-4}{x^{2}+2x+4}dx=\\ln(x^{2}+2x+4)-6\\int\\frac{dx}{(x+1)^{2}+3}=\\ln(x^{2}+2x+4)-2\\sqrt3\\arctan\\frac{x+1}{\\sqrt3}$$代入上下限：$$\\text{原式}=\\ln\\frac{12}{4}-2\\sqrt3\\left(\\arctan\\sqrt3-\\arctan\\frac{1}{\\sqrt3}\\right)=\\ln3-2\\sqrt3\\cdot\\frac{\\pi}{6}=\\ln3-\\frac{\\sqrt3\\,\\pi}{3}$$","src":"2022 年数三真题","subOf":{"id":"m3-2022-12","item":"整题（2022 年 二(12)：______.）"}},
    "int19": {"q":"（2024 数三）计算 $\\int_{2}^{+\\infty}\\dfrac{5}{x^{4}+3x^{2}-4}\\,dx$","a":"$x^{4}+3x^{2}-4=(x^{2}-1)(x^{2}+4)$，设 $\\dfrac{5}{(x^{2}-1)(x^{2}+4)}=\\dfrac{A}{x^{2}-1}+\\dfrac{B}{x^{2}+4}$，解得 $A=1,\\ B=-1$。故$$\\int_{2}^{+\\infty}\\frac{5}{x^{4}+3x^{2}-4}dx=\\int_{2}^{+\\infty}\\frac{dx}{x^{2}-1}-\\int_{2}^{+\\infty}\\frac{dx}{x^{2}+4}=\\left[\\frac12\\ln\\frac{x-1}{x+1}-\\frac12\\arctan\\frac{x}{2}\\right]_{2}^{+\\infty}=\\frac12\\ln3-\\frac{\\pi}{8}$$","src":"2024 年数三真题","subOf":{"id":"m3-2024-12","item":"整题（2024 年 二(12)：______.）"}},
    "int21": {"q":"设 $f(x)=\\begin{cases}(x+1)\\cos x,&x>0\\\\ \\frac{1}{\\sqrt{1+x^{2}}},&x\\le0\\end{cases}$，求 $f(x)$ 的一个连续原函数 $F(x)$","a":"当 $x>0$ 时，$$\\int(x+1)\\cos x\\,dx=(x+1)\\sin x+\\cos x+C_{2}$$当 $x\\le0$ 时，$$\\int\\frac{1}{\\sqrt{1+x^{2}}}\\,dx=\\ln\\left(x+\\sqrt{1+x^{2}}\\right)+C_{1}$$由原函数在 $x=0$ 处连续：$F(0^{-})=C_{1}$，$F(0^{+})=1+C_{2}$，故 $C_{1}=1+C_{2}$。取 $C_{2}=0,\\ C_{1}=1$，得$$F(x)=\\begin{cases}(x+1)\\sin x+\\cos x,&x>0\\\\ \\ln\\left(x+\\sqrt{1+x^{2}}\\right)+1,&x\\le0\\end{cases}$$","src":"2023 年数三真题","subOf":{"id":"m3-2023-2","item":"整题（2023 年 一(2)：函数 的一个原函数为（ ））"}},
    "tay03": {"q":"（2023 数三）求 $\\lim_{x\\to\\infty}x^{2}\\left(2-x\\sin\\dfrac{1}{x}-\\cos\\dfrac{1}{x}\\right)$","a":"令 $t=\\dfrac1x\\to0$，用 $\\sin t=t-\\dfrac{t^{3}}{6}+o(t^{3})$、$\\cos t=1-\\dfrac{t^{2}}{2}+o(t^{2})$：$$2-x\\sin\\frac1x-\\cos\\frac1x=2-\\frac{\\sin t}{t}-\\cos t=2-\\left(1-\\frac{t^{2}}{6}\\right)-\\left(1-\\frac{t^{2}}{2}\\right)+o(t^{2})=\\frac23 t^{2}+o(t^{2})$$故$$\\lim_{x\\to\\infty}x^{2}\\left(2-x\\sin\\frac1x-\\cos\\frac1x\\right)=\\lim_{t\\to0}\\frac{\\frac23 t^{2}+o(t^{2})}{t^{2}}=\\frac23$$","src":"2023 年数三真题","subOf":{"id":"m3-2023-11","item":"整题"}},
    "ser05": {"q":"（2025 数三）已知 $k$ 为常数，判断级数 $\\sum_{n=1}^{\\infty}(-1)^{n}\\left[\\dfrac{1}{n}-\\ln\\left(1+\\dfrac{k}{n^{2}}\\right)\\right]$ 的敛散性（绝对收敛 / 条件收敛 / 发散）","a":"当 $n\\to\\infty$ 时 $\\ln\\left(1+\\dfrac{k}{n^{2}}\\right)\\sim\\dfrac{k}{n^{2}}$，故原级数 $=\\sum_{n=1}^{\\infty}\\dfrac{(-1)^{n}}{n}-k\\sum_{n=1}^{\\infty}\\dfrac{(-1)^{n}}{n^{2}}$。其中 $\\sum\\dfrac{(-1)^{n}}{n}$ 条件收敛（莱布尼茨），$\\sum\\dfrac{(-1)^{n}}{n^{2}}$ 绝对收敛（$p=2>1$），二者之和条件收敛，与 $k$ 取值无关。","src":"2025 年数三真题","subOf":{"id":"m3-2025-3","item":"整题（2025 年 一(3)：已知 为常数，则级数 （ ））"}},
    "ser12": {"q":"求幂级数 $\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{(2n)!}$ 的和函数","a":"由 $e^{x}=\\sum_{n=0}^{\\infty}\\frac{x^{n}}{n!}$ 与 $e^{-x}=\\sum_{n=0}^{\\infty}\\frac{(-x)^{n}}{n!}$，两式相加奇次项抵消：$$e^{x}+e^{-x}=2\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{(2n)!}$$故$$\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{(2n)!}=\\frac{e^{x}+e^{-x}}{2}=\\cosh x$$收敛半径 $R=+\\infty$。","src":"2023 年数三真题","subOf":{"id":"m3-2023-13","item":"整题（二(13)：幂级数 $\\sum x^{2n}/(2n)!$ 的和函数）"}},
    "ode04": {"q":"求差分方程 $\\Delta y_{t}=t$（即 $y_{t+1}-y_{t}=t$）的通解","a":"齐次方程 $y_{t+1}-y_{t}=0$ 的通解为 $y_{t}=C$。设非齐次特解 $y_{t}^{*}=At^{2}+Bt$，则$$\\Delta y_{t}^{*}=A[(t+1)^{2}-t^{2}]+B[(t+1)-t]=2At+(A+B)=t$$得 $A=\\frac12,\\ B=-\\frac12$，特解 $y_{t}^{*}=\\frac{t^{2}-t}{2}$。故通解$$y_{t}=C+\\frac{t(t-1)}{2}$$","src":"2021 年数三真题"},
    "multi04": {"q":"求函数 $u=xy+2yz$ 在约束条件 $x^{2}+y^{2}+z^{2}=10$ 下的最大值与最小值","a":"构造 $L=xy+2yz+\\lambda(x^{2}+y^{2}+z^{2}-10)$，令各偏导为零：$$L_{x}=y+2\\lambda x=0,\\quad L_{y}=x+2z+2\\lambda y=0,\\quad L_{z}=2y+2\\lambda z=0$$联立 $x^{2}+y^{2}+z^{2}=10$ 解得驻点，如 $(1,\\sqrt5,2)$、$(-1,-\\sqrt5,2)$、$(1,\\sqrt5,-2)$、$(-1,-\\sqrt5,-2)$、$(2\\sqrt2,0,-\\sqrt2)$、$(-2\\sqrt2,0,\\sqrt2)$，对应 $u$ 值分别为 $\\pm5\\sqrt5$ 与 $0$。由实际问题必存在最值，故最大值 $5\\sqrt5$，最小值 $-5\\sqrt5$。","src":"2010 年数三真题","subOf":{"id":"m3-2010-17","item":"整题（2010 年 三(17)：求函数 在约束条件 下的最大值和最小值.）"}},
    "multi05": [{"q":"（2021 数三）设函数 $f(x,y)$ 可微，且 $f(x+1,e^{x})=x(x+1)^{2}$，$f(x,x^{2})=2x^{2}\\ln x$，则 $df(1,1)=$（ ）(A) $dx+dy$ (B) $dx-dy$ (C) $dy$ (D) $-dy$","a":"两式分别对 $x$ 求导（复合函数链式法则）：$$f_1(x+1,e^x)+e^{x}f_2(x+1,e^x)=(x+1)^2+2x(x+1)$$$$f_1(x,x^2)+2x f_2(x,x^2)=4x\\ln x+2x$$分别取 $x=0$ 与 $x=1$（两处都涉及 $f(1,1)$）：$$f_1(1,1)+f_2(1,1)=1,\\qquad f_1(1,1)+2f_2(1,1)=2$$解得 $f_1(1,1)=0,\\ f_2(1,1)=1$，故 $df(1,1)=dy$，选 (C)。","src":"2021 年数三真题","subOf":{"id":"m3-2021-4","item":"整题（2021 年 一(4)：设函数 可微，且 ， ，则 （ ））"}},{"q":"（2016 数三）设 $z=z(x,y)$ 由方程 $(x+1)z-y^{2}=x^{2}f(x-z,y)$ 确定，其中 $f$ 具有连续偏导数，求 $dz\\big|_{(0,1)}$。","a":"由原方程取 $x=0,y=1$ 得 $z(0,1)=1$。两边分别对 $x,y$ 求偏导：$$z+(x+1)z_x=2xf+x^{2}f_1'(1-z_x),\\qquad (x+1)z_y-2y=x^{2}\\bigl[-f_1'z_y+f_2'\\bigr]$$代入 $x=0,y=1,z=1$ 得 $z_x(0,1)=-1,\\ z_y(0,1)=2$，故$$dz\\big|_{(0,1)}=-dx+2dy$$","src":"2016 年数三真题","subOf":{"id":"m3-2016-11","item":"整题（2016 年 二(11)：设函数 可微， 由方程 确定，则 ______.）"}}],
    "dbi03": {"q":"设 $f(x)$ 连续，交换 $\\int_{0}^{1}dy\\int_{0}^{y}f(x)\\,dx$ 的积分次序并计算","a":"积分区域为 $0\\le x\\le y\\le1$，交换次序：$$\\int_{0}^{1}dy\\int_{0}^{y}f(x)\\,dx=\\int_{0}^{1}dx\\int_{x}^{1}f(x)\\,dy=\\int_{0}^{1}(1-x)f(x)\\,dx$$","src":"2025 年数三真题","subOf":{"id":"m3-2025-4","item":"整题（2025 年 一(4)：设函数 连续，则 （ ））"}},
    "la08": {"q":"（2024 数三）设 $A=\\begin{pmatrix}a+1&b&3\\\\a&\\frac{b}{2}&1\\\\1&1&2\\end{pmatrix}$，$M_{ij}$ 为 $a_{ij}$ 的余子式，若 $|A|=-\\dfrac12$ 且 $-M_{21}+M_{22}-M_{23}=0$，则（ ）(A) $a=1$ 或 $a=-\\dfrac32$；(B) $a=0$ 或 $a=\\dfrac32$；(C) $b=1$ 或 $b=-\\dfrac12$；(D) $b=-1$ 或 $a=\\dfrac12$","a":"代数余子式 $A_{ij}=(-1)^{i+j}M_{ij}$，故 $-M_{21}+M_{22}-M_{23}=A_{21}+A_{22}+A_{23}$，它等于把 $A$ 的第 2 行换成 $(1,1,1)$ 后按第 2 行展开的行列式：$$\\begin{vmatrix}a+1&b&3\\\\1&1&1\\\\1&1&2\\end{vmatrix}=\\begin{vmatrix}a+1&b&3\\\\1&1&1\\\\0&0&1\\end{vmatrix}=a+1-b=0$$故 $b=a+1$。对 $|A|$ 先作 $r_{1}-r_{2}$ 再作 $r_{1}-r_{3}$：$$|A|=\\begin{vmatrix}a+1&b&3\\\\a&\\frac b2&1\\\\1&1&2\\end{vmatrix}=\\begin{vmatrix}0&\\frac b2-1&0\\\\a&\\frac b2&1\\\\1&1&2\\end{vmatrix}=-\\left(\\frac b2-1\\right)(2a-1)=-\\frac12$$即 $\\left(\\dfrac b2-1\\right)(2a-1)=\\dfrac12$。代入 $b=a+1$ 得 $\\dfrac{a-1}{2}(2a-1)=\\dfrac12$，即 $2a^{2}-3a=0$，故 $a=0$ 或 $a=\\dfrac32$，选 (B)。","src":"2024 年数三真题","subOf":{"id":"m3-2024-7","item":"整题（2024 年 一(7)：设 ， 为 的余子式，若 且 ，则（ ））"}},
    "la10": {"q":"设 $\\alpha$ 为 3 维单位列向量，$E$ 为 3 阶单位矩阵，判断 $E-\\alpha\\alpha^{T}$ 是否可逆","a":"因 $\\alpha^{T}\\alpha=1$，秩为 $1$ 的矩阵 $\\alpha\\alpha^{T}$ 的三个特征值为 $1,0,0$（其迹 $\\mathrm{tr}(\\alpha\\alpha^{T})=\\alpha^{T}\\alpha=1$）。故 $E-\\alpha\\alpha^{T}$ 的三个特征值为 $0,1,1$，于是$$|E-\\alpha\\alpha^{T}|=0\\times1\\times1=0$$所以 $E-\\alpha\\alpha^{T}$ 不可逆。","src":"2017 年数三真题","a2":"由 $\\alpha^T\\alpha=1$，得$$(E-\\alpha\\alpha^T)\\alpha=\\alpha-\\alpha(\\alpha^T\\alpha)=\\alpha-\\alpha=0$$即非零向量 $\\alpha$ 满足 $(E-\\alpha\\alpha^T)\\alpha=0$，故 $E-\\alpha\\alpha^T$ 有非零解、不可逆，一行即证。"},
    "la12": {"q":"设 $A$ 是 3 阶实对称矩阵，$E$ 为 3 阶单位矩阵，若 $A^{2}+A=2E$ 且 $|A|=4$，求二次型 $x^{T}Ax$ 的规范形","a":"设 $\\lambda$ 为 $A$ 的特征值，由 $A^{2}+A=2E$ 得 $\\lambda^{2}+\\lambda=2$，即 $\\lambda=1$ 或 $-2$。又三个特征值之积 $=|A|=4$，故三个特征值只能为 $1,-2,-2$。于是二次型 $x^{T}Ax$ 的正惯性指数为 $1$、负惯性指数为 $2$，规范形为$$y_{1}^{2}-y_{2}^{2}-y_{3}^{2}$$","src":"2019 年数三真题","subOf":{"id":"m3-2019-6","item":"整题（2019 年 一(6)：设 是 3 阶实对称矩阵， 是 3 阶单位矩阵. 若…）"}},
    "la14": {"q":"（2011 数三）设 $A$ 为 3 阶实对称矩阵，$A$ 的各行元素之和为 $3$，且 $r(A)=1$，则二次型 $x^{T}Ax$ 在正交变换下的标准形为____","a":"各行元素之和为 $3$，故 $A(1,1,1)^{T}=3(1,1,1)^{T}$，$3$ 是特征值。又 $r(A)=1$ 且 $A$ 为实对称矩阵，故另两个特征值为 $0,0$。正交变换下标准形的系数即特征值，故标准形为$$3y_{1}^{2}$$","src":"2011 年数三真题"},
    "la17": {"q":"（2011 数三）设 $A$ 为 3 阶非零矩阵，$\\eta_1,\\eta_2,\\eta_3$ 是 $Ax=\\beta\\ (\\beta\\ne0)$ 的三个线性无关的解，写出 $Ax=\\beta$ 的通解。","a":"$\\eta_2-\\eta_1,\\ \\eta_3-\\eta_1$ 是 $Ax=0$ 的两个线性无关的解，故 $3-r(A)\\ge2$，得 $r(A)\\le1$；又 $A\\ne O$ 得 $r(A)=1$，故 $Ax=0$ 的基础解系恰含 $2$ 个向量。又 $\\dfrac{\\eta_2+\\eta_3}{2}$ 是 $Ax=\\beta$ 的特解，通解为$$x=\\frac{\\eta_2+\\eta_3}{2}+k_1(\\eta_2-\\eta_1)+k_2(\\eta_3-\\eta_1)\\quad(k_1,k_2\\in\\mathbb R)$$","src":"2011 年数三真题"},
    "ineq04": {"q":"（2010 数三）设 $a_{n}=\\int_{0}^{1}\\bigl[\\ln(1+x)\\bigr]^{n}dx\\ (n=1,2,\\cdots)$。(Ⅰ) 证明 $0<a_{n}<\\dfrac{1}{n+1}$；(Ⅱ) 求 $\\lim_{n\\to\\infty}a_{n}$。","a":"(Ⅰ) 当 $0<x<1$ 时由 $\\ln(1+x)<x$ 得 $0<[\\ln(1+x)]^{n}<x^{n}$，故$$0<a_{n}<\\int_{0}^{1}x^{n}dx=\\frac{1}{n+1}$$(Ⅱ) 由夹逼准则，$0<a_n<\\dfrac1{n+1}\\to0$，故 $\\lim_{n\\to\\infty}a_{n}=0$。","src":"2010 年数三真题"},
    "lim06": {"q":"（2015 数三）求极限 $\\lim_{x\\to0}\\dfrac{\\ln(\\cos x)}{x^{2}}$","a":"用 $\\ln(1+u)\\sim u$ 与 $1-\\cos x\\sim\\dfrac{x^{2}}{2}$：$$\\ln(\\cos x)=\\ln\\bigl[1+(\\cos x-1)\\bigr]\\sim\\cos x-1\\sim-\\frac{x^{2}}{2}$$故$$\\lim_{x\\to0}\\frac{\\ln(\\cos x)}{x^{2}}=-\\frac{1}{2}$$","src":"2015 年数三真题","subOf":{"id":"m3-2015-9","item":"整题"}},
    "lim08": {"q":"（2011 数三）求极限 $\\lim_{x\\to0}\\dfrac{\\sqrt{1+2\\sin x}-1-x}{x\\ln(1+x)}$","a":"展开：$$\\sqrt{1+2\\sin x}=1+\\frac{1}{2}(2\\sin x)-\\frac{1}{8}(2\\sin x)^{2}+o(x^{2})=1+\\sin x-\\frac{\\sin^{2}x}{2}+o(x^{2})$$故 $\\sqrt{1+2\\sin x}-1-x=\\sin x-\\dfrac{\\sin^{2}x}{2}-x=-\\dfrac{x^{2}}{2}+o(x^{2})$。又 $\\ln(1+x)\\sim x$，所以$$\\lim_{x\\to0}\\frac{\\sqrt{1+2\\sin x}-1-x}{x\\ln(1+x)}=\\lim_{x\\to0}\\frac{-\\frac{x^{2}}{2}+o(x^{2})}{x^{2}}=-\\frac{1}{2}$$","src":"2011 年数三真题","subOf":{"id":"m3-2011-15","item":"整题（2011 年 三(15)：求极限 .）"}},
    "lim10": [{"q":"（2016 数三）求极限 $\\lim_{x\\to0}(\\cos 2x+2x\\sin x)^{\\frac{1}{x^{4}}}$","a":"这是 $1^{\\infty}$ 型。由 $\\cos2x=1-2x^{2}+\\dfrac{2}{3}x^{4}+o(x^{4})$、$2x\\sin x=2x^{2}-\\dfrac{1}{3}x^{4}+o(x^{4})$ 得$$\\cos2x+2x\\sin x=1+\\frac{x^{4}}{3}+o(x^{4})$$故 $\\ln(\\cos2x+2x\\sin x)\\sim\\dfrac{x^{4}}{3}$，原式 $=e^{\\frac13}$。","src":"2016 年数三真题","subOf":{"id":"m3-2016-15","item":"整题"}},{"q":"（2022 数三）求极限 $\\lim_{x\\to0}\\left(\\dfrac{1+e^{x}}{2}\\right)^{\\cot x}$","a":"这是 $1^{\\infty}$ 型。由 $e^{x}-1\\sim x$：$$\\ln\\frac{1+e^{x}}{2}=\\ln\\left(1+\\frac{e^{x}-1}{2}\\right)\\sim\\frac{e^{x}-1}{2}\\sim\\frac{x}{2}$$又 $\\cot x\\sim\\dfrac1x$，故对数极限 $=\\dfrac12$，原式 $=e^{\\frac12}=\\sqrt{e}$。","src":"2022 年数三真题","subOf":{"id":"m3-2022-11","item":"整题"}}],
    "lim16": {"q":"设 $f(x)=\\lim_{n\\to\\infty}\\frac{1+x}{1+x^{2n}}$，讨论 $f(x)$ 在 $x=1$ 与 $x=-1$ 处的连续性","a":"当 $|x|<1$ 时 $x^{2n}\\to0$，故 $f(x)=1+x$；当 $|x|>1$ 时 $x^{2n}\\to\\infty$，故 $f(x)=0$；且 $f(1)=1,\\ f(-1)=0$。在 $x=-1$ 处：$$\\lim_{x\\to-1^{-}}f(x)=0,\\quad\\lim_{x\\to-1^{+}}f(x)=\\lim_{x\\to-1^{+}}(1+x)=0=f(-1)$$故连续。在 $x=1$ 处：$$\\lim_{x\\to1^{-}}f(x)=2,\\quad\\lim_{x\\to1^{+}}f(x)=0$$左右极限不相等，故 $f(x)$ 在 $x=1$ 处不连续（跳跃间断点）。","src":"2024 年数三真题"},
    "lim17": {"q":"（2020 数三）设 $f(x)=\\dfrac{e^{\\frac{1}{x+1}}\\ln|1+x|}{(e^{x}-1)(x-2)}$，则 $f(x)$ 的第二类间断点的个数为（ ）(A) 1 (B) 2 (C) 3 (D) 4","a":"间断点只可能是 $x=-1,0,2$（$x=1$ 处除数分母均非零，$f(1)$ 有定义，非间断点）。$x=-1$：$e^{1/(x+1)}\\to\\infty$，$\\ln|1+x|\\to-\\infty$，$f\\to-\\infty$，第二类；$x=0$：由 $e^{x}-1\\sim x$、$\\ln(1+x)\\sim x$ 得 $\\lim_{x\\to0}f(x)=\\lim_{x\\to0}\\dfrac{e\\cdot x}{(x)(-2)}=-\\dfrac{e}{2}$，为可去间断点（第一类）；$x=2$：分母趋于 $0$ 而分子 $e^{1/3}\\ln3$ 有限非零，$f\\to\\infty$，第二类。故第二类间断点有 $2$ 个，选 (B)。","src":"2020 年数三真题","subOf":{"id":"m3-2020-2","item":"整题（2020 年 一(2)：函数 的第二类间断点的个数为（ ））"}},
    "inf09": {"q":"已知 $\\lim_{x\\to0}\\frac{\\sqrt{1+f(x)\\sin 2x}-1}{e^{3x}-1}=2$，求 $\\lim_{x\\to0}f(x)$","a":"当 $x\\to0$ 时，$\\sqrt{1+u}-1\\sim\\frac12 u$，故 $\\sqrt{1+f(x)\\sin2x}-1\\sim\\frac12 f(x)\\sin2x$；又 $\\sin2x\\sim2x$、$e^{3x}-1\\sim3x$。故$$2=\\lim_{x\\to0}\\frac{\\frac12 f(x)\\cdot2x}{3x}=\\lim_{x\\to0}\\frac{f(x)}{3}\\ \\Rightarrow\\ \\lim_{x\\to0}f(x)=6$$","src":"2016 年数三真题","subOf":{"id":"m3-2016-9","item":"整题（2016 年 二(9)：已知函数 满足 ，则 ______.）"}},
    "inf10": {"q":"（2026 数三）$\\lim_{x\\to0}\\dfrac{1}{x}\\left(\\dfrac{\\sqrt{1+x^{2}}}{\\sin x}-\\dfrac{1}{\\tan x}\\right)=$____","a":"$$\\frac{\\sqrt{1+x^{2}}}{\\sin x}-\\frac{1}{\\tan x}=\\frac{\\sqrt{1+x^{2}}-\\cos x}{\\sin x}$$用 $\\sqrt{1+x^{2}}=1+\\frac{x^{2}}{2}+o(x^{2})$、$\\cos x=1-\\frac{x^{2}}{2}+o(x^{2})$ 得分子 $\\sqrt{1+x^{2}}-\\cos x=x^{2}+o(x^{2})$，又 $\\sin x\\sim x$，故$$\\text{原式}=\\lim_{x\\to0}\\frac{x^{2}+o(x^{2})}{x\\cdot x}=1$$","src":"2026 年数三真题","subOf":{"id":"m3-2026-12","item":"整题（2026 年 二(12)：______。）"}},
    "inf11": {"q":"当 $x\\to0$ 时，$x-\\tan x$ 与 $x^{k}$ 是同阶无穷小，求 $k$","a":"由 $\\tan x=x+\\frac{x^{3}}{3}+o(x^{3})$ 得 $x-\\tan x=-\\frac{x^{3}}{3}+o(x^{3})\\sim-\\frac{x^{3}}{3}$，故 $x-\\tan x$ 与 $x^{3}$ 同阶，$k=3$。","src":"2019 年数三真题","subOf":{"id":"m3-2019-1","item":"整题（2019 年 一(1)：当 时，若 与 是同阶无穷小，则 （ ））"}},
    "mvt04": {"q":"（2023 数三）设函数 $f(x)$ 在 $[-a,a]$ 上具有 2 阶连续导数，证明：(Ⅰ) 若 $f(0)=0$，则存在 $\\xi\\in(-a,a)$，使 $f''(\\xi)=\\dfrac{1}{a^{2}}[f(a)+f(-a)]$；(Ⅱ) 若 $f(x)$ 在 $(-a,a)$ 内取得极值，则存在 $\\eta\\in(-a,a)$，使 $|f''(\\eta)|\\ge\\dfrac{1}{2a^{2}}|f(a)-f(-a)|$","a":"(Ⅰ) 由泰勒公式（$f(0)=0$）：$$f(a)=f'(0)a+\\frac{f''(\\xi_{1})}{2}a^{2},\\qquad f(-a)=-f'(0)a+\\frac{f''(\\xi_{2})}{2}a^{2}$$其中 $\\xi_{1}\\in(0,a),\\ \\xi_{2}\\in(-a,0)$。两式相加得 $f(a)+f(-a)=\\dfrac{f''(\\xi_{1})+f''(\\xi_{2})}{2}a^{2}$。因 $f''$ 连续，由介值定理存在 $\\xi\\in(\\xi_{2},\\xi_{1})$ 使 $f''(\\xi)=\\dfrac{f''(\\xi_{1})+f''(\\xi_{2})}{2}=\\dfrac{f(a)+f(-a)}{a^{2}}$。(Ⅱ) 设 $f$ 在 $x_{0}\\in(-a,a)$ 取极值，则 $f'(x_{0})=0$。由泰勒公式：$$f(a)=f(x_{0})+\\frac{f''(\\xi_{1})}{2}(a-x_{0})^{2},\\qquad f(-a)=f(x_{0})+\\frac{f''(\\xi_{2})}{2}(a+x_{0})^{2}$$相减得 $f(a)-f(-a)=\\dfrac12\\left[f''(\\xi_{1})(a-x_{0})^{2}-f''(\\xi_{2})(a+x_{0})^{2}\\right]$。取 $|f''(\\eta)|=\\max\\{|f''(\\xi_{1})|,|f''(\\xi_{2})|\\}$，则$$|f(a)-f(-a)|\\le\\frac{|f''(\\eta)|}{2}\\left[(a-x_{0})^{2}+(a+x_{0})^{2}\\right]=|f''(\\eta)|(a^{2}+x_{0}^{2})\\le2a^{2}|f''(\\eta)|$$故 $|f''(\\eta)|\\ge\\dfrac{1}{2a^{2}}|f(a)-f(-a)|$。","src":"2023 年数三真题","subOf":{"id":"m3-2023-20","item":"整题"}},
    "ser09": {"q":"（2019 数三）$\\lim_{n\\to\\infty}\\left(\\dfrac{1}{1\\cdot2}+\\dfrac{1}{2\\cdot3}+\\cdots+\\dfrac{1}{n(n+1)}\\right)=$____","a":"裂项 $\\dfrac{1}{k(k+1)}=\\dfrac1k-\\dfrac1{k+1}$，前 $N$ 项和$$S_{N}=\\left(1-\\frac12\\right)+\\left(\\frac12-\\frac13\\right)+\\cdots+\\left(\\frac1N-\\frac1{N+1}\\right)=1-\\frac{1}{N+1}$$故 $\\lim_{n\\to\\infty}S_{n}=1$。","src":"2019 年数三真题","subOf":{"id":"m3-2019-9","item":"整题"}},
    "ser11": {"q":"（2020 数三）设幂级数 $\\sum_{n=1}^{\\infty}n a_{n}(x-2)^{n}$ 的收敛区间为 $(-2,6)$，则 $\\sum_{n=1}^{\\infty}a_{n}(x+1)^{2n}$ 的收敛区间为（ ）(A) $(-2,6)$ (B) $(-3,1)$ (C) $(-5,3)$ (D) $(-17,15)$","a":"$\\sum na_n(x-2)^n$ 的中心为 $2$、半径为 $4$，故 $\\sum a_n u^n$ 的收敛半径 $R=4$（乘因子 $n$ 不改变半径）。令 $u=(x+1)^{2}$：$|(x+1)^{2}|<4\\Rightarrow |x+1|<2\\Rightarrow -3<x<1$，收敛区间 $(-3,1)$，选 (B)。","src":"2020 年数三真题","subOf":{"id":"m3-2020-4","item":"整题"}},
    "la07": {"q":"（2025 数三）已知 $A$ 是 $m\\times n$ 矩阵，$\\beta$ 是 $m$ 维非零向量。若 $A$ 有 $k$ 阶非零子式，则（ ）(A) 当 $k=m$ 时 $Ax=\\beta$ 有解；(B) 当 $k=m$ 时 $Ax=\\beta$ 无解；(C) 当 $k<m$ 时 $Ax=\\beta$ 有解；(D) 当 $k<m$ 时 $Ax=\\beta$ 无解","a":"非零子式的最高阶数即矩阵的秩，故 $k$ 阶非零子式意味着 $r(A)\\ge k$。当 $k=m$ 时，$r(A)=m$（$m\\times n$ 矩阵的秩不超过行数 $m$），即 $A$ 行满秩，增广矩阵 $(A\\mid\\beta)$ 的秩也等于 $m=r(A)$，故 $Ax=\\beta$ 必有解，选 (A)。","src":"2025 年数三真题","subOf":{"id":"m3-2025-5","item":"整题（2025 年 一(5)：已知 是 的矩阵， 是 维非零向量。若 有 阶非零子…）"}},
    "la09": {"q":"（2025 数三）设 $A=\\begin{pmatrix}1&2\\\\-2&-a\\end{pmatrix}$，$B=\\begin{pmatrix}1&0\\\\1&a\\end{pmatrix}$，若 $f(x,y)=|xA+yB|$ 是正定二次型，则 $a$ 的取值范围是（ ）","a":"$$xA+yB=\\begin{pmatrix}x+y&2x\\\\-2x+y&-ax+ay\\end{pmatrix}$$故$$f(x,y)=\\begin{vmatrix}x+y&2x\\\\-2x+y&a(y-x)\\end{vmatrix}=(4-a)x^{2}-2xy+a\\,y^{2}$$对应对称矩阵 $\\begin{pmatrix}4-a&-1\\\\-1&a\\end{pmatrix}$ 正定：$4-a>0$ 且 $(4-a)a-1>0$，即 $a<4$ 且 $a^{2}-4a+1<0$，解得 $a\\in(2-\\sqrt3,\\ 2+\\sqrt3)$。","src":"2025 年数三真题","subOf":{"id":"m3-2025-7","item":"整题（2025 年 一(7)：设矩阵 ， ，若 是正定二次型，则 的取值范围是（ …）"}},
    "la11": {"q":"设 $A$ 是 4 阶矩阵，$A^{*}$ 是 $A$ 的伴随矩阵，若线性方程组 $Ax=0$ 的基础解系中只有 2 个向量，求 $r(A^{*})$","a":"由 $Ax=0$ 的基础解系含 $n-r(A)=2$ 个向量，得 $r(A)=4-2=2$。因 $r(A)=2<3=n-1$，此时 $A$ 的所有 $n-1$ 阶子式全为 $0$，故 $A^{*}=O$，即$$r(A^{*})=0$$","src":"2019 年数三真题","subOf":{"id":"m3-2019-5","item":"整题（2019 年 一(5)：设 是 4 阶矩阵， 是 的伴随矩阵，若线性方程组 …）"}},
    "la16": {"q":"（2023 数三）已知 $\\alpha_{1}=\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$，$\\alpha_{2}=\\begin{pmatrix}2\\\\1\\\\1\\end{pmatrix}$，$\\beta_{1}=\\begin{pmatrix}2\\\\5\\\\9\\end{pmatrix}$，$\\beta_{2}=\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$。若 $\\gamma$ 既可由 $\\alpha_{1},\\alpha_{2}$ 线性表示，也可由 $\\beta_{1},\\beta_{2}$ 线性表示，则 $\\gamma=$（ ）(A) $k(3,3,4)^{T}$；(B) $k(3,5,10)^{T}$；(C) $k(-1,1,2)^{T}$；(D) $k(1,5,8)^{T}$","a":"设 $\\gamma=x_{1}\\alpha_{1}+x_{2}\\alpha_{2}=x_{3}\\beta_{1}+x_{4}\\beta_{2}$，即 $x_{1}\\alpha_{1}+x_{2}\\alpha_{2}-x_{3}\\beta_{1}-x_{4}\\beta_{2}=0$。对 $(\\alpha_{1},\\alpha_{2},-\\beta_{1},-\\beta_{2})=\\begin{pmatrix}1&2&-2&-1\\\\2&1&-5&0\\\\3&1&-9&-1\\end{pmatrix}$ 作行变换得行最简形 $\\begin{pmatrix}1&0&0&3\\\\0&1&0&-1\\\\0&0&1&1\\end{pmatrix}$，通解 $x_{1}=-3x_{4},\\ x_{2}=x_{4},\\ x_{3}=-x_{4}$。故$$\\gamma=x_{1}\\alpha_{1}+x_{2}\\alpha_{2}=k(1,5,8)^{T}\\ (k\\in\\mathbb R)$$选 (D)。","src":"2023 年数三真题","subOf":{"id":"m3-2023-7","item":"整题（2023 年 一(7)：已知向量 ， ， ， 。若 既可由 线性表示，也可由…）"}},
    "ext01": {"q":"（2020 数三）设 $\\lim_{x\\to a}\\dfrac{f(x)-a}{x-a}=b$，则 $\\lim_{x\\to a}\\dfrac{\\sin f(x)-\\sin a}{x-a}=$（ ）(A) $b\\sin a$ (B) $b\\cos a$ (C) $b\\sin f(a)$ (D) $b\\cos f(a)$","a":"由题设 $f(x)-a=b(x-a)+o(x-a)$，故 $f(x)\\to a$。用 $\\sin f(x)-\\sin a=\\cos a\\,[f(x)-a]+o(f(x)-a)$：$$\\lim_{x\\to a}\\frac{\\sin f(x)-\\sin a}{x-a}=\\cos a\\cdot\\lim_{x\\to a}\\frac{f(x)-a}{x-a}=b\\cos a$$选 (B)。","src":"2020 年数三真题","subOf":{"id":"m3-2020-1","item":"整题（2020 年 一(1)：设 ，则 （ ））"}},
    "ext03": {"q":"（2022 数三）设 $\\alpha(x),\\ \\beta(x)$ 是当 $x\\to0$ 时的无穷小，判断下列命题的正误：① $\\alpha\\sim\\beta\\Rightarrow\\alpha^{2}\\sim\\beta^{2}$；② $\\alpha^{2}\\sim\\beta^{2}\\Rightarrow\\alpha\\sim\\beta$；③ $\\alpha\\sim\\beta\\Rightarrow\\alpha-\\beta=o(\\alpha)$；④ $\\alpha-\\beta=o(\\alpha)\\Rightarrow\\alpha\\sim\\beta$。正确的是____","a":"① 真：$\\dfrac{\\alpha^{2}}{\\beta^{2}}=\\left(\\dfrac{\\alpha}{\\beta}\\right)^{2}\\to1$。② 假：取 $\\alpha=x,\\ \\beta=-x$，$\\alpha^{2}\\sim\\beta^{2}$ 但 $\\alpha\\nsim\\beta$。③ 真：$\\dfrac{\\alpha-\\beta}{\\alpha}=1-\\dfrac{\\beta}{\\alpha}\\to0$。④ 真：$\\dfrac{\\alpha-\\beta}{\\alpha}\\to0\\Rightarrow\\dfrac{\\beta}{\\alpha}\\to1$。故正确的是 ①③④。","src":"2022 年数三真题"},
    "ext04": {"q":"（2013 数三）设函数 $f(x)$ 在 $[0,+\\infty)$ 上可导，$f(0)=0$，且 $\\lim_{x\\to+\\infty}f(x)=2$。证明：(Ⅰ) 存在 $a>0$，使得 $f(a)=1$；(Ⅱ) 对 (Ⅰ) 中的 $a$，存在 $\\xi\\in(0,a)$，使得 $f'(\\xi)=\\dfrac1a$。","a":"(Ⅰ) 因 $\\lim_{x\\to+\\infty}f(x)=2>1$，存在 $X>0$ 使 $f(X)>1$；又 $f(0)=0<1$，$f$ 在 $[0,X]$ 上连续，由介值定理存在 $a\\in(0,X)$ 使 $f(a)=1$。(Ⅱ) $f$ 在 $[0,a]$ 上满足拉格朗日中值定理条件：存在 $\\xi\\in(0,a)$ 使$$f'(\\xi)=\\frac{f(a)-f(0)}{a-0}=\\frac{1-0}{a}=\\frac1a$$","src":"2013 年数三真题","subOf":{"id":"m3-2013-19","item":"整题（2013 年 三(19)：设函数 在 上可导， 且 。证明： （1）存在 ，使…）"}},
    "ext05": [{"q":"（2019 数三）设 $f(x)=\\begin{cases}x^{2x},&x>0\\\\xe^{x}+1,&x\\le0\\end{cases}$，求 $f'(x)$ 并求 $f(x)$ 的极值。","a":"$x>0$：$f'(x)=2x^{2x}(\\ln x+1)$；$x<0$：$f'(x)=e^{x}(x+1)$。由 $\\lim_{x\\to0^{+}}\\dfrac{x^{2x}-1}{x}=\\lim\\dfrac{2x\\ln x}{x}=-\\infty$，$f'(0)$ 不存在。令 $f'(x)=0$ 得驻点 $x=-1$ 与 $x=\\frac1e$。极小值 $f(-1)=1-\\frac1e$、$f\\left(\\frac1e\\right)=e^{-\\frac2e}$，极大值 $f(0)=1$。","src":"2019 年数三真题","subOf":{"id":"m3-2019-15","item":"整题（2019 年 三(15)：已知函数 求 ，并求 的极值。）"}},{"q":"（2019 数三）曲线 $y=x\\sin x+2\\cos x$ 在 $\\left(-\\dfrac{3\\pi}{2},\\dfrac{3\\pi}{2}\\right)$ 内的拐点坐标为____","a":"$$y'=\\sin x+x\\cos x-2\\sin x=x\\cos x-\\sin x,\\qquad y''=\\cos x-x\\sin x-\\cos x=-x\\sin x$$由 $y''=0$ 得 $x=0$ 或 $\\sin x=0$，即 $x=-\\pi,0,\\pi$。在 $x=\\pm\\pi$ 两侧 $y''=-x\\sin x$ 变号，为拐点；在 $x=0$ 附近 $-x\\sin x\\sim-x^{2}$，两侧同号（均小于 $0$），故 $(0,2)$ 不是拐点。于是拐点为 $(-\\pi,-2)$ 与 $(\\pi,-2)$。","src":"2019 年数三真题"}],
    "ext06": [{"q":"（2022 数三）设 $y(x)$ 是微分方程 $y'+\\dfrac{1}{2\\sqrt{x}}y=2+\\sqrt{x}$ 满足 $y(1)=3$ 的解，求曲线 $y=y(x)$ 的渐近线。","a":"由一阶线性通解公式：$$y=e^{-\\sqrt{x}}\\left[\\int(2+\\sqrt{x})\\,e^{\\sqrt{x}}\\,dx+C\\right]$$令 $u=\\sqrt{x}$，则 $\\int(2+u)e^{u}\\cdot2u\\,du=2u^{2}e^{u}+C$，故$$y=e^{-\\sqrt{x}}\\left(2x\\,e^{\\sqrt{x}}+C\\right)=2x+Ce^{-\\sqrt{x}}$$由 $y(1)=3$ 得 $C=e$，即 $y=2x+e^{1-\\sqrt{x}}$。因 $\\lim_{x\\to+\\infty}[y-2x]=\\lim e^{1-\\sqrt{x}}=0$，故斜渐近线为 $y=2x$（无铅直、水平渐近线）。","src":"2022 年数三真题","subOf":{"id":"m3-2022-17","item":"整题（2022 年 三(17)：设函数 是微分方程 的满足条件 的解，求曲线 的渐近…）"}},{"q":"（2026 数三）曲线 $y=xe^{1/x}$ 的渐近线（ ）(A) 无水平渐近线、无铅直渐近线；(B) 有水平渐近线、无铅直渐近线；(C) 无水平渐近线、有铅直渐近线；(D) 有水平渐近线、有铅直渐近线","a":"当 $x\\to0^{+}$ 时 $e^{1/x}\\to+\\infty$，故 $xe^{1/x}\\to+\\infty$，$x=0$ 为铅直渐近线；当 $x\\to0^{-}$ 时 $e^{1/x}\\to0$，$xe^{1/x}\\to0$。又 $x\\to+\\infty$ 时 $e^{1/x}\\to1$，$y\\sim x$，存在斜渐近线 $y=x+1$，无水平渐近线。故选 (C)。","src":"2026 年数三真题"},{"q":"（2025 数三）设 $g(x)$ 是 $f(x)=\\dfrac{1}{2}\\ln\\dfrac{3+x}{3-x}$ 的反函数，则曲线 $y=g(x)$ 的渐近线方程为____","a":"令 $y=f(x)$，则 $2y=\\ln\\dfrac{3+x}{3-x}$，解得 $x=\\dfrac{3(e^{2y}-1)}{e^{2y}+1}$，故$$g(x)=\\frac{3(e^{2x}-1)}{e^{2x}+1}$$当 $x\\to+\\infty$ 时 $e^{2x}\\to+\\infty$，$g(x)\\to3$；当 $x\\to-\\infty$ 时 $e^{2x}\\to0$，$g(x)\\to-3$。故 $y=g(x)$ 的水平渐近线为$$y=3\\quad\\text{与}\\quad y=-3$$","src":"2025 年数三真题","subOf":{"id":"m3-2025-11","item":"整题（二(11)：反函数 $g(x)$ 的渐近线方程）"}}],
    "ext07": [{"q":"（2024 数三）某商品价格 $P=\\begin{cases}25-0.25Q,&Q\\le20\\\\35-0.75Q,&Q>20\\end{cases}$，总成本 $C=150+5Q+0.25Q^{2}$，求利润最大值。","a":"$Q\\le20$：利润 $L=(25-0.25Q)Q-C=20Q-0.5Q^{2}-150$，$L'=20-Q=0\\Rightarrow Q=20$，$L(20)=50$。$Q>20$：$L=(35-0.75Q)Q-C=30Q-Q^{2}-150$，$L'=30-2Q<0$（当 $Q>20$），故在 $(20,+\\infty)$ 递减。所以最大利润 $=50$ 万元。","src":"2024 年数三真题","subOf":{"id":"m3-2024-14","item":"整题（2024 年 二(14)：设某商品价格 其中 为产量，总成本函数 ，求利润的最…）"}},{"q":"（2022 数三）设某产品的产量 $Q$ 由资本投入量 $x$ 和劳动投入量 $y$ 决定，生产函数 $Q=12x^{\\frac12}y^{\\frac16}$，该产品的销售单价 $P$ 与产量 $Q$ 的关系为 $P=1160-1.5Q$。若单位资本投入和单位劳动投入的价格分别为 $6$ 和 $8$，求利润最大时的产量。","a":"成本 $C=6x+8y$，收益 $R=PQ=(1160-1.5Q)Q$，故利润$$L=13920\\,x^{\\frac12}y^{\\frac16}-216\\,x\\,y^{\\frac13}-6x-8y$$$$L_x=6960\\,x^{-\\frac12}y^{\\frac16}-216\\,y^{\\frac13}-6,\\qquad L_y=2320\\,x^{\\frac12}y^{-\\frac56}-72\\,x\\,y^{-\\frac23}-8$$令 $L_x=L_y=0$ 解得唯一驻点 $(x,y)=(256,64)$（实际问题最大利润必在驻点取得）。此时$$Q=12\\sqrt{256}\\cdot\\sqrt[6]{64}=12\\times16\\times2=384$$","src":"2022 年数三真题","subOf":{"id":"m3-2022-18","item":"整题"}},{"q":"（2024 数三）设 $t>0$，平面区域 $D$ 由曲线 $y=xe^{-2x}$ 与直线 $x=t,\\ x=2t$ 及 $x$ 轴围成，面积为 $S(t)$，求 $S(t)$ 的最大值。","a":"$$S(t)=\\int_{t}^{2t}xe^{-2x}dx$$由 $\\int xe^{-2x}dx=-\\dfrac{e^{-2x}}{4}(2x+1)$，得$$S(t)=\\frac{e^{-2t}}{4}(2t+1)-\\frac{e^{-4t}}{4}(4t+1)$$$$S'(t)=te^{-4t}(4-e^{2t})$$令 $S'(t)=0$ 得 $e^{2t}=4$，即 $t=\\ln2$。当 $0<t<\\ln2$ 时 $S'>0$；当 $t>\\ln2$ 时 $S'<0$，故 $t=\\ln2$ 为最大值点，$$S_{\\max}=S(\\ln2)=\\frac{4\\ln2+3}{64}$$","src":"2024 年数三真题","subOf":{"id":"m3-2024-19","item":"整题（2024 年 三(19)：设 ，平面区域 由曲线 与直线 ， 及 轴围成，记区…）"}}],
    "ext08": {"q":"（2019 数三）商品 $A$ 的需求量 $Q_{A}=500-P_{A}^{2}-P_{A}P_{B}+2P_{B}^{2}$，当 $P_{A}=10,\\ P_{B}=20$ 时，$A$ 的需求量对自身价格的弹性 $\\eta_{AA}$ 为____","a":"$$\\eta_{AA}=-\\frac{P_A}{Q_A}\\cdot\\frac{\\partial Q_A}{\\partial P_A}=-\\frac{10}{1000}\\cdot(-2P_A-P_B)\\Big|_{P_A=10,\\,P_B=20}=\\frac{10}{1000}\\times40=0.4$$","src":"2019 年数三真题","subOf":{"id":"m3-2019-12","item":"整题（2019 年 二(12)：以 、 分别表示 A、B 两个商品的价格，设商品 A…）"}},
    "ext10": {"q":"（2019 数三）设 $a_{n}=\\int_{0}^{1}x^{n}\\sqrt{1-x^{2}}\\,dx\\ (n=0,1,2,\\cdots)$。(Ⅰ) 证明数列 $\\{a_{n}\\}$ 单调递减，且 $a_{n}=\\dfrac{n-1}{n+2}\\,a_{n-2}\\ (n\\ge2)$；(Ⅱ) 求 $\\lim_{n\\to\\infty}\\dfrac{a_{n}}{a_{n-1}}$。","a":"(Ⅰ) 在 $(0,1)$ 内 $x^{n+1}\\sqrt{1-x^{2}}<x^{n}\\sqrt{1-x^{2}}$，故 $a_{n+1}<a_{n}$，$\\{a_n\\}$ 单调递减。对 $a_{n}$ 分部积分（$u=x^{n-1},\\ dv=x\\sqrt{1-x^{2}}dx$）：$$a_{n}=\\frac{n-1}{3}\\int_{0}^{1}x^{n-2}(1-x^{2})^{3/2}dx=\\frac{n-1}{3}(a_{n-2}-a_{n})$$解得 $a_{n}=\\dfrac{n-1}{n+2}a_{n-2}$。(Ⅱ) 因 $\\{a_n\\}$ 单调递减，$a_{n}\\le a_{n-1}$；又 $a_{n-1}\\le a_{n-2}=\\dfrac{n+2}{n-1}a_{n}$，故$$\\frac{n-1}{n+2}\\le\\frac{a_{n}}{a_{n-1}}\\le1$$由夹逼准则，$\\lim_{n\\to\\infty}\\dfrac{a_{n}}{a_{n-1}}=1$。","src":"2019 年数三真题","subOf":{"id":"m3-2019-19","item":"整题（2019 年 三(19)：设 。 （Ⅰ）证明数列 单调递减，且 ； （Ⅱ）求 …）"}},
    "ext13": {"q":"（2023 数三）设 $f(x,y)=\\ln(y+|x\\sin y|)$，则（ ）(A) $\\frac{\\partial f}{\\partial x}\\big|_{(0,1)}$ 不存在，$\\frac{\\partial f}{\\partial y}\\big|_{(0,1)}$ 存在；(B) 前者存在、后者不存在；(C) 均存在；(D) 均不存在","a":"固定 $y=1$：$f(x,1)=\\ln(1+|x|\\sin1)$，在 $x=0$ 处含 $|x|$，左右导数分别为 $\\sin1$ 与 $-\\sin1$，故 $\\frac{\\partial f}{\\partial x}\\big|_{(0,1)}$ 不存在。固定 $x=0$：$f(0,y)=\\ln y$，$\\frac{\\partial f}{\\partial y}\\big|_{(0,1)}=\\frac1y\\big|_{y=1}=1$ 存在。故选 (A)。","src":"2023 年数三真题"},
    "ext14": [{"q":"设 $z=z(x,y)$ 由方程 $x-az=e^{y+az}$（$a$ 为非零常数）确定，求 $\\frac{\\partial z}{\\partial x}-\\frac{\\partial z}{\\partial y}$","a":"令 $F=x-az-e^{y+az}=0$，则$$F_{x}=1,\\quad F_{y}=-e^{y+az},\\quad F_{z}=-a-ae^{y+az}=-a(1+e^{y+az})$$由隐函数求偏导公式：$$\\frac{\\partial z}{\\partial x}=-\\frac{F_{x}}{F_{z}}=\\frac{1}{a(1+e^{y+az})},\\qquad \\frac{\\partial z}{\\partial y}=-\\frac{F_{y}}{F_{z}}=-\\frac{e^{y+az}}{a(1+e^{y+az})}$$故$$\\frac{\\partial z}{\\partial x}-\\frac{\\partial z}{\\partial y}=\\frac{1+e^{y+az}}{a(1+e^{y+az})}=\\frac{1}{a}$$","src":"2026 年数三真题","subOf":{"id":"m3-2026-2","item":"整题（2026 年 一(2)：设 由方程 （ 是非零常数）确定，则（ ））"}},{"q":"（2024 数三）设 $z=z(x,y)$ 由 $z+e^{x}-y\\ln(1+z^{2})=0$ 确定，求 $\\left(\\dfrac{\\partial^{2}z}{\\partial x^{2}}+\\dfrac{\\partial^{2}z}{\\partial y^{2}}\\right)\\Big|_{(0,0)}$","a":"令 $F=z+e^{x}-y\\ln(1+z^{2})=0$。代入 $x=y=0$ 得 $z(0,0)=-1$。$$F_{x}=e^{x},\\quad F_{y}=-\\ln(1+z^{2}),\\quad F_{z}=1-\\frac{2yz}{1+z^{2}}$$在 $(0,0,-1)$：$F_{z}=1$，故 $z_{x}=-1,\\ z_{y}=\\ln2$。再由 $F_{x}+F_{z}z_{x}=0$ 对 $x$ 求导：$F_{xx}+2F_{xz}z_{x}+F_{zz}z_{x}^{2}+F_{z}z_{xx}=0$，代入 $F_{xx}=1,\\ F_{xz}=0,\\ F_{zz}=0$ 得 $z_{xx}=-1$。同理对 $F_{y}+F_{z}z_{y}=0$ 对 $y$ 求导，代入 $F_{yy}=0,\\ F_{yz}=\\frac{-2z}{1+z^{2}}=1,\\ F_{zz}=0$ 得 $z_{yy}=-2\\ln2$。故原式 $=-(1+2\\ln2)$。","src":"2024 年数三真题","subOf":{"id":"m3-2024-18","item":"整题（2024 年 三(18)：函数 由 确定，求 。）"}},{"q":"（2025 数三）设 $z=z(x,y)$ 由 $z+\\ln z-\\int_{y}^{x}x e^{-t^{2}}dt=1$ 确定，求 $\\dfrac{\\partial^{2}z}{\\partial x^{2}}\\Big|_{(1,1)}$。","a":"代入 $x=y=1$：$z+\\ln z-\\int_1^1=1$，得 $z(1,1)=1$。令 $F=z+\\ln z-\\int_{y}^{x}x e^{-t^{2}}dt-1=0$。对 $x$ 求偏导：$$z_{x}\\left(1+\\frac1z\\right)-\\left[\\int_{y}^{x}e^{-t^{2}}dt+x e^{-x^{2}}\\right]=0$$在 $(1,1,1)$：$\\int_1^1=0$，得 $2z_{x}-e^{-1}=0$，故 $z_{x}=\\dfrac{1}{2e}$。再对 $x$ 求偏导：$$z_{xx}\\left(1+\\frac1z\\right)-\\frac{z_{x}^{2}}{z^{2}}-\\left(2e^{-x^{2}}-2x^{2}e^{-x^{2}}\\right)=0$$在 $(1,1,1)$：$z_{x}=\\dfrac{1}{2e}$，括号内 $=2e^{-1}-2e^{-1}=0$，得$$2z_{xx}-\\frac{1}{4e^{2}}=0\\quad\\Rightarrow\\quad z_{xx}=\\frac{1}{8e^{2}}$$","src":"2025 年数三真题","subOf":{"id":"m3-2025-14","item":"整题（2025 年 二(14)：已知函数 由 确定，则 ______。）"}}],
    "ext16": {"q":"（2023 数三）已知 $a_n<b_n$。若级数 $\\sum a_n$ 与 $\\sum b_n$ 均收敛，则「$\\sum a_n$ 绝对收敛」是「$\\sum b_n$ 绝对收敛」的（ ）(A) 充分必要条件 (B) 充分不必要 (C) 必要不充分 (D) 既不充分也不必要","a":"令 $c_n=b_n-a_n>0$，则 $\\sum c_n=\\sum b_n-\\sum a_n$ 收敛且为正项级数，故绝对收敛。于是 $b_n=a_n+c_n$、$a_n=b_n-c_n$，分别有$$|b_n|\\le|a_n|+c_n,\\qquad |a_n|\\le|b_n|+c_n$$故 $\\sum|a_n|$ 收敛 $\\iff$ $\\sum|b_n|$ 收敛，选 (A)。","src":"2023 年数三真题"},
    "ext17": [{"q":"（2016 数三）求幂级数 $\\sum_{n=0}^{\\infty}\\frac{x^{2n+2}}{(n+1)(2n+1)}$ 的收敛域及和函数。","a":"由比值判别法：$\\dfrac{u_{n+1}}{u_n}\\to x^{2}$，故 $|x|<1$ 收敛、$|x|>1$ 发散；$x=\\pm1$ 时级数为 $\\sum\\dfrac{1}{(n+1)(2n+1)}$，与 $\\sum\\dfrac{1}{n^{2}}$ 同敛散，收敛。收敛域 $[-1,1]$。设 $S(x)=\\sum_{n=0}^{\\infty}\\dfrac{x^{2n+2}}{(n+1)(2n+1)}$，则$$S''(x)=2\\sum_{n=0}^{\\infty}x^{2n}=\\frac{2}{1-x^{2}}$$由 $S'(0)=S(0)=0$ 积分两次：$$S'(x)=\\ln(1+x)-\\ln(1-x),\\quad S(x)=(1+x)\\ln(1+x)+(1-x)\\ln(1-x)$$","src":"2016 年数三真题","subOf":{"id":"m3-2016-19","item":"整题"}},{"q":"（2022 数三）求幂级数 $\\sum_{n=0}^{\\infty}\\frac{(-4)^{n}+1}{4^{n}(2n+1)}x^{2n}$ 的收敛域及和函数。","a":"比值判别：$\\left|\\dfrac{u_{n+1}}{u_n}\\right|\\to x^{2}$，故 $|x|<1$ 收敛；$x=\\pm1$ 时分别为 $\\sum\\dfrac{(-1)^n}{2n+1}$ 与 $\\sum\\dfrac{1}{2n+1}$ 的收敛组合，均收敛。收敛域 $[-1,1]$。记$$S(x)=S_1(x)+S_2(x),\\quad S_1=\\sum_{n=0}^{\\infty}\\frac{(-1)^{n}x^{2n}}{2n+1},\\quad S_2=\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{4^{n}(2n+1)}$$由 $\\sum(-1)^{n}\\dfrac{x^{2n+1}}{2n+1}=\\arctan x$、$\\sum\\dfrac{x^{2n}}{4^n}=\\dfrac{1}{1-x^{2}/4}$，得$$S(x)=\\frac{\\arctan x}{x}+\\frac{1}{x}\\ln\\frac{2+x}{2-x}\\ (x\\ne0),\\qquad S(0)=2$$","src":"2022 年数三真题","subOf":{"id":"m3-2022-20","item":"整题"}},{"q":"（2014 数三）求幂级数 $\\sum_{n=0}^{\\infty}(n+1)(n+3)x^{n}$ 的收敛域及和函数。","a":"比值判别：$\\dfrac{(n+2)(n+4)}{(n+1)(n+3)}\\to1$，故 $R=1$；$x=\\pm1$ 时通项不趋于 $0$，发散。收敛域 $(-1,1)$。设 $S(x)=\\sum(n+1)(n+3)x^{n}$，则$$\\int_{0}^{x}S(t)dt=\\sum(n+3)x^{n+1}=\\sum(n+2)x^{n+1}+\\sum x^{n+1}=\\left(\\frac{x^{2}}{1-x}\\right)'+\\frac{x}{1-x}=\\frac{3x-2x^{2}}{(1-x)^{2}}$$求导得$$S(x)=\\left(\\frac{3x-2x^{2}}{(1-x)^{2}}\\right)'=\\frac{3-x}{(1-x)^{3}}$$","src":"2014 年数三真题","subOf":{"id":"m3-2014-18","item":"整题"}}],
    "ext19": {"q":"（2017 数三）差分方程 $y_{t+1}-2y_{t}=2^{t}$ 的通解为____","a":"齐次方程 $y_{t+1}-2y_t=0$ 的通解为 $Y_t=A\\cdot2^t$。因右端 $2^{t}$ 与齐次解同形，设特解 $y_t^*=k\\,t\\,2^{t}$，代入得$$k(t+1)2^{t+1}-2k\\,t\\,2^{t}=2^{t}\\ \\Rightarrow\\ k=\\frac12$$故通解$$y_t=A\\cdot2^{t}+\\frac{t}{2}2^{t}=A\\cdot2^{t}+t\\cdot2^{t-1}$$","src":"2017 年数三真题","subOf":{"id":"m3-2017-10","item":"整题（2017 年 二(10)：差分方程 的通解为 ______.）"}},
    "ms02": {"q":"（2025 数三）设 $f(x)=\\int_0^x e^{t^{2}}\\sin t\\,dt$，$g(x)=\\left(\\int_0^x e^{t^{2}}dt\\right)\\sin^{2}x$，则（ ）(A) $x=0$ 是 $f,g$ 的极值点；(B) $x=0$ 是 $f$ 的极值点，$(0,0)$ 是 $g$ 的拐点；(C) $x=0$ 是 $f$ 的极值点，$(0,0)$ 是 $f$ 的拐点；(D) $(0,0)$ 是 $f,g$ 的拐点","a":"$f'(x)=e^{x^{2}}\\sin x$，在 $x=0$ 两侧 $f'$ 由负变正，故 $x=0$ 是 $f$ 的极小值点。又 $F(x)=\\int_0^x e^{t^{2}}dt\\sim x+\\dfrac{x^{3}}{3}$，$\\sin^{2}x\\sim x^{2}$，故 $g(x)=F(x)\\sin^{2}x\\sim x^{3}$（$x\\to0$），为奇函数型三次，$(0,0)$ 为 $g$ 的拐点。故选 (B)。","src":"2025 年数三真题"},
    "ms03": {"q":"（2021 数三）二次型 $f(x_1,x_2,x_3)=(x_1+x_2)^{2}+(x_2+x_3)^{2}-(x_3-x_1)^{2}$ 的正惯性指数与负惯性指数依次为（ ）(A) $2,0$；(B) $1,1$；(C) $2,1$；(D) $1,2$","a":"$f$ 对应的对称矩阵为$$A=\\begin{pmatrix}0&1&1\\\\1&2&1\\\\1&1&0\\end{pmatrix}$$由 $|\\lambda E-A|=-(\\lambda-3)\\lambda(\\lambda+1)$ 得特征值 $3,0,-1$，故正惯性指数 $1$、负惯性指数 $1$，选 (B)。","src":"2021 年数三真题","subOf":{"id":"m3-2021-5","item":"整题"}},
    "tp01": {"q":"（2020 数三）已知 $a,b$ 为常数，若 $\\left(1+\\dfrac1n\\right)^{n}-e$ 与 $\\dfrac{b}{n^{a}}$ 在 $n\\to+\\infty$ 时是等价无穷小，求 $a,b$。","a":"令 $x=\\dfrac1n\\to0$，则 $\\left(1+\\dfrac1n\\right)^{n}=(1+x)^{1/x}=e^{\\frac{\\ln(1+x)}{x}}$。由 $\\ln(1+x)=x-\\dfrac{x^{2}}{2}+o(x^{2})$ 得 $\\dfrac{\\ln(1+x)}{x}=1-\\dfrac{x}{2}+o(x)$，故$$(1+x)^{1/x}=e\\cdot e^{-x/2+o(x)}=e\\left(1-\\frac{x}{2}+o(x)\\right)=e-\\frac{e}{2}x+o(x)$$于是 $\\left(1+\\dfrac1n\\right)^{n}-e=-\\dfrac{e}{2n}+o\\left(\\dfrac1n\\right)$。与 $\\dfrac{b}{n^{a}}$ 等价，得 $a=1,\\ b=-\\dfrac{e}{2}$。","src":"2020 年数三真题","subOf":{"id":"m3-2020-15","item":"整题（2020 年 三(15)：已知 ， 为常数，若 与 在 时是等价无穷小，求 ，…）"}},
    "tp02": {"q":"（2019 数三）求曲线 $y=e^{-x}\\sin x\\ (x\\ge0)$ 与 $x$ 轴之间图形的面积。","a":"分部积分两次得$$\\int e^{-x}\\sin x\\,dx=-\\frac{e^{-x}}{2}(\\sin x+\\cos x)+C$$在 $[n\\pi,(n+1)\\pi]$ 上 $|\\sin x|=(-1)^{n}\\sin x$，故$$\\int_{n\\pi}^{(n+1)\\pi}e^{-x}|\\sin x|\\,dx=(-1)^{n}\\int_{n\\pi}^{(n+1)\\pi}e^{-x}\\sin x\\,dx=\\frac12\\left(e^{-n\\pi}+e^{-(n+1)\\pi}\\right)$$于是总面积（几何级数求和）$$S=\\sum_{n=0}^{\\infty}\\frac12\\left(e^{-n\\pi}+e^{-(n+1)\\pi}\\right)=\\frac12\\cdot\\frac{1+e^{-\\pi}}{1-e^{-\\pi}}=\\frac{e^{\\pi}+1}{2(e^{\\pi}-1)}$$","src":"2019 年数三真题","subOf":{"id":"m3-2019-18","item":"整题（2019 年 三(18)：求曲线 与 轴之间图形的面积。）"}},
    "tp03": {"q":"（2025 数三）设 $f(x)$ 在 $(a,b)$ 内可导。证明：$f'(x)$ 在 $(a,b)$ 内严格单调增加 ⟺ 对任意 $a<x_1<x_2<x_3<b$，有 $\\dfrac{f(x_2)-f(x_1)}{x_2-x_1}<\\dfrac{f(x_3)-f(x_2)}{x_3-x_2}$。","a":"（Ⅰ）设 $f'$ 严格增加。对任意 $x_1<x_2<x_3$，由拉格朗日中值定理，存在 $\\xi_1\\in(x_1,x_2),\\ \\xi_2\\in(x_2,x_3)$ 使$$\\frac{f(x_2)-f(x_1)}{x_2-x_1}=f'(\\xi_1),\\qquad \\frac{f(x_3)-f(x_2)}{x_3-x_2}=f'(\\xi_2)$$因 $x_1<\\xi_1<x_2<\\xi_2<x_3$ 且 $f'$ 严格增，故 $f'(\\xi_1)<f'(\\xi_2)$，即证。\n\n（Ⅱ）设不等式对一切 $x_1<x_2<x_3$ 成立。对任意 $u<v$，取 $h>0$ 使 $u<u+h<v<v+h<b$，分别对 $(u,u+h,v)$ 与 $(u,v,v+h)$ 用题设得$$\\frac{f(u+h)-f(u)}{h}<\\frac{f(v)-f(u+h)}{v-u-h},\\qquad \\frac{f(v)-f(u)}{v-u}<\\frac{f(v+h)-f(v)}{h}$$令 $h\\to0^{+}$，由可导性得 $f'(u)\\le\\dfrac{f(v)-f(u)}{v-u}\\le f'(v)$，故 $f'$ 单调不减。若 $f'$ 不严格增，则存在 $c<d$ 使 $f'(c)=f'(d)$，由单调不减知 $f'$ 在 $[c,d]$ 上恒为常数，从而 $f$ 在 $[c,d]$ 上为线性函数；取 $c<x_1<x_2<x_3<d$，两割线斜率相等，与题设严格不等式矛盾。故 $f'$ 严格增加。","src":"2025 年数三真题","subOf":{"id":"m3-2025-20","item":"整题（2025 年 三(20)：设函数 在区间 内可导，证明导函数 在 内严格单调增…）"}},
    "tp04": {"q":"（2023 数三）设矩阵 $A$ 满足：对任意 $x_1,x_2,x_3$ 有 $A\\begin{pmatrix}x_1\\\\x_2\\\\x_3\\end{pmatrix}=\\begin{pmatrix}x_1+x_2+x_3\\\\2x_1-x_2+x_3\\\\x_2-x_3\\end{pmatrix}$。(Ⅰ) 求 $A$；(Ⅱ) 求可逆矩阵 $P$ 与对角矩阵 $\\Lambda$，使 $P^{-1}AP=\\Lambda$。","a":"(Ⅰ) 分别取 $(x_1,x_2,x_3)=e_1,e_2,e_3$，得各列为 $Ae_1=(1,2,0)^{T},\\ Ae_2=(1,-1,1)^{T},\\ Ae_3=(1,1,-1)^{T}$，故$$A=\\begin{pmatrix}1&1&1\\\\2&-1&1\\\\0&1&-1\\end{pmatrix}$$\n\n(Ⅱ) $|\\lambda E-A|=\\begin{vmatrix}\\lambda-1&-1&-1\\\\-2&\\lambda+1&-1\\\\0&-1&\\lambda+1\\end{vmatrix}=(\\lambda-2)(\\lambda+1)(\\lambda+2)$，特征值为 $\\lambda_1=2,\\ \\lambda_2=-1,\\ \\lambda_3=-2$（互异，必可对角化）。解 $(\\lambda_i E-A)x=0$：$$\\lambda=2:\\ \\alpha_1=(4,3,1)^{T};\\qquad \\lambda=-1:\\ \\alpha_2=(1,0,-2)^{T};\\qquad \\lambda=-2:\\ \\alpha_3=(0,1,-1)^{T}$$取$$P=\\begin{pmatrix}4&1&0\\\\3&0&1\\\\1&-2&-1\\end{pmatrix}\\ \\Longrightarrow\\ P^{-1}AP=\\operatorname{diag}(2,-1,-2)$$","src":"2023 年数三真题","subOf":{"id":"m3-2023-21","item":"整题（2023 年 三(21)：设矩阵 满足：对任意 ，均有 。 （Ⅰ）求 ； （Ⅱ…）"}},
    "tp05": {"q":"（2021 数三）设 $n$ 为正整数，$y=y_n(x)$ 是微分方程 $xy'-(n+1)y=0$ 的满足 $y_n(1)=\\dfrac{1}{n(n+1)}$ 的解。(Ⅰ) 求 $y_n(x)$；(Ⅱ) 求级数 $\\sum_{n=1}^{\\infty}y_n(x)$ 的收敛域及和函数。","a":"(Ⅰ) 分离变量 $\\dfrac{dy}{y}=\\dfrac{n+1}{x}dx$，得 $y=Cx^{n+1}$；由 $y_n(1)=\\dfrac1{n(n+1)}$ 得 $C=\\dfrac1{n(n+1)}$，故 $y_n(x)=\\dfrac{x^{n+1}}{n(n+1)}$。\n\n(Ⅱ) 设 $S(x)=\\sum_{n=1}^{\\infty}\\dfrac{x^{n+1}}{n(n+1)}$。由比值判别法收敛半径 $R=1$；端点 $x=1$ 时 $\\sum\\dfrac1{n(n+1)}=1$ 收敛，$x=-1$ 时 $\\sum\\dfrac{(-1)^{n+1}}{n(n+1)}$ 绝对收敛，故收敛域 $[-1,1]$。由 $\\dfrac1{n(n+1)}=\\dfrac1n-\\dfrac1{n+1}$：$$S(x)=\\sum_{n=1}^{\\infty}\\frac{x^{n+1}}{n}-\\sum_{n=1}^{\\infty}\\frac{x^{n+1}}{n+1}=x\\sum_{n=1}^{\\infty}\\frac{x^n}{n}-\\left[\\sum_{n=1}^{\\infty}\\frac{x^n}{n}-x\\right]$$由 $-\\ln(1-x)=\\sum_{n=1}^{\\infty}\\dfrac{x^n}{n}\\ (|x|<1)$ 得$$S(x)=-x\\ln(1-x)+\\ln(1-x)+x=(1-x)\\ln(1-x)+x\\ (|x|<1)$$由 $S$ 在 $[-1,1]$ 连续，$S(1)=\\lim_{x\\to1^{-}}S(x)=1$，$S(-1)=2\\ln2-1$。故$$S(x)=\\begin{cases}(1-x)\\ln(1-x)+x,&x\\in[-1,1)\\\\1,&x=1\\end{cases}$$","src":"2021 年数三真题","subOf":{"id":"m3-2021-20","item":"整题"}},
    "tp06": {"q":"（2021 数三）求函数 $f(x,y)=2\\ln|x|+\\dfrac{(x-1)^{2}+y^{2}}{2x^{2}}$ 的极值。","a":"$$f_{x}=\\frac{2x^{2}+x-1-y^{2}}{x^{3}},\\qquad f_{y}=\\frac{y}{x^{2}}$$由 $f_y=0$ 得 $y=0$；代入 $f_x=0$ 得 $(2x-1)(x+1)=0$，驻点为 $(-1,0)$ 与 $(\\tfrac12,0)$。$$A=f_{xx}=\\frac{-2x^{2}-2x+3+3y^{2}}{x^{4}},\\quad B=f_{xy}=-\\frac{2y}{x^{3}},\\quad C=f_{yy}=\\frac{1}{x^{2}}$$在 $(-1,0)$：$A=3,\\ B=0,\\ C=1$，$\\Delta=AC-B^{2}=3>0$ 且 $A>0$，极小值 $f(-1,0)=2$；在 $(\\tfrac12,0)$：$A=24,\\ B=0,\\ C=4$，$\\Delta=96>0$ 且 $A>0$，极小值 $f(\\tfrac12,0)=\\dfrac12-2\\ln2$。","src":"2021 年数三真题","subOf":{"id":"m3-2021-18","item":"整题"}},
    "tp07": {"q":"（2025 数三）微分方程 $xy'-y+x^{2}e^{x}=0$ 满足 $y(1)=-e$ 的解为 $y=$____","a":"方程化为 $y'-\\dfrac1x y=-x\\,e^{x}$（一阶线性）。由通解公式：$$y=e^{\\int\\frac1x dx}\\left[\\int(-x\\,e^{x})\\,e^{-\\int\\frac1x dx}\\,dx+C\\right]=x\\left[\\int(-e^{x})\\,dx+C\\right]=x\\left(-e^{x}+C\\right)$$由 $y(1)=-e+C=-e$ 得 $C=0$，故 $y=-x\\,e^{x}$。（快捷法：原方程即 $\\left(\\dfrac yx\\right)'=\\dfrac{xy'-y}{x^{2}}=-e^{x}$，积分得 $\\dfrac yx=-e^{x}+C$，同得 $y=-xe^{x}$。）","src":"2025 年数三真题","subOf":{"id":"m3-2025-13","item":"整题（2025 年 二(13)：微分方程 满足条件 的解为 ______。）"}},
    "tp08": [{"q":"（2024 数三）设 $D$ 由 $xy=\\frac13,\\ xy=3,\\ y=\\frac{x}{3},\\ y=3x$ 围成，计算 $\\iint_{D}(1+x-y)\\,dxdy$。","a":"区域 $D$ 关于直线 $y=x$ 对称，被积函数中 $x-y$ 为反对称，故 $\\iint_D(x-y)dxdy=0$，只需算 $D$ 的面积。令 $u=xy,\\ v=\\dfrac yx$，则 $u\\in[\\frac13,3],\\ v\\in[\\frac13,3]$，且$$\\frac{\\partial(x,y)}{\\partial(u,v)}=\\frac{1}{2v}$$故$$\\iint_D(1+x-y)dxdy=\\iint_D dxdy=\\int_{1/3}^{3}du\\int_{1/3}^{3}\\frac{dv}{2v}=\\frac{8}{3}\\cdot\\frac{1}{2}\\cdot2\\ln3=\\frac{8}{3}\\ln3$$","src":"2024 年数三真题","subOf":{"id":"m3-2024-17","item":"整题（2024 年 三(17)：区域 位于第一象限，由 ， ， ， 围成，计算 。）"}},{"q":"（2024 数三）设 $f(x,y)$ 连续，则 $\\int_{\\pi/6}^{\\pi/2}dx\\int_{\\sin x}^{1}f(x,y)\\,dy=$（ ）(A) $\\int_{1/2}^{1}dy\\int_{\\pi/6}^{\\arcsin y}f(x,y)\\,dx$ (B) $\\int_{1/2}^{1}dy\\int_{\\arcsin y}^{\\pi/2}f(x,y)\\,dx$ (C) $\\int_{0}^{1/2}dy\\int_{\\pi/6}^{\\arcsin y}f(x,y)\\,dx$ (D) $\\int_{0}^{1/2}dy\\int_{\\arcsin y}^{\\pi/2}f(x,y)\\,dx$","a":"区域为 $\\pi/6\\le x\\le\\pi/2,\\ \\sin x\\le y\\le1$，即 $\\dfrac12\\le y\\le1,\\ \\pi/6\\le x\\le\\arcsin y$，故$$\\int_{\\pi/6}^{\\pi/2}dx\\int_{\\sin x}^{1}f(x,y)dy=\\int_{1/2}^{1}dy\\int_{\\pi/6}^{\\arcsin y}f(x,y)\\,dx$$选 (A)。","src":"2024 年数三真题","subOf":{"id":"m3-2024-3","item":"整题（2024 年 一(3)：已知 连续，则 （ ））"}},{"q":"（2013 数三）设平面区域 $D$ 由直线 $y=\\frac{x}{3},\\ y=3x$ 及 $x+y=8$ 围成，计算 $\\iint_{D}x^{2}\\,dxdy$。","a":"$D=\\{(x,y)\\mid 0\\le x\\le2,\\ x/3\\le y\\le3x\\}\\cup\\{(x,y)\\mid 2\\le x\\le6,\\ x/3\\le y\\le8-x\\}$，故$$\\iint_D x^{2}dxdy=\\int_{0}^{2}x^{2}\\left(3x-\\frac{x}{3}\\right)dx+\\int_{2}^{6}x^{2}\\left(8-x-\\frac{x}{3}\\right)dx$$$$=\\frac{8}{3}\\int_{0}^{2}x^{3}dx+\\left[\\frac{8x^{3}}{3}-\\frac{x^{4}}{3}\\right]_{2}^{6}=\\frac{32}{3}+(144-16)=\\frac{416}{3}$$","src":"2013 年数三真题","subOf":{"id":"m3-2013-17","item":"整题（2013 年 三(17)：设平面区域 由直线 及 围成，计算 。）"}},{"q":"（2025 数三）设 $D=\\{(x,y)\\mid y^{2}\\le x,\\ x^{2}\\le y\\}$，计算 $\\iint_{D}(x-y+1)^{2}\\,dxdy$。","a":"区域由 $x=y^{2}$ 与 $y=x^{2}$ 围成，即 $0\\le x\\le1,\\ x^{2}\\le y\\le\\sqrt{x}$。$$\\iint_{D}(x-y+1)^{2}dxdy=\\int_{0}^{1}dx\\int_{x^{2}}^{\\sqrt{x}}(x-y+1)^{2}dy$$对 $y$ 积分 $\\int(x-y+1)^{2}dy=-\\dfrac{(x-y+1)^{3}}{3}$，代入上下限再对 $x$ 积分（展开 $x$ 的多项式幂并逐项积分）得$$\\iint_{D}(x-y+1)^{2}dxdy=\\frac{71}{210}$$","src":"2025 年数三真题","subOf":{"id":"m3-2025-19","item":"整题（2025 年 三(19)：已知平面有界区域 ，计算二重积分 。）"}}],
    "tp09": {"q":"（2024 数三）设 $A=\\begin{pmatrix}1&-1&0&-1\\\\1&1&0&3\\\\2&1&2&6\\end{pmatrix}$，$B=\\begin{pmatrix}1&0&1&2\\\\1&-1&a&a-1\\\\2&-3&2&-2\\end{pmatrix}$，$\\alpha=(0,2,3)^{T}$，$\\beta=(1,0,-1)^{T}$。(Ⅰ) 证明 $Ax=\\alpha$ 的解都是 $Bx=\\beta$ 的解；(Ⅱ) 若 $Ax=\\alpha$ 与 $Bx=\\beta$ 有不同的解，求 $a$。","a":"(Ⅰ) 解 $Ax=\\alpha$：由 $x_1-x_2-x_4=0,\\ x_1+x_2+3x_4=2,\\ 2x_1+x_2+2x_3+6x_4=3$ 得通解 $x=(1,1,0,0)^{T}+t(-1,-2,-1,1)^{T}$。代入 $Bx$：$B(1,1,0,0)^{T}=(1,0,-1)^{T}=\\beta$，且 $B(-1,-2,-1,1)^{T}=(0,0,0)^{T}$，故 $Ax=\\alpha$ 的解均满足 $Bx=\\beta$。(Ⅱ) 对增广矩阵 $(B\\mid\\beta)$ 作行变换：当 $a\\ne1$ 时两方程组同解；当 $a=1$ 时 $r(A\\mid\\alpha)\\ne r(B\\mid\\beta)$，解集不同。故 $a=1$。","src":"2024 年数三真题","subOf":{"id":"m3-2024-21","item":"整题（2024 年 三(21)：已知矩阵 ， ，向量 ， 。 （1）证明方程组 的解…）"}},
    "tp10": {"q":"（2025 数三）设函数 $f(x)$ 在 $x=0$ 处连续，且 $\\lim_{x\\to0}\\dfrac{xf(x)-e^{2\\sin x}+1}{\\ln(1+x)+\\ln(1-x)}=-3$。证明 $f(x)$ 在 $x=0$ 处可导，并求 $f'(0)$。","a":"$\\ln(1+x)+\\ln(1-x)=\\ln(1-x^{2})\\sim-x^{2}$，故分母是 $2$ 阶无穷小，分子 $N(x)=xf(x)-e^{2\\sin x}+1$ 必为 $2$ 阶无穷小，$N(x)\\sim3x^{2}$。由$$e^{2\\sin x}=1+2\\sin x+2\\sin^{2}x+o(x^{2})=1+2x+2x^{2}+o(x^{2})$$得 $xf(x)\\sim2x+5x^{2}$，即 $f(x)\\sim2+5x$。由连续性 $f(0)=2$，且$$f'(0)=\\lim_{x\\to0}\\frac{f(x)-f(0)}{x}=\\lim_{x\\to0}\\frac{5x+o(x)}{x}=5$$","src":"2025 年数三真题","subOf":{"id":"m3-2025-18","item":"整题（2025 年 三(18)：设函数 在 处连续，且 ，证明 在 处可导，并求 。）"}},
    "wr02": {"q":"（2026 数三）微分方程 $y''-2y'=e^{x}$ 满足 $y(0)=1,\\ y'(0)=1$，则解 $y=$____","a":"这是缺 $y$ 型可降阶方程。令 $p=y'$，则 $y''=p'$，方程化为 $p'-2p=e^{x}$（一阶线性）。由通解公式：$$p=e^{2x}\\Bigl[\\int e^{x}e^{-2x}dx+C\\Bigr]=e^{2x}\\bigl(-e^{-x}+C\\bigr)=-e^{x}+Ce^{2x}$$代入 $p(0)=y'(0)=1$ 得 $-1+C=1$，故 $C=2$，$y'=-e^{x}+2e^{2x}$。再积分：$$y=\\int\\bigl(-e^{x}+2e^{2x}\\bigr)dx=-e^{x}+e^{2x}+C_1$$由 $y(0)=1$ 得 $-1+1+C_1=1$，即 $C_1=1$。故$$y=1-e^{x}+e^{2x}$$","src":"2026 年数三真题","subOf":{"id":"m3-2026-14","item":"整题（2026 年 二(14)：已知微分方程 ，求满足 的解 ______。）"}},
    "wr03": {"q":"（2026 数三）设 $p$ 为常数，反常积分 $\\int_{0}^{+\\infty}\\dfrac{\\arctan x}{x^{p}(x+1)}\\,dx$ 收敛，则 $p$ 的取值范围是____","a":"需同时讨论 $x\\to0^{+}$ 与 $x\\to+\\infty$ 两端，故拆成 $\\int_0^1+\\int_1^{+\\infty}$。当 $x\\to0^{+}$ 时 $\\arctan x\\sim x$，被积函数 $\\sim\\dfrac{x}{x^{p}(x+1)}\\sim\\dfrac{1}{x^{p-1}}$，由瑕积分 $\\int_0^1\\frac{dx}{x^{q}}$ 收敛 $\\iff q<1$，得 $p-1<1$ 即 $p<2$。当 $x\\to+\\infty$ 时 $\\arctan x\\to\\frac{\\pi}{2}$，被积函数 $\\sim\\dfrac{\\pi/2}{x^{p+1}}$，由无穷积分收敛 $\\iff p+1>1$ 即 $p>0$。综上 $0<p<2$。","src":"2026 年数三真题","subOf":{"id":"m3-2026-13","item":"整题（2026 年 二(13)：设 为常数，若反常积分 收敛，则 的取值范围是___…）"}},
    "zt01": {"q":"求 $\\lim_{n\\to\\infty}\\frac{1}{n^{2}}\\left(\\sin\\frac{1}{n}+2\\sin\\frac{2}{n}+\\cdots+n\\sin\\frac{n}{n}\\right)$","a":"由定积分定义：$$\\lim_{n\\to\\infty}\\sum_{k=1}^{n}\\frac{k}{n^{2}}\\sin\\frac{k}{n}=\\int_{0}^{1}x\\sin x\\,dx$$再由分部积分：$$\\int_{0}^{1}x\\sin x\\,dx=-x\\cos x\\Big|_{0}^{1}+\\int_{0}^{1}\\cos x\\,dx=\\left[-x\\cos x+\\sin x\\right]_{0}^{1}=\\sin1-\\cos1$$","src":"2016 年数三真题","subOf":{"id":"m3-2016-10","item":"整题"}},
    "zt02": {"q":"（2025 数三）设 $A=\\begin{pmatrix}1&2\\\\-2&-a\\end{pmatrix}$，$B=\\begin{pmatrix}1&0\\\\1&a\\end{pmatrix}$，若 $f(x,y)=|xA+yB|$ 是正定二次型，则 $a$ 的取值范围是（ ）","a":"$$xA+yB=\\begin{pmatrix}x+y&2x\\\\-2x+y&-ax+ay\\end{pmatrix}$$故$$f(x,y)=\\begin{vmatrix}x+y&2x\\\\-2x+y&a(y-x)\\end{vmatrix}=(4-a)x^{2}-2xy+a\\,y^{2}$$对应对称矩阵 $\\begin{pmatrix}4-a&-1\\\\-1&a\\end{pmatrix}$ 正定：$4-a>0$ 且 $(4-a)a-1>0$，即 $a<4$ 且 $a^{2}-4a+1<0$，解得 $a\\in(2-\\sqrt3,\\ 2+\\sqrt3)$。","src":"2025 年数三真题","subOf":{"id":"m3-2025-7","item":"整题（2025 年 一(7)：设矩阵 ， ，若 是正定二次型，则 的取值范围是（ …）"}},
    "zt03": {"q":"证明：当 $x>0$ 时，$\\dfrac{x}{1+x}<\\ln(1+x)<x$","a":"对 $f(t)=\\ln(1+t)$ 在 $[0,x]$ 用拉格朗日中值定理：存在 $\\xi\\in(0,x)$ 使 $\\ln(1+x)=\\dfrac{x}{1+\\xi}$；由 $0<\\xi<x$ 得 $\\dfrac{x}{1+x}<\\dfrac{x}{1+\\xi}<x$，即证。","src":"2016 年数三真题"},
    "zt04": {"q":"（2019 数三）设 $f(x)=\\begin{cases}x^{2x},&x>0\\\\xe^{x}+1,&x\\le0\\end{cases}$，求 $f'(x)$ 并求 $f(x)$ 的极值。","a":"$x>0$：$f'(x)=2x^{2x}(\\ln x+1)$；$x<0$：$f'(x)=e^{x}(x+1)$。由 $\\lim_{x\\to0^{+}}\\dfrac{x^{2x}-1}{x}=\\lim\\dfrac{2x\\ln x}{x}=-\\infty$，$f'(0)$ 不存在。令 $f'(x)=0$ 得驻点 $x=-1$ 与 $x=\\frac1e$。极小值 $f(-1)=1-\\frac1e$、$f\\left(\\frac1e\\right)=e^{-\\frac2e}$，极大值 $f(0)=1$。","src":"2019 年数三真题","subOf":{"id":"m3-2019-15","item":"整题（2019 年 三(15)：已知函数 求 ，并求 的极值。）"}},
    "zt05": {"q":"（2023 数三）已知 $\\alpha_{1}=\\begin{pmatrix}1\\\\2\\\\3\\end{pmatrix}$，$\\alpha_{2}=\\begin{pmatrix}2\\\\1\\\\1\\end{pmatrix}$，$\\beta_{1}=\\begin{pmatrix}2\\\\5\\\\9\\end{pmatrix}$，$\\beta_{2}=\\begin{pmatrix}1\\\\0\\\\1\\end{pmatrix}$。若 $\\gamma$ 既可由 $\\alpha_{1},\\alpha_{2}$ 线性表示，也可由 $\\beta_{1},\\beta_{2}$ 线性表示，则 $\\gamma=$（ ）(A) $k(3,3,4)^{T}$；(B) $k(3,5,10)^{T}$；(C) $k(-1,1,2)^{T}$；(D) $k(1,5,8)^{T}$","a":"设 $\\gamma=x_{1}\\alpha_{1}+x_{2}\\alpha_{2}=x_{3}\\beta_{1}+x_{4}\\beta_{2}$，即 $x_{1}\\alpha_{1}+x_{2}\\alpha_{2}-x_{3}\\beta_{1}-x_{4}\\beta_{2}=0$。对 $(\\alpha_{1},\\alpha_{2},-\\beta_{1},-\\beta_{2})=\\begin{pmatrix}1&2&-2&-1\\\\2&1&-5&0\\\\3&1&-9&-1\\end{pmatrix}$ 作行变换得行最简形 $\\begin{pmatrix}1&0&0&3\\\\0&1&0&-1\\\\0&0&1&1\\end{pmatrix}$，通解 $x_{1}=-3x_{4},\\ x_{2}=x_{4},\\ x_{3}=-x_{4}$。故$$\\gamma=x_{1}\\alpha_{1}+x_{2}\\alpha_{2}=k(1,5,8)^{T}\\ (k\\in\\mathbb R)$$选 (D)。","src":"2023 年数三真题","subOf":{"id":"m3-2023-7","item":"整题（2023 年 一(7)：已知向量 ， ， ， 。若 既可由 线性表示，也可由…）"}},
    "zt06": {"q":"（2022 数三）求极限 $\\lim_{x\\to0}\\left(\\dfrac{1+e^{x}}{2}\\right)^{\\cot x}$","a":"这是 $1^{\\infty}$ 型。由 $e^{x}-1\\sim x$：$$\\ln\\frac{1+e^{x}}{2}=\\ln\\left(1+\\frac{e^{x}-1}{2}\\right)\\sim\\frac{e^{x}-1}{2}\\sim\\frac{x}{2}$$又 $\\cot x\\sim\\dfrac1x$，故对数极限 $=\\dfrac12$，原式 $=e^{\\frac12}=\\sqrt{e}$。","src":"2022 年数三真题","subOf":{"id":"m3-2022-11","item":"整题"}},
    "zt07": {"q":"（2022 数三）求幂级数 $\\sum_{n=0}^{\\infty}\\frac{(-4)^{n}+1}{4^{n}(2n+1)}x^{2n}$ 的收敛域及和函数。","a":"比值判别：$\\left|\\dfrac{u_{n+1}}{u_n}\\right|\\to x^{2}$，故 $|x|<1$ 收敛；$x=\\pm1$ 时分别为 $\\sum\\dfrac{(-1)^n}{2n+1}$ 与 $\\sum\\dfrac{1}{2n+1}$ 的收敛组合，均收敛。收敛域 $[-1,1]$。记$$S(x)=S_1(x)+S_2(x),\\quad S_1=\\sum_{n=0}^{\\infty}\\frac{(-1)^{n}x^{2n}}{2n+1},\\quad S_2=\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{4^{n}(2n+1)}$$由 $\\sum(-1)^{n}\\dfrac{x^{2n+1}}{2n+1}=\\arctan x$、$\\sum\\dfrac{x^{2n}}{4^n}=\\dfrac{1}{1-x^{2}/4}$，得$$S(x)=\\frac{\\arctan x}{x}+\\frac{1}{x}\\ln\\frac{2+x}{2-x}\\ (x\\ne0),\\qquad S(0)=2$$","src":"2022 年数三真题","subOf":{"id":"m3-2022-20","item":"整题"}},
    "int33": {"q": "（2025 数三）设 $f(x)=\\int_0^x e^{t^2}\\sin t\\,dt$，$g(x)=\\int_0^x e^{t^2}\\,dt\\cdot\\sin^2x$。判断 $x=0$ 是否为 $f$、$g$ 的极值点，点 $(0,0)$ 是否为曲线 $y=g(x)$ 的拐点。", "a": "$f'(x)=e^{x^2}\\sin x$：在 $x=0$ 两侧由负变正，故 $x=0$ 是 $f$ 的极小值点。\n$g'(x)=e^{x^2}\\sin^2x+2\\sin x\\cos x\\int_0^x e^{t^2}dt$，$g'(0)=0$；\n$g''(x)=2xe^{x^2}\\sin^2x+4e^{x^2}\\sin x\\cos x+2\\cos 2x\\int_0^x e^{t^2}dt$，$g''(0)=0$；\n$g'''(0)=4>0$，故 $g''$ 在 $x=0$ 附近由负变正 $\\Rightarrow$ $(0,0)$ 是 $g$ 的拐点，且 $g'(x)\\ge0$（两侧同号），$x=0$ 不是 $g$ 的极值点。\n方法：变限积分定义的函数判极值/拐点，先求 $f'(x_0)$，为零则逐阶求导看变号（高阶导数判别法）。", "src": "2025 年数三真题"},
    "int33-2": {"q":"（2012 数三 三(19)）设 $f(x)$ 满足 $f''(x)+f'(x)-2f(x)=0$ 且 $f'(x)+f(x)=2\\mathrm{e}^{x}$，已解得 $f(x)=\\mathrm{e}^{x}$。求曲线 $y=f(x^{2})\\displaystyle\\int_0^{x}f(-t^{2})\\,\\mathrm{d}t$ 的拐点。","a":"由 $f(x)=\\mathrm{e}^{x}$，曲线为 $y=\\mathrm{e}^{x^{2}}\\displaystyle\\int_0^{x}\\mathrm{e}^{-t^{2}}\\,\\mathrm{d}t$。$y'=1+2x\\mathrm{e}^{x^{2}}\\int_0^{x}\\mathrm{e}^{-t^{2}}\\mathrm{d}t$，$y''=2x+2(1+2x^{2})\\mathrm{e}^{x^{2}}\\int_0^{x}\\mathrm{e}^{-t^{2}}\\mathrm{d}t$。$y''(0)=0$；$x>0$ 时两项同号为正、$x<0$ 时同为负 ⇒ $x=0$ 两侧 $y''$ 变号，且 $x\\ne0$ 时两项不可能抵消，故曲线有唯一拐点 $(0,0)$。方法：含变限积分的函数求拐点，先求 $y''$ 并把变限积分项当整体做符号分析（必要时逐阶求导），最后验证两侧变号。","src":"2012 年数三 三(19)","subOf":{"id":"m3-2012-19","item":"2)"}},
    "ser18": {"q":"（2025 数三）判断级数 $\\sum_{n=1}^{\\infty}(-1)^n\\left[\\frac1n-\\ln\\left(1+\\frac{k}{n^2}\\right)\\right]$（$k$ 为常数）的敛散性。","a":"（2025 数三真题）记 $u_n=\\frac1n-\\ln\\left(1+\\frac{k}{n^2}\\right)$。\n① 绝对收敛？$n\\to\\infty$ 时 $\\ln\\left(1+\\frac{k}{n^2}\\right)\\sim\\frac{k}{n^2}$ 是比 $\\frac1n$ 高阶的无穷小，故 $u_n\\sim\\frac1n$，$\\sum|u_n|$ 与调和级数同阶、发散。\n② 原级数：$u_n\\to0^+$，且 $n$ 充分大后 $u_n$ 单调递减（$\\frac{d}{dx}\\left[\\frac1x-\\ln\\left(1+\\frac{k}{x^2}\\right)\\right]=-\\frac{1}{x^2}+\\frac{2k}{x^2(x^2+k)}$，当 $x^2>2k$ 时为负），由莱布尼茨判别法收敛。\n③ 结论：条件收敛，与 $k$ 无关（$k$ 只影响收敛快慢）。关键：高阶无穷小不改变与 $\\frac1n$ 的同阶性。","src":"2025 年数三真题","subOf":{"id":"m3-2025-3","item":"整题（2025 年 一(3)：已知 为常数，则级数 （ ））"}},
    "gx01": {"q":"（2025 数三）设 $g(x)$ 是函数 $f(x)=\\frac{1}{2}\\ln\\dfrac{3+x}{3-x}$ 的反函数，求曲线 $y=g(x)$ 的渐近线方程","a":"由 $y=f(x)=\\frac12\\ln\\frac{3+x}{3-x}$ 解出 $x$：$e^{2y}=\\frac{3+x}{3-x}$，得 $x=3\\cdot\\frac{e^{2y}-1}{e^{2y}+1}$，故 $g(x)=3\\cdot\\frac{e^{2x}-1}{e^{2x}+1}$。$\\lim_{x\\to+\\infty}g(x)=3$、$\\lim_{x\\to-\\infty}g(x)=-3$，曲线有两条水平渐近线 $y=3$ 与 $y=-3$。","src":"2025 年数三真题","subOf":{"id":"m3-2025-11","item":"整题（二(11)：反函数 $g(x)$ 的渐近线方程）"}},
    "gx10": {"q":"求 $\\lim_{n\\to\\infty}\\sqrt[n]{2^{n}+3^{n}}$","a":"提出最大项：$\\sqrt[n]{3^{n}\\left[\\left(\\frac23\\right)^{n}+1\\right]}=3\\cdot\\sqrt[n]{1+\\left(\\frac23\\right)^{n}}\\to3\\cdot1=3$（抓大头公式：极限等于最大项 3）。","src":"2003 年数三真题"},
    "gx13": {"q":"（2018 数三）设 $f(x)=\\cos\\sqrt{|x|}$，求 $f$ 在 $x=0$ 处的左、右导数，并判断 $f$ 在 $x=0$ 处是否可导","a":"$f_{+}{}'(0)=\\lim_{h\\to0^{+}}\\frac{\\cos\\sqrt{h}-1}{h}=\\lim\\frac{-\\frac12(\\sqrt h)^{2}}{h}=-\\frac12$；$f_{-}{}'(0)=\\lim_{h\\to0^{-}}\\frac{\\cos\\sqrt{-h}-1}{h}=\\lim\\frac{-\\frac12(-h)}{h}=\\frac12$。左右导数存在但不相等，故 $f$ 在 $x=0$ 处不可导。","src":"2018 年数三真题"},
    "gx17": {"q":"（2018 数三）设函数 $f(x)$ 满足 $f(x+\\Delta x)-f(x)=2x\\,f(x)\\,\\Delta x+o(\\Delta x)$（$\\Delta x\\to0$），且 $f(0)=2$，求 $f(1)$","a":"由可微定义，$\\Delta y=2xf(x)\\Delta x+o(\\Delta x)$ 表明 $f$ 可微且 $f'(x)=2xf(x)$——可分离变量方程。解得 $\\frac{df}{f}=2x\\,dx\\Rightarrow\\ln f=x^{2}+C$，$f=Ce^{x^{2}}$；由 $f(0)=2$ 得 $C=2$，故 $f(1)=2e$。","src":"2018 年数三真题","subOf":{"id":"m3-2018-12","item":"整题"}},
    "gx22": {"q":"（2018 数三）曲线 $y=x^{2}+2\\ln x$ 在其拐点处的切线方程是____","a":"$y'=2x+\\frac2x$，$y''=2-\\frac{2}{x^{2}}=0\\Rightarrow x=1$（$x>0$）。$x<1$ 时 $y''<0$ 凸、$x>1$ 时 $y''>0$ 凹，$(1,1)$ 是拐点；$y'(1)=4$，切线 $y-1=4(x-1)$，即 $y=4x-3$。","src":"2018 年数三真题","subOf":{"id":"m3-2018-9","item":"整题"}},
    "gx23": {"q":"（2016 数三）设函数 $f(x)$ 在 $(-\\infty,+\\infty)$ 内连续，其导函数的图形已知（含若干零点与不变号区间），判断 $f$ 的极值点个数与曲线 $y=f(x)$ 的拐点个数","a":"方法：导函数图形的每个**变号零点**对应一个极值点（正变负极大、负变正极小，不变号则非极值）；$f'$ 的每个**变号零点**同时也是 $f''$ 的零点——其两侧 $f''$（即 $f'$ 的增减）变号处为拐点，此外 $f'$ 的**无穷型间断/不可导点**处若 $f'$ 变号也产生拐点。逐点清点即得（本题答案为 3 个极值点、2 个拐点，选 D）。","src":"2016 年数三真题","subOf":{"id":"m3-2015-2","item":"整题（2015 年 一(2)：设函数 在 内连续，其 2 阶导函数 的图形如右图所…）"}},
    "gx26": {"q":"（2000 数三）设 $f(x)$ 在 $[0,\\pi]$ 上连续，且 $\\int_{0}^{\\pi}f(x)\\cos x\\,dx=0$，$\\int_{0}^{\\pi}f(x)\\sin x\\,dx=0$，证明：存在 $\\xi\\in(0,\\pi)$ 使 $f'(\\xi)=0$ 类问题的辅助函数思想——对含 $f'\\cos x+f\\sin x$ 结构的结论，令 $F(x)=f(x)\\sin x$","a":"构造 $F(x)=f(x)\\sin x$：$F'(x)=f'(x)\\sin x+f(x)\\cos x$。由两个积分条件与 $\\sin x$ 在 $(0,\\pi)$ 内恒正，用积分中值定理/罗尔原话可得 $F$ 在 $(0,\\pi)$ 内至少有三个零点，两次罗尔即得 $F''$ 的零点，进而完成证明——辅助函数的乘积结构正是 $f'\\sin x+f\\cos x$ 的来源。","src":"2000 年数三真题"},
    "gx34": {"q":"（2024 数三）计算 $\\int_{2}^{+\\infty}\\dfrac{5}{x^{4}+3x^{2}-4}\\,dx$","a":"因式分解 $x^{4}+3x^{2}-4=(x^{2}+4)(x-1)(x+1)$，部分分式拆项后逐项积分，取极限得收敛值——有理函数积分的标准流程（分解→拆分→积分→取极限）。","src":"2024 年数三真题","subOf":{"id":"m3-2024-12","item":"整题（2024 年 二(12)：______.）"}},
    "gx36": {"q":"（2017 数三）计算 $\\int_{-\\pi}^{\\pi}\\left(\\sin^{3}x+\\sqrt{\\pi^{2}-x^{2}}\\right)dx$","a":"奇函数 $\\sin^{3}x$ 在对称区间积分为 0；$\\sqrt{\\pi^{2}-x^{2}}$ 是上半圆 $y=\\sqrt{\\pi^{2}-x^{2}}$，积分即半圆面积 $\\frac12\\pi\\cdot\\pi^{2}=\\frac{\\pi^{3}}{2}$。总积分 $=\\frac{\\pi^{3}}{2}$——奇偶对称与几何意义联用。","src":"2017 年数三真题","subOf":{"id":"m3-2017-9","item":"整题"}},
    "gx38": {"q":"（2022 数三）设 $I_1=\\int_0^1\\frac{\\ln(1+x)}{2(1+\\cos x)}dx$，$I_2=\\int_0^1\\frac{\\ln(1+x)}{1+\\cos x}dx$，$I_3=\\int_0^1\\frac{2x}{1+\\sin x}dx$，比较大小","a":"被积函数同号时逐对比较：$\\frac{\\ln(1+x)}{2(1+\\cos x)}<\\frac{\\ln(1+x)}{1+\\cos x}$（分母减半）故 $I_1<I_2$；又 $\\ln(1+x)<x$ 且 $1+\\cos x<1+\\sin x$ 不恒成立——改用 $\\frac{\\ln(1+x)}{1+\\cos x}$ 与 $\\frac{x}{1+\\sin x}$ 逐点比较，$\\ln(1+x)<x$、$1+\\cos x\\le 2$ 联合放缩得 $I_2<I_3$。综上 $I_1<I_2<I_3$，选 A。","src":"2022 年数三真题","subOf":{"id":"m3-2022-4","item":"整题（2022 年 一(4)：若 ， ， ，则（ ））"}},
    "gx49": {"q":"（2019 数三）设 $a_n=\\int_{0}^{1}x^{n}\\sqrt{1-x^{2}}\\,dx$（$n=0,1,2,\\cdots$），证明 $\\sum_{n=0}^{\\infty}a_n$ 收敛","a":"对被积函数放缩：$0\\le x^{n}\\sqrt{1-x^{2}}\\le x^{n}\\le\\frac{1}{n+1}$？改用 $x^n\\le x^{n/2}\\cdot x^{n/2}$ 结构——更直接：$0\\le a_n\\le\\int_0^1 x^n dx=\\frac{1}{n+1}$，而 $\\sum\\frac{1}{n+1}$ 发散，此路不通；改放缩 $a_n\\le\\int_0^1 x^{2n}dx=\\frac{1}{2n+1}$？仍发散。正解：$x^{n}\\sqrt{1-x^{2}}\\le x^{n}(1-x^{2})^{0}$ 于 $[0,1/2]$ 与 $[1/2,1]$ 分段估计——$[1/2,1]$ 段 $x^{n}\\le(1/2)^{n}$，$[0,1/2]$ 段 $\\sqrt{1-x^2}\\le\\frac{\\sqrt3}{2}x$（凹性）得 $a_n\\le\\frac{\\sqrt3}{2}\\int_0^{1/2}x^{n+1}dx\\le C\\left(\\frac12\\right)^{n}$，几何级数收敛，比较判别法即证。","src":"2019 年数三真题","subOf":{"id":"m3-2019-19","item":"整题（2019 年 三(19)：设 。 （Ⅰ）证明数列 单调递减，且 ； （Ⅱ）求 …）"}},
    "gx51": {"q":"（2023 数三）已知 $a_n<b_n$。若级数 $\\sum a_n$ 与 $\\sum b_n$ 均收敛，则\「$\\sum(a_n+b_n)$ 与 $\\sum\\left|a_n-b_n\\right|$\」的收敛性判断","a":"考察条件收敛与绝对收敛的运算规则：两收敛级数的和必收敛，故 $\\sum(a_n+b_n)$ 收敛；$\\left|a_n-b_n\\right|\\le\\left|a_n\\right|+\\left|b_n\\right|$，若两级数**绝对**收敛则比较判别得 $\\sum\\left|a_n-b_n\\right|$ 收敛；但仅条件收敛时（正项部分发散）$\\sum\\left|a_n-b_n\\right|$ 可能发散——结论取决于敛散类型，需按绝对/条件分类讨论。","src":"2023 年数三真题"},
    "gx52": {"q":"（2020 数三）设幂级数 $\\sum_{n=1}^{\\infty}n\\,a_{n}(x-2)^{n}$ 的收敛区间为 $(-1,5)$，求 $\\sum a_nx^{n}$ 的收敛半径","a":"$(x-2)^{n}$ 表明展开点为 2、收敛区间 $(-1,5)$ 关于 2 对称、半径 $R_1=3$。逐项积分使收敛半径不变：$\\sum n\\,a_n(x-2)^{n-1}$ 与 $\\sum a_n(x-2)^{n}$ 收敛半径同为 3（$n\\,a_n$ 是 $a_n$ 逐项求导的系数，半径不变）。故 $\\sum a_nx^{n}$（展开点平移到 0）收敛半径 $R=3$。","src":"2020 年数三真题","subOf":{"id":"m3-2020-4","item":"整题（2020 年 一(4)：设幂级数 的收敛区间为 ，则 的收敛区间为（ ））"}},
    "gx59": {"q":"（2023 数三）求幂级数 $\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{(2n)!}$ 的和函数","a":"逐项求导得 $S'(x)=\\sum\\frac{x^{2n-1}}{(2n-1)!}$，则 $S'(x)+S(x)=e^{x}$、$S(x)-S(-x)=2\\sinh x$——联立解得 $S(x)=\\frac{e^{x}+e^{-x}}{2}=\\cosh x$（双曲余弦）。","src":"2023 年数三真题","subOf":{"id":"m3-2023-13","item":"整题（二(13)：幂级数 $\\sum x^{2n}/(2n)!$ 的和函数）"}},
    "gx62": {"q":"（2023 数三）计算二重积分 $\\iint_{D}x\\,dx\\,dy$，其中 $D$ 由 $(x-1)^{2}+y^{2}\\le1$ 围成","a":"区域是圆——选极坐标：圆的极坐标方程 $r=2\\cos\\theta$（$-\\frac\\pi2\\le\\theta\\le\\frac\\pi2$）。$\\iint_D x\\,dxdy=\\int_{-\\pi/2}^{\\pi/2}d\\theta\\int_0^{2\\cos\\theta}r\\cos\\theta\\cdot r\\,dr=\\int_{-\\pi/2}^{\\pi/2}\\frac{16}{3}\\cos^{4}\\theta\\,d\\theta=\\frac{16}{3}\\cdot\\frac{3\\pi\\cdot2}{16}=\\pi$（点火公式）。","src":"2023 年数三真题"},
    "lim01": {"q":"已知函数 $f(x)$ 满足 $\\lim\\limits_{x\\to0}\\dfrac{\\sqrt{1+f(x)\\sin 2x}-1}{e^{3x}-1}=2$，则 $\\lim\\limits_{x\\to0}f(x)=$______.","a":"由极限存在知分子也趋于 0。用等价无穷小：$\\mathrm{e}^{3x}-1\\sim3x$，$(1+u)^{1/2}-1\\sim\\frac u2$（取 $u=f(x)\\sin2x$），$\\sin2x\\sim2x$，于是分子 $\\sim\\frac12\\cdot2x\\,f(x)=xf(x)$，原式 $=\\frac{xf(x)}{3x}=\\frac{f(x)}3\\to2$，故 $\\lim\\limits_{x\\to0}f(x)=6$。","src":"2016 年数三 二(9)","subOf":{"id":"m3-2016-9","item":"整题"}},
    "zb01": {"q":"极限 $\\lim\\limits_{n\\to\\infty}\\dfrac{1}{n^2}\\left(\\sin\\dfrac{1}{n}+2\\sin\\dfrac{2}{n}+\\cdots+n\\sin\\dfrac{n}{n}\\right)=$______.","a":"把 $\\frac1{n^{2}}$ 拆成 $\\frac1n\\cdot\\frac1n$，和式即 $\\frac1n\\sum\\limits_{k=1}^{n}\\frac{k}{n}\\sin\\frac{k}{n}$——$f(x)=x\\sin x$ 在 $[0,1]$ 上的定积分定义式，故极限 $=\\int_0^1x\\sin x\\,\\mathrm dx=[-x\\cos x+\\sin x]_0^1=\\sin1-\\cos1$。","src":"2016 年数三 二(10)","subOf":{"id":"m3-2016-10","item":"整题"}},
    "gx04": {"q":"设函数 $f(x)$ 在 $[0,1]$ 上二阶可导，且 $\\int_0^1 f(x)\\,\\mathrm{d}x=0$，则（ ）\n选项：(A) 当 $f'(x)<0$ 时,$f\\left(\\dfrac{1}{2}\\right)<0$；(B) 当 $f''(x)<0$ 时,$f\\left(\\dfrac{1}{2}\\right)<0$；(C) 当 $f'(x)>0$ 时,$f\\left(\\dfrac{1}{2}\\right)<0$；(D) 当 $f''(x)>0$ 时,$f\\left(\\dfrac{1}{2}\\right)<0$。","a":"在 $x=\\frac12$ 处用 Taylor 公式（带 Lagrange 余项）并积分：$0=\\int_0^1f(x)\\,\\mathrm dx=f\\!\\left(\\frac12\\right)+\\frac12\\int_0^1f''\\left(\\xi\\right)\\left(x-\\frac12\\right)^{2}\\mathrm dx$（一次项因关于 $x=\\frac12$ 反对称而积分为 0）。当 $f''>0$ 时被积式 $\\ge0$ 且只在 $x=\\frac12$ 为 0，积分 $>0$，故 $f\\!\\left(\\frac12\\right)<0$。选 (D)。","src":"2018 年数三 一(2)","subOf":{"id":"m3-2018-2","item":"整题（2018 年 一(2)：设函数 在 上二阶可导，且 ，则（ ））"}},
    "inf05": {"q":"$\\lim\\limits_{x\\to0}\\dfrac{\\ln(\\cos x)}{x^2}=$______.","a":"把 $\\ln(\\cos x)$ 凑成 $\\ln(1+u)$：$u=\\cos x-1\\to0$，$\\ln(1+u)\\sim u$；再由 $1-\\cos x\\sim\\frac{x^{2}}2$ 得 $\\ln(\\cos x)\\sim\\cos x-1\\sim-\\frac{x^{2}}2$，故原极限 $=-\\frac12$。","src":"2015 年数三 二(9)","subOf":{"id":"m3-2015-9","item":"整题"}},
    "d01": {"q":"曲线 $y=x^2+2\\ln x$ 在其拐点处的切线方程是______.","a":"$y=x^{2}+2\\ln x$，由 $(x^{2})'=2x$、$(\\ln x)'=\\frac1x$ 得 $y'=2x+\\frac2x$，$y''=2-\\frac{2}{x^{2}}$；令 $y''=0$ 得 $x=1$ 且两侧变号，故 $(1,1)$ 为拐点。切线斜率 $y'(1)=4$，切线 $y=4x-3$。","src":"2018 年数三 二(9)","subOf":{"id":"m3-2018-9","item":"整题"}},
    "d02": {"q":"设函数 $f(x)$ 满足 $f(x+\\Delta x)-f(x)=2xf(x)\\Delta x+o(\\Delta x)$（$\\Delta x\\to0$），且 $f(0)=2$，则 $f(1)=$______.","a":"题设即 $f'(x)=2xf(x)$。分离变量 $\\frac{f'}{f}=2x$，积分得 $\\ln f=x^{2}+C$，即 $f=C\\mathrm e^{x^{2}}$；由 $f(0)=2$ 得 $C=2$，故 $f(1)=2\\mathrm e$。","src":"2018 年数三 二(12)","subOf":{"id":"m3-2018-12","item":"整题"}},
    "d04": {"q":"设函数 $f(x)=ax-b\\ln x\\ (a>0)$ 有两个零点，则 $\\dfrac ba$ 的取值范围是（ ）\n选项：(A) (e,+∞)；(B) (0,e)；(C) (0,1/e)；(D) (1/e,+∞)。","a":"$f'(x)=a-\\frac bx=\\frac{ax-b}{x}=0$ 得唯一驻点 $x=\\frac ba$（$f''=\\frac b{x^{2}}>0$，为极小值点）。$f$ 有两个零点 $\\Leftrightarrow f\\!\\left(\\frac ba\\right)=b-b\\ln\\frac ba<0\\Leftrightarrow\\ln\\frac ba>1\\Leftrightarrow\\frac ba>\\mathrm e$。选 (A)。","src":"2021 年数三 一(3)","subOf":{"id":"m3-2021-3","item":"整题"}},
    "d06": {"q":"曲线 $y=x\\sin x+2\\cos x\\left(-\\dfrac{\\pi}{2}<x<\\dfrac{3\\pi}{2}\\right)$ 的拐点坐标为______.","a":"$y'=\\sin x+x\\cos x-2\\sin x=x\\cos x-\\sin x$，$y''=\\cos x-x\\sin x-\\cos x=-x\\sin x$：$0<x<\\pi$ 时 $y''<0$，$\\pi<x<\\frac{3\\pi}2$ 时 $y''>0$，$y''$ 在 $x=\\pi$ 变号；又 $y(\\pi)=\\pi\\sin\\pi+2\\cos\\pi=-2$，故拐点 $(\\pi,-2)$。","src":"2019 年数三 二(10)","subOf":{"id":"m3-2019-10","item":"整题"}},
    "d07": {"q":"设函数 $y=f(x)$ 满足 $y''+2y'+5y=0$，$f(0)=1$，$f'(0)=-1$.(Ⅰ) 求 $f(x)$ 的表达式.(Ⅱ) 设 $a_n=\\int_{n\\pi}^{+\\infty}f(x)\\,\\mathrm{d}x$，求 $\\sum\\limits_{n=1}^{\\infty}a_n$.","a":"特征方程 $\\lambda^{2}+2\\lambda+5=0$ 得 $\\lambda=-1\\pm2i$，故 $f(x)=\\mathrm e^{-x}(C_1\\cos2x+C_2\\sin2x)$。求导用链式法则（$(\\cos u)'=-\\sin u\\cdot u'$、$(\\sin u)'=\\cos u\\cdot u'$，$u=2x$）：$f'(x)=\\mathrm e^{-x}\\left[-C_1\\cos2x-C_2\\sin2x-2C_1\\sin2x+2C_2\\cos2x\\right]$。代入 $f(0)=1$ 得 $C_1=1$，代入 $f'(0)=-1$ 得 $-C_1+2C_2=-1\\Rightarrow C_2=0$，故 $f(x)=\\mathrm e^{-x}\\cos2x$。","src":"2020 年数三 三(17)","subOf":{"id":"m3-2020-17","item":"整题"}},
    "dr01": {"q":"已知函数 $f(x)=e^{\\sin x}+e^{-\\sin x}$，则 $f'''(2\\pi)=$______.","a":"$f$ 为偶函数且以 $2\\pi$ 为周期；逐次求导后奇偶性交替（奇、偶、奇），周期性不变，故 $f'''(2\\pi)=f'''(0)$，而奇函数在原点取值为 0，所以 $f'''(2\\pi)=0$。","src":"2022 年数三 二(13)","subOf":{"id":"m3-2022-13","item":"整题"}},
    "dr03": {"q":"已知函数 $f(x,y)=\\dfrac{e^x}{x-y}$，则（ ）\n选项：(A) $f'_x-f'_y=0$；(B) $f'_x+f'_y=0$；(C) $f'_x-f'_y=f$；(D) $f'_x+f'_y=f$。","a":"$f'_x=\\frac{\\mathrm e^{x}(x-y)-\\mathrm e^{x}}{(x-y)^{2}}=\\frac{\\mathrm e^{x}(x-y-1)}{(x-y)^{2}}$，$f'_y=\\frac{-\\mathrm e^{x}\\cdot(-1)}{(x-y)^{2}}=\\frac{\\mathrm e^{x}}{(x-y)^{2}}$，相加得 $f'_x+f'_y=\\frac{\\mathrm e^{x}(x-y)}{(x-y)^{2}}=\\frac{\\mathrm e^{x}}{x-y}=f(x,y)$。选 (D)。","src":"2016 年数三 一(2)","subOf":{"id":"m3-2016-2","item":"整题（2016 年 一(2)：已知函数 ，则（ ））"}},
    "dr04": {"q":"若 $y=\\cos e^{-\\sqrt x}$，则 $\\dfrac{\\mathrm dy}{\\mathrm dx}\\Big|_{x=1}=$______.","a":"三层复合 $u=-\\sqrt x,\\;v=\\mathrm e^{u},\\;y=\\cos v$：$y'=-\\sin v\\cdot v'\\cdot u'=-\\sin\\mathrm e^{-\\sqrt x}\\cdot\\mathrm e^{-\\sqrt x}\\cdot\\left(-\\frac1{2\\sqrt x}\\right)=\\frac{\\sin\\mathrm e^{-\\sqrt x}}{2\\sqrt x\\,\\mathrm e^{\\sqrt x}}$，代入 $x=1$ 得 $\\frac{\\sin\\frac1{\\mathrm e}}{2\\mathrm e}$。","src":"2021 年数三 二(11)","subOf":{"id":"m3-2021-11","item":"整题"}},
    "gx14": {"q":"下列函数中，在 $x=0$ 处不可导的是（ ）\n选项：(A) $f(x)=|x|\\sin|x|$；(B) $f(x)=|x|\\sin\\sqrt{|x|}$；(C) $f(x)=\\cos|x|$；(D) $f(x)=\\cos\\sqrt{|x|}$。","a":"(A) $|x|\\sin|x|=x\\sin x$、(C) $\\cos|x|=\\cos x$ 在 0 附近与可导函数相同，可导；(B) $\\frac{|x|\\sin\\sqrt{|x|}}{x}=\\frac{|x|^{3/2}}{x}\\to0$，可导；(D) $\\frac{\\cos\\sqrt{|x|}-1}{x}\\sim\\frac{-|x|/2}{x}$ 的左右极限分别为 $-\\frac12$ 与 $\\frac12$，左右导数不等，不可导。选 (D)。","src":"2018 年数三 一(1)"},
    "int04": {"q":"$\\int e^x\\arcsin\\sqrt{1-e^{2x}}\\,\\mathrm{d}x=$______.","a":"先凑微分 $\\mathrm e^{x}\\mathrm dx=\\mathrm d(\\mathrm e^{x})$，令 $u=\\mathrm e^{x}$ 得 $\\int\\arcsin\\sqrt{1-u^{2}}\\,\\mathrm du$；再令 $u=\\sin\\theta$，则 $\\sqrt{1-u^{2}}=\\cos\\theta$、$\\arcsin(\\cos\\theta)=\\frac\\pi2-\\theta$、$\\mathrm du=\\cos\\theta\\,\\mathrm d\\theta$，故原积分 $=\\int\\left(\\frac\\pi2-\\theta\\right)\\cos\\theta\\,\\mathrm d\\theta=\\frac\\pi2\\sin\\theta-\\theta\\sin\\theta-\\cos\\theta+C$。回代 $\\theta=\\arcsin\\mathrm e^{x}$ 得 $\\frac\\pi2\\mathrm e^{x}-\\mathrm e^{x}\\arcsin\\mathrm e^{x}-\\sqrt{1-\\mathrm e^{2x}}+C$；再用 $\\arcsin u+\\arcsin\\sqrt{1-u^{2}}=\\frac\\pi2$（$u=\\mathrm e^{x}$）化为答案的简洁形式 $\\mathrm e^{x}\\arcsin\\sqrt{1-\\mathrm e^{2x}}-\\sqrt{1-\\mathrm e^{2x}}+C$。","src":"2018 年数三 二(10)","subOf":{"id":"m3-2018-10","item":"整题"}},
    "int07": {"q":"极限 $\\lim\\limits_{n\\to\\infty}\\dfrac{1}{n^2}\\left(\\sin\\dfrac{1}{n}+2\\sin\\dfrac{2}{n}+\\cdots+n\\sin\\dfrac{n}{n}\\right)=$______.","a":"把 $\\frac1{n^{2}}$ 拆为 $\\frac1n\\cdot\\frac1n$ 凑成定积分，再分部积分（用 $\\int\\cos x\\,\\mathrm dx=\\sin x$）：$\\lim=\\int_0^1x\\sin x\\,\\mathrm dx=[-x\\cos x]_0^1+\\int_0^1\\cos x\\,\\mathrm dx=\\sin1-\\cos1$。","src":"2016 年数三 二(10)","subOf":{"id":"m3-2016-10","item":"整题"}},
    "ext09": {"q":"$\\int_0^2\\dfrac{2x-4}{x^2+2x+4}\\,\\mathrm dx=$______.","a":"拆项：$\\frac{2x-4}{x^{2}+2x+4}=\\frac{2x+2}{x^{2}+2x+4}-\\frac{6}{x^{2}+2x+4}$。前者即 $\\frac{\\mathrm d(x^{2}+2x+4)}{x^{2}+2x+4}$，积出 $\\ln(x^{2}+2x+4)$；后者配方 $(x+1)^{2}+3$，用 $\\int\\frac{\\mathrm du}{u^{2}+a^{2}}=\\frac1a\\arctan\\frac ua$ 得 $\\frac{6}{\\sqrt3}\\arctan\\frac{x+1}{\\sqrt3}$。代入上下限：$\\ln3-\\frac{\\sqrt3}3\\pi$。","src":"2022 年数三 二(12)","subOf":{"id":"m3-2022-12","item":"整题"}},
    "gx29": {"q":"设奇函数 $f(x)$ 在 $(-\\infty,+\\infty)$ 上具有连续导数，则（ ）\n选项：(A) $\\int_0^x[\\cos f(t)+f'(t)]\\mathrm dt$ 是奇函数；(B) $\\int_0^x[\\cos f(t)+f'(t)]\\mathrm dt$ 是偶函数；(C) $\\int_0^x[\\cos f'(t)+f(t)]\\mathrm dt$ 是奇函数；(D) $\\int_0^x[\\cos f'(t)+f(t)]\\mathrm dt$ 是偶函数。","a":"$f$ 为奇函数 $\\Rightarrow f'$ 为偶函数，而 $\\cos f(t)$（内层为奇的复合）也是偶函数，故被积函数 $\\cos f(t)+f'(t)$ 为偶函数；其变限积分 $\\int_0^x$ 是奇函数，(A) 正确、(B) 错误。而 $\\cos f'(t)+f(t)$ 奇偶性不固定，(C)(D) 均错。选 (A)。","src":"2020 年数三 一(3)"},
    "gx31": {"q":"设函数 $f(x)$ 连续，$\\varphi(x)=\\int_0^{x^2}xf(t)\\,\\mathrm{d}t$. 若 $\\varphi(1)=1$，$\\varphi'(1)=5$，则 $f(1)=$______.","a":"$\\varphi(x)=x\\int_0^{x^{2}}f(t)\\,\\mathrm dt$，由乘积法则与变限积分求导得 $\\varphi'(x)=\\int_0^{x^{2}}f(t)\\,\\mathrm dt+2x^{2}f(x^{2})$；由 $\\varphi(1)=\\int_0^1f(t)\\,\\mathrm dt=1$ 与 $\\varphi'(1)=1+2f(1)=5$ 得 $f(1)=2$。","src":"2015 年数三 二(10)","subOf":{"id":"m3-2015-10","item":"整题"}},
    "trig01": {"q":"已知平面区域 $D=\\{(x,y)\\mid y-2\\le x\\le\\sqrt{4-y^2},0\\le y\\le2\\}$，计算 $I=\\iint\\limits_{D}\\dfrac{(x-y)^2}{x^2+y^2}\\,\\mathrm dx\\mathrm dy$.","a":"极坐标下 $\\frac{(x-y)^{2}}{x^{2}+y^{2}}=(\\cos\\theta-\\sin\\theta)^{2}=\\cos^{2}\\theta-2\\sin\\theta\\cos\\theta+\\sin^{2}\\theta=1-\\sin2\\theta$（平方关系 $\\sin^{2}+\\cos^{2}=1$）。区域 $D$ 是圆盘 $x^{2}+y^{2}\\le4$ 中位于直线 $x=y-2$ 右侧、$0\\le y\\le2$ 的部分：当 $0\\le\\theta\\le\\frac\\pi2$ 时直线约束自动满足（$\\frac2{\\sin\\theta-\\cos\\theta}\\ge2$），$0\\le r\\le2$；当 $\\frac\\pi2\\le\\theta\\le\\pi$ 时直线切割圆盘，$0\\le r\\le\\frac2{\\sin\\theta-\\cos\\theta}$。于是 $I=\\int_0^{\\pi/2}\\!\\!\\int_0^2(1-\\sin2\\theta)r\\,\\mathrm dr\\mathrm d\\theta+\\int_{\\pi/2}^{\\pi}\\!\\!\\int_0^{2/(\\sin\\theta-\\cos\\theta)}(1-\\sin2\\theta)r\\,\\mathrm dr\\mathrm d\\theta$：第一块 $=2\\left(\\frac\\pi2-1\\right)=\\pi-2$，第二块中 $1-\\sin2\\theta=(\\sin\\theta-\\cos\\theta)^{2}$ 与上限的平方约去，得 $2\\cdot\\frac\\pi2=\\pi$。故 $I=2\\pi-2$。","src":"2022 年数三 三(19)","subOf":{"id":"m3-2022-19","item":"整题"}},
    "trig06": {"q":"已知平面区域 $D=\\{(x,y)\\mid y-2\\le x\\le\\sqrt{4-y^2},0\\le y\\le2\\}$，计算 $I=\\iint\\limits_{D}\\dfrac{(x-y)^2}{x^2+y^2}\\,\\mathrm dx\\mathrm dy$.","a":"关键是二倍角 $\\sin2\\theta=2\\sin\\theta\\cos\\theta$：交叉项 $-2\\sin\\theta\\cos\\theta$ 合并成 $-\\sin2\\theta$，被积式化为 $1-\\sin2\\theta=(\\sin\\theta-\\cos\\theta)^{2}$，它与极坐标内层上限 $r=\\frac2{\\sin\\theta-\\cos\\theta}$ 的平方在 $\\int r\\,\\mathrm dr$ 中正好约去；第二块化为 $\\int_{\\pi/2}^{\\pi}2\\,\\mathrm d\\theta=\\pi$，加上第一块 $\\pi-2$，$I=2\\pi-2$（分块与上例相同）。","src":"2022 年数三 三(19)","subOf":{"id":"m3-2022-19","item":"整题"}},
    "trig07": {"q":"设平面区域 $D$ 由曲线 $y=\\sqrt x\\sin\\pi x\\ (0\\le x\\le1)$ 与 $x$ 轴围成，则 $D$ 绕 $x$ 轴旋转所成的旋转体的体积为______.","a":"体积 $V=\\pi\\int_0^1x\\sin^{2}\\pi x\\,\\mathrm dx$；用二倍角 $\\cos2\\pi x=1-2\\sin^{2}\\pi x$ 得降幂 $\\sin^{2}\\pi x=\\frac{1-\\cos2\\pi x}{2}$，于是 $V=\\frac\\pi2\\int_0^1x\\,\\mathrm dx-\\frac\\pi2\\int_0^1x\\cos2\\pi x\\,\\mathrm dx$。后一项分部积分 $=\\left[\\frac{x\\sin2\\pi x}{2\\pi}\\right]_0^1-\\int_0^1\\frac{\\sin2\\pi x}{2\\pi}\\mathrm dx=0$，故 $V=\\frac\\pi2\\cdot\\frac12=\\frac\\pi4$。","src":"2021 年数三 二(13)","subOf":{"id":"m3-2021-13","item":"整题"}},
    "ser02": {"q":"已知级数 $\\sum\\limits_{n=1}^{\\infty}(-1)^n\\sqrt{n}\\sin\\dfrac{1}{n^{\\alpha}}$ 绝对收敛，级数 $\\sum\\limits_{n=1}^{\\infty}\\dfrac{(-1)^n}{n^{2-\\alpha}}$ 条件收敛，则（ ）\n选项：(A) $0<\\alpha\\le\\dfrac{1}{2}$；(B) $\\dfrac{1}{2}<\\alpha\\le1$；(C) $1<\\alpha\\le\\dfrac{3}{2}$；(D) $\\dfrac{3}{2}<\\alpha<2$。","a":"$\\sqrt n\\sin\\frac1{n^{\\alpha}}\\sim n^{\\frac12-\\alpha}$：绝对收敛要求 $\\alpha-\\frac12>1$ 即 $\\alpha>\\frac32$；$\\sum\\frac{(-1)^{n}}{n^{2-\\alpha}}$ 条件收敛要求 $0<2-\\alpha\\le1$ 即 $1\\le\\alpha<2$。同时成立 $\\Leftrightarrow\\frac32<\\alpha<2$。选 (D)。","src":"2012 年数三 一(4)","subOf":{"id":"m3-2012-4","item":"整题（2012 年 一(4)：已知级数 绝对收敛，级数 条件收敛，则（ ））"}},
    "ser06": {"q":"设幂级数 $\\sum\\limits_{n=1}^{\\infty}na_n(x-2)^n$ 的收敛区间为 $(-2,6)$，则 $\\sum\\limits_{n=1}^{\\infty}a_n(x+1)^{2n}$ 的收敛区间为（ ）\n选项：(A) (-2,6)；(B) (-3,1)；(C) (-5,3)；(D) (-17,15)。","a":"由 $\\sum na_n(x-2)^{n}$ 的收敛半径 $R=\\lim\\left|\\frac{na_n}{(n+1)a_{n+1}}\\right|=4$ 得 $\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|=4$，即 $\\sum a_nz^{n}$ 的收敛半径也是 4。于是 $\\sum a_n(x+1)^{2n}$ 要求 $|(x+1)^{2}|<4$，即 $|x+1|<2$，收敛域 $(-3,1)$。选 (B)。","src":"2020 年数三 一(4)","subOf":{"id":"m3-2020-4","item":"整题"}},
    "ext15": {"q":"级数 $\\sum\\limits_{n=1}^{\\infty}\\left(\\dfrac{1}{\\sqrt{n}}-\\dfrac{1}{\\sqrt{n+1}}\\right)\\sin(n+k)$（$k$ 为常数）（ ）\n选项：(A) 绝对收敛；(B) 条件收敛；(C) 发散；(D) 收敛性与 $k$ 有关。","a":"用比较判别法：$\\left|\\left(\\frac1{\\sqrt n}-\\frac1{\\sqrt{n+1}}\\right)\\sin(n+k)\\right|\\le\\frac1{\\sqrt n}-\\frac1{\\sqrt{n+1}}=\\frac{1}{\\sqrt n\\sqrt{n+1}(\\sqrt n+\\sqrt{n+1})}\\sim\\frac1{2n^{3/2}}$，而 $\\sum\\frac1{n^{3/2}}$ 收敛，故原级数绝对收敛。选 (A)。","src":"2016 年数三 一(4)","subOf":{"id":"m3-2016-4","item":"整题"}},
    "ext20": {"q":"设某厂家某产品的产量为 $Q$，成本 $C(Q)=100+13Q$，设产品的单价为 $P$，需求量 $Q(P)=\\dfrac{800}{P+3}-2$，则该厂家获得最大利润时的产量为______.","a":"由 $Q(P)=\\frac{800}{P+3}-2$ 反解得反需求函数 $P=\\frac{800}{Q+2}-3$；利润 $L=PQ-C(Q)=Q\\left(\\frac{800}{Q+2}-3\\right)-100-13Q=700-\\frac{1600}{Q+2}-16Q$。$L'(Q)=\\frac{1600}{(Q+2)^{2}}-16=0\\Rightarrow(Q+2)^{2}=100\\Rightarrow Q=8$（$L''(8)<0$ 取最大），故最大利润时产量 $Q=8$。","src":"2020 年数三 二(11)","subOf":{"id":"m3-2020-11","item":"整题"}},
    "ext23": {"q":"已知微分方程 $y''+ay'+by=ce^x$ 的通解为 $y=(C_1+C_2x)e^{-x}+e^x$，则 $a,b,c$ 依次为（ ）\n选项：(A) 1, 0, 1；(B) 1, 0, 2；(C) 2, 1, 3；(D) 2, 1, 4。","a":"由通解 $y=(C_1+C_2x)\\mathrm e^{-x}+\\mathrm e^{x}$ 读出 $\\lambda=-1$ 为二重特征根，故特征方程 $(\\lambda+1)^{2}=\\lambda^{2}+a\\lambda+b$，得 $a=2,\\;b=1$；把特解 $\\mathrm e^{x}$ 代入 $y''+ay'+by=ce^{x}$ 得 $(1+2+1)\\mathrm e^{x}=c\\mathrm e^{x}$，$c=4$。选 (D)。","src":"2019 年数三 一(3)","subOf":{"id":"m3-2019-3","item":"整题"}},
    "mvt05": {"q":"已知方程 $x^5-5x+k=0$ 有 3 个不同的实根，则 $k$ 的取值范围是（ ）\n选项：(A) $(-\\infty,-4)$；(B) $(4,+\\infty)$；(C) $\\{-4,4\\}$；(D) $(-4,4)$。","a":"设 $g(x)=x^{5}-5x+k$，$g'(x)=5x^{4}-5=5(x^{2}-1)(x^{2}+1)$，驻点 $x=\\pm1$：$g$ 在 $(-\\infty,-1)$、$(1,+\\infty)$ 增，$(-1,1)$ 减，极大值 $g(-1)=4+k$、极小值 $g(1)=k-4$。三个不同实根 $\\Leftrightarrow$ 极大 $>0$ 且极小 $<0$，即 $-4<k<4$。选 (D)。","src":"2019 年数三 一(2)","subOf":{"id":"m3-2019-2","item":"整题（2019 年 一(2)：已知方程 有 3 个不同的实根，则 的取值范围是（ …）"}},
    "la02": {"q":"设 $A$ 为 3 阶矩阵，交换 $A$ 的第 2 行和第 3 行，再将第 2 列的 $-1$ 倍加到第 1 列，得到矩阵 $\\begin{pmatrix}-2&1&-1\\\\1&-1&0\\\\-1&0&0\\end{pmatrix}$，则 $A^{-1}$ 的迹 $\\mathrm{tr}(A^{-1})=$______.","a":"设题中矩阵为 $B=\\begin{pmatrix}-2&1&-1\\\\1&-1&0\\\\-1&0&0\\end{pmatrix}$，两个变换即 $B=P_1AP_2$（$P_1$ 交换第 2、3 行，$P_2$ 把第 2 列的 $-1$ 倍加到第 1 列，二者都是对合初等矩阵），故 $A^{-1}=P_2B^{-1}P_1$。先求 $B^{-1}$：$|B|=1$，按代数余子式得 $B^{-1}=\\begin{pmatrix}0&0&-1\\\\0&-1&-1\\\\-1&-1&1\\end{pmatrix}$；回代得 $A^{-1}=\\begin{pmatrix}0&-1&0\\\\0&0&-1\\\\-1&1&-1\\end{pmatrix}$，故 $\\mathrm{tr}(A^{-1})=-1$。","src":"2022 年数三 二(15)","subOf":{"id":"m3-2022-15","item":"整题"}},
    "zb03": {"q":"行列式 $\\begin{vmatrix}0&a&b&0\\\\a&0&0&b\\\\0&c&d&0\\\\c&0&0&d\\end{vmatrix}=$（ ）\n选项：(A) $(ad-bc)^2$；(B) $-(ad-bc)^2$；(C) $a^2d^2-b^2c^2$；(D) $b^2c^2-a^2d^2$。","a":"按第一行展开（只有 $a_{12}=a$、$a_{13}=b$ 非零）：$D=-aM_{12}+bM_{13}$。$M_{12}=\\begin{vmatrix}a&0&b\\\\0&d&0\\\\c&0&d\\end{vmatrix}=d(ad-bc)$，$M_{13}=\\begin{vmatrix}a&0&b\\\\0&c&0\\\\c&0&d\\end{vmatrix}=c(ad-bc)$，故 $D=-(ad-bc)^{2}$。选 (B)。","src":"2014 年数三 一(5)","subOf":{"id":"m3-2014-5","item":"整题（2014 年 一(5)：行列式 （ ））"}},
    "zb05": {"q":"设 $A$ 为 3 阶矩阵，将 $A$ 的第 2 列加到第 1 列得矩阵 $B$，再交换 $B$ 的第 2 行与第 3 行得单位矩阵. 记 $P_1=\\begin{pmatrix}1&0&0\\\\1&1&0\\\\0&0&1\\end{pmatrix}$，$P_2=\\begin{pmatrix}1&0&0\\\\0&0&1\\\\0&1&0\\end{pmatrix}$，则 $A=$（ ）\n选项：(A) $P_1P_2$；(B) $P_1^{-1}P_2$；(C) $P_2P_1$；(D) $P_2P_1^{-1}$。","a":"「第 2 列加到第 1 列」是右乘初等矩阵 $P_1$、「交换第 2、3 行」是左乘 $P_2$，故 $P_2AP_1=E$，解得 $A=P_2^{-1}P_1^{-1}=P_2P_1^{-1}$（对换矩阵的逆是自身，「列加」矩阵的逆是对应的「列减」矩阵）。选 (D)。","src":"2011 年数三 一(5)","subOf":{"id":"m3-2011-5","item":"整题"}},
    "kn37": {"q":"设 $A,B$ 为 $n$ 阶矩阵，记 $r(X)$ 为矩阵 $X$ 的秩，$(X,Y)$ 表示分块矩阵，则（ ）\n选项：(A) $r(A,AB)=r(A)$；(B) $r(A,BA)=r(A)$；(C) $r(A,B)=\\max\\{r(A),r(B)\\}$；(D) $r(A,B)=r(A^{\\mathrm{T}},B^{\\mathrm{T}})$。","a":"$AB$ 的每一列 $A\\beta_j$ 都是 $A$ 的列向量组的线性组合，故 $(A,AB)$ 与 $A$ 的列组等价，$r(A,AB)=r(A)$，(A) 正确。(B) $BA$ 的列一般不能由 $A$ 的列表示；(C) 一般 $r(A,B)\\ge\\max\\{r(A),r(B)\\}$（如 $A=E,B=-E$ 时 $r(A,B)=n$）；(D) $r(A,B)$ 与 $r(A^{T},B^{T})$ 无必然关系。选 (A)。","src":"2018 年数三 一(6)","subOf":{"id":"m3-2018-6","item":"整题（2018 年 一(6)：设 为 阶矩阵，记 为矩阵 的秩， 表示分块矩阵，则…）"}},
    "zb06": {"q":"设 $\\alpha_1=\\begin{pmatrix}0\\\\0\\\\c_1\\end{pmatrix}$，$\\alpha_2=\\begin{pmatrix}0\\\\1\\\\c_2\\end{pmatrix}$，$\\alpha_3=\\begin{pmatrix}1\\\\-1\\\\c_3\\end{pmatrix}$，$\\alpha_4=\\begin{pmatrix}-1\\\\1\\\\c_4\\end{pmatrix}$，其中 $c_1,c_2,c_3,c_4$ 为任意常数，则下列向量组线性相关的为（ ）\n选项：(A) $\\alpha_1,\\alpha_2,\\alpha_3$；(B) $\\alpha_1,\\alpha_2,\\alpha_4$；(C) $\\alpha_1,\\alpha_3,\\alpha_4$；(D) $\\alpha_2,\\alpha_3,\\alpha_4$。","a":"看第 1、2 分量：$\\alpha_3+\\alpha_4=(0,0,c_3+c_4)$ 与 $\\alpha_1=(0,0,c_1)$ 同向，即 $\\alpha_1$ 可由 $\\alpha_3,\\alpha_4$ 线性表示，故 $\\alpha_1,\\alpha_3,\\alpha_4$ 恒线性相关，选 (C)。其余三组按列排成矩阵的行列式分别为 $-c_1$、$c_1$、$-(c_2+c_4)$，只在特定常数下为 0，不是「必相关」。","src":"2012 年数三 一(5)","subOf":{"id":"m3-2012-5","item":"整题"}},
    "zb08": {"q":"设 $A$ 为 $4\\times3$ 矩阵，$\\eta_1,\\eta_2,\\eta_3$ 是非齐次线性方程组 $Ax=\\beta$ 的 3 个线性无关的解，$k_1,k_2$ 为任意常数，则 $Ax=\\beta$ 的通解为（ ）\n选项：(A) $\\dfrac{\\eta_2+\\eta_3}{2}+k_1(\\eta_2-\\eta_1)$；(B) $\\dfrac{\\eta_2-\\eta_3}{2}+k_1(\\eta_2-\\eta_1)$；(C) $\\dfrac{\\eta_2+\\eta_3}{2}+k_1(\\eta_2-\\eta_1)+k_2(\\eta_3-\\eta_1)$；(D) $\\dfrac{\\eta_2-\\eta_3}{2}+k_1(\\eta_2-\\eta_1)+k_2(\\eta_3-\\eta_1)$。","a":"$A$ 为 $4\\times3$ 矩阵；3 个无关解给出两个无关的齐次解 $\\eta_2-\\eta_1$、$\\eta_3-\\eta_1$，故 $n-r(A)\\ge2$，又 $r(A)\\ge1$，只能 $r(A)=1$，基础解系恰含 2 个向量。$\\frac{\\eta_2+\\eta_3}{2}=\\eta_1+\\frac{(\\eta_2-\\eta_1)+(\\eta_3-\\eta_1)}2$ 是特解，故通解为 $\\frac{\\eta_2+\\eta_3}{2}+k_1(\\eta_2-\\eta_1)+k_2(\\eta_3-\\eta_1)$。选 (C)。","src":"2011 年数三 一(6)","subOf":{"id":"m3-2011-6","item":"整题（2011 年 一(6)：设 为 矩阵， 是非齐次线性方程组 的 3 个线性无…）"}},
    "zb23": {"q":"设 $A$ 为 3 阶矩阵，$\\alpha_1,\\alpha_2$ 为 $A$ 的属于特征值 1 的线性无关的特征向量，$\\alpha_3$ 为 $A$ 的属于特征值 $-1$ 的特征向量，则满足 $P^{-1}AP=\\begin{pmatrix}1&0&0\\\\0&-1&0\\\\0&0&1\\end{pmatrix}$ 的可逆矩阵 $P$ 可为（ ）\n选项：(A) $(\\alpha_1+\\alpha_3,\\alpha_2,-\\alpha_3)$；(B) $(\\alpha_1+\\alpha_2,\\alpha_2,-\\alpha_3)$；(C) $(\\alpha_1+\\alpha_3,-\\alpha_3,\\alpha_2)$；(D) $(\\alpha_1+\\alpha_2,-\\alpha_3,\\alpha_2)$。","a":"对角阵要求 $P$ 的三列依次是 $\\lambda=1,-1,1$ 的特征向量。$\\alpha_1,\\alpha_2$ 属 $\\lambda=1$（其和仍是特征向量），$\\alpha_3$ 属 $\\lambda=-1$；不同特征值的特征向量之和不再是特征向量，故含 $\\alpha_3$ 的「和」不能作第一列。只有 (D) 的列依次来自 $\\lambda=1,-1,1$ 且前两列线性无关：(D)。","src":"2020 年数三 一(6)","subOf":{"id":"m3-2020-6","item":"整题（2020 年 一(6)：设 为 3 阶矩阵， 为 的属于特征值 1 的线性无…）"}},
    "zb25": {"q":"设 $A,B$ 是可逆矩阵，且 $A$ 与 $B$ 相似，则下列结论错误的是（ ）\n选项：(A) $A^{\\mathrm{T}}$ 与 $B^{\\mathrm{T}}$ 相似；(B) $A^{-1}$ 与 $B^{-1}$ 相似；(C) $A+A^{\\mathrm{T}}$ 与 $B+B^{\\mathrm{T}}$ 相似；(D) $A+A^{-1}$ 与 $B+B^{-1}$ 相似。","a":"相似保持特征多项式、迹、行列式、秩，也保持 $A$ 的多项式、逆、伴随等运算的相似性，故 (A)(B)(D) 成立；但 $A+A^{T}$ 含「转置」这一非相似不变的运算——相似只给出 $A^{T}\\sim B^{T}$，得不到 $A+A^{T}\\sim B+B^{T}$，故 (C) 不成立。选 (C)。","src":"2016 年数三 一(5)","subOf":{"id":"m3-2016-5","item":"整题（2016 年 一(5)：设 是可逆矩阵，且 与 相似，则下列结论错误的是（ …）"}},
    "zb27": {"q":"行列式 $\\begin{vmatrix}a&0&-1&1\\\\0&a&1&-1\\\\-1&1&a&0\\\\1&-1&0&a\\end{vmatrix}=$______.","a":"把矩阵按 $2\\times2$ 分块：$M=\\begin{pmatrix}aI_2&C\\\\C&aI_2\\end{pmatrix}$，$C=\\begin{pmatrix}-1&1\\\\1&-1\\end{pmatrix}$（先做倍加——第 2 行加到第 1 行、第 3 行加到第 4 行——可看穿结构）。分块行列式按 Schur 补展开：$|M|=|aI_2|\\cdot|aI_2-C(aI_2)^{-1}C|=|a^{2}I_2-C^{2}|$；由 $C^{2}=2C$ 知 $C$ 的特征值为 $0,2$，于是 $a^{2}I-C^{2}$ 的特征值为 $a^{2}$ 与 $a^{2}-4$，$|M|=a^{2}(a^{2}-4)$。","src":"2020 年数三 二(13)","subOf":{"id":"m3-2020-13","item":"整题"}},
    "zb33": {"q":"设 $\\alpha_1=(\\lambda,1,1)^{\\mathrm T}$，$\\alpha_2=(1,\\lambda,1)^{\\mathrm T}$，$\\alpha_3=(1,1,\\lambda)^{\\mathrm T}$，$\\alpha_4=(1,\\lambda,\\lambda^2)^{\\mathrm T}$，若 $\\alpha_1,\\alpha_2,\\alpha_3$ 与 $\\alpha_1,\\alpha_2,\\alpha_4$ 等价，则 $\\lambda$ 的取值范围是（ ）\n选项：(A) {0,1}；(B) {λ | λ∈R, λ≠−2}；(C) {λ | λ∈R, λ≠−1, λ≠−2}；(D) {λ | λ∈R, λ≠−1}。","a":"两组向量等价 $\\Leftrightarrow$ 秩相等且互相可表示。$\\det(\\alpha_1,\\alpha_2,\\alpha_3)=\\begin{vmatrix}\\lambda&1&1\\\\1&\\lambda&1\\\\1&1&\\lambda\\end{vmatrix}=(\\lambda-1)^{2}(\\lambda+2)$，$\\det(\\alpha_1,\\alpha_2,\\alpha_4)=\\begin{vmatrix}\\lambda&1&1\\\\1&\\lambda&\\lambda\\\\1&1&\\lambda^{2}\\end{vmatrix}=(\\lambda^{2}-1)^{2}$。$\\lambda=-2$ 时秩 2 与 3、$\\lambda=-1$ 时秩 3 与 2，均不等价；其余 $\\lambda$（含 $\\lambda=1$，四向量全为 $(1,1,1)$，两组秩都为 1）等价。选 (C)。","src":"2022 年数三 一(7)","subOf":{"id":"m3-2022-7","item":"整题"}},
    "ln03": {"q":"设 4 阶矩阵 $A=(a_{ij})$ 不可逆，$a_{12}$ 的代数余子式 $A_{12}\\ne0$，$\\alpha_1,\\alpha_2,\\alpha_3,\\alpha_4$ 为矩阵 $A$ 的列向量组，$A^*$ 为 $A$ 的伴随矩阵，则方程组 $A^*x=0$ 的通解为（ ）\n选项：(A) $x=k_1\\alpha_1+k_2\\alpha_2+k_3\\alpha_3$；(B) $x=k_1\\alpha_1+k_2\\alpha_2+k_3\\alpha_4$；(C) $x=k_1\\alpha_1+k_2\\alpha_3+k_3\\alpha_4$；(D) $x=k_1\\alpha_2+k_2\\alpha_3+k_3\\alpha_4$。","a":"$A_{12}\\ne0$ 说明删去第 1 行、第 2 列的三阶子式非零，即 $\\alpha_1,\\alpha_3,\\alpha_4$ 线性无关。又 $A$ 不可逆而存在三阶非零子式 ⇒ $r(A)=3$ ⇒ $r(A^{*})=1$，$A^{*}x=0$ 的基础解系含 $4-1=3$ 个向量，通解 $x=k_1\\alpha_1+k_2\\alpha_3+k_3\\alpha_4$。选 (C)。","src":"2020 年数三 一(5)","subOf":{"id":"m3-2020-5","item":"整题"}},
    "ln08": {"q":"设 $\\alpha_1=\\begin{pmatrix}0\\\\0\\\\c_1\\end{pmatrix}$，$\\alpha_2=\\begin{pmatrix}0\\\\1\\\\c_2\\end{pmatrix}$，$\\alpha_3=\\begin{pmatrix}1\\\\-1\\\\c_3\\end{pmatrix}$，$\\alpha_4=\\begin{pmatrix}-1\\\\1\\\\c_4\\end{pmatrix}$，其中 $c_1,c_2,c_3,c_4$ 为任意常数，则下列向量组线性相关的为（ ）\n选项：(A) $\\alpha_1,\\alpha_2,\\alpha_3$；(B) $\\alpha_1,\\alpha_2,\\alpha_4$；(C) $\\alpha_1,\\alpha_3,\\alpha_4$；(D) $\\alpha_2,\\alpha_3,\\alpha_4$。","a":"把 $\\alpha_1,\\alpha_3,\\alpha_4$ 按列排成矩阵，其第 1 行是 $(0,1,-1)$、第 2 行是 $(0,-1,1)=-(0,1,-1)$，两行成比例 ⇒ 行列式为 0，故三向量恒线性相关（相关 $\\Leftrightarrow$ 某向量可由其余向量表示：$\\alpha_3+\\alpha_4$ 与 $\\alpha_1$ 同向）。选 (C)。","src":"2012 年数三 一(5)","subOf":{"id":"m3-2012-5","item":"整题"}},
    "ln09": {"q":"设 $A$ 为 2 阶矩阵，$P=(\\alpha,A\\alpha)$，其中 $\\alpha$ 是非零向量且不是 $A$ 的特征向量.(Ⅰ) 证明 $P$ 为可逆矩阵.(Ⅱ) 若 $A^2\\alpha+A\\alpha-6\\alpha=0$，求 $P^{-1}AP$，并判断 $A$ 是否相似于对角矩阵.","a":"（Ⅰ）若 $P=(\\alpha,A\\alpha)$ 不可逆，则 $A\\alpha$ 与 $\\alpha$ 线性相关，即 $A\\alpha=\\lambda\\alpha$，与「$\\alpha$ 不是特征向量」矛盾，故 $P$ 可逆。（Ⅱ）由 $A^{2}\\alpha+A\\alpha-6\\alpha=0$ 得 $A(A\\alpha)=6\\alpha-A\\alpha$，于是 $AP=A(\\alpha,A\\alpha)=(A\\alpha,6\\alpha-A\\alpha)=(\\alpha,A\\alpha)\\begin{pmatrix}0&6\\\\1&-1\\end{pmatrix}=PB$；$B=\\begin{pmatrix}0&6\\\\1&-1\\end{pmatrix}$ 的特征方程 $\\lambda^{2}+\\lambda-6=0$ 给出互异特征值 $2,-3$，故 $B$ 可对角化，$A$ 与 $B$ 相似也可对角化。","src":"2020 年数三 三(21)","subOf":{"id":"m3-2020-21","item":"整题"}},
    "la05": {"q":"设 $\\alpha$ 为 $n$ 维单位列向量，$E$ 为 $n$ 阶单位矩阵，则（ ）\n选项：(A) $E-\\alpha\\alpha^{\\mathrm{T}}$ 不可逆；(B) $E+\\alpha\\alpha^{\\mathrm{T}}$ 不可逆；(C) $E+2\\alpha\\alpha^{\\mathrm{T}}$ 不可逆；(D) $E-2\\alpha\\alpha^{\\mathrm{T}}$ 不可逆。","a":"$\\alpha^{T}\\alpha=1$，且 $(E-\\alpha\\alpha^{T})\\alpha=\\alpha-\\alpha(\\alpha^{T}\\alpha)=0$ 而 $\\alpha\\ne0$，故 $E-\\alpha\\alpha^{T}$ 不可逆，选 (A)。$\\alpha\\alpha^{T}$ 的特征值为 1（方向 $\\alpha$）与 0（重 $n-1$），故 $E+k\\alpha\\alpha^{T}$ 的特征值为 $1+k,1$，$k=1,2,-2$ 时均不含 0，可逆。","src":"2017 年数三 一(5)","subOf":{"id":"m3-2017-5","item":"整题（2017 年 一(5)：设 为 维单位列向量， 为 阶单位矩阵，则（ ））"}},
    "la15": {"q":"设二次型 $f(x_1,x_2)=x_1^2-4x_1x_2+4x_2^2$ 经过正交变换 $\\begin{pmatrix}x_1\\\\x_2\\end{pmatrix}=Q\\begin{pmatrix}y_1\\\\y_2\\end{pmatrix}$ 化为二次型 $g(y_1,y_2)=ay_1^2+4y_1y_2+by_2^2$，其中 $a\\ge b$.(Ⅰ) 求 $a$，$b$ 的值.(Ⅱ) 求正交矩阵 $Q$.","a":"（Ⅰ）$f$ 的矩阵 $A=\\begin{pmatrix}1&-2\\\\-2&4\\end{pmatrix}$，$g$ 的矩阵 $B=\\begin{pmatrix}a&2\\\\2&b\\end{pmatrix}$；正交变换 $x=Qy$ 使 $f\\to g$ 即 $B=Q^{T}AQ$（正交相似），故 $a+b=\\mathrm{tr}A=5$、$ab-4=|A|=0$，结合 $a\\ge b$ 得 $a=4,b=1$。（Ⅱ）取 $Q=\\begin{pmatrix}0&1\\\\-1&0\\end{pmatrix}$（$x_1=y_2,\\;x_2=-y_1$），代入得 $Q^{T}AQ=\\begin{pmatrix}4&2\\\\2&1\\end{pmatrix}=B$ ✓（与 $Q$ 相差一个符号的矩阵同样可行）。","src":"2020 年数三 三(20)","subOf":{"id":"m3-2020-20","item":"整题"}},
    "kn31": {"q":"多项式 $f(x)=\\begin{vmatrix}x&x&1&2x\\\\1&x&2&-1\\\\2&1&x&1\\\\2&-1&1&x\\end{vmatrix}$ 中 $x^3$ 项的系数为______.","a":"把 $f(x)$ 看成 4 阶行列式，含 $x^{3}$ 的项只来自「取 3 个含 $x$ 的元素 + 1 个常数元素」的足标排列，穷举只有两个：① $(1,2),(2,1),(3,3),(4,4)$：元素为 $x\\cdot1\\cdot x\\cdot x$，排列 $(2,1,3,4)$ 是一次对换（符号 $-1$），贡献 $-x^{3}$；② $(1,4),(2,2),(3,3),(4,1)$：元素为 $2x\\cdot x\\cdot x\\cdot2$，排列 $(4,2,3,1)$ 含 5 个逆序（符号 $-1$），贡献 $-4x^{3}$。其余排列含 $x$ 的个数不是 3（对角排列给出 $x^{4}$，再其余至多 2 个 $x$）。故 $x^{3}$ 的系数 $=-1-4=-5$。","src":"2021 年数三 二(15)","subOf":{"id":"m3-2021-15","item":"整题"}},
    "kn35": {"q":"设 $A$ 为 3 阶矩阵，$P$ 为 3 阶可逆矩阵，且 $P^{-1}AP=\\begin{pmatrix}1&0&0\\\\0&1&0\\\\0&0&2\\end{pmatrix}$. 若 $P=(\\alpha_1,\\alpha_2,\\alpha_3)$，$Q=(\\alpha_1+\\alpha_2,\\alpha_2,\\alpha_3)$，则 $Q^{-1}AQ=$（ ）\n选项：(A) $\\begin{pmatrix}1&0&0\\\\0&2&0\\\\0&0&1\\end{pmatrix}$；(B) $\\begin{pmatrix}1&0&0\\\\0&1&0\\\\0&0&2\\end{pmatrix}$；(C) $\\begin{pmatrix}2&0&0\\\\0&1&0\\\\0&0&2\\end{pmatrix}$；(D) $\\begin{pmatrix}2&0&0\\\\0&2&0\\\\0&0&1\\end{pmatrix}$。","a":"$Q=(\\alpha_1+\\alpha_2,\\alpha_2,\\alpha_3)=PE$（$E=\\begin{pmatrix}1&0&0\\\\1&1&0\\\\0&0&1\\end{pmatrix}$，即「第 1 列加到第 2 列」的初等矩阵），于是 $Q^{-1}AQ=E^{-1}(P^{-1}AP)E$：对 $\\Lambda=\\mathrm{diag}(1,1,2)$ 作此类相似变换，$\\lambda_1=\\lambda_2=1$ 的特征子空间内部换基不改变对角形式，结果仍为 $\\mathrm{diag}(1,1,2)$。选 (B)。","src":"2012 年数三 一(6)","subOf":{"id":"m3-2012-6","item":"整题（2012 年 一(6)：设 为 3 阶矩阵， 为 3 阶可逆矩阵，且 . 若…）"}},
    "kn44": {"q":"设 $A$ 为 4 阶实对称矩阵，且 $A^2+A=O$. 若 $A$ 的秩为 3，则 $A$ 相似于（ ）\n选项：(A) $\\begin{pmatrix}1&0&0&0\\\\0&1&0&0\\\\0&0&1&0\\\\0&0&0&0\\end{pmatrix}$；(B) $\\begin{pmatrix}1&0&0&0\\\\0&1&0&0\\\\0&0&-1&0\\\\0&0&0&0\\end{pmatrix}$；(C) $\\begin{pmatrix}1&0&0&0\\\\0&-1&0&0\\\\0&0&-1&0\\\\0&0&0&0\\end{pmatrix}$；(D) $\\begin{pmatrix}-1&0&0&0\\\\0&-1&0&0\\\\0&0&-1&0\\\\0&0&0&0\\end{pmatrix}$。","a":"由 $A^{2}+A=O$ 得 $A(A+E)=O$；设 $\\lambda$ 为特征值则 $\\lambda^{2}+\\lambda=0$，$\\lambda\\in\\{0,-1\\}$。$A$ 实对称必可对角化，$r(A)=3$ 说明恰有 3 个非零特征值，即三个 $-1$ 与一个 $0$，故 $A\\sim\\mathrm{diag}(-1,-1,-1,0)$。选 (D)。","src":"2010 年数三 一(6)","subOf":{"id":"m3-2010-6","item":"整题（2010 年 一(6)：设 为 4 阶实对称矩阵，且 . 若 的秩为 3，则…）"}},
    "kn68": {"q":"设二次型 $f(x_1,x_2,x_3)=a(x_1^2+x_2^2+x_3^2)+2x_1x_2+2x_2x_3+2x_1x_3$ 的正、负惯性指数分别为 $1,2$，则（ ）\n选项：(A) $a>1$；(B) $a<-2$；(C) $-2<a<1$；(D) $a=1$ 或 $a=-2$。","a":"二次型矩阵 $A=\\begin{pmatrix}a&1&1\\\\1&a&1\\\\1&1&a\\end{pmatrix}=aI+J$（$J$ 全 1 阵，特征值 $3,0,0$），故 $A$ 的特征值为 $a+2$（一个，对应 $(1,1,1)$）与 $a-1$（二重）。正、负惯性指数为 $1,2$ ⇒ 一正两负 ⇒ $a+2>0,\\;a-1<0$ ⇒ $-2<a<1$。选 (C)。","src":"2016 年数三 一(6)","subOf":{"id":"m3-2016-6","item":"整题"}},
    "zb07": {"q":"设 $A,B,C$ 均为 $n$ 阶矩阵. 若 $AB=C$，且 $B$ 可逆，则（ ）\n选项：(A) 矩阵 $C$ 的行向量组与矩阵 $A$ 的行向量组等价；(B) 矩阵 $C$ 的列向量组与矩阵 $A$ 的列向量组等价；(C) 矩阵 $C$ 的行向量组与矩阵 $B$ 的行向量组等价；(D) 矩阵 $C$ 的列向量组与矩阵 $B$ 的列向量组等价。","a":"$C=AB$ 的每一列都是 $A$ 的列的线性组合 ⇒ $C$ 的列组可由 $A$ 的列组表示；又 $B$ 可逆给出 $A=CB^{-1}$ ⇒ $A$ 的列组也可由 $C$ 的列组表示。互相可表示即等价，选 (B)。（同秩是等价的必要条件而非充分条件。）","src":"2013 年数三 一(5)"},
    "zb09": {"q":"已知矩阵 $A=\\begin{pmatrix}1&0&-1\\\\2&-1&1\\\\-1&2&-5\\end{pmatrix}$，若存在下三角可逆矩阵 $P$ 和上三角可逆矩阵 $Q$，使 $PAQ$ 为对角矩阵，则 $P,Q$ 可以分别取（ ）\n选项：(A) P=单位阵, Q=[[1,0,1],[0,1,3],[0,0,1]]；(B) P=[[1,0,0],[2,−1,0],[−3,2,1]], Q=单位阵；(C) P=[[1,0,0],[2,−1,0],[−3,2,1]], Q=[[1,0,1],[0,1,3],[0,0,1]]；(D) P=单位阵, Q=[[1,2,−3],[0,−1,2],[0,0,1]]。","a":"按「初等行变换求逆」的方法：对 $(A,E)$ 作行变换把 $A$ 化为行简化阶梯形，所作行变换之积即 $P=\\begin{pmatrix}1&0&0\\\\2&-1&0\\\\-3&2&1\\end{pmatrix}$；对 $\\begin{pmatrix}A\\\\E\\end{pmatrix}$ 作相应列变换得 $Q=\\begin{pmatrix}1&0&1\\\\0&1&3\\\\0&0&1\\end{pmatrix}$（上三角），此时 $PAQ=\\mathrm{diag}(1,1,0)$ 为对角阵。选 (C)。","src":"2021 年数三 一(7)","subOf":{"id":"m3-2021-7","item":"整题（2021 年 一(7)：已知矩阵 ，若存在下三角可逆矩阵 和上三角可逆矩阵 …）"}},
    "zb10": {"q":"设矩阵 $A=\\begin{pmatrix}2&1&0\\\\1&2&0\\\\1&a&b\\end{pmatrix}$ 仅有两个不同的特征值，若 $A$ 相似于对角矩阵，求 $a,b$ 的值，并求可逆矩阵 $P$，使 $P^{-1}AP$ 为对角矩阵.","a":"$|\\lambda E-A|=\\begin{vmatrix}\\lambda-2&-1&0\\\\-1&\\lambda-2&0\\\\-1&-a&\\lambda-b\\end{vmatrix}=(\\lambda-b)\\left[(\\lambda-2)^{2}-1\\right]=(\\lambda-b)(\\lambda-3)(\\lambda-1)$。只有两个不同特征值，需可对角化：① $b=3$（特征值 $3,3,1$）时要求 $r(3E-A)=1$，得 $a=-1$，取 $P=\\begin{pmatrix}1&0&-1\\\\1&0&1\\\\0&1&1\\end{pmatrix}$ 有 $P^{-1}AP=\\mathrm{diag}(3,3,1)$；② $b=1$（特征值 $1,1,3$）时要求 $r(E-A)=1$，得 $a=1$，取 $P=\\begin{pmatrix}1&0&1\\\\-1&0&1\\\\0&1&0\\end{pmatrix}$ 有 $P^{-1}AP=\\mathrm{diag}(1,1,3)$。求 $A^{n}$ 时用 $A^{n}=P\\Lambda^{n}P^{-1}$。","src":"2021 年数三 三(21)","subOf":{"id":"m3-2021-21","item":"整题"}},
    "zb11": {"q":"设 $A$ 是 4 阶矩阵，$A^*$ 是 $A$ 的伴随矩阵，若线性方程组 $Ax=0$ 的基础解系中只有 2 个向量，则 $r(A^*)=$（ ）\n选项：(A) 0；(B) 1；(C) 2；(D) 3。","a":"$Ax=0$ 的基础解系中只有 2 个向量 ⇒ $n-r(A)=2$；$A$ 为 4 阶矩阵，故 $r(A)=2<n-1=3$，此时 $A$ 的所有 3 阶子式为 0，$A^{*}=O$，$r(A^{*})=0$。选 (A)。","src":"2019 年数三 一(5)","subOf":{"id":"m3-2019-5","item":"整题"}},
    "zb22": {"q":"设 $A$ 为 3 阶矩阵，$A=\\begin{pmatrix}1&0&0\\\\0&-1&0\\\\0&0&0\\end{pmatrix}$，则 $A$ 的特征值为 $1,-1,0$ 的充分必要条件是（ ）\n选项：(A) 存在可逆矩阵 P,Q，使得 A=PAQ；(B) 存在可逆矩阵 P，使得 A=PAP⁻¹；(C) 存在正交矩阵 Q，使得 A=QAQ⁻¹；(D) 存在可逆矩阵 P，使得 A=PAPᵀ。","a":"「$A$ 的特征值为 $1,-1,0$」即「$A$ 与 $\\mathrm{diag}(1,-1,0)$ 相似」，充要条件是存在可逆 $P$ 使 $A=PAP^{-1}$（(B)）。(A) $A=PAQ$ 是等价（秩相同即可）；(C) 正交相似要求 $A$ 实对称；(D) 是合同。均不等价。选 (B)。","src":"2022 年数三 一(5)","subOf":{"id":"m3-2022-5","item":"整题（2022 年 一(5)：设 为 3 阶矩阵， ，则 的特征值为 的充分必要条…）"}},
    "kn25": {"q":"设 $\\alpha_1,\\alpha_2,\\alpha_3$ 均为 3 维向量，则对任意常数 $k,l$，向量组 $\\alpha_1+k\\alpha_3,\\alpha_2+l\\alpha_3$ 线性无关是向量组 $\\alpha_1,\\alpha_2,\\alpha_3$ 线性无关的（ ）\n选项：(A) 必要非充分条件；(B) 充分非必要条件；(C) 充分必要条件；(D) 既非充分也非必要条件。","a":"必要性：$\\alpha_1,\\alpha_2,\\alpha_3$ 无关时取它们为基，$\\alpha_1+k\\alpha_3$、$\\alpha_2+l\\alpha_3$ 的坐标是 $(1,0,k)$、$(0,1,l)$，前两个分量已保证线性无关，故对任意 $k,l$ 成立。非充分：取 $\\alpha_1,\\alpha_2$ 无关、$\\alpha_3=\\alpha_1+\\alpha_2$（三向量已相关），此时 $\\alpha_1+k\\alpha_3$、$\\alpha_2+l\\alpha_3$ 的系数行列式为 $1+k+l$，取 $k=1,l=-2$ 即线性相关 ⇒ 题设不保证。选 (A)（必要非充分）。","src":"2014 年数三 一(6)","subOf":{"id":"m3-2014-6","item":"整题"}},
    "kn27": {"q":"设向量组 Ⅰ：$\\alpha_1,\\alpha_2,\\cdots,\\alpha_r$ 可由向量组 Ⅱ：$\\beta_1,\\beta_2,\\cdots,\\beta_s$ 线性表示. 下列命题正确的是（ ）\n选项：(A) 若向量组 Ⅰ 线性无关,则 $r\\le s$；(B) 若向量组 Ⅰ 线性相关,则 $r>s$；(C) 若向量组 Ⅱ 线性无关,则 $r\\le s$；(D) 若向量组 Ⅱ 线性相关,则 $r>s$。","a":"用秩作桥梁：Ⅰ 可由 Ⅱ 表示 ⇒ $r(Ⅰ)\\le r(Ⅱ)\\le s$；若 Ⅰ 线性无关则 $r(Ⅰ)=r$，故 $r\\le s$，(A) 正确。相关只能说明 $r(Ⅰ)<r$，与 $s$ 无固定关系，(B) 错；(C)(D) 把更强的条件加在 Ⅱ 上也无法比较 $r$ 与 $s$。选 (A)。","src":"2010 年数三 一(5)","subOf":{"id":"m3-2010-5","item":"整题（2010 年 一(5)：设向量组 Ⅰ： 可由向量组 Ⅱ： 线性表示. 下列命…）"}},
    "ln10": {"q":"二次型 $f(x_1,x_2,x_3)=(x_1+x_2)^2+(x_2+x_3)^2-(x_3-x_1)^2$ 的正惯性指数与负惯性指数依次为（ ）\n选项：(A) 2,0；(B) 1,1；(C) 2,1；(D) 1,2。","a":"先写二次型矩阵：$x_i^{2}$ 的系数为 $a_{ii}$，交叉项 $2x_ix_j$ 的系数平分给 $a_{ij}$ 与 $a_{ji}$。展开 $f=(x_1+x_2)^{2}+(x_2+x_3)^{2}-(x_3-x_1)^{2}=2x_2^{2}+2x_1x_2+2x_1x_3+2x_2x_3$，故 $A=\\begin{pmatrix}0&1&1\\\\1&2&1\\\\1&1&0\\end{pmatrix}$；$|\\lambda E-A|=\\lambda^{3}-2\\lambda^{2}-3\\lambda=\\lambda(\\lambda+1)(\\lambda-3)$，特征值 $3,0,-1$，正、负惯性指数各为 1。选 (B)。","src":"2021 年数三 一(5)","subOf":{"id":"m3-2021-5","item":"整题"}},
    "zb26": {"q":"设 4 阶矩阵 $A=(a_{ij})$ 不可逆，$a_{12}$ 的代数余子式 $A_{12}\\ne0$，$\\alpha_1,\\alpha_2,\\alpha_3,\\alpha_4$ 为矩阵 $A$ 的列向量组，$A^*$ 为 $A$ 的伴随矩阵，则方程组 $A^*x=0$ 的通解为（ ）\n选项：(A) $x=k_1\\alpha_1+k_2\\alpha_2+k_3\\alpha_3$；(B) $x=k_1\\alpha_1+k_2\\alpha_2+k_3\\alpha_4$；(C) $x=k_1\\alpha_1+k_2\\alpha_3+k_3\\alpha_4$；(D) $x=k_1\\alpha_2+k_2\\alpha_3+k_3\\alpha_4$。","a":"核心恒等式 $AA^{*}=A^{*}A=|A|E$。$A$ 不可逆而 $A_{12}\\ne0$ ⇒ 有三阶非零子式 ⇒ $r(A)=3=n-1$ ⇒ $r(A^{*})=1$；于是 $A^{*}x=0$ 的基础解系含 $3$ 个向量，且由 $A^{*}A=O$ 知 $A$ 的每一列都是它的解，结合 $A_{12}\\ne0$ 保证 $\\alpha_1,\\alpha_3,\\alpha_4$ 无关，得通解 $x=k_1\\alpha_1+k_2\\alpha_3+k_3\\alpha_4$。选 (C)。","src":"2020 年数三 一(5)","subOf":{"id":"m3-2020-5","item":"整题"}},

    "tp15": {"q":"（2022 数三）设 $I_1=\\int_0^1\\dfrac{\\ln(1+x)}{2(1+\\cos x)}\\,dx$，$I_2=\\int_0^1\\dfrac{2x}{1+\\cos x}\\,dx$，$I_3=\\int_0^1\\dfrac{2x}{1+\\sin x}\\,dx$，则（ ）(A) $I_1<I_2<I_3$；(B) $I_2<I_1<I_3$；(C) $I_1<I_3<I_2$；(D) $I_3<I_2<I_1$","a":"在 $(0,1)$ 内 $\\ln(1+x)<x$，故 $\\dfrac{\\ln(1+x)}{2(1+\\cos x)}<\\dfrac{x}{1+\\cos x}<\\dfrac{2x}{1+\\cos x}$，即 $I_1<I_2$。又 $\\cos x>\\sin x$，故 $1+\\cos x>1+\\sin x$，从而 $\\dfrac{2x}{1+\\cos x}<\\dfrac{2x}{1+\\sin x}$，即 $I_2<I_3$。故 $I_1<I_2<I_3$，选 (A)。","src":"2022 年数三真题","subOf":{"id":"m3-2022-4","item":"整题（2022 年 一(4)：若 ， ， ，则（ ））"}},
  };

  // ============ 知识点关系标签 ============
  const REL = {
  "lim01": [{ to: "inf01", tag: "等价变换", note: "等价" }, { to: "lim05", tag: "同类" }, { to: "ineq01", tag: "理论", note: "结论" }, { to: "lim02", tag: "同类" }, { to: "lim03", tag: "同类", src: "mirror" }, { to: "lim04", tag: "同类", src: "mirror" }, { to: "lim06", tag: "同类", src: "mirror" }, { to: "lim08", tag: "同类", src: "mirror" }, { to: "ext03", tag: "前置" } ],
  "lim09": [ { to: "lim11", tag: "延伸", note: "推广" }, { to: "lim10", tag: "同类" }, { to: "ineq03", tag: "理论", note: "结论" }, { to: "lim11", tag: "同类", src: "mirror", note: "推广" }, { to: "tp01", tag: "同类", src: "mirror" }, { to: "zt06", tag: "同类", src: "mirror" }, { to: "ext03", tag: "前置" } ],
  "inf08": [ { to: "lim05", tag: "应用" }, { to: "tay03", tag: "理论", note: "来源" }, { to: "inf09", tag: "同类" }, { to: "lim05", tag: "等价变换", src: "mirror" }, { to: "inf07", tag: "同类", src: "mirror" }, { to: "inf01", tag: "前置" } ],
  "dr04": [{ to: "dr05", tag: "同类" }, { to: "multi05", tag: "同类", src: "mirror" }, { to: "ext09", tag: "逆运算", src: "mirror" } ],
  "d14": [{ to: "int16", tag: "逆运算" }, { to: "d15", tag: "同类" }, { to: "int18", tag: "逆运算", src: "mirror" }, { to: "d13", tag: "同类", src: "mirror" }, { to: "tay10", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "int16": [{ to: "d14", tag: "逆运算" }, { to: "int23", tag: "延伸" }, { to: "int17", tag: "同类" }, { to: "d15", tag: "逆运算", src: "mirror" } ],
  "int24": [{ to: "d02", tag: "方法" }, { to: "dr02", tag: "逆运算" }, { to: "int25", tag: "同类" }, { to: "int23", tag: "同类", src: "mirror" } ],
  "int25": [{ to: "dr04", tag: "应用" }, { to: "int24", tag: "同类", src: "mirror" } ],
  "int28": [{ to: "int23", tag: "方法" }, { to: "int29", tag: "同类" }, { to: "zb14", tag: "同类", src: "mirror" }, { to: "zb30", tag: "同类", src: "mirror" } ],
  "tay01": [ { to: "lim07", tag: "理论", note: "来源" }, { to: "inf06", tag: "理论", note: "来源" }, { to: "ineq03", tag: "理论", note: "结论" }, { to: "tay02", tag: "同类" }, { to: "tay05", tag: "同类", src: "mirror" }, { to: "d02", tag: "前置" } ],
  "tay04": [ { to: "inf05", tag: "理论", note: "来源" }, { to: "inf12", tag: "理论", note: "来源" }, { to: "tay05", tag: "同类" }, { to: "d04", tag: "前置" } ],
  "mvt02": [ { to: "ineq04", tag: "理论", note: "结论" }, { to: "mvt01", tag: "同类" }, { to: "mvt03", tag: "同类" }, { to: "ext11", tag: "同类", src: "mirror" }, { to: "zt03", tag: "同类", src: "mirror" }, { to: "mvt01", tag: "前置" } ],
  "ser10": [ { to: "ser01", tag: "前置" }, { to: "ser05", tag: "方法", note: "端点判定" }, { to: "ser06", tag: "前置" }, { to: "ser11", tag: "同类" } ],
  "ode02": [{ to: "int24", tag: "方法" }, { to: "int04", tag: "方法" }, { to: "ode04", tag: "同类" }, { to: "ode01", tag: "同类", src: "mirror" } ],
  "dbi02": [{ to: "dbi01", tag: "同类" }, { to: "dbi03", tag: "同类" } ],
  "la04": [{ to: "la01", tag: "方法" }, { to: "la13", tag: "应用" }, { to: "la12", tag: "同类" }, { to: "ode03", tag: "同类", src: "mirror" }, { to: "ode05", tag: "同类", src: "mirror" }, { to: "ode04", tag: "同类", src: "mirror" }, { to: "ext19", tag: "同类", src: "mirror" }, { to: "ext23", tag: "同类", src: "mirror" } ],
  "multi03": [{ to: "multi01", tag: "前置" }, { to: "multi04", tag: "同类" }, { to: "tp06", tag: "同类", src: "mirror" } ],
  "lim05": [{ to: "inf08", tag: "等价变换", note: "等价" }, { to: "lim01", tag: "同类" }, { to: "trig09", tag: "方法" }, { to: "lim06", tag: "同类" }, { to: "lim01", tag: "前置" } ],
  "lim07": [ { to: "inf06", tag: "等价变换", note: "等价" }, { to: "tay01", tag: "理论", note: "来源" }, { to: "lim08", tag: "同类" }, { to: "lim06", tag: "同类", src: "mirror" } ],
  "lim11": [ { to: "lim09", tag: "同类" }, { to: "lim10", tag: "同类" }, { to: "lim09", tag: "前置" } ],
  "lim12": [{ to: "lim13", tag: "同类" }, { to: "ser06", tag: "方法" }, { to: "lim14", tag: "应用" }, { to: "ext03", tag: "同类", src: "mirror" }, { to: "ineq02", tag: "方法" } ],
  "inf01": [{ to: "lim01", tag: "理论", note: "来源" }, { to: "lim06", tag: "同类" }, { to: "inf02", tag: "同类" }, { to: "lim01", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf03", tag: "同类", src: "mirror" }, { to: "inf04", tag: "同类", src: "mirror" } ],
  "inf06": [{ to: "lim07", tag: "理论", note: "来源" }, { to: "tay01", tag: "理论", note: "来源" }, { to: "inf07", tag: "同类" }, { to: "lim07", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf05", tag: "同类", src: "mirror" } ],
  "d01": [ { to: "dr01", tag: "延伸" }, { to: "int02", tag: "逆运算" }, { to: "d02", tag: "同类" }, { to: "int01", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "d04": [ { to: "dr04", tag: "前置" }, { to: "int03", tag: "逆运算" }, { to: "d05", tag: "同类" } ],
  "d07": [ { to: "dr04", tag: "前置" }, { to: "int07", tag: "逆运算" }, { to: "d08", tag: "同类" }, { to: "d06", tag: "同类", src: "mirror" } ],
  "dr02": [{ to: "dr03", tag: "同类" }, { to: "int24", tag: "逆运算", src: "mirror" }, { to: "dr01", tag: "同类", src: "mirror" }, { to: "dr01", tag: "前置" } ],
  "dr03": [ { to: "dr02", tag: "前置" }, { to: "d08", tag: "应用" }, { to: "dr02", tag: "同类", src: "mirror" } ],
  "dr07": [{ to: "dr02", tag: "前置" }, { to: "gx35", tag: "同类", src: "mirror" } ],
  "int02": [{ to: "d01", tag: "逆运算" }, { to: "int01", tag: "同类" }, { to: "int03", tag: "同类" } ],
  "int03": [{ to: "d04", tag: "逆运算" }, { to: "int23", tag: "延伸" }, { to: "int04", tag: "同类" }, { to: "int02", tag: "同类", src: "mirror" }, { to: "int19", tag: "同类", src: "t226-audit" }, { to: "int21", tag: "同类", src: "t226-audit" }, { to: "int08", tag: "同类", src: "t226-audit" }, { to: "int09", tag: "同类", src: "t226-audit" }, { to: "int10", tag: "同类", src: "t226-audit" }, { to: "int11", tag: "同类", src: "t226-audit" }, { to: "int20", tag: "同类", src: "t226-audit" } ],
  "int23": [{ to: "int25", tag: "延伸", note: "后续" }, { to: "dbi01", tag: "延伸", note: "后续" }, { to: "int24", tag: "同类" }, { to: "tp02", tag: "同类", src: "mirror" }, { to: "gx29", tag: "前置" }, { to: "gx30", tag: "前置" } ],
  "int26": [{ to: "int23", tag: "方法" }, { to: "ext27", tag: "同类", src: "mirror" } ],
  "int27": [{ to: "ser02", tag: "同类" }, { to: "ext12", tag: "同类" }, { to: "wr03", tag: "同类", src: "mirror" }, { to: "gx33", tag: "同类", src: "mirror" }, { to: "gx49", tag: "同类", src: "mirror" } ],
  "int29": [{ to: "int23", tag: "方法" }, { to: "int28", tag: "同类", src: "mirror" }, { to: "zb14", tag: "同类", src: "mirror" }, { to: "zb16", tag: "同类", src: "mirror" }, { to: "zb31", tag: "同类", src: "mirror" } ],
  "tay02": [ { to: "d06", tag: "前置" }, { to: "tay01", tag: "同类" }, { to: "inf10", tag: "理论", note: "结论" }, { to: "tay03", tag: "同类" } ],
  "tay05": [ { to: "tay01", tag: "同类" }, { to: "lim08", tag: "理论", note: "来源" }, { to: "tay06", tag: "同类" }, { to: "tay04", tag: "同类", src: "mirror" }, { to: "d01", tag: "前置" } ],
  "mvt01": [{ to: "mvt03", tag: "延伸" }, { to: "mvt02", tag: "同类" }, { to: "mvt03", tag: "同类", src: "mirror" } ],
  "ser01": [{ to: "ser10", tag: "应用" }, { to: "ser02", tag: "同类" }, { to: "ser03", tag: "前置" } ],
  "ser02": [ { to: "ser06", tag: "方法" }, { to: "int27", tag: "同类" }, { to: "ser04", tag: "方法", note: "端点判定" }, { to: "ser04", tag: "同类", note: "端点判定" }, { to: "ser01", tag: "同类", src: "mirror" }, { to: "ser01", tag: "前置" } ],
  "ser03": [{ to: "ser08", tag: "同类" }, { to: "gx64", tag: "同类", src: "mirror" } ],
  "ser06": [ { to: "ser02", tag: "应用" }, { to: "ser07", tag: "同类" }, { to: "ext15", tag: "同类", src: "mirror" } ],
  "ode01": [{ to: "int03", tag: "方法" }, { to: "ode02", tag: "同类" }, { to: "ode07", tag: "同类" }, { to: "gx46", tag: "同类", src: "mirror" }, { to: "gx45", tag: "前置" }, { to: "kn13", tag: "前置" }, { to: "kn14", tag: "前置" } ],
  "ode03": [ { to: "ode05", tag: "延伸", note: "后续" }, { to: "la04", tag: "同类" }, { to: "ode02", tag: "延伸", note: "推广" }, { to: "ode05", tag: "同类", note: "后续" }, { to: "ode04", tag: "同类", src: "mirror" } ],
  "ode05": [ { to: "ode03", tag: "前置" }, { to: "la04", tag: "同类" }, { to: "ode03", tag: "同类", src: "mirror" }, { to: "ext19", tag: "同类", src: "mirror" }, { to: "ext23", tag: "同类", src: "mirror" }, { to: "gx47", tag: "同类", src: "mirror" } ],
  "multi01": [{ to: "multi05", tag: "延伸" }, { to: "dr08", tag: "延伸", note: "推广" }, { to: "multi05", tag: "同类" }, { to: "tp06", tag: "同类", src: "mirror" } ],
  "multi02": [{ to: "dr04", tag: "前置" }, { to: "multi05", tag: "同类" }, { to: "ext14", tag: "同类" } ],
  "dbi01": [{ to: "dbi02", tag: "同类" }, { to: "int23", tag: "方法" }, { to: "int28", tag: "延伸", note: "推广" } ],
  "la01": [{ to: "la02", tag: "应用" }, { to: "zb03", tag: "同类" }, { to: "ln02", tag: "前置" } ],
  "la02": [{ to: "la01", tag: "前置" }, { to: "la10", tag: "同类" }, { to: "zb09", tag: "同类", src: "mirror" } ],
  "la13": [{ to: "la04", tag: "前置" }, { to: "la14", tag: "同类" }, { to: "zb22", tag: "同类", src: "t226-audit" }, { to: "zb25", tag: "同类", src: "t226-audit" } ],
  "d02": [ { to: "dr04", tag: "前置" }, { to: "int04", tag: "逆运算" }, { to: "d03", tag: "同类" }, { to: "d01", tag: "同类", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "d03": [ { to: "d02", tag: "同类" }, { to: "int05", tag: "逆运算" }, { to: "ext01", tag: "前置" } ],
  "d05": [{ to: "d04", tag: "同类" }, { to: "ext01", tag: "前置" } ],
  "d06": [ { to: "dr04", tag: "延伸" }, { to: "int06", tag: "逆运算" }, { to: "d07", tag: "同类" }, { to: "ext01", tag: "前置" } ],
  "d08": [{ to: "dr03", tag: "应用" }, { to: "d09", tag: "同类" }, { to: "d07", tag: "同类", src: "mirror" }, { to: "int08", tag: "逆运算", src: "mirror" }, { to: "int12", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "d12": [ { to: "int17", tag: "逆运算" }, { to: "d13", tag: "同类" }, { to: "dr05", tag: "同类", src: "mirror" }, { to: "int22", tag: "逆运算", src: "mirror" }, { to: "tay09", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "dr01": [{ to: "dr02", tag: "延伸" }, { to: "dr02", tag: "同类" } ],
  "dr05": [{ to: "d12", tag: "同类" }, { to: "dr06", tag: "同类" }, { to: "dr04", tag: "同类", src: "mirror" }, { to: "gx01", tag: "同类", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "dr08": [{ to: "dr09", tag: "同类" }, { to: "ext13", tag: "同类", src: "mirror" } ],
  "dr09": [{ to: "dr08", tag: "同类", src: "mirror" }, { to: "gx16", tag: "同类", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "int04": [{ to: "d02", tag: "逆运算" }, { to: "int01", tag: "同类" }, { to: "int05", tag: "同类" }, { to: "int03", tag: "同类", src: "mirror" } ],
  "int06": [{ to: "d06", tag: "逆运算" }, { to: "int01", tag: "同类" }, { to: "int07", tag: "同类" } ],
  "int07": [{ to: "d07", tag: "逆运算" }, { to: "int06", tag: "同类" }, { to: "int08", tag: "同类" } ],
  "int17": [{ to: "d12", tag: "逆运算" }, { to: "int22", tag: "同类" }, { to: "int18", tag: "同类" }, { to: "int16", tag: "同类", src: "mirror" }, { to: "d13", tag: "逆运算", src: "mirror" } ],
  "int18": [{ to: "int16", tag: "延伸", note: "推广" }, { to: "d14", tag: "逆运算" }, { to: "int19", tag: "同类" }, { to: "int17", tag: "同类", src: "mirror" }, { to: "gx34", tag: "同类", src: "mirror" } ],
  "int19": [{ to: "int20", tag: "同类" }, { to: "int03", tag: "同类" }, { to: "int18", tag: "同类", src: "mirror" }, { to: "gx34", tag: "同类", src: "mirror" } ],
  "int21": [{ to: "int22", tag: "同类" }, { to: "int03", tag: "同类" }, { to: "int20", tag: "同类", src: "mirror" } ],
  "tay03": [ { to: "tay02", tag: "同类" }, { to: "inf08", tag: "理论", note: "来源" }, { to: "lim05", tag: "理论", note: "结论" }, { to: "d07", tag: "前置" } ],
  "tay06": [ { to: "ser01", tag: "理论", note: "来源" }, { to: "tay07", tag: "同类" }, { to: "tay05", tag: "同类", src: "mirror" }, { to: "d01", tag: "前置" } ],
  "ser04": [{ to: "ser02", tag: "下位", note: "特例" }, { to: "ser02", tag: "同类", src: "mirror", note: "特例" } ],
  "ser05": [{ to: "ser02", tag: "方法" }, { to: "ser13", tag: "同类" } ],
  "ser07": [ { to: "ser06", tag: "同类" }, { to: "ser02", tag: "应用" } ],
  "ser08": [{ to: "ser09", tag: "同类" }, { to: "ser03", tag: "同类", src: "mirror" }, { to: "ser02", tag: "前置" } ],
  "ser12": [{ to: "ser10", tag: "前置" }, { to: "ser11", tag: "同类", src: "mirror" } ],
  "ode04": [ { to: "la04", tag: "同类" }, { to: "ode03", tag: "同类" }, { to: "ode02", tag: "同类", src: "mirror" } ],
  "ode06": [ { to: "ode02", tag: "前置" }, { to: "ode07", tag: "同类" } ],
  "ode07": [ { to: "ode01", tag: "前置" }, { to: "ode06", tag: "同类" }, { to: "ode01", tag: "同类", src: "mirror" }, { to: "kn13", tag: "对比", src: "mirror" } ],
  "multi04": [{ to: "multi03", tag: "同类", src: "mirror" } ],
  "multi05": [ { to: "dr04", tag: "同类" }, { to: "multi01", tag: "同类", src: "mirror" }, { to: "multi02", tag: "同类", src: "mirror" }, { to: "multi01", tag: "前置" } ],
  "dbi03": [{ to: "dbi01", tag: "前置" }, { to: "dbi02", tag: "同类", src: "mirror" } ],
  "la03": [{ to: "la01", tag: "前置" } ],
  "la08": [{ to: "la02", tag: "应用" }, { to: "ln02", tag: "前置" } ],
  "la10": [{ to: "la01", tag: "方法" }, { to: "zb09", tag: "同类" }, { to: "la02", tag: "同类", src: "mirror" } ],
  "la12": [{ to: "la04", tag: "前置" }, { to: "zb23", tag: "同类" }, { to: "la04", tag: "同类", src: "mirror" } ],
  "la14": [{ to: "la15", tag: "延伸", note: "后续" }, { to: "zb10", tag: "同类" }, { to: "la13", tag: "同类", src: "mirror" }, { to: "la04", tag: "前置" } ],
  "la17": [{ to: "zb08", tag: "同类" } ],
  "trig01": [{ to: "trig02", tag: "同类" }, { to: "trig03", tag: "同类" }, { to: "lim05", tag: "方法" } ],
  "trig06": [ { to: "trig09", tag: "应用" }, { to: "int06", tag: "应用" }, { to: "trig07", tag: "同类" }, { to: "trig05", tag: "前置" } ],
  "trig07": [ { to: "trig10", tag: "应用" }, { to: "int07", tag: "应用" }, { to: "trig09", tag: "理论", note: "结论" }, { to: "trig08", tag: "同类" }, { to: "trig06", tag: "同类", src: "mirror" }, { to: "trig05", tag: "前置" } ],
  "trig13": [{ to: "ext25", tag: "同类" }, { to: "trig04", tag: "前置" } ],
  "ineq03": [{ to: "tay01", tag: "理论", note: "来源" }, { to: "mvt02", tag: "方法" }, { to: "ineq04", tag: "同类" }, { to: "ineq05", tag: "同类", src: "mirror" }, { to: "ineq06", tag: "同类", src: "mirror" }, { to: "ineq04", tag: "等价变换", src: "t226-audit" } ],
  "ineq04": [{ to: "tay04", tag: "理论", note: "来源" }, { to: "mvt02", tag: "方法" }, { to: "ineq03", tag: "同类", src: "mirror" }, { to: "ineq02", tag: "同类", src: "mirror" }, { to: "ineq03", tag: "等价变换" } ],
  "ineq05": [{ to: "ineq03", tag: "同类" }, { to: "ineq06", tag: "同类" } ],
  "lim02": [ { to: "lim01", tag: "同类" }, { to: "inf02", tag: "等价变换", note: "等价" }, { to: "lim03", tag: "同类" }, { to: "lim01", tag: "前置" } ],
  "lim03": [ { to: "lim01", tag: "同类" }, { to: "inf03", tag: "等价变换", note: "等价" }, { to: "lim04", tag: "同类" }, { to: "lim02", tag: "同类", src: "mirror" }, { to: "lim01", tag: "前置" } ],
  "lim04": [ { to: "lim01", tag: "同类" }, { to: "inf04", tag: "等价变换", note: "等价" }, { to: "lim03", tag: "同类", src: "mirror" }, { to: "lim01", tag: "前置" } ],
  "lim06": [{ to: "lim01", tag: "同类" }, { to: "inf05", tag: "等价变换", note: "等价" }, { to: "lim07", tag: "同类" }, { to: "lim05", tag: "同类", src: "mirror" }, { to: "inf01", tag: "同类", src: "mirror" }, { to: "lim07", tag: "前置" }, { to: "ext03", tag: "前置" }, { to: "ineq04", tag: "方法" } ],
  "lim08": [ { to: "lim01", tag: "同类" }, { to: "inf09", tag: "等价变换", note: "等价" }, { to: "lim07", tag: "同类", src: "mirror" }, { to: "lim07", tag: "前置" } ],
  "lim10": [ { to: "lim09", tag: "同类" }, { to: "lim11", tag: "同类" }, { to: "lim09", tag: "前置" } ],
  "lim13": [{ to: "lim12", tag: "同类" }, { to: "lim10", tag: "理论", note: "结论" }, { to: "kn39", tag: "前置" } ],
  "lim14": [ { to: "lim15", tag: "同类" }, { to: "ser07", tag: "方法" } ],
  "lim15": [{ to: "lim14", tag: "同类" }, { to: "lim14", tag: "前置" } ],
  "lim16": [{ to: "lim17", tag: "同类" }, { to: "ext26", tag: "同类", src: "mirror" }, { to: "ext03", tag: "前置" } ],
  "lim17": [{ to: "lim16", tag: "同类", src: "mirror" }, { to: "lim16", tag: "前置" } ],
  "inf02": [ { to: "lim02", tag: "理论", note: "来源" }, { to: "inf01", tag: "同类" }, { to: "inf03", tag: "同类" }, { to: "lim02", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf01", tag: "前置" } ],
  "inf03": [ { to: "lim03", tag: "理论", note: "来源" }, { to: "inf01", tag: "同类" }, { to: "inf04", tag: "同类" }, { to: "lim03", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf02", tag: "同类", src: "mirror" }, { to: "inf01", tag: "前置" } ],
  "inf04": [ { to: "lim04", tag: "理论", note: "来源" }, { to: "inf01", tag: "同类" }, { to: "lim04", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf03", tag: "同类", src: "mirror" }, { to: "inf01", tag: "前置" } ],
  "inf05": [ { to: "lim06", tag: "理论", note: "来源" }, { to: "tay04", tag: "理论", note: "来源" }, { to: "inf06", tag: "同类" }, { to: "lim06", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf06", tag: "前置" } ],
  "inf07": [ { to: "inf06", tag: "同类" }, { to: "tay01", tag: "理论", note: "来源" }, { to: "inf08", tag: "同类" }, { to: "inf06", tag: "前置" } ],
  "inf09": [ { to: "lim08", tag: "理论", note: "来源" }, { to: "tay05", tag: "理论", note: "来源" }, { to: "inf08", tag: "同类", src: "mirror" }, { to: "lim08", tag: "等价变换", src: "mirror", note: "来源" }, { to: "inf01", tag: "前置" } ],
  "inf10": [ { to: "tay02", tag: "理论", note: "来源" }, { to: "inf11", tag: "同类" }, { to: "inf01", tag: "前置" } ],
  "inf11": [ { to: "tay08", tag: "理论", note: "来源" }, { to: "inf10", tag: "同类" }, { to: "inf12", tag: "同类" } ],
  "inf12": [ { to: "tay04", tag: "理论", note: "来源" }, { to: "inf13", tag: "同类" }, { to: "inf11", tag: "同类", src: "mirror" } ],
  "inf13": [{ to: "tay10", tag: "理论", note: "来源" }, { to: "inf12", tag: "同类" }, { to: "d14", tag: "方法" } ],
  "d09": [{ to: "dr03", tag: "应用" }, { to: "d10", tag: "同类" }, { to: "d08", tag: "同类", src: "mirror" }, { to: "int09", tag: "逆运算", src: "mirror" }, { to: "int13", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "d10": [ { to: "dr03", tag: "应用" }, { to: "int14", tag: "逆运算" }, { to: "d11", tag: "同类" }, { to: "d09", tag: "同类", src: "mirror" }, { to: "int10", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "d11": [ { to: "dr03", tag: "应用" }, { to: "int15", tag: "逆运算" }, { to: "d10", tag: "同类", src: "mirror" }, { to: "int11", tag: "逆运算", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "d13": [ { to: "d12", tag: "同类" }, { to: "int17", tag: "逆运算" }, { to: "d14", tag: "同类" }, { to: "ext01", tag: "前置" } ],
  "d15": [ { to: "d14", tag: "同类" }, { to: "int16", tag: "逆运算" }, { to: "ext01", tag: "前置" } ],
  "dr06": [{ to: "dr05", tag: "同类", src: "mirror" }, { to: "dr04", tag: "前置" } ],
  "dr10": [ { to: "d06", tag: "前置" }, { to: "dr11", tag: "同类" }, { to: "kn17", tag: "同类", src: "mirror" } ],
  "dr11": [ { to: "d07", tag: "前置" }, { to: "dr10", tag: "同类" }, { to: "dr12", tag: "同类" } ],
  "dr12": [{ to: "d03", tag: "前置" }, { to: "dr11", tag: "同类", src: "mirror" } ],
  "int01": [{ to: "int02", tag: "下位", note: "特例" }, { to: "d01", tag: "逆运算" }, { to: "int02", tag: "同类", note: "特例" }, { to: "int04", tag: "同类", src: "t226-audit" }, { to: "int06", tag: "同类", src: "t226-audit" } ],
  "int05": [{ to: "d03", tag: "逆运算" }, { to: "int04", tag: "同类" } ],
  "int08": [{ to: "d08", tag: "逆运算" }, { to: "int09", tag: "同类" }, { to: "int07", tag: "同类", src: "mirror" }, { to: "int03", tag: "同类" }, { to: "d07", tag: "方法" } ],
  "int09": [{ to: "d09", tag: "逆运算" }, { to: "int10", tag: "同类" }, { to: "int08", tag: "同类", src: "mirror" }, { to: "int03", tag: "同类" }, { to: "d06", tag: "方法" } ],
  "int10": [{ to: "d10", tag: "逆运算" }, { to: "int11", tag: "同类" }, { to: "int09", tag: "同类", src: "mirror" }, { to: "int03", tag: "同类" }, { to: "d08", tag: "方法" } ],
  "int11": [{ to: "d11", tag: "逆运算" }, { to: "int10", tag: "同类" }, { to: "int03", tag: "同类" }, { to: "d09", tag: "方法" } ],
  "int12": [{ to: "d08", tag: "逆运算" }, { to: "int13", tag: "同类" } ],
  "int13": [{ to: "d09", tag: "逆运算" }, { to: "int14", tag: "同类" }, { to: "int12", tag: "同类", src: "mirror" } ],
  "int14": [{ to: "d10", tag: "逆运算" }, { to: "int15", tag: "同类" }, { to: "int13", tag: "同类", src: "mirror" } ],
  "int15": [{ to: "d11", tag: "逆运算" }, { to: "int14", tag: "同类", src: "mirror" } ],
  "int20": [{ to: "int19", tag: "同类" }, { to: "int03", tag: "同类" }, { to: "int21", tag: "同类" } ],
  "int22": [{ to: "int17", tag: "同类" }, { to: "d12", tag: "逆运算" }, { to: "int21", tag: "同类", src: "mirror" } ],
  "tay07": [ { to: "tay06", tag: "同类" }, { to: "ser01", tag: "理论", note: "来源" }, { to: "d01", tag: "前置" } ],
  "tay08": [{ to: "inf11", tag: "理论", note: "来源" }, { to: "tay09", tag: "同类" }, { to: "d08", tag: "前置" } ],
  "tay09": [ { to: "d12", tag: "逆运算" }, { to: "tay10", tag: "同类" }, { to: "tay08", tag: "同类", src: "mirror" }, { to: "d12", tag: "前置" } ],
  "tay10": [ { to: "d14", tag: "逆运算" }, { to: "tay09", tag: "同类" }, { to: "d14", tag: "前置" } ],
  "mvt03": [ { to: "mvt02", tag: "前置", note: "推广" }, { to: "mvt01", tag: "前置" }, { to: "mvt02", tag: "同类", src: "mirror", note: "推广" }, { to: "mvt01", tag: "同类", src: "mirror" } ],
  "mvt04": [ { to: "mvt02", tag: "延伸", note: "推广" }, { to: "tay01", tag: "应用" }, { to: "tp03", tag: "同类" }, { to: "mvt03", tag: "前置" } ],
  "trig02": [{ to: "trig01", tag: "同类" }, { to: "trig03", tag: "同类" }, { to: "trig01", tag: "前置" } ],
  "trig03": [{ to: "trig01", tag: "同类" }, { to: "trig02", tag: "同类", src: "mirror" }, { to: "trig01", tag: "前置" } ],
  "trig04": [{ to: "trig05", tag: "同类" }, { to: "trig13", tag: "延伸" } ],
  "trig05": [{ to: "trig04", tag: "同类" }, { to: "trig06", tag: "延伸" } ],
  "trig08": [ { to: "trig06", tag: "前置" }, { to: "trig07", tag: "前置" }, { to: "trig07", tag: "同类", src: "mirror" } ],
  "trig09": [ { to: "trig06", tag: "应用" }, { to: "trig10", tag: "同类" }, { to: "trig07", tag: "前置" } ],
  "trig10": [ { to: "trig07", tag: "应用" }, { to: "trig09", tag: "同类" }, { to: "trig07", tag: "前置" } ],
  "trig11": [ { to: "trig12", tag: "逆运算" }, { to: "trig04", tag: "前置" }, { to: "trig12", tag: "同类" } ],
  "trig12": [ { to: "trig11", tag: "逆运算" }, { to: "trig04", tag: "前置" }, { to: "trig11", tag: "同类", src: "mirror" } ],
  "ineq01": [{ to: "lim01", tag: "理论", note: "来源" }, { to: "ineq02", tag: "同类" } ],
  "ineq02": [{ to: "ineq04", tag: "同类" }, { to: "ineq01", tag: "同类", src: "mirror" }, { to: "ineq01", tag: "理论" } ],
  "ineq06": [{ to: "ineq03", tag: "同类" }, { to: "ineq05", tag: "同类", src: "mirror" }, { to: "ineq05", tag: "前置" } ],
  "ser09": [{ to: "ser08", tag: "同类" }, { to: "zb28", tag: "同类" } ],
  "ser11": [{ to: "ser01", tag: "前置" }, { to: "ser12", tag: "同类" }, { to: "ser10", tag: "同类", src: "mirror" } ],
  "ser13": [{ to: "ser05", tag: "同类", src: "mirror" }, { to: "ser05", tag: "前置" } ],
  "la05": [{ to: "la06", tag: "同类" } ],
  "la06": [{ to: "la05", tag: "同类", src: "mirror" }, { to: "la05", tag: "前置" } ],
  "la07": [{ to: "zb24", tag: "同类" }, { to: "la16", tag: "前置" } ],
  "la09": [{ to: "la04", tag: "前置" }, { to: "ms03", tag: "同类" } ],
  "la11": [{ to: "la01", tag: "前置" } ],
  "la15": [{ to: "la18", tag: "同类" } ],
  "la16": [{ to: "zb06", tag: "同类" } ],
  "la18": [ { to: "kn66", tag: "前置" }, { to: "kn67", tag: "延伸" }, { to: "la15", tag: "同类", src: "mirror" }, { to: "ln07", tag: "前置" } ],
  "ext01": [{ to: "lim05", tag: "应用" }, { to: "ext24", tag: "同类" }, { to: "lim16", tag: "前置" } ],
  "ext02": [{ to: "inf01", tag: "方法" } ],
  "ext03": [{ to: "lim12", tag: "同类" }, { to: "ext04", tag: "同类" } ],
  "ext04": [{ to: "lim16", tag: "前置" }, { to: "ext03", tag: "同类", src: "mirror" } ],
  "ext05": [ { to: "dr09", tag: "前置" }, { to: "ext07", tag: "延伸", note: "后续" }, { to: "ext06", tag: "同类" }, { to: "zt04", tag: "同类", src: "mirror" }, { to: "gx22", tag: "同类", src: "mirror" } ],
  "ext06": [{ to: "ext07", tag: "同类" }, { to: "ext05", tag: "同类", src: "mirror" }, { to: "zt04", tag: "同类", src: "mirror" }, { to: "gx22", tag: "同类", src: "mirror" }, { to: "ext05", tag: "前置" } ],
  "ext07": [{ to: "ext05", tag: "前置" }, { to: "ext06", tag: "同类", src: "mirror" }, { to: "zt04", tag: "同类", src: "mirror" } ],
  "ext08": [{ to: "d01", tag: "前置" }, { to: "ext07", tag: "应用" } ],
  "ext09": [{ to: "dr04", tag: "逆运算" }, { to: "ext10", tag: "同类" } ],
  "ext10": [{ to: "zb32", tag: "同类" }, { to: "ext09", tag: "同类", src: "mirror" } ],
  "ext11": [{ to: "mvt02", tag: "同类" }, { to: "zb02", tag: "同类" } ],
  "ext12": [{ to: "int27", tag: "同类" }, { to: "wr03", tag: "同类", src: "mirror" }, { to: "gx33", tag: "同类", src: "mirror" }, { to: "gx49", tag: "同类", src: "mirror" } ],
  "ext13": [ { to: "multi01", tag: "前置" }, { to: "dr08", tag: "同类" }, { to: "ext26", tag: "同类" }, { to: "gx17", tag: "同类", src: "mirror" } ],
  "ext14": [{ to: "multi02", tag: "前置", note: "推广" }, { to: "multi02", tag: "同类", src: "mirror", note: "推广" } ],
  "ext15": [ { to: "ser02", tag: "前置" }, { to: "ser06", tag: "同类" }, { to: "ser04", tag: "前置" }, { to: "ext16", tag: "同类" } ],
  "ext16": [ { to: "ser05", tag: "前置" }, { to: "ser02", tag: "前置" }, { to: "ext15", tag: "前置" }, { to: "ext15", tag: "同类", src: "mirror" } ],
  "ext17": [{ to: "ser12", tag: "前置" }, { to: "ser10", tag: "前置" }, { to: "tay06", tag: "方法" }, { to: "ext22", tag: "同类" } ],
  "ext18": [{ to: "ser01", tag: "方法" }, { to: "ser03", tag: "方法" } ],
  "ext19": [ { to: "ode04", tag: "前置" }, { to: "ode05", tag: "同类" }, { to: "la04", tag: "同类" }, { to: "ext23", tag: "同类" } ],
  "ext20": [{ to: "ode01", tag: "前置" }, { to: "zb18", tag: "同类", src: "mirror" } ],
  "ext21": [{ to: "int23", tag: "方法" } ],
  "ext22": [{ to: "ser11", tag: "前置" }, { to: "ext17", tag: "同类", src: "mirror" } ],
  "ext23": [ { to: "ode05", tag: "同类" }, { to: "ode03", tag: "前置" }, { to: "la04", tag: "同类" }, { to: "ext19", tag: "同类", src: "mirror" }, { to: "ode05", tag: "前置" } ],
  "ext24": [ { to: "dr05", tag: "前置" }, { to: "dr04", tag: "前置" }, { to: "ext01", tag: "同类", src: "mirror" } ],
  "ext25": [{ to: "trig13", tag: "同类", src: "mirror" } ],
  "ext26": [{ to: "lim16", tag: "同类" }, { to: "ext13", tag: "同类", src: "mirror" }, { to: "gx09", tag: "同类", src: "mirror" }, { to: "ext03", tag: "前置" } ],
  "ext27": [{ to: "dbi02", tag: "前置" }, { to: "int26", tag: "同类" }, { to: "zb16", tag: "同类" } ],
  "ext28": [{ to: "ode03", tag: "前置" }, { to: "wr02", tag: "同类" } ],
  "ms01": [ { to: "int23", tag: "前置" }, { to: "ineq04", tag: "应用" }, { to: "ms02", tag: "同类" } ],
  "ms02": [{ to: "int25", tag: "前置" }, { to: "ms01", tag: "同类", src: "mirror" } ],
  "ms03": [{ to: "zt02", tag: "同类" }, { to: "la09", tag: "同类", src: "mirror" }, { to: "ln10", tag: "前置" }, { to: "la12", tag: "前置" } ],
  "tp01": [{ to: "lim09", tag: "同类", note: "重要极限" }, { to: "ext02", tag: "方法", note: "洛必达" }, { to: "tay01", tag: "方法", note: "泰勒" }, { to: "lim12", tag: "方法", note: "夹逼" }, { to: "zt03", tag: "同类", src: "mirror" }, { to: "lim01", tag: "前置" }, { to: "lim09", tag: "前置" }, { to: "ext02", tag: "前置" } ],
  "tp02": [{ to: "int24", tag: "方法", note: "分部积分" }, { to: "ext09", tag: "方法", note: "换元" }, { to: "int23", tag: "同类", note: "定积分" }, { to: "ext10", tag: "方法", note: "华里士" }, { to: "gx35", tag: "同类", src: "mirror" }, { to: "int24", tag: "前置" }, { to: "ext09", tag: "前置" } ],
  "tp03": [ { to: "mvt01", tag: "理论", note: "罗尔" }, { to: "mvt02", tag: "理论", note: "拉格朗日" }, { to: "mvt03", tag: "理论", note: "柯西" }, { to: "mvt04", tag: "方法", note: "泰勒" }, { to: "mvt04", tag: "同类", src: "mirror", note: "泰勒" }, { to: "mvt05", tag: "同类", src: "mirror" }, { to: "mvt02", tag: "前置" } ],
  "tp04": [ { to: "la04", tag: "方法", note: "特征方程" }, { to: "la13", tag: "方法", note: "可对角化" }, { to: "la14", tag: "方法", note: "实对称" }, { to: "la15", tag: "方法", note: "施密特" }, { to: "tp09", tag: "同类" }, { to: "la04", tag: "前置" }, { to: "la12", tag: "前置" }, { to: "la15", tag: "前置" } ],
  "tp05": [{ to: "ser06", tag: "方法", note: "比值" }, { to: "ser05", tag: "方法", note: "莱布尼茨" }, { to: "ser10", tag: "方法", note: "收敛半径" }, { to: "ser12", tag: "方法", note: "逐项求导" } ],
  "tp06": [{ to: "multi03", tag: "同类", note: "极值判别" }, { to: "multi04", tag: "理论", note: "拉格朗日" }, { to: "multi01", tag: "同类", note: "偏导" } ],
  "tp07": [ { to: "ode01", tag: "方法", note: "可分离" }, { to: "ode02", tag: "方法", note: "一阶线性" }, { to: "ode03", tag: "方法", note: "二阶齐次" }, { to: "ode05", tag: "方法", note: "非齐次" }, { to: "zb18", tag: "同类" }, { to: "ode02", tag: "前置" } ],
  "tp08": [ { to: "dbi01", tag: "方法" }, { to: "dbi02", tag: "方法" }, { to: "dbi03", tag: "方法" }, { to: "int26", tag: "方法", note: "化简" }, { to: "dbi02", tag: "前置" } ],
  "tp09": [{ to: "la17", tag: "方法" }, { to: "zt05", tag: "同类" }, { to: "tp04", tag: "同类", src: "mirror" } ],
  "tp10": [{ to: "tay01", tag: "延伸", note: "展开" }, { to: "tay02", tag: "延伸", note: "展开" }, { to: "tay04", tag: "延伸", note: "展开" }, { to: "tay06", tag: "延伸", note: "展开" }, { to: "mvt04", tag: "方法" } ],
  "wr01": [{ to: "multi01", tag: "前置" } ],
  "wr02": [{ to: "ode01", tag: "前置" }, { to: "ode03", tag: "延伸", note: "后续" }, { to: "ext28", tag: "同类", src: "mirror" } ],
  "wr03": [{ to: "int27", tag: "同类", note: "基准" }, { to: "ext12", tag: "同类", note: "基准" }, { to: "int23", tag: "方法", note: "工具" }, { to: "int27", tag: "前置" } ],
  "zb01": [{ to: "lim12", tag: "方法" }, { to: "lim13", tag: "方法", note: "对应" }, { to: "int24", tag: "应用" }, { to: "zt01", tag: "同类" } ],
  "zb02": [{ to: "kn46", tag: "同类" }, { to: "kn47", tag: "同类" }, { to: "ext11", tag: "同类", src: "mirror" }, { to: "kn52", tag: "对比", src: "mirror" } ],
  "zb03": [ { to: "kn30", tag: "延伸" }, { to: "kn31", tag: "延伸" }, { to: "kn32", tag: "延伸" }, { to: "kn33", tag: "延伸" }, { to: "kn34", tag: "延伸" }, { to: "la01", tag: "同类", src: "mirror" } ],
  "zb04": [{ to: "zb03", tag: "前置" }, { to: "la03", tag: "应用" }, { to: "zb27", tag: "同类" } ],
  "zb05": [ { to: "kn35", tag: "延伸" }, { to: "kn36", tag: "延伸" }, { to: "kn37", tag: "延伸" }, { to: "kn38", tag: "延伸" }, { to: "zb24", tag: "同类", src: "mirror" }, { to: "kn43", tag: "对比", src: "mirror" } ],
  "zb06": [{ to: "la16", tag: "前置" }, { to: "zb07", tag: "同类" }, { to: "la16", tag: "同类", src: "mirror" }, { to: "zt05", tag: "同类", src: "mirror" } ],
  "zb07": [{ to: "la16", tag: "前置" }, { to: "zb06", tag: "同类", src: "mirror" }, { to: "zt05", tag: "等价变换", src: "mirror" } ],
  "zb08": [{ to: "la17", tag: "前置" }, { to: "zb05", tag: "前置" }, { to: "zb33", tag: "同类" }, { to: "la17", tag: "同类", src: "mirror" } ],
  "zb09": [ { to: "la02", tag: "同类" }, { to: "la10", tag: "前置" }, { to: "zb05", tag: "应用" }, { to: "la10", tag: "同类", src: "mirror" } ],
  "zb10": [{ to: "la13", tag: "前置" }, { to: "la04", tag: "前置" }, { to: "la14", tag: "同类", src: "mirror" } ],
  "zb11": [{ to: "la11", tag: "前置" }, { to: "la17", tag: "应用" }, { to: "zb26", tag: "同类", src: "mirror" } ],
  "zt01": [ { to: "zb01", tag: "方法" }, { to: "lim12", tag: "方法", note: "夹逼" }, { to: "ser03", tag: "方法", note: "裂项" }, { to: "zb01", tag: "同类", src: "mirror" }, { to: "zb01", tag: "前置" } ],
  "zt02": [{ to: "kn68", tag: "前置" }, { to: "la09", tag: "前置" }, { to: "ln11", tag: "同类" }, { to: "ms03", tag: "同类", src: "mirror" }, { to: "ln10", tag: "前置" } ],
  "zt03": [ { to: "mvt02", tag: "同类", note: "中值" }, { to: "ineq04", tag: "方法", note: "工具" }, { to: "tay04", tag: "方法", note: "泰勒" }, { to: "tp01", tag: "同类" }, { to: "ineq05", tag: "前置" } ],
  "zt04": [{ to: "ext05", tag: "同类", note: "单调极值" }, { to: "ext06", tag: "同类", note: "凹凸渐近线" }, { to: "ext07", tag: "同类", note: "最值" } ],
  "zt05": [{ to: "zb06", tag: "同类", note: "极大无关组" }, { to: "zb07", tag: "等价变换", note: "等价" }, { to: "tp09", tag: "同类", src: "mirror" }, { to: "zb06", tag: "前置" } ],
  "zb12": [ { to: "kn39", tag: "延伸" }, { to: "kn40", tag: "延伸" }, { to: "kn41", tag: "延伸" } ],
  "zb13": [{ to: "inf01", tag: "前置" }, { to: "ext02", tag: "应用" }, { to: "zb29", tag: "同类" } ],
  "zb14": [{ to: "int23", tag: "方法" }, { to: "int28", tag: "同类" }, { to: "int29", tag: "同类" }, { to: "zb30", tag: "同类" } ],
  "zb15": [{ to: "ext11", tag: "理论", note: "结论" }, { to: "int23", tag: "方法" } ],
  "zb16": [ { to: "dbi01", tag: "应用" }, { to: "dbi02", tag: "应用" }, { to: "int29", tag: "同类" }, { to: "ext27", tag: "同类", src: "mirror" }, { to: "dbi01", tag: "前置" } ],
  "zb17": [ { to: "kn49", tag: "同类" }, { to: "kn50", tag: "同类" }, { to: "kn51", tag: "同类" }, { to: "ser01", tag: "前置" } ],
  "zb18": [ { to: "ode01", tag: "前置" }, { to: "ode02", tag: "应用" }, { to: "ext20", tag: "同类" }, { to: "tp07", tag: "同类", src: "mirror" }, { to: "gx57", tag: "同类", src: "mirror" } ],
  "zb19": [{ to: "la01", tag: "延伸", note: "推广" }, { to: "la02", tag: "延伸", note: "推广" }, { to: "la11", tag: "延伸", note: "推广" }, { to: "zb20", tag: "同类" }, { to: "zb20", tag: "前置" } ],
  "zb20": [ { to: "kn43", tag: "延伸" }, { to: "kn44", tag: "延伸" }, { to: "zb19", tag: "同类", src: "mirror" } ],
  "zb21": [{ to: "la16", tag: "前置" }, { to: "zb22", tag: "同类" } ],
  "zb22": [{ to: "kn54", tag: "延伸" }, { to: "kn55", tag: "延伸" }, { to: "zb21", tag: "同类", src: "mirror" }, { to: "zb25", tag: "对比", src: "mirror" }, { to: "la13", tag: "同类" } ],
  "zt06": [{ to: "lim09", tag: "同类", note: "1^∞" }, { to: "ext02", tag: "方法", note: "洛必达" }, { to: "lim09", tag: "前置" } ],
  "zt07": [ { to: "ser12", tag: "方法" }, { to: "ext17", tag: "方法" }, { to: "ser10", tag: "前置" }, { to: "gx53", tag: "同类", src: "mirror" } ],
  "zb23": [{ to: "la04", tag: "前置" }, { to: "zb25", tag: "同类" }, { to: "la12", tag: "同类", src: "mirror" }, { to: "ln09", tag: "同类", src: "mirror" }, { to: "la12", tag: "前置" } ],
  "zb24": [{ to: "la08", tag: "前置" }, { to: "zb05", tag: "同类" }, { to: "la07", tag: "同类", src: "mirror" } ],
  "zb25": [{ to: "la13", tag: "同类" }, { to: "zb22", tag: "对比" }, { to: "zb23", tag: "同类", src: "mirror" } ],
  "zb26": [{ to: "la11", tag: "前置" }, { to: "zb11", tag: "同类" } ],
  "zb27": [{ to: "la08", tag: "前置" }, { to: "zb04", tag: "同类", src: "mirror" } ],
  "zb28": [{ to: "zt07", tag: "应用" }, { to: "ser12", tag: "方法" }, { to: "ser09", tag: "同类", src: "mirror" }, { to: "ser08", tag: "前置" }, { to: "ser01", tag: "前置" }, { to: "ser03", tag: "前置" } ],
  "zb29": [{ to: "zb13", tag: "同类", src: "mirror" }, { to: "inf02", tag: "前置" }, { to: "inf08", tag: "前置" } ],
  "zb30": [{ to: "int28", tag: "同类" }, { to: "zb31", tag: "同类" }, { to: "zb14", tag: "同类", src: "mirror" }, { to: "dbi02", tag: "前置" } ],
  "zb31": [ { to: "int29", tag: "同类" }, { to: "int28", tag: "前置" }, { to: "zb30", tag: "同类", src: "mirror" }, { to: "gx39", tag: "同类", src: "mirror" }, { to: "int29", tag: "前置" } ],
  "zb32": [{ to: "int24", tag: "方法" }, { to: "ext10", tag: "同类", src: "mirror" } ],
  "zb33": [ { to: "kn57", tag: "延伸" }, { to: "kn58", tag: "延伸" }, { to: "zb08", tag: "同类", src: "mirror" }, { to: "la17", tag: "前置" } ],
  "zb34": [{ to: "multi01", tag: "应用" }, { to: "gx20", tag: "同类", src: "mirror" }, { to: "multi01", tag: "前置" } ],
  "mvt05": [ { to: "mvt02", tag: "前置" }, { to: "tp03", tag: "同类" } ],
  "int33": [ { to: "int33-2", tag: "同类" }, { to: "ms02", tag: "前置" }, { to: "int25", tag: "前置" } ],
  "int33-2": [ { to: "int33", tag: "同类" }, { to: "ms02", tag: "前置" } ],
  "ln01": [{ to: "la01", tag: "前置" } ],
  "ln02": [{ to: "zb03", tag: "前置" } ],
  "ln03": [{ to: "la08", tag: "前置" }, { to: "la11", tag: "应用" } ],
  "ln04": [ { to: "kn70", tag: "前置" }, { to: "kn71", tag: "前置" }, { to: "kn72", tag: "前置" } ],
  "ln05": [{ to: "la06", tag: "前置" }, { to: "zb09", tag: "前置" } ],
  "ln06": [{ to: "kn20", tag: "对比" }, { to: "kn23", tag: "延伸" }, { to: "la05", tag: "前置" } ],
  "ln07": [{ to: "zb21", tag: "前置" } ],
  "ln08": [ { to: "kn24", tag: "延伸" }, { to: "kn25", tag: "延伸" }, { to: "kn26", tag: "延伸" }, { to: "kn27", tag: "延伸" }, { to: "kn28", tag: "延伸" }, { to: "kn29", tag: "延伸" }, { to: "la16", tag: "前置" } ],
  "ln09": [ { to: "zb23", tag: "同类" }, { to: "la12", tag: "前置" }, { to: "zb10", tag: "应用" } ],
  "ln10": [{ to: "zt02", tag: "延伸" }, { to: "la05", tag: "前置" }, { to: "la16", tag: "前置" } ],
  "ln11": [{ to: "zt02", tag: "同类" }, { to: "ln10", tag: "前置" } ],
  "gx01": [{ to: "ext06", tag: "应用" }, { to: "dr05", tag: "同类" }, { to: "zb12", tag: "前置" } ],
  "gx02": [ { to: "kn01", tag: "延伸" }, { to: "kn02", tag: "延伸" }, { to: "kn03", tag: "延伸" }, { to: "kn04", tag: "延伸" }, { to: "zb12", tag: "前置" } ],
  "gx03": [ { to: "kn05", tag: "延伸" }, { to: "kn06", tag: "延伸" }, { to: "kn07", tag: "延伸" }, { to: "lim16", tag: "前置" } ],
  "gx04": [{ to: "ext03", tag: "前置" } ],
  "gx05": [ { to: "kn08", tag: "延伸" }, { to: "kn09", tag: "延伸" }, { to: "zb13", tag: "前置" } ],
  "gx06": [ { to: "dr04", tag: "应用" }, { to: "gx19", tag: "同类" }, { to: "ext24", tag: "前置" } ],
  "gx07": [ { to: "kn63", tag: "延伸" }, { to: "kn64", tag: "延伸" }, { to: "lim16", tag: "前置" } ],
  "gx08": [{ to: "ext03", tag: "前置" } ],
  "gx09": [ { to: "lim01", tag: "应用" }, { to: "ext26", tag: "同类" }, { to: "gx08", tag: "前置" } ],
  "gx10": [ { to: "lim12", tag: "应用" }, { to: "tp01", tag: "前置" } ],
  "gx11": [{ to: "mvt02", tag: "理论" }, { to: "gx12", tag: "同类" } ],
  "gx12": [{ to: "lim13", tag: "前置" }, { to: "gx11", tag: "同类" }, { to: "kn39", tag: "前置" } ],
  "gx13": [ { to: "ext01", tag: "前置" }, { to: "gx14", tag: "同类" } ],
  "gx14": [ { to: "kn65", tag: "延伸" }, { to: "gx13", tag: "同类", src: "mirror" }, { to: "ext01", tag: "前置" } ],
  "gx15": [{ to: "ext01", tag: "前置" } ],
  "gx16": [ { to: "dr09", tag: "同类" }, { to: "tay04", tag: "应用" }, { to: "ext01", tag: "前置" } ],
  "gx17": [{ to: "dr08", tag: "延伸" }, { to: "ext13", tag: "同类" }, { to: "ext01", tag: "方法" } ],
  "gx18": [ { to: "dr05", tag: "前置" } ],
  "gx19": [{ to: "gx06", tag: "同类" }, { to: "dr04", tag: "前置" } ],
  "gx20": [ { to: "dr08", tag: "前置" }, { to: "zb34", tag: "同类" } ],
  "gx21": [ { to: "ext05", tag: "前置" }, { to: "gx23", tag: "同类" } ],
  "gx22": [ { to: "ext05", tag: "同类" }, { to: "ext06", tag: "同类" }, { to: "gx23", tag: "同类", src: "mirror" }, { to: "ext05", tag: "前置" } ],
  "gx23": [{ to: "gx22", tag: "同类" }, { to: "gx21", tag: "同类" }, { to: "gx22", tag: "前置" }, { to: "kn39", tag: "前置" } ],
  "gx24": [{ to: "mvt01", tag: "前置" } ],
  "gx25": [{ to: "mvt01", tag: "前置" } ],
  "gx26": [{ to: "tp03", tag: "延伸" }, { to: "mvt01", tag: "应用" }, { to: "mvt03", tag: "方法" } ],
  "gx27": [{ to: "lim09", tag: "应用" }, { to: "d02", tag: "方法" } ],
  "gx28": [ { to: "kn10", tag: "延伸" }, { to: "kn11", tag: "延伸" }, { to: "kn12", tag: "延伸" } ],
  "gx29": [ ],
  "gx30": [ ],
  "gx31": [{ to: "int25", tag: "前置" } ],
  "gx32": [{ to: "int26", tag: "前置" }, { to: "int27", tag: "前置" } ],
  "gx33": [{ to: "int27", tag: "同类" }, { to: "ext12", tag: "同类" }, { to: "wr03", tag: "前置" }, { to: "gx49", tag: "同类", src: "mirror" }, { to: "int27", tag: "前置" } ],
  "gx34": [{ to: "int19", tag: "同类" }, { to: "int18", tag: "同类" }, { to: "int03", tag: "方法" } ],
  "gx35": [ { to: "int24", tag: "前置" }, { to: "dr07", tag: "同类" }, { to: "tp02", tag: "同类" } ],
  "gx36": [{ to: "int26", tag: "应用" }, { to: "int24", tag: "前置" } ],
  "gx37": [ { to: "int27", tag: "方法" }, { to: "int35", tag: "应用" } ],
  "gx38": [{ to: "kn46", tag: "前置" }, { to: "zb02", tag: "前置" } ],
  "gx39": [ { to: "int29", tag: "前置" }, { to: "zb31", tag: "同类" } ],
  "gx40": [{ to: "ext13", tag: "前置" } ],
  "gx41": [{ to: "mvt02", tag: "理论" } ],
  "gx42": [{ to: "tp06", tag: "应用" }, { to: "multi04", tag: "方法" } ],
  "gx43": [ { to: "kn52", tag: "延伸" }, { to: "kn53", tag: "延伸" }, { to: "dbi01", tag: "前置" } ],
  "gx44": [{ to: "dbi02", tag: "延伸" }, { to: "dbi01", tag: "前置" } ],
  "gx45": [ { to: "kn13", tag: "延伸" }, { to: "kn14", tag: "延伸" } ],
  "gx46": [{ to: "ode01", tag: "同类" }, { to: "ode01", tag: "前置" } ],
  "gx47": [ { to: "ode03", tag: "前置" }, { to: "ode05", tag: "同类" } ],
  "gx48": [{ to: "ode03", tag: "前置" } ],
  "gx49": [ { to: "int27", tag: "同类" }, { to: "ext12", tag: "同类" }, { to: "gx33", tag: "同类" }, { to: "ext15", tag: "前置" } ],
  "gx50": [{ to: "ext15", tag: "前置" } ],
  "gx51": [{ to: "ext16", tag: "前置" } ],
  "gx52": [ { to: "kn59", tag: "延伸" }, { to: "kn60", tag: "延伸" }, { to: "ser10", tag: "前置" } ],
  "gx53": [{ to: "zt07", tag: "同类" }, { to: "ser10", tag: "前置" } ],
  "gx54": [{ to: "ser12", tag: "延伸" }, { to: "ser10", tag: "前置" } ],
  "gx55": [{ to: "gx64", tag: "前置" } ],
  "gx56": [{ to: "ext06", tag: "方法" }, { to: "ext05", tag: "方法" }, { to: "ext07", tag: "前置" } ],
  "gx57": [{ to: "zb18", tag: "同类" }, { to: "ode01", tag: "应用" } ],
  "gx58": [{ to: "kn15", tag: "延伸" }, { to: "kn16", tag: "延伸" } ],
  "gx59": [{ to: "kn61", tag: "延伸" }, { to: "kn62", tag: "延伸" }, { to: "d02", tag: "理论" } ],
  "gx60": [{ to: "kn17", tag: "同类" }, { to: "kn18", tag: "同类" }, { to: "kn19", tag: "同类" } ],
  "gx61": [{ to: "multi01", tag: "前置" } ],
  "gx62": [{ to: "dbi02", tag: "前置" } ],
  "gx63": [{ to: "ser10", tag: "前置" } ],
  "gx64": [{ to: "ser03", tag: "同类" } ],
  "kn01": [{ to: "zb12", tag: "前置" } ],
  "kn02": [{ to: "zb12", tag: "前置" } ],
  "kn03": [{ to: "zb12", tag: "前置" } ],
  "kn04": [{ to: "zb12", tag: "前置" } ],
  "kn05": [{ to: "kn40", tag: "前置" } ],
  "kn06": [{ to: "kn40", tag: "前置" } ],
  "kn07": [{ to: "kn09", tag: "对比" }, { to: "kn40", tag: "前置" } ],
  "kn08": [{ to: "gx05", tag: "前置" } ],
  "kn09": [{ to: "kn07", tag: "对比" }, { to: "gx05", tag: "前置" } ],
  "kn10": [{ to: "gx28", tag: "前置" }, { to: "d01", tag: "前置" } ],
  "kn11": [ ],
  "kn12": [{ to: "gx28", tag: "前置" }, { to: "d01", tag: "方法" } ],
  "kn13": [{ to: "ode07", tag: "对比" } ],
  "kn14": [{ to: "ode01", tag: "应用" } ],
  "kn15": [{ to: "gx58", tag: "前置" } ],
  "kn16": [{ to: "gx58", tag: "前置" }, { to: "ext03", tag: "前置" } ],
  "kn17": [ { to: "gx60", tag: "同类" }, { to: "dr10", tag: "同类" }, { to: "d04", tag: "前置" } ],
  "kn18": [{ to: "gx60", tag: "同类" } ],
  "kn19": [{ to: "gx60", tag: "同类" }, { to: "d01", tag: "前置" } ],
  "kn20": [ { to: "ln06", tag: "对比" }, { to: "ln06", tag: "前置" } ],
  "kn21": [{ to: "ln06", tag: "前置" } ],
  "kn22": [{ to: "zb20", tag: "前置" } ],
  "kn23": [{ to: "ln06", tag: "前置" } ],
  "kn24": [{ to: "ln08", tag: "前置" } ],
  "kn25": [{ to: "ln08", tag: "前置" } ],
  "kn26": [{ to: "la16", tag: "前置" } ],
  "kn27": [{ to: "ln08", tag: "前置" } ],
  "kn28": [{ to: "la16", tag: "前置" } ],
  "kn29": [{ to: "la16", tag: "前置" } ],
  "kn30": [{ to: "zb03", tag: "前置" } ],
  "kn31": [{ to: "la08", tag: "应用" }, { to: "zb03", tag: "前置" } ],
  "kn32": [{ to: "zb03", tag: "前置" } ],
  "kn33": [{ to: "zb03", tag: "前置" } ],
  "kn34": [{ to: "la08", tag: "前置" } ],
  "kn35": [{ to: "zb05", tag: "前置" } ],
  "kn36": [ { to: "zb05", tag: "应用" }, { to: "zb05", tag: "前置" } ],
  "kn37": [{ to: "kn36", tag: "方法" } ],
  "kn38": [{ to: "kn37", tag: "前置" } ],
  "kn39": [ ],
  "kn40": [ ],
  "kn41": [ ],
  "kn42": [{ to: "wr01", tag: "前置" } ],
  "kn43": [{ to: "zb05", tag: "对比" }, { to: "zb20", tag: "前置" } ],
  "kn44": [{ to: "zb20", tag: "前置" } ],
  "kn46": [{ to: "zb02", tag: "同类", src: "mirror" }, { to: "zb02", tag: "前置" } ],
  "kn47": [{ to: "kn69", tag: "延伸" }, { to: "zb02", tag: "同类", src: "mirror" }, { to: "kn53", tag: "对比", src: "mirror" } ],
  "kn49": [{ to: "zb17", tag: "同类", src: "mirror" }, { to: "ser01", tag: "前置" } ],
  "kn50": [{ to: "zb17", tag: "同类", src: "mirror" }, { to: "ser01", tag: "前置" } ],
  "kn51": [{ to: "zb17", tag: "同类", src: "mirror" }, { to: "ext16", tag: "前置" } ],
  "kn52": [{ to: "zb02", tag: "对比" }, { to: "dbi01", tag: "前置" } ],
  "kn53": [{ to: "kn47", tag: "对比" }, { to: "dbi01", tag: "前置" } ],
  "kn54": [{ to: "zb22", tag: "前置" } ],
  "kn55": [{ to: "zb22", tag: "前置" } ],
  "kn57": [ ],
  "kn58": [ ],
  "kn59": [{ to: "ser10", tag: "前置" } ],
  "kn60": [{ to: "ser10", tag: "前置" } ],
  "kn61": [ ],
  "kn62": [{ to: "gx59", tag: "前置" } ],
  "kn63": [{ to: "gx07", tag: "前置" } ],
  "kn64": [{ to: "gx07", tag: "前置" } ],
  "kn65": [{ to: "gx14", tag: "前置" } ],
  "kn66": [{ to: "la18", tag: "前置" } ],
  "kn67": [ { to: "la18", tag: "延伸" }, { to: "la14", tag: "应用" }, { to: "la18", tag: "前置" } ],
  "kn68": [{ to: "ms03", tag: "前置" } ],
  "kn69": [{ to: "kn47", tag: "延伸" }, { to: "ext11", tag: "前置" } ],
  "kn70": [ { to: "ln04", tag: "应用" }, { to: "la08", tag: "前置" } ],
  "kn71": [ { to: "ln04", tag: "应用" }, { to: "la08", tag: "前置" } ],
  "kn72": [ { to: "ln04", tag: "应用" }, { to: "la08", tag: "前置" } ],
  "ea01": [{ to: "int28", tag: "方法" } ],
  "ea02": [{ to: "int28", tag: "方法" } ],
  "ea04": [{ to: "multi04", tag: "应用" } ],
  "la14-2": [ { to: "la15", tag: "前置" } ],
  "ea05": [{ to: "kn10", tag: "方法" }],
  };

  // T215：按骨架推导补充的前置边
  [
    ['ext03', 'lim18'],
    ['lim13', 'lim18'],
    ['lim14', 'lim18'],
    ['gx08', 'lim18'],
    ['ext03', 'lim19'],
    ['lim16', 'lim19'],
    ['gx13', 'lim19'],
    ['lim17', 'lim19'],
    ['lim20', 'lim18'],
    ['lim20', 'lim19'],
    ['tp01', 'lim20'],
    ['zb13', 'lim21'],
    ['gx05', 'lim21'],
    ['kn08', 'lim21'],
    ['kn09', 'lim21'],
    ['lim07', 'lim22'],
    ['lim09', 'lim22'],
    ['kn64', 'lim22'],
    ['dr13', 'dr04'],
    ['multi02', 'dr13'],
    ['gx15', 'dr14'],
    ['int34', 'gx29'],
    ['int01', 'int34'],
    ['int03', 'int34'],
    ['ext09', 'int34'],
    ['int23', 'int35'],
    ['gx30', 'int35'],
    ['zb02', 'int35'],
    ['int36', 'int35'],
    ['zb02', 'int36'],
    ['int26', 'int36'],
    ['int37', 'int35'],
    ['int27', 'int37'],
    ['wr03', 'int37'],
    ['gx32', 'int37'],
    ['multi06', 'lim16'],
    ['multi06', 'ext26'],
    ['multi01', 'multi06'],
    ['multi02', 'multi06'],
    ['gx40', 'multi06'],
    ['dbi04', 'ext26'],
    ['dbi01', 'dbi04'],
    ['gx43', 'dbi04'],
    ['ser01', 'ser19'],
    ['ser03', 'ser19'],
    ['ser05', 'ser19'],
    ['ser20', 'ser12'],
    ['ext17', 'ser20'],
    ['zt07', 'ser20'],
    ['zb20', 'la20'],
    ['la05', 'la20'],
    ['zb19', 'la20'],
    ['ode04', 'ode08'],
    ['df01', 'ode08'],
    ['df02', 'ode08']
  ].forEach(function (p) {
    if (!REL[p[0]]) REL[p[0]] = [];
    if (!REL[p[0]].some(function (r) { return r && r.to === p[1] && r.tag === '前置'; })) {
      REL[p[0]].push({ to: p[1], tag: '前置', src: 'T215' });
    }
  });
  // T216：按骨架缺口补充的前置边
  [
    ['lim22', 'lim23'],
    ['gx01', 'lim23'],
    ['gx02', 'lim23'],
    ['gx06', 'lim23'],
    ['multi07', 'lim23'],
    ['multi07', 'lim19'],
    ['multi06', 'multi07'],
    ['ext26', 'multi07'],
    ['ext13', 'multi07'],
    ['dr15', 'ext01'],
    ['dr07', 'dr15'],
    ['dr10', 'dr15'],
    ['dr12', 'dr15'],
    ['kn17', 'dr15'],
    ['kn18', 'dr15'],
    ['kn19', 'dr15'],
    ['gx60', 'dr15'],
    ['la20', 'la21'],
    ['zb20', 'la21'],
    ['la05', 'la21']
  ].forEach(function (p) {
    if (!REL[p[0]]) REL[p[0]] = [];
    if (!REL[p[0]].some(function (r) { return r && r.to === p[1] && r.tag === '前置'; })) {
      REL[p[0]].push({ to: p[1], tag: '前置', src: 'T216' });
    }
  });
  const PITFALL = {
    gx04: R`戴帽后严格性必降级：邻域内 f(x)>0 取极限只能得 ≥0——反例 f(x)=x² 在 x→0 极限为 0。`,
    gx08: R`存在收敛子列推不出数列收敛——x_{2n}=1、x_{2n+1}=0 型两子列不同极限即发散。`,
    gx14: R`f(x₀)=0 且 f'(x₀)≠0 时 |f| 在该点不可导（|x| 型）；f'(x₀)=0 时反而可导——两种"零点情形"结论相反。`,
    gx23: R`计数公式只对多项式成立：k₁+2k₂+k₃−1 与 k₁+2k₂+3k₃−2——重数 n=1 计入 k₁，勿漏单根。`,
    gx25: R`罗尔原话的推论方向：f 的根比 f 的导数至多多 n 个——逆向（由 f 根数推导数）不成立。`,
    gx31: R`变限积分只需被积函数可积就连续；跳跃间断点处左右导数等于 f 的左右极限但整体不可导——可去间断点反而可导。`,
    gx32: R`反常积分奇偶性结论必须以半区间收敛为前提——∫x dx 奇函数但发散，不能写 0。`,
    gx36: R`区间再现只换被积函数不换区间长度——用 f(x)+f(a+b−x) 简化时别忘了除以 2。`,
    gx47: R`每个特征根贡献"重数"个独立解，总数必须等于方程阶数——少写重根的 x 因子项是最常见失分点。`,
    gx51: R`比值/根值判别法判出 Σ|uₙ| 发散时 |uₙ| 不趋于 0，原级数必发散——但比较判别法得出发散无此结论。`,
    gx58: R`取整函数在整数点跳跃：lim[x→0⁺][x]=0 而 lim[x→0⁻][x]=−1——含 [x] 的连续性讨论先盯整数点。`,
    gx60: R`ln(1+x) 的 n 阶导分子是 (n−1)! 且符号 (−1)^(n−1)——与 1/(x+a) 的 n!·(−1)^n 差一阶，两表勿混。`,
    // —— 极限 ——
    lim01: R`$\frac{\sin x}{x}\to1$ 只对 $x\to0$；$\lim\frac{\sin 2x}{x}$ 要先凑成 $2\cdot\frac{\sin 2x}{2x}$，勿直接写 $=1$。`,
    lim05: R`$1-\cos x\sim\frac{x^2}{2}$ 的系数 $\frac12$ 常被漏掉，写成 $\sim x^2$ 就错。`,
    lim09: R`$1^\infty$ 型化成 $e^{\lim v\ln u}$ 后，常见错误是只算出 $\lim v\ln u$ 就停笔、忘记写回 $e$ 指数。`,
    lim12: R`夹逼准则要求两边极限存在且相等；放缩过松使两边极限不等时夹逼失败，需换更紧的放缩。`,
    lim13: R`单调有界准则"单调"与"有界"缺一不可，只证其一不能推出收敛。`,
    // —— 等价无穷小 ——
    inf01: R`等价无穷小只能整体替换乘除因式；加减项不能分别替换（如 $\sin x-\tan x$ 不能换成 $x-x=0$）。`,
    inf06: R`$e^u-1\sim u$ 要求 $u\to0$；$e^{x-\sin x}-1\sim x-\sin x$ 而非 $\sim x$，先确认括号内趋于 0。`,
    inf08: R`$1-\cos u\sim\frac{u^2}{2}$ 中 $u$ 可为复合量，替换后要整体平方，勿丢系数或漏代入 $u$。`,
    // —— 导数 ——
    d14: R`$(\arctan u)'=\frac{u'}{1+u^2}$，勿漏内层导数：$(\arctan2x)'=\frac{2}{1+4x^2}$。`,
    dr03: R`除法法则分子是 $u'v-uv'$（"先导不导"减"不导先导"），顺序颠倒会整体变号。`,
    dr04: R`链式法则勿漏内层导数：$\sin(x^2)$ 求导 $=\cos(x^2)\cdot 2x$，漏乘 $2x$ 是最高频错误。`,
    // —— 积分 ——
    int03: R`$\int\frac1x dx=\ln|x|+C$ 必须加绝对值；解微分方程或定积分时漏掉绝对值号会丢解或出错。`,
    int24: R`分部积分选 $u$ 按"反对幂指三"优先顺序：$\int x\,e^xdx$ 中 $u=x$，勿把 $e^x$ 当 $u$。`,
    int25: R`变限积分求导勿忘乘上限导数，且上下限都含 $x$ 时要拆成两段相减再求导。`,
    int26: R`对称区间奇函数积分为 0 以积分存在为前提（反常积分先判敛）；偶函数才可翻倍。`,
    int27: R`无穷积分 $\int_1^{+\infty}\frac{dx}{x^p}$ 收敛 $\iff p>1$，瑕积分 $\int_0^1\frac{dx}{x^p}$ 收敛 $\iff p<1$，方向相反勿混淆。`,
    // —— 泰勒 ——
    tay01: R`泰勒展开必须展开到与分母同阶：分母是 $x^k$ 时分子要展到 $x^k$ 并带 $o(x^k)$，否则截断误差致错。`,
    // —— 级数 ——
    ser02: R`p 级数收敛 $\iff p>1$，$p=1$ 的调和级数发散，勿误记成"$p\ge1$ 收敛"。`,
    ser06: R`比值判别法 $\rho=1$ 时无法判定，必须换比较法；勿把 $\rho=1$ 当成收敛。`,
    ser10: R`收敛半径求出后，区间端点的敛散性必须单独判定，勿直接写成闭区间。`,
    // —— 微分方程 ——
    ode02: R`一阶线性公式 $e^{-\int Pdx}$ 与括号内 $e^{+\int Pdx}$ 指数符号相反，勿同号；漏放积分常数 $C$ 也是高频错。`,
    ode03: R`特征方程重根时通解要乘 $x$（$y=(C_1+C_2x)e^{rx}$）；复根 $\alpha\pm\beta i$ 对应 $e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x)$，勿忘 $e^{\alpha x}$。`,
    ode05: R`非齐次特解设 $x^k$ 时 $k$ 是 $\lambda$ 作为特征根的重数；$k$ 取错会导致待定系数消不掉、求不出解。`,
    // —— 多元 ——
    multi03: R`$\Delta=AC-B^2=0$ 时判别式失效，需用定义或配方判断，勿误判为极值。`,
    // —— 二重积分 ——
    dbi02: R`极坐标面积元是 $r\,dr\,d\theta$，勿漏乘 $r$——这是极坐标二重积分第一大错。`,
    // —— 线代 ——
    la01: R`$|AB|=|A||B|$ 只对方阵成立；$|kA|=k^n|A|$（$n$ 阶），$|A+B|\neq|A|+|B|$。`,
    la04: R`特征向量必须非零；求 $(\lambda E-A)x=0$ 得的是基础解系（特征向量），重根要找齐对应个数的线性无关特征向量。`,
    la17: R`基础解系含 $n-r(A)$ 个向量而非 $r(A)$ 个，勿把自由变量个数与秩混淆。`,
    // —— 综合 ——
    ext13: R`偏导存在 $\not\Rightarrow$ 可微，可微 $\not\Rightarrow$ 偏导连续；判断可微必须验证全增量减线性近似是 $o(\rho)$。`,
    // —— 内容细化新增 ——
    tay07: R`$\frac{1}{1+x}=1-x+x^{2}-x^{3}+\cdots$ 各项符号交替（奇次幂为负），收敛域 $|x|<1$，端点 $x=\pm1$ 均发散；勿写成各项全正或忘掉 $(-1)^{n}$。`,
    tay08: R`$\tan x$ 展开系数为 $\frac{x^{3}}{3},\frac{2x^{5}}{15},\frac{17x^{7}}{315}$，分母是普通常数而非阶乘（对比 $\sin x,\cos x$ 是阶乘）；且为奇函数只含奇次幂，无 $x^{2n}$ 项。`,
    lim14: R`$\sqrt[n]{n}\to1$ 但 $\sqrt[n]{n!}\to\infty$；"$a^{1/n}\to1$" 要求 $a$ 为固定常数，若指数随 $n$ 变化（如 $\sqrt[n]{n}$）须先取对数或改用夹逼。`,
    la18: R`正交矩阵要求列向量两两正交且每列为单位向量；只正交未单位化（如 $\begin{pmatrix}1&1\\1&-1\end{pmatrix}$）不满足 $A^{T}A=E$，不是正交矩阵；$|A|=\pm1$ 只是必要条件。`,
    ineq01: R`$|\sin x|\le|x|$ 等号仅 $x=0$；不要推广成 $|\cos x|\le|x|$ 之类的全局不等式，且 $\sin x<x$ 只在 $x>0$ 成立。`,
    tay04: R`$\ln(1+x)$ 展开收敛域为 $(-1,1]$：$x=-1$ 发散、$x=1$ 收敛（交错调和，和为 $\ln2$）；与 $\frac1{1-x}$ 的收敛域 $|x|<1$ 不同，勿混记。`,
    lim08: R`$(1+x)^{\alpha}-1\sim\alpha x$ 中 $\alpha$ 可为分数或负（如 $\sqrt{1+x}-1\sim\frac{x}{2}$），替换后勿丢 $\alpha$；且等价替换只用于乘除因式，加减式中含它的项不能分别替换。`,
    ser05: R`莱布尼茨判别法需同时满足 $u_n$ 单调递减且 $\lim u_n=0$，两者缺一不可（单调性只需从某一项起成立）；它是充分条件，条件不满足时交错级数仍可能收敛，需另换方法。`,
    zb01: R`定积分定义求数列和极限时，必须先把和式凑成 $\frac{1}{n}\sum f(\frac{k}{n})$：每项都要有 $\frac{1}{n}$ 因子，$f$ 的自变量是 $\frac{k}{n}$。若写成 $\frac{1}{n^2}\sum k f(\frac{k}{n})$ 要先提出 $\frac{1}{n}$。另注意分点 $\frac{k}{n}$ 与 $x$ 的对应关系（$k$ 从 $0$ 到 $n$ 对应 $x$ 从 $0$ 到 $1$），勿把积分上下限写错。`,
    zb03: R`$|A+B|\neq|A|+|B|$；$|kA|=k^{n}|A|$（$n$ 阶，勿写成 $k|A|$）。用性质④（倍加不改变行列式）化简最安全，但它不改变行列式值。`,
    zb04: R`范德蒙德行列式的值是 $\prod_{i<j}(x_{j}-x_{i})$（后减前），不要写反成 $\prod(x_{i}-x_{j})$ 或漏掉某一对；识别时看每行是否为同一个 $x_i$ 的 $0,1,2,\dots$ 次幂。`,
    zb06: R`极大线性无关组不唯一，但所含向量个数（= 秩）唯一；求它是用行变换找主元列对应的**原**向量，不是行阶梯形里的行向量。`,
    zb08: R`非齐次 $Ax=b$ 有解 $\iff r(A)=r(A\mid b)$，且无穷多解时 $\iff r(A)<n$（$n$ 为未知数个数）；不要只看 $|A|$ 或把 $r(A)$ 与 $n$ 混淆。`,
    zb09: R`用 $[A\mid E]$ 求逆只能用初等行变换，不能中途混用列变换；若左半块出现全零行则 $A$ 不可逆。`,
    zb11: R`$r(A^{*})$ 的分类仅在 $n\ge2$ 成立（$n=1$ 时约定 $A^{*}=1$）；且 $r(A)=n-1$ 时 $A^{*}\neq O$、秩为 $1$，勿误认为 $A^{*}=O$。`,
    zt02: R`二次型的矩阵必须对称：交叉项系数要对称地写成 $\frac{a_{ij}}{2}$（$A_{ij}=A_{ji}$）。正定用顺序主子式全 $>0$ 判定；规范形平方项系数只取 $1,-1,0$。`,
    zt04: R`判断拐点要看 $f''$ 在 $x_0$ 两侧是否变号（$f''(x_0)=0$ 只是必要条件，如 $f(x)=x^4$ 在 $0$ 处 $f''=0$ 但非拐点）；最值要比较端点、驻点与不可导点。`,
    zt05: R`向量组相关/无关看 $r(A)$ 与向量个数的关系；找极大无关组用"主元列"；向量组等价要 $r(A)=r(B)=r(A\cup B)$，仅 $r(A)\le r(B)$ 不等于等价。`,
    zb14: R`弧长公式根号内是 $\sqrt{1+(y')^{2}}$，勿与旋转体体积 $\pi\int y^{2}dx$、面积 $\int y\,dx$ 混淆；参数/极坐标形式也要熟记。`,
    zb20: R`矩阵乘法不满足交换律、$AB=O$ 推不出 $A=O$ 或 $B=O$、$AB=AC$ 不能随便消去 $A$（除非 $A$ 可逆）——这些是判断题高频陷阱。`,
    zb22: R`合同、相似、等价是三种不同关系：相似$\Rightarrow$等价；实对称矩阵合同$\iff$正负惯性指数相同；一般矩阵的合同与相似互不蕴含。`,
    zt06: R`$1^\infty$ 型把 $\ln u$ 用 $\ln u\sim u-1$（$u\to1$）替换成 $\lim v(u-1)$；取对数后勿忘最后写回 $e$ 指数。$0^0$、$\infty^0$ 型同样先取对数。`,
    zt07: R`幂级数求和：分母有 $n$／$(2n+1)$ 先导后积，分子有 $n$ 先积后导；先积后导勿漏 $S(0)$ 常数。`,
    ln01: R`$|A|=0$ 是「体积为零 / 线性相关」，不是「矩阵是零矩阵」；$|kA|=k^{n}|A|$（$n$ 维每棱都伸缩），勿写成 $k|A|$。`,
    ln03: R`$A_{ij}=(-1)^{i+j}M_{ij}$ 的符号必须带上；线性组合「大 A 配小 a」是替换**同一行**，替换后若与另一行成比例则行列式为 $0$。`,
    ln05: R`解矩阵方程严禁随意交换乘法顺序：$AX=B$ 只能左乘 $A^{-1}$，$XA=B$ 只能右乘；$(AB)^{-1}=B^{-1}A^{-1}$ 是反序的。`,
    ln08: R`「以少表多，多的相关」比较的是向量**个数**而不是维数；延长/缩短结论要求各向量增删**相同**个数的分量。`,
    ln10: R`二次型的矩阵必须写成对称阵：交叉项系数要对半分到 $a_{ij}$ 与 $a_{ji}$；写成上三角会丢一半交叉项。`,
    ln11: R`配方法必须把某变量的全部交叉项一次配完；配方所得标准形系数一般不是特征值，但惯性指数与正交变换一致。`,
  };

  // ============ 助记（MNEM，可选） ============
  const MNEM = {
    lim08: R`$(1+x)^{\alpha}-1\sim\alpha x$：把「1 的幂」看成「加 x 再开方/乘方」，指数 $\alpha$ 直接提到前面。`,
    dr03: R`除法法则口决：「上导下不导，减上不导下导，除以分母平方」——分子是交叉相减。`,
    tay01: R`$e^{x}$ 展开：「一阶一阶来，系数是阶乘倒数」：$1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\cdots$。`,
    trig01: R`$\sin^2+\cos^2=1$ 全家桶：同除 $\cos^2$ 得 $1+\tan^2=\sec^2$，同除 $\sin^2$ 得 $1+\cot^2=\csc^2$。`,
    int23: R`牛-莱公式：先找原函数，再「上限代入减下限代入」——$F(b)-F(a)$。`,
    int24: R`分部积分「反对幂指三」：按此顺序选 $u$（反三角、对数、幂、指数、三角），剩下的是 $dv$。`,
    int25: R`变限积分求导：上限代入乘以上限导数，减下限代入乘以下限导数——「上导减下导」。`,
    ext10: R`华里士（点火）公式：$\int_0^{\pi/2}\sin^n x\,dx$，$n$ 奇=$\frac{(n-1)!!}{n!!}$，$n$ 偶再乘 $\frac{\pi}{2}$。`,
    la12: R`特征值三性质：迹=特征值之和、行列式=特征值之积、$A$ 可逆则特征值全非零。`,
    zb01: R`求和型数列极限："提出 $\frac1n$、凑 $\frac{k}{n}$，和式即 $\int_0^1 f(x)dx$"——分点 $\frac{k}{n}$ 对应 $x$，$\frac1n$ 对应 $dx$。`,
    zb04: R`范德蒙德"后减前"：$\prod_{i<j}(x_j-x_i)$，从 $x_2-x_1$ 起所有后列减前列相乘。`,
    zb05: R`初等变换不改变秩——左乘初等矩阵=$P$，右乘=$Q$，$|PA|=|P||A|$ 会变行列式（行变换），但秩不变、特征值不一定保留。`,
    zb13: R`"阶比"看 $\lim\frac{\beta}{\alpha}$：$0$ 高阶、$\infty$ 低阶、非零常数同阶、$1$ 等价；等价替换只能用于乘除因式。`,
    zb21: R`基 = 线性无关 + 张成空间；坐标 = 把基按列排成 $P$ 后解 $Px=\alpha$（即 $x=P^{-1}\alpha$）。`,
    zt06: R`幂指 $u^{v}$ 一律先取对数 $=e^{v\ln u}$；$1^\infty$ 型快捷：$\lim u^{v}=e^{\lim v(u-1)}$。`,
    zt07: R`幂级数求和目标：凑成 $\frac{1}{1-x}$、$\ln(1-x)$、$\arctan x$ 等已知展开；"分母有 n 先求导、分子有 n 先积分"。`,
  };







  META["la14-2"] = [4, "方法·实对称矩阵正交对角化"];
  META["la19"] = [4, "结论·AB=O 与秩"];
  META["tay11"] = [4, "结论·麦克劳林展开的收敛域"];

  // ===== T199 数三考纲补齐：经济应用 / 差分方程 =====
  DATA.push(
    // ---------- 导数与积分的经济应用 ----------
    F('ea01', 'econapp', '消费者剩余',
      R`消费者剩余如何定义与计算？`,
      R`消费者剩余是消费者愿意支付的最高总价与实际支付总价之差：
$$CS=\int_{0}^{Q_0}\big(p_d(q)-p_0\big)\,dq,$$
其中 $p_d(q)$ 为反需求函数，$p_0$、$Q_0$ 为均衡价格与数量。线性需求下是三角形面积。
`),
    F('ea02', 'econapp', '生产者剩余',
      R`生产者剩余如何定义与计算？`,
      R`生产者剩余是生产者实际得到的总价与愿意接受的最低总价之差：
$$PS=\int_{0}^{Q_0}\big(p_0-p_s(q)\big)\,dq,$$
其中 $p_s(q)$ 为反供给函数。线性供给下也是三角形面积。
`),
    F('ea03', 'econapp', '交叉弹性与收入弹性',
      R`交叉价格弹性与收入弹性如何定义？正负号说明什么？`,
      R`**交叉价格弹性：** $$E_{XY}=\frac{\partial Q_X}{\partial P_Y}\cdot\frac{P_Y}{Q_X}.$$
$E_{XY}>0$ 为替代品，$E_{XY}<0$ 为互补品，接近 $0$ 为无关品。
收入弹性：$$E_I=\frac{\partial Q}{\partial I}\cdot\frac{I}{Q}.$$
$E_I>0$ 为正常品（$>1$ 为奢侈品，$0<E_I<1$ 为必需品），$E_I<0$ 为低档品。`),
    F('ea04', 'econapp', '条件极值的经济含义',
      R`拉格朗日乘子在经济学中代表什么？`,
      R`约束极值 $\max f(x,y)$ s.t. $g(x,y)=b$ 的拉格朗日乘子 $\lambda$ 满足
$$\lambda=\frac{\partial f^*}{\partial b},$$
即约束右端增加一单位时最优目标值的边际增量，称为\textbf{影子价格}。
在消费者问题中是收入的边际效用；在成本最小化中是产量的边际成本。$\lambda$ 的符号与单位随问题而定，不能一律解释为价格。`),

    // ---------- 差分方程 ----------
    F('df01', 'ode', '一阶常系数线性差分方程',
      R`一阶常系数线性差分方程 $y_{x+1}+ay_x=f(x)$ 的通解怎么求？`,
      R`齐次方程 $y_{x+1}+ay_x=0$ 的通解为 $y_x=C(-a)^x$。
非齐次方程的通解 = 齐次通解 + 一个特解。常见特解设法：
① $f(x)=P_m(x)$（$m$ 次多项式）且 $a\ne-1$：设 $y_x^*=Q_m(x)$；若 $a=-1$，设 $y_x^*=xQ_m(x)$；
② $f(x)=b^x P_m(x)$ 且 $b\ne-a$：设 $y_x^*=b^x Q_m(x)$；若 $b=-a$，设 $y_x^*=x b^x Q_m(x)$。
初始条件用来确定常数 $C$。`),
    F('df02', 'ode', '二阶常系数线性差分方程',
      R`二阶常系数线性差分方程 $y_{x+2}+py_{x+1}+qy_x=f(x)$ 的通解怎么求？`,
      R`齐次方程的特征方程为 $\lambda^2+p\lambda+q=0$：
① 两不等实根 $\lambda_1\ne\lambda_2$：$y_x=C_1\lambda_1^x+C_2\lambda_2^x$；
② 重根 $\lambda$：$y_x=(C_1+C_2x)\lambda^x$；
③ 共轭复根 $\lambda=\alpha\pm\beta i$：$y_x=r^x(C_1\cos\theta x+C_2\sin\theta x)$，其中 $r=\sqrt{\alpha^2+\beta^2}$，$\tan\theta=\beta/\alpha$。
非齐次方程再按右端项形式设特解（与微分方程类似，但用 $x$ 的多项式因子处理共振）。`),
    F('df03', 'ode', '差分方程的经济应用：蛛网模型',
      R`蛛网模型如何用差分方程描述？价格收敛的条件是什么？`,
      R`**供给滞后一期：** $Q_t^S=a+bP_{t-1}$；需求当期：$Q_t^D=c-dP_t$；均衡 $Q_t^D=Q_t^S$，得
$$P_t=\frac{c-a}{d}-\frac{b}{d}P_{t-1}.$$
这是一阶线性差分方程，通解含 $\left(-\dfrac{b}{d}\right)^t$。
收敛条件：$\left|\dfrac{b}{d}\right|<1$，即供给价格弹性小于需求价格弹性（供给曲线比需求曲线陡）；等于 1 时等幅振荡，大于 1 时发散。`),
  );
  ['ea01','ea02','ea03','ea04'].forEach(function (id) {
    const c = DATA.find(function (x) { return x.id === id; });
    META[id] = [4, '经济应用·' + (c ? c.title : id)];
  });
  ['df01','df02','df03'].forEach(function (id) {
    const c = DATA.find(function (x) { return x.id === id; });
    META[id] = [3, '差分方程·' + (c ? c.title : id)];
  });

  // ===== T199 新增卡的关联边（同类/对比双向，前置与延伸互逆）=====
  const T199_REL = [
    ['ea01','ea02','同类'],
    ['ea02','ea03','同类'],
    ['ea03','ea01','同类'],
    ['ea03','kn10','方法'],
    ['ea04','multi04','方法'],
    ['df01','ode04','前置'],
    ['df02','df01','前置'],
    ['df03','df02','应用'],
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

  t199Link('ser18', 'tp05', '方法');
  t199Link('ser18', 'ser05', '前置');
  t199Link('ser18', 'ext15', '前置');
  t199Link('la14', 'la14-2', '方法');
  t199Link('la14-2', 'la14', '前置');
  t199Link('la03', 'la19', '延伸');
  t199Link('la19', 'la04', '延伸');
  t199Link('tay11', 'tay01', '延伸');
  t199Link('tay11', 'tay04', '延伸');
  t199Link('tay11', 'tay05', '延伸');
  t199Link('tay11', 'tay07', '延伸');
  t199Link('tay11', 'tay10', '延伸');
  t199Link('tay11', 'tay09', '延伸');
  t199Link('tay11', 'tay08', '延伸');
  t199Link('tay11', 'tay06', '延伸');


  // ===== T220 二级结论与做题程序补卡 =====
  DATA.push(
    F('la22', 'linalg', R`秩为 1 的矩阵`,
      R`秩为 1 的矩阵有哪些常用结论？`,
      R`设 $A=\alpha\beta^{T}\ne O$（$\alpha,\beta$ 为非零列向量），则 $r(A)=1$，且
$$A^{2}=\operatorname{tr}(A)A,\qquad A^{k}=[\operatorname{tr}(A)]^{k-1}A\ (k\ge1).$$
特征值为 $\operatorname{tr}(A),0,\dots,0$；$A$ 可对角化当且仅当 $\operatorname{tr}(A)\ne0$（此时相似于 $\operatorname{diag}(\operatorname{tr}(A),0,\dots,0)$）。
**用途**：求 $A^{n}$、判断可对角化、求 $|A|$（$n\ge2$ 时 $|A|=0$）。`),
    F('la23', 'linalg', R`幂等、对合与幂零矩阵`,
      R`幂等、对合、幂零矩阵各有什么特征值结论？`,
      R`**幂等** $A^{2}=A$：特征值只能是 $0$ 或 $1$；$r(A)=\operatorname{tr}(A)$；$A$ 必可对角化，相似于 $\operatorname{diag}(1,\dots,1,0,\dots,0)$。
**对合** $A^{2}=E$：特征值只能是 $\pm1$；$A$ 必可对角化。
**幂零** $A^{k}=O$：特征值全为 $0$；除 $A=O$ 外不可对角化。
**用途**：由矩阵方程反推特征值、秩与行列式，或判断是否可对角化。`),
    F('tp11', 'limit', R`加减法中的等价无穷小替换`,
      R`等价无穷小在加减法中什么时候不能直接替换？正确做法是什么？`,
      R`**只换乘除因式**；加减法中若替换后主项相消，会丢阶、得到错误极限。
**正确做法**：① 先通分、因式分解，把加减变成乘除；② 用泰勒展到足够阶（分母是 $x^{k}$ 就展到 $x^{k}$）；③ 提取主部或用中值定理。
例：$\sin x-x$ 不能写成 $x-x=0$，应展到 $x^{3}$ 项得 $-x^{3}/6$。`),
    F('tp12', 'drule', R`分段函数分界点的可导性`,
      R`分段函数在分界点的可导性如何判定？`,
      R`1. 先看连续性：左右极限是否等于函数值，不连续必不可导；
2. 用导数定义求左右导数：$f'_{-}(x_0)=\lim_{h\to0^{-}}\dfrac{f(x_0+h)-f(x_0)}{h}$，右侧同理；
3. 左右导数存在且相等则可导；否则不可导（尖点/角点）；
4. 若分界点邻域内表达式一致，可先求导函数再取极限（需导函数连续）。
**易错**：直接对两侧表达式求导后代入，只在导函数连续时合法。`),
    F('tp13', 'ode', R`由解反求微分方程`,
      R`已知微分方程的通解或特解，如何反求方程或参数？`,
      R`1. 把解写成含任意常数的形式，按阶数保留相应个数常数；
2. 求导消去常数：$n$ 阶方程对解求 $n$ 次导，联立消去 $n$ 个常数；
3. 若已知方程形式（如 $y''+py'+qy=0$），把解代入比较系数，解出 $p,q$；
4. 特解代入非齐次方程定参数；通解中的常数由初始条件定。
**易错**：消常数时不要漏掉对数/积分常数；二阶方程有两个任意常数。`),
    F('tp14', 'series', R`幂级数求和：先积后导与先导后积`,
      R`幂级数求和函数时，先积后导与先导后积如何选择？`,
      R`**目标**：把系数化成可认出的几何级数或已知展开。
- 系数含 $1/n$：先求导（$x^{n}/n$ 求导得 $x^{n-1}$），求和后再积分；
- 系数含 $n$：先积分（$n x^{n-1}$ 积分得 $x^{n}$），求和后再求导；
- 系数含 $1/(n+1)$ 同理；积分下限取收敛中心，积分常数由 $S(0)$ 定。
**步骤**：写通项 → 选先导/先积 → 求和 → 逆运算 → 标注收敛域（端点单独判）。`)
  );
  META['la22'] = [5, '二级结论·秩 1 矩阵'];
  META['la23'] = [4, '二级结论·幂等/对合/幂零'];
  META['tp11'] = [5, '程序·加减法等价替换'];
  META['tp12'] = [4, '程序·分界点可导性'];
  META['tp13'] = [3, '程序·由解反求方程'];
  META['tp14'] = [4, '程序·幂级数求和'];
  t199Link('la22', 'la07', '前置');
  t199Link('la07', 'la22', '延伸');
  t199Link('la22', 'la12', '延伸');
  t199Link('la23', 'la04', '前置');
  t199Link('la04', 'la23', '延伸');
  t199Link('la23', 'la13', '延伸');
  t199Link('inf01', 'tp11', '延伸');
  t199Link('tp11', 'tp01', '前置');
  t199Link('tp01', 'tp11', '延伸');
  t199Link('tp12', 'dr09', '前置');
  t199Link('dr09', 'tp12', '延伸');
  t199Link('tp12', 'ext01', '前置');
  t199Link('ext01', 'tp12', '延伸');
  t199Link('tp13', 'ode01', '前置');
  t199Link('ode01', 'tp13', '延伸');
  t199Link('tp14', 'ser10', '前置');
  t199Link('ser10', 'tp14', '延伸');
  t199Link('tp14', 'ser12', '前置');
  t199Link('tp14', 'ser20', '前置');
  ['tp11','tp12','tp13','tp14'].forEach(function (id) { const c = DATA.find(function (x) { return x.id === id; }); if (c) c.ctype = 'procedure'; });
  // ===== T200 删除数学三拆分卡后的悬空关系清理 =====
  (function () {
    var dead = {"qf01":1,"qf02":1,"qf03":1,"qf04":1,"qf05":1,"qf06":1,"qf07":1,"qf08":1,"qf09":1,"qf10":1,"qf11":1,"qf12":1,"qf13":1,"qf14":1,"qf15":1,"qf16":1,"spl01":1,"spl02":1,"spl03":1,"spl04":1,"spl05":1,"spl06":1,"spl07":1,"prc01":1};
    Object.keys(REL).forEach(function (k) {
      if (dead[k]) { delete REL[k]; return; }
      REL[k] = (REL[k] || []).filter(function (e) { return e && !dead[e.to]; });
    });
  })();

  // 归档卡不参与展示：清掉指向归档卡的关联边，避免详情页跳到已隐藏的卡
  Object.keys(REL).forEach(function (from) {
    if (!REL[from]) return;
    REL[from] = REL[from].filter(function (r) {
      var t = DATA.find(function (x) { return x.id === r.to; });
      return !(t && t.archived);
    });
  });
  // ===== T221 数学三：二级结论与做题程序补卡 =====
  DATA.push(
    F('tp15', 'integral', R`定积分比较大小与估值`,
      R`比较同一区间上两个定积分的大小，或估计积分范围，有哪几条路？`,
      R`① 作差：令 $F(x)=\int_a^x[f(t)-g(t)]\,dt$，则 $F(a)=0$，$F'(x)=f(x)-g(x)$。由 $F'$ 的符号判 $F$ 的单调，从而定 $F(b)$ 的符号——被积函数大小不明时最稳。
② 比较被积函数：同一区间上 $f\le g$ 直接用保序性；常用 $\sin x<x<\tan x$、$\ln(1+x)<x$、$e^x\ge1+x$。
③ 找中间函数：把积分拆成 $\int f=\int(f-h)+\int h$，或把被积函数放缩成常数、幂函数后逐项积分。
④ 区间拆分：被积函数变号或分段时，先找零点、分界点，再逐段比较。
⑤ 估值定理：$m(b-a)\le\int_a^b f\le M(b-a)$；$f$ 连续时取最值，或用积分中值定理。
**易错**：只比端点值不够；换元后区间方向可能翻转；含参数时先定参数范围再比较。`),
    F('tp16', 'drule', R`求 $f^{(n)}(0)$：幂级数展开法`,
      R`求 $f^{(n)}(0)$ 或某点的高阶导数，什么时候用幂级数展开？怎么做？`,
      R`**原理**：若 $f(x)=\sum_{n\ge0}a_nx^n$ 在 $0$ 的邻域成立，则 $a_n=\dfrac{f^{(n)}(0)}{n!}$，故 $f^{(n)}(0)=n!\,a_n$。求 $x_0$ 处的高阶导，先令 $t=x-x_0$，展成 $t$ 的幂级数。
**步骤**：① 把 $f$ 拆成已知展开的和、积、复合；② 展到含 $x^n$ 的项，合并同次幂；③ 取 $x^n$ 的系数 $a_n$，乘 $n!$。
**常用**：$e^x$、$\sin x$、$\cos x$、$\ln(1+x)$、$(1+x)^\alpha$、$\dfrac1{1-x}$；有理式先部分分式，$\arctan x$ 先求导。
**与莱布尼茨的分工**：乘积型且其中一个因子是低次多项式时用莱布尼茨；含 $\sin$、$\cos$、$e^x$、$\ln$ 的复合或商，优先幂级数。
**易错**：只展到 $x^{n-1}$ 会漏项；系数要乘 $n!$；展开点不是 $0$ 时先平移。`),
    F('tp17', 'integral', R`定积分几何应用选型`,
      R`面积、旋转体体积、弧长、平均值，如何选公式并避免重复计算？`,
      R`① 面积：直角坐标 $A=\int_a^b|f-g|\,dx$，先求交点定上下限；极坐标 $A=\dfrac12\int_\alpha^\beta r^2\,d\theta$；参数方程 $A=\int y\,dx$。
② 旋转体体积：绕 $x$ 轴 $V=\pi\int_a^b f^2\,dx$（圆盘法）；绕 $y$ 轴可用柱壳 $V=2\pi\int_a^b x|f(x)|\,dx$；绕 $y=y_0$ 用 $\pi\int[(f-y_0)^2]\,dx$；绕任意直线先平移、投影。
③ 弧长：直角 $s=\int_a^b\sqrt{1+(y')^2}\,dx$；参数 $s=\int\sqrt{(x')^2+(y')^2}\,dt$；极坐标 $s=\int\sqrt{r^2+(r')^2}\,d\theta$。
④ 平均值：$\bar f=\dfrac1{b-a}\int_a^b f\,dx$。
**选型顺序**：先画图定边界；看哪个积分变量更简单（避免分段）；旋转体优先圆盘，函数反解困难时改柱壳。
**易错**：面积取绝对值；两曲线交点要解全；空心旋转体用外半径平方减内半径平方。`),
    F('tp18', 'doubleint', R`二重积分的对称性与轮换对称`,
      R`二重积分如何用对称性简化？奇偶对称与轮换对称各怎么用？`,
      R`① 关于 $y$ 轴对称：$D$ 对称，若 $f(-x,y)=-f(x,y)$ 则积分为 $0$；若 $f$ 关于 $x$ 为偶，则积分为 $2\iint_{D_{x\ge0}}f$。
② 关于 $x$ 轴对称：把 $y\to-y$ 同理处理。
③ 关于原点对称：$f(-x,-y)=-f(x,y)$ 则积分为 $0$；为偶则取半区域的两倍。
④ 轮换对称：$D$ 关于 $y=x$ 对称时 $\iint_D f(x,y)\,d\sigma=\iint_D f(y,x)\,d\sigma$，常把 $f(x,y)+f(y,x)$ 配对，或把 $x^2$ 与 $y^2$ 的积分互相替换。
⑤ 平移对称：圆心不在原点时先平移，再用关于 $x=x_0$ 的对称。
**易错**：先确认区域对称，再判被积函数奇偶；轮换对称要求区域在交换 $x,y$ 后不变；换元不要漏雅可比。`),
    F('la24', 'linalg', R`矩阵行列式引理与抽象行列式`,
      R`$|A+uv^{T}|$、$|I+uv^{T}|$ 这类抽象行列式怎么算？`,
      R`**秩一扰动行列式引理**：当 $A$ 可逆时
$$|A+uv^{T}|=|A|\left(1+v^{T}A^{-1}u\right).$$
特例：$|I+uv^{T}|=1+v^{T}u$；$|I+\alpha\beta^{T}|=1+\beta^{T}\alpha$。
**秩一矩阵的特征值**：$|\lambda I-\alpha\beta^{T}|=\lambda^{n-1}(\lambda-\beta^{T}\alpha)$，特征值为 $\beta^{T}\alpha,0,\dots,0$。
**用途**：求含秩一修正的行列式与特征值；判断 $I+uv^{T}$ 可逆（$1+v^{T}u\ne0$）。
**抽象行列式三招**：① 拆成 $|AB|$；② 每行、每列提公因子；③ 利用 $A^2=A$、$A^2=E$ 降次。
**易错**：$|A+B|\ne|A|+|B|$；$A$ 不可逆时不能直接用引理，可用极限或多项式恒等延拓。`)
  );
  META['tp15'] = [5, '程序·定积分比较'];
  META['tp16'] = [4, '程序·高阶导幂级数法'];
  META['tp17'] = [5, '程序·积分几何应用'];
  META['tp18'] = [4, '程序·二重积分对称'];
  META['la24'] = [4, '二级结论·行列式引理'];
  t199Link('tp15', 'zb02', '前置');
  t199Link('zb02', 'tp15', '延伸');
  t199Link('tp16', 'dr07', '前置');
  t199Link('dr07', 'tp16', '延伸');
  t199Link('tp17', 'int28', '前置');
  t199Link('int28', 'tp17', '延伸');
  t199Link('tp17', 'int29', '前置');
  t199Link('tp18', 'ext27', '前置');
  t199Link('ext27', 'tp18', '延伸');
  t199Link('la24', 'la01', '前置');
  t199Link('la01', 'la24', '延伸');
  t199Link('la24', 'la22', '前置');
  ['tp15','tp16','tp17','tp18'].forEach(function (id) { const c = DATA.find(function (x) { return x.id === id; }); if (c) c.ctype = 'procedure'; });
  (function () { const c = DATA.find(function (x) { return x.id === 'la24'; }); if (c) c.ctype = 'concept'; })();

  // ===== T222 五科多问卡拆分：数学三 51 张 → 一问一答 =====
  (function () {
    function t222Link(a, b) {
      if (!a || !b || a === b) return;
      if (!REL[a]) REL[a] = [];
      if (!REL[a].some(function (r) { return r && r.to === b && r.tag === '前置'; })) REL[a].push({ to: b, tag: '前置', src: 't222-split' });
      if (!REL[b]) REL[b] = [];
      if (!REL[b].some(function (r) { return r && r.to === a && r.tag === '延伸'; })) REL[b].push({ to: a, tag: '延伸', src: 't222-split' });
    }
    function put(id, cat, title, front, back, ctype, note) {
      DATA.push({ id: id, cat: cat, title: title, front: front, back: back, ctype: ctype || 'concept' });
      var src = DATA.find(function (x) { return x.id === id.split('-q')[0]; });
      var st = (META[id.split('-q')[0]] && META[id.split('-q')[0]][0]) || 3;
      META[id] = [st, note || '拆分·' + title];
    }

    // df03 蛛网模型的差分方程描述
    (function () { var c = DATA.find(function (x) { return x.id === 'df03'; }); if (c) Object.assign(c, { title: R`蛛网模型的差分方程描述`, front: R`蛛网模型如何用差分方程描述？`, back: R`设供给滞后一期：$Q_t^s=a+bP_{t-1}$，需求当期：$Q_t^d=c-dP_t$，均衡 $Q_t^s=Q_t^d$，得
$$P_t=\frac{c-a}{d}-\frac{b}{d}P_{t-1}.$$
这是关于价格的一阶线性差分方程。` }); })();
    put('df03-q2', 'ode', R`蛛网模型的收敛条件`, R`蛛网模型价格收敛的条件是什么？`, R`一阶差分方程 $P_t=A+kP_{t-1}$ 收敛 $\iff |k|<1$。
在蛛网模型中 $k=-b/d$，故 $|b|<|d|$（供给斜率绝对值小于需求斜率绝对值）时价格收敛；$|b|>|d|$ 时发散；相等时等幅振荡。`, 'concept', R`拆分·蛛网模型的收敛条件`);
    t222Link('df03', 'df03-q2');

    // dr15 高阶导数的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'dr15'; }); if (c) Object.assign(c, { title: R`高阶导数的定义`, front: R`高阶导数的定义是什么？`, back: R`一阶导数的导数称二阶导数，依此类推：
$$f^{(n)}(x)=\left(f^{(n-1)}(x)\right)'.$$
$n$ 阶导数存在要求低阶导数在相应点可导。` }); })();
    put('dr15-q2', 'drule', R`高阶导数与低阶导数的关系`, R`$f^{(n)}(x)$ 与低阶导数是什么关系？`, R`高阶导数是逐阶求导得到的；$f^{(n)}$ 存在 $\Rightarrow$ $f^{(n-1)},\dots,f'$ 都存在，但反之不成立。
求 $f^{(n)}(0)$ 可用莱布尼茨公式或幂级数展开法。`, 'concept', R`拆分·高阶导数与低阶导数的关系`);
    t222Link('dr15', 'dr15-q2');

    // ea03 交叉价格弹性
    (function () { var c = DATA.find(function (x) { return x.id === 'ea03'; }); if (c) Object.assign(c, { title: R`交叉价格弹性`, front: R`交叉价格弹性的定义与符号含义是什么？`, back: R`$$E_{xy}=\frac{\partial Q_x}{\partial P_y}\cdot\frac{P_y}{Q_x}.$$
$E_{xy}>0$ 说明两商品为**替代品**；$E_{xy}<0$ 为**互补品**；$E_{xy}=0$ 为无关商品。` }); })();
    put('ea03-q2', 'econapp', R`需求收入弹性`, R`需求收入弹性的定义与符号含义是什么？`, R`$$E_I=\frac{\partial Q}{\partial I}\cdot\frac{I}{Q}.$$
$E_I>0$ 为正常品（$E_I>1$ 为奢侈品，$0<E_I<1$ 为必需品）；$E_I<0$ 为低档品。`, 'concept', R`拆分·需求收入弹性`);
    t222Link('ea03', 'ea03-q2');

    // ea05 成本、收益与利润函数
    (function () { var c = DATA.find(function (x) { return x.id === 'ea05'; }); if (c) Object.assign(c, { title: R`成本、收益与利润函数`, front: R`成本函数、收益函数、利润函数如何定义？`, back: R`**成本函数** $C(Q)$：生产 $Q$ 单位的总成本；**收益函数** $R(Q)=P(Q)Q$；**利润函数** $\pi(Q)=R(Q)-C(Q)$。` }); })();
    put('ea05-q2', 'econapp', R`边际与平均意义`, R`成本、收益、利润的边际与平均意义分别是什么？`, R`**边际**：$MC=C'(Q)$、$MR=R'(Q)$、$M\pi=\pi'(Q)$，表示多生产一单位带来的增量。
**平均**：$AC=C(Q)/Q$、$AR=R(Q)/Q=P(Q)$、$A\pi=\pi(Q)/Q$。
利润最大化条件：$MR=MC$。`, 'concept', R`拆分·边际与平均意义`);
    t222Link('ea05', 'ea05-q2');

    // gx01 反函数存在的判定
    (function () { var c = DATA.find(function (x) { return x.id === 'gx01'; }); if (c) Object.assign(c, { title: R`反函数存在的判定`, front: R`什么样的函数有反函数？`, back: R`**严格单调函数必有反函数**；有反函数不一定单调（分段单调且衔接的函数也可有反函数）。
判定用**水平线检验法**：任意水平线与图像至多交于一点。` }); })();
    put('gx01-q2', 'limit', R`反函数图像与原函数图像的关系`, R`反函数的图像与原函数的图像是什么关系？`, R`以 $y$ 为自变量写反函数 $x=f^{-1}(y)$ 时，图像与原函数**完全重合**；把 $x,y$ 互换写成 $y=f^{-1}(x)$ 后，图像才与原函数关于 $y=x$ 对称。`, 'concept', R`拆分·反函数图像与原函数图像的关系`);
    t222Link('gx01', 'gx01-q2');

    // gx14 $|f(x)|$ 的可导性
    (function () { var c = DATA.find(function (x) { return x.id === 'gx14'; }); if (c) Object.assign(c, { title: R`$|f(x)|$ 的可导性`, front: R`$f$ 可导时，$|f|$ 何时可导？`, back: R`设 $f$ 在 $x_0$ 可导：
① $f(x_0)\ne0$ $\Rightarrow$ $|f|$ 在 $x_0$ 可导，且 $|f|'(x_0)=\operatorname{sgn}(f(x_0))f'(x_0)$；
② $f(x_0)=0$ 且 $f'(x_0)=0$ $\Rightarrow$ $|f|$ 可导，导数为 $0$；
③ $f(x_0)=0$ 且 $f'(x_0)\ne0$ $\Rightarrow$ $|f|$ 不可导（如 $|x|$ 在 $0$）。` }); })();
    put('gx14-q2', 'drule', R`$|f|$ 可导能否推出 $f$ 可导`, R`$|f|$ 可导能推出 $f$ 可导吗？`, R`**不能**。例如 $f(x)=|x|$ 在 $x=0$ 不可导，但 $|f(x)|=|x|$ 也不可导；更典型的反例是 $f$ 在一点变号且绝对值抹平了尖点。
结论：$|f|$ 可导只是 $f$ 可导的必要条件，不是充分条件。`, 'concept', R`拆分·$|f|$ 可导能否推出 $f$ 可导`);
    t222Link('gx14', 'gx14-q2');

    // gx21 端点与间断点能否成为极值点
    (function () { var c = DATA.find(function (x) { return x.id === 'gx21'; }); if (c) Object.assign(c, { title: R`端点与间断点能否成为极值点`, front: R`区间端点、间断点能成为极值点吗？`, back: R`极值是**局部概念**：某点邻域内函数值都不大于（不小于）该点。
① 极值点要求**双侧邻域有定义**，区间端点不讨论极值；
② **间断点可以是极值点**（只要该点有定义且邻域函数值不越过去）。` }); })();
    put('gx21-q2', 'derivative', R`常数函数的极值`, R`常数函数有极值吗？`, R`常数函数在定义域内**处处既是极大值又是极小值**（邻域内函数值都等于该点值）。`, 'concept', R`拆分·常数函数的极值`);
    t222Link('gx21', 'gx21-q2');

    // gx22 极值的第三充分条件
    (function () { var c = DATA.find(function (x) { return x.id === 'gx22'; }); if (c) Object.assign(c, { title: R`极值的第三充分条件`, front: R`二阶导判不了时，如何用高阶导判断极值？`, back: R`设 $f'(x_0)=\cdots=f^{(n-1)}(x_0)=0$，$f^{(n)}(x_0)\ne0$。
$n$ 为**偶数**时：$f^{(n)}(x_0)<0$ 取极大，$f^{(n)}(x_0)>0$ 取极小；
$n$ 为**奇数**时不是极值点。` }); })();
    put('gx22-q2', 'derivative', R`拐点的高阶判别`, R`如何用高阶导判断拐点？`, R`**拐点第二充分条件**：$f''(x_0)=0$ 且 $f'''(x_0)\ne0$ $\Rightarrow$ 拐点。
**拐点第三充分条件**：前 $n-1$ 阶导为零（一阶无需为零）、$f^{(n)}(x_0)\ne0$，且 $n$ 为奇数时是拐点。
统一记忆：第一个不等于零的导数阶数 $k$，$k$ 偶为极值，$k$ 奇为拐点。`, 'concept', R`拆分·拐点的高阶判别`);
    t222Link('gx22', 'gx22-q2');

    // gx24 费马定理
    (function () { var c = DATA.find(function (x) { return x.id === 'gx24'; }); if (c) Object.assign(c, { title: R`费马定理`, front: R`费马定理说了什么？`, back: R`若 $f$ 在 $x_0$ 可导且取极值，则
$$f'(x_0)=0,$$
即极值点必为驻点（前提是可导）。` }); })();
    put('gx24-q2', 'mvt', R`导数零点定理`, R`导数也有“零点定理”吗？`, R`有。若 $f$ 在 $[a,b]$ 可导，且 $f'_{+}(a)\cdot f'_{-}(b)<0$，则存在 $\xi\in(a,b)$ 使 $f'(\xi)=0$。
它是罗尔定理去掉端点值相等条件后的版本，可用达布定理（导数有介值性）证明。`, 'concept', R`拆分·导数零点定理`);
    t222Link('gx24', 'gx24-q2');

    // gx29 一定有原函数的函数
    (function () { var c = DATA.find(function (x) { return x.id === 'gx29'; }); if (c) Object.assign(c, { title: R`一定有原函数的函数`, front: R`什么函数一定有原函数？`, back: R`**连续函数必有原函数**：变上限积分
$$F(x)=\int_a^x f(t)\,dt$$
就是 $f$ 的一个原函数。` }); })();
    put('gx29-q2', 'integral', R`一定没有原函数的函数`, R`什么函数一定没有原函数？`, R`含**第一类间断点**（可去、跳跃）或**无穷间断点**的函数，在包含该间断点的区间内**必无原函数**（否则导数将有介值性，矛盾）。
含**振荡间断点**的函数可能有也可能没有原函数。`, 'concept', R`拆分·一定没有原函数的函数`);
    t222Link('gx29', 'gx29-q2');

    // gx30 定积分存在的充分条件
    (function () { var c = DATA.find(function (x) { return x.id === 'gx30'; }); if (c) Object.assign(c, { title: R`定积分存在的充分条件`, front: R`哪些函数在闭区间上的定积分一定存在？`, back: R`任一成立即可积：
① 闭区间上**连续**；
② 闭区间上**单调**；
③ **有界且只有有限个间断点**（不含无穷间断点）；
④ 只有有限个第一类间断点。` }); })();
    put('gx30-q2', 'integral', R`定积分存在的必要条件`, R`定积分存在的必要条件是什么？`, R`可积必**有界**。无界函数不能谈常义定积分（那是反常积分）。
常义可积 = 区间有限 + 函数有界。`, 'concept', R`拆分·定积分存在的必要条件`);
    t222Link('gx30', 'gx30-q2');

    // gx35 分部积分的“反对幂指三”
    (function () { var c = DATA.find(function (x) { return x.id === 'gx35'; }); if (c) Object.assign(c, { title: R`分部积分的“反对幂指三”`, front: R`“反对幂指三”是什么？`, back: R`分部积分选取 $u,v$ 的口诀：**反、对、幂、指、三**。越靠前越适合作 $u$，越靠后越适合作 $v$：
反三角、对数、幂函数、指数、三角。` }); })();
    put('gx35-q2', 'integral', R`多项式乘指数/三角的积分`, R`多项式乘指数或三角，怎么快速积分？`, R`多项式作 $u$（反复求导降次），指数/三角作 $v$（反复积分）。
**表格法**：$u$ 列反复求导至零，$v$ 列反复积分，斜对角相乘带正负号相加：
$$\int uv^{(n+1)}=uv^{(n)}-u'v^{(n-1)}+u''v^{(n-2)}-\cdots$$
适用于“多项式 × 可无限积分函数”。`, 'concept', R`拆分·多项式乘指数/三角的积分`);
    t222Link('gx35', 'gx35-q2');

    // gx43 二重积分的面积意义
    (function () { var c = DATA.find(function (x) { return x.id === 'gx43'; }); if (c) Object.assign(c, { title: R`二重积分的面积意义`, front: R`$\iint_D 1\,d\sigma$ 等于什么？`, back: R`$$\iint_D 1\,d\sigma=S_D,$$
即区域 $D$ 的面积。` }); })();
    put('gx43-q2', 'doubleint', R`二重积分的线性性与可加性`, R`二重积分有线性性与区域可加性吗？`, R`有。**线性性**：$\iint_D(\alpha f+\beta g)=\alpha\iint_D f+\beta\iint_D g$。
**区域可加性**：$D$ 分成两块时，$\iint_D f=\iint_{D_1}f+\iint_{D_2}f$。
有界闭区域上连续函数的二重积分必存在。`, 'concept', R`拆分·二重积分的线性性与可加性`);
    t222Link('gx43', 'gx43-q2');

    // gx49 正项级数的收敛原则
    (function () { var c = DATA.find(function (x) { return x.id === 'gx49'; }); if (c) Object.assign(c, { title: R`正项级数的收敛原则`, front: R`正项级数部分和有上界说明什么？`, back: R`正项级数 $\sum u_n$ 收敛 $\iff$ 部分和数列有上界。
因为部分和单调递增，单调有界必收敛——这是正项级数一切判别法的总根源。` }); })();
    put('gx49-q2', 'series', R`积分判别法`, R`积分判别法怎么用？`, R`设 $f$ 在 $[1,+\infty)$ 上非负、连续、单调递减，且 $f(n)=u_n$，则
$$\sum_{n=1}^{\infty}u_n\ \text{与}\ \int_1^{+\infty}f(x)\,dx$$
敛散性相同。典型：$\sum\frac{1}{n\ln n}$ 发散。`, 'concept', R`拆分·积分判别法`);
    t222Link('gx49', 'gx49-q2');

    // gx54 和函数在收敛域上的连续性
    (function () { var c = DATA.find(function (x) { return x.id === 'gx54'; }); if (c) Object.assign(c, { title: R`和函数在收敛域上的连续性`, front: R`幂级数的和函数在收敛域上有什么性质？`, back: R`和函数 $S(x)$ 在**收敛域上连续**；若在收敛区间端点收敛，则 $S$ 在该端点**单侧连续**。` }); })();
    put('gx54-q2', 'series', R`端点处的逐项求导与积分`, R`端点处逐项求导、逐项积分还成立吗？`, R`逐项求导/积分后收敛半径不变，但**收敛域可能缩小（求导）或扩大（积分）**。
若逐项求导/积分后的级数在端点收敛，且被展开函数在该端点单侧连续，则等式在端点也成立——求和函数时“算完区间别忘了补端点”。`, 'concept', R`拆分·端点处的逐项求导与积分`);
    t222Link('gx54', 'gx54-q2');

    // gx58 取整函数的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'gx58'; }); if (c) Object.assign(c, { title: R`取整函数的定义`, front: R`$[x]$ 表示什么？`, back: R`$[x]$ 表示不超过 $x$ 的最大整数（下取整）。` }); })();
    put('gx58-q2', 'limit', R`取整函数的不等式`, R`$[x]$ 与 $x$ 之间有什么不等式？`, R`$$x-1<[x]\le x.$$
夹逼求含 $[x]$ 的极限时常用。`, 'concept', R`拆分·取整函数的不等式`);
    t222Link('gx58', 'gx58-q2');

    // gx63 函数项级数的收敛点与收敛域
    (function () { var c = DATA.find(function (x) { return x.id === 'gx63'; }); if (c) Object.assign(c, { title: R`函数项级数的收敛点与收敛域`, front: R`什么是收敛点、收敛域？`, back: R`函数项级数 $\sum u_n(x)$ 在 $x$ 取定值时变为常数项级数：使级数收敛的 $x$ 叫**收敛点**，发散的叫**发散点**，全部收敛点的集合称**收敛域**。` }); })();
    put('gx63-q2', 'series', R`幂级数展开系数的确定`, R`幂级数展开的系数怎么确定？`, R`若 $f$ 能在 $x_0$ 处展开为幂级数，则
$$a_n=\frac{f^{(n)}(x_0)}{n!}.$$
系数与展开方式无关（直接法、间接法、待定系数法结果一致），也是“比较系数法求高阶导数”的依据。`, 'concept', R`拆分·幂级数展开系数的确定`);
    t222Link('gx63', 'gx63-q2');

    // int34 原函数与不定积分的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'int34'; }); if (c) Object.assign(c, { title: R`原函数与不定积分的定义`, front: R`什么是原函数与不定积分？`, back: R`若 $F'(x)=f(x)$，则 $F$ 是 $f$ 的一个原函数。
不定积分是全体原函数：
$$\int f(x)\,dx=F(x)+C,$$
$C$ 为任意常数。` }); })();
    put('int34-q2', 'integral', R`不定积分的基本性质`, R`不定积分有哪些基本性质？`, R`$$\left(\int f\,dx\right)'=f,\qquad \int f'\,dx=f+C,$$
$$\int(\alpha f+\beta g)\,dx=\alpha\int f\,dx+\beta\int g\,dx.$$
连续函数必有原函数，但原函数不一定能写成初等函数。`, 'concept', R`拆分·不定积分的基本性质`);
    t222Link('int34', 'int34-q2');

    // int36 定积分的线性性与区间可加性
    (function () { var c = DATA.find(function (x) { return x.id === 'int36'; }); if (c) Object.assign(c, { title: R`定积分的线性性与区间可加性`, front: R`定积分的线性性、区间可加性怎么叙述？`, back: R`**线性**：$\int_a^b(\alpha f+\beta g)\,dx=\alpha\int_a^b f\,dx+\beta\int_a^b g\,dx$。
**区间可加**：$\int_a^b f\,dx=\int_a^c f\,dx+\int_c^b f\,dx$（各积分存在即可）。` }); })();
    put('int36-q2', 'integral', R`定积分上下限互换`, R`定积分上下限互换有什么符号变化？`, R`$$\int_a^b f\,dx=-\int_b^a f\,dx,\qquad \int_a^a f\,dx=0.$$
另有保序性：$f\le g$ $\Rightarrow$ $\int_a^b f\,dx\le\int_a^b g\,dx$。`, 'concept', R`拆分·定积分上下限互换`);
    t222Link('int36', 'int36-q2');

    // int37 反常积分的两类
    (function () { var c = DATA.find(function (x) { return x.id === 'int37'; }); if (c) Object.assign(c, { title: R`反常积分的两类`, front: R`反常积分有哪两类？`, back: R`**无穷区间**：$\int_a^{+\infty}f\,dx=\lim_{b\to+\infty}\int_a^b f\,dx$；$\int_{-\infty}^{+\infty}$ 需拆成两个都收敛的积分。
**无界函数（瑕积分）**：若 $f$ 在 $b$ 附近无界，$\int_a^b f\,dx=\lim_{\varepsilon\to0^+}\int_a^{b-\varepsilon}f\,dx$。` }); })();
    put('int37-q2', 'integral', R`反常积分收敛的定义`, R`反常积分收敛的定义是什么？`, R`上述极限存在且有限时称反常积分**收敛**，否则发散。
$\int_{-\infty}^{+\infty}$ 不能写成 $\lim_{R\to\infty}\int_{-R}^{R}$（那是柯西主值），必须两边分别收敛。`, 'concept', R`拆分·反常积分收敛的定义`);
    t222Link('int37', 'int37-q2');

    // kn02 求导后的奇偶性变化
    (function () { var c = DATA.find(function (x) { return x.id === 'kn02'; }); if (c) Object.assign(c, { title: R`求导后的奇偶性变化`, front: R`可导函数求导一次，奇偶性如何变化？`, back: R`**求导一次，奇偶性互换**：
① $f$ 为奇函数 $\Rightarrow f'$ 为偶函数；
② $f$ 为偶函数 $\Rightarrow f'$ 为奇函数。` }); })();
    put('kn02-q2', 'limit', R`原函数与变限积分的奇偶性`, R`原函数与变限积分函数的奇偶性如何变化？`, R`原函数与变限积分函数的奇偶性也与被积函数**互换**；但积分下限会带来常数项，需按定义核对。
例：$f$ 为奇函数时，$\int_0^x f(t)\,dt$ 为偶函数；$f$ 为偶函数时，$\int_0^x f(t)\,dt$ 为奇函数。`, 'concept', R`拆分·原函数与变限积分的奇偶性`);
    t222Link('kn02', 'kn02-q2');

    // kn12 弹性的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'kn12'; }); if (c) Object.assign(c, { title: R`弹性的定义`, front: R`弹性的定义是什么？`, back: R`弹性是相对变化率之比：
$$\eta=\frac{x}{y}\,y'.$$
它衡量 $x$ 变动 $1\%$ 时 $y$ 变动的百分比。` }); })();
    put('kn12-q2', 'derivative', R`需求价格弹性为何加负号`, R`需求价格弹性为什么加负号？`, R`需求价格弹性
$$\eta=-\frac{p}{Q}Q'.$$
因 $Q'<0$，加负号使 $\eta>0$，便于比较与分类；$|\eta|>1$ 时降价可增加总收益（需求富有弹性）。`, 'concept', R`拆分·需求价格弹性为何加负号`);
    t222Link('kn12', 'kn12-q2');

    // kn14 微分方程的通解
    (function () { var c = DATA.find(function (x) { return x.id === 'kn14'; }); if (c) Object.assign(c, { title: R`微分方程的通解`, front: R`什么是微分方程的通解？`, back: R`**通解**：所含**独立任意常数的个数等于方程阶数**的解。` }); })();
    put('kn14-q2', 'ode', R`微分方程的特解`, R`什么是微分方程的特解？`, R`**特解**：由初始条件（函数值与各阶导数值）确定常数后得到的解。`, 'concept', R`拆分·微分方程的特解`);
    t222Link('kn14', 'kn14-q2');

    // kn15 取整函数的平移
    (function () { var c = DATA.find(function (x) { return x.id === 'kn15'; }); if (c) Object.assign(c, { title: R`取整函数的平移`, front: R`$[x+n]$ 与 $[x]$ 有什么关系？`, back: R`$n$ 为整数时，
$$[x+n]=[x]+n.$$` }); })();
    put('kn15-q2', 'limit', R`小数部分的定义`, R`小数部分如何定义？`, R`$$\{x\}=x-[x]\in[0,1).$$
离散化计数中常用 $Y=[X]+1\iff i\le X<i+1$（$i$ 为整数）。`, 'concept', R`拆分·小数部分的定义`);
    t222Link('kn15', 'kn15-q2');

    // kn30 行列式提取公因数
    (function () { var c = DATA.find(function (x) { return x.id === 'kn30'; }); if (c) Object.assign(c, { title: R`行列式提取公因数`, front: R`行列式某行（列）有公因数，怎么处理？`, back: R`某行（列）有公因数 $k$ 可提到行列式外；逆用时，$k|A|$ 只能把 $k$ 乘到某**一**行（列），不能只乘一个元素。` }); })();
    put('kn30-q2', 'linalg', R`数乘矩阵的行列式`, R`数乘矩阵 $kA$ 的行列式等于什么？`, R`对 $n$ 阶矩阵，
$$|kA|=k^{n}|A|.$$
因为每一行都提出一个 $k$，共 $n$ 行。`, 'concept', R`拆分·数乘矩阵的行列式`);
    t222Link('kn30', 'kn30-q2');

    // kn31 行列式倍加不变
    (function () { var c = DATA.find(function (x) { return x.id === 'kn31'; }); if (c) Object.assign(c, { title: R`行列式倍加不变`, front: R`行列式的倍加变换会改变其值吗？`, back: R`某行（列）的 $k$ 倍加到另一行（列），**行列式的值不变**。` }); })();
    put('kn31-q2', 'linalg', R`倍加变换的用途`, R`行列式倍加变换有什么用途？`, R`最常用：先把某行（列）化出尽量多的零，造出「只有一个非零元」再按该行展开；或化为上三角，用对角线元素之积求值。`, 'concept', R`拆分·倍加变换的用途`);
    t222Link('kn31', 'kn31-q2');

    // kn35 初等矩阵的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'kn35'; }); if (c) Object.assign(c, { title: R`初等矩阵的定义`, front: R`什么是初等矩阵？`, back: R`初等矩阵：单位矩阵 $E$ 经**一次**初等变换得到的矩阵。` }); })();
    put('kn35-q2', 'linalg', R`初等矩阵的左右乘效果`, R`左乘、右乘初等矩阵分别有什么效果？`, R`左乘 $A$（$PA$）作相应的**行**变换；右乘 $A$（$AQ$）作相应的**列**变换。
初等矩阵均可逆，逆仍是同类初等矩阵；可逆矩阵可写成有限个初等矩阵之积。`, 'concept', R`拆分·初等矩阵的左右乘效果`);
    t222Link('kn35', 'kn35-q2');

    // kn39 函数单调性的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'kn39'; }); if (c) Object.assign(c, { title: R`函数单调性的定义`, front: R`函数单调递增、递减的定义是什么？`, back: R`对区间内任意 $x_{1}<x_{2}$，若 $f(x_{1})<f(x_{2})$，则 $f$ 严格递增；若 $f(x_{1})>f(x_{2})$，则严格递减。` }); })();
    put('kn39-q2', 'limit', R`用导数判断单调性`, R`如何用导数判断函数的单调性？`, R`$f'(x)>0$（或 $f'\ge0$ 且零点不构成区间）$\Rightarrow$ 严格递增；$f'(x)<0$（或 $f'\le0$ 且零点不构成区间）$\Rightarrow$ 严格递减。
$f'\ge0$ 只保证**不减**，不是严格增。`, 'concept', R`拆分·用导数判断单调性`);
    t222Link('kn39', 'kn39-q2');

    // kn41 周期函数的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'kn41'; }); if (c) Object.assign(c, { title: R`周期函数的定义`, front: R`周期函数的定义是什么？`, back: R`存在 $T>0$，使对定义域内一切 $x$ 都有
$$f(x+T)=f(x),$$
则 $T$ 为 $f$ 的一个周期。` }); })();
    put('kn41-q2', 'limit', R`最小正周期`, R`什么是函数的最小正周期？`, R`所有正周期中最小的一个称为**最小正周期**（若存在）。常数函数处处为周期，没有最小正周期。`, 'concept', R`拆分·最小正周期`);
    t222Link('kn41', 'kn41-q2');

    // kn44 方阵幂的运算律
    (function () { var c = DATA.find(function (x) { return x.id === 'kn44'; }); if (c) Object.assign(c, { title: R`方阵幂的运算律`, front: R`方阵幂有哪些运算律？`, back: R`$$A^{m}A^{n}=A^{m+n},\qquad (A^{m})^{n}=A^{mn}.$$
但一般 $(AB)^{m}\ne A^{m}B^{m}$、$(A+B)^{2}\ne A^{2}+2AB+B^{2}$（矩阵乘法不交换）。` }); })();
    put('kn44-q2', 'linalg', R`方阵多项式的写法`, R`方阵多项式怎么写？`, R`$$f(A)=a_{k}A^{k}+\cdots+a_{1}A+a_{0}E,$$
常数项必须写成 $a_{0}E$。同底多项式可像数一样交换：$f(A)g(A)=g(A)f(A)$。`, 'concept', R`拆分·方阵多项式的写法`);
    t222Link('kn44', 'kn44-q2');

    // kn62 双曲函数的导数
    (function () { var c = DATA.find(function (x) { return x.id === 'kn62'; }); if (c) Object.assign(c, { title: R`双曲函数的导数`, front: R`双曲正弦、双曲余弦的导数是什么？`, back: R`$$(\sinh x)'=\cosh x,\qquad (\cosh x)'=\sinh x.$$` }); })();
    put('kn62-q2', 'limit', R`反双曲正弦`, R`反双曲正弦的表达式是什么？`, R`$$\operatorname{arcsinh} x=\ln\left(x+\sqrt{x^{2}+1}\right),$$
它是奇函数，常作辅助函数出现。`, 'concept', R`拆分·反双曲正弦`);
    t222Link('kn62', 'kn62-q2');

    // kn68 正、负惯性指数
    (function () { var c = DATA.find(function (x) { return x.id === 'kn68'; }); if (c) Object.assign(c, { title: R`正、负惯性指数`, front: R`什么是二次型的正、负惯性指数？`, back: R`标准形中正系数个数 $p$ 称**正惯性指数**，负系数个数 $q$ 称**负惯性指数**。` }); })();
    put('kn68-q2', 'linalg', R`惯性指数与秩的关系`, R`正、负惯性指数与秩有什么关系？`, R`$$p+q=r(A)=\text{秩}.$$
惯性定理：可逆线性变换不改变 $p,q$。`, 'concept', R`拆分·惯性指数与秩的关系`);
    t222Link('kn68', 'kn68-q2');

    // la20 矩阵的加法与数乘
    (function () { var c = DATA.find(function (x) { return x.id === 'la20'; }); if (c) Object.assign(c, { title: R`矩阵的加法与数乘`, front: R`矩阵的加法与数乘如何定义？`, back: R`**加法**：同型矩阵对应元素相加。
**数乘**：$kA$ 的每个元素乘 $k$。
不同型矩阵不能相加。` }); })();
    put('la20-q2', 'linalg', R`矩阵加法与数乘的运算律`, R`矩阵加法与数乘有哪些运算律？`, R`$A+B=B+A$，$(A+B)+C=A+(B+C)$；
$k(A+B)=kA+kB$，$(k+l)A=kA+lA$，$k(lA)=(kl)A$；
$A(B+C)=AB+AC$，$(A+B)C=AC+BC$。
但一般 $AB\ne BA$；注意 $|kA|=k^n|A|$ 与数乘矩阵不是一回事。`, 'concept', R`拆分·矩阵加法与数乘的运算律`);
    t222Link('la20', 'la20-q2');

    // la21 矩阵的概念
    (function () { var c = DATA.find(function (x) { return x.id === 'la21'; }); if (c) Object.assign(c, { title: R`矩阵的概念`, front: R`矩阵的概念是什么？`, back: R`由 $m\times n$ 个数排成的 $m$ 行 $n$ 列数表
$$A=(a_{ij})_{m\times n}$$
称为 $m\times n$ 矩阵，$a_{ij}$ 为第 $i$ 行第 $j$ 列元素。` }); })();
    put('la21-q2', 'linalg', R`方阵、单位矩阵与零矩阵`, R`方阵、单位矩阵、零矩阵这些基本术语如何理解？`, R`**方阵**：行数等于列数的矩阵；**单位矩阵** $E$：主对角线为 $1$、其余为 $0$ 的方阵；**零矩阵** $O$：所有元素为 $0$ 的矩阵。
同型矩阵才能相加；矩阵乘法要求左矩阵列数等于右矩阵行数。`, 'concept', R`拆分·方阵、单位矩阵与零矩阵`);
    t222Link('la21', 'la21-q2');

    // lim20 极限四则运算的成立条件
    (function () { var c = DATA.find(function (x) { return x.id === 'lim20'; }); if (c) Object.assign(c, { title: R`极限四则运算的成立条件`, front: R`极限的四则运算法则成立的条件是什么？`, back: R`若 $\lim f=A$、$\lim g=B$ 都存在，则
$$\lim(f\pm g)=A\pm B,\quad \lim(fg)=AB,\quad \lim\frac f g=\frac A B\ (B\ne0).$$
条件：参与运算的极限都存在；商的分母极限不为 $0$。` }); })();
    put('lim20-q2', 'limit', R`商的极限要注意什么`, R`求商的极限时要注意什么？`, R`先看分母极限是否为 $0$：不为 $0$ 可直接用四则运算；为 $0$ 时不能直接相除，需先变形、约去零因子或用洛必达。
$\frac00$、$\frac{\infty}{\infty}$ 型不能直接套四则运算法则。`, 'concept', R`拆分·商的极限要注意什么`);
    t222Link('lim20', 'lim20-q2');

    // lim21 无穷小与无穷大的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'lim21'; }); if (c) Object.assign(c, { title: R`无穷小与无穷大的定义`, front: R`什么是无穷小、无穷大？`, back: R`**无穷小**：$\lim\alpha=0$，则 $\alpha$ 为无穷小。
**无穷大**：$\forall M>0$，存在时刻使 $|\beta|>M$，记 $\lim\beta=\infty$；$\infty$ 不是数。` }); })();
    put('lim21-q2', 'limit', R`无穷小与无穷大的关系`, R`无穷小与无穷大、有界性之间是什么关系？`, R`$\beta$ 为无穷大且 $\beta\ne0$ $\Rightarrow$ $1/\beta$ 为无穷小；$\alpha$ 为无穷小且 $\alpha\ne0$ $\Rightarrow$ $1/\alpha$ 为无穷大。
有限个无穷小的和、积仍为无穷小；有界量乘无穷小为无穷小。
无穷大不等于无界；无界不一定趋于无穷（如 $x\sin x$）。`, 'concept', R`拆分·无穷小与无穷大的关系`);
    t222Link('lim21', 'lim21-q2');

    // lim22 基本初等函数的五类
    (function () { var c = DATA.find(function (x) { return x.id === 'lim22'; }); if (c) Object.assign(c, { title: R`基本初等函数的五类`, front: R`基本初等函数包括哪五类？`, back: R`幂函数 $x^\alpha$、指数函数 $a^x$（$a>0,a\ne1$）、对数函数 $\log_a x$、三角函数、反三角函数。` }); })();
    put('lim22-q2', 'limit', R`初等函数的构成`, R`初等函数是如何构成的？`, R`由基本初等函数经**有限次四则运算与复合**，且能用一个解析式表示的函数。
初等函数在其定义区间内连续；分段函数一般不是初等函数，但 $|x|$、$x^x$ 在定义区间内仍可由基本初等函数复合而成。`, 'concept', R`拆分·初等函数的构成`);
    t222Link('lim22', 'lim22-q2');

    // lim23 函数的三要素
    (function () { var c = DATA.find(function (x) { return x.id === 'lim23'; }); if (c) Object.assign(c, { title: R`函数的三要素`, front: R`函数的三要素是什么？`, back: R`定义域、对应法则、值域。其中定义域与对应法则决定函数，值域由二者确定。` }); })();
    put('lim23-q2', 'limit', R`分段函数与复合函数`, R`分段函数与复合函数如何理解？`, R`**分段函数**：在定义域的不同部分用不同解析式表示，仍是一个函数；定义域是各段定义域的并集。
**复合函数** $f(g(x))$：内层函数的值域须落在外层函数的定义域内才有意义。`, 'concept', R`拆分·分段函数与复合函数`);
    t222Link('lim23', 'lim23-q2');

    // ln01 行列式的几何意义
    (function () { var c = DATA.find(function (x) { return x.id === 'ln01'; }); if (c) Object.assign(c, { title: R`行列式的几何意义`, front: R`行列式的几何意义是什么？`, back: R`二阶行列式等于两向量张成的平行四边形面积；三阶等于平行六面体体积；$n$ 阶等于 $n$ 个 $n$ 维向量张成的平行多面体的**有向**体积。
行列式也是线性变换 $x\mapsto Ax$ 对体积的伸缩因子。` }); })();
    put('ln01-q2', 'linalg', R`行列式与线性相关的关系`, R`行列式与向量组的线性相关有什么关系？`, R`$$|A|\ne0\iff\text{体积非零}\iff\text{各行（列）向量线性无关};$$
$$|A|=0\iff\text{至少降一维}\iff\text{线性相关}.$$
应用：$|AB|=|A||B|$（体积伸缩相乘）、$|kA|=k^{n}|A|$。`, 'concept', R`拆分·行列式与线性相关的关系`);
    t222Link('ln01', 'ln01-q2');

    // ln10 二次型的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'ln10'; }); if (c) Object.assign(c, { title: R`二次型的定义`, front: R`什么是二次型？`, back: R`$n$ 元变量的二次齐次多项式
$$f(x_{1},\dots,x_{n})=\sum_{i,j}a_{ij}x_{i}x_{j}$$
称为二次型；系数全为实数时称实二次型。` }); })();
    put('ln10-q2', 'linalg', R`二次型的矩阵表示`, R`如何写出二次型的矩阵表示 $f=x^{T}Ax$？`, R`取 $A$ 为**对称矩阵**：$x_i^2$ 的系数为 $a_{ii}$；交叉项 $2a_{ij}x_ix_j$ 的系数对半分给 $a_{ij}$ 与 $a_{ji}$，即 $a_{ij}=a_{ji}=\frac{\text{交叉项系数}}2$。
线性变换 $x=Cy$（$C$ 可逆）把二次型化为 $y^{T}(C^{T}AC)y$，对应矩阵合同。`, 'concept', R`拆分·二次型的矩阵表示`);
    t222Link('ln10', 'ln10-q2');

    // ms03 二次型的规范形与惯性指数
    (function () { var c = DATA.find(function (x) { return x.id === 'ms03'; }); if (c) Object.assign(c, { title: R`二次型的规范形与惯性指数`, front: R`如何求二次型的规范形与正、负惯性指数？`, back: R`**标准形**：只含平方项、无交叉项。**规范形**：标准形系数只取 $1,-1,0$（经伸缩变换得到）。
**求法**：正交变换下标准形系数等于特征值，故 $p=$ 正特征值个数、$q=$ 负特征值个数；再缩放为
$$y_{1}^{2}+\cdots+y_{p}^{2}-y_{p+1}^{2}-\cdots-y_{p+q}^{2}.$$` }); })();
    put('ms03-q2', 'linalg', R`惯性定理`, R`惯性定理说了什么？`, R`无论选怎样的可逆线性变换，正项个数 $p$（正惯性指数）与负项个数 $q$（负惯性指数）都不变；$p+q$ 等于秩，$p-q$ 也是合同不变量。
**合同判据**：两二次型合同 $\iff$ 秩与正惯性指数分别相同。`, 'concept', R`拆分·惯性定理`);
    t222Link('ms03', 'ms03-q2');

    // multi06 偏导数的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'multi06'; }); if (c) Object.assign(c, { title: R`偏导数的定义`, front: R`二元函数 $z=f(x,y)$ 的偏导数如何定义？`, back: R`$$f_x(x_0,y_0)=\lim_{\Delta x\to0}\frac{f(x_0+\Delta x,y_0)-f(x_0,y_0)}{\Delta x},$$
$f_y$ 同理。偏导存在只说明沿坐标轴方向的变化率存在，不保证连续，更不保证可微。` }); })();
    put('multi06-q2', 'multi', R`偏导数的几何意义`, R`偏导数的几何意义是什么？`, R`$f_x(x_0,y_0)$ 是曲面与平面 $y=y_0$ 的交线在 $x$ 方向的切线斜率；$f_y$ 是曲面与平面 $x=x_0$ 的交线在 $y$ 方向的切线斜率。`, 'concept', R`拆分·偏导数的几何意义`);
    t222Link('multi06', 'multi06-q2');

    // multi07 二元函数的定义域与几何意义
    (function () { var c = DATA.find(function (x) { return x.id === 'multi07'; }); if (c) Object.assign(c, { title: R`二元函数的定义域与几何意义`, front: R`二元函数的定义域、几何意义是什么？`, back: R`设 $D\subset\mathbb{R}^{2}$，对每个 $(x,y)\in D$ 有唯一 $z=f(x,y)$ 对应；定义域是平面点集，图形是空间曲面 $z=f(x,y)$。` }); })();
    put('multi07-q2', 'multi', R`二元函数在一点连续的定义`, R`二元函数在一点连续如何定义？`, R`$$\lim_{(x,y)\to(x_0,y_0)}f(x,y)=f(x_0,y_0),$$
即函数在该点有定义、极限存在、极限值等于函数值。
有界闭区域上的连续函数必有最大值、最小值。`, 'concept', R`拆分·二元函数在一点连续的定义`);
    t222Link('multi07', 'multi07-q2');

    // ode08 差分与差分方程的概念
    (function () { var c = DATA.find(function (x) { return x.id === 'ode08'; }); if (c) Object.assign(c, { title: R`差分与差分方程的概念`, front: R`什么是差分、差分方程？`, back: R`一阶差分 $\Delta y_t=y_{t+1}-y_t$；含差分的方程称**差分方程**，如 $y_{t+1}-ay_t=b$。` }); })();
    put('ode08-q2', 'ode', R`差分方程的阶与通解`, R`差分方程的阶与通解如何理解？`, R`方程的**阶**等于最高差分阶数（或最高下标与最低下标之差）。
**通解**含与阶数相同个数的独立任意常数；由初始条件确定常数后得**特解**。`, 'concept', R`拆分·差分方程的阶与通解`);
    t222Link('ode08', 'ode08-q2');

    // ser19 常数项级数收敛的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'ser19'; }); if (c) Object.assign(c, { title: R`常数项级数收敛的定义`, front: R`常数项级数收敛的定义是什么？`, back: R`部分和 $S_n=u_1+\cdots+u_n$；若 $\{S_n\}$ 收敛于 $S$，则级数收敛，$S$ 为级数的和；否则发散。` }); })();
    put('ser19-q2', 'series', R`部分和数列的作用`, R`部分和数列在级数收敛判别中起什么作用？`, R`级数收敛等价于部分和数列收敛。收敛的必要条件是 $u_n\to0$（逆不成立，如调和级数）。
收敛级数可线性组合；加括号仍收敛，但去括号可能改变敛散性。`, 'concept', R`拆分·部分和数列的作用`);
    t222Link('ser19', 'ser19-q2');

    // ser20 幂级数的逐项积分
    (function () { var c = DATA.find(function (x) { return x.id === 'ser20'; }); if (c) Object.assign(c, { title: R`幂级数的逐项积分`, front: R`幂级数在收敛区间内可以逐项积分吗？`, back: R`可以：
$$\int_0^x\sum_{n=0}^{\infty}a_nt^n\,dt=\sum_{n=0}^{\infty}\frac{a_n}{n+1}x^{n+1}.$$
用于由已知展开式求积分型函数的幂级数（如 $\ln(1+x)$、$\arctan x$）。` }); })();
    put('ser20-q2', 'series', R`逐项积分后的收敛半径`, R`逐项积分后收敛半径如何变化？`, R`逐项积分后**收敛半径不变**，但端点敛散性可能改变，需单独讨论。`, 'concept', R`拆分·逐项积分后的收敛半径`);
    t222Link('ser20', 'ser20-q2');

    // tp11 加减法中等价无穷小替换的禁忌
    (function () { var c = DATA.find(function (x) { return x.id === 'tp11'; }); if (c) Object.assign(c, { title: R`加减法中等价无穷小替换的禁忌`, front: R`等价无穷小在加减法中什么时候不能直接替换？`, back: R`只换**乘除因式**；加减法中若替换后主项相消，会丢阶、得到错误极限。例如 $\sin x-x$ 不能写成 $x-x=0$。` }); })();
    put('tp11-q2', 'limit', R`加减法极限的正确做法`, R`加减法中的极限，正确做法是什么？`, R`① 先通分、因式分解，把加减变成乘除；
② 用泰勒展到足够阶（分母是 $x^k$ 就展到 $x^k$）；
③ 提取主部或用中值定理。
例：$\sin x-x$ 展到 $x^3$ 项得 $-x^3/6$。`, 'procedure', R`拆分·加减法极限的正确做法`);
    t222Link('tp11', 'tp11-q2');

    // tp16 求 $f^{(n)}(0)$ 何时用幂级数展开
    (function () { var c = DATA.find(function (x) { return x.id === 'tp16'; }); if (c) Object.assign(c, { title: R`求 $f^{(n)}(0)$ 何时用幂级数展开`, front: R`求 $f^{(n)}(0)$ 或某点的高阶导数，什么时候用幂级数展开？`, back: R`含 $\sin,\cos,e^x,\ln$ 的复合或商，或需要求某点的高阶导时，优先幂级数展开；乘积型且其中一个因子是低次多项式时用莱布尼茨公式。` }); })();
    put('tp16-q2', 'drule', R`用幂级数展开求 $f^{(n)}(0)$ 的步骤`, R`用幂级数展开求 $f^{(n)}(0)$，怎么做？`, R`① 把 $f$ 拆成已知展开的和、积、复合；
② 展到含 $x^n$ 的项，合并同次幂；
③ 取 $x^n$ 的系数 $a_n$，则
$$f^{(n)}(0)=n!\,a_n.$$
展开点不是 $0$ 时先平移 $t=x-x_0$。`, 'procedure', R`拆分·用幂级数展开求 $f^{(n)}(0)$ 的步骤`);
    t222Link('tp16', 'tp16-q2');

    // tp18 二重积分的奇偶对称
    (function () { var c = DATA.find(function (x) { return x.id === 'tp18'; }); if (c) Object.assign(c, { title: R`二重积分的奇偶对称`, front: R`二重积分的奇偶对称怎么用？`, back: R`**关于 $y$ 轴对称**：$D$ 对称，若 $f(-x,y)=-f(x,y)$ 则积分为 $0$；若 $f$ 关于 $x$ 为偶，则积分为 $2\iint_{D_{x\ge0}}f$。
**关于 $x$ 轴对称**：把 $y\to-y$ 同理。
**关于原点对称**：$f(-x,-y)=-f(x,y)$ 则积分为 $0$；为偶则取半区域的两倍。` }); })();
    put('tp18-q2', 'doubleint', R`二重积分的轮换对称`, R`二重积分的轮换对称怎么用？`, R`$D$ 关于 $y=x$ 对称时，
$$\iint_D f(x,y)\,d\sigma=\iint_D f(y,x)\,d\sigma.$$
常把 $f(x,y)+f(y,x)$ 配对，或把 $x^2$ 与 $y^2$ 的积分互相替换。
注意先确认区域在交换 $x,y$ 后不变，换元不要漏雅可比。`, 'procedure', R`拆分·二重积分的轮换对称`);
    t222Link('tp18', 'tp18-q2');

    // zb03 行列式转置值不变
    (function () { var c = DATA.find(function (x) { return x.id === 'zb03'; }); if (c) Object.assign(c, { title: R`行列式转置值不变`, front: R`行列式转置后值如何变化？`, back: R`$$|A^{T}|=|A|.$$
行列式的行与列地位等价：行上成立的性质，列上也成立。` }); })();
    put('zb03-q2', 'linalg', R`交换两行（列）变号`, R`交换行列式的两行（列），值如何变化？`, R`交换两行（列）**变号**；换奇数次反号，换偶数次不变。
几何上，行列式是以各列（行）向量为棱的 $n$ 维平行多面体的**有向体积**，交换两棱改变定向。`, 'concept', R`拆分·交换两行（列）变号`);
    t222Link('zb03', 'zb03-q2');

    // zb12 奇函数与偶函数的定义
    (function () { var c = DATA.find(function (x) { return x.id === 'zb12'; }); if (c) Object.assign(c, { title: R`奇函数与偶函数的定义`, front: R`奇函数、偶函数的定义是什么？`, back: R`$f(-x)=f(x)$ 为**偶函数**，图像关于 $y$ 轴对称；$f(-x)=-f(x)$ 为**奇函数**，图像关于原点对称。` }); })();
    put('zb12-q2', 'limit', R`奇函数在 $0$ 处的值`, R`奇函数若在 $0$ 处有定义，$f(0)$ 等于什么？`, R`奇函数且定义域含 $0$ 时，
$$f(0)=0.$$
因为 $f(0)=-f(0)$。`, 'concept', R`拆分·奇函数在 $0$ 处的值`);
    t222Link('zb12', 'zb12-q2');
  })();

  // ===== T221 归档卡处置：重复 / 超纲卡彻底移除（元数据与关联边同步清理） =====
  (function () {
    var dead = { kn47: 1, kn61: 1, ms01: 1, kn66: 1 };
    for (var i = DATA.length - 1; i >= 0; i--) if (dead[DATA[i].id]) DATA.splice(i, 1);
    Object.keys(dead).forEach(function (id) { delete META[id]; });
    Object.keys(REL).forEach(function (k) {
      if (dead[k]) { delete REL[k]; return; }
      REL[k] = (REL[k] || []).filter(function (e) { return e && !dead[e.to]; });
    });
  })();

  return { id: 'math3', group: 'acad', name: '考研数学三', short: '数三', CATS: CATS, DATA: DATA, META: META, EXAMPLE: EXAMPLE, REL: REL, PITFALL: PITFALL, MNEM: MNEM, ORDER: ['limit', 'infinitesimal', 'derivative', 'drule', 'taylor', 'mvt', 'integral', 'multi', 'doubleint', 'series', 'ode', 'econapp', 'trig', 'inequality', 'linalg'] };
})();
