// 第二轮离线对照。目标顺序与实际需接触的卡片序列分开统计。
import {pathToFileURL} from 'node:url';
import {curriculumInputs, loadImportance, taskEvidence} from './audit-curriculum.mjs';
import {foundation, signals} from './compare-importance.mjs';

const round=n=>Number(n.toFixed(6));
const valid=q=>Number.isInteger(q.year) && q.year>=1000 && q.year<=9999 && q.school?.trim();
const variants=['base','tie','limited15','robust5','robust10','robust15','guardLimited15','guard10','guard15','guardTie','guardStrong'];
const mean=xs=>xs.length ? round(xs.reduce((a,b)=>a+b,0)/xs.length) : null;

// 各来源独立计量。有效标签数是标签份额平方和的倒数。
// 因子只用于敏感性分析，不代表试卷质量或实际命中概率。
export function reliability(incoming, size, before=Infinity) {
  const sources=new Map();
  for (const {source,id,question:q,count} of incoming) {
    if (!valid(q) || q.year>=before) continue;
    if (!sources.has(source)) sources.set(source,{questions:new Set(),cards:new Map()});
    const {questions,cards}=sources.get(source);
    questions.add(q);
    if (!cards.has(id)) cards.set(id,{mass:0,years:new Set()});
    const x=cards.get(id);
    x.mass+=1/count;
    x.years.add(q.year);
  }
  const values=new Map(), evidence=[];
  for (const [source,{questions,cards}] of sources) {
    const {years,papers}=taskEvidence(questions);
    const masses=[...cards.values()].map(x=>x.mass);
    const total=masses.reduce((a,b)=>a+b,0);
    const effective=total**2/masses.reduce((a,b)=>a+b*b,0);
    const depth=Math.min(1,(years-1)/2,(papers-1)/4);
    const breadth=Math.min(1,Math.sqrt(effective/(.25*size)));
    const factor=depth*breadth*Math.min(1,Math.sqrt(questions.size/40));
    evidence.push({source,questions:questions.size,papers,years,tagged:cards.size,
      effective:round(effective),factor:round(factor)});
    const norm=Math.log1p(Math.max(1,...masses));
    for (const [id,x] of cards) {
      const bonus=factor*Math.log1p(x.mass)/norm*Math.min(1,x.years.size/3);
      // 同一知识跨库重复出现时只取较强来源。
      values.set(id,Math.max(values.get(id)||0,bonus));
    }
  }
  return {values,evidence};
}

// 预先按依赖顺序展开，每个前置只收一次。遇到环直接终止试算。
export function paths(rows) {
  const cache=new Map(), active=new Set();
  function expand(x) {
    if (active.has(x)) throw new Error('前置环 '+x.id);
    if (cache.has(x)) return cache.get(x);
    active.add(x);
    const path=new Set();
    for (const p of x.parents) for (const id of expand(p)) path.add(id);
    path.add(x.id);
    active.delete(x);
    cache.set(x,path);
    return path;
  }
  for (const x of rows) expand(x);
  return cache;
}

export function sequence(order,cache) {
  const seen=new Set(), costs=[];
  for (const x of order) {
    for (const id of cache.get(x)) seen.add(id);
    costs.push(seen.size);
  }
  return {cards:[...seen],costs};
}

// 相邻换位只改变一个目标前缀的闭包。受保护方案逐次拒绝超出原前缀预算的换位。
export function reorder(base,cache,values,variant) {
  if (variant==='base') return base;
  const budget=sequence(base,cache).costs;
  const cap=Number(variant.match(/\d+$/)?.[0]||0)/100;
  const score=new Map(base.map((x,i)=>[x,['tie','guardTie','guardStrong'].includes(variant) ? values.get(x.id)||0 :
    -i+cap*x.width*(values.get(x.id)||0)]));
  const out=[...base];
  for (let i=1;i<out.length;i++) {
    const x=out[i];
    for (let j=i;j>0;j--) {
      const prev=out[j-1];
      if (prev.band!==x.band || score.get(prev)>=score.get(x)) break;
      if (variant.startsWith('guard')) {
        const subset=out.slice(0,j-1);
        subset.push(x);
        if (sequence(subset,cache).cards.length>budget[j-1]) break;
      }
      out[j]=prev;
      out[j-1]=x;
    }
  }
  return out;
}

function targets(sid,input,current) {
  const rows=foundation(sid,input,current);
  rows.sort((a,b)=>b.base-a.base || (b.structure||0)-(a.structure||0));
  // 统计学采用教材试点的四、五星。其他有题库科仅模拟同规模的两档，避免现网星级泄漏题频。
  const top=rows.filter((x,i)=>sid==='stats' ? x.base>=.75 : i<Math.ceil(rows.length*.3));
  const widths=new Map();
  for (const [i,x] of top.entries()) {
    x.band=sid==='stats' ? 1+4*x.base : i<Math.ceil(rows.length*.1) ? 5 : 4;
    widths.set(x.band,(widths.get(x.band)||0)+1);
  }
  for (const x of top) x.width=widths.get(x.band);
  return top;
}

function evaluate(base,cache,refs,size,year,held) {
  const first=signals(refs,true,year);
  const robust=reliability(refs,size,year);
  const ref=sequence(base,cache);
  const results={};
  for (const variant of variants) {
    const values=['tie','limited15','guardLimited15','guardTie'].includes(variant) ? first.values : robust.values;
    const order=reorder(base,cache,values,variant);
    const {cards,costs}=sequence(order,cache);
    const delta=costs.map((v,i)=>v-ref.costs[i]);
    const shifts=order.map((x,i)=>Math.abs(i-base.indexOf(x)));
    // 每个实际学习预算 1..N 等权。第 r 张卡从预算 r 开始计入覆盖。
    const positions=new Map(cards.map((id,i)=>[id,i]));
    let area=0;
    for (const tags of held.values()) for (const id of tags) {
      area+=(1-(positions.get(id)??cards.length)/cards.length)/tags.length;
    }
    const checkpoints=[.25,.5,1].map(part=>{
      const n=Math.ceil(part*base.length), budget=ref.costs[n-1];
      const seen=new Set(cards.slice(0,budget));
      let sum=0;
      for (const tags of held.values()) sum+=tags.filter(id=>seen.has(id)).length/tags.length;
      return {n,budget,extra:delta[n-1],coverage:held.size ? round(sum/held.size) : null};
    });
    results[variant]={area:held.size ? round(area/held.size) : null,checkpoints,meanShift:mean(shifts),maxShift:Math.max(...shifts),
      meanExtra:mean(delta),peakExtra:Math.max(...delta),overruns:delta.filter(x=>x>0).length};
    if (year===Infinity) {
      const i=delta.indexOf(Math.max(...delta));
      Object.assign(results[variant],{order:order.map(x=>x.id),costs,
        peak:delta[i]>0 ? {targets:i+1,base:ref.costs[i],actual:costs[i]} : null});
    }
  }
  return {year:year===Infinity?null:year,questions:held.size,evidence:robust.evidence,results};
}

export function study() {
  const current=loadImportance().subjects, subjects=[];
  for (const [sid,input] of curriculumInputs()) {
    const refs=input.incoming.filter(x=>valid(x.question));
    if (!refs.length) { subjects.push({sid,status:'无题库，冻结'}); continue; }
    const base=targets(sid,input,current[sid].cards), cache=paths(base);
    const full=evaluate(base,cache,refs,input.ids.size,Infinity,new Map());
    const years=[...new Set(refs.map(x=>x.question.year))].sort((a,b)=>a-b);
    const folds=[];
    for (const year of years.slice(2).slice(-3)) {
      const held=new Map();
      for (const {question:q,id} of refs) if (q.year===year) {
        if (!held.has(q)) held.set(q,[]);
        held.get(q).push(id);
      }
      const fold=evaluate(base,cache,refs,input.ids.size,year,held);
      if (fold.evidence.some(e=>e.factor>0)) folds.push(fold);
    }
    // 去掉挂接题数最多的一年，检查一次来源缺失会让同档排序移动多远。
    const yearly=new Map();
    for (const {question:q} of refs) {
      if (!yearly.has(q.year)) yearly.set(q.year,new Set());
      yearly.get(q.year).add(q);
    }
    const omitted=years.slice().sort((a,b)=>yearly.get(b).size-yearly.get(a).size)[0];
    const stress=evaluate(base,cache,refs.filter(x=>x.question.year!==omitted),input.ids.size,Infinity,new Map());
    const summary={};
    for (const v of variants) {
      const questions=folds.reduce((n,f)=>n+f.questions,0);
      const coverage=[0,1,2].map(i=>questions ? round(folds.reduce((s,f)=>
        s+f.questions*f.results[v].checkpoints[i].coverage,0)/questions) : null);
      const area=questions ? round(folds.reduce((s,f)=>s+f.questions*f.results[v].area,0)/questions) : null;
      const order=full.results[v].order;
      const changes=stress.results[v].order.map((id,i)=>Math.abs(order.indexOf(id)-i));
      const sensitivity={omitted,questions:yearly.get(omitted).size,meanShift:mean(changes),maxShift:Math.max(...changes)};
      summary[v]={sensitivity,questions,area,yearArea:mean(folds.map(f=>f.results[v].area)),coverage,yearMeans:[0,1,2].map(i=>mean(folds.map(f=>f.results[v].checkpoints[i].coverage)))};
    }
    subjects.push({sid,firstBand:base.filter(x=>x.band===5).length,status:folds.length?'有留出':'样本不足',full,folds,summary});
  }
  return {variants,subjects};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const result=study();
  if (process.argv.includes('--json')) console.log(JSON.stringify(result,null,2));
  else {
    console.log('各学习预算等权的留出标签覆盖率（%）。无题库或无留出年份的科目略去。');
    console.table(result.subjects.filter(x=>x.folds?.length).map(({sid,summary})=>({
      sid,questions:summary.base.questions,...Object.fromEntries(variants.map(v=>[v,(100*summary[v].area).toFixed(2)]))
    })));
  }
}
