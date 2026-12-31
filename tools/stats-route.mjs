// 离线模拟统计学首次评分顺序。node tools/stats-route.mjs [--exam] [--json | --csv]
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {statsGraph} from './audit-task-value.mjs';
import {joint} from './stats-joint.mjs';

const {ORDER, CATS, REL} = JSON.parse(readFileSync(new URL('../content/subjects/stats.json', import.meta.url)));

export function simulate(mode = 'base') {
  if (!['base','exam'].includes(mode)) throw new Error('未知试算模式');
  const {index} = statsGraph();
  const cards = joint().rows.map((x, order) => ({
    id:x.id, title:x.title, topic:x.topic, cat:index.get(x.id).cat, order,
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
    return x.topic === last.topic ? '同主题' : '';
  }
  const priority = ['辨析','应用','直接后继','同主题'];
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
    if (++count % 4) return;
    if (x.cat !== chapter) { row.slot = '跨章待返回'; return; }
    const candidates = cards.filter(y => !y.main && y.cat === chapter && pending(y) && ready(y) && reason(y,x));
    candidates.sort((a,b) => priority.indexOf(reason(a,x)) - priority.indexOf(reason(b,x))
      || b.stars-a.stars || a.order-b.order);
    const extra = candidates[0];
    if (!extra) { row.slot = '无合适拓展'; return; }
    row.slot = '穿插';
    emit(extra,1,chapter,'穿插',x.title,reason(extra,x));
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
      // 优先可学、延续同主题和直接后继，再看核心路径、可打开的主干和星级。
      // 当前章没有就绪项时，选择一个目标，只补它缺少的前置。
      const candidates = pool.filter(pending).map(x => ({
        x, ready:ready(x), same:last && x.topic === last.topic,
        next:last && x.parents.includes(last.id), opens:phase === 1 ? opens(x) : 0
      }));
      candidates.sort((a,b) => b.ready-a.ready || Number(!!b.same)-Number(!!a.same)
        || Number(!!b.next)-Number(!!a.next) || core.has(b.x.id)-core.has(a.x.id)
        || b.opens-a.opens || b.x.stars-a.x.stars || a.x.order-b.x.order);
      const {x,same,next,ready:ok} = candidates[0];
      visit(x,phase,chapter,x,!ok ? '补齐后返回' : same ? '同主题' : next ? '直接后继' : last ? '章内选取' : '章节起点');
      last = x;
    }
  }
  if (rows.length !== cards.length) throw new Error('未覆盖全部课程');
  const select = check => rows.filter(check).length;
  const summary = {mode, total:rows.length, main:count, inserted:select(r=>r.kind==='穿插'),
    phaseTwo:select(r=>r.phase===2), borrowed:select(r=>r.actual!==r.chapter),
    slots:Object.fromEntries(['穿插','跨章待返回','无合适拓展'].map(k=>[k,select(r=>r.slot===k)]))};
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
