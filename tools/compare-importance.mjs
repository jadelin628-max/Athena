// 离线敏感性分析。只读内容和已生成的重要度，不导入构建入口或学习运行时。
import {pathToFileURL} from 'node:url';
import {curriculumInputs, loadImportance, taskEvidence} from './audit-curriculum.mjs';
import {joint} from './stats-joint.mjs';

const caps = [0, .05, .10, .15, .20];
const round = x => Math.round(x * 10000) / 10000;
const valid = q => q.school?.trim() && Number.isInteger(q.year) && q.year >= 1000 && q.year <= 9999;

// 题目先在有效卡间分摊。每个来源独立按卷数、年份衰减，单卷不增强。
// 先归一化原始频次，再乘可靠度，避免归一化抵消弱证据折扣。
export function signals(incoming, split, before = Infinity) {
  const sources = new Map();
  for (const {source, question:q, id, count} of incoming) {
    if (!valid(q) || q.year >= before) continue;
    if (!sources.has(source)) sources.set(source, {questions:new Set(), freq:new Map()});
    const {questions, freq} = sources.get(source);
    questions.add(q);
    freq.set(id, (freq.get(id) || 0) + (split ? 1/count : 1));
  }
  const raw = new Map(), weighted = new Map(), evidence = [];
  for (const [source,{questions,freq}] of sources) {
    const {papers, years} = taskEvidence(questions);
    const factor = Math.min(1, (papers-1)/4, (years-1)/2);
    evidence.push({source,papers,years,factor});
    for (const [id,n] of freq) {
      raw.set(id, (raw.get(id) || 0) + n);
      weighted.set(id, (weighted.get(id) || 0) + n*factor);
    }
  }
  const max = Math.log1p(Math.max(1,...raw.values()));
  const values = new Map();
  for (const [id,n] of raw) values.set(id, Math.log1p(n)/max * weighted.get(id)/n);
  return {values,evidence};
}

// 未做教材映射的科目只试算结构代理。三层后继、直接后继、非重复应用、卡型，
// 均不取现网题频、题库章节权重或现网排名。无题库科目冻结原有排序。
export function foundation(sid, input, current, structural=false) {
  const {ids,raw,incoming} = input;
  const nodes = new Map([...ids].map(id=>[id,{id,parents:new Set(),children:new Set(),uses:new Set()}]));
  for (const x of nodes.values()) for (const e of raw.REL?.[x.id] || []) {
    const y = nodes.get(e.to);
    if (!y || y===x) continue;
    if (e.tag==='前置') { x.parents.add(y); y.children.add(x); }
    if (e.tag==='应用') y.uses.add(x);
  }
  const rows = [...nodes.values()];
  if (!incoming.length && !structural) {
    for (const x of rows) x.base = 1-(current[x.id].r-1)/rows.length;
    return rows;
  }
  const pilot = sid==='stats' ? new Map(joint({banks:[]}).rows.map(x=>[x.id,x.base])) : null;
  for (const x of rows) {
    const seen = new Set([x]);
    let layer = [x];
    for (let i=0;i<3;i++) {
      const next = [];
      for (const y of layer) for (const child of y.children) {
        if (!seen.has(child)) { seen.add(child); next.push(child); }
      }
      layer = next;
    }
    x.reach=seen.size-1;
    x.direct=x.children.size;
    x.transfer=[...x.uses].filter(y=>!x.children.has(y)).length;
  }
  const scale = key => {
    const max = Math.log1p(Math.max(1,...rows.map(x=>x[key])));
    return x=>Math.log1p(x[key])/max;
  };
  const reach=scale('reach'), direct=scale('direct'), transfer=scale('transfer');
  for (const x of rows) {
    x.structure=.45*reach(x)+.25*direct(x)+.15*transfer(x)+.15*current[x.id].x.type;
    x.base=pilot ? (pilot.get(x.id)-1)/4 : x.structure;
  }
  return rows;
}

function rank(rows, values, cap) {
  const score=x=>(1-cap)*x.base+cap*(values.get(x.id)||0);
  return [...rows].sort((a,b)=>score(b)-score(a) || b.base-a.base || (b.structure||0)-(a.structure||0));
}

function closure(top) {
  const path = new Set(top);
  for (const x of path) for (const p of x.parents) path.add(p);
  return path.size;
}

// 每个留出题目在目标科内总计一票，记录选中卡覆盖的标签份额。
function backtest(rows, incoming, count, split) {
  const years=[...new Set(incoming.filter(r=>valid(r.question)).map(r=>r.question.year))].sort((a,b)=>a-b);
  const folds=[];
  for (const year of years.slice(2).slice(-3)) {
    const train=signals(incoming,split,year);
    if (!train.evidence.some(x=>x.factor>0)) continue;
    const held=new Map();
    for (const {question:q,id} of incoming) if (valid(q) && q.year===year) {
      if (!held.has(q)) held.set(q,[]);
      held.get(q).push(id);
    }
    const sums=caps.map(cap=>{
      const ids=new Set(rank(rows,train.values,cap).slice(0,count).map(x=>x.id));
      let sum=0;
      for (const tags of held.values()) sum+=tags.filter(id=>ids.has(id)).length/tags.length;
      return sum;
    });
    folds.push({year,questions:held.size,sums,coverage:sums.map(x=>round(x/held.size))});
  }
  return folds;
}

export function compare() {
  const current=loadImportance().subjects;
  const subjects=[];
  for (const [sid,input] of curriculumInputs()) {
    const rows=foundation(sid,input,current[sid].cards);
    const count=sid==='stats' ? rows.filter(x=>x.base>=.75).length : Math.ceil(rows.length*.3);
    const baseline=rank(rows,new Map(),0);
    const positions=new Map(baseline.map((x,i)=>[x,i]));
    const pilot=sid==='stats';
    const source=!input.incoming.length ? '冻结' : pilot ? '统计试点' : '结构代理';
    const modes=[];
    for (const split of [false,true]) {
      const {values,evidence}=signals(input.incoming,split);
      const folds=backtest(rows,input.incoming,count,split);
      const scenarios=caps.map((cap,k)=>{
        const sorted=rank(rows,values,cap), top=sorted.slice(0,count);
        const added=top.filter(x=>positions.get(x)>=count).map(x=>x.id);
        const removed=baseline.slice(0,count).filter(x=>!top.includes(x)).map(x=>x.id);
        const shift=sorted.reduce((n,x,i)=>n+Math.abs(i-positions.get(x)),0);
        const coverage=folds.length ? round(folds.reduce((s,f)=>s+f.coverage[k],0)/folds.length) : null;
        const questions=folds.reduce((n,f)=>n+f.questions,0);
        const perQuestion=questions ? round(folds.reduce((n,f)=>n+f.sums[k],0)/questions) : null;
        return {cap,added,removed,withParents:closure(top),meanShift:round(shift/rows.length),coverage,perQuestion};
      });
      modes.push({split,evidence,folds,scenarios});
    }
    subjects.push({sid,source,size:rows.length,count,modes});
  }
  return {caps,subjects};
}

export function overview({subjects}) {
  return subjects.flatMap(({sid,source,count,modes})=>modes.map(m=>({
    sid,source,count,method:m.split?'分摊':'全额',years:m.folds.length,
    changes:m.scenarios.map(x=>x.added.length).join('/'),
    closure:m.scenarios.map(x=>x.withParents).join('/'),
    questions:m.folds.reduce((n,f)=>n+f.questions,0),
    perQuestion:m.folds.length ? m.scenarios.map(x=>(100*x.perQuestion).toFixed(2)).join('/') : '样本不足',
    coverage:m.folds.length ? m.scenarios.map(x=>(100*x.coverage).toFixed(2)).join('/') : '样本不足'
  })));
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const result=compare();
  if (process.argv.includes('--json')) console.log(JSON.stringify(result,null,2));
  else {
    console.log('按上限 0/5/10/15/20% 列出换入张数、含前置张数、按题及按年平均的留出标签覆盖率（%）');
    console.table(overview(result).filter(x=>x.source!=='冻结'));
  }
}
