// 教材单元手工维护，活动卡和关系始终取自内容源。
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {isPrereqTag, isDiscrimTag, validateRel} from '../src/relations.mjs';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const matrix = read('docs/COURSE-MATRIX.md');
const rows = [];
for (const sid of ['xingce','shenlun','kr','corp','inv','metrics','dsa','research','games','cognition','mon','macro','econ','stats','acct','fsa']) {
  const subject = JSON.parse(read('content/subjects/' + sid + '.json'));
  const block = matrix.split(/^## /m).find(s => s.split('\n')[0].trimEnd().endsWith(' · ' + sid));
  assert.ok(block, sid + ' 未列入课程矩阵');
  const sources = Array.from(block.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g),
    ([,label,url])=>({label,url}));
  assert.ok(sources.length,sid+' 缺少教材来源');
  const cards = subject.DATA.filter(c => !c.archived);
  const rel = subject.REL;
  assert.deepEqual(validateRel(rel,cards.map(c=>c.id)).errors, [], sid);
  const incoming = new Set(Object.values(rel).flat().map(e=>e.to));
  const chapters = new Set();
  for (const line of block.split('\n').filter(l => /^\| [a-z0-9_]+ \|/.test(l))) {
    const [cat,unit,ids,gap] = line.slice(1,-1).split('|').map(s => s.trim());
    assert.ok(!chapters.has(cat) && unit && gap, sid+'/'+cat);
    chapters.add(cat);
    const details = cards.filter(c => c.cat === cat).map(c => ({
      id:c.id, title:c.title, links:rel[c.id] || [], incoming:incoming.has(c.id)
    }));
    const anchors = ids.split(/\s+/);
    for (const id of anchors) assert.ok(details.some(c=>c.id===id),sid+'/'+cat+' 缺少活动卡 '+id);
    rows.push({sid,cat,chapter:subject.CATS[cat],unit,active:details.length,
      linked:details.filter(c=>c.links.length || c.incoming).length,
      prerequisite:details.filter(c=>c.links.some(e=>isPrereqTag(e.tag))).length,
      comparison:details.filter(c=>c.links.some(e=>isDiscrimTag(e.tag))).length,
      gap,anchors,details,sources});
  }
  assert.deepEqual(chapters,new Set(Object.keys(subject.CATS)),sid+' 章节映射不完整');
  assert.equal(rows.filter(r=>r.sid===sid).reduce((n,r)=>n+r.active,0),cards.length);
}
if (process.argv.includes('--html')) {
  const target = new URL('../backup/course-matrix.html',import.meta.url);
  fs.mkdirSync(new URL('.',target),{recursive:true});
  const html = read('tools/course-matrix.html').replace('__DATA__',()=>JSON.stringify(rows).replaceAll('<','\\u003c'));
  fs.writeFileSync(target,html,'utf8');
  console.log('已生成 '+fileURLToPath(target));
} else if (process.argv.includes('--json')) console.log(JSON.stringify(rows,null,2));
else if (!process.argv.includes('--check')) console.table(rows.map(({anchors,details,...row})=>row));
else console.log('课程矩阵校验通过，共 '+rows.length+' 章');
