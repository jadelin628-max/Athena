/* 根据题号把人工核实的解析补丁写入 content/banks/<学科>.json。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [sid, patchPath, ...flags] = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/manifest.json'), 'utf8'));
if (!manifest.banks.includes(sid) || !patchPath) throw new Error('用法：node tools/bank-fill-answer.mjs <学科> <patch.json> [--dry]');
const file = path.join(root, 'content/banks', sid + '.json');
const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
const patch = JSON.parse(fs.readFileSync(path.resolve(patchPath), 'utf8'));
let changed = 0;
for (const [id, answer] of Object.entries(patch)) {
  const question = bank.questions.find(q => q.id === id);
  if (!question || typeof answer !== 'string' || !answer.trim()) throw new Error('题目或解析无效：' + id);
  if (question.answer !== answer) { question.answer = answer; changed++; }
}
if (!flags.includes('--dry') && changed) {
  const backup = path.join(root, 'backup/content-patches', new Date().toISOString().replace(/[:.]/g, '-'));
  fs.mkdirSync(backup, { recursive: true });
  fs.copyFileSync(file, path.join(backup, sid + '.json'));
  fs.writeFileSync(file, JSON.stringify(bank, null, 2) + '\n', 'utf8');
}
console.log((flags.includes('--dry') ? '预览：' : '已更新：') + changed + ' 道；请运行 npm run build 和题库校验。');
