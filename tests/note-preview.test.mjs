import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

// 笔记预览纯解析器（src/render.mjs 的 TESTABLE 标记块）：不依赖 DOM/KaTeX，
// 单测验证原文往返、$...$ / $$...$$ 识别、货币符号、未闭合与无效输入边界。
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const renderSrc = read('src/render.mjs');
const BEGIN = '// ===== BEGIN TESTABLE note preview =====';
const END = '// ===== END TESTABLE note preview =====';
const a = renderSrc.indexOf(BEGIN);
const b = renderSrc.indexOf(END);
assert.ok(a >= 0 && b > a, 'render.mjs 缺少 note preview TESTABLE 标记块');
const block = renderSrc.slice(a + BEGIN.length, b);
const sandbox = {};
vm.runInNewContext(block + '\nthis.notePreviewSegments = notePreviewSegments;', sandbox);
const segments = (s) => JSON.parse(JSON.stringify(sandbox.notePreviewSegments(s)));
const raw = (s) => segments(s).map((x) => (x.type === 'text' ? x.text : x.raw)).join('');
const types = (s) => segments(s).map((x) => x.type);

test('纯文字与换行原样保留：不产生公式片段，拼回等于原文', () => {
  const cases = [
    '',
    '普通笔记一行',
    '第一行\n第二行\n\n第三行',
    '带 CRLF\r\n第二行',
    '中文、English、emoji 😀 与标点：；！？',
    '只有反斜杠路径 C:\\Users\\me\\notes 与星号 **不是加粗**',
  ];
  for (const s of cases) {
    assert.deepEqual(segments(s), s ? [{ type: 'text', text: s }] : [], JSON.stringify(s));
    assert.equal(raw(s), s);
  }
});

test('$...$ 行内公式与 $$...$$ 块公式识别，原文（raw）逐字往返', () => {
  const one = '$x^2 + 1$';
  assert.deepEqual(segments(one), [{ type: 'inline', tex: 'x^2 + 1', raw: one }]);

  const block = '定义：\n$$\\int_0^1 x^2 \\,dx = \\frac{1}{3}$$\n结束';
  const list = segments(block);
  assert.deepEqual(list.map((x) => x.type), ['text', 'block', 'text']);
  assert.equal(list[1].tex, '\\int_0^1 x^2 \\,dx = \\frac{1}{3}');
  assert.equal(list[1].raw, '$$\\int_0^1 x^2 \\,dx = \\frac{1}{3}$$');
  assert.equal(raw(block), block);

  const multi = '前 $a+b$ 中\n$$\n\\sum_{i=1}^n i\n$$\n后 $c$';
  assert.deepEqual(types(multi), ['text', 'inline', 'text', 'block', 'text', 'inline']);
  assert.equal(segments(multi)[3].tex, '\n\\sum_{i=1}^n i\n');
  assert.equal(raw(multi), multi);

  // 跨行不是行内公式的边界：单 $ 不跨行配对，避免吞掉后面整段文字。
  assert.deepEqual(types('$a\nb$'), ['text']);
  assert.equal(raw('$a\nb$'), '$a\nb$');
});

test('公式内容判定：常见 TeX / 运算式可渲染，散文式与纯中文不误判', () => {
  const math = [
    '$x$',
    '$x y$',
    '$a b c$',
    '$2x+1$',
    '$f(x) = y$',
    '$P(A|B)$',
    '$\\alpha \\cup \\beta$',
    '$\\frac{1}{2}$',
    '$\\text{当 } x>0$',
    '$ x $',
    '$ x + y $',
  ];
  for (const s of math) {
    assert.deepEqual(types(s), ['inline'], s);
    assert.equal(raw(s), s);
  }
  const prose = [
    '$plain words$',
    '$5 到 $ 10',
    '$价格 x$',
    '$ 5 和 $ 10',
  ];
  for (const s of prose) {
    assert.ok(!types(s).includes('inline'), s);
    assert.equal(raw(s), s);
  }
});

test('普通货币符号不误判为公式：单个、成对、区间、千分位与带单位金额', () => {
  const cases = [
    '价格 $5',
    '价格 $5 和 $10',
    '共 $1,200.50 元',
    '$5-$10',
    '$5 - $10',
    '$5 到 $ 10',
    '($5) 与 ($10)',
    '$5$',
    '$1,200.50$',
    '成本 $100，收益 $150。',
    'US$ 5 与 $ 10',
  ];
  for (const s of cases) {
    assert.ok(!types(s).some((t) => t === 'inline' || t === 'block'), s + ' 不应识别为公式');
    assert.equal(raw(s), s, s + ' 原文往返');
  }
  // 货币符号与真正公式可共存
  const mixed = '成本 $5 和 $10，公式为 $x^2$ 与 $y$。';
  assert.deepEqual(types(mixed), ['text', 'inline', 'text', 'inline', 'text']);
  assert.equal(segments(mixed)[1].raw, '$x^2$');
  assert.equal(segments(mixed)[3].raw, '$y$');
  assert.equal(raw(mixed), mixed);
});

test('未闭合定界符按字面保留，后续成对公式仍可识别', () => {
  const cases = [
    '$x+1',
    '$$x^2',
    '$$',
    '$$$$',
    '$a$ 后面未闭合 $b+1',
    '$$a$$ 与未闭合 $$b',
    '价格为 $5 且未闭合',
  ];
  for (const s of cases) {
    assert.equal(raw(s), s);
  }
  assert.deepEqual(types('$x+1'), ['text']);
  assert.deepEqual(types('$$x^2'), ['text']);
  assert.deepEqual(types('$$'), ['text']);
  assert.deepEqual(types('$$$$'), ['text']);
  const after = segments('$a$ 后面未闭合 $b+1');
  assert.deepEqual(after.map((x) => x.type), ['inline', 'text']);
  assert.equal(after[0].raw, '$a$');
  assert.equal(after[1].text, ' 后面未闭合 $b+1');
  const blockThen = segments('$$a$$ 与未闭合 $$b');
  assert.deepEqual(blockThen.map((x) => x.type), ['block', 'text']);
  assert.equal(blockThen[1].text, ' 与未闭合 $$b');
});

test('金额或未闭合表达式不占用后续完整公式的起始定界符', () => {
  for (const prefix of ['费用 $5 + ', '费用 $5+', '未闭合 $x+1 ... ', '未闭合 $x+1  ']) {
    for (const [type, formula] of [['inline','$x$'],['block','$$x=1$$']]) {
      const input = prefix + formula;
      const list = segments(input);
      assert.deepEqual(types(input), ['text', type], input);
      assert.equal(list[0].text, prefix);
      assert.equal(list[1].raw, formula);
      assert.equal(raw(input), input);
    }
  }
  assert.deepEqual(types('$a$$b$'), ['inline','inline']);
  assert.deepEqual(types('$a$$$b$$'), ['inline','block']);
  assert.deepEqual(types('$ x $之后还有 $y$'), ['inline','text','inline']);
  assert.deepEqual(types('$x $。'), ['inline','text']);
  assert.deepEqual(types('前 $x $，再看 $y$'), ['text','inline','text','inline']);
});

test('转义美元与混合场景：\$ 保持普通文本，$\\$5$ 仍可交给公式渲染', () => {
  const esc = '价格 \\$5 和 \\$10';
  assert.deepEqual(types(esc), ['text']);
  assert.equal(raw(esc), esc);
  const formula = '$\\$5$';
  assert.deepEqual(segments(formula), [{ type: 'inline', tex: '\\$5', raw: formula }]);
  assert.equal(raw(formula), formula);
});

test('片段不丢字：任意混合输入按片段拼回与原文完全一致', () => {
  const s = [
    '第一行：$a_1 + a_2$ 结论',
    '价格 $5 和 $10，不渲染',
    '$$',
    '\\frac{x}{y}',
    '$$',
    '未闭合 $z^2',
    '无效候选 $\\frac{1}{$ 也要保留原文',
    '转义 \\$ 与末尾 $',
  ].join('\n');
  const segs = segments(s);
  assert.equal(segs.map((x) => (x.type === 'text' ? x.text : x.raw)).join(''), s);
  assert.ok(segs.some((x) => x.type === 'block'));
  assert.ok(segs.some((x) => x.type === 'inline'));
  for (const seg of segs) {
    if (seg.type === 'text') assert.ok(seg.text.length > 0);
    else assert.ok(seg.raw.length > seg.tex.length && seg.raw.startsWith('$'));
  }
});

test('安全与接线契约：笔记区用共享预览，新增区块不把笔记拼进 HTML，样式限定命名空间', () => {
  const previewStart = renderSrc.indexOf('// ---------------- 笔记公式预览（共享） ----------------');
  const previewEnd = renderSrc.indexOf('// KaTeX 加载完成后', previewStart);
  assert.ok(previewStart >= 0 && previewEnd > previewStart, '缺少共享笔记预览实现区');
  const previewCode = renderSrc.slice(previewStart, previewEnd);
  // 不允许把用户笔记直接拼接成 HTML；公式只经本地 KaTeX 的 DOM API 渲染。
  assert.equal(/\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\.write/.test(previewCode), false,
    '笔记预览不得使用 HTML 字符串拼接');
  assert.match(previewCode, /katex\.render\(/);
  assert.match(previewCode, /throwOnError:\s*true/);
  assert.match(previewCode, /trust:\s*false/);

  for (const file of ['src/browse.mjs', 'src/quiz.mjs', 'src/trace.mjs', 'src/wrong.mjs', 'src/bank.mjs']) {
    assert.match(read(file), /notePreviewElement\(/, file + ' 的笔记区必须接入共享预览');
  }
  // 追溯切换写入对象/返回时同步重绘预览
  assert.match(read('src/trace.mjs'), /notePreviewRefresh\(preview\)/);

  const css = read('style.css');
  const marker = '/* 数学笔记预览：共享只读预览，仅作用于 .athena-note-preview 命名空间。 */';
  const at = css.indexOf(marker);
  assert.ok(at >= 0, 'style.css 末尾缺少笔记预览命名空间区块');
  const blockCss = css.slice(at);
  const selectors = [];
  for (const line of blockCss.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('/*') || trimmed === '}' || trimmed.startsWith('@')) continue;
    if (trimmed.includes('{')) selectors.push(trimmed.slice(0, trimmed.indexOf('{')).trim());
  }
  assert.ok(selectors.length >= 5);
  for (const sel of selectors) {
    for (const part of sel.split(',')) {
      assert.ok(part.trim().startsWith('.athena-note-preview'), '样式必须限定在 .athena-note-preview 命名空间：' + sel);
    }
  }
});
