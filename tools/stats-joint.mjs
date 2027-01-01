// 离线对照，node tools/stats-joint.mjs [--json]。不读取历史核心名单。
import { pathToFileURL } from 'node:url';
import { auditStats, statsGraph, assessFoundation, assessTransfer } from './audit-task-value.mjs';
import { normalize, sections } from './stats-representation.mjs';
import { matchTopic } from './stats-pilot-topics.mjs';

// 茆诗松第三版，节号对应 docs/refs/stats-textbook.md §2.1。补目录略去的术语，
// 页码为印刷页。描述统计按 docs/COURSE-MATRIX.md 的 OpenStax 第 2 章。
const terms = {
  '描述·位置': '集中趋势的指标', '描述·离散': '离散程度的指标',
  '2.7': '上侧分位数', // 118
  '3.5': '重期望公式', // 180
  '5.3': '抽样分布', // 232
  '6.3': '似然函数', // 278
  '6.6': '枢轴量法', // 302
  '7.1': '检验统计量、显著性水平、功效函数', // 316–318
  '7.2': 'u检验、t检验', // 322、324
  '8.4': '回归方程的显著性检验、预测区间' // 404、407
};
const canonical = s => normalize(s).replace(/–/g, '-').replace(/伽玛/g, '伽马')
  .replace('林德伯格-莱维', '独立同分布').replace('无偏估计','无偏性')
  .replace('检验功效','功效函数').replace('拟合优度检验','分布拟合检验')
  .replace('重期望公式','全期望公式').replace('相合性','一致性').replace('Z检验','u检验')
  .replace('回归预测区间','预测区间').replace(/^两个事件独立性$/, '事件独立性')
  .replace(/^随机变量独立$/, '随机变量独立性').replace('公理化性质','公理化定义')
  .replace('二维随机变量','多维随机变量').replace(/^(离散型|连续型)(随机变量及其)?(密度函数|分布律|条件期望)$/, '$3')
  .replace(/^(离散型|连续型)随机变量函数分布$/, '$1函数分布')
  .replace('古典概型','古典方法').replace('几何概型','几何方法')
  .replace(/事件间/g,'事件').replace(/基本思想与概念$|思想$|模型$|完整流程$|定义与统计量$|与标准误$/,'');
function vocabulary(topic) {
  const {heading, topics} = sections.get(topic) ?? {heading: '', topics: ''};
  const words = [heading, topics, terms[topic] ?? ''].join('、')
    .replace(/（[^）]*）/g, '').replace('单因素与多因素方差分析','单因素方差分析、多因素方差分析')
    .replace('χ²/t/F 分布','χ² 分布、t 分布、F 分布').split('、');
  const split = w => [w, ...w.split(/及其|与|及/)];
  return new Set(words.flatMap(split).map(canonical).filter(w => w.length >= 2));
}

// 课程目标的可观察线索。定理需陈述条件和极限，推断方法需从问题走到判断。
// 只用于本轮统计学试算，不据此规定写卡格式。
function outcome(card, topic, direct) {
  const {title, back} = card;
  const heading = sections.get(topic)?.heading ?? '';
  if (direct && /定律|极限定理/.test(heading) && title.includes(heading)
      && /独立|不相关/.test(back) && /rightarrow|收敛/.test(back)) return '极限结论';
  if (direct && /估计|方差分析|检验/.test(heading)
      && /估计$|分析$|完整流程$/.test(title)
      && /样本|总体|假设|独立/.test(back) && /方程|求解|取使|拒绝|假定不满足|无解/.test(back))
    return '估计或检验';
  if (heading && title.startsWith(heading + '（') && title.endsWith('流程')
      && /参数/.test(back) && /构造/.test(back) && /反解/.test(back)) return '区间构造';
  return '';
}

export function mapCard(card) {
  const prior = matchTopic(card);
  let topic = prior.topic;
  const {title} = card;
  if (/上侧分位数|变异系数/.test(title)) topic = '2.7';
  if (/经验分布函数/.test(title)) topic = '5.2';
  if (/切比雪夫不等式/.test(title)) topic = '2.3';
  if (/^概率的公理化/.test(title)) topic = '1.2';
  if (/^二维函数期望/.test(title)) topic = '3.4';
  if (/^事件域/.test(title)) topic = '1.1';
  const words = vocabulary(topic);
  // 教材 §8.1 列作 F 检验。仅在给出平方和比及决策解释时匹配，不能把 F 分布混入。
  const raw = canonical(title);
  const name = topic === '8.1' && raw === 'F统计量' && /SSA/.test(card.back)
    && /SSE/.test(card.back) && /拒绝/.test(card.back) ? 'F检验' : raw;
  const parts = name.split('与');
  const exact = words.has(name) || (parts.length > 1 && parts.every(p => words.has(p)));
  const goal = outcome(card, topic, exact);
  const integrated = /流程/.test(title) && /选择|选公式|判断|确定/.test(card.back)
    && /检验结果|检查|结论/.test(card.back);
  const role = exact || goal ? '直接' : integrated || prior.representation === '中' ? '部分' : '辅助';
  return {topic, heading: sections.get(topic)?.heading ?? topic, role,
    representation: {直接:'高', 部分:'中', 辅助:'低'}[role],
    method: /流程|步骤|选型|套路|技巧/.test(title), match: exact ? name : '', goal};
}

const table = {高:{高:5,中:4,低:3}, 中:{高:4,中:3,低:2}, 低:{高:4,中:3,低:1}};
export function rate({foundation, representation, goal, parents, transfer, task}) {
  const support = foundation === '高' && representation === '高';
  const synthesis = !!goal && representation === '高' && parents >= 2;
  const basic = synthesis ? 5 : table[foundation][representation];
  // 两种增强共享同一档，均从基本评价起算，四星以上不增强。
  const enhanced = basic < 4 ? basic + 1 : basic;
  const base = transfer === '高' ? enhanced : basic;
  const exam = task === '高' || (task === '中' && basic === 1) ? enhanced : base;
  return {support, synthesis, basic, base, exam};
}

// 去掉同时直接依赖该原理的应用场景。其余范围仅供敏感性对照。
function overlaps(node, index, dedup) {
  if (dedup === 'none') return [];
  if (dedup === 'direct') return [...node.uses].filter(id => node.children.has(id));
  const seen = new Set();
  let layer = [node];
  for (let i = 0; i < 3; i++) {
    const next = [];
    for (const parent of layer) for (const child of parent.children) {
      if (!seen.has(child)) next.push(index.get(child));
      seen.add(child);
    }
    layer = next;
  }
  return [...node.uses].filter(id => seen.has(id));
}

export function joint({banks, noTransfer = false, dedup = 'direct', missing = new Set()} = {}) {
  if (!['none','direct','three'].includes(dedup)) throw new Error('未知去重范围');
  const {cards, index} = statsGraph();
  const old = new Map(auditStats(banks).rows.map(x => [x.id, x]));
  const topics = new Map(cards.map(c => [c.id, mapCard(c)]));
  for (const [id, info] of topics) if (missing.has(info.topic)) {
    topics.set(id, {...info, role:'待核', representation:'未知', goal:'', match:''});
  }
  const rows = cards.map(card => {
    const {id, title} = card;
    const node = index.get(id), prior = old.get(id), info = topics.get(id);
    const {foundation} = assessFoundation(id, index, topics);
    const shared = overlaps(node, index, dedup);
    const uses = new Set(node.uses);
    for (const source of shared) uses.delete(source);
    const {transfer} = noTransfer ? {transfer:'未知'} : assessTransfer(id, index, topics, uses);
    const input = {...info, foundation, transfer, task:prior.task, parents:node.parents.size};
    // 无教材证据时不给出新评级。对照时另外统计受影响的上游卡。
    const result = info.role === '待核'
      ? {support:null, synthesis:null, basic:null, base:null, exam:null} : rate(input);
    return {id, title, ...input, shared, old:prior.base, oldExam:prior.exam,
      oldPath:prior.basePath, oldExamPath:prior.examPath, ...result};
  });
  const summary = {};
  for (const mode of ['base','exam']) {
    const main = new Set(rows.filter(x => x[mode] >= 4).map(x => x.id));
    const direct = main.size;
    for (const id of main) for (const j of index.get(id).parents) main.add(j);
    for (const x of rows) x[mode+'Path'] = x[mode] == null ? '待核' : x[mode] >= 4 ? '直接' : main.has(x.id) ? '前置' : '未选';
    summary[mode] = {byStarsFromOne:[1,2,3,4,5].map(n => rows.filter(x => x[mode] === n).length),
      direct, withPrerequisites:main.size};
  }
  const count = check => rows.filter(check).length;
  summary.roles = Object.fromEntries(['直接','部分','辅助','待核'].map(k => [k,count(x => x.role === k)]));
  summary.core = {support:count(x => x.support), synthesis:count(x => x.synthesis),
    both:count(x => x.support && x.synthesis), added:count(x => x.base === 5 && x.old < 5),
    removed:count(x => x.old === 5 && x.base != null && x.base < 5)};
  return {rows, summary};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = joint();
  console.log(JSON.stringify(process.argv.includes('--json') ? result : result.summary, null, 2));
}
