/* 审计：列出微观 / 统计两科「题库暂无对应真题」的知识点。
 *
 * T231 起不再往卡片正文写标注——无真题与否由界面角标实时判断：
 *   `bankHasCardRef(id, sid)`（src/bank.mjs）读已加载题库的 tags，无引用即显示「无真题」角标，
 *   补题后角标自动消失。本工具只做离线审计与清单导出。
 *
 * 用法：node tools/zero-bank.mjs            # 打印两科数量
 *       node tools/zero-bank.mjs --json     # 输出 backup/scratch/zero-bank.json
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBJECTS = ['econ', 'stats'];
const JSON_OUT = process.argv.includes('--json');

function load(sid) {
  const sb = { window: { SUBJECTS: {}, BANK: {} } };
  vm.createContext(sb);
  for (const f of [sid + '.js', 'bank_' + sid + '.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'), sb, { filename: f });
  }
  return { S: sb.window.SUBJECTS[sid], B: sb.window.BANK[sid] };
}

function zeroIds(sid) {
  const { S, B } = load(sid);
  const cnt = {};
  for (const c of S.DATA) cnt[c.id] = 0;
  for (const q of B.questions) {
    for (const t of q.tags || []) {
      const id = String(t).includes(':') ? String(t).split(':')[1] : String(t);
      if (cnt[id] != null) cnt[id]++;
    }
  }
  // 跨科引用：数三题库用 stats:<卡id> 挂统计卡
  if (sid === 'stats') {
    const sb = { window: { BANK: {} } };
    vm.createContext(sb);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'bank_math3.js'), 'utf8'), sb, { filename: 'bank_math3.js' });
    for (const q of sb.window.BANK.math3.questions || []) {
      for (const t of q.tags || []) {
        const str = String(t);
        if (!str.startsWith('stats:')) continue;
        const id = str.split(':')[1];
        if (cnt[id] != null) cnt[id]++;
      }
    }
  }
  return S.DATA
    .filter((c) => cnt[c.id] === 0 && c.ctype !== 'procedure')
    .map((c) => ({ id: c.id, cat: c.cat, title: c.title }));
}

const out = {};
for (const sid of SUBJECTS) {
  const list = zeroIds(sid);
  out[sid] = list;
  console.log(sid, '无真题知识点', list.length, '（只读审计；界面角标自动判断）');
}
if (JSON_OUT) {
  const p = path.join(ROOT, 'backup/scratch/zero-bank.json');
  fs.writeFileSync(p, JSON.stringify(out, null, 1), 'utf8');
  console.log('写入', p);
}
