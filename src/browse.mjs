    if (typeof deviceBackupWriting !== 'undefined' && deviceBackupWriting) return;
    // 切科加载中：DATA 已是新科、DB 还是旧科，渲染会读不到卡片记录；等加载回调再渲染。
    if (typeof dbReadyForCurrent === 'function' && !dbReadyForCurrent()) return;
    const app = document.getElementById('app');
    app.innerHTML = '';
    // 知识网络：占满主区宽度（图谱需要横向空间）；离开时退出全屏
    document.body.classList.toggle('view-network', currentView === 'network');
    if (currentView !== 'network' && typeof netExitFull === 'function') netExitFull();
    if (currentView === 'home') renderHome();
    else if (currentView === 'learn') renderLearn();
    else if (currentView === 'browse') renderBrowse();
    else if (currentView === 'quiz') renderQuiz();
    else if (currentView === 'bank') renderBank();
    else if (currentView === 'statistics') renderStatistics();
    else if (currentView === 'help') renderHelp();
    else if (currentView === 'appHelp') renderAppHelp();
    else if (currentView === 'wrong') renderWrongLearn();
    else if (currentView === 'wrongBrowse') renderWrongBrowse();
    else if (currentView === 'wrongStats') renderWrongStats();
    else if (currentView === 'principle') renderPrinciples();
    else if (currentView === 'settings') renderSettings();
    else if (currentView === 'mile') renderMile();
    else if (currentView === 'network') renderNetwork();
    else if (currentView === 'actPlan' || currentView === 'actHabit' || currentView === 'actFocus' || currentView === 'actHelp') renderAct();
    // 高亮一级 tab + 渲染二级导航
    document.querySelectorAll('.module-tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-arg') === currentModule);
    });
    const homeBtn = document.getElementById('homeBtn');
    if (homeBtn) homeBtn.classList.toggle('active', currentView === 'home');
    if (typeof simplifyExplanations === 'function') simplifyExplanations(app);
    renderSubnav();
    renderDock();
    const vf = el('div', 'app-version');
    vf.textContent = 'Athena · 版本 v' + VERSION;
    app.appendChild(vf);
    updateNavBadge();
    updateBrand();
    snapshotMastery();
  }

  // T190 第 6 条：更上方那条「今天已学习 x 张」也是可勾选的数据标签。
  // 学习页与错题页共用同一份清单与同一份全局偏好（statsTagOn），选项比旧版多一倍。
  function statsTagValues() {
    const s = stats();
    const t = todayStr();
    const counts = (DB.log && DB.log.counts && DB.log.counts[t]) || {};
    const wrongAll = Object.keys((DB && DB.wrongs) || {});
    const now = Date.now();
    const map = {
      todayReviewed: '今天已学习 ' + todayReviewed() + ' 张',
      todayNew: '今日新学 ' + DATA.filter(function (f) { return card(f.id).firstLearn === t; }).length + ' 张',
      todayMin: '今日前台 ' + todayStudyMin() + ' 分钟',
      due: '待复习 ' + s.due + ' 张',
      incompleteNew: '未学完新卡 ' + incompleteNewCount() + ' 张',
      total: '总计 ' + s.total,
      active: '重点队列 ' + activeIdsForUI.length + ' 张 · 剩余 ' + activeStudyCount(),
      avg: '平均掌握 ' + s.avg + '%',
      graduated: '已稳固 ' + graduatedCount() + ' 张',
      freshNew: '未学新卡 ' + s.fresh + ' 张',
      goal: '距目标 ' + (countdownDays() == null ? '未设置' : countdownDays() + ' 天'),
      lapses: '累计遗忘 ' + totalLapses() + ' 次',
      todayWrong: '今日重做错题 ' + (counts.w || 0) + ' 道',
      wrongDue: '到期错题 ' + wrongAll.filter(function (id) {
        const w = DB.wrongs[id]; return w.state === 'review' && w.due <= now;
      }).length + ' 道',
      wrongAvg: '错题平均掌握 ' + (wrongAll.length
        ? Math.round(wrongAll.reduce(function (a, id) { return a + wrongMastery(id).pct; }, 0) / wrongAll.length)
        : 0) + '%',
      wrongTotal: '错题总计 ' + wrongAll.length + ' 道'
    };
    return map;
  }

  function statsTagText(key) { return statsTagValues()[key] || ''; }

  // 精简视觉标签保留完整说明供读屏和悬停；所有值仍由同一快照生成。
  const STATS_METRIC_VIEW = {
    todayReviewed: ['check', '今日已学', '今天已学习'], todayNew: ['plus', '今日新学', '今日新学'],
    todayMin: ['clock', '前台时长', '今日前台'], due: ['clock', '待复习', '待复习'],
    incompleteNew: ['refresh', '学习中新卡', '未学完新卡'], total: ['layers', '卡片总数', '总计'],
    active: ['star', '重点总/剩', '重点队列'], avg: ['chart', '平均掌握', '平均掌握'],
    graduated: ['check', '已稳固', '已稳固'], freshNew: ['deck', '未学新卡', '未学新卡'],
    goal: ['calendar', '距目标', '距目标'], lapses: ['refresh', '累计遗忘', '累计遗忘'],
    todayWrong: ['check', '今日错题', '今日重做错题'], wrongDue: ['wrong', '到期错题', '到期错题'],
    wrongAvg: ['chart', '错题掌握', '错题平均掌握'], wrongTotal: ['layers', '错题总数', '错题总计']
  };
  function updateStatsScrollControls() {
    document.querySelectorAll('.stats-bar').forEach(function (bar) {
      const track = bar.querySelector('.stats-track'); const next = bar.querySelector('.stats-scroll-next');
      if (!track || !next) return;
      const overflow = track.scrollWidth > track.clientWidth + 1;
      next.hidden = !overflow;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      track.classList.toggle('has-more', overflow && !atEnd);
      track.classList.toggle('has-before', overflow && track.scrollLeft > 1);
      const label = atEnd ? '回到数据开头' : '查看更多数据';
      next.setAttribute('aria-label', label); next.setAttribute('title', label);
      next.classList.toggle('is-end', atEnd);
    });
  }
  window.addEventListener('resize', updateStatsScrollControls);
  function renderStatsBar(keys) {
    const bar = el('div', 'stats-bar');
    const track = el('div', 'stats-track');
    track.setAttribute('role', 'region');
    track.setAttribute('aria-label', '学习数据，可横向滚动查看');
    track.tabIndex = 0;
    const values = statsTagValues();
    let metricCount = 0;
    keys.forEach(function (key) {
      const text = values[key]; const spec = STATS_METRIC_VIEW[key];
      if (!text || !spec) return;
      let value = text.slice(spec[2].length).trim();
      if (key === 'active') value = activeIdsForUI.length + ' / ' + activeStudyCount();
      const item = el('span', 'stat');
      item.setAttribute('data-stat-key', key); item.setAttribute('title', text);
      item.setAttribute('role', 'group'); item.setAttribute('aria-label', text);
      const mark = el('span', 'stat-icon'); mark.appendChild(icon(spec[0])); item.appendChild(mark);
      const info = el('span', 'stat-info');
      info.appendChild(el('span', 'stat-label', spec[1]));
      info.appendChild(el('strong', 'stat-value', value));
      item.appendChild(info);
      track.appendChild(item); metricCount++;
    });
    if (!metricCount) bar.hidden = true;
    bar.appendChild(track);
    const next = el('button', 'icon-btn stats-scroll-next'); next.type = 'button';
    next.hidden = true; next.setAttribute('aria-label', '查看更多数据'); next.setAttribute('title', '查看更多数据');
    next.appendChild(icon('chevron'));
    next.addEventListener('click', function () {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: Math.max(80, track.clientWidth * .8), behavior: 'smooth' });
    });
    track.addEventListener('scroll', updateStatsScrollControls, { passive: true });
    track.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        track.scrollBy({ left: (event.key === 'ArrowRight' ? 1 : -1) * track.clientWidth, behavior: 'smooth' });
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        track.scrollTo({ left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: 'smooth' });
      }
    });
    bar.appendChild(next); requestAnimationFrame(updateStatsScrollControls);
    return bar;
  }
  function statsBar() { return renderStatsBar(statsTagsShown()); }

  // ---------------- T181 试点：本地提取信号 ----------------
  // C9 裁定「新增状态首版只落本地」：云同步载荷是整份 DB，写进 DB.cards / DB.wrongs
  // 会被同步；prefSet 落在全局偏好里同样会同步。故用独立 localStorage 键，只做观测。
  // 这些信号（评分 / 用时）只影响呈现与后续入队参考，
  // 绝不进入 FSRS 输入、不新增评分档、不改 21 权重。
  const PILOT_SIGNAL_KEY = 'athena_pilot_signals_v1';
  const PILOT_SIGNAL_MAX = 500;
  // R4：本次会话的激活队列成员（用于界面标记来源与「移出重点」）。
  let activeIdsForUI = [];
  // T189 第 6 条：错题页等其它入口会直接写本地重点队列，学习页此前只在 buildSession()
  // 里读一次，切回来既不刷新徽标也不把新卡插进待学区 —— 入队看起来「没实装」。
  // 这里用一份签名记住上次同步过的成员，每次进入学习页都重读本地状态；
  // 只有「新增且尚未在 deck 里」的卡才增量插入，不重建队列、不打断当前卡与已学进度。
  let activeQueueSeen = null;
  function activeQueueSig(ids) { return (ids || []).join('|'); }
  function syncActiveQueueForUI() {
    const all = DATA.map(function (f) { return f.id; });
    const st = activeQueueEnsure(currentSubjectId, Date.now());
    const ids = queueIds(st, currentSubjectId, all);
    activeIdsForUI = ids;
    // 同步器只插「现在真该学」的成员：已学未到期的卡入队是身份变化，不该插进今天的会话
    const syncIds = activeStudyIds();
    const out = syncActiveIntoDeck(deck, pos, frontier, syncIds, activeQueueSeen);
    activeQueueSeen = out.sig;
    if (!out.changed) return false;
    deck = out.deck;
    saveSession();
    return true;
  }
  function isActiveCard(id) { return activeIdsForUI.indexOf(id) >= 0; }
  // T190 第 5 条：把「优先」显示成可见的名次，而不只是一句含糊的「已排到前面」。
  function activeRank(id) { return activeIdsForUI.indexOf(id) + 1; }
  // 重点队列里「现在真的该学」的张数：未学 + 已到期。已学未到期的卡只是身份还在队列，
  // 不该算作「待学」，也不该被塞回会话。徽标显示「总数 · 剩余」两项，不再报位置。
  function activeStudyIds(now) {
    const t = now || Date.now();
    return activeIdsForUI.filter(function (id) {
      const c = typeof card === 'function' ? card(id) : null;
      if (!c) return false;
      if (c.state === 'new') return true;
      return c.due <= t;
    });
  }
  function activeStudyCount() { return activeStudyIds().length; }
  function activateCard(id) {
    const st = queueAdd(activeQueueRead(), currentSubjectId, {
      id: id, source: 'user', weight: SOURCE_WEIGHT.user, addedAt: Date.now()
    });
    activeQueueSave(st);
    // 用户主动加回重点：撤销「手动移出」记录，否则下次补齐时会被跳过
    if (typeof activeOptoutSet === 'function') activeOptoutSet(currentSubjectId, id, false);
    // 用户主动加回重点：撤销「手动移出」记录，否则下次补齐时会被跳过
    if (typeof activeOptoutSet === 'function') activeOptoutSet(currentSubjectId, id, false);
    activeIdsForUI = queueIds(st, currentSubjectId, DATA.map(function (f) { return f.id; }));
    activeQueueSeen = activeQueueSig(activeIdsForUI);
    renderApp();
  }
  function deactivateCard(id) {
    activeQueueSave(queueRemove(activeQueueRead(), currentSubjectId, id));
    // 记下「这张是我手动移出的」：自动补齐（queueTopUpImportance）会跳过它，
    // 否则下次进科就被灌回来，用户会觉得「移出无效」。换重要度算法版本时该记录作废。
    if (typeof activeOptoutSet === 'function') activeOptoutSet(currentSubjectId, id, true);
    // 记下「这张是我手动移出的」：自动补齐（queueTopUpImportance）会跳过它，
    // 否则下次进科就被灌回来，用户会觉得「移出无效」。换重要度算法版本时该记录作废。
    if (typeof activeOptoutSet === 'function') activeOptoutSet(currentSubjectId, id, true);
    activeIdsForUI = activeIdsForUI.filter(function (x) { return x !== id; });
    activeQueueSeen = activeQueueSig(activeIdsForUI);
    renderApp();
  }
  function pilotSignalsRead() {
    try {
      const raw = localStorage.getItem(PILOT_SIGNAL_KEY);
      const o = raw ? JSON.parse(raw) : null;
      return (o && Array.isArray(o.list)) ? o.list : [];
    } catch (e) { return []; }
  }
  function pilotSignalSave(sig) {
    try {
      const list = pilotSignalsRead();
      list.push(sig);
      const trimmed = list.length > PILOT_SIGNAL_MAX ? list.slice(-PILOT_SIGNAL_MAX) : list;
      localStorage.setItem(PILOT_SIGNAL_KEY, JSON.stringify({ v: 1, list: trimmed }));
    } catch (e) { /* 隐私模式 / 配额满：信号是可选观测，绝不阻断评分 */ }
  }
  // 当前卡片的一次提取上下文（切卡重置）。reveal 是 DOM 操作不重绘，重绘时 id 相同故保留。
  let cardShownAt = 0;
  // 一次提取的任务上下文仍按卡缓存，切卡才重置。
  let sessionTask = null;
  let taskCardId = null;
  function pilotResetFor(id) {
    if (taskCardId === id) return;
    taskCardId = id;
    cardShownAt = Date.now();
    sessionTask = null;
  }
  // 单一路径：所有卡统一经 buildQuestion()，差异只在正文本身。
  function currentTask(id, f) {
    if (!sessionTask || sessionTask.id !== id) {
      sessionTask = { id: id, view: selectView(f, viewStateRead(), wrongCauseFor(id), Date.now()) };
    }
    return buildQuestion(Object.assign({ catLabel: CATS[f.cat] }, f), sessionTask.view, {});
  }

  // ---------------- 学习视图 · 交错练习 ----------------
  // 辨析聚类：把「真有关系」的卡（REL 中 tag=同类/对比/类比）聚成簇、簇内相邻出现，
  // 无关联的卡不硬凑、按章节轮转。纯函数在 src/interleave.mjs。
  function catOfId(id) {
    const f = DATA.find(function (x) { return x.id === id; });
    return f ? f.cat : '?';
  }
  // 卡片整体类型（概念 / 公式 / 定理 / 辨析 / 做题程序 / 应用）：显式标注优先，
  // 否则由标题与检索短语判定。它只用于同类易混判定与反预热分组，不生成卡片内容。
  function cardTypeFor(id) {
    const f = DATA.find(function (x) { return x.id === id; }) || { id: id };
    const phrase = (metaOf(id) && metaOf(id)[1]) || '';
    return (typeof cardTypeOf === 'function') ? cardTypeOf(f, phrase) : 'concept';
  }
  // T181 反预热：分组键从「只看章节」扩到「章节 + 卡片类型 + 检索模板前缀」。
  // 同一模板（如「求极限：…」）连排时，上一张的措辞会预热下一张，提取被绕过；
  // 簇内相邻是辨析交错的既定行为，不在这一层打散。纯函数在 src/interleave.mjs。
  function pilotPreheatKey(id) {
    const phrase = (metaOf(id) && metaOf(id)[1]) || '';
    const prefix = String(phrase).split(/[：:]/)[0].trim() || '综合';
    return catOfId(id) + '|' + cardTypeFor(id) + '|' + prefix;
  }
  function interleaveByIds(ids) {
    return interleaveRelated(ids, REL, catOfId, pilotPreheatKey, cardTypeFor);
  }
  // 到期复习：先按重要度(星)分层，层内再做辨析聚类，兼顾「重要优先」与「相关卡较近」
  // R4 / §11.5：普通队列排序 = 到期优先 → 预测保留度升序 → 同章/同模板交错打散 → 同级先易后难。
  // 「先易后难」是同级 tiebreaker（星标低者先），不是主序；主序仍是到期日与保留度。
  function interleaveByRetention(ids) {
    const tiers = {};
    ids.forEach(function (id) {
      const band = retentionBand(mastery(id).pct);
      (tiers[band] = tiers[band] || []).push(id);
    });
    const ctx = {
      dueOf: function (id) { return card(id).due; },
      masteryOf: function (id) { return mastery(id).pct; },
      starOf: function (id) {
        if (typeof importanceStarOf === 'function') {
          const k = importanceStarOf(id, currentSubjectId);
          if (k) return k;
        }
        return (metaOf(id) && metaOf(id)[0]) || 0;
      }
    };
    return Object.keys(tiers).sort(function (a, b) { return Number(a) - Number(b); })
      .reduce(function (acc, k) {
        const arr = tiers[k].slice().sort(function (a, b) { return normalQueueCompare(a, b, ctx); });
        return acc.concat(interleaveByIds(arr));
      }, []);
  }

  // 新卡摄入：一次性引入全部未学新卡（时间预算为软上限，超出仅提示、不封顶引入）
  function introState() {
    if (!DB.log) DB.log = {};
    if (!DB.log.newIntro || !Array.isArray(DB.log.newIntro.ids)) DB.log.newIntro = { ids: [] };
    return DB.log.newIntro;
  }
  // 未完全学习的新卡：处于学习阶段、尚未毕业（曾经点过「忘记」）
  function incompleteNewCount() {
    return DATA.filter(function (f) { const c = card(f.id); return (c.state === 'learning' || c.state === 'relearning') && (c.grad | 0) === 0; }).length;
  }

  // ===== BEGIN TESTABLE queue order helpers =====
  // 学习队列顺序（设置项 queueOrder）：review = 先复习（历史行为，默认）/ new = 先新学。
  //
  // 队列按「会话」切两段，先后可换：
  //   复习会话 = 到期复习卡（state=review） + 重学步进卡（relearning）
  //   新学会话 = 未学新卡（state=new）   + 学习步进卡（learning）
  // 唯一的例外是**分钟级步进卡**（learning/relearning）：它们受短时记忆步进窗口（+2/+10 分钟）约束，
  // 无论顺序设置如何都要尽快回到队首，否则「先复习」会把刚评过的卡压到几十张之后。
  // 由此两种顺序只差一件事：**尚未开始的会话里的到期复习卡**是立刻插队，还是留在原地等该会话开始。
  // 默认顺序下活动会话永远是复习会话（rank 0），判据恒真 —— 与旧行为逐字一致（旧逻辑把所有到期卡吸回）。
  const QUEUE_ORDER_DEFAULT = 'review';
  const QUEUE_ORDERS = ['review', 'new'];

  function queueOrderOf(v) { return v === 'new' ? 'new' : QUEUE_ORDER_DEFAULT; }
  // 卡所属会话：new/learning → 新学；review/relearning → 复习
  function queueSessionOf(state) { return (state === 'new' || state === 'learning') ? 'new' : 'review'; }
  // 分钟级步进卡：必须立刻回队首的卡（不受队列顺序影响）
  function queueStepState(state) { return state === 'learning' || state === 'relearning'; }
  // 会话先后：['先做', '后做']
  function queueSessions(order) { return queueOrderOf(order) === 'new' ? ['new', 'review'] : ['review', 'new']; }
  function queueSessionRankOf(order, session) {
    const i = queueSessions(order).indexOf(session);
    return i < 0 ? QUEUE_ORDERS.length : i;
  }
  function queueCardRank(order, state) { return queueSessionRankOf(order, queueSessionOf(state)); }
  // 到期卡是否该立刻吸回队首：步进卡恒真；其余卡不晚于当前活动会话就吸回，晚于则留在待学区等该会话开始
  function queueSurfacesNow(order, activeSession, state) {
    if (queueStepState(state)) return true;
    return queueCardRank(order, state) <= queueSessionRankOf(order, activeSession);
  }
  // 稳定分组：按会话先后重排（组内保持输入顺序）——不重建会话，只重排未学队列
  function queueGroupBySession(ids, order, stateOf) {
    const buckets = { new: [], review: [] };
    (ids || []).forEach(function (id) {
      const r = stateOf(id);
      const k = queueSessionOf(r);
      if (buckets[k]) buckets[k].push(id);
    });
    const s = queueSessions(order);
    return buckets[s[0]].concat(buckets[s[1]]);
  }
  // 当前活动会话：frontier 起第一张卡的会话；队列走空时回落到最后一张卡的会话
  function queueActiveSession(ids, frontier, order, stateOf) {
    const list = ids || [];
    const f = Math.max(0, Math.min(frontier | 0, list.length));
    if (f < list.length) return queueSessionOf(stateOf(list[f]));
    if (list.length) return queueSessionOf(stateOf(list[list.length - 1]));
    return queueSessions(order)[0];
  }
  // 把「属于尚未开始会话的到期卡」插回待学区：插到它那一组的最前面（组内 due 由调用方排序保证）
  function queueMergeDeferred(tail, extra, order, stateOf) {
    const buckets = { new: [], review: [] };
    (extra || []).forEach(function (id) { buckets[queueSessionOf(stateOf(id))].push(id); });
    (tail || []).forEach(function (id) { buckets[queueSessionOf(stateOf(id))].push(id); });
    const s = queueSessions(order);
    return buckets[s[0]].concat(buckets[s[1]]);
  }
  // 队首区排序：**分钟级步进卡永远排在到期复习卡之前**（组内各自按到期升序，逾期最久者先做）。
  //   只按 due 混排会让刚评过的卡排到「逾期两天的复习卡」之后——它的 +2/+10 分钟窗口就白等了，
  //   所以步进卡必须抢占队首区第一位（与 Anki 的 learning-first 一致）。
  function queueSortFront(ids, stateOf, dueOf) {
    const stepRank = function (id) { return queueStepState(stateOf(id)) ? 0 : 1; };
    return (ids || []).slice().sort(function (a, b) {
      const ra = stepRank(a), rb = stepRank(b);
      if (ra !== rb) return ra - rb;
      return dueOf(a) - dueOf(b);
    });
  }
  // ===== END TESTABLE queue order helpers =====
  // ===== BEGIN TESTABLE prereq helpers =====
  // 新卡推送顺序：优先推「前置卡」——REL[A] 里的 { to: B, tag: '前置' } 表示 B 是 A 的前置。
  // 纯函数、自包含（不读 REL / 不读 DB）：关系表与「已学」判定都由调用方注入，
  // 所以队列编排不进 src/sched.mjs，也不碰 FSRS 公式。
  //
  // 排序口径（稳定拓扑分层）：
  //   · 层号 = 1 + 本批内未学前置的最大层号；无约束（无前置 / 前置已学 / 前置不在本批）落第 0 层；
  //   · 输出按（层, 输入序）排 ⇒ 前置恒在依赖之前，同层严格保持调用方传入的顺序（shuffle / 交错的结果）；
  //   · 环（互指前置，如 生产函数 ↔ 边际产量）先收成强连通分量 = 同一层：环内的边无法同时满足，
  //     是唯一允许被违反的边；分量之间严格按拓扑层（Tarjan 出栈序里前置分量必先出），绝不跨分量误伤；
  //   · 每张卡恰属一个分量、每个分量都有层号 ⇒ 输出长度恒等于去重后的输入长度，绝不死锁；
  //   · 零前置边时原样返回（无该 tag 的学科逐字不变）。

  // 前置判定统一走 src/relations.mjs 的中央元数据表（isPrereqTag → prereq 字段），
  // 不再各自硬编码 '前置' 字面量。方向语义保持不变：REL[A] 里的 { to:B, tag:'前置' }
  // 表示 B 是 A 的前置。node 单测把本 TESTABLE 块单独塞进 vm 时中央表未拼接，
  // 用同构兼容兜底（tests/relations.test.mjs 断言 isPrereqTag('前置') 与兜底一致）。
  function isPrereqTagSafe(tag) {
    return (typeof isPrereqTag === 'function') ? isPrereqTag(tag) : (tag === '前置');
  }

  // REL 取值：relOf 可以是 { id: edges[] } 表，也可以是 id => edges[] 函数；缺失或非法一律当空
  function prereqRelOf(id, relOf) {
    let edges = null;
    if (typeof relOf === 'function') {
      edges = relOf(id);
    } else if (relOf && typeof relOf === 'object') {
      edges = relOf[id];
    }
    return Array.isArray(edges) ? edges : [];
  }

  // A 的显式前置：中央表 prereq 关系（前置）的 to 列表（去重保序；跳过自引用/非字符串；缺失或非法返 []）
  function prereqOf(id, relOf) {
    const edges = prereqRelOf(id, relOf);
    const out = [];
    const seen = {};
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (!e || typeof e !== 'object' || !isPrereqTagSafe(e.tag)) continue;
      const to = e.to;
      if (typeof to !== 'string' || !to || to === id || seen[to]) continue;
      seen[to] = true;
      out.push(to);
    }
    return out;
  }

  // 把一批 id 排成「前置先于依赖」的顺序：不改入参、确定性、绝不死锁
  function prereqOrder(ids, relOf, learnedOf) {
    const list = [];
    const at = {};
    (Array.isArray(ids) ? ids : []).forEach(function (id) {
      if (typeof id !== 'string' || !id || at[id] !== undefined) return;
      at[id] = list.length;
      list.push(id);
    });
    const n = list.length;
    if (n < 2) return list;
    const isLearned = function (id) { return typeof learnedOf === 'function' && !!learnedOf(id); };
    // 邻接：只保留「本批内 + 尚未学」的前置边；其余前置已越过，不再拖住卡
    const deps = [];
    for (let i = 0; i < n; i++) deps.push([]);
    let edges = 0;
    for (let i = 0; i < n; i++) {
      const ps = prereqOf(list[i], relOf);
      for (let j = 0; j < ps.length; j++) {
        const pi = at[ps[j]];
        if (pi === undefined || pi === i || isLearned(ps[j])) continue;
        deps[i].push(pi);
        edges++;
      }
    }
    if (!edges) return list;
    // 迭代 Tarjan 求强连通分量（显式栈，避免深链爆调用栈）：
    // 遍历方向是「卡 → 它的前置」，所以出栈顺序里前置分量一定先出 —— 正着扫就是从源头算层号。
    const index = [];
    const low = [];
    const onStack = [];
    const sccOf = [];
    for (let i = 0; i < n; i++) { index[i] = -1; low[i] = -1; onStack[i] = false; sccOf[i] = -1; }
    const sccStack = [];
    const comps = [];
    let tick = 0;
    const frame = []; // [node, 下一个要扫的 dep 下标]
    for (let root = 0; root < n; root++) {
      if (index[root] !== -1) continue;
      index[root] = low[root] = tick++;
      sccStack.push(root);
      onStack[root] = true;
      frame.push([root, 0]);
      while (frame.length) {
        const top = frame[frame.length - 1];
        const v = top[0];
        if (top[1] < deps[v].length) {
          const w = deps[v][top[1]++];
          if (index[w] === -1) {
            index[w] = low[w] = tick++;
            sccStack.push(w);
            onStack[w] = true;
            frame.push([w, 0]);
          } else if (onStack[w] && index[w] < low[v]) {
            low[v] = index[w];
          }
        } else {
          frame.pop();
          if (low[v] === index[v]) {
            const comp = [];
            let w;
            do {
              w = sccStack.pop();
              onStack[w] = false;
              sccOf[w] = comps.length;
              comp.push(w);
            } while (w !== v);
            comps.push(comp);
          }
          if (frame.length) {
            const p = frame[frame.length - 1][0];
            if (low[v] < low[p]) low[p] = low[v];
          }
        }
      }
    }
    // 凝聚图分层：层号 = 1 + max(跨分量前置的层号)；分量内部互指，同层处理
    const compLayer = [];
    for (let c = 0; c < comps.length; c++) compLayer.push(0);
    for (let c = 0; c < comps.length; c++) {
      const comp = comps[c];
      let L = 0;
      for (let m = 0; m < comp.length; m++) {
        const ds = deps[comp[m]];
        for (let j = 0; j < ds.length; j++) {
          const cd = sccOf[ds[j]];
          if (cd !== c && compLayer[cd] + 1 > L) L = compLayer[cd] + 1;
        }
      }
      compLayer[c] = L;
    }
    const idx = [];
    for (let i = 0; i < n; i++) idx.push(i);
    idx.sort(function (a, b) {
      const la = compLayer[sccOf[a]], lb = compLayer[sccOf[b]];
      return (la - lb) || (a - b);
    });
    const out = [];
    for (let i = 0; i < n; i++) out.push(list[idx[i]]);
    return out;
  }
  // ===== END TESTABLE prereq helpers =====

  function buildSession(pendingBoost, skipPending) {
    const now = Date.now();
    const all = DATA.map(function (f) { return f.id; });
    const st = introState();
    // 新卡摄入：按「每日新卡上限」软限制今日引入量（设置可调，0 = 暂停引入新卡）；
    // 已引入但未学完的卡不受限（进了管线就要学完），到期复习永不上限（FSRS 的工作量承诺）。
    // 今日已引入数记在 DB.log.counts[today].intro——同步合并按字段取大，多端安全。
    if (!DB.log) DB.log = {};
    if (!DB.log.counts) DB.log.counts = {};
    const t = todayStr();
    if (!DB.log.counts[t]) DB.log.counts[t] = {};
    const cap = (function () { const v = prefGet('dailyNew'); return (typeof v === 'number' && v >= 0) ? v : 10; })();
    const introducedToday = DB.log.counts[t].intro || 0;
    // 每日语义：队列中今天可学的新卡 ≤ cap − 今日已学新卡数（counts.n 只在新卡首评时累计）。
    // 此前只限制「今日引入动作」，历史上累积引入、一直未学到的新卡会全部塞进队列——上限形同虚设。
    const doneToday = DB.log.counts[t].n || 0;
    const room = Math.max(0, cap - doneToday);
    // 重要度优先：前置边在新骨架里变稀疏（经济只剩 26 个分量），同层顺序不能靠随机，
    // 统一按重要度降序、同分随机；prereqOrder 是稳定拓扑，前置仍先于后继。
    function importanceFirst(ids) {
      const rnd = {};
      ids.forEach(function (id) { rnd[id] = Math.random(); });
      return ids.slice().sort(function (a, b) {
        const ea = (typeof importanceOf === 'function') ? importanceOf(a, currentSubjectId) : null;
        const eb = (typeof importanceOf === 'function') ? importanceOf(b, currentSubjectId) : null;
        return ((eb ? eb.s : 0) - (ea ? ea.s : 0)) || (rnd[a] - rnd[b]);
      });
    }
    // 前置关系（REL 里 tag === '前置'）：新卡「先推前置」的排序依据，引入与排队共用
    const prereqRel = function (id) { return REL[id] || []; };
    const prereqLearned = function (id) { const c = card(id); return !!(c && c.state !== 'new'); };
    // 引入「未引入的新卡」（数量受 room 限制；skipPending=true 供「再来一批」直通——自行带量，不再自动引入）
    // 引入前先按前置分层取「层前缀」：每日上限截断出的这一批天然前置封闭，
    // 不会出现「前置还没引入、后继先被推上来」的情况（无 前置 tag 的学科原样返回，行为不变）。
    const pending = skipPending ? [] : prereqOrder(importanceFirst(all.filter(function (id) {
      const c = card(id);
      if (!c || c.state !== 'new' || st.ids.indexOf(id) !== -1) return false;
      return true;
    })), prereqRel, prereqLearned).slice(0, room);
    if (pending.length) {
      st.ids = st.ids.concat(pending);
      DB.log.counts[t].intro = introducedToday + pending.length;
      saveDB();
    }
    // 到期复习（review 且到期）
    const due = all.filter(function (id) {
      const c = card(id);
      return c.state === 'review' && c.due <= now;
    });
    due.sort(function (a, b) { return card(a).due - card(b).due; });
    // 到期复习：按「到期 / 保留度分档 / 同级先易后难」排好，再做辨析交错（同章不连排）
    const dueOrdered = interleaveByRetention(due);
    // 学习阶段（时间步进到点）的卡：辨析交错（相关卡较近）。
    // 按会话分两组：learning 属新学会话、relearning 属复习会话（见上方 queue order helpers）。
    const learningDue = interleaveByIds(all.filter(function (id) { return card(id).state === 'learning' && card(id).due <= now; }));
    const relearningDue = interleaveByIds(all.filter(function (id) { return card(id).state === 'relearning' && card(id).due <= now; }));
    // 已引入但仍未学的新卡：受每日上限约束（再来一批的 pendingBoost 额外放量），先乱序再辨析交错；判空防御同上
    // 推送顺序：REL 里的「前置」卡先推出。候选池先分层取前 room + boost 张（前缀天然「前置封闭」），
    // 但交错内部会二次洗牌，所以交错后再排一次恢复保证；无 前置 tag 的学科两次都原样返回。
    const newPool = importanceFirst(st.ids.filter(function (id) { const c = card(id); return c && c.state === 'new'; }));
    const newOrdered = prereqOrder(newPool, prereqRel, prereqLearned).slice(0, room + (skipPending ? (pendingBoost || 0) : 0));
    const newToStudy = prereqOrder(interleaveByIds(newOrdered), prereqRel, prereqLearned);
    // 两个会话：新学 = 学习步进 + 未学新卡；复习 = 到期复习 + 重学步进
    const segNew = learningDue.concat(newToStudy);
    const segReview = dueOrdered.concat(relearningDue);
    // 队列 = 按「先复习 / 先新学」拼接两个会话（默认先复习，与历史行为一致）
    const normal = queueOrderOf(prefGet('queueOrder')) === 'new' ? segNew.concat(segReview) : segReview.concat(segNew);
    // R4：激活队列无条件高优先级。首次进入该学科时按 A3/A4 预置基础性卡；
    // 其余来源（错题自选 A1、用户自选 A2）由 activateCard() 写入本地状态。
    // 没有激活队列数据时 mergeQueues 原样返回普通队列，不产生两套调度。
    const aqState = activeQueueEnsure(currentSubjectId, now);
    activeIdsForUI = queueIds(aqState, currentSubjectId, all);
    activeQueueSeen = activeQueueSig(activeIdsForUI); // 建会话时已合并，同步器不必再插一遍
    // 重点队列是「优先级」，不是「今天必须学」：只有本来就在本次会话里的成员（未学 / 到期）
    // 才参与提前排序。原先无条件 mergeQueues(activeIdsForUI, normal) 会把已学完、还没到期的
    // 整队列塞回 deck —— 点一次「重排队列」就像把 147 张重新学一遍。
    const inSession = {};
    normal.forEach(function (id) { inSession[id] = true; });
    const activeInSession = activeIdsForUI.filter(function (id) { return inSession[id]; });
    deck = mergeQueues(activeInSession, normal);
    pos = 0;
    frontier = 0;
    pendingAdvance = false;
    seenAgain = {};
    saveSession();
  }

  // 「再来一批」：每日上限达到后，用户手动越过上限再引入一批新卡（批量 = 每日上限设置值）。
  // 手动引入同样计入今日 intro 计数（后续自动引入保持关闭），队列重建后新卡续上。
  function introMore() {
    const cap = (function () { const v = prefGet('dailyNew'); return (typeof v === 'number' && v >= 0) ? v : 10; })();
    const st = introState();
    if (!DB.log) DB.log = {};
    if (!DB.log.counts) DB.log.counts = {};
    const t = todayStr();
    if (!DB.log.counts[t]) DB.log.counts[t] = {};
    const rest = shuffle(DATA.filter(function (f) {
      if (card(f.id).state !== 'new' || st.ids.indexOf(f.id) !== -1) return false;
      return true;
    }).map(function (f) { return f.id; })).slice(0, cap);
    if (!rest.length) { toast('新卡已全部引入'); return; }
    st.ids = st.ids.concat(rest);
    DB.log.counts[t].intro = (DB.log.counts[t].intro || 0) + rest.length;
    saveDB();
    buildSession(rest.length, true); // 直通模式：这批卡跳过 room 限制直接进队列
    currentView = 'learn';
    renderApp();
    toast('已引入 ' + rest.length + ' 张新卡，继续');
  }

  // 重排队列：设置变更（每日上限等）或用户主动重排时调用——
  // 重建会话（已引入记录 st.ids 保留，正在学习管线中的卡与到期复习会重新入队）
  function rebuildQueue() {
    buildSession();
    renderApp();
    toast('学习队列已按当前设置重排');
  }

  // 切换「先复习 / 先新学」：只重排未学队列，不重建会话——
  // 已学部分（head）与当前 pos 原地保留，避免像 rebuildQueue 那样把今日进度归零。
  function reorderQueue() {
    const order = queueOrderOf(prefGet('queueOrder'));
    const stateOfCard = function (id) { const c = card(id); return c ? c.state : 'new'; };
    const curId = (pos >= 0 && pos < deck.length) ? deck[pos] : null;
    const head = deck.slice(0, frontier);
    // T190 第 5 条：切换「先复习 / 先新学」只重排普通会话，重点队列仍无条件在前。
    deck = head.concat(prioritizeActive(queueGroupBySession(deck.slice(frontier), order, stateOfCard), activeIdsForUI, 0));
    if (curId != null) {
      const idx = deck.indexOf(curId);
      pos = idx >= 0 ? idx : Math.min(frontier, deck.length);
    } else {
      pos = Math.min(frontier, deck.length);
    }
    if (pos < 0) pos = 0;
    saveSession();
    renderApp();
  }

  function surfaceDue() {
    const now = Date.now();
    const deckBefore = (deck || []).join('|');
    const isDue = function (id) {
      const c = card(id);
      return !!c && (c.state === 'review' || c.state === 'learning' || c.state === 'relearning') && c.due <= now;
    };
    // 当前活动会话：决定「后一个会话的到期卡是否插队」（先复习时 = 复习，先新学时 = 新学）
    const order = queueOrderOf(prefGet('queueOrder'));
    const stateOfCard = function (id) { const c = card(id); return c ? c.state : 'new'; };
    const active = queueActiveSession(deck, frontier, order, stateOfCard);
    // 记住当前 pos 指向的卡，重组后尽量保持/正确回退
    const curId = (pos >= 0 && pos < deck.length) ? deck[pos] : null;
    const inDeck = {};
    deck.forEach(function (id) { inDeck[id] = true; });
    // deck 外部的到期卡（昨天学完今天到期、但不在当前队列）——吸收进队首
    const fresh = [];
    DATA.forEach(function (f) {
      if (!inDeck[f.id] && isDue(f.id)) fresh.push(f.id);
    });
    fresh.sort(function (a, b) {
      const sa = metaOf(a)[0] || 0, sb = metaOf(b)[0] || 0;
      if (sb !== sa) return sb - sa;
      return card(a).due - card(b).due;
    });
    // 拆分 head（已学）/tail（待学）：到期卡一律先离开 head，再决定去处——
    //   该插队的进 front（队首）；属于「尚未开始的会话」的留在待学区等该会话开始。
    //   必须「移出 head 再插回去」，否则它会停在 max(pos,frontier) 之前，用户永远轮不到，
    //   活动会话也会被它钉死在前一个会话上。
    const head = deck.slice(0, frontier);
    const tail = deck.slice(frontier);
    // 学习/重学卡评分后会被推回队尾等待重现，同时留在「已学区」供确认展示；
    // 二者指向同一张卡，到期时必须去重（队尾副本优先），否则 front 会出现重复卡、打乱队列。
    const surfaced = {};              // 已确定去处的卡（去重键）
    const front = [];
    const deferred = [];              // 属于尚未开始会话的到期卡 → 回到待学区等该会话
    const route = function (id) {
      if (surfaced[id] || !isDue(id)) return;
      surfaced[id] = true;
      if (queueSurfacesNow(order, active, stateOfCard(id))) front.push(id);
      else deferred.push(id);
    };
    tail.forEach(route);
    head.forEach(route);
    fresh.forEach(route);
    const keepHead = head.filter(function (id) { return !surfaced[id]; });
    const restTail = tail.filter(function (id) { return !surfaced[id]; });
    // 队首区：步进卡优先（见 queueSortFront），其余按到期升序
    const frontOrdered = queueSortFront(front, stateOfCard, function (id) { return card(id).due; });
    // T190 第 5 条：到期吸附 / 会话重排之后重新压实重点队列。否则 buildSession
    // 里排在最前的重点卡会在第一次渲染就被前插的到期复习卡挤到后面，优先级名存实亡。
    const pending = prioritizeActive(
      frontOrdered.concat(queueMergeDeferred(restTail, deferred, order, stateOfCard)),
      activeIdsForUI, 0
    );
    deck = keepHead.concat(pending);
    frontier = keepHead.length;
    // 恢复 pos：原卡仍在「已学区」（未到期）则保持回看；否则跳到第一张待学卡
    if (curId != null) {
      const idx = deck.indexOf(curId);
      pos = (idx >= 0 && idx < frontier) ? idx : frontier;
    } else {
      pos = frontier;
    }
    if (pos < 0) pos = 0;
    if (pos > deck.length) pos = deck.length;
    // T190 第 5 条：重排结果要落盘。此前 surfaceDue 只改内存，本地会话里存的
    // 仍是旧顺序，跨页 / 刷新后重点队列的优先级会「看得到但存不住」。
    if (deck.join('|') !== deckBefore) saveSession();
    // 步进卡到点自动归位：挂在当前卡片上等「下一次评分」太晚（用户可能正停在复习卡上），
    // 所以按最近一张未到点步进卡的 due 设一个一次性定时器，到点重渲染让 surfaceDue 把它拉回队首。
    scheduleStepRefresh(now);
  }

  // 单例定时器：每次渲染先清再设，避免堆积；只在学习视图生效，最长等 15 分钟（与「巩固步进中」兜底同量级）。
  let stepTimer = null;
  function scheduleStepRefresh(now) {
    if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
    let next = 0;
    DATA.forEach(function (f) {
      const c = card(f.id);
      if (!c) return;
      if (c.state !== 'learning' && c.state !== 'relearning') return;
      if (c.due <= now) return;
      if (!next || c.due < next) next = c.due;
    });
    if (!next) return;
    const wait = Math.max(250, Math.min(next - now + 250, 15 * 60 * 1000));
    stepTimer = setTimeout(function () {
      stepTimer = null;
      // 录入弹窗/其它浮层打开时不要抢渲染（弹窗挂在 body 上，虽然不会被冲掉，但打断输入很讨厌）；
      // 关掉弹窗后的下一次渲染会重新排队列并重设定时器。
      if (currentView === 'learn' && !document.querySelector('.map-modal')) renderApp();
    }, wait);
  }
  // ---------------- R6 / §11.7：初学建构会话（与提取会话并列，不在现有队列上加 flag） ----------------
  // 建构会话自带 seed / queue / 每卡阶段状态，全部落在独立本地键；切回提取时
  // deck / pos / frontier / 已学进度原样不动，不调用 surfaceDue() 也不重建队列。
  // 界面不出现四档评分、掌握度%、星标；不调用 applyRating / markReviewed / bumpCount，
  // 因此建构过程天然不计入「今日复习数」，也不写 DB / 云同步载荷 / FSRS 输入。
  let cChoice = -1;
  let cReveal = false;
  let cSelfText = '';
  let cCardId = null;
  let cCue = false; // T189 第 2 条：补全 / 辨别阶段的候选线索默认不出现，点过「需要候选」才展开
  function cResetFor(id) {
    if (cCardId === id) return;
    cCardId = id;
    cChoice = -1; cReveal = false; cSelfText = ''; cCue = false;
  }
  // 建构路径的起步章：该科 BEGINNER 声明的章，缺省取 ORDER 前两章。
  // 优先排序后保留全科所有有效章节。
  function constructStartCats(subj) {
    const all = (Array.isArray(subj.ORDER) && subj.ORDER.length) ? subj.ORDER.slice() : Object.keys(subj.CATS || {});
    const valid = {};
    all.forEach(function (k) { valid[k] = true; });
    const rec = (Array.isArray(subj.BEGINNER)) ? subj.BEGINNER.filter(function (k) { return valid[k]; }) : [];
    return rec.length ? rec : all.slice(0, 2);
  }
  // 默认按入门推荐、教材目录、用户新增章节排序，章内才做前置拓扑排序。
  function courseChapters() {
    const subj = BASE_SUBJ || {};
    const byCat = new Map();
    for (const f of DATA) {
      if (f.archived) continue;
      if (!byCat.has(f.cat)) byCat.set(f.cat,[]);
      byCat.get(f.cat).push(f.id);
    }
    const order = new Set([...constructStartCats(subj),...(subj.ORDER||[]),...byCat.keys()]);
    return [...order].filter(k=>byCat.has(k)).map(cat=>({cat,ids:byCat.get(cat)}));
  }
  function constructSeedIds() {
    return courseChapters().flatMap(({ids})=>prereqOrder(ids, id=>REL[id] || [], ()=>false));
  }
  function chapterFirst(st,sid,cat) {
    return focusChapter(st,sid,cat,new Map(DATA.map(f=>[f.id,f.cat])));
  }
  function chapterPicker(cur) {
    const chapters = courseChapters();
    const picker = el('select','chapter-picker');
    picker.setAttribute('aria-label','选择建构章节');
    const pending = new Set(cur.sub.queue);
    let completed = 0;
    for (const [i,{cat,ids}] of chapters.entries()) {
      const done = ids.filter(id=>!pending.has(id)).length;
      const option = el('option','',(i+1)+' · '+(CATS[cat]||cat)+'  '+done+'/'+ids.length);
      option.value = cat;
      option.disabled = done===ids.length;
      if (option.disabled) completed++;
      picker.appendChild(option);
    }
    picker.value = cur.f.cat;
    picker.onchange = () => {
      const st = constructPreview();
      if (!constructModeOn(st,cur.sid)) return renderApp();
      if (!constructSave(chapterFirst(st,cur.sid,picker.value))) {
        picker.value = cur.f.cat; toast('无法保存章节选择'); return;
      }
      constructClearTransient(); renderApp(); window.scrollTo(0,0);
    };
    const box = el('div','course-picker');
    box.append(el('span','','已完成 '+completed+' / '+chapters.length+' 章'),picker);
    return box;
  }
  // 内容增删后按最新章节计算预览，不因打开统计或网络而写入本地队列。
  function constructPreview() {
    const state = constructRead();
    return constructModeOn(state,currentSubjectId)
      ? ensureSession(state,currentSubjectId,constructSeedIds(),Date.now()) : state;
  }
  function constructCurrent() {
    const sid = currentSubjectId;
    const st = constructEnsure(sid, constructSeedIds(), Date.now());
    const sub = subjectState(st, sid);
    const id = sub.queue[0];
    const f = id ? DATA.find(function (x) { return x.id === id; }) : null;
    const peers = f ? constructPeers(f, DATA, REL, isDiscrimTag) : [];
    const rec = f ? cardRec(st, sid, id) : null;
    // 独立提取阶段的答案仍由提问引擎生成，与提取会话共用同一条提问路径。
    let reveal = '';
    if (f) {
      const rq = buildQuestion(Object.assign({ catLabel: CATS[f.cat] }, f), 'recall', { peers: peers });
      reveal = rq.reveal;
    }
    const step = f ? constructStep(f, f, peers, rec.phase, { reveal: reveal }) : null;
    const guide = BASE_SUBJ?.GUIDED?.[id] || BASE_SUBJ?.PRACTICE?.[id];
    const origin = guide && BASE_SUBJ.DATA.find(c=>c.id===id);
    const valid = origin && f && f.front===origin.front && f.back===origin.back;
    const task = step && teachingStep(step,sid,f,rec,valid ? guide : null);
    return {st,sub,sid,id,f,rec,step:task,peers};
  }
  function constructClearTransient() { cChoice = -1; cReveal = false; cSelfText = ''; cCue = false; }
  /** 一次阶段判定：写本地阶段状态 → 轮转队列（未完成轮到队尾）→ 重绘。 */
  function constructJudge(ok, gap) {
    const cur = constructCurrent();
    if (!cur.f) return;
    // 自动补缺止于所选章节。跨章改道交给用户在前置路线中确认。
    const categories = new Map(DATA.map(f=>[f.id,f.cat]));
    const prereqs = id => prereqOf(id, key => REL[key] || []).filter(k=>categories.get(k)===categories.get(id));
    const combined = gap==='explained';
    if (combined && !(ok && cur.step.trial && cReveal && cSelfText.trim().length>=4)) return;
    const now = Date.now();
    let st = advanceCard(cur.st, cur.sid, cur.id, !!ok, now, gap);
    if (combined) st=advanceCard(st,cur.sid,cur.id,true,now);
    const revisit = !ok && gap !== 'contrast' && gap !== 'concept';
    // 新手刚读完材料就解释，避免几百张卡之后才得到反馈。
    const immediate = ok && cur.rec.phase===1 && !combined && cur.rec.diagnosed!=='yes';
    if (!immediate) {
      st = advanceSession(st, cur.sid, revisit ? prereqs(cur.id) : [], prereqs);
      st = chapterFirst(st,cur.sid,cur.f.cat);
    }
    constructSave(st);
    constructClearTransient();
    renderApp();
    if (!ok) {
      const next = subjectState(st, cur.sid).queue[0];
      if (revisit && prereqs(cur.id).includes(next)) toast('先回看相关前置，再练这张卡');
      else if (gap === 'foundation') toast('已安排重新研读');
    }
  }
  function constructDiagnose(knows) {
    const cur = constructCurrent();
    if (!cur.f) return;
    // 诊断不调用 advanceSession：自评「还说不清」的卡立刻进入研读；
    // 自评「能说清」的卡由 diagnoseCard 轮到队尾，让不会的先练。
    const st = diagnoseCard(cur.st, cur.sid, cur.id, !!knows, Date.now());
    constructSave(chapterFirst(st,cur.sid,cur.f.cat));
    constructClearTransient();
    renderApp();
  }
  function constructChoose(i) { cChoice = Number(i); renderApp(); }
  function constructReveal() { cReveal = true; renderApp(); }
  function constructCue() { cCue = true; renderApp(); }
  function constructStepContinue() {
    const cur = constructCurrent();
    if (!cur.f || !cur.step || cChoice < 0) return;
    constructJudge(cChoice === cur.step.correct, 'contrast');
  }
  function constructSetMode(mode) {
    const sid = currentSubjectId;
    let st = constructRead();
    if (mode === 'construct') st = constructEnsure(sid, constructSeedIds(), Date.now());
    st = setMode(st, sid, mode, Date.now());
    constructSave(st);
    cCardId = null;
    renderApp();
    toast(mode === 'construct'
      ? '已切到「初学建构」路径：不打分、按阶段一步步建起来'
      : '已切回提取练习：原有队列与学习进度保持不动');
  }
  function constructGraduate() {
    const sid = currentSubjectId;
    let st = constructPreview();
    if (!graduateEligible(st, sid)) {
      toast('还没达到毕业条件：全科要全部走完五个阶段，并连续独立成功');
      return;
    }
    st = graduate(st, sid, Date.now());
    constructSave(st);
    cCardId = null;
    renderApp();
    toast('建构完成：已转入提取练习，这些卡按新卡从零排期，不换算掌握度');
  }
  function constructResetProgress() {
    const sid = currentSubjectId;
    let st = resetSession(constructRead(), sid);
    st = ensureSession(st, sid, constructSeedIds(), Date.now());
    constructSave(st);
    cCardId = null;
    renderApp();
    toast('建构进度已重置，从头开始');
  }

  function renderConstructStage(cardEl, cur) {
    const step = cur.step;
    if (!step) return;
    const controls = el('div', 'construct-controls');
    const mk = function (label, action, arg, cls) {
      const b = el('button', cls || 'btn small', label);
      b.setAttribute('data-action', action);
      if (arg != null) b.setAttribute('data-arg', String(arg));
      controls.appendChild(b);
      return b;
    };
    function practiceDraft(label) {
      const draft = el('textarea','construct-self-input teaching-draft');
      draft.placeholder = label;
      draft.setAttribute('aria-label',label);
      draft.value = cSelfText;
      draft.readOnly = cReveal;
      draft.addEventListener('input',()=>{cSelfText=draft.value;});
      if (!cReveal || cSelfText) cardEl.appendChild(draft);
    }
    if (step.kind === 'diagnose') {
      mk('还说不清', 'cdiag', 'no', 'btn primary');
      mk('能说清', 'cdiag', 'yes');
    } else if (step.kind === 'worked') {
      if (step.trial) {
        cardEl.appendChild(el('strong','',step.trialPrompt));
        practiceDraft('凭记忆作答并说明依据');
        if (!cReveal) {
          mk('核对原文','creveal',null,'btn primary');
          cardEl.appendChild(controls);
          return;
        }
      }
      if (step.guide) {
        const box = el('ol','guided-reasoning');
        for (const [label,body] of step.guide) {
          const row = el('li');
          row.append(el('strong','',label),texEl('div','',body));
          if (!step.predict || !box.children.length || cReveal) box.appendChild(row);
        }
        if (step.predict && !cReveal) {
          cardEl.appendChild(box);
          practiceDraft('预测下一步和依据');
          cardEl.appendChild(controls);
          mk('核对推演','creveal',null,'btn primary');
          return;
        }
        if (step.predict && cReveal) practiceDraft('我的预测');
        const source = el('details','construct-reference');
        source.append(el('summary','','卡片原文'),texEl('div','',cur.f.back));
        cardEl.append(box,source);
      } else {
        const original = el('div','construct-answer');
        renderTex(original,cur.f.back);
        cardEl.appendChild(original);
      }
      if (step.trial && cSelfText.trim().length>=4) {
        mk('答案和依据都正确','cjudge','explained','btn primary');
        mk('重新解释','cadvance');
      } else mk('继续 · '+step.labels[2], 'cadvance', null, 'btn primary');
    } else if (step.kind === 'explain') {
      const ta = el('textarea', 'construct-self-input');
      ta.placeholder = '写下你的'+step.labels[2]+'…';
      ta.value = cSelfText;
      const refBtn = el('button', 'btn primary', '对照参考解释');
      refBtn.setAttribute('data-action', 'creveal');
      refBtn.disabled = cSelfText.trim().length < 4;
      ta.addEventListener('input', function () {
        cSelfText = ta.value;
        refBtn.disabled = cSelfText.trim().length < 4;
      });
      cardEl.appendChild(ta);
      if (cReveal) {
        cardEl.appendChild(texEl('div', 'construct-reference', step.reference));
        mk('我写到了', 'cjudge', 'yes');
        mk('没写到，回到研读', 'cjudge', 'no');
      } else {
        controls.appendChild(refBtn);
      }
    } else if (step.kind === 'independent') {
      if (cReveal) {
        const box = el('div', 'construct-answer');
        renderTex(box, step.reveal);
        cardEl.appendChild(box);
          mk('不靠提示，独立想起来了', 'cjudge', 'yes', 'btn primary');
        mk('漏了步骤，回到补全', 'cjudge', 'no');
        mk('概念不清，重新研读', 'cjudge', 'concept');
        const priorIds = new Set(prereqOf(cur.id, id => REL[id] || []));
        const priorCards = DATA.filter(card => priorIds.has(card.id));
        if (priorCards.length) {
          const review = el('details','construct-reference');
          review.appendChild(el('summary','','核对前置知识'));
          for (const prior of priorCards) {
            review.appendChild(texEl('strong','',prior.title));
            review.appendChild(texEl('div','',prior.back));
          }
          cardEl.appendChild(review);
          mk('前置不熟', 'cjudge', 'foundation');
        }
        if (cur.peers.length) mk('混淆了，重新辨别', 'cjudge', 'contrast');
      } else {
          mk('显示答案核对', 'creveal', null, 'btn primary');
      }
    } else if (step.kind === 'complete') {
      const box = el('div', 'construct-steps');
      step.steps.forEach(function (row, i) {
        const masked = i === step.maskAt || (step.track==='recite' && i>=step.hideTail);
        const line = el('div', 'construct-step-row' + (masked ? ' masked' : ''));
        line.appendChild(el('span', 'construct-step-idx', String(i+1)));
        line.appendChild(masked && !cReveal ? el('span','construct-step-text','＿＿＿＿') :
          texEl('div','construct-step-text',row.text));
        box.appendChild(line);
      });
      cardEl.appendChild(box);
      practiceDraft(({procedure:'中间状态与执行结果',language:'补写原表达',reasoning:'推导与条件',recite:'默写原句'})[step.track] || '写下缺失内容');
      if (cReveal) {
        mk('补对了', 'cjudge', 'yes', 'btn primary');
        mk('重新研读', 'cjudge', 'no');
      } else mk('核对空缺', 'creveal', null, 'btn primary');
    } else if (step.choices) {
      if (!cCue && !cReveal) {
        mk('已想好，核对依据', 'creveal', null, 'btn primary');
        mk('需要候选', 'ccue', null, 'btn small');
      }
      const ch = el('div', 'construct-choices' + (cCue ? '' : ' hidden'));
      step.choices.forEach(function (text, i) {
        const cls = 'btn construct-choice' +
          (cChoice === i ? (i === step.correct ? ' is-correct' : ' is-wrong') : '') +
          (cChoice >= 0 && i === step.correct ? ' is-correct' : '');
        const b = el('button', cls, '');
        b.appendChild(el('span', 'construct-choice-key', step.choices.length === 2 ? (i === 0 ? 'A' : 'B') : String.fromCharCode(65 + i)));
        const t = el('span');
        renderTex(t, text);
        b.appendChild(t);
        if (cChoice < 0) { b.setAttribute('data-action', 'cchoice'); b.setAttribute('data-arg', String(i)); }
        else b.disabled = true;
        ch.appendChild(b);
      });
      cardEl.appendChild(ch);
      if (cChoice >= 0 || cReveal) {
        const peer = cur.peers.find(p => safeTitle(p) === step.choices[1-step.correct]);
        if (cChoice >= 0) {
          const hit = cChoice === step.correct;
          cardEl.appendChild(el('div','construct-feedback' + (hit ? ' ok' : ' no'),
            hit ? '选择正确，核对判断依据。' : '两者容易混淆，请对照后再练一次。'));
        }
        for (const item of [cur.f, peer].filter(Boolean)) {
          const comparison = el('div','construct-reference');
          comparison.appendChild(texEl('strong','',item.title));
          comparison.appendChild(texEl('div','',item.back));
          cardEl.appendChild(comparison);
        }
        if (cChoice >= 0) mk('继续', 'cstep', null, 'btn primary');
        else {
          mk('能区分', 'cjudge', 'yes', 'btn primary');
          mk('仍然混淆', 'cjudge', 'contrast');
        }
      }
    } else {
      if (step.transfer) practiceDraft('你的判断和理由');
      if (cReveal) {
        cardEl.appendChild(texEl('div', 'construct-reference', step.reason));
        mk(step.transfer ? '判断正确' : '我做到了', 'cjudge', 'yes', 'btn primary');
        mk(step.transfer ? '回看推演' : '还没做到', 'cjudge', step.transfer ? 'concept' : 'no');
      } else {
        mk('显示参考并自检', 'creveal', null, 'btn primary');
      }
    }
    cardEl.appendChild(controls);
  }

  function renderConstruct() {
    const app = document.getElementById('app');
    const cur = constructCurrent();
    const prog = progressOf(cur.st, cur.sid);
    const subjName = (subjectList()[cur.sid] && subjectList()[cur.sid].name) || cur.sid;

    const workspace = el('section','builder');
    const tb = el('div','builder-head');
    const heading = el('div','builder-heading');
    heading.append(el('strong','','初学建构'), el('span','',subjName));
    const switcher = el('button','btn small construct-switch-btn','切到提取练习');
    switcher.setAttribute('data-action','cmode');
    switcher.setAttribute('data-arg','retrieval');
    heading.appendChild(contextHelp('help-path'));
    tb.append(heading,switcher);
    const meter = el('div','builder-summary');
    meter.append(studyDial(prog.pct,'已完成'),el('strong','',prog.done + ' / ' + prog.total + ' 张'),
      el('span','','第 ' + prog.pass + ' 轮 · 剩余 ' + prog.remaining + ' 张'));
    const rail = el('aside','builder-rail');
    rail.appendChild(meter);
    if (cur.f) {
      rail.appendChild(chapterPicker(cur));
      const path = el('ol','builder-path');
      path.setAttribute('aria-label','当前卡建构阶段');
      cur.step.labels.forEach((label,i) => {
        const reached = i < cur.rec.phase;
        const item = el('li', reached ? 'passed' : '');
        if (cur.rec.phase === i) item.setAttribute('aria-current','step');
        item.append(el('span','',reached ? '✓' : String(i+1)),el('strong','',label));
        path.appendChild(item);
      });
      rail.appendChild(path);
      // 独立提取和辨别作答前不展示关联知识点。
      if (cur.rec.phase < 3 || cReveal || cChoice >= 0) {
        const route = constructRoute(cur.sub,cur.id,REL);
        const b = el('button','route-entry',route?.gaps ? '查看前置 · '+route.gaps+' 张未完成' : '查看知识网络');
        b.onclick = () => openStudyMap(cur.id,route?.gaps ? 'before' : 'near');
        rail.appendChild(b);
      }
    }
    workspace.append(tb,rail);
    app.appendChild(workspace);
    if (!cur.f) {
      const done = el('div', 'center-card');
      if (graduateEligible(cur.st, cur.sid)) {
        done.appendChild(el('h2', null, '建构完成'));
        done.appendChild(illus('learn-done'));
        done.appendChild(contextHelp('help-path'));
        const g = el('button', 'btn primary', '完成建构，转入提取练习');
        g.setAttribute('data-action', 'cgraduate');
        done.appendChild(g);
      } else {
        done.appendChild(el('h2', null, '建构中'));
        done.appendChild(illus('empty-learn'));
        done.appendChild(el('p', 'muted', '暂无可建构的卡片。'));
        const again = el('button', 'btn', '重新走一遍建构');
        again.setAttribute('data-action', 'creset');
        done.appendChild(again);
      }
      workspace.appendChild(done);
      return;
    }

    cResetFor(JSON.stringify([cur.sid, cur.id, cur.rec.phase]));
    const f = cur.f;
    const wrap = el('div', 'construct-wrap');
    const top = el('div','builder-context');
    top.append(el('strong','',cur.step.label),el('span','',cur.step.trackName+' · '+CATS[f.cat]));
    if (cur.rec.fails) top.appendChild(el('span','builder-retry','回练'));
    if (cur.rec.streak) top.appendChild(el('span','', '独立成功 ' + cur.rec.streak + '/' + INDEPENDENT_TARGET));
    wrap.appendChild(top);
    if (cur.rec.phase === 0) wrap.appendChild(texEl('div','construct-card-title',f.title || ''));

    const cardEl = el('div', 'card construct-card');
    const frontBox = el('div', 'front');
    renderTex(frontBox, cur.step.prompt);
    cardEl.appendChild(frontBox);
    renderConstructStage(cardEl, cur);
    wrap.appendChild(cardEl);
    workspace.appendChild(wrap);
  }

  function renderLearn() {
    // §11.7：建构与提取是两套并列会话。建构模式不触碰提取会话的 surfaceDue / 队列状态。
    if (constructModeFor(currentSubjectId) === 'construct') {
      renderConstruct();
      return;
    }
    // T189 第 6 条：进入提取会话前重读本地重点队列。错题页 / 浏览页也可能写入队列，
    // 这些写入不会走 buildSession()，必须在这里把新卡补进待学区、并刷新剩余张数徽标。
    syncActiveQueueForUI();
    const app = document.getElementById('app');
    surfaceDue();
    const tb = el('div', 'learn-top');
    const add = el('button', 'btn small');
    add.appendChild(icon('plus'));
    add.appendChild(document.createTextNode(' 录入知识点'));
    add.addEventListener('click', openCardInput);
    tb.appendChild(add);
    // 重排队列：按当前设置（每日上限）重新生成学习顺序
    const requeue = el('button', 'btn small', '↻ 重排队列');
    requeue.title = '按当前设置重新生成学习队列（已引入的卡与到期复习保留）';
    requeue.addEventListener('click', rebuildQueue);
    tb.appendChild(requeue);
    app.appendChild(tb);
    app.appendChild(statsBar());

    const done = (deck.length === 0) || (frontier >= deck.length && pos >= frontier);
    if (done) {
      const wrap = el('div', 'center-card');
      // 学习/重学步进中的卡不占当前队列，到点后由 surfaceDue 吸回队首。
      // 此前「本轮已完成」是静态画面：步进窗口内回访只见「已完成 + 学习中标识仍在」，
      // 用户无从得知卡片将在几分钟后回归——现给出倒计时并在最早到期时刻自动刷新。
      const stepDues = [];
      DATA.forEach(function (f) {
        const c = card(f.id);
        if ((c.state === 'learning' || c.state === 'relearning') && typeof c.due === 'number' && c.due > Date.now()) stepDues.push(c.due);
      });
      if (stepDues.length) {
        stepDues.sort(function (a, b) { return a - b; });
        const waitMs = stepDues[0] - Date.now();
        wrap.appendChild(el('h2', null, '巩固步进中'));
        wrap.appendChild(illus('empty-learn'));
        wrap.appendChild(el('p', 'muted', stepDues.length + ' 张卡在短间隔巩固中——最早约 ' + fmtPreview(waitMs) + '后自动回到队列，本页到点会自动刷新。'));
        const back = el('button', 'btn');
        back.appendChild(icon('home'));
        back.appendChild(document.createTextNode(' 回主页'));
        back.setAttribute('data-action', 'nav');
        back.setAttribute('data-arg', 'home');
        wrap.appendChild(back);
        // 到点自动重渲：surfaceDue 把到期卡吸回队首，队列无缝续上（上限 15 分钟兜底）
        clearTimeout(renderLearn._stepTimer);
        renderLearn._stepTimer = setTimeout(function () {
          if (currentView === 'learn' && currentModule === 'cards') renderApp();
        }, Math.min(waitMs + 250, 15 * 60 * 1000));
      } else {
        wrap.appendChild(el('h2', null, '本轮已完成'));
        wrap.appendChild(illus('learn-done'));
        const waiting = DATA.filter(function (f) {
          const c = card(f.id);
          return c.state === 'new' && introState().ids.indexOf(f.id) === -1;
        }).length;
        wrap.appendChild(el('p', 'muted', waiting > 0
          ? '今日的队列已清空——另有 ' + waiting + ' 张新卡将按「每日新卡上限」在之后的日期逐步引入；到期复习卡会按排期自动进入队列。'
          : '全部知识点已纳入学习计划，暂无更多内容——按排期到期的卡片会自动进入复习队列。'));
        if (waiting > 0) {
          const more = el('button', 'btn primary');
          more.appendChild(icon('plus'));
          more.appendChild(document.createTextNode(' 再来一批（' + Math.min(waiting, (function () { const v = prefGet('dailyNew'); return (typeof v === 'number' && v >= 0) ? v : 10; })()) + ' 张）'));
          more.addEventListener('click', introMore);
          wrap.appendChild(more);
        }
      }
      app.appendChild(wrap);
      return;
    }
    renderLearnCard(deck[pos]);
  }

  // —— 重要度评分明细（点击 ★ 打开）——
  function openImportanceInfo(id) {
    const sid = (typeof currentSubjectId !== 'undefined') ? currentSubjectId : '';
    const d = (typeof importanceDetail === 'function') ? importanceDetail(id, sid) : null;
    if (!d) { toast('该卡暂无重要度数据'); return; }
    const old = document.querySelector('.importance-modal');
    if (old) old.remove();
    const modal = el('div', 'map-modal importance-modal');
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.addEventListener('click', function () { modal.remove(); });
    modal.appendChild(backdrop);
    const box = el('div', 'map-modal-card');
    box.appendChild(el('h3', null, '重要度 ' + starText(d.star) + '  ' + d.star + '★'));
    box.appendChild(el('p', 'muted', d.score.toFixed(1) + ' 分 · 本科目第 ' + d.rank + ' / ' + d.total + '（前 ' + (d.pct * 100).toFixed(1) + '%）'));
    const list = el('div', 'importance-parts');
    d.items.forEach(function (it) {
      const row = el('div', 'importance-row');
      row.appendChild(el('span', 'importance-label', it.label));
      row.appendChild(el('span', 'importance-raw', it.raw));
      row.appendChild(el('span', 'importance-math', it.x.toFixed(2) + ' × ' + Math.round(it.w * 100) + '% = ' + it.points.toFixed(1)));
      list.appendChild(row);
    });
    box.appendChild(list);
    box.appendChild(el('p', 'muted', d.formula));
    const close = el('button', 'map-btn', '知道了');
    close.type = 'button';
    close.addEventListener('click', function () { modal.remove(); });
    box.appendChild(close);
    modal.appendChild(box);
    document.body.appendChild(modal);
  }

  // —— 手动录入知识点（自建卡）——
  function openCardInput() {
    const modal = el('div', 'map-modal');
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.addEventListener('click', closeCardInput);
    modal.appendChild(backdrop);

    const cardBox = el('div', 'map-modal-card wrong-input-card');
    cardBox.appendChild(el('h3', null, '手动录入知识点'));

    const title = el('input', 'wrong-input');
    title.type = 'text';
    title.placeholder = '标题 / 名称（必填）…';
    cardBox.appendChild(wrongField('标题', title));

    const catSel = el('select', 'wrong-input');
    Object.keys(CATS).forEach(function (k) {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = CATS[k];
      catSel.appendChild(opt);
    });
    cardBox.appendChild(wrongField('分类', catSel));

    const front = el('textarea', 'wrong-input');
    front.placeholder = '提示 / 正面（必填，可含公式 $..$）…';
    cardBox.appendChild(wrongField('提示（正面）', front));

    const back = el('textarea', 'wrong-input');
    back.placeholder = '答案正文（必填，可含公式 $..$）…';
    cardBox.appendChild(wrongField('答案（背面）', back));

    // 关联知识点（自建卡 REL，带标签，用于交错聚类）
    const relList = [];
    const relBox = el('div', 'wrong-field');
    relBox.appendChild(el('span', 'mini-label', '关联知识点（可选，用于交错聚类）'));
    const relTag = el('select', 'wrong-input');
    // 可关联 tag 由 src/relations.mjs 的中央元数据表提供（relTagOptions 已排除
    // deprecated 的弱边「相关」），不再各自硬编码名单。node 独立加载本函数时
    // 中央表未拼接，退回直接取表键（仅 UI 渲染，不影响既有算法）。
    const tagOptions = (typeof relTagOptions === 'function')
      ? relTagOptions()
      : (typeof REL_TAG_META !== 'undefined' ? Object.keys(REL_TAG_META) : []);
    tagOptions.forEach(function (t) {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      relTag.appendChild(opt);
    });
    const relSearch = el('input', 'search');
    relSearch.type = 'search';
    relSearch.placeholder = '搜索要关联的卡片…';
    const relResults = el('div', 'wrong-results');
    const relListBox = el('div', 'wrong-results');
    relSearch.addEventListener('input', function () {
      relResults.innerHTML = '';
      const q = relSearch.value.trim().toLowerCase();
      if (!q) return;
      DATA.filter(function (f) {
        return (f.title + ' ' + f.front).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 10).forEach(function (f) {
        const chip = el('button', 'chip', f.title);
        chip.addEventListener('click', function () {
          if (!relList.some(function (r) { return r.to === f.id; })) {
            relList.push({ to: f.id, tag: relTag.value });
            relListBox.appendChild(renderRelChip(f.id, relTag.value, relList));
          }
        });
        relResults.appendChild(chip);
      });
    });
    relBox.appendChild(relTag);
    relBox.appendChild(relSearch);
    relBox.appendChild(relResults);
    relBox.appendChild(relListBox);
    cardBox.appendChild(relBox);

    const btns = el('div', 'wrong-input-btns');
    const save = el('button', 'btn primary', '保存');
    save.addEventListener('click', function () {
      if (saveCustomCard(title.value, front.value, back.value, catSel.value, relList)) closeCardInput();
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', closeCardInput);
    btns.appendChild(save);
    btns.appendChild(cancel);
    cardBox.appendChild(btns);

    modal.appendChild(cardBox);
    document.body.appendChild(modal);
  }

  function closeCardInput() {
    const m = document.querySelector('.map-modal');
    if (m) m.remove();
  }

  function renderRelChip(id, tag, relList) {
    const f = DATA.find(function (x) { return x.id === id; });
    const chip = el('button', 'chip', '[' + tag + '] ' + (f ? f.title : id));
    chip.addEventListener('click', function () {
      const idx = relList.findIndex(function (r) { return r.to === id; });
      if (idx >= 0) relList.splice(idx, 1);
      chip.remove();
    });
    return chip;
  }

  // —— 编辑卡片（覆盖层：标题/答案/分类/重要度/隐藏；例题只从题库索引，不在卡片里存文本）——
  function openCardEdit(id) {
    const f = DATA.find(function (x) { return x.id === id; });
    if (!f) return;
    const ov = (DB.cardOverrides && DB.cardOverrides[id]) || {};
    const meta = metaOf(id);
    const computedStar = typeof importanceStarOf === 'function' ? importanceStarOf(id, currentSubjectId) : 0;

    const modal = el('div', 'map-modal');
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.addEventListener('click', closeEditModal);
    modal.appendChild(backdrop);

    const box = el('div', 'map-modal-card wrong-input-card edit-card');
    box.appendChild(el('h3', null, '编辑知识点'));

    const title = el('textarea', 'wrong-input');
    title.value = f.title;
    box.appendChild(wrongField('标题', title));

    const front = el('textarea', 'wrong-input');
    front.value = f.front;
    box.appendChild(wrongField('提示（正面）', front));

    const back = el('textarea', 'wrong-input');
    back.value = f.back;
    box.appendChild(wrongField('答案（背面）', back));

    const catSel = el('select', 'wrong-input');
    Object.keys(CATS).forEach(function (k) {
      const opt = document.createElement('option');
      opt.value = k;
      opt.textContent = CATS[k];
      if (k === f.cat) opt.selected = true;
      catSel.appendChild(opt);
    });
    box.appendChild(wrongField('分类', catSel));

    const starSel = el('select', 'wrong-input');
    [1, 2, 3, 4, 5].forEach(function (n) {
      const opt = document.createElement('option');
      opt.value = String(n);
      opt.textContent = '★'.repeat(n);
      if (n === (computedStar || meta[0] || 3)) opt.selected = true;
      starSel.appendChild(opt);
    });
    starSel.disabled = !!computedStar;
    box.appendChild(wrongField(computedStar ? '重要度（按内容库计算）' : '备用星标（暂无计算结果）', starSel));

    const hiddenCb = el('input', 'chk');
    hiddenCb.type = 'checkbox';
    hiddenCb.checked = !!ov.hidden;
    const hiddenLabel = el('label', 'setting-check', '');
    hiddenLabel.appendChild(hiddenCb);
    hiddenLabel.appendChild(el('span', null, '隐藏此卡片（软删除，可恢复）'));
    box.appendChild(hiddenLabel);

    const btns = el('div', 'wrong-input-btns');
    const save = el('button', 'btn primary', '保存');
    save.addEventListener('click', function () {
      saveCardOverride(id, {
        title: title.value, front: front.value, back: back.value,
        cat: catSel.value, star: computedStar ? ov.star : Number(starSel.value),
        hidden: hiddenCb.checked
      });
      closeEditModal();
    });
    const restore = el('button', 'btn', '恢复原卡');
    restore.addEventListener('click', function () {
      delete DB.cardOverrides[id];
      saveDB();
      refreshData();
      closeEditModal();
      renderApp();
      toast('已恢复原卡');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', closeEditModal);
    btns.appendChild(save);
    btns.appendChild(restore);
    btns.appendChild(cancel);
    box.appendChild(btns);

    modal.appendChild(box);
    document.body.appendChild(modal);
  }

  function closeEditModal() {
    const m = document.querySelector('.map-modal');
    if (m) m.remove();
  }

  // 答案区一次呈现完整答案正文：不分模块、不分级，公式 / 代码块 / 分段沿用统一渲染管线。
  function structModulesView(cardOrQ, hiddenClass) {
    const c = cardOrQ || {};
    return texEl('div', 'answer-body' + (hiddenClass || ''), String(c.reveal || c.back || ''));
  }

  // 相关题目（题库按标签索引）+ 相关知识点：答案区附加内容。
  // 例题正文不再渲染：题面与解析只留在题库，卡片只给可跳转的索引。
  function buildExtras(id, hiddenClass) {
    const rels = relOf(id);
    const sid = (typeof currentSubjectId !== 'undefined') ? currentSubjectId : '';
    const hasBank = !!(sid && typeof BANK_SUBJECT_META !== 'undefined' && BANK_SUBJECT_META[sid]);
    let bankLoaded = false;
    let related = null;
    if (hasBank) {
      bankLoaded = !!bankData(sid);
      if (!bankLoaded) {
        if (typeof bankEnsureSubject === 'function') {
          bankEnsureSubject(sid, function () { renderApp(); });
        }
      } else {
        related = bankQuestionsForCard(id, sid) || [];
      }
    }
    if (!hasBank && rels.length === 0) return null;
    const box = el('div', 'extras' + hiddenClass);
    if (hasBank) {
      const qb = el('div', 'bank-links');
      qb.appendChild(el('div', 'mini-label', '相关题目（题库）'));
      if (!bankLoaded) {
        qb.appendChild(el('div', 'muted', '题库加载中…'));
      } else if (!related.length) {
        qb.appendChild(el('div', 'muted', '题库中暂无该知识点的题目'));
      } else {
        const list = el('div', 'bank-link-list');
        related.slice(0, 6).forEach(function (q) {
          const no = (typeof bankNoText === 'function') ? bankNoText(q) : (q.no || '');
          const label = [q.year, no, q.typeName].filter(function (v) { return v != null && v !== ''; }).join(' · ');
          const chip = el('button', 'chip bank-link-chip', label);
          chip.setAttribute('data-action', 'bankJump');
          chip.setAttribute('data-arg', q.id);
          list.appendChild(chip);
        });
        qb.appendChild(list);
        if (related.length > 6) qb.appendChild(el('div', 'muted', '另有 ' + (related.length - 6) + ' 题'));
        const all = el('button', 'btn small bank-link-all', '在题库中查看全部 ' + related.length + ' 题');
        all.setAttribute('data-action', 'bankTagJump');
        all.setAttribute('data-arg', id);
        qb.appendChild(all);
      }
      box.appendChild(qb);
    }
    if (rels.length) {
      const rb = el('div', 'rel-box');
      rb.appendChild(el('div', 'mini-label', '相关知识点'));
      rels.forEach(function (r) {
        const tf = DATA.find(function (x) { return x.id === r.to; });
        if (!tf) return;
        const chip = texEl('button', 'chip rel-chip', (r.tag ? '[' + r.tag + '] ' : '') + tf.title);
        chip.setAttribute('data-action', 'jump');
        chip.setAttribute('data-arg', tf.id);
        rb.appendChild(chip);
      });
      box.appendChild(rb);
    }
    return box;
  }

  // 卡片跳转。`<subjectId>:<cardId>` 形式的参数先切科目再定位卡片——题库里跨科挂的知识点
  // （例如数三概率真题指向统计科卡片）点进来要落到正确科目的浏览页，而不是在当前科找不到卡。
  function jumpToCard(id) {
    let target = String(id == null ? '' : id);
    const colon = target.indexOf(':');
    if (colon > 0) {
      const sid = target.slice(0, colon);
      const list = subjectList();
      if (list[sid]) {
        if (sid !== currentSubjectId) setSubject(sid);
        target = target.slice(colon + 1);
      }
    }
    currentView = 'browse';
    browseCat = 'all';
    browseQuery = '';
    browseMastery = 'all'; browseStars = 'all';
    browseExpanded = {};
    browseExpanded[target] = true;
    renderApp();
    setTimeout(function () {
      const node = document.querySelector('[data-card="' + target + '"]');
      if (node) node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }

  // T189 第 3 / 5 条与 T190 第 6 条：卡面滑块、统计页路径入口都直达设置里的对应区块。
  // 只切视图、不重建会话，改完回到学习页时当前卡与队列进度原样保留。
  function openSettingsSection(anchor, tab) {
    currentModule = 'cards';
    currentView = 'settings';
    // 外观类锚点进「界面与外观」，其余（学习路径等）仍进「学习偏好」。
    if (typeof renderSettings === 'function') {
      renderSettings._tab = (tab || (anchor === 'card-badge-config' || anchor === 'stats-tag-config'
        ? 'appearance' : 'study'));
    }
    renderApp();
    setTimeout(function () {
      const node = document.getElementById(anchor);
      if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }
  function openBadgeSettings() { openSettingsSection('card-badge-config'); }
  function openPathSettings() { openSettingsSection('learning-path-config'); }
  function openStatsTagSettings() { openSettingsSection('stats-tag-config'); }

  // 语言科卡面朗读（Web Speech，零依赖）：按学科映射语音 locale，语速放缓便于跟读
  function speakCardText(text) {
    if (!('speechSynthesis' in window)) return;
    const langs = { jp: 'ja-JP', kr: 'ko-KR', fr: 'fr-FR', es: 'es-ES' };
    const plain = String(text).replace(/\*\*/g, '').replace(/[`]/g, '');
    const u = new SpeechSynthesisUtterance(plain);
    u.lang = (BASE_SUBJ && (langs[BASE_SUBJ.id] || (BASE_SUBJ.group === 'lang' ? 'en-US' : null))) || 'en-US';
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  function renderLearnCard(id) {
    pilotResetFor(id);
    // 「无真题」角标需要题库：只有该科有 bank 文件时才按需拉取，加载完成后重渲染。
    // 无题库的科目不能调 bankEnsureSubject（它会同步回调 onDone，导致 renderApp 递归）。
    if (typeof bankSubjectLoadable === 'function' && bankSubjectLoadable(currentSubjectId)
      && typeof bankEnsureSubject === 'function' && !bankData(currentSubjectId)) {
      bankEnsureSubject(currentSubjectId, function () { renderApp(); });
    }
    const app = document.getElementById('app');
    const f = DATA.find(function (x) { return x.id === id; });
    const reviewed = pos < frontier;
    const q = currentTask(id, f);
    const wrap = el('div', 'learn-wrap knowledge-card-view');

    // ===== T189 第 3 条：卡面上方拆成「数据标签」与「图标操作」两栏 =====
    // 左边只放用户勾选的数据，右边一律线稿图标；文字退到 title / aria-label / 屏幕阅读器。
    // 不再把章节、任务类型、重点队列和三个文字按钮全挤在同一行。
    const top = el('div', 'learn-top');
    const badges = el('div', 'learn-badges');
    const fc = card(id);
    if (badgeOn('cat')) {
      const catBadge = el('span', 'badge cat-badge', CATS[f.cat]);
      if (bareRecallOn() && !reviewed) catBadge.classList.add('hidden');
      badges.appendChild(catBadge);
    }
    // R4 / T189 第 6 条：只要重点队列里还有卡就显示，不再绑死在「当前卡属于队列」上。
    // 错题页勾选的卡会被排到下一张，若徽标只看当前卡，切回学习页就像「入队没生效」。
    // 队列状态与「当前卡是否已评过」无关：回看已评卡时也要能看到还有几张待优先复习。
    if (badgeOn('queue') && activeIdsForUI.length) {
      // 只报「重点队列」+ 两个张数，不再区分「最高优先 / 已排到前面」这类位置话术
      badges.appendChild(el('span', 'badge active-queue-badge',
        '重点队列 ' + activeIdsForUI.length + ' 张 · 剩余 ' + activeStudyCount() + ' 张'));
    }
    // 今日新学标签：仅当该卡今日首次评分进入复习规划（新卡首学；复习中重学不刷新标记）
    if (badgeOn('first') && fc.firstLearn === todayStr()) {
      badges.appendChild(el('span', 'badge first-learn-badge', '今日新学'));
    }
    top.appendChild(badges);

    const acts = el('div', 'learn-actions');
    if (!reviewed) {
      const aqOn = isActiveCard(id);
      const aqText = aqOn ? '移出重点' : '加入重点';
      const aqBtn = el('button', 'icon-btn queue-toggle-btn' + (aqOn ? ' is-on' : ''));
      aqBtn.setAttribute('data-action', aqOn ? 'deactivate' : 'activate');
      aqBtn.setAttribute('title', aqOn ? '从高优先级队列移出' : '把这张卡加入高优先级队列');
      aqBtn.setAttribute('aria-label', aqText);
      aqBtn.appendChild(icon('star'));
      aqBtn.appendChild(el('span', 'sr-only', aqText));
      acts.appendChild(aqBtn);
    }
    if (BASE_SUBJ && BASE_SUBJ.group === 'lang' && 'speechSynthesis' in window) {
      const speakBtn = el('button', 'icon-btn learn-speak');
      speakBtn.setAttribute('title', '朗读卡面');
      speakBtn.setAttribute('aria-label', '朗读卡面');
      speakBtn.appendChild(icon('speak'));
      speakBtn.appendChild(el('span', 'sr-only', '朗读'));
      speakBtn.addEventListener('click', function () { speakCardText(reviewed ? f.back : f.front); });
      acts.appendChild(speakBtn);
    }
    const editBtn = el('button', 'icon-btn learn-edit');
    editBtn.setAttribute('title', '编辑这张知识点卡');
    editBtn.setAttribute('aria-label', '编辑这张卡');
    editBtn.appendChild(icon('pencil'));
    editBtn.appendChild(el('span', 'sr-only', '编辑'));
    editBtn.addEventListener('click', function () { openCardEdit(id); });
    acts.appendChild(editBtn);

    const cfgBtn = el('button', 'icon-btn badge-config-btn');
    cfgBtn.setAttribute('data-action', 'badgecfg');
    cfgBtn.setAttribute('title', '自定义卡面上方显示哪些数据');
    cfgBtn.setAttribute('aria-label', '自定义卡面数据标签');
    cfgBtn.appendChild(icon('sliders'));
    cfgBtn.appendChild(el('span', 'sr-only', '数据标签'));
    acts.appendChild(cfgBtn);
    {
      const more = el('details', 'learn-more');
      const trigger = el('summary', 'icon-btn learn-more-trigger');
      trigger.setAttribute('aria-label', '卡片更多操作'); trigger.setAttribute('title', '更多操作'); trigger.appendChild(icon('more'));
      more.appendChild(trigger);
      const menu = el('div', 'learn-more-menu');
      const editMore = el('button', 'icon-btn learn-more-item'); editMore.type = 'button';
      editMore.appendChild(icon('pencil')); editMore.appendChild(el('span', null, '编辑卡片'));
      editMore.addEventListener('click', function () { more.open = false; openCardEdit(id); }); menu.appendChild(editMore);
      const cfgMore = el('button', 'icon-btn learn-more-item'); cfgMore.type = 'button';
      cfgMore.appendChild(icon('sliders')); cfgMore.appendChild(el('span', null, '卡面数据标签'));
      cfgMore.setAttribute('data-action', 'badgecfg'); menu.appendChild(cfgMore);
      const statsMore = el('button', 'icon-btn learn-more-item'); statsMore.type = 'button';
      statsMore.appendChild(icon('chart')); statsMore.appendChild(el('span', null, '顶部数据标签'));
      statsMore.setAttribute('data-action', 'statstagcfg'); menu.appendChild(statsMore);
      const addMore = el('button', 'icon-btn learn-more-item'); addMore.type = 'button';
      addMore.appendChild(icon('plus')); addMore.appendChild(el('span', null, '录入知识点'));
      addMore.addEventListener('click', function () { more.open = false; openCardInput(); }); menu.appendChild(addMore);
      const queueMore = el('button', 'icon-btn learn-more-item'); queueMore.type = 'button';
      queueMore.appendChild(icon('refresh')); queueMore.appendChild(el('span', null, '重排队列'));
      queueMore.addEventListener('click', function () { more.open = false; rebuildQueue(); }); menu.appendChild(queueMore);
      more.appendChild(menu);
      more.addEventListener('keydown', function (e) { if (e.key === 'Escape' && more.open) { e.preventDefault(); e.stopPropagation(); more.open = false; trigger.focus(); } });
      acts.appendChild(more);
    }
    top.appendChild(acts);
    wrap.appendChild(top);

    // 数据行同样受同一份勾选控制：不想看掌握度 / 星级 / 间隔，就能整块收掉。
    const m = mastery(id);
    const st = card(id);
    const meta = el('div', 'learn-meta');
    if (badgeOn('mastery')) {
      meta.appendChild(el('span', 'mastery-badge', m.label + ' ' + m.pct + '%'));
      const bar = el('div', 'mastery-bar');
      const fill = el('div', 'mastery-fill');
      fill.style.width = m.pct + '%';
      bar.appendChild(fill);
      meta.appendChild(bar);
    }
    // 无真题角标：题库已加载且确实无引用时才显示；补题后自动消失（不写进卡片正文）
    const refState = (typeof bankHasCardRef === 'function') ? bankHasCardRef(id, currentSubjectId) : null;
    if (refState === false) meta.appendChild(el('span', 'no-bank-badge', '无真题'));
    if (badgeOn('star')) {
      const imp = (typeof importanceOf === 'function') ? importanceOf(id, currentSubjectId) : null;
      if (imp) {
        const sb = el('button', 'star-badge importance-badge', starText(imp.k));
        sb.type = 'button';
        sb.setAttribute('data-action', 'importance');
        sb.setAttribute('data-arg', id);
        sb.title = '重要度 ' + imp.k + '★（' + imp.s.toFixed(1) + ' 分）· 点击查看评分构成';
        meta.appendChild(sb);
      } else {
        meta.appendChild(el('span', 'star-badge', starText(metaOf(id)[0])));
      }
    }
    if (badgeOn('sched')) {
      meta.appendChild(el('span', 'muted',
        st.state === 'new' ? '尚未学习' : ((st.state === 'learning' || st.state === 'relearning') ? '学习中' : ('间隔 ' + st.ivl + ' 天' + (st.lapses > 0 ? ' · 遗忘 ' + st.lapses + ' 次' : '') + ' · ' + memoryStrengthText(st)))));
    }
    if (meta.childNodes.length) wrap.appendChild(meta);

    const cardEl = el('div', 'card');
    // 正面一律是开放式主动回忆题面（front），随时可以点开答案核对。
    const frontBox = el('div', 'front');
    if (!reviewed) { frontBox.setAttribute('data-action', 'reveal'); frontBox.setAttribute('title', '点击显示答案'); }
    renderTex(frontBox, q.prompt);
    cardEl.appendChild(frontBox);

    // 背面一次呈现完整答案正文（back），翻面即全给，不分级、不给候选项。
    const backBox = el('div', 'back' + (reviewed ? '' : ' hidden'));
    backBox.appendChild(structModulesView(q, ''));
    cardEl.appendChild(backBox);

    // 卡片正面不再渲染「先独立回忆，再点『显示答案』…」提示（按用户要求删除）。
    // 已复习卡片的状态说明仍保留 —— 那是「答案已展示，点『回到当前卡片』继续」这类操作指引。
    if (reviewed) {
      const feedback = pendingAdvance
        ? '已记录' + (lastRatingUndo && lastRatingUndo.id === id ? ' · ' + ['再来一次', '困难', '良好', '简单'][lastRatingUndo.rating] : '')
          + (lastMasteryDelta == null ? '' : '　' + masteryDeltaText()) + ' · ' + fmtPreview(Math.max(0, st.due - Date.now())) + '后再复习'
        : '这是已复习过的卡片，点「回到当前卡片」继续。';
      cardEl.appendChild(el('div', 'hint muted', feedback));
    }

    // 笔记模块置于真题/相关知识点模块之前
    const notesBox = el('div', 'notes-box' + (reviewed ? '' : ' hidden'));
    notesBox.appendChild(el('div', 'mini-label', '我的笔记（感想 / 补充 / 易错点）'));
    const notes = el('textarea', 'card-notes');
    notes.placeholder = '在这里记录你的理解、补充或易错点…';
    notes.value = st.notes || '';
    let notesTimer;
    notes.addEventListener('input', function () {
      st.notes = notes.value;
      st.noteUpd = Date.now(); // 笔记独立时间戳（云同步合并时与复习记录互不挤掉）
      clearTimeout(notesTimer);
      notesTimer = setTimeout(saveDB, 400);
    });
    notesBox.appendChild(notes);
    const extras = buildExtras(id, reviewed ? '' : ' hidden');
    const memory = memoryBox(id, reviewed ? '' : ' hidden');
    {
      const support = el('details', 'learn-support' + (reviewed ? '' : ' hidden'));
      support.appendChild(el('summary', null, '笔记与关联资料'));
      support.appendChild(notesBox);
      if (extras) support.appendChild(extras);
      support.appendChild(memory);
      cardEl.appendChild(support);
    }

    wrap.appendChild(cardEl);

    const nav = el('div', 'learn-nav');
    if (pos > 0) {
      const back = el('button', 'btn small', '← 上一张');
      back.setAttribute('data-action', 'goback');
      nav.appendChild(back);
    }
    if (reviewed && lastRatingUndo && lastRatingUndo.id === id) {
      const undo = el('button', 'btn small', '↩ 撤销评分');
      undo.setAttribute('data-action', 'undo');
      nav.appendChild(undo);
    }
    if (reviewed) {
      const go = el('button', 'btn small primary', pendingAdvance ? '下一张 ▶' : '回到当前卡片 →');
      go.setAttribute('data-action', 'gofront');
      nav.appendChild(go);
    }
    wrap.appendChild(nav);

    if (!reviewed) {
      const controls = el('div', 'controls');
      const reveal = el('button', 'btn primary', '显示答案');
      reveal.setAttribute('data-action', 'reveal');
      controls.appendChild(reveal);
      wrap.appendChild(controls);

      const rating = el('div', 'rating hidden');
      const mk = function (label, sub, r) {
        const prev = fmtPreview(previewNextTime(id, r)); // 预测：选此档后距下次复习的时长
        const b = el('button', 'btn rate r' + r, '');
        b.setAttribute('data-action', 'rate');
        b.setAttribute('data-arg', String(r));
        b.setAttribute('title', sub + ' · 下次约 ' + prev);
        b.setAttribute('aria-label', label + '：' + sub + '，下次约 ' + prev);
        const rateLabel = el('span', 'rate-label');
        rateLabel.appendChild(el('span', 'rate-key', String(r + 1)));
        rateLabel.appendChild(document.createTextNode(label)); b.appendChild(rateLabel);
        b.appendChild(el('small', 'rate-prev', prev));
        rating.appendChild(b);
      };
      mk('再来一次', '完全没印象', 0);
      mk('困难', '有印象但吃力', 1);
      mk('良好', '能想起，正常间隔', 2);
      mk('简单', '很轻松，拉长间隔', 3);
      const kbd = el('div', 'keyboard-hint muted', '1 再来一次 · 2 困难 · 3 良好 · 4 简单 · Space/Enter/H 显示答案 · ←→ 切卡');
      rating.appendChild(kbd);
      wrap.appendChild(rating);
    }

    app.appendChild(wrap);
  }

  function revealCurrent() {
    const app = document.getElementById('app');
    app.querySelector('.back').classList.remove('hidden');
    if (bareRecallOn()) {
      const cb = app.querySelector('.cat-badge');
      if (cb) cb.classList.remove('hidden');
    }
    const ex = app.querySelector('.extras');
    if (ex) ex.classList.remove('hidden');
    // 提示已按要求从卡片正面删除，未复习卡片不再有 .hint 元素；
    // 已复习卡片的 .hint 本身不带 hidden，无需在此展开。必须判空，
    // 否则 null.classList 抛错会中断本函数，后面「隐藏 controls / 显示四档评分」都不执行。
    const hintEl = app.querySelector('.hint');
    if (hintEl) hintEl.classList.remove('hidden');
    const nb = app.querySelector('.notes-box');
    if (nb) nb.classList.remove('hidden');
    const support = app.querySelector('.learn-support');
    if (support) support.classList.remove('hidden');
    const mem = app.querySelector('.memory-box');
    if (mem) mem.classList.remove('hidden');
    app.querySelector('.controls').classList.add('hidden');
    app.querySelector('.rating').classList.remove('hidden');
    const lw = app.querySelector('.learn-wrap');
    if (lw) lw.classList.add('rating-open'); // 吸附底栏占位：防止内容被固定评分栏遮住
  }

  function doRate(r) {
    if (frontier >= deck.length) return;
    const id = deck[frontier];
    // T181：记录一次提取的过程信号（独立本地键；不进 DB、不进云同步载荷、不进 FSRS 输入）
    pilotSignalSave(pilotSignal(id, r, Date.now() - (cardShownAt || Date.now()), Date.now()));
    // L2：把本次提取结果写入本地轻量状态；时间轴仍由 L1 FSRS 独占。
    wrongCauseClear(id);
    recordViewResult(id, sessionTask ? sessionTask.view : 'recall', r, Date.now());
    const wasNew = card(id).state === 'new'; // 评分前状态：新卡首学 vs 复习
    const stateBefore = card(id).state;      // 评分前状态（评分日志用）
    const beforeM = mastery(id).pct; // 评分前掌握度（存储强度到目标比例）
    // 撤销快照：卡片状态 + 今日统计计数，供评分后单步回退
    lastRatingUndo = {
      id: id,
      rating: r,
      day: todayStr(),
      wasNew: wasNew,
      card: JSON.parse(JSON.stringify(card(id))),
      dailyBefore: (DB.log && DB.log.daily && DB.log.daily[todayStr()]) || 0,
      detailBefore: (DB.log && DB.log.detail && DB.log.detail[todayStr()] && DB.log.detail[todayStr()][id]) || 0
    };
    applyRating(id, r);
    lastRatingUndo.revlog = pushRevlog(id, r, stateBefore, card(id).ivl, 'k');
    if (wasNew) card(id).firstLearn = todayStr(); // 标记「新进入复习规划」的日期——今日新学标签依据（复习中重学不会刷新此标记）
    const afterM = mastery(id).pct;
    lastMasteryDelta = afterM - beforeM;
    markReviewed(id);
    // 重点队列的卡学完一次仍然留在队列里：它只是从「新」变成「学习中 / 复习中」，
    // 重要性没有因此改变，到期时仍应排在最前。原先「学完即出队」会让 5★ 卡学一遍就失去优先级，
    // 要移出重点只能由用户点「移出重点」（deactivateCard）。
    bumpCount(wasNew ? 'n' : 'r');
    if (r === 0) bumpCount('a'); // 遗忘率分子：评「再来一次」的次数
    // 记录掌握度历史快照（每次评分后的掌握度，供「掌握度趋势图」）
    {
      const c = card(id);
      if (!Array.isArray(c.hist)) c.hist = [];
      c.hist.push({ t: Date.now(), m: afterM, ivl: c.ivl || 0 });
      if (c.hist.length > 60) c.hist = c.hist.slice(-60);
      c.lastR = Date.now();
      c.stateUpdatedAt = Math.max(c.lastR, (Number(c.stateUpdatedAt) || 0) + 1);
      lastRatingUndo.appliedAt = c.stateUpdatedAt;
      c.ivlR = c.ivl || 0;
    }
    frontier++;
    pendingAdvance = true;
    saveDB();
    saveSession();
    renderApp();
  }

  function undoLastRating() {
    if (!lastRatingUndo) return;
    const u = lastRatingUndo;
    lastRatingUndo = null;
    const id = u.id;
    DB.cards[id] = u.card;
    // 保留原评分前的 lastR，同时记录撤销发生的时间供跨设备合并使用。
    DB.cards[id].stateUpdatedAt = Math.max(Date.now(), (Number(u.appliedAt) || 0) + 1);
    const t = u.day || todayStr();
    if (DB.log && u.revlog) {
      const key = [u.revlog.t, u.revlog.cid, u.revlog.r].join('|');
      if (!DB.log.revlogUndos || typeof DB.log.revlogUndos !== 'object') DB.log.revlogUndos = {};
      DB.log.revlogUndos[key] = Date.now();
      if (Array.isArray(DB.log.revlogs)) DB.log.revlogs = DB.log.revlogs.filter(function (entry) {
        return [entry.t, entry.cid, entry.r].join('|') !== key;
      });
    }
    if (DB.log && DB.log.counts && DB.log.counts[t]) {
      const counts = DB.log.counts[t];
      const kind = u.wasNew ? 'n' : 'r';
      if (typeof counts[kind] === 'number') counts[kind] = Math.max(0, counts[kind] - 1);
      if (u.rating === 0 && typeof counts.a === 'number') counts.a = Math.max(0, counts.a - 1);
    }
    if (DB.log && DB.log.daily && typeof DB.log.daily[t] === 'number') {
      DB.log.daily[t] = Math.max(0, DB.log.daily[t] - 1);
    }
    if (DB.log && DB.log.detail && DB.log.detail[t] && typeof DB.log.detail[t][id] === 'number') {
      DB.log.detail[t][id] = Math.max(0, DB.log.detail[t][id] - 1);
    }
    if (frontier > 0) frontier--;
    pendingAdvance = false;
    saveDB();
    saveSession();
    renderApp();
  }

  // ---------------- 浏览视图 ----------------
  let browseCat = 'all';
  let browseQuery = '';
  let browseExpanded = {};
  let browseMastery = 'all';
  let browseStars = 'all';

  // ---------------- 未到期卡片：「立即重学」（提前复习，不重置记忆历史） ----------------
  // 浏览时翻到一张还没到期、但其实已经忘了的卡：点一下就能立刻把它纳回复习队列。
  // 调度只走 sched.mjs 的纯函数 markCardDueNow()——仅把 due 落到此刻，
  // stability / difficulty / 学习阶段(step/state/grad) / reps / lapses / ivl / lastR 与评分日志全都不动；
  // 之后的评分仍由既有 FSRS 算法按保留率算出新间隔（间隔与到期时间始终由算法产出）。
  // 到期时刻的人话（未到期卡片专用）：小时级（学习/重学步进）说分钟，日级说月-日。
  function browseDueLabel(ts) {
    const ms = ts - Date.now();
    if (ms < 60 * 60 * 1000) return Math.max(1, Math.round(ms / 60000)) + ' 分钟后';
    const d = new Date(ts);
    return (d.getMonth() + 1) + '-' + d.getDate();
  }

  // 入口资格：已进入调度、且下次到期时刻在未来（= 未到期）。authoritative 判定在 markCardDueNow 里。
  function browseRelearnEligible(c) {
    if (!c) return false;
    if (c.state !== 'review' && c.state !== 'learning' && c.state !== 'relearning') return false;
    return typeof c.due === 'number' && isFinite(c.due) && c.due > Date.now();
  }

  // 卡片标题（提示文案用纯文本：toast 是 textContent，去掉公式定界符避免出现裸 `$`）
  function browseCardTitle(id) {
    const f = DATA.filter(function (x) { return x.id === id; })[0];
    const t = f ? f.title : id;
    return String(t).replace(/\$/g, '');
  }

  // 点击「立即重学」：提前到期（幂等）→ 落盘 → 提示 → 重绘（入口随之消失，表示已进队列）
  function relearnFromBrowse(id) {
    const c = card(id);
    if (!c) { toast('这张卡不存在，无法加入复习队列'); return; }
    if (c.state === 'new') { toast('这张卡还没学过：首次学习后才会进入复习队列'); return; }
    if (!browseRelearnEligible(c)) { toast('这张卡已经在复习队列里了，直接去「学习」页复习即可'); return; }
    const dueBefore = browseDueLabel(c.due);
    if (!markCardDueNow(c)) { toast('这张卡已经在复习队列里了，直接去「学习」页复习即可'); return; }
    saveDB();
    toast('「' + browseCardTitle(id) + '」已加入复习队列：立即复习（原定 ' + dueBefore + '，记忆历史保留）');
    renderApp();
  }

  // 浏览列表装饰器：每张未到期卡片补一行「立即重学」入口。
  // 浏览列表渲染在 src/quiz.mjs（本切片 inScope 之外，不改），这里包装同一作用域里的
  // 函数声明 buildBrowseList（函数声明提升，browse.mjs 在 quiz.mjs 之前拼接也能安全取到原函数）；
  // 初级视图与搜索局部重绘(renderBrowse 里的 replaceWith(buildBrowseList()))都走这条路径。
  function decorateBrowseRelearn(list) {
    if (!list || typeof list.querySelectorAll !== 'function') return list;
    const items = list.querySelectorAll('.browse-item[data-card]');
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const id = item.getAttribute('data-card');
      const c = card(id);
      if (!browseRelearnEligible(c)) continue;
      const dueLabel = browseDueLabel(c.due);
      const row = el('div', 'browse-relearn');
      row.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 16px 12px;';
      const btn = el('button', 'btn small browse-relearn-btn', '立即重学');
      btn.type = 'button';
      btn.setAttribute('data-action', 'relearnnow');
      btn.setAttribute('data-arg', id);
      btn.setAttribute('data-relearn', id);
      btn.title = '未到期（原定 ' + dueLabel + '）——立即纳入复习队列，提前复习不重置记忆历史';
      btn.addEventListener('click', function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation(); // 不再冒泡给列表头与全局 data-action 委托
        relearnFromBrowse(id);
      });
      row.appendChild(btn);
      row.appendChild(el('span', 'muted browse-relearn-hint', '未到期 · 原定 ' + dueLabel + '，可提前复习'));
      const head = item.querySelector('.browse-item-head');
      if (head && head.nextSibling) item.insertBefore(row, head.nextSibling); else item.appendChild(row);
    }
    return list;
  }

  const buildBrowseListBase = buildBrowseList;
  buildBrowseList = function () {
    const list = buildBrowseListBase.apply(null, arguments);
    try {
      decorateBrowseRelearn(list);
    } catch (e) {
      // 装饰失败绝不能让浏览列表本身崩掉：入口缺失优于列表不可用
      try { console.warn('Athena: 未到期卡片的「立即重学」入口渲染失败', e); } catch (e2) {}
    }
    return list;
  };

