#!/usr/bin/env node
// 检查现行文档的本地 Markdown 链接；不访问网络，不检查取证参考资料。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docs = ['AGENTS.md', 'README.md', 'tools/README.md', 'docs/refs/INDEX.md',
  ...['docs', 'docs/features', 'docs/labs'].flatMap(dir =>
    fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md')).map(f => dir + '/' + f))
];
let links = 0;
const errors = [];
for (const file of docs) {
  const body = fs.readFileSync(path.join(root, file), 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const match of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    let target = match[1].trim().replace(/^<|>$/g, '').replace(/\s+"[^"]*"$/, '');
    if (/^(?:[a-z]+:|#)/i.test(target)) continue;
    target = decodeURIComponent(target.split('#')[0]);
    if (!target) continue;
    links++;
    if (!fs.existsSync(path.resolve(root, path.dirname(file), target))) errors.push(file + ': ' + target);
  }
}
errors.forEach(e => console.error('FAIL ' + e));
console.log(`${docs.length} 份现行文档，${links} 个本地链接，${errors.length} 个断链。`);
process.exitCode = errors.length ? 1 : 0;
