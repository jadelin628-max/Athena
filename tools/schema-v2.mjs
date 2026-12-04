#!/usr/bin/env node
/*
 * tools/schema-v2.mjs —— 卡片正文的纯文本 / 公式卫生工具（零依赖纯函数）
 *
 * 用途：提供通用文本切分与 LaTeX 定界符处理，供校验脚本、离线诊断与单测复用；
 * 运行时 src/question.mjs 内有同口径的内联实现，app.js 是构建产物。
 *
 * 导出：balanceTex / safeCut / bareTex / splitOutsideMath / sentences / exampleCue
 */

const str = (v) => String(v == null ? '' : v);

/**
 * 语料按字数硬切时可能正好切在 $...$ / $$...$$ 中间，留下落单的 $。
 * 保守截断：丢掉最后那半截不完整公式，保证剩下的定界符全部成对。
 */
export function balanceTex(text) {
  const s = str(text);
  let i = 0;
  while (i < s.length) {
    if (s[i] !== '$') { i++; continue; }
    if (s[i + 1] === '$') {
      const end = s.indexOf('$$', i + 2);
      if (end < 0) return s.slice(0, i);
      i = end + 2;
      continue;
    }
    const end = s.indexOf('$', i + 1);
    if (end < 0) return s.slice(0, i);
    i = end + 1;
  }
  return s;
}

/** 按字数切一段语料，但不切断公式；尾部残留的半截标点一并去掉。 */
export function safeCut(text, limit) {
  const s = balanceTex(str(text).slice(0, limit)).trim();
  return s.replace(/[，,、；;：:＝=+\-\s]+$/, '').trim();
}

/**
 * 片段里是否含「没有 $ 定界符的裸 LaTeX 命令」。
 * 这类片段是切句切进公式内部留下的半截（如 `\theta)`、`\ln L\theta`），
 * 渲染器只能把 `\theta` 当普通文字输出，界面上就是没渲染的公式源码。
 */
export function bareTex(text) {
  const s = str(text);
  let i = 0;
  while (i < s.length) {
    if (s[i] === '$') {
      const dbl = s[i + 1] === '$';
      const close = dbl ? s.indexOf('$$', i + 2) : s.indexOf('$', i + 1);
      if (close < 0) return true;
      i = close + (dbl ? 2 : 1);
      continue;
    }
    if (s[i] === '\\') {
      const rest = s.slice(i);
      const cm = /^\\(textbf|underline|textit|textrm|textsf|mathbf|mathrm|text)\{/.exec(rest);
      if (cm) { i += cm[0].length; continue; }
      if (/^\\[A-Za-z]+/.test(rest)) return true;
    }
    i++;
  }
  return false;
}

/**
 * 只在数学段**之外**按标点切句。
 * 公式内部同样可能有分号（`$\ell_c(\theta)=\ln f(Y,Z;\theta)$`、`\begin{cases}a;&b`），
 * 切在公式中间会产出裸 LaTeX 片段；这里把 $...$ / $$...$$ 当不可切分的原子。
 */
export function splitOutsideMath(text) {
  const s = str(text);
  const out = [];
  let buf = '', i = 0;
  while (i < s.length) {
    if (s[i] === '$') {
      const dbl = s[i + 1] === '$';
      const close = dbl ? s.indexOf('$$', i + 2) : s.indexOf('$', i + 1);
      if (close < 0) { buf += s.slice(i); break; }
      const end = close + (dbl ? 2 : 1);
      buf += s.slice(i, end);
      i = end;
      continue;
    }
    const ch = s[i];
    if (ch === '。' || ch === '；' || ch === ';' || ch === '\n') {
      out.push(buf); buf = ''; i++; continue;
    }
    buf += ch;
    i++;
  }
  out.push(buf);
  return out;
}

/**
 * 逐行切句：加粗 / 文本命令内部常有分号，整行保护，不切；代码块整块跳过。
 * 与 src/question.mjs 的运行时解析同口径，避免切句结果与界面显示两套结果。
 */
export function sentences(text) {
  const out = [];
  let inCode = false;
  for (const raw of str(text).split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^~~~/.test(line)) { inCode = !inCode; continue; }
    if (inCode) continue;
    const fragile = /\*\*|\\(?:textbf|underline|textit|textrm|textsf|mathbf|mathrm|text)\{/.test(line);
    const pieces = fragile ? [line] : splitOutsideMath(line);
    for (const p of pieces) {
      const t = p.trim();
      if (t.length >= 6 && t.length <= 200) out.push(t);
    }
  }
  return out;
}

/**
 * 真题情境要能直接当「应用判断」的题面：优先保留完整题面，过长时按完整句退让，
 * 绝不切在公式中间或半句话上。旧版按 90 字硬切会留下「……$=2$，则」这种没头
 * 没尾的片段——既读不懂，也无法拿来做真实应用情境。
 */
export function exampleCue(q, limit) {
  const lim = Number(limit) || 200;
  const full = balanceTex(str(q)).trim();
  if (full.length <= lim) return full;
  const out = [];
  let buf = '', i = 0;
  while (i < full.length) {
    if (full[i] === '$') {
      const dbl = full[i + 1] === '$';
      const close = dbl ? full.indexOf('$$', i + 2) : full.indexOf('$', i + 1);
      if (close < 0) break;
      const end = close + (dbl ? 2 : 1);
      buf += full.slice(i, end);
      i = end;
      continue;
    }
    const ch = full[i];
    buf += ch;
    i++;
    if (/[。！？；;]/.test(ch)) {
      if (i >= lim) break;
      out.push(buf);
      buf = '';
    }
  }
  const head = (out.join('').trim() || safeCut(full, lim)).trim();
  return head.replace(/[，,、；;：:＝=+\-\s]+$/, '').trim();
}
