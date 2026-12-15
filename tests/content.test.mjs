import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const manifest = JSON.parse(read('content/manifest.json'));
const plain = x => JSON.parse(JSON.stringify(x));

test('内容源和离线脚本逐字段一致，卡片与题目 ID 不重复', () => {
  const context = vm.createContext({ window: {}, String, Math });
  for (const id of manifest.subjects) {
    const expected = JSON.parse(read('content/subjects/' + id + '.json'));
    vm.runInContext(read('data/' + id + '.js'), context);
    assert.deepEqual(plain(context.window.SUBJECTS[id]), expected, id);
    assert.equal(new Set(expected.DATA.map(c => c.id)).size, expected.DATA.length, id + ' 卡片编号重复');
  }
  for (const id of manifest.banks) {
    const expected = JSON.parse(read('content/banks/' + id + '.json'));
    vm.runInContext(read('data/bank_' + id + '.js'), context);
    assert.deepEqual(plain(context.window.BANK[id]), expected, id);
    assert.equal(new Set(expected.questions.map(q => q.id)).size, expected.questions.length, id + ' 真题编号重复');
  }
  vm.runInContext(read('data/principles.js'), context);
  assert.deepEqual(plain(context.window.ATHENA_PRINCIPLES), JSON.parse(read('content/principles.json')));
  vm.runInContext(read('data/app-help.js'), context);
  vm.runInContext(read('data/subject-guides.js'), context);
  assert.deepEqual(plain(context.window.ATHENA_HELP), JSON.parse(read('content/app-help.json')));
  assert.deepEqual(plain(context.window.ATHENA_GUIDES), JSON.parse(read('content/subject-guides.json')));
  const guides = context.window.ATHENA_GUIDES.subjects;
  assert.deepEqual(Object.keys(guides).sort(), manifest.subjects.slice().sort());
  for (const id of manifest.subjects) assert.ok(guides[id].prerequisites && guides[id].start && guides[id].path && guides[id].method && guides[id].pitfalls && guides[id].resources.length, id + ' 向导不完整');
});

test('所有登记内容进入应用和离线缓存', () => {
  const html = read('index.html');
  const sw = read('sw.js');
  for (const id of manifest.subjects) {
    assert.ok(html.includes('src="data/' + id + '.js"'), id + ' 未进入应用');
    assert.ok(sw.includes("'./data/" + id + ".js'"), id + ' 未进入离线缓存');
  }
  for (const id of manifest.banks) assert.ok(sw.includes("'./data/bank_" + id + ".js'"), id + ' 题库未进入离线缓存');
  assert.ok(html.includes('src="data/principles.js"') && sw.includes("'./data/principles.js'"));
  for (const name of ['app-help', 'subject-guides']) assert.ok(html.includes('src="data/'+name+'.js"') && sw.includes("'./data/"+name+".js'"), name + ' 未进入应用与离线缓存');
});
