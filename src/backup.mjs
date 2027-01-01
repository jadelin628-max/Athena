// 完整备份与恢复；文件传输不改变各模块的存储及云同步边界。
const DEVICE_BACKUP_FORMAT = 'athena-device-backup';
const DEVICE_BACKUP_JOURNAL_KEY = 'athena_device_restore_v1';
const DEVICE_BACKUP_PAUSE_KEY = 'athena_backup_sync_pause_v1';
const DEVICE_BACKUP_PROGRESS_KEY = 'athena_backup_restore_in_progress_v1';
const DEVICE_BACKUP_GLOBAL_KEYS = [
  'formula_app_subject', 'ms3_formula_theme', 'athena_global_prefs_v1', 'athena_appearance_v1',
  'athena_act_v1', 'athena_habit_groups_v1', 'athena_habit_state_v1', 'athena_act_cfg_v1',
  'athena_focus_v1', 'athena_focus_reminder_ui_v1', 'athena_mile_v1',
  'athena_plans_v1', 'athena_budget_v1', 'athena_rotate_v1', 'athena_courses_v1', 'athena_construct_v1', 'athena_active_queue_v1', 'athena_active_optout_v1',
  'athena_wrong_cause_v1', 'athena_view_state_v1', 'athena_pilot_signals_v1'
];

function validPlanDate(date) {
  if (date==='') return true;
  return typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
}
// 学习计划的科目清单和权重方式必须作为一组替换。
function planGroups() {
  return [['name'],['purpose'],['date'],['minutes'],['fresh'],['review'],['rotate'],['mode','subjects'],['conflict'],['studyMask'],['reserve']];
}
function validPlanVersions(versions) {
  if (versions===undefined) return true;
  const keys=planGroups().map(group=>group[0]);
  return !!versions && typeof versions==='object' && !Array.isArray(versions) &&
    Object.entries(versions).every(([k,n])=>keys.includes(k) && Number.isSafeInteger(n) && n>0);
}
function validPlanBook(book,ids) {
  const amount=n=>Number.isSafeInteger(n) && n>=0;
  const removed=book?.deleted===undefined ? [] : book.deleted;
  if (!Array.isArray(removed) || removed.some(id=>typeof id!=='string'||!id) ||
      new Set(removed).size!==removed.length) return false;
  const deleted=new Set(removed);
  return Array.isArray(book?.items) && book.items.every(p=>
    !deleted.has(p?.id) && validPlanVersions(p?.versions) &&
    (p?.studyMask===undefined || (amount(p.studyMask) && p.studyMask>=1 && p.studyMask<=127)) &&
    (p?.reserve===undefined || amount(p.reserve)) &&
    (p?.conflict===undefined || typeof p.conflict==='boolean') &&
    typeof p?.id==='string' && p.id && typeof p.name==='string' && p.name.trim() &&
    ['系统学习','考试备考','长期保持'].includes(p.purpose) && validPlanDate(p.date) &&
    ['等权','考试分值','自定义'].includes(p.mode) && typeof p.rotate==='boolean' &&
    amount(p.fresh) && (p.review===null || amount(p.review)) && amount(p.minutes) && p.minutes>0 && p.minutes<=1440 &&
    Array.isArray(p.subjects) && p.subjects.length && p.subjects.every(s=>ids.includes(s?.sid) && Number.isSafeInteger(s.weight) && s.weight>0) &&
    new Set(p.subjects.map(s=>s.sid)).size===p.subjects.length) &&
    new Set(book.items.map(p=>p.id)).size===book.items.length &&
    (book.items.length ? book.items.some(p=>p.id===book.selected) : book.selected==='');
}
function backupObject(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
function deviceSubjectKeys(sid) {
  return ['athena_repair_v1_' + sid, 'athena_outcomes_v1_' + sid, 'athena_read_v1_' + sid, sid + '_formula_srs_v1', sid + '_formula_session_v2',
    'athena_quiz_session_v1:' + sid + ':cards', 'athena_quiz_session_v1:' + sid + ':wrong'];
}
function deviceBackupKeys(subjectIds) {
  return DEVICE_BACKUP_GLOBAL_KEYS.concat(subjectIds.flatMap(deviceSubjectKeys));
}
function backupReadKeys(storage, keys) {
  return Object.fromEntries(keys.map(function (key) { return [key, storage.getItem(key)]; }));
}
function backupDbKey(key) { return key.endsWith('_formula_srs_v1'); }

function backupEntry(key, raw, subjectIds) {
  if (typeof raw !== 'string') throw new Error('备份中的数据项格式不正确');
  if (key === 'formula_app_subject') {
    if (!subjectIds.includes(raw)) throw new Error('备份包含当前版本不支持的科目');
    return raw;
  }
  if (key === 'ms3_formula_theme') {
    if (raw !== 'light' && raw !== 'dark') throw new Error('备份中的外观设置不正确');
    return raw;
  }
  let value;
  try { value = JSON.parse(raw); } catch (e) { throw new Error('备份中的数据项不是有效 JSON'); }
  if (key==='athena_rotate_v1' && typeof value==='boolean') return JSON.stringify(value);
  if (key==='athena_courses_v1' && Array.isArray(value) && value.every(id=>subjectIds.includes(id))) return JSON.stringify(value);
  if (key==='athena_courses_v1' || key==='athena_rotate_v1') throw new Error('跨科计划格式不正确');
  if (key.startsWith('athena_repair_v1_')) {
    if (!Array.isArray(value) || value.some(row => typeof row?.id !== 'string' || !row.id ||
        !Number.isFinite(row.at) || !['no_recognition','condition_miss','trace'].includes(row.cause)) ||
        new Set(value.map(row=>row.id)).size !== value.length) throw new Error('临时补卡格式不正确');
    return JSON.stringify(value);
  }
  if (!backupObject(value)) throw new Error('备份中的数据容器不正确');
  if (key==='athena_plans_v1' && !validPlanBook(value,subjectIds)) throw new Error('学习计划格式不正确');
  if (key==='athena_budget_v1' && (!Number.isInteger(value.minutes)||value.minutes<1||value.minutes>1440||!backupObject(value.courses)||Object.values(value.courses).some(c=>![1,2,3].includes(c?.weight)||typeof c.date!=='string'))) throw new Error('计划预算格式不正确');
  if (key.startsWith('athena_outcomes_v1_') && Object.values(value).some(v=>!Number.isFinite(v?.t)||![1,2,3,4].includes(v.r)||typeof v.read!=='boolean'||!(v.seconds===null||Number.isFinite(v.seconds)))) throw new Error('回忆分组格式不正确');
  if (key.startsWith('athena_read_v1_') && Object.values(value).some(v=>!Number.isFinite(v?.at)||!Number.isInteger(v?.gap)||v.gap<0)) throw new Error('研读记录格式不正确');
  if (backupDbKey(key)) {
    if (!backupObject(value.cards) || (value.schemaVersion != null && value.schemaVersion !== 1)) throw new Error('学习库格式或版本不受支持');
    for (const name of ['settings', 'log', 'wrongs', 'custom', 'cardOverrides', 'customRel', 'bankNotes']) {
      if (value[name] != null && !backupObject(value[name])) throw new Error('学习库中的数据容器不正确');
    }
    for (const name of ['revlogs', 'quiz']) {
      if (value.log && value.log[name] != null && !Array.isArray(value.log[name])) throw new Error('学习记录格式不正确');
    }
    for (const c of Object.values(value.cards).concat(Object.values(value.wrongs || {}))) {
      if (!backupObject(c)) throw new Error('卡片学习记录格式不正确');
      for (const name of ['reps', 'ivl', 'due', 'lapses', 'step', 'grad', 'diff', 'stab', 'lastR', 'stateUpdatedAt', 'ivlR']) {
        if (c[name] != null && !Number.isFinite(c[name])) throw new Error('卡片学习记录包含无效数值');
      }
    }
  }
  const arrays = key === 'athena_act_v1' ? ['woops', 'habits']
    : key === 'athena_focus_v1' ? ['chains', 'units', 'orgs', 'archive', 'plans', 'precedents']
    : key === 'athena_mile_v1' ? ['hits'] : [];
  for (const name of arrays) {
    if (value[name] != null && !Array.isArray(value[name])) throw new Error('行动记录格式不正确');
  }
  return JSON.stringify(value);
}

function captureDeviceBackup(storage, subjectIds, at, appVersion, mirrors) {
  const values = backupReadKeys(storage, deviceBackupKeys(subjectIds));
  for (const key of Object.keys(mirrors || {})) {
    if (!backupDbKey(key) || !deviceBackupKeys(subjectIds).includes(key) || mirrors[key] == null) continue;
    const other = JSON.parse(mirrors[key]);
    let local = null;
    try { local = JSON.parse(values[key]); } catch (e) {}
    if (!local || (Number(other.updatedAt) || 0) > (Number(local.updatedAt) || 0)) values[key] = mirrors[key];
  }
  const entries = Object.fromEntries(Object.entries(values).filter(function (pair) { return pair[1] !== null; }));
  const payload = { format: DEVICE_BACKUP_FORMAT, version: 1, exportedAt: at || Date.now(), appVersion: appVersion || '', storage: entries };
  // 导出也校验，损坏数据不能静默缺席后被当成完整备份。
  payload.storage = planDeviceBackup(payload, subjectIds, subjectIds[0]).entries;
  return payload;
}

function deviceBackupSummary(entries) {
  const out = { subjects: 0, practicedCards: 0, wrongs: 0, revlogs: 0, quizzes: 0, woops: 0, habits: 0, focusUnits: 0, milestones: 0, studyPlans: 0, removedPlans: 0, localItems: 0 };
  for (const [key, raw] of Object.entries(entries)) {
    if (backupDbKey(key)) {
      const d = JSON.parse(raw); out.subjects++;
      out.practicedCards += Object.values(d.cards || {}).filter(function (c) { return (c.state && c.state !== 'new') || c.reps > 0 || c.lastR > 0; }).length;
      out.wrongs += Object.keys(d.wrongs || {}).length;
      out.revlogs += ((d.log || {}).revlogs || []).length;
      out.quizzes += ((d.log || {}).quiz || []).length;
    } else {
      out.localItems++;
      if (key==='athena_plans_v1') {
        const book=JSON.parse(raw);
        out.studyPlans=book.items?.length||0;
        out.removedPlans=book.deleted?.length||0;
      }
      if (key === 'athena_act_v1') { const d = JSON.parse(raw); out.woops = (d.woops || []).length; out.habits = (d.habits || []).length; }
      if (key === 'athena_focus_v1') out.focusUnits = (JSON.parse(raw).units || []).length;
      if (key === 'athena_mile_v1') out.milestones = (JSON.parse(raw).hits || []).length;
    }
  }
  return out;
}

function planDeviceBackup(input, subjectIds, activeSubject) {
  let data = input;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (e) { throw new Error('不是有效的 JSON 备份文件'); }
  }
  if (!backupObject(data)) throw new Error('备份文件格式不正确');
  let kind, entries, keys, sids;
  if (data.format === DEVICE_BACKUP_FORMAT) {
    if (data.version !== 1 || !Number.isFinite(data.exportedAt) || !backupObject(data.storage)) throw new Error('完整备份格式或版本不受支持');
    kind = 'device'; entries = { ...data.storage }; keys = deviceBackupKeys(subjectIds);
    if (!Object.keys(entries).length) throw new Error('备份没有可恢复的数据');
    sids = subjectIds.filter(function (sid) { return Object.hasOwn(entries, sid + '_formula_srs_v1'); });
  } else {
    kind = 'subjects';
    let subjects;
    if (data.format === 'athena-all-backup') {
      if (data.version !== 1) throw new Error('全部科目备份版本不受支持');
      subjects = data.subjects;
    } else if (data.format === 'formula-memory') {
      if (data.version !== 2 || typeof data.subject !== 'string') throw new Error('单科备份版本不受支持');
      subjects = { [data.subject]: data.db };
    } else if (!data.format && backupObject(data.cards)) subjects = { [activeSubject]: data };
    else if (!data.format && backupObject(data.subjects)) subjects = data.subjects;
    else if (!data.format) subjects = data;
    else throw new Error('无法识别此备份格式');
    if (!backupObject(subjects) || !Object.keys(subjects).length) throw new Error('文件中没有可恢复的科目');
    sids = Object.keys(subjects);
    if (!sids.every(function (sid) { return subjectIds.includes(sid); })) throw new Error('备份包含当前版本不支持的科目');
    entries = Object.fromEntries(sids.map(function (sid) { return [sid + '_formula_srs_v1', JSON.stringify(subjects[sid])]; }));
    keys = sids.flatMap(deviceSubjectKeys);
  }
  for (const key of Object.keys(entries)) {
    if (!keys.includes(key)) throw new Error('备份包含当前版本不支持的数据项');
    entries[key] = backupEntry(key, entries[key], subjectIds);
  }
  return { kind: kind, entries: entries, keys: keys, subjectIds: sids, exportedAt: data.exportedAt || null,
    appVersion: typeof data.appVersion === 'string' ? data.appVersion : '', summary: deviceBackupSummary(entries) };
}

function backupWriteKeys(storage, keys, entries) {
  // 先释放被替换的数据，避免新旧两份同时占用本地存储配额。
  keys.forEach(function (key) { storage.removeItem(key); });
  keys.forEach(function (key) { if (entries[key] != null) storage.setItem(key, entries[key]); });
}
function backupCheckKeys(storage, keys, entries) {
  return keys.every(function (key) { return storage.getItem(key) === (entries[key] ?? null); });
}
async function rollbackDeviceBackup(journal, storage, mirror) {
  backupWriteKeys(storage, journal.keys, journal.beforeLocal);
  if (journal.pauseBefore === null) storage.removeItem(DEVICE_BACKUP_PAUSE_KEY);
  else storage.setItem(DEVICE_BACKUP_PAUSE_KEY, journal.pauseBefore);
  if (!backupCheckKeys(storage, journal.keys, journal.beforeLocal)) throw new Error('原始数据回退核对失败');
  await mirror.commit(journal.beforeMirror, { ...journal, phase: 'rolled-back' });
  try { storage.removeItem(DEVICE_BACKUP_PROGRESS_KEY); } catch (e) {}
}

async function applyDeviceBackup(input, storage, mirror, subjectIds, activeSubject, at) {
  const plan = planDeviceBackup(input, subjectIds, activeSubject);
  if (storage.getItem(DEVICE_BACKUP_PROGRESS_KEY)) throw new Error('尚有未完成的恢复，请先重新载入应用');
  const allKeys = deviceBackupKeys(subjectIds);
  const beforeLocal = backupReadKeys(storage, allKeys);
  const dbKeys = plan.keys.filter(backupDbKey);
  const beforeMirror = await mirror.read(dbKeys);
  const receipt = { at: at || Date.now(), kind: plan.kind, summary: plan.summary, items: plan.keys.length, verified: false };
  const journal = { v: 1, phase: 'applying', at: receipt.at, keys: plan.keys, beforeLocal: beforeLocal,
    beforeMirror: beforeMirror, pauseBefore: storage.getItem(DEVICE_BACKUP_PAUSE_KEY), receipt: receipt };
  const nextMirror = Object.fromEntries(dbKeys.map(function (key) { return [key, plan.entries[key] ?? null]; }));
  // 镜像与恢复前副本在同一事务提交。失败发生在本地存储写入之前。
  await mirror.commit(nextMirror, journal);
  try {
    storage.setItem(DEVICE_BACKUP_PROGRESS_KEY, String(receipt.at));
    backupWriteKeys(storage, plan.keys, plan.entries);
    storage.setItem(DEVICE_BACKUP_PAUSE_KEY, JSON.stringify({ at: receipt.at }));
    if (!backupCheckKeys(storage, plan.keys, plan.entries)) throw new Error('恢复后逐项核对失败');
    const verifiedMirror = await mirror.read(dbKeys);
    if (!dbKeys.every(function (key) { return verifiedMirror[key] === nextMirror[key]; })) throw new Error('恢复后的备用存储核对失败');
    receipt.verified = true;
    await mirror.commit({}, { ...journal, phase: 'complete' });
    try { storage.removeItem(DEVICE_BACKUP_PROGRESS_KEY); } catch (e) {}
    return receipt;
  } catch (error) {
    try { await rollbackDeviceBackup(journal, storage, mirror); }
    catch (rollbackError) {
      const pending = new Error('恢复中断，恢复前副本已保留；请重新载入应用完成回退'); pending.recoveryPending = true; throw pending;
    }
    throw new Error('恢复未完成，已回退到原数据：' + (error.message || error));
  }
}

async function recoverDeviceBackup(storage, mirror, subjectIds) {
  const journal = await mirror.readJournal();
  const pending = storage.getItem(DEVICE_BACKUP_PROGRESS_KEY);
  if (!journal && pending) throw new Error('未完成恢复的保障记录暂不可用，请重新载入后重试');
  if (!journal || journal.phase !== 'applying') {
    if (pending && journal && (journal.phase === 'complete' || journal.phase === 'rolled-back')) {
      try { storage.removeItem(DEVICE_BACKUP_PROGRESS_KEY); } catch (e) {}
    } else if (pending) throw new Error('恢复记录无法识别，已停止加载数据');
    return { recovered: false };
  }
  const allowed = deviceBackupKeys(subjectIds);
  if (journal.v !== 1 || !Array.isArray(journal.keys) || !journal.keys.every(function (key) { return allowed.includes(key); })
      || !backupObject(journal.beforeLocal) || !backupObject(journal.beforeMirror)
      || !Object.keys(journal.beforeMirror).every(function (key) { return allowed.includes(key) && backupDbKey(key); })) throw new Error('恢复前副本无法识别，已停止加载数据');
  await rollbackDeviceBackup(journal, storage, mirror);
  return { recovered: true };
}

export { validPlanBook, planGroups, DEVICE_BACKUP_PAUSE_KEY, DEVICE_BACKUP_PROGRESS_KEY, deviceBackupKeys, captureDeviceBackup, planDeviceBackup, deviceBackupSummary, applyDeviceBackup, recoverDeviceBackup };

// 浏览器适配层。恢复期间阻止旧内存的延迟保存与后台同步写回。
let deviceBackupLocked = false;
let deviceBackupWriting = false;

function deviceBackupMirror() {
  return {
    read: function (keys) {
      return idbOpen().then(function (db) {
        return new Promise(function (resolve, reject) {
          const out = {}; const tx = db.transaction('kv', 'readonly');
          keys.forEach(function (key) {
            const req = tx.objectStore('kv').get(key);
            req.onsuccess = function () { out[key] = req.result == null ? null : JSON.stringify(req.result); };
          });
          tx.oncomplete = function () { db.close(); resolve(out); };
          tx.onabort = tx.onerror = function () { db.close(); reject(tx.error || new Error('备用存储读取失败')); };
        });
      });
    },
    readJournal: function () { return idbGet(DEVICE_BACKUP_JOURNAL_KEY); },
    commit: function (values, journal) {
      return idbOpen().then(function (db) {
        return new Promise(function (resolve, reject) {
          const tx = db.transaction('kv', 'readwrite'); const kv = tx.objectStore('kv');
          try {
            Object.entries(values).forEach(function (pair) {
              if (pair[1] === null) kv.delete(pair[0]); else kv.put(JSON.parse(pair[1]), pair[0]);
            });
            kv.put(journal, DEVICE_BACKUP_JOURNAL_KEY);
          } catch (e) { tx.abort(); db.close(); reject(e); return; }
          tx.oncomplete = function () { db.close(); resolve(); };
          tx.onabort = tx.onerror = function () { db.close(); reject(tx.error || new Error('无法保存恢复前副本')); };
        });
      });
    }
  };
}

function isDeviceBackupSyncPaused() {
  if (deviceBackupLocked) return true;
  try { return !!localStorage.getItem(DEVICE_BACKUP_PAUSE_KEY); } catch (e) { return false; }
}
function resumeDeviceBackupSync() {
  try { localStorage.removeItem(DEVICE_BACKUP_PAUSE_KEY); } catch (e) { return false; }
  return true;
}
async function recoverDeviceBackupOnBoot() {
  const mirror = deviceBackupMirror();
  let journal;
  try { journal = await mirror.readJournal(); }
  catch (e) {
    if (localStorage.getItem(DEVICE_BACKUP_PROGRESS_KEY)) throw new Error('未完成恢复的保障记录暂不可用，请重新载入后重试');
    return false;
  }
  if ((!journal || journal.phase !== 'applying') && !localStorage.getItem(DEVICE_BACKUP_PROGRESS_KEY)) return false;
  return (await recoverDeviceBackup(localStorage, mirror, Object.keys(subjectList()))).recovered;
}

async function exportDeviceBackup() {
  if (typeof settleStudyTime === 'function') settleStudyTime();
  if (typeof flushSave === 'function') flushSave();
  const ids = Object.keys(subjectList());
  let mirrors = {};
  try { mirrors = await deviceBackupMirror().read(ids.map(function (sid) { return sid + '_formula_srs_v1'; })); } catch (e) {}
  const payload = captureDeviceBackup(localStorage, ids, Date.now(), VERSION, mirrors);
  const date = new Date(payload.exportedAt);
  const stamp = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  downloadJson(payload, 'Athena-完整备份-' + stamp + '.json');
  toast('完整备份已导出');
  return payload;
}

const DEVICE_BACKUP_SUMMARY_LABELS = {
  subjects: '学科学习库', practicedCards: '已开始学习的知识卡', wrongs: '错题', revlogs: '评分记录', quizzes: '自测报告',
  studyPlans: '学习计划', removedPlans: '计划删除标记', woops: 'WOOP 计划', habits: '习惯', focusUnits: '专注单元', milestones: '里程碑', localItems: '本地设置与会话'
};
function backupSummaryTable(summary, current) {
  const table = el('table', 'backup-summary');
  const head = el('tr'); ['内容', '备份中', '本机当前'].forEach(function (label) { head.appendChild(el('th', null, label)); });
  table.appendChild(head);
  Object.keys(DEVICE_BACKUP_SUMMARY_LABELS).forEach(function (key) {
    const row = el('tr'); row.appendChild(el('td', null, DEVICE_BACKUP_SUMMARY_LABELS[key]));
    row.appendChild(el('td', null, String(summary[key] || 0))); row.appendChild(el('td', null, String(current[key] || 0))); table.appendChild(row);
  });
  return table;
}

function previewDeviceBackup(text) {
  const ids = Object.keys(subjectList());
  planDeviceBackup(text, ids, currentSubjectId);
  const parsed = typeof text === 'string' ? JSON.parse(text) : JSON.parse(JSON.stringify(text));
  const plan = planDeviceBackup(parsed, ids, currentSubjectId);
  if (typeof flushSave === 'function') flushSave();
  const currentEntries = backupReadKeys(localStorage, plan.keys);
  const present = Object.fromEntries(Object.entries(currentEntries).filter(function (pair) { return pair[1] !== null; }));
  let current = {};
  try { current = deviceBackupSummary(present); } catch (e) {} // 当前损坏的数据仍允许从有效备份恢复。
  const dialog = el('dialog', 'backup-dialog'); dialog.setAttribute('aria-labelledby', 'backup-preview-title');
  const title = el('h2', null, '恢复备份前预览'); title.id = 'backup-preview-title'; dialog.appendChild(title);
  dialog.appendChild(el('p', 'muted', plan.exportedAt ? '备份时间：' + new Date(plan.exportedAt).toLocaleString() : '旧格式备份未记录导出时间'));
  dialog.appendChild(el('p', null, plan.kind === 'device'
    ? '将替换本机的全部学习、行动、本地设置与会话，备份中没有的对应数据会清除。'
    : '将替换 ' + plan.subjectIds.map(function (sid) { return subjectList()[sid].name; }).join('、') + ' 的学习数据并重建这些科目的会话；行动和全局设置保留。'));
  dialog.appendChild(backupSummaryTable(plan.summary, current));
  dialog.appendChild(el('p', 'muted', '恢复前会保留本机副本；完成后逐项核对。同步账号配置保留，自动同步暂停，核对后可在设置中继续同步。'));
  const message = el('p', 'backup-result'); message.setAttribute('role', 'status'); dialog.appendChild(message);
  const progress = el('progress', 'wait-progress'); progress.max = 3; progress.value = 0; progress.hidden = true;
  progress.setAttribute('aria-label', '恢复备份进度'); dialog.appendChild(progress);
  const actions = el('div', 'backup-actions');
  const cancel = el('button', 'btn', '取消'); cancel.id = 'backup-cancel';
  const confirm = el('button', 'btn primary', '确认恢复'); confirm.id = 'backup-confirm';
  actions.appendChild(cancel); actions.appendChild(confirm); dialog.appendChild(actions);
  let busy = false;
  const close = function () { if (!busy) { dialog.close(); dialog.remove(); } };
  cancel.addEventListener('click', close);
  dialog.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  confirm.addEventListener('click', async function () {
    if (busy) return;
    busy = true; confirm.disabled = true; cancel.disabled = true; progress.hidden = false; progress.value = 0; message.textContent = '正在等待同步结束…';
    deviceBackupLocked = true;
    try {
      if (typeof waitForSyncIdle === 'function') await waitForSyncIdle();
      progress.value = 1; message.textContent = '正在准备恢复前副本…';
      if (typeof settleStudyTime === 'function') settleStudyTime();
      if (typeof flushSave === 'function') flushSave();
      if (typeof prepareStoreForBackup === 'function') await prepareStoreForBackup();
      progress.value = 2; message.textContent = '正在恢复并核对数据…';
      if (typeof focusReminderClear === 'function') focusReminderClear();
      deviceBackupWriting = true;
      await applyDeviceBackup(parsed, localStorage, deviceBackupMirror(), ids, currentSubjectId);
      // 完整恢复替换了计划库。刷新会保留标签页会话，不能把旧的运行标记带入同名计划。
      if (plan.kind==='device') {
        try { sessionStorage.removeItem(runningKey); } catch {}
      }
      progress.value = 3;
      message.textContent = '恢复已完成并核对，正在重新载入…';
      location.reload();
    } catch (e) {
      progress.hidden = true;
      message.textContent = e.message || '恢复失败';
      if (e.recoveryPending) {
        cancel.textContent = '重新载入并回退'; cancel.disabled = false;
        cancel.addEventListener('click', function () { location.reload(); });
        return;
      }
      deviceBackupWriting = false; deviceBackupLocked = false; busy = false;
      confirm.disabled = false; cancel.disabled = false;
      if (typeof focusReminderStart === 'function') focusReminderStart();
    }
  });
  document.body.appendChild(dialog); dialog.showModal(); cancel.focus();
  return plan;
}

async function downloadDeviceRecoveryBackup() {
  const journal = await deviceBackupMirror().readJournal();
  if (!journal || !journal.beforeLocal) throw new Error('还没有恢复前副本');
  const payload = { format: DEVICE_BACKUP_FORMAT, version: 1, exportedAt: journal.at, appVersion: VERSION,
    storage: Object.fromEntries(Object.entries(journal.beforeLocal).filter(function (pair) { return pair[1] !== null; })) };
  downloadJson(payload, 'Athena-恢复前副本.json');
  toast('恢复前副本已下载，可通过恢复备份入口预览并恢复');
}

function renderDeviceBackupStatus(container) {
  const status = el('p', 'muted backup-status'); status.setAttribute('role', 'status'); container.appendChild(status);
  deviceBackupMirror().readJournal().then(function (journal) {
    if (!journal || !status.isConnected) return;
    if (journal.phase === 'rolled-back') status.textContent = '上次恢复未完成，已回退到恢复前数据。';
    else if (journal.phase === 'complete') {
      const r = journal.receipt;
      status.textContent = '上次恢复已逐项核对：' + r.summary.subjects + ' 科学习库、' + r.summary.revlogs + ' 条评分记录、'
        + r.summary.habits + ' 个习惯、' + r.summary.focusUnits + ' 个专注单元（' + new Date(r.at).toLocaleString() + '）。';
    }
  }).catch(function () {});
}
