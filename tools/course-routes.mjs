// 只构建学科内的首次接触顺序。题库、评分和用户状态均不进入路线数据。
import {simulate} from './stats-route.mjs';
import {foundation} from './compare-importance.mjs';
import {reliability, paths, reorder, sequence} from './importance-sensitivity.mjs';
import {typeWeight} from './card-type.mjs';

const staged = new Set(['corp','inv','mon','macro','metrics','econ','acct','fsa']);

export function buildRoute(sid,input) {
  // 其他课程直接使用教材目录和原卡顺序，无需再存一份卡号。
  if (sid!=='stats' && sid!=='math3' && !staged.has(sid)) return null;
  const {raw,ids,incoming}=input;
  const cards=raw.DATA.filter(c=>ids.has(c.id));
  const meta=new Map(cards.map(c=>[c.id,c]));
  const types=Object.fromEntries(cards.map(c=>[c.id,{x:{type:typeWeight(raw,c)}}]));
  // 基础性独立于真题。即使题库清空也保留同一通用顺序。
  const nodes=foundation(sid,input,types,true);
  const cache=paths(nodes);
  const ranked=nodes.slice().sort((a,b)=>b.base-a.base || b.structure-a.structure);
  const widths=new Map();
  for (const [i,x] of ranked.entries()) {
    x.band=sid==='stats' ? 1+4*x.base : i<Math.ceil(nodes.length*.1) ? 5 : i<Math.ceil(nodes.length*.3) ? 4 : 0;
    widths.set(x.band,(widths.get(x.band)||0)+1);
    x.cat=meta.get(x.id).cat;
  }
  const chapters=new Map(raw.ORDER.map((cat,i)=>[cat,i]));
  const chapter=x=>chapters.get(x.cat)??raw.ORDER.length;
  let targets;
  if (sid==='stats') {
    const by=new Map(nodes.map(x=>[x.id,x]));
    targets=simulate().rows.map(r=>{
      const x=by.get(r.id);
      x.section=[r.phase,r.topic,r.kind==='穿插'?r.id:''].join('/');
      return x;
    });
  } else if (staged.has(sid)) {
    // 主干按章，章内先安排基础性高的目标。展开时前置只借用一次，再回到原目标。
    targets=ranked.filter(x=>x.band).sort((a,b)=>chapter(a)-chapter(b))
      .concat(nodes.filter(x=>!x.band).sort((a,b)=>chapter(a)-chapter(b)));
  } else {
    targets=nodes.slice().sort((a,b)=>chapter(a)-chapter(b));
  }
  // 限于连续同章同档的主干，统计学另保留专题边界及穿插位。
  for (const x of targets) {
    x.width=x.band>=4 ? widths.get(x.band) : 0;
    x.band=[x.cat,x.section,x.band].join('|');
  }
  const base=sequence(targets,cache).cards;
  const {values}=reliability(incoming,ids.size);
  const exam=sequence(reorder(targets,cache,values,'guard10'),cache).cards;
  if (base.length!==ids.size || exam.length!==ids.size) throw new Error('路线不完整 '+sid);
  return {base,...(exam.some((id,i)=>id!==base[i]) ? {exam} : {})};
}
