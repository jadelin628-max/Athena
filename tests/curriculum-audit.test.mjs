import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {
  auditCurriculum, summaryRow, taskEvidence, organizationOf, SHORT_BACK
} from '../tools/audit-curriculum.mjs';

const result = auditCurriculum();
const byId = new Map(result.subjects.map(s => [s.id, s]));
const manifest = JSON.parse(readFileSync(new URL('../content/manifest.json', import.meta.url), 'utf8'));

test('覆盖清单全部科目，顺序与清单一致且无重复', () => {
  assert.deepEqual(result.subjects.map(s => s.id), manifest.subjects);
  assert.equal(new Set(result.subjects.map(s => s.id)).size, result.subjects.length);
  assert.equal(result.subjects.length, 35);
  const row = summaryRow(result.subjects[0]);
  for (const key of ['id','cards','prereq','multiParent','backward','stars5','bankQ','task','organization','flags'])
    assert.ok(Object.hasOwn(row, key), key);
});

test('全部科目：前置无环、关系边无悬空、星级按科目内分位生成、权重与题库存在性一致', () => {
  for (const a of result.subjects) {
    assert.deepEqual(a.structure.layers.cyclic, [], a.id + ' 存在前置环');
    assert.equal(a.structure.danglingEdges, 0, a.id + ' 关系边指向缺失或归档卡');
    assert.equal(a.importance.missingStar, 0, a.id + ' 活动卡缺少重要度条目');
    assert.ok(a.importance.starByPercentile, a.id + ' 星级与分位规则不一致');
    assert.equal(a.importance.weightsMatchBank, true, a.id + ' 题库权重与题库存在性不一致');
    assert.equal([1,2,3,4,5].reduce((n,k) => n + a.importance.stars[k], 0), a.cards.active, a.id);
    assert.equal(a.hasBank, a.evidence.questions > 0, a.id);
    assert.equal(a.evidence.missingOwnTag, a.evidence.questions - a.evidence.ownTaggedQuestions, a.id);
  }
});

test('统计科作为试点基线：基础根、综合层、逆序前置与五★完整覆盖', () => {
  const st = byId.get('stats');
  assert.deepEqual(st.structure.roots.ids, ['stbase2', 'stbase1']);
  assert.equal(st.structure.linkedCards, 391);
  assert.deepEqual(st.structure.edges, {prereq: 620, apply: 174, discriminate: 70, other: 0});
  assert.equal(st.structure.prereq.multiParentCards, 175);
  assert.equal(st.structure.prereq.crossChapterEdges, 152);
  assert.equal(st.structure.prereq.backwardEdges, 18);
  assert.equal(st.structure.layers.max, 16);
  assert.equal(st.structure.layers.firstMultiParentLayer, 3);
  assert.equal(st.structure.organization, '多层前导网络');
  assert.ok(st.structure.prereq.backward.some(b => b.card === 'xr03' && b.prereq === 'test01'));
  assert.equal(st.importance.stars[5], 40);
  assert.equal(st.importance.fiveStar.length, 40);
  assert.equal(st.importance.fiveStarBankFreqZero, 0);
  assert.equal(st.evidence.task, '高');
  assert.equal(st.evidence.questions, 258);
});

test('无关系、背诵、词条与无题库科目按实测信号标记，不凭卡片数量下结论', () => {
  for (const sid of ['poem', 'sishu', 'wujing']) {
    const a = byId.get(sid);
    assert.equal(a.structure.edges.prereq, 0, sid);
    assert.equal(a.structure.linkedCards, 0, sid);
    assert.equal(a.structure.organization, '无关系清单', sid);
    assert.equal(a.content.reciteCards, a.cards.active, sid);
    assert.ok(a.flags.includes('全文背诵'), sid);
    assert.ok(a.flags.includes('无题库'), sid);
    assert.equal(a.importance.weights.exam, 0, sid);
    assert.ok(a.importance.stars[5] > 0, sid + ' 无题库仍应有相对五★，不因缺题被判不重要');
  }
  assert.equal(byId.get('kr').content.shortBack, 1240);
  assert.equal(byId.get('kr').structure.linkedCards, 757);
  assert.ok(byId.get('kr').flags.includes('词条式短卡'));
  const cog = byId.get('cognition');
  assert.equal(cog.structure.prereq.multiParentCards, 0);
  assert.equal(cog.structure.layers.max, 1);
  assert.ok(cog.flags.includes('无多前置综合'));
  assert.equal(cog.evidence.task, '低');
});

test('跨科标签与逆序前置逐项可查：数学三题库、行测与宏微观', () => {
  const m3 = byId.get('math3');
  assert.equal(m3.evidence.questions, 389);
  assert.equal(m3.evidence.missingOwnTag, 85);
  assert.equal(m3.evidence.crossTagQuestions, 85);
  assert.ok(m3.flags.includes('部分题无本科标签'));
  assert.equal(m3.structure.prereq.backwardEdges, 27);
  assert.ok(m3.importance.fiveStarBankFreqZero >= 1);
  const xc = byId.get('xingce');
  assert.deepEqual(xc.structure.prereq.backward.map(b => b.card).sort(), ['xcx006', 'xcx007']);
  assert.equal(xc.structure.roots.count, 359);
  assert.equal(xc.evidence.task, '未知');
  const corp = byId.get('corp');
  assert.equal(corp.structure.prereq.backwardEdges, 13);
  assert.equal(corp.evidence.task, '高');
  const games = byId.get('games');
  assert.equal(games.evidence.questions, 6);
  assert.equal(games.evidence.papers, 1);
  assert.equal(games.evidence.task, '低');
});

test('真题证据口径与组织分类规则独立校验', () => {
  const q = (school, year) => ({school, year});
  assert.deepEqual(taskEvidence([q('A', 2020), q('A', 2020), q('B', 2021), q('C', 2022), q('D', 2020), q('E', 2021)]),
    {task: '高', papers: 5, years: 3});
  assert.deepEqual(taskEvidence([q('A', 2020), q('B', 2021)]), {task: '中', papers: 2, years: 2});
  assert.deepEqual(taskEvidence([q('A', 2020)]), {task: '低', papers: 1, years: 1});
  assert.deepEqual(taskEvidence([q('', 2020), q('A', 99), q('A', '2020')]), {task: '未知', papers: 0, years: 0});
  assert.equal(organizationOf({totalRelations: 0, linkedShare: 0, rootShare: 1, multiParentShare: 0, crossChapterShare: 0}), '无关系清单');
  assert.equal(organizationOf({totalRelations: 1, linkedShare: 0.3, rootShare: 0.7, multiParentShare: 0, crossChapterShare: 0}), '稀疏关系清单');
  assert.equal(organizationOf({totalRelations: 1, linkedShare: 1, rootShare: 0.1, multiParentShare: 0.2, crossChapterShare: 0.2}), '多层前导网络');
  assert.equal(organizationOf({totalRelations: 1, linkedShare: 1, rootShare: 0.1, multiParentShare: 0, crossChapterShare: 0}), '局部关系网络');
  assert.equal(SHORT_BACK, 8);
  // 题库条目数直接来自 content/banks，而不是生成后的 data/ 文件。
  for (const a of result.subjects) {
    const file = new URL('../content/banks/' + a.id + '.json', import.meta.url);
    const expected = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).questions.length : 0;
    assert.equal(a.evidence.questions, expected, a.id);
  }
});

test('同一输入重复运行结果一致，摘要不泄露逐卡大数组', () => {
  const again = auditCurriculum();
  assert.deepEqual(again, result);
  const row = summaryRow(byId.get('stats'));
  assert.ok(!('fiveStar' in row) && !('structure' in row));
  assert.equal(typeof row.roots, 'number');
  assert.equal(row.backward, 18);
  assert.equal(row.task, '高');
});
