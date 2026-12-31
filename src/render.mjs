  function renderTex(el, str) {
    el.setAttribute('data-tex', str);
    el.innerHTML = '';
    const parts = String(str).split('~~~'); // 奇数段 = 代码块（~~~围栏），原样进 <pre>；偶数段走散文管线
    parts.forEach(function (part, idx) {
      if (idx % 2 === 1) {
        const pre = document.createElement('pre');
        pre.className = 'codeblock';
        const code = document.createElement('code');
        let body = part.replace(/^\r?\n/, '').replace(/\r?\n$/, '');
        body = body.replace(/^[A-Za-z0-9+#-]*\r?\n/, ''); // 剥离首行语言标注（~~~python 的 python）
        code.textContent = body;
        pre.appendChild(code);
        el.appendChild(pre);
        return;
      }
      if (!part) return;
      const isAnswer = !!(el.classList && (el.classList.contains('back') || el.classList.contains('answer-body') || el.classList.contains('browse-a') || el.classList.contains('net-card-back') || el.classList.contains('map-back')));
      if (el.classList && (el.classList.contains('bank-answer') || el.classList.contains('bank-alt-answer'))) {
        renderBankAnswer(el, part);
      } else {
        renderProse(el, isAnswer ? normalizeAnswerText(part) : part);
      }
    });
    fitAnswerLabels(el);
  }
  function renderBankAnswer(host, text) {
    splitBankAnswer(text).forEach(function (block) {
      const row = document.createElement('div');
      row.className = block.label ? 'bank-answer-part' : 'bank-answer-intro';
      if (block.label) {
        const label = document.createElement('span');
        label.className = 'bank-answer-part-label';
        label.textContent = block.label;
        row.appendChild(label);
      }
      const body = document.createElement('div');
      body.className = 'bank-answer-part-body';
      if (typeof window.katex !== 'undefined' && window.katex.render) renderInto(body, block.content);
      else body.textContent = plainFallback(block.content);
      row.appendChild(body);
      host.appendChild(row);
    });
  }
  // 二级标签列宽对齐：同一次渲染内所有「标签 + 正文」共用最宽标签的列宽。
  // 元素可能还没挂到文档（宽度为 0），所以下一帧再量一次。
  function fitAnswerLabels(host) {
    if (!host || !host.querySelectorAll) return;
    const rows = host.querySelectorAll('.ans-label-row');
    if (!rows.length) return;
    const apply = function () {
      let w = 0;
      rows.forEach(function (r) {
        const t = r.querySelector('.ans-label-text');
        if (t) w = Math.max(w, t.getBoundingClientRect().width);
      });
      if (w > 0) host.style.setProperty('--ans-label-w', Math.ceil(w + 1) + 'px');
    };
    apply();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply);
  }
  // 散文段渲染：KaTeX + 分段可视化（①分点 / 结构标签 / 空行段落）
  // 顶格：① 后面跟分条 → 这段是综述；② 整段只有一句话 → 首行缩进没有分段意义。
  // 两种情况都按二级标签的起点书写（text-indent: 0），否则会读成「另起一段的正文」。
  function ansWantFlush(b, next) {
    if (!b || b.type === 'label') return false;
    const raw = String(b.content || '')
      .replace(/\$\$[\s\S]*?\$\$/g, ' ')
      .replace(/\$[^$]*\$/g, ' ')
      .trim();
    if (!raw) return false;
    if (next && next.type === 'point') return true;
    return (raw.match(/[。！？]/g) || []).length <= 1;
  }

  function makeAnsBlock(b, next) {
    const d = document.createElement('div');
    if (b.type === 'point') {
      d.className = 'ans-point';
    } else if (b.type === 'label') {
      // T222/T223：结构标签并入普通段落，只以加粗前缀区分；标签与正文两列对齐，
      // 正文折行回到正文首字而不是最左边。标签名一律以 b.label 为准，
      // 兼容「**主题**：」「**主题：**」「主题：」三种写法。
      d.className = 'ans-para ans-label-row';
      const name = String(b.label || '').replace(/\*\*/g, '').trim();
      if (name) d.setAttribute('data-label', name);
      let rest = String(b.content || '');
      if (name) {
        const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('^\\*\\*' + esc + '\\s*[：:]\\*\\*|^\\*\\*' + esc + '\\*\\*\\s*[：:]|^' + esc + '\\s*[：:]');
        const mm = re.exec(rest);
        if (mm) rest = rest.slice(mm[0].length);
      }
      rest = rest.replace(/^\s+/, '');
      const strong = document.createElement('strong');
      strong.className = 'ans-label-text';
      // 主题名里可能带公式（样本空间 $\Omega$），走富文本渲染，不能直接 textContent
      if (name) renderInto(strong, name);
      strong.appendChild(document.createTextNode('：'));
      d.appendChild(strong);
      if (rest) {
        const body = document.createElement('div');
        body.className = 'ans-label-body';
        d.appendChild(body);
        // 标签后紧跟块公式：公式仍落在正文列内（与其它标签的正文同一起点），
        // 公式后的说明另起一段。旧实现把整块塞进 ans-label-stack，会被 2em 首行缩进顶偏。
        if (/^\$\$/.test(rest)) {
          const close = rest.indexOf('$$', 2);
          if (close > 0) {
            d.className = 'ans-para ans-label-row ans-label-block';
            renderInto(body, rest.slice(0, close + 2));
            const tailText = rest.slice(close + 2).trim();
            if (tailText) {
              const tail = document.createElement('div');
              tail.className = 'ans-label-tail';
              renderInto(tail, tailText);
              body.appendChild(tail);
            }
            return d;
          }
        }
        renderInto(body, rest);
      }
      return d;
    } else {
      d.className = 'ans-para';
      // 无序列表行（- / • 开头）单独给悬挂缩进，避免折行后与圆点对齐错位
      if (/^[ \t]*[-•·]\s/m.test(b.content)) d.className += ' ans-list';
      if (ansWantFlush(b, next)) d.className += ' ans-flush';
    }
    renderInto(d, b.content);
    return d;
  }
  function renderProse(el, str) {
    if (typeof window.katex !== 'undefined' && window.katex.render) {
      const blocks = splitAnswerBlocks(String(str));
      if (blocks.length > 1) {
        blocks.forEach(function (b, bi) { el.appendChild(makeAnsBlock(b, blocks[bi + 1])); });
      } else if (blocks.length === 1 && blocks[0].type === 'label') {
        // 单标签块（如 ~~~ 隔开的 **规则**：/ **活用限制**：）也保留视觉块
        el.appendChild(makeAnsBlock(blocks[0]));
      } else {
        renderInto(el, String(str));
      }
    } else {
      el.textContent = plainFallback(String(str));
    }
  }
  // KaTeX 不可用时的兜底：剥 $ 并把常见命令换成可读字符，避免 "\to" 之类裸 TeX 满屏
  const FALLBACK_MAP = { to: '→', rightarrow: '→', longrightarrow: '⟶', Rightarrow: '⇒', leftrightarrow: '↔', Leftrightarrow: '⇔', leftarrow: '←', infty: '∞', pi: 'π', alpha: 'α', beta: 'β', lambda: 'λ', mu: 'μ', sigma: 'σ', Omega: 'Ω', Delta: 'Δ', times: '×', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', in: '∈', subset: '⊂', cup: '∪', cap: '∩', varnothing: '∅', emptyset: '∅', sum: 'Σ', int: '∫', sqrt: '√' };
  function plainFallback(str) {
    let s = str.replace(/\$/g, '');
    // 无参数命令
    s = s.replace(/\\([a-zA-Z]+)/g, function (m, name) {
      return FALLBACK_MAP[name] != null ? FALLBACK_MAP[name] : m;
    });
    // \textbf{x}/\underline{x}/\text{x} 等保留内容去掉命令头
    s = s.replace(/\\(textbf|underline|textit|textrm|textsf|mathbf|mathrm|text)\{([^{}]*)\}/g, '$2');
    // \frac{A}{B} → A/B、\sqrt{X} → √X（一层括号）
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2');
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
    s = s.replace(/\\\\/g, '；');
    return s;
  }
  // 找到从 open 位置起、与第 0 层 `{` 配对的 `}`（支持嵌套花括号，如 $\chi^{2}$ 里的 {2}）；找不到返回 -1
  function matchBrace(str, open) {
    let depth = 0;
    for (let j = open; j < str.length; j++) {
      const c = str[j];
      if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) return j; }
    }
    return -1;
  }
  // 返回从 from 起下一个特殊字符（$、\、*）的下标；无则 -1
  function nextSpecial(str, from) {
    for (let j = from; j < str.length; j++) {
      const c = str[j];
      if (c === '$' || c === '\\' || c === '*' || c === '=' || c === '_') return j;
    }
    return -1;
  }
  // 句中的 $$…$$：同一行前后都有正文时按行内公式渲染，
  // 避免在一句话中间插入带底色的整块公式把句子割裂。
  // 只有独占一行（或「定义：$$…$$」这种引导语结尾）才算块级公式。
  function ansBlockMathAt(str, start, end) {
    const lineStart = str.lastIndexOf('\n', start - 1) + 1;
    const before = str.slice(lineStart, start).trim();
    const after = str.slice(end + 2);
    const nl = after.indexOf('\n');
    const tail = (nl < 0 ? after : after.slice(0, nl)).trim();
    if (tail) return false;
    if (!before) return true;
    return /[：:]$/.test(before);
  }

  // 把字符串渲染进 el：字符级扫描器（非单条正则）——
  //   $$..$$/$..$ 走 KaTeX；\textbf/\underline/\textit/\textrm/\textsf/\mathbf/\mathrm/\text{...}
  //   与 markdown **...** 转 HTML（应用字体）；\cmd{...} 用括号配对读取，内部可再含 $..$ 数学与嵌套花括号（递归）。
  //   这样 \textbf{方差用 $\chi^{2}$} 或 \underline{$\chi^{2}$ 拟合} 也能整体匹配，不再被 {2} 截断。
  function renderInto(el, str) {
    let i = 0;
    const n = str.length;
    while (i < n) {
      const ch = str[i];
      // 1) 行间公式 $$...$$
      if (ch === '$' && str[i + 1] === '$') {
        const end = str.indexOf('$$', i + 2);
        // T190 第 2 条：落单的定界符按字面输出并继续扫描。
        // 旧实现「把剩余整段当纯文本 break」，会让这之后完好的公式一起变成裸 LaTeX。
        if (end === -1) { el.appendChild(document.createTextNode('$')); i++; continue; }
        const body = str.slice(i + 2, end);
        const block = ansBlockMathAt(str, i, end);
        const box = document.createElement(block ? 'div' : 'span');
        box.className = block ? 'kx-block' : 'kx-inline';
        try { window.katex.render(body, box, { displayMode: block, throwOnError: false }); }
        catch (e) { box.textContent = body; }
        i = end + 2;
        // 块公式后面紧跟的「其中… / 式中…」是公式自身的附注，不是新知识点：
        // 收进同一个灰底框、字号缩小，与正文分开。以前它另起一段，读者会当成新内容。
        if (block) {
          const tail = str.slice(i);
          const m = /^[ \t]*\n?[ \t]*(其中|式中|此处|这里|上式|该式|此式|注[：:]|（其中|\(其中)/.exec(tail);
          if (m) {
            const from = i + m[0].length;
            let j = from;
            while (j < n) {
              if (str[j] === '$' && str[j + 1] === '$') break;   // 下一块公式
              if (str[j] === '\n' && str[j + 1] === '\n') break; // 空行 = 新段落
              j++;
            }
            const noteText = str.slice(from, j).trim();
            if (noteText) {
              const note = document.createElement('div');
              note.className = 'kx-note';
              renderInto(note, noteText);
              box.appendChild(note);
              i = j;
            }
          }
        }
        el.appendChild(box);
        continue;
      }
      // 2) 行内公式 $...$
      if (ch === '$') {
        const end = str.indexOf('$', i + 1);
        // 同上：单个落单的 $ 只吞掉自己，后面成对公式照常交给 KaTeX。
        if (end === -1) { el.appendChild(document.createTextNode('$')); i++; continue; }
        const body = str.slice(i + 1, end);
        const sp = document.createElement('span');
        sp.className = 'kx-inline';
        try { window.katex.render(body, sp, { displayMode: false, throwOnError: false }); }
        catch (e) { sp.textContent = body; }
        el.appendChild(sp);
        i = end + 1;
        continue;
      }
      // 3) markdown 加粗 **...**
      if (ch === '*' && str[i + 1] === '*') {
        const end = str.indexOf('**', i + 2);
        // 未闭合的加粗标记同理，不能把后面整段 LaTeX 一起降级成纯文本。
        if (end === -1) { el.appendChild(document.createTextNode('*')); i++; continue; }
        const b = document.createElement('b');
        renderInto(b, str.slice(i + 2, end));
        el.appendChild(b);
        i = end + 2;
        continue;
      }
      // 3b) 高亮 ==...==（Linear 式标记笔：底色不抢文字）
      if (ch === '=' && str[i + 1] === '=') {
        const end = str.indexOf('==', i + 2);
        if (end === -1) { el.appendChild(document.createTextNode('=')); i++; continue; }
        const mk = document.createElement('mark');
        mk.className = 'hl';
        renderInto(mk, str.slice(i + 2, end));
        el.appendChild(mk);
        i = end + 2;
        continue;
      }
      // 3c) 下划线 __...__
      if (ch === '_' && str[i + 1] === '_') {
        const end = str.indexOf('__', i + 2);
        if (end === -1) { el.appendChild(document.createTextNode('_')); i++; continue; }
        const u = document.createElement('u');
        renderInto(u, str.slice(i + 2, end));
        el.appendChild(u);
        i = end + 2;
        continue;
      }
      // 3d) 斜体 *...*（单个星号；** 已在上面按加粗处理）
      if (ch === '*' && str[i + 1] !== '*') {
        const end = str.indexOf('*', i + 1);
        if (end === -1) { el.appendChild(document.createTextNode('*')); i++; continue; }
        const it = document.createElement('i');
        renderInto(it, str.slice(i + 1, end));
        el.appendChild(it);
        i = end + 1;
        continue;
      }
      // 4) 文本模式命令 \cmd{...}（括号配对，支持嵌套）
      if (ch === '\\') {
        const cm = /^\\(textbf|underline|textit|textrm|textsf|mathbf|mathrm|text)\{/.exec(str.slice(i));
        if (cm) {
          const tag = cm[1];
          const openBrace = i + cm[0].length - 1;
          const closeBrace = matchBrace(str, openBrace);
          if (closeBrace === -1) { el.appendChild(document.createTextNode(str.slice(i))); break; }
          const inner = str.slice(openBrace + 1, closeBrace);
          if (tag === 'textbf' || tag === 'mathbf') {
            const b = document.createElement('b'); renderInto(b, inner); el.appendChild(b);
          } else if (tag === 'underline') {
            const u = document.createElement('u'); renderInto(u, inner); el.appendChild(u);
          } else if (tag === 'textit') {
            const it = document.createElement('i'); renderInto(it, inner); el.appendChild(it);
          } else {
            // textrm/textsf/mathrm/text → 应用字体，无额外标签
            renderInto(el, inner);
          }
          i = closeBrace + 1;
          continue;
        }
        // 无法识别的 \xxx：按字面保留（不吞掉，避免破坏后续内容）
        el.appendChild(document.createTextNode(ch));
        i++;
        continue;
      }
      // 5) 普通文本：前进到下一个特殊字符
      const nx = nextSpecial(str, i);
      if (nx === -1) { el.appendChild(document.createTextNode(str.slice(i))); break; }
      if (nx === i) { // 当前字符本身是无法处理的特殊字符（如孤立的 *）：按字面输出并前进，避免死循环
        el.appendChild(document.createTextNode(ch));
        i++;
        continue;
      }
      el.appendChild(document.createTextNode(str.slice(i, nx)));
      i = nx;
    }
  }

  // ---------------- 笔记公式预览（共享） ----------------
  // 纯解析器：把笔记原文切成「文本 / 行内公式 / 块公式」片段，所有片段的 raw/text
  // 按序拼回必须与输入完全一致（预览不改写原文）。只识别 $...$ 与 $$...$$；
  // 普通货币符号、未闭合定界符和无效公式（KaTeX 解析失败）都按原文保留。
  // ===== BEGIN TESTABLE note preview =====
  function notePreviewEscaped(str, pos) {
    let n = 0;
    for (let j = pos - 1; j >= 0 && str[j] === '\\'; j--) n++;
    return n % 2 === 1;
  }
  function notePreviewInlineOk(str, open, close) {
    const raw = str.slice(open + 1, close);
    const trimmed = raw.trim();
    if (!trimmed) return false;
    const after = str.charAt(close + 1);
    // 前段未闭合或为金额时，优先保留空白后开始的完整公式。
    // 两个紧贴的行内公式（$a$$b$）仍各自配对。
    const amountPrefix = /^\d[\d,]*(?:\.\d+)?\s*[-+*/=]$/.test(trimmed);
    const looseEnd = /\s$/.test(raw) && !/^\s/.test(raw);
    // 三个连续定界符可由行内公式结束与块公式开始组成。
    if ((amountPrefix || looseEnd) && after === '$' && str[close + 2] !== '$') return false;
    if ((amountPrefix || looseEnd) && /[a-zA-Z\\({\[]/.test(after)) {
      let end = close + 1;
      while (end < str.length && !/[\r\n]/.test(str[end])) {
        if (str[end] === '$' && !notePreviewEscaped(str, end)) return false;
        end++;
      }
    }
    // 收尾 $ 后紧跟数字：更像 "$5 和 $10" 这类货币金额，不当作公式。
    if (after >= '0' && after <= '9') return false;
    // 纯金额（如 $5$ / $1,200.50$）按普通文字处理。
    if (/^\d[\d,]*(?:\.\d+)?$/.test(trimmed)) return false;
    // 含中文且没有 TeX 命令：多为说明文字或金额单位，不当作公式。
    if (/[\u3400-\u9fff]/.test(trimmed) && !/\\[a-zA-Z]/.test(trimmed)) return false;
    const strong = /\\[a-zA-Z]+/.test(trimmed) || /[=+\-*/^_{}()\[\]<>|]/.test(trimmed);
    // 空格分隔的单字母变量可表示乘积，普通英文短语仍作文本。
    if (/\s/.test(trimmed)) return strong || /^[a-zA-Z](?:\s+[a-zA-Z])+$/.test(trimmed);
    return true;
  }
  function notePreviewSegments(value) {
    const str = String(value == null ? '' : value);
    const out = [];
    let buf = '';
    function flush() {
      if (buf) { out.push({ type: 'text', text: buf }); buf = ''; }
    }
    let i = 0;
    while (i < str.length) {
      if (str[i] !== '$' || notePreviewEscaped(str, i)) {
        buf += str[i];
        i++;
        continue;
      }
      if (str[i + 1] === '$') {
        let end = -1;
        for (let j = i + 2; j < str.length - 1; j++) {
          if (str[j] === '$' && str[j + 1] === '$' && !notePreviewEscaped(str, j)) { end = j; break; }
        }
        if (end > i + 2 && str.slice(i + 2, end).trim()) {
          flush();
          out.push({ type: 'block', tex: str.slice(i + 2, end), raw: str.slice(i, end + 2) });
          i = end + 2;
          continue;
        }
        buf += '$$';
        i += 2;
        continue;
      }
      let j = i + 1;
      while (j < str.length) {
        const c = str[j];
        if (c === '\n' || c === '\r') { j = -1; break; }
        if (c === '$' && !notePreviewEscaped(str, j)) break;
        j++;
      }
      if (j > i && j < str.length && str[j] === '$' && notePreviewInlineOk(str, i, j)) {
        flush();
        out.push({ type: 'inline', tex: str.slice(i + 1, j), raw: str.slice(i, j + 1) });
        i = j + 1;
        continue;
      }
      buf += '$';
      i++;
    }
    flush();
    return out;
  }
  // ===== END TESTABLE note preview =====

  function notePreviewMath(box, seg, display) {
    const katex = (typeof window !== 'undefined' && window.katex && typeof window.katex.render === 'function')
      ? window.katex : null;
    if (!katex) {
      // KaTeX 尚未就绪或不可用：保留原文，可读可改；就绪后 upgradeAllMath 会原地重绘。
      box.textContent = seg.raw;
      box.classList.add('athena-note-preview-raw');
      return;
    }
    try {
      // 只把公式源码交给本地 KaTeX，用 throwOnError 捕获无效公式；不把笔记拼进 HTML。
      katex.render(seg.tex, box, { displayMode: display, throwOnError: true, strict: 'ignore', trust: false });
      box.classList.add('athena-note-preview-math');
    } catch (e) {
      box.replaceChildren();
      box.textContent = seg.raw;
      box.classList.add('athena-note-preview-raw');
    }
  }
  function renderNotePreviewBody(host, value) {
    if (!host) return;
    host.replaceChildren();
    const segs = notePreviewSegments(value);
    for (let idx = 0; idx < segs.length; idx++) {
      const seg = segs[idx];
      if (seg.type === 'text') {
        let text = seg.text;
        // 块公式本身已独占一行：去掉紧邻的一条换行，避免预览里多出空行（不改原文）。
        const prev = segs[idx - 1], next = segs[idx + 1];
        if (prev && prev.type === 'block') {
          if (text.slice(0, 2) === '\r\n') text = text.slice(2);
          else if (text.charAt(0) === '\n') text = text.slice(1);
        }
        if (next && next.type === 'block') {
          if (text.slice(-2) === '\r\n') text = text.slice(0, -2);
          else if (text.charAt(text.length - 1) === '\n') text = text.slice(0, -1);
        }
        if (text) host.appendChild(document.createTextNode(text));
        continue;
      }
      if (seg.type === 'block') {
        const block = document.createElement('div');
        block.className = 'athena-note-preview-block';
        notePreviewMath(block, seg, true);
        host.appendChild(block);
      } else {
        const inline = document.createElement('span');
        inline.className = 'athena-note-preview-inline';
        notePreviewMath(inline, seg, false);
        host.appendChild(inline);
      }
    }
  }
  // 可收起的只读预览：保留原 textarea、光标与既有自动保存；自身不派发 input、不写存储。
  function notePreviewElement(input) {
    const details = document.createElement('details');
    details.className = 'athena-note-preview';
    const summary = document.createElement('summary');
    summary.className = 'athena-note-preview-toggle';
    summary.textContent = '预览笔记（支持 $…$ 与 $$…$$ 公式）';
    const body = document.createElement('div');
    body.className = 'athena-note-preview-body';
    details.appendChild(summary);
    details.appendChild(body);
    const render = function () {
      renderNotePreviewBody(body, input ? input.value : '');
    };
    details._notePreviewRender = render;
    details.addEventListener('toggle', function () { if (details.open) render(); });
    if (input) {
      input.addEventListener('input', function () { if (details.open) render(); });
    }
    return details;
  }
  function notePreviewRefresh(details) {
    if (details && details.open && typeof details._notePreviewRender === 'function') {
      details._notePreviewRender();
    }
  }

  // KaTeX 加载完成后，原地把已渲染的纯文本升级为公式（不打断当前学习状态）
  function upgradeAllMath() {
    document.querySelectorAll('[data-tex]').forEach(function (n) {
      renderTex(n, n.getAttribute('data-tex'));
    });
    document.querySelectorAll('.athena-note-preview').forEach(function (n) {
      if (n.open && typeof n._notePreviewRender === 'function') n._notePreviewRender();
    });
  }

  // ---------------- 数据持久化 ----------------
