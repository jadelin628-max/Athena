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
        const active = typeof subjectActiveCardIds === 'function' ? subjectActiveCardIds(sid, db) : null;
        Object.keys(db.cards).forEach(function (id) {
          if (active && !active[id]) return;
          const c = db.cards[id];
          if (c && (c.state !== 'new' || c.reps > 0)) started = true;
          if (c && (c.state === 'review' || c.state === 'learning' || c.state === 'relearning') && c.due && c.due <= now) due++;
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
          if ((active && !active[id]) || !db.cards[id]) return;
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

  // ---------------- 功能入口线稿图标（currentColor 单色，随文字颜色自适应） ----------------
  const UI_ICONS = {
    home: '<path d="M3.5 11 L12 3.5 L20.5 11"/><path d="M6 9.5 V20 H18 V9.5"/><path d="M10 20 V14.5 H14 V20"/>',
    deck: '<rect x="4" y="7.5" width="12.5" height="12.5" rx="2"/><path d="M8.5 4.5 H18 A2 2 0 0 1 20 6.5 V16"/>',
    wrong: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9 L15 15 M15 9 L9 15"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5 L20.5 20.5"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    chevron: '<path d="M9 5 L16 12 L9 19"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2 V12 L15.5 14"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M8 3.5 V7 M16 3.5 V7 M4 10 H20"/>',
    layers: '<path d="M12 4 L20 8 L12 12 L4 8 Z M4 12 L12 16 L20 12 M4 16 L12 20 L20 16"/>',
    refresh: '<path d="M19.5 10 A7.5 7.5 0 0 0 6.2 7.1 L4.5 9 M4.5 5.5 V9 H8 M4.5 14 A7.5 7.5 0 0 0 17.8 16.9 L19.5 15 M19.5 18.5 V15 H16"/>',

    pencil: '<path d="M4 20 L5.2 15.4 L16 4.6 A2.1 2.1 0 0 1 19 7.6 L8.2 18.4 Z"/><path d="M14.5 6.1 L17.5 9.1"/>',
    chart: '<path d="M5 20 V11 M12 20 V4.5 M19 20 V14"/><path d="M3 20.5 H21"/>',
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

  // 首页：以当前学科为主任务，跨科待办与全科摘要各自保持清晰的统计口径。
  // 学习面板只读当前学科。图表的数字同时以文本呈现。
  function studyDial(value, label) {
    const ring = el('div', 'study-dial');
    ring.style.setProperty('--sweep', Math.max(0, Math.min(100, value || 0)) + '%');
    const center = el('div', 'dial-core');
    center.appendChild(el('strong', '', value + '%'));
    center.appendChild(el('span', '', label));
    ring.appendChild(center);
    return ring;
  }

  function studyWeek(log) {
    const panel = el('section', 'week-panel');
    const head = el('div','week-head');
    const period = el('select','week-period');
    period.setAttribute('aria-label','趋势周期');
    for (const [days,name] of [[1,'近七日'],[7,'近七周']]) {
      const o = el('option','',name); o.value = days; period.appendChild(o);
    }
    head.appendChild(period);
    const controls = el('div','week-switch');
    const label = el('div','week-value');
    label.setAttribute('aria-live','polite');
    const plot = el('div', 'week-plot');
    const today = new Date();
    function buckets(size) {
      return Array.from({length:7}, (_,i) => {
        const day = new Date(today);
        day.setDate(today.getDate() - (6-i)*size);
        const end = fmtDate(day);
        const name = size === 1 ? (i === 6 ? '今' : '日一二三四五六'[day.getDay()]) : end.slice(5).replace('-','/');
        let count = 0, minutes = 0, key;
        for (let j = 0; j < size; j++) {
          key = fmtDate(day);
          count += Math.max(0,Number(log?.daily?.[key]) || 0);
          minutes += Math.max(0,Number(log?.studyTime?.[key]) || 0) / 60000;
          day.setDate(day.getDate()-1);
        }
        return {key:size === 1 ? end : key+' 至 '+end, name, count, minutes};
      });
    }
    let days = buckets(1);
    period.onchange = () => { days = buckets(Number(period.value)); selected = 6; draw(); };
    let metric = 'count', selected = 6;
    const buttons = [], bars = [];
    function draw() {
      const values = days.map(d => d[metric]);
      const max = Math.max(...values) || 1;
      const fmt = n => metric === 'count' ? n + ' 次' : (n > 0 && n < 1 ? '不足 1' : Math.round(n)) + ' 分钟';
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.value === metric)));
      bars.forEach((b,i) => {
        b.setAttribute('aria-pressed', String(i === selected));
        b.classList.toggle('has-value', values[i] > 0);
        b.lastElementChild.textContent = days[i].name;
        b.title = days[i].key + ' · ' + fmt(values[i]);
        b.setAttribute('aria-label', b.title);
        b.style.setProperty('--level', (100 * values[i] / max) + '%');
      });
      label.textContent = (period.value === '7' ? '截至 '+days[selected].name : selected === 6 ? '今天' : days[selected].key.slice(5)) + ' ' + fmt(values[selected]) +
        '  ·  合计 ' + fmt(values.reduce((n,v)=>n+v,0));
    }
    for (const [key,text] of [['count','评分'],['minutes','前台时长']]) {
      const b = el('button','',text);
      b.type = 'button'; b.value = key;
      b.addEventListener('click', () => { metric=key; draw(); });
      buttons.push(b); controls.appendChild(b);
    }
    days.forEach((d,i) => {
      const b = el('button','week-day');
      b.type='button';
      b.appendChild(el('span','week-bar'));
      b.appendChild(el('span','',d.name));
      b.addEventListener('click', () => { selected=i; draw(); });
      bars.push(b); plot.appendChild(b);
    });
    head.appendChild(controls); panel.append(head,plot,label);
    draw();
    return panel;
  }

  function studyDistribution(s, sub) {
    const panel = el('section','study-distribution');
    let groups;
    if (sub) {
      groups = ['待诊断','理解','练习','独立','完成'].map(label => [label,0]);
      for (const id of sub.seed) {
        const rec = sub.cards[id] || newCardRec();
        const phase = rec.phase || 0;
        const complete = rec.done && cardDone(rec);
        groups[complete ? 4 : phase === 0 ? 0 : phase < 3 ? 1 : phase < 5 ? 2 : 3][1]++;
      }
    } else {
      groups = [['未学',s.fresh],['学习中',s.learn],['待复习',s.due],['未到期',s.review]];
    }
    const heading = el('strong','',sub ? '建构阶段分布' : '卡片状态分布');
    const track = el('div','study-stack');
    track.setAttribute('aria-hidden','true');
    const legend = el('div','study-key');
    groups.forEach(([name,n],i) => {
      const item = el('div','tone-'+i);
      item.append(el('span','',name),el('strong','',String(n)));
      legend.appendChild(item);
      if (n) {
        const part = el('span','tone-'+i);
        part.style.flex = String(n);
        track.appendChild(part);
      }
    });
    panel.append(heading,track,legend);
    return panel;
  }

  function studyOutlook(sub) {
    const box = el('div','study-outlook');
    if (sub) {
      const id = sub.queue[0];
      const route = id && constructRoute(sub,id,REL);
      const need = sub.queue.filter(k=>sub.cards[k]?.fails > 0).length;
      const lead = el('strong','',id ? '当前前置 · '+(route?.gaps || 0)+' 张未完成' : '本轮已完成');
      box.appendChild(lead);
      if (need) {
        const retry = el('button','route-entry','需巩固 '+need);
        retry.onclick = () => openStudyMap(null,null,'retry');
        box.appendChild(retry);
      }
      if (id) {
        const go = el('button','route-entry','建构路线 ↗');
        go.onclick = () => openStudyMap(id,route?.gaps ? 'before' : 'near');
        box.appendChild(go);
      }
    } else {
      const now = Date.now(), target = Math.round(desiredRetention()*100);
      const start = new Date(now); start.setHours(0,0,0,0);
      const end = new Date(start); end.setDate(end.getDate()+7);
      let due=0, upcoming=0, weak=0;
      for (const {id} of DATA) {
        const c = card(id);
        if (!c) continue;
        const key = studyNodeState(c,currentR(id),target,false,now);
        if (key==='due') due++;
        if (key==='weak') weak++;
        if (c.state==='review' && c.due>now && c.due<end.getTime()) upcoming++;
      }
      const horizon = el('strong','','未来七日新增到期 '+upcoming+' 张');
      horizon.title = '含今天剩余时间与随后六天，仅统计本学科复习卡';
      box.appendChild(horizon);
      for (const [name,key,n] of [['到期','due',due],['薄弱','weak',weak]]) {
        const b = el('button','route-entry',name+' '+n);
        b.disabled = !n;
        b.onclick = () => openStudyMap(null,null,key);
        box.appendChild(b);
      }
    }
    return box;
  }

  function subjectDashboard(current) {
    const panel = el('section','subject-dashboard');
    panel.setAttribute('aria-label','本学科概览');
    const state = constructPreview(), sid = currentSubjectId;
    const building = modeOf(state,sid) === 'construct';
    const prog = building && progressOf(state,sid);
    const overview = el('div','subject-pulse');
    overview.appendChild(studyDial(building ? prog.pct : current.avg,building ? '建构进度' : '平均掌握度'));
    const legend = el('div','pulse-legend');
    const items = building ? [['全科卡片',prog.total],['已完成',prog.done],['待建构',prog.remaining]]
      : [['知识卡',current.total],['重点队列',activeIdsForUI.length],['重点剩余',activeStudyCount()]];
    for (const [name,n] of items) {
      const row = el('div');
      row.append(el('span','',name),el('strong','',n + ' 张'));
      legend.appendChild(row);
    }
    overview.appendChild(legend);
    const sub = building ? subjectState(state,sid) : null;
    panel.append(overview,studyWeek(DB.log),studyOutlook(sub));
    const priority = chapterBridges(null,sub,true);
    if (priority) panel.appendChild(priority);
    return panel;
  }


  function renderTodayWorkspace(app) {
    const rows = homeSubjectRows();
    const cur = rows.find(function (r) { return r.current; });
    const building = constructModeFor(currentSubjectId) === 'construct';
    const sum = homeActionSummary();
    const totalDue = rows.reduce(function (n, r) { return n + r.due; }, 0);
    const totalWrong = rows.reduce(function (n, r) { return n + r.wrongDue; }, 0);
    const totalLearned = rows.reduce(function (n, r) { return n + r.learned; }, 0);
    const totalMin = rows.reduce(function (n, r) { return n + r.min; }, 0);
    const wrap = el('div', 'home-wrap today-workspace');
    const heading = el('div', 'today-heading home-greet');
    heading.appendChild(el('h2', null, '今日学习'));
    const date = new Date();
    const dateText = (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日  ' + ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][date.getDay()];
    const dateBox = el('div', 'today-date', dateText);
    const exam = homeExamDays();
    if (exam != null) dateBox.appendChild(el('span', 'today-exam', '距目标 ' + exam + ' 天'));
    heading.appendChild(dateBox);
    wrap.appendChild(heading);

    const grid = el('div', 'today-layout');
    const main = el('div', 'today-main');
    const aside = el('aside', 'today-aside');
    if (cur) {
      const hero = el('section', 'today-hero home-hero');
      const body = el('div', 'today-hero-body');
      body.appendChild(el('div', 'today-subject', cur.name));
      const taskTitle = building && !cur.due && !cur.wrongDue ? '初学建构' : cur.due ? cur.due + ' 张知识卡待复习' : cur.wrongDue ? cur.wrongDue + ' 道错题待重做' : '暂无到期任务';
      body.appendChild(el('h3', 'today-task-title home-hero-title', taskTitle));
      const summary = el('span', 'sr-only home-hero-summary', '知识卡待复习 ' + cur.due + ' 张 · 错题待重做 ' + cur.wrongDue + ' 道');
      body.appendChild(summary);
      const action = function (kind, label, primary) {
        const b = el('button', 'home-task-button today-action' + (primary ? ' is-primary' : ''), label);
        b.type = 'button'; b.setAttribute('data-home-subject', cur.sid); b.setAttribute('data-home-task', kind);
        b.addEventListener('click', function () { homeOpenSubject(cur.sid, kind); });
        return b;
      };
      body.appendChild(action(cur.due || !cur.wrongDue ? 'learn' : 'wrong', building && (cur.due || !cur.wrongDue) ? '继续建构' : cur.due ? '开始学习' : cur.wrongDue ? '去重做' : cur.started ? '继续学习' : '开始学习', true));
      if (cur.wrongDue && !cur.due) body.appendChild(action('learn', cur.started ? '继续学习' : '开始学习', false));
      hero.appendChild(body);
      if (cur.due && cur.wrongDue) {
        const second = el('div', 'today-hero-secondary');
        second.appendChild(el('span', null, cur.wrongDue + ' 道错题待重做'));
        second.appendChild(action('wrong', '去重做', false));
        hero.appendChild(second);
      }
      main.appendChild(hero);
    }
    if (!totalDue && !totalWrong && totalLearned) main.appendChild(el('p', 'home-all-clear', '今日到期的知识卡和错题均已完成。'));
    const current = stats();
    main.appendChild(subjectDashboard(current));

    const dueRows = rows.filter(function (r) { return !r.current && (r.due || r.wrongDue); })
      .sort(function (a, b) { return (b.due + b.wrongDue) - (a.due + a.wrongDue); });
    if (dueRows.length) {
      const due = el('section', 'today-due home-due');
      const dueHeading = el('div', 'today-section-heading');
      dueHeading.appendChild(el('h3', null, '其他学科待办'));
      dueHeading.appendChild(el('span', 'muted', dueRows.length + ' 门学科'));
      due.appendChild(dueHeading);
      const header = el('div', 'today-due-head');
      ['学科', '待复习', '待重做'].forEach(function (x) { header.appendChild(el('span', null, x)); });
      due.appendChild(header);
      const list = el('div', 'home-due-list');
      dueRows.forEach(function (row) {
        const line = el('div', 'today-due-row home-due-row');
        const name = el('div', 'today-due-name');
        const url = subjectIconUrl(row.sid);
        if (url) { const img = document.createElement('img'); img.src = url; img.alt = ''; name.appendChild(img); }
        name.appendChild(el('span', 'home-due-name', row.short || row.name)); line.appendChild(name);
        ['learn', 'wrong'].forEach(function (kind) {
          const count = kind === 'learn' ? row.due : row.wrongDue;
          if (!count) { line.appendChild(el('span', 'today-empty-count', '—')); return; }
          const b = el('button', 'today-count', count + (kind === 'learn' ? ' 张' : ' 道') + ' ↗');
          b.type = 'button'; b.setAttribute('data-home-subject', row.sid); b.setAttribute('data-home-task', kind);
          b.setAttribute('aria-label', row.name + (kind === 'learn' ? '待复习 ' : '待重做 ') + count + (kind === 'learn' ? ' 张' : ' 道'));
          b.addEventListener('click', function () { homeOpenSubject(row.sid, kind); }); line.appendChild(b);
        });
        list.appendChild(line);
      });
      due.appendChild(list); main.appendChild(due);
    }

    const subjects = el('details', 'today-subjects');
    subjects.open = !!renderHome._subjectsOpen;
    subjects.addEventListener('toggle', function () { renderHome._subjectsOpen = subjects.open; });
    subjects.appendChild(el('summary', null, '全部学科'));
    const groups = [['acad', '学业类'], ['skill', '技能类'], ['lang', '语言类'], ['hobby', '爱好类']];
    groups.forEach(function (group) {
      const members = rows.filter(function (r) { return (subjectList()[r.sid].group || 'acad') === group[0]; });
      if (!members.length) return;
      const section = el('section', 'today-subject-group'); section.appendChild(el('h4', null, group[1]));
      const cards = el('div', 'home-grid');
      members.forEach(function (r) {
        const card = el('button', 'home-card' + (r.current ? ' current' : ''));
        card.type = 'button';
        const url = subjectIconUrl(r.sid);
        if (url) { const img = document.createElement('img'); img.src = url; img.alt = ''; img.className = 'home-card-icon'; card.appendChild(img); }
        card.appendChild(el('span', 'home-card-name', r.short || r.name));
        card.appendChild(el('span', 'muted', r.mastery != null ? '掌握 ' + r.mastery + '%' : '尚未开始'));
        card.addEventListener('click', function () { homeOpenSubject(r.sid, 'learn'); }); cards.appendChild(card);
      });
      section.appendChild(cards); subjects.appendChild(section);
    });
    main.appendChild(subjects);

    const overview = el('section', 'today-overview');
    overview.appendChild(el('h3', null, '全科概览'));
    const big = el('div', 'today-overview-big');
    [['今日已学', totalLearned, '张'], ['前台时长', totalMin, '分钟']].forEach(function (item) {
      const cell = el('div', 'today-overview-cell'); cell.appendChild(el('span', null, item[0]));
      const value = el('strong', null, String(item[1])); value.appendChild(el('small', null, ' ' + item[2])); cell.appendChild(value); big.appendChild(cell);
    });
    overview.appendChild(big);
    [['知识卡待复习', totalDue + ' 张'], ['错题待重做', totalWrong + ' 道'], ['连续学习', homeStreak() + ' 天']].forEach(function (item) {
      const line = el('div', 'today-overview-line'); line.appendChild(el('span', null, item[0])); line.appendChild(el('strong', null, item[1])); overview.appendChild(line);
    });
    aside.appendChild(overview);
    const actionPanel = el('section', 'today-side-section'); actionPanel.appendChild(el('h3', null, '今日行动'));
    const actionLine = function (name, glyph, detail, view) {
      const b = el('button', 'today-side-link'); b.type = 'button';
      b.appendChild(icon(glyph)); b.appendChild(el('span', null, name)); b.appendChild(el('span', 'today-side-value', detail)); b.appendChild(icon('chevron'));
      b.addEventListener('click', function () { currentModule = 'act'; currentView = view; renderApp(); }); actionPanel.appendChild(b);
    };
    actionLine('习惯树', 'habit', sum.habit.has ? '已完成 ' + sum.habit.done + ' / ' + sum.habit.total : '尚未启用', 'actHabit');
    const statuses = { running: '专注中', scouting: '侦查中', reserved: '预约中', awaiting_verdict: '待裁决', cleared: '已清空', idle: '空闲', none: '空闲' };
    actionLine('专注链', 'clock', statuses[sum.focus.status] || '空闲', 'actFocus');
    aside.appendChild(actionPanel);
    const milestone = homePickMilestone(sum);
    if (milestone && !(milestone.defId === 'mile_learn_allclear' && (totalDue || totalWrong))) {
      const b = el('button', 'today-milestone'); b.type = 'button';
      b.appendChild(el('span', null, milestone.tag)); b.appendChild(el('strong', null, milestone.text));
      b.addEventListener('click', function () { if (typeof mileGo === 'function') mileGo('mile'); }); aside.appendChild(b);
    }
    const giftWindow = Date.now() >= Date.parse('2026-12-18T00:00:00+08:00') && Date.now() < Date.parse('2026-12-21T00:00:00+08:00');
    if (giftWindow && typeof mileLoad === 'function' && !mileLoad().hits.some(function (h) { return h.defId === 'mile_v3_exam'; })) {
      const gift = el('button', 'today-exam-gift', '✦  给出发前夜的你');
      gift.type = 'button';
      gift.addEventListener('click', mileOpenExamGift);
      aside.appendChild(gift);
    }
    const tools = el('section', 'today-side-section today-tools'); tools.appendChild(el('h3', null, '学习工具'));
    [['pencil', '自测', 'quiz'], ['bank', '题库', 'bank']].forEach(function (item) {
      const b = el('button', 'today-side-link home-shortcut'); b.type = 'button';
      b.setAttribute('data-action', 'nav'); b.setAttribute('data-arg', item[2]); b.setAttribute('data-home-entry', item[2]);
      b.appendChild(icon(item[0])); b.appendChild(el('span', 'home-shortcut-label', item[1])); b.appendChild(icon('chevron')); tools.appendChild(b);
    });
    aside.appendChild(tools);
    grid.appendChild(main); grid.appendChild(aside); wrap.appendChild(grid); app.appendChild(wrap);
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
    renderTodayWorkspace(app);
  }
