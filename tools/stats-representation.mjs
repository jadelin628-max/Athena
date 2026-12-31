// 离线试点。只用教材、题面和直接关系，不读取星级、题库频次或对照名单。
import { readFileSync } from 'node:fs';
import { matchTopic } from './stats-pilot-topics.mjs';

const text = readFileSync(new URL('../docs/refs/stats-textbook.md', import.meta.url), 'utf8');
export const sections = new Map();
for (const line of text.split('### 2.2 ')[0].split('\n')) {
  const [, , , , heading, topics] = line.split('|').map(s => s.trim());
  const parts = heading?.match(/^(\d+\.\d+) (.+)$/);
  if (parts && topics) sections.set(parts[1], {heading: parts[2], topics});
}
if (sections.size !== 43) throw new Error('统计教材索引变动，请复核章节解析');

export function normalize(s) {
  return s.replace(/[\s$]/g, '').replace(/边际/g, '边缘').replace(/极大似然/g, '最大似然')
    .replace(/分布列/g, '分布律').replace(/卡方/g, 'χ²').replace(/数学期望/g, '期望')
    .replace(/的(?:定义|概念|形式|条件与结论|求解|思想|基本思想)$/g, '')
    .replace(/的/g, '');
}

// 只看相邻两层，避免把整科远端依赖都算成局部的主题支撑。
function nearby(index, id, direction) {
  const direct = index.get(id)[direction];
  const ids = new Set(direct);
  for (const j of direct) for (const k of index.get(j)[direction]) ids.add(k);
  ids.delete(id);
  return ids;
}

export function identifyTopics(cards, index, cats) {
  const result = new Map(cards.map(c => [c.id, matchTopic(c)]));
  const topicCount = ids => new Set([...ids].map(j => result.get(j).topic)).size;
  for (const {id, title, cat, front, back} of cards) {
    const item = result.get(id);
    const section = sections.get(item.topic);
    const heading = section?.heading ?? item.topic.split('·').at(-1);
    const name = normalize(title);
    const heads = [heading, cats[cat]].flatMap(h => [h, ...h.split(/[与及、]/)]).map(normalize);
    const named = name.length >= 2 && heads.includes(name);
    const listed = !!section && name.length >= 2 && normalize(section.topics).includes(name);
    const {children, parents} = index.get(id);
    const downstream = topicCount(nearby(index, id, 'children'));
    const upstream = topicCount(nearby(index, id, 'parents'));
    const local = [...children].filter(j => result.get(j).topic === item.topic).length;
    const reasons = [];
    if (item.representation === '中') {
      if (named) reasons.push('教材标题');
      if (listed && (downstream >= 2 || local >= 2)) reasons.push('教材列举且支撑多处');
      if (downstream >= 3 && children.size >= 2 && /定义|概念|什么|如何理解|如何解释/.test(title + front))
        reasons.push('跨主题的基本概念');
    }
    // 步骤数量本身不代表核心。检验是否从目标出发，选择方法并检查或解释结果。
    const method = /流程|步骤|选型|套路|技巧/.test(title);
    const decisions = [/选|判断|确定|识别|区分/, /条件|假设|已知|未知|分布|参数/,
      /检查|验证|解释|结论|拒绝|检验结果|适用|反解|判断结果/].filter(re => re.test(back)).length;
    if (method && section && parents.size >= 2 && upstream >= 2 &&
        decisions === 3 && !/套路|技巧|选型/.test(title)) reasons.push('跨主题综合方法');
    Object.assign(item, {heading, named, listed, local, downstream, upstream, method, decisions, reasons});
    if (reasons.length) item.representation = '高';
  }
  return result;
}
