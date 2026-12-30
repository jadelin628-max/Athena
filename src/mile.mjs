  // ---------------- 里程碑（T37 · ACT §12 / ACT §12） ----------------
  // 里程碑包含条件、解锁时间、趣味说明与入口，不使用积分或连击惩罚。
  // 数据键 athena_mile_v1（MilestoneHit），与学习库隔离；Def 为代码常量（含纯函数谓词）。
  // 观察者模式：只读 habit/focus/学习公开状态，不改其规则本体。
  // 解锁使用可核对的组合条件，说明不把应用指标当成科学结论。

  const MILE_KEY = 'athena_mile_v1';
  const MILE_KINDS = ['habit', 'focus', 'learn'];

  // ---------------- 纯日期工具（测试可独立调用） ----------------
  function mileYmd(ts) {
    const d = (ts instanceof Date) ? ts : new Date(Number(ts) || 0);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function mileAddDays(ymd, n) {
    const s = String(ymd || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
    const p = s.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + (Number(n) || 0)));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }

  function mileDayDiff(a, b) {
    const sa = String(a || ''), sb = String(b || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sa) || !/^\d{4}-\d{2}-\d{2}$/.test(sb)) return NaN;
    const pa = sa.split('-').map(Number), pb = sb.split('-').map(Number);
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }

  // 连续日数：从 endYmd 往前数（endYmd 当天不在集合则从昨天起算，与主页连击口径一致）
  function mileConsecutiveStreak(dateSet, endYmd) {
    const set = {};
    if (Array.isArray(dateSet)) dateSet.forEach(function (d) { if (d) set[String(d)] = 1; });
    else if (dateSet && typeof dateSet === 'object') {
      Object.keys(dateSet).forEach(function (k) { if (dateSet[k]) set[k] = 1; });
    }
    let cur = String(endYmd || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cur)) return 0;
    if (!set[cur]) {
      cur = mileAddDays(cur, -1);
      if (!set[cur]) return 0;
    }
    let n = 0;
    while (set[cur]) { n++; cur = mileAddDays(cur, -1); }
    return n;
  }

  // ---------------- 规则谓词（纯函数，读 snapshot） ----------------
  // snapshot 口径（由 mileCollectSnapshot 从公开状态汇总，测试可手造）：
  // {
  //   habit: { maxInternalize, fullInternalize, midInternalize, settleStreak, groupStableDays,
  //            treeCount, libraryCount, maxLevel, maxDoneCount, totalDone, tagCount, oldestTreeDays },
  //   focus: { mainWorkCount, successionCount, maxDailyMinutes, totalUnits, totalMinutes,
  //            precedents, scoutPromoted, perfectUnits, typeCount, focusStreak },
  //   learn: { anyCleared, reviewStreak, totalReviews, subjectsStarted, subjectsCleared,
  //            maxDailyReviews, maxDailyStudyMin, allClearToday }
  // }
  function mileSnap(s, kind) { return (s && s[kind]) || {}; }
  function mileNum(s, kind, key) { return Number(mileSnap(s, kind)[key]) || 0; }
  function mileFlag(s, kind, key) { return !!mileSnap(s, kind)[key]; }
  function mileAtLeast(s, kind, key, n) { return mileNum(s, kind, key) >= n; }

  // 原首批 9 条（保留 id，兼容已落盘 Hit）
  function mileRuleHabitFull(s) {
    return mileAtLeast(s, 'habit', 'maxInternalize', 100) || mileNum(s, 'habit', 'fullInternalize') > 0;
  }
  function mileRuleHabitSettle7(s) { return mileAtLeast(s, 'habit', 'settleStreak', 7); }
  function mileRuleHabitGroup14(s) { return mileAtLeast(s, 'habit', 'groupStableDays', 14); }
  function mileRuleFocusMain10(s) { return mileAtLeast(s, 'focus', 'mainWorkCount', 10); }
  function mileRuleFocusMain50(s) { return mileAtLeast(s, 'focus', 'mainWorkCount', 50); }
  function mileRuleFocusSuccession(s) { return mileAtLeast(s, 'focus', 'successionCount', 1); }
  function mileRuleFocusDay120(s) { return mileAtLeast(s, 'focus', 'maxDailyMinutes', 120); }
  function mileRuleLearnClear(s) { return mileFlag(s, 'learn', 'anyCleared'); }
  function mileRuleLearnStreak7(s) { return mileAtLeast(s, 'learn', 'reviewStreak', 7); }

  // ---------------- Def 表（代码常量；rule 为纯函数谓词） ----------------
  // 解锁文案包含条件、时间、趣味说明与深链（go → 习惯/专注/学习）。
  // hint 描述可核对的条件。
  const MILESTONE_DEFS = [
    { id: 'mile_v3_garden', title: '种田流，启动', kind: 'habit',
      rule: function (s) { return mileAtLeast(s, 'habit', 'treeCount', 2) && mileAtLeast(s, 'habit', 'totalDone', 12); },
      hint: '习惯树有 2 个节点，累计完成 12 次', meaning: '两棵苗都在营业，浇水壶终于有了排班。', go: 'actHabit' },
    { id: 'mile_v3_habit_return', title: '存档读取成功', kind: 'habit',
      rule: function (s) { return mileAtLeast(s, 'habit', 'maxDoneCount', 10) && mileAtLeast(s, 'habit', 'oldestTreeDays', 14); },
      hint: '某节点完成 10 次，树中有节点已存在 14 天', meaning: '不是每天都要见面，能再次回来就很好。', go: 'actHabit' },
    { id: 'mile_v3_garden_routes', title: '多线程浇水', kind: 'habit',
      rule: function (s) { return mileAtLeast(s, 'habit', 'tagCount', 2) && mileAtLeast(s, 'habit', 'totalDone', 20); },
      hint: '树中覆盖 2 个分组或标签，累计完成 20 次', meaning: '生活地图解锁了不止一条支线。', go: 'actHabit' },
    { id: 'mile_v3_scout', title: '我只是来侦查的', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'focus', 'scoutPromoted', 1) && mileAtLeast(s, 'focus', 'totalUnits', 2); },
      hint: '至少 1 个侦查单元转正，累计 2 个专注单元', meaning: '本来只是来看看，结果顺手把正事办了。', go: 'actFocus' },
    { id: 'mile_v3_succession', title: '薪火相传，进度不丢', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'focus', 'successionCount', 1) && mileAtLeast(s, 'focus', 'mainWorkCount', 5); },
      hint: '存在继承链，且主链或精锐链计数达到 5', meaning: '接力棒没有消失在沙发缝里。', go: 'actFocus' },
    { id: 'mile_v3_precedent', title: '异议！记录在案', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'focus', 'precedents', 1) && mileAtLeast(s, 'focus', 'totalUnits', 5); },
      hint: '记录 1 条判例，累计 5 个专注单元', meaning: '经验写进案卷，下次的你少走一步弯路。', go: 'actFocus' },
    { id: 'mile_v3_focus_types', title: '工具人竟是我自己', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'focus', 'typeCount', 3) && mileAtLeast(s, 'focus', 'totalUnits', 6); },
      hint: '专注单元覆盖 3 种非侦查类型，累计 6 个单元', meaning: '工具箱打开了：原来专注还有不同口味。', go: 'actFocus' },
    { id: 'mile_v3_subjects', title: '跨服聊天', kind: 'learn',
      rule: function (s) { return mileAtLeast(s, 'learn', 'subjectsStarted', 3) && mileAtLeast(s, 'learn', 'totalReviews', 60); },
      hint: '3 个学科开始学习，累计学习记录 60 次', meaning: '隔壁学科来借个思路，顺便留下了名片。', go: 'learn' },
    { id: 'mile_v3_due', title: '今日副本暂时通关', kind: 'learn',
      rule: function (s) { return mileFlag(s, 'learn', 'anyCleared') && mileAtLeast(s, 'learn', 'totalReviews', 25); },
      hint: '累计学习记录 25 次，且一个已学学科当前无到期卡片', meaning: '待复习暂时清静了，休息一下也算正经安排。', go: 'learn' },
    { id: 'mile_v3_bridge', title: '知识与行动握手成功', kind: 'learn',
      rule: function (s) { return mileAtLeast(s, 'learn', 'subjectsStarted', 2) && mileAtLeast(s, 'focus', 'totalUnits', 5) && mileAtLeast(s, 'learn', 'totalReviews', 30); },
      hint: '2 科开始学习、累计 30 次学习记录及 5 个专注单元', meaning: '记忆与行动成功握手，网络状态良好。', go: 'learn' },
    { id: 'mile_v3_three_lanes', title: '三人组队，不用等奶', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'habit', 'totalDone', 8) && mileAtLeast(s, 'focus', 'totalUnits', 4) && mileAtLeast(s, 'learn', 'totalReviews', 20); },
      hint: '习惯完成 8 次、4 个专注单元、20 次学习记录', meaning: '习惯、行动和记忆组了个队，队名暂时叫今天也不错。', go: 'actFocus' },
    { id: 'mile_v3_long_route', title: '这个存档还在更新', kind: 'habit',
      rule: function (s) { return mileAtLeast(s, 'habit', 'oldestTreeDays', 30) && mileAtLeast(s, 'habit', 'totalDone', 20) && mileAtLeast(s, 'learn', 'subjectsStarted', 2); },
      hint: '树中有节点存在 30 天、习惯累计完成 20 次、2 科开始学习', meaning: '一段路走出了分叉，也走出了新的风景。', go: 'actHabit' },
    { id: 'mile_v3_engine', title: '发动机暖好了', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'focus', 'perfectUnits', 3) && mileAtLeast(s, 'focus', 'typeCount', 2); },
      hint: '完成度达到 100% 的单元有 3 个，涉及 2 类专注单元', meaning: '不是永动机，休息也是补给站。', go: 'actFocus' },
    { id: 'mile_v3_expedition', title: '勇者接受了支线', kind: 'focus',
      rule: function (s) { return mileAtLeast(s, 'focus', 'scoutPromoted', 1) && mileAtLeast(s, 'focus', 'precedents', 1); },
      hint: '侦查单元转正，并记录至少 1 条判例', meaning: '先探路，再留下攻略，后来者有福了。', go: 'actFocus' },
    { id: 'mile_v3_forest', title: '森林不是一天长成的', kind: 'habit',
      rule: function (s) { return mileAtLeast(s, 'habit', 'treeCount', 3) && mileAtLeast(s, 'habit', 'midInternalize', 2); },
      hint: '习惯树有 3 个节点，其中 2 个节点内化度达到 50%', meaning: '树苗们决定抱团营业。', go: 'actHabit' },
    { id: 'mile_v3_alchemist', title: '炼金术：把行动变日常', kind: 'habit',
      rule: function (s) { return mileRuleHabitFull(s) && mileAtLeast(s, 'habit', 'totalDone', 15); },
      hint: '至少一个习惯内化度达到 100%，累计完成 15 次', meaning: '原料是一次次实践，配方没有速成秘药。', go: 'actHabit' },
    { id: 'mile_v3_librarian', title: '图书馆的跨界借阅证', kind: 'learn',
      rule: function (s) { return mileAtLeast(s, 'learn', 'subjectsStarted', 4) && mileAtLeast(s, 'learn', 'subjectsCleared', 2); },
      hint: '4 个学科已开始学习，其中 2 个已学学科当前无到期卡片', meaning: '分类架之间悄悄修了一座桥。', go: 'learn' },
    { id: 'mile_v3_comeback', title: '重新连接，继续游戏', kind: 'learn',
      rule: function (s) { return mileAtLeast(s, 'learn', 'reviewStreak', 3) && mileAtLeast(s, 'habit', 'maxDoneCount', 5); },
      hint: '连续 3 天有评分记录，某个习惯完成至少 5 次', meaning: '旅程允许暂停，回来时进度依旧作数。', go: 'learn' },
    { id: 'mile_v3_allclear', title: '今天的怪先打到这里', kind: 'learn',
      rule: function (s) { return mileFlag(s, 'learn', 'allClearToday') && mileAtLeast(s, 'learn', 'subjectsStarted', 2); },
      hint: '今日有学习记录、各科到期卡片和到期错题暂时清空，且已有 2 科开始学习', meaning: '安全区已开启，去喝水吧。', go: 'learn' },
    { id: 'mile_v3_exam', title: '写给出发前夜的你', kind: 'learn',
      rule: function () { return false; },
      hint: '打开 Athena 留下的考研前夜来信', meaning: '一张专属于这段旅程的纪念票。', go: 'learn' }
  ];

  function mileFindDef(id) {
    const sid = String(id || '');
    return MILESTONE_DEFS.filter(function (d) { return d.id === sid; })[0] || null;
  }

  /**
   * 纯函数：给定公开状态快照，返回已满足条件的里程碑 defId 列表。
   * 不读写存储；不产生 Hit。测试可手造 snapshot 边界值。
   */
  function evaluateMilestones(snapshot) {
    const out = [];
    MILESTONE_DEFS.forEach(function (def) {
      try {
        if (typeof def.rule === 'function' && def.rule(snapshot)) out.push(def.id);
      } catch (e) { /* 谓词异常视为未满足，不中断 */ }
    });
    return out;
  }

  /**
   * 纯函数：把「已满足」并入 Hit 列表，只新增未记录过的 defId。
   * 返回 { hits, created }；created 为本次新产生的 Hit（用于轻提示）。
   */
  function mileRecordNew(hits, metIds, now) {
    const seen = {};
    const base = Array.isArray(hits) ? hits.slice() : [];
    base.forEach(function (h) { if (h && h.defId) seen[String(h.defId)] = 1; });
    const created = [];
    const t = Number(now) || Date.now();
    (Array.isArray(metIds) ? metIds : []).forEach(function (defId) {
      const sid = String(defId || '');
      if (!sid || seen[sid] || !mileFindDef(sid)) return;
      const hit = { id: 'milehit_' + t + '_' + sid, defId: sid, at: t, note: '' };
      seen[sid] = 1;
      base.push(hit);
      created.push(hit);
    });
    return { hits: base, created: created };
  }

  // ---------------- 存储（athena_mile_v1） ----------------
  function mileNormalizeHit(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const defId = String(raw.defId == null ? '' : raw.defId);
    // 用户授权清除旧成就；保留未知的新版本记录，避免旧客户端同步时删除未来的成就。
    const generation = /^mile_v([0-9]+)_[a-z0-9_]{1,100}$/i.exec(defId);
    if (!generation || Number(generation[1]) < 3) return null;
    const at = Number(raw.at) || 0;
    if (!at) return null;
    return {
      id: String(raw.id || ('milehit_' + at + '_' + defId)),
      defId: defId,
      at: at,
      note: String(raw.note == null ? '' : raw.note)
    };
  }

  function mileNormalize(raw) {
    const out = { hits: [] };
    const src = raw && typeof raw === 'object' && Array.isArray(raw.hits) ? raw.hits : [];
    const seen = {};
    src.forEach(function (h) {
      const hit = mileNormalizeHit(h);
      if (!hit || seen[hit.defId]) return;
      seen[hit.defId] = 1;
      out.hits.push(hit);
    });
    out.hits.sort(function (a, b) { return a.at - b.at; });
    return out;
  }

  function mileLoad() {
    if (typeof window !== 'undefined' && window.__mileData) return mileNormalize(window.__mileData);
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(MILE_KEY)); } catch (e) {}
    const st = mileNormalize(raw);
    if (raw && JSON.stringify(raw) !== JSON.stringify(st)) {
      try { localStorage.setItem(MILE_KEY, JSON.stringify(st)); } catch (e) {}
    }
    if (typeof window !== 'undefined') window.__mileData = st;
    return st;
  }

  function mileSave(data) {
    const st = mileNormalize(data);
    if (typeof window !== 'undefined') window.__mileData = st;
    try { localStorage.setItem(MILE_KEY, JSON.stringify(st)); } catch (e) {}
    return st;
  }

  // ---------------- 快照采集（观察者，只读公开状态） ----------------
  // 组稳定天数（简化）：同 groupId/tag 的在树成员全部强化 ≥1 时，
  // 取最早 addedOn 到今天的天数为该组稳定龄；返回所有组的最大值。
  function mileGroupStableDays(nodes, todayYmd) {
    const today = String(todayYmd || mileYmd(Date.now()));
    const groups = {};
    (nodes || []).forEach(function (n) {
      if (!n || n.removedAt || !n.onTree) return;
      let key = n.groupId == null || n.groupId === '' ? '' : String(n.groupId).trim();
      if (!key) key = String(n.tag == null ? '' : n.tag).trim();
      if (!key) return;
      if (!groups[key]) groups[key] = [];
      groups[key].push(n);
    });
    let best = 0;
    Object.keys(groups).forEach(function (k) {
      const members = groups[k];
      if (members.length < 1) return;
      const allLeveled = members.every(function (n) { return (Number(n.level) || 0) >= 1; });
      if (!allLeveled) return;
      let earliest = null;
      members.forEach(function (n) {
        const a = String(n.addedOn || '');
        if (/^\d{4}-\d{2}-\d{2}$/.test(a) && (!earliest || a < earliest)) earliest = a;
      });
      if (!earliest) return;
      const age = mileDayDiff(earliest, today);
      if (Number.isFinite(age) && age > best) best = age;
    });
    return best;
  }

  function mileEmptySnapshot() {
    return {
      habit: {
        maxInternalize: 0, fullInternalize: 0, midInternalize: 0, settleStreak: 0, groupStableDays: 0,
        treeCount: 0, libraryCount: 0, maxLevel: 0, maxDoneCount: 0, totalDone: 0, tagCount: 0, oldestTreeDays: 0
      },
      focus: {
        mainWorkCount: 0, successionCount: 0, maxDailyMinutes: 0, totalUnits: 0, totalMinutes: 0,
        precedents: 0, scoutPromoted: 0, perfectUnits: 0, typeCount: 0, focusStreak: 0
      },
      learn: {
        anyCleared: false, reviewStreak: 0, totalReviews: 0, subjectsStarted: 0, subjectsCleared: 0,
        maxDailyReviews: 0, maxDailyStudyMin: 0, allClearToday: false
      }
    };
  }

  function mileCollectSnapshot(now) {
    const t = Number(now) || Date.now();
    const today = mileYmd(t);
    const snap = mileEmptySnapshot();

    // 习惯：只读 habitLoadNodes / habitLoadState 公开状态
    try {
      if (typeof habitLoadNodes === 'function') {
        const all = habitLoadNodes() || [];
        const live = all.filter(function (n) { return n && !n.removedAt; });
        const tree = live.filter(function (n) { return n.onTree; });
        snap.habit.treeCount = tree.length;
        snap.habit.libraryCount = live.filter(function (n) { return !n.onTree; }).length;
        live.forEach(function (n) {
          const iv = Number(n.internalize) || 0;
          if (iv > snap.habit.maxInternalize) snap.habit.maxInternalize = iv;
          if (iv >= 100) snap.habit.fullInternalize += 1;
          if (iv >= 50) snap.habit.midInternalize += 1;
          const lv = Number(n.level) || 0;
          if (lv > snap.habit.maxLevel) snap.habit.maxLevel = lv;
          const done = Array.isArray(n.doneDates) ? n.doneDates.length : 0;
          if (done > snap.habit.maxDoneCount) snap.habit.maxDoneCount = done;
          snap.habit.totalDone += done;
        });
        const tagSet = {};
        tree.forEach(function (n) {
          let key = n.groupId == null || n.groupId === '' ? '' : String(n.groupId).trim();
          if (!key) key = String(n.tag == null ? '' : n.tag).trim();
          if (key) tagSet[key] = 1;
        });
        snap.habit.tagCount = Object.keys(tagSet).length;
        let oldest = 0;
        tree.forEach(function (n) {
          const a = String(n.addedOn || '');
          if (!/^\d{4}-\d{2}-\d{2}$/.test(a)) return;
          const age = mileDayDiff(a, today);
          if (Number.isFinite(age) && age > oldest) oldest = age;
        });
        snap.habit.oldestTreeDays = oldest;
        snap.habit.groupStableDays = mileGroupStableDays(tree, today);
      }
      if (typeof habitLoadState === 'function') {
        const st = habitLoadState() || {};
        snap.habit.settleStreak = mileConsecutiveStreak(st.settledDates || [], today);
      }
    } catch (e) {}

    // 专注：只读 loadFocus 公开状态
    try {
      if (typeof loadFocus === 'function') {
        const st = loadFocus() || {};
        const chains = st.chains || [];
        chains.forEach(function (c) {
          if (!c) return;
          const tier = String(c.tier || '');
          if (tier === 'main' || tier === 'elite') {
            const w = Number(c.workCount) || 0;
            if (w > snap.focus.mainWorkCount) snap.focus.mainWorkCount = w;
          }
          if (c.inheritedFrom) snap.focus.successionCount += 1;
        });
        if (typeof focusMainChain === 'function') {
          try {
            const main = focusMainChain(st);
            if (main) {
              const w = Number(main.workCount) || 0;
              if (w > snap.focus.mainWorkCount) snap.focus.mainWorkCount = w;
            }
          } catch (e2) {}
        }
        snap.focus.precedents = (st.precedents || []).length;
        const units = st.units || [];
        snap.focus.totalUnits = units.length;
        const typeSet = {};
        const daySet = {};
        units.forEach(function (u) {
          if (!u) return;
          snap.focus.totalMinutes += Number(u.actualMin) || 0;
          if (u.promotedFromScout) snap.focus.scoutPromoted += 1;
          if ((Number(u.completion) || 0) >= 100) snap.focus.perfectUnits += 1;
          const tk = String(u.typeKey || '');
          if (tk && tk !== 'scout') typeSet[tk] = 1;
          if (u.endedAt) {
            const day = mileYmd(u.endedAt);
            if (day) daySet[day] = 1;
          }
        });
        snap.focus.typeCount = Object.keys(typeSet).length;
        snap.focus.focusStreak = mileConsecutiveStreak(daySet, today);
        if (typeof focusDailyMinutes === 'function') {
          try {
            const map = focusDailyMinutes(st) || {};
            Object.keys(map).forEach(function (d) {
              const v = Number(map[d]) || 0;
              if (v > snap.focus.maxDailyMinutes) snap.focus.maxDailyMinutes = v;
            });
          } catch (e2) {}
        } else {
          const byDay = {};
          units.forEach(function (u) {
            if (!u || !u.endedAt) return;
            const day = mileYmd(u.endedAt);
            if (!day) return;
            byDay[day] = (byDay[day] || 0) + (Number(u.actualMin) || 0);
          });
          Object.keys(byDay).forEach(function (d) {
            if (byDay[d] > snap.focus.maxDailyMinutes) snap.focus.maxDailyMinutes = byDay[d];
          });
        }
      }
    } catch (e) {}

    // 学习：各科 localStorage 快照（与 home 同口径），不切换学科
    try {
      if (typeof subjectList === 'function') {
        const reviewDates = {};
        const dayReviews = {};
        let totalDue = 0, totalWrongDue = 0, totalToday = 0;
        Object.keys(subjectList() || {}).forEach(function (sid) {
          let db = null;
          try { db = JSON.parse(localStorage.getItem(sid + '_formula_srs_v1')); } catch (e) {}
          if (!db || !db.cards) return;
          let total = 0, due = 0, nonNew = 0;
          const active = typeof subjectActiveCardIds === 'function' ? subjectActiveCardIds(sid, db) : null;
          Object.keys(db.cards).forEach(function (id) {
            if (active && !active[id]) return;
            const c = db.cards[id];
            if (!c || c.state === 'new') return;
            total += 1;
            nonNew += 1;
            if ((c.state === 'review' || c.state === 'learning' || c.state === 'relearning') && c.due && c.due <= t) due += 1;
          });
          due += repairExtraCount(sid, db, active, t);
          if (nonNew > 0) snap.learn.subjectsStarted += 1;
          if (total > 0 && due === 0) {
            snap.learn.anyCleared = true;
            snap.learn.subjectsCleared += 1;
          }
          totalDue += due;
          Object.keys(db.wrongs || {}).forEach(function (id) {
            const w = db.wrongs[id];
            if (w && w.state === 'review' && w.due && w.due <= t) totalWrongDue += 1;
          });
          const daily = (db.log && db.log.daily) || {};
          Object.keys(daily).forEach(function (d) {
            const v = Number(daily[d]) || 0;
            if (v > 0) {
              reviewDates[d] = 1;
              snap.learn.totalReviews += v;
              dayReviews[d] = (dayReviews[d] || 0) + v;
            }
          });
          const detail = (db.log && db.log.detail && db.log.detail[today]) || {};
          totalToday += Object.values(detail).filter(function (v) { return Number(v) > 0; }).length;
          const study = (db.log && db.log.studyTime) || {};
          Object.keys(study).forEach(function (d) {
            const mins = Math.round((Number(study[d]) || 0) / 60000);
            if (mins > snap.learn.maxDailyStudyMin) snap.learn.maxDailyStudyMin = mins;
          });
        });
        Object.keys(dayReviews).forEach(function (d) {
          if (dayReviews[d] > snap.learn.maxDailyReviews) snap.learn.maxDailyReviews = dayReviews[d];
        });
        snap.learn.reviewStreak = mileConsecutiveStreak(reviewDates, today);
        snap.learn.allClearToday = (totalDue === 0 && totalWrongDue === 0 && totalToday > 0);
      }
    } catch (e) {}

    return snap;
  }

  /**
   * 观察者同步：采集快照 → evaluate → 写入新 Hit。
   * 返回 { created, hits, snapshot }；created 非空时调用方可轻提示（可跳过）。
   */
  function mileSync(now) {
    const t = Number(now) || Date.now();
    const snap = mileCollectSnapshot(t);
    const met = evaluateMilestones(snap);
    const cur = mileLoad();
    const rec = mileRecordNew(cur.hits, met, t);
    if (rec.created.length) mileSave({ hits: rec.hits });
    return { created: rec.created, hits: rec.hits, snapshot: snap };
  }

  // 主页用：最近 1 条解锁（tag/text/go），无记录返回 null
  function mileRecentHit() {
    try {
      const st = mileLoad();
      if (!st.hits.length) return null;
      const hit = st.hits.slice().reverse().find(function (h) { return !!mileFindDef(h.defId); });
      if (!hit) return null;
      const def = mileFindDef(hit.defId);
      return {
        tag: def.title,
        text: def.hint + '——' + def.meaning,
        go: def.go || 'actHabit',
        at: hit.at,
        defId: def.id
      };
    } catch (e) { return null; }
  }

  // ---------------- UI ----------------
  function mileFmtTime(at) {
    const t = Number(at) || 0;
    if (!t) return '';
    const d = new Date(t);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + hh + ':' + mm;
  }

  const MILE_KIND_LABEL = { habit: '习惯', focus: '专注', learn: '学习' };

  function mileGo(view) {
    if (view === 'learn') {
      currentModule = 'cards';
      currentView = 'learn';
    } else if (view === 'actFocus') {
      currentModule = 'act';
      currentView = 'actFocus';
    } else if (view === 'actHabit') {
      currentModule = 'act';
      currentView = 'actHabit';
    } else if (view === 'mile') {
      currentModule = 'cards';
      currentView = 'mile';
    } else {
      currentModule = 'act';
      currentView = view || 'actHabit';
    }
    renderApp();
  }

  // 分类筛选：会话内状态（all | habit | focus | learn）
  let mileUiFilter = 'all';

  function mileCard(hit, def) {
    const card = el('div', 'mile-card');
    const head = el('div', 'mile-card-head');
    head.appendChild(el('span', 'mile-kind mile-kind-' + def.kind, MILE_KIND_LABEL[def.kind] || def.kind));
    head.appendChild(el('span', 'mile-title', def.title));
    head.appendChild(el('span', 'mile-time', mileFmtTime(hit.at)));
    card.appendChild(head);
    card.appendChild(el('div', 'mile-cond', '条件 · ' + def.hint));
    card.appendChild(el('div', 'mile-meaning', def.meaning));
    const btn = el('button', 'btn small mile-go', '去看 ' + (def.go === 'learn' ? '学习' : (def.go === 'actFocus' ? '专注链' : '习惯树')));
    btn.addEventListener('click', function () { mileGo(def.go); });
    card.appendChild(btn);
    return card;
  }

  function mileOpenExamGift() {
    const cur = mileLoad();
    const record = mileRecordNew(cur.hits, ['mile_v3_exam'], Date.now());
    if (record.created.length) mileSave({ hits: record.hits });
    const message = '这封信写在 2026 年 12 月 18 日。\n\n你已经走了很远。明天的题目，一题一题来；准考证和身份证，出门前记得再看一眼。\n\n不管结果怎样，这段努力都算数。祝你从容，也祝你考完好好睡一觉。\n\n—— Athena';
    if (typeof alert === 'function') alert(message);
    mileGo('mile');
  }

  function mileLockedCard(def) {
    const card = el('div', 'mile-card mile-locked');
    const head = el('div', 'mile-card-head');
    head.appendChild(el('span', 'mile-kind mile-kind-' + def.kind, MILE_KIND_LABEL[def.kind] || def.kind));
    head.appendChild(el('span', 'mile-title', def.title));
    head.appendChild(el('span', 'mile-badge', '未解锁'));
    card.appendChild(head);
    card.appendChild(el('div', 'mile-cond', '条件 · ' + def.hint));
    card.appendChild(el('div', 'muted mile-meaning', def.meaning));
    if (def.id === 'mile_v3_exam') {
      const gift = el('button', 'btn small', '打开来信');
      gift.type = 'button';
      gift.addEventListener('click', mileOpenExamGift);
      card.appendChild(gift);
    }
    return card;
  }

  function renderMile() {
    // 先同步一次，保证时间线与公开状态一致（解锁时轻提示）
    let created = [];
    try {
      const r = mileSync();
      created = r.created || [];
      if (created.length && typeof toast === 'function') {
        const def = mileFindDef(created[0].defId);
        toast(def ? ('里程碑解锁 · ' + def.title) : '里程碑解锁');
      }
    } catch (e) {}

    const app = document.getElementById('app');
    const wrap = el('div', 'mile-wrap');
    wrap.appendChild(el('h2', null, '里程碑'));
    wrap.appendChild(el('p', 'muted mile-intro', '叙事路标，不是积分。风味名是玩笑，条件与「这说明」才是正事。'));

    // 分类筛选
    const chips = el('div', 'chips mile-chips');
    [['all', '全部'], ['habit', '习惯'], ['focus', '专注'], ['learn', '学习']].forEach(function (c) {
      const chip = el('button', 'chip' + (mileUiFilter === c[0] ? ' active' : ''), c[1]);
      chip.addEventListener('click', function () {
        mileUiFilter = c[0];
        renderApp();
      });
      chips.appendChild(chip);
    });
    wrap.appendChild(chips);

    const data = mileLoad();
    const hitByDef = {};
    data.hits.forEach(function (h) { hitByDef[h.defId] = h; });

    // 时间线：已解锁（按解锁时间倒序）
    const unlocked = MILESTONE_DEFS.filter(function (d) {
      return hitByDef[d.id] && (mileUiFilter === 'all' || d.kind === mileUiFilter);
    }).sort(function (a, b) {
      return (hitByDef[b.id].at || 0) - (hitByDef[a.id].at || 0);
    });

    wrap.appendChild(el('h3', null, '时间线 · 已解锁 ' + unlocked.length));
    if (!unlocked.length) {
      const empty = el('div', 'mile-empty');
      empty.appendChild(illus('milestone-habit'));
      empty.appendChild(el('p', null, '还没有解锁记录。去习惯树结算、专注链做几个单元，或清一科到期——第一条里程碑会在这里落笔。'));
      wrap.appendChild(empty);
    } else {
      const list = el('div', 'mile-list');
      unlocked.forEach(function (def) {
        list.appendChild(mileCard(hitByDef[def.id], def));
      });
      wrap.appendChild(list);
    }

    // 未解锁：显示条件与说明
    const locked = MILESTONE_DEFS.filter(function (d) {
      return !hitByDef[d.id] && (mileUiFilter === 'all' || d.kind === mileUiFilter);
    });
    wrap.appendChild(el('h3', null, '未解锁 ' + locked.length));
    if (locked.length) {
      const list = el('div', 'mile-list');
      locked.forEach(function (def) { list.appendChild(mileLockedCard(def)); });
      wrap.appendChild(list);
    }

    app.appendChild(wrap);
  }

  export {
    MILE_KEY,
    MILE_KINDS,
    MILESTONE_DEFS,
    mileYmd,
    mileAddDays,
    mileDayDiff,
    mileConsecutiveStreak,
    mileRuleHabitFull,
    mileRuleHabitSettle7,
    mileRuleHabitGroup14,
    mileRuleFocusMain10,
    mileRuleFocusMain50,
    mileRuleFocusSuccession,
    mileRuleFocusDay120,
    mileRuleLearnClear,
    mileRuleLearnStreak7,
    mileEmptySnapshot,
    evaluateMilestones,
    mileRecordNew,
    mileFindDef,
    mileNormalize,
    mileNormalizeHit,
    mileLoad,
    mileSave,
    mileGroupStableDays,
    mileCollectSnapshot,
    mileSync,
    mileRecentHit,
    mileFmtTime
  };
