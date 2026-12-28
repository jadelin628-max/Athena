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
    fileURLToPath(new URL('tools/audit-network.mjs',root)), '--all','--layers','--assessment','--json'
  ], {maxBuffer:32*1024*1024}));
  assert.deepEqual(rows.map(r=>r.id),JSON.parse(read('content/manifest.json')).subjects);
  for (const row of rows) {
    const seen=new Map();
    assert.deepEqual(row.blocked,[],row.id);
    const unmapped=row.chapters.reduce((sum,c)=>sum+c.unmapped.length,0);
    assert.equal(row.count,row.direct+row.indirect+unmapped,row.id);
    for(const q of row.questions) assert.ok(q.direct.length && q.roots.length,q.id);
    if(row.id==='stats') assert.ok(row.questions.some(q=>q.bank==='math3'));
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

test('财经真题从考点沿严格前置能够回溯到定义和推导依据',()=>{
  const routes = [
    'math3 m3-2012-17 ea04 multi04 kn42 multi01 multi06',
    'math3 m3-2017-11 ea05-q2 ea05 kn10',
    'math3 m3-2015-17 kn11 ea05-q2 ea05',
    'math3 m3-2025-7 la09 ln10 la14-2',
    'stats st-2024-16 nc19 stbase3 nc06',
    'stats st-2022-28 mv16 mv10 mv02',
    'stats st-2017-3 jj17-q2 jj17 reg05',
    'econ ec-1999-2 cu29 cu22 ecbase2',
    'econ ec-2016-3 nx06 it02 it01',
    'metrics metrics-2009-661 metrics10 mtbase7 mtbase2',
    'metrics metrics-2016-1725 metrics14 mtbase8 mtbase5',
    'macro mac-2023-533 macro22 macrof21',
    'macro macro-2023-934 macro34 macrof23 macrof13',
    'mon mon-2003-502 fx02 fx01 ra06',
    'mon mon-2023-505 in03 in01 mobase5',
    'acct ac-2003-510 acctb5x02 li04',
    'acct ac-2021-2107 acctv707 eq01 acbase2',
    'fsa fsa-2003-504 st07 cp04 st01',
    'fsa fs-2019-513 du03 du01 ra04',
    'corp cf-2002-2131 ap01 cs02 cfbase8 cs01',
    'corp cf-2001-508 cs05 rr05 cfbase7 rr03',
    'corp cf-2002-2130 cs08 cs02 rr05',
    'inv inv-2003-515 fi02 fi01 ivbase5',
    'inv iv-2022-834 invb5x01 ivbase5 ivbase2',
    'inv iv-2021-833 dr04 dr03 ivbase5',
    'inv inv-2003-503 fi08 ivbase1 fi01',
    'inv iv-2019-537 cm02 pt03 ivbase10',
    'econ ec-2007-738 cu10 ecbase3 ecbase2 ecbase1',
    'stats st-2022-312 ll04 stbase7 stbase4 stbase3 rv01 stbase2',
    'metrics metrics-2009-659 metrics14 mtbase8 mtbase5 mtbase3',
    'acct ac-2004-673 ac04 acbase2 acbase1 ac01',
    'mon mo-2021-816 ba03 mobase3 ba01 mobase2',
    'fsa fs-2002-665 ca04 fsbase4 fsbase3 st01 fsbase1',
    'corp cf-2002-2130 cs05 rr05 cfbase7 cfbase6 rr01',
    'inv iv-2019-538 cm01 pt02 ivbase4 ivbase2 ivbase1',
    'macro macro-2023-16 macrof37 macrof36 macro10 macro07 macrof09 macrof03 macro04 macro01'
  ];
  for(const row of routes){
    const [sid,qid,topic,...anchors]=row.split(' ');
    const {REL,DATA}=JSON.parse(read('content/subjects/'+sid+'.json'));
    const q=JSON.parse(read('content/banks/'+sid+'.json')).questions.find(x=>x.id===qid);
    assert.ok(q.tags.includes(topic),qid);
    const active=new Set(DATA.filter(c=>!c.archived).map(c=>c.id));
    const found=new Set();
    function visit(id){
      if(found.has(id)) return;
      assert.ok(active.has(id),qid+' → '+id);
      found.add(id);
      for(const edge of REL[id]||[]) if(edge.tag==='前置') visit(edge.to);
    }
    visit(topic);
    for(const id of anchors) assert.ok(found.has(id),qid+' 缺失前置 '+id);
  }
});
