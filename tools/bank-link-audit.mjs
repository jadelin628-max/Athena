/*
 * 题库 ↔ 知识点关联审计（只读 → 输出建议）
 * 规则：用卡片标题派生关键词，在题干 + 答案里找「明确出现」的知识点。
 * 输出：每题的候选补充 tag、零引用卡覆盖情况、样例。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBJECTS = ['econ', 'stats', 'math3'];

// 少量别名：标题里带公式/缩写、题干通常用中文别称
const ALIAS = {
  pd12: ['成本最小化', '成本最小化条件', '既定产量下成本最小'],
  pd11: ['等成本线', '等成本'],
  pd15: ['扩展线'],
  pd07: ['边际技术替代率', 'MRTS'],
  pd05: ['MP 与 AP', 'MP与AP', '边际产量与平均产量', '平均产量'],
  te10: ['替代弹性'],
  ct06: ['MC 与 AC', 'MC与AC', '边际成本与平均成本'],
  ct07: ['MC 与 AVC', '边际成本与平均可变成本'],
  ct13: ['短期成本函数', '短期总成本', 'STC'],
  ct14: ['停业', '停止生产', '停产', 'P<AVC', '低于平均可变成本'],
  ct15: ['盈亏平衡', '收支相抵', '保本', '经济利润为零'],
  ct01: ['总成本', '固定成本与可变成本', 'TFC', 'TVC'],
  rv02: ['平均收益', 'AR'],
  rv04: ['利润最大化', '经济利润'],
  rv11: ['继续生产', '停产', 'P≥AVC'],
  cu03: ['边际效用递减', '边际效用'],
  cu04: ['拉格朗日乘子', '拉格朗日'],
  cu30: ['补偿变化', 'CV'],
  cu33: ['斯勒茨基替代效应', '斯勒茨基'],
  rv10: ['生产者剩余'],
  cu11: ['消费者剩余'],
  cu34: ['劳动供给', '闲暇', '劳动-闲暇'],
  cu35: ['劳动供给', '工资率'],
  wf04: ['帕累托最优', '契约曲线'],
  wf06: ['帕累托最优', '帕累托效率'],
  wf09: ['福利经济学第一定理', '第一定理'],
  wf10: ['福利经济学第二定理', '第二定理'],
  wf20: ['比较优势', '机会成本'],
  mk02: ['水平需求曲线', '厂商面临的需求曲线', '价格接受者'],
  mk08: ['勒纳指数', '勒纳'],
  mk16: ['垄断竞争', '超额利润为零'],
  mk24: ['赫芬达尔', 'HHI'],
  gm24: ['无名氏定理', 'Folk', '无限次重复'],
  xr03: ['拍卖'],
  'xr03-2': ['收益等价'],
  fl08: ['科斯定理', '科斯'],
  fl17: ['搭便车', '公共品'],
  ec09: ['拉姆塞定价', '拉姆塞'],
  un03: ['风险厌恶', '风险规避', '凹效用'],
  un13: ['一阶随机占优', '随机占优'],
  we04: ['经济租金', '准租金'],
  'we15-2': ['赫芬达尔', 'HHI', '利润—销售比'],
  ad11: ['目击证人', '围观'],
  'ad11-3': ['围观者困境'],
  ct18: ['沉没成本'],
  te11: ['价格管制', '税收归宿', '补贴'],
  te12: ['逆向选择', '道德风险', '信息不对称'],
  te13: ['跨期消费', '费雪分离'],
  el09: ['富有弹性', '缺乏弹性', '单位弹性', '完全无弹性', '弹性分类'],
  el12: ['交叉弹性', '替代品', '互补品'],
  el19: ['市场需求曲线', '折点'],
  el20: ['税负', '税收归宿'],
  ta01: ['预算线', '角点解'],
  ta02: ['成本最小化', '条件要素需求', '固定比例'],
  ta03: ['垄断', '寡头', '定价'],
  'ta03-2': ['勒纳', '加成'],
  'te10-2': ['替代弹性', '规模弹性'],
  'te10-3': ['替代弹性'],
  gm21: ['先动', '序贯'],
  'gm21-2': ['进入博弈', '进入'],
  'gm21-3': ['先动优势', '先动者'],
  'cu04-q2': ['拉格朗日乘子', '乘子'],
  'cu10-q2': ['角点解', '角点'],
  'fl12-q2': ['逆向选择', '道德风险'],
  'te01-q2': ['角点解', '效用最大化'],
  'un03-q2': ['风险厌恶', '风险规避', '凹效用'],
  'un03-q3': ['风险厌恶', '风险规避'],
  'xr03-2-q2': ['共同价值', '赢家诅咒'],
  'te10-q2': ['替代弹性'],
  'te10-3-q2': ['规模报酬', '平均成本'],
  'ad11-q2': ['目击证人'],
  'ad11-3-q2': ['围观者困境'],
  'ct18-q2': ['沉没成本'],
  'el19-q2': ['市场需求曲线', '折点'],
  'el20-q2': ['税负', '税收归宿'],
  'fl17-q2': ['搭便车'],
  'fl17-2': ['搭便车'],
  'fl17-2-q2': ['搭便车', '行动概率'],
  'fl17-3': ['搭便车', '递增收益'],
  'fl17-3-q2': ['搭便车', '递增收益'],
  'we17-q2': ['限价', '垄断'],
  we05: ['长期行业供给', '行业供给'],
  we03: ['多工厂', '跨工厂'],
  mk36: ['掠夺性定价', '掠夺'],
  mk27: ['捆绑'],
  mk13: ['自然垄断'],
  ec05: ['搜寻', '匹配'],
  ec06: ['效率工资'],
  fl15: ['信号传递', '信号'],
  fl16: ['公共品', '公共物品'],
  fl18: ['信贷配给'],
  gm14: ['信号博弈'],
  we10: ['教育信号', '斯宾塞'],
  ad10: ['信息甄别'],
  ec03: ['委托代理', '线性契约'],
  ec04: ['委托代理', '风险厌恶'],
  ad09: ['机制设计', '保留价'],
  'ad09-2': ['保留价'],
  we11: ['赢家诅咒', '共同价值']
};

// 人工确认过语义的别名：命中也算（其余别名只作提示，不自动采用）
const TRUSTED_ALIAS = new Set(['pd12','pd11','pd18','pd15','pd07','pd05','ct01','ct13','ct14','ct15','rv02','rv04','rv11','cu03','cu34','cu35','el09','el12','wf06','wf20','mk02','mk16','gm24','we04','ta01-2','ta02','ta02-2','te10-3','we15-2','ct18','fl17','fl17-2','fl17-3','ad11','ad11-3','xr03-2','te12','te13','te11']);

const GENERIC = new Set(['定义', '含义', '性质', '条件', '关系', '影响', '计算', '模型', '函数', '曲线', '理论', '应用', '公式', '方法', '流程', '区别', '比较', '分析', '求解', '如何', '什么', '为什么', '常见', '基本', '一般', '最优', '均衡']);

function load(sid, file, key) {
  const sb = { window: {} };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', file), 'utf8'), sb, { filename: file });
  return key ? sb.window[key] : sb.window;
}

function canonTitle(card) {
  const t = String(card.title || '');
  if (/\$[^$]*\$/.test(t)) return '';
  return t.replace(/[（(][^）)]*[）)]/g, ' ').replace(/\s+/g, ' ').trim();
}
function keysOf(card) {
  const title = String(card.title || '');
  const hadMath = /\$[^$]*\$/.test(title);
  const plain = title.replace(/\$[^$]*\$/g, ' ').replace(/\\[a-zA-Z]+/g, ' ');
  const out = new Set();
  const clean = plain.replace(/[（(][^）)]*[）)]/g, ' ').replace(/\s+/g, ' ').trim();
  // 全标题优先；标题里有公式时，剥掉公式后的残句往往太泛（「效用函数」），不单独当关键词
  if (!hadMath && clean.length >= 3 && clean.length <= 16 && !GENERIC.has(clean)) out.add(clean.replace(/\s+/g, ''));
  // 长标题只按分隔符拆，不从「的 / 与 / 和」切——那会把「市场需求曲线的横向加总」
  // 拆成「市场需求曲线」，到处误挂
  clean.split(/[·：:，,。；;、\s]+/).forEach(function (s) {
    s = s.trim();
    if (s.length >= 6 && s.length <= 14 && !GENERIC.has(s)) out.add(s);
  });
  (ALIAS[card.id] || []).forEach(function (s) { out.add(s); });
  return Array.from(out).sort(function (a, b) { return b.length - a.length; });
}

const report = { subjects: {}, samples: [], uncovered5: {}, proposals: {} };
for (const sid of SUBJECTS) {
  const S = load(sid, sid + '.js') && null;
  const sb = { window: { SUBJECTS: {} } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', sid + '.js'), 'utf8'), sb);
  const subj = sb.window.SUBJECTS[sid];
  const bank = load(sid, 'bank_' + sid + '.js', 'BANK')[sid];
  const byId = new Map(subj.DATA.map(function (c) { return [c.id, c]; }));
  // 关键词表：先统计每个 key 被几张卡使用；多卡共用的前缀（如「需求价格弹性」）一律丢弃
  const keyOwner = {};
  subj.DATA.forEach(function (c) {
    keysOf(c).forEach(function (k) { (keyOwner[k] = keyOwner[k] || []).push(c.id); });
  });
  const textAll = bank.questions.map(function (q) { return String(q.stem) + String(q.answer); });
  const keyDf = {};
  Object.keys(keyOwner).forEach(function (k) {
    keyDf[k] = textAll.filter(function (t) { return t.indexOf(k) >= 0; }).length / Math.max(1, textAll.length);
  });
  const before = {};
  for (const q of bank.questions) for (const t of q.tags || []) {
    const id = String(t).includes(':') ? String(t).split(':')[1] : String(t);
    if (byId.has(id)) before[id] = (before[id] || 0) + 1;
  }
  const after = Object.assign({}, before);
  const additions = [];
  for (const q of bank.questions) {
    const text = String(q.stem) + '\n' + String(q.answer) + '\n' + (Array.isArray(q.options) ? q.options.join(' ') : '');
    const existing = new Set((q.tags || []).map(function (t) { return String(t).includes(':') ? String(t).split(':')[1] : String(t); }));
    const cand = [];
    for (const c of subj.DATA) {
      const aliases = ALIAS[c.id] || [];
      const keys = keysOf(c).filter(function (k) {
        if (aliases.indexOf(k) >= 0) return keyDf[k] <= 0.35;          // 人工别名优先，只挡极端高频
        if (keyOwner[k] && keyOwner[k].length > 1) return false;      // 多卡共用的词不当锚点
        if (keyDf[k] > 0.25 && k !== c.title) return false;           // 超过 1/4 题目都出现的词太泛
        return true;
      });
      let hit = null, best = 0;
      for (const k of keys) {
        const n = text.split(k).length - 1;
        if (n > 0 && k.length > best) { best = k.length; hit = k; }
      }
      if (!hit || existing.has(c.id)) continue;
      cand.push({ id: c.id, title: c.title, key: hit, len: hit.length, star: (subj.META[c.id] || [3])[0], strong: hit === canonTitle(c) });
    }
    cand.sort(function (a, b) { return b.len - a.len || b.star - a.star || a.id.localeCompare(b.id); });
    // 只采用「规范标题逐字出现」的强匹配；别名留给人工补丁（歧义词太多，自动挂会误伤）
    // pd03「平均产量」在渔业题里指「每箱平均产量」，与生产函数的 AP 不是一回事，排除自动匹配
    const NO_AUTO = { pd03: 1 };
    const picked = cand.filter(function (x) { return x.strong && !NO_AUTO[x.id]; }).slice(0, 4);
    if (picked.length) {
      additions.push({ qid: q.id, tags: picked.map(function (x) { return x.id; }), why: picked.map(function (x) { return x.id + '←' + x.key + (x.strong ? '' : '~') ; }) });
      picked.forEach(function (x) { after[x.id] = (after[x.id] || 0) + 1; });
    }
  }
  const ids = subj.DATA.map(function (c) { return c.id; });
  const zeroBefore = ids.filter(function (id) { return !before[id]; }).length;
  const zeroAfter = ids.filter(function (id) { return !after[id]; }).length;
  const addCount = additions.reduce(function (a, x) { return a + x.tags.length; }, 0);
  report.subjects[sid] = { cards: ids.length, zeroBefore: zeroBefore, zeroAfter: zeroAfter, addCount: addCount, questions: bank.questions.length, questionsTouched: additions.length, strong: additions.reduce(function (a, x) { return a + x.why.filter(function (w) { return w.indexOf('~') < 0; }).length; }, 0) };
  report.uncovered5[sid] = subj.DATA.filter(function (c) { return !after[c.id] && (subj.META[c.id] || [3])[0] === 5; }).map(function (c) { return c.id + ':' + c.title; });
  report.proposals[sid] = additions;
  report.patch = report.patch || {};
  report.patch[sid] = additions.reduce(function (o, x) { o[x.qid] = x.tags; return o; }, {});
  if (sid === 'econ') {
    report.samples = additions.slice(0, 20).map(function (x) {
      const q = bank.questions.find(function (y) { return y.id === x.qid; });
      return { qid: x.qid, stem: String(q.stem).replace(/\s+/g, ' ').slice(0, 70), add: x.why };
    });
  }
}
fs.writeFileSync(path.join(ROOT, 'backup/scratch/t234-proposals.json'), JSON.stringify(report, null, 1), 'utf8');
fs.writeFileSync(path.join(ROOT, 'backup/scratch/t234-patch-auto.json'), JSON.stringify(report.patch, null, 1), 'utf8');
console.log(JSON.stringify({ subjects: report.subjects, uncovered5: report.uncovered5, samples: report.samples }, null, 1));
