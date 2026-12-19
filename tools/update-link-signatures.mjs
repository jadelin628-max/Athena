#!/usr/bin/env node
// 重算现有关系候选表的 relSig；不改其历史候选/建议分数。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { relSignature } from '../src/relations.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'data/link_candidates.js');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox);
const table = sandbox.window.LINK_CANDIDATES;
if (!table || !table.subjects) throw new Error('关系候选表格式错误');
for (const sid of Object.keys(table.subjects)) {
  const subject = JSON.parse(fs.readFileSync(path.join(root, 'content/subjects', sid + '.json'), 'utf8'));
  table.subjects[sid].relSig = relSignature(subject.REL || {}, subject.DATA.map(card => card.id));
}
const output = '/* relSig 由 tools/update-link-signatures.mjs 按内容源生成；既有候选分数不在此脚本重算。 */\n'
  + 'window.LINK_CANDIDATES = ' + JSON.stringify(table) + ';\n';
fs.writeFileSync(file, output, 'utf8');
console.log('已更新关系签名，保留其余候选表内容。');
