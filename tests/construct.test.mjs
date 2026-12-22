import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CONSTRUCT_KEY, INDEPENDENT_TARGET, FAIL_LIMIT, PHASE_LABELS, STAGE_KEYS,
  constructStateEmpty, subjectState, updateSubject, newCardRec, cardRec, updateCard,
  cardDone, modeOf, constructModeOn, setMode, ensureSession, diagnoseCard,
  advanceCard, advanceSession, focusChapter, constructRoute, prioritizeConstruct, progressOf, graduateEligible, graduate, resetSession,
  workedSteps, explainStep, completeStep, discriminateStep, independentStep, constructStep
} from '../src/construct.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
// 源码级反证只扫「可执行代码」，不把注释里说明红线的文字误判成调用。
const codeOnly = (src) => src.replace(/\r\n/g, '\n')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n').map((l) => l.replace(/^\s*\/\/.*$/, '')).join('\n');

// 六阶段素材一律取自 card.front / card.back 的句读切分与同章邻居 title，不编造知识点。
const CARD = {
  id: 'c1', cat: 'limit', title: '第一重要极限',
  front: '求 0/0 型未定式的极限',
  back: '结论：极限等于 1。\n条件：必须是 0/0 型未定式。\n边界：x 不趋于 0 时不能直接套。\n步骤：先判断未定式，再代入。'
};
const PEER = {
  id: 'c2', cat: 'limit', title: '第二重要极限',
  front: '另一个不变量', back: '另一个结论'
};

const seed = (ids) => setMode(ensureSession(constructStateEmpty(), 'math3', ids, 1000), 'math3', 'construct', 1000);

// ---------------- 科目级开关与并列会话 ----------------
test('R6：科目级 mode 只写本地状态，默认提取模式，可逆切换', () => {
  assert.equal(CONSTRUCT_KEY, 'athena_construct_v1');
  assert.equal(INDEPENDENT_TARGET, 2);
  assert.equal(FAIL_LIMIT, 3);
  assert.equal(PHASE_LABELS.length, 6);
  assert.deepEqual(STAGE_KEYS, ['1', '2', '3', '4', '5']);
  let st = constructStateEmpty();
  assert.equal(modeOf(st, 'math3'), 'retrieval');
  assert.equal(constructModeOn(st, 'math3'), false);
  st = setMode(st, 'math3', 'construct', 1000);
  assert.equal(modeOf(st, 'math3'), 'construct');
  assert.equal(subjectState(st, 'math3').startedAt, 1000);
  assert.equal(modeOf(st, 'econ'), 'retrieval', '按科目独立，不影响别的科');
  st = setMode(st, 'math3', 'retrieval', 2000);
  assert.equal(modeOf(st, 'math3'), 'retrieval', '切回提取不清除建构进度');
  assert.equal(subjectState(st, 'math3').graduatedAt, 0, '普通切换不算毕业');
  st = setMode(st, 'math3', 'construct', 3000);
  assert.equal(modeOf(st, 'math3'), 'construct', '毕业前的切换可回退');
});

test('R6：ensureSession 幂等；seed 变化时保留已有进度', () => {
  let st = ensureSession(constructStateEmpty(), 'math3', ['c1', 'c2'], 1000);
  assert.deepEqual(subjectState(st, 'math3').seed, ['c1', 'c2']);
  assert.deepEqual(subjectState(st, 'math3').queue, ['c1', 'c2']);
  assert.equal(ensureSession(st, 'math3', ['c1', 'c2'], 2000), st, 'seed 一致时原样返回，不重置进度');
  st = updateCard(st, 'math3', 'c1', { phase: 3, done: { '1': true, '2': true } });
  const st2 = ensureSession(st, 'math3', ['c1', 'c2', 'c3'], 3000);
  assert.equal(cardRec(st2, 'math3', 'c1').phase, 3, '已有卡的阶段进度保留');
  assert.deepEqual(subjectState(st2, 'math3').seed, ['c1', 'c2', 'c3']);
  assert.ok(subjectState(st2, 'math3').queue.includes('c3'), '新增卡追加进队列');
  const uniq = ensureSession(constructStateEmpty(), 'math3', ['c1', 'c1', ''], 0);
  assert.deepEqual(subjectState(uniq, 'math3').seed, ['c1'], '去重且丢弃非法 id');
});

test('起步范围移除旧卡时保留记录，恢复后沿用原阶段且新卡进入队列', () => {
  let st = ensureSession(constructStateEmpty(), 'sishu', ['old', 'keep'], 1000);
  st = updateCard(st, 'sishu', 'old', { phase: 3, done: { '1': true, '2': true }, lastAt: 1200 });
  st = updateSubject(st, 'sishu', { queue: ['keep', 'old'], turn: 5 });
  const changed = ensureSession(st, 'sishu', ['keep', 'new'], 2000);
  assert.equal(cardRec(changed, 'sishu', 'old').phase, 3);
  assert.deepEqual(subjectState(changed, 'sishu').queue, ['keep', 'new']);
  assert.equal(subjectState(changed, 'sishu').turn, 5);
  const restored = ensureSession(changed, 'sishu', ['keep', 'old', 'new'], 3000);
  assert.equal(cardRec(restored, 'sishu', 'old').phase, 3);
  assert.deepEqual(subjectState(restored, 'sishu').queue, ['keep', 'new', 'old']);
});

test('R6：前置诊断不跳过任何建构阶段，「能说清」的卡轮到队尾', () => {
  let st = seed(['c1', 'c2', 'c3']);
  st = diagnoseCard(st, 'math3', 'c1', false, 1100);
  assert.equal(cardRec(st, 'math3', 'c1').phase, 1, '诊断后仍从工作样例开始');
  assert.equal(cardRec(st, 'math3', 'c1').diagnosed, 'no');
  assert.equal(subjectState(st, 'math3').queue[0], 'c1', '不会的卡留在队首先练');
  st = diagnoseCard(st, 'math3', 'c1', true, 1200);
  assert.equal(cardRec(st, 'math3', 'c1').diagnosed, 'yes');
  assert.equal(cardRec(st, 'math3', 'c1').phase, 1, '自评能说清也不跳过阶段');
  assert.equal(subjectState(st, 'math3').queue[0], 'c2');
  assert.equal(subjectState(st, 'math3').queue[2], 'c1', '自评能说清的卡轮到队尾');
});

// ---------------- 六阶段内容：全部由 front / back 句读 + 邻居 title 派生 ----------------
test('R6：补全按 back 句读拆步，不拼接通用理由，正文全来自卡片自身', () => {
  const steps = workedSteps(CARD, CARD);
  assert.deepEqual(steps.map((x) => x.label), ['结论', '条件', '边界', '步骤']);
  assert.equal(steps[0].text, '结论：极限等于 1');
  assert.equal(steps[1].text, '条件：必须是 0/0 型未定式');
  assert.ok(steps.every(x => !x.reason));
  const thin = workedSteps({ id: 'b', back: '只有结论' }, null);
  assert.equal(thin.length, 1, '只有一句正文时如实只剩一步，不硬凑');
  const empty = workedSteps({ id: 'e', back: '' }, null);
  assert.equal(empty.length, 0, '没有正文就一步都没有');
});

test('R6：自我解释给具体提示、要求外显回答、并附参考反馈', () => {
  const e = explainStep(CARD, CARD);
  assert.ok(e.prompt.includes(CARD.title), '提示点名这张卡');
  assert.ok(e.prompt.includes('写一句话'), '要求外显写出回答');
  assert.ok(e.reference.includes('参考') && e.reference.includes('结论：极限等于 1'),
    '参考反馈取自 back 首句，不编造');
  const bare = explainStep({ id: 'b', title: '裸卡', front: 'F', back: '' }, null);
  assert.ok(bare.prompt.includes('用自己的话') && bare.reference.includes('参考'), '无正文也如实退化');
});

test('R6：补全式提取只挖一步、不给自动干扰项，素材不足时如实退化', () => {
  const c = completeStep(CARD, CARD, [PEER]);
  assert.equal(c.kind, 'complete');
  assert.equal(c.maskAt, 1, '挖掉第二句');
  assert.equal(c.choices, null, '不再产出自动干扰项选择题');
  assert.equal(c.correct, -1);
  assert.equal(c.steps.length, 4, '工作样例全步来自 back 切句');
  const single = completeStep({ id: 'b', back: '只有一句' }, null, []);
  assert.equal(single.maskAt, 0, '只有一步就挖这一步');
  const empty = completeStep({ id: 'e', back: '' }, null, []);
  assert.equal(empty.maskAt, -1, '没有可挖步骤时如实无遮罩');
  assert.equal(empty.choices, null);
});

test('R6：辨别练习只问 A 还是 B；无邻居时退化为前提 vs 边界自评', () => {
  const d = discriminateStep(CARD, CARD, [PEER]);
  assert.equal(d.kind, 'discriminate');
  assert.equal(d.choices.length, 2, '只给 A / B 两项');
  assert.ok(d.choices.includes(CARD.title) && d.choices.includes(PEER.title));
  assert.equal(d.choices[d.correct], CARD.title);
  const none = discriminateStep(CARD, CARD, []);
  assert.equal(none.choices, null, '天生没有可比邻居时如实自评，不编造 A/B');
  assert.ok(none.reason.includes('参考') || none.prompt.includes('自检'));
});

test('R6：独立提取题面用 front，答案一次给全 back 或调用方传入的 reveal', () => {
  const i = independentStep(CARD, CARD, '引擎生成的 reveal');
  assert.equal(i.prompt, CARD.front);
  assert.equal(i.reveal, '引擎生成的 reveal');
  assert.equal(i.choices, null, '独立提取不给选项、不给支架');
  const fallback = independentStep(CARD, CARD, '');
  assert.equal(fallback.reveal, CARD.back);
});

test('R6：constructStep 六阶段各自给对 kind / label', () => {
  const kinds = ['diagnose', 'worked', 'explain', 'complete', 'discriminate', 'independent'];
  for (let p = 0; p < 6; p++) {
    const st = constructStep(CARD, CARD, [PEER], p, { reveal: 'R' });
    assert.equal(st.phase, p);
    assert.equal(st.label, PHASE_LABELS[p]);
    assert.equal(st.kind, kinds[p]);
  }
  assert.equal(constructStep(CARD, CARD, [PEER], 99, {}).phase, 5, '越界阶段收敛到独立提取');
});

// ---------------- 阶段推进、退回与毕业 ----------------
test('R6：成功逐步推进；阶段 5 连续独立成功累计 streak，带支架不计入', () => {
  let st = seed(['c1']);
  st = updateCard(st, 'math3', 'c1', { phase: 1 });
  for (const p of [1, 2, 3, 4]) {
    st = advanceCard(st, 'math3', 'c1', true, 1000 + p);
    assert.equal(cardRec(st, 'math3', 'c1').phase, p + 1, '阶段 ' + p + ' 成功后前进一步');
    assert.equal(cardRec(st, 'math3', 'c1').done[String(p)], true);
  }
  st = advanceCard(st, 'math3', 'c1', true, 2000);
  assert.equal(cardRec(st, 'math3', 'c1').phase, 5, '阶段 5 未达 N 时仍停在独立提取');
  assert.equal(cardRec(st, 'math3', 'c1').streak, 1);
  assert.equal(cardDone(cardRec(st, 'math3', 'c1')), false);
  st = advanceCard(st, 'math3', 'c1', true, 3000);
  assert.equal(cardRec(st, 'math3', 'c1').streak, INDEPENDENT_TARGET);
  assert.equal(cardDone(cardRec(st, 'math3', 'c1')), true, '连续 N 次无支架独立成功才算建构完成');
  assert.ok(STAGE_KEYS.every((k) => cardRec(st, 'math3', 'c1').done[k]), '阶段 1–5 全部走完');
});

test('R6：失败清 streak 并退回；连续失败标记「建构中」且不计掌握度', () => {
  let st = seed(['c1']);
  st = updateCard(st, 'math3', 'c1', { phase: 5, streak: 1, done: { '1': true, '2': true, '3': true, '4': true, '5': true } });
  st = advanceCard(st, 'math3', 'c1', false, 1000);
  let r = cardRec(st, 'math3', 'c1');
  assert.equal(r.streak, 0);
  assert.equal(r.done['5'], false);
  assert.equal(r.phase, 3, '独立提取失败退回补全式提取');
  st = advanceCard(st, 'math3', 'c1', false, 1100);
  r = cardRec(st, 'math3', 'c1');
  assert.equal(r.phase, 1, '补全式失败退回工作样例');
  st = advanceCard(st, 'math3', 'c1', false, 1200);
  r = cardRec(st, 'math3', 'c1');
  assert.equal(r.constructing, true, '连续 ' + FAIL_LIMIT + ' 次失败标记建构中');
  assert.equal(r.fails, FAIL_LIMIT);
  st = advanceCard(st, 'math3', 'c1', true, 1300);
  r = cardRec(st, 'math3', 'c1');
  assert.equal(r.constructing, false, '重新成功后解除建构中');
  assert.equal(r.fails, 0);
});

test('R6：队列轮转形成间隔，完成的卡出队；进度按完成数统计', () => {
  let st = seed(['c1', 'c2', 'c3']);
  st = advanceSession(st, 'math3');
  assert.deepEqual(subjectState(st, 'math3').queue, ['c2', 'c3', 'c1'], '未完成的卡轮到队尾');
  assert.equal(progressOf(st, 'math3').done, 0);
  assert.equal(progressOf(st, 'math3').pass, 1);
  // 让 c1 走完全部阶段（当前队首是 c2，先把 c1 转回来）
  st = advanceSession(st, 'math3');
  st = advanceSession(st, 'math3');
  assert.equal(subjectState(st, 'math3').queue[0], 'c1');
  st = updateCard(st, 'math3', 'c1', { phase: 1 });
  for (let i = 0; i < 6; i++) st = advanceCard(st, 'math3', 'c1', true, 2000 + i);
  assert.equal(cardDone(cardRec(st, 'math3', 'c1')), true);
  st = advanceSession(st, 'math3');
  assert.ok(!subjectState(st, 'math3').queue.includes('c1'), '完成的卡出队');
  assert.equal(progressOf(st, 'math3').done, 1);
  assert.equal(progressOf(st, 'math3').total, 3);
});

test('R6：毕业需 ①② 全部满足 + ③ 显式确认；迁移不换算稳定性 / 掌握度', () => {
  let st = seed(['c1', 'c2']);
  assert.equal(graduateEligible(st, 'math3'), false);
  assert.equal(graduate(st, 'math3', 9999), st, '未达标时显式确认也不生效');
  assert.equal(modeOf(st, 'math3'), 'construct', '不会自动跳到提取模式');
  // 两张卡都走完 1–5 并连续 N 次独立成功
  for (const id of ['c1', 'c2']) {
    st = updateCard(st, 'math3', id, {
      phase: 5, streak: INDEPENDENT_TARGET,
      done: { '1': true, '2': true, '3': true, '4': true, '5': true }
    });
  }
  st = updateSubject(st, 'math3', { queue: [] });
  assert.equal(graduateEligible(st, 'math3'), true);
  assert.equal(modeOf(st, 'math3'), 'construct', '达标后仍不自动切换，等用户确认');
  const done = graduate(st, 'math3', 9999);
  assert.equal(modeOf(done, 'math3'), 'retrieval');
  assert.equal(subjectState(done, 'math3').graduatedAt, 9999);
  assert.equal(cardRec(done, 'math3', 'c1').constructedAt, 9999, '只留本地 constructedAt 标记用于统计');
  const serial = JSON.stringify(done);
  assert.ok(!/stability|mastery|掌握度|difficulty|interval/i.test(serial), '建构状态里没有任何 FSRS 稳定性 / 掌握度映射');
  assert.ok(!/"state"\s*:/.test(serial), '不写卡片 FSRS state，迁移后仍按 new 起算');
  // 可回退：切回建构后进度还在
  const back = setMode(done, 'math3', 'construct', 10000);
  assert.equal(cardRec(back, 'math3', 'c1').streak, INDEPENDENT_TARGET);
  assert.equal(graduateEligible(back, 'math3'), true, '毕业判定可回退复用');
});

test('R6：resetSession 清空进度但保留科目开关', () => {
  let st = seed(['c1']);
  st = updateCard(st, 'math3', 'c1', { phase: 4 });
  st = resetSession(st, 'math3');
  assert.equal(subjectState(st, 'math3').seed.length, 0);
  assert.equal(subjectState(st, 'math3').queue.length, 0);
  assert.equal(modeOf(st, 'math3'), 'construct');
});

test('R6：newCardRec / updateCard / updateSubject 不修改入参', () => {
  const st = seed(['c1']);
  const before = JSON.stringify(st);
  updateCard(st, 'math3', 'c1', { phase: 2 });
  updateSubject(st, 'math3', { turn: 7 });
  assert.equal(JSON.stringify(st), before, '纯函数必须返回新状态');
});

// ---------------- 源码级反证：不碰 DB / FSRS / 掌握度 / 今日计数 ----------------
test('R6 红线（源码级反证）：建构路径只落本地，不进 DB / 云同步 / FSRS / 今日复习数', () => {
  const core = codeOnly(read('src/construct.mjs'));
  assert.ok(!/applyRating|markReviewed|bumpCount|saveDB|mastery\(|DB\.cards|DB\.log|pushRevlog/.test(core),
    '建构内核不得调用任何评分 / 统计 / DB 写入');
  assert.ok(!/\bstability\s*[:=]|mastery\s*\(|difficulty\s*[:=]|targetR|fsrsInit/.test(core),
    '不得把建构进度换算成 FSRS 稳定性 / 掌握度');
  assert.ok(/localStorage/.test(core), '状态确实落在独立本地键');
  assert.equal((core.match(/athena_construct_v1/g) || []).length, 1, '只用这一个本地键');

  const browse = read('src/browse.mjs');
  const begin = browse.indexOf('// ---------------- R6 / §11.7');
  const end = browse.indexOf('  function renderLearn() {');
  assert.ok(begin > 0 && end > begin, '建构会话代码块存在');
  const block = browse.slice(begin, end);
  const blockCode = codeOnly(block);
  assert.ok(/renderConstruct\(\)/.test(blockCode), '学习页按 mode 分流到建构会话');
  assert.ok(/buildQuestion\(/.test(blockCode), '独立提取仍复用单一提问引擎');
  assert.ok(!/applyRating|markReviewed|bumpCount|saveDB\(|mastery\(|\.rating|四档/.test(blockCode),
    '建构界面不评分、不记掌握度、不写今日复习数');
  assert.ok(/renderLearn\(\)[\s\S]{0,200}constructModeFor\(currentSubjectId\)/.test(browse),
    '分流发生在 surfaceDue 之前，不触碰提取会话');
  assert.ok(!/^\s*surfaceDue\(\);/m.test(blockCode), '建构模式不调用提取会话的到期重排');

  const actions = read('src/actions.mjs');
  assert.ok(/case 'cdiag':/.test(actions) && /case 'cgraduate':/.test(actions) && /case 'cmode':/.test(actions));
  assert.ok(/constructModeFor\(currentSubjectId\) === 'construct'\) return;/.test(actions),
    '建构模式下键盘 1-4 / H / Space / 方向键不接管');
  const settings = read('src/settings.mjs');
  assert.ok(/constructPreview\(\)/.test(settings) && /data-action', 'cmode'/.test(settings), '设置页提供科目级开关');
  assert.ok(/graduateEligible\(cst, sid\)/.test(settings), '毕业按钮由资格判定门控');
  const build = read('tools/build.mjs');
  assert.ok(/'construct\.mjs'/.test(build), '新模块已登记构建顺序');
});

test('R6：单一路径红线——只有 front / back 的裸卡也能走完六阶段，不编造知识点', () => {
  const bare = { id: 'b1', title: '裸卡', front: '正面', back: '背面' };
  const steps = workedSteps(bare, null);
  assert.equal(steps.length, 1, '只有一句正文时只剩一步，不报错也不编造');
  const step = constructStep(bare, null, [], 1, { reveal: '背面' });
  assert.equal(step.kind, 'worked');
  assert.equal(step.steps[0].text, '背面');
  const degraded = constructStep(bare, null, [], 4, { reveal: '' });
  assert.equal(degraded.choices, null, '缺易混对象时辨别练习退化为自评');
  const ind = constructStep(bare, null, [], 5, { reveal: '背面' });
  assert.equal(ind.prompt, '正面');
  assert.equal(ind.reveal, '背面');
});

test('建构辨别优先跨章对比，跳过隐藏对象和前置边，无配对时自检', async () => {
  const { constructPeers } = await import('../src/construct.mjs');
  const { isDiscrimTag } = await import('../src/relations.mjs');
  const cards = ['甲','乙','丙','丁'].map((title,id) => ({id:String(id),title,cat:id===3?'b':'a'}));
  const rel = {0:[{to:'1',tag:'前置'},{to:'2',tag:'同类'},{to:'3',tag:'对比'}]};
  const peers = n => constructPeers(cards[0],cards.slice(0,n),rel,isDiscrimTag);
  assert.deepEqual(peers(4),[cards[3]]);
  assert.deepEqual(peers(3),[cards[2]]);
  assert.deepEqual(peers(2),[]);
});

test('建构首次失败只提前队内薄弱的前置，不重复插队、不改变原阶段记录', () => {
  const initial = ensureSession(constructStateEmpty(),'s',['a','b','c','d'],1);
  const known = updateCard(initial,'s','c',{diagnosed:'yes',phase:1});
  const failed = advanceCard(known,'s','a',false,2);
  const next = advanceSession(failed,'s',['hidden','c','d']);
  assert.deepEqual(subjectState(next,'s').queue,['d','b','c','a']);
  assert.deepEqual(cardRec(next,'s','d'),cardRec(initial,'s','d'));
  assert.deepEqual(subjectState(failed,'s').queue,['a','b','c','d']);
  for (const st of [advanceCard(failed,'s','a',false,3),advanceCard(known,'s','a',true,4)]) {
    assert.deepEqual(subjectState(advanceSession(st,'s',['d']),'s').queue,['b','c','d','a']);
  }
});

test('建构新概念先补近期失败的直接前置，不改变范围且不递归', () => {
  const seed = ['just','new','unseen','familiar','weak','other'];
  let st = ensureSession(constructStateEmpty(),'x',seed,1);
  st = updateCard(st,'x','weak',{phase:1,fails:1});
  st = updateCard(st,'x','familiar',{phase:1,diagnosed:'yes'});
  const next = advanceSession(st,'x',[],id => id==='new' ? ['just','hidden','unseen','familiar','weak'] : ['other']);
  assert.deepEqual(subjectState(next,'x').queue,['weak','new','unseen','familiar','other','just']);
  assert.deepEqual(subjectState(next,'x').seed,seed);
  assert.deepEqual(subjectState(st,'x').queue,seed);
  const resumed = ensureSession(JSON.parse(JSON.stringify(next)),'x',seed,100);
  assert.deepEqual(subjectState(resumed,'x'),subjectState(next,'x'));
});

test('建构回练按原因退回，连续失败恢复样例，旧进度不能跳级', () => {
  const base = ensureSession(constructStateEmpty(),'x',['a'],1);
  const start = updateCard(base,'x','a',{phase:5,streak:1,done:{1:true,2:true,3:true,4:true,5:true}});
  for (const [gap,phase] of [['contrast',4],['concept',1],['foundation',1],['no',3]]) {
    const after = advanceCard(start,'x','a',false,2,gap);
    const rec = cardRec(after,'x','a');
    assert.equal(rec.phase,phase);
    assert.equal(rec.streak,0);
    assert.equal(rec.done['5'],false);
    assert.equal(graduateEligible(after,'x'),false);
  }
  let fail = start;
  for (let i=0;i<FAIL_LIMIT;i++) fail=advanceCard(fail,'x','a',false,3+i,'contrast');
  assert.equal(cardRec(fail,'x','a').phase,1);
  const early = updateCard(base,'x','a',{phase:2});
  assert.equal(cardRec(advanceCard(early,'x','a',false,3,'contrast'),'x','a').phase,1);
});

test('长题面与完整公式不截断，遮罩素材保留行内分号和强调标记', () => {
  const front = '长题面'.repeat(160)+'$x$';
  const part = '甲'.repeat(125)+'$f(x;y)$';
  const card = {front,back:part+'。**条件；范围**。$$g(x;y)$$'};
  assert.equal(independentStep(card).prompt,front);
  assert.deepEqual(workedSteps(card).map(s=>s.text),[part,'**条件；范围**','$$g(x;y)$$']);
  assert.ok(explainStep(card).reference.includes(card.back));
});

test('建构路线只走队内未完成前置，显式调整只移动一张且保留进度',()=>{
  const pre = to => ({tag:'前置',to});
  const rel = {a:[pre('b'),pre('c'),pre('outside'),{tag:'对比',to:'x'}],b:[pre('d')],outside:[pre('x')]};
  const seed = ['a','b','c','d','x'];
  let state = ensureSession(constructStateEmpty(),'s',seed,1);
  assert.equal(constructRoute(subjectState(state,'s'),'a',rel),null);
  state = setMode(state,'s','construct',2);
  state = updateCard(state,'s','d',{phase:2,fails:1});
  const sub = subjectState(state,'s');
  assert.deepEqual(constructRoute(sub,'a',rel),{first:'d',path:['d','b','a'],gaps:3});
  assert.equal(constructRoute(sub,'outside',rel),null);
  assert.equal(prioritizeConstruct(state,'s','a','c',rel),state);
  const next = prioritizeConstruct(state,'s','a','d',rel);
  assert.deepEqual(subjectState(next,'s'),{...sub,queue:['d','a','b','c','x']});
  assert.deepEqual(subjectState(state,'s').queue,seed);
  const done = {done:Object.fromEntries(STAGE_KEYS.map(k=>[k,true])),streak:INDEPENDENT_TARGET};
  assert.equal(constructRoute({...sub,cards:{...sub.cards,b:done}},'a',rel).first,'c');
  assert.equal(constructRoute(sub,'a',{a:[pre('b')],b:[pre('a')]}),null);
});

test('全科扩容保留旧阶段，选章只改变顺序，毕业必须覆盖新章',()=>{
  let st=ensureSession(constructStateEmpty(),'s',['a','b'],1);
  st=updateCard(st,'s','b',{phase:3});
  st=ensureSession(st,'s',['a','b','c','d'],2);
  const cats=new Map([['a','x'],['b','x'],['c','y'],['d','y']]);
  const next=focusChapter(st,'s','y',cats);
  assert.deepEqual(subjectState(next,'s').queue,['c','d','a','b']);
  assert.equal(cardRec(next,'s','b').phase,3);
  assert.deepEqual(subjectState(st,'s').queue,['a','b','c','d']);
  assert.equal(focusChapter(next,'s','absent',cats),next);
  const done={done:Object.fromEntries(STAGE_KEYS.map(k=>[k,true])),streak:INDEPENDENT_TARGET};
  const incomplete=updateSubject(next,'s',{queue:[],cards:{a:done,b:done}});
  assert.equal(graduateEligible(incomplete,'s'),false);
});
