// 离线模拟统计学首次评分顺序。node tools/stats-route.mjs [--exam] [--json | --csv]
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {statsGraph} from './audit-task-value.mjs';
import {joint} from './stats-joint.mjs';

const {ORDER, CATS, REL} = JSON.parse(readFileSync(new URL('../content/subjects/stats.json', import.meta.url)));

// 教材节号沿用 mapCard 的主主题。顺序只约束同样可学的候选，不制造前置。
// 同一主题可在不同章承担不同作用。未配置的主题排在该章末尾。
export const topicOrder = {
  describe: ['5.1','描述·位置','描述·离散','2.7','5.2','8.1'],
  prob_basic: ['1.1','1.2','1.3','1.4','1.5','专题三','专题六','+随机过程'],
  dist: ['2.1','2.4','2.5','2.6','2.7','+随机过程'],
  multidim: ['3.1','3.2','3.3','3.4','3.5','专题十','+随机过程'],
  numchar: ['2.2','2.3','2.7','3.4','3.5','4.2','专题四','+模拟估计'],
  limit: ['4.1','2.3','4.3','4.4'],
  sampling: ['5.1','5.2','5.3','2.7','5.4'],
  estimation: ['5.4','6.1','6.2','6.3','5.5','6.4','专题九','6.5','6.6','7.2'],
  testing: ['7.1','7.2','7.3','7.4','7.5','7.6','专题十二'],
  regress: ['8.1','8.2','8.3','8.4','8.5','计量·多元回归','专题十四','计量·误差',
    '计量·内生性','计量·离散选择','计量·时间序列','计量·面板']
};

function position(cat, topic) {
  const rank = topicOrder[cat]?.indexOf(topic) ?? -1;
  return rank < 0 ? Number.MAX_SAFE_INTEGER : rank;
}

export function simulate(mode = 'base') {
  if (!['base','exam'].includes(mode)) throw new Error('未知试算模式');
  const {index} = statsGraph();
  const cards = joint().rows.map((x, order) => ({
    id:x.id, title:x.title, topic:x.topic, cat:index.get(x.id).cat, order, role:x.role,
    rank:position(index.get(x.id).cat,x.topic),
    stars:x[mode], main:x[mode+'Path'] !== '未选', parents:[...index.get(x.id).parents]
  }));
  const by = new Map(cards.map(x => [x.id, x]));
  const core = new Set(cards.filter(x => x.stars === 5).map(x => x.id));
  for (const id of core) for (const p of by.get(id).parents) core.add(p);

  const done = new Map(), rows = [], active = new Set();
  const pending = x => !done.has(x.id);
  const ready = x => x.parents.every(id => done.has(id));
  const opens = x => [...index.get(x.id).children].map(id => by.get(id))
    .filter(y => y.main && pending(y) && y.parents.every(p => p === x.id || done.has(p))).length;
  const related = (x, y, tag) => REL[x.id]?.some(e => e.tag === tag && e.to === y.id);
  function reason(x, last) {
    if (!last) return '';
    if (related(x,last,'辨析') || related(last,x,'辨析')) return '辨析';
    if (related(x,last,'应用')) return '应用';
    if (x.parents.includes(last.id)) return '直接后继';
    return '';
  }
  const priority = ['辨析','应用','直接后继'];
  const block = [], deferred = new Set();
  let count = 0;
  function emit(x, phase, chapter, kind, target, why) {
    if (!ready(x) || !pending(x)) throw new Error('前置或重复异常 ' + x.title);
    done.set(x.id, rows.length + 1);
    const row = {
      n:rows.length+1, phase, chapter:CATS[chapter], actual:CATS[x.cat], id:x.id, title:x.title,
      topic:x.topic, stars:x.stars, kind, target, why, parents:x.parents.map(p => done.get(p)), slot:''
    };
    rows.push(row);
    return row;
  }

  // 每四次主干首评只在当下尝试一次。借课时先回到目标，绝不为穿插补前置。
  function insert(x, chapter, row) {
    block.push(x);
    if (++count % 4) return;
    const recent = block.splice(0).reverse().filter(y => y.cat === chapter);
    if (x.cat !== chapter) { row.slot = row.why === '跨章综合' ? '跨章综合' : '跨章待返回'; return; }
    const first = !rows.slice(0,-1).some(r => r.actual === row.actual && r.topic === x.topic);
    const candidates = [];
    const previous = rows.slice(0,-1).some(r => r.actual === row.actual && r.topic === topicOrder[chapter][x.rank-1]);
    // 同一节可能包含多种分布或模型。同题材不足以穿插，须能指出刚学过的关联。
    for (const y of cards) {
      if (y.main || y.cat !== chapter || !pending(y) || !ready(y)) continue;
      // 当前主题优先，允许回看已经学过的上一主题，不抢跑后续专题。
      const adjacent = y.topic !== x.topic;
      if (adjacent && (!previous || y.rank !== x.rank-1)) continue;
      for (const [distance,anchor] of recent.entries()) {
        if (anchor.topic !== x.topic && anchor.topic !== y.topic) continue;
        const why = reason(y,anchor);
        if (adjacent && why !== '应用' && why !== '辨析') continue;
        if (!why || (y.role === '辅助' && why !== '辨析')) continue;
        // 主题第一张允许直接解释、辨析，暂缓还要综合其他前置的题型。
        if (!adjacent && first && why !== '辨析' && y.parents.some(p => p !== x.id)) continue;
        candidates.push({extra:y, anchor, why, distance, adjacent});
      }
    }
    candidates.sort((a,b) => a.adjacent-b.adjacent || priority.indexOf(a.why) - priority.indexOf(b.why)
      || a.distance-b.distance || b.extra.stars-a.extra.stars || a.extra.order-b.extra.order);
    const {extra,anchor,why} = candidates[0] ?? {};
    if (!extra) { row.slot = '无合适拓展'; return; }
    row.slot = '穿插';
    emit(extra,1,chapter,'穿插',anchor.title,why);
  }

  function visit(x, phase, chapter, target, why) {
    if (!pending(x)) return;
    if (active.has(x.id)) throw new Error('前置成环 ' + x.title);
    active.add(x.id);
    for (const id of x.parents) visit(by.get(id),phase,chapter,target,'补前置');
    active.delete(x.id);
    if (x.main !== (phase === 1)) throw new Error('主干闭包异常 ' + x.title);
    const kind = !x.main ? '拓展' : core.has(x.id) ? '核心主干' : '常规主干';
    const row = emit(x,phase,chapter,kind,x.id === target.id ? '' : target.title,why);
    if (phase === 1) insert(x,chapter,row);
  }

  for (const phase of [1,2]) for (const chapter of ORDER) {
    const pool = cards.filter(x => x.cat === chapter && x.main === (phase === 1));
    let last;
    while (pool.some(pending)) {
      // 优先可学、续完当前主题，再按课程顺序选新主题，再看核心路径、可打开的主干和星级。
      // 当前章没有就绪项时，选择一个目标，只补它缺少的前置。
      const candidates = pool.filter(pending).map(x => ({
        x, ready:ready(x), same:last && x.topic === last.topic,
        next:last && x.parents.includes(last.id), opens:phase === 1 ? opens(x) : 0
      }));
      candidates.sort((a,b) => b.ready-a.ready || Number(!!b.same)-Number(!!a.same)
        || a.x.rank-b.x.rank
        || Number(!!b.next)-Number(!!a.next) || core.has(b.x.id)-core.has(a.x.id)
        || b.opens-a.opens || b.x.stars-a.x.stars || a.x.order-b.x.order);
      const {x,same,next,ready:ok} = candidates[0];
      // 只延后不阻塞本章的跨章综合卡。核心路径仍按需补前置。
      if (!ok && !core.has(x.id) && new Set(x.parents.map(p=>by.get(p).cat)).size > 1
          && x.parents.every(p=>done.has(p) || ORDER.indexOf(by.get(p).cat)>ORDER.indexOf(chapter))
          && !pool.some(y=>pending(y) && y.parents.includes(x.id))) {
        deferred.add(x);
        pool.splice(pool.indexOf(x),1);
        continue;
      }
      visit(x,phase,chapter,x,!ok ? '补齐后返回' : same ? '同主题' : next ? '直接后继' : last ? '课程主题' : '章节起点');
      last = x;
      for (const y of deferred) {
        if (!pending(y)) deferred.delete(y);
        else if (ready(y)) {
          deferred.delete(y);
          visit(y,phase,chapter,y,'跨章综合');
        }
      }
    }
    if (chapter === ORDER.at(-1) && [...deferred].some(pending)) throw new Error('有跨章综合卡未接回');
  }
  if (rows.length !== cards.length) throw new Error('未覆盖全部课程');
  const select = check => rows.filter(check).length;
  const summary = {mode, total:rows.length, main:count, inserted:select(r=>r.kind==='穿插'),
    phaseTwo:select(r=>r.phase===2), borrowed:select(r=>r.actual!==r.chapter && r.why==='补前置'), bridges:select(r=>r.why==='跨章综合'),
    slots:Object.fromEntries(['穿插','跨章待返回','跨章综合','无合适拓展'].map(k=>[k,select(r=>r.slot===k)]))};
  return {summary, rows};
}

export function csv(rows) {
  const header = ['顺序','阶段','当前章节','卡片章节','卡号','标题','教材主题','星级','路径','补前置目标或穿插依据','入选原因','前置序号','穿插机会'];
  return '\uFEFF'+[header,...rows.map(r=>Object.values(r))].map(line =>
    line.map(v => '"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = simulate(process.argv.includes('--exam') ? 'exam' : 'base');
  if (process.argv.includes('--csv')) process.stdout.write(csv(result.rows));
  else console.log(JSON.stringify(process.argv.includes('--json') ? result : result.summary,null,2));
}
