/* 将题库关联补丁写入 content/banks/*.json；运行 npm run build 生成离线文件。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'content/manifest.json'), 'utf8'));
const cards = Object.fromEntries(manifest.subjects.map(sid => [sid, new Set(JSON.parse(fs.readFileSync(path.join(root, 'content/subjects', sid + '.json'), 'utf8')).DATA.map(c => c.id))]));
const files = process.argv.slice(2);
if (!files.length) throw new Error('请指定补丁 JSON 文件');
const updates = {};
for (const file of files) {
  const patch = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  for (const [sid, rows] of Object.entries(patch)) {
    if (!manifest.banks.includes(sid)) throw new Error('未知题库：' + sid);
    const bank = updates[sid] || (updates[sid] = JSON.parse(fs.readFileSync(path.join(root, 'content/banks', sid + '.json'), 'utf8')));
    for (const [qid, tags] of Object.entries(rows)) {
      const q = bank.questions.find(q => q.id === qid);
      if (!q || !Array.isArray(tags)) throw new Error('题目或标签无效：' + qid);
      for (const tag of tags) {
        const parts = String(tag).split(':');
        const target = parts.length === 2 ? parts[0] : sid;
        const id = parts.length === 2 ? parts[1] : parts[0];
        if (!cards[target]?.has(id)) throw new Error('知识点不存在：' + tag);
        if (!q.tags.includes(tag)) q.tags.push(tag);
      }
    }
  }
}
const backup = path.join(root, 'backup', 'content-patches', new Date().toISOString().replace(/[:.]/g, '-'));
fs.mkdirSync(backup, { recursive: true });
for (const [sid, bank] of Object.entries(updates)) {
  const file = path.join(root, 'content/banks', sid + '.json');
  fs.copyFileSync(file, path.join(backup, sid + '.json'));
  fs.writeFileSync(file, JSON.stringify(bank, null, 2) + '\n', 'utf8');
  console.log(sid + ' 关联已更新；运行 npm run build 同步运行文件');
}
