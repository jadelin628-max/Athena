  // ---------------- 仪表盘主页：多学科总控 + 功能分发 ----------------
  // 数据口径：各科快照直接读 localStorage（不切换学科）；当前学科用实时 stats()。
  function homeSubjectRows() {
    const today = todayStr();
    const now = Date.now();
    const rows = [];
    Object.keys(subjectList()).forEach(function (sid) {
      const meta = subjectList()[sid];
      let db = null;
      try { db = JSON.parse(localStorage.getItem(sid + '_formula_srs_v1')); } catch (e) {}
      let due = 0, learned = 0, min = 0, mastery = null, has = false, started = false, wrongDue = 0;
      if (db && db.cards) {
        has = true;
        Object.keys(db.cards).forEach(function (id) {
          const c = db.cards[id];
          if (c && (c.state !== 'new' || c.reps > 0)) started = true;
          if ((c.state === 'review' || c.state === 'learning' || c.state === 'relearning') && c.due && c.due <= now) due++;
        });
        // 错题到期单独统计：与学习页「待复习」（仅知识卡）口径一致，主页分开展示
        Object.keys(db.wrongs || {}).forEach(function (wid) {
          const w = db.wrongs[wid];
          if (w.state === 'review' && w.due && w.due <= now) wrongDue++;
        });
        learned = Object.values((db.log && db.log.detail && db.log.detail[today]) || {}).filter(function (v) { return Number(v) > 0; }).length;
        min = Math.round(((db.log && db.log.studyTime && db.log.studyTime[today]) || 0) / 60000);
        // 实时掌握度：遍历卡片按当前稳定度即时计算（不再依赖每日快照；隐藏卡剔除）
        let sum = 0, cnt = 0;
        Object.keys(db.cards).forEach(function (id) {
          if (db.cardOverrides && db.cardOverrides[id] && db.cardOverrides[id].hidden) return;
          cnt++;
          sum += homeMasteryOf(db.cards[id], db);
        });
        mastery = cnt ? Math.round(sum / cnt) : 0;
      }
      rows.push({ sid: sid, name: meta.name, short: meta.short, due: due, wrongDue: wrongDue, learned: learned, min: min, mastery: mastery, has: has, started: started, current: sid === currentSubjectId });
    });
    return rows;
  }

  // 连续学习天数：各科 log.daily 有活动日期的并集，数到今天（未学则从昨天起算，保留连击）
  function homeStreak() {
    const dates = {};
    Object.keys(subjectList()).forEach(function (sid) {
      let db = null;
      try { db = JSON.parse(localStorage.getItem(sid + '_formula_srs_v1')); } catch (e) {}
      const daily = (db && db.log && db.log.daily) || {};
      Object.keys(daily).forEach(function (d) { if (daily[d] > 0) dates[d] = true; });
    });
    const d = new Date();
    if (!dates[fmtDate(d)]) d.setDate(d.getDate() - 1);
    let n = 0;
    while (dates[fmtDate(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // 考试倒计时：扫描各科设置里最近的正数目标日期（尊重 prefScope：global 用全局值）
  function homeExamDays() {
    let best = null;
    const consider = function (s) {
      if (!s) return;
      const d = new Date(s + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const days = Math.round((d - today) / DAY);
        if (days > 0 && (best == null || days < best)) best = days;
      }
    };
    // 全局目标日期（任一科选了 global 也生效；无科选 global 时全局值仍可作后备）
    consider(loadGlobalPrefs().examDate);
    Object.keys(subjectList()).forEach(function (sid) {
      let db = null;
      try { db = JSON.parse(localStorage.getItem(sid + '_formula_srs_v1')); } catch (e) {}
      const st = (db && db.settings) || {};
      const scope = prefResolveScope(st.prefScope, 'examDate');
      const s = (scope === 'global') ? loadGlobalPrefs().examDate : st.examDate;
      consider(s);
    });
    return best;
  }

  // ---------------- 每日精选：每日一句 / 语言每日一句 / 爱好每日小知识 ----------------
  // 按日期确定性轮换；刷新按钮随机换一条并记在会话内（换日自动回到轮换值）
  const homeSlots = { quote: null, lang: null, fact: null };

  function pickDaily(pool, key) {
    if (!pool.length) return null;
    const base = Math.floor(Date.now() / DAY) % pool.length;
    const i = (typeof homeSlots[key] === 'number' && homeSlots[key] < pool.length) ? homeSlots[key] : base;
    return { item: pool[i], i: i };
  }
  function refreshDaily(pool, key) {
    if (!pool.length) return;
    const base = Math.floor(Date.now() / DAY) % pool.length;
    const cur = (typeof homeSlots[key] === 'number' && homeSlots[key] < pool.length) ? homeSlots[key] : base;
    homeSlots[key] = (cur + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    renderApp();
  }

  // 每日一句池：古诗词 + 四书全文首句
  function quotePool() {
    const pool = [];
    ['poem', 'sishu'].forEach(function (sid) {
      const mod = subjectList()[sid];
      ((mod && mod.DATA) || []).forEach(function (c) {
        if (c && String(c.back).length > 10) pool.push({ sid: sid, id: c.id, title: c.title, text: String(c.back) });
      });
    });
    return pool;
  }

  // 语言每日一句池：语言科的 SENTENCES（t 原文 / n 译文 / lang 朗读 locale）
  function langPool() {
    const pool = [];
    Object.keys(subjectList()).forEach(function (sid) {
      const mod = subjectList()[sid];
      if (!mod || mod.group !== 'lang' || !mod.SENTENCES) return;
      mod.SENTENCES.forEach(function (s) {
        if (s && s.t && s.n) pool.push({ sid: sid, name: mod.short, lang: s.lang || 'en-US', text: s.t, note: s.n });
      });
    });
    return pool;
  }

  // 爱好每日小知识池：直接取爱好科知识卡的标题 + 正文首句，点击进入具体卡片。
  function factPool() {
    const pool = [];
    function plain(s) {
      return String(s || '').replace(/\$[^$]*\$/g, '').replace(/\*\*/g, '').replace(/[`>#]/g, '').replace(/\s+/g, ' ').trim();
    }
    Object.keys(subjectList()).forEach(function (sid) {
      const mod = subjectList()[sid];
      if (!mod || mod.group !== 'hobby' || !Array.isArray(mod.DATA)) return;
      mod.DATA.forEach(function (c) {
        if (!c || c.archived || !c.title || !c.back) return;
        const body = plain(c.back);
        const first = body.split(/[。；！？]/)[0].slice(0, 72).trim();
        if (first.length < 8) return;
        pool.push({ sid: sid, name: mod.short, id: c.id, text: c.title + '：' + first });
      });
    });
    return pool;
  }

  // 语言句朗读（独立于学习页的 speakCardText：这里显式指定 locale）
  function speakSentence(text, lang) {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = lang || 'en-US';
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  // 可刷新的每日卡：卡片本体可点击跳转，右上角 ↻ 换一条（语言卡另有 🔊 朗读）
  function dailyCard(opts) {
    const box = el('div', 'home-quote-box');
    const card = el('button', 'home-quote');
    if (opts.tag) card.appendChild(el('span', 'home-quote-tag', opts.tag));
    card.appendChild(el('div', 'home-quote-text', opts.text));
    if (opts.sub) card.appendChild(el('div', 'muted', opts.sub));
    card.addEventListener('click', opts.onOpen);
    box.appendChild(card);
    const acts = el('div', 'home-quote-actions');
    if (opts.onSpeak) {
      const sp = el('button', 'home-speak');
      sp.appendChild(icon('speak'));
      sp.type = 'button';
      sp.title = '朗读';
      sp.setAttribute('aria-label', '朗读');
      sp.addEventListener('click', function (e) { e.stopPropagation(); opts.onSpeak(); });
      acts.appendChild(sp);
    }
    const rf = el('button', 'home-refresh', '↻');
    rf.type = 'button';
    rf.title = '换一条';
    rf.setAttribute('aria-label', '换一条');
    rf.addEventListener('click', function (e) { e.stopPropagation(); opts.onRefresh(); });
    acts.appendChild(rf);
    box.appendChild(acts);
    return box;
  }

  // ---------------- 功能入口线稿图标（currentColor 单色，随文字颜色自适应） ----------------
  const UI_ICONS = {
    home: '<path d="M3.5 11 L12 3.5 L20.5 11"/><path d="M6 9.5 V20 H18 V9.5"/><path d="M10 20 V14.5 H14 V20"/>',
    deck: '<rect x="4" y="7.5" width="12.5" height="12.5" rx="2"/><path d="M8.5 4.5 H18 A2 2 0 0 1 20 6.5 V16"/>',
    wrong: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9 L15 15 M15 9 L9 15"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5 L20.5 20.5"/>',
    pencil: '<path d="M4 20 L5.2 15.4 L16 4.6 A2.1 2.1 0 0 1 19 7.6 L8.2 18.4 Z"/><path d="M14.5 6.1 L17.5 9.1"/>',
    chart: '<path d="M5 20 V11 M12 20 V4.5 M19 20 V14"/><path d="M3 20.5 H21"/>',
    graph: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="17.5" r="2.4"/><path d="M7.8 8.8 L10.7 15.4 M16.3 7.5 L13.4 15.5 M8.2 6.8 L15.8 6.2"/>',
    graph: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="17.5" r="2.4"/><path d="M7.8 8.8 L10.7 15.4 M16.3 7.5 L13.4 15.5 M8.2 6.8 L15.8 6.2"/>',
    cap: '<path d="M2.5 9.5 L12 4.5 L21.5 9.5 L12 14.5 Z"/><path d="M6.5 11.8 V16.2 C6.5 17.8 17.5 17.8 17.5 16.2 V11.8"/><path d="M21.5 9.5 V14.5"/>',
    sliders: '<path d="M4 7 H20 M4 12 H20 M4 17 H20"/><circle cx="9.5" cy="7" r="2.1"/><circle cx="15" cy="12" r="2.1"/><circle cx="10.5" cy="17" r="2.1"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.6 a2.4 2.4 0 1 1 3.9 1.9 c-.9.7-1.5 1.2-1.5 2.3"/><path d="M12 16.6 v.5"/>',
    act: '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 4 V3 H15 V4"/><path d="M9 10 H15 M9 14 H13"/>',
    habit: '<path d="M12 20 V11"/><path d="M12 11 C12 11 8 9.5 8 6.5 C8 6.5 12 7.5 12 11"/><path d="M12 13 C12 13 16 11.5 16 8.5 C16 8.5 12 9.5 12 13"/>',
    mile: '<path d="M7 20 V4"/><path d="M7 5 H18 L15 9 L18 13 H7"/><path d="M5 20 H12"/>',
    // bank（题库/真题集）：合上的卡册 + 书脊 + 题签，与 deck（叠放的卡片）区分
    bank: '<rect x="4.5" y="4" width="15" height="16" rx="2"/><path d="M9 4 V20"/><path d="M15.5 13.5 H18.5 V20 L17 18.6 L15.5 20 Z"/>',
    // 2.1.7：以下四枚替代原先的 ➕/🔊/✅/❌ emoji（同一套 24×24 手绘线稿、currentColor）
    plus: '<path d="M12 5 V19 M5 12 H19"/>',
    speak: '<path d="M4 9.5 H7.5 L12 6.2 V17.8 L7.5 14.5 H4 Z"/><path d="M15.2 9.8 a3.4 3.4 0 0 1 0 4.4"/><path d="M17.8 7.6 a6.6 6.6 0 0 1 0 8.8"/>',
    check: '<path d="M4.5 12.6 L9.6 17.6 L19.5 6.4"/>',
    cross: '<path d="M6.2 6.2 L17.8 17.8"/><path d="M17.8 6.2 L6.2 17.8"/>',
    // T189 第 3 条：重点队列开关改成线稿星标（激活时填充），与整应用的线性图标同一套笔触。
    star: '<path d="M12 3.6 L14.75 9.15 L20.8 10.03 L16.4 14.36 L17.44 20.4 L12 17.52 L6.56 20.4 L7.6 14.36 L3.2 10.03 L9.25 9.15 Z"/>',
    // 2.1.8：归档（专注链下级功能）—— 带盖的档案箱 + 抽手
    archive: '<rect x="3.5" y="5" width="17" height="4.2" rx="1.2"/><path d="M5.5 9.2 V18.6 A1.6 1.6 0 0 0 7.1 20.2 H16.9 A1.6 1.6 0 0 0 18.5 18.6 V9.2"/><path d="M10 13.2 H14"/>'
  };
  function icon(name) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'ui-icon');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = UI_ICONS[name] || '';
    return s;
  }

  // 跨科实时掌握度：与单科 mastery() 同公式，S_N 取该科自身设置（免切换学科）
  function homeMasteryOf(cardObj, db) {
    if (!cardObj || cardObj.state === 'new' || !(cardObj.stab > 0)) return 0;
    const st = (db && db.settings) || {};
    let sN = (typeof st.targetS === 'number' && st.targetS >= 7) ? st.targetS : TARGET_S_DEFAULT;
    if (st.targetLinkExam !== false && st.examDate) {
      const d = new Date(st.examDate + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        sN = Math.max(TARGET_MIN_DAYS, Math.round((d - today) / DAY));
      }
    }
    return Math.round(100 * Math.max(0, Math.min(1, Math.log(1 + cardObj.stab) / Math.log(1 + sN))));
  }

  // ---------------- Today 右栏：习惯/专注摘要（ACT §4） ----------------
  // 运行时从 habit/focus 取数；模块未挂载时优雅降级。
  function homeActionSummary() {
    const out = {
      habit: { has: false, total: 0, done: 0, due: 0, library: 0, canAdd: false, addedToday: 0, addLimit: 1 },
      focus: { has: false, chains: 0, work: 0, status: 'none', reserveMs: 0, precedents: 0, tier: '' }
    };
    if (typeof habitLoadNodes === 'function' && typeof habitDayStats === 'function') {
      try {
        const nodes = habitLoadNodes();
        const today = (typeof habitToday === 'function') ? habitToday() : null;
        const s = habitDayStats(nodes, today);
        const can = (typeof habitCanAddToTree === 'function') ? habitCanAddToTree(nodes, today) : { ok: false, addedToday: 0, limit: 1 };
        const lib = (typeof habitLibrary === 'function') ? habitLibrary(nodes).length : 0;
        out.habit = {
          has: true,
          total: s.total, done: s.done, due: s.due,
          library: lib,
          canAdd: !!can.ok,
          addedToday: can.addedToday || 0,
          addLimit: can.limit != null ? can.limit : 1
        };
      } catch (e) {}
    }
    if (typeof loadFocus === 'function' && typeof focusActiveChain === 'function') {
      try {
        const st = loadFocus();
        const ch = focusActiveChain(st);
        out.focus.has = true;
        out.focus.chains = (st.chains || []).length;
        out.focus.precedents = (st.precedents || []).length;
        if (ch) {
          out.focus.work = ch.workCount || 0;
          out.focus.status = ch.status || 'idle';
          out.focus.tier = ch.tier === 'elite' ? '精锐' : '普通';
          if (ch.reservation && typeof focusReservationRemainingMs === 'function') {
            out.focus.reserveMs = focusReservationRemainingMs(ch.reservation, Date.now());
          }
        }
      } catch (e) {}
    }
    return out;
  }

  // 里程碑：主页最多 1 条最近解锁（T37 · 读 athena_mile_v1；无积分/排行/赎买）
  function homePickMilestone(sum) {
    try {
      if (typeof mileSync === 'function') mileSync(); // 观察者同步，顺手落新 Hit
      if (typeof mileRecentHit === 'function') {
        const m = mileRecentHit();
        if (m) return { tag: m.tag, text: m.text, go: m.go || 'mile', defId: m.defId };
      }
    } catch (e) {}
    return null;
  }

  // 跨科先等待学习库加载；同科直接进入对应模块。
  function homeOpenSubject(sid, destination) {
    const view = destination === 'wrong' ? 'wrong' : 'learn';
    if (sid !== currentSubjectId) { switchSubject(sid, view); return; }
    currentModule = view === 'wrong' ? 'wrong' : 'cards';
    currentView = view;
    renderApp();
  }

  function homeTaskButton(row, kind, primary) {
    const count = kind === 'wrong' ? row.wrongDue : row.due;
    const label = kind === 'wrong' ? '错题重做' : '知识卡复习';
    const button = el('button', 'home-task-button' + (primary ? ' is-primary' : ''), label + ' · ' + count + ' 张');
    button.type = 'button';
    button.setAttribute('aria-label', (row.name || row.short) + ' · ' + label + ' ' + count + ' 张');
    button.setAttribute('data-home-subject', row.sid);
    button.setAttribute('data-home-task', kind);
    button.addEventListener('click', function () { homeOpenSubject(row.sid, kind); });
    return button;
  }

  // 有待复习或错题的其他科目均列出，可分别进入对应模块。
  function homeDueReviewPanel(rows) {
    const panel = el('div', 'home-panel home-due');
    panel.appendChild(el('div', 'home-panel-title', '其他待学习科目'));
    const dueRows = rows.filter(function (r) { return !r.current && ((r.due || 0) > 0 || (r.wrongDue || 0) > 0); })
      .sort(function (a, b) { return ((b.due || 0) + (b.wrongDue || 0)) - ((a.due || 0) + (a.wrongDue || 0)); });
    if (!dueRows.length) {
      panel.appendChild(el('p', 'muted', '其他科目暂时没有到期任务。'));
    } else {
      const list = el('div', 'home-due-list');
      dueRows.forEach(function (r) {
        const row = el('div', 'home-due-row');
        row.appendChild(el('span', 'home-due-name', r.short || r.name));
        const actions = el('div', 'home-due-actions');
        if (r.due) actions.appendChild(homeTaskButton(r, 'learn', false));
        if (r.wrongDue) actions.appendChild(homeTaskButton(r, 'wrong', false));
        row.appendChild(actions);
        list.appendChild(row);
      });
      panel.appendChild(list);
    }
    return panel;
  }

  // 右栏：习惯树 + 专注链摘要
  function homeActionPanel(sum) {
    const panel = el('div', 'home-panel home-action');
    panel.appendChild(el('div', 'home-panel-title', '习惯 · 专注'));

    const h = sum.habit;
    const hBox = el('button', 'home-act-block');
    hBox.appendChild(el('div', 'home-act-name', '习惯树'));
    if (h.has) {
      hBox.appendChild(el('div', 'muted', '树上 ' + h.total + ' · 今日 ' + h.done + '/' + h.total + ' · 待检 ' + h.due));
      const slot = h.canAdd
        ? ('入树名额 ' + h.addedToday + '/' + h.addLimit + '（今日仍可入树）')
        : ('入树名额 ' + h.addedToday + '/' + h.addLimit + '（今日已用完）');
      hBox.appendChild(el('div', 'muted', slot + (h.library ? ' · 库 ' + h.library : '')));
    } else {
      hBox.appendChild(el('div', 'muted', '尚未启用习惯树'));
    }
    hBox.addEventListener('click', function () {
      currentModule = 'act';
      currentView = 'actHabit';
      renderApp();
    });
    panel.appendChild(hBox);

    const f = sum.focus;
    const fBox = el('button', 'home-act-block');
    fBox.appendChild(el('div', 'home-act-name', '专注链'));
    if (f.has) {
      const label = (typeof focusWorkLabel === 'function') ? focusWorkLabel(f.work) : ('#' + f.work);
      const stMap = { running: '专注中', scouting: '侦查中', reserved: '预约中', awaiting_verdict: '待裁决', cleared: '已清空', idle: '空闲', none: '—' };
      let line = f.tier ? (f.tier + ' ' + label) : ('链 ' + f.chains);
      line += ' · ' + (stMap[f.status] || f.status);
      fBox.appendChild(el('div', 'muted', line));
      if (f.status === 'reserved' && f.reserveMs > 0) {
        const mins = Math.ceil(f.reserveMs / 60000);
        fBox.appendChild(el('div', 'muted', '预约剩余约 ' + mins + ' 分钟——尽快就座'));
      } else if (f.status === 'running') {
        fBox.appendChild(el('div', 'muted', '完成本单元可记 ' + (typeof focusWorkLabel === 'function' ? focusWorkLabel(f.work + 1) : ('#' + (f.work + 1)))));
      }
    } else {
      fBox.appendChild(el('div', 'muted', '尚未创建专注链'));
    }
    fBox.addEventListener('click', function () {
      currentModule = 'act';
      currentView = 'actFocus';
      renderApp();
    });
    panel.appendChild(fBox);
    return panel;
  }

  function renderHome() {
    const app = document.getElementById('app');
    // 主页计数读各科磁盘快照：先把当前科的待写内容落盘（100ms 防抖窗口内的评分不丢），
    // 再挂 60 秒自刷新——停留主页期间学习步进到期/新到期复习也能及时反映
    flushSave();
    clearTimeout(renderHome._t);
    renderHome._t = setTimeout(function () {
      if (currentView === 'home') renderApp();
    }, 60000);
    const wrap = el('div', 'home-wrap');

    // 问候 + 倒计时
    const hour = new Date().getHours();
    const hello = (hour < 5) ? '夜深了' : (hour < 11) ? '早上好' : (hour < 14) ? '中午好' : (hour < 18) ? '下午好' : '晚上好';
    const greet = el('div', 'home-greet');
    greet.appendChild(el('h2', null, hello));
    const examDays = homeExamDays();
    if (examDays != null) greet.appendChild(el('span', 'badge home-exam', '距目标 ' + examDays + ' 天'));
    wrap.appendChild(greet);

    // 今日概览 KPI
    const rows = homeSubjectRows();
    const totalDue = rows.reduce(function (a, r) { return a + (r.due || 0); }, 0);
    const totalWrong = rows.reduce(function (a, r) { return a + (r.wrongDue || 0); }, 0);
    const totalLearned = rows.reduce(function (a, r) { return a + (r.learned || 0); }, 0);
    const totalMin = rows.reduce(function (a, r) { return a + (r.min || 0); }, 0);
    const streak = homeStreak();
    const kpis = el('div', 'stat-overview home-kpis');
    const kpi = function (label, val, unit) { const c = el('div', 'stat-kpi'); c.appendChild(el('strong', null, String(val))); c.appendChild(el('span', 'muted', label + (unit || ''))); kpis.appendChild(c); };
    kpi('全库待复习', totalDue, '');
    kpi('错题待重做', totalWrong, '');
    kpi('今日已学', totalLearned, '');
    kpi('应用前台', totalMin, ' 分钟');
    kpi('连续学习', streak, ' 天');
    // 当前学科的复习与错题直达入口。
    const cur = rows.filter(function (r) { return r.current; })[0] || null;
    if (cur) {
      const hero = el('section', 'home-hero');
      const left = el('div', 'home-hero-main');
      left.appendChild(el('div', 'home-hero-eyebrow', '今天 · 当前学科'));
      left.appendChild(el('h3', 'home-hero-title', cur.name));
      left.appendChild(el('div', 'home-hero-summary', '知识卡待复习 ' + cur.due + ' 张 · 错题待重做 ' + cur.wrongDue + ' 张'));
      hero.appendChild(left);
      const actions = el('div', 'home-hero-actions');
      if (cur.due) actions.appendChild(homeTaskButton(cur, 'learn', true));
      if (cur.wrongDue) actions.appendChild(homeTaskButton(cur, 'wrong', !cur.due));
      if (!cur.due && !cur.wrongDue) {
        const start = el('button', 'home-task-button is-primary', cur.started ? '继续学习' : '开始学习');
        start.type = 'button'; start.setAttribute('data-home-subject', cur.sid); start.setAttribute('data-home-task', 'learn');
        start.addEventListener('click', function () { homeOpenSubject(cur.sid, 'learn'); });
        actions.appendChild(start);
      }
      hero.appendChild(actions);
      wrap.appendChild(hero);
    }

    if (totalDue === 0 && totalWrong === 0 && totalLearned > 0) {
      wrap.appendChild(el('p', 'home-all-clear', '今日到期的知识卡和错题均已完成。'));
    }

    const cols = el('div', 'home-cols');
    cols.appendChild(homeDueReviewPanel(rows));
    const sum = homeActionSummary();
    cols.appendChild(homeActionPanel(sum));
    wrap.appendChild(cols);
    wrap.appendChild(kpis);

    // 里程碑（最多 1 条最近解锁；点击查看深链或去里程碑时间线）
    const milestone = homePickMilestone(sum);
    if (milestone && !(milestone.defId === 'mile_learn_allclear' && (totalDue || totalWrong))) {
      const m = el('button', 'home-milestone');
      m.appendChild(el('span', 'home-milestone-tag', milestone.tag));
      m.appendChild(el('span', 'home-milestone-text', milestone.text));
      m.addEventListener('click', function () {
        if (typeof mileGo === 'function') mileGo(milestone.go || 'mile');
        else {
          currentModule = 'act';
          currentView = milestone.go || 'actHabit';
          renderApp();
        }
      });
      wrap.appendChild(m);
    }

    // 学科网格（分类切换：全部/学业/技能/语言/爱好，会话内状态）
    if (renderHome._cat === undefined) renderHome._cat = 'all';
    const CAT_LABELS = { acad: '学业类', skill: '技能类', lang: '语言类', hobby: '爱好类' };
    const catChips = el('div', 'chips home-cats');
    [['all', '全部'], ['acad', '学业类'], ['skill', '技能类'], ['lang', '语言类'], ['hobby', '爱好类']].forEach(function (c) {
      if (c[0] !== 'all' && !rows.some(function (r) { return (subjectList()[r.sid].group || 'acad') === c[0]; })) return; // 空分组不显示
      const chip = el('button', 'chip' + (renderHome._cat === c[0] ? ' active' : ''), c[1]);
      chip.addEventListener('click', function () { renderHome._cat = c[0]; renderApp(); });
      catChips.appendChild(chip);
    });
    wrap.appendChild(catChips);
    const cat = renderHome._cat;
    wrap.appendChild(el('h3', null, cat === 'all' ? '全部学科' : CAT_LABELS[cat]));
    const grid = el('div', 'home-grid');
    rows.filter(function (r) { return cat === 'all' || (subjectList()[r.sid].group || 'acad') === cat; }).forEach(function (r) {
      const card = el('button', 'home-card' + (r.current ? ' current' : ''));
      const url = subjectIconUrl(r.sid);
      if (url) {
        const img = document.createElement('img');
        img.src = url;
        img.className = 'home-card-icon';
        img.alt = '';
        card.appendChild(img);
      }
      // 2.1.7：学科图标统一走 assets/subject_icon/*.svg（src/store.mjs 的 SUBJECT_ICON_URLS），
      // 数据里不再有 icon 字段，也不再需要 emoji 兜底。
      card.appendChild(el('div', 'home-card-name', r.short));
      card.appendChild(el('div', 'muted', (r.mastery != null ? '掌握 ' + r.mastery + '%' : '尚未开始') + (r.due ? ' · 待复习 ' + r.due : '')));
      if (r.current) card.appendChild(el('span', 'home-card-now', '继续'));
      card.addEventListener('click', function () {
        if (r.sid !== currentSubjectId) switchSubject(r.sid);
        currentView = 'learn';
        renderApp();
      });
      grid.appendChild(card);
    });
    wrap.appendChild(grid);

    // 每日精选：每日一句 + 语言每日一句 + 爱好每日小知识
    const qPool = quotePool();
    const q = pickDaily(qPool, 'quote');
    if (q) {
      wrap.appendChild(el('h3', null, '每日精选'));
      wrap.appendChild(dailyCard({
        text: '「' + (q.item.text.split('。')[0]) + '。」',
        sub: '—— ' + q.item.title,
        onOpen: function () {
          switchSubject(q.item.sid);
          currentView = 'browse';
          renderApp();
          setTimeout(function () { jumpToCard(q.item.id); }, 350);
        },
        onRefresh: function () { refreshDaily(qPool, 'quote'); }
      }));
      const lPool = langPool();
      const s = pickDaily(lPool, 'lang');
      const fPool = factPool();
      const f = pickDaily(fPool, 'fact');
      if (s || f) {
        const duo = el('div', 'home-duo');
        if (s) {
          duo.appendChild(dailyCard({
            tag: '每日一句 · ' + s.item.name,
            text: s.item.text,
            sub: s.item.note,
            onOpen: function () {
              switchSubject(s.item.sid);
              currentView = 'learn';
              renderApp();
            },
            onSpeak: function () { speakSentence(s.item.text, s.item.lang); },
            onRefresh: function () { refreshDaily(lPool, 'lang'); }
          }));
        }
        if (f) {
          duo.appendChild(dailyCard({
            tag: '每日小知识 · ' + f.item.name,
            text: f.item.text,
            onOpen: function () {
              switchSubject(f.item.sid);
              currentView = 'browse';
              renderApp();
              setTimeout(function () { jumpToCard(f.item.id); }, 350);
            },
            onRefresh: function () { refreshDaily(fPool, 'fact'); }
          }));
        }
        wrap.appendChild(duo);
      }
    }

    app.appendChild(wrap);
  }
