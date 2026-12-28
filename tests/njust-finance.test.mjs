import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read=(area,sid)=>JSON.parse(readFileSync(new URL('../content/'+area+'/'+sid+'.json',import.meta.url),'utf8'));
// 每题必须能从挂接的知识卡找到这些解题依据。字面检查只防止改写时丢失关键步骤。
const cases=[
  ['mon','mo-2018-2470','bn03:风险加权资产:合格监管资本 monv703:准备金'],
  ['inv','iv-2018-2471','mk08:双边报价:库存:逆向选择'],
  ['inv','iv-2018-2472','dr03:看涨:看跌:权利金:义务'],
  ['macro','macro-2018-2473','macro18:预期:自然水平:通胀加速'],
  ['corp','cf-2018-2474','tv01:时间价值:风险 tv05:换算到期初'],
  ['corp','cf-2018-2475','op05:在位资产:增量净现值'],
  ['corp','cf-2018-2476','ma03:薪酬:风险约束'],
  ['inv','iv-2018-2477','ivbase4:Y=-X pt02:倒数配权'],
  ['corp','cf-2018-2478','tv06:会计收益率:内部收益率 tv08:获利指数'],
  ['inv','iv-2018-2479','mk04:信托关系:契约型'],
  ['inv','iv-2018-2480','mk07:排队 ivx001:最高价:最低价'],
  ['corp','cf-2018-2481','cs02:永续:节税:TD cfx018:应税利润'],
  ['inv','iv-2018-2482','ivx011:特有:市场'],
  ['inv','iv-2018-2483','fi06:看涨权:转股 dr03:支付'],
  ['corp','cf-2018-2484','div04:留存收益:总资产'],
  ['mon','mo-2018-2485','cb01:中国人民银行 cb06:有偿付能力'],
  ['mon','mo-2018-2486','ba02:1/r:准备金 modeposit:派生'],
  ['mon','mo-2018-2487','cb02:再贴现率:借款需求:卖出'],
  ['inv','iv-2018-2488','em01:弱式:半强式:强式 invv704:基准'],
  ['inv','iv-2018-2489','ivx011:协方差:风险溢价:必要收益率 ivbase1:持有期'],
  ['corp','cf-2018-2490','sec04:终值:单位股利现值:稳定增长 tv02:复利现值'],
  ['corp','cf-2018-2491','cb04:会计平衡:税盾 corpb7x01:向上取整 cb03:OCF cfx046:标准差:二分 tv03:普通年金'],
  ['mon','mo-2016-2492','mo01:价值尺度:计价'],
  ['mon','mo-2016-2493','ra06:实际净回报:求导'],
  ['inv','iv-2016-2494','ivbase1:持有期:复权'],
  ['inv','iv-2016-2495','dr03:互换:义务:期货'],
  ['inv','iv-2016-2496','fi01:上斜:期限溢价'],
  ['inv','iv-2016-2497','ivx011:特有:分散'],
  ['inv','iv-2016-2498','mk04:开放式:封闭式:申赎'],
  ['corp','cf-2016-2499','tv06:回收期:折现'],
  ['mon','mo-2016-2500','ba02:派生存款:1/r'],
  ['mon','mo-2016-2501','cb02:卖出:准备金'],
  ['mon','mo-2016-2502','ba03:公众持现 modeposit:现金'],
  ['corp','cf-2016-2503','corpb7x01:斜率:净现值'],
  ['corp','cf-2016-2504','ma03:签约前:签约后:道德风险'],
  ['inv','iv-2016-2505','dr03:到期:美式:欧式'],
  ['mon','mo-2016-2506','fx01:直接标价:间接标价:倒数'],
  ['mon','mo-2016-2507','ba01:安全性:流动性:盈利性'],
  ['mon','mo-2016-2508','mopillar:最低资本:监管审查:市场纪律'],
  ['inv','iv-2016-2509','em01:持续:成本 invv704:正常收益'],
  ['mon','mo-2016-2510','moyield:单贴现率:简单年化:有效年化'],
  ['mon','mo-2016-2511','moyield:剩余期限:面值:简单年化'],
  ['mon','mo-2016-2512','bn01:限额:本金:利息:差别费率:利率'],
  ['fsa','fs-2016-2513','ra01:流动比率:速动比率 ra02:负债权益比:权益乘数 ra03:流动资产周转率:赊销 ra04:营业利润:净利润:平均净资产'],
];
const questions=new Map();
const cards=new Map();
for(const sid of new Set(cases.map(([s])=>s))){
  for(const q of read('banks',sid).questions) questions.set(q.id,q);
  cards.set(sid,new Map(read('subjects',sid).DATA.filter(c=>!c.archived).map(c=>[c.id,c.back])));
}

test('南理工 431 原卷定位与逐题解题依据',()=>{
  const seen=new Set();
  for(const [sid,id,needs] of cases){
    const q=questions.get(id);
    assert.equal(new URL(q.src.file).hostname,'gs.njust.edu.cn');
    assert.ok(q.src.file.endsWith(({2016:'f2838e86-18d5-4f9e-8ed2-8e88fb4c0193.pdf',2018:'908d21dd-bb64-4573-8b38-9ffffb2a137a.pdf'})[q.year]));
    assert.equal(q.no,q.src.no);
    const key=q.year+'/'+q.no;
    assert.ok(!seen.has(key),key);
    seen.add(key);
    for(const step of needs.split(' ')){
      const [k,...terms]=step.split(':');
      assert.ok(q.tags.includes(k),id+' 缺 '+k);
      for(const term of terms) assert.ok(cards.get(sid).get(k)?.includes(term),id+' → '+k+' 需复核 '+term);
    }
  }
});

function expectValues(id, ...values){
  const ans=questions.get(id).answer;
  for(const v of values) assert.ok(ans.includes(v),id+' 复算应含 '+v);
}

test('折现基准、跨阶段股利与组合收益分开核算',()=>{
  const beta=[.8,1.2,1.6].reduce((s,b,i)=>s+b*[1,2,2][i]/5,0);
  expectValues('iv-2018-2489',beta.toFixed(2),(beta*6).toFixed(2),(6+beta*6).toFixed(2),(2.6/20*100).toFixed(0)+'%');
  let dividend=1,pv=0;
  for(let t=1;t<=5;t++){
    dividend*=[1,1.3,1.3,1.18,1.08][t-1];
    pv+=dividend/1.12**t;
  }
  // 独立地在第五年末计算终值，验证原解的第四年末折现时点。
  pv+=dividend*1.08/(.12-.08)/1.12**5;
  expectValues('cf-2018-2490',(75/pv).toFixed(4));
});

test('会计保本、净现值保本、两种情景的 IRR 与净现值',()=>{
  const value=(cash,r)=>Array.from({length:10},(_,t)=>cash/(1+r)**(t+1)).reduce((s,v)=>s+v,-100000);
  const cash=(q,m,f)=>(q*m-f-10000)*.5+10000;
  const base=cash(50000,1,20000),best=cash(70000,.9,23000);
  const v=q=>value(cash(q,1,20000),.1);
  const threshold=-v(0)/(v(1)-v(0));
  assert.ok(v(42549)<0 && v(42550)>0);
  const irr=c=>{
    let lo=0,hi=1;
    for(let n=0;n<60;n++){
      const mid=(hi+lo)/2;
      if(value(c,mid)>0) lo=mid;
      else hi=mid;
    }
    return 100*lo;
  };
  const a=irr(base),b=irr(best),x=value(base,.1),y=value(best,.1);
  expectValues('cf-2018-2491',String(20000+10000),threshold.toFixed(2),String(Math.ceil(threshold)),
    ...[a,b,(a+b)/2,(b-a)/2].map(z=>z.toFixed(4)),...[x,y,(x+y)/2,(y-x)/2].map(z=>z.toFixed(2)));
});

test('贴现报价口径、剩余期限与报表缺失条件',()=>{
  expectValues('mo-2016-2510',(30/1470*400).toFixed(4),((1500/1470)**4*100-100).toFixed(4));
  expectValues('mo-2016-2511',((5/95/8-3/97/9)*1200).toFixed(4));
  expectValues('fs-2016-2513',...[515/230,325/230,1375/740,4000/325,4000/995,4000/2655].map(v=>v.toFixed(3)),
    ...[635/740,635/1375,95/1280].map(v=>(v*100).toFixed(2)),'无法唯一确定');
});
