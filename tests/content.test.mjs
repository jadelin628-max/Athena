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

test('重点学科已核对的规则不退回绝对化表述', () => {
  const card = (subject, id) => JSON.parse(read('content/subjects/' + subject + '.json')).DATA.find(c => c.id === id);
  const cases = [
    ['xingce', 'cl02', /地方性法规与部门规章/, /依次为.*地方性法规.*规章/],
    ['xingce', 'cl25', /没有造成损害的，应当免除处罚/, /中止.*依法可从轻、减轻或免除/],
    ['xingce', 'cl31', /共同被告/, /被告恒为行政机关/],
    ['xingce', 'cl40', /不需取得个人同意/, /处理.*须.*征得同意/],
    ['xingce', 'cl43', /可以延期提供或补充证据/, /不得事后补证/],
    ['shenlun', 'gk23', /不相关内容/, /多点不扣/],
    ['shenlun', 'gc10', /“只写正文”/, /意味着.*不写标题/],
    ['shenlun', 'pf13', /题目限定/, /多点不扣/],
    ['corp', 'cb03', /EBIT\(1-t\)\+D/, /净利润\+折旧/],
    ['corp', 'fe01', /不能断言某一方法必然更准确/, /FCFE 更准/],
    ['inv', 'mk02', /信用风险取决于/, /国债（无信用风险）/],
    ['inv', 'fi01', /未来短期利率下降/, /倒挂（紧缩预期/],
    ['inv', 'pe02', /R_P-R_B/, /IR.*\\alpha_\{P\}/]
  ];
  for (const [subject, id, expected, rejected] of cases) {
    const body = card(subject, id)?.back || '';
    assert.match(body, expected, subject + ':' + id);
    assert.doesNotMatch(body, rejected, subject + ':' + id);
  }
});

test('归档卡不参与重要度排名，活动卡均有计算结果', () => {
  const context = vm.createContext({ window: {} });
  vm.runInContext(read('data/importance.js'), context);
  for (const id of manifest.subjects) {
    const subject = JSON.parse(read('content/subjects/' + id + '.json'));
    const active = subject.DATA.filter(c => c && c.id && !c.archived).map(c => c.id).sort();
    const result = context.window.IMPORTANCE.subjects[id];
    if (!active.length) {
      assert.ok(!result || result.n === 0, id);
      continue;
    }
    assert.equal(result.n, active.length, id);
    assert.deepEqual(Object.keys(result.cards).sort(), active, id);
  }
});

test('汇率复合与作答自查的边界', () => {
  const answer = (sid,id)=>JSON.parse(read('content/subjects/'+sid+'.json')).DATA.find(c=>c.id===id).back;
  assert.doesNotMatch(answer('inv','pt08'),/±/);
  assert.match(answer('inv','ivx043'),/r\+e\+re/);
  assert.doesNotMatch(answer('shenlun','wz01'),/阅卷先定/);
});

test('金融相关九科的活动卡在本科内不重复提问', () => {
  for (const id of ['corp','inv','mon','macro','metrics','econ','stats','acct','fsa']) {
    const subject = JSON.parse(read('content/subjects/' + id + '.json'));
    const seen = new Map();
    for (const card of subject.DATA.filter(c => !c.archived)) {
      const question = card.front.trim();
      assert.ok(!seen.has(question), id + ' 重复题面 ' + seen.get(question) + ' 和 ' + card.id);
      seen.set(question, card.id);
    }
  }
});
