/*
 * src/network.mjs —— 知识网络（一级模块）
 *
 * 数据：当前学科的 DATA（活动卡）+ REL（关系边），不新增任何静态表。
 * 显著度：入度（被引用次数）+ 前置后代数（这张卡支撑了多少后继）→ 半径 / 光晕 / 标签优先级。
 * 布局：2D 力导向（网格斥力，确定性种子）；3D 球面初始化 + 3D 力导向 + 透视投影。
 * 交互：拖拽平移（3D 为旋转）、滚轮缩放、悬停高亮邻居、点击跳转卡片、关系图例过滤。
 *
 * 本模块只依赖同 IIFE 作用域的 DATA / REL / CATS / currentSubjectId / jumpToCard，
 * 纯函数集中在 TESTABLE 块，供 tests/network.test.mjs 抽取求值。
 */
  // ---------------- 可视化状态 ----------------
  var netMode = '2d';              // 2d | 3d | tree | tree
  var netCat = 'all';              // 章节过滤
  var netHidden = {};              // 被图例关掉的关系类型
  var netHover = null;             // 悬停节点 id
  var netHoverEdge = null;
  var netPanelHidden = false;
  var netSelected = null;
  var netLens = null; // 当前局部视图，独立于可关闭的卡片详情
  var netFullMode = null;          // null | 'native' | 'faux'
  var netRAF = 0;
  var netCanvas = null;
  var netCtx = null;
  var netStage = null;
  var netLabelLayer = null;   // 节点名层（DOM + KaTeX，canvas 画不了公式）
  var netLabelFrame = 0;
  var netView = { zoom: 1, panX: 0, panY: 0, yaw: 0.6, pitch: -0.35, dist: 900, fov: 820 };
  var netNodes = [];
  var netEdges = [];
  var netScreen = [];
  var netLayoutKey = '';
  var netLayoutDone = false;
  var netDrag = null;
  var netAnimStart = 0;
  var netDpr = 1;
  var netSize = { w: 0, h: 0 };
  var netPalette = ['#5B8DEF', '#2FA8A0', '#E0A458', '#C86DD7', '#E06C75', '#7A8CA6', '#56A36C', '#B58B5A', '#6C7BE0', '#9AA4B2'];
  var netCatColor = {};

  function netCssVar(name, fallback) {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name);
      return (v && v.trim()) || fallback;
    } catch (e) { return fallback; }
  }
  var netThemeCache = null, netThemeAt = 0;
  function netThemeCached() {
    var now = Date.now();
    if (!netThemeCache || now - netThemeAt > 800) { netThemeCache = netTheme(); netThemeAt = now; }
    return netThemeCache;
  }
  function netTheme() {
    return {
      text: netCssVar('--text', '#1B1C1F'),
      muted: netCssVar('--text-muted', '#6B7280'),
      border: netCssVar('--border', '#E5E7EB'),
      bg: netCssVar('--bg', '#F7F8FA'),
      card: netCssVar('--bg-elevated', '#FFFFFF'),
      accent: netCssVar('--accent', '#3B82F6'),
      dark: document.documentElement.getAttribute('data-theme') === 'dark'
    };
  }
  // ===== BEGIN TESTABLE network =====
  // 画布标签去 LaTeX：画布排不了 KaTeX，这里把上下标/分式/函数名压成可读 Unicode，
  // 至少保证 $x^{n}$ → xⁿ、$\log_{a}x$ → logₐx，而不是 xn / logax 这种丢信息的结果。
  var NET_SUP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    n: 'ⁿ', i: 'ⁱ', x: 'ˣ', a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', k: 'ᵏ', m: 'ᵐ', p: 'ᵖ', t: 'ᵗ', y: 'ʸ',
    T: 'ᵀ', A: 'ᴬ', B: 'ᴮ', D: 'ᴰ', E: 'ᴱ', K: 'ᴷ', M: 'ᴹ', P: 'ᴾ', R: 'ᴿ', U: 'ᵁ', V: 'ⱽ', W: 'ᵂ',
    'α': 'ᵅ', 'β': 'ᵝ', 'γ': 'ᵞ', 'θ': 'ᶿ', 'φ': 'ᵠ'
  };
  var NET_SUB = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
    a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ'
  };
  function netScript(x, map, mark) {
    var out = '';
    for (var i = 0; i < x.length; i++) {
      var mapped = map[x.charAt(i)];
      if (mapped == null) return mark + (x.length > 1 ? '(' + x + ')' : x);
      out += mapped;
    }
    return out;
  }
  function netTexShort(t) {
    var s = String(t || '');
    s = s.replace(/\$\$/g, '').replace(/\$/g, '');
    // 文本类命令先取内容（operatorname 里的 arccot 等要留住）
    s = s.replace(/\\(?:text|mathrm|textrm|textbf|mathbf|operatorname)\{([^{}]*)\}/g, '$1');
    // 希腊字母必须先转：否则 ^{(\alpha)} 里的 \alpha 会被当成多字符上标
    var greekEarly = {
      alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
      lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ',
      chi: 'χ', psi: 'ψ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Gamma: 'Γ', Lambda: 'Λ'
    };
    s = s.replace(/\\(alpha|beta|gamma|delta|epsilon|zeta|eta|theta|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega|Delta|Sigma|Omega|Gamma|Lambda)/g,
      function (m, name) { return greekEarly[name]; });
    // lim 的下标读作括号更清楚：lim_{x→0} → lim(x→0)
    s = s.replace(/\\lim_\{([^{}]*)\}/g, 'lim($1)');
    // 分式：分子/分母多于一个字符时加括号，避免 1/x+1 歧义
    // 允许分子/分母内部再套一层花括号（如 \frac{x^{2}}{2}）
    s = s.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g, function (m, a, b) {
      var wrap = function (x) { return x.length > 1 && /[+\-\s\/]/.test(x) ? '(' + x + ')' : x; };
      return wrap(a) + '/' + wrap(b);
    });
    s = s.replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, function (m, n, x) {
      return netScript(n, NET_SUP, '^') + '√' + (x.length > 1 ? '(' + x + ')' : x);
    });
    s = s.replace(/\\sqrt\{((?:[^{}]|\{[^{}]*\})*)\}/g, function (m, x) {
      return '√' + (x.length > 1 ? '(' + x + ')' : x);
    });
    s = s.replace(/\^\{([^{}]*)\}/g, function (m, x) { return netScript(x, NET_SUP, '^'); });
    s = s.replace(/_\{([^{}]*)\}/g, function (m, x) { return netScript(x, NET_SUB, '_'); });
    s = s.replace(/\^([A-Za-z0-9+\-=])/g, function (m, x) { return netScript(x, NET_SUP, '^'); });
    s = s.replace(/_([A-Za-z0-9+\-=])/g, function (m, x) { return netScript(x, NET_SUB, '_'); });
    var words = {
      sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
      arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan', arccot: 'arccot',
      ln: 'ln', log: 'log', lg: 'lg', lim: 'lim', max: 'max', min: 'min', exp: 'exp', det: 'det',
      alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
      lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ',
      chi: 'χ', psi: 'ψ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Omega: 'Ω', Gamma: 'Γ', Lambda: 'Λ',
      infty: '∞', cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓',
      le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', sim: '~',
      to: '→', rightarrow: '→', longrightarrow: '⟶', Rightarrow: '⇒', leftarrow: '←', Leftrightarrow: '⇔',
      in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', emptyset: '∅', varnothing: '∅',
      sum: 'Σ', prod: 'Π', int: '∫', iint: '∬', iiint: '∭', oint: '∮', partial: '∂', nabla: '∇'
    };
    s = s.replace(/\\([a-zA-Z]+)/g, function (m, name) {
      if (name === 'quad' || name === 'qquad') return ' ';
      if (name === 'left' || name === 'right' || name === 'displaystyle') return '';
      if (name === 'dots' || name === 'ldots' || name === 'cdots') return '…';
      return words[name] != null ? words[name] : '';
    });
    s = s.replace(/\\[,;:!]/g, ' ');
    s = s.replace(/[{}]/g, '');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }
  function netLabelText(t) { return netTexShort(t); }
  // 悬浮窗/面板标题：有公式就交给 KaTeX，纯文本才退回 Unicode 压缩
  function netTitleEl(tag, cls, title) {
    var raw = String(title || '');
    if (/\$|\\[a-zA-Z]/.test(raw) && typeof texEl === 'function') {
      return texEl(tag, cls + ' net-title-tex', raw);
    }
    var e = el(tag, cls);
    e.textContent = netTexShort(raw);
    return e;
  }
  // 画布标签去 LaTeX：$\sin x$ 求导 → sin x 求导（只做展示，不改数据）

  function netColorForCat(cat) {
    if (!netCatColor[cat]) {
      var keys = Object.keys(CATS || {});
      var i = keys.indexOf(cat);
      netCatColor[cat] = netPalette[(i < 0 ? keys.length : i) % netPalette.length];
    }
    return netCatColor[cat];
  }

  // 可复现随机：同一 seed 的布局结果确定，便于单测比对。
  function netSeed(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 建图：只保留活动卡；去掉自环、缺失端点；对称关系去重（A→B 与 B→A 只留一条）。
  function netBuildGraph(cards, rel, tagMeta) {
    var nodes = [];
    var byId = {};
    for (var i = 0; i < (cards || []).length; i++) {
      var c = cards[i];
      if (!c || c.archived || !c.id) continue;
      var n = { id: c.id, title: c.title || c.id, cat: c.cat || '', x: 0, y: 0, z: 0 };
      nodes.push(n); byId[n.id] = n;
    }
    var edges = [], seen = {};
    var ids = Object.keys(byId);
    for (var k = 0; k < ids.length; k++) {
      var from = ids[k];
      var list = (rel && rel[from]) || [];
      for (var j = 0; j < list.length; j++) {
        var e = list[j];
        if (!e || !e.to || e.to === from || !byId[e.to]) continue;
        var tag = (tagMeta && tagMeta[e.tag]) ? e.tag : '同类';
        var meta = (tagMeta && tagMeta[tag]) || {};
        var key = meta.symmetric
          ? (from < e.to ? from + '|' + e.to : e.to + '|' + from) + '#' + tag
          : from + '>' + e.to + '#' + tag;
        if (seen[key]) continue;
        seen[key] = 1;
        edges.push({ from: from, to: e.to, tag: tag, directed: !!meta.directed, color: meta.vizColor || '#8A94A6' });
      }
    }
    return { nodes: nodes, edges: edges };
  }

  // 指标：入度 + 前置深度 + 前置后代数 → score（0..1）
  // 前置边方向固定「后继 → 前置」，故 from 依赖 to；to 是更基础的卡。
  function netMetrics(nodes, edges) {
    var byId = {}, i;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.indeg = 0; n.outdeg = 0; n.depth = 0; n.desc = 0; n.score = 0;
      byId[n.id] = n;
    }
    var preOut = {}; // from -> [to]
    for (i = 0; i < edges.length; i++) {
      var e = edges[i], a = byId[e.from], b = byId[e.to];
      if (!a || !b) continue;
      b.indeg++; a.outdeg++;
      if (e.tag === '前置') {
        if (!preOut[e.from]) preOut[e.from] = [];
        preOut[e.from].push(e.to);
      }
    }
    // 深度：沿「前置」方向的最长链（环上截断）
    var memo = {}, visiting = {};
    function depthOf(id) {
      if (memo[id] != null) return memo[id];
      if (visiting[id]) return 0;
      visiting[id] = 1;
      var best = 0, outs = preOut[id] || [];
      for (var q = 0; q < outs.length; q++) {
        var d = 1 + depthOf(outs[q]);
        if (d > best) best = d;
      }
      delete visiting[id];
      memo[id] = best;
      return best;
    }
    // 后代：反向走「前置」，统计有多少张卡最终依赖它
    var rev = {};
    Object.keys(preOut).forEach(function (from) {
      preOut[from].forEach(function (to) {
        if (!rev[to]) rev[to] = [];
        rev[to].push(from);
      });
    });
    function descOf(id) {
      var seen = {}, stack = (rev[id] || []).slice(), count = 0;
      while (stack.length) {
        var x = stack.pop();
        if (seen[x]) continue;
        seen[x] = 1; count++;
        var ups = rev[x] || [];
        for (var q = 0; q < ups.length; q++) stack.push(ups[q]);
      }
      return count;
    }
    for (i = 0; i < nodes.length; i++) {
      nodes[i].depth = depthOf(nodes[i].id);
      nodes[i].desc = descOf(nodes[i].id);
    }
    var maxI = 1, maxD = 1;
    for (i = 0; i < nodes.length; i++) {
      if (nodes[i].indeg > maxI) maxI = nodes[i].indeg;
      if (nodes[i].desc > maxD) maxD = nodes[i].desc;
    }
    var logMaxI = Math.log1p(maxI), logMaxD = Math.log1p(maxD);
    for (i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      nd.score = 0.55 * (Math.log1p(nd.indeg) / logMaxI) + 0.45 * (Math.log1p(nd.desc) / logMaxD);
    }
    return { nodes: nodes, edges: edges };
  }

  // 2D 径向布局：圆心 = 前置根，外环 = 后继；章节占扇区。
  // 比纯力导向稳定：节点多时不会挤成一团，且「前置位置」直接映射为半径。
  function netLayout2D(nodes, edges, w, h, seed) {
    var rnd = netSeed(seed || 7);
    var cx = w / 2, cy = h / 2;
    var R = Math.min(w, h) * 0.46;
    var byCat = {}, cats = [], counts = {};
    nodes.forEach(function (n) {
      if (!byCat[n.cat]) { byCat[n.cat] = []; cats.push(n.cat); counts[n.cat] = 0; }
      byCat[n.cat].push(n); counts[n.cat]++;
    });
    var maxDepth = 0;
    nodes.forEach(function (n) { if ((n.depth || 0) > maxDepth) maxDepth = n.depth || 0; });
    var gap = 0.075;
    var usable = Math.PI * 2 - gap * Math.max(0, cats.length - 1);
    var start = -Math.PI / 2;
    var total = Math.max(1, nodes.length);
    cats.forEach(function (cat) {
      var arr = byCat[cat].slice().sort(function (a, b) {
        return ((a.depth || 0) - (b.depth || 0)) || (b.score - a.score);
      });
      var span = usable * (arr.length / total);
      for (var i = 0; i < arr.length; i++) {
        var n = arr[i];
        var frac = (i + 0.5) / arr.length;
        var ang = start + span * frac + (rnd() - 0.5) * 0.02;
        var depthFrac = maxDepth > 0 ? (n.depth || 0) / maxDepth : 0.5;
        var rad = 58 + Math.pow(depthFrac, 0.7) * (R - 72) + (rnd() - 0.5) * 14;
        n.x = cx + Math.cos(ang) * rad;
        n.y = cy + Math.sin(ang) * rad;
      }
      start += span + gap;
    });
    // 碰撞松解：轻量斥力，避免同环同扇区叠字
    for (var it = 0; it < 70; it++) {
      for (var i2 = 0; i2 < nodes.length; i2++) {
        var A = nodes[i2];
        for (var j2 = i2 + 1; j2 < nodes.length; j2++) {
          var B = nodes[j2];
          var dx = A.x - B.x, dy = A.y - B.y;
          var d2 = dx * dx + dy * dy;
          var minD = 22;
          if (d2 >= minD * minD || d2 < 0.0001) continue;
          var d = Math.sqrt(d2);
          var push = (minD - d) * 0.42;
          var ux = dx / d, uy = dy / d;
          A.x += ux * push; A.y += uy * push;
          B.x -= ux * push; B.y -= uy * push;
        }
      }
    }
    // 收进画布：这里原来是对每个点逐轴 clamp，越界的节点会被压到同一条边上，
    // 移动端窄屏时右侧 / 底边于是密密麻麻叠成一排（斥力把它们推出去，clamp 又全按回边界）。
    // 改为整体等比缩放 + 居中：保持相对结构，边缘不再堆叠。
    var pad = 28;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(function (n) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });
    var availW = Math.max(1, w - pad * 2), availH = Math.max(1, h - pad * 2);
    var bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
    var k = Math.min(1, availW / bw, availH / bh);
    if (k < 1) {
      var mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
      nodes.forEach(function (n) {
        n.x = w / 2 + (n.x - mx) * k;
        n.y = h / 2 + (n.y - my) * k;
      });
    }
    // 兜底：缩放后理论不会越界，仍越界的单个点只脱出极小距离，轻推即可
    nodes.forEach(function (n) {
      if (n.x < pad) n.x = pad;
      if (n.x > w - pad) n.x = w - pad;
      if (n.y < pad) n.y = pad;
      if (n.y > h - pad) n.y = h - pad;
    });
    return nodes;
  }

  // 树状布局：根部（无前置的卡）在最上，按前置链逐层向下。
  // 采用 tidy-tree：每个节点只认一个「主父」（前置边优先），按子树叶子数分配横向区间，
  // 同层兄弟不会互相压；节点多时内容宽超过画布，交给缩放/平移查看。
  function netLayoutTree(nodes, edges, w, h, seed) {
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var parent = {};
    edges.forEach(function (e) {
      if (e.from === e.to || !byId[e.from] || !byId[e.to]) return;
      if (e.tag !== '前置') return;
      if (!parent[e.from]) parent[e.from] = e.to;
    });
    var children = {};
    nodes.forEach(function (n) { children[n.id] = []; });
    var roots = [];
    nodes.forEach(function (n) {
      var p = parent[n.id];
      if (p && children[p] && p !== n.id) children[p].push(n.id);
      else roots.push(n.id);
    });
    // 根按章节聚拢，章内按基础度降序
    roots.sort(function (a, b) {
      var A = byId[a], B = byId[b];
      if (A.cat !== B.cat) return A.cat < B.cat ? -1 : 1;
      return B.score - A.score;
    });
    children && Object.keys(children).forEach(function (k) {
      children[k].sort(function (a, b) { return byId[b].score - byId[a].score; });
    });

    var gap = 10;
    var cursor = 0;
    var x = {}, level = {}, weight = {};
    function place(id, lv) {
      level[id] = lv;
      var ch = children[id] || [];
      if (!ch.length) {
        x[id] = cursor;
        cursor += gap;
        weight[id] = 1;
        return x[id];
      }
      var first = null, last = null, sum = 0;
      for (var i = 0; i < ch.length; i++) {
        var v = place(ch[i], lv + 1);
        if (first === null) first = v;
        last = v;
        sum += weight[ch[i]];
      }
      x[id] = (first + last) / 2;
      weight[id] = sum;
      return x[id];
    }
    roots.forEach(function (r) { place(r, 0); if (cursor > 0) cursor += gap * 0.6; });

    var maxLevel = 0;
    Object.keys(level).forEach(function (k) { if (level[k] > maxLevel) maxLevel = level[k]; });
    var contentW = Math.max(1, cursor);
    var padTop = 56, padBottom = 26;
    var layerH = Math.max(34, Math.min(132, (h - padTop - padBottom) / Math.max(1, maxLevel)));
    var left = 30;
    // 内容水平居中：tidy 的游标从 0 起，平移到画布中心，避免整棵树偏在一侧
    var shiftX = w / 2 - (left + contentW / 2);
    nodes.forEach(function (n) {
      var lv = level[n.id] || 0;
      n.x = left + x[n.id] + shiftX;
      n.y = padTop + lv * layerH;
    });
    return { contentW: contentW + left + 30, maxLevel: maxLevel };
  }

  // 3D 球面初始化 + 3D 力导向（含球面约束），返回同一批节点（带 x/y/z）。
  function netLayout3D(nodes, edges, seed) {
    var rnd = netSeed(seed || 11);
    var R = 240;
    var N = nodes.length;
    nodes.forEach(function (n, i) {
      var t = (i + 0.5) / Math.max(1, N);
      var phi = Math.acos(1 - 2 * t);
      var theta = Math.PI * (1 + Math.sqrt(5)) * i;
      n.x = Math.cos(theta) * Math.sin(phi) * R;
      n.y = Math.sin(theta) * Math.sin(phi) * R;
      n.z = Math.cos(phi) * R;
      n.vx = n.vy = n.vz = 0;
    });
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var iters = 120;
    for (var it = 0; it < iters; it++) {
      var alpha = 1 - it / iters;
      // 斥力（截断）
      for (var i = 0; i < N; i++) {
        var A = nodes[i];
        for (var j = i + 1; j < N; j++) {
          var B = nodes[j];
          var dx = A.x - B.x, dy = A.y - B.y, dz = A.z - B.z;
          var d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 90000) continue;
          if (d2 < 1) { dx = rnd() - 0.5; dy = rnd() - 0.5; dz = rnd() - 0.5; d2 = 0.3; }
          var f = 2600 / d2;
          var d = Math.sqrt(d2);
          A.vx += (dx / d) * f; A.vy += (dy / d) * f; A.vz += (dz / d) * f;
          B.vx -= (dx / d) * f; B.vy -= (dy / d) * f; B.vz -= (dz / d) * f;
        }
      }
      // 弹簧
      for (var e = 0; e < edges.length; e++) {
        var ed = edges[e], na = byId[ed.from], nb = byId[ed.to];
        if (!na || !nb) continue;
        var ex = nb.x - na.x, ey = nb.y - na.y, ez = nb.z - na.z;
        var len = Math.sqrt(ex * ex + ey * ey + ez * ez) || 0.01;
        var target = 92;
        var force = (len - target) * 0.006 * alpha;
        var ux = ex / len, uy = ey / len, uz = ez / len;
        na.vx += ux * force; na.vy += uy * force; na.vz += uz * force;
        nb.vx -= ux * force; nb.vy -= uy * force; nb.vz -= uz * force;
      }
      // 球面约束 + 阻尼
      for (var n2 = 0; n2 < N; n2++) {
        var nd = nodes[n2];
        var rr = Math.sqrt(nd.x * nd.x + nd.y * nd.y + nd.z * nd.z) || 0.01;
        var pull = (R - rr) * 0.012;
        nd.vx += (nd.x / rr) * pull; nd.vy += (nd.y / rr) * pull; nd.vz += (nd.z / rr) * pull;
        nd.vx *= 0.9; nd.vy *= 0.9; nd.vz *= 0.9;
        nd.x += nd.vx; nd.y += nd.vy; nd.z += nd.vz;
      }
    }
    // 硬约束：少数节点被斥力推出球外，会撑爆投影视野
    nodes.forEach(function (n) {
      var r = Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z) || 0.01;
      if (r > 300) { var k2 = 300 / r; n.x *= k2; n.y *= k2; n.z *= k2; }
    });
    return nodes;
  }

  // 透视投影：yaw 绕 Y、pitch 绕 X；返回屏幕坐标、缩放与深度。
  function netProject3D(p, view) {
    var cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
    var cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    var x1 = p.x * cy - p.z * sy;
    var z1 = p.x * sy + p.z * cy;
    var y1 = p.y * cp - z1 * sp;
    var z2 = p.y * sp + z1 * cp;
    var depth = z2 + view.dist;
    if (depth < 40) depth = 40;
    var s = (view.fov / depth) * view.zoom;
    return {
      x: (view.cx || 0) + x1 * s + (view.panX || 0),
      y: (view.cy || 0) + y1 * s + (view.panY || 0),
      s: s,
      depth: z2
    };
  }
  // 关联分组：入边 / 出边拆分，供选中面板与单测共用（不改动 edges）
  function netRelations(edges, id) {
    var incoming = [], outgoing = [];
    for (var i = 0; i < (edges || []).length; i++) {
      var e = edges[i];
      if (!e || e.from === e.to) continue;
      if (e.from === id) outgoing.push(e);
      else if (e.to === id) incoming.push(e);
    }
    return { incoming: incoming, outgoing: outgoing };
  }

  // 前置边从后继指向基础。按最短跳数分层，同一知识点只入队一次。
  function netTrace(edges, start, kind) {
    const next = new Map();
    function add(a,b) {
      if (!next.has(a)) next.set(a, []);
      next.get(a).push(b);
    }
    for (const {from,to,tag} of edges) {
      if (kind === 'near') {
        add(from,to); add(to,from);
      } else if (tag === '前置') {
        if (kind === 'before') add(from,to);
        else add(to,from);
      }
    }
    const steps = new Map([[start,0]]);
    for (const [id,d] of steps) {
      if (kind === 'near' && d) break;
      for (const to of next.get(id) || []) if (!steps.has(to)) steps.set(to,d+1);
    }
    return steps;
  }

  function studyNodeState(c, r, goal, mature, now) {
    if (!c || c.state === 'new') return 'fresh';
    if (c.state === 'review' && c.due <= now) return 'due';
    if (c.state === 'relearning' || (r != null && r < goal)) return 'weak';
    return mature ? 'solid' : 'active';
  }

  // ===== END TESTABLE network =====

  // ---------------- 图例与筛选 ----------------
  function netTagMeta() {
    if (typeof REL_TAG_META !== 'undefined') return REL_TAG_META;
    return {};
  }
  function netTagLabel(tag) {
    var m = netTagMeta()[tag];
    return (m && m.label) || tag;
  }
  function netTagColor(tag, fallback) {
    var m = netTagMeta()[tag];
    return (m && m.vizColor) || fallback || '#8A94A6';
  }

  const studyPalette = {
    fresh:['未学','#8996ad'], active:['学习中','#5578dc'], weak:['薄弱','#cf5786'],
    due:['到期','#cf811f'], solid:['已掌握','#15977f'],
    waiting:['待诊断','#8996ad'], building:['建构中','#5578dc'], retry:['需巩固','#cf5786'],
    complete:['已完成','#15977f'], outside:['课程外','#a3a9b6']
  };
  let netStatus = '', netStudy = true, netSession = null;

  function openStudyMap(id,kind,status='',cat='all') {
    netResetState();
    currentModule = currentView = 'network';
    netStatus = status;
    netCat = cat;
    if (id) netLens = {id,kind};
    renderApp();
    window.scrollTo(0,0);
  }

  function studySnapshot(nodes) {
    const sub = subjectState(constructPreview(),currentSubjectId);
    const seed = new Set(sub.seed);
    const building = sub.mode === 'construct';
    const now = Date.now(), goal = Math.round(desiredRetention()*100);
    for (const n of nodes) {
      if (building) {
        const rec = sub.cards[n.id] || newCardRec();
        n.status = !seed.has(n.id) ? 'outside' : cardDone(rec) ? 'complete' :
          rec.fails ? 'retry' : rec.phase ? 'building' : 'waiting';
        n.detail = seed.has(n.id) && !cardDone(rec) ? PHASE_LABELS[rec.phase || 0] : '';
      } else {
        const c = card(n.id);
        const r = c ? currentR(n.id) : null;
        n.status = studyNodeState(c,r,goal,c && isGraduated(c),now);
        n.detail = r == null ? '' : '预计回忆率 '+r+'%';
      }
    }
    return building ? sub : null;
  }

  function studyFilters(scope) {
    const row = el('div','study-filters');
    row.setAttribute('role','group');
    row.setAttribute('aria-label','网络着色与学习状态');
    const colors = el('button','study-color',netStudy ? '学习状态 ⇄' : '章节配色 ⇄');
    colors.title = '切换章节配色与学习状态';
    colors.setAttribute('aria-pressed',String(netStudy));
    colors.onclick = () => { netStudy = !netStudy; netStatus = ''; renderApp(); };
    row.appendChild(colors);
    if (!netStudy) return row;
    const counts = new Map();
    for (const n of scope) counts.set(n.status,(counts.get(n.status)||0)+1);
    if (!counts.has(netStatus)) netStatus = '';
    for (const [key,[label,color]] of Object.entries(studyPalette)) {
      if (!counts.has(key)) continue;
      const b = el('button','study-filter',label+' '+counts.get(key));
      b.value = key;
      b.style.setProperty('--dot',color);
      b.setAttribute('aria-pressed',String(key===netStatus));
      b.onclick = () => {
        netSelected = netHover = null;
        netStatus = key===netStatus ? '' : key;
        netView.zoom=1; netView.panX=netView.panY=0;
        renderApp();
      };
      row.appendChild(b);
    }
    return row;
  }

  function resumeConstruction(id,first) {
    const sid = currentSubjectId;
    const state = constructRead();
    if (!constructModeOn(state,sid)) { renderApp(); return; }
    const synced = ensureSession(state,sid,constructSeedIds(),Date.now());
    const sub = subjectState(synced,sid);
    if (id && constructRoute(sub,id,REL)?.first !== first) {
      toast('建构进度已变化，请重新选择'); renderApp(); return;
    }
    const next = id ? prioritizeConstruct(synced,sid,id,first,REL) : synced;
    if (next !== state && !constructSave(next)) { toast('无法保存建构队列'); return; }
    currentView = 'learn'; currentModule = 'cards';
    renderApp(); window.scrollTo(0,0);
  }

  function studyRouteBox(id) {
    const box = el('div','study-route');
    const route = constructRoute(netSession,id,REL);
    if (route) {
      const line = el('div','route-line');
      for (const key of route.path) {
        const b = el('button','route-point',netLabelText(netNodeTitle(key)));
        b.title = b.textContent;
        b.onclick = () => netExplore(key,'before');
        line.appendChild(b);
      }
      box.appendChild(line);
      const start = el('button','route-start',route.gaps ? '先补基础 · '+route.gaps+' 张前置未完成' : '从这里继续建构');
      start.onclick = () => resumeConstruction(id,route.first);
      box.appendChild(start);
    }
    const back = el('button','route-back','返回建构');
    back.onclick = () => resumeConstruction();
    box.appendChild(back);
    return box;
  }

  function netExplore(id, kind) {
    netStatus = '';
    netLens = id ? {id,kind} : null;
    if (id) {
      netCat = 'all';
      if (kind !== 'near') netHidden['前置'] = false;
      if (netMode === 'tree' && kind === 'near') netMode = '2d';
    }
    netSelected = netHover = null;
    netView.panX = netView.panY = 0;
    netView.zoom = 1;
    renderApp();
  }

  // 按严格前置边聚合章节。只读取当前科目，未学与未达标分开处理。
  function courseLinks(cards, edges) {
    const byId = new Map(cards.filter(f=>!f.archived).map(f=>[f.id,f]));
    const pairs = new Map();
    for (const [id,f] of byId) {
      for (const base of prereqOf(id,edges)) {
        const parent = byId.get(base);
        if (!parent || parent.cat===f.cat) continue;
        const key = JSON.stringify([parent.cat,f.cat]);
        if (!pairs.has(key)) pairs.set(key,{from:parent.cat,to:f.cat,links:[]});
        pairs.get(key).links.push([parent,f]);
      }
    }
    return [...pairs.values()].sort((a,b)=>b.links.length-a.links.length);
  }
  function chapterBridges(cat, sub, compact=false) {
    const pairs = courseLinks(DATA,REL).filter(p=>!cat || cat==='all' || p.from===cat || p.to===cat);
    if (!pairs.length) return null;
    const pending = sub && new Set(sub.queue);
    const now = Date.now();
    const trouble = id => {
      if (pending) return pending.has(id) && sub.cards[id]?.fails>0;
      const c = card(id);
      return c?.state==='review' && c.due<=now;
    };
    const needs = new Map();
    for (const p of pairs) for (const [a,b] of p.links) if (trouble(a.id)) {
      if (!needs.has(a.id)) needs.set(a.id,{a,next:new Set()});
      needs.get(a.id).next.add(b.id);
    }
    const top = [...needs.values()].sort((a,b)=>b.next.size-a.next.size)[0];
    const box = el('section','bridge-card');
    if (top) {
      const jump = el('button','bridge-jump');
      jump.append(el('small','',sub?'需巩固的前置':'已到期的前置'),el('strong','',netLabelText(top.a.title)),el('span','','跨章支撑 '+top.next.size+' 张 ↗'));
      jump.onclick=()=>openStudyMap(top.a.id,'after');
      box.appendChild(jump);
    }
    if (compact) return top ? box : null;
    const all = el('details','bridge-list');
    all.appendChild(el('summary','','章节依赖 · '+pairs.length+' 组'));
    let limit=6;
    const rows=el('div');
    const more=el('button','net-btn','查看更多');
    function draw() {
      rows.replaceChildren();
      more.hidden = limit>=pairs.length;
      for (const {from,to,links} of pairs.slice(0,limit)) {
        const row = el('details','bridge-pair');
        const heading=el('summary');
        heading.append(el('span','',CATS[from]||from),el('b','','→'),el('span','',CATS[to]||to),el('small','',links.length+' 条'));
        const fill=el('i');
        fill.style.width=100*links.length/pairs[0].links.length+'%';
        heading.appendChild(fill);
        row.appendChild(heading);
        row.ontoggle=()=>{
          if (!row.open || row.children.length>1) return;
          for (const [a,b] of links) {
            const btn=el('button','bridge-link',netLabelText(a.title)+' → '+netLabelText(b.title));
            btn.onclick=()=>openStudyMap(b.id,'before');
            row.appendChild(btn);
          }
        };
        rows.appendChild(row);
      }
    }
    more.onclick=()=>{limit+=6;draw();};
    all.ontoggle=()=>{if(all.open && !rows.children.length)draw();};
    all.append(rows,more);
    box.appendChild(all);
    return box;
  }


  function netExplorer(nodes) {
    const root = el('div','atlas-tools');
    const search = el('div','atlas-search');
    const input = el('input');
    input.type = 'search';
    input.placeholder = '搜索知识点';
    input.setAttribute('aria-label','在当前章节搜索知识点');
    const list = el('div','atlas-results');
    list.hidden = true;
    const ranked = nodes.slice().sort((a,b)=>b.score-a.score);
    function suggest() {
      const q = input.value.trim().toLowerCase();
      list.replaceChildren();
      const matches = ranked.filter(n => n.title.toLowerCase().includes(q));
      list.appendChild(el('small','',q ? matches.length+' 个匹配' : '关键知识点'));
      for (const n of matches.slice(0,30)) {
        const b = el('button','atlas-match');
        b.type = 'button';
        b.append(el('span','',netLabelText(n.title)),el('small','',CATS[n.cat] || n.cat));
        b.onclick = () => { netExplore(n.id,'near'); netSelectNode(n.id); };
        list.appendChild(b);
      }
      list.hidden = false;
    }
    input.oninput = input.onfocus = suggest;
    search.onfocusout = () => setTimeout(() => {
      if (!search.contains(document.activeElement)) list.hidden = true;
    },0);
    search.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === 'Escape') list.hidden = true;
      if (e.key === 'Enter' && e.target === input && !list.hidden) list.querySelector('button')?.click();
      if (e.key === 'ArrowDown' && e.target === input) { e.preventDefault(); suggest(); list.querySelector('button')?.focus(); }
    };
    search.append(input,list);
    root.appendChild(search);
    if (netLens) {
      const title = el('button','atlas-origin',netLabelText(netNodeTitle(netLens.id)));
      title.onclick = () => { netSelected = netLens.id; netRenderPanel(netSelected); };
      const exit = el('button','net-btn','全图 ×');
      exit.onclick = () => netExplore(null);
      root.append(title,exit);
    }
    return root;
  }

  function netVisibleNodes(ignoreStatus) {
    var out = [];
    for (var i = 0; i < netNodes.length; i++) {
      const n = netNodes[i];
      if (netLens && !netLens.steps.has(n.id)) continue;
      if (!ignoreStatus && netStatus && n.status !== netStatus) continue;
      if (!netLens && netMode === 'tree' && (n.desc || 0) + (n.indeg || 0) < 2) continue;
      if (netCat !== 'all' && netNodes[i].cat !== netCat) continue;
      out.push(netNodes[i]);
    }
    return out;
  }
  function netVisibleEdges(visible) {
    var set = {};
    visible.forEach(function (n) { set[n.id] = 1; });
    var out = [];
    for (var i = 0; i < netEdges.length; i++) {
      var e = netEdges[i];
      if (netHidden[e.tag]) continue;
      if (!set[e.from] || !set[e.to]) continue;
      if ((netMode === 'tree' || (netLens && netLens.kind !== 'near')) && e.tag !== '前置') continue;
      out.push(e);
    }
    return out;
  }

  // 图例用：包含被关掉的类型（否则关掉后条目消失，无法再打开）
  function netLegendEdges(visible) {
    var set = {};
    visible.forEach(function (n) { set[n.id] = 1; });
    var out = [];
    for (var i = 0; i < netEdges.length; i++) {
      var e = netEdges[i];
      if (!set[e.from] || !set[e.to]) continue;
      if ((netMode === 'tree' || (netLens && netLens.kind !== 'near')) && e.tag !== '前置') continue;
      out.push(e);
    }
    return out;
  }

  // ---------------- 画布尺寸 ----------------
  function netResize() {
    if (!netCanvas || !netStage) return false;
    var rect = netStage.getBoundingClientRect();
    var w = Math.max(320, Math.floor(rect.width));
    var h = Math.max(360, Math.floor(rect.height));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var bw = Math.floor(w * dpr), bh = Math.floor(h * dpr);
    if (w === netSize.w && h === netSize.h && netCanvas.width === bw && netCanvas.height === bh) {
      netView.cx = w / 2; netView.cy = h / 2;
      return false;
    }
    netDpr = dpr;
    netSize.w = w; netSize.h = h;
    netCanvas.width = bw;
    netCanvas.height = bh;
    // 尺寸只由 CSS 100% 决定；这里不写 inline style，避免 ResizeObserver 自激循环
    netView.cx = !netLens && w > 980 ? Math.max(w / 2 - 96, w * 0.42) : w / 2;
    netView.cy = h / 2;
    return true;
  }

  // ---------------- 绘制 ----------------
  function netPrepareLayout(force) {
    var key = currentSubjectId + '|' + netCat + '|' + netMode + '|' + netSize.w + 'x' + netSize.h;
    if (!force && key === netLayoutKey && netLayoutDone) return;
    netLayoutKey = key;
    netLayoutDone = false;
    var nodes = netVisibleNodes();
    var edges = netVisibleEdges(nodes);
    if (netMode === '3d') {
      netLayout3D(nodes, edges, 11);
    } else if (netMode === 'tree') {
      var treeInfo = netLayoutTree(nodes, edges, netSize.w, netSize.h, 5);
      var fit = Math.min(1, (netSize.w - 48) / Math.max(1, treeInfo.contentW));
      netView.zoom = Math.max(0.45, fit);
      netView.panX = 0; netView.panY = 0;
    } else if (netLens && !netStatus && nodes.length <= 36) {
      // 局部视图按层展开，原点固定，视口变化时无需重新求解力导布局。
      const layers = new Map();
      for (const n of nodes) {
        const depth = netLens.steps.get(n.id);
        if (!layers.has(depth)) layers.set(depth,[]);
        layers.get(depth).push(n);
      }
      const w = netSize.w, h = netSize.h;
      for (const [d,group] of layers) group.forEach((n,i) => {
        if (netLens.kind === 'near') {
          const angle = i * 2 * Math.PI / group.length - Math.PI/2;
          n.x = w/2 + d * w * .34 * Math.cos(angle);
          n.y = h/2 + d * h * .38 * Math.sin(angle);
        } else {
          const along = layers.size === 1 ? .5 : d/(layers.size-1);
          const across = (i+.5)/group.length;
          // 纵向分层须在末层下方为节点半径与标题留出空间。
          n.x = w * (w > h ? .12 + .76*along : across);
          n.y = w > h ? h*across : 30 + (h-88)*along;
        }
      });
    } else {
      netLayout2D(nodes, edges, netSize.w, netSize.h, 7);
    }
    netLayoutDone = true;
    netAnimStart = 0;
  }

  function netDrawBackground(ctx, w, h, theme) {
    ctx.save();
    // 微网格：Linear 式极淡底纹
    var step = 28;
    ctx.strokeStyle = theme.border;
    ctx.globalAlpha = theme.dark ? 0.18 : 0.34;
    ctx.lineWidth = 0.5;
    var ox = (netMode !== '3d' ? netView.panX : 0) % step;
    var oy = (netMode !== '3d' ? netView.panY : 0) % step;
    ctx.beginPath();
    for (var x = ox; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (var y = oy; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
    ctx.restore();
  }

  function netArrow(ctx, x1, y1, x2, y2, color, size) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var s = size || 6;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.38) * s, y2 - Math.sin(ang - 0.38) * s);
    ctx.lineTo(x2 - Math.cos(ang + 0.38) * s, y2 - Math.sin(ang + 0.38) * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function netDraw() {
    if (!netCanvas || !netCanvas.isConnected) { netRAF = 0; return; }
    try {
    var ctx = netCtx, theme = netThemeCached();
    var w = netSize.w, h = netSize.h;
    var now = performance.now();
    if (!netAnimStart) netAnimStart = now;
    var intro = Math.min(1, (now - netAnimStart) / 620);
    // 3D 空闲时缓慢自转（拖拽/悬停时停）
    if (netMode === '3d' && !netDrag && !netHover && !netSelected) netView.yaw += 0.0009;

    ctx.setTransform(netDpr, 0, 0, netDpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    netDrawBackground(ctx, w, h, theme);

    var nodes = netVisibleNodes();
    var edges = netVisibleEdges(nodes);
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    // 选中（点一次）优先于悬停：高亮停留，便于看关联；再点同一个才跳卡
    var hover = (netSelected && byId[netSelected])
      ? netSelected
      : (netHover && byId[netHover] ? netHover : null);
    var neighbors = {};
    if (hover) {
      neighbors[hover] = 1;
      edges.forEach(function (e) {
        if (e.from === hover) neighbors[e.to] = 1;
        if (e.to === hover) neighbors[e.from] = 1;
      });
    }

    // 屏幕坐标
    var screen = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var p;
      if (netMode === '3d') {
        p = netProject3D(n, netView);
        n._depth = p.depth;
      } else {
        var stretch = netLens ? 1 : Math.max(1, Math.min(1.45, (netSize.w / Math.max(1, netSize.h)) / 1.45));
        p = { x: netView.cx + (n.x - netSize.w / 2) * netView.zoom * stretch + netView.panX,
              y: netView.cy + (n.y - netSize.h / 2) * netView.zoom + netView.panY,
              s: netView.zoom, depth: 0 };
        n._depth = 0;
      }
      n._sx = p.x; n._sy = p.y; n._ss = p.s;
      var sc = Math.max(0, Math.min(1, n.score));
      var rScale = netMode === 'tree' ? 0.72 : 1;
      // 半径随缩放亚线性增长：原来封顶 1.8 倍，放大到 3 倍以上节点就不再变大，
      // 小知识点永远是一个点。改成 pow(s, 0.62)：12 倍时约 4.6 倍，小球也看得清。
      n._r = (3 + 17 * Math.pow(sc, 1.55)) * Math.max(0.55, Math.min(6, Math.pow(p.s, 0.62))) * rScale;
      screen.push({ id: n.id, x: p.x, y: p.y, r: n._r + 5, depth: p.depth });
    }
    netScreen = screen;

    // 边：先远后近
    var order = edges.slice().sort(function (a, b) {
      var da = byId[a.from] ? byId[a.from]._depth : 0;
      var db = byId[b.from] ? byId[b.from]._depth : 0;
      return da - db;
    });
    for (var ei = 0; ei < order.length; ei++) {
      var e = order[ei], A = byId[e.from], B = byId[e.to];
      if (!A || !B) continue;
      var active = hover && (e.from === hover || e.to === hover);
      var dim = hover && !active;
      // 前置边多了以后总览容易被红箭头糊住：默认更淡，箭头只在放大/悬停时出现
      var baseA = netMode === '3d'
        ? (e.tag === '相关' ? 0.10 : 0.17)
        : (e.tag === '相关' ? 0.14 : (e.tag === '前置' ? 0.22 : 0.28));
      if (netMode === '3d' && e.tag === '相关' && !hover) continue;
      var alpha = (dim ? 0.05 : baseA) * intro;
      if (active) alpha = 0.92;
      else if (netLens && !hover) alpha = .66 * intro;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = e.color;
      ctx.lineWidth = active ? 2.1 : (e.tag === '前置' ? 1.5 : 1);
      if (e.tag === '前置') ctx.setLineDash([]);
      else if (e.tag === '相关') ctx.setLineDash([1, 5]);
      else if (e.directed) ctx.setLineDash([]);
      else ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(A._sx, A._sy);
      ctx.lineTo(B._sx, B._sy);
      ctx.stroke();
      ctx.setLineDash([]);
      if (e.directed && (active || netLens || netView.zoom > 1.12)) {
        var ang = Math.atan2(B._sy - A._sy, B._sx - A._sx);
        var rr = B._r + 2;
        netArrow(ctx, B._sx - Math.cos(ang) * (rr + 6), B._sy - Math.sin(ang) * (rr + 6),
          B._sx - Math.cos(ang) * rr, B._sy - Math.sin(ang) * rr, e.color, active ? 7 : 5);
      }
      ctx.restore();
    }

    // 节点：远 → 近
    var sorted = nodes.slice().sort(function (a, b) { return (a._depth || 0) - (b._depth || 0); });
    for (var ni = 0; ni < sorted.length; ni++) {
      var nd = sorted[ni];
      var isHover = hover === nd.id || (!hover && netLens?.id === nd.id);
      var isNeighbor = hover && neighbors[nd.id];
      var dimN = hover && !isHover && !isNeighbor;
      var base = netStudy ? studyPalette[nd.status][1] : netColorForCat(nd.cat);
      var depthA = 1;
      if (netMode === '3d') depthA = Math.max(0.42, Math.min(1, 1 - ((nd._depth || 0) + 300) / 900));
      var alphaN = (dimN ? 0.18 : depthA) * intro;
      var pulse = isHover ? 1 + Math.sin(now / 240) * 0.12 : 1;
      var r = nd._r * pulse;
      ctx.save();
      ctx.globalAlpha = alphaN;
      // 光晕：显著节点 + 悬停
      if (nd.score > 0.55 || isHover) {
        ctx.shadowColor = base;
        ctx.shadowBlur = isHover ? 16 : 4 + nd.score * 7;
      }
      ctx.fillStyle = base;
      ctx.beginPath();
      ctx.arc(nd._sx, nd._sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = isHover ? 2.4 : 1.2;
      ctx.strokeStyle = isHover ? theme.text : theme.card;
      ctx.globalAlpha = alphaN * (isHover ? 0.95 : 0.72);
      ctx.stroke();
      // 选中：一圈实线 + 一圈淡色扩散，表示「已锁定，可再点进入」
      if (netSelected === nd.id) {
        ctx.globalAlpha = 0.9 * intro;
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(nd._sx, nd._sy, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (netStudy && ['due','retry','weak'].includes(nd.status)) {
        ctx.globalAlpha = alphaN;
        ctx.strokeStyle = base;
        ctx.lineWidth = 2;
        ctx.setLineDash(nd.status === 'due' ? [] : [3,3]);
        ctx.beginPath();
        ctx.arc(nd._sx,nd._sy,r+3,0,Math.PI*2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // 前置根：外侧细环
      if (nd.depth === 0 && nd.desc >= 3 && !dimN) {
        ctx.globalAlpha = alphaN * 0.5;
        ctx.strokeStyle = base;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(nd._sx, nd._sy, r + 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 节点名改用 DOM 层（见 netSyncLabels）：canvas 的 fillText 画不了公式，
    // 只能把 LaTeX 压成 Unicode 近似；标签要显示真实排版就只能交给 KaTeX。
    netSyncLabels(nodes, hover, neighbors, w, h);

    netRAF = requestAnimationFrame(netDraw);
    } catch (err) { if (!netDraw._err) { netDraw._err = 1; try { console.error('network draw failed', err); } catch (e) {} } netRAF = requestAnimationFrame(netDraw); }
  }

  // ---------------- 交互 ----------------
  function netHitTest(x, y) {
    var best = null, bestD = Infinity;
    for (var i = 0; i < netScreen.length; i++) {
      var s = netScreen[i];
      var dx = x - s.x, dy = y - s.y;
      var d = dx * dx + dy * dy;
      if (d <= s.r * s.r && d < bestD) { best = s; bestD = d; }
    }
    return best;
  }

  // ---------------- 节点名层（DOM + KaTeX） ----------------
  // 放大到一定程度要「看清每个小知识点」，canvas 文本做不到两件事：
  //   ① 公式只能压成 Unicode 近似（\frac{a}{b} → a/b），复杂式子会失真；
  //   ② 字号固定，缩放后依然只有十来个标签。
  // 现在标签放在独立的绝对定位层里：位置每帧跟着节点走，内容由 KaTeX 渲染，
  // 数量随缩放增加（放大后视口内的节点本来就在减少，不会爆）。
  function netLabelEl(n) {
    if (n._labelEl) return n._labelEl;
    if (!netLabelLayer) return null;
    var box = document.createElement('div');
    box.className = 'net-label';
    var inner = document.createElement('div');
    inner.className = 'net-label-inner';
    var t = String(n.title || '');
    if (/\$|\\[a-zA-Z]/.test(t) && typeof texEl === 'function') {
      inner.appendChild(texEl('span', 'net-label-tex', t));
    } else {
      inner.textContent = t;
    }
    box.appendChild(inner);
    netLabelLayer.appendChild(box);
    netLabelLayer._pool.push(box);
    n._labelEl = box;
    // 字号固定、标题不变，正常情况下量一次就够；但 KaTeX 的字体是异步加载的，
    // 首次测量会按 fallback 字体算宽，字体到位后变宽——右侧标签就会被裁掉。
    // 补一次下一帧重测，并在字体就绪时把整池重测一遍。
    box._w = Math.max(24, inner.offsetWidth);
    box._h = Math.max(14, inner.offsetHeight);
    var remeasure = function () {
      if (!box.isConnected) return;
      box._w = Math.max(24, inner.offsetWidth);
      box._h = Math.max(14, inner.offsetHeight);
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(remeasure);
    if (document.fonts && document.fonts.ready && !netLabelEl._fontHook) {
      netLabelEl._fontHook = 1;
      document.fonts.ready.then(function () {
        var pool = (netLabelLayer && netLabelLayer._pool) || [];
        for (var i = 0; i < pool.length; i++) {
          var b = pool[i], k = b.firstChild;
          if (k && b.isConnected) { b._w = Math.max(24, k.offsetWidth); b._h = Math.max(14, k.offsetHeight); }
        }
      });
    }
    return box;
  }

  function netLabelBudget() {
    if (netMode === '3d') return netView.dist < 520 ? 40 : 18;
    var z = netView.zoom;
    if (z >= 6) return 400;
    if (z >= 3) return 220;
    if (z >= 1.8) return 110;
    if (z > 1.15) return 48;
    return 14;
  }

  function netSyncLabels(nodes, hover, neighbors, w, h) {
    if (!netLabelLayer) return;
    var frame = ++netLabelFrame;
    var budget = netLabelBudget();
    var placed = [];
    var shown = 0;
    // nodes 已是「当前章节过滤后」的可见节点；按重要度先排，重要的一直有名字。
    // 每帧 sort 4047 个节点太贵，按「模式 + 章节 + 数量」缓存一次排序结果。
    var cacheKey = netMode + '|' + netCat + '|' + nodes.length;
    if (netSyncLabels._key !== cacheKey) {
      netSyncLabels._order = nodes.slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      if (netLens) {
        const index = netSyncLabels._order.findIndex(n=>n.id === netLens.id);
        if (index > 0) netSyncLabels._order.unshift(netSyncLabels._order.splice(index,1)[0]);
      }
      netSyncLabels._key = cacheKey;
    }
    var order = netSyncLabels._order;
    if (hover) {
      const active = order.find(n=>n.id===hover);
      if (active) order = [active,...order.filter(n=>n!==active && neighbors[n.id])];
    }
    for (var i = 0; i < order.length && shown < budget; i++) {
      var n = order[i];
      if (n._sx == null) continue;
      if (hover && !neighbors[n.id]) continue;
      var hot = !!hover;
      // 视口裁剪：留一点余量，拖动时不至于边缘闪烁
      if (!hot && (n._sx < -80 || n._sx > w + 80 || n._sy < -40 || n._sy > h + 40)) continue;
      var box = netLabelEl(n);
      if (!box) continue;
      var bw = box._w, bh = box._h;
      var lx = n._sx - bw / 2, ly = n._sy + n._r + 5;
      if (ly + bh > h - 4) ly = n._sy - n._r - bh - 5;
      // 边界用「宽度上界」而不是实测宽度：KaTeX 字体未就绪时首次测量会偏小，
      // 按实测值 clamp 会让右侧标签伸到画布外被切掉半截。
      var safeW = netLens ? bw + 4 : bw * 1.4 + 10;
      if (lx < 6) lx = 6;
      if (lx + safeW > w - 6) lx = Math.max(6, w - 6 - safeW);
      if (!hot || (netLens && n.id !== netLens.id)) {
        var clash = false;
        for (var j = 0; j < placed.length; j++) {
          var b = placed[j];
          if (lx < b.x2 && lx + bw > b.x1 && ly < b.y2 && ly + bh > b.y1) { clash = true; break; }
        }
        if (clash && netLens) {
          // 窄屏同层长标题优先交错放在节点上下方。
          const alt = ly > n._sy ? n._sy-n._r-bh-5 : n._sy+n._r+5;
          if (alt >= 4 && alt+bh <= h-4 && !placed.some(b=>lx<b.x2 && lx+bw>b.x1 && alt<b.y2 && alt+bh>b.y1)) {
            ly = alt; clash = false;
          }
        }
        if (clash) continue;
      }
      placed.push({ x1: lx - 2, y1: ly - 1, x2: lx + bw + 2, y2: ly + bh + 1 });
      box.style.transform = 'translate3d(' + Math.round(lx) + 'px,' + Math.round(ly) + 'px,0)';
      if (box._f !== frame) {
        box._f = frame;
        if (!box._on) { box._on = 1; box.classList.add('on'); }
        if (hot !== box._hot) { box._hot = hot; box.classList.toggle('hot', !!hot); }
      }
      shown++;
    }
    // 缩放/拖动停止 320ms 后统一重测一次可见标签：KaTeX 字体异步到位，
    // 首测偏小会让边界 clamp 偏保守，静止后按真实宽度回正。
    if (netSyncLabels._timer) clearTimeout(netSyncLabels._timer);
    netSyncLabels._timer = setTimeout(function () {
      netSyncLabels._timer = 0;
      var pool = (netLabelLayer && netLabelLayer._pool) || [];
      for (var i = 0; i < pool.length; i++) {
        var b = pool[i], k = b.firstChild;
        if (k && b.isConnected && b._on) { b._w = Math.max(24, k.offsetWidth); b._h = Math.max(14, k.offsetHeight); }
      }
    }, 320);
    // 这一帧没轮到的标签收起来（只处理已经创建过的，避免遍历全量节点）
    if (netLabelLayer._pool) {
      for (var k = 0; k < netLabelLayer._pool.length; k++) {
        var el = netLabelLayer._pool[k];
        if (el._f !== frame && el._on) { el._on = 0; el.classList.remove('on'); el.classList.remove('hot'); el._hot = false; }
      }
    }
  }

  function netBindCanvas() {
    if (!netCanvas || netCanvas._bound) return;
    netCanvas._bound = 1;
    var down = null;
    // 多指：移动端靠双指捏合缩放。单指仍然是拖动（2D 平移 / 3D 旋转）。
    // 之所以不用 touch 事件：pointer 事件在触屏、笔、鼠标上是同一套，且能与
    // 现有的 pointerdown/up 点击判定共用；touch 事件会和它们重复触发。
    var pointers = Object.create(null);
    var pinch = null;
    var pointerCount = function () { return Object.keys(pointers).length; };
    var pinchReset = function () {
      var ids = Object.keys(pointers);
      if (ids.length < 2) { pinch = null; return; }
      var a = pointers[ids[0]], b = pointers[ids[1]];
      pinch = {
        d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        zoom: netView.zoom,
        dist: netView.dist
      };
    };
    netCanvas.addEventListener('pointerdown', function (ev) {
      var rect = netCanvas.getBoundingClientRect();
      var x = ev.clientX - rect.left, y = ev.clientY - rect.top;
      pointers[ev.pointerId] = { x: x, y: y };
      netCanvas.setPointerCapture && netCanvas.setPointerCapture(ev.pointerId);
      if (pointerCount() >= 2) {
        // 第二根手指落下：这一轮不再当点击 / 拖动，交给捏合。
        down = null;
        pinchReset();
        return;
      }
      var hit = netHitTest(x, y);
      down = { x: x, y: y, sx: x, sy: y, id: hit ? hit.id : null, moved: false, mode: netMode, pid: ev.pointerId };
    });
    netCanvas.addEventListener('pointermove', function (ev) {
      var rect = netCanvas.getBoundingClientRect();
      var x = ev.clientX - rect.left, y = ev.clientY - rect.top;
      if (pointers[ev.pointerId]) { pointers[ev.pointerId].x = x; pointers[ev.pointerId].y = y; }
      if (pointerCount() >= 2) {
        var ids = Object.keys(pointers);
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        if (!pinch) pinchReset();
        if (pinch && pinch.d > 0) {
          var k = d / pinch.d;
          if (netMode === '3d') netView.dist = Math.max(260, Math.min(1800, pinch.dist / k));
          else netView.zoom = Math.max(0.35, Math.min(12, pinch.zoom * k));
          netUpdateHint(null);
        }
        return;
      }
      if (down) {
        var dx = x - down.x, dy = y - down.y;
        if (Math.abs(x - down.sx) + Math.abs(y - down.sy) > 4) down.moved = true;
        if (down.moved) {
          if (down.mode === '3d') {
            netView.yaw += dx * 0.008;
            netView.pitch = Math.max(-1.35, Math.min(1.35, netView.pitch + dy * 0.006));
          } else {
            netView.panX += dx; netView.panY += dy;
          }
        }
        down.x = x; down.y = y;
      } else {
        var hit = netHitTest(x, y);
        var next = hit ? hit.id : null;
        if (next !== netHover) {
          netHover = next;
          netCanvas.style.cursor = next ? 'pointer' : 'grab';
          netUpdateHint(netSelected ? null : next);
        }
      }
    });
    netCanvas.addEventListener('pointerup', function (ev) {
      delete pointers[ev.pointerId];
      if (pointerCount() < 2) pinch = null;
      // 双指刚刚结束：这一下不当作点击，避免捏合完顺手选中一个节点。
      if (!down || pointerCount() > 0) { down = null; return; }
      var rect = netCanvas.getBoundingClientRect();
      var x = ev.clientX - rect.left, y = ev.clientY - rect.top;
      if (down && !down.moved) {
        var hit = netHitTest(x, y);
        if (hit) {
          if (netSelected === hit.id && !netPanelHidden) netJump(hit.id);   // 再点同一节点 → 进入卡片
          else netSelectNode(hit.id);                     // 首次点击 → 选中并展开关联
        } else if (netSelected) {
          netClearSelection();                            // 点空白 → 取消选中
        }
      }
      down = null;
      netCanvas.style.cursor = netHover ? 'pointer' : 'grab';
    });
    netCanvas.addEventListener('pointerleave', function () {
      down = null; netHover = null; netUpdateHint(null);
      pointers = Object.create(null); pinch = null;
    });
    // 触摸被系统手势/来电打断时 pointerup 不会来，必须清掉，否则下一次捏合的距离基准是旧的。
    netCanvas.addEventListener('pointercancel', function (ev) {
      delete pointers[ev.pointerId];
      if (pointerCount() < 2) pinch = null;
      down = null;
    });
    netCanvas.setAttribute('tabindex', '0');
    netCanvas.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { netPanelHidden ? netClearSelection() : netClosePanel(); }
      else if (ev.key === 'Enter' && netSelected) { netJump(netSelected); }
    });
    netCanvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var k = Math.exp(-ev.deltaY * 0.0012);
      if (netMode === '3d') netView.dist = Math.max(260, Math.min(1800, netView.dist / k));
      else netView.zoom = Math.max(0.35, Math.min(12, netView.zoom * k));
      netUpdateHint(netHover);
    }, { passive: false });
    if (window.ResizeObserver && netStage) {
      var ro = new ResizeObserver(function () {
        if (netResize()) { netPrepareLayout(true); netAnimStart = 0; }
      });
      ro.observe(netStage);
      netCanvas._ro = ro;
    }
  }

  function netJump(id) {
    if (typeof jumpToCard === 'function') jumpToCard(id);
  }

  function netUpdateHint(id) {
    var box = document.querySelector('.net-hover');
    if (!box) return;
    if (!id) { box.classList.remove('on'); box.innerHTML = ''; return; }
    var n = null;
    for (var i = 0; i < netNodes.length; i++) if (netNodes[i].id === id) { n = netNodes[i]; break; }
    if (!n) { box.classList.remove('on'); return; }
    box.innerHTML = '';
    var t = netTitleEl('div', 'net-hover-title', n.title);
    var m = el('div', 'net-hover-meta');
    m.appendChild(el('span', null, '被引用 ' + n.indeg));
    m.appendChild(el('span', null, '前置深度 ' + n.depth));
    m.appendChild(el('span', null, '支撑 ' + n.desc + ' 张'));
    var c = el('div', 'net-hover-cat', (CATS && CATS[n.cat]) || n.cat || '未分类');
    box.appendChild(c); box.appendChild(t); box.appendChild(m);
    box.classList.add('on');
  }

  // ---------------- 选中与关联面板 ----------------
  function netSelectNode(id) {
    if (!id) return netClearSelection();
    if (netSelected === id && !netPanelHidden) { netJump(id); return; }   // 再点同一节点 → 进入卡片
    netSelected = id;
    netPanelHidden = false;
    netUpdateHint(null);
    netRenderPanel(id);
  }

  function netClearSelection() {
    netSelected = netHover = null;
    netUpdateHint(null);
    netClosePanel();
  }

  function netClosePanel() {
    netPanelHidden = true;
    var box = document.querySelector('.net-panel');
    if (box) { box.classList.remove('on'); box.innerHTML = ''; }
  }

  // 关联列表：同一张卡只出现一次，关系类型收在 tags 里（避免同时「前置+同类」时重复列名）
  // 关联列表：同一张卡只出现一次，关系类型收在 tags 里（避免同时「前置+同类」时重复列名）
  function netRelationGroups(id) {
    var r = netRelations(netEdges, id);
    var map = {}, order = [];
    function add(e, dir) {
      var other = e.from === id ? e.to : e.from;
      if (!map[other]) { map[other] = { id: other, tags: [], pre: -1 }; order.push(other); }
      var o = map[other];
      if (o.tags.indexOf(e.tag) < 0) o.tags.push(e.tag);
      if (e.tag === '前置') o.pre = dir === 'out' ? 0 : 1;
    }
    r.outgoing.forEach(function (e) { add(e, 'out'); });
    r.incoming.forEach(function (e) { add(e, 'in'); });
    var preOut = [], preIn = [], rest = [];
    order.forEach(function (k) {
      var o = map[k];
      if (o.pre === 0) preOut.push(o);
      else if (o.pre === 1) preIn.push(o);
      else rest.push(o);
    });
    var byTitle = function (a, b) {
      var na = (netNodeTitle(a.id) || ''), nb = (netNodeTitle(b.id) || '');
      return na.localeCompare(nb, 'zh');
    };
    preOut.sort(byTitle); preIn.sort(byTitle); rest.sort(byTitle);
    var groups = [];
    if (preOut.length) groups.push({ title: '前置（本卡依赖）', tag: '前置', rows: preOut, dir: 'out' });
    if (preIn.length) groups.push({ title: '后继（依赖本卡）', tag: '前置', rows: preIn, dir: 'in' });
    if (rest.length) groups.push({ title: '其他关联', tag: '相关', rows: rest, dir: 'both' });
    return groups;
  }

  function netNodeTitle(id) {
    for (var i = 0; i < netNodes.length; i++) if (netNodes[i].id === id) return netNodes[i].title;
    return '';
  }

  function netRenderPanel(id) {
    netPanelHidden = false;
    var box = document.querySelector('.net-panel');
    if (!box) return;
    var n = null, byId = {};
    for (var i = 0; i < netNodes.length; i++) {
      byId[netNodes[i].id] = netNodes[i];
      if (netNodes[i].id === id) n = netNodes[i];
    }
    if (!n) { netClearSelection(); return; }
    box.innerHTML = '';

    var head = el('div', 'net-panel-head');
    var top = el('div', 'net-panel-top');
    var cat = el('div', 'net-panel-cat', (CATS && CATS[n.cat]) || n.cat || '未分类');
    var close = el('button', 'net-panel-close', '×');
    close.setAttribute('type', 'button');
    close.setAttribute('data-action', 'netClear');
    close.setAttribute('aria-label', '关闭关联面板');
    const state = el('span','node-status',studyPalette[n.status][0]+(n.detail ? ' · '+n.detail : ''));
    state.style.setProperty('--dot',studyPalette[n.status][1]);
    top.append(cat,state,close);
    head.appendChild(top);
    head.appendChild(netTitleEl('div', 'net-panel-title', n.title));
    var meta = el('div', 'net-panel-meta');
    meta.appendChild(el('span', null, '被引用 ' + n.indeg));
    meta.appendChild(el('span', null, '前置深度 ' + n.depth));
    meta.appendChild(el('span', null, '支撑 ' + n.desc + ' 张'));
    head.appendChild(meta);
    box.appendChild(head);

    const routes = el('div','atlas-routes');
    for (const [kind,name] of [['near','邻接'],['before','前置'],['after','后继']]) {
      const count = netTrace(netEdges,id,kind).size - 1;
      const b = el('button','',name+' '+count);
      b.disabled = !count;
      b.setAttribute('aria-pressed',String(netLens?.id === id && netLens.kind === kind));
      b.onclick = () => netExplore(id,kind);
      routes.appendChild(b);
    }
    head.appendChild(routes);
    var scroll = el('div', 'net-panel-scroll');

    if (netSession) scroll.appendChild(studyRouteBox(id));
    // 卡面内容：正面问题 + 背面答案，按生产渲染管线走 KaTeX / 分点 / 结构标签
    var card = null;
    for (var ci = 0; ci < DATA.length; ci++) if (DATA[ci] && DATA[ci].id === id) { card = DATA[ci]; break; }
    if (card) {
      var front = String(card.front || '').trim();
      var back = String(card.back || '').trim();
      if ((front && front !== String(card.title || '').trim()) || back) {
        var ch = el('div', 'net-panel-sec-title net-card-head');
        var cdot = el('span', 'net-panel-dot', '');
        cdot.style.background = netColorForCat(n.cat);
        ch.appendChild(cdot);
        ch.appendChild(document.createTextNode('知识点内容'));
        scroll.appendChild(ch);
        var cwrap = el('div', 'net-card-wrap');
        var cbody = el('div', 'net-card-body');
        if (front && front !== String(card.title || '').trim()) cbody.appendChild(texEl('div', 'net-card-front', front));
        if (back) cbody.appendChild(texEl('div', 'net-card-back', back));
        cwrap.appendChild(cbody);
        if ((front + back).length > 260) {
          var more = el('button', 'net-card-more', '展开全部');
          more.setAttribute('type', 'button');
          more.addEventListener('click', function () {
            var on = cbody.classList.toggle('expanded');
            more.textContent = on ? '收起' : '展开全部';
          });
          cwrap.appendChild(more);
        }
        scroll.appendChild(cwrap);
      }
    }

    var groups = netRelationGroups(id);
    var list = el('div', 'net-panel-list');
    var total = 0;
    groups.forEach(function (g) { total += g.rows.length; });
    if (!total) list.appendChild(el('div', 'net-panel-empty', '这张卡暂时没有关联'));
    groups.forEach(function (g) {
      var sec = el('div', 'net-panel-sec');
      var h = el('div', 'net-panel-sec-title');
      var dot = el('span', 'net-panel-dot', '');
      dot.style.background = netTagColor(g.tag);
      h.appendChild(dot);
      h.appendChild(document.createTextNode(g.title));
      h.appendChild(el('span', 'net-panel-count', String(g.rows.length)));
      sec.appendChild(h);
      g.rows.forEach(function (o) {
        var title = netNodeTitle(o.id);
        if (!title) return;
        var row = el('button', 'net-panel-row');
        row.setAttribute('type', 'button');
        row.setAttribute('data-action', 'jump');
        row.setAttribute('data-arg', o.id);
        row.appendChild(el('span', 'net-panel-arrow', g.dir === 'in' ? '←' : (g.dir === 'out' ? '→' : '·')));
        row.appendChild(netTitleEl('span', 'net-panel-name', title));
        var tags = el('span', 'net-panel-tags');
        o.tags.forEach(function (t) {
          if (t === g.tag) return;
          // 前置/后继组不再重复标「延伸」：它是反向边，不是本条关系的补充
          // 前置/后继组不再重复标「延伸」：它是反向边，不是本条关系的补充
          if (g.dir !== 'both' && (t === '前置' || t === '延伸')) return;
          var chip = el('span', 'net-panel-tag', netTagLabel(t));
          chip.style.color = netTagColor(t);
          tags.appendChild(chip);
        });
        if (tags.childNodes.length) row.appendChild(tags);
        sec.appendChild(row);
      });
      list.appendChild(sec);
    });
    scroll.appendChild(list);
    box.appendChild(scroll);

    var foot = el('div', 'net-panel-foot');
    var open = el('button', 'net-panel-open', '进入卡片');
    open.setAttribute('type', 'button');
    open.setAttribute('data-action', 'jump');
    open.setAttribute('data-arg', id);
    foot.appendChild(open);
    box.appendChild(foot);
    box.classList.add('on');

    // 字符数没超但公式/分点撑高的，也在真实排版后补一个「展开全部」
    requestAnimationFrame(function () {
      var cb = box.querySelector('.net-card-body');
      if (!cb || cb.classList.contains('expanded') || box.querySelector('.net-card-more')) return;
      if (cb.scrollHeight <= cb.clientHeight + 4) return;
      var wrap = cb.parentNode;
      var btn = el('button', 'net-card-more', '展开全部');
      btn.setAttribute('type', 'button');
      btn.addEventListener('click', function () {
        var on = cb.classList.toggle('expanded');
        btn.textContent = on ? '收起' : '展开全部';
      });
      wrap.appendChild(btn);
    });
  }

  // ---------------- 页面 ----------------
  function netLegend(edges) {
    var counts = {};
    edges.forEach(function (e) { counts[e.tag] = (counts[e.tag] || 0) + 1; });
    var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    var wrap = el('div', 'net-legend');
    tags.forEach(function (tag) {
      var b = el('button', 'net-legend-item' + (netHidden[tag] ? ' off' : ''));
      b.setAttribute('type', 'button');
      b.setAttribute('data-action', 'netLegend');
      b.setAttribute('data-arg', tag);
      var sw = el('span', 'net-legend-line');
      sw.style.borderTopColor = netTagColor(tag);
      sw.style.borderTopStyle = tag === '前置' ? 'solid' : (netTagMeta()[tag] && netTagMeta()[tag].directed ? 'solid' : 'dashed');
      b.appendChild(sw);
      b.appendChild(document.createTextNode(netTagLabel(tag)));
      b.appendChild(el('span', 'net-legend-count', String(counts[tag])));
      wrap.appendChild(b);
    });
    return wrap;
  }

  function netCatOptions() {
    var order = (BASE_SUBJ && Array.isArray(BASE_SUBJ.ORDER) && BASE_SUBJ.ORDER.length) ? BASE_SUBJ.ORDER.slice() : Object.keys(CATS || {});
    var sel = el('select', 'net-select');
    var all = el('option', null, '全部章节');
    all.value = 'all';
    sel.appendChild(all);
    order.forEach(function (k) {
      if (!CATS || !CATS[k]) return;
      var o = el('option', null, CATS[k]);
      o.value = k;
      sel.appendChild(o);
    });
    sel.value = netCat;
    sel.setAttribute('aria-label','网络章节');
    sel.addEventListener('change', function () {
      netStatus = '';
      netCat = sel.value || 'all';
      netSelected = netLens = netHover = null;
      netView.zoom = 1;
      netView.panX = 0; netView.panY = 0;
      renderApp();
    });
    return sel;
  }

  function renderNetwork() {
    // 切学科后旧章节键可能不存在：回落到全部
    if (netCat !== 'all' && (!CATS || !CATS[netCat])) netCat = 'all';
    if (netSelected && !netNodes.some(function (n) { return n.id === netSelected; })) netSelected = null;
    if (netRAF) { cancelAnimationFrame(netRAF); netRAF = 0; }
    if (netCanvas && netCanvas._ro) { try { netCanvas._ro.disconnect(); } catch (e) {} }
    netCanvas = null; netCtx = null;

    var wrap = el('section', 'network-view');
    var head = el('div', 'net-head');
    var ht = el('div', 'net-head-text');
    ht.appendChild(el('h1', 'net-title', '知识网络'));
    ht.firstChild.appendChild(contextHelp('help-network'));
    head.appendChild(ht);

    var actions = el('div', 'net-actions');
    var seg = el('div', 'net-seg');
    [['2d', '2D'], ['3d', '3D'], ['tree', '树状']].forEach(function (it) {
      var b = el('button', 'net-seg-btn' + (netMode === it[0] ? ' on' : ''), it[1]);
      b.setAttribute('type', 'button');
      b.setAttribute('data-action', 'netMode');
      b.setAttribute('data-arg', it[0]);
      seg.appendChild(b);
    });
    actions.appendChild(seg);
    var reset = el('button', 'net-btn', '重置视角');
    reset.setAttribute('type', 'button');
    reset.setAttribute('data-action', 'netReset');
    actions.appendChild(reset);
    var full = el('button', 'net-btn net-full-btn', netIsFullscreen() ? '退出全屏' : '全屏');
    full.setAttribute('type', 'button');
    full.setAttribute('data-action', 'netFull');
    actions.appendChild(full);
    head.appendChild(actions);
    wrap.appendChild(head);

    // 建图 + 指标（每次进入页面重建，切学科/章节后仍是最新）
    var g = netBuildGraph(DATA, REL, netTagMeta());
    netNodes = g.nodes;
    netEdges = g.edges;
    netSession = studySnapshot(netNodes);
    if (netLens) {
      if (netNodes.some(n=>n.id===netLens.id)) netLens.steps = netTrace(netEdges,netLens.id,netLens.kind);
      else netLens = null;
    }
    netMetrics(netNodes, netEdges);

    // 工具条
    var bar = el('div', 'net-bar');
    bar.appendChild(netCatOptions());
    bar.appendChild(netExplorer(netNodes.filter(n=>netCat==='all'||n.cat===netCat)));
    var lgBtn = el('button', 'net-btn net-legend-toggle', '图例');
    lgBtn.setAttribute('type', 'button');
    lgBtn.setAttribute('data-action', 'netLegendOpen');
    bar.appendChild(lgBtn);
    var stat = el('div', 'net-stat');
    const filters = studyFilters(netVisibleNodes(true));
    var visNodes = netVisibleNodes();
    var visEdges = netVisibleEdges(visNodes);
    if (netLens) {
      const names = {near:'邻接',before:'前置',after:'后继'};
      stat.appendChild(el('strong','',names[netLens.kind]+' · '+Math.max(...netLens.steps.values())+' 层'));
    }
    var roots = visNodes.filter(function (n) { return n.depth === 0 && n.desc >= 3; }).length;
    stat.appendChild(el('span', null, visNodes.length + ' 节点'));
    stat.appendChild(el('span', null, visEdges.length + ' 关系'));
    stat.appendChild(el('span', null, roots + ' 前置根'));
    bar.appendChild(stat);
    wrap.appendChild(bar);
    wrap.appendChild(filters);
    const bridges = !netLens && chapterBridges(netCat,netSession);
    if (bridges) wrap.appendChild(bridges);
    if (netSession) {
      const origin = netLens?.id || netSession.queue[0];
      if (origin) wrap.appendChild(studyRouteBox(origin));
    }

    // 画布舞台
    var stage = el('div', 'net-stage');
    var canvas = document.createElement('canvas');
    canvas.className = 'net-canvas';
    canvas.setAttribute('aria-label', '知识网络图');
    canvas.setAttribute('role', 'img');
    stage.appendChild(canvas);
    netLabelLayer = el('div', 'net-labels');
    netLabelLayer._pool = [];
    netSyncLabels._key = null;
    stage.appendChild(netLabelLayer);
    var hover = el('div', 'net-hover');
    stage.appendChild(hover);
    var panel = el('div', 'net-panel');
    const workspace = el('div','atlas-workspace');
    workspace.append(stage,panel);
    var legendWrap = el('div', 'net-legend-wrap');
    legendWrap.appendChild(netLegend(netLegendEdges(visNodes)));
    stage.appendChild(legendWrap);
    if (!visNodes.length) stage.appendChild(el('div','atlas-empty','本章暂无主干节点，请切换到 2D'));
    wrap.appendChild(workspace);

    // 无障碍：画布之外给一份可聚焦的关键节点列表（Tab 可达、Enter 跳转）
    var sr = el('div', 'net-sr');
    sr.appendChild(el('div', 'net-sr-title', '关键节点（键盘可达）'));
    visNodes.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 18).forEach(function (n) {
      var b = el('button', 'net-sr-item', netLabelText(n.title));
      b.setAttribute('type', 'button');
      b.setAttribute('data-action', 'jump');
      b.setAttribute('data-arg', n.id);
      sr.appendChild(b);
    });
    wrap.appendChild(sr);

    // 说明条：编码规则
    var app = document.getElementById('app');
    app.innerHTML = '';
    app.appendChild(wrap);
    netStage = stage;
    netCanvas = canvas;
    netCtx = canvas.getContext('2d');
    netResize();
    netBindCanvas();
    netPrepareLayout(true);
    netAnimStart = 0;
    if (!netRAF) netRAF = requestAnimationFrame(netDraw);
    if (netSelected && !netPanelHidden) netRenderPanel(netSelected);
  }

  // ---------------- 全屏 ----------------
  function netFullTarget() {
    return document.querySelector('.network-view');
  }

  function netIsFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || netFullMode === 'faux');
  }

  function netSyncFullButton() {
    var b = document.querySelector('[data-action="netFull"]');
    if (b) b.textContent = netIsFullscreen() ? '退出全屏' : '全屏';
  }

  function netAfterFullChange() {
    if (!document.querySelector('.network-view')) return;
    if (!document.fullscreenElement && !document.webkitFullscreenElement && netFullMode === 'native') netFullMode = null;
    netSyncFullButton();
    // 等浏览器完成 top-layer / 布局切换后再量一次画布
    setTimeout(function () {
      if (netResize()) { netPrepareLayout(true); netAnimStart = 0; }
      else { netPrepareLayout(false); }
    }, 80);
  }

  function netSetFauxFull(on) {
    netFullMode = on ? 'faux' : null;
    document.body.classList.toggle('net-fauxfull', !!on);
    netAfterFullChange();
  }

  function netExitFull() {
    if (netFullMode === 'faux') { netSetFauxFull(false); return; }
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) { try { ex.call(document); } catch (e) {} }
    }
    netFullMode = null;
    netAfterFullChange();
  }

  function netToggleFullscreen() {
    if (netIsFullscreen()) { netExitFull(); return; }
    var el = netFullTarget();
    if (!el) return;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { netSetFauxFull(true); return; }
    try {
      var p = req.call(el);
      netFullMode = 'native';
      if (p && p.then) p.catch(function () { netFullMode = null; netSetFauxFull(true); });
      else netAfterFullChange();
    } catch (e) {
      netFullMode = null;
      netSetFauxFull(true);
    }
  }

  // 浏览器原生全屏 / 伪全屏的退出与尺寸变化
  document.addEventListener('fullscreenchange', netAfterFullChange);
  document.addEventListener('webkitfullscreenchange', netAfterFullChange);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && netFullMode === 'faux') netSetFauxFull(false);
  });

  // 供 actions.mjs 调用
  function netSetMode(mode) {
    if (mode !== '2d' && mode !== '3d' && mode !== 'tree') return;
    if (netMode === mode) return;
    netMode = mode;
    netView.zoom = 1; netView.panX = 0; netView.panY = 0;
    netView.yaw = 0.6; netView.pitch = -0.35; netView.dist = 900;
    renderApp();
  }
  function netResetView() {
    netView.zoom = 1; netView.panX = 0; netView.panY = 0;
    netView.yaw = 0.6; netView.pitch = -0.35; netView.dist = 900;
    netPrepareLayout(true);
    netAnimStart = 0;
  }
  function netToggleTag(tag) {
    if (!tag) return;
    netHidden[tag] = !netHidden[tag];
    renderApp();
  }
  function netResetState() {
    netPanelHidden = false;
    netSession = null; netStudy = true; netStatus = '';
    netLens = null; netMode = '2d'; netCat = 'all'; netHidden = {}; netHover = null; netSelected = null; netFullMode = null;
    netView.zoom = 1; netView.panX = 0; netView.panY = 0;
    netView.yaw = 0.6; netView.pitch = -0.35; netView.dist = 900;
  }

  // 挂到全局（同一 IIFE 内可直接引用；显式挂 window 便于调试与界面探针）
  window.AthenaNetwork = {
    render: renderNetwork,
    setMode: netSetMode,
    select: netSelectNode,
    reset: netResetView,
    toggleTag: netToggleTag,
    resetState: netResetState,
    metrics: netMetrics,
    build: netBuildGraph,
    layout2d: netLayout2D,
    layout3d: netLayout3D,
    project3d: netProject3D,
    debug: function () { return { selected:netSelected, raf: netRAF, w: netSize.w, h: netSize.h, nodes: netNodes.length, screen: netScreen.length, mode: netMode, full: netFullMode, points: netScreen.slice(0, 6), point: function (id) { for (var i = 0; i < netScreen.length; i++) if (netScreen[i].id === id) return netScreen[i]; return null; } }; },
    paint: function () { netAnimStart = performance.now() - 800; netDraw(); }
  };
