#!/usr/bin/env node
// 单一内容源 content/*.json → 浏览器离线数据脚本。--check 只核对，不写文件。
import {buildRoute} from './course-routes.mjs';
import {curriculumInputs} from './audit-curriculum.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', name), 'utf8'));
const manifest = read('manifest.json');
if (manifest.schemaVersion !== 1) throw new Error('不支持的内容版本');
const files = new Map();
const inputs = curriculumInputs();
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
    const order = kind==='subjects' && buildRoute(id,inputs.get(id));
    const route = order ? 'window.ATHENA_ROUTES=window.ATHENA_ROUTES||{};window.ATHENA_ROUTES.'+id+'='+JSON.stringify(order)+';\n'+
      (id==='stats' ? 'window.ATHENA_STATS_ROUTE=window.ATHENA_ROUTES.stats.base;\n' : '') : '';
    files.set('data/' + (kind === 'banks' ? 'bank_' : '') + id + '.js', '/* 由 content/ 生成，请勿手改。 */\n' + js + route);
  }
}
const principles = read('principles.json');
if (!Array.isArray(principles.categories) || !Array.isArray(principles.entries)) throw new Error('原理数据无效');
files.set('data/principles.js', '/* 由 content/principles.json 生成，请勿手改。 */\nwindow.ATHENA_PRINCIPLES=JSON.parse(' + JSON.stringify(JSON.stringify(principles)) + ');\n');
const guides = read('subject-guides.json');
if (guides.schemaVersion !== 1 || !guides.subjects || typeof guides.subjects !== 'object') throw new Error('学科向导数据无效');
const requiredGuideFields = ['prerequisites','start','path','method','pitfalls'];
for (const id of manifest.subjects) {
  const guide = guides.subjects[id];
  if (!guide || requiredGuideFields.some(key => typeof guide[key] !== 'string' || !guide[key].trim()) || !Array.isArray(guide.resources) || !guide.resources.length || guide.resources.some(r => !r.title || !/^https:\/\//.test(r.url || ''))) throw new Error('缺少完整学科向导：' + id);
  if (guide.books != null && (!Array.isArray(guide.books) || guide.books.some(title => typeof title !== 'string' || !title.trim()))) throw new Error('学科向导的推荐书籍无效：' + id);
}
if (Object.keys(guides.subjects).some(id => !manifest.subjects.includes(id))) throw new Error('学科向导包含未登记的学科');
files.set('data/subject-guides.js', '/* 由 content/subject-guides.json 生成，请勿手改。 */\nwindow.ATHENA_GUIDES=JSON.parse(' + JSON.stringify(JSON.stringify(guides)) + ');\n');
const help = read('app-help.json');
if (help.schemaVersion !== 1 || !Array.isArray(help.topics) || new Set(help.topics.map(t => t.id)).size !== help.topics.length || help.topics.some(t => !t.id || !t.title || !t.summary || !Array.isArray(t.points))) throw new Error('帮助导航数据无效');
files.set('data/app-help.js', '/* 由 content/app-help.json 生成，请勿手改。 */\nwindow.ATHENA_HELP=JSON.parse(' + JSON.stringify(JSON.stringify(help)) + ');\n');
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
