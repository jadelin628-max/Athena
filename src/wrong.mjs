  // ---------------- 错题模块 ----------------
  // 错题卡独立于知识卡：动手重做 → 看解析 → 二元判定 →（判错才）重做并自选补卡 → 评错因。
  // T190 第 7 条：第一阶段的「做对了」按正确档结束；之后的评分只有不会 / 思路错 / 算错三档。
  // 调度原则（用户确认 2026-09-09）：以 FSRS-6 为基础做探索性调整，与知识卡共享同一内核——
  //   ① 添加错题即视为「当天已遗忘」：按 FSRS 首评「忘记」初始化（D0(1)/S0(1)，lapses=1），
  //      直接进入复习队列、次日重现；无学习/重学步进、无毕业事件、无难题分类（旧设计残留已删）。
  //   ② 重做评分全部走标准 FSRS：「不会」=遗忘（次日重现）；「思路错/算错/会做对」=Hard/Good/Easy，
  //      间隔由稳定度计算——一直做对间隔大幅延长，卡片永不消失。
  //   ③「已稳固」仅是掌握度标识（稳定度 ≥ 目标 S，与知识卡「毕业」同义），无退出机制。

  function wrongCard(wid) { return (DB && DB.wrongs && DB.wrongs[wid]) || null; }

  // 添加错题：视为「当天已忘记」，按 FSRS 首评 Again 初始化，直接进入复习队列（次日重现）
  // 题库索引：bankQuestionById 内部每次都会重算题型频次，错题浏览页逐条查会明显卡顿。
  // 每进一次错题页重建一次索引（775 题，几十毫秒），列表内复用。
  let wrongBankIndex = null;
  function wrongBankQuestion(id) {
    if (!wrongBankIndex) {
      wrongBankIndex = Object.create(null);
      if (typeof bankAllQuestions === 'function') {
        const all = bankAllQuestions();
        for (let i = 0; i < all.length; i++) wrongBankIndex[all[i].id] = all[i];
      }
    }
    return wrongBankIndex[id] || null;
  }

  // 错题与题库联动：从 linked 的 `bank:<id>` 找到源题，实时读题干 / 答案 / 选项。
  // 题库改了题，错题本跟着变；题库未加载或题已删时退回入库时的副本。
  // 之前只把 q/a 复制一份存进 DB.wrongs，改动题库后错题本永远是旧文本。
  function wrongLiveView(w) {
    const out = {
      q: (w && w.q) || '', a: (w && w.a) || '', a2: (w && w.a2) || '',
      options: null, bid: '', live: false, letter: null
    };
    const linked = (w && w.linked) || [];
    for (let i = 0; i < linked.length; i++) {
      const s = String(linked[i] || '');
      if (s.indexOf('bank:') === 0) { out.bid = s.slice(5); break; }
    }
    if (!out.bid) return out;
    const bq = wrongBankQuestion(out.bid);
    if (!bq) return out;
    out.q = bq.stem || out.q;
    out.a = bq.answer || out.a;
    out.options = (bq.options && bq.options.length) ? bq.options : null;
    out.letter = (typeof bankChoiceLetter === 'function') ? bankChoiceLetter(bq) : null;
    out.live = true;
    return out;
  }

  // 源题标签只作可选补卡候选，不改变错题记录及关联卡的调度。
  function wrongKnowledgeIds(w) {
    const ids = [];
    const add = function (id) {
      if (DATA.some(function (f) { return f.id === id; }) && ids.indexOf(id) < 0) ids.push(id);
    };
    ((w && w.linked) || []).forEach(add);
    const live = wrongLiveView(w);
    const source = live.bid && wrongBankQuestion(live.bid);
    ((source && source.tags) || []).forEach(function (tag) {
      const parts = bankTagParts(source.subject || currentSubjectId, tag);
      if (parts.subject === currentSubjectId) add(parts.id);
    });
    return ids;
  }

  function wrongEnsureBank() {
    const sid = currentSubjectId;
    const hasSource = Object.values((DB && DB.wrongs) || {}).some(function (w) {
      return w && Array.isArray(w.linked) && w.linked.some(function (id) { return String(id).indexOf('bank:') === 0; });
    });
    if (!hasSource) return false;
    if (!bankSubjectLoadable(sid) || bankData(sid)) return false;
    return bankEnsureSubject(sid, function () {
      wrongBankIndex = null;
      if (currentSubjectId === sid && currentModule === 'wrong') renderApp();
    });
  }

  function wrongRenderQuestion(node, live, showAnswer) {
    renderTex(node, live.q || '（无题面）');
    if (live.bid && !live.live) node.appendChild(el('p', 'muted', '题库原题暂不可用，显示保存的题干；选择题选项可能不完整。'));
    if (!live.options) return;
    const list = el('div', 'bank-options wrong-options');
    live.options.forEach(function (opt, i) {
      const letter = 'ABCD'[i];
      const row = el('div', 'bank-option' + (showAnswer && letter === live.letter ? ' is-answer' : ''));
      row.appendChild(el('span', 'bank-option-letter', '(' + letter + ')'));
      row.appendChild(texEl('span', 'bank-option-text', opt));
      list.appendChild(row);
    });
    node.appendChild(list);
  }

  // 回溯源题：切到题库并展开该题（bank.mjs 的 bankOpenFromWrong 负责跨科切换与定位）
  function openWrongSource(wid) {
    const w = DB.wrongs && DB.wrongs[wid];
    if (!w) return;
    const live = wrongLiveView(w);
    if (!live.live) { toast('这道题没有关联的题库原题'); return; }
    if (typeof bankOpenFromWrong !== 'function') { toast('题库模块尚未就绪'); return; }
    bankOpenFromWrong({ id: live.bid, q: live.q });
  }

  function initWrongAsLapsed(c) {
    c.state = 'review';
    c.step = 0; c.grad = 0; c.reps = 0; c.ivl = 1; // 下次复习即明天（间隔 1 天）
    c.diff = fsrsInitDifficulty(1);
    c.stab = fsrsInitStability(1);
    c.fsrsInit = 1;
    c.lapses = 1;
    c.due = dayStart(Date.now()) + DAY;
  }

  // 评分 → FSRS 档位（与知识卡四档一一对应）：0 不会=Again, 1 思路错=Hard, 2 算错=Good, 3 会做对=Easy
  // 错题卡永远处于复习态：「不会」走遗忘曲线更新后次日重现（不做同日重学步进），其余档走标准成功更新
  function applyRatingToWrongCard(c, rating) {
    if (c.state === 'new') { initWrongAsLapsed(c); return; } // 兜底：未初始化的卡视为刚添加
    const now = Date.now();
    const G = rating + 1;
    const daysSince = Math.max(0, (now - (c.lastR || c.due)) / DAY);
    const R = fsrsRetention(daysSince, c.stab);
    if (rating === 0) { // 不会：遗忘 → 稳定性下降、难度上升，次日重现
      c.lapses++;
      c.diff = fsrsDifficulty(c.diff, 1);
      c.stab = fsrsLapseStability(c.diff, c.stab, R);
      c.ivl = 1;
      c.state = 'review';
      c.due = dayStart(now) + DAY;
      return;
    }
    c.diff = fsrsDifficulty(c.diff, G);
    c.stab = fsrsSuccessStability(c.diff, c.stab, R, G);
    c.ivl = fsrsInterval(c.stab, desiredRetention());
    c.reps++; c.state = 'review'; c.due = dayStart(now) + c.ivl * DAY;
  }

  function isWrongGraduated(c) { return c.state === 'review' && (typeof c.stab === 'number' ? c.stab : 0) >= targetS(); }

  // 错题掌握度：稳定度到目标的比例（与知识卡一致，目标随选定日期变化）
  function wrongMastery(wid) {
    const c = wrongCard(wid);
    let score = 0;
    if (c && c.state !== 'new' && typeof c.stab === 'number' && c.stab > 0) {
      const sN = targetS();
      score = Math.round(100 * Math.max(0, Math.min(1, Math.log(1 + c.stab) / Math.log(1 + sN))));
    }
    let label;
    if (!c || c.state === 'new') label = '未做';
    else if (score < 25) label = '薄弱';
    else if (score < 65) label = '巩固中';
    else if (score < 85) label = '较稳';
    else label = '已稳固';
    return { pct: score, label: label };
  }

  function wrongNextText(w) {
    if (w.state === 'new') return '待做';
    return '下次 ' + fmtDayMs(w.due) + '（间隔 ' + w.ivl + ' 天）' + (isWrongGraduated(w) ? ' · ✔已稳固' : '');
  }

  // 预览：错题选某档后距下次重做的时长（克隆卡跑一遍，不动真实数据）
  function previewWrongNextTime(wid, rating) {
    const src = wrongCard(wid);
    if (!src) return 0;
    const clone = Object.assign({}, src);
    applyRatingToWrongCard(clone, rating);
    if (clone.state === 'review' && clone.ivl >= 1) return clone.ivl * DAY;
    return Math.max(0, clone.due - Date.now());
  }

  // 错题失败（不会/思路错）→ 关联知识卡降级，提前重现补漏。
  // 降级是一次真实的调度事件：必须更新 lastR——否则跨端合并（按 lastR 选边）时，
  // 另一端仍持较旧但 lastR 相同的复习态副本，降级会被静默丢弃、行为在两端间反复。
  // v2.1.0：联动仅对「知识卡错题」（手动录入 + 自行关联知识点）生效；
  //   例题标入错题（linkedMastery === 0，见 markAsWrong）只走自身重做调度，绝不改动关联知识点卡。
  //   旧数据缺 linkedMastery → 视为 1，保留历史得降级行为（历史影响不回滚，新评分按新规则）。
  function demoteLinked(w, rating) {
    if (!w || w.linkedMastery === 0) return; // 「例题入错题→知识点掌握度」联动已下线
    const linkedIds = w.linked;
    if (!linkedIds || !linkedIds.length) return;
    if (rating != null && rating > 1) return; // 仅「不会/思路错」触发降级（与评分调用点同口径）
    const now = Date.now();
    linkedIds.forEach(function (id) {
      const c = card(id);
      if (!c || c.state === 'new') return;
      const R = fsrsRetention(Math.max(0, (now - (c.lastR || c.due)) / DAY), c.stab);
      c.diff = fsrsDifficulty(c.diff, 1);
      c.stab = fsrsLapseStability(c.diff, c.stab, R);
      c.lapses = (c.lapses || 0) + 1;
      c.step = 0;
      if (c.state === 'review') { c.state = 'relearning'; c.grad = 0; c.reps = 0; c.ivl = 0; }
      c.due = dayStart(now) + DAY;
      c.lastR = now; // 让降级在合并时胜出（与一次真实评分同权重）
    });
  }

  // —— 错题视图状态 ——
  // wrongFrontier：已重做数量 / 当前待做题游标；wrongPos：浏览位置（< frontier 时回看已重做题）
  let wrongDeck = [];
  let wrongFrontier = 0;
  let wrongPos = 0;
  let wrongExpanded = {};
  let wrongJumpId = null;
  // 两阶段错题流程：
  //   0 独立尝试（只见题面） / 1 看完完整答案做二元判定 /
  //   2 判定做错、遮住答案重做 / 3 **自选要补的知识点卡（独立一步）** /
  //   4 核对完成后评错因档位（只有不会 / 思路错 / 算错三档）。
  // 做对在阶段 1 直接按正确档结束，不重做也不再评第二档；
  // 因此进入阶段 2 已经确定「做错过」，阶段 4 不该再出现「做对了」。
  let wrongPhase = 0;
  let wrongPhaseWid = null;
  let wrongPicked = {};
  let wrongRequeued = {};
  let wrongShownAt = 0;
  function wrongPhaseReset(wid) {
    if (wrongPhaseWid === wid) return;
    wrongPhaseWid = wid;
    wrongPhase = 0;
    wrongPicked = {};
    wrongShownAt = Date.now();
  }
  function wrongPhaseView(phase, reviewed) {
    if (reviewed) {
      return { answer: true, rel: true, controls: false, binary: false,
        retry: null, picks: false, rating: false, summary: false };
    }
    const p = Math.max(0, Math.min(phase | 0, 4));
    return {
      answer: p === 1 || p === 3 || p === 4,
      rel: p === 1 || p === 3 || p === 4,
      controls: p === 0,
      binary: p === 1,
      retry: p === 2 ? 'wconfirm' : null,
      picks: p === 3,          // 自选补卡是独立、必定出现的一步
      rating: p === 4,
      summary: p === 4         // 评分时把已勾选的卡回显出来，避免「选了没看见」
    };
  }
  function wrongCauseOf(r) {
    if (r === 0) return 'no_recognition';
    if (r === 1) return 'condition_miss';
    if (r === 2) return 'calc_error';
    return null;
  }
  function revealWrong() { wrongPhase = 1; renderApp(); }
  function wrongVerdictOk() { doWrongRate(3, []); }
  function wrongRetry() { wrongPhase = 2; renderApp(); }
  function wrongConfirm() { wrongPhase = 3; renderApp(); }
  function wrongPickDone() { wrongPhase = 4; renderApp(); }
  /** 勾选卡片时就地改样式，不整页重绘：重绘会清掉搜索框里的字和滚动位置。 */
  function wrongPick(id, node) {
    wrongPicked[id] = !wrongPicked[id];
    if (node) {
      node.classList.toggle('picked', !!wrongPicked[id]);
      node.setAttribute('aria-pressed', wrongPicked[id] ? 'true' : 'false');
    }
    const n = Object.keys(wrongPicked).filter(function (k) { return wrongPicked[k]; }).length;
    const counter = document.getElementById('wrong-picked-count');
    if (counter) counter.textContent = String(n);
  }
  /**
   * 建议补的卡：原关联 + 候选表建议 + 关系邻居 + 同章卡 + 本科高重要度卡。
   * T190 第 7 条：旧实现在「错题没有关联知识点」时返回空数组，整个自选环节
   * 就直接不渲染 —— 用户看到的就是「根本没有这个环节」。这里保证永远给得出候选，
   * 另有搜索框可自选本科任意一张卡，不把用户框死在建议清单里。
   */
  function wrongLinkSuggestions(w) {
    const ids = [];
    const push = function (id) {
      if (!id || ids.indexOf(id) >= 0 || !DATA.some(function (f) { return f.id === id; })) return;
      ids.push(id);
    };
    const linked = wrongKnowledgeIds(w);
    linked.forEach(push);
    const lc = linkCandidatesOf(currentSubjectId);
    linked.forEach(function (id) {
      const arr = lc && lc.suggestions && lc.suggestions[id];
      if (arr) arr.forEach(function (x) { push(x[0]); });
      (REL[id] || []).forEach(function (r) {
        if (!r || !r.to) return;
        // 建议清单口径由 src/relations.mjs 的 relSuggestRegex()（suggest 字段）生成，
        // 不再各自硬编码 tag 名单。浏览器里中央表与本模块同处 app.js 的同一 IIFE；
        // 本函数不在 TESTABLE 导出、node 单测不触达，中央表未拼接时退回「不补建议」。
        const re = (typeof relSuggestRegex === 'function') ? relSuggestRegex() : null;
        if (re && re.test(String(r.tag || ''))) push(r.to);
      });
    });
    if (ids.length < 8) {
      const cats = {};
      linked.forEach(function (id) { const f = DATA.find(function (x) { return x.id === id; }); if (f) cats[f.cat] = true; });
      DATA.filter(function (f) { return cats[f.cat]; }).slice(0, 8).forEach(function (f) { push(f.id); });
    }
    if (ids.length < 8) {
      DATA.slice().sort(function (a, b) {
        return (metaOf(b.id)[0] || 0) - (metaOf(a.id)[0] || 0);
      }).slice(0, 12).forEach(function (f) { push(f.id); });
    }
    return ids.slice(0, 8);
  }

  // 错题重做页统计条：T190 第 6 条，与学习页共用同一份可勾选数据标签。
  // 只显示与错题有关的那些项；用户没勾就一项都不显示，齿轮仍可直达设置。
  function wrongStatsBar() {
    const bar = el('div', 'stats-bar');
    const keys = ['wrongDue', 'todayWrong', 'wrongAvg', 'wrongTotal'].filter(statsTagOn);
    keys.forEach(function (key) {
      const text = statsTagText(key);
      if (text) bar.appendChild(el('span', 'stat', text));
    });
    // 兼容旧版口径：未勾选错题专属项时，仍给出最基本的四项，避免数据条空白。
    if (!keys.length) {
      const now = Date.now();
      const all = Object.keys(DB.wrongs || {});
      const dueN = all.filter(function (wid) { const w = DB.wrongs[wid]; return w.state === 'review' && w.due <= now; }).length;
      const t = todayStr();
      const doneToday = (DB.log && DB.log.counts && DB.log.counts[t] && DB.log.counts[t].w) || 0;
      const mSum = all.reduce(function (a, wid) { return a + wrongMastery(wid).pct; }, 0);
      bar.appendChild(el('span', 'stat', '待重做 ' + dueN + ' 张'));
      bar.appendChild(el('span', 'stat', '今日已重做 ' + doneToday + ' 张'));
      bar.appendChild(el('span', 'stat', '平均掌握 ' + (all.length ? Math.round(mSum / all.length) : 0) + '%'));
      bar.appendChild(el('span', 'stat', '总计 ' + all.length));
    }
    const cfg = el('button', 'icon-btn stats-bar-config');
    cfg.setAttribute('data-action', 'statstagcfg');
    cfg.setAttribute('title', '自定义这条数据条显示哪些数据');
    cfg.setAttribute('aria-label', '自定义顶部数据标签');
    cfg.appendChild(icon('sliders'));
    bar.appendChild(cfg);
    return bar;
  }

  function buildWrongSession() {
    const now = Date.now();
    const ids = Object.keys(DB.wrongs || {});
    const due = ids.filter(function (wid) {
      const c = DB.wrongs[wid];
      return c.state === 'review' && c.due <= now;
    });
    due.sort(function (a, b) { return DB.wrongs[a].due - DB.wrongs[b].due; });
    const fresh = shuffle(ids.filter(function (wid) { return DB.wrongs[wid].state === 'new'; }));
    wrongDeck = due.concat(fresh);
    wrongFrontier = 0;
    wrongPos = 0;
  }

  // 「错题自测」页内入口已删除（t28）：入口已改为二级功能栏「自测」——错题模块的二级项
  // `nav:'wrongQuiz'` 由 src/actions.mjs 的 enterWrongQuiz() 落成 currentModule='wrong' +
  // currentView='quiz'（进行中的会话保持不丢进度），页内不再重复放按钮。
  // 自测视图本身仍整体复用 quiz.mjs：配置面板、出题队列、报告与入队逻辑不变，
  // 来源模式由 currentModule === 'wrong' 派生，错题版只是换一套候选（错题）与题面方向。

  function renderWrongLearn() {
    if (wrongEnsureBank()) {
      document.getElementById('app').appendChild(el('p', 'muted', '正在加载题库中的错题内容…'));
      return;
    }
    wrongBankIndex = null;
    const app = document.getElementById('app');
    const total = Object.keys(DB.wrongs || {}).length;
    const tb = el('div', 'learn-top');
    // 左上角：移动端首屏即可点到（t28；热区由 style.css 的 `.learn-top .btn.small` 统一给出，不再内联）
    const add = el('button', 'btn small primary');
    add.appendChild(icon('plus'));
    add.appendChild(document.createTextNode(' 手动录入'));
    add.addEventListener('click', openWrongInput);
    tb.appendChild(add);
    tb.appendChild(el('span', 'muted', '共 ' + total + ' 道'));
    app.appendChild(tb);
    // 统计行（与知识卡学习页 statsBar 同构）：待重做 / 今日已重做 / 掌握分布
    if (total > 0) app.appendChild(wrongStatsBar());
    if (total === 0) {
      const wrap = el('div', 'center-card');
      wrap.appendChild(el('h2', null, '错题本'));
      wrap.appendChild(el('p', 'muted', '还没有错题。在「浏览」页的真题处点「标记为错题」，即可把做错的题收进来，按记忆算法重现、重做、补漏。'));
      app.appendChild(wrap);
      return;
    }
    if (!wrongDeck.length) {
      buildWrongSession();
    } else {
      // 会话已在进行：吸收「队列外新到期」的错题（隔夜到期、其他端同步新增），不动当前进度
      const now = Date.now();
      const inDeck = {};
      wrongDeck.forEach(function (id) { inDeck[id] = true; });
      const freshDue = Object.keys(DB.wrongs || {}).some(function (id) {
        const w = DB.wrongs[id];
        return !inDeck[id] && w.state === 'review' && w.due <= now;
      });
      if (freshDue) buildWrongSession();
    }
    if (wrongPos < 0) wrongPos = 0;
    if (wrongPos > wrongFrontier) wrongPos = wrongFrontier;
    // 完成语义与知识卡一致：队列做完且浏览位置也越过队尾，才显示完成页
    //（浏览位置停在已重做题上时仍可回看，← 可从完成页退回最后一题）
    if (wrongFrontier >= wrongDeck.length && wrongPos >= wrongFrontier) {
      const wrap = el('div', 'center-card');
      wrap.appendChild(el('h2', null, '当前没有待重做的错题'));
      wrap.appendChild(illus('wrong-done'));
      wrap.appendChild(el('p', 'muted', '到期的错题会自动出现在这里；新加入的错题通常从次日开始重做。'));
      app.appendChild(wrap);
      return;
    }
    renderWrongCard(wrongDeck[wrongPos]);
  }

  // 错题卡记忆模块（与知识卡 memoryBox 同构：FSRS 状态 + 掌握度趋势）
  function wrongMemoryBox(wid, hiddenClass) {
    const w = DB.wrongs[wid];
    const box = el('div', 'memory-box' + (hiddenClass || ''));
    box.appendChild(el('div', 'memory-badge', '记忆'));
    box.appendChild(el('div', 'memory-sched muted', wrongNextText(w)));
    const diff = (typeof w.diff === 'number') ? w.diff : 5;
    const stab = (typeof w.stab === 'number') ? w.stab : 0;
    box.appendChild(el('div', 'memory-fsrs muted', '难度 ' + diff.toFixed(1) + ' · 稳定性 S=' + stab.toFixed(1) + ' 天 · 遗忘 ' + (w.lapses || 0) + ' 次' + (isWrongGraduated(w) ? ' · ✔已稳固' : '')));
    box.appendChild(svgTrendCore(w.hist || []));
    box.appendChild(revlogList(wid));
    return box;
  }

  // 错题笔记：随错题卡一起存 DB.wrongs[wid].notes，导入/导出/同步走 sanitizeWrongCard
  function wrongNotesBox(wid, hiddenClass) {
    const w = DB.wrongs[wid];
    const box = el('div', 'notes-box' + (hiddenClass || ''));
    box.appendChild(el('div', 'mini-label', '我的笔记（思路 / 补充 / 易错点）'));
    const ta = el('textarea', 'card-notes');
    ta.placeholder = '记录这道题的思路、易错点或补充…';
    ta.value = (w && typeof w.notes === 'string') ? w.notes : '';
    ta.addEventListener('input', function () {
      if (!DB.wrongs[wid]) return;
      DB.wrongs[wid].notes = ta.value;
      saveDB();
    });
    box.appendChild(ta);
    return box;
  }

  function renderWrongCard(wid) {
    wrongPhaseReset(wid);
    const app = document.getElementById('app');
    const w = DB.wrongs[wid];
    const reviewed = wrongPos < wrongFrontier;
    const view = wrongPhaseView(wrongPhase, reviewed);
    const wrap = el('div', 'learn-wrap');

    const top = el('div', 'learn-top');
    top.appendChild(el('span', 'badge', '错题'));
    wrap.appendChild(top);

    const m = wrongMastery(wid);
    const meta = el('div', 'learn-meta');
    meta.appendChild(el('span', 'mastery-badge', m.label + ' ' + m.pct + '%'));
    const bar = el('div', 'mastery-bar');
    const fill = el('div', 'mastery-fill');
    fill.style.width = m.pct + '%';
    bar.appendChild(fill);
    meta.appendChild(bar);
    meta.appendChild(el('span', 'muted', wrongNextText(w)));
    wrap.appendChild(meta);

    const live = wrongLiveView(w);
    const cardEl = el('div', 'card');
    const qBox = el('div', 'front');
    wrongRenderQuestion(qBox, live, view.answer);
    cardEl.appendChild(qBox);

    // 翻面一次显示完整答案（题库联动时用源题的最新答案）。
    const aBox = el('div', 'back' + (view.answer ? '' : ' hidden'));
    renderTex(aBox, live.a);
    cardEl.appendChild(aBox);

    if (w.a2) {
      const a2b = el('div', 'wrong-a2' + (view.answer ? '' : ' hidden'));
      a2b.appendChild(el('div', 'mini-label', '巧解'));
      const a2c = el('div', 'example-a');
      renderTex(a2c, w.a2);
      a2b.appendChild(a2c);
      cardEl.appendChild(a2b);
    }
    if (w.src || live.live) {
      const srcBar = el('div', 'wrong-src' + (view.answer ? '' : ' hidden'));
      srcBar.appendChild(el('span', null, '来源：' + (w.src || '题库原题')));
      if (live.live) {
        const op = el('button', 'wrong-src-open', '查看原题');
        op.type = 'button';
        op.setAttribute('data-action', 'wopen');
        op.setAttribute('data-arg', wid);
        srcBar.appendChild(op);
      }
      cardEl.appendChild(srcBar);
    }
    cardEl.appendChild(wrongNotesBox(wid, view.answer ? '' : ' hidden'));
    const knowledgeIds = wrongKnowledgeIds(w);
    if (knowledgeIds.length) {
      // 关联知识点会在题面上直接告知「考什么」；只在显示解析（已完成独立尝试）
      // 或完成重提取后才展开；回看已重做题同样展开。
      const rb = el('div', 'rel-box' + (view.rel ? '' : ' hidden'));
      rb.appendChild(el('div', 'mini-label', '关联知识点'));
      knowledgeIds.forEach(function (id) {
        const f = DATA.find(function (x) { return x.id === id; });
        if (!f) return;
        const chip = texEl('button', 'chip rel-chip', f.title);
        chip.setAttribute('data-action', 'jump');
        chip.setAttribute('data-arg', id);
        rb.appendChild(chip);
      });
      cardEl.appendChild(rb);
    }
    // 记忆模块置于卡尾（显示解析后展开，与知识卡一致）
    cardEl.appendChild(wrongMemoryBox(wid, view.answer ? '' : ' hidden'));
    wrap.appendChild(cardEl);

    // 切卡导航：与知识卡同构（← 上一张 / → 回到当前）
    const nav = el('div', 'learn-nav');
    if (wrongPos > 0) {
      const back = el('button', 'btn small', '← 上一张');
      back.setAttribute('data-action', 'wgoback');
      nav.appendChild(back);
    }
    if (reviewed) {
      const go = el('button', 'btn small primary', '回到当前 →');
      go.setAttribute('data-action', 'wgofront');
      nav.appendChild(go);
    }
    wrap.appendChild(nav);

    if (!reviewed) {
      const controls = el('div', 'controls' + (view.controls ? '' : ' hidden'));
      const reveal = el('button', 'btn primary', '显示完整答案');
      reveal.setAttribute('data-action', 'wreveal');
      controls.appendChild(reveal);
      wrap.appendChild(controls);

      // 阶段 1：看完答案后只做一次客观二元判定。做对直接按正确档结束，不重做；
      // 不设「不确定」，因为答案已经显示，对错是客观的。
      if (view.binary) {
        const vc = el('div', 'verdict-controls');
        const ok = el('button', 'btn primary', '做对了');
        ok.setAttribute('data-action', 'wok');
        vc.appendChild(ok);
        const bad = el('button', 'btn', '做错了');
        bad.setAttribute('data-action', 'wretry');
        vc.appendChild(bad);
        vc.appendChild(el('div', 'retry-tip muted', '对照答案判定刚才这次是否做对；做错才会进入重做。'));
        wrap.appendChild(vc);
      }

      // 阶段 2：遮住答案重新提取一次正确版本，再核对。这一步不计分、不新增评分档。
      if (view.retry) {
        const rc = el('div', 'retry-controls');
        const next = el('button', 'btn primary', '核对答案');
        next.setAttribute('data-action', view.retry);
        rc.appendChild(next);
        rc.appendChild(el('div', 'retry-tip muted', '解析已遮住，请重新写出正确思路，再点「核对答案」。'));
        wrap.appendChild(rc);
      }

      // T190 第 7 条：进入阶段 2 就说明第一阶段判了「做错了」，
      // 所以最后只剩三档错因，不再有「做对了」——那一档已在阶段 1 的二元判定里。
      const rating = el('div', 'rating' + (view.rating ? '' : ' hidden'));
      const mk = function (label, sub, r) {
        const prev = fmtPreview(previewWrongNextTime(wid, r));
        const b = el('button', 'btn rate r' + r, '');
        b.setAttribute('data-action', 'wrate');
        b.setAttribute('data-arg', String(r));
        b.setAttribute('title', sub + ' · 下次约 ' + prev);
        b.setAttribute('aria-label', label + '：' + sub + '，下次约 ' + prev);
        b.appendChild(el('span', null, label));
        b.appendChild(el('small', 'rate-prev', prev));
        rating.appendChild(b);
      };
      // 评分按钮只在阶段 4 才真正生成：隐藏容器里塞着可点按钮，
      // 会让「评分栏还没出现」在 DOM 上并不成立。
      if (view.rating) {
        mk('不会', '完全没做出来', 0);
        mk('思路错', '方向偏了', 1);
        mk('算错', '会做但算错', 2);
        const kbd = el('div', 'keyboard-hint muted', '1 不会 · 2 思路错 · 3 算错 · ←→ 切题');
        rating.appendChild(kbd);
      }
      wrap.appendChild(rating);
      if (view.verdict || view.retry) wrap.classList.add('wrong-stage-open');
      if (view.rating) wrap.classList.add('rating-open');
      if (view.summary) wrap.classList.add('has-pick-summary');

      // 阶段 4：把上一步勾选的卡回显出来，确认「选了什么」再评分。
      if (view.summary) {
        const picked = Object.keys(wrongPicked).filter(function (k) { return wrongPicked[k]; });
        const sb = el('div', 'wrong-pick-summary');
        sb.appendChild(el('div', 'mini-label', '本轮要补的知识点卡（' + picked.length + ' 张）'));
        if (picked.length) {
          const row = el('div', 'chips');
          picked.forEach(function (id) {
            const f = DATA.find(function (x) { return x.id === id; });
            row.appendChild(texEl('span', 'chip picked', f ? f.title : id));
          });
          sb.appendChild(row);
          sb.appendChild(el('div', 'retry-tip muted', '评分后这些卡会进入重点队列；评为「算错」时不加入。'));
        } else {
          sb.appendChild(el('div', 'retry-tip muted', '这一步没有选卡，评分后只记录错因。'));
        }
        wrap.appendChild(sb);
      }

      // 阶段 3：独立的「自选知识点」环节。建议清单 + 全库搜索，永远可见、可勾选。
      if (view.picks) {
        const lb = el('div', 'wrong-link-picks');
        lb.setAttribute('id', 'wrong-pick-stage');
        lb.appendChild(el('h3', null, '这道题暴露了哪些知识点缺口？'));
        lb.appendChild(el('div', 'mini-label', '勾选后加入重点队列（可撤销）；不选也可以直接继续。'));
        const chipsBox = el('div', 'chips wrong-link-chips');
        const mkChip = function (f) {
          const b = texEl('button', 'chip wrong-link-chip' + (wrongPicked[f.id] ? ' picked' : ''), f.title);
          b.type = 'button';
          b.setAttribute('aria-pressed', wrongPicked[f.id] ? 'true' : 'false');
          b.addEventListener('click', function () { wrongPick(f.id, b); });
          return b;
        };
        wrongLinkSuggestions(w).forEach(function (id) {
          const f = DATA.find(function (x) { return x.id === id; });
          if (f) chipsBox.appendChild(mkChip(f));
        });
        lb.appendChild(chipsBox);

        const search = el('input', 'search wrong-link-search');
        search.type = 'search';
        search.placeholder = '搜索本科其它知识点，自己挑要补的卡…';
        const results = el('div', 'chips wrong-link-results');
        const renderResults = function () {
          results.innerHTML = '';
          const q = search.value.trim().toLowerCase();
          if (!q) return;
          DATA.filter(function (f) {
            return ((f.title || '') + ' ' + (f.front || '')).toLowerCase().indexOf(q) >= 0;
          }).slice(0, 10).forEach(function (f) { results.appendChild(mkChip(f)); });
          if (!results.childNodes.length) results.appendChild(el('span', 'muted', '没有匹配的知识点'));
        };
        search.addEventListener('input', renderResults);
        lb.appendChild(search);
        lb.appendChild(results);

        const pickedN = Object.keys(wrongPicked).filter(function (k) { return wrongPicked[k]; }).length;
        const foot = el('div', 'wrong-pick-foot');
        foot.appendChild(el('span', 'muted', '已选 '));
        const count = el('strong', 'wrong-picked-count', String(pickedN));
        count.setAttribute('id', 'wrong-picked-count');
        foot.appendChild(count);
        foot.appendChild(el('span', 'muted', ' 张'));
        const next = el('button', 'btn primary', '确认，去评错因 →');
        next.setAttribute('data-action', 'wpicknext');
        foot.appendChild(next);
        lb.appendChild(foot);
        wrap.appendChild(lb);
      }
    }

    app.appendChild(wrap);
  }

  function doWrongRate(r, pickedIds) {
    if (!wrongDeck.length || wrongFrontier >= wrongDeck.length) return;
    const wid = wrongDeck[wrongFrontier];
    const w = DB.wrongs[wid];
    const stateBefore = w.state; // 评分前状态（评分日志用）
    // T181：错题侧同样只记过程信号；四档评分与 FSRS 调用不变，信号不参与调度计算。
    pilotSignalSave(pilotSignal(wid, r, Date.now() - (wrongShownAt || Date.now()), Date.now()));
    applyRatingToWrongCard(w, r);
    pushRevlog(wid, r, stateBefore, w.ivl, 'w'); // 评分日志：错题重做同样计入（FSRS 训练数据地基）
    if (r <= 1) demoteLinked(w, r); // 不会/思路错 → 关联知识卡降级（仅 linkedMastery !== 0 的知识卡错题；例题错题为 0 时内部直接返回）
    w.lastSolveMs = Date.now();
    if (!Array.isArray(w.hist)) w.hist = [];
    w.hist.push({ t: Date.now(), m: wrongMastery(wid).pct });
    if (w.hist.length > 60) w.hist = w.hist.slice(-60);
    w.lastR = Date.now();
    w.ivlR = w.ivl || 0;
    bumpCount('w');

    // T187：错因分流。算错不关联知识点；其余档位只把用户勾选过的卡加入重点队列。
    const cause = wrongCauseOf(r);
    const picks = (r === 2 ? [] : (pickedIds || Object.keys(wrongPicked).filter(function (k) { return wrongPicked[k]; })))
      .filter(function (id) { return DATA.some(function (f) { return f.id === id; }); });
    if (picks.length) {
      let st = activeQueueRead();
      picks.forEach(function (id) {
        st = queueAdd(st, currentSubjectId, {
          id: id, source: 'wrong', weight: SOURCE_WEIGHT.wrong,
          addedAt: Date.now(), from: 'wrong:' + wid
        });
      });
      activeQueueSave(st);
      // 错因写本地，供重点队列入队参考（不进 DB / 云同步 / FSRS）
      wrongCauseSave(picks.map(function (id) { return { id: id, cause: cause, wid: wid }; }));
    }
    // 错题调度外层修正：不会 / 思路错在本轮稍后再出现一次（反馈后间隔再提取）；
    // 算错不重复（知识点已会，只是计算）；同一题每会话最多回炉一次防死循环。
    if (r <= 1 && !wrongRequeued[wid]) {
      wrongRequeued[wid] = true;
      wrongDeck.push(wid);
    }

    wrongFrontier++;
    wrongPos = wrongFrontier; // 与现行交互一致：评完自动进下一张/完成页；← 可回看已重做题
    wrongPhase = 0;
    wrongPhaseWid = null;
    wrongPicked = {};
    const follow = picks.length
      ? '已把 ' + picks.length + ' 张知识点卡加入重点队列，切回「学习」时会排在最前，可在卡面「移出重点」撤销。'
      : (r === 2 ? '算错：思路对，下次限时把计算过程独立写完。'
        : (r <= 1 ? '不会或思路错：这道题会在本轮稍后再出现一次。' : '完整做对。'));
    toast(follow);
    saveDB();
    renderApp();
  }

  // 把一道真题/例题标记为错题（linked 为关联知识点 id）
  // v2.1.0：例题 = 只入错题本、只按错题卡自身调度复习；linkedMastery = 0 关闭「改关联知识点掌握度」的联动
  //（知识点标签仍保留展示与跳转，只是不再随例题评分变化）。
  function markAsWrong(ex, linkedId) {
    if (!ex || !ex.q) return;
    // 查重：已有相同题目的错题则跳转，不重复添加
    const existing = Object.keys(DB.wrongs || {}).find(function (wid) {
      return (DB.wrongs[wid].q || '').trim() === (ex.q || '').trim();
    });
    if (existing) {
      currentModule = 'wrong';
      currentView = 'wrongBrowse';
      wrongJumpId = existing;
      renderApp();
      toast('已在错题本中，已为你定位');
      return;
    }
    const id = 'wp_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const w = defaultWrongCard();
    w.kind = '错题';
    w.q = ex.q; w.a = ex.a; w.a2 = ex.a2 || ''; w.src = ex.src || '';
    if (linkedId) w.linked = [linkedId];
    w.linkedMastery = 0; // 例题来源：关联知识点不随本错题评分变化（只删联动，例题仍照常入错题本）
    initWrongAsLapsed(w); // 视为当天已忘记，次日进入重做队列
    DB.wrongs[id] = w;
    saveDB();
    toast('已加入错题本');
  }

  function deleteWrongCard(wid) {
    if (!confirm('确定删除这道错题吗？（不可恢复）')) return;
    delete DB.wrongs[wid];
    saveDB();
    // 从当前会话中摘除该题并保持进度对齐，而非整队重建（重建会把 frontier 归零、队列从头再来）
    const idx = wrongDeck.indexOf(wid);
    if (idx !== -1) {
      wrongDeck.splice(idx, 1);
      if (idx < wrongFrontier) wrongFrontier--;
      if (idx < wrongPos) wrongPos--;
      if (wrongPos > wrongFrontier) wrongPos = wrongFrontier;
    }
    renderApp();
    toast('已删除错题');
  }

  function renderWrongBrowse() {
    if (wrongEnsureBank()) {
      document.getElementById('app').appendChild(el('p', 'muted', '正在加载题库中的错题内容…'));
      return;
    }
    wrongBankIndex = null;
    const app = document.getElementById('app');
    const ids = Object.keys(DB.wrongs || {});
    const tb = el('div', 'learn-top');
    // 左上角：与重做视图同款（t28；热区同上，由 style.css 统一，不再内联）
    const add = el('button', 'btn small primary');
    add.appendChild(icon('plus'));
    add.appendChild(document.createTextNode(' 手动录入'));
    add.addEventListener('click', openWrongInput);
    tb.appendChild(add);
    tb.appendChild(el('span', 'muted', '共 ' + ids.length + ' 道'));
    app.appendChild(tb);

    if (!ids.length) {
      const wrap = el('div', 'center-card');
      wrap.appendChild(el('h2', null, '错题本'));
      wrap.appendChild(illus('empty-wrong'));
      wrap.appendChild(el('p', 'muted', '还没有错题。可在「知识卡·浏览」页的真题处标记，或点上方「手动录入」。'));
      app.appendChild(wrap);
      return;
    }

    const list = el('div', 'browse-list');
    ids.forEach(function (wid) {
      const w = DB.wrongs[wid];
      const m = wrongMastery(wid);
      const item = el('div', 'browse-item');
      item.setAttribute('data-wrong', wid);
      const head = el('button', 'browse-item-head');
      head.setAttribute('data-action', 'wtoggle');
      head.setAttribute('data-arg', wid);
      const left = el('div', 'browse-title');
      left.appendChild(el('span', 'badge', '错题'));
      left.appendChild(texEl('span', 'browse-name', w.q));
      const mark = el('span', 'browse-state');
      mark.textContent = m.label + ' ' + m.pct + '%';
      left.appendChild(mark);
      head.appendChild(left);
      item.appendChild(head);
      const bar = el('div', 'mastery-bar');
      const fill = el('div', 'mastery-fill');
      fill.style.width = m.pct + '%';
      bar.appendChild(fill);
      item.appendChild(bar);
      if (wrongExpanded[wid]) {
        const body = el('div', 'browse-body');
        const a = el('div', 'browse-a');
        a.appendChild(el('div', 'mini-label', '解析'));
        const ab = el('div');
        const liveB = wrongLiveView(w);
        renderTex(ab, liveB.a);
        a.appendChild(ab);
        if (liveB.options) {
          const ol = el('div', 'bank-options wrong-options');
          liveB.options.forEach(function (opt, i) {
            const letter = 'ABCD'[i];
            const row = el('div', 'bank-option' + (letter === liveB.letter ? ' is-answer' : ''));
            row.appendChild(el('span', 'bank-option-letter', '(' + letter + ')'));
            row.appendChild(texEl('span', 'bank-option-text', opt));
            ol.appendChild(row);
          });
          body.appendChild(ol);
        }
        body.appendChild(a);
        if (w.a2) {
          const a2b = el('div', 'browse-a');
          a2b.appendChild(el('div', 'mini-label', '巧解'));
          renderTex(a2b, w.a2);
          body.appendChild(a2b);
        }
        if (w.src || liveB.live) {
          const srcP = el('p', 'muted', '来源：' + (w.src || '题库原题'));
          if (liveB.live) {
            const op = el('button', 'wrong-src-open', '查看原题');
            op.type = 'button';
            op.setAttribute('data-action', 'wopen');
            op.setAttribute('data-arg', wid);
            srcP.appendChild(op);
          }
          body.appendChild(srcP);
        }
        // 记忆模块（与重做页同构：FSRS 状态 + 掌握度趋势），浏览展开即可查
        body.appendChild(wrongMemoryBox(wid));
        body.lastChild.classList.remove('hidden');
        if (w.linked && w.linked.length) {
          const rb = el('div', 'rel-box');
          rb.appendChild(el('div', 'mini-label', '关联知识点'));
          w.linked.forEach(function (id) {
            const f = DATA.find(function (x) { return x.id === id; });
            if (!f) return;
            const chip = texEl('button', 'chip rel-chip', f.title);
            chip.setAttribute('data-action', 'jump');
            chip.setAttribute('data-arg', id);
            rb.appendChild(chip);
          });
          body.appendChild(rb);
        }
        const del = el('button', 'btn small danger', '删除此题');
        del.addEventListener('click', function () { deleteWrongCard(wid); });
        body.appendChild(del);
        item.appendChild(body);
      }
      list.appendChild(item);
    });
    app.appendChild(list);

    if (wrongJumpId) {
      const target = list.querySelector('[data-wrong="' + wrongJumpId + '"]');
      if (target) {
        wrongExpanded[wrongJumpId] = true;
        const headBtn = target.querySelector('.browse-item-head');
        if (headBtn) {
          headBtn.classList.add('flash');
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      wrongJumpId = null;
    }
  }

  function renderWrongStats() {
    const app = document.getElementById('app');
    const wrap = el('div', 'principles-wrap');
    wrap.appendChild(el('h2', null, '错题统计'));

    const ids = Object.keys(DB.wrongs || {});
    if (!ids.length) {
      wrap.appendChild(el('p', 'muted', '还没有错题。'));
      app.appendChild(wrap);
      return;
    }
    const tb = el('div', 'learn-top');
    tb.appendChild(el('span', 'muted', '共 ' + ids.length + ' 道'));
    wrap.appendChild(tb);

    let due = 0, fresh = 0, review = 0, grad = 0, pctSum = 0, lapses = 0;
    ids.forEach(function (wid) {
      const w = DB.wrongs[wid];
      pctSum += wrongMastery(wid).pct;
      lapses += (w.lapses || 0);
      if (w.state === 'new') fresh++;
      else { review++; if (isWrongGraduated(w)) grad++; }
      if (w.state === 'review' && w.due <= Date.now()) due++;
    });
    const avg = Math.round(pctSum / ids.length);

    const ov = el('div', 'stat-overview');
    const kpi = function (label, val) { const c = el('div', 'stat-kpi'); c.appendChild(el('strong', null, String(val))); c.appendChild(el('span', 'muted', label)); ov.appendChild(c); };
    kpi('总错题', ids.length);
    kpi('待重做', due);
    kpi('已稳固', grad);
    kpi('平均掌握', avg + '%');
    kpi('累计遗忘', lapses);
    wrap.appendChild(ov);

    wrap.appendChild(el('h3', null, '状态分布'));
    const sd = el('div', 'stat-card');
    [['未做', fresh], ['复习中', review], ['已稳固', grad]].forEach(function (p) {
      const row = el('div', 'cat-bar-row');
      row.appendChild(el('span', 'cat-bar-name', p[0]));
      const bar = el('div', 'cat-bar');
      const fill = el('div', 'cat-bar-fill');
      fill.style.width = Math.round(p[1] / ids.length * 100) + '%';
      fill.style.background = p[0] === '已稳固' ? '#2A75C0' : '#B5D4F4';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'cat-bar-val', p[1] + ' 道'));
      sd.appendChild(row);
    });
    wrap.appendChild(sd);

    wrap.appendChild(el('h3', null, '掌握度分布'));
    const dist = {};
    ids.forEach(function (wid) { const l = wrongMastery(wid).label; dist[l] = (dist[l] || 0) + 1; });
    const dd = el('div', 'stat-card');
    ['未做', '薄弱', '巩固中', '较稳', '已稳固'].forEach(function (l) {
      if (dist[l] == null) return;
      const row = el('div', 'cat-bar-row');
      row.appendChild(el('span', 'cat-bar-name', l));
      const bar = el('div', 'cat-bar');
      const fill = el('div', 'cat-bar-fill');
      fill.style.width = Math.round(dist[l] / ids.length * 100) + '%';
      fill.style.background = masteryColor(dist[l] ? 70 : 10);
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'cat-bar-val', dist[l] + ' 道'));
      dd.appendChild(row);
    });
    wrap.appendChild(dd);

    // —— 自测统计（错题自测，记录来自 DB.log.quiz，见 docs/DATA_SCHEMA）——
    const recs = (DB.log && Array.isArray(DB.log.quiz) ? DB.log.quiz : []).filter(function (r) { return r && r.mode === 'wrong'; });
    const qs = quizLogStats(recs, 0);
    wrap.appendChild(el('h3', null, '自测统计'));
    const qb = el('div', 'stat-card');
    if (!qs.n) {
      qb.appendChild(el('p', 'muted', '还没有错题自测记录——点二级功能栏「自测」按范围抽题（配置数量 / 章节 / 难度 / 掌握度），做完给出成绩、章节表现、用时与预测差距。'));
    } else {
      qb.appendChild(el('p', null, '共 ' + qs.n + ' 次 · ' + qs.totalQ + ' 题 · 平均正确率 ' + qs.acc + '% · 平均每题 ' + Math.round(qs.msAvg / 1000) + ' 秒'));
      qb.appendChild(el('p', 'muted', '表现差提前入队 ' + qs.queued + ' 张（只把到期时间提前到现在，不改记忆历史）'));
      qs.list.slice(-5).reverse().forEach(function (r) {
        const row = el('div', 'cat-bar-row quiz-log-row');
        row.appendChild(el('span', 'cat-bar-name', fmtDate(new Date(r.t))));
        const bar = el('div', 'cat-bar');
        const fill = el('div', 'cat-bar-fill');
        fill.style.width = r.pct + '%';
        fill.style.background = masteryColor(r.pct);
        bar.appendChild(fill);
        row.appendChild(bar);
        row.appendChild(el('span', 'cat-bar-val', r.correct + '/' + r.total + ' · ' + r.pct + '%'));
        qb.appendChild(row);
      });
    }
    wrap.appendChild(qb);

    app.appendChild(wrap);
  }

  // —— 手动录入错题 ——
  let wrongInput = null; // { q, a, a2, src, linked: [] }

  function wrongField(label, input) {
    const box = el('div', 'wrong-field');
    box.appendChild(el('span', 'mini-label', label));
    box.appendChild(input);
    return box;
  }

  function openWrongInput() {
    wrongInput = { linked: [] };
    const modal = el('div', 'map-modal');
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.addEventListener('click', closeWrongInput);
    modal.appendChild(backdrop);

    const cardBox = el('div', 'map-modal-card wrong-input-card');
    cardBox.appendChild(el('h3', null, '手动录入错题'));

    const q = el('textarea', 'wrong-input');
    q.placeholder = '题目（必填）…';
    cardBox.appendChild(wrongField('题目', q));

    const a = el('textarea', 'wrong-input');
    a.placeholder = '解析（必填）…';
    cardBox.appendChild(wrongField('解析', a));

    const a2 = el('textarea', 'wrong-input');
    a2.placeholder = '巧解（可选）…';
    cardBox.appendChild(wrongField('巧解', a2));

    const src = el('input', 'wrong-input');
    src.type = 'text';
    src.placeholder = '来源（可选，如：2023 数三真题）…';
    cardBox.appendChild(wrongField('来源', src));

    const linkedBox = el('div', 'wrong-field');
    linkedBox.appendChild(el('span', 'mini-label', '关联知识点（可选）'));
    const search = el('input', 'search');
    search.type = 'search';
    search.placeholder = '搜索知识点名称…';
    const results = el('div', 'wrong-results');
    search.addEventListener('input', function () { renderWrongLinkedResults(search.value, results); });
    linkedBox.appendChild(search);
    linkedBox.appendChild(results);
    cardBox.appendChild(linkedBox);

    const btns = el('div', 'wrong-input-btns');
    const save = el('button', 'btn primary', '保存到错题本');
    save.addEventListener('click', function () { saveWrongInput(q.value, a.value, a2.value, src.value); });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', closeWrongInput);
    btns.appendChild(save);
    btns.appendChild(cancel);
    cardBox.appendChild(btns);

    wrongInput.q = q; wrongInput.a = a; wrongInput.a2 = a2; wrongInput.src = src; wrongInput.search = search;

    modal.appendChild(cardBox);
    document.body.appendChild(modal);
  }

  function renderWrongLinkedResults(query, container) {
    container.innerHTML = '';
    const q = query.trim().toLowerCase();
    if (!q) return;
    DATA.filter(function (f) {
      return (f.title + ' ' + f.front).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 12).forEach(function (f) {
      const on = wrongInput.linked.indexOf(f.id) !== -1;
      const chip = el('button', 'chip' + (on ? ' active' : ''), f.title);
      chip.addEventListener('click', function () {
        const idx = wrongInput.linked.indexOf(f.id);
        if (idx >= 0) wrongInput.linked.splice(idx, 1); else wrongInput.linked.push(f.id);
        chip.classList.toggle('active');
      });
      container.appendChild(chip);
    });
  }

  function saveWrongInput(q, a, a2, src) {
    if (!q.trim() || !a.trim()) { toast('题目与解析不能为空'); return; }
    const id = 'wp_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const w = defaultWrongCard();
    w.kind = '错题';
    w.q = q.trim(); w.a = a.trim(); w.a2 = a2.trim(); w.src = src.trim();
    w.linked = wrongInput.linked.slice();
    // 手动录入的知识卡错题：linkedMastery 保持 defaultWrongCard 的 1 —— 关联知识点联动行为与既往一致
    initWrongAsLapsed(w); // 视为当天已忘记，次日进入重做队列
    DB.wrongs[id] = w;
    saveDB();
    closeWrongInput();
    // 不重置重做会话：新错题按设计「次日重现」，动队列只会打断当前进度（frontier 归零、已展示未评分的题重现）
    renderApp();
    toast('已保存到错题本，明天进入重做队列');
  }

  function closeWrongInput() {
    const m = document.querySelector('.map-modal');
    if (m) m.remove();
    wrongInput = null;
  }

  // ===== BEGIN TESTABLE wrong linkage helpers =====
  // 单测（tests/wrong.test.mjs）直接调用：联动开关语义与例题/知识卡两类来源的区分在此封闭可验。
  export {
    initWrongAsLapsed, applyRatingToWrongCard, demoteLinked,
    wrongPhaseView, wrongCauseOf
  };
  // ===== END TESTABLE wrong linkage helpers =====
