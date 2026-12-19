import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MILE_KEY,
  MILE_KINDS,
  MILESTONE_DEFS,
  mileYmd,
  mileAddDays,
  mileDayDiff,
  mileConsecutiveStreak,
  evaluateMilestones,
  mileRecordNew,
  mileFindDef,
  mileNormalize,
  mileNormalizeHit,
  mileGroupStableDays,
  mileEmptySnapshot,
  mileFmtTime
} from '../src/mile.mjs';

function snap(over) {
  const base = mileEmptySnapshot();
  if (over && over.habit) Object.assign(base.habit, over.habit);
  if (over && over.focus) Object.assign(base.focus, over.focus);
  if (over && over.learn) Object.assign(base.learn, over.learn);
  return base;
}

function fullSnap() {
  return snap({
    habit: {
      maxInternalize: 100, fullInternalize: 3, midInternalize: 3, settleStreak: 30, groupStableDays: 14,
      treeCount: 10, libraryCount: 10, maxLevel: 5, maxDoneCount: 100, totalDone: 100, tagCount: 5, oldestTreeDays: 30
    },
    focus: {
      mainWorkCount: 50, successionCount: 1, maxDailyMinutes: 240, totalUnits: 100, totalMinutes: 3600,
      precedents: 5, scoutPromoted: 1, perfectUnits: 10, typeCount: 4, focusStreak: 7
    },
    learn: {
      anyCleared: true, reviewStreak: 30, totalReviews: 1000, subjectsStarted: 5, subjectsCleared: 3,
      maxDailyReviews: 50, maxDailyStudyMin: 60, allClearToday: true
    }
  });
}

// ---------------- 日期工具 ----------------

test('mileYmd / mileAddDays / mileDayDiff 基本口径', () => {
  assert.equal(mileYmd(new Date(2026, 2, 5)), '2026-03-05');
  assert.equal(mileAddDays('2026-03-05', 1), '2026-03-06');
  assert.equal(mileAddDays('2026-03-01', -1), '2026-02-28');
  assert.equal(mileAddDays('2026-03-01', 0), '2026-03-01');
  assert.equal(mileDayDiff('2026-03-01', '2026-03-08'), 7);
  assert.equal(mileDayDiff('2026-03-08', '2026-03-01'), -7);
  assert.ok(Number.isNaN(mileDayDiff('bad', '2026-03-01')));
});

test('mileConsecutiveStreak：连击从今天或昨天起算', () => {
  const days = ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-05', '2026-03-06'];
  assert.equal(mileConsecutiveStreak(days, '2026-03-06'), 2);
  assert.equal(mileConsecutiveStreak(days, '2026-03-07'), 2);
  assert.equal(mileConsecutiveStreak(days, '2026-03-04'), 3);
  assert.equal(mileConsecutiveStreak(days, '2026-03-10'), 0);
  assert.equal(mileConsecutiveStreak([], '2026-03-06'), 0);
});

test('mileConsecutiveStreak 接受对象 map', () => {
  assert.equal(mileConsecutiveStreak({ '2026-03-05': 3, '2026-03-06': 1 }, '2026-03-06'), 2);
  assert.equal(mileConsecutiveStreak({ '2026-03-05': 0 }, '2026-03-06'), 0);
});

// ---------------- 新里程碑：组合条件而非简单次数 ----------------
test('空记录不触发；组合条件逐项达到边界才触发', () => {
  assert.deepEqual(evaluateMilestones({}), []);
  assert.deepEqual(evaluateMilestones(null), []);
  assert.ok(!evaluateMilestones(snap({habit:{treeCount:2,totalDone:11}})).includes('mile_v3_garden'));
  assert.ok(!evaluateMilestones(snap({habit:{treeCount:1,totalDone:12}})).includes('mile_v3_garden'));
  assert.ok(evaluateMilestones(snap({habit:{treeCount:2,totalDone:12}})).includes('mile_v3_garden'));
  assert.ok(!evaluateMilestones(snap({focus:{scoutPromoted:1,totalUnits:1}})).includes('mile_v3_scout'));
  assert.ok(evaluateMilestones(snap({focus:{scoutPromoted:1,totalUnits:2}})).includes('mile_v3_scout'));
  assert.ok(!evaluateMilestones(snap({habit:{totalDone:8},focus:{totalUnits:4},learn:{totalReviews:19}})).includes('mile_v3_three_lanes'));
  assert.ok(evaluateMilestones(snap({habit:{totalDone:8},focus:{totalUnits:4},learn:{totalReviews:20}})).includes('mile_v3_three_lanes'));
});
test('每个定义有唯一名称和可核对的条件，专属纪念通过打开来信解锁', () => {
  const met = evaluateMilestones(fullSnap());
  assert.equal(met.length, MILESTONE_DEFS.length - 1);
  assert.ok(!met.includes('mile_v3_exam'));
  assert.ok(MILESTONE_DEFS.length >= 10 && MILESTONE_DEFS.length < 30);
  assert.equal(new Set(MILESTONE_DEFS.map(d=>d.id)).size, MILESTONE_DEFS.length);
  assert.equal(new Set(MILESTONE_DEFS.map(d=>d.title)).size, MILESTONE_DEFS.length);
  assert.ok(MILESTONE_DEFS.every(d=>d.id.startsWith('mile_v3_')));
});

// ---------------- Hit 记录（纯函数） ----------------

test('mileRecordNew：幂等，不重复记同一 defId', () => {
  const t = 1770000000000;
  const r1 = mileRecordNew([], ['mile_v3_garden', 'mile_v3_scout'], t);
  assert.equal(r1.created.length, 2);
  assert.equal(r1.hits.length, 2);
  assert.equal(r1.hits[0].defId, 'mile_v3_garden');
  assert.ok(r1.hits[0].id && r1.hits[0].at === t);

  const r2 = mileRecordNew(r1.hits, ['mile_v3_garden', 'mile_v3_scout', 'mile_v3_due'], t + 1000);
  assert.equal(r2.created.length, 1);
  assert.equal(r2.created[0].defId, 'mile_v3_due');
  assert.equal(r2.hits.length, 3);
});

test('mileRecordNew：忽略未知 defId', () => {
  const r = mileRecordNew([], ['no_such', 'mile_v3_garden'], 1);
  assert.equal(r.created.length, 1);
  assert.equal(r.hits.length, 1);
});

// ---------------- 存储归一化 ----------------

test('mileNormalize：去重、排序、丢弃未知/坏 Hit', () => {
  const st = mileNormalize({
    hits: [
      { id: 'b', defId: 'mile_v3_scout', at: 200, note: 'x' },
      { id: 'a', defId: 'mile_v3_garden', at: 100 },
      { defId: 'mile_v3_garden', at: 300 },
      { defId: 'ghost', at: 50 },
      { defId: 'mile_v3_due' },
      null
    ]
  });
  assert.equal(st.hits.length, 2);
  assert.equal(st.hits[0].defId, 'mile_v3_garden');
  assert.equal(st.hits[1].defId, 'mile_v3_scout');
  assert.equal(st.hits[1].note, 'x');
});

test('mileNormalizeHit：合法 Hit 保留 note', () => {
  const h = mileNormalizeHit({ defId: 'mile_v3_garden', at: 9, note: '备注' });
  assert.equal(h.defId, 'mile_v3_garden');
  assert.equal(h.note, '备注');
  assert.equal(mileNormalizeHit({ defId: 'mile_learn_streak7', at: 9 }), null);
  assert.equal(mileNormalizeHit({ defId: 'mile_v2_garden', at: 9 }), null);
  assert.equal(mileNormalizeHit({ defId: 'mile_v4_future', at: 9 }).defId, 'mile_v4_future');
  assert.equal(mileNormalizeHit({ defId: 'x', at: 1 }), null);
  assert.equal(mileNormalizeHit(null), null);
});

test('MILE_KEY 与 Def 结构契约', () => {
  assert.equal(MILE_KEY, 'athena_mile_v1');
  MILESTONE_DEFS.forEach(function (d) {
    assert.ok(d.id && d.title && d.kind && typeof d.rule === 'function');
    assert.ok(d.hint && d.meaning && d.go);
    assert.ok(MILE_KINDS.indexOf(d.kind) >= 0);
    assert.ok(['actHabit', 'actFocus', 'learn'].indexOf(d.go) >= 0);
    assert.ok(d.meaning.length > 4);
    // 风味名：非空、不是旧版干名（长度 ≥2，避免单字占位）
    assert.ok(d.title.length >= 2, 'title 须是风味名：' + d.id);
  });
});

// ---------------- 组稳定龄（简化） ----------------

test('mileGroupStableDays：全员 level≥1 才计龄', () => {
  const today = '2026-03-20';
  const nodes = [
    { id: 'a', onTree: true, tag: '运动', level: 1, addedOn: '2026-03-01' },
    { id: 'b', onTree: true, tag: '运动', level: 2, addedOn: '2026-03-05' }
  ];
  assert.equal(mileGroupStableDays(nodes, today), 19);
  nodes[1].level = 0;
  assert.equal(mileGroupStableDays(nodes, today), 0);
  assert.equal(mileGroupStableDays([{ id: 'c', onTree: false, tag: 'x', level: 1, addedOn: '2026-01-01' }], today), 0);
});

test('mileFmtTime：有时间戳时可读', () => {
  const s = mileFmtTime(new Date(2026, 2, 5, 9, 8).getTime());
  assert.match(s, /^2026-03-05 \d{2}:\d{2}$/);
  assert.equal(mileFmtTime(0), '');
});

test('新定义可查找，已授权清除的历史命中不会重新进入成就库', () => {
  assert.ok(mileFindDef('mile_v3_garden'));
  assert.equal(mileFindDef('mile_habit_full'), null);
  const legacy = mileNormalize({hits:[{defId:'mile_habit_full', at: 42, note:'旧备注'}]});
  assert.equal(legacy.hits.length, 0);
});
