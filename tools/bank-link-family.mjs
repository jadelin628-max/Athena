/*
 * 派生卡继承：xxx-q2 / xxx-2 这类拆分卡与母卡是同一个知识点的不同追问。
 * 若母卡已被某题引用，则把派生卡也挂到同一题（只处理当前零引用的派生卡）。
 * 输出 patch JSON，交给 tools/bank-link-apply.mjs 应用。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBJECTS = ['econ', 'stats', 'math3'];
const out = {};
for (const sid of SUBJECTS) {
  const sb = { window: { SUBJECTS: {}, BANK: {} } };
  vm.createContext(sb);
  for (const f of [sid + '.js', 'bank_' + sid + '.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'), sb);
  const S = sb.window.SUBJECTS[sid];
  const B = sb.window.BANK[sid];
  const ids = new Set(S.DATA.map((c) => c.id));
  const parents = {}; // child -> parent
  for (const c of S.DATA) {
    const m = /^(.+?)-(q?\d+)$/.exec(c.id);
    if (m && ids.has(m[1])) parents[c.id] = m[1];
  }
  const qByCard = {};
  for (const q of B.questions) for (const t of q.tags || []) {
    const id = String(t).includes(':') ? String(t).split(':')[1] : String(t);
    (qByCard[id] = qByCard[id] || []).push(q.id);
  }
  out[sid] = {};
  for (const child of Object.keys(parents)) {
    if (qByCard[child]) continue; // 已有引用不动
    const qs = qByCard[parents[child]] || [];
    if (!qs.length) continue;
    for (const qid of qs) {
      out[sid][qid] = out[sid][qid] || [];
      out[sid][qid].push(child);
    }
  }
  console.log(sid, '继承派生卡', Object.keys(parents).filter((c) => !qByCard[c] && qByCard[parents[c]]).length, '涉及题', Object.keys(out[sid]).length);
}
fs.writeFileSync(path.join(ROOT, 'tools/bank-link-family.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('written tools/bank-link-family.json');
