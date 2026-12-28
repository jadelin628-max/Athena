#!/usr/bin/env node
/*
 * tools/audit-network.mjs —— 知识网络覆盖审查
 *
 * 用途：从「前置」关系出发，区分必要依赖与普通关联，
 *       并定位断点（孤立卡、断裂章、无主干章）。
 *
 * 用法：
 *   node tools/audit-network.mjs --all --json
 *   node tools/audit-network.mjs macro --layers [--json]（审查内容源，前置须全部满足）
 *   node tools/audit-network.mjs math3
 *   node tools/audit-network.mjs math3 --json
 *   node tools/audit-network.mjs stats --samples 8
 *
 * 口径：
 *   · 只统计活动卡；--layers 保留失效前置和环作为阻塞项，其他视图忽略失效边。
 *   · 前置边方向为「依赖方 → 前置」，因此「根 = 没有前置的卡」，
 *     从根向下推导要走反向边（前置 → 依赖它的卡）。
 *   · 不修改任何数据，只输出报告；找不到学科或 --layers 发现阻塞时返回 1。
 */
import fs from 'node:fs';
import { isPrereqTag, isDiscrimTag } from '../src/relations.mjs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const sid = args.find((a) => !a.startsWith('--')) || 'math3';
const asJson = args.includes('--json');
const sampleArg = args.indexOf('--samples');
const SAMPLES = sampleArg >= 0 ? Math.max(1, parseInt(args[sampleArg + 1], 10) || 5) : 5;

function loadSubject(id) {
  const file = path.join(ROOT, 'data', id + '.js');
  if (!fs.existsSync(file)) return null;
  const sb = { window: { SUBJECTS: {} }, String, Math, console, JSON, Number, Date };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(file, 'utf8'), sb, { filename: id + '.js' });
  return sb.window.SUBJECTS[id] || null;
}

// 全科审查只提供复核线索。高度连接或章外依赖本身不构成错误。
function reviewSubject(id) {
  const subject = loadSubject(id);
  const active = subject.DATA.filter(c => !c.archived);
  const neighbors = new Map(active.map(c => [c.id, new Set()]));
  const prereqs = new Map(active.map(c => [c.id, []]));
  const peers = new Set();
  for (const [from, edges] of Object.entries(subject.REL || {})) {
    if (!neighbors.has(from)) continue;
    for (const {to, tag} of edges) {
      if (!neighbors.has(to) || from === to) continue;
      neighbors.get(from).add(to);
      neighbors.get(to).add(from);
      if (isPrereqTag(tag)) prereqs.get(from).push(to);
      if (isDiscrimTag(tag)) peers.add(from);
    }
  }
  const order = subject.ORDER?.length ? subject.ORDER : Object.keys(subject.CATS || {});
  const start = (subject.BEGINNER || []).filter(cat => order.includes(cat));
  const cats = new Set(start.length ? start : order.slice(0, 2));
  const seed = new Set(active.filter(c => cats.has(c.cat)).map(c => c.id));
  const outside = [...seed].flatMap(from => prereqs.get(from).filter(to => !seed.has(to)).map(to => ({from,to})));
  const isolated = active.filter(c => !neighbors.get(c.id).size);
  const hubs = active.map(c => ({id:c.id, title:c.title, degree:neighbors.get(c.id).size}))
    .sort((a,b) => b.degree - a.degree);
  return {id, active:active.length, isolated:isolated.length, comparable:peers.size,
    withPrereq:active.filter(c => prereqs.get(c.id).length).length,
    outsideEdges:outside.length, maxDegree:hubs[0]?.degree || 0,
    samples:{isolated:isolated.slice(0,SAMPLES).map(c => c.id), outside:outside.slice(0,SAMPLES), hubs:hubs.slice(0,SAMPLES)}};
}

// 审查未构建的内容源。无前置只是候选起点，不代表已通过内容审核。
if (args.includes('--layers')) {
  const read = name => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', name+'.json'), 'utf8'));
  const ids = read('manifest').subjects;
  if (!args.includes('--all') && !ids.includes(sid)) throw Error('未知学科 '+sid);
  const reports = (args.includes('--all') ? ids : [sid]).map(id => {
    const subject = read('subjects/'+id);
    const rows = new Map(subject.DATA.filter(c=>!c.archived).map(c=>[c.id,{
      id:c.id, title:c.title, chapter:subject.CATS[c.cat], needs:[], next:[]
    }]));
    const pending = new Map(), missing = [];
    for (const row of rows.values()) {
      row.needs = [...new Set((subject.REL[row.id]||[]).filter(e=>isPrereqTag(e.tag)).map(e=>e.to))];
      pending.set(row.id,row.needs.length);
      for (const p of row.needs) {
        if (rows.has(p)) rows.get(p).next.push(row.id);
        else missing.push({from:row.id,to:p});
      }
    }
    const layers = [];
    let ready = [...rows.values()].filter(c=>!c.needs.length);
    while (ready.length) {
      layers.push(ready);
      const queue = [];
      for (const row of ready) for (const child of row.next) {
        pending.set(child,pending.get(child)-1);
        if (!pending.get(child)) queue.push(rows.get(child));
      }
      ready = queue;
    }
    const blocked = [...rows.values()].filter(c=>pending.get(c.id));
    const recitation = ['sishu','wujing','poem'].includes(id);
    return {id,recitation,count:rows.size,layers,missing,blocked};
  });
  // 以题目为起点，只计直接标签和严格前置。跨科标签按目标科目归集。
  if (args.includes('--assessment')) {
    const byId = new Map(reports.map(r=>[r.id,r]));
    const index = new Map();
    for (const report of reports) {
      report.questions = [];
      report.direct = new Set();
      report.support = new Set();
      index.set(report.id,new Map(report.layers.flat().map(c=>[c.id,c])));
    }
    for (const bank of read('manifest').banks) {
      for (const q of read('banks/'+bank).questions) {
        if (!q.tags?.length || !q.src || !q.school) throw Error(bank+'/'+q.id+' 缺考点或来源');
        const groups = new Map();
        for (const key of q.tags) {
          const [target,card] = key.includes(':') ? key.split(':') : [bank,key];
          if (!ids.includes(target)) throw Error(q.id+' 未知科目 '+target);
          if (!byId.has(target)) continue;
          if (!groups.has(target)) groups.set(target,new Set());
          groups.get(target).add(card);
        }
        for (const [target,direct] of groups) {
          const r=byId.get(target), graph=index.get(target);
          const closure=new Set(direct), roots=[];
          for (const key of closure) {
            const node=graph.get(key);
            if (!node) throw Error(q.id+' 无法回溯 '+target+':'+key);
            if (!node.needs.length) roots.push(key);
            for (const pre of node.needs) closure.add(pre);
            r.support.add(key);
          }
          for (const key of direct) r.direct.add(key);
          r.questions.push({bank,id:q.id,direct:[...direct],roots});
        }
      }
    }
    for (const r of reports) {
      const chapters=new Map();
      for (const row of r.layers.flat()) {
        if (!chapters.has(row.chapter)) chapters.set(row.chapter,{chapter:row.chapter,direct:0,indirect:0,unmapped:[]});
        const group=chapters.get(row.chapter);
        if (r.direct.has(row.id)) group.direct++;
        else if (r.support.has(row.id)) group.indirect++;
        else group.unmapped.push(row.id);
      }
      r.chapters=[...chapters.values()];
      r.indirect=r.support.size-r.direct.size;
      r.direct=r.direct.size;
      delete r.support;
      if (!asJson) console.log(r.id,'关联题',r.questions.length,'直接考点',r.direct,'仅作前置',r.indirect,
        '未挂题',r.count-r.direct-r.indirect,'无直接考点章',r.chapters.filter(c=>!c.direct).length);
    }
  }
  if (asJson) console.log(JSON.stringify(reports,null,2));
  else if (!args.includes('--assessment')) for (const {id,count,layers,missing,blocked,recitation} of reports) {
    console.log(id, count, recitation?'背诵，按篇章核对':'各层候审数 '+layers.map(l=>l.length).join('/'),
      '失效前置',missing.length,'被阻塞',blocked.length);
    if (!args.includes('--all')) {
      layers.forEach((layer,i)=>{
        console.log(i===0?'候选起点':'第 '+i+' 层');
        for (const c of layer) console.log(c.id,c.chapter,c.title,'需',c.needs.join(','),'支撑',c.next.join(','));
      });
      if (blocked.length) console.log('检查缺失或循环依赖及其后继',blocked.map(c=>c.id));
    }
  }
  process.exitCode = reports.some(r=>r.blocked.length) ? 1 : 0;
  await new Promise(resolve => process.stdout.write('', resolve));
  process.exit(process.exitCode);
}

if (args.includes('--all')) {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/manifest.json'), 'utf8'));
  const rows = manifest.subjects.filter(id => !['sishu','wujing','poem'].includes(id)).map(reviewSubject);
  if (asJson) console.log(JSON.stringify(rows, null, 2));
  else console.table(rows.map(({samples,...row}) => row));
  await new Promise(resolve => process.stdout.write("", resolve));
  process.exit(0);
}

const M = loadSubject(sid);
if (!M || !Array.isArray(M.DATA)) {
  console.error('找不到学科：' + sid);
  process.exit(1);
}

const CATS = M.CATS || {};
const ORDER = Array.isArray(M.ORDER) && M.ORDER.length ? M.ORDER.slice() : Object.keys(CATS);
const cards = M.DATA.filter((c) => c && c.id && !c.archived);
const ids = new Set(cards.map((c) => c.id));
const byId = {};
cards.forEach((c) => { byId[c.id] = c; });

const out = {}, inn = {};
cards.forEach((c) => { out[c.id] = []; inn[c.id] = []; });
let edgeCount = 0, crossChapter = 0;
Object.entries(M.REL || {}).forEach(([from, arr]) => {
  if (!ids.has(from)) return;
  (arr || []).forEach((e) => {
    if (!e || !ids.has(e.to) || e.to === from || e.tag !== '前置') return;
    out[from].push(e.to);
    inn[e.to].push(from);
    edgeCount++;
    if (byId[from].cat !== byId[e.to].cat) crossChapter++;
  });
});

// ---------- 全局 ----------
const roots = cards.filter((c) => out[c.id].length === 0);
const leaves = cards.filter((c) => inn[c.id].length === 0);
const both = cards.filter((c) => out[c.id].length && inn[c.id].length);
const none = cards.filter((c) => !out[c.id].length && !inn[c.id].length);

const depthMemo = {};
function prereqDepth(id) {
  if (depthMemo[id] != null) return depthMemo[id];
  depthMemo[id] = 0;
  for (const t of out[id]) depthMemo[id] = Math.max(depthMemo[id], 1 + prereqDepth(t));
  return depthMemo[id];
}
const depthHist = {};
cards.forEach((c) => { const d = prereqDepth(c.id); depthHist[d] = (depthHist[d] || 0) + 1; });

// 弱连通分量（只看前置边）
function weakComponents(list, outMap, inMap) {
  const set = new Set(list.map((c) => c.id));
  const seen = new Set(), comps = [];
  for (const c of list) {
    if (seen.has(c.id)) continue;
    const q = [c.id], comp = [];
    seen.add(c.id);
    while (q.length) {
      const x = q.pop(); comp.push(x);
      for (const y of outMap[x] || []) if (set.has(y) && !seen.has(y)) { seen.add(y); q.push(y); }
      for (const y of inMap[x] || []) if (set.has(y) && !seen.has(y)) { seen.add(y); q.push(y); }
    }
    comps.push(comp);
  }
  comps.sort((a, b) => b.length - a.length);
  return comps;
}
const comps = weakComponents(cards, out, inn);
const largest = comps[0] || [];
const largestPct = cards.length ? largest.length / cards.length : 0;

// 推导型关系：前置反向（前置 → 依赖它的卡）+ 下位/应用/方法/理论/延伸正向
const derivOut = {}, derivIn = {}, allAdj = {};
cards.forEach((c) => { derivOut[c.id] = []; derivIn[c.id] = []; allAdj[c.id] = new Set(); });
Object.entries(M.REL || {}).forEach(([from, arr]) => {
  if (!ids.has(from)) return;
  (arr || []).forEach((e) => {
    if (!e || !ids.has(e.to) || e.to === from) return;
    allAdj[from].add(e.to); allAdj[e.to].add(from);
    if (e.tag === '前置') { derivOut[e.to].push(from); derivIn[from].push(e.to); }
    else if (['下位', '应用', '方法', '理论', '延伸'].includes(e.tag)) { derivOut[from].push(e.to); derivIn[e.to].push(from); }
    else if (e.tag === '上位') { derivOut[e.to].push(from); derivIn[from].push(e.to); }
  });
});
const derivComps = weakComponents(cards, derivOut, derivIn);
const derivLargest = derivComps[0] || [];

// 全关系连通（辨析边也算，仅作对照）
const allComps = [];
{
  const seen = new Set();
  for (const c of cards) {
    if (seen.has(c.id)) continue;
    const q = [c.id], comp = []; seen.add(c.id);
    while (q.length) {
      const x = q.pop(); comp.push(x);
      for (const y of allAdj[x]) if (!seen.has(y)) { seen.add(y); q.push(y); }
    }
    allComps.push(comp);
  }
  allComps.sort((a, b) => b.length - a.length);
}

function reachFrom(id, onlySet) {
  const S = onlySet || null;
  const seen = new Set([id]), q = [id];
  while (q.length) {
    const x = q.pop();
    for (const y of inn[x] || []) {
      if (S && !S.has(y)) continue;
      if (!seen.has(y)) { seen.add(y); q.push(y); }
    }
  }
  return seen;
}

const descMemo = {};
function descendantCount(id) {
  if (descMemo[id] != null) return descMemo[id];
  const seen = new Set(), q = (inn[id] || []).slice();
  while (q.length) { const x = q.pop(); if (seen.has(x)) continue; seen.add(x); q.push(...(inn[x] || [])); }
  descMemo[id] = seen.size;
  return descMemo[id];
}
const coreRoots = roots.filter((c) => descendantCount(c.id) >= 3);
const derivReach = new Set();
coreRoots.forEach((r) => {
  const q = [r.id]; derivReach.add(r.id);
  while (q.length) { const x = q.pop(); for (const y of derivOut[x]) if (!derivReach.has(y)) { derivReach.add(y); q.push(y); } }
});

const chainCards = cards.filter((c) => inn[c.id].length || out[c.id].some((t) => out[t].length));
const chainPct = cards.length ? chainCards.length / cards.length : 0;

// ---------- 分章 ----------
const chapterRows = [];
for (const cat of ORDER) {
  const list = cards.filter((c) => c.cat === cat);
  if (!list.length) continue;
  const set = new Set(list.map((c) => c.id));
  let internal = 0;
  list.forEach((c) => { internal += out[c.id].filter((t) => set.has(t)).length; });
  const cc = weakComponents(list, out, inn);
  let bestReach = 0, entry = null;
  list.forEach((c) => {
    const r = reachFrom(c.id, set);
    if (r.size > bestReach) { bestReach = r.size; entry = c; }
  });
  const reachable = entry ? reachFrom(entry.id, set) : new Set();
  const gaps = list.filter((c) => !reachable.has(c.id))
    .sort((a, b) => (out[a.id].length + inn[a.id].length) - (out[b.id].length + inn[b.id].length));
  chapterRows.push({
    cat, name: CATS[cat] || cat, cards: list.length, internal,
    roots: list.filter((c) => out[c.id].length === 0).length,
    components: cc.length, maxComp: cc[0] ? cc[0].length : 0,
    entry: entry ? { id: entry.id, title: entry.title } : null,
    reachable: reachable.size,
    coverage: list.length ? reachable.size / list.length : 0,
    global: list.filter((c) => derivReach.has(c.id)).length,
    globalPct: list.length ? list.filter((c) => derivReach.has(c.id)).length / list.length : 0,
    gapTitles: gaps.slice(0, SAMPLES).map((c) => c.title)
  });
}
chapterRows.sort((a, b) => a.coverage - b.coverage);

// ---------- 章级图 ----------
const chapterAdj = {};
ORDER.forEach((c) => { if (cards.some((x) => x.cat === c)) chapterAdj[c] = new Set(); });
Object.entries(M.REL || {}).forEach(([from, arr]) => {
  if (!ids.has(from)) return;
  (arr || []).forEach((e) => {
    if (!e || !ids.has(e.to) || e.tag !== '前置') return;
    const a = byId[from] && byId[from].cat, b = byId[e.to] && byId[e.to].cat;
    if (!a || !b || a === b) return;
    chapterAdj[a].add(b); chapterAdj[b].add(a);
  });
});
const chapterComps = [];
{
  const seen = new Set();
  for (const c of Object.keys(chapterAdj)) {
    if (seen.has(c)) continue;
    const q = [c], comp = []; seen.add(c);
    while (q.length) {
      const x = q.pop(); comp.push(x);
      for (const y of chapterAdj[x]) if (!seen.has(y)) { seen.add(y); q.push(y); }
    }
    chapterComps.push(comp);
  }
  chapterComps.sort((a, b) => b.length - a.length);
}

const globalPct = derivReach.size / Math.max(1, cards.length);
const verdict = '混合关系可达率仅供浏览，不能据此判定先修完备。请用 --layers 从候选起点逐层核查正文。';

const report = {
  subject: sid, name: M.name || sid,
  cards: cards.length, edges: edgeCount, crossChapter,
  roots: roots.length, leaves: leaves.length,
  both: both.length, none: none.length,
  chain: chainCards.length, chainPct,
  components: comps.length, largest: largest.length, largestPct,
  derivComponents: derivComps.length, derivLargest: derivLargest.length, derivLargestPct: derivLargest.length / Math.max(1, cards.length),
  coreRoots: coreRoots.length, derivReach: derivReach.size, globalPct,
  allComponents: allComps.length, allLargest: allComps[0] ? allComps[0].length : 0,
  depthHist,
  chapterComponents: chapterComps.map((c) => c.map((k) => CATS[k] || k)),
  chapters: chapterRows,
  verdict
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
  await new Promise(resolve => process.stdout.write("", resolve));
  process.exit(0);
}

const pct = (x) => (x * 100).toFixed(1) + '%';
console.log('=== ' + report.name + ' · 知识网络覆盖审查 ===\n');
console.log('卡片 ' + report.cards + ' | 前置边 ' + report.edges + '（跨章 ' + report.crossChapter + '）| 弱连通分量 ' + report.components + '（最大 ' + report.largest + '，' + pct(report.largestPct) + '）');
console.log('根（无前置）' + report.roots + ' | 叶（无后继）' + report.leaves + ' | 双向链卡 ' + report.both + ' | 无前置边 ' + report.none);
console.log('核心根 ' + coreRoots.length + ' 个；沿混合关系可达 ' + derivReach.size + '/' + cards.length + '（' + pct(derivReach.size / Math.max(1, cards.length)) + '），推导分量 ' + derivComps.length);
console.log('若把同类/对比等辨析边也算连通：最大分量 ' + report.allLargest + '/' + cards.length + '（' + pct(report.allLargest / Math.max(1, cards.length)) + '），但这不是推导');
console.log('全局混合可达率 ' + derivReach.size + '/' + cards.length + '（' + pct(globalPct) + '）；链覆盖 ' + report.chain + '/' + report.cards + '（' + pct(report.chainPct) + '）；前置深度 ' + Object.entries(depthHist).map(([k, v]) => k + ':' + v).join(' '));
console.log('\n章级簇 ' + chapterComps.length + '：' + chapterComps.map((c) => c.map((k) => CATS[k] || k).join('+')).join('  |  '));
console.log('\n' + '章节'.padEnd(16) + '卡'.padStart(4) + '前置'.padStart(5) + '根'.padStart(4) + '分量'.padStart(5) + '入口可达'.padStart(9) + '章内覆盖'.padStart(9) + '全局可达'.padStart(9));
for (const r of chapterRows) {
  const name = (r.name + '').slice(0, 14);
  console.log(name.padEnd(16) + String(r.cards).padStart(6) + String(r.internal).padStart(7) + String(r.roots).padStart(5) + String(r.components).padStart(6) + (r.reachable + '/' + r.cards).padStart(11) + pct(r.coverage).padStart(11) + (r.global + '/' + r.cards).padStart(11));
}
console.log('\n覆盖率最低的章（入口 → 可达）：');
chapterRows.slice(0, 6).forEach((r) => {
  console.log('  ' + (r.name || r.cat) + '：' + (r.entry ? r.entry.title : '无入口') + ' → ' + r.reachable + '/' + r.cards + '（' + pct(r.coverage) + '）');
  if (r.gapTitles.length) console.log('    缺口示例：' + r.gapTitles.join(' / '));
});

console.log('\n结论：' + verdict);
if (largestPct < 0.6 || chainPct < 0.6) {
  console.log('建议：');
  console.log('  1) 先补章级桥：把断裂的章簇接到基础章入口（当前 ' + chapterComps.length + ' 个章簇）');
  console.log('  2) 再补章内主干：每章按「定义 → 性质 → 公式/定理 → 应用」串链，优先覆盖 ' + chapterRows.slice(0, 4).map((r) => r.name).join('、'));
  console.log('  3) 每补一条边重跑本审查，观察最大分量与链覆盖是否上升');
}
