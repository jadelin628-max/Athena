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

test('逐题核对原卷定位、解题考点与严格前置路径',()=>{
  const cases=[
    'inv iv-2015-2400 fi01+fi02 ivbase5',
    'corp cf-2015-2401 ma04+tv05 cfbase10',
    'inv iv-2015-2402 mk03+ivbase9 ivbase9',
    'mon mo-2015-2403 mopillar+re02 bn03',
    'corp cf-2015-2404 cs01+cs02 cfbase9',
    'mon mo-2015-2405 md02+mobase7 md01',
    'mon mo-2015-2406 mofx1+fx01 fx01',
    'mon mo-2015-2407 ce01+monv704+mofx2 cb01',
    'corp cf-2015-2408 cs01+cs02+cs05 cfbase9',
    'corp cf-2015-2409 cb05+cfx046 cb01',
    'mon mo-2015-2410 ra02+mobase4+moyield mobase4',
    'mon mo-2015-2411 ba05+re04+mobase8 ba01',
    'mon mo-2016-2412 ba03+ba02+modeposit mobase3',
    'inv iv-2016-2413 fi01+fi08+ivbase1 ivbase5',
    'mon mo-2016-2414 bn01+monb09+modepth1 ba01',
    'corp cf-2016-2415 div01+div02+sec04 cfbase12',
    'mon mo-2016-2416 ba03+ce01+cb03 mobase3',
    'inv iv-2016-2417 em01+em02+invv704 mk01',
    'corp cf-2021-2418 tv02+cfbase2 cfbase2',
    'corp cf-2021-2419 wc02+div02+cb01+cfplan1 cfbase5',
    'corp cf-2021-2420 tv07+cfx029+tv05 tv02',
    'mon mo-2021-2421 ce02+ce01+monv704 cb02',
    'corp cf-2023-2422 tv01+cb01 cfbase1',
    'corp cf-2023-2423 op07+op09+div02 cs03',
    'corp cf-2023-2424 cs04+ma03 cfbase10',
    'corp cf-2023-2425 corpb7x02+cfbase9 cfbase9',
    'corp cf-2023-2426 cs08+cfbase9+div03 cs02',
    'corp cf-2023-2427 cs05+sec01+cfdebt1 sec01',
    'corp cf-2023-2428 cfbase5+cb03+cfx013+cftiming cfbase4',
    'corp cf-2023-2429 corpv709+tv03 tv03',
    'corp cf-2023-2430 cb01+cb03+tv05 tv09',
    'corp cf-2023-2431 cs08+cs05+rr05+cfdebt1 cs02',
    'corp cf-2023-2432 ap01+cs07+cs02+cfdistress cs02',
    'corp cf-2023-2433 div03+tv04+cfplan2 div01',
    'corp cf-2023-2434 op11+cfdur1 sec03',
    'inv iv-2003-2435 pe01+pt03+ivfee cm01',
    'inv iv-2003-2436 pt02+pt03+ivbase3+ivcal1 ivbase4',
    'inv iv-2003-2437 cm04+ivx013+ivfactor cm01',
    'inv iv-2003-2438 cm02+cm01 cm01',
    'inv iv-2003-2439 cm04+ivx013 cm01',
    'inv iv-2003-2440 cm02+ivbase3+cm04+ivneutral cm01',
    'inv iv-2003-2441 ivdepth6+dr05+ivdiv1 ivdepth5',
    'macro macro-2024-2442 macfactor+macrof20 macrof19',
    'macro macro-2024-2443 macro22+macrof39 macrof21',
    'macro macro-2024-2444 macro22+macro23 macrof21',
    'macro macro-2024-2445 macro36+macfactor+macreturn macro09',
    'macro macro-2024-2446 macfactor+macreturn+macro36 macrof20',
    'macro macro-2024-2447 macrof39+macrof40 macrof19',
    'macro macro-2024-2448 macrof40+macrof39 macro22',
    'macro macro-2024-2449 macfactor+macrof19 macrof19',
    'macro macro-2024-2450 macrob7x02+macro09 macro09',
    'macro macro-2024-2451 macrob5x04+macrob5x03 macro36',
    'macro macro-2024-2452 macro12+macro14 macrof13',
    'macro macro-2024-2453 macreturn+macrof20 macrof20',
    'macro macro-2024-2454 macro09+macro36+maclife macrof11',
    'macro macro-2024-2455 maclife+macrob5x04 macro36',
    'macro macro-2024-2456 maclife+macrob5x04 macro36',
    'metrics metrics-2006-2457 mtbase5+mtbase6 mtbase3',
    'metrics metrics-2006-2458 mtbase4+mtbase6+mtblue mtbase3',
    'metrics metrics-2006-2459 mtblue+mtbase6 mtbase6',
    'metrics metrics-2006-2460 mtblue+mtbase3 mtbase6',
    'metrics metrics-2006-2461 mtblue+mtmin mtblue',
    'metrics metrics-2006-2462 mtasym+mtbase6 mtbase4',
    'metrics metrics-2006-2463 mtasym+mtbase6 mtbase6',
    'metrics metrics-2006-2464 mtasym+mttest mtbase4',
    'metrics metrics-2006-2465 mttest+mtbase4 mtasym',
    'metrics metrics-2006-2466 mtmin+mtblue mtblue',
    'stats st-2022-2467 nc01+nc03 rv03',
    'stats st-2022-2468 pb07+pb08+stmove pb06',
    'stats st-2022-2469 test14+xt14 sm05',
  ];
  const courses=new Map();
  for(const row of cases){
    const [sid,qid,keys,anchor]=row.split(' ');
    if(!courses.has(sid)){
      const {DATA,REL}=JSON.parse(read('content/subjects/'+sid+'.json'));
      const {questions}=JSON.parse(read('content/banks/'+sid+'.json'));
      courses.set(sid,{REL,cards:new Map(DATA.filter(c=>!c.archived).map(c=>[c.id,c])),questions});
    }
    const {REL,cards,questions}=courses.get(sid);
    const q=questions.find(x=>x.id===qid);
    assert.ok(q?.src?.file && q.src.no && q.answer.trim(),qid);
    const seen=new Set(), prerequisites=new Set();
    function visit(k){
      if(seen.has(k)) return;
      assert.ok(cards.get(k)?.back.trim(),qid+' → '+k);
      seen.add(k);
      for(const e of REL[k]||[]) if(e.tag==='前置'){ prerequisites.add(e.to); visit(e.to); }
    }
    for(const k of keys.split('+')){
      assert.ok(q.tags.includes(k),qid+' 缺失考点 '+k);
      visit(k);
    }
    assert.ok(prerequisites.has(anchor),qid+' 缺失推导依据 '+anchor);
  }
});

test('复算折现、组合波动和拟合优度，保留梯度符号',()=>{
  function verify(sid,id,value,digits){
    const {questions}=JSON.parse(read('content/banks/'+sid+'.json'));
    const q=questions.find(x=>x.id===id);
    assert.ok(q.answer.includes(value.toFixed(digits)),id+' 应得 '+value.toFixed(digits));
  }
  const annuity=(n,r)=>(1-(1+r)**(-n))/r;
  const dividends=[1,2,3,4,5].reduce((pv,t)=>pv+.8*(1.15/1.14)**t,0);
  const terminal=2.4*1.15**5*1.06*.6/(.12-.06);
  verify('corp','cf-2021-815',dividends+terminal/1.14**5,4);
  verify('corp','cf-2021-816',99000/annuity(7,.08)+1270-(75000/annuity(5,.08)+1500),2);
  const costs=[[.15,5,6,8],[.25,7,9,10],[.60,12,15,18]];
  for(const [loan,bond,stock] of [[1,1,1],[1,2,1],[2,2,1],[2,2,2],[3,2,2],[3,3,2],[3,3,3]]){
    const rate=[loan,bond,stock].reduce((sum,tier,i)=>sum+costs[i][0]*costs[i][tier],0);
    verify('corp','cf-2021-817',rate,2);
  }
  verify('corp','cf-2023-2429',40000/annuity(10,.12)+2000,2);
  verify('corp','cf-2023-2430',70*annuity(3,.12)-150,2);
  verify('corp','cf-2023-2432',(1000-250*.25)/(1-.1*.3),2);
  verify('corp','cf-2023-2433',(100*.0875/.08-50)/(8-30/12),2);
  const a=.30**2,b=.15**2,c=.0045;
  const riskyOnly=Math.sqrt(1.5**2*a+.5**2*b-1.5*c);
  const sharpe2=(b*.12**2+a*.04**2-2*c*.04*.12)/(a*b-c*c);
  verify('inv','iv-2003-2436',100*(riskyOnly-.16/Math.sqrt(sharpe2)),2);
  const counts=[180,190,185,160,165,120];
  const chi2=[200,200,200,150,150,100].reduce((sum,e,i)=>sum+(counts[i]-e)**2/e,0);
  verify('stats','st-2022-2469',chi2,3);
  const {DATA}=JSON.parse(read('content/subjects/math3.json'));
  assert.match(DATA.find(c=>c.id==='kn42').back,/\\nabla f/);
});

test('从导数定义到原函数，再进入性质、存在性和求积公式',()=>{
  const {REL}=JSON.parse(read('content/subjects/math3.json'));
  const prerequisites=k=>REL[k].filter(e=>e.tag==='前置').map(e=>e.to);
  assert.ok(prerequisites('int34').includes('ext01'));
  for(const id of ['gx29','int34-q2','gx29-q2']){
    assert.ok(prerequisites(id).includes('int34'),id);
    assert.ok(!prerequisites('int34').includes(id),id);
  }
  for(const [integral,rule] of Object.entries({int04:'d02',int05:'d03',int06:'d07',int07:'d06',int10:'d10',int11:'d11',int16:'d14',int17:'d12'})){
    assert.ok(prerequisites(integral).includes(rule),integral);
    assert.ok(prerequisites(integral).includes('int34'),integral);
  }
});
