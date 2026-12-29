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
