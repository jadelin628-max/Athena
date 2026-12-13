#!/usr/bin/env node
// 单一内容源 content/*.json → 浏览器离线数据脚本。--check 只核对，不写文件。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', name), 'utf8'));
const manifest = read('manifest.json');
if (manifest.schemaVersion !== 1) throw new Error('不支持的内容版本');
const files = new Map();
for (const [kind, ids] of [['subjects', manifest.subjects], ['banks', manifest.banks]]) {
  if (!Array.isArray(ids) || new Set(ids).size !== ids.length) throw new Error(kind + ' 列表无效');
  for (const id of ids) {
    if (!/^[a-z0-9]+$/.test(id)) throw new Error('非法学科标识');
    const data = read(kind + '/' + id + '.json');
    if (data.id !== id) throw new Error(kind + '/' + id + ' 的标识不一致');
    const literal = JSON.stringify(JSON.stringify(data));
    const js = kind === 'subjects'
      ? `window.SUBJECTS=window.SUBJECTS||{};\n(function(){\nconst F=(id,cat,title,front,back)=>({id,cat,title,front,back});\nconst subject=JSON.parse(${literal});\nsubject.DATA=subject.DATA.map(c=>Object.assign(F(c.id,c.cat,c.title,c.front,c.back),c));\nwindow.SUBJECTS[${JSON.stringify(id)}]=subject;\n})();\n`
      : `window.BANK=window.BANK||{};\nwindow.BANK[${JSON.stringify(id)}]=JSON.parse(${literal});\n`;
    files.set('data/' + (kind === 'banks' ? 'bank_' : '') + id + '.js', '/* 由 content/ 生成，请勿手改。 */\n' + js);
  }
}
const principles = read('principles.json');
if (!Array.isArray(principles.categories) || !Array.isArray(principles.entries)) throw new Error('原理数据无效');
files.set('data/principles.js', '/* 由 content/principles.json 生成，请勿手改。 */\nwindow.ATHENA_PRINCIPLES=JSON.parse(' + JSON.stringify(JSON.stringify(principles)) + ');\n');
let drift = false;
for (const [name, product] of files) {
  const file = path.join(ROOT, name);
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== product) {
      console.error('内容产物不同步：' + name); drift = true;
    }
  } else fs.writeFileSync(file, product, 'utf8');
}
if (drift) process.exitCode = 1;
else console.log((process.argv.includes('--check') ? '内容产物与源数据一致：' : '已生成内容产物：') + files.size + ' 个文件');
