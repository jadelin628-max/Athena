  function subjectList() { return window.SUBJECTS || {}; }
  // 跨科快照只能统计仍显示的卡；归档卡的学习记录仍保留在 DB.cards 供同步和恢复。
  function subjectActiveCardIds(sid, db) {
    const subj = subjectList()[sid];
    if (!subj || !Array.isArray(subj.DATA)) return null;
    const active = Object.create(null);
    const overrides = (db && db.cardOverrides) || {};
    subj.DATA.forEach(function (f) {
      if (f && f.id && !f.archived && !(overrides[f.id] && overrides[f.id].hidden)) active[f.id] = true;
    });
    Object.keys((db && db.custom) || {}).forEach(function (id) {
      const c = db.custom[id];
      if (c && c.id && typeof c.title === 'string' && typeof c.front === 'string' && typeof c.back === 'string') active[c.id] = true;
    });
    return active;
  }

  // 已归档/隐藏的静态卡仍有原始定义，应保留学习记录；真正不存在的孤儿才清除。
  function retainKnownCardRecords(db, sourceCards, activeCards) {
    if (!db || !db.cards || !Array.isArray(activeCards) || !activeCards.length) return;
    const known = Object.create(null), live = Object.create(null);
    (Array.isArray(sourceCards) ? sourceCards : []).forEach(function (f) { if (f && f.id) known[f.id] = true; });
    activeCards.forEach(function (f) { if (f && f.id) { known[f.id] = true; live[f.id] = true; } });
    Object.keys(db.cards).forEach(function (id) { if (!known[id]) delete db.cards[id]; });
    if (db.log && db.log.newIntro && Array.isArray(db.log.newIntro.ids)) {
      db.log.newIntro.ids = db.log.newIntro.ids.filter(function (id) { return live[id]; });
    }
  }
  // 卡片只有 { id, cat, title, front, back }（可选 ctype / archived），无结构分区。
  // 提问引擎对所有卡只有一条自由回忆路径，不存在「新流程 / 旧流程」分支。
  function componentsOf(id) {
    return DATA.find(function (x) { return x.id === id; }) || null;
  }
  // 学科图标（assets/subject_icon/，无对应图则回退 emoji）
  const SUBJECT_ICON_URLS = {
    math3: 'assets/subject_icon/icon-math.svg',
    econ: 'assets/subject_icon/icon-economics.svg',
    stats: 'assets/subject_icon/icon-statistics.svg',
    politics: 'assets/subject_icon/icon-politics.svg',
    en: 'assets/subject_icon/icon-en.svg',
    corp: 'assets/subject_icon/icon-corp.svg',
    inv: 'assets/subject_icon/icon-inv.svg',
    macro: 'assets/subject_icon/icon-macro.svg',
    interview: 'assets/subject_icon/icon-interview.svg',
    metrics: 'assets/subject_icon/icon-metrics.svg',
    dsa: 'assets/subject_icon/icon-dsa.svg',
    research: 'assets/subject_icon/icon-research.svg',
    games: 'assets/subject_icon/icon-games.svg',
    cognition: 'assets/subject_icon/icon-cognition.svg',
    music: 'assets/subject_icon/icon-music.svg',
    poem: 'assets/subject_icon/icon-poem.svg',
    py: 'assets/subject_icon/icon-py.svg',
    mon: 'assets/subject_icon/icon-mon.svg',
    fsa: 'assets/subject_icon/icon-fsa.svg',
    sishu: 'assets/subject_icon/icon-sishu.svg',
    acct: 'assets/subject_icon/icon-acct.svg',
    clang: 'assets/subject_icon/icon-clang.svg',
    cppl: 'assets/subject_icon/icon-cppl.svg',
    java: 'assets/subject_icon/icon-java.svg',
    js: 'assets/subject_icon/icon-js.svg',
    rust: 'assets/subject_icon/icon-rust.svg',
    ai: 'assets/subject_icon/icon-ai.svg',
    social: 'assets/subject_icon/icon-social.svg',
    jp: 'assets/subject_icon/icon-jp.svg',
    kr: 'assets/subject_icon/icon-kr.svg',
    fr: 'assets/subject_icon/icon-fr.svg',
    es: 'assets/subject_icon/icon-es.svg',
    wujing: 'assets/subject_icon/icon-wujing.svg',
    xingce: 'assets/subject_icon/icon-xingce.svg',
    shenlun: 'assets/subject_icon/icon-shenlun.svg'
  };
  function subjectIconUrl(id) { return SUBJECT_ICON_URLS[id] || null; }
  // 学科内容类型：formula（公式学科）/ qa（背诵类学科，如政治），驱动界面文案适配
  function subjKind() {
    const s = subjectList()[currentSubjectId];
    return (s && s.kind) || 'formula';
  }
  function setSubject(id) {
    const list = subjectList();
    const subj = list[id] || list[Object.keys(list)[0]] || null;
    if (!subj) return false;
    currentSubjectId = subj.id;
    CATS = subj.CATS;
    DATA = subj.DATA;
    BASE_SUBJ = subj;
    META = subj.META;
    EXAMPLES = subj.EXAMPLE || {};
    REL = subj.REL || {};
    PITFALL = subj.PITFALL || {};
    MNEM = subj.MNEM || {};
    try { localStorage.setItem(SUBJECT_KEY, subj.id); } catch (e) { warnStorageFailure(); }
    document.title = subj.name;
    renderSubjectDropdown();
    document.body.setAttribute('data-subject', subj.id);
    const url = subjectIconUrl(subj.id);
    document.body.style.setProperty('--subject-watermark', url ? 'url("' + url + '")' : 'none');
    return true;
  }
  function dbKey() { return currentSubjectId + '_formula_srs_v1'; }
  function sessionKey() { return currentSubjectId + '_formula_session_v2'; }


  // 把总体掌握度写进左上角学科选择器内的百分比徽标（每轮渲染随统计刷新）
  function updateBrand() {
    const pct = document.getElementById('subjectPct');
    if (!pct || !currentSubjectId || !DB || !DATA) return;
    pct.textContent = stats().avg + '%';
  }

  function updateNavBadge() {
    if (!DB || !DATA) return;
    const due = stats().due;
    document.querySelectorAll('.nav-btn[data-arg="learn"]').forEach(function (btn) {
      let badge = btn.querySelector('.nav-badge');
      if (due > 0) {
        if (!badge) { badge = el('span', 'nav-badge'); badge.textContent = String(due); btn.appendChild(badge); }
        else badge.textContent = String(due);
      } else if (badge) { badge.remove(); }
    });
    // 错题本红角标：当前科到期错题数
    const now = Date.now();
    let wrongDue = 0;
    Object.keys(DB.wrongs || {}).forEach(function (wid) {
      const w = DB.wrongs[wid];
      if (w.state === 'review' && w.due <= now) wrongDue++;
    });
    document.querySelectorAll('.nav-btn[data-arg="wrong"]').forEach(function (btn) {
      let badge = btn.querySelector('.nav-badge');
      if (wrongDue > 0) {
        if (!badge) { badge = el('span', 'nav-badge'); badge.textContent = String(wrongDue); btn.appendChild(badge); }
        else badge.textContent = String(wrongDue);
      } else if (badge) { badge.remove(); }
    });
  }

  // ---------------- KaTeX 加载（多 CDN 自动回退） ----------------
  const THEME_KEY = 'ms3_formula_theme';
  let DB = null;

  function defaultCard() { return { reps: 0, ivl: 0, due: 0, lapses: 0, state: 'new', grad: 0, step: 0, diff: 5, stab: 0, fsrsInit: 0, notes: '', hist: [], lastR: 0, ivlR: 0 }; }

  // 错题卡（独立于知识卡，复用 FSRS 调度状态 + 题目字段）
  // linkedMastery：关联知识点联动开关（1 开 / 0 关）。
  //   仅「手动录入 + 自行关联知识点」的知识卡错题开启；「例题标入错题」一律为 0——
  //   例题评分只影响错题卡自身，不再改动关联知识点卡的记忆状态（v2.1.0 依据用户决定下线该联动）。
  //   旧数据无此字段 → sanitizeWrongCard 补 1，保持历史行为不被静默改写。
  function defaultWrongCard() { return { reps: 0, ivl: 0, due: 0, lapses: 0, state: 'new', grad: 0, step: 0, diff: 5, stab: 0, fsrsInit: 0, kind: '错题', q: '', a: '', a2: '', src: '', linked: [], errType: '', lastSolveMs: 0, hist: [], lastR: 0, ivlR: 0, linkedMastery: 1, notes: '' }; }
  function sanitizeWrongCard(w) {
    const out = defaultWrongCard();
    if (w && typeof w === 'object') {
      ['reps', 'ivl', 'due', 'lapses', 'grad', 'step', 'diff', 'stab', 'lastSolveMs', 'lastR', 'ivlR'].forEach(function (k) { if (typeof w[k] === 'number') out[k] = w[k]; });
      if (w.fsrsInit) out.fsrsInit = 1;
      out.kind = '错题'; // 难题分类已废除（v1.16.0），存量「难题」统一迁移
      if (typeof w.q === 'string') out.q = w.q;
      if (typeof w.a === 'string') out.a = w.a;
      if (typeof w.a2 === 'string') out.a2 = w.a2;
      if (typeof w.src === 'string') out.src = w.src;
      if (Array.isArray(w.linked)) out.linked = w.linked.filter(function (x) { return typeof x === 'string'; });
      // 联动开关：仅显式 0（例题来源）关闭；缺失/非法（旧数据、NaN）一律补 1 —— 历史行为不被静默改写
      out.linkedMastery = (w.linkedMastery === 0) ? 0 : 1;
      if (typeof w.errType === 'string') out.errType = w.errType;
      if (typeof w.notes === 'string') out.notes = w.notes;
      if (typeof w.noteUpd === 'number' && isFinite(w.noteUpd)) out.noteUpd = w.noteUpd;
      if (Array.isArray(w.hist)) out.hist = w.hist.map(function (h) { return { t: h.t, m: h.m }; });
      if (w.state === 'new' || w.state === 'learning' || w.state === 'relearning' || w.state === 'review') out.state = w.state;
    }
    return out;
  }
  // ===== BEGIN TESTABLE wrong card helpers =====
  // 单测（tests/wrong.test.mjs）直接调用：联动开关在导入/同步净化后是否保真，在此封闭可验。
  export { defaultWrongCard, sanitizeWrongCard };
  // ===== END TESTABLE wrong card helpers =====

  // IndexedDB（作为更持久的数据备份；localStorage 仍为主存储）
  function idbOpen() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined') { reject(new Error('no idb')); return; }
      const req = indexedDB.open('ms3_formula_db', 1);
      req.onupgradeneeded = function (e) { const db = e.target.result; if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv'); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function idbGet(key) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction('kv', 'readonly');
        const r = tx.objectStore('kv').get(key);
        r.onsuccess = function () { resolve(r.result); db.close(); };
        r.onerror = function () { reject(r.error); db.close(); };
      });
    });
  }
  const idbPendingWrites = new Set();
  function idbSet(key, value) {
    const write = idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = function () { resolve(); db.close(); };
        tx.onerror = function () { reject(tx.error); db.close(); };
      });
    }).catch(function () {});
    idbPendingWrites.add(write);
    write.then(function () { idbPendingWrites.delete(write); });
    return write;
  }

  async function prepareStoreForBackup() {
    if (idbBackupTimer) { clearTimeout(idbBackupTimer); idbBackupTimer = null; }
    await Promise.all(Array.from(idbPendingWrites));
  }

  // ===== BEGIN TESTABLE pref scope helpers =====
  // 学习偏好作用域：可重叠项支持「本课 | 全局」二选一。
  // 全局值存 athena_global_prefs_v1（跨科共享）；本课值存各科 DB.settings。
  // 作用域标记存 DB.settings.prefScope（每科独立选择跟全局还是用本课值）。
  const GLOBAL_PREFS_KEY = 'athena_global_prefs_v1';
  // T190 第 6 条：界面 / 外观类设置一律走独立的全局外观键，不再参与「本课 | 全局」作用域。
  // cardBadges 从 PREF_OVERLAP_KEYS 移出；prefDefaults 里保留它只是为了迁移旧存档。
  const PREF_OVERLAP_KEYS = ['goalTitle', 'examDate', 'dailyNew', 'queueOrder', 'importanceThreshold', 'fdr', 'bareRecall', 'targetS', 'targetLinkExam'];

  // T189 第 3 条：卡面上方的数据标签由用户自由勾选。这里只定义「有哪些标签」与合法值，
  // 不掺进任何学习算法参数；显示与否不影响队列、评分与 FSRS。
  const CARD_BADGE_DEFS = [
    { key: 'cat', label: '章节', tip: '这张卡属于哪一章' },
    { key: 'queue', label: '重点队列', tip: '这张卡在重点队列里的位置' },
    { key: 'first', label: '今日新学', tip: '今天第一次进入复习规划' },
    { key: 'mastery', label: '掌握度', tip: '百分比与进度条' },
    { key: 'star', label: '星级', tip: '重点程度标记' },
    { key: 'sched', label: '复习间隔', tip: '间隔天数、遗忘次数、记忆强度' }
  ];
  const CARD_BADGE_KEYS = CARD_BADGE_DEFS.map(function (d) { return d.key; });
  const CARD_BADGE_DEFAULT = CARD_BADGE_KEYS.slice();
  const CARD_BADGE_MINIMAL = ['cat'];

  function sanitizeCardBadges(raw) {
    // 非数组＝没设过，回退「全部显示」；空数组是合法选择（一个标签都不显示）。
    if (!Array.isArray(raw)) return CARD_BADGE_DEFAULT.slice();
    const out = [];
    raw.forEach(function (k) {
      if (typeof k === 'string' && CARD_BADGE_KEYS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }

  // ===== T190 第 6 条：界面与外观（单一全局键，不分科目） =====
  const APPEARANCE_KEY = 'athena_appearance_v1';

  // 学习页 / 错题页顶部那条「今天已学习 x 张」等数据，也由用户逐项勾选。
  // 除原来的六项外，补充重点队列、掌握度、毕业、倒计时、错题等可选数据。
  const STATS_TAG_DEFS = [
    { key: 'todayReviewed', label: '今日已学张数', tip: '今天评过分的去重卡片数' },
    { key: 'todayNew', label: '今日新学', tip: '今天第一次进入复习规划的卡' },
    { key: 'todayMin', label: '今日前台时长', tip: '今天应用处于前台的累计分钟数' },
    { key: 'due', label: '待复习', tip: '已到期等待复习的卡' },
    { key: 'incompleteNew', label: '未学完新卡', tip: '已进入学习步进但还没毕业的卡' },
    { key: 'total', label: '卡片总计', tip: '当前科目的知识点总数' },
    { key: 'active', label: '重点队列', tip: '高优先级队列里还剩几张' },
    { key: 'avg', label: '平均掌握度', tip: '全科掌握度百分比' },
    { key: 'graduated', label: '已稳固', tip: '稳定度达到毕业目标的卡' },
    { key: 'freshNew', label: '未学新卡', tip: '仍是新卡状态、尚未学过的卡' },
    { key: 'goal', label: '距目标天数', tip: '设置目标日期后显示倒计时' },
    { key: 'lapses', label: '累计遗忘', tip: '全科累计遗忘次数' },
    { key: 'todayWrong', label: '今日错题重做', tip: '今天重做完的错题数' },
    { key: 'wrongDue', label: '到期错题', tip: '错题本里今天该重做的题' },
    { key: 'wrongAvg', label: '错题平均掌握', tip: '错题本平均掌握度' },
    { key: 'wrongTotal', label: '错题总计', tip: '错题本收录的题目总数' }
  ];
  const STATS_TAG_KEYS = STATS_TAG_DEFS.map(function (d) { return d.key; });
  const STATS_TAG_DEFAULT = [
    'todayReviewed', 'todayNew', 'todayMin', 'due', 'incompleteNew', 'total', 'active'
  ];
  const STATS_TAG_MINIMAL = ['todayReviewed', 'due'];

  function sanitizeStatsTags(raw) {
    if (!Array.isArray(raw)) return STATS_TAG_DEFAULT.slice();
    const out = [];
    raw.forEach(function (k) {
      if (typeof k === 'string' && STATS_TAG_KEYS.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }

  /** 外观偏好净化：只认两份白名单，非法值一律回退；空数组是合法选择。 */
  function appearanceSanitize(raw) {
    const r = (raw && typeof raw === 'object') ? raw : {};
    return {
      v: 1,
      cardBadges: sanitizeCardBadges(r.cardBadges),
      statsTags: sanitizeStatsTags(r.statsTags),
      theme: r.theme === 'dark' ? 'dark' : 'light',
      immersive: !!r.immersive,
      sidebarCollapsed: r.sidebarCollapsed === true
    };
  }

  function dailyNewLimit(value) {
    return Number.isFinite(value) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, Math.round(value))) : 10;
  }

  function prefDefaults() {
    return {
      goalTitle: GOAL_DEFAULT,
      examDate: '',
      dailyNew: 10,
      queueOrder: 'review', // 学习顺序：review = 先复习（历史行为）/ new = 先新学
      importanceThreshold: '4', // 重点队列阈值：'5' | '4' | '3' | '0'（0 = 停用重要度路径）
      fdr: 0.9,
      bareRecall: false,
      targetS: TARGET_S_DEFAULT,
      targetLinkExam: true,
      cardBadges: CARD_BADGE_DEFAULT.slice()
    };
  }

  // 作用域也随全局偏好共享一份：任一科目选「全局」，切换科目后仍是全局。
  function prefScopeSanitize(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    PREF_OVERLAP_KEYS.forEach(function (k) {
      if (raw[k] === 'global' || raw[k] === 'subject') out[k] = raw[k];
    });
    return out;
  }

  function prefSanitizeGlobal(raw) {
    const d = prefDefaults();
    const r = (raw && typeof raw === 'object') ? raw : {};
    return {
      goalTitle: (typeof r.goalTitle === 'string' && r.goalTitle.trim()) ? r.goalTitle.trim().slice(0, 10) : d.goalTitle,
      examDate: (typeof r.examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.examDate)) ? r.examDate : '',
      dailyNew: dailyNewLimit(r.dailyNew),
      queueOrder: r.queueOrder === 'new' ? 'new' : d.queueOrder,
      importanceThreshold: ['0', '3', '4', '5'].indexOf(r.importanceThreshold) >= 0 ? r.importanceThreshold : d.importanceThreshold,
      fdr: (typeof r.fdr === 'number' && r.fdr >= 0.8 && r.fdr <= 0.98) ? r.fdr : d.fdr,
      bareRecall: r.bareRecall == null ? d.bareRecall : !!r.bareRecall,
      targetS: (typeof r.targetS === 'number' && isFinite(r.targetS)) ? Math.max(7, Math.min(730, Math.round(r.targetS))) : d.targetS,
      targetLinkExam: r.targetLinkExam == null ? d.targetLinkExam : !!r.targetLinkExam,
      cardBadges: sanitizeCardBadges(r.cardBadges),
      scope: prefScopeSanitize(r.scope)
    };
  }

  // 作用域：global = 用全局值；subject/缺省 = 用本课值
  function prefResolveScope(scopeMap, key) {
    return (scopeMap && scopeMap[key] === 'global') ? 'global' : 'subject';
  }

  // 有效值：global 取全局；subject 取本课（本课缺失时回退全局再回退默认，便于新科继承）
  function prefResolveValue(key, subjectVal, globalVal, scopeMap) {
    const d = prefDefaults();
    const scope = prefResolveScope(scopeMap, key);
    const g = (globalVal == null) ? d[key] : globalVal;
    if (scope === 'global') return g;
    if (subjectVal == null) return g;
    return subjectVal;
  }
  // ===== END TESTABLE pref scope helpers =====

  // ===== BEGIN TESTABLE quiz persistence helpers =====
  // 自测数据的存储侧净化器：导入/加载两条路径共用（云同步合并见 sync.mjs 的 mergeDb）。
  // 常量前缀 STORED_ 是刻意的——store.mjs 与 quiz.mjs 会被 tools/build.mjs 拼进同一 IIFE
  // 作用域，quiz.mjs 已声明 QUIZ_* 系列，同名 const 会整包语法错误。
  const STORED_QUIZ_MAX_RECORDS = 200;   // 与 quiz.mjs 的 QUIZ_MAX_RECORDS 同口径：只留最新 200 条
  const STORED_QUIZ_MIN_COUNT = 1;       // 与 quiz.mjs 的 QUIZ_MIN_COUNT / QUIZ_MAX_COUNT 同口径
  const STORED_QUIZ_MAX_COUNT = 50;
  // 难度维度＝知识卡难度标签（★1–★5），与 quiz.mjs 的 QUIZ_DIFF_MIN / QUIZ_DIFF_MAX 同口径。
  // 旧档里的 FSRS 记忆难度 D（1–10）区间由 storedQuizRange 夹取迁移（[1,10]→[1,5]、[3,7]→[3,5]）。
  const STORED_QUIZ_DIFF_MIN = 1;
  const STORED_QUIZ_DIFF_MAX = 5;
  const STORED_QUIZ_MASTERY_MIN = 0;     // 与 quiz.mjs 的 QUIZ_MASTERY_MIN / QUIZ_MASTERY_MAX 同口径
  const STORED_QUIZ_MASTERY_MAX = 100;
  const STORED_QUIZ_MODES = ['cards', 'wrong'];   // 自测的两个来源（知识卡 / 错题）

  // 单条自测记录合法判定：普通对象且 t 为有限数（时间戳是去重键，缺它无法与云同步对齐）。
  // 其余字段一律不解释、原样保留——记录形状由 quiz.mjs 的 quizSaveRecord 定义（含 byCat/weak/queued
  // 等嵌套字段），存储层二次解释只会在未来加字段时静默丢数据。
  function storedQuizRecordValid(e) {
    return !!e && typeof e === 'object' && !Array.isArray(e) && typeof e.t === 'number' && isFinite(e.t);
  }

  // 记录数组净化：非法元素单独丢弃（不整块清空）、逐条深拷贝（导入后不与来源共享引用）、
  // 超上限只保留最新 200 条（与写入侧 splice(0, len - MAX) 同语义）。
  function storeQuizRecords(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    list.forEach(function (e) {
      if (!storedQuizRecordValid(e)) return;
      let copy = null;
      try { copy = JSON.parse(JSON.stringify(e)); } catch (err) { copy = null; }
      if (!copy || typeof copy !== 'object' || Array.isArray(copy)) return; // 不可序列化（循环引用等）→ 丢弃
      out.push(copy);
    });
    if (out.length > STORED_QUIZ_MAX_RECORDS) out.splice(0, out.length - STORED_QUIZ_MAX_RECORDS);
    return out;
  }

  // 与 quiz.mjs 的 quizClampNum 同口径（含「数字字符串也认」这条宽容度）——
  // 两侧净化器对同一份数据必须给出同一结果，否则「导入时被夹坏、读取时又变回来」的诡异差异会误导排查。
  function storedQuizClampNum(v, lo, hi, dflt) {
    const n = (typeof v === 'number') ? v : parseFloat(v);
    if (!isFinite(n)) return dflt;
    if (n < lo) return lo;
    if (n > hi) return hi;
    return n;
  }
  // 区间夹取 + 下限大于上限自动交换（与 quiz.mjs 的 quizSanitizeRange 同口径）
  function storedQuizRange(pair, lo, hi, dflt) {
    if (!Array.isArray(pair) || pair.length < 2) return dflt.slice();
    const a = storedQuizClampNum(pair[0], lo, hi, dflt[0]);
    const b = storedQuizClampNum(pair[1], lo, hi, dflt[1]);
    return a <= b ? [a, b] : [b, a];
  }
  // 单来源自测配置：缺省与非法一律回退默认，绝不抛错。
  // 章节键只做「非空字符串 + 去重」——分类白名单（CATS）是学科层知识，store 层学科无关；
  // 读取侧 quiz.mjs 的 quizSanitizeConfig 会用当前科真实分类再净化一次（本函数输出是它的不动点）。
  function storeQuizCfgOne(raw) {
    const r = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const out = {
      count: Math.round(storedQuizClampNum(r.count, STORED_QUIZ_MIN_COUNT, STORED_QUIZ_MAX_COUNT, 10)),
      cats: [],
      // 缺省 ★1–★5；旧档的 D 语义区间（如 [1,10] / [3,7]）在这里被夹取迁移到星标域
      diff: storedQuizRange(r.diff, STORED_QUIZ_DIFF_MIN, STORED_QUIZ_DIFF_MAX, [1, 5]),
      mastery: storedQuizRange(r.mastery, STORED_QUIZ_MASTERY_MIN, STORED_QUIZ_MASTERY_MAX, [0, 100])
    };
    if (Array.isArray(r.cats)) {
      const seen = {};
      r.cats.forEach(function (c) {
        if (typeof c !== 'string' || !c || seen[c]) return;
        seen[c] = true;
        out.cats.push(c);
      });
    }
    return out;
  }
  // 两来源配置容器：DB.settings.quizCfg = { cards: {...}, wrong: {...} }
  function storeQuizCfg(raw) {
    const r = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const out = {};
    STORED_QUIZ_MODES.forEach(function (m) { out[m] = storeQuizCfgOne(r[m]); });
    return out;
  }
  // ===== END TESTABLE quiz persistence helpers =====

  // 外观偏好只有一份全局值：切科目不变化、不写 DB、不进云同步载荷。
  // 旧存档没有这个键时，把此前按本课 / 全局作用域存的 cardBadges 迁移过来一次。
  function loadAppearance() {
    if (typeof window !== 'undefined' && window.__appearance) {
      return appearanceSanitize(window.__appearance);
    }
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(APPEARANCE_KEY)); } catch (e) {}
    if (!raw || typeof raw !== 'object') {
      let legacy = null;
      try { legacy = prefGet('cardBadges'); } catch (e) {}
      // T190 第 6 条：旧档没有外观键时，把旧主题键一并迁移过来，避免首次启动被强行打回浅色。
      let legacyTheme = null;
      try { legacyTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
      raw = { cardBadges: legacy, theme: legacyTheme === 'dark' ? 'dark' : 'light' };
    }
    const p = appearanceSanitize(raw);
    if (typeof window !== 'undefined') window.__appearance = p;
    return p;
  }

  function saveAppearance(patch) {
    const next = appearanceSanitize(Object.assign({}, loadAppearance(), patch || {}));
    if (typeof window !== 'undefined') window.__appearance = next;
    try { localStorage.setItem(APPEARANCE_KEY, JSON.stringify(next)); } catch (e) {}
    return next;
  }

  function loadGlobalPrefs() {
    if (typeof window !== 'undefined' && window.__globalPrefs) {
      return prefSanitizeGlobal(window.__globalPrefs);
    }
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(GLOBAL_PREFS_KEY)); } catch (e) {}
    const p = prefSanitizeGlobal(raw);
    if (typeof window !== 'undefined') window.__globalPrefs = p;
    return p;
  }

  function saveGlobalPrefs(patch) {
    const next = prefSanitizeGlobal(Object.assign({}, loadGlobalPrefs(), patch || {}));
    if (typeof window !== 'undefined') window.__globalPrefs = next;
    try { localStorage.setItem(GLOBAL_PREFS_KEY, JSON.stringify(next)); } catch (e) {}
    return next;
  }

  function prefScope(key) {
    // T233：作用域优先读全局共享表；没有记录时回退旧存档的本课 prefScope。
    const g = loadGlobalPrefs();
    const shared = g && g.scope;
    if (shared && (shared[key] === 'global' || shared[key] === 'subject')) return shared[key];
    return prefResolveScope(DB && DB.settings && DB.settings.prefScope, key);
  }

  function prefGet(key) {
    const g = loadGlobalPrefs();
    const s = DB && DB.settings ? DB.settings[key] : null;
    const scope = key === 'dailyNew' ? { dailyNew: prefScope(key) } : DB && DB.settings && DB.settings.prefScope;
    return prefResolveValue(key, s, g[key], scope);
  }

  // scope: 'global' | 'subject'；写入对应位置并更新本课作用域标记
  function prefSet(key, value, scope) {
    if (PREF_OVERLAP_KEYS.indexOf(key) < 0) return null;
    const sc = scope === 'global' ? 'global' : 'subject';
    if (!DB || !DB.settings) return null;
    if (!DB.settings.prefScope || typeof DB.settings.prefScope !== 'object') DB.settings.prefScope = {};
    DB.settings.prefScope[key] = sc;
    // 作用域本身全局共享：在任一科目切「全局」，其余科目看到的也是「全局」。
    const sharedScope = Object.assign({}, (loadGlobalPrefs().scope || {}));
    sharedScope[key] = sc;
    if (sc === 'global') {
      saveGlobalPrefs((function () { const o = {}; o[key] = value; o.scope = sharedScope; return o; })());
    } else {
      DB.settings[key] = value;
      saveGlobalPrefs({ scope: sharedScope });
    }
    return prefGet(key);
  }

  // T190 第 6 条：卡面标签与顶部数据条标签都只读「界面与外观」这一份全局值。
  // 学习页、错题页、设置页共用同一读取口径，不会出现「设置里勾了、界面没变」。
  function cardBadgesShown() { return loadAppearance().cardBadges; }
  function badgeOn(key) { return cardBadgesShown().indexOf(key) >= 0; }
  function statsTagsShown() { return loadAppearance().statsTags; }
  function statsTagOn(key) { return statsTagsShown().indexOf(key) >= 0; }

  function normalizeDB(raw) {
    DB = (raw && typeof raw === 'object') ? raw : { cards: {}, settings: {}, log: {} };
    // 防污染：行动/专注/组配置/行动设置键绝不进学习库（见 ARCHITECTURE 存储表；组/专注/设置键独立）
    ['habits', 'ifThen', 'woops', 'envAudit', 'habitGroups', 'groups', 'chains', 'precedents', 'focusState', 'act', 'focus', 'actSettings'].forEach(function (k) {
      if (DB[k] != null) delete DB[k];
    });
    // 整体 schema 版本号：为将来大迁移留钩子（旧数据无此字段，一律补为当前版本 1）
    if (DB.schemaVersion == null) DB.schemaVersion = 1;
    if (!DB.cards) DB.cards = {};
    if (!DB.settings) DB.settings = {};
    DB.settings.dailyNew = dailyNewLimit(DB.settings.dailyNew);
    // 学习队列顺序（v2.2.0 起）：review = 先复习（历史行为，老库默认落这里）/ new = 先新学。
    //   非白名单值一律回退默认，保证 browse.mjs 的队列编排只看到两种合法值。
    if (DB.settings.queueOrder !== 'new' && DB.settings.queueOrder !== 'review') DB.settings.queueOrder = 'review';
    // 旧版本用 targetH（半衰期天）作为固定毕业目标；迁移到 targetS（稳定度天）。
    //   旧 90 天半衰期 ≈ 90/K ≈ 1 天稳定度，语义已变：直接采用新默认值（不再沿用旧数值，避免误把「半衰期天」当「稳定度天」）。
    if (DB.settings.targetS == null) DB.settings.targetS = TARGET_S_DEFAULT;
    if (DB.settings.targetH != null) delete DB.settings.targetH;
    // 初学者模式已删除（T232）：旧存档里的 beginner 配置一并清掉，不再参与任何过滤。
    if (DB.settings.beginner != null) delete DB.settings.beginner;
    if (DB.settings.targetLinkExam == null) DB.settings.targetLinkExam = true;
    if (DB.settings.fdr == null) DB.settings.fdr = 0.9; // 期望保留率（FSRS 间隔目标，设置可调 0.80–0.98）
    if (DB.settings.goalTitle == null) DB.settings.goalTitle = GOAL_DEFAULT;
    if (DB.settings.bareRecall == null) DB.settings.bareRecall = false;
    if (!DB.settings.prefScope || typeof DB.settings.prefScope !== 'object') DB.settings.prefScope = {};
    // 自测范围配置（v2.1.0 起）：缺省/非法一律回退默认并夹取（不抛错），老库（无此键）加载后照常自测
    DB.settings.quizCfg = storeQuizCfg(DB.settings.quizCfg);
    if (!DB.log) DB.log = {};
    if (!DB.log.counts) DB.log.counts = {}; // 每日完成量分类计数（n 新学 / r 复习 / w 错题重做）
    if (!Array.isArray(DB.log.revlogs)) DB.log.revlogs = []; // 评分日志（FSRS 训练数据地基，v1.44.0 起）
    DB.log.quiz = storeQuizRecords(DB.log.quiz); // 自测记录（v2.1.0 起）：清非法元素 + 只留最新 200 条
    if (!DB.wrongs) DB.wrongs = {};
    if (!DB.custom) DB.custom = {};
    if (!DB.cardOverrides) DB.cardOverrides = {};
    if (!DB.customRel) DB.customRel = {};
    if (!DB.bankNotes || typeof DB.bankNotes !== 'object') DB.bankNotes = {};
    // 错题卡调度迁移（v1.16.0 重置为纯复习态）：学习/重学态 → 复习态；难题分类废除
    Object.keys(DB.wrongs).forEach(function (wid) {
      const w = DB.wrongs[wid];
      if (!w || typeof w !== 'object') return;
      if (w.kind === '难题') w.kind = '错题';
      if (w.state === 'learning' || w.state === 'relearning') w.state = 'review';
    });
    refreshData();
    DATA.forEach(function (f) {
      if (!DB.cards[f.id]) DB.cards[f.id] = defaultCard();
      const c = DB.cards[f.id];
      if (typeof c.notes !== 'string') c.notes = '';
      // 学习/重学步进只应是分钟级——due 被写远超 1 小时同样按「即刻到期」修复，
      // 杜绝「学习中」卡片因调度数据损坏而永久滞留队列之外。
      const badDue = !(typeof c.due === 'number' && isFinite(c.due));
      if (typeof c.lastR === 'number' && !isFinite(c.lastR)) delete c.lastR;
      if (typeof c.stab === 'number' && !isFinite(c.stab)) delete c.stab;
      if (typeof c.diff === 'number' && !isFinite(c.diff)) delete c.diff;
      if ((c.state === 'learning' || c.state === 'relearning')) {
        // 自测回炉可推至评分日结束后一分；这条合法排期不按损坏数据拉回今天。
        const quizEnd = new Date(c.lastR);
        quizEnd.setHours(23, 59, 59, 999);
        const quizDeferred = Number.isFinite(c.lastR) && c.due === quizEnd.getTime() + 60000;
        if (badDue || (c.due > Date.now() + 3600000 && !quizDeferred)) c.due = Date.now();
      } else if (c.state === 'review' && badDue) {
        c.due = Date.now();
      }
    });
    // 仅清除静态定义与自建卡都不存在的孤儿；隐藏/归档卡记录必须保留以便同步或恢复。
    retainKnownCardRecords(DB, BASE_SUBJ && BASE_SUBJ.DATA, DATA);
    saveDB(true); // 加载时的规范化回写不是数据修改：保留原 updatedAt，否则「最后打开时间」会冒充数据版本、破坏云同步的新旧判断
    dbSubjectId = currentSubjectId; // 这一份 DB 属于哪个学科：切科未加载完时 UI 不能先渲染
  }
  // 切科时 DATA 先换、DB 还在异步加载（新科首次打开走 IndexedDB）——
  // 这一帧渲染会拿不到卡片记录（isDue 读 undefined.state），跳过等加载回调再渲染。
  function dbReadyForCurrent() { return !!DB && dbSubjectId === currentSubjectId; }
  let dbLoadRevision = 0;
  function loadDBAsync() {
    const revision = ++dbLoadRevision;
    const subjectAtStart = currentSubjectId;
    const key = dbKey();
    return new Promise(function (resolve) {
      const finish = function (value) {
        // 异步读取结束前可能已经再次切科，过期结果不能写进当前学科。
        if (currentSubjectId !== subjectAtStart || revision !== dbLoadRevision) { resolve(false); return; }
        normalizeDB((value && typeof value === 'object') ? value : null);
        resolve(true);
      };
      let local = null;
      try { local = JSON.parse(localStorage.getItem(key)); } catch (e) {}
      if (local && typeof local === 'object') { finish(local); return; }
      idbGet(key).then(finish).catch(function () { finish(null); });
    });
  }
  // 把静态卡片 + 用户覆盖 + 用户自建卡片合成当前 DATA / META / EXAMPLE
  function refreshData() {
    const subj = BASE_SUBJ;
    if (!subj) return;
    const ov = (DB && DB.cardOverrides) || {};

    // DATA：静态卡应用覆盖（含隐藏）→ 追加自建卡；archived 卡（重构归档）整体不参与展示与调度
    DATA = subj.DATA
      .filter(function (f) { return !f.archived && !(ov[f.id] && ov[f.id].hidden); })
      .map(function (f) {
        const o = ov[f.id] || {};
        // Object.assign 透传整张卡；用户覆盖只改 title / front / back / cat 这几个字段。
        const c = Object.assign({}, f);
        if (o.cat != null) c.cat = o.cat;
        if (o.title != null) c.title = o.title;
        if (o.front != null) c.front = o.front;
        if (o.back != null) c.back = o.back;
        return c;
      });
    if (DB && DB.custom) {
      Object.keys(DB.custom).forEach(function (id) {
        const c = DB.custom[id];
        if (c && c.id && typeof c.title === 'string' && typeof c.front === 'string' && typeof c.back === 'string') {
          const n = Object.assign({}, c);
          if (!n.cat) n.cat = '?';
          DATA.push(n);
        }
      });
    }

    // META：star 覆盖。T190 第 1 条：「常考题型」作为卡片字段已删除，
    // META[1] 仅保留给历史数据兼容，界面不再展示、也不再接受编辑覆盖。
    META = {};
    Object.keys(subj.META || {}).forEach(function (id) {
      const base = subj.META[id] || [3, '综合计算与应用'];
      const o = ov[id] || {};
      META[id] = [(o.star != null) ? o.star : base[0], base[1]];
    });

    // EXAMPLE：例题整段覆盖
    EXAMPLES = {};
    Object.keys(subj.EXAMPLE || {}).forEach(function (id) {
      EXAMPLES[id] = (ov[id] && Array.isArray(ov[id].examples)) ? ov[id].examples : subj.EXAMPLE[id];
    });

    // REL：静态 REL + 自建卡 REL
    REL = Object.assign({}, subj.REL || {});
    if (DB && DB.customRel) {
      Object.keys(DB.customRel).forEach(function (id) {
        if (DB.customRel[id] && DB.customRel[id].length) REL[id] = DB.customRel[id];
      });
    }
  }

  function sanitizeCustomCard(c) {
    if (!c || typeof c !== 'object' || typeof c.id !== 'string' || !c.id) return null;
    return {
      id: c.id,
      cat: (typeof c.cat === 'string') ? c.cat : '?',
      title: (typeof c.title === 'string') ? c.title : '',
      front: (typeof c.front === 'string') ? c.front : '',
      back: (typeof c.back === 'string') ? c.back : ''
    };
  }

  // 手动录入知识点（自建卡）：写入 DB.custom + DB.cards，立即合成进 DATA
  function saveCustomCard(title, front, back, cat, relList) {
    const t = (title || '').trim(), f = (front || '').trim(), b = (back || '').trim();
    if (!t || !f || !b) { toast('标题、提示与答案不能为空'); return false; }
    const id = 'cu_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const cardObj = { id: id, cat: cat || Object.keys(CATS)[0], title: t, front: f, back: b };
    DB.custom[id] = cardObj;
    DB.cards[id] = defaultCard();
    if (relList && relList.length) DB.customRel[id] = relList;
    refreshData();
    saveDB();
    renderApp();
    toast('已录入知识点');
    return true;
  }

  function sanitizeCardOverride(o) {
    if (!o || typeof o !== 'object') return null;
    const out = {};
    if (typeof o.title === 'string') out.title = o.title;
    if (typeof o.front === 'string') out.front = o.front;
    if (typeof o.back === 'string') out.back = o.back;
    if (typeof o.cat === 'string') out.cat = o.cat;
    if (typeof o.star === 'number') out.star = o.star;
    // examType（常考题型）已删除：旧的覆盖数据在此静默忽略，不回写、不展示。
    if (Array.isArray(o.examples)) out.examples = o.examples.filter(function (e) { return e && typeof e.q === 'string'; });
    if (o.hidden === true) out.hidden = true;
    return (Object.keys(out).length ? out : null);
  }

  // 保存对某张内置卡的覆盖（编辑题目/答案/标签/例题/隐藏）
  function saveCardOverride(id, o) {
    const ov = {};
    if (o.title != null) ov.title = String(o.title).trim();
    if (o.front != null) ov.front = String(o.front).trim();
    if (o.back != null) ov.back = String(o.back).trim();
    if (o.cat != null) ov.cat = o.cat;
    if (o.star != null) ov.star = o.star;
    if (Array.isArray(o.examples) && o.examples.length) ov.examples = o.examples;
    if (o.hidden) ov.hidden = true;
    if (Object.keys(ov).length === 0) delete DB.cardOverrides[id];
    else DB.cardOverrides[id] = ov;
    refreshData();
    saveDB();
    renderApp();
    toast('已保存修改');
  }

  // 存储写失败告警（每次会话只提示一次）：配额满/隐私模式下丢的是学习进度，绝不能静默
  let storageWarned = false;
  function warnStorageFailure() {
    if (storageWarned) return;
    storageWarned = true;
    try { console.error('Athena: localStorage 写入失败（存储空间可能已满或处于隐私模式），学习进度无法保存！'); } catch (e) {}
    try { toast('学习进度写入失败（存储空间可能已满）——请立即到「设置」导出备份，避免进度丢失！'); } catch (e) {}
  }

  // 合并写：短时间窗口内的多次 saveDB 只落一次盘，且把序列化挪出评分点击的绘制路径。
  let saveDirty = false;
  let saveFlushScheduled = false;
  let saveKeepTimestamp = false; // 本次落盘是否保留原 updatedAt（加载时的规范化回写不算数据修改）
  let idbBackupTimer = null;
  let syncCaptureBaseline = null;
  function flushSave() {
    if (typeof deviceBackupWriting !== 'undefined' && deviceBackupWriting) return;
    if (!DB || !saveDirty) return; // 无待写内容：不落盘、不刷新时间戳（纯刷新页面不应冒充数据修改）
    saveDirty = false;
    saveFlushScheduled = false;
    const normalizeOnly = saveKeepTimestamp;
    if (!normalizeOnly) DB.updatedAt = Math.max(Date.now(), (Number(DB.updatedAt) || 0) + 1); // 同步时间戳（云同步「新者胜」的依据），只在真实修改时前进
    saveKeepTimestamp = false;
    let toWrite = DB;
    if (!normalizeOnly && typeof syncCaptureChanges === 'function') {
      let previous = syncCaptureBaseline;
      if (!previous) { try { previous = JSON.parse(localStorage.getItem(dbKey())); } catch (e) {} }
      try {
        // 先在副本上计算增量。若存储失败，内存中的同步元数据不前进，重试不会重复累计。
        const log = Object.assign({}, DB.log || {});
        if (log.syncCounterV1) log.syncCounterV1 = JSON.parse(JSON.stringify(log.syncCounterV1));
        toWrite = Object.assign({}, DB, { log: log });
        syncCaptureChanges(toWrite, previous);
      } catch (e) {
        toWrite = DB;
        console.warn('同步元数据记录失败，学习数据仍会保存', e);
      }
    }
    let json = null;
    try { json = JSON.stringify(toWrite); } catch (e) { saveDirty = true; warnStorageFailure(); return; }
    try {
      localStorage.setItem(dbKey(), json);
      if (toWrite !== DB) {
        if (toWrite.log && toWrite.log.syncCounterV1) DB.log.syncCounterV1 = toWrite.log.syncCounterV1;
        if (toWrite.syncRecordsV1) DB.syncRecordsV1 = toWrite.syncRecordsV1;
      }
      syncCaptureBaseline = null;
      if (typeof scheduleSyncPush === 'function') scheduleSyncPush(); // 脏学科防抖推送（sync.mjs）
    } catch (e) {
      saveDirty = true;
      warnStorageFailure();
    }
    // IndexedDB 作为低频备份：防抖 2s，避免每次评分都全量写 IDB（idbSet 内部已吞异常，备份尽力而为）
    if (idbBackupTimer) clearTimeout(idbBackupTimer);
    idbBackupTimer = setTimeout(function () {
      idbBackupTimer = null;
      idbSet(dbKey(), DB);
    }, 2000);
  }
  // keepTimestamp=true：加载时的规范化回写，保留原 updatedAt（不算数据修改）
  function saveDB(keepTimestamp) {
    if (typeof deviceBackupWriting !== 'undefined' && deviceBackupWriting) return;
    // 同一批写入中只要有真实修改，就不能被后续规范化回写覆盖为“无需更新时间”。
    saveKeepTimestamp = saveDirty ? (saveKeepTimestamp && !!keepTimestamp) : !!keepTimestamp;
    saveDirty = true;
    if (saveFlushScheduled) return;
    saveFlushScheduled = true;
    // 延迟 100ms：让评分后的界面先绘制，再串行化落盘（大库时评分点击不再卡顿）；
    // 同窗口内的多次 saveDB 合并为一次写。切后台/关页由 pagehide/visibilitychange 兜底 flush。
    setTimeout(function () { if (saveDirty) flushSave(); }, 100);
  }

  function sanitizeCard(c) {
    const out = defaultCard();
    if (c && typeof c === 'object') {
      // 数值字段一律要求有限数：typeof NaN === 'number'，不设 isFinite 检查会把 NaN 放进调度数据
      // （JSON.stringify 会把 NaN 变 null，再经导入/同步回流即产生「学习中但 due 无效」的滞留卡）
      const num = function (v) { return (typeof v === 'number' && isFinite(v)) ? v : null; };
      let v;
      if ((v = num(c.reps)) != null) out.reps = v;
      if ((v = num(c.ivl)) != null) out.ivl = v;
      if ((v = num(c.due)) != null) out.due = v;
      if ((v = num(c.lapses)) != null) out.lapses = v;
      if ((v = num(c.grad)) != null) out.grad = v;
      if ((v = num(c.step)) != null) out.step = v;
      if ((v = num(c.diff)) != null) out.diff = v;
      if ((v = num(c.stab)) != null) out.stab = v;
      if (c.fsrsInit) out.fsrsInit = 1;
      if (Array.isArray(c.hist)) out.hist = c.hist.map(function (h) { return { t: num(h.t) || 0, m: num(h.m) || 0, ivl: num(h.ivl) || 0 }; });
      if ((v = num(c.lastR)) != null) out.lastR = v;
      if ((v = num(c.stateUpdatedAt)) != null) out.stateUpdatedAt = v;
      if ((v = num(c.noteUpd)) != null) out.noteUpd = v;
      if (typeof c.firstLearn === 'string') out.firstLearn = c.firstLearn;
      if ((v = num(c.ivlR)) != null) out.ivlR = v;
      if (c.state === 'new' || c.state === 'learning' || c.state === 'relearning' || c.state === 'review') out.state = c.state;
      if (typeof c.notes === 'string') out.notes = c.notes;
    }
    return out;
  }
  function importDB(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new Error('不是有效的 JSON 文件'); }
    let payload = data;
    let target = currentSubjectId;
    if (data && data.format === 'formula-memory' && data.db) {
      payload = data.db;
      target = data.subject || currentSubjectId;
    }
    if (!payload || typeof payload !== 'object' || !payload.cards || typeof payload.cards !== 'object') {
      throw new Error('文件格式不正确（缺少 cards 数据）');
    }
    if (target !== currentSubjectId) {
      if (!setSubject(target)) throw new Error('备份中的学科不受支持');
      resetSessionState(); // 统一会话重置（含错题队列/导图/浏览过滤，避免上一学科状态残留）
    }
    const fresh = { schemaVersion: 1, cards: {}, settings: {}, log: {}, wrongs: {}, custom: {}, cardOverrides: {}, customRel: {}, bankNotes: {} };
    DATA.forEach(function (f) { fresh.cards[f.id] = sanitizeCard(payload.cards[f.id]); });
    if (payload.settings && typeof payload.settings.dailyNew === 'number') {
      fresh.settings.dailyNew = dailyNewLimit(payload.settings.dailyNew);
    }
    if (payload.settings && typeof payload.settings.targetS === 'number') {
      fresh.settings.targetS = Math.max(7, Math.min(730, Math.round(payload.settings.targetS)));
    }
    if (payload.settings && typeof payload.settings.fdr === 'number') {
      fresh.settings.fdr = Math.max(0.8, Math.min(0.98, payload.settings.fdr));
    }
    if (payload.settings && typeof payload.settings.targetLinkExam === 'boolean') {
      fresh.settings.targetLinkExam = payload.settings.targetLinkExam;
    }
    if (payload.settings && typeof payload.settings.goalTitle === 'string') {
      fresh.settings.goalTitle = payload.settings.goalTitle.trim() || GOAL_DEFAULT;
    }
    if (payload.settings && typeof payload.settings.examDate === 'string') {
      fresh.settings.examDate = payload.settings.examDate;
    }
    if (payload.settings && typeof payload.settings.bareRecall === 'boolean') {
      fresh.settings.bareRecall = payload.settings.bareRecall;
    }
    // 自测范围配置（v2.1.0 起）：此前整块丢弃，表现为「导出→导入后自测范围回到默认」
    fresh.settings.quizCfg = storeQuizCfg(payload.settings && payload.settings.quizCfg);
    if (payload.log && payload.log.checkins && typeof payload.log.checkins === 'object') {
      fresh.log.checkins = {};
      Object.keys(payload.log.checkins).forEach(function (k) { fresh.log.checkins[k] = true; });
    }
    if (payload.log && typeof payload.log === 'object') {
      ['daily', 'mastery', 'detail', 'counts'].forEach(function (k) {
        if (payload.log[k] && typeof payload.log[k] === 'object') {
          fresh.log[k] = {};
          Object.keys(payload.log[k]).forEach(function (dk) {
            const v = payload.log[k][dk];
            if (k === 'detail' || k === 'counts') {
              fresh.log[k][dk] = (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : {};
            } else if (typeof v === 'number') {
              fresh.log[k][dk] = v;
            }
          });
        }
      });
      // 评分日志：全量数组拷贝（条目净化：数值字段须有限、cid/k 须字符串）
      if (Array.isArray(payload.log.revlogs)) {
        fresh.log.revlogs = payload.log.revlogs.filter(function (e) {
          return e && typeof e === 'object' && typeof e.cid === 'string' && e.cid &&
            typeof e.t === 'number' && isFinite(e.t) &&
            typeof e.r === 'number' && e.r >= 1 && e.r <= 4;
        }).map(function (e) {
          return { t: e.t, cid: e.cid, r: e.r, st: (typeof e.st === 'number') ? e.st : 2, ivl: (typeof e.ivl === 'number' && isFinite(e.ivl)) ? e.ivl : 0, k: (e.k === 'w') ? 'w' : 'k' };
        });
      }
      // 保留撤销标记，避免导入或合并旧设备记录时复活已撤销评分。
      if (payload.log.revlogUndos && typeof payload.log.revlogUndos === 'object' && !Array.isArray(payload.log.revlogUndos)) {
        fresh.log.revlogUndos = {};
        Object.keys(payload.log.revlogUndos).forEach(function (key) {
          const at = payload.log.revlogUndos[key];
          if (typeof at === 'number' && isFinite(at) && at > 0) fresh.log.revlogUndos[key] = at;
        });
      }
      // 学习时长（此前导入会丢失 studyTime——顺手补上）
      if (payload.log.studyTime && typeof payload.log.studyTime === 'object') {
        fresh.log.studyTime = {};
        Object.keys(payload.log.studyTime).forEach(function (dk) {
          if (typeof payload.log.studyTime[dk] === 'number' && isFinite(payload.log.studyTime[dk])) fresh.log.studyTime[dk] = payload.log.studyTime[dk];
        });
      }
      // 自测记录（v2.1.0 起）：合法记录逐字段保留（含 byCat/weak/queued/diff/mastery 等嵌套字段），
      // 非法元素单独丢弃、只留最新 200 条（此前整块不在白名单里 → 导出→导入静默丢自测历史）
      fresh.log.quiz = storeQuizRecords(payload.log.quiz);
      if (payload.log.syncCounterV1 && typeof payload.log.syncCounterV1 === 'object' && !Array.isArray(payload.log.syncCounterV1)) {
        fresh.log.syncCounterV1 = JSON.parse(JSON.stringify(payload.log.syncCounterV1));
      }
    }
    if (payload.wrongs && typeof payload.wrongs === 'object') {
      Object.keys(payload.wrongs).forEach(function (wid) {
        if (payload.wrongs[wid] && typeof payload.wrongs[wid] === 'object') {
          fresh.wrongs[wid] = sanitizeWrongCard(payload.wrongs[wid]);
        }
      });
    }
    if (payload.custom && typeof payload.custom === 'object') {
      Object.keys(payload.custom).forEach(function (id) {
        const c = sanitizeCustomCard(payload.custom[id]);
        if (c) fresh.custom[id] = c;
      });
    }
    if (payload.cardOverrides && typeof payload.cardOverrides === 'object') {
      Object.keys(payload.cardOverrides).forEach(function (id) {
        const o = sanitizeCardOverride(payload.cardOverrides[id]);
        if (o) fresh.cardOverrides[id] = o;
      });
    }
    if (payload.bankNotes && typeof payload.bankNotes === 'object') {
      Object.keys(payload.bankNotes).forEach(function (id) {
        if (typeof payload.bankNotes[id] === 'string') fresh.bankNotes[id] = payload.bankNotes[id];
      });
    }
    if (payload.customRel && typeof payload.customRel === 'object') {
      Object.keys(payload.customRel).forEach(function (id) {
        const arr = payload.customRel[id];
        if (Array.isArray(arr)) {
          fresh.customRel[id] = arr.filter(function (e) { return e && typeof e.to === 'string' && typeof e.tag === 'string'; });
        }
      });
    }
    if (payload.syncRecordsV1 && typeof payload.syncRecordsV1 === 'object' && !Array.isArray(payload.syncRecordsV1)) {
      fresh.syncRecordsV1 = JSON.parse(JSON.stringify(payload.syncRecordsV1));
    }
    DB = fresh;
    // 导入本身是已有快照而非本机新产生的学习事件；导入后的新增修改仍正常捕获。
    syncCaptureBaseline = JSON.parse(JSON.stringify(fresh));
    refreshData();
    saveDB();
  }

  // 导出全部科目：把每个学科的 DB 序列化到单个对象（多平台互通备份）
  function exportAllSubjects() {
    const out = {};
    Object.keys(subjectList()).forEach(function (sid) {
      const key = sid + '_formula_srs_v1';
      let db = null;
      try { db = JSON.parse(localStorage.getItem(key)); } catch (e) {}
      out[sid] = (db && typeof db === 'object') ? db : { cards: {}, settings: {}, log: {} };
    });
    return out;
  }
  // 导入全部科目：把 { sid: db } 写入各科 localStorage + IndexedDB；返回成功写入的科目数。
  // 写入失败的学科不计入成功数（调用方以此判断是否提示），并触发存储告警。
  function importAllSubjects(data) {
    const subs = data && data.subjects;
    if (!subs || typeof subs !== 'object') throw new Error('文件格式不正确（缺少 subjects 数据）');
    const list = subjectList();
    let count = 0;
    let failed = false;
    Object.keys(subs).forEach(function (sid) {
      if (!list[sid]) return; // 跳过本应用不认识的学科
      const db = subs[sid];
      if (!db || typeof db !== 'object' || typeof db.cards !== 'object') return;
      const key = sid + '_formula_srs_v1';
      let ok = true;
      try { localStorage.setItem(key, JSON.stringify(db)); } catch (e) { ok = false; }
      if (!ok) { failed = true; return; }
      idbSet(key, db);
      count++;
    });
    if (failed) warnStorageFailure();
    return count;
  }
