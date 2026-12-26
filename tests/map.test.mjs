// 原理内容和功能跳转必须来自同一份结构化数据，并能落到实际视图。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const content = JSON.parse(read('content/principles.json'));
const help = JSON.parse(read('content/app-help.json'));
const actions = read('src/actions.mjs');
const render = read('src/browse.mjs');
const source = read('src/map.mjs');
const allEntries = content.entries.concat(help.topics);
const features = allEntries.flatMap(e => (e.features || []).filter(f => f && typeof f === 'object'));
const branch = name => {
  const m = actions.match(new RegExp("case '" + name + "':([\\s\\S]*?)\\n\\s*break;"));
  assert.ok(m, '缺失导航分支 ' + name);
  return m[1];
};
const dispatch = branch('nav') + branch('module');

test('原理数据唯一、分类有效且从内容文件加载', () => {
  assert.equal(new Set(content.entries.map(e => e.id)).size, content.entries.length);
  const cats = new Set(content.categories.map(c => c.id));
  assert.ok(content.entries.every(e => e.id && e.title && cats.has(e.cat)));
  assert.match(source, /window\.ATHENA_PRINCIPLES\.entries/);
  assert.equal(content.categories[0].id, 'release');
  assert.ok(content.entries.every(e => e.cat !== 'modules' && !['fsrs','mastery','rsip','ctdp','product-map','trouble'].includes(e.id)), '应用机制应放入帮助导航');
  assert.ok(help.topics.some(e => e.id === 'm-learn') && help.topics.some(e => e.id === 'ctdp'), '迁移后帮助条目仍可访问');
});

test('原理功能入口具备名称，且都能派发到有效视图', () => {
  assert.ok(features.length >= 34);
  for (const f of features) {
    assert.ok(f.label && f.nav, JSON.stringify(f));
    assert.ok(dispatch.includes("arg === '" + f.nav + "'"), '未登记导航 ' + f.nav);
    assert.ok(render.includes("currentView === '" + f.nav + "'") || dispatch.includes("arg === '" + f.nav + "'"));
  }
  const wrong = allEntries.filter(e => (e.features || []).some(f => f && f.nav === 'wrongQuiz'));
  assert.equal(wrong.length, 2);
  for (const e of wrong) {
    const nav = e.features.map(f => f.nav);
    assert.equal(nav.indexOf('wrongQuiz'), nav.indexOf('wrongBrowse') + 1);
  }
});

test('五条本版依据有证据分级和核实出处', () => {
  const entries = content.entries.filter(e => e.cat === 'release');
  assert.deepEqual(entries.map(e => e.id), ['low-cue', 'module-rep', 'fade-path', 'lean-ui', 'error-cause']);
  assert.ok(entries.every(e => e.evidence.length >= 2 && e.evidence.every(v => ['hi', 'mid', 'warn'].includes(v.g))));
  const text = JSON.stringify(entries);
  for (const ref of ['Carpenter & DeLosh 2006', 'Kang, McDermott & Roediger 2007', 'Chi, Feltovich & Glas­er 1981'.replace('­', ''), 'Kalyuga, Ayres, Chandler & Sweller 2003', 'Harp & Mayer 1998', 'Dunlosky et al. 2013']) assert.ok(text.includes(ref), ref);
  assert.ok(text.includes('开放式回忆'));
  assert.ok(!/本版：|重点队列|题库与错题本/.test(text), '原理条目只描述理论，操作方法归入帮助');
  assert.ok(!text.includes('展开一级表征线索'));
});

test('功能与依据映射覆盖当前学习流程', () => {
  const entry = help.topics.find(e => e.id === 'product-map');
  assert.ok(entry);
  const text = JSON.stringify(entry);
  for (const term of ['不给线索、开放式主动回忆', '知识卡闭环', '首次研读与独立回忆', '卡面标签可定制', '两次判断与错因定向补卡']) assert.ok(text.includes(term), term);
  assert.ok(!text.includes('提示后才给选项'));
});
