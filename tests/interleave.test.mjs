import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import {
  DISCRIM_TAGS, MAX_CLUSTER, buildClusters, interleaveRelated,
  cueLeak, pilotSignal
} from '../src/interleave.mjs';
import {
  bareTex, balanceTex, safeCut, splitOutsideMath, exampleCue
} from '../tools/schema-v2.mjs';
import {
  VIEW_LABELS, VIEWS as QUESTION_VIEWS,
  buildQuestion, applyViewResult, selectView
} from '../src/question.mjs';
import {
  ACTIVE_KEY, SOURCE_WEIGHT, activeQueueSort, queueAdd, queueRemove, queueSeed,
  queueIds, mergeQueues, syncActiveIntoDeck, retentionBand, normalQueueCompare
} from '../src/queues.mjs';


const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
// 源码级反证只扫可执行代码，避免把「历史说明」注释里的旧名称误判成仍在实现。
const codeOnly = (s) => s
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '')).join('\n');

test('辨析标签只包含 同类/对比（类比已并入同类）', () => {
  assert.deepEqual(DISCRIM_TAGS, { '同类': 1, '对比': 1 });
});

test('buildClusters 把辨析相关的卡聚成同簇，无关联的各自成簇', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const rel = {
    a: [{ to: 'b', tag: '同类' }],
    b: [{ to: 'c', tag: '对比' }],   // a-b-c 连成一片
    d: [{ to: 'e', tag: '相关' }],   // 「相关」不参与辨析聚类
    e: [{ to: 'f', tag: '前置' }]    // 「前置」也不参与
  };
  const clusters = buildClusters(ids, rel);
  const clusterOfA = clusters.find((cl) => cl.indexOf('a') !== -1);
  assert.ok(clusterOfA, 'a 应在某个簇中');
  assert.deepEqual(clusterOfA.slice().sort(), ['a', 'b', 'c']);
  // d、e、f 都应各自成簇（相关/前置都不聚类）
  const clusterOfD = clusters.find((cl) => cl.indexOf('d') !== -1);
  const clusterOfE = clusters.find((cl) => cl.indexOf('e') !== -1);
  const clusterOfF = clusters.find((cl) => cl.indexOf('f') !== -1);
  assert.notEqual(clusterOfD, clusterOfE);
  assert.notEqual(clusterOfE, clusterOfF);
});

test('interleaveRelated 输出是输入的排列，且同簇卡片相邻出现', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const rel = {
    a: [{ to: 'b', tag: '同类' }],
    c: [{ to: 'f', tag: '对比' }]
  };
  const catOf = function (id) { return ({ a: 'X', b: 'X', c: 'Y', d: 'Y', e: 'Z', f: 'Y' })[id]; };
  const out = interleaveRelated(ids, rel, catOf);
  assert.deepEqual(out.slice().sort(), ids.slice().sort());
  assert.equal(Math.abs(out.indexOf('a') - out.indexOf('b')), 1);
  assert.equal(Math.abs(out.indexOf('c') - out.indexOf('f')), 1);
});

test('interleaveRelated 空输入与无辨析关系时安全', () => {
  assert.deepEqual(interleaveRelated([], {}, () => '?'), []);
  const ids = ['a', 'b', 'c'];
  const out = interleaveRelated(ids, {}, () => '?');
  assert.deepEqual(out.slice().sort(), ids.slice().sort());
});

test('interleaveRelated 大簇切成小段（≤MAX_CLUSTER）', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  const rel = {};
  for (let k = 0; k < 7; k++) rel[ids[k]] = [{ to: ids[k + 1], tag: '同类' }]; // a..h 连成 8 卡大簇
  const catOf = (id) => (id === 'i' || id === 'j') ? 'Y' : 'X';
  const out = interleaveRelated(ids, rel, catOf);
  assert.deepEqual(out.slice().sort(), ids.slice().sort());
  const xSet = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
  let maxRun = 0, run = 0;
  for (const id of out) {
    if (xSet.has(id)) { run++; maxRun = Math.max(maxRun, run); }
    else run = 0;
  }
  assert.ok(maxRun <= MAX_CLUSTER, `同类大簇连续段应≤${MAX_CLUSTER}，实际 ${maxRun}`);
});

// ==================== T181 试点护栏（追加在文件末尾，避免文档锚点漂移） ====================
const PILOT_IDS = [
  'lim01', 'lim02', 'lim03', 'lim04', 'lim05', 'lim06', 'lim07', 'lim08',
  'lim09', 'lim10', 'lim11', 'lim12', 'lim13', 'lim14', 'lim15', 'lim16',
  'lim17', 'ext02', 'ext03', 'ext04', 'gx04', 'gx09', 'gx10', 'tp01'
];


test('T196 源码级反证：线索阶梯与模块体系整体删除，自由回忆是唯一提取方式', () => {
  const q = read('src/question.mjs');
  const browse = read('src/browse.mjs');
  const wrong = read('src/wrong.mjs');
  const actions = read('src/actions.mjs');
  const schema = read('tools/schema-v2.mjs');
  assert.ok(!q.includes('STRUCT_MODULES') && !q.includes('normalizeStruct') && !q.includes('parseBackModules'),
    '提问引擎不得残留 struct 模块 / 归一化 / back 解析');
  assert.ok(!browse.includes('moduleList('), '学习页不得再按模块分块渲染答案');
  assert.ok(!codeOnly(schema).includes('buildStruct') && !codeOnly(schema).includes('validateStruct'),
    '规范工具的可执行代码不得再承载结构派生 / 校验');
  assert.ok(!q.includes('buildHints') && !q.includes('hintLadder') && !q.includes('HINT_EXCLUDE'),
    '提问引擎不得再生成线索阶梯 / 线索排除表');
  assert.ok(!browse.includes('data-action="hint"') && !browse.includes('hint-ladder'),
    '学习页不得再有线索按钮与线索阶梯容器');
  assert.ok(!wrong.includes('splitWrongSteps') && !wrong.includes('whint'),
    '错题页不得再有逐步揭示');
  assert.ok(!actions.includes("case 'hint'"), '线索动作分发已删除');
  assert.ok(!q.includes('choicesAfterHint') && !actions.includes("case 'qchoice'"),
    '候选项框架与选择题动作已删除');
  assert.deepEqual(QUESTION_VIEWS, ['recall'], 'VIEWS 恒为 recall');
  assert.deepEqual(VIEW_LABELS, { recall: '独立回忆' }, '只有独立回忆一种标签');
  assert.deepEqual(Object.keys(VIEW_LABELS), ['recall'], '标签表只有一项');
});

test('T195 interleaveRelated 五参版（typeOf）输出仍是输入的排列', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const rel = { a: [{ to: 'b', tag: '同类' }], c: [{ to: 'd', tag: '对比' }] };
  const catOf = () => 'X';
  const keyOf = (id) => 'X|' + (id < 'd' ? '甲' : '乙');
  const typeOf = (id) => (id === 'b' || id === 'd') ? 'formula' : 'concept';
  const out = interleaveRelated(ids, rel, catOf, keyOf, typeOf);
  assert.deepEqual(out.slice().sort(), ids.slice().sort(), '五参版仍是输入的排列');
  assert.equal(new Set(out).size, ids.length, '不丢卡不重复');
});

test('T195 反预热分组键是 cat|ctype|prefix 三段', () => {
  const browse = read('src/browse.mjs');
  const begin = browse.indexOf('function pilotPreheatKey(');
  const end = browse.indexOf('function interleaveByIds(');
  assert.ok(begin > 0 && end > begin, 'pilotPreheatKey 与 interleaveByIds 必须接线');
  const fn = browse.slice(begin, end);
  assert.equal((fn.match(/'\|'/g) || []).length, 2, '分组键含两个分隔符，即三段');
  assert.ok(fn.includes('catOfId(id)') && fn.includes('cardTypeFor(id)') && fn.includes('prefix'),
    '三段依次为章节 / 卡片类型 / 检索短语前缀');
  assert.match(browse, /interleaveRelated\(ids, REL, catOfId, pilotPreheatKey, cardTypeFor\)/,
    '五参版交错要接通类型谓词');
});

test('T181 cueLeak：旧式「front 抄了 back 左半」必须判红，纯中文不变量判绿', () => {
  const oldFront = '重要极限：$$\\lim_{x\\to 0}\\frac{\\sin x}{x}$$';
  const oldBack = '$$\\lim_{x\\to 0}\\frac{\\sin x}{x}=1$$';
  assert.equal(cueLeak(oldFront, oldBack), true, '旧 lim01 式正面必须判红');
  assert.equal(cueLeak('第一重要极限：正弦函数与自变量的比值', '条件：x 趋于 0 且按弧度制。'), false);
  assert.equal(cueLeak('短', '也短'), false, '短文本不误判');
});

test('T181 试点 24 张：id/cat 不变、正面不泄漏结论、四分区已清除', () => {
  const sandbox = { window: {}, String, Math, console, Number, Object, Array };
  vm.createContext(sandbox);
  vm.runInContext(read('data/math3.js'), sandbox, { filename: 'math3.js' });
  const DATA = sandbox.window.SUBJECTS.math3.DATA;
  const byId = Object.fromEntries(DATA.map((c) => [c.id, c]));
  for (const id of PILOT_IDS) {
    const c = byId[id];
    assert.ok(c, id + ' 试点卡必须仍存在（不得改 id）');
    assert.equal(c.cat, 'limit', id + ' 应仍在 limit 章');
    assert.equal(cueLeak(c.front, c.back), false, id + ' front 泄漏了 back 的结论片段');
    assert.notEqual(c.title, c.front, id + ' title 与 front 重复');
    assert.ok(!/条件：|触发：|易混：|边界：/.test(c.back), id + ' 四分区已清除');
  }
  assert.equal(DATA.length, JSON.parse(read('content/subjects/math3.json')).DATA.length, '数三卡片与内容源一致');
  // 反证：全库仍有非试点卡命中 cueLeak，说明判据不是恒真的空守卫
  const hits = DATA.filter((c) => cueLeak(c.front, c.back)).length;
  assert.ok(hits > 0, '判据应能判红其他卡，不能是恒 true/false 的空守卫');
});

test('T195 pilotSignal：形状固定、无提示级数、不携带 FSRS 状态字段', () => {
  const s = pilotSignal('lim01', 2, 5, -3);
  assert.deepEqual(Object.keys(s).sort(), ['id', 'ms', 'r', 't']);
  assert.equal(s.id, 'lim01');
  assert.equal(s.r, 2);
  assert.equal(s.ms, 5);
  assert.equal(s.t, 0, '负时间夹到 0');
  assert.equal(pilotSignal('x', 9, 0, 123).r, -1, '非法评分档必须归一化');
  for (const k of ['hint', 'hintLevel', 'diff', 'stab', 'due', 'state', 'ivl']) {
    assert.ok(!(k in s), '信号不得携带 ' + k);
  }
  const il = read('src/interleave.mjs');
  const body = il.slice(il.indexOf('function pilotSignal('), il.indexOf('export {'));
  assert.ok(!/hint/i.test(body), '信号构造不得再引用提示级数');
});

test('T181 反预热：默认按章节行为不变，传 keyOf 时同模板不连排', () => {
  const ids = ['a', 'b', 'c', 'd'];
  const rel = {};
  const catOf = () => 'X';
  const plain = interleaveRelated(ids, rel, catOf);
  assert.deepEqual(plain.slice().sort(), ids.slice().sort());
  const keyOf = (id) => (id === 'a' || id === 'c') ? 'X|求极限' : 'X|定理';
  const keyed = interleaveRelated(ids, rel, catOf, keyOf);
  assert.deepEqual(keyed.slice().sort(), ids.slice().sort(), '自定义分组键仍是输入的排列');
  assert.ok(Math.abs(keyed.indexOf('a') - keyed.indexOf('c')) > 1,
    '同模板前缀的两张卡不应相邻：' + keyed.join(','));
  assert.ok(Math.abs(keyed.indexOf('b') - keyed.indexOf('d')) > 1,
    '另一组的两张卡也不应相邻：' + keyed.join(','));
});

test('T181 红线（源码级反证）：本地信号不进 DB / 云同步载荷 / FSRS 输入', () => {
  const browse = read('src/browse.mjs');
  const wrong = read('src/wrong.mjs');
  const sync = read('src/sync.mjs');
  const store = read('src/store.mjs');
  const fsrs = read('src/fsrs-core.mjs');
  assert.ok(browse.includes('athena_pilot_signals_v1'), '本地信号独立键必须存在');
  assert.ok(/localStorage\.setItem\(PILOT_SIGNAL_KEY/.test(browse), '信号必须只写独立 localStorage 键');
  for (const [name, src] of [['sync.mjs', sync], ['store.mjs', store], ['fsrs-core.mjs', fsrs]]) {
    assert.ok(!src.includes('athena_pilot_signals_v1'), name + ' 不得引用本地信号键（会被同步/进算法）');
    assert.ok(!src.includes('pilotSignalSave'), name + ' 不得写入信号');
  }
  assert.ok(!/hintLevel|pilotSignal|athena_pilot/.test(fsrs), 'FSRS 内核不得引用提示级数 / 信号');
  assert.ok(!/applyRating\([^)]*hintLevel/.test(browse), '卡片评分不得把 hintLevel 传进 FSRS');
  assert.ok(!/applyRatingToWrongCard\([^)]*hintLevel/.test(wrong), '错题评分不得把 hintLevel 传进 FSRS');
});

test('T187 错题页接线：二元判定、两阶段重做、关联卡自选、算错不提权', () => {
  const wrong = read('src/wrong.mjs');
  const actions = read('src/actions.mjs');
  const browse = read('src/browse.mjs');
  assert.ok(/rel-box' \+ \(view\.rel \? '' : ' hidden'\)/.test(wrong), '关联知识点在独立尝试前必须隐藏');
  assert.ok(/rating' \+ \(view\.rating \? '' : ' hidden'\)/.test(wrong), '评分栏必须等核对完成才出现');
  for (const a of ['wreveal', 'wok', 'wretry', 'wconfirm', 'wpick', 'wpicknext', 'wrate']) {
    assert.ok(actions.includes("case '" + a + "'"), '动作表缺少 ' + a);
  }
  assert.ok(wrong.includes("'做对了'") && wrong.includes("'做错了'"), '看完答案后必须有客观二元判定');
  assert.ok(!/'不确定'|'低信心'/.test(wrong), '不得保留「不确定」中间态');
  assert.ok(wrong.includes('wrongLinkSuggestions') && wrong.includes('wrong-link-chip'), '必须给出建议关联卡并让用户勾选');
  assert.ok(wrong.includes("'wrong-pick-stage'") && wrong.includes("'wpicknext'"),
    'T190 第 7 条：自选知识点是独立一步，有专属容器与确认动作');
  assert.ok(wrong.includes('wrong-link-search'), '自选环节要能搜索本科任意知识点，不只有建议清单');
  assert.ok(/r === 2 \? \[\]/.test(wrong), '算错不得关联知识点');
  assert.ok(wrong.includes("from: 'wrong:' + wid"), '入队要能回溯到题目');
  assert.ok(wrong.includes('wrongDeck.push(wid)'), '不会/思路错本轮稍后再出现一次');
  assert.ok(browse.includes('wrongCauseFor(id)') && browse.includes('wrongCauseClear(id)'), '错因必须接到提问视图且用过即清');
  for (const label of ["'不会'", "'思路错'", "'算错'"]) {
    assert.ok(wrong.includes("mk(" + label), '三档错因评分标签缺失：' + label);
  }
  assert.ok(!wrong.includes("mk('会做对'"),
    'T190 第 7 条：第一阶段「做对了」已包含正确档，重做后不得再出现「会做对」');
  assert.ok(!/mk\('低信心'|mk\('第[五六]档'/.test(wrong), '不得新增评分档');
  assert.ok(!browse.includes('q.hintLadder') && !browse.includes('hintLevel')
    && !browse.includes("'hint-ladder'"), '学习页不得再渲染线索阶梯');
  assert.ok(!actions.includes("case 'hint'") && !actions.includes("case 'qchoice'"),
    '线索与选择题作答动作都已删除');
  assert.ok(!wrong.includes('whint') && !wrong.includes('splitWrongSteps'), '错题页没有逐步揭示');
  assert.ok(!browse.includes('use-box') && !browse.includes('mnem-box') && !browse.includes('pitfall-box'),
    '答案侧文本没有独立容器');
});

test('T195 全库数据与五科程序卡：卡片数、ctype 与内容卫生', () => {
  for (const sid of ['math3','econ','stats']) {
    const sb = { window: { SUBJECTS: {} }, String, Math, console, Date, Number, Object, Array };
    vm.createContext(sb);
    vm.runInContext(read('data/' + sid + '.js'), sb);
    assert.deepEqual(Array.from(sb.window.SUBJECTS[sid].DATA,c=>c.id), JSON.parse(read('content/subjects/'+sid+'.json')).DATA.map(c=>c.id), sid+' 卡片标识与源一致');
  }
  const prog = {
    corp: ['prg01', 'prg02'], inv: ['prg03', 'prg04'], mon: ['prg05', 'prg06'],
    fsa: ['prg07', 'prg08'], acct: ['prg09', 'prg10']
  };
  const allIds = [];
  for (const [sid, ids] of Object.entries(prog)) {
    const sb = { window: { SUBJECTS: {} }, String, Math, console, Date, Number, Object, Array };
    vm.createContext(sb);
    vm.runInContext(read('data/' + sid + '.js'), sb);
    const typed = sb.window.SUBJECTS[sid].DATA.filter((c) => c.ctype === 'procedure');
    assert.equal(typed.map((c) => c.id).join(','), ids.join(','), sid + ' 两张显式程序卡');
    for (const c of typed) {
      allIds.push(c.id);
      assert.ok(!/(?:19|20)\d{2}\s*年|第\s*\d+\s*题|故选|本题|第\s*2\s*问/.test(c.back),
        sid + '/' + c.id + ' back 不得夹带年份 / 题号 / 例题措辞');
    }
  }
  assert.deepEqual(allIds,
    ['prg01', 'prg02', 'prg03', 'prg04', 'prg05', 'prg06', 'prg07', 'prg08', 'prg09', 'prg10'],
    '十张程序卡 id 连续且唯一');
  const math3 = read('data/math3.js');
  const stats = read('data/stats.js');
  // `\not\to0` 在 String.raw 里是合法 LaTeX；破损形态是 \n 被转义吞掉后残留的裸串 ot\to0
  assert.ok(!/ot\\to0/.test(math3.replace(/\\not\\to0/g, '')), 'math3 不得残留 ot\\to0 破损串');
  assert.ok(!stats.includes('n\\ge35') && !stats.includes('n≥35'),
    'stats test17 的例题级算例（n≥35）已删');
});

function limCard() {
  const sb = { window: { SUBJECTS: {} }, String, Math, console };
  vm.createContext(sb);
  vm.runInContext(read('data/math3.js'), sb);
  return sb.window.SUBJECTS.math3.DATA.find((c) => c.id === 'lim01');
}

test('T196 单一路径：任意卡都走同一个 buildQuestion，题面恒为 front、答案恒为 back', () => {
  const plain = { id: 'p9', cat: 'x', title: '普通卡', front: '这是跨情景不变量', back: '$$x=1$$' };
  const q1 = buildQuestion(plain, 'recall');
  assert.equal(q1.view, 'recall');
  assert.equal(q1.label, VIEW_LABELS.recall);
  assert.equal(q1.prompt, plain.front, '题面就是正面问句');
  assert.equal(q1.reveal, plain.back, '答案一次给全 back 正文');
  assert.equal(q1.openRecall, true);
  assert.equal(q1.modules, undefined, '不产出模块数组');
  assert.equal(q1.hintLadder, undefined, '不产出线索阶梯');
  for (const v of ['recall', 'apply', 'guard', 'discriminate']) {
    assert.equal(buildQuestion(plain, v).view, 'recall', v + ' 一律降级到 recall');
  }
  const rich = limCard();
  const q2 = buildQuestion(rich, 'recall');
  assert.equal(q2.prompt, String(rich.front));
  assert.equal(q2.reveal, String(rich.back));
  assert.equal(q2.openRecall, true);
  assert.equal(q2.modules, undefined);
  assert.equal(q2.hintLadder, undefined);
  assert.equal(q2.struct, undefined, '返回值不携带 struct');
});

test('T196 只有 recall 一种：prompt 恒为 front、openRecall 为 true、答案区一次给全', () => {
  const card = limCard();
  const peer = { id: 'lim02', cat: 'limit', title: '重要极限 · tan x 与 x 之比', front: '另一个不变量', back: '另一个结论' };
  for (const v of ['recall', 'apply', 'guard', 'discriminate']) {
    const q = buildQuestion(card, v, { peers: [peer] });
    assert.equal(q.view, 'recall', v + ' 一律降级到 recall');
    assert.equal(q.label, VIEW_LABELS.recall, v + ' 标签恒为独立回忆');
    assert.equal(q.prompt, String(card.front), v + ' 题面恒为正面问句');
    assert.equal(q.reveal, String(card.back), v + ' 答案区一次给全 back');
    assert.equal(q.openRecall, true, v + ' 一律是开放式主动回忆');
    assert.equal(q.choices, undefined, v + ' 不产出候选项');
    assert.equal(q.correct, undefined, v + ' 不产出正确项');
    assert.equal(q.hintLadder, undefined, v + ' 不产出线索阶梯');
    assert.equal(q.modules, undefined, v + ' 不产出模块分块');
    assert.deepEqual(Object.keys(q).sort(), ['label', 'openRecall', 'prompt', 'reveal', 'view'],
      v + ' 返回形状固定为五字段');
  }
  assert.equal(selectView(card, { cards: {}, lastView: {} }, 'condition_miss'), 'recall',
    '错因定向数据不改提问方式');
});

test('T195 L2 状态：r>=2 累加独立提取 streak，提问方式恒为 recall', () => {
  let st = applyViewResult(null, 'lim01', 'recall', 2, 1000);
  assert.equal(st.cards.lim01.recall.streak, 1);
  st = applyViewResult(st, 'lim01', 'recall', 2, 2000);
  assert.equal(st.cards.lim01.recall.streak, 2);
  st = applyViewResult(st, 'lim01', 'recall', 1, 3000);
  assert.equal(st.cards.lim01.recall.streak, 0, '答错不能累加');
  assert.equal(st.lastView.lim01, 'recall');

  const card = limCard();
  for (const cause of [null, 'no_recognition', 'condition_miss', 'confused']) {
    assert.equal(selectView(card, { cards: {}, lastView: {} }, cause), 'recall', '错因不改提问方式');
    assert.equal(selectView(card, st, cause, 9000), 'recall', '见过多次也不切换情境');
  }
  assert.equal(selectView({ id: 'p9', front: 'x', back: 'y' }, null, 'no_recognition'), 'recall', '无结构卡也是 recall');
});

// ===== T186 / R4：双队列编排 =====

test('R4 激活队列：无条件优先、内部按来源权重与加入时间排序', () => {
  assert.deepEqual(mergeQueues(['a1', 'a2'], ['n1', 'a1', 'n2']), ['a1', 'a2', 'n1', 'n2'],
    '激活队列必须在最前，且普通队列里同 id 不重复');
  assert.deepEqual(mergeQueues([], ['n1', 'n2']), ['n1', 'n2'], '无激活项时原样返回普通队列（单一路径）');

  let st = null;
  st = queueAdd(st, 'math3', { id: 'x1', source: 'user', addedAt: 100 });
  st = queueAdd(st, 'math3', { id: 'x2', source: 'wrong', addedAt: 200 });
  st = queueAdd(st, 'math3', { id: 'x3', source: 'exam', addedAt: 150 });
  st = queueAdd(st, 'math3', { id: 'x4', source: 'foundation', addedAt: 300 });
  assert.equal(queueIds(st, 'math3').join(','), 'x2,x4,x3,x1',
    '顺序应为 新近错题 > 依赖入度 > 真题频次 > 自选');
  // 同 id 重复加入：只留一条，权重取较大者
  st = queueAdd(st, 'math3', { id: 'x1', source: 'wrong', addedAt: 999 });
  assert.equal(queueIds(st, 'math3').filter((x) => x === 'x1').length, 1);
  assert.equal(queueIds(st, 'math3')[0], 'x2');
  assert.equal(queueIds(st, 'math3', ['x1', 'x3']).join(','), 'x1,x3', '能过滤已不存在的卡；x1 已升权到错题来源故在前');
  st = queueRemove(st, 'math3', 'x3');
  assert.ok(queueIds(st, 'math3').indexOf('x3') < 0, '学完即出队');
  assert.deepEqual(activeQueueSort([]), []);
  assert.equal(SOURCE_WEIGHT.wrong > SOURCE_WEIGHT.foundation, true);
  assert.ok(ACTIVE_KEY.indexOf('athena_') === 0, '状态必须落独立本地键');
});

test('R4 A3/A4 预置：每科只种子一次，取候选表前列，不每次会话灌满', () => {
  const cand = [['c1', 200], ['c2', 150], ['c3', 100], ['c4', 50]];
  let st = queueSeed(null, 'econ', cand, 3, 1000);
  assert.equal(queueIds(st, 'econ').length, 3, '按数量取前列');
  assert.ok(queueIds(st, 'econ').indexOf('c4') < 0, '未入列的候选不进队列');
  const again = queueSeed(st, 'econ', cand, 3, 9000);
  assert.equal(again, st, '已种子的学科必须原样返回，不重复灌入');
  const other = queueSeed(st, 'stats', cand, 2, 2000);
  assert.equal(queueIds(other, 'stats').length, 2, '按学科独立种子');
  assert.equal(queueIds(other, 'econ').length, 3, '不影响其它学科');
});

test('R4 普通队列排序：到期优先 → 重要度降序 → 保留度升序', () => {
  assert.equal(retentionBand(20), 0);
  assert.equal(retentionBand(55), 1);
  assert.equal(retentionBand(90), 2);
  const ctx = {
    dueOf: (id) => ({ a: 100, b: 200, c: 100, d: 100, e: 100 })[id],
    masteryOf: (id) => ({ a: 50, b: 10, c: 30, d: 50, e: 70 })[id],
    starOf: (id) => ({ a: 5, b: 1, c: 1, d: 2, e: 5 })[id]
  };
  assert.ok(normalQueueCompare('a', 'b', ctx) < 0, '到期早的先');
  assert.ok(normalQueueCompare('a', 'c', ctx) < 0, '同到期日时重要度高的先（5★ 先于 1★）');
  assert.ok(normalQueueCompare('d', 'c', ctx) < 0, '重要度 2★ 先于 1★');
  assert.ok(normalQueueCompare('a', 'e', ctx) < 0, '同重要度时保留度低的先');
});

test('R4 源码级反证：队列状态只落本地，不改调度参数与云同步载荷', () => {
  const queues = read('src/queues.mjs');
  const browse = read('src/browse.mjs');
  const actions = read('src/actions.mjs');
  const build = read('tools/build.mjs');
  assert.ok(queues.includes("localStorage.setItem(ACTIVE_KEY"), '必须写独立本地键');
  for (const name of ['src/sync.mjs', 'src/fsrs-core.mjs', 'src/store.mjs', 'src/app.mjs']) {
    assert.ok(!read(name).includes('athena_active_queue_v1'), name + ' 不得引用激活队列本地键');
  }
  assert.ok(build.includes("'queues.mjs'"), 'queues.mjs 必须登记进 build');
  // T244：会话里只合并「本次确实要学」的队列成员（未学 / 到期），已学未到期的留在队列但不进会话
  assert.ok(browse.includes('deck = mergeQueues(activeInSession, normal)'), '会话必须合并双队列');
  assert.ok(browse.includes('activeInSession = activeIdsForUI.filter'), '队列成员必须先按「本次要不要学」筛一遍');
  assert.ok(browse.includes('function interleaveByRetention(ids)'), '普通队列必须按保留度分层');
  assert.ok(actions.includes("case 'activate'") && actions.includes("case 'deactivate'"), '自选升权动作必须接线');
  assert.ok(browse.includes('active-queue-badge'), '队列来源必须在界面可见');
});

test('T196 第 2 条：题面就是正面问句，开放式主动回忆，不靠候选项或线索泄露答案', () => {
  const card = limCard();
  const peer = { id: 'lim02', cat: 'limit', title: '重要极限 · tan x 与 x 之比', front: '另一个不变量', back: '另一个结论' };
  for (const v of QUESTION_VIEWS) {
    const q = buildQuestion(card, v, { peers: [peer] });
    assert.equal(q.openRecall, true, v + ' 必须标记为开放式主动回忆');
    assert.equal(q.choices, undefined, v + ' 不再产出候选项');
    assert.equal(q.correct, undefined, v + ' 不再产出正确项');
    assert.equal(q.hintLadder, undefined, v + ' 不再产出线索阶梯');
    assert.equal(q.modules, undefined, v + ' 不再产出模块分块');
    assert.equal(q.prompt, String(card.front), v + ' 题面就是正面问句');
    assert.ok(!/下列哪一项|下面哪一句|哪个选项是/.test(q.prompt), v + ' 题面不得是选择题措辞：' + q.prompt);
    assert.equal(q.reveal, String(card.back), v + ' 答案正文原样一次给全');
  }
  assert.equal(buildQuestion(card, 'recall').choices, undefined, '独立回忆本来就没有候选项');
});

test('T196 第 4 条源码级反证：线索与候选项框架已删除，答案一次给全，建构门槛保留', () => {
  const browse = read('src/browse.mjs');
  const q = read('src/question.mjs');
  const actions = read('src/actions.mjs');
  assert.ok(!browse.includes('question-choices') && !browse.includes('showChoices'),
    '学习页不得再有候选项容器与显示开关');
  assert.ok(!q.includes('choicesAfterHint') && !q.includes('q.choices') && !q.includes('correct:'),
    '提问引擎不得再产出候选项 / 正确项');
  assert.ok(!actions.includes("case 'qchoice'"), '选择题动作分发已删除');
  assert.ok(!browse.includes('data-action="hint"') && !browse.includes('展开一级表征线索'),
    '学习页不得再有线索按钮');
  assert.ok(!browse.includes('hint-ladder') && !browse.includes('hint-rung'),
    '学习页不得再有线索阶梯 DOM');
  assert.ok(!q.includes('buildHints') && !q.includes('HINT_EXCLUDE'), '提问引擎不得再生成线索');
  assert.ok(!browse.includes('moduleList(') && !browse.includes('struct-module-label')
    && !browse.includes('struct-module-item') && !browse.includes('structModuleEditor('),
  '答案区不得再按模块分块、不得再有模块编辑器');
  assert.ok(browse.includes('renderTex(frontBox, q.prompt)'), '卡面题面由提问引擎的 prompt 渲染');
  assert.ok(browse.includes('function revealCurrent()'), '显示答案仍是即时 DOM 操作，不重绘');
  assert.ok(browse.includes("construct-choices' + (cCue ? '' : ' hidden')"),
    '建构路径的补全 / 辨别仍保留「先独立回想」门槛');
  assert.ok(actions.includes("case 'ccue'") && browse.includes('function constructCue()'),
    '门槛按钮必须真的接线到动作分发');
});

test('T196 公式片段不再被字数硬切出落单的 $，例题题面保持完整', () => {
  const schema = read('tools/schema-v2.mjs');
  const core = codeOnly(schema);
  for (const fn of ['balanceTex', 'safeCut', 'bareTex', 'splitOutsideMath', 'sentences', 'exampleCue']) {
    assert.ok(core.includes('export function ' + fn + '('), fn + ' 仍是纯文本工具导出');
  }
  assert.ok(!core.includes('buildStruct') && !core.includes('validateStruct')
    && !core.includes('GENERIC_FIELDS') && !core.includes('SCENE_KEYS')
    && !core.includes('MODULE_FIELDS') && !core.includes('deriveViews')
    && !core.includes('corpusOf') && !core.includes('parseComponents'),
  '规范工具只剩六个纯文本函数，不再有结构派生 / 校验常量');
  const full = '已知函数 $f(x)$ 满足 $a/b=2$，则 $f(0)=$______.';
  assert.equal(exampleCue(full, 200), full, '完整题面整条保留，公式不被切断');
  assert.equal(bareTex(exampleCue(full, 200)), false, '例题片段不得含裸 LaTeX 命令');
  assert.equal(balanceTex('$x$ + $$y$$'), '$x$ + $$y$$', '成对定界符原样保留');
  assert.equal(balanceTex('$x$ + $y'), '$x$ + ', '落单的半截公式被保守丢掉');
  assert.equal(safeCut('甲乙丙丁，', 3), '甲乙丙', '尾部残留标点一并去掉');
  assert.equal(splitOutsideMath('甲。乙；丙').length, 3, '数学段之外按标点切句');
});

// ===== T189 第 6 条：错题页 / 其它入口写入重点队列后，学习页必须立刻可见 =====

test('T189 入队同步：新入队的重点卡顶到下一张，已学区与当前卡不动', () => {
  const deck = ['done1', 'done2', 'cur', 'n1', 'n2'];
  const out = syncActiveIntoDeck(deck, 2, 3, ['w1', 'n2'], null);
  assert.equal(out.changed, true);
  assert.deepEqual(out.deck, ['done1', 'done2', 'cur', 'w1', 'n2', 'n1'],
    '已学区两张 + 当前卡原样保留；新卡与原本靠后的重点卡一起提前');
  assert.equal(out.sig, 'w1|n2');
  assert.deepEqual(deck, ['done1', 'done2', 'cur', 'n1', 'n2'], '纯函数不改原数组');
});

test('T189 入队同步：签名未变时不重排，已评过的卡不被拖回待学区', () => {
  const deck = ['done1', 'cur', 'n1'];
  const same = syncActiveIntoDeck(deck, 1, 2, ['cur'], 'cur');
  assert.equal(same.changed, false, '队列成员没变，绝不重排');
  assert.deepEqual(same.deck, deck);
  // 落在已学区（下标 < at）的卡即使在本次新入队，也不能动
  const guarded = syncActiveIntoDeck(deck, 1, 2, ['done1'], null);
  assert.equal(guarded.changed, false, '已评过的卡不重新插队');
  assert.deepEqual(guarded.deck, deck);
});

test('T189 源码级反证：错题评分写队列后，学习页会重读并同步到待学区', () => {
  const browse = read('src/browse.mjs');
  const wrong = read('src/wrong.mjs');
  assert.ok(wrong.includes('activeQueueSave(st)') && wrong.includes("source: 'wrong'"),
    '错题评分必须把勾选的卡以错题来源写入本地重点队列');
  assert.ok(browse.includes('syncActiveQueueForUI();'),
    '进入学习页必须调用同步器，否则从错题页切回来只看得到旧队列');
  assert.ok(/function renderLearn\(\)[\s\S]{0,400}syncActiveQueueForUI\(\);[\s\S]{0,200}surfaceDue\(\);/.test(browse),
    '同步必须发生在 surfaceDue 之前，且只在提取会话分支');
  assert.ok(browse.includes('syncActiveIntoDeck(deck, pos, frontier, syncIds, activeQueueSeen)'),
    '同步逻辑必须走可单测的纯函数（T244 起只同步「该学」的成员）');
  assert.ok(browse.includes(' · 剩余 ') && browse.includes('activeIdsForUI.length'),
    '徽标要同时给出总张数与剩余张数（T244 起不再报第 N 张）');
});

test('R6 接线反证：建构会话与提取会话并列，不共用队列状态', () => {
  const browse = read('src/browse.mjs');
  const begin = browse.indexOf('// ---------------- R6 / §11.7');
  const end = browse.indexOf('  function renderLearn() {');
  assert.ok(begin > 0 && end > begin, '建构会话代码块存在');
  const block = browse.slice(begin, end);
  assert.ok(block.includes('constructSeedIds()') && block.includes('prereqOrder('),
    '前置集按 REL 前置拓扑排序');
  assert.ok(block.includes('constructStartCats(subj)'), '推荐起步章排在全科目录之前');
  assert.ok(block.includes('constructEnsure(') && block.includes('constructSave('),
    '建构会话自建独立状态');
  assert.ok(!/\bdeck\s*=|\bpos\s*=|\bfrontier\s*=/m.test(block.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n')),
    '建构会话不得改写提取会话的 deck / pos / frontier');
  assert.ok(/if \(constructModeFor\(currentSubjectId\) === 'construct'\) \{\s*renderConstruct\(\);\s*return;\s*\}/.test(browse),
    '学习页按科目模式分流，原会话原样返回');
  assert.ok(!read('src/construct.mjs').includes('COMPONENTS'), '建构路径不复活旁路表');
});

test('R6 源码级反证：建构状态不进云同步载荷，毕业迁移不写 DB', () => {
  for (const name of ['src/sync.mjs', 'src/fsrs-core.mjs', 'src/store.mjs', 'src/app.mjs', 'src/learn.mjs']) {
    assert.ok(!read(name).includes('athena_construct_v1'), name + ' 不得引用建构本地键');
  }
  const construct = read('src/construct.mjs');
  assert.ok(construct.includes('function graduateEligible(') && construct.includes('function graduate('));
  const graduateBody = construct.slice(construct.indexOf('function graduate(state'), construct.indexOf('function resetSession('));
  assert.ok(!/DB\.|saveDB|applyRating|markReviewed|bumpCount|stability\s*[:=]/.test(graduateBody),
    '毕业迁移只改本地状态，绝不换算稳定性或写学习库');
  const actions = read('src/actions.mjs');
  assert.ok(actions.includes("case 'cgraduate'") && actions.includes("case 'cmode'"));
  assert.ok(actions.includes("constructModeFor(currentSubjectId) === 'construct') return;"),
    '建构模式下不接管提取会话的键盘评分');
  const settings = read('src/settings.mjs');
  assert.ok(settings.includes("'data-action', 'cmode'") && settings.includes('constructPreview()'),
    '设置页提供科目级学习路径开关');
  const css = read('style.css');
  assert.ok(css.includes('.construct-phase-badge') && css.includes('.construct-progress'),
    '建构阶段与进度在界面有专属样式');
});

test('R6 构建登记：新模块进 ORDER 与 STRIP，产物无残留 export', () => {
  const build = read('tools/build.mjs');
  assert.ok(build.includes("'construct.mjs'"), 'construct.mjs 必须登记 build ORDER');
  const strip = build.slice(build.indexOf('export const STRIP'), build.indexOf('];', build.indexOf('export const STRIP')));
  assert.ok(strip.includes("'construct.mjs'"), '含 TESTABLE 导出的模块必须登记 STRIP');
  const app = read('app.js');
  assert.ok(app.includes('function renderConstruct('), '生成物包含建构会话渲染器');
  assert.ok(!/^\s*export\s*\{/m.test(app), '生成物不得残留顶层 export');
});

test('T233：无题库科目不触发按需加载（同步 onDone 会递归），切科渲染有 DB 就绪闸', () => {
  const browse = read('src/browse.mjs');
  const quiz = read('src/quiz.mjs');
  const store = read('src/store.mjs');
  assert.ok(browse.includes('bankSubjectLoadable(currentSubjectId)'), '学习卡片先判断该科有没有题库');
  assert.ok(quiz.includes('bankSubjectLoadable(currentSubjectId)'), '浏览列表同样先判断');
  assert.ok(!browse.includes("if (typeof bankEnsureSubject === 'function' && !bankData(currentSubjectId))"),
    '不得再出现无条件的 bankEnsureSubject 调用');
  assert.ok(store.includes('function dbReadyForCurrent()'), 'DB 归属学科可判定');
  assert.ok(browse.includes('!dbReadyForCurrent()'), '切科未加载完时 renderApp 直接返回');
});

test('T189 第 3 条源码级反证：卡面分栏、图标操作与可定制标签真接线', () => {
  const browse = read('src/browse.mjs');
  const settings = read('src/settings.mjs');
  const store = read('src/store.mjs');
  const actions = read('src/actions.mjs');
  const home = read('src/home.mjs');
  const css = read('style.css');

  assert.ok(browse.includes("const badges = el('div', 'learn-badges')")
    && browse.includes("const acts = el('div', 'learn-actions')"),
    '学习页上方拆成「数据标签」与「图标操作」两栏，不再挤成一行');
  assert.ok(browse.includes("badgeOn('cat')")
    && browse.includes("badgeOn('queue')") && browse.includes("badgeOn('first')"),
    '章节 / 重点队列 / 今日新学都受用户勾选控制');
  assert.ok(!browse.includes("badgeOn('task')"), '提取任务·独立回忆标签已删除（单一路径下恒为同一值）');
  assert.ok(!browse.includes("badgeOn('scaffold')"), '带支架徽标已删除');
  assert.ok(browse.includes("badgeOn('mastery')") && browse.includes("badgeOn('star')")
    && browse.includes("badgeOn('sched')"),
    '掌握度 / 星级 / 复习间隔同样可单独关掉');
  assert.ok(browse.includes("aqBtn.appendChild(icon('star'))")
    && browse.includes("editBtn.appendChild(icon('pencil'))")
    && browse.includes("cfgBtn.appendChild(icon('sliders'))"),
    '加入队列 / 编辑 / 标签设置改用线稿 SVG 图标');
  assert.ok(home.includes("star: '<path"), '星标与其它图标是同一套 24×24 线稿');
  assert.ok(browse.includes("el('span', 'sr-only', aqText)"),
    '图标按钮保留屏幕阅读器文字，可访问性不退化');
  assert.ok(css.includes('.learn-actions .icon-btn') && css.includes('.queue-toggle-btn.is-on')
    && css.includes('.learn-badges {') && css.includes('.sr-only {'),
    '分栏、图标、激活态都有专属样式');
  assert.ok(browse.includes('function openBadgeSettings()')
    && browse.includes('function openSettingsSection(anchor, tab)')
    && browse.includes("getElementById(anchor)")
    && browse.includes("'card-badge-config'")
    && actions.includes("case 'badgecfg'"),
    '卡面滑块图标真的接到设置页并滚动到定制区');
  assert.ok(settings.includes("['appearance', '界面与外观']"),
    'T190 第 6 条：新建与学习偏好并列的「界面与外观」栏');
  assert.ok(settings.includes("'card-badge-config'")
    && settings.includes('CARD_BADGE_DEFS')
    && settings.includes('CARD_BADGE_MINIMAL'),
    '设置页有逐项开关与精简预设');
  assert.ok(!settings.includes("scopeChips('cardBadges')"),
    'T190 第 6 条：外观设置不再分本课 / 全局');
  assert.ok(store.includes('function badgeOn(') && store.includes('function sanitizeCardBadges('),
    '读取口径与净化器在数据层只有一份');
  assert.ok(!/cardBadges|badgeOn\(/.test(read('src/fsrs-core.mjs') + read('src/sched.mjs') + read('src/queues.mjs')),
    '显示偏好绝不渗进 FSRS、排期与队列');
});

test('T190 第 6 条源码级反证：统计条标签可定制、外观设置单一全局键', () => {
  const store = read('src/store.mjs');
  const browse = read('src/browse.mjs');
  const wrong = read('src/wrong.mjs');
  const settings = read('src/settings.mjs');
  const actions = read('src/actions.mjs');
  assert.ok(store.includes("const APPEARANCE_KEY = 'athena_appearance_v1'")
    && store.includes('function loadAppearance(') && store.includes('function saveAppearance('),
    '外观偏好落在独立全局键，不分科目');
  assert.ok(store.includes('function statsTagOn(') && store.includes('STATS_TAG_DEFS'),
    '顶部数据条有独立的白名单与读取口径');
  assert.ok(browse.includes('function statsTagText(') && browse.includes('renderStatsBar(statsTagsShown())'),
    '学习页统计条逐项按勾选渲染，不再是写死六项');
  assert.ok(browse.includes("'statstagcfg'") && actions.includes("case 'statstagcfg'"),
    '统计条齿轮能直达外观设置');
  assert.ok(wrong.includes('statsTagOn'), '错题页统计条同样受这套偏好控制');
  assert.ok(settings.includes("'stats-tag-config'") && settings.includes('STATS_TAG_DEFS'),
    '外观页里有统计条标签定制区');
  assert.ok(settings.includes('THEME_KEY') && settings.includes('immersive'),
    '主题与沉浸模式也收进外观页');
});

test('T190 第 6 条源码级反证：顶栏主题 / 沉浸快捷键与外观页写同一份全局偏好', () => {
  const actions = read('src/actions.mjs');
  const store = read('src/store.mjs');
  const settings = read('src/settings.mjs');
  assert.ok(store.includes('function saveAppearance(')
    && store.includes("const APPEARANCE_KEY = 'athena_appearance_v1'"),
    '写外观偏好只有 saveAppearance 这一处入口');
  assert.ok(actions.includes("saveAppearance({ theme: next })"),
    '顶栏深色 / 浅色切换必须落到全局外观键，而不是只写旧主题键');
  assert.ok(actions.includes('const setImmersive = function (on)')
    && actions.includes('saveAppearance({ immersive: !!on })'),
    '沉浸模式的开关统一经 setImmersive 写回外观键');
  assert.ok(actions.includes('setImmersive(!document.body.classList.contains(\'immersive\'))')
    && actions.includes('setImmersive(false)'),
    '进入、退出、Esc 退出三条路径都不能绕过 setImmersive');
  assert.ok(/function applyTheme\(\)[\s\S]{0,260}loadAppearance\(\)\.theme/.test(actions),
    '主题以全局外观偏好为真源，旧键只作兼容兜底');
  assert.ok(store.includes("localStorage.getItem(THEME_KEY)")
    && store.includes("legacyTheme === 'dark'"),
    '旧档没有外观键时，旧主题键会被迁移，不会强行打回浅色');
  assert.ok(/function initApp\(\)[\s\S]{0,320}loadAppearance\(\)\.immersive/.test(actions)
    && settings.includes('immCb.checked = loadAppearance().immersive'),
    '沉浸模式启动时按全局偏好恢复，设置页也读同一份值');
});

test('T189 第 5 条源码级反证：统计页按学习路径分流，不与提取口径混算', () => {
  const stats = read('src/stats.mjs');
  const actions = read('src/actions.mjs');
  const browse = read('src/browse.mjs');
  const settings = read('src/settings.mjs');
  const css = read('style.css');

  assert.ok(stats.includes('function renderPathOverview()')
    && stats.includes("wrap.appendChild(el('h3', null, '学习路径'))"),
    '统计页顶部有独立的学习路径总览');
  assert.ok(stats.includes('progressOf(st, sid)')
    && stats.includes('subjectState(st, sid)'),
    '按科目读建构状态与阶段进度，不是写死文案');
  assert.ok(stats.includes('graduateEligible(st, sid)') && stats.includes("contextHelp('help-path')"),
    '毕业确认和学习路径说明仍可访问');
  const begin = stats.indexOf('function renderPathOverview()');
  const end = stats.indexOf('function renderStatistics()');
  const block = stats.slice(begin, end);
  assert.ok(!block.includes('path-subject-list') && !block.includes('Object.keys(subjectList())'), '当前科统计不混入其他学科');
  assert.ok(!/applyRating|saveDB|DB\.cards\s*=|stability\s*=|markReviewed/.test(block),
    '总览只读状态，绝不写卡片状态或换算稳定性');
  assert.ok(actions.includes("case 'pathcfg'")
    && browse.includes('function openPathSettings()')
    && settings.includes("'learning-path-config'"),
    '统计页能直达设置里的学习路径开关');
  assert.ok(css.includes('.path-overview') && css.includes('.path-badge-construct'),
    '路径总览有专属样式');
});

test('T189 第 6 条源码级反证：重点队列徽标按队列状态显示，不依赖当前卡或是否已评', () => {
  const browse = read('src/browse.mjs');
  assert.ok(/if \(badgeOn\('queue'\) && activeIdsForUI\.length\) \{/.test(browse),
    '错题入队后，即使停在已评卡回看画面，也必须能看到重点队列还剩几张');
  assert.ok(browse.includes('已排到前面'), '新入队的卡要说明已排到前面，而不是静默写入本地');
  assert.ok(browse.includes('syncActiveQueueForUI();'),
    '学习页每次渲染都重读本地队列，保证其它页面写入立刻可见');
});
