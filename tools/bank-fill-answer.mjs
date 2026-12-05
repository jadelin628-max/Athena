/* 按题目 id 回填 answer（解答过程），只改 answer 字段，其余逐字不动。
 *
 * 用法：node tools/bank-fill-answer.mjs data/bank_math3.js <patch.json> [--dry]
 *   patch.json = { "m3-2010-1": "（解析）…故应选 C。", … }
 *
 * 为什么单独写一个工具：题库是手写 JS 字面量，用正则整块重写容易踩到引号与转义；
 * 这里按 id 定位到题目块，只替换该块里第一条 `answer:` 的字符串值，其余字节保持不变。
 * 写前备份到 backup/，写后用 vm 重新加载做形状复验（题数 / id 集合 / answer 变长）。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** 从 from 起找 JS 字符串字面量的结束引号（跳过 \" 与 \\）。 */
function stringEnd(s, from) {
  if (s[from] !== '"' && s[from] !== "'") return -1;
  const quote = s[from];
  for (let i = from + 1; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === quote) return i;
  }
  return -1;
}

function loadBank(file) {
  const sb = { window: { BANK: {} } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(file, 'utf8'), sb, { filename: path.basename(file) });
  const key = Object.keys(sb.window.BANK)[0];
  return sb.window.BANK[key];
}

function main() {
  const [fileArg, patchArg, ...flags] = process.argv.slice(2);
  if (!fileArg || !patchArg) {
    console.error('用法: node tools/bank-fill-answer.mjs <bank.js> <patch.json> [--dry]');
    process.exit(2);
  }
  const dry = flags.includes('--dry');
  const file = path.resolve(ROOT, fileArg);
  const patch = JSON.parse(fs.readFileSync(path.resolve(ROOT, patchArg), 'utf8'));

  const before = loadBank(file);
  const beforeById = new Map(before.questions.map((q) => [q.id, q]));
  let src = fs.readFileSync(file, 'utf8');
  const missing = [];
  const unchanged = [];
  let done = 0;

  for (const [id, answer] of Object.entries(patch)) {
    if (!beforeById.has(id)) { missing.push(id); continue; }
    const idAt = src.indexOf('id: "' + id + '"');
    if (idAt < 0) { missing.push(id); continue; }
    // 只在该题块内找：到下一个 `id: "` 为止
    const nextId = src.indexOf('id: "', idAt + 4);
    const blockEnd = nextId < 0 ? src.length : nextId;
    const ai = src.indexOf('answer: ', idAt);
    if (ai < 0 || ai > blockEnd) { missing.push(id); continue; }
    const qStart = src.indexOf('"', ai + 8);
    if (qStart < 0 || qStart > blockEnd) { missing.push(id); continue; }
    const qEnd = stringEnd(src, qStart);
    if (qEnd < 0 || qEnd > blockEnd) { missing.push(id); continue; }
    const old = src.slice(qStart, qEnd + 1);
    const next = JSON.stringify(String(answer));
    if (old === next) { unchanged.push(id); continue; }
    src = src.slice(0, qStart) + next + src.slice(qEnd + 1);
    done++;
  }

  if (!dry) {
    const bak = path.join(ROOT, 'backup', path.basename(file) + '.pre-fill-' + Date.now());
    fs.mkdirSync(path.dirname(bak), { recursive: true });
    fs.copyFileSync(file, bak);
    fs.writeFileSync(file, src, 'utf8');
  }

  // 形状复验：题数、id 集合、答案确实变长、且能被 vm 重新解析
  const after = loadBank(file);
  const ids = new Set(after.questions.map((q) => q.id));
  const grew = [];
  const shrank = [];
  for (const [id, answer] of Object.entries(patch)) {
    if (!ids.has(id)) continue;
    const oldLen = String(beforeById.get(id).answer || '').length;
    const newLen = String(answer).length;
    if (newLen > oldLen) grew.push(id);
    if (newLen < oldLen) shrank.push(id);
  }
  const empty = after.questions.filter((q) => !String(q.answer || '').trim()).map((q) => q.id);

  console.log(JSON.stringify({
    file: path.relative(ROOT, file),
    dry,
    patched: done,
    unchanged: unchanged.length,
    missing,
    questionsBefore: before.questions.length,
    questionsAfter: after.questions.length,
    grew: grew.length,
    shrank,
    emptyAnswers: empty
  }, null, 1));
  if (missing.length || after.questions.length !== before.questions.length) process.exit(1);
}

main();
