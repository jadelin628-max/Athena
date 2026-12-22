  function snapshotMastery() {
    if (!DB || !DATA) return;
    const t = todayStr();
    if (!DB.log.mastery) DB.log.mastery = {};
    if (DB.log.mastery[t] == null) {
      const s = stats();
      DB.log.mastery[t] = s.avg;
      if (!DB.log.metrics) DB.log.metrics = {};
      DB.log.metrics[t] = {
        avg: s.avg,                 // 平均掌握度（存储强度）
        avgR: avgCurrentR(),        // 平均当前可提取性 R
        due: s.due,                 // 待复习
        grad: graduatedCount(),     // 毕业卡数
        lapses: totalLapses(),      // 累计遗忘
        newCt: s.fresh, learn: s.learn, review: s.review,
        total: DATA.length
      };
      saveDB();
    }
  }

  // 统计页折线图（从每日 metrics 快照画一条趋势线，含图例/最新值）
  function sparkTrend(title, items, color, unit, fixedMax) {
    const box = el('div', 'stat-card chart-card');
    const head = el('div', 'chart-head');
    head.appendChild(el('span', 'chart-title', title));
    if (items.length) head.appendChild(el('span', 'chart-pill', items[items.length - 1].value + (unit || '')));
    const range = items.length ? items[0].label + ' — ' + items[items.length - 1].label : '暂无记录';
    head.appendChild(el('span', 'chart-range', range));
    box.appendChild(head);
    if (items.length < 2) { box.appendChild(illus('empty-stats')); box.appendChild(el('p', 'muted', items.length ? '数据积累中——每天打开应用记录一次，几天后显示趋势。' : '暂无数据，产生学习记录后可查看趋势。')); return box; }
    const W = 680, H = 150, pad = 30;
    const vals = items.map(function (i) { return i.value; });
    let mn = (fixedMax != null) ? 0 : Math.min.apply(null, vals);
    let mx = (fixedMax != null) ? fixedMax : Math.max.apply(null, vals);
    if (mx - mn < 1e-6) { mn -= 1; mx += 1; }
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', class: 'chart-svg' });
    [mn, (mn + mx) / 2, mx].forEach(function (v) {
      const y = H - pad - (v - mn) / (mx - mn) * (H - 2 * pad);
      svg.appendChild(svgEl('line', { x1: pad, x2: W - pad, y1: y, y2: y, class: 'chart-grid' }));
      svg.appendChild(svgText('text', pad - 4, y + 3, String(Math.round(v)), { 'text-anchor': 'end', class: 'chart-axis' }));
    });
    const pts = items.map(function (i, idx) {
      return [pad + idx * (W - 2 * pad) / (items.length - 1), H - pad - (i.value - mn) / (mx - mn) * (H - 2 * pad)];
    });
    // 面积 + 折线
    const areaD = 'M ' + pts[0][0] + ' ' + (H - pad) + ' L ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ') + ' L ' + pts[pts.length - 1][0] + ' ' + (H - pad) + ' Z';
    svg.appendChild(svgEl('path', {
      d: areaD, class: 'chart-area',
      style: 'fill: color-mix(in srgb, ' + (color === '#D4537E' ? 'var(--accent-2)' : 'var(--accent)') + ' 12%, transparent)'
    }));
    svg.appendChild(svgEl('path', {
      d: 'M ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L '),
      fill: 'none', class: 'chart-line',
      style: 'stroke: ' + (color === '#D4537E' ? 'var(--accent-2)' : 'var(--accent)')
    }));
    pts.forEach(function (p) {
      svg.appendChild(svgEl('circle', {
        cx: p[0], cy: p[1], r: '2.5', class: 'chart-dot',
        style: 'stroke: ' + (color === '#D4537E' ? 'var(--accent-2)' : 'var(--accent)')
      }));
    });
    const li = [0, Math.floor((items.length - 1) / 2), items.length - 1];
    li.forEach(function (idx, j) {
      const x = pts[idx][0];
      svg.appendChild(svgText('text', x, H - 4, items[idx].label, Object.assign(
        { class: 'chart-axis' },
        j === li.length - 1 ? { 'text-anchor': 'end' } : (j === 0 ? {} : { 'text-anchor': 'middle' })
      )));
    });
    box.appendChild(svg);
    return box;
  }

  // ---------------- 学习报告（日/周/月/年聚合） ----------------
  let reportPeriod = 'day'; // 会话内状态，不持久化
  let heatWeeksExpanded = false; // 学习日历：紧凑 8 周 ↔ 展开 26 周
  const REPORT_PERIODS = [['day', '日报'], ['week', '周报'], ['month', '月报'], ['year', '年报']];
  const REPORT_DAYS = { day: 1, week: 7, month: 30, year: 365 };

  function fmtStudyMs(ms) {
    const min = Math.round(ms / 60000);
    if (min < 1) return '0 分钟';
    if (min < 60) return min + ' 分钟';
    return Math.floor(min / 60) + ' 小时 ' + (min % 60) + ' 分';
  }

  function renderStudyReport() {
    const box = el('div', 'stat-card');
    const chips = el('div', 'chips');
    REPORT_PERIODS.forEach(function (p) {
      const b = el('button', 'chip' + (reportPeriod === p[0] ? ' active' : ''), p[1]);
      b.type = 'button';
      b.setAttribute('data-report-period', p[0]);
      b.setAttribute('aria-pressed', reportPeriod === p[0] ? 'true' : 'false');
      b.addEventListener('click', function () { reportPeriod = p[0]; renderApp(); });
      chips.appendChild(b);
    });
    box.appendChild(chips);

    const days = REPORT_DAYS[reportPeriod];
    const counts = (DB.log && DB.log.counts) || {};
    const study = (DB.log && DB.log.studyTime) || {};
    const daily = (DB.log && DB.log.daily) || {};
    const masteryLog = (DB.log && DB.log.mastery) || {};

    let studyMs = 0, n = 0, r = 0, w = 0, a = 0, activeDays = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = fmtDate(d);
      const st = study[key] || 0;
      const c = counts[key];
      if (st > 0 || (daily[key] || 0) > 0 || c) activeDays++;
      studyMs += st;
      if (c) { n += (c.n || 0); r += (c.r || 0); w += (c.w || 0); a += (c.a || 0); }
    }

    // 掌握度变化：今日 vs 窗口起点前最近一次快照（日报即「vs 昨天」，最多回看 30 天）
    const cur = (masteryLog[todayStr()] != null) ? masteryLog[todayStr()] : stats().avg;
    let base = null;
    const lookback = (reportPeriod === 'day') ? 1 : days - 1;
    for (let i = lookback; i <= days + 30; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = fmtDate(d);
      if (masteryLog[k] != null) { base = masteryLog[k]; break; }
    }
    const deltaTxt = (base == null) ? '—' : ((cur - base >= 0 ? '+' : '') + (cur - base) + '%');

    const ov = el('div', 'stat-overview');
    const kpi = function (label, val, unit) { const c = el('div', 'stat-kpi'); c.appendChild(el('strong', null, String(val))); c.appendChild(el('span', 'muted', label + (unit || ''))); ov.appendChild(c); };
    kpi('应用前台时长', fmtStudyMs(studyMs), '');
    kpi('新学', n, ' 张');
    kpi('复习', r, ' 张');
    kpi('错题重做', w, ' 道');
    kpi('遗忘率', (n + r > 0) ? Math.round(a / (n + r) * 100) + '%' : '—', '');
    kpi('学习天数', activeDays + '/' + days, '');
    kpi('掌握度变化', deltaTxt, '');
    box.appendChild(ov);
    return box;
  }

  // ---------------- 未来负载预测 ----------------
  // 未来 days 天的到期量分桶（知识卡+错题卡；仅统计已进入复习排期的卡，
  // 新卡与学习/重学中的卡由学习行为决定、无法预测，不计入）。逾期未复习的计入「今天」。
  function dueForecast(days) {
    const buckets = new Array(days).fill(0);
    let beyond = 0;
    const today = dayStart(Date.now());
    const addCard = function (c) {
      if (!c || c.state !== 'review' || !c.due) return;
      let idx = Math.floor((dayStart(c.due) - today) / DAY);
      if (idx < 0) idx = 0;
      if (idx >= days) beyond++; else buckets[idx]++;
    };
    DATA.forEach(function (f) { addCard(card(f.id)); });
    Object.keys(DB.wrongs || {}).forEach(function (wid) { addCard(DB.wrongs[wid]); });
    return { buckets: buckets, beyond: beyond };
  }

  // 考试日预期：假设「每次到期都按良好复习」，模拟到考试日的 FSRS 稳定度增长，
  // 返回考试日的可提取性 R（0-1）。这是规划参考（每次复习会真实进一步提升）。
  function simulateExamRetention(c, examDays) {
    const examTs = dayStart(Date.now()) + examDays * DAY;
    let stab = c.stab, diff = c.diff, due = c.due, lastR = c.lastR || c.due;
    let guard = 0;
    while (due <= examTs && guard++ < 500) {
      const R = fsrsRetention(Math.max(0, (due - lastR) / DAY), stab);
      diff = fsrsDifficulty(diff, 3); // 良好
      stab = fsrsSuccessStability(diff, stab, R, 3);
      const ivl = fsrsInterval(stab, desiredRetention());
      lastR = due;
      due = dayStart(due) + ivl * DAY;
    }
    return fsrsRetention(Math.max(0, (examTs - lastR) / DAY), stab);
  }

  // 考试日展望：已排期卡片中，考试日预计仍能 ≥90% 记得的比例与平均可提取性
  function examOutlook() {
    const examDays = countdownDays();
    if (examDays == null || examDays <= 0) return null;
    let predictable = 0, ok = 0, rSum = 0;
    const evaluate = function (c) {
      if (!c || c.state !== 'review' || !(c.stab > 0)) return;
      predictable++;
      const R = simulateExamRetention(c, examDays);
      if (R >= TARGET_CONFIDENCE) ok++;
      rSum += R;
    };
    DATA.forEach(function (f) { evaluate(card(f.id)); });
    Object.keys(DB.wrongs || {}).forEach(function (wid) { evaluate(DB.wrongs[wid]); });
    if (!predictable) return null;
    return { examDays: examDays, pct: Math.round(ok / predictable * 100), avg: Math.round(rSum / predictable * 100) };
  }

  function forecastChart(buckets, examIdx) {
    const W = 680, H = 150, pad = 26, padTop = 20;
    const max = Math.max.apply(null, buckets.concat([1]));
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%' });
    const bw = (W - pad * 2) / buckets.length;
    const base = H - pad;
    buckets.forEach(function (cnt, i) {
      const h = Math.round(cnt / max * (H - pad - padTop));
      const x = pad + i * bw;
      const rect = svgEl('rect', {
        x: (x + bw * 0.12).toFixed(1), y: base - h,
        width: (bw * 0.76).toFixed(1), height: Math.max(h, 1), rx: 3,
        fill: i === examIdx ? '#D4537E' : (i === 0 ? '#76AFE8' : '#B5D4F4')
      });
      const d = new Date(); d.setDate(d.getDate() + i);
      const t = svgEl('title', {});
      t.textContent = (i === 0 ? '今天' : (d.getMonth() + 1) + '月' + d.getDate() + '日') + '：到期 ' + cnt + ' 张' + (i === examIdx ? '（考试日）' : '');
      rect.appendChild(t);
      svg.appendChild(rect);
      if (cnt > 0) svg.appendChild(svgText('text', x + bw / 2, base - h - 5, String(cnt), { 'text-anchor': 'middle', 'font-weight': '600', fill: i === examIdx ? '#D4537E' : '#888780' }));
      const label = i === 0 ? '今天' : (i === 1 ? '明天' : (d.getMonth() + 1) + '/' + d.getDate());
      svg.appendChild(svgText('text', x + bw / 2, H - 8, label, { 'text-anchor': 'middle' }));
    });
    svg.appendChild(svgEl('line', { x1: pad, x2: W - pad, y1: base, y2: base, stroke: '#E7E4DD', 'stroke-width': '1' }));
    return svg;
  }

  function renderForecastCard() {
    const box = el('div', 'stat-card');
    const days = 14;
    const fc = dueForecast(days);
    const outlook = examOutlook();
    const examIdx = (outlook && outlook.examDays < days) ? outlook.examDays : -1;
    box.appendChild(forecastChart(fc.buckets, examIdx));

    const s = stats();
    const fc30 = dueForecast(30);
    let total30 = fc30.buckets.reduce(function (a, b) { return a + b; }, 0) + fc30.beyond;
    const ov = el('div', 'stat-overview');
    const kpi = function (label, val, unit) { const c = el('div', 'stat-kpi'); c.appendChild(el('strong', null, String(val))); c.appendChild(el('span', 'muted', label + (unit || ''))); ov.appendChild(c); };
    kpi('未来 7 天', fc.buckets.slice(0, 7).reduce(function (a, b) { return a + b; }, 0), ' 张');
    kpi('未来 30 天', total30, ' 张');
    if (outlook) {
      kpi(goalTitle() + '日预期', outlook.pct, '% ≥90%记得');
      kpi('预期平均可提取', outlook.avg, '%');
    } else {
      kpi('已排期卡片', s.total - stateCounts().fresh, ' 张');
      kpi('更远到期', fc.beyond, ' 张');
    }
    box.appendChild(ov);
    box.appendChild(el('p', 'muted', outlook
      ? '预测假设「每次到期都按良好复习」：在此前提下，' + goalTitle() + '日（' + outlook.examDays + ' 天后）预计 ' + outlook.pct + '% 的已排期卡片仍能 ≥90% 记得、平均可提取性 ' + outlook.avg + '%。未排期（新卡/学习中）卡片未计入——继续学习会改变预测。'
      : '预测基于当前 FSRS 状态；新卡与学习中的卡片未计入。设置目标日期后，这里还会给出考试日「仍能 ≥90% 记得」的预期比例。'));
    return box;
  }

  // 学习日历热力图：按当期（近 16 周）最大日学习量等比四分档，保证最高日始终最深色
  function heatLevel(cnt, maxCnt) {
    if (cnt <= 0 || maxCnt <= 0) return 0;
    return Math.min(4, Math.max(1, Math.ceil(cnt * 4 / maxCnt)));
  }
  // 反解档位对应的张数区间（图例用）；该档在 1..maxCnt 内无取值时返回 null
  function heatRangeText(level, maxCnt) {
    if (level <= 0 || maxCnt <= 0) return level === 0 ? '0' : null;
    const lo = Math.floor((level - 1) * maxCnt / 4) + 1;
    const hi = Math.floor(level * maxCnt / 4);
    if (lo > maxCnt || hi < lo) return null;
    return lo === hi ? String(lo) : lo + '–' + hi;
  }

  // ---------------- T189 第 5 条：统计页按学习路径分流 ----------------
  // 建构会话不打分、不写 DB.cards、不计今日复习数。若照旧只摆 FSRS 数字，建构期的用户
  // 会看到「今日 0 张 / 待复习 0 张」以为坏了。这里先说清当前走哪条路、建构走到哪一步，
  // 再声明下方数字只统计提取练习；两套口径各看各的，绝不混算。
  function pathDateText(t) {
    if (!t) return '';
    const d = new Date(Number(t));
    return isNaN(d.getTime()) ? '' : fmtDate(d);
  }

  function chapterPulse(sub) {
    const groups = new Map(), now = Date.now();
    const target = Math.round(desiredRetention()*100);
    const seed = sub && new Set(sub.seed);
    for (const {id,cat} of DATA) {
      if (seed && !seed.has(id)) continue;
      if (!groups.has(cat)) groups.set(cat,{cat,n:0,sum:0,weight:0,due:0,risk:0,known:0});
      const g = groups.get(cat);
      g.n++;
      if (sub) {
        if (sub.cards[id]?.done && cardDone(sub.cards[id])) g.sum++;
        g.weight++;
      } else {
        const w = masteryWeight(id);
        g.weight += w;
        g.sum += mastery(id).pct * w;
        const c = card(id);
        if (c.state === 'review' && c.due <= now) g.due++;
        const r = currentR(id);
        if (r != null) { g.known++; if (r < target) g.risk++; }
      }
    }
    const root = el('section','chapter-pulse');
    const head = el('div','week-head');
    const order = el('select','week-period');
    order.setAttribute('aria-label','章节排序');
    const options = [['cat','章节顺序'],['pct','进度从低到高']];
    if (!sub) options.push(['due','待复习优先'],['risk','低于目标优先']);
    for (const [value,text] of options) {
      const o = el('option','',text); o.value=value; order.appendChild(o);
    }
    head.append(el('strong','',sub ? '起步章完成度' : '章节掌握度'),order);
    const list = el('div','chapter-list');
    const more = el('button','net-btn');
    const rows = Array.from(groups.values(),g=>({...g,pct:Math.round((sub ? 100 : 1)*g.sum/Math.max(1,g.weight))}));
    let expanded = false;
    function draw() {
      list.replaceChildren();
      const key = order.value;
      const sorted = rows.slice();
      if (key !== 'cat') sorted.sort((a,b)=>key === 'pct' ? a.pct-b.pct : b[key]-a[key]);
      for (const g of sorted.slice(0,expanded ? rows.length : 4)) {
        const b = el('button','chapter-row');
        const name = CATS[g.cat] || g.cat;
        b.title = '查看知识网络 · '+name;
        const bar = el('span','chapter-track');
        const fill = el('span');
        fill.style.width = g.pct+'%'; bar.appendChild(fill);
        const meta = sub ? g.sum+' / '+g.n+' 张完成' :
          g.n+' 张 · 待复习 '+g.due+' · '+(g.known ? '低于目标 '+g.risk+'/'+g.known : '暂无估计');
        b.append(el('strong','',name),el('b','',g.pct+'%'),bar,el('small','',meta),el('small','','网络 ↗'));
        b.onclick = () => {
          netResetState();
          netCat = g.cat;
          currentModule = currentView = 'network';
          renderApp(); window.scrollTo(0,0);
        };
        list.appendChild(b);
      }
      more.textContent = expanded ? '收起' : '全部 '+rows.length+' 章';
      more.setAttribute('aria-expanded',String(expanded));
    }
    order.onchange = draw;
    more.onclick = () => { expanded = !expanded; draw(); };
    root.append(head);
    if (!sub) root.appendChild(el('small','','预计回忆率低于 '+target+'% 的卡数 / 可估计卡数'));
    root.appendChild(list);
    if (rows.length > 4) root.appendChild(more);
    draw();
    return root;
  }

  function renderPathOverview() {
    const box = el('div', 'stat-card path-overview');
    const st = constructRead();
    const sid = currentSubjectId;
    const sub = subjectState(st, sid);
    const isConstruct = sub.mode === 'construct';
    const prog = progressOf(st, sid);
    const s = stats();
    const name = (subjectList()[sid] && subjectList()[sid].name) || sid;

    const head = el('div', 'path-overview-head');
    head.appendChild(el('strong', null, name + ' · ' + (isConstruct ? '初学建构' : '提取练习')));
    head.appendChild(el('span', 'badge ' + (isConstruct ? 'path-badge-construct' : 'path-badge-retrieval'),
      isConstruct ? '建构中' : '按间隔复习'));
    head.appendChild(contextHelp('help-path'));
    box.appendChild(head);

    const kpi = function (label, val) {
      const c = el('div', 'stat-kpi');
      c.appendChild(el('strong', null, String(val)));
      c.appendChild(el('span', 'muted', label));
      return c;
    };
    const ov = el('div', 'stat-overview');
    if (isConstruct) {
      ov.appendChild(kpi('起步章已走完', prog.done + '/' + prog.total));
      ov.appendChild(kpi('建构完成度', prog.pct + '%'));
      ov.appendChild(kpi('本轮剩余', prog.remaining + ' 张'));
      ov.appendChild(kpi('当前轮次', '第 ' + prog.pass + ' 轮'));
    } else {
      ov.appendChild(kpi('今日已复习', todayReviewed() + ' 张'));
      ov.appendChild(kpi('待复习', s.due + ' 张'));
      ov.appendChild(kpi('平均掌握度', s.avg + '%'));
    }
    const dashboard = el('div','subject-dashboard');
    dashboard.append(studyDistribution(s, isConstruct ? sub : null), studyWeek(DB.log));
    box.append(dashboard, ov, chapterPulse(isConstruct ? sub : null));

    if (isConstruct) {
      if (graduateEligible(st, sid)) {
        const g = el('button', 'btn small primary', '完成建构，转入提取练习');
        g.setAttribute('data-action', 'cgraduate');
        box.appendChild(g);
      }
    }
    const cfg = el('button', 'btn small', '在设置里切换学习路径');
    cfg.setAttribute('data-action', 'pathcfg');
    box.appendChild(cfg);
    return box;
  }

  let statisticsTab = 'overview';
  function renderStatistics() {
    const app = document.getElementById('app');
    const wrap = el('div', 'principles-wrap stats-view');
    wrap.appendChild(el('h2', 'workspace-title', '学习统计'));

    const s = stats();
    const sc = stateCounts();

    // —— 学习路径总览（T189 第 5 条：先讲清当前口径，再看下面的 FSRS 数字）——
    wrap.appendChild(el('h3', null, '学习路径'));
    wrap.appendChild(renderPathOverview());

    // —— 学习报告（日/周/月/年聚合）——
    wrap.appendChild(el('h3', null, '学习报告'));
    wrap.appendChild(renderStudyReport());

    // —— 自测统计（可配置队列 + 回炉 / Again 入队；记录见 DB.log.quiz）——
    // 聚合窗口跟随上方「学习报告」周期 chips（日报/周报/月报/年报）
    wrap.appendChild(el('h3', null, '自测统计'));
    const qDays = REPORT_DAYS[reportPeriod];
    const qAll = quizLogStats(DB.log && DB.log.quiz, 0);
    const qWin = quizLogStats(DB.log && DB.log.quiz, Date.now() - qDays * DAY);
    const qCard = el('div', 'stat-card');
    if (!qAll.n) {
      qCard.appendChild(el('p', 'muted', '暂无自测记录。'));
    } else {
      const qkpi = function (label, val) { const c = el('div', 'stat-kpi'); c.appendChild(el('strong', null, String(val))); c.appendChild(el('span', 'muted', label)); return c; };
      const qov = el('div', 'stat-overview');
      qov.appendChild(qkpi('自测次数（近 ' + qDays + ' 天）', qWin.n));
      qov.appendChild(qkpi('自测张数', qWin.totalQ + ' 张'));
      qov.appendChild(qkpi('平均自评正确率', (qWin.acc == null ? '—' : qWin.acc + '%')));
      qov.appendChild(qkpi('平均每张', qWin.totalQ ? Math.round(qWin.msAvg / 1000) + ' 秒' : '—'));
      qov.appendChild(qkpi('入队张数', qWin.queued + ' 张'));
      qCard.appendChild(qov);
      qCard.appendChild(el('p', 'muted', '全部历史：' + qAll.n + ' 次 · ' + qAll.totalQ + ' 张 · 自评正确率 ' + (qAll.acc == null ? '—' : qAll.acc + '%') + '（知识卡 ' + qAll.byMode.cards.n + ' 次 / 错题 ' + qAll.byMode.wrong.n + ' 次）'));
    }
    wrap.appendChild(qCard);
    if (qAll.n) {
      wrap.appendChild(sparkTrend('自测自评正确率（%）', qAll.list.map(function (r) { return { label: fmtDate(new Date(r.t)), value: r.pct }; }), '#7C5CD6', '%', 100));
    }

    // —— 未来负载预测 ——
    wrap.appendChild(el('h3', null, '未来负载预测（14 天）'));
    wrap.appendChild(renderForecastCard());

    // —— 记忆算法关键指标趋势（每日快照 DB.log.metrics）——
    wrap.appendChild(el('h3', null, '记忆趋势（每日）'));
    const metrics = (DB.log && DB.log.metrics) || {};
    const mKeys = Object.keys(metrics).sort();
    const mSeries = function (f) { return mKeys.map(function (k) { return { label: k, value: metrics[k][f] }; }); };
    const tg = el('div', 'trend-grid');
    tg.appendChild(sparkTrend('平均掌握度（存储强度·%）', mSeries('avg'), '#378ADD', '%', 100));
    tg.appendChild(sparkTrend('待复习数量', mSeries('due'), '#D4537E', ''));
    wrap.appendChild(tg);

    // —— 学习日历热力图（紧凑 8 周 · 可展开 26 周 + 汇总）——
    wrap.appendChild(el('h3', null, '学习日历'));
    const daily = (DB.log && DB.log.daily) || {};
    const detailLog = (DB.log && DB.log.detail) || {};
    const weeks = heatWeeksExpanded ? 26 : 8;
    const total = weeks * 7;
    const start = new Date(); start.setDate(start.getDate() - (total - 1));
    const heatDays = [];
    let heatMax = 0, activeDays = 0, totalCards = 0, peak = 0;
    for (let d = 0; d < total; d++) {
      const date = new Date(start); date.setDate(start.getDate() + d);
      const key = fmtDate(date), cnt = daily[key] || 0;
      heatDays.push({ key: key, cnt: cnt });
      if (cnt > heatMax) heatMax = cnt;
      if (cnt > 0) { activeDays++; totalCards += cnt; if (cnt > peak) peak = cnt; }
    }
    const expandRow = el('div', 'heat-expand-row');
    expandRow.appendChild(el('span', 'muted', heatWeeksExpanded
      ? '完整视图 · 近 ' + weeks + ' 周'
      : '预览 · 近 ' + weeks + ' 周（可展开更完整）'));
    const expandBtn = el('button', 'btn small heat-expand-btn', heatWeeksExpanded ? '收起' : '展开完整日历');
    expandBtn.addEventListener('click', function () {
      heatWeeksExpanded = !heatWeeksExpanded;
      renderApp();
    });
    expandRow.appendChild(expandBtn);
    wrap.appendChild(expandRow);

    const grid = el('div', 'heatmap-grid' + (heatWeeksExpanded ? ' expanded' : ' compact'));
    grid.style.gridTemplateColumns = 'repeat(' + weeks + ', 12px)';
    heatDays.forEach(function (item) {
      const cell = el('div', 'heat-cell');
      cell.title = item.key + '：' + item.cnt + ' 张' + (item.cnt > 0 ? '（点击查看当日明细）' : '');
      cell.classList.add('l' + heatLevel(item.cnt, heatMax));
      if (item.cnt > 0) {
        cell.classList.add('clickable');
        cell.setAttribute('data-action', 'heatdate');
        cell.setAttribute('data-arg', item.key);
      }
      if (heatSel === item.key) cell.classList.add('sel');
      grid.appendChild(cell);
    });
    const hb = el('div', 'stat-card'); hb.appendChild(grid);
    const legend = el('div', 'heat-legend');
    legend.appendChild(el('span', 'heat-legend-label', '图例 · 张/日'));
    if (heatMax <= 0) {
      legend.appendChild(el('span', 'heat-legend-item', '□ 0'));
    } else {
      legend.appendChild(el('span', 'heat-legend-end', '少'));
      for (let lv = 0; lv <= 4; lv++) {
        const txt = lv === 0 ? '0' : heatRangeText(lv, heatMax);
        if (txt == null) continue;
        const item = el('span', 'heat-legend-item');
        item.appendChild(el('span', 'heat-cell heat-swatch l' + lv));
        item.appendChild(el('span', null, txt));
        legend.appendChild(item);
      }
      legend.appendChild(el('span', 'heat-legend-end', '多'));
    }
    hb.appendChild(legend);
    if (heatWeeksExpanded) {
      const sum = el('div', 'heat-summary');
      sum.appendChild(el('span', null, '有记录'));
      sum.appendChild(el('b', null, activeDays + ' 天'));
      sum.appendChild(el('span', null, '· 窗口内合计'));
      sum.appendChild(el('b', null, totalCards + ' 张'));
      sum.appendChild(el('span', null, '· 日均有记录日'));
      sum.appendChild(el('b', null, activeDays ? Math.round(totalCards / activeDays) + ' 张' : '—'));
      sum.appendChild(el('span', null, '· 峰值日'));
      sum.appendChild(el('b', null, peak + ' 张'));
      hb.appendChild(sum);
    }
    wrap.appendChild(hb);

    if (heatSel) {
      const selCnt = daily[heatSel] || 0;
      const det = el('div', 'stat-card heat-detail');
      const dhead = el('div', 'heat-detail-head');
      dhead.appendChild(el('strong', null, heatSel + ' · 共复习 ' + selCnt + ' 张'));
      const dclose = el('button', 'btn small', '关闭');
      dclose.setAttribute('data-action', 'heatclose');
      dhead.appendChild(dclose);
      det.appendChild(dhead);
      const detail = detailLog[heatSel] || {};
      const ids = Object.keys(detail).filter(function (id) { return DATA.some(function (f) { return f.id === id; }); });
      if (ids.length) {
        ids.sort(function (a, b) { return detail[b] - detail[a]; });
        const list = el('div', 'heat-detail-list');
        ids.forEach(function (id) {
          const f = DATA.find(function (x) { return x.id === id; });
          const row = texEl('button', 'chip heat-item', f.title + ' ×' + detail[id]);
          row.setAttribute('data-action', 'jump');
          row.setAttribute('data-arg', id);
          list.appendChild(row);
        });
        det.appendChild(list);
      } else {
        det.appendChild(el('p', 'muted', '当天复习 ' + selCnt + ' 张。单卡明细从本次更新后开始记录，历史日期的明细暂未保留。'));
      }
      wrap.appendChild(det);
    }

    // —— 记忆状态分布 ——
    wrap.appendChild(el('h3', null, '记忆状态分布（共 ' + s.total + ' 张 · 平均掌握 ' + s.avg + '% · 按重要度加权）'));
    const sd = el('div', 'stat-card');
    [['新卡', sc.fresh], ['学习中', sc.learn], ['复习中', sc.review], ['已毕业', sc.grad]].forEach(function (p) {
      const row = el('div', 'cat-bar-row');
      row.appendChild(el('span', 'cat-bar-name', p[0]));
      const bar = el('div', 'cat-bar');
      const fill = el('div', 'cat-bar-fill');
      fill.style.width = s.total ? Math.round(p[1] / s.total * 100) + '%' : '0%';
      fill.style.background = p[0] === '已毕业' ? '#2A75C0' : (p[0] === '学习中' ? '#76AFE8' : '#B5D4F4');
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'cat-bar-val', p[1] + ' 张'));
      sd.appendChild(row);
    });
    wrap.appendChild(sd);

    wrap.appendChild(el('h3', null, '各分类掌握度'));
    const cc = el('div', 'stat-card');
    catOrder().forEach(function (c) {
      const avg = categoryAvg(c);
      const row = el('div', 'cat-bar-row');
      row.appendChild(el('span', 'cat-bar-name', CATS[c]));
      const bar = el('div', 'cat-bar');
      const fill = el('div', 'cat-bar-fill');
      fill.style.width = avg + '%';
      fill.style.background = masteryColor(avg);
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'cat-bar-val', avg + '%'));
      cc.appendChild(row);
    });
    wrap.appendChild(cc);

    const sections = [
      ['overview', '概览'], ['quiz', '自测'], ['forecast', '预测'],
      ['trend', '趋势'], ['calendar', '日历'], ['distribution', '分布']
    ];
    const topicMap = { overview:'help-path', quiz:'m-quiz', forecast:'help-forecast', trend:'m-stats', calendar:'m-stats', distribution:'m-stats' };
    const sectionMap = {};
    sections.forEach(function (pair) { const part=el('section','stats-section'); part.id='stats-section-'+pair[0]; part.setAttribute('role','tabpanel'); sectionMap[pair[0]]=part; });
    let group = 'overview';
    while (wrap.children.length > 1) {
      const child = wrap.children[1];
      if (child.tagName === 'H3') {
        const title = child.textContent;
        if (title.indexOf('自测统计') === 0) group = 'quiz';
        else if (title.indexOf('未来负载') === 0) group = 'forecast';
        else if (title.indexOf('记忆趋势') === 0) group = 'trend';
        else if (title.indexOf('学习日历') === 0) group = 'calendar';
        else if (title.indexOf('记忆状态') === 0) group = 'distribution';
        const summary = group === 'calendar' ? '颜色深浅表示学习张数；点击有记录的日期可查看明细。'
          : group === 'trend' ? '每天打开应用时记录一次指标；积累数据后显示趋势。'
          : title.indexOf('学习报告') === 0 ? '前台时长统计页面可见时间，较早记录可能不完整。' : null;
        child.appendChild(contextHelp(title.indexOf('学习报告') === 0 ? 'm-stats' : topicMap[group], summary));
      }
      sectionMap[group].appendChild(child);
    }
    const tabs = el('div', 'statistics-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', '统计模块');
    function selectTab(id) {
      statisticsTab = id;
      sections.forEach(function (pair) {
        const button = tabs.querySelector('[data-stat-tab="' + pair[0] + '"]');
        button.classList.toggle('active', pair[0] === id); button.setAttribute('aria-selected', String(pair[0] === id));
        button.tabIndex = pair[0] === id ? 0 : -1;
        sectionMap[pair[0]].hidden = pair[0] !== id;
      });
    }
    sections.forEach(function (pair) {
      const b=el('button','statistics-tab',pair[1]); b.type='button'; b.id='stats-tab-'+pair[0]; b.setAttribute('role','tab'); b.setAttribute('data-stat-tab',pair[0]); b.setAttribute('aria-controls','stats-section-'+pair[0]); sectionMap[pair[0]].setAttribute('aria-labelledby',b.id);
      b.addEventListener('click',function(){selectTab(pair[0]);}); tabs.appendChild(b);
      b.addEventListener('keydown', function (e) {
        const index = sections.findIndex(function (item) { return item[0] === pair[0]; });
        let next = index;
        if (e.key === 'ArrowRight') next = (index + 1) % sections.length;
        else if (e.key === 'ArrowLeft') next = (index + sections.length - 1) % sections.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = sections.length - 1;
        else return;
        e.preventDefault(); e.stopPropagation(); selectTab(sections[next][0]); tabs.querySelector('[data-stat-tab="'+sections[next][0]+'"]').focus();
      });
    });
    wrap.appendChild(tabs); sections.forEach(function (pair) { wrap.appendChild(sectionMap[pair[0]]); });
    selectTab(statisticsTab);
    app.appendChild(wrap);
  }


export { dueForecast, simulateExamRetention, examOutlook };
