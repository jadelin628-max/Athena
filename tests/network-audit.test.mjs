import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);

test('财经关系不能由章节邻接或标题片段生成，专写的推演须关联有效正文',()=>{
  for(const id of JSON.parse(read('content/manifest.json')).subjects){
    const s=JSON.parse(read('content/subjects/'+id+'.json'));
    const active=new Set(s.DATA.filter(c=>!c.archived).map(c=>c.id));
    for (const [key,g] of Object.entries(s.GUIDED || {})) {
      assert.ok(active.has(key) && g.ask && g.check && g.steps.length>=2,id+'/'+key);
      assert.ok(g.steps.every(row=>row.length===2 && row.every(x=>x.trim())));
    }
    if (!['mon','fsa','acct','inv','corp'].includes(id)) continue;
    const linked=new Set();
    for (const [key,edges] of Object.entries(s.REL)) for (const e of edges) {
      assert.doesNotMatch(e.src || '',/^(same-cat|title-substr|meta-in-title):/,id+'/'+key);
      if (active.has(key) && active.has(e.to)) { linked.add(key); linked.add(e.to); }
    }
    for(const key of active) assert.ok(linked.has(key),id+'/'+key);
  }
});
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

test('全科按全部严格前置分层，回查缺失、循环、同层误排与重复节点',()=>{
  const rows=JSON.parse(execFileSync(process.execPath,[
    fileURLToPath(new URL('tools/audit-network.mjs',root)), '--all','--layers','--json'
  ], {maxBuffer:32*1024*1024}));
  assert.deepEqual(rows.map(r=>r.id),JSON.parse(read('content/manifest.json')).subjects);
  for (const row of rows) {
    const seen=new Map();
    assert.deepEqual(row.blocked,[],row.id);
    assert.deepEqual(row.missing,[],row.id);
    row.layers.forEach((level,i)=>{
      for (const card of level) {
        assert.ok(!seen.has(card.id),card.id);
        assert.equal(i,1+Math.max(-1,...card.needs.map(id=>seen.get(id))),card.id);
        seen.set(card.id,i);
      }
    });
    assert.equal(seen.size,row.count,row.id);
  }
  const macro=rows.find(r=>r.id==='macro');
  const nodes=new Map(macro.layers.flat().map(c=>[c.id,c]));
  for (const [child,parents] of [
    ['macro05',['macrof03','macrof06']],['macro07',['macro06','macrof09']],
    ['macrof37',['macrof35','macrof36']],['macro39',['macrof27','macrof28']],
    ['macrob2x01',['macro34']],['macrob3x04',['macro16']],['macrob3x08',['macro36']]
  ]) for(const parent of parents){
    assert.ok(nodes.get(child).needs.includes(parent),child);
    assert.ok(nodes.get(parent).next.includes(child),parent);
  }
  assert.ok(!nodes.get('macro06').needs.includes('macro09'),'同类辨析不能强制排序');
});
