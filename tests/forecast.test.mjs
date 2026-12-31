import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FSRS_S_MIN, fsrsRetention, fsrsDifficulty, fsrsSuccessStability, fsrsInterval, fsrsInitStability
} from '../src/fsrs-core.mjs';

// stats.mjs 的预测函数在浏览器里与其它模块同闭包（共享 config 的 DAY/dayStart、fsrs-core 函数与
// DATA/card/DB 全局）。单测注入这些全局后动态加载。
globalThis.DAY = 86400000;
globalThis.dayStart = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
Object.assign(globalThis, {
  fsrsRetention, fsrsDifficulty, fsrsSuccessStability, fsrsInterval, fsrsInitStability,
  TARGET_CONFIDENCE: 0.9, GOAL_DEFAULT: '考研'
});
const DB = { cards: {}, wrongs: {} };
globalThis.DB = DB;
globalThis.DATA = [];
globalThis.card = (id) => DB.cards[id];
globalThis.desiredRetention = () => 0.9;
globalThis.countdownDays = () => 100;
globalThis.goalTitle = () => '考研';
globalThis.stats = () => ({ total: 0 });
globalThis.stateCounts = () => ({ fresh: 0 });
globalThis.svgEl = () => ({});
globalThis.svgText = () => ({});

const { dueForecast, simulateExamRetention, examOutlook } = await import('../src/stats.mjs');

function reviewCard(dueOffsetDays, stab) {
  return { state: 'review', due: dayStart(Date.now()) + dueOffsetDays * DAY, stab: stab || 30, diff: 5, lastR: Date.now() - 3 * DAY };
}

test('dueForecast：到期日正确分桶，逾期计入今天，更远计入 beyond，学习/新卡不计入', () => {
  DB.cards = {
    today: reviewCard(0),        // 今天到期
    overdue: Object.assign(reviewCard(-2)), // 逾期 → 计入今天
    in3: reviewCard(3),
    in13: reviewCard(13),
    in40: reviewCard(40),        // 超出窗口
    learning: { state: 'learning', due: Date.now() + 5 * 60000, stab: 1 }, // 不计入
    newCard: { state: 'new', due: 0, stab: 0 }
  };
  DB.cards.overdue.due = dayStart(Date.now()) - 2 * DAY;
  DATA.push({ id: 'today' }, { id: 'overdue' }, { id: 'in3' }, { id: 'in13' }, { id: 'in40' }, { id: 'learning' }, { id: 'newCard' });
  const fc = dueForecast(14);
  assert.equal(fc.buckets[0], 2);   // 今天 + 逾期
  assert.equal(fc.buckets[3], 1);
  assert.equal(fc.buckets[13], 1);
  assert.equal(fc.beyond, 1);
});

test('simulateExamRetention：稳定度越高考试日 R 越高；随复习次数递增趋近高保持', () => {
  const weak = reviewCard(1, 2);   // 低稳定度
  const strong = reviewCard(1, 60); // 高稳定度
  const rWeak = simulateExamRetention(weak, 90);
  const rStrong = simulateExamRetention(strong, 90);
  assert.ok(rStrong > rWeak, '高稳定度应预测更高保持率: ' + rStrong + ' vs ' + rWeak);
  assert.ok(rWeak > 0 && rWeak <= 1);
  assert.ok(rStrong > 0 && rStrong <= 1);
});

test('examOutlook：无考试日期返回 null；有日期时比例在 0-100 之间', () => {
  DB.cards = { a: reviewCard(1, 60), b: reviewCard(2, 5) };
  DB.wrongs = {};
  DATA.length = 0;
  DATA.push({ id: 'a' }, { id: 'b' });
  const out = examOutlook();
  assert.ok(out && out.examDays === 100);
  assert.ok(out.pct >= 0 && out.pct <= 100);
  assert.ok(out.avg >= 0 && out.avg <= 100);
  globalThis.countdownDays = () => null;
  assert.equal(examOutlook(), null);
  globalThis.countdownDays = () => 100; // 还原
});

import { forecastCalendar, forecastPace, forecastCourse, forecastMinutes } from '../src/forecast.mjs';
import { fsrsShortTermStability, fsrsInitDifficulty } from '../src/fsrs-core.mjs';
import { validPlanBook } from '../src/backup.mjs';
Object.assign(globalThis,{fsrsShortTermStability,fsrsInitDifficulty,
  fmtDate:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')});
const monday='2026-01-05', course={size:30,learned:10,newGoal:6,cap:5,fresh:2};
const calendar=p=>forecastCalendar(p,monday);

test('预测兼容旧计划，今天和目标日都可用，不重复扣除今天已学',()=>{
  const cal=calendar({date:'2026-01-08'});
  assert.equal(cal.future,3);
  assert.deepEqual(forecastPace(cal,course,4),{
    remaining:20,pace:5,room:1,finish:4,gap:4,need:6,capNeed:6
  });
  assert.equal(forecastPace(calendar({date:''}),course,0).gap,null);
  assert.equal(forecastPace(calendar({date:monday}),course,4).capNeed,24);
  assert.equal(forecastPace(calendar({date:'2025-12-31'}),course,0).gap,20);
});

test('按周跨月计算、预留覆盖整个时段及零配额均有界',()=>{
  const cal=calendar({studyMask:1,date:'2026-02-01',reserve:1});
  assert.equal(cal.future,3);
  assert.equal(cal.date(cal.nth(4)),'2026-02-01');
  assert.equal(forecastPace(cal,course,0).gap,5);
  assert.equal(forecastPace(cal,{...course,newGoal:0},0).finish,null);
  assert.equal(forecastPace(cal,{...course,learned:30},0).finish,0);
  assert.equal(forecastPace(calendar({date:monday,reserve:1}),course,0).need,null);
});

test('仅投影有效卡，原排期、补卡、后续复习和新学各不重复且不写库',()=>{
  const t=i=>+new Date(calendar({}).date(i)+'T12:00:00');
  const review={state:'review',due:t(-1),lastR:t(-2),stab:1,diff:4};
  const db={cards:{a:review,b:{...review,due:t(8)},c:{state:'new'},hidden:review,
    d:{...review,state:'learning',step:1,due:t(1)},e:{state:'review',due:t(3)}}};
  const before=structuredClone(db);
  const days=Array.from({length:30},(_,i)=>({study:i===0,due:0,again:0,fresh:0,added:0,minutes:0}));
  const result=forecastCourse(days,calendar({}),{...course,size:5,learned:4},db,['a','b','c','d','e'],new Set(['a','b']),0.9);
  assert.deepEqual(db,before);
  assert.equal(result.overdue,1);
  assert.equal(result.unknown,1);
  assert.equal(days[0].due,2);
  assert.equal(days[0].fresh,1);
  assert.equal(days.reduce((n,d)=>n+d.due,0),4);
  assert.equal(days.findIndex(d=>d.added),fsrsInterval(fsrsShortTermStability(fsrsInitStability(3),3),0.9));
  assert.ok(days.some(d=>d.again));
  assert.ok(days[0].missing);
});

test('前台时长中位数排除混合日、撤销及重复评分，低样本不填默认值',()=>{
  const cal=calendar({}), log={studyTime:{},revlogs:[],revlogUndos:{}};
  for (let i=1;i<=3;i++) {
    const day=cal.date(-i), t=+new Date(day+'T12:00:00');
    log.studyTime[day]=4*i*60000;
    for (const cid of ['a','b','c','d','d','undo']) log.revlogs.push({k:'k',t,cid,r:3});
    log.revlogUndos[[t,'undo',3].join('|')]=1;
  }
  assert.equal(forecastMinutes(log,cal),2);
  log.revlogs.push({...log.revlogs[0],k:'w'});
  assert.equal(forecastMinutes(log,cal),null);
});

test('备份接受旧计划，拒绝空日历、越界掩码与负数预留',()=>{
  const p={id:'p',name:'计划',date:'',mode:'等权',purpose:'系统学习',fresh:1,review:null,minutes:10,rotate:false,subjects:[{sid:'stats',weight:1}]};
  const valid=extra=>validPlanBook({selected:'p',items:[{...p,...extra}]},['stats']);
  assert.ok(valid({}) && valid({studyMask:127,reserve:2}));
  for (const extra of [{studyMask:0},{studyMask:128},{reserve:-1},{reserve:0.5}]) assert.equal(valid(extra),false);
});
