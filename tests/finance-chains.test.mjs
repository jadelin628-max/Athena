import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load=(folder,id)=>JSON.parse(readFileSync(new URL('../content/'+folder+'/'+id+'.json',import.meta.url),'utf8'));
const papers=[
  ['南京理工大学 431',2023,'844a04de-c0da-44f7-acf6-bb7b7de87074'],
  ['南京理工大学 827',2023,'dfae8558-2705-4dbb-96e1-2b1108d72753'],
  ['南京理工大学 827',2021,'34e07458-063c-4b6c-a45d-8c6338cd3115'],
  ['山东大学 432',2017,'00F899FF87F84217D3428385332_EAFB8B16_6D7BC']
];
// 记录原卷编号和必须能在卡片中定位的解题依据。这里只检查证据尚在，不能代替独立解答。
const cases=[
  'stats st-2017-2514 3 一(6) sm06:卡方 stinterval:正交',
  'stats st-2017-2515 3 一(7) sm11:等权 rv07:lambda',
  'stats st-2017-2516 3 一(8) stbase4:标准误 sm04:近似',
  'stats st-2017-2517 3 一(9) sm03:一致 stinterval:无偏',
  'stats st-2017-2518 3 一(10) est07:覆盖',
  'stats st-2017-2519 3 一(11) sm11:等权 est02:期望',
  'stats st-2017-2520 3 一(13) est09:学生 stinterval:自由度',
  'stats st-2017-2521 3 一(17) reg10:双侧 reg08:平方',
  'stats st-2017-2522 3 一(19) reg06:SSE reg16:标准误',
  'stats st-2017-2523 3 一(21) xt11:线性',
  'stats st-2017-2524 3 一(22) reg01:均值 reg03:正态',
  'stats st-2017-2525 3 一(23) reg03:组内 sm08:独立',
  'stats st-2017-2526 3 一(27) pb08:独立 pb11:互斥',
  'stats st-2017-2527 3 一(28) rv17:不放回',
  'stats st-2017-2528 3 一(29) rv04:全实轴',
  'stats st-2017-2529 3 一(30) rv07:相邻',
  'stats st-2017-2530 3 二(2) reg08:同时 xt11:共线',
  'stats st-2017-2531 3 二(4) pb11:可列',
  'stats st-2017-2532 3 三(1) est19:倒数 est18:合并 sm12:独立',
  'stats st-2017-2533 3 三(2) reg05:散点 reg09:外推',
  'stats st-2017-2534 3 三(3) rv04:支持 nc01:期望 nc04:2',
  'inv iv-2023-2535 0 一(1) mk04:ETF ivx003:净值',
  'inv iv-2023-2536 0 一(3) dr01:标准化 ivx025:结算',
  'mon mo-2023-2537 0 二(1) moyield:贴现',
  'inv iv-2023-2538 0 二(3) dr03:欧式',
  'corp cf-2023-2539 0 二(4) tv05:资本成本 tv08:获利指数 tv06:回收期',
  'inv iv-2023-2540 0 二(6) fi01:票息',
  'inv iv-2023-2541 0 二(8) em01:异常收益 invv704:基准',
  'mon mo-2023-2542 0 二(10) fx02:购买力 fx01:直接',
  'fsa fs-2023-2543 0 二(11) du01:ROE ra04:净利率',
  'corp cf-2023-2544 0 二(15) op05:放弃 cb05:决策树',
  'fsa fs-2023-2545 0 二(16) ra01:速动',
  'fsa fs-2023-2546 0 二(17) ra02:负债权益比 ra04:ROE',
  'mon mo-2023-2547 0 二(18) cb02:准备金 ba02:乘数',
  'inv iv-2023-2548 0 二(20) ivx011:系统风险',
  'inv iv-2023-2549 0 三(1) mk04:申赎',
  'inv iv-2023-2550 0 三(2) cm03:规模因子 cm01:回归',
  'corp cf-2023-2551 0 四(2) div04:拆分 cfbase12:财富',
  'corp cf-2023-2552 0 四(3) cftaxcase:股东 cs01:借贷 cs02:永续',
  'econ ec-2023-2553 1 一(3) el18:消费者',
  'econ ec-2023-2554 1 一(8) pd09:规模',
  'econ ec-2023-2555 1 一(11) ct05:VC',
  'econ ec-2023-2556 1 一(13) rv12:停产',
  'econ ec-2023-2557 1 一(14) rv12:机会成本 ct02:平均',
  'macro macro-2023-2558 1 一(24) macro07:转移 macfiscal:购买',
  'macro macro-2023-2559 1 一(25) macrof09:非计划',
  'mon mo-2023-2560 1 一(28) is02:单位',
  'macro macro-2023-2561 1 一(31) macfiscal:平衡预算',
  'mon mo-2023-2562 1 一(32) mopolmix:税收 is03:利率',
  'macro macro-2023-2563 1 二(2) macfiscal:余额 macrof06:净税收',
  'econ ec-2023-2564 1 二(3) cu24:份额 cu18:价格',
  'econ ec-2023-2565 1 二(4) rv12:行业 ct05:VC el18:单位',
  'econ ec-2023-2566 1 二(6) mk12:弹性 mk11:市场',
  'macro macro-2021-2567 2 一(29) macrof05:价格',
  'macro macro-2021-2568 2 一(32) macro07:转移 macfiscal:购买',
  'mon mo-2021-2569 2 一(34) monb7x05:抵消 is02:利率',
  'mon mo-2021-2570 2 一(35) modeposit:派生 ba02:准备金',
  'econ ec-2021-2571 2 二(6) el10:水平 el04:弹性',
  'econ ec-2021-2572 2 二(7) mk06:限价 ct05:VC rv07:利润',
  'macro macro-2021-2573 2 二(8) macrob3x02:净出口 macrof42:进口',
];
const decks=new Map();
const qs=new Map();
for(const sid of new Set(cases.map(c=>c.split(' ')[0]))){
  decks.set(sid,new Map(load('subjects',sid).DATA.filter(c=>!c.archived).map(c=>[c.id,c.back])));
  for(const q of load('banks',sid).questions)qs.set(q.id,q);
}
test('山东大学与南京理工大学原卷定位、挂卡和关键依据',()=>{
  const seen=new Set();
  for(const row of cases){
    const [sid,id,source,no,...terms]=row.split(' ');
    const q=qs.get(id),[name,year,file]=papers[source];
    assert.ok(q.school.startsWith(name) && q.year===year && q.src.file.endsWith('/'+file+'.pdf'),id);
    assert.equal(q.no,no);
    assert.equal(q.src.no,no);
    assert.ok(!seen.has(file+no),id);
    seen.add(file+no);
    for(const term of terms){
      const [key,word]=term.split(':');
      assert.ok(q.tags.includes(key) && decks.get(sid).get(key)?.includes(word),id+' 缺 '+term);
    }
  }
});
function has(id,...numbers){
  const ans=qs.get(id).answer.replaceAll('−','-');
  for(const x of numbers)assert.ok(ans.includes(String(x)),id+' 复算缺少 '+x);
}
test('山大统计学抽样、区间与方差分析独立复算',()=>{
  has('st-2017-2516',(4/Math.sqrt(30)).toFixed(4));
  has('st-2017-2520',...[-1,1].map(s=>(33+s*2.064*4/5).toFixed(3)));
  has('st-2017-2522',Math.sqrt(500*(1-.92)/(30-3)).toFixed(4));
  has('st-2017-2525',(375/3/(480/16)).toFixed(4));
  const r=.5419/.6065;
  has('st-2017-2532',...[r/3.18,r*3.18,...[-1,1].map(s=>1.2034-2.3268+s*2.101*Math.sqrt((.5419+.6065)/10))].map(x=>x.toFixed(4)));
  const moments=[0,1,2].map(j=>6/(j+2)-6/(j+3));
  assert.ok(Math.abs(moments[2]-moments[1]**2-1/20)<1e-12);
  has('st-2017-2534','1/20');
});
test('山大统计学由七个原始观测复算斜率、截距、外推',()=>{
  const x=[.1,.3,.4,.55,.7,.8,.95],y=[15,18,19,21,22.6,23.8,26];
  const sum=v=>v.reduce((a,b)=>a+b,0);
  const mean=v=>sum(v)/v.length;
  const dot=(a,b)=>sum(a.map((z,i)=>(z-mean(a))*(b[i]-mean(b))));
  const slope=dot(x,y)/dot(x,x),offset=mean(y)-slope*mean(x);
  has('st-2017-2533',...[slope,offset,offset+.98*slope].map(v=>v.toFixed(4)),'外推');
});
test('南理工 431 分离市值、流量与资本成本',()=>{
  assert.match(qs.get('fs-2023-2546').stem,/应收账款总额620万元/);
  const bond=Array.from({length:10},(_,i)=>(i===9?106:6)/1.07**(i+1)).reduce((x,y)=>x+y);
  has('iv-2023-2540',bond.toFixed(4));
  has('mo-2023-2537',200*(1-.12/4));
  has('fs-2023-2546',(550/(4800/2.25)*100).toFixed(2));
  has('cf-2023-2551',(30/1.3).toFixed(4),30*2/5,30*4);
  const interest=5000*.08,unlevered=1000*.75/.1,equity=(1000-interest)*.75/.12;
  assert.equal(unlevered+.25*5000,equity+5000);
  has('cf-2023-2552',unlevered,equity,interest,equity+5000);
});
test('南理工 827 逐项代回原始均衡方程并检验实施条件',()=>{
  const G=y=>y-(200+.75*(y-(.2*y+480)))-180;
  assert.equal(G(1700),660);
  has('macro-2023-2563',G(2000)-660,G(2000),.2*2000+480-G(2000));
  const demand=p=>4000-400*p,supply=(p,t)=>500*Math.max(p-t-1,0);
  for(const [p,t] of [[5,0],[5.5,.9]]){
    assert.ok(Math.abs(demand(p)-supply(p,t))<1e-9);
    has('ec-2023-2565',p,demand(p));
  }
  const profit=(q,cap)=>q*Math.min(cap,18-.05*q)-6*q-.05*q*q;
  assert.equal(profit(120,12),0);
  assert.ok(profit(60,12)>profit(120,12));
  has('ec-2021-2572',profit(60,18),profit(80,18),profit(60,12),'供给义务');
  for(const [I,X,y] of [[60,50,600],[70,50,640],[60,40,560],[70,40,600]]){
    const nx=X-.05*y;
    assert.equal(30+.8*(y-50)+I+50+nx,y);
    has('macro-2021-2573',y,nx);
  }
});
test('五条知识链保留推导所需的直接前置',()=>{
  for(const [sid,steps] of Object.entries({
    math3:['laproj lagrams','lagrams la09 ln07'],
    stats:['sm03 ll02','stinterval sm05 sm06 sm07','est09 stinterval','stquad nc19'],
    metrics:['mtasset mtdepth2 mtdepth3','metricsb4x01 mtproj','metricsv808 metrics16'],
    inv:['ivpricegap ivconsume','ivconsume invb5x03'],
    corp:['cftaxcase cs01 cs02 cfbase8','cfoption op05 tv05'],
    macro:['macfiscal macro07 macrof06','macrob3x02 macro07'],
    mon:['mopolmix is01 is02 monb7x05']
  })){
    const {REL}=load('subjects',sid);
    for(const row of steps){
      const [id,...needs]=row.split(' ');
      for(const key of needs)assert.ok(REL[id].some(e=>e.tag==='前置'&&e.to===key),sid+'/'+id+' → '+key);
    }
  }
});

const exams = [
  ['math3',2010,'18.06','1 2 3 6'],
  ['stats',2018,'山东大学 432','一(7) 一(8) 一(9) 一(11) 一(13) 一(16) 一(17) 一(18) 一(19) 一(20) 一(21) 一(23) 一(28) 二(1) 二(2) 三(1) 三(2) 三(3)'],
  ['metrics',2004,'14.382','2(i) 2(ii) 2(iii–iv) 3(i) 3(ii) 3(iii–iv)'],
  ['inv',2001,'15.414','1(a) 1(b) 1(d) 3(a–b) 3(c–d)'],
  ['corp',2001,'15.414','1(c) 2(a–b) 4(a–b) 4(c)'],
  ['macro',2024,'14.05','3(a–b) 3(c–d)'],
  ['macro',2023,'14.02','3.4 3.5 3.6']
];
const paperRows = new Map();
for(const [sid] of exams){
  for(const q of load('banks',sid).questions){
    const number=Number(q.id.split('-').at(-1));
    if(number>=2601 && number<=2642)paperRows.set(number,q);
  }
}
test('逐卷核对题号、课程、考试年份与可用知识卡',()=>{
  let serial=2600;
  for(const [subject,year,label,numbers] of exams){
    const questions=load('banks',subject).questions;
    const cards=new Set(load('subjects',subject).DATA.filter(c=>!c.archived).map(c=>c.id));
    for(const no of numbers.split(' ')){
      serial++;
      const q=questions.find(x=>x.id.endsWith('-'+serial));
      assert.equal(q.year,year);
      assert.ok(q.school.includes(label));
      assert.equal(q.no,no);
      assert.equal(q.src.no,no);
      assert.equal(new URL(q.src.file).hostname,subject==='stats'?'www.yz.sdu.edu.cn':'ocw.mit.edu');
      assert.equal(questions.filter(x=>x.src.file===q.src.file && x.no===no).length,1);
      assert.ok(q.tags.length && q.tags.every(key=>cards.has(key)));
      assert.equal(paperRows.get(serial).id,q.id);
    }
  }
  assert.equal(paperRows.size,42);
});
function contains(id,...keys){
  const row=paperRows.get(id);
  for(const value of keys)assert.ok(row.answer.includes(String(value)),id+' 缺 '+value);
}
test('山东大学 432 从原始观测复算方差、外推值和分档利润',()=>{
  const x=[68,43,70,65,55,56,60,72];
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const mean=sum(x)/x.length;
  const ss=m=>sum(x.map(v=>(v-m)**2));
  contains(2620,ss(60)/64,ss(mean), (ss(mean)/64).toFixed(5));
  const y=[14,17.5,21.2,26.1,29.2,33.3,40,48,54.8];
  const slope=sum(y.map((v,i)=>v*(i-4)*10))/sum(y.map((_,i)=>((i-4)*10)**2));
  contains(2621,(sum(y)/9+60*slope).toFixed(4),'外推');
  let expected=0;
  for(let mask=0;mask<32;mask++){
    const days=mask.toString(2).split('1').length-1;
    expected+=([10,5,0,-2,-2,-2][days])*.2**days*.8**(5-days);
  }
  contains(2622,expected.toFixed(5),'独立','7.6');
  contains(2605,'独立','正负一');
  contains(2610,(.15/Math.sqrt(.505*.495*2/500)).toFixed(3));
});
test('真实信号经控制后方差下降，测量误差偏差传给第二斜率',()=>{
  // x*=2z+r, y=3x*+4z，各独立成分 z,r,v 方差均为一。
  const xz=2,xx=6,xy=23,zy=10;
  const beta=(xy-xz*zy)/(xx-xz*xz);
  assert.equal(beta,1.5);
  assert.equal(zy-xz*beta,7);
  assert.ok(beta<3*5/6);
  contains(2625,'πβW','遗漏偏差');
  contains(2628,'复测','正交');
  const {REL}=load('subjects','metrics');
  for(const key of ['mepartial','meiv','mefe']){
    assert.ok(REL[key].some(e=>e.to==='metricsb5x03' && e.tag==='前置'));
  }
});
test('MIT 制造与外购按年折现，选择权与研发费分开',()=>{
  const disc=t=>1.1**(-t);
  let make=(400*.6+300+20)*disc(1)-20*disc(4),buy=0;
  for(let t=2;t<=4;t++){
    const units=10*1.1**t;
    make+=(130*units*.6-100*.4)*disc(t);
    buy+=150*units*.6*disc(t);
  }
  contains(2636,Math.round(buy),make.toFixed(2),(make-buy).toFixed(2));
  contains(2637,'尚未承诺','研发');
  const fcf=[13.5,14.2,14.6];
  const pv=fcf.reduce((s,v,i)=>s+v*disc(i+1),0)+14.6*1.037/.063*disc(3);
  contains(2635,pv.toFixed(3),(100*(1-205/pv)).toFixed(2));
  contains(2632,'35−S','13');
});
test('静态政策规则和利率下限分别代回供需两式',()=>{
  const gamma=2,k=.5,phi=1.5,a=3;
  for(const rule of [phi,0]){
    const y=k*(rule-1)*a/(gamma+k*(rule-1));
    const pi=k*(y-a);
    assert.ok(Math.abs(-gamma*y-(rule*pi-pi))<1e-10);
    assert.equal(y>0,rule===phi);
  }
  contains(2638,'γ+κ(φ−1)');
  contains(2639,'−κa/(γ−κ)');
  contains(2641,'δ+n+g+ng');
});

test('计量实证复算表逐项对应知识节点与六项验收',()=>{
  const expected='metricsv801 metricsv812 metricsv802 metricsv803 metricsv702 metricsb3x02 metricsv807 metrics15 metrics16 metricsb5x02 metricsv808 metricsv703 metricsb01 metricsv805 metrics11 metricsb5x01 metricsv804 metrics12 metricsb3x03 metricsv806 metrics20 metricsv705 metricsb6x01 metricsv809 metricsv810 metrics21 metricsv706 metrics18 metricsb6x02 metrics23 metricsv811 mtasset mtdepth2 mtdepth3'.split(' ');
  const table=readFileSync(new URL('../docs/labs/METRICS-LAB.md',import.meta.url),'utf8');
  const cards=new Set(load('subjects','metrics').DATA.map(c=>c.id));
  const rows=table.split(/\r?\n/).filter(s=>s.startsWith('|m')).map(s=>s.split('|').slice(1,-1));
  assert.equal(rows.length,34);
  assert.deepEqual(rows.map(r=>r[0].split(' ')[0]).sort(),expected.sort());
  for(const row of rows){
    assert.equal(row.length,6);
    assert.ok(cards.has(row[0].split(' ')[0]) && row.every(x=>x.trim()));
  }
});

test('投资学、公司金融与货币金融原卷定位和支撑卡',()=>{
  const records=new Map(), locators=new Set();
  for(const sid of ['inv','corp','mon']){
    const ids=new Set(load('subjects',sid).DATA.map(c=>c.id));
    for(const q of load('banks',sid).questions){
      const n=Number(q.id.split('-').at(-1));
      if(!(n>=2701 && n<=2746)) continue;
      assert.ok(q.tags.length && q.tags.every(t=>ids.has(t)),q.id);
      const host=n<=2716?'ocw.mit.edu':n<=2731?'pages.stern.nyu.edu':n<=2743?'gs.njust.edu.cn':'gs.nau.edu.cn';
      assert.equal(new URL(q.src.file).hostname,host);
      assert.ok(q.src.no && q.src.author && q.answer);
      locators.add(q.src.file+'#'+q.src.no);
      records.set(n,q.answer);
    }
  }
  assert.equal(records.size,46);
  assert.equal(locators.size,46);
  const check=(id,value,digits)=>assert.ok(records.get(id).includes(value.toFixed(digits)),id+' '+value);
  const af=(r,n)=>(1-(1+r)**(-n))/r;
  check(2702,55*1.6/1.35,2);
  check(2702,55*(1.6-.35),2);
  check(2703,236e6/42.13,0);
  check(2704,21-.02*16**2,2);
  check(2712,(11-5)/(12.4-5),5);
  const R=1.06184**.25, p=(R-.9)/.2;
  check(2714,2.1*(p/R)**2,5);
  check(2715,100*(1.072**3/1.069**2-1),3);
  check(2715,100*(1.072**3/1.069/1.061-1),3);
  check(2716,(8*210+2000)/260,2);
  check(2721,100*(1.13*1.11/1.065-1),2);
  check(2723,1.16*(1+.75*10/15),2);
  check(2724,(8.14*5+4.5)/6,3);
  check(2725,22*af(.10,3)-45,3);
  check(2726,4-af(.04,3)/af(.04,5),3);
  check(2726,6-5/af(.09,3),3);
  check(2727,500-125*af(.08,4),2);
  check(2728,8.025*.8+5.4*.7*.2,3);
  check(2729,100*.25/(.10*5),0);
  check(2730,12.5/.8,3);
  check(2731,(500*6.4-300*3)/200,1);
  check(2744,1200/480.8,5);
});

test('从量税与先动权按原始参数重算，间接法核对筹资利息方向',()=>{
  const ans=(sid,id)=>load('banks',sid).questions.find(q=>q.id===id).answer;
  const taxed=ans('econ','ec-2023-2565');
  const price=(4000+500*(1+.9))/(500+400);
  for(const n of [price,price-.9,4000-400*price]) assert.ok(taxed.includes(String(n)));
  const profit=(i,j)=>i*(70-i-j-10);
  const follow=i=>Math.max(0,(60-i)/2);
  const lead=Math.max(...Array.from({length:61},(_,i)=>profit(i,follow(i))));
  assert.equal(lead,450);
  assert.equal(follow(20),20);
  assert.ok(ans('games','gm-2007-207').includes(String(lead-profit(20,20))));
  const cf=load('subjects','acct').DATA.find(c=>c.id==='rp03').back;
  assert.doesNotMatch(cf,/− 财务费用/);
  assert.match(cf,/筹资现金流.*应加回/);
});

// 原卷题号独立登记，避免用新题自身的元数据做唯一依据。
test('金融综合新增原卷逐题定位，区分校方题目与自写解析',()=>{
  const q=new Map();
  for(const sid of ['corp','inv','mon']){
    const deck=load('subjects',sid);
    const live=new Set(deck.DATA.filter(c=>!c.archived).map(c=>c.id));
    for(const x of load('banks',sid).questions){
      const serial=Number(x.id.split('-').at(-1));
      if(!(serial>=2747 && serial<=2781)) continue;
      assert.ok(!q.has(serial));
      assert.ok(x.tags.length>0 && x.tags.every(t=>live.has(t)),x.id);
      assert.match(x.src.note,/非校方参考答案/);
      q.set(serial,x);
    }
  }
  let n=2747;
  for(const [file,year,numbers] of [
    ['CFQuiz1Spr25',2025,'1a 1b 1c 1d 2 3 4'],
    ['CFQuiz2Spr25',2025,'1 2 3 4'],
    ['8e8e2ed0-d4f1-41e8-acab-b2fe3721e42d',2021,'二(8) 二(9) 二(11) 二(12) 二(13) 五(3)'],
    ['0f611228-bb60-4922-9883-5e8ab4bfe57a',2019,'三(1) 四(2)'],
    ['110d29fb-b6eb-447a-8079-0c2e544567df',2021,'三(1) 三(2)'],
    ['e22f076f-e461-479f-8252-d200de4ac775',2022,'三(1) 四(2)'],
    ['f2838e86-18d5-4f9e-8ed2-8e88fb4c0193',2016,'六(1) 四(2) 三(3) 三(4) 二(10) 二(2) 二(6)'],
    ['908d21dd-bb64-4573-8b38-9ffffb2a137a',2018,'三(2) 二(16) 二(9) 二(14) 二(17)']
  ]) for(const no of numbers.split(' ')){
    const item=q.get(n++);
    assert.ok(item.src.file.endsWith('/'+file+'.pdf'),item.id);
    assert.equal(item.year,year);
    assert.equal(item.no,no);
    assert.equal(item.src.no,no);
  }
  assert.equal(q.size,35);
  const has=(id,z,k)=>assert.ok(q.get(id).answer.includes(z.toFixed(k)),String(id));
  const premium=4+(750*4*1.25+250*6*1.4)/1000;
  has(2751,11-4+.8*premium,2);
  has(2752,(900*.6+150*1.2)/1500*(1+.75*500/1000),2);
  has(2753,(300*1.2+1200*.6)/1500*(1+.75*1000/500),2);
  has(2754,(4.5+1.2*(1+.75*.2)*5+.2*7*.75)/1.2,3);
  has(2755,(5100-3600)*.75+.25*5000/5,0);
  const annuity=(r,t)=>Array.from({length:t},(_,k)=>(1+r)**(-k-1)).reduce((a,b)=>a+b);
  has(2756,(120-120/1.09**3)/(.6*annuity(.09,5)),3);
  has(2757,(500+9000/3-2000)*annuity(.12,3)-3000,2);
  has(2770,20*.5+6*.4,1);
  has(2770,500*.07/2,1);
});

test('现金流、免疫、宏观与银行传导链保留推导依赖',()=>{
  for(const [sid,pairs] of [
    ['inv','ivx033:ivx032 invb7x04:invv706 ivx049:invb7x01 invb5x04:invb5x03 ivx008:pt06'],
    ['corp','corpb5x03:corpb3x08 corpb6x03:corpb2x02 fe01:corpb6x01 corp6x:corpb3x01 cfx043:cfx033'],
    ['macro','macrob7x03:macro12 macrob7x08:macro18 macro35:macro34'],
    ['mon','monb01:bn03 bn03:mobase2 monb3x04:ce03']
  ]){
    const s=load('subjects',sid);
    for(const pair of pairs.split(' ')){
      const [node,need]=pair.split(':');
      assert.ok(s.REL[node].some(x=>x.tag==='前置'&&x.to===need),pair);
    }
  }
});

test('养老金平移与扭转压力、两种权益估值及周转口径独立核算',()=>{
  const pv=[10.60,11.24,11.91,12.62].map((x,i)=>x/1.06**(i+1));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const L=sum(pv);
  const long=sum(pv.map((x,i)=>x*i))/9;
  const net=(short,end)=>(L-long)*1.06/(1.06+short)+long*(1.06/(1.06+end))**10-
    sum(pv.map((x,i)=>x*(1.06/(1.06+short))**(i+1)));
  assert.ok(Math.abs(net(0,0))<1e-10);
  assert.ok(Math.abs(net(.001,.001))<.0002);
  assert.ok(Math.abs(net(-.001,.001)+.125593)<1e-6);
  const ri=100+sum([0,1,2].map(i=>5*1.105**i/1.1**(i+1)));
  const div=sum([0,1,2].map(i=>4.5*1.105**i/1.1**(i+1)))+100*(1.105/1.1)**3;
  assert.ok(Math.abs(ri-div)<1e-10);
  const days=182*((33410+29508)/391035+(7286+6331-68960-62611)/210352);
  assert.equal(days.toFixed(3),'-72.772');
});

test('跨科同号节点保持独立，新增题的来源与逐题结果对应',()=>{
  const course=s=>load('subjects',s).DATA.find(c=>c.id==='rv10');
  assert.match(course('stats').title,/指数分布/);
  assert.match(course('econ').title,/生产者剩余/);
  const ids=new Set();
  for(const s of ['mon','inv','corp']){
    const nodes=new Set(load('subjects',s).DATA.map(c=>c.id));
    for(const q of load('banks',s).questions){
      if(!/^(mon-2016-278[257]|iv-2016-278[346]|cf-201[79]-(278[89]|279[0-3]))$/.test(q.id)) continue;
      assert.ok(!ids.has(q.id)&&q.tags.every(k=>nodes.has(k)));
      ids.add(q.id);
      assert.equal(q.src.no,q.no);
      if(s==='corp'){
        assert.ok(q.src.file.endsWith('/prqz3.pdf'));
        const answers={2017:['6%','990','10.5'],2019:['8.16%','11.50','480']};
        assert.ok(q.answer.includes(answers[q.year][Number(q.no)-1]));
      }else assert.ok(q.src.file.startsWith('https://gs.njust.edu.cn/'));
    }
  }
  assert.equal(ids.size,12);
});

test('跨行逐笔头寸与日终净额不同，去杠杆出售后恢复原杠杆',()=>{
  function peak(outflows){
    let net=0;
    return Math.max(0,...outflows.map(v=>net+=v));
  }
  assert.equal(peak([4,-4]),4);
  assert.equal(peak([-4,4]),0);
  for(const L of [1,3,10]){
    const equity=100,loss=7,sale=(L-1)*loss;
    assert.equal((L*equity-loss-sale)/(equity-loss),L);
  }
});

test('财政部续发首段按单利折现，恢复公告净价和应计',()=>{
  const rate=.04166/2, elapsed=29/182;
  let value=1020;
  for(let i=1;i<20;i++) value=20+value/(1+rate);
  const dirty=value/(1+rate*(1-elapsed));
  assert.equal((20*elapsed).toFixed(5),'3.18681');
  assert.equal(((dirty-20*elapsed)/10).toFixed(6),'98.656761');
  const node=load('subjects','corp').DATA.find(c=>c.id==='corpv702');
  assert.match(node.back,/单利/);
});

test('金融综合应用证据按节点唯一归档，保留未核范围',()=>{
  const text=readFileSync(new URL('../docs/labs/FINANCE-CASES.md',import.meta.url),'utf8');
  const nodes=new Set(['corp','inv'].flatMap(s=>load('subjects',s).DATA.map(c=>c.id)));
  const seen=new Set();
  for(const line of text.split('\n')){
    const [,ids,status,detail]=line.split('|');
    if(!['复算','部分','待核'].includes(status)) continue;
    assert.ok(detail?.trim());
    for(const id of ids.split(' ')){
      assert.ok(nodes.has(id)&&!seen.has(id),id);
      seen.add(id);
    }
  }
  assert.ok(seen.size>=74);
});
