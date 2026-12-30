  function card(id) { return DB.cards[id]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------------- 会话持久化（跨模块/刷新保持学习卡片） ----------------
  let presentedId = null;
  let extraBatch = false;
  function saveSession() {
    try { localStorage.setItem(sessionKey(), JSON.stringify({ day: todayStr(), cap: prefGet('dailyNew'), extraBatch, presentedId, deck: deck, pos: pos, frontier: frontier, pendingAdvance: pendingAdvance, seenAgain: seenAgain })); } catch (e) { warnStorageFailure(); }
  }
  function loadSession() {
    try {
      const raw = localStorage.getItem(sessionKey());
      if (raw) {
        const s = JSON.parse(raw);
        if (s && Array.isArray(s.deck) && s.deck.length > 0) {
          deck = s.deck.filter(function (id) { return DATA.some(function (f) { return f.id === id; }); });
          if (!deck.length) return false;
          const cap = prefGet('dailyNew');
          const day = todayStr();
          if ((s.day && s.day !== day) || (s.cap != null && s.cap !== cap)) return false;
          extraBatch = s.extraBatch === true && s.day === day && s.cap === cap && cap > 0;
          const room = Math.max(0, cap - (DB.log?.counts?.[day]?.n || 0));
          if (!extraBatch && deck.slice(Math.max(0,s.frontier|0)).filter(id=>card(id)?.state==='new').length > room) return false;
          pos = Math.max(0, Math.min(s.pos | 0, deck.length));
          frontier = Math.max(0, Math.min(s.frontier | 0, deck.length));
          // 已学完（pos 与 frontier 都越过队尾）的会话不恢复——返回 false 让 buildSession 重建，
          // 以纳入新到期的复习卡；否则会永远停留在「额度用完」旧队列，第二天到期的卡进不来
          if (frontier >= deck.length && pos >= frontier) {
            deck = []; pos = 0; frontier = 0; pendingAdvance = false;
            return false;
          }
          // 防御：pos 越过队尾但 frontier 未学完（不应发生），回退到队尾
          if (pos >= deck.length) pos = deck.length - 1;
          pendingAdvance = !!s.pendingAdvance;
          presentedId = s.day === day && pos === frontier && s.presentedId === deck[pos] ? deck[pos] : null;
          seenAgain = s.seenAgain || {};
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  // 旧版本（单学科）数据迁移到按学科命名的新键
  function migrateLegacy() {
    const pairs = [
      ['ms3_formula_srs_v1', 'math3_formula_srs_v1'],
      ['ms3_formula_session_v1', 'math3_formula_session_v1']
    ];
    pairs.forEach(function (p) {
      try {
        if (!localStorage.getItem(p[1]) && localStorage.getItem(p[0])) {
          localStorage.setItem(p[1], localStorage.getItem(p[0]));
        }
      } catch (e) {}
    });
    try {
      idbGet('ms3_formula_srs_v1').then(function (v) {
        if (v) idbGet('math3_formula_srs_v1').then(function (n) { if (!n) idbSet('math3_formula_srs_v1', v); }).catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }

  // ---------------- 打卡与坚持天数 ----------------
  function fmtDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function todayStr() { return fmtDate(new Date()); }
  function markReviewed(id) {
    if (!DB.log.daily) DB.log.daily = {};
    const t = todayStr();
    DB.log.daily[t] = (DB.log.daily[t] || 0) + 1;
    if (id) {
      if (!DB.log.detail) DB.log.detail = {};
      if (!DB.log.detail[t]) DB.log.detail[t] = {};
      DB.log.detail[t][id] = (DB.log.detail[t][id] || 0) + 1;
    }
    saveDB();
  }
  function todayReviewed() {
    const t = todayStr();
    // 「今天已学习 X 张」按去重卡片统计（DB.log.detail 记录每个卡 id 只出现一次），而不是每次评分累加
    const det = (DB.log && DB.log.detail && DB.log.detail[t]) || null;
    if (det && typeof det === 'object') {
      const keys = Object.keys(det).filter(function (id) { return Number(det[id]) > 0 && DATA.some(function (f) { return f.id === id; }); });
      return keys.length;
    }
    return (DB.log && DB.log.daily && DB.log.daily[t]) || 0;
  }

  // ---------------- 目标倒计时（原「考研倒计时」，目标名可编辑文本，便于考研后复用） ----------------
  // 经 prefGet：支持「本课 | 全局」作用域（可重叠项用户自选）
  function goalTitle() {
    const v = prefGet('goalTitle');
    return (typeof v === 'string' && v.trim()) ? v.trim() : GOAL_DEFAULT;
  }
  function examDateObj() {
    const s = prefGet('examDate') || '';
    if (s) {
      const d = new Date(s + 'T00:00:00');
      if (!isNaN(d.getTime())) return d;
    }
    return null;
  }
  function countdownDays() {
    const exam = examDateObj();
    if (!exam) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(0, Math.round((exam - today) / 86400000));
  }
  // 倒计时弹窗：每次打开应用都弹（仅在设置了目标日期时）
  function maybeShowCountdownPopup() {
    if (countdownDays() != null) showCountdownPopup();
  }
  function showCountdownPopup() {
    const d = countdownDays();
    if (d == null) return;
    const exam = examDateObj();
    const g = goalTitle();
    const modal = el('div', 'countdown-modal');
    const backdrop = el('div', 'countdown-backdrop');
    backdrop.setAttribute('data-action', 'countdown-close');
    modal.appendChild(backdrop);
    const card = el('div', 'countdown-card');
    card.appendChild(illus('countdown'));
    card.appendChild(el('div', 'countdown-title', d === 0 ? '今天是' + g + '日！' : '距离' + g + '还有'));
    if (d > 0) {
      const days = el('div', 'countdown-days');
      days.appendChild(el('span', 'countdown-num', String(d)));
      days.appendChild(el('span', 'countdown-unit', '天'));
      card.appendChild(days);
    }
    card.appendChild(el('p', 'muted', '目标日期：' + fmtDate(exam) + '（手动设置）'));
    if (d > 0 && d <= 30) {
      card.appendChild(el('p', 'countdown-tip', '已进入冲刺阶段：稳住节奏，坚持每天复习，优先攻克高频与薄弱知识点。'));
    }
    const ok = el('button', 'btn primary', '开始学习');
    ok.setAttribute('data-action', 'countdown-close');
    card.appendChild(ok);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  // ---------------- 统计与掌握度 ----------------
  function mastery(id) {
    const c = card(id);
    let score;
    if (c.state === 'new') {
      score = 0;
    } else {
      // 掌握度 = 稳定度 S 到目标 S_N 的比例（⚠️自设计：对数压缩，S 量纲而非半衰期 h 量纲，避免 h=90·S 放大导致虚高）
      //   学习/重学阶段用短时稳定度（FSRS 已在维护：Again 降、Good/Easy 不降，随评分真实变化）；复习阶段用长期稳定度。
      //   s = ln(1+S)/ln(1+S_N)，S≥S_N（毕业）即 100%；对数使「记忆强度增长先快后慢」、避免早期全 0。
      const S = (typeof c.stab === 'number' && c.stab > 0) ? c.stab : 0;
      const sN = targetS();
      const s = Math.max(0, Math.min(1, Math.log(1 + S) / Math.log(1 + sN)));
      score = Math.round(100 * s);
    }
    score = Math.max(0, Math.min(100, score));
    let label;
    if (isGraduated(c)) label = '毕业';
    else if (score < 10) label = '未学';
    else if (score < 25) label = '初学';
    else if (score < 45) label = '生疏';
    else if (score < 65) label = '巩固中';
    else if (score < 85) label = '已掌握';
    else if (score < 95) label = '熟练';
    else label = '稳固';
    return { pct: score, label: label };
  }

  // 当前可提取性 R（预测回忆概率，%）：与「掌握度」解耦，用于趋势图（实际 vs 预测同量纲）与卡面双维度
  function currentR(id) {
    const c = card(id);
    if (c.state !== 'review' || !(c.stab > 0)) return null;
    const days = Math.max(0, (Date.now() - (c.lastR || Date.now())) / DAY);
    return Math.round(fsrsRetention(days, c.stab) * 100);
  }

  function metaOf(id) { return (META && META[id]) || [3, '综合计算与应用']; }
  function pitfallOf(id) { return (PITFALL && PITFALL[id]) || ''; }
  function mnemOf(id) { return (MNEM && MNEM[id]) || ''; }
  function exampleOf(id) { return (EXAMPLES && EXAMPLES[id]) || null; }
  function examplesOf(id) { const ex = EXAMPLES && EXAMPLES[id]; if (!ex) return []; return Array.isArray(ex) ? ex : [ex]; }
  function relOf(id) { return (REL && REL[id]) || []; }
  function starText(n) {
    n = Math.max(1, Math.min(5, Math.round(n) || 3));
    let s = '';
    for (let i = 0; i < 5; i++) s += (i < n) ? '★' : '☆';
    return s;
  }
  function scheduleText(c) {
    if ((c.state === 'learning' || c.state === 'relearning')) return '这张卡会按学习安排再次出现，请按实际回忆情况评分';
    return '间隔 ' + c.ivl + ' 天后再复习';
  }
  function masteryDeltaText() {
    if (lastMasteryDelta == null) return '已记录';
    return '掌握度 ' + (lastMasteryDelta >= 0 ? '+' : '') + lastMasteryDelta;
  }

  // 记忆算法可视化：下次复习时间 + 掌握度趋势曲线 + 实际/预测遗忘曲线
  function fmtDayMs(ts) { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function svgText(tag, x, y, str, attrsExtra) {
    const t = svgEl(tag, Object.assign({ x: x, y: y, 'font-size': '9', fill: '#999' }, attrsExtra || {}));
    t.textContent = str;
    return t;
  }
  function nextReviewText(c) {
    if (c.state === 'new') return '待学习';
    if ((c.state === 'learning' || c.state === 'relearning')) {
      const min = Math.max(1, Math.round((c.due - Date.now()) / 60000));
      return '学习中 · 第 ' + ((c.step | 0) + 1) + ' 步（约 ' + min + ' 分钟后重现）';
    }
    return '下次复习：' + fmtDayMs(c.due) + '（间隔 ' + c.ivl + ' 天）';
  }
  // 掌握度趋势：面积+折线+网格+当前值（V2 设计 token，知识卡/错题共用）
  function svgMasteryTrend(id) { return svgTrendCore(card(id).hist || []); }
  function svgTrendCore(hist) {
    const wrap = el('div', 'chart-wrap chart-card');
    const head = el('div', 'chart-head');
    head.appendChild(el('span', 'chart-title', '掌握度趋势'));
    if (hist.length >= 2) {
      const last = hist[hist.length - 1];
      head.appendChild(el('span', 'chart-pill', last.m + '%'));
    }
    wrap.appendChild(head);
    head.appendChild(contextHelp('help-memory', '曲线记录每次评分后的掌握度；虚线表示目标 100%。'));
    if (hist.length < 2) {
      wrap.appendChild(el('p', 'muted chart-empty', hist.length ? '已有 1 条记录，再评分一次后显示趋势。' : '暂无评分记录。'));
      return wrap;
    }
    const minT = hist[0].t;
    const maxT = hist[hist.length - 1].t;
    const spanT = Math.max(1, (maxT - minT) || 1);
    const W = 320, H = 132, padL = 32, padR = 12, padT = 14, padB = 22;
    const X = function (t) { return padL + (t - minT) / spanT * (W - padL - padR); };
    const Y = function (m) { return padT + (1 - m / 100) * (H - padT - padB); };
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'chart-svg' });

    // 水平网格 + 刻度
    [0, 25, 50, 75, 100].forEach(function (m) {
      const y = Y(m);
      svg.appendChild(svgEl('line', {
        x1: padL, x2: W - padR, y1: y, y2: y,
        class: m === 100 ? 'chart-goal' : 'chart-grid'
      }));
      svg.appendChild(svgText('text', padL - 6, y + 3, String(m), {
        'text-anchor': 'end', class: 'chart-axis'
      }));
    });

    // 面积填充
    const areaD = 'M ' + X(hist[0].t) + ' ' + Y(0) +
      ' L ' + hist.map(function (p) { return X(p.t) + ' ' + Y(p.m); }).join(' L ') +
      ' L ' + X(maxT) + ' ' + Y(0) + ' Z';
    svg.appendChild(svgEl('path', { d: areaD, class: 'chart-area' }));

    // 折线
    const pts = hist.map(function (p) { return X(p.t) + ',' + Y(p.m); }).join(' ');
    svg.appendChild(svgEl('polyline', { points: pts, class: 'chart-line' }));

    // 数据点
    hist.forEach(function (p, i) {
      const isLast = i === hist.length - 1;
      const cEl = svgEl('circle', {
        cx: X(p.t), cy: Y(p.m), r: isLast ? 4 : 3,
        class: isLast ? 'chart-dot chart-dot-last' : 'chart-dot'
      });
      const tt = svgEl('title', {});
      tt.textContent = fmtDayMs(p.t) + ' · 掌握度 ' + p.m + '%';
      cEl.appendChild(tt);
      svg.appendChild(cEl);
    });

    // 横轴日期
    svg.appendChild(svgText('text', padL, H - 6, fmtDayMs(minT), { class: 'chart-axis' }));
    svg.appendChild(svgText('text', W - padR, H - 6, fmtDayMs(maxT), {
      'text-anchor': 'end', class: 'chart-axis'
    }));
    wrap.appendChild(svg);
    return wrap;
  }
  function memoryBox(id, hiddenClass) {
    const c = card(id);
    const box = el('div', 'memory-box' + (hiddenClass || ''));
    const head = el('div', 'memory-head');
    head.appendChild(el('div', 'memory-badge', '记忆状态')); head.appendChild(contextHelp('help-memory'));
    box.appendChild(head);
    box.appendChild(el('div', 'memory-sched', nextReviewText(c)));
    const metrics = el('div', 'memory-metrics');
    const m = mastery(id);
    const metric = function (label, value, progress) {
      const cell = el('div', 'memory-metric'); cell.appendChild(el('span', null, label)); cell.appendChild(el('strong', null, value));
      if (progress != null) { const bar = el('span', 'memory-meter'); bar.setAttribute('role','progressbar'); bar.setAttribute('aria-label',label); bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); bar.setAttribute('aria-valuenow',String(progress)); const fill=el('i'); fill.style.width=progress+'%'; bar.appendChild(fill); cell.appendChild(bar); }
      metrics.appendChild(cell);
    };
    metric('掌握度', m.pct + '%', m.pct);
    if (c.state === 'review') {
      const r = currentR(id);
      metric('可提取性', r == null ? '—' : r + '%', r);
      metric('稳定性', typeof c.stab === 'number' ? c.stab.toFixed(1) + ' 天' : '—', null);
      metric('难度', typeof c.diff === 'number' ? c.diff.toFixed(1) + ' / 10' : '—', null);
    }
    box.appendChild(metrics);
    box.appendChild(svgMasteryTrend(id));
    box.appendChild(revlogList(id));
    return box;
  }

  // 评分记录时间线（读 DB.log.revlogs 中本卡的条目，倒序显示最近 10 条）
  function revlogList(cid) {
    const all = ((DB.log && Array.isArray(DB.log.revlogs)) ? DB.log.revlogs : []).filter(function (e) { return e.cid === cid; });
    const box = el('details', 'revlog-box');
    box.appendChild(el('summary', 'revlog-title', '评分记录' + (all.length ? ' · ' + all.length + ' 次' : '')));
    if (!all.length) {
      box.appendChild(el('div', 'revlog-empty muted', '暂无评分记录'));
      return box;
    }
    const ordered = all.slice().sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    const RATING_LABELS = ['再来一次', '困难', '良好', '简单'];
    const WRONG_LABELS = ['不会', '思路错', '算错', '会做对'];
    const STATE_LABELS = { 0: '新学', 1: '学习中', 2: '复习', 3: '重学' };
    ordered.slice(0, 10).forEach(function (e) {
      const row = el('div', 'revlog-row');
      const d = new Date(e.t || 0);
      row.appendChild(el('span', 'revlog-date', fmtDate(d).slice(5) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')));
      const rIdx = (e.r >= 1 && e.r <= 4) ? e.r - 1 : 2;
      const label = (e.k === 'w' ? WRONG_LABELS : RATING_LABELS)[rIdx];
      row.appendChild(el('span', 'revlog-rating r' + rIdx, label));
      const notes = [];
      if (e.st != null && STATE_LABELS[e.st]) notes.push(STATE_LABELS[e.st]);
      if (typeof e.ivl === 'number' && e.ivl > 0) notes.push('间隔 ' + e.ivl + ' 天');
      row.appendChild(el('span', 'revlog-note muted', notes.join(' · ')));
      box.appendChild(row);
    });
    if (ordered.length > 10) box.appendChild(el('div', 'revlog-more muted', '…以及更早 ' + (ordered.length - 10) + ' 条'));
    return box;
  }

  // 科目平均掌握度：按重要度加权。★1 权重 1、★2 1.5、★3 2、★4 2.5、★5 3，
  // 让高重要度卡（考频高、网络中心、关联多）对「这科到底学得怎样」更有发言权；
  // 没有重要度表时所有卡同权，退回旧口径。
  function masteryWeight(id) {
    const e = (typeof importanceOf === 'function') ? importanceOf(id, currentSubjectId) : null;
    const k = (e && e.k >= 1 && e.k <= 5) ? e.k : 3;
    return 0.5 + 0.5 * k;
  }
  function stats() {
    const now = Date.now();
    const repairs = new Set(repairRead().map(row=>row.id));
    let due = 0, learn = 0, review = 0, fresh = 0, mature = 0, pctSum = 0, wSum = 0;
    DATA.forEach(function (f) {
      const c = card(f.id);
      const w = masteryWeight(f.id);
      pctSum += mastery(f.id).pct * w;
      wSum += w;
      if (c.state === 'new') fresh++;
      else if ((c.state === 'learning' || c.state === 'relearning')) { learn++; }
      else { if (c.due <= now || repairs.has(f.id)) due++; else { review++; if (isGraduated(c)) mature++; } }
    });
    return { due: due, learn: learn, review: review, fresh: fresh, mature: mature, total: DATA.length, avg: Math.round(pctSum / Math.max(1, wSum)) };
  }

  // 记忆算法相关指标（供统计页可视化）
  function avgCurrentR() {
    let s = 0, n = 0;
    DATA.forEach(function (f) { const r = currentR(f.id); if (r != null) { s += r; n++; } });
    return n ? Math.round(s / n) : 0;
  }
  function graduatedCount() { return DATA.filter(function (f) { return isGraduated(card(f.id)); }).length; }
  function totalLapses() { return DATA.reduce(function (a, f) { return a + (card(f.id).lapses || 0); }, 0); }
  function stateCounts() {
    let fresh = 0, learn = 0, review = 0, grad = 0;
    DATA.forEach(function (f) {
      const c = card(f.id);
      if (c.state === 'new') fresh++;
      else if ((c.state === 'learning' || c.state === 'relearning')) learn++;
      else { review++; if (isGraduated(c)) grad++; }
    });
    return { fresh: fresh, learn: learn, review: review, grad: grad };
  }
  // 记忆强度相关指标（供统计页可视化）
  function cardHalflife(c) { return (c.state === 'review' && typeof c.stab === 'number') ? fsrsHalflife(c.stab) : 0; }
  // 毕业目标稳定度 S（天）：卡片稳定度达到该值即视为「毕业/稳固」——语义为「停止复习后仍能 ≥90% 记得」的天数。
  // 开「与目标倒计时挂钩」：目标 S = 剩余天数（下限 TARGET_MIN_DAYS），等价要求目标日可提取性 ≥ TARGET_CONFIDENCE（90%）。
  //   因 R(S,S)=0.9，S 目标数值即「距目标天数」，直观合理（不再用半衰期 h=90·S，避免 120 天目标被显示成 1 万多天）。
  // 关「挂钩」：回退到用户手动填的固定目标稳定度（默认 90 天）。
  function targetS() {
    const manual = prefGet('targetS');
    const m = (typeof manual === 'number' && isFinite(manual)) ? manual : TARGET_S_DEFAULT;
    if (!targetLinked()) return m;
    const days = countdownDays();
    if (days == null) return m;
    return Math.max(TARGET_MIN_DAYS, days);
  }
  // 是否与目标倒计时挂钩（用于记忆框/设置页文案）
  function targetLinked() { return prefGet('targetLinkExam') !== false && countdownDays() != null; }
  // 期望保留率（FSRS 安排间隔的目标保留率）：设置可调 0.80–0.98，默认 0.90（官方默认工作点）。
  // 只影响间隔计算（下次复习排多远），不影响毕业判据与掌握度。
  function desiredRetention() {
    const v = prefGet('fdr');
    return (typeof v === 'number' && v >= 0.8 && v <= 0.98) ? v : 0.9;
  }
  function bareRecallOn() { return !!prefGet('bareRecall'); }
  function isGraduated(c) { return c.state === 'review' && (typeof c.stab === 'number' ? c.stab : 0) >= targetS(); }

  // 学习计时：应用前台可见期间按天累计时长（DB.log.studyTime['yyyy-mm-dd'] = 毫秒）。
  // 结算点：每 15 秒 tick + 切后台/关页（actions.mjs 在 flush 落盘前先结算，顺序不可换）。
  function todayStudySec() { const t = todayStr(); return (DB && DB.log && DB.log.studyTime && DB.log.studyTime[t]) || 0; }
  function todayStudyMin() { return Math.round(todayStudySec() / 60000); }
  // 每日完成量分类计数（新学 n / 复习 r / 错题重做 w），供统计页学习报告聚合
  function bumpCount(kind) {
    if (!DB || !DB.log) return;
    if (!DB.log.counts) DB.log.counts = {};
    const t = todayStr();
    const c = (DB.log.counts[t] = DB.log.counts[t] || { n: 0, r: 0, w: 0 });
    c[kind] = (c[kind] || 0) + 1;
  }
  let studyTickLast = Date.now();
  let continuousSince = Date.now();  // 连续前台起点（切后台即重置）
  let lastBreakNudgeMs = 0;          // 上次「起身休息」提示时刻
  let nightNudged = false;           // 本次会话是否已提示过深夜睡眠
  function settleStudyTime() {
    const now = Date.now();
    const visible = (typeof document !== 'undefined' && document.visibilityState === 'visible');
    if (DB && visible) {
      const delta = now - studyTickLast;
      if (delta >= 5000) { // 不足 5 秒不记账；休眠/挂起后不巨量补记（单次上限 60 秒）
        if (!DB.log.studyTime) DB.log.studyTime = {};
        const t = todayStr();
        DB.log.studyTime[t] = (DB.log.studyTime[t] || 0) + Math.min(delta, 60000);
        saveDirty = true; // 有新内容待落盘（pagehide 兜底 flush 依赖此标记）
        saveKeepTimestamp = false; // 前台时长是真实变动，不能被规范化回写掩盖。
      }
      // 节律提示：连续学习约 50 分钟，温和提醒起身休息（脚手架，非强制）
      if (now - continuousSince >= 50 * 60000 && now - lastBreakNudgeMs >= 50 * 60000) {
        lastBreakNudgeMs = now;
        try { toast('已连续学习约 50 分钟——起身远眺 5 分钟再回来，专注与巩固都会更好。'); } catch (e) {}
      }
      // 深夜提示：23 点后每次会话提醒一次（「学前睡好编码、学后睡够巩固」，A 级证据）
      const hour = new Date(now).getHours();
      if (!nightNudged && (hour >= 23 || hour < 5)) {
        nightNudged = true;
        try { toast('睡眠是记忆巩固的最后一道工序——今晚早睡，比熬夜多刷十张卡更值。'); } catch (e) {}
      }
    } else {
      continuousSince = now; // 切后台：连续计时清零
      lastBreakNudgeMs = 0;
    }
    studyTickLast = now;
  }

  // 卡面「存储强度」文本：以稳定度 S（天）为准（毕业/掌握度均按 S 判），半衰期 h 仅作「遗忘到 50% 耗时」参考展示
  function memoryStrengthText(c) {
    if (c.state !== 'review') return '';
    const h = cardHalflife(c);
    return '存储强度 S=' + (c.stab || 0).toFixed(1) + '天（半衰期 h=' + h.toFixed(1) + '天，仅供参考）' + (isGraduated(c) ? ' · ✔已毕业' : '');
  }

  // 学习毕业：毕业时用「当前稳定度」（可能已被短时记忆 / 学习期遗忘压低）确定间隔
  function graduateReview(c, stab) {
    c.grad = 1; c.reps = 1; c.state = 'review';
    c.stab = Math.max(FSRS_S_MIN, (typeof stab === 'number') ? stab : c.stab);
    c.ivl = fsrsInterval(c.stab, desiredRetention());
    c.due = dayStart(Date.now()) + c.ivl * DAY;
  }

  // 学习阶段：时间步进（新卡 Learning 1 分钟 → 10 分钟）；复习遗忘进入 Relearning（10 分钟一步，FSRS-6 默认）
  const STEP_MS = [60 * 1000, 10 * 60 * 1000];
  const LAST_STEP = 1;                    // learning：第 1 步为最后一步（Good 过此步毕业）
  const RELEARN_MS = [10 * 60 * 1000];    // FSRS-6 relearning_steps = ['10m']
  const RELEARN_LAST_STEP = 0;            // relearning：仅 1 步（索引 0）
  // 四档评分：0 = 忘记(Again)；1 = 困难(Hard)；2 = 良好(Good)；3 = 简单(Easy)
  // 调度状态机在 src/sched.mjs（与错题卡共用），这里只注入知识卡差异：
  // 学习步 1 分钟 → 10 分钟，重学 10 分钟一步；Again 回第 0 步，Hard 前进不毕业，Good 越过最后一步毕业。
  const LEARN_SCHED = {
    stepsLearn: STEP_MS,
    stepsRelearn: RELEARN_MS,
    lastLearnStep: LAST_STEP,
    lastRelearnStep: RELEARN_LAST_STEP,
    learningDue: function (now, steps, step) { return now + steps[step]; },
    relearnDue: function (now) { return now + RELEARN_MS[0]; },
    graduate: graduateReview,
    reviewIvl: function (c) { return fsrsInterval(c.stab, desiredRetention()); }
  };
  function applyRatingToCard(c, rating) { applySchedRating(c, rating, LEARN_SCHED); }

  function applyRating(id, rating) { applyRatingToCard(card(id), rating); }

  // ---------------- 评分日志（FSRS 训练数据地基） ----------------
  // 每次评分记一条 {t, cid, r(1-4), st(评分前状态), ivl(本次调度间隔), k(类型)}——
  // 对齐 FSRS 优化器的复习日志格式：将来数据量足够时可用复习历史训练个人化参数。
  // 撤销评分会移除对应记录并保留撤销标记；上限 4 万条，跨设备合并尊重撤销。
  let lastRevlogTimestamp = 0;
  function pushRevlog(cid, ratingIdx, stateBefore, ivlAfter, kind) {
    if (!DB || !DB.log) return;
    if (!Array.isArray(DB.log.revlogs)) DB.log.revlogs = [];
    const previous = DB.log.revlogs.length ? Number(DB.log.revlogs[DB.log.revlogs.length - 1].t) || 0 : 0;
    lastRevlogTimestamp = Math.max(Date.now(), lastRevlogTimestamp + 1, previous + 1);
    const entry = {
      t: lastRevlogTimestamp,
      cid: cid,
      r: ratingIdx + 1, // FSRS 四档：1=Again … 4=Easy
      st: stateBefore === 'new' ? 0 : (stateBefore === 'learning' ? 1 : (stateBefore === 'relearning' ? 3 : 2)),
      ivl: (typeof ivlAfter === 'number' && isFinite(ivlAfter)) ? Math.round(ivlAfter) : 0,
      k: kind || 'k'
    };
    DB.log.revlogs.push(entry);
    if (DB.log.revlogs.length > 40000) DB.log.revlogs.splice(0, DB.log.revlogs.length - 40000);
    return entry;
  }

  // 预览：选择某个评分档后，距下次复习/重现的时长（用克隆卡跑一遍正版逻辑，不动真实数据）
  function previewNextTime(id, rating) {
    const clone = Object.assign({}, card(id));
    applyRatingToCard(clone, rating);
    // 毕业后按「自然日」展示整天间隔（与 due 对齐自然日一致，避免显示 0.2 天这种误导）；
    // 学习/重学阶段仍按精确分钟（1 分钟 / 10 分钟步进）展示。
    if (clone.state === 'review' && clone.ivl >= 1) return clone.ivl * DAY;
    return clone.due - Date.now(); // 毫秒
  }
  function fmtPreview(ms) {
    if (!(ms > 0)) return '即刻';
    const min = ms / 60000;
    if (min < 90) return Math.max(1, Math.round(min)) + ' 分钟';
    const days = min / 1440;
    return Math.round(days * 10) / 10 + ' 天';
  }

  // ---------------- 视图状态 ----------------
  let currentView = 'learn';
  let currentModule = 'cards'; // 一级界面：cards(知识卡) | wrong(错题本) | act(行动)
  let deck = [];
  let pos = 0;
  let frontier = 0;
  let pendingAdvance = false;
  let lastMasteryDelta = null;
  let lastRatingUndo = null;
  let seenAgain = {};
  let quiz = null;
  let mapCat = null, mapSel = null;
  let heatSel = null;
  let mapScale = 1;
  let mapTx = 0, mapTy = 0;
  let mapDragMoved = false;
  // 题库（bank.mjs）会话状态：题型/知识点/难度/年份·卷/频率/搜索/详情/只看未入错题。
  // 科目范围不在这里——t17 起题库恒等于全局学科选择器（currentSubjectId）；
  // 频率按当前科题型在题库内出现的实际次数计算。
  // ⚠️ 所有 src/*.mjs 拼在同一个 IIFE 里，bank.mjs 内不得重复声明这些变量。
  let bankType = 'all';
  let bankTag = 'all';
  let bankStar = 'all';
  let bankFrequency = 'all';
  let bankYear = ''; // t14：年份/卷（'' = 全部；同一年有多份来源时值为 '年份|来源'）
  let bankQuery = '';
  let bankSort = 'year';      // 题库列表排序键：year / no / star / frequency
  let bankSortDir = 'desc';   // desc（倒序）/ asc（正序）
  let bankOpen = null;
  let bankOnlyWrong = false;

  // 会话级状态一键重置（切换学科 / 导入数据时调用）。
  // ⚠️ 新增会话级可变量时必须在这里同步补上——此前 switchSubject 与 importDB 各自维护
  // 手工清单且互有遗漏（导入换科后错题队列/导图状态残留），统一到这里避免再漏。
  function resetSessionState() {
    presentedId = null;
    deck = []; pos = 0; frontier = 0; pendingAdvance = false;
    lastMasteryDelta = null; lastRatingUndo = null; seenAgain = {}; quiz = null;
    mapCat = null; mapSel = null; mapScale = 1; mapTx = 0; mapTy = 0; mapDragMoved = false; heatSel = null;
    browseCat = 'all'; browseQuery = ''; browseExpanded = {}; browseMastery = 'all'; browseStars = 'all';
    wrongDeck = []; wrongFrontier = 0; wrongPos = 0; wrongExpanded = {}; wrongJumpId = null;
    // 题库（bank.mjs）：题型/知识点/难度/年份·卷/频率/搜索/详情状态（科目范围随全局学科选择器，无需复位）
    bankType = 'all'; bankTag = 'all'; bankStar = 'all'; bankFrequency = 'all'; bankYear = '';
    bankQuery = ''; bankSort = 'year'; bankSortDir = 'desc'; bankOpen = null; bankOnlyWrong = false; bankListScrollY = 0;
    // 知识网络：切学科/重置会话时回到默认视角，避免沿用上一科的章节过滤
    if (typeof netResetState === 'function') netResetState();
  }

  // ---------------- 通用 DOM ----------------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // 软件键盘可能只缩小可视视口；输入弹窗随可见区域调整，不干预双指缩放。
  function observeModalViewport() {
    const view = window.visualViewport;
    if (!view || typeof view.addEventListener !== 'function') return;
    let queued = false;
    function sync() {
      queued = false;
      const root = document.documentElement;
      const active = document.activeElement;
      const isText = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
      let modal = isText && typeof active.closest === 'function' ? active.closest('.map-modal') : null;
      // 键盘收起动画尚未结束时，即使输入框失焦也避免弹窗跳动。
      if (!modal && root.hasAttribute('data-modal-viewport')) modal = document.querySelector('.map-modal');
      const shrunk = view.height > 0 && window.innerHeight - view.height > 100;
      if (!modal || !shrunk || view.scale > 1.05) {
        root.removeAttribute('data-modal-viewport');
        ['top', 'left', 'width', 'height'].forEach(function (k) { root.style.removeProperty('--modal-vv-' + k); });
        return;
      }
      root.setAttribute('data-modal-viewport', '');
      root.style.setProperty('--modal-vv-top', Math.max(0, view.offsetTop) + 'px');
      root.style.setProperty('--modal-vv-left', Math.max(0, view.offsetLeft) + 'px');
      root.style.setProperty('--modal-vv-width', view.width + 'px');
      root.style.setProperty('--modal-vv-height', view.height + 'px');
    }
    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(sync);
    }
    document.addEventListener('focusin', queue);
    document.addEventListener('focusout', queue);
    view.addEventListener('resize', queue);
    view.addEventListener('scroll', queue);
    window.addEventListener('resize', queue);
  }

  // 行动模块共用浮层外壳；各业务仍自行负责内容、保存和关闭后的状态。
  function createModalShell(modalClass, cardClass, onDismiss) {
    const modal = el('div', 'map-modal' + (modalClass ? ' ' + modalClass : ''));
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.addEventListener('click', function () {
      modal.remove();
      if (onDismiss) onDismiss();
    });
    modal.appendChild(backdrop);
    const card = el('div', 'map-modal-card' + (cardClass ? ' ' + cardClass : ''));
    return { modal: modal, card: card };
  }

  function texEl(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) renderTex(e, text);
    return e;
  }

  // 插画（assets/ 下的空状态/弹窗配图，WebP 格式——PNG 原稿已删除）
  function illus(name) {
    const img = document.createElement('img');
    img.src = 'assets/' + name + '.webp';
    img.className = 'illus';
    img.alt = '';
    return img;
  }

  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = el('div', 'toast'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  // ---------------- 应用壳（ACT §1.3）----------------
  // 一级模块：主页/学习/错题/行动/统计/原理/设置。桌面左侧栏 + 移动 Dock。
  const SHELL_NAV = [
    { id: 'home', label: '主页', icon: 'home', action: 'nav', arg: 'home' },
    { id: 'cards', label: '学习', icon: 'deck', action: 'module', arg: 'cards' },
    { id: 'wrong', label: '错题', icon: 'wrong', action: 'module', arg: 'wrong' },
    { id: 'network', label: '网络', icon: 'graph', action: 'nav', arg: 'network' },
    { id: 'act', label: '行动', icon: 'act', action: 'module', arg: 'act', accent: '2' },
    { id: 'mile', label: '里程碑', icon: 'mile', action: 'nav', arg: 'mile', accent: '2' },
    { id: 'stats', label: '统计', icon: 'chart', action: 'nav', arg: 'statistics' },
    { id: 'principle', label: '原理', icon: 'cap', action: 'nav', arg: 'principle' },
    { id: 'appHelp', label: '帮助', icon: 'help', action: 'nav', arg: 'appHelp' },
    { id: 'settings', label: '设置', icon: 'sliders', action: 'nav', arg: 'settings' }
  ];

  // 由 currentView/currentModule 推导壳层高亮项（统计/设置/原理/主页用 view 判定）
  function shellModuleId() {
    if (currentView === 'home') return 'home';
    if (currentView === 'settings') return 'settings';
    if (currentView === 'statistics') return 'stats';
    if (currentView === 'principle') return 'principle';
    if (currentView === 'appHelp') return 'appHelp';
    if (currentView === 'mile') return 'mile';
    if (currentView === 'network') return 'network';
    if (currentView === 'bank') return 'cards';
    if (currentModule === 'wrong') return 'wrong';
    if (currentModule === 'act') return 'act';
    return 'cards';
  }

  function highlightShell() {
    const id = shellModuleId();
    document.querySelectorAll('[data-shell]').forEach(function (b) {
      const active = b.getAttribute('data-shell') === id;
      b.classList.toggle('active', active);
      if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    const location = document.querySelector('.workspace-location');
    if (location) {
      const names = { home: '今日', cards: '学习', wrong: '错题本', network: '知识网络', stats: '统计', act: '行动', mile: '里程碑', principle: '原理', appHelp: '帮助', settings: '设置' };
      location.textContent = names[id] || '';
    }
  }

  // 渲染二级导航（随一级界面切换）；吸顶定位紧贴 sticky header 下方，
  // 并把「header+subnav」总高写入 CSS 变量 --chrome-h（原理页目录等使用）
  function renderSubnav() {
    const sub = document.getElementById('subnav');
    if (!sub) return;
    sub.innerHTML = '';
    // 主页/设置/原理/里程碑无二级导航（里程碑筛选在页内）
    if (currentView === 'home' || currentView === 'settings' || currentView === 'principle' || currentView === 'appHelp' || currentView === 'mile' || currentView === 'network') {
      sub.style.top = '0px';
      document.documentElement.style.setProperty('--chrome-h', '0px');
      highlightShell();
      syncFocusReminder();
      return;
    }
    const items = currentModule === 'wrong'
      ? [['wrong', '重做'], ['wrongQuiz', '自测'], ['wrongBrowse', '浏览'], ['wrongStats', '统计']]
      : currentModule === 'act'
        ? [['actFocus', '专注链'], ['actPlan', '计划'], ['actHabit', '习惯树'], ['actHelp', '帮助']]
        : [['learn', '卡片'], ['browse', '浏览'], ['quiz', '自测'], ['bank', '题库'], ['statistics', '统计'], ['help', '向导']];
    const icons = currentModule === 'wrong'
      ? { wrong: 'wrong', wrongQuiz: 'pencil', wrongBrowse: 'search', wrongStats: 'chart' }
      : currentModule === 'act'
        ? { actPlan: 'act', actHabit: 'habit', actFocus: 'act', actHelp: 'help' }
        : { learn: 'deck', browse: 'search', quiz: 'pencil', bank: 'bank', statistics: 'chart', help: 'help' };
    // 「错题自测」是错题模块的二级视图（currentModule='wrong' + currentView='quiz'，与 src/wrong.mjs 的
    // wrongQuizEntry 同一状态对）：高亮必须映射到自己的那一项，否则自测进行时四项全部不高亮。
    const activeKey = (currentModule === 'wrong' && currentView === 'quiz') ? 'wrongQuiz' : currentView;
    items.forEach(function (it) {
      const b = el('button', 'nav-btn sub-btn' + (activeKey === it[0] ? ' active' : ''));
      b.appendChild(icon(icons[it[0]]));
      b.appendChild(document.createTextNode(' ' + it[1]));
      b.setAttribute('data-action', 'nav');
      b.setAttribute('data-arg', it[0]);
      sub.appendChild(b);
    });
    const header = document.querySelector('header');
    const headerH = header ? header.offsetHeight : 0;
    sub.style.top = headerH + 'px';
    document.documentElement.style.setProperty('--chrome-h', (headerH + sub.offsetHeight) + 'px');
    highlightShell();
    // 悬浮提醒跟随壳层每次重渲染同步：专注/预约进行时，浏览、统计等任意视图都能看到剩余时间
    // （focus.mjs 内的 1s 定时器负责走秒，这里负责即时增删，避免视图切换后残留/滞后）
    syncFocusReminder();
  }

  function syncFocusReminder() {
    if (typeof focusReminderSync === 'function') {
      try { focusReminderSync(Date.now(), false); } catch (e) { /* 提醒失败不影响导航渲染 */ }
    }
  }

  // 视口旋转、字体加载和安全区变化都可能改变壳层高度；不必重绘内容。
  let shellGeometryQueued = false;
  function syncShellGeometry() {
    const header = document.querySelector('header');
    const sub = document.getElementById('subnav');
    const dock = document.getElementById('dock');
    const headerH = header ? header.offsetHeight : 0;
    const hasSubnav = sub && sub.childElementCount > 0;
    if (sub) sub.style.top = (hasSubnav ? headerH : 0) + 'px';
    const root = document.documentElement;
    const chrome = (hasSubnav ? headerH + sub.offsetHeight : 0) + 'px';
    const dockH = (dock ? dock.offsetHeight : 0) + 'px';
    if (root.style.getPropertyValue('--chrome-h') !== chrome) root.style.setProperty('--chrome-h', chrome);
    if (root.style.getPropertyValue('--dock-h') !== dockH) root.style.setProperty('--dock-h', dockH);
    root.style.setProperty('--app-header-height', headerH + 'px');
    root.style.setProperty('--app-subnav-height', (hasSubnav ? sub.offsetHeight : 0) + 'px');
    if (typeof focusReminderEl !== 'undefined' && focusReminderEl && typeof focusReminderPlace === 'function') focusReminderPlace(focusReminderEl);
  }
  function queueShellGeometry() {
    if (shellGeometryQueued) return;
    shellGeometryQueued = true;
    requestAnimationFrame(function () {
      shellGeometryQueued = false;
      syncShellGeometry();
    });
  }
  function observeShellGeometry() {
    window.addEventListener('resize', queueShellGeometry);
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(queueShellGeometry);
      [document.querySelector('header'), document.getElementById('subnav'), document.getElementById('dock')]
        .forEach(function (node) { if (node) observer.observe(node); });
    }
    queueShellGeometry();
  }

  // 移动端底部 Dock：主页、学习、错题、行动；其他页面从顶部菜单进入。
  function renderDock() {
    const dock = document.getElementById('dock');
    if (!dock) return;
    dock.innerHTML = '';
    const shellId = shellModuleId();
    ['home', 'cards', 'wrong', 'act'].map(function (id) {
      return SHELL_NAV.filter(function (x) { return x.id === id; })[0];
    }).filter(Boolean).forEach(function (m) {
      const b = el('button', 'dock-btn' + (shellId === m.id ? ' active' : ''));
      b.appendChild(icon(m.icon));
      b.appendChild(document.createTextNode(m.id === 'home' ? '今日' : m.label));
      b.setAttribute('data-shell', m.id);
      b.setAttribute('data-action', m.action);
      b.setAttribute('data-arg', m.arg);
      if (m.accent) b.setAttribute('data-accent', m.accent);
      dock.appendChild(b);
    });
    // 非底栏页面在顶部菜单标识当前位置。
    const moreActive = ['home', 'cards', 'wrong', 'act'].indexOf(shellId) < 0;
    const menu = document.getElementById('menuToggle');
    if (menu) {
      menu.classList.toggle('is-current', moreActive);
      if (moreActive) menu.setAttribute('aria-current', 'page');
      else menu.removeAttribute('aria-current');
    }
    // 实测 Dock 高度写入 CSS 变量：吸附评分栏贴着 Dock 顶对齐（无缝、不留缝、不遮挡）
    queueShellGeometry();
    highlightShell();
  }

  function renderApp() {
