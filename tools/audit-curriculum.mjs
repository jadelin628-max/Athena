// 2.10 全科课程结构与重要度适用性离线审查；只读，不改生成物、重要度算法、调度或学习记录。
// 用法：node tools/audit-curriculum.mjs [--json] [--sid <科目>] [--out <目录>]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath, pathToFileURL} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHORT_BACK = 8;
const RECITE_FRONT = /^(?:请)?(?:完整)?背诵|^默写/;
const RECENT_YEAR = /20(?:2[4-9]|3\d)\s*年/;

const round = (v, digits = 3) => Math.round(v * 10 ** digits) / 10 ** digits;
const median = nums => {
  if (!nums.length) return 0;
  const a = nums.slice().sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const strip = s => String(s ?? '').replace(/\s+/g, '');

/** 与 audit-task-value.mjs 同一口径：按 school|year 去重计卷，年份须有效。 */
export function taskEvidence(questions) {
  const papers = new Set(), years = new Set();
  for (const {school, year} of questions || []) {
    if (!school?.trim() || !Number.isInteger(year) || year < 1000 || year > 9999) continue;
    papers.add(school.trim().replace(/\s+/g, ' ') + '|' + year);
    years.add(year);
  }
  const task = papers.size >= 5 && years.size >= 3 ? '高'
    : papers.size >= 2 ? '中' : papers.size ? '低' : '未知';
  return {task, papers: papers.size, years: years.size};
}

function readJson(root, rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
}

export function loadImportance(root = ROOT) {
  const sb = {window: {}};
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(root, 'data/importance.js'), 'utf8'), sb, {filename: 'data/importance.js'});
  return sb.window.IMPORTANCE;
}

export function organizationOf({totalRelations, linkedShare, rootShare, multiParentShare, crossChapterShare}) {
  if (totalRelations === 0) return '无关系清单';
  if (linkedShare < 0.5 || rootShare >= 0.6) return '稀疏关系清单';
  if (multiParentShare >= 0.05 && crossChapterShare >= 0.02) return '多层前导网络';
  return '局部关系网络';
}

// 每道题先按科目和活动卡去重，再把跨科证据送到归属科目。
export function curriculumInputs(root = ROOT) {
  const {subjects} = readJson(root, 'content/manifest.json');
  const inputs = new Map(subjects.map(sid => {
    const raw = readJson(root, 'content/subjects/' + sid + '.json');
    const file = 'content/banks/' + sid + '.json';
    const bank = fs.existsSync(path.join(root, file)) ? readJson(root, file) : null;
    const ids = new Set(raw.DATA.filter(c => c?.id && !c.archived).map(c => c.id));
    return [sid, {raw, bank, ids, incoming: [], refs: []}];
  }));
  for (const [sid, input] of inputs) {
    for (const q of input.bank?.questions || []) {
      const refs = new Map();
      let invalid = 0;
      for (const tag of new Set(q.tags || [])) {
        const t = String(tag), sep = t.indexOf(':');
        const target = sep < 0 ? sid : t.slice(0, sep), id = t.slice(sep + 1);
        if (!inputs.get(target)?.ids.has(id)) { invalid++; continue; }
        refs.set(target + ':' + id, {target, id});
      }
      const links = [...refs.values()];
      input.refs.push({links, invalid});
      for (const {target, id} of links) {
        inputs.get(target).incoming.push({source:sid, id, question:q, count:links.length});
      }
    }
  }
  return inputs;
}

export function auditSubject(sid, {importance, input = curriculumInputs().get(sid)} = {}) {
  const {raw, bank, incoming, refs} = input;
  const order = (raw.ORDER && raw.ORDER.length ? raw.ORDER : Object.keys(raw.CATS))
    .filter(k => Object.hasOwn(raw.CATS || {}, k));
  for (const k of Object.keys(raw.CATS || {})) if (!order.includes(k)) order.push(k);
  const chapterIndex = new Map(order.map((k, i) => [k, i]));
  const active = (raw.DATA || []).filter(c => c && c.id && !c.archived);
  const byId = new Map(active.map(c => [c.id, c]));
  const title = id => byId.get(id)?.title || id;

  // 关系边：只统计两端都是活动卡的合法边。
  const parents = new Map(active.map(c => [c.id, new Set()]));
  const linked = new Set();
  const seen = new Set();
  const edges = {prereq: 0, apply: 0, discriminate: 0, other: 0};
  let danglingEdges = 0, duplicateEdges = 0, selfEdges = 0;
  for (const [from, arr] of Object.entries(raw.REL || {})) {
    for (const e of arr || []) {
      if (!e || typeof e.tag !== 'string' || typeof e.to !== 'string') { danglingEdges++; continue; }
      if (!byId.has(from) || !byId.has(e.to)) { danglingEdges++; continue; }
      if (from === e.to) { selfEdges++; if (e.tag === '前置') parents.get(from).add(from); continue; }
      const key = from + '|' + e.to + '|' + e.tag;
      if (seen.has(key)) { duplicateEdges++; continue; }
      seen.add(key);
      linked.add(from);
      linked.add(e.to);
      if (e.tag === '前置') { edges.prereq++; parents.get(from).add(e.to); }
      else if (e.tag === '应用') edges.apply++;
      else if (e.tag === '辨析') edges.discriminate++;
      else edges.other++;
    }
  }
  const totalRelations = edges.prereq + edges.apply + edges.discriminate + edges.other;

  // 沿前置反向边从基础节点逐层推进（Kahn）：层号 = 最长前置链长度，环上节点无层号。
  const children = new Map(active.map(c => [c.id, []]));
  const indegree = new Map();
  for (const c of active) {
    indegree.set(c.id, parents.get(c.id).size);
    for (const p of parents.get(c.id)) children.get(p).push(c.id);
  }
  const layer = new Map(), tentative = new Map();
  const queue = [];
  for (const c of active) if (indegree.get(c.id) === 0) { layer.set(c.id, 0); queue.push(c.id); }
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    for (const child of children.get(id)) {
      tentative.set(child, Math.max(tentative.get(child) ?? 0, layer.get(id) + 1));
      indegree.set(child, indegree.get(child) - 1);
      if (indegree.get(child) === 0) { layer.set(child, tentative.get(child)); queue.push(child); }
    }
  }
  // 未出队的节点也可能只是被上游环阻塞。
  const cyclic = [], blocked = [];
  for (const {id} of active) {
    if (layer.has(id)) continue;
    const todo = [...parents.get(id)], visited = new Set();
    while (todo.length) {
      const p = todo.pop();
      if (layer.has(p) || visited.has(p)) continue;
      visited.add(p);
      if (p === id) break;
      todo.push(...parents.get(p));
    }
    (visited.has(id) ? cyclic : blocked).push(id);
  }
  const layerDistribution = {};
  for (const v of layer.values()) layerDistribution[v] = (layerDistribution[v] || 0) + 1;
  const maxLayer = layer.size ? Math.max(...layer.values()) : null;

  const roots = active.filter(c => parents.get(c.id).size === 0).map(c => c.id);
  const multiParent = active.filter(c => parents.get(c.id).size >= 2);
  let sameChapterPrereq = 0, crossChapterEdges = 0, backwardEdges = 0, unknownChapterEdges = 0;
  const crossChapterCards = new Set();
  const backward = [];
  for (const c of active) {
    for (const p of parents.get(c.id)) {
      const a = c.cat, b = byId.get(p).cat;
      if (a === b) { sameChapterPrereq++; continue; }
      crossChapterEdges++;
      crossChapterCards.add(c.id);
      const oa = chapterIndex.get(a), ob = chapterIndex.get(b);
      if (oa == null || ob == null) { unknownChapterEdges++; continue; }
      if (ob > oa) {
        backwardEdges++;
        backward.push({card: c.id, cardTitle: c.title, cardChapter: a, prereq: p, prereqTitle: title(p), prereqChapter: b});
      }
    }
  }
  // 与 stats-route 的候选条件一致。是否延后仍取决于核心路径和本章依赖。
  const mixedParents = multiParent.filter(c => new Set([...parents.get(c.id)].map(p => byId.get(p).cat)).size > 1);
  const mixedLayers = mixedParents.filter(c => layer.has(c.id)).map(c => layer.get(c.id));
  const layeredMultiParent = multiParent.filter(c => layer.has(c.id));
  const firstMultiParentLayer = layeredMultiParent.length
    ? Math.min(...layeredMultiParent.map(c => layer.get(c.id)))
    : null;
  const noRelationCards = active.filter(c => !linked.has(c.id)).length;

  // 卡片正文组织信号（只报可测事实，不据此直接判内容通过）。
  const backLengths = active.map(c => strip(c.back).length);
  const shortBack = backLengths.filter(n => n < SHORT_BACK).length;
  const emptyBack = backLengths.filter(n => n === 0).length;
  const reciteCards = active.filter(c => RECITE_FRONT.test(String(c.front ?? '').trim())).length;
  const recentYearCards = active.filter(c => RECENT_YEAR.test(String(c.front ?? '') + ' ' + String(c.back ?? ''))).length;

  // 现网重要度：只读取 data/importance.js，复核其星级与题库权重是否匹配。
  const imp = importance?.subjects?.[sid] || null;
  const stars = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0};
  let missingStar = 0, starByPercentile = true;
  const fiveStar = [], fourPlusBankFreqZero = [];
  const typeMix = {};
  for (const c of active) {
    const e = imp?.cards?.[c.id];
    if (!e) { missingStar++; starByPercentile = false; continue; }
    stars[e.k] = (stars[e.k] || 0) + 1;
    const denom = imp?.n || active.length;
    const pct = imp?.n ? 1 - (e.r - 1) / denom : e.p;
    const expected = pct >= 0.9 ? 5 : pct >= 0.7 ? 4 : pct >= 0.4 ? 3 : pct >= 0.15 ? 2 : 1;
    if (e.k !== expected) starByPercentile = false;
    typeMix[e.t || 'unknown'] = (typeMix[e.t || 'unknown'] || 0) + 1;
    if (e.k === 5) fiveStar.push({
      id: c.id, title: c.title, chapter: c.cat, rank: e.r, score: e.s,
      bankFreq: e.f, degree: e.d, x: {...e.x}, type: e.t
    });
    if (e.k >= 4 && !e.f) fourPlusBankFreqZero.push(c.id);
  }
  fiveStar.sort((a, b) => a.rank - b.rank);

  // 题库证据：区分本科标签、跨科标签与未挂接题；卷/年沿用 taskEvidence 口径。
  const questions = bank?.questions || [];
  const hasBank = questions.length > 0;
  const evidence = taskEvidence(questions);
  let ownTaggedQuestions = 0, crossTagQuestions = 0, unknownTagRefs = 0;
  let multiTagQuestions = 0, crossOnlyQuestions = 0;
  for (const {links, invalid} of refs) {
    const own = links.some(x => x.target === sid), cross = links.some(x => x.target !== sid);
    if (own) ownTaggedQuestions++;
    if (cross) crossTagQuestions++;
    if (cross && !own) crossOnlyQuestions++;
    if (links.length > 1) multiTagQuestions++;
    unknownTagRefs += invalid;
  }
  const freq = new Map(), crossFreq = new Map();
  for (const {source, id} of incoming) {
    const counts = source === sid ? freq : crossFreq;
    counts.set(id, (counts.get(id) || 0) + 1);
  }
  const frequencies = active.filter(c => freq.has(c.id) || crossFreq.has(c.id)).map(({id}) => {
    const own = freq.get(id) || 0, cross = crossFreq.get(id) || 0;
    return {id, own, cross, total: own + cross, current: imp?.cards?.[id]?.f ?? null};
  });
  const missingOwnTag = questions.length - ownTaggedQuestions;
  const tagCounts = [...freq.values()];
  const sharedTop = [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([id, n]) => ({id, title: title(id), questions: n}));

  const n = active.length;
  const linkedShare = n ? round(linked.size / n) : 0;
  const rootShare = n ? round(roots.length / n) : 0;
  const multiParentShare = n ? round(multiParent.length / n) : 0;
  const crossChapterShare = n ? round(crossChapterCards.size / n) : 0;
  const organization = organizationOf({totalRelations, linkedShare, rootShare, multiParentShare, crossChapterShare});
  const examWeight = imp?.w?.exam ?? null;
  const weightsMatchBank = imp ? (hasBank ? examWeight > 0 : examWeight === 0) : null;

  const flags = [];
  if (totalRelations === 0) flags.push('无关系');
  else {
    if (linkedShare < 0.5) flags.push('关系稀疏');
    if (rootShare >= 0.5) flags.push('根节点过半');
    if (backwardEdges > 0) flags.push('逆序前置');
  }
  if (cyclic.length) flags.push('存在环');
  if (multiParent.length === 0) flags.push('无多前置');
  if (n && reciteCards / n >= 0.5) flags.push('全文背诵');
  if (n && shortBack / n >= 0.2) flags.push('词条式短卡');
  if (recentYearCards > 0) flags.push('近年份内容');
  if (!hasBank) flags.push('无题库');
  else if (missingOwnTag / questions.length >= 0.05) flags.push('部分题无本科标签');

  return {
    id: sid,
    name: raw.name || sid,
    group: raw.group || 'acad',
    hasBank,
    cards: {active: n, archived: (raw.DATA || []).length - n, chapters: order.length, order},
    structure: {
      edges, danglingEdges, duplicateEdges, selfEdges,
      linkedCards: linked.size, noRelationCards,
      roots: {count: roots.length, share: rootShare, ids: roots},
      prereq: {
        sameChapter: sameChapterPrereq, crossChapterEdges, backwardEdges, unknownChapterEdges,
        multiParentCards: multiParent.length, multiParentShare, mixedParentCards: mixedParents.length,
        crossChapterCards: crossChapterCards.size, crossChapterShare,
        backward
      },
      layers: {max: maxLayer, distribution: layerDistribution, firstMultiParentLayer, firstMixedLayer: mixedLayers.length ? Math.min(...mixedLayers) : null, cyclic, blocked},
      organization
    },
    importance: {
      available: !!imp,
      stars, starByPercentile, missingStar,
      weights: imp?.w ? {...imp.w} : null,
      examWeight, weightsMatchBank,
      fiveStar, fiveStarBankFreqZero: fiveStar.filter(v => !v.bankFreq).length,
      fourPlusBankFreqZero: fourPlusBankFreqZero.length,
      typeMix
    },
    evidence: {
      questions: questions.length,
      ...evidence,
      ownTaggedQuestions, missingOwnTag, crossTagQuestions, crossOnlyQuestions, multiTagQuestions,
      incomingRefs: incoming.filter(x => x.source !== sid).length, frequencies,
      unknownTagRefs, taggedCards: freq.size,
      medianQuestionsPerTaggedCard: median(tagCounts),
      maxQuestionsPerCard: tagCounts.length ? Math.max(...tagCounts) : 0,
      sharedTop
    },
    content: {
      shortBack, emptyBack, reciteCards, recentYearCards,
      medianBackLength: median(backLengths)
    },
    flags
  };
}

export function auditCurriculum(root = ROOT) {
  const importance = loadImportance(root);
  const subjects = [...curriculumInputs(root)].map(([sid, input]) => auditSubject(sid, {importance, input}));
  return {
    generatedBy: 'tools/audit-curriculum.mjs',
    subjects
  };
}

export function summaryRow(a) {
  return {
    id: a.id, group: a.group, cards: a.cards.active, archived: a.cards.archived, chapters: a.cards.chapters,
    prereq: a.structure.edges.prereq, apply: a.structure.edges.apply, discrimin: a.structure.edges.discriminate,
    linked: a.structure.linkedCards, roots: a.structure.roots.count, multiParent: a.structure.prereq.multiParentCards,
    mixedParents: a.structure.prereq.mixedParentCards, multiTagQuestions: a.evidence.multiTagQuestions,
    crossOnly: a.evidence.crossOnlyQuestions, incomingRefs: a.evidence.incomingRefs,
    crossChapter: a.structure.prereq.crossChapterEdges, backward: a.structure.prereq.backwardEdges,
    maxLayer: a.structure.layers.max ?? '', firstMultiLayer: a.structure.layers.firstMultiParentLayer ?? '',
    stars5: a.importance.stars[5], stars4: a.importance.stars[4],
    bankQ: a.evidence.questions, papers: a.evidence.papers, years: a.evidence.years, task: a.evidence.task,
    missingOwnTag: a.evidence.missingOwnTag, shortBack: a.content.shortBack, recite: a.content.reciteCards,
    recentYear: a.content.recentYearCards,
    organization: a.structure.organization, flags: a.flags.join(';')
  };
}

function toCsv(rows) {
  const fields = Object.keys(rows[0] || {});
  const cell = v => '"' + String(v ?? '').replaceAll('"', '""') + '"';
  return [fields.join(','), ...rows.map(r => fields.map(f => cell(r[f])).join(','))].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
  const sid = args.includes('--sid') ? args[args.indexOf('--sid') + 1] : null;
  const result = auditCurriculum();
  if (sid) {
    const one = result.subjects.find(s => s.id === sid);
    if (!one) { console.error('未知科目 ' + sid); process.exit(1); }
    console.log(JSON.stringify(one, null, 2));
  } else if (args.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const rows = result.subjects.map(summaryRow);
    if (outDir) {
      const dir = path.resolve(outDir);
      fs.mkdirSync(dir, {recursive: true});
      fs.writeFileSync(path.join(dir, 'curriculum-audit.json'), JSON.stringify(result, null, 2), 'utf8');
      fs.writeFileSync(path.join(dir, 'curriculum-audit.csv'), toCsv(rows), 'utf8');
      console.log('已写入 ' + dir + '（curriculum-audit.json / curriculum-audit.csv）');
    }
    console.table(rows);
  }
}
