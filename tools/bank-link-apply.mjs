/*
 * 把「题库 → 知识点」补丁写回 data/bank_*.js。
 * 用法：node tools/bank-link-apply.mjs [patch1.json patch2.json ...]
 * 补丁形状：{ "econ": { "ec-2016-1": ["cu21","cu17"] }, "stats": {...} }
 * 只改 tags 数组：保留原有顺序（含跨科 id），追加不存在的 id，去重；写前备份到 backup/。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBJECTS = ['econ', 'stats', 'math3'];
const patches = process.argv.slice(2);
if (!patches.length) patches.push('backup/scratch/t234-patch-auto.json');

const patch = {};
for (const p of patches) {
  const o = JSON.parse(fs.readFileSync(path.resolve(ROOT, p), 'utf8'));
  for (const sid of Object.keys(o)) {
    patch[sid] = patch[sid] || {};
    for (const qid of Object.keys(o[sid])) patch[sid][qid] = (patch[sid][qid] || []).concat(o[sid][qid]);
  }
}

// 三科卡片 id 全集（题库里有跨科引用：math3 题会挂 stats/econ 的卡）
const allCards = new Set();
for (const sid of SUBJECTS) {
  const sb = { window: { SUBJECTS: {} } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', sid + '.js'), 'utf8'), sb);
  sb.window.SUBJECTS[sid].DATA.forEach((c) => allCards.add(c.id));
}

for (const sid of SUBJECTS) {
  const add = patch[sid];
  if (!add || !Object.keys(add).length) continue;
  const file = path.join(ROOT, 'data', 'bank_' + sid + '.js');
  const src = fs.readFileSync(file, 'utf8');
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(src, sb, { filename: file });
  const bank = sb.window.BANK[sid];
  const qids = new Set(bank.questions.map((q) => q.id));

  let next = src;
  let added = 0;
  const missing = [];
  for (const qid of Object.keys(add)) {
    if (!qids.has(qid)) { missing.push(qid + ':absent'); continue; }
    const q = bank.questions.find((x) => x.id === qid);
    const want = [];
    for (const id of (q.tags || [])) if (id && !want.includes(id)) want.push(id);
    for (const id of add[qid]) {
      if (!id || want.includes(id)) continue;
      if (!allCards.has(id)) { missing.push(qid + ':' + id); continue; }
      want.push(id);
    }
    const before = (q.tags || []).length;
    const esc = qid.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp("(id: [\"']" + esc + "[\"'][\\s\\S]*?tags: )\\[[^\\]]*\\]");
    if (!re.test(next)) { missing.push(qid + ':no-block'); continue; }
    next = next.replace(re, (m, head) => head + '[' + want.map((x) => "'" + x + "'").join(', ') + ']');
    added += want.length - before;
  }
  if (missing.length) console.error('[' + sid + '] 跳过 ' + missing.length + '：', missing.slice(0, 6).join(' '));

  const backup = path.join(ROOT, 'backup', 'bank_' + sid + '.js.pre-t234');
  if (!fs.existsSync(backup)) fs.writeFileSync(backup, src, 'utf8');
  fs.writeFileSync(file, next, 'utf8');

  const check = { window: {} };
  vm.createContext(check);
  vm.runInContext(next, check, { filename: file });
  const after = check.window.BANK[sid];
  let bad = 0;
  for (const q of after.questions) for (const t of q.tags || []) {
    const id = String(t).includes(':') ? String(t).split(':')[1] : String(t);
    if (!allCards.has(id)) bad++;
  }
  console.log(sid, '题', after.questions.length, '新增 tag', added, '全库悬空', bad);
}
console.log('done');
