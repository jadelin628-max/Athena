// 统计学离线试算。node tools/audit-task-value.mjs [--json | --csv]
// 只读课程和题库，不写入正式星级、队列或学习记录。
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { identifyTopics, normalize } from './stats-representation.mjs';

const stars = {
  未知: [1, 2, 3, 4, 5],
  低:   [1, 2, 3, 4, 5],
  中:   [2, 2, 3, 4, 5],
  高:   [3, 3, 4, 4, 5]
};

export function examStars(base, task) {
  if (!Number.isInteger(base) || base < 1 || base > 5 || !Object.hasOwn(stars, task))
    throw new Error('重要度输入无效');
  return stars[task][base - 1];
}

// 输入已满足前置的候选，按已有教学顺序分段。只有显式标明同路径、
// 同优先级、同应试星级的连续候选才能调整，不能越过续学或其他章节。
export function orderTied(rows, exam = false) {
  const result = rows.slice();
  if (!exam) return result;
  const priority = {未知: 0, 低: 0, 中: 1, 高: 2};
  for (let start = 0; start < rows.length;) {
    const first = rows[start];
    let end = start + 1;
    while (end < rows.length && first.path && first.priority != null &&
      rows[end].path === first.path && rows[end].priority === first.priority &&
      rows[end].chapter === first.chapter && first.exam != null && rows[end].exam === first.exam) end++;
    if (end > start + 1) {
      const group = rows.slice(start, end).sort((a, b) => priority[b.task] - priority[a.task]);
      result.splice(start, group.length, ...group);
    }
    start = end;
  }
  return result;
}

export function taskEvidence(questions) {
  const papers = new Set(), years = new Set();
  for (const {school, year} of questions) {
    if (!school?.trim() || !Number.isInteger(year) || year < 1000 || year > 9999) continue;
    papers.add(school.trim().replace(/\s+/g, ' ') + '|' + year);
    years.add(year);
  }
  const task = papers.size >= 5 && years.size >= 3 ? '高'
    : papers.size >= 2 ? '中' : papers.size ? '低' : '未知';
  return {task, papers: papers.size, years: years.size};
}

function baseStars(levels) {
  const high = levels.filter(v => v === '高').length;
  const mid = levels.filter(v => v === '中').length;
  if (high >= 2) return 5;
  if (high || mid === 3) return 4;
  if (mid === 2 || levels[2] === '中') return 3;
  return mid ? 2 : 1; // 无迁移证据时的一星仅是计算下限
}

const load = name => JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url), 'utf8'));

// 仅沿严格前置的反向边。按最短距离访问，汇合路径和同主题拆卡不重复贡献主题。
// 核心依据来自独立的代表性试算，不读取最终星级。保留同节内不同的核心概念。
export function assessFoundation(id, index, topics) {
  const seen = new Set([id]);
  const near = new Set(), all = new Set(), core = new Map();
  let layer = [id];
  for (let depth = 1; depth <= 3 && layer.length; depth++) {
    const next = [];
    for (const parent of layer) for (const child of index.get(parent).children) {
      if (seen.has(child)) continue;
      seen.add(child);
      next.push(child);
      const {topic, representation} = topics.get(child);
      if (depth <= 2) near.add(topic);
      all.add(topic);
      if (representation === '高') {
        const key = topic + '/' + normalize(index.get(child).title);
        if (!core.has(key)) core.set(key, child);
      }
    }
    layer = next;
  }
  const signals = [];
  if (near.size >= 3) signals.push('两层主题');
  if (all.size >= 4) signals.push('三层主题');
  if (core.size >= 2) signals.push('关键前置');
  return {
    foundation: signals.length ? '高' : seen.size > 1 ? '中' : '低',
    support: {direct: index.get(id).children.size, near: [...near], all: [...all],
      cores: [...core.values()], signals}
  };
}

export function auditStats(banks = ['stats', 'math3']) {
  const {DATA, REL, CATS} = load('subjects/stats');
  const cards = DATA.filter(c => !c.archived);
  const index = new Map(cards.map(c => [c.id, {
    cat: c.cat, title: c.title, parents: new Set(), children: new Set(), uses: new Set(), questions: new Map()
  }]));
  for (const [id, node] of index) {
    for (const {to, tag} of REL[id] || []) {
      if (!index.has(to)) throw new Error('统计学关系指向缺失节点 ' + to);
      if (tag === '前置') {
        node.parents.add(to);
        index.get(to).children.add(id);
      }
      if (tag === '应用') index.get(to).uses.add(id);
    }
  }
  const topics = identifyTopics(cards, index, CATS);
  for (const bank of banks) {
    if (!['math3', 'stats'].includes(bank)) throw new Error('不支持的试点来源 ' + bank);
    for (const q of load('banks/' + bank).questions) {
      for (const tag of q.tags || []) {
        const id = tag.startsWith('stats:') ? tag.slice(6)
          : bank === 'stats' && !tag.includes(':') ? tag : null;
        if (id && index.has(id)) index.get(id).questions.set(bank + '/' + q.id, q);
      }
    }
  }
  const chapters = ids => new Set([...ids].map(i => index.get(i).cat)).size;
  const groups = new Map();
  const rows = cards.map(card => {
    const {id, title, cat} = card;
    const {uses, questions} = index.get(id);
    const {foundation, support} = assessFoundation(id, index, topics);
    const transfer = uses.size >= 3 && chapters(uses) >= 2 ? '高' : uses.size ? '中' : '未知';
    const {topic, representation, ...evidenceTopic} = topics.get(id);
    const base = baseStars([foundation, transfer, representation]);
    const evidence = taskEvidence(questions.values());
    const exam = examStars(base, evidence.task);
    // 同组只作核查提示。不推断题目主次，也不删标签。
    const same = [];
    if (questions.size >= 5) {
      const key = JSON.stringify([...questions.keys()].sort());
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({id, same});
    }
    return {id, title, chapter: CATS[cat], topic, foundation, transfer, representation,
      support, evidenceTopic, n: questions.size, ...evidence, base, pending: base === 1, exam, same};
  });
  for (const group of groups.values())
    for (const row of group) row.same.push(...group.filter(x => x !== row).map(x => x.id));

  const summary = {};
  for (const mode of ['base', 'exam']) {
    const main = new Set(rows.filter(x => x[mode] >= 4).map(x => x.id));
    const direct = main.size;
    for (const id of main) for (const j of index.get(id).parents) main.add(j);
    for (const x of rows) x[mode + 'Path'] = x[mode] >= 4 ? '直接' : main.has(x.id) ? '前置' : '未选';
    summary[mode] = {byStarsFromOne: stars.未知.map(n => rows.filter(x => x[mode] === n).length),
      direct, withPrerequisites: main.size};
  }
  summary.foundation = Object.fromEntries(['高','中','低'].map(level =>
    [level, rows.filter(x => x.foundation === level).length]));
  summary.representation = Object.fromEntries(['高','中','低'].map(level =>
    [level, rows.filter(x => x.representation === level).length]));
  summary.task = Object.fromEntries(Object.keys(stars).map(k => [k, rows.filter(x => x.task === k).length]));
  return {summary, rows};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = auditStats();
  if (process.argv.includes('--csv')) {
    const fields = 'id title chapter topic foundation transfer representation n papers years task base pending exam basePath examPath same reasons near all cores signals'.split(' ');
    console.log('编号,知识,章节,主题,基础,迁移,代表,题数,卷数,年份数,任务,系统下限,内在待核,应试,系统主干,应试主干,挂接集合相同的卡,核心候选依据,两层主题,三层主题,核心后继,基础性高的依据');
    for (const row of result.rows) console.log(fields.map(k => {
      const value = k === 'reasons' ? row.evidenceTopic.reasons.join('、')
        : Object.hasOwn(row.support, k) ? row.support[k].join('、')
        : k === 'pending' ? (row.pending ? '待核' : '') : String(row[k]);
      return '"' + value.replaceAll('"', '""') + '"';
    }).join(','));
  } else console.log(JSON.stringify(process.argv.includes('--json') ? result : result.summary, null, 2));
}
