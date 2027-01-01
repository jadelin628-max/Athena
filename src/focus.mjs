  // ---------------- 行动·专注链（CTDP + H2/H3） ----------------
  // 规格：docs/features/ACT.md §2.2 · §10.2–10.4 · docs/features/ACT.md §11.3。
  // UI 文案「专注链」。⚠️ CTDP 为社区技术文方法论参考，非同行评议。
  // H2：计时结束才可完成；开始必填内容；结束记达成+完成度；侦查可转正。
  // H3：#N/●N/▲N/◆N 独立流水；状态竖列树（计划并入）；主链唯一。
  // 数据键 athena_focus_v1。禁止连击惩罚、物质兑换、改 FSRS。

  const FOCUS_KEY = 'athena_focus_v1';
  const FOCUS_DURATIONS = [25, 50, 60];
  const FOCUS_DEFAULT_DURATION = 25;
  const FOCUS_SCOUT_MIN = 5;
  const FOCUS_SCOUT_EXTEND_MIN = 5;
  const FOCUS_RESERVE_WINDOW_MS = 15 * 60 * 1000;
  const FOCUS_TYPE_KEYS = ['focus', 'assault', 'life', 'plan', 'scout'];
  const FOCUS_FORMAL_TYPE_KEYS = ['focus', 'assault', 'life', 'plan'];
  const FOCUS_LEVEL_KEYS = ['unit', 'group', 'corps', 'army'];
  const FOCUS_ORG_LEVELS = ['group', 'corps', 'army'];
  const FOCUS_SEQ_KEYS = { unit: '#', group: '●', corps: '▲', army: '◆' };
  // 层次严格划分：单元的 rank=0，其上依次为组/群/集团；父级层次恒为该节点 rank+1。
  const FOCUS_LEVEL_RANK = { unit: 0, group: 1, corps: 2, army: 3 };
  // 计划参数边界（新建顶层任务 / 添加子级 两个入口共用）
  const FOCUS_MIN_CHILD_MIN = 1;
  const FOCUS_MIN_CHILD_MAX = 99;
  // 主链 tier（原「精锐」）；同一时间仅一条
  const FOCUS_TIER_MAIN = 'main';
  const FOCUS_TIER_NORMAL = 'normal';
  // 预约链：自动存在，仅计数；预约成功就座 +1，违规清零
  const FOCUS_RESERVE_CHAIN_ID = '__reserve_chain__';
  const FOCUS_ROLE_RESERVE = 'reserve';
  // 归档（T151）：计划逾期未转正 ⇒ 该计划编制整体移出并快照进归档；只保留最近 N 条
  const FOCUS_ARCHIVE_MAX = 200;

  // 设置缺省（ACT §10.4；风味/三三制只在设置开，模块内不再放选项）
  function focusDefaultSettings() {
    return {
      unitMinutes: FOCUS_DEFAULT_DURATION,
      reserveWindowMin: 15,
      scoutMinutes: FOCUS_SCOUT_MIN,
      scoutExtendMin: FOCUS_SCOUT_EXTEND_MIN,
      structure: 'free',              // 'free' | 'triad'（仅设置）
      flavor: false,                  // 风味总开关（仅设置）
      // t41：主线「层次徽标」开关已随 chip 整体下线，不再作为设置字段存在（旧数据里的该键静默忽略）
      planDueRemindDays: 3,
      triadChildCount: 3,
      typeNames: {
        focus: '专注',
        assault: '突击',
        life: '生活',
        plan: '计划',
        scout: '侦查'
      },
      levelNames: {
        unit: '任务单元',
        group: '任务组',
        corps: '任务群',
        army: '任务集团'
      }
    };
  }

  // ---------------- 纯函数：工具 ----------------

  // 状态页警告的关闭态（T152）：
  //   expired[]     —— 已逾期提示被手动关闭的计划节点 id（关闭后不再就这条提醒）
  //   archiveSeenAt —— 归档提示已确认到的 clearedAt：只有出现更新的归档记录才重新提示
  function focusDefaultWarnClosed() {
    return { expired: [], archiveSeenAt: 0 };
  }

  function focusSanitizeWarnClosed(raw) {
    const def = focusDefaultWarnClosed();
    if (!raw || typeof raw !== 'object') return def;
    const seen = {};
    const expired = [];
    ((raw.expired) || []).forEach(function (id) {
      if (id == null) return;
      const key = String(id);
      if (!key || seen[key]) return;
      seen[key] = 1;
      if (expired.length < 200) expired.push(key);
    });
    const at = Number(raw.archiveSeenAt);
    return { expired: expired, archiveSeenAt: Number.isFinite(at) && at > 0 ? at : def.archiveSeenAt };
  }

  function focusDefaultState() {
    return {
      chains: [{
        id: FOCUS_RESERVE_CHAIN_ID,
        tier: FOCUS_TIER_NORMAL,
        role: FOCUS_ROLE_RESERVE,
        seatNote: '预约信号后在窗口内就座',
        unitMinutes: FOCUS_DEFAULT_DURATION,
        status: 'idle',
        workCount: 0,
        lastUnitAt: null,
        current: null,
        reservation: null,
        awaiting: null,
        clearedAt: null,
        clearReason: '',
        inheritedFrom: null,
        createdAt: 0,
        updatedAt: 0
      }],
      precedents: [],
      activeId: FOCUS_RESERVE_CHAIN_ID,
      units: [],
      orgs: [],
      plans: [],
      archive: [],                   // 归档：被逾期结算清空的「计划编制」快照（只增不改，T151）
      warnClosed: focusDefaultWarnClosed(),   // 状态页警告的关闭态（T152）：已逾期提示手关、归档提示关到有新记录
      planMode: false,               // 计划模式（状态模块内开关）
      seq: { unit: 0, group: 0, corps: 0, army: 0 },
      settings: focusDefaultSettings()
    };
  }

  let focusUidSerial = 0;
  function focusUid(prefix) {
    // 同一毫秒内批量创建时，序号避免随机值碰撞；随机部分仍区分不同页面会话。
    focusUidSerial += 1;
    return (prefix || 'fc') + '_' + Date.now() + '_' + Math.floor(Math.random() * 4294967296) + '_' + focusUidSerial;
  }

  function focusClampMinutes(v) {
    const n = Number(v);
    if (!Number.isFinite(n) || n <= 0) return FOCUS_DEFAULT_DURATION;
    return Math.max(1, Math.min(240, Math.round(n)));
  }

  function focusClampPct(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function focusNormalizeBehavior(s) {
    return String(s == null ? '' : s).trim().replace(/\s+/g, ' ');
  }

  function focusYmd(ts) {
    const d = new Date(Number(ts) || 0);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function focusSanitizeTypeNames(raw) {
    const def = focusDefaultSettings().typeNames;
    const out = {};
    FOCUS_TYPE_KEYS.forEach(function (k) {
      const v = raw && raw[k];
      out[k] = (v == null || v === '') ? def[k] : String(v);
    });
    return out;
  }

  function focusSanitizeLevelNames(raw) {
    const def = focusDefaultSettings().levelNames;
    const out = {};
    FOCUS_LEVEL_KEYS.forEach(function (k) {
      const v = raw && raw[k];
      out[k] = (v == null || v === '') ? def[k] : String(v);
    });
    return out;
  }

  function focusSanitizeSettings(raw) {
    const def = focusDefaultSettings();
    if (!raw || typeof raw !== 'object') return def;
    const st = Number(raw.unitMinutes);
    const rw = Number(raw.reserveWindowMin);
    const sm = Number(raw.scoutMinutes);
    const se = Number(raw.scoutExtendMin);
    const prd = Number(raw.planDueRemindDays);
    const tc = Number(raw.triadChildCount);
    return {
      unitMinutes: focusClampMinutes(Number.isFinite(st) ? st : def.unitMinutes),
      reserveWindowMin: Number.isFinite(rw) && rw > 0 ? Math.min(180, Math.round(rw)) : def.reserveWindowMin,
      scoutMinutes: Number.isFinite(sm) && sm > 0 ? Math.min(60, Math.round(sm)) : def.scoutMinutes,
      scoutExtendMin: Number.isFinite(se) && se > 0 ? Math.min(60, Math.round(se)) : def.scoutExtendMin,
      structure: raw.structure === 'triad' ? 'triad' : 'free',
      flavor: !!raw.flavor,
      // t41：层次徽标已下线——旧数据里携带的该开关键在此被静默忽略（不输出该键，也不抛错）
      planDueRemindDays: Number.isFinite(prd) && prd >= 0 ? Math.min(30, Math.round(prd)) : def.planDueRemindDays,
      triadChildCount: Number.isFinite(tc) && tc > 0 ? Math.min(9, Math.round(tc)) : def.triadChildCount,
      typeNames: focusSanitizeTypeNames(raw.typeNames),
      levelNames: focusSanitizeLevelNames(raw.levelNames)
    };
  }

  function focusSanitizePrecedent(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const behavior = focusNormalizeBehavior(raw.behavior);
    if (!behavior) return null;
    return {
      id: String(raw.id || focusUid('prec')),
      behavior: behavior,
      note: String(raw.note == null ? '' : raw.note),
      createdAt: Number(raw.createdAt) || 0
    };
  }

  function focusSanitizeUnit(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const typeKey = FOCUS_TYPE_KEYS.indexOf(String(raw.typeKey)) >= 0 ? String(raw.typeKey) : 'focus';
    const taskText = String(raw.taskText == null ? '' : raw.taskText).trim();
    const name = String(raw.name == null ? '' : raw.name).trim();
    const startedAt = Number(raw.startedAt) || 0;
    const endedAt = Number(raw.endedAt) || 0;
    const planned = focusClampMinutes(raw.plannedMin);
    let actual = Number(raw.actualMin);
    if (!Number.isFinite(actual) || actual < 0) {
      actual = endedAt && startedAt ? Math.max(0, Math.round((endedAt - startedAt) / 60000)) : planned;
    }
    const seq = Number(raw.seq);
    return {
      id: String(raw.id || focusUid('unit')),
      seq: Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 0,
      typeKey: typeKey,
      name: name,
      taskText: taskText,
      chainId: raw.chainId == null ? null : String(raw.chainId),
      orgId: raw.orgId == null ? null : String(raw.orgId),
      planId: raw.planId == null ? null : String(raw.planId),
      startedAt: startedAt,
      endedAt: endedAt,
      plannedMin: planned,
      actualMin: Math.max(0, Math.round(actual)),
      achieved: !!raw.achieved,
      completion: focusClampPct(raw.completion),
      promotedFromScout: !!raw.promotedFromScout
    };
  }

  function focusSanitizeOrg(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const level = FOCUS_ORG_LEVELS.indexOf(String(raw.level)) >= 0 ? String(raw.level) : 'group';
    const seq = Number(raw.seq);
    const minChild = Number(raw.minChildCount);
    return {
      id: String(raw.id || focusUid('org')),
      level: level,
      seq: Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 1,
      name: String(raw.name == null ? '' : raw.name),
      parentId: raw.parentId == null || raw.parentId === '' ? null : String(raw.parentId),
      planId: raw.planId == null ? null : String(raw.planId),
      fromPlan: !!raw.fromPlan,
      formalized: raw.formalized == null ? !raw.fromPlan : !!raw.formalized,
      dueAt: raw.dueAt == null ? null : (Number(raw.dueAt) || null),
      // 逾期结算标记（T150）：计划层过截止日期仍未转正 ⇒ 记结算时刻 + 清空所有任务链；
      // 必须进 sanitize 白名单，否则 focusCloneState（= focusSanitizeState）会把标记丢掉、每秒重复清空。
      expiredAt: raw.expiredAt == null ? null : (Number(raw.expiredAt) || null),
      minChildCount: focusNormalizeMinChildCount(Number.isFinite(minChild) ? minChild : null, 1),
      createdAt: Number(raw.createdAt) || 0,
      updatedAt: Number(raw.updatedAt) || 0
    };
  }

  function focusSanitizePlan(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const target = Number(raw.targetCount);
    const statusList = ['active', 'done', 'failed'];
    let status = String(raw.status || 'active');
    if (statusList.indexOf(status) < 0) status = 'active';
    return {
      id: String(raw.id || focusUid('plan')),
      title: String(raw.title == null ? '' : raw.title),
      dueAt: Number(raw.dueAt) || 0,
      targetCount: Number.isFinite(target) && target > 0 ? Math.floor(target) : 1,
      template: raw.template === 'triad' ? 'triad' : 'free',
      orgId: raw.orgId == null ? null : String(raw.orgId),
      status: status,
      createdAt: Number(raw.createdAt) || 0
    };
  }

  // ---------------- 归档记录（T151） ----------------
  // 一次「计划逾期未转正」结算 = 该计划编制（计划节点 + 子孙节点 + 子树内已编入单元）整体
  // 移出编制树，并按单元归属（unit.chainId）把相关链整条清空；快照（含全链单元）落进 state.archive。
  // 归档里的节点/单元都是死数据（不指向现场），只读不改，渲染时按 parentId/orgId 重建层级。
  function focusSanitizeArcNode(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const level = FOCUS_ORG_LEVELS.indexOf(String(raw.level)) >= 0 ? String(raw.level) : 'group';
    const seq = Number(raw.seq);
    return {
      id: String(raw.id || ''),
      level: level,
      seq: Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 1,
      name: String(raw.name == null ? '' : raw.name),
      parentId: raw.parentId == null || raw.parentId === '' ? null : String(raw.parentId),
      fromPlan: !!raw.fromPlan,
      formalized: !!raw.formalized,
      dueAt: raw.dueAt == null ? null : (Number(raw.dueAt) || null),
      expiredAt: raw.expiredAt == null ? null : (Number(raw.expiredAt) || null),
      minChildCount: focusNormalizeMinChildCount(Number(raw.minChildCount), 1)
    };
  }

  function focusSanitizeArcUnit(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const seq = Number(raw.seq);
    const typeKey = FOCUS_TYPE_KEYS.indexOf(String(raw.typeKey)) >= 0 ? String(raw.typeKey) : 'focus';
    return {
      id: String(raw.id || ''),
      seq: Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 0,
      typeKey: typeKey,
      name: String(raw.name == null ? '' : raw.name),
      taskText: String(raw.taskText == null ? '' : raw.taskText),
      chainId: raw.chainId == null ? null : String(raw.chainId),
      orgId: raw.orgId == null ? null : String(raw.orgId),
      startedAt: Number(raw.startedAt) || 0,
      endedAt: Number(raw.endedAt) || 0,
      plannedMin: focusClampMinutes(raw.plannedMin),
      actualMin: Math.max(0, Math.round(Number(raw.actualMin) || 0)),
      achieved: !!raw.achieved,
      completion: focusClampPct(raw.completion),
      promotedFromScout: !!raw.promotedFromScout
    };
  }

  function focusSanitizeArchiveRecord(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const nodes = [];
    (Array.isArray(raw.nodes) ? raw.nodes : []).forEach(function (n) {
      const nn = focusSanitizeArcNode(n);
      if (nn) nodes.push(nn);
    });
    const units = [];
    (Array.isArray(raw.units) ? raw.units : []).forEach(function (u) {
      const uu = focusSanitizeArcUnit(u);
      if (uu) units.push(uu);
    });
    // T178：整链清空时一并移出的全链单元，必须随归档记录读盘保留
    const chainUnits = [];
    (Array.isArray(raw.chainUnits) ? raw.chainUnits : []).forEach(function (u) {
      const uu = focusSanitizeArcUnit(u);
      if (uu) chainUnits.push(uu);
    });
    const chains = [];
    (Array.isArray(raw.chains) ? raw.chains : []).forEach(function (c) {
      if (!c || typeof c !== 'object') return;
      chains.push({
        id: String(c.id || ''),
        label: String(c.label == null ? '' : c.label),
        removed: Math.max(0, Math.floor(Number(c.removed) || 0)),
        workCountBefore: Math.max(0, Math.floor(Number(c.workCountBefore) || 0)),
        workCountAfter: Math.max(0, Math.floor(Number(c.workCountAfter) || 0)),
        cleared: !!c.cleared
      });
    });
    const level = FOCUS_ORG_LEVELS.indexOf(String(raw.orgLevel)) >= 0 ? String(raw.orgLevel) : 'group';
    const seq = Number(raw.orgSeq);
    return {
      id: String(raw.id || focusUid('arc')),
      clearedAt: Number(raw.clearedAt) || 0,
      reason: String(raw.reason == null ? '' : raw.reason),
      orgId: String(raw.orgId || ''),
      orgLevel: level,
      orgSeq: Number.isFinite(seq) && seq > 0 ? Math.floor(seq) : 1,
      orgName: String(raw.orgName == null ? '' : raw.orgName),
      dueAt: raw.dueAt == null ? null : (Number(raw.dueAt) || null),
      minChildCount: focusNormalizeMinChildCount(Number(raw.minChildCount), 1),
      chainIds: (Array.isArray(raw.chainIds) ? raw.chainIds : []).map(function (x) { return String(x); }).filter(Boolean),
      chains: chains,
      nodes: nodes,
      units: units,
      chainUnits: chainUnits
    };
  }

  function focusSanitizeTier(raw) {
    // 兼容旧「elite」→「main」
    const t = String(raw == null ? FOCUS_TIER_NORMAL : raw);
    if (t === FOCUS_TIER_MAIN || t === 'elite') return FOCUS_TIER_MAIN;
    return FOCUS_TIER_NORMAL;
  }

  function focusSanitizeChain(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const tier = focusSanitizeTier(raw.tier);
    const role = raw.role === FOCUS_ROLE_RESERVE ? FOCUS_ROLE_RESERVE : 'normal';
    const statusList = ['idle', 'running', 'reserved', 'scouting', 'awaiting_verdict', 'cleared'];
    let status = String(raw.status || 'idle');
    if (statusList.indexOf(status) < 0) status = 'idle';
    const workRaw = Number(raw.workCount);
    let current = null;
    if (raw.current && typeof raw.current === 'object') {
      const typeKey = FOCUS_TYPE_KEYS.indexOf(String(raw.current.typeKey)) >= 0
        ? String(raw.current.typeKey)
        : (raw.current.kind === 'scout' ? 'scout' : 'focus');
      const planned = focusClampMinutes(raw.current.plannedMin != null ? raw.current.plannedMin : raw.current.minutes);
      const ext = Number(raw.current.extendCount);
      const taskText = String(raw.current.taskText == null ? '' : raw.current.taskText).trim();
      current = {
        typeKey: typeKey,
        taskText: taskText,
        startedAt: Number(raw.current.startedAt) || 0,
        plannedMin: planned,
        extendCount: Number.isFinite(ext) && ext > 0 ? Math.floor(ext) : 0,
        promotedFromScout: !!raw.current.promotedFromScout,
        planId: raw.current.planId == null ? null : String(raw.current.planId)
      };
    }
    let reservation = null;
    if (raw.reservation && typeof raw.reservation === 'object') {
      const signalAt = Number(raw.reservation.signalAt) || 0;
      const deadline = Number(raw.reservation.deadline) || (signalAt + FOCUS_RESERVE_WINDOW_MS);
      reservation = { signalAt: signalAt, deadline: deadline };
    }
    let awaiting = null;
    if (raw.awaiting && typeof raw.awaiting === 'object') {
      const behavior = focusNormalizeBehavior(raw.awaiting.behavior);
      if (behavior) awaiting = { behavior: behavior, at: Number(raw.awaiting.at) || 0 };
    }
    return {
      id: String(raw.id || focusUid('chain')),
      tier: tier,
      seatNote: String(raw.seatNote == null ? '' : raw.seatNote),
      unitMinutes: focusClampMinutes(raw.unitMinutes),
      role: role,
      status: status,
      workCount: Number.isFinite(workRaw) && workRaw > 0 ? Math.floor(workRaw) : 0,
      lastUnitAt: raw.lastUnitAt == null ? null : (Number(raw.lastUnitAt) || null),
      current: current,
      reservation: reservation,
      awaiting: awaiting,
      clearedAt: raw.clearedAt == null ? null : (Number(raw.clearedAt) || null),
      clearReason: String(raw.clearReason == null ? '' : raw.clearReason),
      inheritedFrom: raw.inheritedFrom == null ? null : String(raw.inheritedFrom),
      createdAt: Number(raw.createdAt) || 0,
      updatedAt: Number(raw.updatedAt) || 0
    };
  }

  function focusSanitizeState(raw) {
    const out = focusDefaultState();
    if (!raw || typeof raw !== 'object') return out;
    out.settings = focusSanitizeSettings(raw.settings);
    out.planMode = !!raw.planMode;
    // 重建链列表（default 里的预约链随后由 ensure 补回，避免副本）
    out.chains = [];
    const seen = {};
    (Array.isArray(raw.chains) ? raw.chains : []).forEach(function (c) {
      const ch = focusSanitizeChain(c);
      if (!ch || seen[ch.id]) return;
      seen[ch.id] = 1;
      out.chains.push(ch);
    });
    // 主链唯一：仅保留最早一条 main，其余降为 normal
    let mainKept = false;
    out.chains.forEach(function (c) {
      if (c.tier !== FOCUS_TIER_MAIN) return;
      if (!mainKept) mainKept = true;
      else c.tier = FOCUS_TIER_NORMAL;
    });
    // 预约链自动存在（仅计数，无需编制）
    if (!seen[FOCUS_RESERVE_CHAIN_ID] && !focusFindChain(out, FOCUS_RESERVE_CHAIN_ID)) {
      out.chains.unshift({
        id: FOCUS_RESERVE_CHAIN_ID,
        tier: FOCUS_TIER_NORMAL,
        role: FOCUS_ROLE_RESERVE,
        seatNote: '预约信号后在窗口内就座',
        unitMinutes: out.settings.unitMinutes,
        status: 'idle',
        workCount: 0,
        lastUnitAt: null,
        current: null,
        reservation: null,
        awaiting: null,
        clearedAt: null,
        clearReason: '',
        inheritedFrom: null,
        createdAt: 0,
        updatedAt: 0
      });
    }
    const pseen = {};
    (Array.isArray(raw.precedents) ? raw.precedents : []).forEach(function (p) {
      const pr = focusSanitizePrecedent(p);
      if (!pr || pseen[pr.id]) return;
      pseen[pr.id] = 1;
      out.precedents.push(pr);
    });
    const useen = {};
    (Array.isArray(raw.units) ? raw.units : []).forEach(function (u) {
      const un = focusSanitizeUnit(u);
      if (!un || useen[un.id]) return;
      useen[un.id] = 1;
      out.units.push(un);
    });
    const oseen = {};
    (Array.isArray(raw.orgs) ? raw.orgs : []).forEach(function (o) {
      const og = focusSanitizeOrg(o);
      if (!og || oseen[og.id]) return;
      oseen[og.id] = 1;
      out.orgs.push(og);
    });
    out.orgs.forEach(function (o) {
      if (o.parentId && !oseen[o.parentId]) o.parentId = null;
    });
    out.units.forEach(function (u) {
      if (u.orgId && !oseen[u.orgId]) u.orgId = null;
    });
    const plseen = {};
    (Array.isArray(raw.plans) ? raw.plans : []).forEach(function (p) {
      const pl = focusSanitizePlan(p);
      if (!pl || plseen[pl.id]) return;
      plseen[pl.id] = 1;
      out.plans.push(pl);
    });
    out.plans.forEach(function (p) {
      if (p.orgId && !oseen[p.orgId]) p.orgId = null;
    });
    out.units.forEach(function (u) {
      if (u.planId && !plseen[u.planId]) u.planId = null;
    });
    // 归档（T151）：读入按清空时刻倒序、去重、截断；归档记录不参与现场引用校验（纯快照）
    const arseen = {};
    (Array.isArray(raw.archive) ? raw.archive : []).forEach(function (a) {
      const rec = focusSanitizeArchiveRecord(a);
      if (!rec || arseen[rec.id]) return;
      arseen[rec.id] = 1;
      out.archive.push(rec);
    });
    out.archive.sort(function (a, b) { return b.clearedAt - a.clearedAt; });
    if (out.archive.length > FOCUS_ARCHIVE_MAX) out.archive.length = FOCUS_ARCHIVE_MAX;
    // 警告关闭态（T152）：只在「确有其事」时保留 —— 已逾期 id 必须仍指向一个计划节点（否则下次仍会提示）
    out.warnClosed = focusSanitizeWarnClosed(raw.warnClosed);
    out.warnClosed.expired = out.warnClosed.expired.filter(function (id) { return !!oseen[id]; });
    const sq = raw.seq && typeof raw.seq === 'object' ? raw.seq : {};
    FOCUS_LEVEL_KEYS.forEach(function (k) {
      const n = Number(sq[k]);
      out.seq[k] = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    });
    // 计数器与现存节点取齐：同层最小空缺由 focusNextSeq 现场计算，
    // 历史状态里虚高的 seq 归位到实际最大番号（删除过的旧数据不再跳号）。
    let maxUnit = 0;
    out.units.forEach(function (u) {
      const n = Number(u && u.seq);
      if (Number.isFinite(n) && n > maxUnit) maxUnit = Math.floor(n);
    });
    out.seq.unit = maxUnit;
    FOCUS_ORG_LEVELS.forEach(function (lv) {
      let max = 0;
      out.orgs.forEach(function (o) {
        const n = Number(o && o.seq);
        if (o && o.level === lv && Number.isFinite(n) && n > max) max = Math.floor(n);
      });
      out.seq[lv] = max;
    });
    const aid = raw.activeId == null ? null : String(raw.activeId);
    out.activeId = aid && seen[aid] ? aid : (out.chains[0] ? out.chains[0].id : null);
    return out;
  }

  function focusCloneState(state) {
    return focusSanitizeState(state);
  }

  function focusFindChain(state, id) {
    const sid = String(id);
    return ((state && state.chains) || []).filter(function (c) { return c && c.id === sid; })[0] || null;
  }

  function focusActiveChain(state) {
    if (!state || !state.chains || !state.chains.length) return null;
    return focusFindChain(state, state.activeId) || state.chains[0];
  }

  function focusFindOrg(state, id) {
    const sid = String(id);
    return ((state && state.orgs) || []).filter(function (o) { return o && o.id === sid; })[0] || null;
  }

  function focusFindUnit(state, id) {
    const sid = String(id);
    return ((state && state.units) || []).filter(function (u) { return u && u.id === sid; })[0] || null;
  }

  function focusFindPlan(state, id) {
    const sid = String(id);
    return ((state && state.plans) || []).filter(function (p) { return p && p.id === sid; })[0] || null;
  }

  function focusMainChain(state) {
    return ((state && state.chains) || []).filter(function (c) { return c && c.tier === FOCUS_TIER_MAIN; })[0] || null;
  }

  // 番号标签（风味**关**的唯一口径：符号前缀 + 序号；风味开不再输出任何符号，见焦点两标签函数）
  function focusSeqLabel(level, seq) {
    const prefix = FOCUS_SEQ_KEYS[level] || '#';
    const v = Number(seq);
    return prefix + (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  }

  // 中文序数（t41）：1..9999 → 一 / 二 / 三 / 十 / 十一 / 二十 / 二十一 / 九十九 …
  // 非法序号（<=0、非数字、非整数、>9999）一律返回 ''——调用方据此去掉「第」前缀降级，绝不输出「第undefined」。
  function focusChineseNumber(seq) {
    const n = Number(seq);
    if (!Number.isFinite(n) || Math.floor(n) !== n || n <= 0 || n > 9999) return '';
    const digits = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    const units = ['', '十', '百', '千'];
    if (n < 10) return digits[n];
    if (n < 20) return '十' + (n % 10 ? digits[n % 10] : '');
    const s = String(n);
    let out = '';
    let pendingZero = false;
    for (let i = 0; i < s.length; i++) {
      const d = Number(s.charAt(i));
      const u = s.length - 1 - i;
      if (d === 0) { if (out) pendingZero = true; continue; }
      if (pendingZero) { out += digits[0]; pendingZero = false; }
      out += digits[d] + units[u];
    }
    return out;
  }

  // 序号能否作为「第N…」前缀：正整数且为整数（非整数/0/负数/NaN 均降级为不带序数前缀）
  function focusSeqOrdinalOk(seq) {
    const v = Number(seq);
    return Number.isFinite(v) && Math.floor(v) === v && v > 0;
  }

  // 单元行标题（t41）：
  //   风味关（回归护栏，逐字同 2.1.1）：`#<序号> · <名称>`
  //   风味开：`第<阿拉伯数字序号><单元层级名> · <名称>`，例「第82任务单元 · 名称」；序号非法 → 去掉序数前缀
  function focusUnitLabel(unit, settings) {
    if (!unit) return focusSeqLabel('unit', 0);
    const st = settings || focusDefaultSettings();
    const nm = unit.name || unit.taskText;
    if (!st.flavor) {
      const base = focusSeqLabel('unit', unit.seq);
      return base + (nm ? ' · ' + nm : '');
    }
    const names = (st && st.levelNames) || {};
    const levelName = names.unit || focusDefaultSettings().levelNames.unit;
    const head = (focusSeqOrdinalOk(unit.seq) ? '第' + String(Math.floor(Number(unit.seq))) : '') + levelName;
    return nm ? head + ' · ' + nm : head;
  }

  // 编制行标题（t41）：
  //   风味关（回归护栏，逐字同 2.1.1）：`<符号><序号> <名称>`，例「◆1 总目标」
  //   风味开：`第<中文序数><层级名> · <名称>`，例「第一任务集团 · 总目标」；序号非法 → 去掉序数前缀
  //   风味开时不再输出番号符号（◆/▲/●）——符号只属于风味关口径（focusSeqLabel）
  function focusOrgLabel(org, settings) {
    if (!org) return '';
    const st = settings || focusDefaultSettings();
    const nm = org.name || '';
    if (!st.flavor) {
      const base = focusSeqLabel(org.level, org.seq);
      return base + (nm ? ' ' + nm : '');
    }
    const names = (st && st.levelNames) || {};
    const levelName = names[org.level] || org.level;
    const ord = focusChineseNumber(org.seq);
    const head = (ord ? '第' + ord : '') + levelName;
    return nm ? head + ' · ' + nm : head;
  }

  // 单元类型标签（t41）：未知/空 typeKey 归一到 'focus'（标签文本随之回退默认「专注」）
  function focusUnitTypeKey(unit) {
    const key = String((unit && unit.typeKey) || '');
    return FOCUS_TYPE_KEYS.indexOf(key) >= 0 ? key : FOCUS_TYPE_KEYS[0];
  }

  // 类型标签文本：取 settings.typeNames[typeKey]；空值/未知键回退默认「专注」（与风味开关无关，两种模式都显示）
  function focusUnitTypeLabel(unit, settings) {
    const st = settings || focusDefaultSettings();
    const names = (st && st.typeNames) || {};
    const key = focusUnitTypeKey(unit);
    const txt = names[key] == null ? '' : String(names[key]);
    if (txt) return txt;
    const def = focusDefaultSettings().typeNames;
    return def[key] || def.focus;
  }

  function focusWorkLabel(n) {
    return focusSeqLabel('unit', n);
  }

  function focusIsPrecedent(precedents, behavior) {
    const b = focusNormalizeBehavior(behavior);
    if (!b) return null;
    return ((precedents || [])).filter(function (p) {
      return p && focusNormalizeBehavior(p.behavior) === b;
    })[0] || null;
  }

  function focusReservationRemainingMs(reservation, now) {
    if (!reservation) return 0;
    return Math.max(0, Number(reservation.deadline) - (Number(now) || 0));
  }

  function focusIsReservationOpen(reservation, now) {
    return !!reservation && focusReservationRemainingMs(reservation, now) > 0;
  }

  function focusUnitRemainingMs(current, now) {
    if (!current) return 0;
    const end = (Number(current.startedAt) || 0) + (Number(current.plannedMin) || 0) * 60000;
    return Math.max(0, end - (Number(now) || 0));
  }

  function focusCanComplete(current, now) {
    return !!current && focusUnitRemainingMs(current, now) <= 0;
  }

  function focusIsTypeKey(k) {
    return FOCUS_TYPE_KEYS.indexOf(String(k)) >= 0;
  }

  // ---------------- 纯函数：层次类型（严格四级） ----------------

  // 层次由节点自身的显式类型决定：单元看 units（恒为 unit），其余看 org.level ∈ group/corps/army。
  // 归属关系恒为「子级 rank + 1 = 父级 rank」，不再靠父级槽位（如「挂在组下所以是单元」）推断。
  function focusIsLevelKey(level) {
    return FOCUS_LEVEL_KEYS.indexOf(String(level)) >= 0;
  }

  function focusIsOrgLevel(level) {
    return FOCUS_ORG_LEVELS.indexOf(String(level)) >= 0;
  }

  function focusLevelRank(level) {
    const r = FOCUS_LEVEL_RANK[String(level)];
    return r == null ? -1 : r;
  }

  function focusLevelAtRank(rank) {
    const r = Math.floor(Number(rank));
    if (!Number.isFinite(r) || r < 0 || r >= FOCUS_LEVEL_KEYS.length) return null;
    return FOCUS_LEVEL_KEYS[r];
  }

  // 上一级 / 下一级（四级之外或无可上升层次 → null）
  function focusParentLevelOf(level) {
    const r = focusLevelRank(level);
    return r < 0 ? null : focusLevelAtRank(r + 1);
  }

  function focusChildLevelOf(level) {
    const r = focusLevelRank(level);
    return r <= 0 ? null : focusLevelAtRank(r - 1);
  }

  // 能否把 childLevel 的节点编入 parentLevel 的节点：须恰为上一级（单元→组、组→群、群→集团）
  function focusCanAttach(childLevel, parentLevel) {
    const c = focusLevelRank(childLevel);
    const p = focusLevelRank(parentLevel);
    return c >= 0 && p >= 1 && p === c + 1;
  }

  // 节点显式层次：单元 → 'unit'；org → 其 level；不存在 → null
  function focusNodeLevel(state, id) {
    if (focusFindUnit(state, id)) return 'unit';
    const org = focusFindOrg(state, id);
    return org ? org.level : null;
  }

  // 组合产物的层次 = 成员最高层 + 1（单元→组、组→群、群→集团）；已是集团 → null
  function focusCombineLevelOf(state, ids) {
    let max = -1;
    (Array.isArray(ids) ? ids : []).forEach(function (id) {
      const r = focusLevelRank(focusNodeLevel(state, id));
      if (r > max) max = r;
    });
    return max < 0 ? null : focusLevelAtRank(max + 1);
  }

  // 「完成单元」：计时已结束、已成流水（units 流水里 endedAt > 0）。
  // 未完成单元尚未入流水（仍在计划层），完成度是自评、不入判据。
  function focusUnitDone(unit) {
    return !!(unit && Number(unit.endedAt) > 0);
  }

  // 「计划层待转正」：计划模式创建、尚未转正 → 仍在待转正流程；转正后即为「已完成层次」。
  function focusOrgPending(org) {
    return !!(org && org.fromPlan && !org.formalized);
  }

  // 节点是否「已完成」：完成单元 / 已完成层次（已转正或非计划创建）。计划层待转正 → 未完成。
  function focusNodeDone(state, id) {
    const unit = focusFindUnit(state, id);
    if (unit) return focusUnitDone(unit);
    const org = focusFindOrg(state, id);
    return !!org && !focusOrgPending(org);
  }

  // 「计划层已逾期」（T150）：计划模式创建、未转正、且过截止日期已被结算 ⇒ 任务链已清空。
  function focusOrgExpired(org) {
    return !!(org && org.fromPlan && !org.formalized && org.expiredAt);
  }

  // 节点的文字状态（只用文字区分层次性质，不用颜色/图标）：计划中 / 已逾期 / 已完成 / ''（未知）
  function focusOrgStateLabel(org) {
    if (!org) return '';
    if (focusOrgExpired(org)) return '已逾期 · 任务链已清空';
    return focusOrgPending(org) ? '计划中' : '已完成';
  }

  // 组合准备度：成员全部为已完成节点 → 免计划模式即可组合（产物为「已完成层次」）；
  // 否则须计划模式（或显式 force），并给出未完成成员清单。
  function focusCombineReadiness(state, ids) {
    const list = (Array.isArray(ids) ? ids : []).map(String);
    const pending = list.filter(function (id) { return !focusNodeDone(state, id); });
    return {
      ok: list.length > 0 && pending.length === 0,
      allDone: list.length > 0 && pending.length === 0,
      done: list.length - pending.length,
      total: list.length,
      pending: pending
    };
  }

  // 子树内「未完成」清单（转正判据）：未结束的单元 + 仍是计划层未转正的下级节点。
  // 组 → 直接下级单元；群/集团 → 递归到单元；返回 {kind,id,level,label} 便于给原因文案。
  function focusIncompleteUnder(state, orgId) {
    const st = state || {};
    const out = [];
    const seen = {};
    const walk = function (pid) {
      const key = String(pid);
      if (seen[key]) return;
      seen[key] = 1;
      ((st.units) || []).forEach(function (u) {
        if (!u || String(u.orgId == null ? '' : u.orgId) !== key) return;
        if (focusUnitDone(u)) return;
        out.push({ kind: 'unit', id: String(u.id), level: 'unit', label: focusUnitLabel(u, st.settings) });
      });
      ((st.orgs) || []).forEach(function (o) {
        if (!o || String(o.parentId == null ? '' : o.parentId) !== key) return;
        if (focusOrgPending(o)) {
          out.push({ kind: 'org', id: String(o.id), level: String(o.level), label: focusOrgLabel(o, st.settings) });
        }
        walk(o.id);
      });
    };
    walk(orgId);
    return out;
  }

  // 转正入口的可用性与文案：条件不满足时给出原因（need_fill / need_done_units）
  function focusFormalizeHint(chk) {
    if (!chk) return '';
    if (chk.reason === 'need_fill') {
      return '转正需 ' + Number(chk.need || 1) + ' 个下级（现有 ' + Number(chk.childCount || 0) + '）';
    }
    if (chk.reason === 'need_done_units') {
      const n = (chk.pending || []).length;
      return '转正需下级全部完成（未完成 ' + n + ' 项）';
    }
    return '';
  }

  // 同层级最小空缺番号：删除编制后复用；已有节点番号不变、同层不重号
  function focusNextSeq(state, level) {
    const lv = String(level);
    const used = {};
    if (lv === 'unit') {
      ((state && state.units) || []).forEach(function (u) {
        const n = Number(u && u.seq);
        if (Number.isFinite(n) && n > 0) used[Math.floor(n)] = 1;
      });
    } else if (focusIsOrgLevel(lv)) {
      ((state && state.orgs) || []).forEach(function (o) {
        if (!o || o.level !== lv) return;
        const n = Number(o.seq);
        if (Number.isFinite(n) && n > 0) used[Math.floor(n)] = 1;
      });
    } else return 0;
    let n = 1;
    while (used[n]) n += 1;
    return n;
  }

  // 现存同层最大番号（删除后同步计数器）
  function focusMaxSeq(state, level) {
    const lv = String(level);
    let max = 0;
    function take(n) {
      const v = Math.floor(Number(n));
      if (Number.isFinite(v) && v > max) max = v;
    }
    if (lv === 'unit') {
      ((state && state.units) || []).forEach(function (u) { if (u) take(u.seq); });
    } else {
      ((state && state.orgs) || []).forEach(function (o) { if (o && o.level === lv) take(o.seq); });
    }
    return max;
  }

  // ---------------- 纯函数：计划参数（新建顶层任务 / 添加子级 共用同一校验） ----------------

  // 最小下级数：仅接受 1..99 整数；越界收敛、非法回退默认
  function focusNormalizeMinChildCount(v, dflt) {
    const d = Number(dflt);
    const def = Number.isFinite(d)
      ? Math.min(FOCUS_MIN_CHILD_MAX, Math.max(FOCUS_MIN_CHILD_MIN, Math.floor(d)))
      : FOCUS_MIN_CHILD_MIN;
    if (v == null || String(v).trim() === '') return def;
    const n = Number(v);
    if (!Number.isFinite(n)) return def;
    return Math.min(FOCUS_MIN_CHILD_MAX, Math.max(FOCUS_MIN_CHILD_MIN, Math.floor(n)));
  }

  function focusMinChildCountValid(v) {
    if (v == null || String(v).trim() === '') return false;
    const n = Number(v);
    return Number.isFinite(n) && Math.floor(n) === n && n >= FOCUS_MIN_CHILD_MIN && n <= FOCUS_MIN_CHILD_MAX;
  }

  // 截止日期：接受毫秒时间戳（number / ≥10 位数字串）、Date、'YYYY-MM-DD'（当日 23:59:59 本地）。
  // 非法一律 → null（'2024-02-31'、'abc'、0、负数均视为非法）。
  function focusNormalizeDueAt(v) {
    if (v == null || v === '') return null;
    if (v instanceof Date) {
      const t = v.getTime();
      return Number.isFinite(t) ? Math.floor(t) : null;
    }
    if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? Math.floor(v) : null;
    const s = String(v).trim();
    if (/^\d{10,}$/.test(s)) {
      const n = Number(s);
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
    }
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const dt = new Date(y, mo - 1, d, 23, 59, 59, 0);
    if (!Number.isFinite(dt.getTime())) return null;
    // 拒绝 2 月 31 日这类被 Date 顺延的假日期
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return dt.getTime();
  }

  function focusDueDateValid(v) {
    if (v == null || v === '') return true;   // 截止日期可选
    return focusNormalizeDueAt(v) !== null;
  }

  // 计划新建表单字段：新建计划任务、添加子级两个入口共用；非法日期 → ok:false（不落库）
  function focusPlanNodeFields(raw, dfltMinChildCount) {
    const f = raw || {};
    const dueRaw = f.dueAt == null ? '' : f.dueAt;
    if (!focusDueDateValid(dueRaw)) return { ok: false, reason: 'bad_due' };
    return {
      ok: true,
      name: String(f.name == null ? '' : f.name).trim(),
      dueAt: focusNormalizeDueAt(dueRaw),
      minChildCount: focusNormalizeMinChildCount(f.minChildCount, dfltMinChildCount)
    };
  }

  // 统一「编入 / 改父」：层次由节点显式类型判定，父级须恰为上一级。
  // 单元 → 任务组；组 → 群；群 → 集团；集团不可再向上。根级（无父级）始终允许。
  function focusAttachNodes(state, nodeIds, parentId, now) {
    const next = focusCloneState(state);
    const ids = Array.isArray(nodeIds) ? nodeIds.map(String) : [];
    if (!ids.length) return { ok: false, reason: 'empty_selection', state: next };
    let parent = null;
    if (parentId != null && parentId !== '') {
      parent = focusFindOrg(next, parentId);
      if (!parent) return { ok: false, reason: 'bad_parent', state: next };
    }
    const t = Number(now) || 0;
    const touched = [];
    const skipped = [];
    ids.forEach(function (id) {
      const level = focusNodeLevel(next, id);
      if (!level) { skipped.push(id); return; }
      if (parent) {
        if (!focusCanAttach(level, parent.level)) { skipped.push(id); return; }
        if (id === parent.id || focusIsAncestorOrg(next, id, parent.id)) { skipped.push(id); return; }
      }
      const unit = focusFindUnit(next, id);
      if (unit) {
        unit.orgId = parent ? parent.id : null;
        touched.push(unit.id);
        return;
      }
      const org = focusFindOrg(next, id);
      org.parentId = parent ? parent.id : null;
      org.updatedAt = t;
      touched.push(org.id);
    });
    if (!touched.length) return { ok: false, reason: 'bad_parent', state: next, skipped: skipped };
    return { ok: true, state: next, touched: touched, skipped: skipped };
  }

  // ---------------- 纯函数：层级结构规范 / 树杈引导 / 归属 ----------------

  // 2.2.0：专注链回滚 2.0 简洁风——层次只由「结构」区分，不再由颜色区分。
  // 保留的规范字段刻意只留可验证的结构属性（层级、序、四级次序）；
  // 符号（# ● ▲ ◆）仍由 FOCUS_SEQ_KEYS 提供（只作番号前缀；t41 起风味开时连符号一起下线），
  // 字号/字重/彩色描边/底色一律不进 DOM（彩色层级视觉见 docs/2.2.0 回滚说明）。
  const FOCUS_LEVEL_VISUAL_KEYS = ['rank', 'order'];
  const FOCUS_LEVEL_VISUAL_ORDER = ['unit', 'group', 'corps', 'army'];

  const FOCUS_LEVEL_VISUALS = (function () {
    const out = {};
    FOCUS_LEVEL_VISUAL_ORDER.forEach(function (lv, i) {
      out[lv] = { level: lv, rank: FOCUS_LEVEL_RANK[lv], order: i };
      out[lv].name = focusDefaultSettings().levelNames[lv];
    });
    return out;
  })();

  function focusLevelVisual(level) {
    return FOCUS_LEVEL_VISUALS[String(level)] || null;
  }

  // 两层结构差异项数（验收：任意两层 ≥ 1 项不同）；未知层次返回 -1
  function focusLevelVisualDelta(a, b) {
    const va = focusLevelVisual(a);
    const vb = focusLevelVisual(b);
    if (!va || !vb) return -1;
    if (va === vb) return 0;
    let n = 0;
    FOCUS_LEVEL_VISUAL_KEYS.forEach(function (k) { if (va[k] !== vb[k]) n += 1; });
    return n;
  }

  // ---------------- 纯函数：树杈引导（2.0 简洁风的层级表达） ----------------

  // 树杈字符集（半角无衬线 + 等宽兜底都能正确显示；不依赖颜色）
  const FOCUS_TREE_GUIDE_VERT = '│';       // 父级竖线：祖先层「还有下文」
  const FOCUS_TREE_GUIDE_GAP = '\u00A0';   // 祖先层没有下文 → 留白（不换行空格：HTML 不会把它折叠掉，缩进才不会错位）
  const FOCUS_TREE_GUIDE_BRANCH = '├'; // 同级分支：本行不是最后一个兄弟
  const FOCUS_TREE_GUIDE_LAST = '└';   // 同级分支：本行是最后一个兄弟

  // 树杈缩进步长（t27，渲染端唯一真源）：每层固定 14px。渲染端把它写成树容器的 CSS 变量
  // --focus-tree-indent / data-indent-step，行上写 data-indent = depth * 步长；
  // 引导线字符的列宽由字符本身保证（chars = 2*(depth+1)），故视觉缩进与字符缩进一致递进。
  const FOCUS_TREE_INDENT_PX = 14;

  // 每一级占 2 个字符（竖线/留白 + 空格），末段是「1 个分支字符 + 短横」，
  // 故整条引导线的宽度 = 2 * (层级 + 1) 个字符：缩进天然按层级递进。
  // chain 的末位 = 本行自身（true → └ 是最后一个兄弟，false → ├ 还有下文），
  // 前面各位 = 祖先层是否仍有下文（true → │ 实线，false → 留白）。
  function focusTreeGuideLine(chain) {
    const c = Array.isArray(chain) ? chain : [];
    if (!c.length) return FOCUS_TREE_GUIDE_BRANCH + '─';
    let s = '';
    for (let i = 0; i < c.length - 1; i++) {
      s += String(c[i] ? FOCUS_TREE_GUIDE_VERT : FOCUS_TREE_GUIDE_GAP) + ' ';
    }
    s += (c[c.length - 1] ? FOCUS_TREE_GUIDE_LAST : FOCUS_TREE_GUIDE_BRANCH) + '─';
    return s;
  }

  // 树行 → 每个祖先位的「是否还有下文」链：父级竖线可见，本条是分支（├ / └）
  //
  // 渲染端树杈契约（t27，对齐大纲软件的分层缩进与连续引导线）：
  //   · 缩进步长统一：渲染端每层固定 FOCUS_TREE_INDENT_PX（14px，树容器 CSS 变量
  //     --focus-tree-indent），行上只暴露 data-depth / data-indent，不得各行写不同 padding 数字。
  //   · 连续无断口：chain[d]=true 表示第 d 层祖先「还有下文」，text 对应列已是 '│'（竖线连续到
  //     本级分支），false 列为 '\u00A0'（留白）；渲染端必须原样输出 text，不得改写字符。
  //   · 末位收口：last=true → chain 末位 '└'（本级最后一个兄弟，不再向下延伸）；false → '├'。
  //   · 折叠不残留：本函数只接收「已按折叠过滤后的可见行」，父级折叠后其子树不参与 lastAt 判定，
  //     上层末位自然收口，故不残留悬空竖线（渲染端不得自行按全量行计算引导）。
  //   · 同级对齐：同 depth 行前缀列数与步长完全一致（chars = 2*(depth+1)，等宽字体下对齐）。
  //   输出契约保持 {depth,last,chain,text,chars} 不变（单测直接读 text/chars）。
  function focusTreeGuides(rows) {
    const list = Array.isArray(rows) ? rows : [];
    // 跳过自己的子孙后，同层还有下一个兄弟 → 本条不是「最后一个兄弟」
    const lastAt = function (i, list2) {
      const r = list2[i] || {};
      if (r.id == null) return true;
      const depth = Number(r.depth) || 0;
      for (let k = i + 1; k < list2.length; k++) {
        const d = Number(list2[k].depth) || 0;
        if (d < depth) return true;
        if (d === depth) return false;
      }
      return true;
    };
    const out = new Array(list.length);
    // lines[d]：第 d 层「还有下文」→ 其子树内的行要画竖线 │
    // 关键一：只跟踪「该层的代表节点」（上一次出现在该层的行）是否有后续兄弟；
    // 关键二：遍历到更浅的一层时，更深各层立即闭合（留空），不能沿用上一棵子树的竖线。
    const lines = [];
    let prevDepth = 0;
    for (let i = 0; i < list.length; i++) {
      const r = list[i] || {};
      const depth = Number(r.depth) || 0;
      const last = lastAt(i, list);
      if (depth < prevDepth) {
        for (let d = depth + 1; d <= prevDepth; d++) lines[d] = false;
      }
      const chain = [];
      // 祖先层（0..depth-1）取各自代表节点是否还有下文；本行位取分支字符
      for (let d = 0; d < depth; d++) chain.push(!!lines[d]);
      chain.push(last);
      lines[depth] = !last;
      prevDepth = depth;
      const text = focusTreeGuideLine(chain);
      out[i] = {
        depth: depth,
        last: !!last,
        chain: chain,
        text: text,
        chars: text.length
      };
    }
    return out;
  }

  // t41：主线「层次徽标」chip（渲染函数、元素函数、设置开关三者）已整体删除，此位留作删除依据说明。
  // 层级名改由行标题承担：风味开 → 「第一任务集团 · 总目标」（focusOrgLabel）；
  // 风味关 → 番号符号 + 名称（focusSeqLabel）。此处不留任何 chip 纯函数（不留死代码，参照 t24 先例）。

  // ---------------- 纯函数：两段式第二段（字段面板） ----------------

  // 展开控件主键：单元 / 编制各自独立展开
  function focusTreeExpandKey(node) {
    const n = node || {};
    return String(n.kind) + ':' + String(n.id);
  }

  // 展开行第二段的「字段名 + 值」清单。这一段的取值口径固定（自检与单测都读它）：
  //   起止时间 span     = 值里必含 '→'
  //   平均完成度 span   = 含 '%'
  //   是否计划中 span   = 以 '是' / '否' 开头
  //   计划截止日期 span = 未设置时为 '未设置'
  // 数据全部来自既有纯函数：focusOrgAggregates（任务书里的 focusOrgStats）、
  // focusNextLevelCount、focusChildLevelOf、focusFmtTs、focusFmtDur。
  //
  // t27 口径（渲染端结构升级，本条链的键名与取值逐字不变）：
  //   · title 只放「主体名称」，不再拼 '单元 #N · 链名' / '第 X 层 · 层次名' 这类层级前缀；
  //   · 番号与层次名各走独立字段：seqText（单元 '#N'；编制 '符号+番号'，如 '▲1'）、
  //     levelText（单元为空串；编制为层次名，如 '任务组'）——渲染端用独立元素承载，不得混入 title；
  //   · fields 里「是否计划中」「计划截止日期」两行由 focusExpandTagViews 提升为标签，
  //     其余字段由 focusExpandModuleViews 模块卡化（两者都只从 fields 派生）。
  //
  // t36 口径（归属单一渲染点，两处互斥）：已编入单元**不带**「归属」字段行——它的归属文本由渲染端
  // `.focus-tree-expand-attr`（守卫 attached，已编入才渲染）承载；未编入单元没有 attr 行，归属改由
  // 本函数的字段行 `['归属', '未编入']` 承载。二者永不同时出现 → DOM 中每个单元展开面板里「归属」
  // 恰好一次（t26 F1 判红正是字段行 + attr 行双渲染；t25:attribution-* 三条断言与本口径同源：
  // 已编入 `attrLines===1` 且模块卡无「归属」键；未编入 `attrLines===0` 且模块卡给「归属：未编入」）。
  // 本函数的 parent 字段仍然照给（focusParentAttribution 的实体，不含「归属 」前缀），
  // 供渲染端与调用点按契约取用；节点层级语义、其余字段键名与取值不变。
  function focusTreeExpandFields(state, node) {
    const st = state || focusDefaultState();
    const n = node || {};
    const settings = st.settings || {};
    const parent = n.parent || (n.id != null ? focusParentAttribution(st, n.id) : null);
    if (n.kind === 'unit') {
      const u = n.unit || {};
      const useq = Number(u.seq) || 0;
      const unitFields = [
        ['起止时间', focusFmtTs(u.startedAt) + ' → ' + focusFmtTs(u.endedAt)],
        ['总时间', focusFmtDur(u.actualMin) + '（实际）/ ' + focusFmtDur(u.plannedMin) + '（计划）'],
        ['完成度', String(Number(u.completion) || 0) + '%']
      ];
      // t36：归属字段行**只在未编入时**出现（此时渲染端不渲 attr 行，见 focusTreeExpandPanelEl）。
      // 已编入单元不带此键——否则面板里「归属」会出现两次（t26 F1）。
      if (!(parent && parent.attached)) {
        unitFields.push(['归属', String((parent && parent.text) || '未编入')]);
      }
      return {
        kind: 'unit',
        title: String(u.name == null ? '' : u.name) || '未命名单元',
        seqText: '#' + useq,
        levelText: '',
        fields: unitFields,
        parent: parent
      };
    }
    const org = n.org || {};
    const agg = n.aggregates || focusOrgAggregates(st, n.id);
    const nextCount = focusNextLevelCount(st, n.id);
    const childLevel = focusChildLevelOf(org.level);
    const names = settings.levelNames || {};
    const childName = names[childLevel] || childLevel || '';
    const expired = focusOrgExpired(org);
    const planned = !!(org.fromPlan && !org.formalized) && !expired;
    const needN = Math.max(1, Number(org.minChildCount) || 1);
    const vis = focusLevelVisual(org.level);
    return {
      kind: 'org',
      title: String(org.name == null ? '' : org.name) || '未命名层次',
      seqText: String(FOCUS_SEQ_KEYS[org.level] || '') + (Number(org.seq) || 0),
      levelText: String((vis && vis.name) || org.level),
      fields: [
        ['起止时间', agg.unitCount ? (focusFmtTs(agg.startAt) + ' → ' + focusFmtTs(agg.endAt)) : '暂无（无下级单元）'],
        ['总时间', focusFmtDur(agg.totalMin)],
        ['平均完成度', agg.unitCount ? String(agg.avgCompletion) + '%' : '暂无'],
        ['下级数量', String(nextCount) + (childName ? ' 个' + childName : '')],
        ['单元数量', String(agg.unitCount) + ' 个'],
        ['是否计划中', planned ? '是 · 转正需下级全部完成（≥ ' + needN + ' 个）' : (expired ? '否（已逾期未转正 · 任务链已清空）' : '否（已完成层次）')],
        ['计划截止日期', org.dueAt ? (focusFmtTs(org.dueAt) + (expired ? '（已逾期）' : '')) : '未设置']
      ],
      parent: parent
    };
  }

  // 详情面板的「状态标签」视图（t27）：把 fields 里的「是否计划中」「计划截止日期」两行提升为标签，
  // 数据仍以 fields 为单一真源（本函数只派生，不另立取值口径）：
  //   plan 标签：text = 计划中 / 已完成层次，title = fields 原值（含「转正需下级全部完成（≥ N 个）」）
  //   due  标签：text = 截止 <时间> / 无截止日期，title = 具体时间 / 未设置截止日期
  // 单元没有这两种状态 → 空数组。渲染端：span.focus-tree-expand-tag[data-kind="plan"|"due"]。
  function focusExpandTagViews(info) {
    const it = info || {};
    if (it.kind !== 'org') return [];
    const byKey = {};
    const list = Array.isArray(it.fields) ? it.fields : [];
    list.forEach(function (f) {
      if (f) byKey[String(f[0])] = String(f[1] == null ? '' : f[1]);
    });
    const planVal = byKey['是否计划中'] || '';
    const dueVal = byKey['计划截止日期'] || '';
    const planned = planVal.charAt(0) === '是';
    const hasDue = !!dueVal && dueVal !== '未设置';
    return [
      {
        kind: 'plan',
        key: '是否计划中',
        text: planned ? '计划中' : '已完成层次',
        title: planned ? planVal : '已完成层次（正式层次）'
      },
      {
        kind: 'due',
        key: '计划截止日期',
        text: hasDue ? '截止 ' + dueVal : '无截止日期',
        title: hasDue ? dueVal : '未设置截止日期'
      }
    ];
  }

  // 模块卡视图（t27）：fields 去掉已提升为标签的两行，其余按顺序进模块卡（Linear 风并列块）。
  function focusExpandModuleViews(info) {
    const it = info || {};
    const tagKeys = focusExpandTagViews(it).map(function (t) {
      return t.key;
    });
    const list = Array.isArray(it.fields) ? it.fields : [];
    return list
      .filter(function (f) {
        return f && tagKeys.indexOf(String(f[0])) === -1;
      })
      .map(function (f) {
        return { key: String(f[0]), val: String(f[1] == null ? '' : f[1]) };
      });
  }

  // ---------------- 纯函数：归属可见性 ----------------

  // 归属可见性：子项挂在哪个父级下（父级层次符号 + 番号 + 名称）；未编入也返回一条 attached:false。
  // 返回契约：text 是「归属文案实体」，**不含「归属 」前缀**——已编入＝父级标签（如 '●1 写作'），
  // 未编入＝'未编入'；需要前缀的展示点自行拼接。
  // t36 单一渲染点（全仓唯一前缀处）：focusTreeExpandPanelEl 的 `.focus-tree-expand-attr`，
  // 形如「归属 ●1 写作」——**仅已编入（attached）时渲染**。未编入节点不渲染该行：单元由
  // focusTreeExpandFields 的字段行 ['归属','未编入'] 承载（无前缀），因此 DOM 中每个单元展开面板里
  // 「归属」恰好一次（t26 F1：字段行 + attr 行同时出现即判红）。其余调用点按本契约取用（只取 text，
  // 不得再拼前缀，也不得重新引入第二个展示点）。
  // 归属恒由节点自身的显式类型 + parentId/orgId 决定，跨层级编入后立即反映（纯函数无缓存）。
  function focusParentAttribution(state, nodeId) {
    const st = state || {};
    const id = String(nodeId == null ? '' : nodeId);
    const unit = focusFindUnit(st, id);
    const org = unit ? null : focusFindOrg(st, id);
    if (!unit && !org) return null;
    const selfLevel = unit ? 'unit' : String(org.level);
    const parentId = unit ? (unit.orgId || null) : (org.parentId || null);
    const parent = parentId ? focusFindOrg(st, parentId) : null;
    if (!parent) {
      return {
        level: selfLevel, attached: false, parentId: null, parentLevel: null,
        parentSymbol: '·', parentSeq: 0, parentName: '', parentLabel: '', text: '未编入'
      };
    }
    const label = focusOrgLabel(parent, st.settings);
    return {
      level: selfLevel, attached: true, parentId: parent.id, parentLevel: String(parent.level),
      parentSymbol: FOCUS_SEQ_KEYS[String(parent.level)] || '', parentSeq: Number(parent.seq) || 0,
      parentName: String(parent.name == null ? '' : parent.name),
      parentLabel: label, text: label
    };
  }

  // ---------------- 纯函数：悬浮提醒（任意视图可见的剩余时间） ----------------

  // 当前应显示的悬浮提醒：专注/侦查进行中优先，其次预约保留中；都没有则 visible:false。
  // 与 focusTickPlan 同源取数（focusUnitRemainingMs / focusReservationRemainingMs），
  // 但不读 currentView，因此任何视图下都能显示；DOM 落地见 focusReminderSync。
  function focusReminderInfo(state, now) {
    const st = state || {};
    const t = Number(now) || 0;
    const settings = st.settings || {};
    const chains = Array.isArray(st.chains) ? st.chains : [];
    const active = chains.filter(function (c) {
      return c && (c.status === 'running' || c.status === 'scouting') && c.current;
    })[0] || null;
    if (active) {
      const cur = active.current;
      const remain = focusUnitRemainingMs(cur, t);
      const isScout = String(cur.typeKey) === 'scout' && !cur.promotedFromScout;
      const planned = Number(cur.plannedMin) || 0;
      const elapsed = Math.max(0, planned * 60000 - remain);
      const typeNames = settings.typeNames || {};
      return {
        visible: true,
        mode: isScout ? 'scout' : 'focus',
        chainId: String(active.id),
        nodeId: focusUnitKey(active),
        key: focusUnitKey(active),
        level: 'unit',
        symbol: FOCUS_SEQ_KEYS.unit,
        title: isScout ? '侦查进行中' : String(typeNames[cur.typeKey] || '专注中'),
        subtitle: focusWorkLabel(focusNextSeq(st, 'unit')) +
          (cur.taskText ? ' · ' + String(cur.taskText) : ''),
        remainMs: remain,
        expired: remain <= 0,
        clock: focusFmtClock(remain),
        startedAt: Number(cur.startedAt) || 0,
        plannedMin: planned,
        elapsedMin: Math.floor(elapsed / 60000),
        progressPct: planned > 0 ? Math.min(100, Math.round(elapsed / (planned * 60000) * 100)) : 0,
        workCount: 0
      };
    }
    const reserved = chains.filter(function (c) { return c && c.status === 'reserved' && c.reservation; })[0] || null;
    if (reserved) {
      const remain = focusReservationRemainingMs(reserved.reservation, t);
      const dl = Number(reserved.reservation.deadline) || 0;
      return {
        visible: true, mode: 'reserve', chainId: String(reserved.id), nodeId: String(reserved.id),
        key: 'reserve:' + String(reserved.id) + ':' + dl, level: 'reserve', symbol: '○',
        title: '预约待就座', subtitle: '座位保留' + (dl ? '至 ' + focusFmtTs(dl) : ''),
        remainMs: remain, expired: remain <= 0, clock: focusFmtClock(remain),
        startedAt: 0, plannedMin: 0, elapsedMin: 0, progressPct: 0,
        workCount: Number(reserved.workCount) || 0
      };
    }
    return {
      visible: false, mode: null, chainId: null, nodeId: null, key: null, level: null, symbol: '',
      title: '', subtitle: '', remainMs: 0, expired: false, clock: '',
      startedAt: 0, plannedMin: 0, elapsedMin: 0, progressPct: 0, workCount: 0
    };
  }

  // ---------------- 设置（纯；风味/三三制只在设置里改） ----------------

  function focusSetTypeName(state, typeKey, name, now) {
    const next = focusCloneState(state);
    if (!focusIsTypeKey(typeKey)) return { ok: false, reason: 'bad_type', state: next };
    const s = String(name == null ? '' : name).trim();
    if (!s) return { ok: false, reason: 'empty_name', state: next };
    next.settings.typeNames[typeKey] = s;
    return { ok: true, state: next };
  }

  function focusSetLevelName(state, level, name, now) {
    const next = focusCloneState(state);
    if (FOCUS_LEVEL_KEYS.indexOf(String(level)) < 0) return { ok: false, reason: 'bad_level', state: next };
    const s = String(name == null ? '' : name).trim();
    if (!s) return { ok: false, reason: 'empty_name', state: next };
    next.settings.levelNames[level] = s;
    return { ok: true, state: next };
  }

  function focusSetFlavor(state, on) {
    const next = focusCloneState(state);
    next.settings.flavor = !!on;
    return { ok: true, state: next, flavor: next.settings.flavor };
  }

  function focusSetStructure(state, structure) {
    const next = focusCloneState(state);
    next.settings.structure = structure === 'triad' ? 'triad' : 'free';
    return { ok: true, state: next, structure: next.settings.structure };
  }

  function focusSetPlanMode(state, on) {
    const next = focusCloneState(state);
    next.planMode = !!on;
    return { ok: true, state: next, planMode: next.planMode };
  }

  // ---------------- 链（主链 / 普通） ----------------

  // 创建链；主链唯一：已有 main 时拒绝，除非 inherit 覆盖
  function focusCreateChain(state, fields, now) {
    const next = focusCloneState(state);
    const f = fields || {};
    const tier = focusSanitizeTier(f.tier);
    const unit = focusClampMinutes(f.unitMinutes != null ? f.unitMinutes : next.settings.unitMinutes);
    const t = Number(now) || 0;

    if (tier === FOCUS_TIER_MAIN && focusMainChain(next)) {
      return { ok: false, reason: 'main_exists', state: next, chain: null };
    }

    const chain = {
      id: String(f.id || focusUid('chain')),
      tier: tier,
      seatNote: String(f.seatNote == null ? '' : f.seatNote),
      unitMinutes: unit,
      status: 'idle',
      workCount: 0,
      lastUnitAt: null,
      current: null,
      reservation: null,
      awaiting: null,
      clearedAt: null,
      clearReason: '',
      inheritedFrom: null,
      createdAt: t,
      updatedAt: t
    };
    if (focusFindChain(next, chain.id)) return { ok: false, reason: 'dup_id', state: next, chain: null };

    // 从普通链继承：拷贝工作量/座位/时长
    if (f.inheritFrom) {
      const src = focusFindChain(next, f.inheritFrom);
      if (!src) return { ok: false, reason: 'not_found', state: next, chain: null };
      if (src.tier === FOCUS_TIER_MAIN || src.role === FOCUS_ROLE_RESERVE) {
        return { ok: false, reason: 'bad_inherit', state: next, chain: null };
      }
      chain.workCount = src.workCount;
      chain.seatNote = src.seatNote || chain.seatNote;
      chain.unitMinutes = src.unitMinutes || chain.unitMinutes;
      chain.lastUnitAt = src.lastUnitAt;
      chain.inheritedFrom = src.id;
    }

    next.chains.push(chain);
    if (!next.activeId) next.activeId = chain.id;
    return { ok: true, state: next, chain: chain };
  }

  // 主链入口：重新创建 | 从普通链继承（同一时间只能有一个主链）
  function focusCreateMainChain(state, opts, now) {
    const o = opts || {};
    const mode = o.mode === 'inherit' ? 'inherit' : 'fresh';
    if (focusMainChain(state)) return { ok: false, reason: 'main_exists', state: focusCloneState(state) };
    if (mode === 'inherit') {
      if (!o.fromChainId) return { ok: false, reason: 'bad_inherit', state: focusCloneState(state) };
      return focusCreateChain(state, {
        tier: FOCUS_TIER_MAIN,
        inheritFrom: o.fromChainId,
        unitMinutes: o.unitMinutes
      }, now);
    }
    return focusCreateChain(state, {
      tier: FOCUS_TIER_MAIN,
      unitMinutes: o.unitMinutes,
      seatNote: o.seatNote
    }, now);
  }

  function focusSetSeatNote(state, chainId, note, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    ch.seatNote = String(note == null ? '' : note);
    ch.updatedAt = Number(now) || 0;
    return { ok: true, state: next, chain: ch };
  }

  function focusSetUnitMinutes(state, chainId, minutes, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    ch.unitMinutes = focusClampMinutes(minutes);
    ch.updatedAt = Number(now) || 0;
    return { ok: true, state: next, chain: ch };
  }

  function focusSetActive(state, chainId) {
    const next = focusCloneState(state);
    if (!focusFindChain(next, chainId)) return { ok: false, reason: 'not_found', state: next };
    next.activeId = String(chainId);
    return { ok: true, state: next };
  }

  function focusReserve(state, chainId, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    // 预约链自身不产生预约；计数绑定其他链的预约
    if (focusIsReserveChain(ch)) return { ok: false, reason: 'reserve_chain_bound', state: next };
    if (ch.status === 'running' || ch.status === 'scouting' || ch.status === 'awaiting_verdict') {
      return { ok: false, reason: 'busy', state: next };
    }
    const t = Number(now) || 0;
    const win = (next.settings.reserveWindowMin || 15) * 60000;
    ch.reservation = { signalAt: t, deadline: t + win };
    ch.status = 'reserved';
    ch.current = null;
    ch.updatedAt = t;
    return { ok: true, state: next, chain: ch, reservation: ch.reservation };
  }

  // 预约链：其他链预约违规（窗口内未就座）→ 计数从零开始
  function focusExpireReservations(state, now) {
    const next = focusCloneState(state);
    const t = Number(now) || 0;
    let expired = [];
    let reserveReset = false;
    next.chains.forEach(function (ch) {
      if (!ch || !ch.reservation) return;
      if (focusIsReservationOpen(ch.reservation, t)) return;
      ch.reservation = null;
      if (ch.status === 'reserved') ch.status = 'idle';
      ch.updatedAt = t;
      // 任一链预约违规 → 预约链清零
      if (!focusIsReserveChain(ch)) {
        reserveReset = true;
        expired.push(ch.id);
      }
    });
    if (reserveReset) {
      const rc = focusFindChain(next, FOCUS_RESERVE_CHAIN_ID);
      if (rc && rc.workCount > 0) {
        rc.workCount = 0;
        rc.updatedAt = t;
      }
    }
    return { ok: true, state: next, expired: expired, reserveReset: reserveReset };
  }

  function focusIsReserveChain(ch) {
    return !!ch && ch.role === FOCUS_ROLE_RESERVE;
  }

  // 预约链计数 +1（由其他链预约成功后就座触发）
  function focusBumpReserveCount(state, now) {
    const next = focusCloneState(state);
    const rc = focusFindChain(next, FOCUS_RESERVE_CHAIN_ID);
    if (!rc) return { ok: false, reason: 'not_found', state: next };
    const t = Number(now) || 0;
    rc.workCount += 1;
    rc.lastUnitAt = t;
    rc.updatedAt = t;
    return { ok: true, state: next, chain: rc, label: focusWorkLabel(rc.workCount) };
  }

  // ---------------- H2：单元任务化 ----------------

  function focusSitDown(state, chainId, now, opts) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    // 预约链仅计数，不自行就座/开单元
    if (focusIsReserveChain(ch)) return { ok: false, reason: 'reserve_chain_bound', state: next };
    if (ch.status === 'running' || ch.status === 'scouting' || ch.status === 'awaiting_verdict') {
      return { ok: false, reason: 'busy', state: next };
    }
    const o = opts || {};
    const taskText = String(o.taskText == null ? '' : o.taskText).trim();
    if (!taskText) return { ok: false, reason: 'empty_task', state: next };
    const typeKey = focusIsTypeKey(o.typeKey) ? String(o.typeKey) : 'focus';
    if (typeKey === 'scout') return { ok: false, reason: 'use_scout', state: next };
    const t = Number(now) || 0;
    let minutes = ch.unitMinutes;
    if (o.minutes != null) minutes = focusClampMinutes(o.minutes);
    let hadOpenReservation = false;
    if (ch.reservation) {
      if (!focusIsReservationOpen(ch.reservation, t)) {
        ch.reservation = null;
        if (ch.status === 'reserved') ch.status = 'idle';
        // 其他链预约违规 → 预约链从零开始
        const rc = focusFindChain(next, FOCUS_RESERVE_CHAIN_ID);
        if (rc && rc.workCount > 0) {
          rc.workCount = 0;
          rc.updatedAt = t;
        }
        return { ok: false, reason: 'reservation_expired', state: next, chain: ch };
      }
      ch.reservation = null;
      hadOpenReservation = true;
    }
    ch.current = {
      typeKey: typeKey,
      taskText: taskText,
      startedAt: t,
      plannedMin: minutes,
      extendCount: 0,
      promotedFromScout: false,
      planId: o.planId == null ? null : String(o.planId)
    };
    ch.status = 'running';
    ch.updatedAt = t;
    // 其他链预约成功就座 → 预约链 +1
    if (hadOpenReservation) {
      const rc = focusFindChain(next, FOCUS_RESERVE_CHAIN_ID);
      if (rc) {
        rc.workCount += 1;
        rc.lastUnitAt = t;
        rc.updatedAt = t;
      }
      return {
        ok: true, state: next, chain: ch,
        reserveCounted: true,
        reserveLabel: rc ? focusWorkLabel(rc.workCount) : null
      };
    }
    return { ok: true, state: next, chain: ch, reserveCounted: false };
  }

  // 完成：仅计时结束；记达成+完成度+实际分钟；入 units（name 缺省=任务内容）
  function focusCompleteUnit(state, chainId, now, opts) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    if (!ch.current) return { ok: false, reason: 'no_unit', state: next };
    const t = Number(now) || 0;
    const cur = ch.current;
    if (!focusCanComplete(cur, t)) {
      return { ok: false, reason: 'timer_not_done', state: next, remainingMs: focusUnitRemainingMs(cur, t) };
    }
    const o = opts || {};
    const typeKey = cur.typeKey;
    ch.current = null;
    ch.updatedAt = t;

    // 预约链：仅计数（就座时已 +1），完成不入流水/不编制
    if (focusIsReserveChain(ch)) {
      if (ch.status === 'running') ch.status = 'idle';
      return {
        ok: true, state: next, chain: ch, kind: 'reserve',
        workCount: ch.workCount, label: focusWorkLabel(ch.workCount), unit: null
      };
    }

    if (typeKey === 'scout' && !cur.promotedFromScout) {
      if (ch.status === 'scouting') ch.status = 'idle';
      return { ok: true, state: next, chain: ch, kind: 'scout', workCount: ch.workCount, label: null, unit: null };
    }

    const achieved = o.achieved == null ? true : !!o.achieved;
    const completion = focusClampPct(o.completion == null ? (achieved ? 100 : 0) : o.completion);
    // 番号：同层最小空缺号（单元不删除，等价于递增流水）
    const unitSeq = focusNextSeq(next, 'unit');
    next.seq.unit = Math.max(Number(next.seq.unit) || 0, unitSeq);
    const actualMin = Math.max(0, Math.round((t - cur.startedAt) / 60000));
    const name = String(o.name == null ? '' : o.name).trim() || cur.taskText;
    const unit = {
      id: focusUid('unit'),
      seq: unitSeq,
      typeKey: typeKey,
      name: name,
      taskText: cur.taskText,
      chainId: ch.id,
      orgId: o.orgId == null ? null : String(o.orgId),
      planId: cur.planId || null,
      startedAt: cur.startedAt,
      endedAt: t,
      plannedMin: cur.plannedMin,
      actualMin: actualMin,
      achieved: achieved,
      completion: completion,
      promotedFromScout: !!cur.promotedFromScout
    };
    next.units.push(unit);
    ch.workCount += 1;
    ch.lastUnitAt = t;
    if (ch.status === 'running' || ch.status === 'scouting') ch.status = 'idle';
    return {
      ok: true, state: next, chain: ch, kind: typeKey, unit: unit,
      workCount: ch.workCount, label: focusSeqLabel('unit', unit.seq)
    };
  }

  function focusSetUnitName(state, unitId, name, now) {
    const next = focusCloneState(state);
    const u = focusFindUnit(next, unitId);
    if (!u) return { ok: false, reason: 'not_found', state: next };
    u.name = String(name == null ? '' : name).trim();
    return { ok: true, state: next, unit: u };
  }

  function focusScoutPromote(state, chainId, typeKey, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    if (!ch.current || ch.current.typeKey !== 'scout') return { ok: false, reason: 'not_scouting', state: next };
    if (!focusCanComplete(ch.current, now)) {
      return { ok: false, reason: 'timer_not_done', state: next, remainingMs: focusUnitRemainingMs(ch.current, now) };
    }
    const tk = String(typeKey);
    if (FOCUS_FORMAL_TYPE_KEYS.indexOf(tk) < 0) return { ok: false, reason: 'bad_type', state: next };
    const t = Number(now) || 0;
    ch.current.typeKey = tk;
    ch.current.promotedFromScout = true;
    ch.status = 'running';
    ch.updatedAt = t;
    return { ok: true, state: next, chain: ch, typeKey: tk };
  }

  function focusFlagSuspicious(state, chainId, behavior, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    const b = focusNormalizeBehavior(behavior);
    if (!b) return { ok: false, reason: 'empty_behavior', state: next };
    const prec = focusIsPrecedent(next.precedents, b);
    if (prec) return { ok: true, state: next, chain: ch, alreadyAllowed: true, precedent: prec };
    if (ch.status !== 'running' && ch.status !== 'scouting') {
      return { ok: false, reason: 'not_in_unit', state: next };
    }
    const t = Number(now) || 0;
    ch.awaiting = { behavior: b, at: t };
    ch.status = 'awaiting_verdict';
    ch.updatedAt = t;
    return { ok: true, state: next, chain: ch, alreadyAllowed: false, awaiting: ch.awaiting };
  }

  function focusResolveSuspicious(state, chainId, decision, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    if (!ch.awaiting) return { ok: false, reason: 'no_pending', state: next };
    const t = Number(now) || 0;
    const behavior = ch.awaiting.behavior;
    ch.awaiting = null;
    ch.updatedAt = t;

    if (decision === 'clear') {
      ch.workCount = 0;
      ch.current = null;
      ch.status = 'cleared';
      ch.clearedAt = t;
      ch.clearReason = behavior;
      if (ch.tier === FOCUS_TIER_MAIN) {
        const suc = focusSuccession(next, t);
        const after = suc.state || next;
        return {
          ok: true, state: after, chain: focusFindChain(after, chainId),
          decision: 'clear', behavior: behavior, successorId: suc.successorId || null, workCount: 0
        };
      }
      return { ok: true, state: next, chain: ch, decision: 'clear', behavior: behavior, successorId: null, workCount: 0 };
    }

    if (decision === 'allow') {
      const exists = focusIsPrecedent(next.precedents, behavior);
      if (!exists) {
        next.precedents.push({ id: focusUid('prec'), behavior: behavior, note: '', createdAt: t });
      }
      if (ch.current) ch.status = ch.current.typeKey === 'scout' ? 'scouting' : 'running';
      else ch.status = 'idle';
      return {
        ok: true, state: next, chain: ch, decision: 'allow', behavior: behavior,
        precedent: exists || next.precedents[next.precedents.length - 1], workCount: ch.workCount
      };
    }
    return { ok: false, reason: 'bad_decision', state: next };
  }

  function focusScoutStart(state, chainId, now, opts) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    if (ch.status === 'running' || ch.status === 'scouting' || ch.status === 'awaiting_verdict') {
      return { ok: false, reason: 'busy', state: next };
    }
    const o = opts || {};
    const taskText = String(o.taskText == null ? '' : o.taskText).trim();
    if (!taskText) return { ok: false, reason: 'empty_task', state: next };
    const t = Number(now) || 0;
    const minutes = o.minutes != null ? focusClampMinutes(o.minutes) : next.settings.scoutMinutes;
    ch.current = {
      typeKey: 'scout', taskText: taskText, startedAt: t, plannedMin: minutes,
      extendCount: 0, promotedFromScout: false,
      planId: o.planId == null ? null : String(o.planId)
    };
    ch.status = 'scouting';
    if (ch.reservation) ch.reservation = null;
    ch.updatedAt = t;
    return { ok: true, state: next, chain: ch };
  }

  function focusScoutExtend(state, chainId, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    if (!ch.current || ch.current.typeKey !== 'scout') return { ok: false, reason: 'not_scouting', state: next };
    const t = Number(now) || 0;
    ch.current.plannedMin += next.settings.scoutExtendMin;
    ch.current.extendCount += 1;
    ch.updatedAt = t;
    return { ok: true, state: next, chain: ch, minutes: ch.current.plannedMin };
  }

  function focusScoutEnd(state, chainId, now) {
    const next = focusCloneState(state);
    const ch = focusFindChain(next, chainId);
    if (!ch) return { ok: false, reason: 'not_found', state: next };
    if (!ch.current || (ch.current.typeKey !== 'scout' && !ch.current.promotedFromScout)) {
      return { ok: false, reason: 'not_scouting', state: next };
    }
    const t = Number(now) || 0;
    ch.current = null;
    if (ch.status === 'scouting') ch.status = 'idle';
    ch.updatedAt = t;
    return { ok: true, state: next, chain: ch, workCount: ch.workCount };
  }

  function focusStrongestNormal(state) {
    const normals = ((state && state.chains) || []).filter(function (c) {
      return c && c.tier === FOCUS_TIER_NORMAL && c.status !== 'cleared' && c.role !== FOCUS_ROLE_RESERVE;
    });
    if (!normals.length) return null;
    return normals.reduce(function (best, c) {
      return (!best || c.workCount > best.workCount) ? c : best;
    }, null);
  }

  // 主链崩溃 → 最强普通链继位
  function focusSuccession(state, now) {
    const next = focusCloneState(state);
    const main = next.chains.filter(function (c) {
      return c && c.tier === FOCUS_TIER_MAIN && c.status === 'cleared';
    })[0] || null;
    const best = focusStrongestNormal(next);
    if (!main || !best) return { ok: false, state: next, successorId: null, reason: main ? 'no_normal' : 'no_elite' };
    const t = Number(now) || 0;
    best.tier = FOCUS_TIER_MAIN;
    best.inheritedFrom = main.id;
    best.updatedAt = t;
    return { ok: true, state: next, successorId: best.id, fromId: main.id, workCount: best.workCount };
  }

  // ---------------- H2：统计 ----------------

  function focusDailyMinutes(state, opts) {
    const out = {};
    ((state && state.units) || []).forEach(function (u) {
      if (!u || !u.endedAt) return;
      if (opts && opts.typeKey && u.typeKey !== opts.typeKey) return;
      const day = focusYmd(u.endedAt);
      if (!day) return;
      out[day] = (out[day] || 0) + (u.actualMin || 0);
    });
    return out;
  }

  // 日均完成度（0–100）：当日已结束单元 completion 平均
  function focusDailyAvgCompletion(state, opts) {
    const sums = {};
    const counts = {};
    ((state && state.units) || []).forEach(function (u) {
      if (!u || !u.endedAt) return;
      if (opts && opts.typeKey && u.typeKey !== opts.typeKey) return;
      const day = focusYmd(u.endedAt);
      if (!day) return;
      sums[day] = (sums[day] || 0) + focusClampPct(u.completion);
      counts[day] = (counts[day] || 0) + 1;
    });
    const out = {};
    Object.keys(sums).forEach(function (d) {
      out[d] = Math.round(sums[d] / counts[d]);
    });
    return out;
  }

  function focusTrendSeries(state, days, endDateTs) {
    const n = Math.max(1, Math.min(365, Number(days) || 30));
    const end = Number(endDateTs) || Date.now();
    const map = focusDailyMinutes(state);
    const avg = focusDailyAvgCompletion(state);
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const ts = end - i * 86400000;
      const day = focusYmd(ts);
      out.push({
        date: day,
        minutes: map[day] || 0,
        avgCompletion: avg[day] == null ? null : avg[day]
      });
    }
    return out;
  }

  // ---------------- H3：编制树 / 聚合 ----------------

  function focusCreateOrg(state, fields, now) {
    const next = focusCloneState(state);
    const f = fields || {};
    const level = String(f.level || 'group');
    if (!focusIsOrgLevel(level)) return { ok: false, reason: 'bad_level', state: next };
    // 高层次任务创建须计划模式
    if (!next.planMode && !f.force) return { ok: false, reason: 'need_plan_mode', state: next };
    const t = Number(now) || 0;
    const fromPlan = f.fromPlan == null ? next.planMode : !!f.fromPlan;
    // 计划参数：最小下级数 1..99 + 合法截止日期（与「添加子级」入口共用同一校验）
    const plan = focusPlanNodeFields(f, 1);
    if (!plan.ok) return { ok: false, reason: plan.reason, state: next, org: null };
    const org = {
      id: String(f.id || focusUid('org')),
      level: level,
      seq: 0,
      name: plan.name,
      parentId: f.parentId == null || f.parentId === '' ? null : String(f.parentId),
      planId: f.planId == null ? null : String(f.planId),
      fromPlan: fromPlan,
      formalized: !fromPlan,
      dueAt: plan.dueAt,
      minChildCount: plan.minChildCount,
      createdAt: t,
      updatedAt: t
    };
    if (focusFindOrg(next, org.id)) return { ok: false, reason: 'dup_id', state: next, org: null };
    if (org.parentId) {
      const parent = focusFindOrg(next, org.parentId);
      if (!parent) return { ok: false, reason: 'bad_parent', state: next, org: null };
      // 层次严格：父级须恰为上一级（显式 level 判定，不看父级槽位）
      if (!focusCanAttach(level, parent.level)) return { ok: false, reason: 'bad_parent', state: next, org: null };
    }
    // 番号：同层级最小空缺号（删除后复用）；已有节点番号不变、同层不重号
    org.seq = focusNextSeq(next, level);
    next.seq[level] = Math.max(Number(next.seq[level]) || 0, org.seq);
    next.orgs.push(org);
    return { ok: true, state: next, org: org };
  }

  function focusRenameOrg(state, orgId, name, now) {
    const next = focusCloneState(state);
    const org = focusFindOrg(next, orgId);
    if (!org) return { ok: false, reason: 'not_found', state: next };
    org.name = String(name == null ? '' : name);
    org.updatedAt = Number(now) || 0;
    return { ok: true, state: next, org: org };
  }

  function focusDeleteOrg(state, orgId, now) {
    const next = focusCloneState(state);
    const org = focusFindOrg(next, orgId);
    if (!org) return { ok: false, reason: 'not_found', state: next };
    const removed = [];
    const stack = [String(orgId)];
    const kill = {};
    while (stack.length) {
      const id = stack.pop();
      if (kill[id]) continue;
      kill[id] = 1;
      removed.push(id);
      next.orgs.forEach(function (o) {
        if (o && o.parentId === id) stack.push(o.id);
      });
    }
    next.orgs = next.orgs.filter(function (o) { return o && !kill[o.id]; });
    next.units.forEach(function (u) {
      if (u && u.orgId && kill[u.orgId]) u.orgId = null;
    });
    // 番号回收：同层新节点复用最小空缺号（只有现存节点占号）
    FOCUS_ORG_LEVELS.forEach(function (lv) {
      next.seq[lv] = focusMaxSeq(next, lv);
    });
    return { ok: true, state: next, removed: removed };
  }

  // 单个单元编入 / 移出任务组
  function focusAssignUnit(state, unitId, orgId, now) {
    if (!focusFindUnit(state, unitId)) {
      const next = focusCloneState(state);
      return { ok: false, reason: 'not_found', state: next };
    }
    const r = focusAttachNodes(state, [unitId], orgId, now);
    if (!r.ok) return { ok: false, reason: 'bad_org', state: r.state };
    return { ok: true, state: r.state, unit: focusFindUnit(r.state, unitId) };
  }

  // 批量编入 / 移动（树内多选组合）；单元只能进任务组
  function focusAssignUnits(state, unitIds, orgId, now) {
    const r = focusAttachNodes(state, unitIds, orgId, now);
    if (!r.ok) {
      return { ok: false, reason: r.reason === 'empty_selection' ? 'empty_selection' : 'bad_org', state: r.state };
    }
    return { ok: true, state: r.state, touched: r.touched, skipped: r.skipped };
  }

  // 批量改父（树内多选组合到已有节点）：组→群、群→集团，逐级严格
  function focusReparentOrgs(state, orgIds, parentId, now) {
    const r = focusAttachNodes(state, orgIds, parentId, now);
    if (!r.ok) return { ok: false, reason: r.reason, state: r.state };
    return { ok: true, state: r.state, touched: r.touched, skipped: r.skipped };
  }

  // 组合：多选节点合成一个新节点。产物层次 = 成员最高层 + 1（单元→组、组→群、群→集团）；
  // 成员层次须一致且都能编入产物层次，否则整单失败（不留半个产物）。
  function focusCombineNodes(state, fields, now) {
    const next = focusCloneState(state);
    const f = fields || {};
    const rawIds = Array.isArray(f.ids) ? f.ids : (Array.isArray(f.nodeIds) ? f.nodeIds : []);
    const ids = rawIds.map(String);
    if (!ids.length) return { ok: false, reason: 'empty_selection', state: next };
    const levels = ids.map(function (id) { return focusNodeLevel(next, id); });
    if (levels.filter(Boolean).length !== ids.length) return { ok: false, reason: 'not_found', state: next };
    const derived = focusCombineLevelOf(next, ids);
    const level = f.level == null || f.level === '' ? derived : String(f.level);
    if (!level) return { ok: false, reason: 'no_level_up', state: next };
    if (!focusIsOrgLevel(level)) return { ok: false, reason: 'bad_level', state: next };
    const mismatch = ids.filter(function (id, i) { return !focusCanAttach(levels[i], level); });
    if (mismatch.length) return { ok: false, reason: 'member_level_mismatch', state: next };
    const parentId = f.parentId == null || f.parentId === '' ? null : String(f.parentId);
    if (parentId) {
      const parent = focusFindOrg(next, parentId);
      if (!parent) return { ok: false, reason: 'bad_parent', state: next };
      if (!focusCanAttach(level, parent.level)) return { ok: false, reason: 'bad_parent', state: next };
    }
    const t = Number(now) || 0;
    // 免计划组合（2.2.0）：成员全为已完成节点时，无需计划模式即可组合，产物是「已完成层次」
    // （fromPlan=false → formalized=true），不进入待转正流程；含未完成成员时非计划模式明确拒绝（零写入）。
    const ready = focusCombineReadiness(next, ids);
    if (!next.planMode && !f.force && !ready.allDone) {
      return {
        ok: false, reason: 'member_incomplete', state: next,
        pending: ready.pending, doneCount: ready.done, memberCount: ready.total
      };
    }
    const plan = focusPlanNodeFields(f, 1);
    if (!plan.ok) return { ok: false, reason: plan.reason, state: next };
    // 非计划模式恒为已完成层次；计划模式沿用既有语义（fromPlan 缺省 true → 计划层）
    const fromPlan = next.planMode ? (f.fromPlan == null ? true : !!f.fromPlan) : false;
    const cr = focusCreateOrg(next, {
      level: level,
      name: plan.name,
      parentId: parentId,
      planId: f.planId,
      fromPlan: fromPlan,
      force: f.force || (!fromPlan && !next.planMode),
      dueAt: plan.dueAt,
      minChildCount: plan.minChildCount
    }, t);
    if (!cr.ok) return { ok: false, reason: cr.reason, state: next };
    const ar = focusAttachNodes(cr.state, ids, cr.org.id, t);
    if (!ar.ok) return { ok: false, reason: 'member_level_mismatch', state: next };
    return { ok: true, state: ar.state, org: cr.org, level: level, touched: ar.touched };
  }

  function focusIsAncestorOrg(state, maybeAncestorId, nodeId) {
    let cur = focusFindOrg(state, nodeId);
    const guard = {};
    while (cur && cur.parentId && !guard[cur.id]) {
      guard[cur.id] = 1;
      if (cur.parentId === String(maybeAncestorId)) return true;
      cur = focusFindOrg(state, cur.parentId);
    }
    return false;
  }

  function focusUnassignedUnits(state) {
    return ((state && state.units) || []).filter(function (u) { return u && !u.orgId; });
  }

  // 直接下一级任务数：下一级由节点的显式层次决定（组 → 单元；群 → 组；集团 → 群），
  // 不看「哪个槽位有内容」——与 focusOrgCanFormalize / 树内展示同一口径。
  function focusNextLevelCount(state, orgId) {
    const org = focusFindOrg(state, orgId);
    if (!org) return 0;
    const childLevel = focusChildLevelOf(org.level);
    const childOrgs = ((state && state.orgs) || []).filter(function (o) { return o && o.parentId === orgId; });
    const childUnits = ((state && state.units) || []).filter(function (u) { return u && u.orgId === orgId; });
    if (childLevel === 'unit') return childUnits.length;
    if (childLevel) return childOrgs.filter(function (o) { return o.level === childLevel; }).length;
    return childOrgs.length || childUnits.length;
  }

  // 子树单元（含自身直接挂的 + 孙级）
  function focusDescendantUnitIds(state, orgId) {
    const orgs = (state && state.orgs) || [];
    const byParent = {};
    orgs.forEach(function (o) {
      if (!o) return;
      const p = o.parentId == null ? '' : String(o.parentId);
      if (!byParent[p]) byParent[p] = [];
      byParent[p].push(String(o.id));
    });
    const stack = [String(orgId)];
    const seen = {};
    const orgIds = [];
    while (stack.length) {
      const cur = stack.pop();
      if (seen[cur]) continue;
      seen[cur] = 1;
      orgIds.push(cur);
      (byParent[cur] || []).forEach(function (k) { stack.push(k); });
    }
    const idSet = {};
    orgIds.forEach(function (id) { idSet[id] = 1; });
    return ((state && state.units) || [])
      .filter(function (u) { return u && u.orgId && idSet[String(u.orgId)]; })
      .map(function (u) { return u.id; });
  }

  // 高层聚合：子树全部单元的 总起止 / 总时长 / 平均完成度
  function focusOrgAggregates(state, orgId) {
    const ids = focusDescendantUnitIds(state, orgId);
    const units = ids.map(function (id) { return focusFindUnit(state, id); }).filter(Boolean);
    if (!units.length) {
      return { unitCount: 0, startAt: null, endAt: null, totalMin: 0, avgCompletion: null, totalPlannedMin: 0 };
    }
    let startAt = units[0].startedAt || 0;
    let endAt = units[0].endedAt || 0;
    let totalMin = 0;
    let totalPlanned = 0;
    let sumPct = 0;
    units.forEach(function (u) {
      if (u.startedAt && (!startAt || u.startedAt < startAt)) startAt = u.startedAt;
      if (u.endedAt && u.endedAt > endAt) endAt = u.endedAt;
      totalMin += u.actualMin || 0;
      totalPlanned += u.plannedMin || 0;
      sumPct += focusClampPct(u.completion);
    });
    return {
      unitCount: units.length,
      startAt: startAt || null,
      endAt: endAt || null,
      totalMin: totalMin,
      totalPlannedMin: totalPlanned,
      avgCompletion: Math.round(sumPct / units.length)
    };
  }

  // 计划高层转正：下级任务数须 ≥ minChildCount（默认 1）
  function focusOrgCanFormalize(state, orgId) {
    const org = focusFindOrg(state, orgId);
    if (!org) return { ok: false, reason: 'not_found' };
    if (!org.fromPlan) return { ok: false, reason: 'not_plan' };
    if (org.formalized) return { ok: false, reason: 'already_formal' };
    const need = Math.max(1, Number(org.minChildCount) || 1);
    // 下一级由显式层次决定：组看单元、群看组、集团看群（与树内展示同一口径）
    const nextLevelCount = focusNextLevelCount(state, org.id);
    // 转正收紧（2.2.0）：除数量下限外，下一级必须全部为完成单元（组→单元；群/集团→递归到单元）
    const pending = focusIncompleteUnder(state, org.id);
    if (nextLevelCount < need) {
      return { ok: false, reason: 'need_fill', need: need, childCount: nextLevelCount, pending: pending };
    }
    if (pending.length) {
      return { ok: false, reason: 'need_done_units', need: need, childCount: nextLevelCount, pending: pending };
    }
    return { ok: true, need: need, childCount: nextLevelCount, pending: [] };
  }

  function focusFormalizeOrg(state, orgId, now) {
    const next = focusCloneState(state);
    const chk = focusOrgCanFormalize(next, orgId);
    if (!chk.ok) {
      return {
        ok: false, reason: chk.reason, state: next,
        need: chk.need, childCount: chk.childCount, pending: chk.pending || []
      };
    }
    const org = focusFindOrg(next, orgId);
    org.formalized = true;
    org.updatedAt = Number(now) || 0;
    return { ok: true, state: next, org: org };
  }

  function focusTemplateTriad(state, fields, now) {
    const next = focusCloneState(state);
    const f = fields || {};
    const count = Math.max(1, Math.min(9, Number(f.count) || next.settings.triadChildCount || 3));
    const parentId = f.parentId == null ? null : String(f.parentId);
    if (!next.planMode && !f.force) return { ok: false, reason: 'need_plan_mode', state: next, created: [] };
    let level = 'group';
    if (parentId) {
      const parent = focusFindOrg(next, parentId);
      if (!parent) return { ok: false, reason: 'bad_parent', state: next, created: [] };
      // 下一级由父级显式层次决定；组之下是单元，不能在此批量创建
      const childLevel = focusChildLevelOf(parent.level);
      if (!childLevel || !focusIsOrgLevel(childLevel)) return { ok: false, reason: 'bad_parent', state: next, created: [] };
      level = childLevel;
    }
    const created = [];
    const t = Number(now) || 0;
    const fromPlan = f.fromPlan == null ? next.planMode : !!f.fromPlan;
    // 批量创建同样共用计划参数校验（最小下级数 1..99、合法截止日期）
    if (!focusDueDateValid(f.dueAt)) return { ok: false, reason: 'bad_due', state: next, created: [] };
    const triadDueAt = focusNormalizeDueAt(f.dueAt);
    const triadMinChild = focusNormalizeMinChildCount(f.minChildCount, 1);
    for (let i = 0; i < count; i++) {
      const seq = focusNextSeq(next, level);
      next.seq[level] = Math.max(Number(next.seq[level]) || 0, seq);
      const org = {
        id: focusUid('org'),
        level: level,
        seq: seq,
        name: '',
        parentId: parentId,
        planId: f.planId == null ? null : String(f.planId),
        fromPlan: fromPlan,
        formalized: !fromPlan,
        dueAt: triadDueAt,
        minChildCount: triadMinChild,
        createdAt: t,
        updatedAt: t
      };
      next.orgs.push(org);
      created.push(org);
    }
    return { ok: true, state: next, created: created, level: level };
  }

  // 竖列树行
  // T157：层级折叠口径由「缺省即展开」改为「缺省即收起」——opts.expanded 是**显式展开集合**
  // （键 = 编制 id 或伪根 '__unassigned'，值为 true 才算展开），缺键一律视为收起。
  // 旧 opts.collapsed（缺省即展开的折叠集合）已移除：调用方改传 focusUiState.foldOpen，
  // 所以刷新/重进就是逐层收起，用户手动展开只在本次会话内有效（不写 localStorage）。
  function focusTreeRows(state, opts) {
    const o = opts || {};
    const expanded = o.expanded || {};
    const chainFilter = o.chainFilter == null ? null : String(o.chainFilter);
    const assignFilter = o.assignFilter || 'all';
    const rows = [];
    const orgs = (state && state.orgs) || [];
    const allUnits = (state && state.units) || [];
    const byChain = chainFilter
      ? allUnits.filter(function (u) { return u && String(u.chainId) === chainFilter; })
      : allUnits;
    const units = byChain.filter(function (u) {
      if (!u) return false;
      if (assignFilter === 'unassigned') return !u.orgId;
      if (assignFilter === 'assigned') return !!u.orgId;
      return true;
    });

    function unitRow(u, depth) {
      rows.push({
        kind: 'unit', depth: depth, id: u.id, unit: u,
        label: focusUnitLabel(u, state.settings),
        level: 'unit',
        visual: focusLevelVisual('unit'),
        parent: focusParentAttribution(state, u.id),
        aggregates: null
      });
    }

    // T157：缺省收起 → 只有显式展开集合里的节点才放行下级；undefined / false / 缺键都算收起。
    function focusLevelOpen(id) {
      return expanded[String(id)] === true;
    }

    function orgRow(org, depth) {
      const agg = focusOrgAggregates(state, org.id);
      rows.push({
        kind: 'org', depth: depth, id: org.id, org: org,
        label: focusOrgLabel(org, state.settings),
        level: org.level,
        visual: focusLevelVisual(org.level),
        parent: focusParentAttribution(state, org.id),
        collapsed: !focusLevelOpen(org.id),
        aggregates: agg
      });
    }

    function childrenOf(parentId) {
      return orgs.filter(function (x) {
        return x && (x.parentId == null ? parentId == null : x.parentId === parentId);
      });
    }

    function walk(parentId, depth) {
      childrenOf(parentId).slice().sort(function (a, b) { return a.seq - b.seq; }).forEach(function (org) {
        orgRow(org, depth);
        if (focusLevelOpen(org.id)) {
          walk(org.id, depth + 1);
          units.filter(function (u) { return u && u.orgId === org.id; })
            .sort(function (a, b) { return a.seq - b.seq; })
            .forEach(function (u) { unitRow(u, depth + 1); });
        }
      });
    }

    // 未编入 / 已编入筛选：伪根与正式编制一样缺省收起（T157），键复用 '__unassigned'。
    if (assignFilter === 'unassigned' || assignFilter === 'assigned') {
      const rootOpen = focusLevelOpen('__unassigned');
      rows.push({ kind: 'root', depth: 0, id: '__unassigned', label: assignFilter === 'unassigned' ? '未编入' : '已编入', collapsed: !rootOpen, aggregates: null });
      if (rootOpen) {
        units.slice().sort(function (a, b) { return a.seq - b.seq; }).forEach(function (u) { unitRow(u, 1); });
      }
      return rows;
    }

    walk(null, 0);
    const unassigned = units.filter(function (u) { return u && !u.orgId; });
    if (unassigned.length || o.showUnassignedRoot !== false) {
      const rootOpen = focusLevelOpen('__unassigned');
      rows.push({ kind: 'root', depth: 0, id: '__unassigned', label: '未编入', collapsed: !rootOpen, aggregates: null });
      if (rootOpen) {
        unassigned.slice().sort(function (a, b) { return a.seq - b.seq; }).forEach(function (u) { unitRow(u, 1); });
      }
    }
    return rows;
  }

  // ---------------- 计划（并入状态模块） ----------------

  function focusPlanCreate(state, fields, now) {
    const next = focusCloneState(state);
    const f = fields || {};
    const title = String(f.title == null ? '' : f.title).trim();
    if (!title) return { ok: false, reason: 'empty_title', state: next };
    const dueAt = Number(f.dueAt) || 0;
    if (!dueAt) return { ok: false, reason: 'empty_due', state: next };
    const target = Number(f.targetCount);
    if (!Number.isFinite(target) || target < 1) return { ok: false, reason: 'bad_target', state: next };
    const t = Number(now) || 0;
    const plan = {
      id: String(f.id || focusUid('plan')),
      title: title,
      dueAt: dueAt,
      targetCount: Math.floor(target),
      template: f.template === 'triad' ? 'triad' : 'free',
      orgId: f.orgId == null ? null : String(f.orgId),
      status: 'active',
      createdAt: t
    };
    if (focusFindPlan(next, plan.id)) return { ok: false, reason: 'dup_id', state: next, plan: null };
    next.plans.push(plan);
    return { ok: true, state: next, plan: plan };
  }

  function focusPlanFilledCount(state, planId) {
    const p = focusFindPlan(state, planId);
    if (!p) return 0;
    return ((state && state.units) || []).filter(function (u) { return u && u.planId === p.id; }).length;
  }

  function focusPlanDueSoon(state, now) {
    const t = Number(now) || 0;
    const days = ((state && state.settings) || focusDefaultSettings()).planDueRemindDays;
    const win = days * 86400000;
    return ((state && state.plans) || []).filter(function (p) {
      if (!p || p.status !== 'active') return false;
      return p.dueAt && p.dueAt - t <= win && p.dueAt >= t - 86400000;
    });
  }

  function focusPlanOverdue(state, now) {
    const t = Number(now) || 0;
    return ((state && state.plans) || []).filter(function (p) {
      return p && p.status === 'active' && p.dueAt && p.dueAt < t;
    });
  }

  function focusPlanSettle(state, planId, now) {
    const next = focusCloneState(state);
    const p = focusFindPlan(next, planId);
    if (!p) return { ok: false, reason: 'not_found', state: next };
    if (p.status !== 'active') return { ok: false, reason: 'not_active', state: next };
    const filled = focusPlanFilledCount(next, planId);
    const t = Number(now) || 0;
    if (filled >= p.targetCount) {
      p.status = 'done';
      return { ok: true, state: next, plan: p, filled: filled, cleared: false };
    }
    p.status = 'failed';
    // T151：不再清空「所有链」。旧 plans 口径按 `unit.planId === p.id` 反推归属链，
    // 并把「当前进行中、且 current.planId === p.id」的链一并计入 ⇒ 只清该计划相关的链；
    // 预约链永不参与。老数据里单元没有 planId 时（运行期不产生这种计划）就只标计划失败、不动链。
    const planUnits = (next.units || []).filter(function (u) { return u && u.planId && String(u.planId) === String(p.id); });
    const scope = focusChainScopeOfUnits(next, planUnits);
    (next.chains || []).forEach(function (c) {
      if (!c || focusIsReserveChain(c)) return;
      if (!c.current || !c.current.planId || String(c.current.planId) !== String(p.id)) return;
      if (scope.counts[c.id] == null) { scope.counts[c.id] = 0; scope.chainIds.push(c.id); }
    });
    const clearedChains = focusClearScopedChains(next, scope, 'plan:' + p.id, t);
    return { ok: true, state: next, plan: p, filled: filled, cleared: clearedChains.length > 0, target: p.targetCount, clearedChains: clearedChains };
  }

  // 计划到期自动结算（纯函数）：把所有「已过截止日、且仍是 active」的计划按 focusPlanSettle 的
  // 规则逐个结掉——填满 → done（不动链）；没填满 → failed + **把归属链整条清空**（T178：
  // 链上全部单元移出、workCount 归零、status 'cleared'、clearReason 'plan:<id>'）。
  // 修 2.1.3：focusPlanSettle 此前只有 tests/focus.test.mjs 在调用，运行期没有任何入口
  // ⇒ 截止日期过了、整链没填满也不会清空（用户实测：到期后任务链照旧还在）。
  // 现由 focusPlanAutoSettleApply 挂到悬浮提醒的节拍（挂载 + 每 1s）与专注视图渲染前。
  // 返回 { changed, state, settled }；settled 每项 = { id, status, cleared }。
  function focusPlanAutoSettle(state, now) {
    const st = state || focusDefaultState();
    const overdue = focusPlanOverdue(st, now);
    let next = st;
    const settled = [];
    for (let i = 0; i < overdue.length; i++) {
      const r = focusPlanSettle(next, overdue[i].id, now);
      if (!r || !r.ok) continue;   // 期间状态已变（非 active）则跳过，不重复结算
      next = r.state;
      settled.push({ id: overdue[i].id, status: (r.plan && r.plan.status) || '', cleared: !!r.cleared, clearedChains: r.clearedChains || [] });
    }
    return { changed: settled.length > 0, state: next, settled: settled };
  }

  // ---------------- 归档与「整链清空」的工具（T151 / T178） ----------------
  // 用户口径（T151 + T178）：①逾期结算只清**该计划归属的那条链**，且整条清空，不影响其他普通链、不动预约链；
  // ②编制（计划节点 + 子孙节点 + 子树内已编入单元）整体移出并快照进 `state.archive`。
  function focusChainLabel(chain) {
    if (!chain) return '';
    if (focusIsReserveChain(chain)) return '预约链';
    return chain.tier === FOCUS_TIER_MAIN ? '主链' : '普通链';
  }

  // 编制子树 id（含自身；按 parentId 展开；坏数据成环时以 seen 兜底）
  function focusSubtreeOrgIds(state, orgId) {
    const key = String(orgId == null ? '' : orgId);
    const outIds = [];
    if (!key) return outIds;
    const seen = {};
    seen[key] = 1;
    outIds.push(key);
    const orgs = (state && state.orgs) || [];
    let i = 0;
    while (i < outIds.length) {
      const cur = outIds[i++];
      for (let k = 0; k < orgs.length; k++) {
        const o = orgs[k];
        if (!o || o.parentId == null) continue;
        const id = String(o.id);
        if (seen[id]) continue;
        if (String(o.parentId) !== cur) continue;
        seen[id] = 1;
        outIds.push(id);
      }
    }
    return outIds;
  }

  // 按「已编入单位的 chainId」反推链路范围：{ chainIds, counts }
  function focusChainScopeOfUnits(state, units) {
    const counts = {};
    const chainIds = [];
    (units || []).forEach(function (u) {
      if (!u || u.chainId == null) return;
      const cid = String(u.chainId);
      if (!cid) return;
      if (counts[cid] == null) { counts[cid] = 0; chainIds.push(cid); }
      counts[cid] += 1;
    });
    return { chainIds: chainIds, counts: counts };
  }

  // 只清**归属该计划的链**，但整条清空（T178 / T179）：该链上的全部单元（含「未编入」、且不限于本计划）一并移出，
  // workCount 归零、current 置空、status 'cleared'；其他普通链与预约链一个字节都不动。
  // 归档快照必须在调用本函数之前取（本函数会把链上单元从 state.units 里删掉）。
  // 返回被清空的链 id 数组。scope.counts 已不再参与判据，仅保留入参形状兼容。
  function focusClearScopedChains(state, scope, reason, t) {
    const cleared = [];
    const sc = scope || { chainIds: [], counts: {} };
    (sc.chainIds || []).forEach(function (cid) {
      const key = String(cid);
      const ch = focusFindChain(state, cid);
      if (!ch || focusIsReserveChain(ch)) return;
      state.units = (state.units || []).filter(function (u) {
        return !(u && u.chainId != null && String(u.chainId) === key);
      });
      ch.workCount = 0;
      ch.current = null;
      ch.updatedAt = t;
      if (ch.status !== 'cleared') {
        ch.status = 'cleared';
        ch.clearedAt = t;
        ch.clearReason = reason;
      }
      cleared.push(key);
    });
    return cleared;
  }

  // 编制子树整体移出（节点 + 子树内已编入单元）；现场不留痕
  function focusRemoveSubtree(state, orgId) {
    const ids = focusSubtreeOrgIds(state, orgId);
    if (!ids.length || !state) return [];
    const set = {};
    ids.forEach(function (id) { set[id] = 1; });
    const removedUnits = ((state.units) || []).filter(function (u) {
      return u && u.orgId && set[String(u.orgId)];
    });
    state.orgs = (state.orgs || []).filter(function (o) { return o && !set[String(o.id)]; });
    state.units = (state.units || []).filter(function (u) {
      return !(u && u.orgId && set[String(u.orgId)]);
    });
    state.plans = (state.plans || []).map(function (p) {
      if (p && p.orgId && set[String(p.orgId)]) p.orgId = null;
      return p;
    });
    return removedUnits;
  }

  // 归档单元快照（模块级，供计划逾期归档与手动清空所有链的归档共用）
  function focusArcUnitOf(u) {
    return {
      id: String(u.id),
      seq: u.seq,
      typeKey: u.typeKey,
      name: u.name,
      taskText: u.taskText,
      chainId: u.chainId == null ? null : String(u.chainId),
      orgId: u.orgId == null ? null : String(u.orgId),
      startedAt: u.startedAt,
      endedAt: u.endedAt,
      plannedMin: u.plannedMin,
      actualMin: u.actualMin,
      achieved: !!u.achieved,
      completion: u.completion,
      promotedFromScout: !!u.promotedFromScout
    };
  }

  // 归档快照（纯函数，不落库）：计划节点 + 编制（子树节点 + 子树内已编入单元）+ 链归属统计
  function focusArchiveSnapshot(state, org, now) {
    const t = Number(now) || 0;
    const ids = focusSubtreeOrgIds(state, org.id);
    const idSet = {};
    ids.forEach(function (id) { idSet[id] = 1; });
    const nodes = [];
    ids.forEach(function (id) {
      const o = focusFindOrg(state, id);
      if (!o) return;
      nodes.push({
        id: String(o.id),
        level: o.level,
        seq: o.seq,
        name: o.name,
        parentId: o.parentId == null ? null : String(o.parentId),
        fromPlan: !!o.fromPlan,
        formalized: !!o.formalized,
        dueAt: o.dueAt == null ? null : o.dueAt,
        expiredAt: o.expiredAt == null ? null : o.expiredAt,
        minChildCount: o.minChildCount
      });
    });
    // rec.units = 计划编制子树内的单元（归档树按 orgId 还原层级用）
    const units = ((state && state.units) || []).filter(function (u) {
      return u && u.orgId && idSet[String(u.orgId)];
    }).map(focusArcUnitOf);
    const scope = focusChainScopeOfUnits(state, units);
    const chainIds = [];
    scope.chainIds.forEach(function (cid) {
      const ch = focusFindChain(state, cid);
      if (!ch || focusIsReserveChain(ch)) return;   // 预约链不计入归档的链归属
      chainIds.push(String(cid));
    });
    // T179：计划编制下没有任何已编入单元时（运行期很常见——做完任务没手动编入），上面的范围会是空的，
    // 结算就一条链都不清、未编入单元全部留在现场。按用户裁定回退到「当前座位链」state.activeId
    // （非预约链才有效）：只清这一条，其他普通链与预约链都不动。
    if (!chainIds.length) {
      const active = focusFindChain(state, state && state.activeId);
      if (active && !focusIsReserveChain(active)) chainIds.push(String(active.id));
    }
    // T178：整条链一起清空 ⇒ 该链上**所有**单元（含不属于本计划的）都要留档，避免连带清掉的任务丢证据。
    // 必须在 focusRemoveSubtree / focusClearScopedChains 之前取，否则现场已空。
    const chainIdSet = {};
    chainIds.forEach(function (cid) { chainIdSet[cid] = 1; });
    const chainUnits = ((state && state.units) || []).filter(function (u) {
      return u && u.chainId != null && chainIdSet[String(u.chainId)];
    }).map(focusArcUnitOf);
    const chains = chainIds.map(function (cid) {
      const ch = focusFindChain(state, cid);
      const before = Number(ch.workCount) || 0;
      const removedAll = chainUnits.filter(function (u) { return String(u.chainId) === cid; }).length;
      return {
        id: cid,
        label: focusChainLabel(ch),
        removed: removedAll,
        workCountBefore: before,
        workCountAfter: 0,
        cleared: true
      };
    });
    return {
      id: focusUid('arc'),
      clearedAt: t,
      reason: 'overdue',
      orgId: String(org.id),
      orgLevel: org.level,
      orgSeq: org.seq,
      orgName: org.name,
      dueAt: org.dueAt == null ? null : org.dueAt,
      minChildCount: org.minChildCount,
      chainIds: chainIds,
      chains: chains,
      nodes: nodes,
      units: units,
      chainUnits: chainUnits
    };
  }

  // T179 手动「清空所有链」的归档记录：没有计划编制节点，故造一个只读的根行；
  // 链上全部单元（含未编入）压进 chainUnits，归档卡片展开后逐条可见。
  function focusManualClearSnapshot(state, chainIds, t) {
    const idSet = {};
    (chainIds || []).forEach(function (cid) { idSet[String(cid)] = 1; });
    const chainUnits = ((state && state.units) || []).filter(function (u) {
      return u && u.chainId != null && idSet[String(u.chainId)];
    }).map(focusArcUnitOf);
    const chains = (chainIds || []).map(function (cid) {
      const ch = focusFindChain(state, cid);
      return {
        id: cid,
        label: focusChainLabel(ch),
        removed: chainUnits.filter(function (u) { return String(u.chainId) === String(cid); }).length,
        workCountBefore: ch ? (Number(ch.workCount) || 0) : 0,
        workCountAfter: 0,
        cleared: true
      };
    });
    const rootId = 'manual_' + String(t);
    return {
      id: focusUid('arc'),
      clearedAt: t,
      reason: 'manual_clear_all',
      orgId: rootId,
      orgLevel: 'group',
      orgSeq: 1,
      orgName: '手动清空所有链',
      dueAt: null,
      minChildCount: 1,
      chainIds: (chainIds || []).slice(),
      chains: chains,
      nodes: [{
        id: rootId, level: 'group', seq: 1, name: '手动清空所有链', parentId: null,
        fromPlan: false, formalized: false, dueAt: null, expiredAt: null, minChildCount: 1
      }],
      units: [],
      chainUnits: chainUnits
    };
  }

  // T179：手动清空所有链（纯函数）。只清非预约链；链上全部单元（含未编入）移出并留档；
  // 快照必须先取，否则 chainUnits 会是空的。预约链一个字节都不动。
  function focusClearAllChains(state, now) {
    const next = focusCloneState(state);
    const t = Number(now) || Date.now();
    const chainIds = [];
    (next.chains || []).forEach(function (c) {
      if (!c || focusIsReserveChain(c)) return;
      chainIds.push(String(c.id));
    });
    if (!chainIds.length) return { ok: false, reason: 'no_chain', state: next, clearedChains: [] };
    const rec = focusManualClearSnapshot(next, chainIds, t);
    focusClearScopedChains(next, { chainIds: chainIds, counts: {} }, 'manual:all', t);
    next.archive.unshift(rec);
    if (next.archive.length > FOCUS_ARCHIVE_MAX) next.archive.length = FOCUS_ARCHIVE_MAX;
    return {
      ok: true, state: next, chain: null, clearedChains: chainIds,
      archived: { id: rec.id, chainIds: chainIds, unitCount: rec.chainUnits.length }
    };
  }

  // 归档列表（倒序由 sanitize 保证；可按链筛选）
  function focusArchiveList(state, chainId) {
    const list = (((state || {}).archive) || []).slice();
    if (chainId == null || chainId === '') return list;
    const key = String(chainId);
    return list.filter(function (rec) {
      return (rec.chainIds || []).some(function (id) { return String(id) === key; });
    });
  }

  // 归档记录里的链标签（去重，供筛选 chips 用）：[{ id, label, count }]
  function focusArchiveChainFacets(state) {
    const map = {};
    const outList = [];
    (((state || {}).archive) || []).forEach(function (rec) {
      (rec.chains || []).forEach(function (c) {
        const id = String(c.id || '');
        if (!id) return;
        if (!map[id]) {
          map[id] = { id: id, label: c.label || '', count: 0 };
          outList.push(map[id]);
        }
        map[id].count += 1;
      });
    });
    return outList;
  }

  // 归档记录的编制树行（渲染用）：节点按层级缩进，单元挂在其所属节点下
  // 输出 [{ id, kind:'org'|'unit', depth, node, unit }]，喂给 focusTreeGuides 画引导线。
  function focusArchiveTreeRows(rec) {
    const nodes = (rec && rec.nodes) || [];
    const units = (rec && rec.units) || [];
    const idset = {};
    nodes.forEach(function (n) { idset[String(n.id)] = 1; });
    const root = (rec && rec.orgId && idset[String(rec.orgId)]) ? String(rec.orgId) : (nodes[0] ? String(nodes[0].id) : '');
    const kids = {};
    const unitsOf = {};
    nodes.forEach(function (n) {
      const id = String(n.id);
      if (id === root) return;
      const pid = (n.parentId != null && idset[String(n.parentId)]) ? String(n.parentId) : root;
      if (!kids[pid]) kids[pid] = [];
      kids[pid].push(n);
    });
    units.forEach(function (u) {
      const oid = (u.orgId != null && idset[String(u.orgId)]) ? String(u.orgId) : root;
      if (!unitsOf[oid]) unitsOf[oid] = [];
      unitsOf[oid].push(u);
    });
    const bySeq = function (a, b) { return (Number(a.seq) || 0) - (Number(b.seq) || 0); };
    Object.keys(kids).forEach(function (k) { kids[k].sort(bySeq); });
    Object.keys(unitsOf).forEach(function (k) { unitsOf[k].sort(bySeq); });
    const nodeById = {};
    nodes.forEach(function (n) { nodeById[String(n.id)] = n; });
    const rows = [];
    const walk = function (nodeId, depth) {
      const node = nodeById[nodeId];
      if (node) rows.push({ id: nodeId, kind: 'org', depth: depth, node: node, unit: null });
      (unitsOf[nodeId] || []).forEach(function (u) {
        rows.push({ id: String(u.id), kind: 'unit', depth: node ? depth + 1 : depth, node: null, unit: u });
      });
      (kids[nodeId] || []).forEach(function (n) { walk(String(n.id), depth + 1); });
    };
    if (root) walk(root, 0);
    // 兜底：老数据里父节点缺失的孤儿节点也要看得见
    nodes.forEach(function (n) {
      const id = String(n.id);
      const shown = rows.some(function (r) { return r.kind === 'org' && r.id === id; });
      if (shown) return;
      rows.push({ id: id, kind: 'org', depth: 1, node: n, unit: null });
      (unitsOf[id] || []).forEach(function (u) {
        rows.push({ id: String(u.id), kind: 'unit', depth: 2, node: null, unit: u });
      });
    });
    return rows;
  }

  // 归档记录的行标题（与现场编制行同一套标题规则：风味关 = 番号 + 名称）
  function focusArchiveLabel(rec, settings) {
    if (!rec) return '';
    return focusOrgLabel({ level: rec.orgLevel, seq: rec.orgSeq, name: rec.orgName }, settings);
  }

  // ---------------- 计划层（高层次计划任务）到期结算：运行期真正的路径 ----------------
  // 2.1.3 的修复只接了上方的 `state.plans`，但计划任务在运行期**从不写进 state.plans**：
  // `focusPlanCreate` 没有任何运行期调用点（只有 tests/focus.test.mjs 在调），用户从 UI 建的
  // 「计划模式 · 高层次任务」全部落在 `state.orgs` 上（`fromPlan:true` + `formalized:false` + `dueAt`
  // + `minChildCount`，见 focusCreateOrg / focusTemplateTriad / 计划表单）。
  // 因此「过截止日期仍未转正」这条规则此前实际没有任何入口 —— 复现见
  // backup/scratch/focusplan/repro-org-overdue.mjs（过期两天、链仍 running，changed=false）。
  // 现按与 state.plans 同一判据接到 orgs：
  //   转正判据已满足（下级数量达下限且下级全部为完成单元）→ 记「已完成层次」（formalized），**不动任务链**；
  //   否则 → 判为逾期未完成：写 `org.expiredAt`，把该计划编制（计划节点 + 子孙节点 + 子树内已编入单元）
  //   整体移出编制树并快照进 `state.archive`，再按单元归属**把该链整条清空**（预约链与其他链一律不动，T178）；
  //   T179：计划下没有已编入单元时回退到当前座位链（state.activeId），链上「未编入」单元同样移出并留档。
  function focusPlanOrgOverdue(state, now) {
    const t = Number(now) || 0;
    return ((state && state.orgs) || []).filter(function (o) {
      return o && o.fromPlan && !o.formalized && !o.expiredAt && o.dueAt && o.dueAt < t;
    });
  }

  // 逾期未转正的归档落地（T178 口径，T152 抽成公共函数供「历史已逾期」补做复用）：
  //   快照（节点 / 编制单元 / 全链单元 / 链归属）→ 打逾期标记 → 整体移出编制树 → 归属链整条清空 → 记录入 archive。
  // 预约链永不参与；archive 超上限截断。返回新入档的记录。
  function focusPlanOrgArchiveOut(next, org, t) {
    // T152：老标记（2.1.7 打过 expiredAt、但编制没移出）补归档时沿用**原逾期时刻**，
    // 否则历史计划会被盖章成「今天清空」，归档里的时间线是假的。新逾期路径 org.expiredAt 为空 ⇒ 取 t。
    const stamp = Number(org && org.expiredAt) || Number(t) || 0;
    const rec = focusArchiveSnapshot(next, org, stamp);
    org.expiredAt = stamp;      // 快照里带逾期标记（现场节点稍后即被移出）
    rec.nodes.forEach(function (n) {
      if (String(n.id) === String(org.id)) n.expiredAt = stamp;
    });
    focusRemoveSubtree(next, org.id);
    const scope = { chainIds: rec.chainIds, counts: {} };
    rec.chains.forEach(function (c) { scope.counts[c.id] = c.removed; });
    focusClearScopedChains(next, scope, 'plan:' + org.id, stamp);
    rec.chains.forEach(function (c) {
      const ch = focusFindChain(next, c.id);
      c.workCountAfter = ch ? (Number(ch.workCount) || 0) : 0;
      c.cleared = !!ch && c.workCountAfter === 0;
    });
    next.archive.unshift(rec);
    if (next.archive.length > FOCUS_ARCHIVE_MAX) next.archive.length = FOCUS_ARCHIVE_MAX;
    return rec;
  }

  function focusPlanOrgSettle(state, orgId, now) {
    const next = focusCloneState(state);
    const org = focusFindOrg(next, orgId);
    if (!org) return { ok: false, reason: 'not_found', state: next };
    if (!org.fromPlan) return { ok: false, reason: 'not_plan', state: next };
    if (org.formalized) return { ok: false, reason: 'already_formal', state: next };
    if (!org.dueAt) return { ok: false, reason: 'no_due', state: next };
    const t = Number(now) || 0;
    if (org.dueAt >= t) return { ok: false, reason: 'not_overdue', state: next };
    if (focusOrgCanFormalize(next, orgId).ok) {
      // 到期时转正判据已满足（下级填够且全部完成）⇒ 视为完成，不惩罚、不清链
      org.formalized = true;
      org.updatedAt = t;
      return { ok: true, state: next, org: org, cleared: false, formalized: true };
    }
    const rec = focusPlanOrgArchiveOut(next, org, t);
    return {
      ok: true,
      state: next,
      org: null,
      cleared: true,
      formalized: false,
      archived: {
        id: rec.id,
        chainIds: rec.chainIds,
        nodeCount: rec.nodes.length,
        unitCount: rec.units.length,
        clearedChains: rec.chains.filter(function (c) { return c.cleared; }).map(function (c) { return c.id; })
      }
    };
  }

  // 2.1.7 及以前只给计划节点打「已逾期」标记、编制仍留在树上（当时不清编制、不归档）。
  // 这类历史标记在 2.1.9 起补做归档：判据 = fromPlan + 未转正 + 已有 expiredAt（标记即结论，不再重新判转正）。
  function focusPlanOrgLegacyExpired(state) {
    return ((state && state.orgs) || []).filter(function (o) {
      return o && o.fromPlan && !o.formalized && o.expiredAt;
    });
  }

  // 把所有已逾期的计划层逐个结掉；已被结算过的（编制已移出）不在 orgs 里 ⇒ 天然幂等。
  // 紧接着把「历史已逾期标记」（2.1.7 老数据）补做归档 —— 否则那批节点会永远留在状态栏里。
  function focusPlanOrgAutoSettle(state, now) {
    const st = state || focusDefaultState();
    const overdue = focusPlanOrgOverdue(st, now);
    let next = st;
    const settled = [];
    for (let i = 0; i < overdue.length; i++) {
      const r = focusPlanOrgSettle(next, overdue[i].id, now);
      if (!r || !r.ok) continue;
      next = r.state;
      settled.push({
        id: overdue[i].id, cleared: !!r.cleared, formalized: !!r.formalized,
        legacy: false, archived: r.archived || null
      });
    }
    const legacy = focusPlanOrgLegacyExpired(next);
    for (let i = 0; i < legacy.length; i++) {
      const id = legacy[i].id;
      const org = focusFindOrg(next, id);
      if (!org) continue;
      const t = Number(now) || Number(org.expiredAt) || Date.now();
      const rec = focusPlanOrgArchiveOut(next, org, t);
      settled.push({
        id: id, cleared: true, formalized: false, legacy: true,
        archived: {
          id: rec.id,
          chainIds: rec.chainIds,
          nodeCount: rec.nodes.length,
          unitCount: rec.units.length,
          clearedChains: rec.chains.filter(function (c) { return c.cleared; }).map(function (c) { return c.id; })
        }
      });
    }
    return { changed: settled.length > 0, state: next, settled: settled };
  }

  // 临近截止的计划层（悬浮摘要面板用）：未逾期、未转正、截止日在提醒窗内
  function focusPlanOrgDueSoon(state, now) {
    const t = Number(now) || 0;
    const days = ((state && state.settings) || focusDefaultSettings()).planDueRemindDays;
    const win = days * 86400000;
    return ((state && state.orgs) || []).filter(function (o) {
      if (!o || !o.fromPlan || o.formalized || o.expiredAt) return false;
      return o.dueAt && o.dueAt - t <= win && o.dueAt >= t;
    });
  }

  // 已逾期清空的计划层清单（面板里如实显示「链已清空」）
  function focusPlanOrgExpiredList(state) {
    return ((state && state.orgs) || []).filter(function (o) { return focusOrgExpired(o); });
  }

  // ---------------- 纯函数：状态页警告的显示与关闭（T152） ----------------
  // 「临近截止」是**自动关闭**的提示：条目只来自未转正且未逾期的计划层，
  //   计划一旦完成（转正 ⇒ `formalized`）或违规（逾期 ⇒ 结算后节点已移出/`expiredAt`），它就不再入列 ⇒ 面板自动消失。
  // 「已逾期」「已归档」是**手动关闭**的提示：关闭态落在 `state.warnClosed`（随专注链状态一起持久化）。
  function focusWarnExpiredOpen(state) {
    const closed = (((state || {}).warnClosed) || {}).expired || [];
    return focusPlanOrgExpiredList(state).filter(function (o) {
      return closed.indexOf(String(o.id)) < 0;
    });
  }

  function focusCloseExpiredWarn(state, ids) {
    const next = focusCloneState(state);
    const list = (Array.isArray(ids) ? ids : [ids]).filter(function (x) { return x != null; }).map(String);
    const seen = {};
    next.warnClosed.expired.forEach(function (id) { seen[id] = 1; });
    list.forEach(function (id) { if (id && !seen[id]) { seen[id] = 1; next.warnClosed.expired.push(id); } });
    return { ok: true, state: next };
  }

  // 需要提示的归档记录：只提示「比上次确认更新」的那条（关闭后不再重复打扰，出现新归档才会再提示）。
  // T179：手动清空所有链也写归档，但面板标题是「已归档 · 逾期未转正」，不能拿它来提示；
  // 老记录没有 reason 字段（或为空）时按逾期处理，保持 2.1.9 的行为。
  function focusArchiveHintRec(state) {
    const newest = focusArchiveList(state).filter(function (r) {
      return !r || !r.reason || r.reason === 'overdue';
    })[0];
    if (!newest) return null;
    const seen = Number((((state || {}).warnClosed) || {}).archiveSeenAt) || 0;
    return Number(newest.clearedAt) > seen ? newest : null;
  }

  function focusCloseArchiveHint(state) {
    const newest = focusArchiveList(state)[0];
    const next = focusCloneState(state);
    next.warnClosed.archiveSeenAt = newest ? Number(newest.clearedAt) || 0 : Date.now();
    return { ok: true, state: next };
  }

  // ---------------- 存储 ----------------
  function loadFocus() {
    if (typeof window !== 'undefined' && window.__focusData) return window.__focusData;
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(FOCUS_KEY)); } catch (e) {}
    const data = focusSanitizeState(raw);
    if (typeof window !== 'undefined') window.__focusData = data;
    return data;
  }

  function saveFocus(data) {
    const d = data || focusDefaultState();
    if (typeof window !== 'undefined') window.__focusData = d;
    try { localStorage.setItem(FOCUS_KEY, JSON.stringify(d)); } catch (e) {}
    return d;
  }

  // ---------------- UI 会话态 ----------------
  let focusTickTimer = null;
  const focusUiState = {
    tab: 'seat',
    foldOpen: {},          // T157 层级折叠：**显式展开集合**（键 = 编制 id / '__unassigned'）。
                           //   缺省空对象 ⇒ 状态树逐层收起（只露根层），刷新即回落。
                           //   旧 collapsed 集合（缺省即展开）已移除，见 focusTreeRows 头部注释。
    expanded: {},          // 2.0 两段式：第二段（字段面板）展开态，键 = kind:id
    assignFilter: 'all',       // all | assigned | unassigned（是否编入）
    selected: {},          // 树内多选
    dragId: null,          // 拖动源
    chainFilter: null      // 状态页按链筛选（null=全部）
  };
  // 归档栏目（T151）会话态：链筛选 + 每条记录的编制展开态
  const focusArchiveUi = {
    chainFilter: 'all',
    expanded: {}
  };
  // 「查看归档」跳转：归档是专注链模块的下级页签（与「专注 / 状态 / 统计」同级），
  // 故只切页签、不换视图（2.1.9 起；此前是行动模块的二级导航项 actArchive）。
  function focusGoArchive() {
    currentModule = 'act';
    currentView = 'actFocus';
    focusUiState.tab = 'archive';
    renderApp();
  }

  function focusClearTick() {
    if (focusTickTimer) {
      clearInterval(focusTickTimer);
      focusTickTimer = null;
    }
  }

  // 到期提示的「一次性」标记：记录已提示过的单元身份（chain.id:startedAt:阶段）。
  // 旧实现的 bug：到期分支只 focusClearTick + renderApp，而此时 chain.status 仍是
  // running/scouting、current 仍在 → renderFocusSection 重新装表 → 下一秒又进到期分支
  // → 每秒一次 renderApp + 每秒 appendChild 一个新完成度弹窗（弹窗挂在 body 上，
  // renderApp 只清 #app，不会清掉旧的），叠成一摞后输入被新弹窗盖住、页面持续重渲染。
  // 修法：同一单元只处理一次（见 focusTickPlan 的 prompt），不再重复渲染/弹窗。
  let focusCompletePromptKey = null;

  // 单元身份：同一条链上同一 startedAt + 同一阶段（侦查 / 正式）视为同一个单元。
  // 侦查到期后「转正」会换阶段 → 允许再提示一次（转正后才是完成度询问）。
  function focusUnitKey(chain) {
    if (!chain || !chain.current) return null;
    const cur = chain.current;
    const phase = (cur.typeKey === 'scout' && !cur.promotedFromScout) ? 'scout' : 'formal';
    return chain.id + ':' + (Number(cur.startedAt) || 0) + ':' + phase;
  }

  // 每秒 tick 的纯决策（不碰 DOM，便于单测）：调用处按 action 施加副作用
  function focusTickPlan(chain, now, promptedKey) {
    if (!chain) return { action: 'none' };
    if (chain.status === 'running' || chain.status === 'scouting') {
      if (!chain.current) return { action: 'none' };
      const remain = focusUnitRemainingMs(chain.current, now);
      if (remain > 0) return { action: 'countdown', remainMs: remain };
      const cur = chain.current;
      const scoutPhase = cur.typeKey === 'scout' && !cur.promotedFromScout;
      const key = focusUnitKey(chain);
      const prompt = key !== promptedKey;
      return {
        action: 'expired',
        remainMs: 0,
        key: key,
        prompt: prompt,
        scoutPhase: scoutPhase,
        openModal: prompt && !scoutPhase
      };
    }
    if (chain.status === 'reserved' && chain.reservation) {
      const remain = focusReservationRemainingMs(chain.reservation, now);
      if (remain > 0) return { action: 'countdown', remainMs: remain };
      return { action: 'reservation_expired', remainMs: 0 };
    }
    return { action: 'none' };
  }

  function focusFmtClock(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function focusFmtTs(ts) {
    if (!ts) return '—';
    const d = new Date(Number(ts));
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function focusFmtDur(min) {
    const m = Math.max(0, Math.round(Number(min) || 0));
    if (m < 60) return m + ' 分';
    return Math.floor(m / 60) + ' 时 ' + (m % 60) + ' 分';
  }

  function focusSelectedIds() {
    return Object.keys(focusUiState.selected).filter(function (k) { return focusUiState.selected[k]; });
  }

  // 纯函数的原因文案映射（focusApply 与 UI 预览共用同一口径）
  const FOCUS_REASON_TEXT = {
    busy: '当前有进行中的单元',
    not_found: '对象不存在',
    reservation_expired: '预约已超时',
    no_unit: '没有进行中的单元',
    empty_behavior: '请描述可疑行为',
    not_in_unit: '仅专注/侦查中途可标记可疑行为',
    no_pending: '没有待裁决的可疑行为',
    bad_decision: '无效选择',
    not_scouting: '当前不在侦查任务中',
    no_normal: '没有可继位的普通链',
    no_elite: '没有崩溃的主链',
    main_exists: '同一时间只能有一个主链',
    bad_inherit: '只能从普通链继承',
    dup_id: 'id 冲突',
    empty_task: '请先填写任务内容',
    timer_not_done: '计时结束才可完成',
    use_scout: '侦查请用「侦查」入口',
    bad_type: '无效类型',
    empty_name: '名称不能为空',
    bad_level: '无效层次',
    bad_parent: '父级层次不匹配',
    bad_org: '只能编入任务组',
    bad_due: '截止日期不合法',
    member_level_mismatch: '所选层次不一致，须逐级组合',
    no_level_up: '已是最高层次，无法再组合',
    bad_min_child: '最低下级数须为 1..99',
    need_plan_mode: '请先开启计划模式',
    need_fill: '须至少填充一个下级层次',
    // 转正收紧：下一级必须全部为完成单元
    need_done_units: '下级还有未完成单元，须全部完成后才可转正',
    not_plan: '不是计划创建的节点',
    already_formal: '已转正',
    empty_selection: '请先选择节点',
    // 免计划组合：成员须全为已完成节点
    member_incomplete: '有待完成的成员，须全部完成后才可免计划组合',
    reserve_chain_bound: '预约链仅计数，由其他链预约绑定',
    empty_title: '请填写计划标题',
    empty_due: '请设置截止时间',
    bad_target: '目标单元数须 ≥ 1',
    not_active: '计划已结算'
  };

  function focusReasonText(reason) {
    return FOCUS_REASON_TEXT[String(reason == null ? '' : reason)] || '操作失败';
  }

  function focusApply(mutator, msg) {
    const st = loadFocus();
    const r = mutator(st);
    if (r && r.state) saveFocus(r.state);
    renderApp();
    if (msg && r && r.ok) toast(msg);
    else if (!r || !r.ok) {
      toast(focusReasonText((r && r.reason) || ''));
    }
    return r;
  }

  // ---------------- UI：主入口 ----------------
  function renderFocusSection(wrap) {
    focusClearTick();
    // 到期结算兜底：后台标签页的 1s 表会被节流，打开专注链时先按当前时间结一次（无逾期时零开销）。
    // T150：两条口径都要跑（与 focusPlanAutoSettleApply 同序），否则计划层到期在这里仍漏判。
    const baseSt = loadFocus();
    const autoPlans = focusPlanAutoSettle(baseSt, Date.now());
    const autoOrgs = focusPlanOrgAutoSettle(autoPlans.changed ? autoPlans.state : baseSt, Date.now());
    if (autoOrgs.changed) saveFocus(autoOrgs.state);
    else if (autoPlans.changed) saveFocus(autoPlans.state);
    const st = loadFocus();
    const now = Date.now();

    // tabs：专注 | 状态 | 归档 | 统计（计划已并入状态；归档是专注链的下级页签，2.1.9）
    const tabs = el('div', 'chips act-tabs');
    [['seat', '专注'], ['tree', '状态'], ['archive', '归档'], ['stats', '统计']].forEach(function (t) {
      const chip = el('button', 'chip' + (focusUiState.tab === t[0] ? ' active' : ''), t[1]);
      chip.addEventListener('click', function () { focusUiState.tab = t[0]; renderApp(); });
      tabs.appendChild(chip);
    });
    wrap.appendChild(tabs);

    if (focusUiState.tab === 'tree') {
      focusRenderTree(wrap, st, now);
      return;
    }
    if (focusUiState.tab === 'archive') {
      renderFocusArchiveSection(wrap);
      return;
    }
    if (focusUiState.tab === 'stats') {
      focusRenderStats(wrap, st, now);
      return;
    }
    focusRenderSeat(wrap, st, now);
  }

  // ---------------- UI：专注座位 ----------------
  function focusRenderSeat(wrap, st, now) {
    if (!st.chains.length) {
      const panel = el('div', 'act-panel focus-empty');
      panel.appendChild(illus('empty-focus'));
      panel.appendChild(el('p', 'muted', '专注链：开始须写清任务；计时结束后记「是否达成 + 完成度」。'));
      const btns = el('div', 'focus-btns');
      const addN = el('button', 'btn primary', '创建普通链');
      addN.addEventListener('click', function () {
        focusApply(function (s) {
          return focusCreateChain(s, { tier: FOCUS_TIER_NORMAL, unitMinutes: s.settings.unitMinutes }, Date.now());
        }, '已创建普通链');
      });
      const addM = el('button', 'btn', '创建主链…');
      addM.addEventListener('click', function () { focusOpenMainChainModal(); });
      btns.appendChild(addN);
      btns.appendChild(addM);
      panel.appendChild(btns);
      wrap.appendChild(panel);
      return;
    }

    const chips = el('div', 'chips focus-chain-chips');
    st.chains.forEach(function (c) {
      const isRes = c.role === 'reserve';
      const isMain = c.tier === FOCUS_TIER_MAIN;
      const label = isRes
        ? '预约链 ' + focusWorkLabel(c.workCount)
        : (isMain ? '主链' : '普通') + ' ' + focusWorkLabel(c.workCount);
      const chip = el('button', 'chip' + (c.id === st.activeId ? ' active' : ''), label);
      chip.addEventListener('click', function () {
        focusApply(function (s) { return focusSetActive(s, c.id); });
      });
      chips.appendChild(chip);
    });
    const addChip = el('button', 'chip', '＋ 新链');
    addChip.addEventListener('click', function () {
      if (focusMainChain(st)) focusOpenCreateModal(true);
      else focusOpenMainChainModal();
    });
    chips.appendChild(addChip);
    wrap.appendChild(chips);

    // T179：手动「清空所有链」——用户主动选择、带确认提示；预约链永不参与，清空结果写入归档
    const clearAllRow = el('div', 'focus-clear-all-row');
    const clearAllBtn = el('button', 'btn small', '清空所有链');
    clearAllBtn.type = 'button';
    clearAllBtn.addEventListener('click', function () {
      const normal = (st.chains || []).filter(function (c) { return c && !focusIsReserveChain(c); });
      if (!normal.length) { toast('没有可清空的链'); return; }
      const ids = {};
      normal.forEach(function (c) { ids[String(c.id)] = 1; });
      const total = (st.units || []).filter(function (u) {
        return u && u.chainId != null && ids[String(u.chainId)];
      }).length;
      const msg = '确认清空所有链？\n将清空 ' + normal.length + ' 条任务链、移出 ' + total
        + ' 个任务单元（含未编入），并写入归档；预约链不受影响。此操作不可撤销。';
      if (!window.confirm(msg)) return;
      focusApply(function (s) { return focusClearAllChains(s, Date.now()); }, '已清空所有任务链');
    });
    clearAllRow.appendChild(clearAllBtn);
    clearAllRow.appendChild(el('span', 'muted', '清空全部任务链并留档；预约链不动'));
    {
      const more = el('details', 'focus-more');
      more.appendChild(el('summary', null, '更多操作'));
      more.appendChild(clearAllRow); wrap.appendChild(more);
    }

    const chain = focusActiveChain(st) || st.chains[0];
    if (!chain) return;

    const seat = el('div', 'act-panel focus-seat');
    const seatHead = el('div', 'focus-seat-head');
    seatHead.appendChild(el('h3', null, '当前链'));
    const isResChain = chain.role === 'reserve';
    const tierTxt = isResChain ? '预约链' : (chain.tier === FOCUS_TIER_MAIN ? '主链' : '普通链');
    seatHead.appendChild(el('span', 'focus-tier-badge' + (chain.tier === FOCUS_TIER_MAIN && !isResChain ? ' elite' : ''), tierTxt));
    if (isResChain) seatHead.appendChild(contextHelp('ctdp', '预约链只计数、不编制；其他链预约成功并在窗口内就座后计数增加。'));
    seat.appendChild(seatHead);

    const noteRow = el('div', 'focus-note-row');
    noteRow.appendChild(el('div', 'muted', '触发说明'));
    noteRow.appendChild(el('div', 'focus-seat-note', chain.seatNote || '（未填写——写下你坐下的触发情境）'));
    const editNote = el('button', 'btn small', '编辑说明');
    editNote.addEventListener('click', function () { focusOpenSeatModal(chain); });
    noteRow.appendChild(editNote);
    seat.appendChild(noteRow);

    const durRow = el('div', 'focus-dur-row');
    durRow.appendChild(el('span', 'muted', '单元时长'));
    FOCUS_DURATIONS.forEach(function (d) {
      const b = el('button', 'chip' + (chain.unitMinutes === d ? ' active' : ''), d + ' 分');
      b.addEventListener('click', function () {
        focusApply(function (s) { return focusSetUnitMinutes(s, chain.id, d, Date.now()); });
      });
      durRow.appendChild(b);
    });
    seat.appendChild(durRow);

    const statusBox = el('div', 'focus-status');
    if (chain.status === 'awaiting_verdict' && chain.awaiting) {
      statusBox.appendChild(el('div', 'focus-await-title', '下必为例 · 可疑行为裁决'));
      statusBox.appendChild(el('div', 'focus-await-behavior', '「' + chain.awaiting.behavior + '」'));
      statusBox.appendChild(el('div', 'muted', '选择将作为先例约束后续同类行为。'));
      const verdictBtns = el('div', 'focus-btns');
      const bClear = el('button', 'btn danger', '清链重来');
      bClear.addEventListener('click', function () {
        const id = chain.id;
        focusApply(function (s) { return focusResolveSuspicious(s, id, 'clear', Date.now()); }, '已清链重来 · #N 归零');
      });
      const bAllow = el('button', 'btn primary', '永久允许此例外');
      bAllow.addEventListener('click', function () {
        const id = chain.id;
        focusApply(function (s) { return focusResolveSuspicious(s, id, 'allow', Date.now()); }, '已写入判例 · 单元继续');
      });
      verdictBtns.appendChild(bClear);
      verdictBtns.appendChild(bAllow);
      statusBox.appendChild(verdictBtns);
    } else if ((chain.status === 'running' || chain.status === 'scouting') && chain.current) {
      focusRenderRunning(statusBox, chain, st, now);
    } else if (isResChain) {
      // 预约链：只读计数，不提供预约/侦查/就座
      statusBox.appendChild(el('div', 'focus-run-title', '预约链 · ' + focusWorkLabel(chain.workCount)));
      statusBox.appendChild(el('div', 'muted', chain.lastUnitAt ? '最近计入 ' + focusFmtTs(chain.lastUnitAt) : '尚未计入'));
      statusBox.appendChild(el('div', 'muted', '请在其他链上点「预约」；窗口内就座则本链 +1，违规清零。'));
    } else if (chain.status === 'reserved' && chain.reservation) {
      const remain = focusReservationRemainingMs(chain.reservation, now);
      statusBox.appendChild(el('div', 'focus-run-title', '预约中 · 请在窗口内就座'));
      const clock = el('div', 'focus-clock', focusFmtClock(remain));
      clock.id = 'focusClock';
      statusBox.appendChild(clock);
      statusBox.appendChild(el('div', 'muted', '就座成功将计入预约链'));
      const revBtns = el('div', 'focus-btns');
      const bSit = el('button', 'btn primary', '就座…');
      bSit.addEventListener('click', function () { focusOpenStartModal(chain, st); });
      revBtns.appendChild(bSit);
      statusBox.appendChild(revBtns);
    } else {
      statusBox.appendChild(el('div', 'focus-run-title', chain.status === 'cleared' ? '链已清空 · 可重新开始' : '空闲 · 准备就座'));
      statusBox.appendChild(el('div', 'muted', '链上 ' + focusWorkLabel(chain.workCount) + (chain.lastUnitAt ? ' · 最近完成 ' + focusFmtTs(chain.lastUnitAt) : '')));
      const idleBtns = el('div', 'focus-btns');
      const bSit = el('button', 'btn primary', '就座…');
      bSit.addEventListener('click', function () { focusOpenStartModal(chain, st); });
      const bRes = el('button', 'btn', '预约');
      bRes.addEventListener('click', function () {
        const id = chain.id;
        focusApply(function (s) { return focusReserve(s, id, Date.now()); }, '已预约 · 窗口内就座可计入预约链');
      });
      const bScout = el('button', 'btn', '侦查…');
      bScout.addEventListener('click', function () { focusOpenStartModal(chain, st, 'scout'); });
      idleBtns.appendChild(bSit);
      idleBtns.appendChild(bRes);
      idleBtns.appendChild(bScout);
      statusBox.appendChild(idleBtns);
    }
    seat.appendChild(statusBox);

    // 判例（保留）；链状态面板已按要求去除
    const precPanel = el('div', 'act-panel focus-prec');
    precPanel.appendChild(el('h3', null, '判例 · 永久允许的例外'));
    if (!st.precedents.length) {
      precPanel.appendChild(el('p', 'muted', '暂无判例。'));
    } else {
      const ul = el('ul', 'focus-prec-list');
      st.precedents.forEach(function (p) {
        const li = el('li');
        li.appendChild(el('span', 'focus-prec-behavior', p.behavior));
        ul.appendChild(li);
      });
      precPanel.appendChild(ul);
    }
    seat.appendChild(precPanel);
    wrap.appendChild(seat);

    // 倒计时 + 时间到自动弹出完成度询问
    if (chain.status === 'running' || chain.status === 'scouting' || chain.status === 'reserved') {
      // 装表前先清（renderFocusSection 入口已清一次，这里再保一道，防 tick 泄漏）
      focusClearTick();
      focusTickTimer = setInterval(function () {
        if (currentView !== 'actFocus') { focusClearTick(); return; }
        const clock = document.getElementById('focusClock');
        if (!clock) { focusClearTick(); return; }
        const s = loadFocus();
        const ch = focusActiveChain(s);
        const t = Date.now();
        const plan = focusTickPlan(ch, t, focusCompletePromptKey);
        if (plan.action === 'none') { focusClearTick(); return; }
        if (plan.action === 'countdown') {
          clock.textContent = focusFmtClock(plan.remainMs);
          const ring = clock.closest('.focus-timer-ring');
          if (ring && ch.current && ch.current.plannedMin > 0) ring.style.setProperty('--focus-progress', Math.max(0, Math.min(100, (1 - plan.remainMs / (ch.current.plannedMin * 60000)) * 100)) + '%');
          return;
        }
        if (plan.action === 'expired') {
          clock.textContent = '时间到';
          clock.classList.add('done');
          focusClearTick();
          // 同一单元只处理一次：已提示过就直接收表，不再 renderApp、不再叠弹窗
          if (!plan.prompt) return;
          focusCompletePromptKey = plan.key;
          renderApp();
          // 计时结束：自动询问完成度（正式单元）
          if (plan.openModal) {
            setTimeout(function () { focusOpenCompleteModal(ch, loadFocus()); }, 80);
          }
          return;
        }
        if (plan.action === 'reservation_expired') {
          focusClearTick();
          const er = focusExpireReservations(s, t);
          if (er && er.state) saveFocus(er.state);
          renderApp();
          if (er && er.expired && er.expired.length) {
            toast('预约违规 · 预约链计数已从零开始');
          } else {
            toast('预约已超时');
          }
        }
      }, 1000);
    }
  }

  function focusRenderRunning(statusBox, chain, st, now) {
    const cur = chain.current;
    const remain = focusUnitRemainingMs(cur, now);
    const canDone = focusCanComplete(cur, now);
    const isScout = cur.typeKey === 'scout' && !cur.promotedFromScout;
    const typeLabel = st.settings.typeNames[cur.typeKey] || cur.typeKey;
    statusBox.appendChild(el('div', 'focus-run-title', (isScout ? '侦查' : typeLabel) + ' · ' + cur.plannedMin + ' 分钟'));
    if (st.settings.flavor) statusBox.appendChild(el('div', 'muted', '类型：' + typeLabel));
    statusBox.appendChild(el('div', 'focus-task-text', cur.taskText || '（无任务内容）'));
    const clock = el('div', 'focus-clock' + (canDone ? ' done' : ''), canDone ? '时间到' : focusFmtClock(remain));
    clock.id = 'focusClock';
    {
      const ring = el('div', 'focus-timer-ring');
      ring.style.setProperty('--focus-progress', Math.max(0, Math.min(100, (1 - remain / (cur.plannedMin * 60000)) * 100)) + '%');
      const inner = el('div', 'focus-timer-inner');
      inner.appendChild(el('span', 'focus-timer-label', canDone ? '已到时间' : isScout ? '侦查中' : '专注中'));
      inner.appendChild(clock);
      inner.appendChild(el('span', 'focus-timer-duration', '本单元 ' + cur.plannedMin + ' 分钟'));
      ring.appendChild(inner); statusBox.appendChild(ring);
    }

    const runBtns = el('div', 'focus-btns');
    if (isScout) {
      if (!canDone) {
        const bExt = el('button', 'btn', '延长 ' + st.settings.scoutExtendMin + ' 分');
        bExt.addEventListener('click', function () {
          const id = chain.id;
          focusApply(function (s) { return focusScoutExtend(s, id, Date.now()); }, '已延长');
        });
        runBtns.appendChild(bExt);
      } else {
        statusBox.appendChild(el('div', 'muted', '侦查到期：转为正式单元，或放弃（均不伤链）。'));
        const bPromote = el('button', 'btn primary', '转正…');
        bPromote.addEventListener('click', function () { focusOpenPromoteModal(chain, st); });
        runBtns.appendChild(bPromote);
      }
      const bQuit = el('button', 'btn', '放弃侦查');
      bQuit.addEventListener('click', function () {
        const id = chain.id;
        focusApply(function (s) { return focusScoutEnd(s, id, Date.now()); }, '已放弃 · 链未受伤');
      });
      runBtns.appendChild(bQuit);
    } else {
      const bDone = el('button', 'btn primary', '完成 · 记 ' + focusWorkLabel(focusNextSeq(st, 'unit')));
      if (canDone) {
        bDone.addEventListener('click', function () { focusOpenCompleteModal(chain, st); });
      } else {
        bDone.setAttribute('disabled', 'disabled');
        bDone.title = '计时结束才可完成';
      }
      runBtns.appendChild(bDone);
    }
    const bSus = el('button', 'btn', '可疑行为…');
    bSus.addEventListener('click', function () { focusOpenSuspiciousModal(chain); });
    runBtns.appendChild(bSus);
    statusBox.appendChild(runBtns);
  }

  // ---------------- UI：样式接管探测 ----------------

  // 该选择器是否已由样式表接管：t9 在 style.css 落地后，本文件的 inline 兜底自动让位。
  function focusCssDeclared(selector) {
    if (typeof document === 'undefined' || !document.styleSheets) return false;
    const want = String(selector);
    for (let i = 0; i < document.styleSheets.length; i++) {
      let rules = null;
      try { rules = document.styleSheets[i].cssRules; } catch (e) { rules = null; }
      if (!rules) continue;
      for (let j = 0; j < rules.length; j++) {
        const rule = rules[j];
        if (rule && rule.selectorText && String(rule.selectorText).replace(/\s+/g, ' ').indexOf(want) >= 0) return true;
      }
    }
    return false;
  }

  // t41：层次徽标 chip 的元素渲染入口已删除，本区段不再有 chip 代码。
  // 行标题使用 focusOrgLabel / focusUnitLabel；单元类型由行上方的 .focus-unit-type-tag 承担。

  // ---------------- UI：悬浮提醒（任意视图可见的剩余时间） ----------------

  const FOCUS_REMINDER_UI_KEY = 'athena_focus_reminder_ui_v1';
  let focusReminderEl = null;
  let focusReminderTimer = null;
  let focusReminderUi = null; // { collapsed, closedKey }

  function focusReminderUiState() {
    if (focusReminderUi) return focusReminderUi;
    focusReminderUi = { collapsed: false, closedKey: null };
    try {
      const raw = (typeof localStorage === 'undefined') ? null : localStorage.getItem(FOCUS_REMINDER_UI_KEY);
      if (raw) {
        const o = JSON.parse(raw) || {};
        focusReminderUi.collapsed = !!o.collapsed;
      }
    } catch (e) { /* 本地偏好损坏时用默认值 */ }
    return focusReminderUi;
  }

  function focusReminderSaveUi() {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(FOCUS_REMINDER_UI_KEY, JSON.stringify({ collapsed: !!focusReminderUiState().collapsed }));
    } catch (e) { /* 存储不可用时仅内存生效 */ }
  }

  // 壳层底边（顶栏 + 二级导航栏）的实测像素值：悬浮提醒必须整个落在它下面，
  // 否则会盖住二级菜单（用户 2.1.3 报的问题）。三级降级：
  // ①实测布局——renderSubnav 给 .subnav 设了 sticky top = header 高度（learn.mjs:649-650），
  //   故 header / .subnav 两者 getBoundingClientRect().bottom 的最大值就是壳层底边；
  // ②--chrome-h（:root 默认 0px，learn.mjs:651 渲染壳层时写入 headerH + subnavH）；
  // ③96px 兜底（与 style.css 其他吸顶规则的默认值一致）。
  // immersive（body.immersive 隐藏 .subnav）时只剩 header，实测值自然变小，无需特判。
  function focusReminderChromeBottom() {
    let bottom = 0;
    try {
      ['header', '.subnav'].forEach(function (sel) {
        const n = document.querySelector(sel);
        if (!n || !n.offsetHeight) return;
        const r = n.getBoundingClientRect();
        if (Number.isFinite(r.bottom) && r.bottom > bottom) bottom = r.bottom;
      });
      if (!bottom) {
        const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chrome-h'));
        if (Number.isFinite(v) && v > 0) bottom = v;
      }
    } catch (e) { /* 取不到布局/样式时走下面的兜底值 */ }
    return bottom > 0 ? Math.round(bottom) : 96;
  }

  // 落到壳层之下 + 12px 呼吸位。带 !important 覆盖 style.css 的 .focus-reminder top；
  // 每次 sync（挂载 + 每 1s + 每次壳层重渲染）都会重算，窗口尺寸 / immersive 切换都能跟上。
  function focusReminderPlace(box) {
    if (!box) return;
    const top = (focusReminderChromeBottom() + 12) + 'px';
    try {
      box.style.setProperty('top', top, 'important');
      const mobile = typeof matchMedia === 'function' && matchMedia('(max-width: 767px), (max-height: 500px) and (orientation: landscape) and (pointer: coarse)').matches;
      box.style.setProperty('left', mobile ? '8px' : 'auto', 'important');
      box.style.setProperty('right', mobile ? '8px' : '14px', 'important');
    } catch (e) { box.style.top = top; }
  }

  function focusReminderEnsure() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (focusReminderEl && focusReminderEl.parentNode) return focusReminderEl;
    const box = el('div', 'focus-reminder');
    box.id = 'focusReminder';
    // 2.2.0 回滚：计时悬浮窗由「贴底」改为「顶部锚定」（旧实现贴底会压住 .rating 四档记忆档位条）。
    // 2.1.3 修：贴顶（top 12/14px）会压住壳层顶栏与二级导航栏，二级菜单点不到 ⇒ 改为落在
    // 壳层之下，见 focusReminderPlace（实测布局 → --chrome-h → 96px 三级降级）。
    box.style.position = 'fixed';
    box.style.bottom = 'auto';
    box.style.right = '14px';
    box.style.left = 'auto';
    box.style.zIndex = '90';
    if (typeof matchMedia === 'function' && matchMedia('(max-width: 420px)').matches) {
      // ≤420px：左右各收 8px（与 style.css 窄屏 .focus-reminder 的 intent 一致）。
      // 窄屏顶栏是单行且右侧就是 ☰ 菜单键（style.css:1178-1182），落到壳层之下后同样不再截获它。
      box.style.left = '8px';
      box.style.right = '8px';
    }
    focusReminderPlace(box);
    try {
      box.style.setProperty('bottom', 'auto', 'important');
      box.style.setProperty('right', box.style.right, 'important');
      box.style.setProperty('left', box.style.left, 'important');
    } catch (e) { /* 老 WebView 不支持 important 时退回无 important 的同上取值 */ }
    if (!focusCssDeclared('.focus-reminder')) {
      box.style.minWidth = '164px';
      box.style.padding = '8px 10px';
      box.style.borderRadius = 'var(--radius, 12px)';
      box.style.border = '1px solid var(--border, #E5E7EB)';
      box.style.background = 'var(--bg-elevated, #FFFFFF)';
      box.style.boxShadow = 'var(--shadow, 0 1px 3px rgba(27,28,31,.06))';
    }
    const head = el('div', 'focus-reminder-head');
    const mark = el('span', 'focus-reminder-level', '');
    const title = el('span', 'focus-reminder-title', '');
    if (!focusCssDeclared('.focus-reminder-head')) {
      head.style.display = 'flex';
      head.style.alignItems = 'center';
      head.style.gap = '6px';
    }
    if (!focusCssDeclared('.focus-reminder-level')) {
      mark.style.fontWeight = '700';
      mark.style.color = 'var(--accent, #3B82F6)';
    }
    if (!focusCssDeclared('.focus-reminder-title')) {
      title.style.fontSize = 'var(--text-xs, 12px)';
      title.style.flex = '1';
      title.style.whiteSpace = 'nowrap';
    }
    const fold = el('button', 'focus-reminder-fold', '–');
    fold.type = 'button';
    fold.title = '折叠 / 展开';
    fold.addEventListener('click', function (e) {
      e.stopPropagation();
      const ui = focusReminderUiState();
      ui.collapsed = !ui.collapsed;
      focusReminderSaveUi();
      focusReminderSync(Date.now(), true);
    });
    const close = el('button', 'focus-reminder-close', '×');
    close.type = 'button';
    close.title = '本次不显示（下一个专注单元自动恢复）';
    close.setAttribute('aria-label', '本次隐藏专注提醒');
    close.addEventListener('click', function (e) {
      e.stopPropagation();
      const ui = focusReminderUiState();
      ui.closedKey = focusReminderEl ? String(focusReminderEl.getAttribute('data-key') || '') : '';
      focusReminderSync(Date.now(), true);
    });
    if (!focusCssDeclared('.focus-reminder-fold') && !focusCssDeclared('.focus-reminder-close')) {
      [fold, close].forEach(function (b) {
        b.style.border = '0';
        b.style.background = 'transparent';
        b.style.cursor = 'pointer';
        b.style.color = 'var(--text-muted, #6B7280)';
        b.style.fontSize = 'var(--text-sm, 13px)';
        b.style.lineHeight = '1';
        b.style.padding = '0 2px';
      });
    }
    head.appendChild(mark);
    head.appendChild(title);
    head.appendChild(fold);
    head.appendChild(close);
    const clock = el('div', 'focus-reminder-clock', '');
    if (!focusCssDeclared('.focus-reminder-clock')) {
      clock.style.fontFamily = 'var(--font-mono, ui-monospace)';
      clock.style.fontSize = 'var(--text-xl, 20px)';
      clock.style.fontWeight = '700';
      clock.style.fontVariantNumeric = 'tabular-nums';
      clock.style.marginTop = '2px';
    }
    const meta = el('div', 'focus-reminder-meta', '');
    if (!focusCssDeclared('.focus-reminder-meta')) {
      meta.style.fontSize = 'var(--text-2xs, 11px)';
      meta.style.color = 'var(--text-muted, #6B7280)';
      meta.style.maxWidth = '210px';
    }
    box.appendChild(head);
    box.appendChild(clock);
    box.appendChild(meta);
    document.body.appendChild(box);
    focusReminderEl = box;
    return box;
  }

  // 同步悬浮提醒：任意视图可见；折叠/关闭为即时生效的会话态（折叠持久化）。
  function focusReminderSync(now, force) {
    if (typeof document === 'undefined' || !document.body) return { visible: false, rendered: false, info: null };
    const t = Number(now) || Date.now();
    const info = focusReminderInfo(loadFocus(), t);
    const ui = focusReminderUiState();
    const show = !!(info.visible && (!ui.closedKey || ui.closedKey !== info.key));
    if (!show) {
      if (focusReminderEl && focusReminderEl.parentNode) focusReminderEl.parentNode.removeChild(focusReminderEl);
      focusReminderEl = null;
      if (document.documentElement) document.documentElement.style.setProperty('--focus-reminder-space', '0px');
      return { visible: false, rendered: false, info: info };
    }
    const box = focusReminderEnsure();
    if (!box) return { visible: true, rendered: false, info: info };
    // 每拍重算落点：壳层高度会随视图（immersive 隐藏 .subnav）与窗口尺寸变化
    focusReminderPlace(box);
    box.setAttribute('data-mode', String(info.mode || ''));
    box.setAttribute('data-level', String(info.level || ''));
    box.setAttribute('data-key', String(info.key || ''));
    box.setAttribute('data-collapsed', ui.collapsed ? '1' : '0');
    box.classList.toggle('is-collapsed', !!ui.collapsed);
    const fold = box.querySelector('.focus-reminder-fold');
    if (fold) { fold.setAttribute('aria-expanded', ui.collapsed ? 'false' : 'true'); fold.setAttribute('aria-label', ui.collapsed ? '展开专注提醒' : '收起专注提醒'); }
    box.classList.toggle('is-expired', !!info.expired);
    const mark = box.querySelector('.focus-reminder-level');
    const title = box.querySelector('.focus-reminder-title');
    const clock = box.querySelector('.focus-reminder-clock');
    const meta = box.querySelector('.focus-reminder-meta');
    if (mark) mark.textContent = String(info.symbol || '#');
    if (title) title.textContent = String(info.title || '');
    if (clock) {
      clock.textContent = String(info.clock || '');
      clock.style.display = '';
    }
    if (meta) {
      const parts = [String(info.subtitle || '')];
      if (info.mode === 'focus' && info.plannedMin > 0) {
        parts.push('已过 ' + info.elapsedMin + ' 分 / 共 ' + info.plannedMin + ' 分');
      }
      if (info.mode === 'reserve' && info.workCount > 0) parts.push('已备 ' + info.workCount + ' 次');
      if (info.expired) parts.push('已到点，可完成');
      meta.textContent = parts.filter(function (x) { return !!x; }).join(' · ');
      meta.style.display = ui.collapsed ? 'none' : '';
    }
    if (document.documentElement) {
      const space = (box.offsetHeight + 12) + 'px';
      if (document.documentElement.style.getPropertyValue('--focus-reminder-space') !== space) document.documentElement.style.setProperty('--focus-reminder-space', space);
    }
    return { visible: true, rendered: true, info: info };
  }

  function focusReminderClear() {
    if (focusReminderTimer) {
      clearInterval(focusReminderTimer);
      focusReminderTimer = null;
    }
  }

  // 运行期入口：结算 + 落盘 + 重绘（只有真的结掉计划时才写盘/重绘；无逾期计划时只是读一次筛选）。
  // 挂在悬浮提醒的节拍上，因此在「浏览 / 统计」等任意视图下都会到期结算，不要求用户先打开专注链。
  // T150：两条口径都跑 —— 旧 `state.plans`（focusPlanAutoSettle）与运行期真正的计划层
  // `state.orgs`（focusPlanOrgAutoSettle）；任一有变化即落盘并重绘一次。
  function focusPlanAutoSettleApply(now) {
    const t = Number(now) || Date.now();
    const base = loadFocus();
    const a = focusPlanAutoSettle(base, t);
    const b = focusPlanOrgAutoSettle(a.changed ? a.state : base, t);
    if (!a.changed && !b.changed) return false;
    const next = b.changed ? b.state : a.state;
    saveFocus(next);
    // 逾期结算是破坏性动作（该计划的编制整体移出、归属链被清）：结算那一刻必须让用户知道，不能静默消失。
    // T151：节点已从编制树移出 ⇒ 名字要从结算返回的归档信息里取（不能再 focusFindOrg）。
    const gone = (b.settled || []).filter(function (s) { return s && s.cleared; });
    if (gone.length && typeof toast === 'function') {
      const pick = function (s) {
        const rec = (focusArchiveList(next) || []).filter(function (r) {
          return s.archived && String(r.id) === String(s.archived.id);
        })[0];
        return (rec && (rec.orgName || focusArchiveLabel(rec, next.settings))) || '计划任务';
      };
      const legacy = gone.filter(function (s) { return s.legacy; });
      const fresh = gone.filter(function (s) { return !s.legacy; });
      if (fresh.length) {
        toast('计划已逾期未转正 · 编制已移出并归档、归属链已清空：' + fresh.map(pick).join('、'));
      } else if (legacy.length) {
        // 2.1.7 老数据：当时只打了「已逾期」标记、编制仍留在树上；这里补做归档，必须告知用户
        toast('历史逾期计划已补做归档 · 编制已移出、归属链已清空：' + legacy.map(pick).join('、'));
      }
    }
    try { renderApp(); } catch (e) { /* 重绘失败不影响已落盘的结算结果，下个节拍会再同步 */ }
    return true;
  }

  // 独立于专注视图的定时器：既有的 focusTickTimer 在离开 actFocus 时会停表，
  // 悬浮提醒必须在「浏览 / 统计」等任意视图下继续走秒，故自己起一个 1s 表。
  function focusReminderStart() {
    if (typeof document === 'undefined') return false;
    focusPlanAutoSettleApply(Date.now());
    focusReminderSync(Date.now(), true);
    if (focusReminderTimer) return true;
    focusReminderTimer = setInterval(function () {
      try { focusPlanAutoSettleApply(Date.now()); } catch (e) { /* 到期结算失败不影响提醒走秒 */ }
      try { focusReminderSync(Date.now(), false); } catch (e) { /* 提醒渲染失败不影响主流程 */ }
    }, 1000);
    return true;
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    if (document.body) focusReminderStart();
    else document.addEventListener('DOMContentLoaded', function () { focusReminderStart(); });
  }

  // ---------------- UI：层级折叠键（T157） ----------------
  // 折叠键内联兜底（t27）：桌面 ≥28×28、≤420px 或触屏 ≥40×40（视觉细节交给 style.css / t28）。
  // 判定选择器必须指向「新」折叠键类名 .focus-tree-fold-level：旧的 .focus-tree-expand 已随
  // 每行详情展开键删除，若继续拿它判定，会把已由 CSS 覆盖的场景又写上内联尺寸。
  function focusTreeFoldDefaults(btn) {
    if (focusCssDeclared('.focus-tree-row .focus-tree-fold-level')) return;
    const narrow = !!((window.matchMedia && window.matchMedia('(max-width: 420px)').matches) || ('ontouchstart' in window));
    const px = narrow ? 40 : 28;
    btn.style.minWidth = px + 'px';
    btn.style.minHeight = px + 'px';
    btn.style.padding = narrow ? '0 10px' : '0 8px';
  }

  // T157：层级折叠键的唯一构造点 —— 编制行（org）与伪根行（未编入 / 已编入）共用同一份口径，
  // 避免两处各写一套 aria / 热区导致状态漂移：
  //   · 状态：r.collapsed 为真 → 收起（▸ + aria-expanded="false" + data-collapsed="1"），
  //     为假 → 展开（▾ + aria-expanded="true" + data-collapsed="0"）；
  //   · 交互：原生 button，Enter / Space 与点击等效；点击写 focusUiState.foldOpen[r.id]
  //     （显式展开集合：true=展开、false=收起）后整树重渲染；
  //   · 热区：交给 focusTreeFoldDefaults + style.css（桌面 28×28、≤420px 与触屏 40×40）。
  function focusTreeFoldKeyEl(r) {
    const collapsed = !!(r && r.collapsed);
    const fold = el('button', 'focus-tree-fold focus-tree-fold-level', collapsed ? '▸' : '▾');
    fold.type = 'button';
    fold.title = collapsed ? '展开下级' : '收起下级';
    fold.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    fold.setAttribute('aria-label', (collapsed ? '展开下级 ' : '收起下级 ') + String((r && r.label) || ''));
    fold.setAttribute('data-collapsed', collapsed ? '1' : '0');
    fold.setAttribute('data-fold-id', String((r && r.id) || ''));
    focusTreeFoldDefaults(fold);
    fold.addEventListener('click', function (e) {
      e.stopPropagation();
      // 按「本次渲染快照」取反：连点/重入都不会把状态翻回去（true=展开，false=收起）
      focusUiState.foldOpen[r.id] = collapsed;
      renderApp();
    });
    return fold;
  }

  // ---------------- UI：状态树（编制 + 计划合并） ----------------
  function focusRenderTree(wrap, st, now) {
    // 计划模式开关
    const modeRow = el('div', 'act-section-head');
    const treeTitle = el('h3', null, '状态树');
    treeTitle.appendChild(contextHelp('ctdp', '按层级查看任务编制；计划模式可创建计划层，满足条件后转正。'));
    modeRow.appendChild(treeTitle);
    const modeBtn = el('button', 'chip' + (st.planMode ? ' active' : ''), st.planMode ? '计划模式：开' : '计划模式：关');
    modeBtn.addEventListener('click', function () {
      focusApply(function (s) { return focusSetPlanMode(s, !s.planMode); });
    });
    modeRow.appendChild(modeBtn);
    wrap.appendChild(modeRow);

    // 只汇总当前真实数据，不把预约链计数当成已完成任务单元。
    const summary = el('div', 'focus-tree-summary');
    const allUnits = (st.units || []).filter(Boolean);
    const allOrgs = (st.orgs || []).filter(Boolean);
    [['任务单元', allUnits.length], ['已编入', allUnits.filter(function (u) { return !!u.orgId; }).length], ['计划中', allOrgs.filter(focusOrgPending).length]].forEach(function (item) {
      const metric = el('div', 'focus-tree-summary-item');
      metric.appendChild(el('span', null, item[0])); metric.appendChild(el('strong', null, String(item[1]))); summary.appendChild(metric);
    });
    wrap.appendChild(summary);

    // 计划摘要（合并自原计划页）——两条口径都给：旧 state.plans + 运行期真正的计划层 orgs
    const dueSoon = focusPlanDueSoon(st, now);
    const orgSoon = focusPlanOrgDueSoon(st, now);
    if (dueSoon.length || orgSoon.length) {
      // 临近截止：**自动关闭**——计划完成（转正 ⇒ 不再入列）或违规（逾期 ⇒ 结算后节点已移出、链已清）后面板自行消失，
      // 因此这里没有关闭按钮（判据见 focusPlanOrgDueSoon / focusPlanDueSoon）。
      const warn = el('div', 'act-panel focus-plan-warn');
      warn.appendChild(el('div', 'focus-await-title', '临近截止'));
      dueSoon.forEach(function (p) {
        warn.appendChild(el('div', null, p.title + ' · 截止 ' + focusFmtTs(p.dueAt) + ' · 已填 ' + focusPlanFilledCount(st, p.id) + '/' + p.targetCount));
      });
      orgSoon.forEach(function (o) {
        warn.appendChild(el('div', null, o.name + ' · 截止 ' + focusFmtTs(o.dueAt) + ' · 待转正'));
      });
      wrap.appendChild(warn);
    }
    // 已逾期提示（**手动关闭**，T152）：只看没被关掉的那些；2.1.7 老标记会在下一次结算时补做归档，届时本条自然消失
    const orgExpired = focusWarnExpiredOpen(st);
    if (orgExpired.length) {
      const gone = el('div', 'act-panel focus-plan-warn');
      const goneHead = el('div', 'focus-warn-head');
      goneHead.appendChild(el('div', 'focus-await-title', '已逾期 · 任务链已清空'));
      const closeGone = el('button', 'btn small', '关闭提醒');
      closeGone.addEventListener('click', function () {
        focusApply(function (s) {
          return focusCloseExpiredWarn(s, orgExpired.map(function (o) { return o.id; }));
        }, '已关闭逾期提醒');
      });
      goneHead.appendChild(closeGone);
      gone.appendChild(goneHead);
      orgExpired.forEach(function (o) {
        gone.appendChild(el('div', null, o.name + ' · 截止 ' + focusFmtTs(o.dueAt) + ' · 未转正，链已清空'));
      });
      wrap.appendChild(gone);
    }
    // 已归档提示（**手动关闭**，T152）：只在出现「比上次确认更新」的归档记录时出现；明细在专注链的「归档」页签
    const arcHint = focusArchiveHintRec(st);
    if (arcHint) {
      const recentArc = focusArchiveList(st).slice(0, 3);
      const arcPanel = el('div', 'act-panel focus-archive-hint');
      const arcHead = el('div', 'focus-warn-head');
      arcHead.appendChild(el('div', 'focus-await-title', '已归档 · 逾期未转正'));
      const closeArc = el('button', 'btn small', '关闭提醒');
      closeArc.addEventListener('click', function () {
        focusApply(function (s) { return focusCloseArchiveHint(s); }, '已关闭归档提醒');
      });
      arcHead.appendChild(closeArc);
      arcPanel.appendChild(arcHead);
      recentArc.forEach(function (rec) {
        arcPanel.appendChild(el('div', null, focusArchiveLabel(rec, st.settings) + ' · 清空于 ' + focusFmtTs(rec.clearedAt)
          + ' · 编制 ' + (rec.nodes.length - 1) + ' 下级 / ' + rec.units.length + ' 单元'
          + (rec.chains.length ? ' · 链：' + rec.chains.map(function (c) { return c.label + (c.cleared ? '（已清空）' : '（剩余 ' + c.workCountAfter + '）'); }).join('、') : '')));
      });
      const more = el('button', 'btn small');
      if (typeof icon === 'function') more.appendChild(icon('archive'));
      more.appendChild(document.createTextNode(' 查看归档'));
      more.addEventListener('click', function () { focusGoArchive(); });
      arcPanel.appendChild(more);
      wrap.appendChild(arcPanel);
    }

    // 树工具：是否编入 + 链 筛选（两类），以及多选/计划操作
    const selIds = focusSelectedIds();
    const tools = el('div', 'focus-tree-tools');
    const viewReserve = focusUiState.chainFilter === FOCUS_RESERVE_CHAIN_ID;
    if (st.planMode && !viewReserve) {
      const addPlan = el('button', 'btn small primary', '＋ 计划任务');
      addPlan.addEventListener('click', function () { focusOpenPlanTaskModal(st); });
      tools.appendChild(addPlan);
    }
    if (selIds.length && !viewReserve) {
      tools.appendChild(el('span', 'muted', '已选 ' + selIds.length + ' 项'));
      const combine = el('button', 'btn small', '组合到新上级');
      combine.addEventListener('click', function () { focusOpenCombineModal(st); });
      tools.appendChild(combine);
      const moveBtn = el('button', 'btn small', '移动到…');
      moveBtn.addEventListener('click', function () { focusOpenMoveModal(st, selIds); });
      tools.appendChild(moveBtn);
      const clear = el('button', 'btn small', '取消选择');
      clear.addEventListener('click', function () {
        focusUiState.selected = {};
        renderApp();
      });
      tools.appendChild(clear);
    }
    wrap.appendChild(tools);

    // 筛选行 1：是否编入
    const filterRow1 = el('div', 'chips focus-filter-row');
    filterRow1.appendChild(el('span', 'focus-filter-label', '编入'));
    [['all', '全部'], ['assigned', '已编入'], ['unassigned', '未编入']].forEach(function (t) {
      const chip = el('button', 'chip' + (focusUiState.assignFilter === t[0] ? ' active' : ''), t[1]);
      chip.addEventListener('click', function () {
        focusUiState.assignFilter = t[0];
        renderApp();
      });
      filterRow1.appendChild(chip);
    });
    wrap.appendChild(filterRow1);

    // 筛选行 2：链
    const filterRow2 = el('div', 'chips focus-filter-row');
    filterRow2.appendChild(el('span', 'focus-filter-label', '链'));
    const cAll = el('button', 'chip' + (!focusUiState.chainFilter ? ' active' : ''), '全部');
    cAll.addEventListener('click', function () { focusUiState.chainFilter = null; renderApp(); });
    filterRow2.appendChild(cAll);
    st.chains.forEach(function (c) {
      const isRes = c.role === 'reserve';
      const nm = isRes ? '预约链' : (c.tier === 'main' ? '主链' : '普通');
      const chip = el('button', 'chip' + (focusUiState.chainFilter === c.id ? ' active' : ''),
        nm + (isRes ? ' #' + c.workCount : ' ' + focusWorkLabel(c.workCount)));
      chip.addEventListener('click', function () {
        focusUiState.chainFilter = c.id;
        renderApp();
      });
      filterRow2.appendChild(chip);
    });
    if (viewReserve) filterRow2.appendChild(contextHelp('ctdp', '预约链仅计数，不支持编制操作。'));
    wrap.appendChild(filterRow2);

    const rows = focusTreeRows(st, {
      expanded: focusUiState.foldOpen,
      assignFilter: focusUiState.assignFilter,
      chainFilter: focusUiState.chainFilter
    });
    const tree = el('div', 'act-panel focus-tree');
    tree.id = 'focusTree';
    // 树杈缩进步长（t27 渲染端唯一真源）：每层固定 FOCUS_TREE_INDENT_PX，经 CSS 变量暴露给
    // style.css（t28 落地视觉）；行上只写 data-depth / data-indent，不写各行不同的 padding 数字。
    tree.style.setProperty('--focus-tree-indent', FOCUS_TREE_INDENT_PX + 'px');
    tree.setAttribute('data-indent-step', String(FOCUS_TREE_INDENT_PX));
    const filteredUnits = allUnits.filter(function (u) {
      return (!focusUiState.chainFilter || String(u.chainId) === String(focusUiState.chainFilter)) &&
        (focusUiState.assignFilter === 'all' || (focusUiState.assignFilter === 'assigned' ? !!u.orgId : !u.orgId));
    });
    if (!rows.length && (allUnits.length || allOrgs.length)) tree.appendChild(el('p', 'muted', '此筛选下暂无任务。'));

    const guides = focusTreeGuides(rows);

    // 展开行主键复用纯函数 focusTreeExpandKey(node)（见上文「两段式第二段」段）
    function focusIsExpanded(r) {
      return !!focusUiState.expanded[focusTreeExpandKey(r)];
    }
    function focusToggleExpanded(r) {
      const k = focusTreeExpandKey(r);
      focusUiState.expanded[k] = !focusUiState.expanded[k];
      renderApp();
    }

    // 点击行/模块即展开详情（t27）：删除每行独立详情展开键，行本身成为展开开关。
    // 行内既有控件（按钮/复选框/下拉/链接）不触发展开（保持各自的 stopPropagation 语义）。
    function focusRowInteractive(target) {
      const t = target || null;
      if (!t || typeof t.closest !== 'function') return false;
      return !!t.closest('button, input, select, textarea, a, label, option, summary, details');
    }

    // 行 = button 语义：role/tabindex/aria-expanded，Enter / Space 与鼠标点击等效
    function focusBindRowExpand(row, r) {
      if (!row || !r || r.kind === 'root') return;
      const open = focusIsExpanded(r);
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.setAttribute('aria-expanded', open ? 'true' : 'false');
      row.setAttribute('data-expand-toggle', 'row');
      row.title = open ? '收起详情' : '展开详情';
      row.addEventListener('click', function (e) {
        if (focusRowInteractive(e.target)) return;
        focusToggleExpanded(r);
      });
      row.addEventListener('keydown', function (e) {
        const k = e.key;
        if (k !== 'Enter' && k !== ' ' && k !== 'Spacebar') return;
        if (focusRowInteractive(e.target)) return;
        e.preventDefault();
        focusToggleExpanded(r);
        // t27：renderApp 整树重渲染会丢掉焦点 → 键盘触发后把焦点交还给同一行，
        // Enter / Space 因而是可连续使用的等效开关（否则第二次按键落到 body 上）。
        const again = document.querySelector('.focus-tree-row[data-id="' + String(r.id) + '"]');
        if (again && typeof again.focus === 'function') again.focus();
      });
    }

    // 第二段展开面板（t27，Linear 风）：标题只放主体名称，「番号 / 层次名」各为独立元素；
    // 「是否计划中」「计划截止日期」提升为状态标签；其余字段进模块卡（并列块），空值给明确文案。
    function focusTreeExpandPanelEl(st, r, now) {
      const info = focusTreeExpandFields(st, r, now);
      const pane = el('div', 'focus-tree-expand-panel act-panel');
      pane.setAttribute('data-id', String(r.id));
      pane.setAttribute('data-kind', String(r.kind));
      pane.setAttribute('role', 'group');
      const head = el('div', 'focus-tree-expand-head');
      if (info.seqText) head.appendChild(el('span', 'focus-tree-expand-seq', String(info.seqText)));
      if (info.levelText) head.appendChild(el('span', 'focus-tree-expand-level', String(info.levelText)));
      head.appendChild(el('span', 'focus-tree-expand-title', String(info.title || '')));
      pane.appendChild(head);

      // 状态标签：只用文字区分「计划中 / 已完成层次」「有截止 / 无截止」，不用颜色与图标
      const tags = focusExpandTagViews(info);
      if (tags.length) {
        const tagBox = el('div', 'focus-tree-expand-tags');
        tags.forEach(function (t) {
          const tag = el('span', 'focus-tree-expand-tag');
          tag.setAttribute('data-kind', String(t.kind));
          tag.title = String(t.title || '');
          tag.appendChild(el('span', 'focus-tree-expand-tag-key', String(t.key)));
          tag.appendChild(el('span', 'focus-tree-expand-tag-val', String(t.text)));
          tagBox.appendChild(tag);
        });
        pane.appendChild(tagBox);
      }

      // 模块卡：起止时间 / 总时间（实际·计划）/ 平均完成度 / 下级数量 / 单元数量
      const grid = el('div', 'focus-tree-expand-grid');
      focusExpandModuleViews(info).forEach(function (m) {
        const mod = el('div', 'focus-tree-expand-mod focus-tree-expand-field');
        mod.appendChild(el('span', 'focus-tree-expand-mod-key focus-tree-expand-key', String(m.key)));
        mod.appendChild(el('span', 'focus-tree-expand-mod-val focus-tree-expand-val', String(m.val)));
        grid.appendChild(mod);
      });
      pane.appendChild(grid);

      // 归属行（t36：已编入才渲染）。本行是全仓唯一拼「归属 」前缀的地方；未编入单元没有本行，
      // 它的归属由单元模块卡字段行 ['归属','未编入'] 承载（focusTreeExpandFields）——两处互斥，
      // 保证 DOM 中每个单元展开面板里「归属」恰好一次（t25:attribution-* 三条断言同源）。
      if (info.parent && info.parent.attached) {
        pane.appendChild(el('div', 'focus-tree-expand-attr', '归属 ' + String(info.parent.text || '')));
      }
      return pane;
    }

    // 主行名称元素见模块级 focusTreeLabelEl（T151 起提升到模块作用域，归档树复用同一构造）

    // 单元类型标签（t41）：渲染在该单元行**上方**的独立块级元素（风味开/关两种模式都显示）。
    // 纯展示，因此：不设 draggable、不绑任何 click/drag 监听（点它不改该行的展开态与选中态）；
    // 文本取 settings.typeNames[typeKey]（空/未知 typeKey 回退「专注」）。
    // 类名 .focus-unit-type-tag；data-id/data-type/data-depth/data-indent 供 style.css 与探针对齐用。
    // 视觉（字号/间距/≤420px 表现）由后续 style.css 任务落地——本任务只保证结构、语义、无横向溢出。
    function focusUnitTypeTagEl(unit, depth, settings) {
      const key = focusUnitTypeKey(unit);
      const tag = el('div', 'focus-unit-type-tag', focusUnitTypeLabel(unit, settings));
      if (unit && unit.id != null) tag.setAttribute('data-id', String(unit.id));
      tag.setAttribute('data-type', key);
      tag.setAttribute('data-depth', String(Number(depth) || 0));
      tag.setAttribute('data-indent', String((Number(depth) || 0) * FOCUS_TREE_INDENT_PX));
      tag.title = '单元类型：' + focusUnitTypeLabel(unit, settings);
      return tag;
    }

    // 操作收进原生菜单，保持节点行精简，键盘和触屏均可使用。
    function focusTreeActionMenu(label) {
      const menu = el('details', 'focus-tree-menu');
      const trigger = el('summary', 'focus-tree-menu-trigger');
      trigger.setAttribute('aria-label', '更多操作：' + label);
      trigger.setAttribute('title', '更多操作');
      trigger.appendChild(icon('more'));
      menu.appendChild(trigger);
      const actions = el('div', 'focus-tree-acts');
      menu.appendChild(actions);
      menu.addEventListener('toggle', function () {
        if (!menu.open) return;
        tree.querySelectorAll('.focus-tree-menu[open]').forEach(function (other) {
          if (other !== menu) other.open = false;
        });
      });
      menu.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menu.open) {
          event.preventDefault(); event.stopPropagation(); menu.open = false; trigger.focus();
        }
      });
      return { menu: menu, actions: actions };
    }

    rows.forEach(function (r, idx) {
      const gd = guides[idx] || { text: '', depth: 0 };
      const expanded = focusIsExpanded(r);
      const row = el('div', 'focus-tree-row' + (focusUiState.selected[r.id] ? ' selected' : '') + (expanded ? ' is-expanded' : ''));
      // 2.2.0 回滚 2.0：缩进不再靠 paddingLeft + 彩色块，改由树杈引导线（前缀字符）递进
      row.setAttribute('data-id', r.id);
      row.setAttribute('data-kind', r.kind);
      row.setAttribute('data-depth', String(r.depth));
      // t27：缩进按统一步长暴露（depth * FOCUS_TREE_INDENT_PX），不写各行不同的 paddingLeft
      row.setAttribute('data-indent', String((Number(r.depth) || 0) * FOCUS_TREE_INDENT_PX));

      // 层级：由显式类型（unit/group/corps/army）决定 → data-level 只作结构标记；
      // 不再写任何字号/字重/彩色描边/底色内联样式（层次可辨认改由树杈 + 风味开的行内层级名承担）
      const nodeLevel = r.level || (r.kind === 'unit' ? 'unit' : null);
      if (nodeLevel) {
        row.setAttribute('data-level', nodeLevel);
        row.classList.add('focus-level-' + nodeLevel);
      }

      // t27：点行即展开详情（role=button + tabindex + aria-expanded，Enter/Space 等效）
      focusBindRowExpand(row, r);
      if (r.kind !== 'root') row.setAttribute('aria-label', '第 ' + (Number(r.depth) + 1) + ' 层，' + r.label);

      // 树杈引导线：父级竖线 + 同级分支（├ / └），纯字符、与颜色无关。
      // t27：data-chain = 逐层「还有下文」位串（1/0），data-span = 列数（= chars），data-indent = 步长缩进，
      // 供 style.css（t28）画连续竖线与收口用；字符本身仍是唯一真源，渲染端不改写。
      const guide = el('span', 'focus-tree-guide', String(gd.text || (r.depth > 0 ? '└─' : '──')));
      guide.setAttribute('data-depth', String(r.depth));
      guide.setAttribute('data-last', gd.last ? '1' : '0');
      guide.setAttribute('data-chain', (Array.isArray(gd.chain) ? gd.chain : []).map(function (b) { return b ? '1' : '0'; }).join(''));
      guide.setAttribute('data-span', String(Number(gd.chars) || 0));
      guide.setAttribute('data-indent', String((Number(r.depth) || 0) * FOCUS_TREE_INDENT_PX));
      guide.setAttribute('aria-hidden', 'true');
      row.appendChild(guide);

      // 多选
      if (r.kind === 'unit' || r.kind === 'org') {
        const cb = el('input', 'focus-tree-check');
        cb.type = 'checkbox';
        cb.setAttribute('aria-label', '选择 ' + r.label);
        cb.checked = !!focusUiState.selected[r.id];
        cb.addEventListener('click', function (e) {
          e.stopPropagation();
          focusUiState.selected[r.id] = !focusUiState.selected[r.id];
          renderApp();
        });
        row.appendChild(cb);
      }

      // 拖放：把选中项/自身放进目标 org
      if (r.kind === 'org') {
        row.addEventListener('dragover', function (e) { e.preventDefault(); row.classList.add('drop'); });
        row.addEventListener('dragleave', function () { row.classList.remove('drop'); });
        row.addEventListener('drop', function (e) {
          e.preventDefault();
          row.classList.remove('drop');
          const ids = focusSelectedIds();
          const src = focusUiState.dragId;
          const targetId = r.id;
          const list = ids.length ? ids : (src ? [src] : []);
          if (!list.length) return;
          focusApply(function (s) {
            // 拖放同样受层次约束：节点只能编入其上一级
            return focusAttachNodes(s, list, targetId, Date.now());
          }, '已编入 ' + r.label);
        });
      }

      if (r.kind === 'org') {
        // 层级折叠键（t27 更显眼）：独立类名 focus-tree-fold-level + data-collapsed + aria-expanded；
        // 保留 focus-tree-fold 基类（既有选择器/样式继续命中）。T157 起构造收敛到模块级
        // focusTreeFoldKeyEl（与伪根共用同一份 aria/热区口径），此处只负责挂到行上。
        row.appendChild(focusTreeFoldKeyEl(r));
        // t27：每行独立的详情展开键已删除 → 点行/模块即展开（见 focusBindRowExpand）

        const main = el('div', 'focus-tree-main');
        // 主行两段式第一段：风味关 = 番号（●/▲/◆）+ 名称；风味开 = 中文序数层级名 + 名称（label 是单一真源）。
        // t41：层次徽标 chip 已下线，行内不再追加任何层次徽标。
        main.appendChild(focusTreeLabelEl(r.label));
        // 「计划层 / 已完成层次」只用文字区分（不得用颜色或图标）
        const stateTag = focusOrgStateLabel(r.org);
        if (stateTag) main.appendChild(el('span', 'focus-tree-state', stateTag));
        const levelName = (st.settings.levelNames || {})[r.level] || (r.visual && r.visual.name) || r.level;
        const aggregate = r.aggregates || focusOrgAggregates(st, r.id);
        const info = [levelName, focusNextLevelCount(st, r.id) + ' 个下级', aggregate.unitCount + ' 个单元'];
        if (aggregate.unitCount) info.push(focusFmtDur(aggregate.totalMin));
        main.appendChild(el('span', 'focus-tree-caption', info.join(' · ')));
        row.appendChild(main);

        const actionMenu = focusTreeActionMenu(r.label);
        const act = actionMenu.actions;
        const addChild = el('button', 'btn small', '＋子级');
        addChild.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!st.planMode) { toast('请先开启计划模式'); return; }
          focusOpenInlineChildModal(r.org, st);
        });
        act.appendChild(addChild);

        const rename = el('button', 'btn small', '改名');
        rename.addEventListener('click', function (e) {
          e.stopPropagation();
          focusOpenRenameOrgModal(r.org);
        });
        act.appendChild(rename);

        if (r.org.fromPlan && !r.org.formalized) {
          const finChk = focusOrgCanFormalize(st, r.id);
          const finHint = focusFormalizeHint(finChk);
          const fin = el('button', 'btn small primary', '转正');
          if (!finChk.ok) {
            // 只在满足条件时可用：下级数量达下限，且下级全部为完成单元
            fin.disabled = true;
            fin.title = finHint;
          } else {
            fin.addEventListener('click', function (e) {
              e.stopPropagation();
              const chk = focusOrgCanFormalize(loadFocus(), r.id);
              if (!chk.ok) { toast(focusReasonText(chk.reason)); return; }
              focusApply(function (s) { return focusFormalizeOrg(s, r.id, Date.now()); }, '已转正为已完成层次');
            });
          }
          act.appendChild(fin);
          if (finHint) act.appendChild(el('span', 'focus-tree-hint focus-tree-meta', finHint));
        }

        const del = el('button', 'btn small danger', '删');
        del.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!window.confirm('删除该节点将级联子孙，单元回「未编入」。确认？')) return;
          focusApply(function (s) { return focusDeleteOrg(s, r.id, Date.now()); }, '已删除');
        });
        act.appendChild(del);
        row.appendChild(actionMenu.menu);
      } else if (r.kind === 'unit') {
        row.draggable = true;
        row.addEventListener('dragstart', function () {
          focusUiState.dragId = r.id;
          if (!focusUiState.selected[r.id]) {
            focusUiState.selected = {};
            focusUiState.selected[r.id] = true;
          }
        });
        row.addEventListener('dragend', function () { focusUiState.dragId = null; });

        // t27：每行独立的详情展开键已删除 → 点行/模块即展开（见 focusBindRowExpand）

        // T157 布局：单元行是叶，没有折叠键；补一个与折叠键同宽的占位格（style.css
        // .focus-tree-fold-slot），使同一 depth 的编制行与单元行主行左缘对齐（此前相差 28+6px）。
        row.appendChild(el('span', 'focus-tree-fold-slot'));

        const main = el('div', 'focus-tree-main');
        const u = r.unit;
        // 主行两段式第一段（label 是单一真源）：风味关 = 番号 `#N` + 名称；风味开 = `第82任务单元 · 名称`
        // t41：类型改由行上方 .focus-unit-type-tag 承担（行内不再重复类型/层次徽标）
        main.appendChild(focusTreeLabelEl(r.label));
        main.appendChild(el('span', 'focus-tree-caption', focusFmtDur(u.actualMin) + ' · 完成度 ' + focusClampPct(u.completion) + '%'));
        row.appendChild(main);

        const actionMenu = focusTreeActionMenu(r.label);
        const act = actionMenu.actions;
        const editName = el('button', 'btn small', '改名');
        editName.addEventListener('click', function (e) {
          e.stopPropagation();
          focusOpenRenameUnitModal(u);
        });
        act.appendChild(editName);
        row.appendChild(actionMenu.menu);
      } else {
        // T157：伪根（未编入 / 已编入）也要能展开下级 —— 先补多选框占位格，再挂与编制行
        // 同口径的折叠键，最后才是标题；两格宽度与编制行的 checkbox + 折叠键一致，列对齐。
        row.appendChild(el('span', 'focus-tree-check-slot'));
        row.appendChild(focusTreeFoldKeyEl(r));
        row.appendChild(el('span', 'focus-tree-root', r.label));
        const count = focusUiState.assignFilter === 'assigned' ? filteredUnits.length : filteredUnits.filter(function (u) { return !u.orgId; }).length;
        row.appendChild(el('span', 'focus-tree-root-count', count + ' 项'));
      }
      // t41：单元类型标签渲染在该单元行**上方**（同一 tree 容器内的独立元素，左缘与所属行对齐）
      if (r.kind === 'unit') tree.appendChild(focusUnitTypeTagEl(r.unit, r.depth, st.settings));
      tree.appendChild(row);
      // 第二段：展开后追加一行字段面板（主行右侧按钮驱动；面板是树的兄弟节点，不打断树杈结构）
      if (expanded && r.kind !== 'root') tree.appendChild(focusTreeExpandPanelEl(st, r, now));
    });
    if (!allUnits.length && !allOrgs.length) {
      const empty = el('div', 'focus-tree-empty');
      const illustration = el('img', 'focus-tree-illustration'); illustration.src = 'assets/empty-focus-tree.png'; illustration.alt = ''; illustration.loading = 'lazy'; empty.appendChild(illustration);
      empty.appendChild(el('p', null, '暂无任务单元'));
      const go = el('button', 'btn small', '开始专注');
      go.type = 'button'; go.addEventListener('click', function () { focusUiState.tab = 'seat'; renderApp(); });
      empty.appendChild(go); tree.appendChild(empty);
    }
    wrap.appendChild(tree);
  }

  // ---------------- UI：归档栏目（T151） ----------------
  // 归档 = 逾期未转正的计划编制快照（计划节点 + 下级节点 + 已编入单元 + 链归属）。
  // 只读：现场节点已被移出，这里只回看当时的编成，不提供任何编辑入口。
  function renderFocusArchiveSection(wrap) {
    const st = loadFocus();
    const all = focusArchiveList(st);
    const facets = focusArchiveChainFacets(st);
    if (focusArchiveUi.chainFilter !== 'all' && !facets.some(function (f) { return f.id === focusArchiveUi.chainFilter; })) {
      focusArchiveUi.chainFilter = 'all';
    }

    const head = el('div', 'act-section-head');
    const heading = el('h3', null, '归档 · 已清空的历史链编制');
    heading.appendChild(contextHelp('ctdp', '计划逾期未转正或手动清空链时，相关编制会归档；归档仅供查看。'));
    head.appendChild(heading);
    wrap.appendChild(head);

    if (!all.length) {
      const empty = el('div', 'act-panel');
      empty.appendChild(illus('empty-focus'));
      empty.appendChild(el('p', null, '还没有归档。'));
      wrap.appendChild(empty);
      return;
    }

    const chips = el('div', 'focus-tree-tools');
    const mkChip = function (key, label) {
      const b = el('button', 'chip' + (focusArchiveUi.chainFilter === key ? ' active' : ''), label);
      b.addEventListener('click', function () {
        focusArchiveUi.chainFilter = key;
        renderApp();
      });
      return b;
    };
    chips.appendChild(mkChip('all', '全部 ' + all.length));
    facets.forEach(function (f) {
      chips.appendChild(mkChip(f.id, (f.label || '链') + ' ' + f.count));
    });
    wrap.appendChild(chips);

    const list = focusArchiveList(st, focusArchiveUi.chainFilter === 'all' ? null : focusArchiveUi.chainFilter);
    const unitTotal = list.reduce(function (n, r) { return n + r.units.length; }, 0);
    wrap.appendChild(el('div', 'act-hint', '共 ' + list.length + ' 条归档 · 累计移出 ' + unitTotal + ' 个已编入单元'));

    list.forEach(function (rec) {
      wrap.appendChild(focusArchiveCardEl(rec, st));
    });
  }

  // 单条归档卡片：标题 + 元信息 + 可展开的编制树（复用 focusTreeGuides 画树杈）
  // 主行名称：长名称靠「最小宽度 0 + 溢出隐藏」在 flex 行内收窄，
  // 不写 textOverflow（避免越权改视觉），但保证不会把行/页面撑宽（移动端 ≤420px 无横向溢出）
  // T151：由 renderFocusSection 内部提升到模块作用域——归档树（focusArchiveCardEl）要复用同一构造。
  function focusTreeLabelEl(text) {
    const box = el('div', 'focus-tree-label', text);
    box.title = String(text == null ? '' : text);
    box.style.minWidth = '0';
    box.style.maxWidth = '100%';
    box.style.overflow = 'hidden';
    box.style.boxSizing = 'border-box';
    return box;
  }

  function focusArchiveCardEl(rec, st) {
    const setts = (st && st.settings) || null;
    const card = el('div', 'act-panel focus-archive-card');
    const title = el('div', 'focus-archive-title');
    title.appendChild(el('strong', null, focusArchiveLabel(rec, setts)));
    title.appendChild(el('span', 'muted', '　清空于 ' + focusFmtTs(rec.clearedAt)));
    card.appendChild(title);

    const parts = [];
    if (rec.reason === 'manual_clear_all') parts.push('手动清空所有链');
    parts.push('截止 ' + (rec.dueAt ? focusFmtTs(rec.dueAt) : '—'));
    parts.push('编制 ' + Math.max(0, rec.nodes.length - 1) + ' 个下级节点 / ' + rec.units.length + ' 个已编入单元');
    if (rec.chains.length) {
      parts.push('链：' + rec.chains.map(function (c) {
        return c.label + '（移出 ' + c.removed + ' · ' + (c.cleared ? '整条已清空' : '剩余 ' + c.workCountAfter) + '）';
      }).join('、'));
    } else {
      parts.push('未编入任何链');
    }
    card.appendChild(el('div', 'focus-archive-meta muted', parts.join(' · ')));

    const rows = focusArchiveTreeRows(rec);
    const open = !!focusArchiveUi.expanded[rec.id];
    const toggle = el('button', 'btn small', open ? '收起编制' : '展开编制（' + rows.length + ' 行）');
    toggle.addEventListener('click', function () {
      focusArchiveUi.expanded[rec.id] = !open;
      renderApp();
    });
    card.appendChild(toggle);
    if (!open) return card;

    const guides = focusTreeGuides(rows);
    const tree = el('div', 'focus-tree focus-archive-tree');
    rows.forEach(function (r, i) {
      const gd = guides[i] || { text: '', depth: 0, last: true, chain: [], chars: 0 };
      const row = el('div', 'focus-tree-row' + (r.kind === 'unit' ? ' focus-archive-unit' : ' focus-archive-org'));
      row.setAttribute('data-kind', r.kind);
      row.setAttribute('data-depth', String(r.depth));
      row.setAttribute('data-indent', String((Number(r.depth) || 0) * FOCUS_TREE_INDENT_PX));
      const guide = el('span', 'focus-tree-guide', String(gd.text || (r.depth > 0 ? '└─' : '──')));
      guide.setAttribute('data-depth', String(r.depth));
      guide.setAttribute('data-last', gd.last ? '1' : '0');
      guide.setAttribute('data-chain', (Array.isArray(gd.chain) ? gd.chain : []).map(function (b) { return b ? '1' : '0'; }).join(''));
      guide.setAttribute('data-span', String(Number(gd.chars) || 0));
      guide.setAttribute('aria-hidden', 'true');
      row.appendChild(guide);
      const main = el('div', 'focus-tree-main');
      if (r.kind === 'org') {
        main.appendChild(focusTreeLabelEl(focusOrgLabel(r.node, setts)));
        const tag = (r.node && r.node.formalized) ? '已完成层次' : ((r.node && r.node.fromPlan) ? '计划中 · 逾期未转正' : '');
        if (tag) main.appendChild(el('span', 'focus-tree-state', tag));
      } else {
        const u = r.unit || {};
        const label = focusSeqLabel('unit', u.seq) + ' ' + focusUnitTypeLabel(u, setts) + '：' + String(u.taskText || u.name || '');
        main.appendChild(focusTreeLabelEl(label));
        const tail = u.endedAt ? (u.achieved ? '已达成' : '未达成') : '未结束';
        main.appendChild(el('span', 'focus-tree-state', tail));
      }
      row.appendChild(main);
      tree.appendChild(row);
    });
    card.appendChild(tree);

    // T178：整条链一起清空时，链上不属于本计划的单元也随链移出，必须留档且可见
    const extraUnits = (rec.chainUnits || []).filter(function (u) {
      return !(rec.units || []).some(function (x) { return String(x.id) === String(u.id); });
    });
    if (extraUnits.length) {
      const extra = el('div', 'act-panel focus-archive-extra');
      extra.appendChild(el('div', 'muted', '整链清空时一并移出的其他单元（' + extraUnits.length + '）'));
      const extraTree = el('div', 'focus-tree');
      extraUnits.forEach(function (u) {
        const row = el('div', 'focus-tree-row focus-archive-unit');
        row.appendChild(el('span', 'focus-tree-guide', '──'));
        const main = el('div', 'focus-tree-main');
        const label = focusSeqLabel('unit', u.seq) + ' ' + focusUnitTypeLabel(u, setts) + '：' + String(u.taskText || u.name || '');
        main.appendChild(focusTreeLabelEl(label));
        main.appendChild(el('span', 'focus-tree-state', u.endedAt ? (u.achieved ? '已达成' : '未达成') : '未结束'));
        row.appendChild(main);
        extraTree.appendChild(row);
      });
      extra.appendChild(extraTree);
      card.appendChild(extra);
    }
    return card;
  }

  // ---------------- UI：统计 ----------------
  let focusHeatExpanded = false; // 热力图：预览 8 周 ↔ 展开 26 周
  // 热力图数据：可见窗口内逐日实际完成分钟 + 色阶档位
  // 色阶锚点必须取「可见窗口内」最高日（对齐 src/stats.mjs 学习日历的惯例）：
  // 若锚定全史峰值，一个历史大日就会把可见期整片压成同一档 → 色阶失效（看上去“全部同色”）
  function focusHeatData(state, now, weeks) {
    const map = focusDailyMinutes(state);
    const today = focusYmd(now);
    const end = new Date(now);
    end.setHours(12, 0, 0, 0);
    const days = Math.max(1, Math.floor(Number(weeks) || 0)) * 7;
    const startTs = end.getTime() - (days - 1) * 86400000;
    const cells = [];
    let maxMin = 0, activeDays = 0, totalMin = 0, peakMin = 0;
    for (let i = 0; i < days; i++) {
      const day = focusYmd(startTs + i * 86400000);
      const minutes = map[day] || 0;
      if (minutes > 0) { activeDays++; totalMin += minutes; if (minutes > peakMin) peakMin = minutes; }
      if (minutes > maxMin) maxMin = minutes;
      cells.push({ day: day, minutes: minutes, lv: 0, isToday: day === today });
    }
    const scale = maxMin > 0 ? maxMin : 1;
    cells.forEach(function (c) {
      c.lv = c.minutes <= 0 ? 0 : Math.min(4, Math.ceil((c.minutes / scale) * 4));
    });
    return {
      cells: cells, maxMin: maxMin, activeDays: activeDays, totalMin: totalMin,
      peakMin: peakMin, today: today, todayMinutes: map[today] || 0
    };
  }

  function focusRenderStats(wrap, st, now) {
    wrap.appendChild(el('h3', null, '统计 · 实际完成分钟'));

    const heat = el('div', 'act-panel focus-heat chart-card');
    const weeks = focusHeatExpanded ? 26 : 8;
    heat.setAttribute('data-weeks', String(weeks));
    const hd = focusHeatData(st, now, weeks);
    const today = hd.today;

    const head = el('div', 'chart-head');
    head.appendChild(el('span', 'chart-title', '热力图 · 日实际完成分钟'));
    const expandBtn = el('button', 'btn small heat-expand-btn', focusHeatExpanded ? '收起' : '展开完整点阵');
    expandBtn.addEventListener('click', function () {
      focusHeatExpanded = !focusHeatExpanded;
      renderApp();
    });
    head.appendChild(expandBtn);
    heat.appendChild(head);
    heat.appendChild(el('div', 'chart-label muted',
      focusHeatExpanded ? '完整视图 · 近 ' + weeks + ' 周' : '预览 · 近 ' + weeks + ' 周（可展开更完整）'));

    const grid = el('div', 'focus-heat-grid');
    grid.tabIndex = 0; grid.setAttribute('role', 'region'); grid.setAttribute('aria-label', '专注热力图，可横向滚动');
    hd.cells.forEach(function (c) {
      const cell = el('div', 'focus-heat-cell');
      cell.setAttribute('data-lv', String(c.lv));
      cell.title = c.day + ' · ' + c.minutes + ' 分';
      if (c.isToday) cell.classList.add('today');
      grid.appendChild(cell);
    });
    heat.appendChild(grid);
    if (focusHeatExpanded) {
      const sum = el('div', 'heat-summary');
      sum.appendChild(el('span', null, '有专注'));
      sum.appendChild(el('b', null, hd.activeDays + ' 天'));
      sum.appendChild(el('span', null, '· 合计'));
      sum.appendChild(el('b', null, hd.totalMin + ' 分'));
      sum.appendChild(el('span', null, '· 日均有记录日'));
      sum.appendChild(el('b', null, hd.activeDays ? Math.round(hd.totalMin / hd.activeDays) + ' 分' : '—'));
      sum.appendChild(el('span', null, '· 峰值日'));
      sum.appendChild(el('b', null, hd.peakMin + ' 分'));
      heat.appendChild(sum);
    }
    wrap.appendChild(heat);

    // 趋势拆成两张图：专注时间 · 完成度
    const series = focusTrendSeries(st, 30, now);
    const avgMap = focusDailyAvgCompletion(st);
    const sumMin = series.reduce(function (a, x) { return a + x.minutes; }, 0);
    const avgVals = series.filter(function (x) { return x.avgCompletion != null; }).map(function (x) { return x.avgCompletion; });
    const avgOfAvg = avgVals.length ? Math.round(avgVals.reduce(function (a, b) { return a + b; }, 0) / avgVals.length) : null;
    const trendGrid = el('div', 'focus-trend-grid');

    // 图 1 · 专注时间（柱）
    const tMin = el('div', 'act-panel focus-trend chart-card');
    const hMin = el('div', 'chart-head');
    hMin.appendChild(el('span', 'chart-title', '专注时间 · 近 30 天'));
    hMin.appendChild(el('span', 'chart-pill', sumMin + ' 分'));
    tMin.appendChild(hMin);
    tMin.appendChild(el('div', 'chart-label muted', '柱高 = 当日实际完成分钟 · 今日 ' + hd.todayMinutes + ' 分'));
    const maxV = Math.max(1, series.reduce(function (a, x) { return Math.max(a, x.minutes); }, 0));
    const bars = el('div', 'focus-trend-bars');
    series.forEach(function (x) {
      const col = el('div', 'focus-trend-col');
      const bar = el('div', 'focus-trend-bar');
      bar.style.height = Math.max(2, Math.round((x.minutes / maxV) * 88)) + 'px';
      bar.title = x.date + ' · ' + x.minutes + ' 分钟';
      col.appendChild(bar);
      bars.appendChild(col);
    });
    tMin.appendChild(bars);
    trendGrid.appendChild(tMin);

    // 图 2 · 完成度（折线 + 点）
    const tAvg = el('div', 'act-panel focus-trend chart-card');
    const hAvg = el('div', 'chart-head');
    hAvg.appendChild(el('span', 'chart-title', '日均完成度 · 近 30 天'));
    hAvg.appendChild(el('span', 'chart-pill', avgOfAvg == null ? '—' : avgOfAvg + '%'));
    tAvg.appendChild(hAvg);
    tAvg.appendChild(el('div', 'chart-label muted',
      '点 = 当日平均完成度 · 今日 ' + (avgMap[today] == null ? '—' : avgMap[today] + '%')));
    const compWrap = el('div', 'focus-comp-chart');
    const CW = 320, CH = 110, cpL = 28, cpR = 8, cpT = 12, cpB = 18;
    const csvg = svgEl('svg', { viewBox: '0 0 ' + CW + ' ' + CH, width: '100%', class: 'chart-svg' });
    const cx = function (i) {
      return cpL + (series.length <= 1 ? 0 : (i / (series.length - 1)) * (CW - cpL - cpR));
    };
    const cy = function (v) { return cpT + (1 - v / 100) * (CH - cpT - cpB); };
    [0, 50, 100].forEach(function (v) {
      const y = cy(v);
      csvg.appendChild(svgEl('line', {
        x1: cpL, x2: CW - cpR, y1: y, y2: y,
        class: v === 100 ? 'chart-goal' : 'chart-grid'
      }));
      csvg.appendChild(svgText('text', cpL - 5, y + 3, String(v), {
        'text-anchor': 'end', class: 'chart-axis'
      }));
    });
    const pts = [];
    series.forEach(function (x, i) {
      if (x.avgCompletion == null) return;
      pts.push(cx(i) + ',' + cy(x.avgCompletion));
    });
    if (pts.length >= 2) {
      csvg.appendChild(svgEl('polyline', { points: pts.join(' '), class: 'chart-line' }));
    }
    series.forEach(function (x, i) {
      if (x.avgCompletion == null) return;
      const isLast = i === series.length - 1;
      const dot = svgEl('circle', {
        cx: cx(i), cy: cy(x.avgCompletion), r: isLast ? 4 : 2.8,
        class: isLast ? 'chart-dot chart-dot-last' : 'chart-dot'
      });
      const tt = svgEl('title', {});
      tt.textContent = x.date + ' · 均完成 ' + x.avgCompletion + '%';
      dot.appendChild(tt);
      csvg.appendChild(dot);
    });
    csvg.appendChild(svgText('text', cpL, CH - 5, series.length ? series[0].date.slice(5) : '', { class: 'chart-axis' }));
    csvg.appendChild(svgText('text', CW - cpR, CH - 5, series.length ? series[series.length - 1].date.slice(5) : '', {
      'text-anchor': 'end', class: 'chart-axis'
    }));
    compWrap.appendChild(csvg);
    tAvg.appendChild(compWrap);
    trendGrid.appendChild(tAvg);
    wrap.appendChild(trendGrid);
  }

  // ---------------- UI：弹窗 ----------------
  function focusOpenMainChainModal() {
    const st = loadFocus();
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '创建主链'));
    card.appendChild(el('p', 'muted', '同一时间只能有一个主链。可重新创建，或从现有普通链继承工作量。'));
    const modeSel = el('select', 'wrong-input');
    const oFresh = el('option', null, '重新创建');
    oFresh.value = 'fresh';
    const oInh = el('option', null, '从普通链继承');
    oInh.value = 'inherit';
    modeSel.appendChild(oFresh);
    modeSel.appendChild(oInh);
    card.appendChild(modeSel);

    const inheritWrap = el('div');
    inheritWrap.style.display = 'none';
    inheritWrap.appendChild(el('div', 'muted', '继承来源'));
    const inhSel = el('select', 'wrong-input');
    st.chains.filter(function (c) { return c && c.tier === FOCUS_TIER_NORMAL; }).forEach(function (c) {
      const o = el('option', null, '普通 ' + focusWorkLabel(c.workCount) + (c.seatNote ? ' · ' + c.seatNote : ''));
      o.value = c.id;
      inhSel.appendChild(o);
    });
    inheritWrap.appendChild(inhSel);
    card.appendChild(inheritWrap);
    modeSel.addEventListener('change', function () {
      inheritWrap.style.display = modeSel.value === 'inherit' ? '' : 'none';
    });

    const note = el('input', 'wrong-input');
    note.placeholder = '触发说明（可选）';
    card.appendChild(note);

    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '创建主链');
    ok.addEventListener('click', function () {
      const mode = modeSel.value;
      const fromId = inhSel.value;
      modal.remove();
      focusApply(function (s) {
        const result = focusCreateMainChain(s, {
          mode: mode,
          fromChainId: mode === 'inherit' ? fromId : null,
          seatNote: note.value
        }, Date.now());
        if (result.ok && result.chain) result.state.activeId = result.chain.id;
        return result;
      }, '已创建主链');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenCreateModal(normalOnly) {
    const st = loadFocus();
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '新建专注链'));
    const tierSel = el('select', 'wrong-input');
    if (!normalOnly && !focusMainChain(st)) {
      const oM = el('option', null, '主链');
      oM.value = FOCUS_TIER_MAIN;
      tierSel.appendChild(oM);
    }
    const oN = el('option', null, '普通链');
    oN.value = FOCUS_TIER_NORMAL;
    tierSel.appendChild(oN);
    card.appendChild(tierSel);
    const durSel = el('select', 'wrong-input');
    FOCUS_DURATIONS.forEach(function (d) {
      const o = el('option', null, d + ' 分钟');
      o.value = String(d);
      if (d === st.settings.unitMinutes) o.selected = true;
      durSel.appendChild(o);
    });
    card.appendChild(durSel);
    const note = el('input', 'wrong-input');
    note.placeholder = '触发说明（可选）';
    card.appendChild(note);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '创建');
    ok.addEventListener('click', function () {
      const tier = tierSel.value;
      modal.remove();
      if (tier === FOCUS_TIER_MAIN) {
        focusOpenMainChainModal();
        return;
      }
      focusApply(function (s) {
        return focusCreateChain(s, {
          tier: tier,
          unitMinutes: Number(durSel.value),
          seatNote: note.value
        }, Date.now());
      }, '已创建专注链');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenStartModal(chain, st, forceKind) {
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    const isScout = forceKind === 'scout';
    card.appendChild(el('h3', null, isScout ? '开始侦查任务' : '就座 · 开始单元'));
    card.appendChild(el('div', 'muted', '任务内容（必填）'));
    const task = el('input', 'wrong-input');
    task.placeholder = isScout ? '例如：先看一遍提纲' : '例如：完成高数第三章习题 1–10';
    card.appendChild(task);
    let typeSel = null;
    if (!isScout) {
      card.appendChild(el('div', 'muted', '类型'));
      typeSel = el('select', 'wrong-input');
      FOCUS_FORMAL_TYPE_KEYS.forEach(function (k) {
        const o = el('option', null, st.settings.typeNames[k] || k);
        o.value = k;
        typeSel.appendChild(o);
      });
      card.appendChild(typeSel);
    }
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', isScout ? '开始侦查' : '就座');
    ok.addEventListener('click', function () {
      const text = task.value;
      const tk = typeSel ? typeSel.value : 'scout';
      modal.remove();
      if (isScout) {
        focusApply(function (s) { return focusScoutStart(s, chain.id, Date.now(), { taskText: text }); }, '侦查已开始');
      } else {
        focusApply(function (s) {
          return focusSitDown(s, chain.id, Date.now(), { taskText: text, typeKey: tk });
        }, '已就座');
      }
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
    setTimeout(function () { try { task.focus(); } catch (e) {} }, 50);
  }

  // 完成度询问（计时结束自动弹出 / 点完成也会弹）
  function focusOpenCompleteModal(chain, st) {
    // 同一时刻最多一个完成度弹窗：先移除既有的（防重复叠加、防旧弹窗盖住输入）
    const dup = document.querySelector('.map-modal.focus-complete-modal');
    if (dup) dup.remove();
    const { modal, card } = createModalShell('habit-modal focus-complete-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '完成单元 · 记录完成度'));
    card.appendChild(el('p', 'muted', '记录是否达成原定，以及完成度（0–100%）。将计入每日均完成度趋势。'));
    card.appendChild(el('div', 'muted', '是否达成原定'));
    const achSel = el('select', 'wrong-input');
    [['1', '达成'], ['0', '未达成']].forEach(function (t) {
      const o = el('option', null, t[1]);
      o.value = t[0];
      achSel.appendChild(o);
    });
    card.appendChild(achSel);
    card.appendChild(el('div', 'muted', '完成度 %'));
    const pct = el('input', 'wrong-input');
    pct.type = 'number';
    pct.min = '0';
    pct.max = '100';
    pct.value = '100';
    card.appendChild(pct);
    card.appendChild(el('div', 'muted', '单元名称（可选，默认为任务内容）'));
    const nameInp = el('input', 'wrong-input');
    nameInp.placeholder = (chain.current && chain.current.taskText) || '';
    card.appendChild(nameInp);

    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '记录完成');
    ok.addEventListener('click', function () {
      const achieved = achSel.value === '1';
      const completion = Number(pct.value);
      const name = nameInp.value;
      modal.remove();
      focusApply(function (s) {
        return focusCompleteUnit(s, chain.id, Date.now(), {
          achieved: achieved,
          completion: completion,
          name: name
        });
      }, '已记 ' + focusWorkLabel(focusNextSeq(st, 'unit')) + ' · 完成度 ' + (Number.isFinite(completion) ? completion : 0) + '%');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenPromoteModal(chain, st) {
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '侦查转正'));
    card.appendChild(el('p', 'muted', '选择正式类型。转正后与一般单元相同。'));
    const typeSel = el('select', 'wrong-input');
    FOCUS_FORMAL_TYPE_KEYS.forEach(function (k) {
      const o = el('option', null, st.settings.typeNames[k] || k);
      o.value = k;
      typeSel.appendChild(o);
    });
    card.appendChild(typeSel);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '转正');
    ok.addEventListener('click', function () {
      const tk = typeSel.value;
      modal.remove();
      focusApply(function (s) { return focusScoutPromote(s, chain.id, tk, Date.now()); }, '已转正');
    });
    const cancel = el('button', 'btn', '放弃');
    cancel.addEventListener('click', function () {
      modal.remove();
      focusApply(function (s) { return focusScoutEnd(s, chain.id, Date.now()); }, '已放弃 · 链未受伤');
    });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenSeatModal(chain) {
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '神圣座位 · 触发说明'));
    const note = el('input', 'wrong-input');
    note.value = chain.seatNote || '';
    card.appendChild(note);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '保存');
    ok.addEventListener('click', function () {
      modal.remove();
      focusApply(function (s) { return focusSetSeatNote(s, chain.id, note.value, Date.now()); }, '已更新触发说明');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenSuspiciousModal(chain) {
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '标记可疑行为'));
    const input = el('input', 'wrong-input');
    input.placeholder = '例如：起身刷了手机短视频';
    card.appendChild(input);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '进入裁决');
    ok.addEventListener('click', function () {
      const behavior = input.value;
      modal.remove();
      focusApply(function (s) { return focusFlagSuspicious(s, chain.id, behavior, Date.now()); });
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  // 计划模式：创建高层次任务（根级或挂在合法父级下）
  function focusOpenPlanTaskModal(st) {
    if (!st.planMode) { toast('请先开启计划模式'); return; }
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '新建计划任务'));
    card.appendChild(el('p', 'muted', '层次严格逐级归属：组 → 群 → 集团；须填充至少一个下级后才能「转正」为正式层次。'));

    card.appendChild(el('div', 'muted', '层次'));
    const levelSel = el('select', 'wrong-input');
    FOCUS_ORG_LEVELS.forEach(function (lv) {
      const o = el('option', null, st.settings.levelNames[lv] || lv);
      o.value = lv;
      levelSel.appendChild(o);
    });
    card.appendChild(levelSel);

    card.appendChild(el('div', 'muted', '名称（可选）'));
    const name = el('input', 'wrong-input');
    card.appendChild(name);

    card.appendChild(el('div', 'muted', '截止日期（可选）'));
    const dueInp = el('input', 'wrong-input');
    dueInp.type = 'date';
    card.appendChild(dueInp);

    card.appendChild(el('div', 'muted', '可转正最低下一级任务数'));
    const minChild = el('input', 'wrong-input');
    minChild.type = 'number';
    minChild.min = String(FOCUS_MIN_CHILD_MIN);
    minChild.max = String(FOCUS_MIN_CHILD_MAX);
    minChild.value = '1';
    card.appendChild(minChild);

    // 父级：按层次约束过滤（父级须恰为上一级）
    card.appendChild(el('div', 'muted', '上级（可选）'));
    const parentSel = el('select', 'wrong-input');
    function fillParents() {
      parentSel.innerHTML = '';
      const none = el('option', null, '（根级）');
      none.value = '';
      parentSel.appendChild(none);
      const wantParent = focusParentLevelOf(levelSel.value);
      if (wantParent) {
        st.orgs.filter(function (o) { return o && o.level === wantParent; }).forEach(function (o) {
          const opt = el('option', null, focusOrgLabel(o, st.settings));
          opt.value = o.id;
          parentSel.appendChild(opt);
        });
      }
    }
    levelSel.addEventListener('change', fillParents);
    fillParents();
    card.appendChild(parentSel);

    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '创建');
    ok.addEventListener('click', function () {
      const level = levelSel.value;
      const parentId = parentSel.value || null;
      // 与「添加子级」共用同一校验：最小下级数 1..99、合法日期
      const nf = focusPlanNodeFields({ name: name.value, dueAt: dueInp.value, minChildCount: minChild.value }, 1);
      if (!nf.ok) { toast('截止日期不合法'); return; }
      modal.remove();
      const r = focusApply(function (s) {
        return focusCreateOrg(s, {
          level: level,
          name: nf.name,
          parentId: parentId,
          fromPlan: true,
          dueAt: nf.dueAt,
          minChildCount: nf.minChildCount
        }, Date.now());
      }, '已创建计划任务');
      if (r && r.ok && r.org) {
        // T157：新建的计划节点默认展开一级，让用户马上看到刚建的那一层（其余节点仍保持收起）
        focusUiState.foldOpen[r.org.id] = true;
      }
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
    setTimeout(function () { try { name.focus(); } catch (e) {} }, 50);
  }

  // 树内：给某节点加子级（计划模式）；子级层次由父级显式层次决定，可设最小下级数与截止日期
  function focusOpenInlineChildModal(parentOrg, st) {
    const childLevel = focusChildLevelOf(parentOrg.level);   // 组→单元、群→组、集团→群
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '添加子级 · ' + focusOrgLabel(parentOrg, st.settings)));
    if (!childLevel || !focusIsOrgLevel(childLevel)) {
      card.appendChild(el('p', 'muted', '任务组之下是单元，由专注完成生成，不在此创建。'));
      const close = el('button', 'btn', '知道了');
      close.addEventListener('click', function () { modal.remove(); });
      card.appendChild(close);
      modal.appendChild(card);
      document.body.appendChild(modal);
      return;
    }
    card.appendChild(el('div', 'muted', '名称（可选）'));
    const name = el('input', 'wrong-input');
    card.appendChild(name);

    card.appendChild(el('div', 'muted', '截止日期（可选）'));
    const dueInp = el('input', 'wrong-input');
    dueInp.type = 'date';
    card.appendChild(dueInp);

    card.appendChild(el('div', 'muted', '可转正最低下一级任务数'));
    const minChild = el('input', 'wrong-input');
    minChild.type = 'number';
    minChild.min = String(FOCUS_MIN_CHILD_MIN);
    minChild.max = String(FOCUS_MIN_CHILD_MAX);
    minChild.value = '1';
    card.appendChild(minChild);

    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '创建 ' + (st.settings.levelNames[childLevel] || childLevel));
    ok.addEventListener('click', function () {
      // 与「新建计划任务」共用同一校验：最小下级数 1..99、合法日期
      const nf = focusPlanNodeFields({ name: name.value, dueAt: dueInp.value, minChildCount: minChild.value }, 1);
      if (!nf.ok) { toast('截止日期不合法'); return; }
      modal.remove();
      focusApply(function (s) {
        return focusCreateOrg(s, {
          level: childLevel,
          name: nf.name,
          parentId: parentOrg.id,
          fromPlan: true,
          dueAt: nf.dueAt,
          minChildCount: nf.minChildCount
        }, Date.now());
      }, '已添加子级');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
    setTimeout(function () { try { name.focus(); } catch (e) {} }, 50);
  }

  // 多选 → 组合到新节点：产物层次 = 成员最高层 + 1（单元→组、组→群、群→集团），可继续向上编入
  function focusOpenCombineModal(st) {
    const ids = focusSelectedIds();
    if (!ids.length) { toast('请先选择单元或下级'); return; }
    const units = ids.filter(function (id) { return focusFindUnit(st, id); });
    const orgs = ids.filter(function (id) { return focusFindOrg(st, id); });
    if (!units.length && !orgs.length) { toast('请先选择单元或下级'); return; }
    const level = focusCombineLevelOf(st, ids);
    if (!level) {
      toast('所选已是最高层次，无法再组合');
      return;
    }
    // 成员层次必须一致：混层无法落在同一产物层次下
    const mixed = ids.filter(function (id) { return !focusCanAttach(focusNodeLevel(st, id), level); });
    if (mixed.length) {
      toast('所选层次不一致：' + (st.settings.levelNames[level] || level) + '只能由' +
        (st.settings.levelNames[focusChildLevelOf(level)] || '下一级') + '组合');
      return;
    }
    const levelName = st.settings.levelNames[level] || level;
    // 免计划组合（2.2.0）：成员全为已完成节点时无需计划模式，产物为「已完成层次」
    const ready = focusCombineReadiness(st, ids);
    const freeCombine = !st.planMode && ready.allDone;
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '组合到新' + levelName));
    card.appendChild(el('p', 'muted', '将 ' + units.length + ' 个单元、' + orgs.length + ' 个下级节点组合为新' + levelName + '。'));
    if (!st.planMode) {
      if (ready.allDone) {
        // 只用文字标识产物性质（不得用颜色或图标）
        card.appendChild(el('div', 'focus-await-title', '成员均已完成 → 产物为「已完成层次」，无需计划模式'));
      } else {
        card.appendChild(el('div', 'focus-await-title', '需开启计划模式'));
        card.appendChild(el('div', 'focus-tree-hint focus-tree-meta',
          focusReasonText('member_incomplete') + '（未完成 ' + ready.pending.length + ' 项）'));
      }
    }
    card.appendChild(el('div', 'muted', '名称（可选）'));
    const name = el('input', 'wrong-input');
    card.appendChild(name);

    // t27：非计划免日期组合（成员全为已完成节点 → 产物是「已完成层次」）不渲染「截止日期」与
    // 「可转正最低下一级任务数」两个字段——只有计划层需要它们；提交时也不读隐藏输入，
    // 直接按非计划语义传 dueAt:null / minChildCount:1。
    let dueInp = null;
    let minChild = null;
    if (!freeCombine) {
      card.appendChild(el('div', 'muted', '截止日期（可选）'));
      dueInp = el('input', 'wrong-input');
      dueInp.type = 'date';
      card.appendChild(dueInp);

      card.appendChild(el('div', 'muted', '可转正最低下一级任务数'));
      minChild = el('input', 'wrong-input');
      minChild.type = 'number';
      minChild.min = String(FOCUS_MIN_CHILD_MIN);
      minChild.max = String(FOCUS_MIN_CHILD_MAX);
      minChild.value = '1';
      card.appendChild(minChild);
    }

    card.appendChild(el('div', 'muted', '挂在（可选）'));
    const parentSel = el('select', 'wrong-input');
    const none = el('option', null, '（根级）');
    none.value = '';
    parentSel.appendChild(none);
    const wantParent = focusParentLevelOf(level);
    if (wantParent) {
      st.orgs.filter(function (o) { return o && o.level === wantParent; }).forEach(function (o) {
        const opt = el('option', null, focusOrgLabel(o, st.settings));
        opt.value = o.id;
        parentSel.appendChild(opt);
      });
    }
    card.appendChild(parentSel);

    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '组合');
    if (!st.planMode && !ready.allDone) {
      ok.disabled = true;
      ok.title = focusReasonText('member_incomplete');
    }
    ok.addEventListener('click', function () {
      const parentId = parentSel.value || null;
      // t27：非计划免日期组合不读隐藏输入（字段本就不渲染），按非计划语义传参；
      // 计划模式仍走同一校验（最小下级数 1..99、合法日期）。
      let nf;
      if (freeCombine) {
        nf = { ok: true, name: String(name.value || '').trim(), dueAt: null, minChildCount: 1 };
      } else {
        nf = focusPlanNodeFields({ name: name.value, dueAt: dueInp.value, minChildCount: minChild.value }, 1);
        if (!nf.ok) { toast('截止日期不合法'); return; }
      }
      modal.remove();
      focusApply(function (s) {
        return focusCombineNodes(s, {
          ids: ids,
          level: level,
          name: nf.name,
          parentId: parentId,
          // 计划模式 → 计划层；非计划模式（成员全已完成）→ 已完成层次
          fromPlan: st.planMode ? true : false,
          dueAt: nf.dueAt,
          minChildCount: nf.minChildCount
        }, Date.now());
      }, freeCombine ? '已组合为已完成层次' : '已组合到新' + levelName);
      focusUiState.selected = {};
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  // 多选 → 移动到…：目标层次 = 所选层次 + 1（单元→组、组→群、群→集团）
  function focusOpenMoveModal(st, ids) {
    const list = (Array.isArray(ids) ? ids : []).map(String);
    const levels = {};
    list.forEach(function (id) {
      const lv = focusNodeLevel(st, id);
      if (lv) levels[lv] = 1;
    });
    const keys = Object.keys(levels);
    if (!keys.length) { toast('请先选择单元或下级'); return; }
    if (keys.length > 1) { toast('所选层次不一致，请分别移动'); return; }
    const level = keys[0];
    const wantParent = focusParentLevelOf(level);
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '移动到…'));
    card.appendChild(el('p', 'muted',
      '所选 ' + (st.settings.levelNames[level] || level) + ' 只能编入' +
      (wantParent ? (st.settings.levelNames[wantParent] || wantParent) : '（无可上升层次）') + '或回到根级。'));
    const sel = el('select', 'wrong-input');
    const none = el('option', null, '未编入（根级）');
    none.value = '';
    sel.appendChild(none);
    if (wantParent) {
      st.orgs.filter(function (o) { return o && o.level === wantParent; }).forEach(function (o) {
        const opt = el('option', null, focusOrgLabel(o, st.settings));
        opt.value = o.id;
        sel.appendChild(opt);
      });
    }
    card.appendChild(sel);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '移动');
    ok.addEventListener('click', function () {
      const target = sel.value || null;
      modal.remove();
      focusApply(function (s) {
        return focusAttachNodes(s, list, target, Date.now());
      }, '已移动');
      focusUiState.selected = {};
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenRenameOrgModal(org) {
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '改名 · ' + focusSeqLabel(org.level, org.seq)));
    const name = el('input', 'wrong-input');
    name.value = org.name || '';
    card.appendChild(name);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '保存');
    ok.addEventListener('click', function () {
      modal.remove();
      focusApply(function (s) { return focusRenameOrg(s, org.id, name.value, Date.now()); }, '已改名');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function focusOpenRenameUnitModal(unit) {
    const { modal, card } = createModalShell('habit-modal', 'wrong-input-card');
    card.appendChild(el('h3', null, '改名 · ' + focusSeqLabel('unit', unit.seq)));
    const name = el('input', 'wrong-input');
    name.value = unit.name || unit.taskText || '';
    card.appendChild(name);
    const btns = el('div', 'wrong-input-btns');
    const ok = el('button', 'btn primary', '保存');
    ok.addEventListener('click', function () {
      modal.remove();
      focusApply(function (s) { return focusSetUnitName(s, unit.id, name.value, Date.now()); }, '已改名');
    });
    const cancel = el('button', 'btn', '取消');
    cancel.addEventListener('click', function () { modal.remove(); });
    btns.appendChild(ok);
    btns.appendChild(cancel);
    card.appendChild(btns);
    modal.appendChild(card);
    document.body.appendChild(modal);
  }

export {
  FOCUS_KEY,
  FOCUS_DURATIONS,
  FOCUS_DEFAULT_DURATION,
  FOCUS_SCOUT_MIN,
  FOCUS_SCOUT_EXTEND_MIN,
  FOCUS_RESERVE_WINDOW_MS,
  FOCUS_TYPE_KEYS,
  FOCUS_FORMAL_TYPE_KEYS,
  FOCUS_LEVEL_KEYS,
  FOCUS_ORG_LEVELS,
  FOCUS_LEVEL_RANK,
  FOCUS_MIN_CHILD_MIN,
  FOCUS_MIN_CHILD_MAX,
  focusIsLevelKey,
  focusIsOrgLevel,
  focusLevelRank,
  focusLevelAtRank,
  focusParentLevelOf,
  focusChildLevelOf,
  focusCanAttach,
  focusNodeLevel,
  focusCombineLevelOf,
  focusUnitDone,
  focusOrgPending,
  focusNodeDone,
  focusOrgStateLabel,
  focusCombineReadiness,
  focusIncompleteUnder,
  focusFormalizeHint,
  focusReasonText,
  FOCUS_REASON_TEXT,
  focusNextSeq,
  focusMaxSeq,
  focusNormalizeMinChildCount,
  focusMinChildCountValid,
  focusNormalizeDueAt,
  focusDueDateValid,
  focusPlanNodeFields,
  focusAttachNodes,
  focusCombineNodes,
  FOCUS_SEQ_KEYS,
  FOCUS_TIER_MAIN,
  FOCUS_TIER_NORMAL,
  FOCUS_RESERVE_CHAIN_ID,
  FOCUS_ROLE_RESERVE,
  focusDefaultSettings,
  focusDefaultState,
  focusUid,
  focusClampMinutes,
  focusClampPct,
  focusNormalizeBehavior,
  focusYmd,
  focusSanitizeTypeNames,
  focusSanitizeLevelNames,
  focusSanitizeSettings,
  focusSanitizePrecedent,
  focusSanitizeUnit,
  focusSanitizeOrg,
  focusSanitizePlan,
  focusSanitizeChain,
  focusSanitizeState,
  focusCloneState,
  focusFindChain,
  focusActiveChain,
  focusFindOrg,
  focusFindUnit,
  focusFindPlan,
  focusMainChain,
  focusSeqLabel,
  focusChineseNumber,
  focusSeqOrdinalOk,
  focusUnitLabel,
  focusOrgLabel,
  focusUnitTypeKey,
  focusUnitTypeLabel,
  focusWorkLabel,
  focusIsPrecedent,
  focusReservationRemainingMs,
  focusIsReservationOpen,
  focusUnitRemainingMs,
  focusCanComplete,
  focusUnitKey,
  focusTickPlan,
  focusIsTypeKey,
  focusSetTypeName,
  focusSetLevelName,
  focusSetFlavor,
  focusSetStructure,
  focusSetPlanMode,
  focusCreateChain,
  focusCreateMainChain,
  focusSetSeatNote,
  focusSetUnitMinutes,
  focusSetActive,
  focusReserve,
  focusExpireReservations,
  focusIsReserveChain,
  focusBumpReserveCount,
  focusSitDown,
  focusCompleteUnit,
  focusSetUnitName,
  focusScoutPromote,
  focusFlagSuspicious,
  focusResolveSuspicious,
  focusScoutStart,
  focusScoutExtend,
  focusScoutEnd,
  focusStrongestNormal,
  focusSuccession,
  focusDailyMinutes,
  focusDailyAvgCompletion,
  focusHeatData,
  focusTrendSeries,
  focusCreateOrg,
  focusRenameOrg,
  focusDeleteOrg,
  focusAssignUnit,
  focusAssignUnits,
  focusReparentOrgs,
  focusUnassignedUnits,
  focusNextLevelCount,
  focusDescendantUnitIds,
  focusOrgAggregates,
  focusOrgCanFormalize,
  focusFormalizeOrg,
  focusIsAncestorOrg,
  focusTemplateTriad,
  focusTreeRows,
  // T157：层级折叠键（默认收起）的唯一构造点 —— 单测用轻量 DOM 直测两态 aria-expanded / 热区
  focusTreeFoldKeyEl,
  focusPlanCreate,
  focusPlanFilledCount,
  focusPlanDueSoon,
  focusPlanOverdue,
  focusPlanSettle,
  focusPlanAutoSettle,
  // T150：计划层（state.orgs）到期结算 —— 用户实测的「计划任务过期未转正仍不清链」修复入口
  focusPlanOrgOverdue,
  focusPlanOrgSettle,
  focusPlanOrgAutoSettle,
  focusPlanOrgDueSoon,
  focusPlanOrgExpiredList,
  // T151 / T178：归档（逾期未转正的计划编制快照 + 全链单元）+ 归属链整条清空的工具
  // T179：手动清空所有链（纯函数 + 归档快照）
  focusClearAllChains,
  focusManualClearSnapshot,
  FOCUS_ARCHIVE_MAX,
  focusSubtreeOrgIds,
  focusChainLabel,
  focusChainScopeOfUnits,
  focusClearScopedChains,
  focusRemoveSubtree,
  focusArchiveSnapshot,
  focusArchiveList,
  focusArchiveChainFacets,
  focusArchiveTreeRows,
  focusArchiveLabel,
  focusSanitizeArchiveRecord,
  // T152：老「已逾期」标记补做归档 + 状态页警告的显示/关闭
  focusPlanOrgArchiveOut,
  focusPlanOrgLegacyExpired,
  focusDefaultWarnClosed,
  focusSanitizeWarnClosed,
  focusWarnExpiredOpen,
  focusCloseExpiredWarn,
  focusArchiveHintRec,
  focusCloseArchiveHint,
  FOCUS_LEVEL_VISUALS,
  FOCUS_LEVEL_VISUAL_KEYS,
  FOCUS_LEVEL_VISUAL_ORDER,
  focusLevelVisual,
  focusLevelVisualDelta,
  // t41：层次徽标 chip 的纯函数已删除（整体下线），不再导出任何 chip 入口
  focusTreeGuideLine,
  focusTreeGuides,
  focusTreeExpandKey,
  focusTreeExpandFields,
  focusExpandTagViews,
  focusExpandModuleViews,
  FOCUS_TREE_INDENT_PX,
  focusFmtTs,
  focusFmtDur,
  FOCUS_TREE_GUIDE_VERT,
  FOCUS_TREE_GUIDE_GAP,
  FOCUS_TREE_GUIDE_BRANCH,
  FOCUS_TREE_GUIDE_LAST,
  focusParentAttribution,
  focusReminderInfo,
  focusReminderSync,
  focusReminderStart,
  focusReminderClear,
  focusPlanAutoSettleApply,
  FOCUS_REMINDER_UI_KEY
};

