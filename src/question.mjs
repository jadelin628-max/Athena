/*
 * src/question.mjs —— 提问引擎（单一路径）
 *
 * 依据 docs/features/QUESTION.md。
 *
 * 自由回忆是唯一提取方式，卡片只由正面问句与答案正文构成。
 * 所有卡统一经 buildQuestion()：题面恒为 front，翻面一次看全 back，
 * 不分级、不给线索、不给候选项；差异只在正文本身。
 *
 * L1（DB.cards 的 FSRS）决定「何时复习」；本模块的 L2 本地轻量状态只落
 * localStorage，不进 DB / 云同步 / FSRS 输入。错因数据仍留给重点队列使用。
 */
const Q_VIEW_STATE_KEY = 'athena_view_state_v1';
const Q_STATE_MAX = 800;

/** 唯一提取方式：自由回忆。 */
const VIEW_LABELS = { recall: '独立回忆' };
const VIEWS = Object.keys(VIEW_LABELS);

/**
 * 生成一道自由回忆任务：题面就是正面问句，答案区是完整的答案正文，一次给全。
 */
function buildQuestion(card, view, ctx) {
  const c = card || {};
  return {
    view: 'recall',
    label: VIEW_LABELS.recall,
    prompt: String(c.front),
    reveal: String(c.back),
    openRecall: true
  };
}

// ---------------- L2：本地轻量视图状态（只落 localStorage） ----------------

function viewStateRead() {
  try {
    const raw = localStorage.getItem(Q_VIEW_STATE_KEY);
    const o = raw ? JSON.parse(raw) : null;
    if (o && o.v === 1 && o.cards && typeof o.cards === 'object') {
      return { v: 1, cards: o.cards, lastView: o.lastView || {} };
    }
  } catch (e) {}
  return { v: 1, cards: {}, lastView: {} };
}

function viewStateSave(st) {
  try {
    const ids = Object.keys(st.cards || {});
    if (ids.length > Q_STATE_MAX) {
      const keep = ids.slice(-Q_STATE_MAX);
      const cards = {};
      keep.forEach((id) => { cards[id] = st.cards[id]; });
      st = { v: 1, cards: cards, lastView: st.lastView || {} };
    }
    localStorage.setItem(Q_VIEW_STATE_KEY, JSON.stringify(st));
    return true;
  } catch (e) { return false; }
}

/** 纯函数：把一次自由回忆结果写入 L2 状态；r>=2 累加连续成功 streak。 */
function applyViewResult(state, id, view, r, t) {
  const st = {
    v: 1,
    cards: Object.assign({}, (state && state.cards) || {}),
    lastView: Object.assign({}, (state && state.lastView) || {})
  };
  const rec = Object.assign({}, st.cards[id] || {});
  const prev = rec[view] || { lastAt: 0, lastResult: -1, streak: 0 };
  const ok = Number(r) >= 2;
  rec[view] = {
    lastAt: Number(t) || 0,
    lastResult: Number(r) || 0,
    streak: ok ? (prev.streak || 0) + 1 : 0
  };
  st.cards[id] = rec;
  st.lastView[id] = view;
  return st;
}

function recordViewResult(id, view, r, t) {
  const next = applyViewResult(viewStateRead(), id, view, r, t || Date.now());
  viewStateSave(next);
  return next;
}

/** 自由回忆是唯一提取方式，提问方式恒为 recall；错因数据仍留给重点队列使用。 */
function selectView(card, state, cause, now) {
  return 'recall';
}

/** T185：同步读取内联的激活队列候选精简表（R4/R5 消费）。旧缓存无此表时返回 null 降级。 */
function linkCandidatesOf(sid) {
  const root = (typeof window !== 'undefined') ? window.LINK_CANDIDATES : null;
  return (root && root.v === 1 && root.subjects && root.subjects[sid]) || null;
}

// ===== BEGIN TESTABLE question helpers =====
export {
  VIEW_LABELS, VIEWS, Q_VIEW_STATE_KEY, Q_STATE_MAX,
  buildQuestion,
  applyViewResult, recordViewResult, viewStateRead, viewStateSave,
  selectView, linkCandidatesOf
};
// ===== END TESTABLE question helpers =====
