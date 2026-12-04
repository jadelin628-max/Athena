/* 生成卡片重要度表 data/importance.js。
 *
 * 算法（可在 UI 逐项展开）：
 *   exam   = log1p(真题频次+1) / log1p(最大频次+1)      —— 真题里出现得越多越重要
 *   net    = 加权 PageRank（边权：前置/理论/方法/应用 1，同类/对比 0.6，延伸 0.3，d=0.85）
 *   degree = log1p(去重邻居数) / log1p(最大邻居数)      —— 相关卡片数量
 *   type   = 概念/公式/定理 1，辨析 0.9，做题程序 0.7
 *   chap   = 该章真题数 / 全科真题数（该章无题时用卡数占比兜底）
 *   score  = 100 × 加权和 / 全科最大加权和
 *   star   = 科目内分位：前 10% 5★、10–30% 4★、30–60% 3★、60–85% 2★、其余 1★
 *
 * 统计科额外计入数三题库的 stats:<卡id> 跨科引用。
 * 用法：node tools/build-importance.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBS = ['math3', 'stats', 'econ'];
const W = { exam: 0.3, net: 0.3, degree: 0.15, type: 0.15, chap: 0.1 };
const EDGE_W = { '前置': 1, '理论': 1, '方法': 1, '应用': 1, '组成': 1, '同类': 0.6, '对比': 0.6, '等价变换': 0.8, '逆运算': 0.8, '延伸': 0.3, '上位': 0.8, '下位': 0.8 };
const TYPE_W = { concept: 1, formula: 1, theorem: 1, distinction: 0.9, procedure: 0.7, application: 0.9 };
function inferType(card, phrase) {
  const hay = String((card && card.title) || '') + ' ' + String(phrase || '');
  if (/辨析|区别|易混|对比|不同|混淆|辨异/.test(hay)) return 'distinction';
  if (/流程|步骤|方法|套路|思路|解法|程序|写法|识别|判定|框架|选型|答题|做题|顺序|策略|判别|通用/.test(hay)) return 'procedure';
  if (/公式|恒等式|表达式|展开式/.test(hay)) return 'formula';
  if (/定理|性质|规律|法则|原理|定律|推论|中值/.test(hay)) return 'theorem';
  if (/应用|题型|情境|场景|实务/.test(hay)) return 'application';
  return 'concept';
}

function load(sid) {
  const sb = { window: { SUBJECTS: {}, BANK: {} } };
  vm.createContext(sb);
  for (const f of [sid + '.js', 'bank_' + sid + '.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'), sb, { filename: f });
  }
  return { S: sb.window.SUBJECTS[sid], B: sb.window.BANK[sid] };
}

function crossFreq() {
  const out = {};
  const sb = { window: { BANK: {} } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/bank_math3.js'), 'utf8'), sb);
  for (const q of sb.window.BANK.math3.questions || []) {
    for (const t of q.tags || []) {
      const s = String(t);
      if (!s.startsWith('stats:')) continue;
      const id = s.split(':')[1];
      out[id] = (out[id] || 0) + 1;
    }
  }
  return out;
}

function pagerank(ids, rel, d = 0.85, iters = 100) {
  const n = ids.length;
  const idx = new Map(ids.map((id, i) => [id, i]));
  const adj = ids.map(() => []);
  for (const [from, arr] of Object.entries(rel || {})) {
    const i = idx.get(from);
    if (i == null) continue;
    for (const e of arr || []) {
      const j = idx.get(e && e.to);
      if (j == null || j === i) continue;
      const w = EDGE_W[e.tag] == null ? 0.3 : EDGE_W[e.tag];
      if (!w) continue;
      adj[i].push([j, w]);
      adj[j].push([i, w]);
    }
  }
  const deg = adj.map((a) => a.reduce((s, x) => s + x[1], 0));
  let r = ids.map(() => 1 / n);
  for (let it = 0; it < iters; it++) {
    const next = ids.map(() => (1 - d) / n);
    for (let i = 0; i < n; i++) {
      if (!deg[i]) { next[i] += d * r[i]; continue; }
      for (const [j, w] of adj[i]) next[j] += d * r[i] * (w / deg[i]);
    }
    let diff = 0;
    for (let i = 0; i < n; i++) diff += Math.abs(next[i] - r[i]);
    r = next;
    if (diff < 1e-10) break;
  }
  const max = Math.max(...r) || 1;
  return { pr: r.map((v) => v / max), adj };
}

const cross = crossFreq();
const out = { v: 1, weights: W, subjects: {} };
for (const sid of SUBS) {
  const { S, B } = load(sid);
  const ids = S.DATA.map((c) => c.id);
  const freq = {};
  for (const id of ids) freq[id] = 0;
  for (const q of B.questions || []) {
    for (const t of q.tags || []) {
      const s = String(t);
      const id = s.includes(':') ? s.split(':')[1] : s;
      if (freq[id] != null) freq[id]++;
    }
  }
  if (sid === 'stats') for (const id of ids) if (cross[id]) freq[id] += cross[id];

  const { pr, adj } = pagerank(ids, S.REL);
  const deg = adj.map((a) => a.length);
  const maxFreq = Math.max(1, ...Object.values(freq));
  const maxDeg = Math.max(1, ...deg);
  const cByCat = {}, qByCat = {};
  for (const c of S.DATA) cByCat[c.cat] = (cByCat[c.cat] || 0) + 1;
  for (const q of B.questions || []) {
    for (const t of q.tags || []) {
      const s = String(t);
      const id = s.includes(':') ? s.split(':')[1] : s;
      const card = S.DATA.find((c) => c.id === id);
      if (card) qByCat[card.cat] = (qByCat[card.cat] || 0) + 1;
    }
  }
  const totalQ = Object.values(qByCat).reduce((a, b) => a + b, 0) || 1;
  const totalC = S.DATA.length || 1;
  const rows = S.DATA.map((c, i) => {
    const exam = Math.log1p(freq[c.id] + 1) / Math.log1p(maxFreq + 1);
    const degree = Math.log1p(deg[i]) / Math.log1p(maxDeg);
    const ctype = inferType(c, (S.META[c.id] || [])[1]);
    const type = TYPE_W[ctype] == null ? 0.8 : TYPE_W[ctype];
    const qc = qByCat[c.cat] || 0;
    const chap = qc ? qc / totalQ : (cByCat[c.cat] || 0) / totalC;
    const base = W.exam * exam + W.net * pr[i] + W.degree * degree + W.type * type + W.chap * chap;
    return { id: c.id, ctype: ctype, base, x: { exam, net: pr[i], degree, type, chap }, f: freq[c.id], d: deg[i] };
  });
  const maxBase = Math.max(...rows.map((r) => r.base)) || 1;
  const sorted = rows.slice().sort((a, b) => b.base - a.base);
  const cards = {};
  sorted.forEach((r, i) => {
    const score = Math.round((1000 * r.base) / maxBase) / 10;
    const pct = 1 - i / sorted.length;
    const star = pct >= 0.9 ? 5 : pct >= 0.7 ? 4 : pct >= 0.4 ? 3 : pct >= 0.15 ? 2 : 1;
    cards[r.id] = {
      s: score, k: star, r: i + 1, p: Math.round(pct * 1000) / 1000,
      x: { exam: Math.round(r.x.exam * 100) / 100, net: Math.round(r.x.net * 100) / 100, degree: Math.round(r.x.degree * 100) / 100, type: Math.round(r.x.type * 100) / 100, chap: Math.round(r.x.chap * 100) / 100 },
      f: r.f, d: r.d, t: r.ctype
    };
  });
  out.subjects[sid] = { n: ids.length, m: Math.round(maxBase * 1000) / 1000, cards };
  const dist = {};
  Object.values(cards).forEach((c) => { dist[c.k] = (dist[c.k] || 0) + 1; });
  console.log(sid, '卡', ids.length, '星级分布', JSON.stringify(dist));
}

const p = path.join(ROOT, 'data/importance.js');
fs.writeFileSync(p, '/* 由 tools/build-importance.mjs 生成；★ 是本科目内相对重要度，改算法后重跑。 */\nwindow.IMPORTANCE = ' + JSON.stringify(out) + ';\n', 'utf8');
console.log('写入', p, (fs.statSync(p).size / 1024).toFixed(0) + 'KB');
