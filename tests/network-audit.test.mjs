import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');

test('各科重要度按唯一邻居计数，零次考频不得获得考频分', () => {
  const sandbox = {window:{}};
  vm.runInNewContext(read('data/importance.js'),sandbox);
  for (const sid of JSON.parse(read('content/manifest.json')).subjects) {
    const {DATA,REL} = JSON.parse(read('content/subjects/'+sid+'.json'));
    const cards = sandbox.window.IMPORTANCE.subjects[sid].cards;
    const subject = sandbox.window.IMPORTANCE.subjects[sid];
    if (subject.g === 'lang' && !subject.w.exam) {
      assert.equal(new Set(Object.values(cards).map(c => c.x.chap)).size,1,sid);
    }
    const graph = new Map(DATA.filter(c => !c.archived).map(c => [c.id,new Set()]));
    for (const [from,edges] of Object.entries(REL)) {
      for (const {to} of edges) {
        if (!graph.has(from) || !graph.has(to) || from === to) continue;
        graph.get(from).add(to);
        graph.get(to).add(from);
      }
    }
    for (const [id,neighbors] of graph) {
      assert.equal(cards[id].d, neighbors.size, sid+'/'+id);
      if (!cards[id].f) assert.equal(cards[id].x.exam, 0, sid+'/'+id);
    }
  }
});

test('全科审查覆盖体系科目并输出可定位的起步章依赖', () => {
  const rows = JSON.parse(execFileSync(process.execPath, [
    fileURLToPath(new URL('tools/audit-network.mjs',root)), '--all','--json','--samples','1'
  ]));
  const ids = JSON.parse(read('content/manifest.json')).subjects;
  assert.deepEqual(rows.map(r => r.id), ids.filter(id => !['poem','sishu','wujing'].includes(id)));
  for (const r of rows) {
    assert.equal(r.samples.outside.length, Math.min(1,r.outsideEdges));
    assert.ok(r.maxDegree < r.active);
  }
});
