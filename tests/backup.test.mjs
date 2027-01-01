import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  captureDeviceBackup, planDeviceBackup, applyDeviceBackup, recoverDeviceBackup,
  deviceBackupKeys, DEVICE_BACKUP_PAUSE_KEY, DEVICE_BACKUP_PROGRESS_KEY
} from '../src/backup.mjs';

const ids = ['math3', 'stats'];
const json = JSON.stringify;
const db = n => ({ cards: { c: { state: 'review', reps: n, lastR: n, due: 1234, stab: 2 } }, wrongs: {}, settings: { dailyNew: 0 },
  log: { revlogs: [{ cid: 'c', t: n, r: 1, k: 'q' }], quiz: [{ t: n, reportVersion: 2, total: 1 }] }, updatedAt: n });
function fixture(entries = {}) {
  const data = new Map(Object.entries(entries));
  let failKey = null;
  const storage = {
    getItem: k => data.has(k) ? data.get(k) : null,
    setItem(k, v) { if (k === failKey) { failKey = null; throw new Error('quota'); } data.set(k, String(v)); },
    removeItem: k => data.delete(k)
  };
  const shadow = new Map(); let journal = null; let commits = 0; let failCommit = 0;
  const mirror = {
    async read(keys) { return Object.fromEntries(keys.map(k => [k, shadow.get(k) ?? null])); },
    async readJournal() { return journal && structuredClone(journal); },
    async commit(values, record) {
      commits++;
      if (commits === failCommit) throw new Error('idb failed');
      for (const [k, v] of Object.entries(values)) { if (v === null) shadow.delete(k); else shadow.set(k, v); }
      journal = structuredClone(record);
    }
  };
  return { data, storage, mirror, shadow, failWrite(k) { failKey = k; }, failCommit(n) { failCommit = n; }, journal: () => journal };
}
function sample() {
  return fixture({
    math3_formula_srs_v1: json(db(10)),
    athena_act_v1: json({ habits: [{ id: 'h', title: '阅读' }], woops: [{ id: 'w' }] }),
    athena_focus_v1: json({ chains: [], units: [{ id: 'u' }], archive: [] }),
    athena_appearance_v1: json({ theme: 'dark', immersive: false }),
    athena_global_prefs_v1: json({ dailyNew: 0 }),
    'athena_quiz_session_v1:math3:cards': json({ v: 1, session: { mode: 'cards', pendingSettle: { c: { lastR: 0 } } } }),
    athena_sync: json({ token: 'credential-fixture', repo: 'owner/repo' }),
    'unrelated-site-data': 'keep'
  });
}

test('完整备份：学习、行动、偏好与自测会话均覆盖，凭据及无关数据不出文件', () => {
  const f = sample(); const backup = captureDeviceBackup(f.storage, ids, 100, '2.6.0');
  const plan = planDeviceBackup(backup, ids, 'math3');
  assert.equal(backup.format, 'athena-device-backup');
  assert.equal(plan.summary.subjects, 1);
  assert.equal(plan.summary.practicedCards, 1);
  assert.equal(plan.summary.habits, 1);
  assert.equal(plan.summary.woops, 1);
  assert.equal(plan.summary.focusUnits, 1);
  assert.equal(plan.summary.revlogs, 1);
  assert.ok(backup.storage['athena_quiz_session_v1:math3:cards']);
  assert.ok(!json(backup).includes('credential-fixture'));
  assert.ok(!Object.hasOwn(backup.storage, 'unrelated-site-data'));
});

test('导出采用较新的 IndexedDB 学习库，保留自测日志来源与未知业务字段', () => {
  const f = sample(); const newer = { ...db(20), bankNotes: { q: '中文批注' } };
  const backup = captureDeviceBackup(f.storage, ids, 100, '2.6.0', { math3_formula_srs_v1: json(newer) });
  assert.deepEqual(JSON.parse(backup.storage.math3_formula_srs_v1), newer);
});

test('旧格式：全部科目、单科和裸学习库均可预览，仅替换对应科目', () => {
  for (const payload of [
    { format: 'athena-all-backup', version: 1, subjects: { stats: db(2) } },
    { format: 'formula-memory', version: 2, subject: 'stats', db: db(2) },
    { subjects: { stats: db(2) } },
    { stats: db(2) }
  ]) {
    const plan = planDeviceBackup(payload, ids, 'math3');
    assert.equal(plan.kind, 'subjects');
    assert.deepEqual(plan.subjectIds, ['stats']);
    assert.ok(!plan.keys.includes('athena_act_v1'));
  }
  assert.deepEqual(planDeviceBackup(db(2), ids, 'math3').subjectIds, ['math3']);
});

test('预览拒绝未来版本、未知科目、凭据注入、损坏学习库且不产生写入', () => {
  const f = sample(); const backup = captureDeviceBackup(f.storage, ids, 100);
  const before = [...f.data];
  for (const payload of [
    { ...backup, version: 99 },
    { ...backup, storage: { ...backup.storage, athena_sync: '{}' } },
    { format: 'athena-all-backup', version: 1, subjects: { unknown: db(2) } },
    { ...backup, storage: { math3_formula_srs_v1: '{broken' } },
    { ...backup, storage: { math3_formula_srs_v1: json({ cards: [] }) } }
  ]) assert.throws(() => planDeviceBackup(payload, ids, 'math3'));
  assert.deepEqual([...f.data], before);
});

test('完整恢复：逐项核对、清理备份中不存在的旧数据、同步本地镜像，保留凭据与无关键', async () => {
  const source = sample(); const payload = captureDeviceBackup(source.storage, ids, 100);
  const target = fixture({ math3_formula_srs_v1: json(db(99)), stats_formula_srs_v1: json(db(88)), athena_mile_v1: '{"hits":[{"defId":"old"}]}',
    athena_sync: '{"token":"keep-local"}', unrelated: 'keep' });
  target.shadow.set('stats_formula_srs_v1', json(db(88)));
  const receipt = await applyDeviceBackup(payload, target.storage, target.mirror, ids, 'math3', 200);
  assert.equal(receipt.verified, true);
  assert.equal(target.storage.getItem('stats_formula_srs_v1'), null);
  assert.equal(target.shadow.has('stats_formula_srs_v1'), false);
  assert.equal(target.storage.getItem('athena_mile_v1'), null);
  assert.equal(target.storage.getItem('athena_sync'), '{"token":"keep-local"}');
  assert.equal(target.storage.getItem('unrelated'), 'keep');
  assert.equal(target.shadow.get('math3_formula_srs_v1'), payload.storage.math3_formula_srs_v1);
  assert.ok(target.storage.getItem(DEVICE_BACKUP_PAUSE_KEY));
  assert.equal(target.journal().phase, 'complete');
});

test('旧学习备份恢复：行动和偏好保持原值，仅清理对应科目的旧会话', async () => {
  const f = sample(); const act = f.storage.getItem('athena_act_v1');
  await applyDeviceBackup({ format: 'formula-memory', version: 2, subject: 'math3', db: db(2) }, f.storage, f.mirror, ids, 'math3', 200);
  assert.equal(f.storage.getItem('athena_act_v1'), act);
  assert.equal(f.storage.getItem('athena_global_prefs_v1'), '{"dailyNew":0}');
  assert.equal(f.storage.getItem('athena_quiz_session_v1:math3:cards'), null);
});

test('本地写入失败：学习、行动、偏好与镜像全部回退，恢复前副本仍可读取', async () => {
  const f = sample(); const before = new Map(f.data); const oldDb = json(db(12)); f.shadow.set('math3_formula_srs_v1', oldDb);
  const payload = captureDeviceBackup(f.storage, ids, 100); payload.storage.math3_formula_srs_v1 = json(db(50));
  f.failWrite('athena_act_v1');
  await assert.rejects(applyDeviceBackup(payload, f.storage, f.mirror, ids, 'math3', 200), /回退/);
  assert.deepEqual(f.data, before);
  assert.equal(f.shadow.get('math3_formula_srs_v1'), oldDb);
  assert.equal(f.journal().phase, 'rolled-back');
});

test('建立恢复保障失败：不写入本机；完成标记失败：回退两份存储', async () => {
  for (const step of [1, 2]) {
    const f = sample(); const before = new Map(f.data); f.failCommit(step);
    const payload = captureDeviceBackup(f.storage, ids, 100);
    await assert.rejects(applyDeviceBackup(payload, f.storage, f.mirror, ids, 'math3', 200));
    assert.deepEqual(f.data, before);
  }
});

test('恢复中断：下次启动依据持久副本回退，两次启动不会重复改动', async () => {
  const f = sample(); const payload = captureDeviceBackup(f.storage, ids, 100);
  await applyDeviceBackup(payload, f.storage, f.mirror, ids, 'math3', 200);
  f.journal().phase = 'applying';
  f.storage.setItem('math3_formula_srs_v1', json(db(99)));
  const result = await recoverDeviceBackup(f.storage, f.mirror, ids);
  assert.equal(result.recovered, true);
  assert.equal(f.storage.getItem('math3_formula_srs_v1'), payload.storage.math3_formula_srs_v1);
  assert.equal((await recoverDeviceBackup(f.storage, f.mirror, ids)).recovered, false);
});

test('白名单包含两类自测、习惯检查和队列移出偏好，不包含同步配置或恢复副本', () => {
  const keys = deviceBackupKeys(ids);
  for (const key of ['athena_habit_state_v1', 'athena_active_optout_v1', 'athena_quiz_session_v1:stats:wrong']) assert.ok(keys.includes(key));
  assert.ok(!keys.includes('athena_sync'));
  assert.ok(!keys.includes('athena_device_restore_v1'));
});

test('恢复后的自动同步暂停同时拦住启动同步和评分后的上传调度', () => {
  const syncSource = fs.readFileSync(new URL('../src/sync.mjs', import.meta.url), 'utf8');
  const block = syncSource.slice(syncSource.indexOf('  let syncPushTimer = null;'), syncSource.lastIndexOf('export {'));
  let calls = 0; let timers = 0;
  const ctx = { isDeviceBackupSyncPaused: () => true, syncCfg: () => ({ enabled: true }), syncConfigured: () => true,
    runSync: () => { calls++; return Promise.resolve({ local: [], both: [] }); }, setTimeout: () => { timers++; }, clearTimeout() {} };
  vm.runInNewContext(block, ctx);
  ctx.scheduleSyncPush(); ctx.autoSyncOnLaunch();
  assert.equal(calls, 0); assert.equal(timers, 0);
});

test('恢复后镜像核对不一致也会回退，不能显示恢复成功', async () => {
  const f = sample(); const before = new Map(f.data); let reads = 0;
  const read = f.mirror.read;
  f.mirror.read = async keys => { const values = await read(keys); if (++reads === 2) values.math3_formula_srs_v1 = '{}'; return values; };
  await assert.rejects(applyDeviceBackup(captureDeviceBackup(f.storage, ids, 100), f.storage, f.mirror, ids, 'math3', 200), /核对失败/);
  assert.deepEqual(f.data, before);
});

test('回退本身中断时保留恢复标记，下次启动继续回退', async () => {
  const f = sample(); const before = new Map(f.data); const commit = f.mirror.commit;
  let calls = 0;
  f.mirror.commit = async (values, journal) => {
    calls++;
    if (calls === 2 || calls === 3) throw new Error('temporary idb failure');
    return commit(values, journal);
  };
  await assert.rejects(applyDeviceBackup(captureDeviceBackup(f.storage, ids, 100), f.storage, f.mirror, ids, 'math3', 200), e => e.recoveryPending === true);
  assert.equal(f.journal().phase, 'applying');
  assert.equal((await recoverDeviceBackup(f.storage, f.mirror, ids)).recovered, true);
  assert.deepEqual(f.data, before);
});

test('恢复中断而保障记录不可用时停止加载，不把部分恢复当作成功', async () => {
  const f = sample(); f.storage.setItem(DEVICE_BACKUP_PROGRESS_KEY, '100');
  const before = new Map(f.data);
  await assert.rejects(recoverDeviceBackup(f.storage, f.mirror, ids), /保障记录暂不可用/);
  assert.deepEqual(f.data, before);
  await assert.rejects(applyDeviceBackup(captureDeviceBackup(f.storage, ids, 100), f.storage, f.mirror, ids, 'math3', 200), /未完成/);
});

test('已完成恢复仅清理遗留标记，不重复回退', async () => {
  const f = sample(); await applyDeviceBackup(captureDeviceBackup(f.storage, ids, 100), f.storage, f.mirror, ids, 'math3', 200);
  f.storage.setItem(DEVICE_BACKUP_PROGRESS_KEY, '200');
  assert.equal((await recoverDeviceBackup(f.storage, f.mirror, ids)).recovered, false);
  assert.equal(f.storage.getItem(DEVICE_BACKUP_PROGRESS_KEY), null);
});

test('跨科计划和未评分研读记录可随设备备份往返',()=>{
  const storage={athena_courses_v1:json(ids),athena_rotate_v1:'true',athena_read_v1_math3:json({lim01:{at:10,gap:1}})};
  const data={format:'athena-device-backup',version:1,exportedAt:1,storage};
  assert.deepEqual(planDeviceBackup(data,ids,'math3').entries,storage);
  storage.athena_read_v1_math3='{"lim01":null}';
  assert.throws(()=>planDeviceBackup(data,ids,'math3'),/研读记录/);
});

test('主动追溯加入的临时补卡在备份中保留，不产生错题归因',()=>{
  const key='athena_repair_v1_math3';
  const f=sample();
  const rows=[{id:'c',at:500,cause:'trace'}];
  f.storage.setItem(key,json(rows));
  const backup=captureDeviceBackup(f.storage,ids,600,'2.9.0');
  const plan=planDeviceBackup(backup,ids,'math3');
  assert.deepEqual(JSON.parse(plan.entries[key]),rows);
});

test('学习计划完整备份往返，拒绝重复科目、无效日期和缺失的选中计划',()=>{
  const f=sample();
  const p={id:'a',name:'复试',purpose:'考试备考',mode:'考试分值',date:'2028-02-29',
    minutes:180,fresh:500,review:null,rotate:true,subjects:[{sid:'stats',weight:150}]};
  const book={selected:'a',items:[p,{...p,id:'b',date:''}]};
  f.storage.setItem('athena_plans_v1',json(book));
  const backup=captureDeviceBackup(f.storage,ids,600,'2.9.0');
  assert.deepEqual(JSON.parse(planDeviceBackup(backup,ids,'math3').entries.athena_plans_v1),book);
  for (const bad of [{...book,selected:'missing'},{...book,items:[{...p,date:'2027-02-29'}]},
    {...book,items:[{...p,subjects:[...p.subjects,...p.subjects]}]}]) {
    backup.storage.athena_plans_v1=json(bad);
    assert.throws(()=>planDeviceBackup(backup,ids,'math3'),/学习计划/);
  }
});

test('计划备份完整保留字段版本和删除标记，不包含设备身份',()=>{
  const f=sample();
  const book={selected:'new',items:[{id:'new',name:'长期学习',purpose:'系统学习',mode:'等权',
    date:'',minutes:60,fresh:120,review:null,rotate:false,subjects:[{sid:'stats',weight:1}],
    versions:{date:5,mode:8}}],deleted:['old']};
  f.storage.setItem('athena_plans_v1',json(book));
  f.storage.setItem('athena_sync_device_v1','private');
  const backup=captureDeviceBackup(f.storage,ids,900,'2.9.0');
  const restore=planDeviceBackup(backup,ids,'stats');
  assert.equal(restore.summary.studyPlans,1);
  assert.equal(restore.summary.removedPlans,1);
  assert.equal(restore.entries.athena_sync_device_v1,undefined);
  assert.deepEqual(JSON.parse(restore.entries.athena_plans_v1),book);
  for (const bad of [{...book,deleted:['new']},{...book,deleted:['old','old']},
    {...book,items:[{...book.items[0],versions:{minutes:-1}}]}]) {
    backup.storage.athena_plans_v1=json(bad);
    assert.throws(()=>planDeviceBackup(backup,ids,'stats'),/学习计划/);
  }
});
