import { validPlanBook, planGroups } from './backup.mjs';
  // ---------------- 云同步（GitHub 私仓后端，本地优先、尽力而为） ----------------
  // 数据布局（私有仓库内）：
  //   athena-sync/data/{学科id}.json                 —— 该学科完整 DB（含 updatedAt 修改时间戳）
  //   athena-sync/archive/{学科id}/{ISO时间}.json     —— 被覆盖版本的自动归档（任何覆盖前先归档，不丢数据）
  // 同步策略：逐条归并并比较内容；有分歧时归档，单向覆盖前必须先归档被覆盖侧。
  // 设置存 localStorage（athena_sync），不属于学习数据、不参与同步。
  // 失败永不影响本地使用：token 失效/断网时静默跳过，状态记录在设置里。

  const SYNC_CFG_KEY = 'athena_sync';
  const SYNC_DIR = 'athena-sync';
  const SYNC_TOLERANCE_MS = 2000; // 兼容旧调用签名；本机改动不再使用容差跳过同步
  const SYNC_QUIZ_MAX = 200; // 自测记录合并上限（与 quiz.mjs 的 QUIZ_MAX_RECORDS / store.mjs 的 STORED_QUIZ_MAX_RECORDS 同口径）

  function syncCfg() {
    try { return JSON.parse(localStorage.getItem(SYNC_CFG_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveSyncCfg(cfg) {
    try { localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  // —— Base64（UTF-8 安全，GitHub contents API 要求）——
  function b64encodeUtf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64decodeUtf8(b64) {
    const bin = atob(String(b64).replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // —— T180：字节级 base64 + gzip 载荷（GitHub contents API 存的是 base64 字节）——
  // 老版 b64decodeUtf8 用 TextDecoder 解字节，遇到 gzip 二进制会产生替换字符，不能拿来解压；
  // 这里补一组纯字节往返，b64encodeUtf8 / b64decodeUtf8 保留作为「明文回退」与既有测试口径。
  function b64encodeBytes(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64decodeBytes(b64) {
    const bin = atob(String(b64).replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  function syncIsGzipBytes(bytes) {
    return !!bytes && bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
  }
  // 压缩流在旧浏览器 / 部分 WebView 里可能缺席：返回 null，由调用方回退明文。
  // 压缩只是加速手段，绝不能成为同步能否进行的前提。
  async function syncGzipEncode(obj) {
    if (typeof CompressionStream === 'undefined' || typeof Blob === 'undefined' || typeof Response === 'undefined') return null;
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    const buf = await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    return new Uint8Array(buf);
  }
  async function syncGzipDecode(bytes) {
    const buf = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    return JSON.parse(new TextDecoder().decode(buf));
  }
  async function syncEncodeContent(obj) {
    try {
      const z = await syncGzipEncode(obj);
      if (z) return b64encodeBytes(z);
    } catch (e) { /* 压缩失败不阻断同步，退回明文 */ }
    return b64encodeUtf8(JSON.stringify(obj));
  }
  // 下载解码：按 gzip 魔数区分新旧格式，两种都读得了。
  // 老客户端若读到 gzip，b64decodeUtf8 + JSON.parse 会在任何写回之前抛错 → 该科计入 failed，
  // 不会用本机旧数据覆盖云端（fail-safe）；所有设备刷新到新版后即恢复。
  async function syncDecodeContent(b64) {
    const bytes = b64decodeBytes(b64);
    if (syncIsGzipBytes(bytes)) return syncGzipDecode(bytes);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // —— LWW 决策已被 mergeDb 合并取代：覆盖改为逐卡归并，多端同时打开安全 ——

  // 卡片合并：调度状态整组取 lastR 较新一方（一次评分产生的一致整体）；
  // 笔记独立取 noteUpd 较新一方（withNotes=true，复习与笔记互不挤掉）。
  // 克隆胜者，避免对传入对象产生副作用；撤销以 stateUpdatedAt 参与比较。
  function mergeCard(a, b, withNotes) {
    const aStamp = Math.max(Number(a.stateUpdatedAt) || 0, Number(a.lastR) || 0);
    const bStamp = Math.max(Number(b.stateUpdatedAt) || 0, Number(b.lastR) || 0);
    const winner = Object.assign({}, bStamp > aStamp ? b : a);
    if (withNotes) {
      const an = Number(a.noteUpd) || 0, bn = Number(b.noteUpd) || 0;
      // 笔记时间相同时保留本地非空笔记；老版本没有时间戳时至少保住另一侧的非空内容。
      if ('notes' in a || 'notes' in b) {
        if (an === bn) winner.notes = a.notes || b.notes || '';
        else winner.notes = an > bn ? (a.notes || '') : (b.notes || '');
      }
      if (an || bn) winner.noteUpd = Math.max(an, bn);
    }
    return winner;
  }

  // —— 合并时的畸形输入安全取值（云同步负载可能来自旧版本 / 手工编辑 / 损坏文件）——
  // 合法形态（普通对象 / 数组）原样返回；undefined / null / 非对象 / 非数组一律降级为空对象 / 空数组：
  // 合并按「该侧没有这段数据」继续，坏数据按既有净化精神丢弃，绝不因 TypeError 中断整条同步链路。
  function syncSafeMap(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {}; }
  function syncSafeList(v) { return Array.isArray(v) ? v : []; }

  // 比较真实内容而非对象键顺序；空容器与不存在等价，避免首次规范化造成反复上传。
  function syncCanonical(value) {
    if (Array.isArray(value)) return value.map(syncCanonical);
    if (!value || typeof value !== 'object') return value;
    const out = {};
    Object.keys(value).sort().forEach(function (key) {
      const v = syncCanonical(value[key]);
      if (v === undefined || (v && typeof v === 'object' && Object.keys(v).length === 0)) return;
      out[key] = v;
    });
    return out;
  }
  function syncEqual(a, b) { return JSON.stringify(syncCanonical(a)) === JSON.stringify(syncCanonical(b)); }
  function syncDbContent(db) {
    const d = db || {};
    return { cards: d.cards || {}, wrongs: d.wrongs || {}, custom: d.custom || {},
      cardOverrides: d.cardOverrides || {}, customRel: d.customRel || {}, bankNotes: d.bankNotes || {},
      syncRecordsV1: d.syncRecordsV1 || {}, log: d.log || {} };
  }
  function syncRevlogKey(e) { return [e.t || 0, e.cid || '', e.r || 0].join('|'); }
  function syncSnapshot(value) { return value == null ? null : JSON.parse(JSON.stringify(value)); }

  const SYNC_COUNTER_FIELDS = ['daily', 'studyTime', 'counts', 'detail'];
  const SYNC_RECORD_FIELDS = ['wrongs', 'custom', 'cardOverrides', 'customRel', 'bankNotes'];
  let syncDeviceFallback = '';
  function syncDeviceId() {
    try {
      let id = localStorage.getItem('athena_sync_device_v1');
      if (!id) {
        id = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
        localStorage.setItem('athena_sync_device_v1', id);
      }
      return id;
    } catch (e) {
      if (!syncDeviceFallback) syncDeviceFallback = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      return syncDeviceFallback;
    }
  }
  function syncCounterFlat(log) {
    const out = {};
    SYNC_COUNTER_FIELDS.forEach(function (kind) {
      const days = syncSafeMap(log && log[kind]);
      Object.keys(days).forEach(function (day) {
        const nested = kind === 'counts' || kind === 'detail';
        const values = nested ? syncSafeMap(days[day]) : { '': days[day] };
        Object.keys(values).forEach(function (field) {
          const v = Number(values[field]);
          if (Number.isFinite(v) && v >= 0) out[JSON.stringify([kind, day, field])] = v;
        });
      });
    });
    return out;
  }
  function syncMaxNumbers(target, source) {
    Object.keys(syncSafeMap(source)).forEach(function (key) {
      const n = Number(source[key]);
      if (Number.isFinite(n) && n >= 0) target[key] = Math.max(Number(target[key]) || 0, n);
    });
  }
  function syncCounterSums(devices) {
    const sums = {};
    Object.keys(syncSafeMap(devices)).forEach(function (id) {
      const device = syncSafeMap(devices[id]);
      Object.keys(syncSafeMap(device.plus)).forEach(function (key) {
        sums[key] = (sums[key] || 0) + Math.max(0, Number(device.plus[key]) || 0);
      });
      Object.keys(syncSafeMap(device.minus)).forEach(function (key) {
        sums[key] = (sums[key] || 0) - Math.max(0, Number(device.minus[key]) || 0);
      });
    });
    return sums;
  }
  function syncCounterReconcile(meta, totals, extraKeys) {
    const sums = syncCounterSums(meta.devices);
    const tracked = new Set(Object.keys(syncSafeMap(meta.base)).concat(Object.keys(sums), extraKeys || []));
    tracked.forEach(function (key) {
      // 旧客户端可能保留了元数据，却只更新旧式总数；把无法归属的增量并入历史基线。
      const baseline = Math.max(Number(meta.base[key]) || 0, (Number(totals[key]) || 0) - (sums[key] || 0), 0);
      if (baseline) meta.base[key] = baseline; else delete meta.base[key];
    });
  }
  // 按设备分别记录正负增量；相同设备合并取最大值，不同设备的增量相加。
  function syncCaptureChanges(db, previous) {
    if (!db || !db.log) return;
    const before = syncCounterFlat(previous && previous.log);
    const after = syncCounterFlat(db.log);
    const keys = new Set(Object.keys(before).concat(Object.keys(after)));
    const differences = [];
    keys.forEach(function (key) {
      const delta = (after[key] || 0) - (before[key] || 0);
      if (delta) differences.push([key, delta]);
    });
    if (differences.length) {
      let meta = db.log.syncCounterV1;
      if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
        const previousMeta = syncSafeMap(previous && previous.log && previous.log.syncCounterV1);
        // 清空统计时保留原增量的身份，再记录扣减，不能把已有总量重新当作基线。
        meta = db.log.syncCounterV1 = Object.keys(previousMeta).length
          ? syncSnapshot(previousMeta) : { base: {}, devices: {} };
      }
      if (!meta.base || typeof meta.base !== 'object' || Array.isArray(meta.base)) meta.base = {};
      if (!meta.devices || typeof meta.devices !== 'object' || Array.isArray(meta.devices)) meta.devices = {};
      syncCounterReconcile(meta, before, differences.map(function (entry) { return entry[0]; }));
      const id = syncDeviceId();
      const device = meta.devices[id] = syncSafeMap(meta.devices[id]);
      device.plus = syncSafeMap(device.plus);
      device.minus = syncSafeMap(device.minus);
      differences.forEach(function (entry) {
        const bucket = entry[1] > 0 ? device.plus : device.minus;
        bucket[entry[0]] = (Number(bucket[entry[0]]) || 0) + Math.abs(entry[1]);
      });
    }
    const oldVersions = syncSafeMap(previous && previous.syncRecordsV1);
    const existing = syncSafeMap(db.syncRecordsV1);
    let versions = null;
    SYNC_RECORD_FIELDS.forEach(function (kind) {
      const old = syncSafeMap(previous && previous[kind]), current = syncSafeMap(db[kind]);
      new Set(Object.keys(old).concat(Object.keys(current))).forEach(function (id) {
        if (syncEqual(old[id], current[id])) return;
        if (!versions) {
          versions = db.syncRecordsV1 = {
            writes: syncSnapshot(syncSafeMap(existing.writes)),
            deletes: syncSnapshot(syncSafeMap(existing.deletes))
          };
        }
        const type = Object.prototype.hasOwnProperty.call(current, id) ? 'writes' : 'deletes';
        if (!versions[type][kind]) versions[type][kind] = {};
        const last = Math.max(Number((syncSafeMap(syncSafeMap(oldVersions.writes)[kind]))[id]) || 0,
          Number((syncSafeMap(syncSafeMap(oldVersions.deletes)[kind]))[id]) || 0,
          Number((syncSafeMap(syncSafeMap(versions.writes)[kind]))[id]) || 0,
          Number((syncSafeMap(syncSafeMap(versions.deletes)[kind]))[id]) || 0);
        versions[type][kind][id] = Math.max(Date.now(), last + 1);
      });
    });
  }
  function syncMergeCounters(a, b, result) {
    const am = syncSafeMap(a && a.syncCounterV1), bm = syncSafeMap(b && b.syncCounterV1);
    if (!Object.keys(am).length && !Object.keys(bm).length) return;
    const meta = { base: {}, devices: {} };
    const sources = [[am, a], [bm, b]];
    sources.forEach(function (pair) {
      const m = pair[0];
      if (Object.keys(m).length) {
        const adjusted = { base: syncSnapshot(syncSafeMap(m.base)), devices: syncSafeMap(m.devices) };
        syncCounterReconcile(adjusted, syncCounterFlat(pair[1]));
        syncMaxNumbers(meta.base, adjusted.base);
      }
      Object.keys(syncSafeMap(m.devices)).forEach(function (id) {
        const source = syncSafeMap(m.devices[id]);
        const device = meta.devices[id] || (meta.devices[id] = { plus: {}, minus: {} });
        syncMaxNumbers(device.plus, source.plus);
        syncMaxNumbers(device.minus, source.minus);
      });
    });
    const sums = syncCounterSums(meta.devices);
    // 旧版只有总数，无法还原旧设备并发；作为保守基线，避免计数回退或重复累计。
    const legacy = {};
    const tracked = new Set(Object.keys(meta.base).concat(Object.keys(sums)));
    sources.forEach(function (pair) {
      const own = new Set(Object.keys(syncSafeMap(pair[0].base)).concat(Object.keys(syncCounterSums(pair[0].devices))));
      const values = syncCounterFlat(pair[1]);
      tracked.forEach(function (key) {
        if (!own.has(key) && Object.prototype.hasOwnProperty.call(values, key)) legacy[key] = Math.max(legacy[key] || 0, values[key]);
      });
    });
    Object.keys(legacy).forEach(function (key) { meta.base[key] = Math.max(meta.base[key] || 0, legacy[key] - (sums[key] || 0), 0); });
    new Set(Object.keys(meta.base).concat(Object.keys(sums))).forEach(function (key) {
      let parts;
      try { parts = JSON.parse(key); } catch (e) { return; }
      if (!Array.isArray(parts) || parts.length !== 3 || SYNC_COUNTER_FIELDS.indexOf(parts[0]) < 0 ||
          typeof parts[1] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(parts[1]) ||
          typeof parts[2] !== 'string' || ['__proto__', 'constructor', 'prototype'].indexOf(parts[2]) >= 0) return;
      const kind = parts[0], day = parts[1], field = parts[2];
      const value = Math.max(0, (Number(meta.base[key]) || 0) + (sums[key] || 0));
      if (!result[kind] || typeof result[kind] !== 'object') result[kind] = {};
      if (kind === 'counts' || kind === 'detail') {
        if (!result[kind][day] || typeof result[kind][day] !== 'object') result[kind][day] = {};
        result[kind][day][field] = value;
      } else result[kind][day] = value;
    });
    result.syncCounterV1 = meta;
  }
  function syncMergeRecordVersions(out, local, remote) {
    const merged = { writes: {}, deletes: {} };
    ['writes', 'deletes'].forEach(function (type) {
      SYNC_RECORD_FIELDS.forEach(function (kind) {
        const values = {};
        [local, remote].forEach(function (db) {
          syncMaxNumbers(values, syncSafeMap(syncSafeMap(syncSafeMap(db.syncRecordsV1)[type])[kind]));
        });
        if (Object.keys(values).length) merged[type][kind] = values;
      });
    });
    SYNC_RECORD_FIELDS.forEach(function (kind) {
      if (kind !== 'wrongs') {
        const localWrites = syncSafeMap(syncSafeMap(syncSafeMap(local.syncRecordsV1).writes)[kind]);
        const remoteWrites = syncSafeMap(syncSafeMap(syncSafeMap(remote.syncRecordsV1).writes)[kind]);
        const l = syncSafeMap(local[kind]), r = syncSafeMap(remote[kind]);
        Object.keys(r).forEach(function (id) {
          if (Object.prototype.hasOwnProperty.call(l, id) && (Number(remoteWrites[id]) || 0) > (Number(localWrites[id]) || 0)) out[kind][id] = r[id];
        });
      }
      const deleted = syncSafeMap(merged.deletes[kind]), written = syncSafeMap(merged.writes[kind]);
      Object.keys(deleted).forEach(function (id) {
        if (deleted[id] >= (Number(written[id]) || 0)) delete out[kind][id];
      });
    });
    if (Object.keys(merged.writes).length || Object.keys(merged.deletes).length) out.syncRecordsV1 = merged;
  }

  // 前台计时是自动产生的，不应被误判为用户正在编辑；其他字段仍严格比较。
  function syncWithoutStudyTime(db) {
    const copy = syncSnapshot(db);
    if (!copy) return copy;
    delete copy.updatedAt;
    if (copy.log) { delete copy.log.studyTime; delete copy.log.syncCounterV1; }
    return copy;
  }
  function syncTimerDriftOnly(before, after) {
    return !!before && !!after && syncEqual(syncWithoutStudyTime(before), syncWithoutStudyTime(after));
  }
  function syncPreserveElapsed(remote, before, after) {
    const result = syncSnapshot(remote);
    const oldTime = syncSafeMap(before && before.log && before.log.studyTime);
    const newTime = syncSafeMap(after && after.log && after.log.studyTime);
    Object.keys(newTime).forEach(function (day) {
      const delta = Math.max(0, (Number(newTime[day]) || 0) - (Number(oldTime[day]) || 0));
      if (!delta) return;
      if (!result.log) result.log = {};
      if (!result.log.studyTime) result.log.studyTime = {};
      result.log.studyTime[day] = (Number(result.log.studyTime[day]) || 0) + delta;
      result.updatedAt = Math.max(Date.now(), (Number(result.updatedAt) || 0) + 1);
    });
    syncCaptureChanges(result, remote);
    return result;
  }

  // —— 合并两侧 DB（纯函数，供单测）——
  // 卡片/错题：并集，同卡按上述规则选边；仅一侧存在的卡整卡采用。
  // 日志：新增数据按设备增量合并，旧数据作为保守基线；checkins 取「或」，mastery/metrics 取当日专注较长一侧。
  // 自定义内容：按时间标记合并编辑与删除；旧记录无时间标记时本地优先，archive 兜底。
  // 自测记录（log.quiz）：按 t 去重并集、升序、只留最新 200 条（同端同一场自测不重复；不推进 updatedAt）。
  // 设置：本地优先（正在使用的设备）。updatedAt/schemaVersion 取大。
  function mergeDb(local, remote) {
    const out = {};
    let changed = false; // 相对 local 是否采用了 remote 的内容（决定是否写回本地）
    Object.keys(local).forEach(function (k) { out[k] = local[k]; });
    out.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
    out.schemaVersion = Math.max(local.schemaVersion || 0, remote.schemaVersion || 0);

    ['cards', 'wrongs'].forEach(function (key) {
      const a = local[key] || {}, b = remote[key] || {};
      const merged = {};
      Object.keys(a).forEach(function (id) { merged[id] = a[id]; });
      Object.keys(b).forEach(function (id) {
        if (!merged[id]) { merged[id] = b[id]; changed = true; return; } // 仅云端有 → 采用
        const before = merged[id];
        merged[id] = mergeCard(merged[id], b[id], true);
        if (merged[id] !== before) changed = true; // 采用了云端的较新版本
      });
      out[key] = merged;
    });

    ['custom', 'cardOverrides', 'customRel', 'bankNotes'].forEach(function (key) {
      out[key] = Object.assign({}, remote[key] || {}, local[key] || {});
    });
    syncMergeRecordVersions(out, local, remote);

    const rlog = syncSafeMap(remote.log);
    const lg = Object.assign({}, rlog, syncSafeMap(local.log));
    ['daily', 'studyTime'].forEach(function (k) {
      const a = syncSafeMap(local.log && local.log[k]), b = syncSafeMap(rlog && rlog[k]);
      const m = Object.assign({}, b);
      Object.keys(a).forEach(function (d) { m[d] = Math.max(a[d] || 0, b[d] || 0); });
      Object.keys(b).forEach(function (d) { if ((b[d] || 0) > (a[d] || 0)) changed = true; });
      lg[k] = m;
    });
    (function () { // counts：每日逐字段取大（n/r/w/a，按并集遍历——新增计数字段自动兼容）
      const a = syncSafeMap(local.log && local.log.counts), b = syncSafeMap(rlog && rlog.counts);
      const m = Object.assign({}, b);
      Object.keys(a).forEach(function (d) {
        const day = Object.assign({}, b[d] || {});
        Object.keys(a[d] || {}).forEach(function (k) { day[k] = Math.max((a[d] && a[d][k]) || 0, (b[d] && b[d][k]) || 0); });
        Object.keys(b[d] || {}).forEach(function (k) { if ((b[d][k] || 0) > ((a[d] && a[d][k]) || 0)) changed = true; });
        m[d] = day;
      });
      lg.counts = m;
    })();
    (function () { // detail：逐日逐卡取大
      const a = syncSafeMap(local.log && local.log.detail), b = syncSafeMap(rlog && rlog.detail);
      const m = Object.assign({}, b);
      Object.keys(a).forEach(function (d) {
        const day = Object.assign({}, b[d] || {});
        Object.keys(a[d] || {}).forEach(function (id) { day[id] = Math.max(a[d][id] || 0, (b[d] && b[d][id]) || 0); });
        Object.keys(b[d] || {}).forEach(function (id) { if ((b[d][id] || 0) > ((a[d] && a[d][id]) || 0)) changed = true; });
        m[d] = day;
      });
      lg.detail = m;
    })();
    syncMergeCounters(syncSafeMap(local.log), rlog, lg);
    (function () { // checkins：取或
      const a = syncSafeMap(local.log && local.log.checkins), b = syncSafeMap(rlog && rlog.checkins);
      const m = Object.assign({}, b);
      Object.keys(a).forEach(function (d) { if (a[d]) m[d] = true; });
      Object.keys(b).forEach(function (d) { if (b[d] && !a[d]) changed = true; });
      lg.checkins = m;
    })();
    (function () { // mastery/metrics：取当日专注较长一侧的快照
      const st = lg.studyTime || {};
      ['mastery', 'metrics'].forEach(function (k) {
        const a = syncSafeMap(local.log && local.log[k]), b = syncSafeMap(rlog && rlog[k]);
        const m = Object.assign({}, b);
        Object.keys(a).forEach(function (d) {
          const aSt = (local.log && local.log.studyTime && local.log.studyTime[d]) || 0;
          const bSt = (rlog && rlog.studyTime && rlog.studyTime[d]) || 0;
          m[d] = (aSt >= bSt) ? a[d] : b[d];
          if (bSt > aSt && b[d] != null) changed = true;
        });
        Object.keys(b).forEach(function (d) { if (m[d] == null && b[d] != null) changed = true; });
        lg[k] = m;
      });
    })();
    (function () { // newIntro：已引入新卡并集（本地在前）
      const ai = syncSafeList(local.log && local.log.newIntro && local.log.newIntro.ids);
      const bi = syncSafeList(rlog && rlog.newIntro && rlog.newIntro.ids);
      const extra = bi.filter(function (id) { return ai.indexOf(id) === -1; });
      if (extra.length) changed = true;
      lg.newIntro = { ids: ai.concat(extra) };
    })();
    (function () { // 撤销标记先并集，再去重日志，防止旧设备复活撤销过的评分。
      const au = syncSafeMap(local.log && local.log.revlogUndos);
      const bu = syncSafeMap(rlog.revlogUndos);
      const undos = {};
      [au, bu].forEach(function (src) {
        Object.keys(src).forEach(function (key) {
          const at = Number(src[key]) || 0;
          if (at > 0) undos[key] = Math.max(undos[key] || 0, at);
        });
      });
      const ar = syncSafeList(local.log && local.log.revlogs);
      const br = syncSafeList(rlog.revlogs);
      const seen = {};
      const merged = [];
      ar.concat(br).forEach(function (e) {
        if (!e || typeof e !== 'object' || typeof e.cid !== 'string' || !e.cid) return;
        const key = syncRevlogKey(e);
        if (seen[key] || undos[key]) return;
        seen[key] = 1;
        merged.push(e);
      });
      merged.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
      if (merged.length > 40000) merged.splice(0, merged.length - 40000);
      lg.revlogs = merged;
      lg.revlogUndos = undos;
    })();
    (function () { // quiz：自测记录按 t 去重并集（t 即该场自测的开始时刻，同端同一次自测不重复产生）
      const aq = syncSafeList(local.log && local.log.quiz);   // 非数组（旧载荷/损坏数据）按空处理
      const bq = syncSafeList(rlog && rlog.quiz);
      const isValid = function (e) {
        return !!e && typeof e === 'object' && !Array.isArray(e) && typeof e.t === 'number' && isFinite(e.t);
      };
      const seen = {};
      const merged = [];
      aq.concat(bq).forEach(function (e) { // 本地在前 → 同 t 以本地记录为准（内容一致时不产生差异）
        if (!isValid(e)) return;
        const k = String(e.t);
        if (seen[k]) return;
        seen[k] = 1;
        merged.push(e);
      });
      merged.sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
      if (merged.length > SYNC_QUIZ_MAX) merged.splice(0, merged.length - SYNC_QUIZ_MAX); // 与应用端上限一致（只留最新）
      const remoteNew = bq.filter(function (e) {
        return isValid(e) && aq.every(function (a) { return !isValid(a) || String(a.t) !== String(e.t); });
      }).length;
      if (remoteNew) changed = true;
      lg.quiz = merged;
    })();
    out.log = lg;
    // 供同步层判断是否需要写回本地；enumerable=false 使 JSON 序列化自动跳过
    Object.defineProperty(out, '__changedFromRemote', { value: !syncEqual(syncDbContent(out), syncDbContent(local)), enumerable: false });
    Object.defineProperty(out, '__changedFromLocal', { value: !syncEqual(syncDbContent(out), syncDbContent(remote)), enumerable: false });
    return out;
  }

  // 已配置完整（Token + 仓库格式正确）：手动同步按钮的门槛（不要求打开自动同步开关）
  function syncConfigured() {
    const cfg = syncCfg();
    return !!(cfg.token && cfg.repo && /^[^/\s]+\/[^/\s]+$/.test(cfg.repo));
  }
  // 已配置且开启自动同步：启动拉取 / 防抖推送的门槛
  function syncReady() {
    const cfg = syncCfg();
    return !!cfg.enabled && syncConfigured();
  }

  // Contents API 在同一分支上并发提交可能发生引用冲突；读请求并发，写请求排队。
  // 读取目录、内容和大文件均绕开 HTTP 缓存。超时覆盖响应体，绝不盲重发写请求。
  async function ghTransfer(url,init,consume) {
    const ctrl = new AbortController();
    const write = init.method && init.method !== 'GET';
    const timer = setTimeout(()=>ctrl.abort(),write ? 60000 : 30000);
    try {
      const response = await fetch(url,{...init,cache:'no-store',signal:ctrl.signal});
      return await consume(response);
    } catch (error) {
      if (ctrl.signal.aborted || error instanceof TypeError) {
        const reason = ctrl.signal.aborted ? '同步请求超时' : '无法连接 GitHub，请检查网络';
        const failure = new Error(reason + (write ? '。写入状态未知，请联网后先执行立即同步核对。' : '。'));
        failure.stopIndexFallback = true;
        throw failure;
      }
      throw error;
    } finally { clearTimeout(timer); }
  }
  let ghWriteChain = Promise.resolve();
  async function ghRequest(path, opts) {
    const cfg = syncCfg();
    const headers = { 'Accept': 'application/vnd.github+json' };
    if (cfg.token) headers['Authorization'] = 'Bearer ' + cfg.token;
    const init = { method: (opts && opts.method) || 'GET', headers: headers };
    if (opts && opts.body) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    const perform = () => ghTransfer('https://api.github.com/repos/' + cfg.repo + '/contents/' + path, init, async resp => {
      if (resp.status === 404 && init.method === 'GET') return { notFound: true };
      if (!resp.ok) {
        let msg = 'HTTP ' + resp.status;
        try { const j = await resp.json(); if (j && j.message) msg += '：' + j.message; } catch (e) {}
        if (resp.status === 401) msg = 'Token 无效或过期（' + msg + '）';
        if (resp.status === 403) msg = '无权限或触发限流（' + msg + '）';
        const error = new Error(msg);
        error.stopIndexFallback = [401,403,408,429].includes(resp.status) || resp.status >= 500;
        throw error;
      }
      return resp.json();
    });
    if (init.method === 'GET') return perform();
    const pending = ghWriteChain.then(perform);
    ghWriteChain = pending.catch(function () {});
    return pending;
  }

  async function ghGetJson(path) {
    const j = await ghRequest(path);
    if (j.notFound) return null;
    // Contents 接口对超过 1 MB 的文件不内联内容。按不可变 blob SHA 读取，避免读取与版本号错配。
    if (j.encoding === 'none' && j.sha) {
      const cfg = syncCfg();
      const headers = { 'Accept': 'application/vnd.github.raw+json' };
      if (cfg.token) headers.Authorization = 'Bearer ' + cfg.token;
      const bytes = await ghTransfer('https://api.github.com/repos/' + cfg.repo + '/git/blobs/' + encodeURIComponent(j.sha), { headers }, async response=>{
        if (!response.ok) throw new Error('读取大文件失败：HTTP ' + response.status);
        return new Uint8Array(await response.arrayBuffer());
      });
      return { sha: j.sha, data: syncIsGzipBytes(bytes) ? await syncGzipDecode(bytes) : JSON.parse(new TextDecoder().decode(bytes)) };
    }
    if (j.encoding !== 'base64' || typeof j.content !== 'string') throw new Error('文件内容编码异常：' + path);
    // T180：按内容判断 gzip / 明文，两种云端文件都能读
    return { sha: j.sha, data: await syncDecodeContent(j.content) };
  }

  async function ghPutJson(path, obj, sha) {
    // T180：载荷 gzip 压缩后再 base64，上传体积约降到 1/3；不支持压缩流的设备自动退回明文
    const body = { message: 'Athena 同步：' + path + '（' + new Date().toISOString() + '）', content: await syncEncodeContent(obj) };
    if (sha) body.sha = sha;
    return ghRequest(path, { method: 'PUT', body: body });
  }

  // 验证仓库与 Token（设置页「保存并验证」）
  async function syncValidate() {
    const cfg = syncCfg();
    if (!cfg.repo || !/^[^/\s]+\/[^/\s]+$/.test(cfg.repo)) throw new Error('仓库路径格式应为：用户名/仓库名');
    const headers = { 'Accept': 'application/vnd.github+json' };
    if (cfg.token) headers['Authorization'] = 'Bearer ' + cfg.token;
    return ghTransfer('https://api.github.com/repos/' + cfg.repo, { headers }, async resp => {
      if (resp.status === 404) throw new Error('仓库不存在，或 Token 无权访问（404）');
      if (resp.status === 401) throw new Error('Token 无效或过期（401）');
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const j = await resp.json();
      return (j.private === true) ? '验证成功：私有仓库 ✓' : '验证成功，但这是公开仓库——学习数据对外可见，强烈建议改用私有仓库！';
    });
  }

  // —— 行动模块合并（H4）：athena_act_v1 / athena_habit_groups_v1 / athena_focus_v1 / athena_mile_v1 ——
  // 规则：节点 id+updatedAt 取新；习惯 doneDates（日志）与专注判例并集；组并集冲突本地优先；
  // 里程碑 Hit 并集（defId 去重、同 defId 取 at 较新）；设置本地优先。
  // 绝不写入 *_formula_srs_v1，也不刷新其 updatedAt。
  const ACT_SYNC_PATH = SYNC_DIR + '/data/_act.json';
  const ACT_DATA_KEYS = ['athena_act_v1', 'athena_habit_groups_v1', 'athena_focus_v1', 'athena_mile_v1'];

  function mergeNodesByIdUpdatedAt(a, b, extra) {
    const map = {};
    const order = [];
    [].concat(Array.isArray(a) ? a : [], Array.isArray(b) ? b : []).forEach(function (n) {
      if (!n || typeof n !== 'object' || n.id == null || n.id === '') return;
      const id = String(n.id);
      if (map[id] == null) {
        map[id] = n;
        order.push(id);
        return;
      }
      const prev = map[id];
      const prevUp = Number(prev.updatedAt) || 0;
      const curUp = Number(n.updatedAt) || 0;
      let winner = curUp > prevUp ? n : prev;
      if (extra) {
        const merged = extra(prev, n, winner);
        if (merged) winner = merged;
      }
      map[id] = winner;
    });
    return order.map(function (id) { return map[id]; });
  }

  function mergeDoneDates(a, b) {
    const seen = {};
    const out = [];
    [].concat(Array.isArray(a) ? a : [], Array.isArray(b) ? b : []).forEach(function (d) {
      const s = String(d == null ? '' : d);
      if (/^\d{4}-\d{2}-\d{2}$/.test(s) && !seen[s]) { seen[s] = 1; out.push(s); }
    });
    out.sort();
    return out;
  }

  // —— 里程碑（athena_mile_v1）——
  // Hit 形状照 mile.mjs 的 mileNormalize 输出：{ id, defId, at, note }；Def 是代码常量（含谓词），不进云端。
  // 本文件在 app.js 里与 mile.mjs 同作用域（拼接进同一 IIFE），运行时优先复用 mile.mjs 的
  // mileLoad / mileSave / mileNormalizeHit（含 defId 白名单校验）；`tests/sync.test.mjs` 单独 import
  // 本文件时这些函数不在作用域，故用等价的最小形状校验兜底——不臆造字段。
  function mileSyncKey() {
    return (typeof MILE_KEY === 'string' && MILE_KEY) ? MILE_KEY : 'athena_mile_v1';
  }

  function mileHitShape(raw) {
    if (typeof mileNormalizeHit === 'function') {
      try { return mileNormalizeHit(raw); } catch (e) { /* 回退到本地最小形状校验 */ }
    }
    if (!raw || typeof raw !== 'object') return null;
    const defId = String(raw.defId == null ? '' : raw.defId);
    const at = Number(raw.at) || 0;
    if (!defId || !at) return null;
    return {
      id: String(raw.id || ('milehit_' + at + '_' + defId)),
      defId: defId,
      at: at,
      note: String(raw.note == null ? '' : raw.note)
    };
  }

  // 两条 Hit 列表并集：按 defId 去重（与 mileNormalize 口径一致），同 defId 取 at 较新一方，
  // 平手保留本地侧（复用 mergeNodesByIdUpdatedAt 的 id+updatedAt 取新规则）。返回按 at 升序。
  // 绝不由规则凭空生成 Hit：解锁只能来自两端已有的记录——不会凭空解锁未达成项。
  function mergeMileHits(a, b) {
    const keyed = function (arr) {
      return (Array.isArray(arr) ? arr : []).map(function (raw) {
        const hit = mileHitShape(raw);
        return hit ? { id: hit.defId, updatedAt: hit.at, hit: hit } : null;
      });
    };
    const merged = mergeNodesByIdUpdatedAt(keyed(a), keyed(b), function (prev, cur, winner) {
      const other = winner === prev ? cur : prev;
      // note 任一侧非空即保留（里程碑笔记是用户内容，不因取新而丢）
      return { id: winner.id, updatedAt: winner.updatedAt, hit: Object.assign({}, winner.hit, { note: winner.hit.note || other.hit.note || '' }) };
    });
    return merged.map(function (w) { return w.hit; }).sort(function (x, y) { return x.at - y.at; });
  }

  // 本机里程碑状态（形状同 mileNormalize 输出）。老数据/坏 JSON 一律回落 { hits: [] }，不抛错。
  function mileLocalState() {
    if (typeof mileLoad === 'function') {
      try { return mileLoad(); } catch (e) { /* 回退直读 localStorage */ }
    }
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(mileSyncKey())); } catch (e) { raw = null; }
    return { hits: mergeMileHits(raw && raw.hits, []) };
  }

  // 写回本机里程碑键；payload 缺 mile（老云端载荷）→ 空结构默认值。
  function mileWriteLocal(payload) {
    const st = { hits: mergeMileHits((payload && payload.hits) || [], []) };
    if (typeof mileSave === 'function') {
      try { return mileSave(st); } catch (e) { /* 回退直写 */ }
    }
    try { localStorage.setItem(mileSyncKey(), JSON.stringify(st)); } catch (e) {}
    if (typeof window !== 'undefined') window.__mileData = st;
    return st;
  }

  function mergeActModule(local, remote) {
    const L = (local && typeof local === 'object') ? local : {};
    const R = (remote && typeof remote === 'object') ? remote : {};
    const la = (L.act && typeof L.act === 'object') ? L.act : {};
    const ra = (R.act && typeof R.act === 'object') ? R.act : {};
    let changed = false;

    const habitExtra = function (prev, cur, winner) {
      const dates = mergeDoneDates(prev.doneDates, cur.doneDates);
      const w = Object.assign({}, winner);
      w.doneDates = dates;
      return w;
    };
    // 计划主干 = WOOP（旧 ifThen / envAudit 不参与合并，加载时丢弃）
    const woops = mergeNodesByIdUpdatedAt(la.woops, ra.woops);
    const habits = mergeNodesByIdUpdatedAt(la.habits, ra.habits, habitExtra);

    // 独有节点 → 云端带来了本机没有的内容
    const countIds = function (arr) { const s = {}; (arr || []).forEach(function (n) { if (n && n.id != null) s[String(n.id)] = 1; }); return s; };
    const localWo = countIds(la.woops), remoteWo = countIds(ra.woops);
    const localHa = countIds(la.habits), remoteHa = countIds(ra.habits);
    Object.keys(remoteWo).forEach(function (id) { if (!localWo[id]) changed = true; });
    Object.keys(remoteHa).forEach(function (id) { if (!localHa[id]) changed = true; });

    // 习惯组：并集，同 id 冲突本地优先（低频配置）
    const groupMap = {};
    const groupOrder = [];
    [].concat(Array.isArray(R.habitGroups) ? R.habitGroups : [], Array.isArray(L.habitGroups) ? L.habitGroups : [])
      .forEach(function (g) {
        if (!g || typeof g !== 'object' || g.id == null || g.id === '') return;
        const id = String(g.id);
        if (groupMap[id] == null) {
          groupMap[id] = g;
          groupOrder.push(id);
          if (!Array.isArray(L.habitGroups) || !L.habitGroups.some(function (x) { return x && String(x.id) === id; })) changed = true;
        }
        // 后写覆盖：L 在后 → 本地优先
        else groupMap[id] = g;
      });
    const habitGroups = groupOrder.map(function (id) { return groupMap[id]; });

    // 专注：链/单元/编制/计划 id+updatedAt 取新；判例并集；activeId 本地优先（须落在合并结果上）
    const lf = (L.focus && typeof L.focus === 'object') ? L.focus : {};
    const rf = (R.focus && typeof R.focus === 'object') ? R.focus : {};
    const chains = mergeNodesByIdUpdatedAt(lf.chains, rf.chains);
    const units = mergeNodesByIdUpdatedAt(lf.units, rf.units);
    const orgs = mergeNodesByIdUpdatedAt(lf.orgs, rf.orgs);
    const plans = mergeNodesByIdUpdatedAt(lf.plans, rf.plans);
    const archive = mergeNodesByIdUpdatedAt(lf.archive, rf.archive)
      .sort(function (a, b) { return (Number(b.clearedAt) || 0) - (Number(a.clearedAt) || 0); }).slice(0, 200);
    const lw = syncSafeMap(lf.warnClosed), rw = syncSafeMap(rf.warnClosed);
    const closed = {};
    [].concat(syncSafeList(lw.expired), syncSafeList(rw.expired)).forEach(function (id) { if (id != null) closed[String(id)] = true; });
    const warnClosed = { expired: Object.keys(closed).slice(0, 200),
      archiveSeenAt: Math.max(Number(lw.archiveSeenAt) || 0, Number(rw.archiveSeenAt) || 0) };
    const chainIds = {};
    chains.forEach(function (c) { if (c && c.id != null) chainIds[String(c.id)] = 1; });
    const localChainIds = countIds(lf.chains);
    (Array.isArray(rf.chains) ? rf.chains : []).forEach(function (c) {
      if (c && c.id != null && !localChainIds[String(c.id)]) changed = true;
    });
    ['units', 'orgs', 'plans'].forEach(function (key) {
      const li = countIds(lf[key]);
      (Array.isArray(rf[key]) ? rf[key] : []).forEach(function (n) {
        if (n && n.id != null && !li[String(n.id)]) changed = true;
      });
    });
    const precMap = {};
    const precOrder = [];
    [].concat(Array.isArray(rf.precedents) ? rf.precedents : [], Array.isArray(lf.precedents) ? lf.precedents : [])
      .forEach(function (p) {
        if (!p || typeof p !== 'object' || p.id == null || p.id === '') return;
        const id = String(p.id);
        if (precMap[id] == null) {
          precMap[id] = p;
          precOrder.push(id);
          if (!Array.isArray(lf.precedents) || !lf.precedents.some(function (x) { return x && String(x.id) === id; })) changed = true;
        } else precMap[id] = p; // 本地在后 → 优先
      });
    const precedents = precOrder.map(function (id) { return precMap[id]; });

    let activeId = lf.activeId == null || lf.activeId === '' ? null : String(lf.activeId);
    if (!activeId || !chainIds[activeId]) {
      const rid = rf.activeId == null || rf.activeId === '' ? null : String(rf.activeId);
      if (rid && chainIds[rid]) { activeId = rid; changed = true; }
      else activeId = chains[0] ? String(chains[0].id) : null;
    }

    // 番号流水取各字段 max（永不重排/不回收）
    const seq = {};
    ['unit', 'group', 'corps', 'army'].forEach(function (k) {
      seq[k] = Math.max(Number(lf.seq && lf.seq[k]) || 0, Number(rf.seq && rf.seq[k]) || 0);
    });

    // 设置本地优先（与学习库设置策略一致）
    const settings = (L.settings && typeof L.settings === 'object') ? L.settings
      : ((R.settings && typeof R.settings === 'object') ? R.settings : null);

    // 里程碑：Def 为代码常量（不参与合并）；Hit 并集（defId 去重、同 defId 取 at 较新）。
    // 老云端载荷没有 mile 字段 → 走空结构 { hits: [] } 默认值，不抛错。
    // changed 口径与 WOOP/习惯/链节点一致：仅「云端独有的命中 defId」算云端新内容。
    const lm = (L.mile && typeof L.mile === 'object') ? L.mile : {};
    const rm = (R.mile && typeof R.mile === 'object') ? R.mile : {};
    const mileHits = mergeMileHits(lm.hits, rm.hits);
    const localHitDefs = {};
    (Array.isArray(lm.hits) ? lm.hits : []).forEach(function (raw) {
      const hit = mileHitShape(raw);
      if (hit) localHitDefs[hit.defId] = 1;
    });
    (Array.isArray(rm.hits) ? rm.hits : []).forEach(function (raw) {
      const hit = mileHitShape(raw);
      if (hit && !localHitDefs[hit.defId]) changed = true;
    });

    const out = {
      updatedAt: Math.max(Number(L.updatedAt) || 0, Number(R.updatedAt) || 0),
      act: { woops: woops, habits: habits },
      habitGroups: habitGroups,
      focus: Object.assign({}, rf, lf, {
        chains: chains,
        precedents: precedents,
        activeId: activeId,
        units: units,
        orgs: orgs,
        plans: plans,
        archive: archive,
        warnClosed: warnClosed,
        seq: seq
      }),
      mile: { hits: mileHits },
      settings: settings
    };
    Object.defineProperty(out, '__changedFromRemote', { value: !syncEqual(syncActContent(out), syncActContent(local)), enumerable: false });
    return out;
  }

  function syncActContent(payload) {
    const p = payload || {};
    const focus = Object.assign({}, p.focus || {});
    if (focus.activeId == null) delete focus.activeId;
    if (focus.seq && typeof focus.seq === 'object') {
      const seq = {};
      Object.keys(focus.seq).forEach(function (k) { if (Number(focus.seq[k])) seq[k] = focus.seq[k]; });
      focus.seq = seq;
    }
    if (focus.warnClosed && typeof focus.warnClosed === 'object') {
      const closed = Object.assign({}, focus.warnClosed);
      if (!Number(closed.archiveSeenAt)) delete closed.archiveSeenAt;
      focus.warnClosed = closed;
    }
    return { act: p.act || {}, habitGroups: p.habitGroups || [], focus: focus, mile: p.mile || {}, settings: p.settings || null };
  }
  function syncActShared(payload) {
    const p = syncActContent(payload);
    const focus = Object.assign({}, p.focus);
    delete focus.activeId; delete focus.planMode; delete focus.warnClosed; delete focus.settings;
    return { act: p.act, habitGroups: p.habitGroups, focus: focus, mile: p.mile };
  }
  // 两个独立的 32 位散列只用于判定本机设置是否有变化，不用于校验远端数据。
  function syncFingerprint(value) {
    const text = JSON.stringify(syncCanonical(value));
    let a = 2166136261, b = 2246822519;
    for (let i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 16777619);
      b = Math.imul(b ^ text.charCodeAt(i), 3266489917);
    }
    return (a >>> 0).toString(16) + '-' + (b >>> 0).toString(16);
  }

  function actModuleLocalPayload() {
    const read = function (k) {
      try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; }
    };
    return {
      updatedAt: Date.now(),
      act: read('athena_act_v1') || { woops: [], habits: [] },
      habitGroups: read('athena_habit_groups_v1') || [],
      focus: read('athena_focus_v1') || { chains: [], precedents: [], activeId: null },
      mile: mileLocalState(),
      settings: read('athena_act_cfg_v1') || null
    };
  }

  function actModuleWriteLocal(payload) {
    const p = (payload && typeof payload === 'object') ? payload : {};
    const values = {
      athena_act_v1: p.act || { woops: [], habits: [] },
      athena_habit_groups_v1: Array.isArray(p.habitGroups) ? p.habitGroups : [],
      athena_focus_v1: p.focus || { chains: [], precedents: [], activeId: null },
      athena_mile_v1: { hits: mergeMileHits((p.mile && p.mile.hits) || [], []) },
      athena_act_cfg_v1: (p.settings && typeof p.settings === 'object') ? p.settings : null
    };
    const before = {};
    try {
      Object.keys(values).forEach(function (key) { before[key] = localStorage.getItem(key); });
      Object.keys(values).forEach(function (key) {
        if (values[key] == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(values[key]));
      });
    } catch (e) {
      Object.keys(before).forEach(function (key) {
        try { if (before[key] == null) localStorage.removeItem(key); else localStorage.setItem(key, before[key]); } catch (ignored) {}
      });
      if (typeof warnStorageFailure === 'function') warnStorageFailure();
      return false;
    }
    if (typeof window !== 'undefined') {
      window.__actData = values.athena_act_v1;
      window.__habitGroups = values.athena_habit_groups_v1;
      window.__focusData = values.athena_focus_v1;
      window.__mileData = values.athena_mile_v1;
      window.__habitCfg = values.athena_act_cfg_v1;
    }
    return true;
  }

  // 学习计划只交换配置。选中项、运行会话、科目数据和统计都留在各自的存储中。
  const PLAN_SYNC_PATH = SYNC_DIR + '/data/_plans.json';
  const PLAN_LOCAL_KEY = 'athena_plans_v1';

  function planIdOrder(a,b) { return a.id<b.id?-1:a.id>b.id?1:0; }

  function planPayload(book) {
    const fields=planGroups().flat();
    const items=book.items.map(p=>{
      const row={id:p.id};
      for (const k of fields) if (p[k]!==undefined) row[k]=p[k];
      row.subjects=p.subjects.map(({sid,weight})=>({sid,weight}));
      if (p.versions && Object.keys(p.versions).length) row.versions={...p.versions};
      return row;
    }).sort(planIdOrder);
    return {version:1,items,deleted:[...(book.deleted||[])].sort()};
  }

  function checkedPlans(data,local) {
    if (!local && (data?.version!==1 || !Array.isArray(data.deleted))) throw new Error('云端计划版本或删除记录无效');
    const book=local ? data : {...data,selected:data.items?.[0]?.id||''};
    if (!validPlanBook(book,Object.keys(subjectList()))) throw new Error('计划格式或科目无效，请检查版本和备份');
    const payload=planPayload(book);
    if (!local) {
      const sorted={...data,items:[...data.items].sort(planIdOrder),deleted:[...data.deleted].sort()};
      if (!syncEqual(sorted,payload)) throw new Error('云端计划含无法识别的字段，已停止覆盖');
    }
    return payload;
  }

  // 每组字段独立计数。相同版本用固定的内容顺序决胜，不依赖两台设备的时钟或合并方向。
  function mergePlanPayloads(a,b) {
    const deleted=new Set([...a.deleted,...b.deleted]);
    const items=new Map();
    for (const row of [...a.items,...b.items]) {
      if (deleted.has(row.id)) continue;
      const prev=items.get(row.id);
      if (!prev) { items.set(row.id,row); continue; }
      // 旧设备迁移的 legacy 没有共同版本历史。冲突时整份选取并归档另一份。
      if (!prev.versions || !row.versions) {
        if (!prev.versions && (row.versions || JSON.stringify(row)>JSON.stringify(prev))) items.set(row.id,row);
        continue;
      }
      const next={id:row.id}, versions={};
      for (const group of planGroups()) {
        const key=group[0], x=prev.versions?.[key]||0, y=row.versions?.[key]||0;
        const order=p=>JSON.stringify(group.map(k=>p[k]));
        const winner=x>y || (x===y && order(prev)>=order(row)) ? prev : row;
        for (const k of group) if (winner[k]!==undefined) next[k]=winner[k];
        if (x||y) versions[key]=Math.max(x,y);
      }
      if (Object.keys(versions).length) next.versions=versions;
      items.set(row.id,next);
    }
    return planPayload({items:[...items.values()],deleted:[...deleted]});
  }

  function localPlanSnapshot() {
    // 在同步前先完成旧联学配置的本机迁移，防止首次拉取遮住旧配置。
    if (typeof planBook==='function' && !planBook()) throw new Error('本机计划读取失败');
    const raw=localStorage.getItem(PLAN_LOCAL_KEY);
    const book=raw===null ? {items:[],selected:''} : JSON.parse(raw);
    return {raw,book,data:checkedPlans(book,true)};
  }

  function installPlans(snapshot,payload) {
    const pending=new Map(payload.items.map(p=>[p.id,p]));
    const items=[];
    for (const old of snapshot.book.items) {
      if (pending.has(old.id)) items.push(pending.get(old.id));
      pending.delete(old.id);
    }
    items.push(...pending.values());
    const selected=items.some(p=>p.id===snapshot.book.selected) ? snapshot.book.selected : items[0]?.id||'';
    const raw=JSON.stringify({selected,items,deleted:payload.deleted});
    localStorage.setItem(PLAN_LOCAL_KEY,raw);
    if (localStorage.getItem(PLAN_LOCAL_KEY)!==raw) throw new Error('本机计划写入核对失败');
    if (typeof sessionStorage!=='undefined') {
      const running=sessionStorage.getItem('athena_running_plan_v1');
      if (running && !items.some(p=>p.id===running)) sessionStorage.removeItem('athena_running_plan_v1');
    }
    if (typeof refreshRunningPlan==='function') refreshRunningPlan();
  }

  function planLoss(before,after) {
    const byId=new Map(after.items.map(p=>[p.id,p]));
    return before.items.some(p=>!syncEqual(p,byId.get(p.id)));
  }

  async function syncPlans(mode='merge') {
    const initial=localPlanSnapshot();
    if (mode==='upload' && !initial.data.items.length && !initial.data.deleted.length) return 'skip';
    let archived=false;
    for (let i=0;i<3;i++) {
      const snapshot=i ? localPlanSnapshot() : initial;
      const local=snapshot.data;
      const remote=await ghGetJson(PLAN_SYNC_PATH);
      if (remote && !remote.sha) throw new Error('云端计划缺少版本标识');
      if (!remote && mode==='download') return 'skip';
      const cloud=remote ? checkedPlans(remote.data,false) : {version:1,items:[],deleted:[]};
      const next=mode==='upload' ? local : mode==='download' ? cloud : mergePlanPayloads(local,cloud);
      const push=!syncEqual(cloud,next), pull=!syncEqual(local,next);
      const changed=()=>localStorage.getItem(PLAN_LOCAL_KEY)!==snapshot.raw;
      if (changed()) {
        if (mode!=='merge') throw new Error('传输期间本机计划已修改，请重试');
        continue;
      }
      if (pull && (mode==='download' || planLoss(local,next))) {
        await ghPutJson(syncArchivePath('_plans'),local);
        archived=true;
      }
      if (push && remote && (mode==='upload' || planLoss(cloud,next))) {
        await ghPutJson(syncArchivePath('_plans'),cloud);
        archived=true;
      }
      if (changed()) {
        if (mode!=='merge') throw new Error('归档期间本机计划已修改，请重试');
        continue;
      }
      if (push) {
        try { await ghPutJson(PLAN_SYNC_PATH,next,remote?.sha); }
        catch (err) {
          if (mode==='merge' && (isShaConflict(err)||/HTTP 422/.test(err.message))) continue;
          throw err;
        }
      }
      if (changed()) {
        if (mode!=='merge') throw new Error('传输期间本机计划已修改，请重试');
        continue;
      }
      if (pull) installPlans(snapshot,next);
      if (archived) await pruneArchives('_plans');
      return pull ? (push?'merge':'pull') : (push?'push':'skip');
    }
    throw new Error('学习计划在同步期间持续变化，请重试');
  }

  async function recordPlanSync(summary,mode) {
    try {
      const action=await syncPlans(mode);
      const bucket=action==='skip' ? 'skipped' : mode!=='merge' ? 'ok'
        : action==='push' ? 'cloud' : action==='pull' ? 'local' : 'both';
      summary[bucket].push('_plans');
    } catch (err) {
      summary.failed.push('学习计划：'+err.message);
    }
  }


  async function syncActModule() {
    const seenUp = syncLastUp('_act');
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const remote = await ghGetJson(ACT_SYNC_PATH);
        const local = syncSnapshot(actModuleLocalPayload());
        const localFingerprint = syncFingerprint(syncActContent(local));
        if (!remote) {
          try {
            const put = await ghPutJson(ACT_SYNC_PATH, local);
            syncSetLastUp('_act', local.updatedAt || Date.now());
            if (syncPutSha(put)) syncSetLastSha({ _act: syncPutSha(put) });
            const cfg = syncCfg(); cfg.lastActFingerprint = localFingerprint; saveSyncCfg(cfg);
            return { action: 'push' };
          } catch (err) {
            if (isShaConflict(err)) { lastErr = err; continue; }
            throw err;
          }
        }
        const remoteUp = (remote.data && typeof remote.data.updatedAt === 'number') ? remote.data.updatedAt : 0;
        const merged = mergeActModule(local, remote.data);
        const changedFromRemote = merged.__changedFromRemote === true;
        const localChanged = syncCfg().lastActFingerprint !== localFingerprint;
        const cloudChanged = !syncEqual(syncActShared(merged), syncActShared(remote.data))
          || (localChanged && !syncEqual(syncActContent(merged), syncActContent(remote.data)));
        const cloudDiverged = remoteUp > seenUp || (remote.sha && remote.sha !== syncLastSha('_act'));
        let action = 'skip', put = null;
        if (changedFromRemote) {
          if (cloudDiverged) await ghPutJson(syncArchivePath('_act'), local);
          if (syncFingerprint(syncActContent(actModuleLocalPayload())) !== localFingerprint) {
            lastErr = new Error('本机行动数据在同步期间发生变化'); continue;
          }
          if (!actModuleWriteLocal(merged)) throw new Error('行动数据写入本机失败');
          action = 'pull';
        }
        if (cloudChanged) {
          if (cloudDiverged) await ghPutJson(syncArchivePath('_act'), remote.data);
          try { put = await ghPutJson(ACT_SYNC_PATH, merged, remote.sha); }
          catch (err) { if (isShaConflict(err)) { lastErr = err; continue; } throw err; }
          action = changedFromRemote ? 'merge' : 'push';
        }
        syncSetLastUp('_act', Math.max(remoteUp, Number(merged.updatedAt) || 0));
        const newSha = put ? syncPutSha(put) : remote.sha;
        if (newSha) syncSetLastSha({ _act: newSha });
        const cfg = syncCfg();
        cfg.lastActFingerprint = syncFingerprint(syncActContent(merged));
        saveSyncCfg(cfg);
        return { action: action };
      } catch (err) {
        if (isShaConflict(err)) { lastErr = err; continue; }
        throw err;
      }
    }
    throw new Error('行动数据在同步期间发生变化，重试 3 次未成功（' + (lastErr && lastErr.message ? lastErr.message : '') + '）');
  }

  // 本地某学科的 DB 对象：当前学科取内存 DB，其他学科读 localStorage 快照
  function syncLocalDb(sid) {
    if (sid === currentSubjectId && DB && (typeof dbReadyForCurrent !== 'function' || dbReadyForCurrent())) return DB;
    try { return JSON.parse(localStorage.getItem(sid + '_formula_srs_v1')); } catch (e) { return null; }
  }
  function syncWriteLocalDb(sid, db) {
    try {
      localStorage.setItem(sid + '_formula_srs_v1', JSON.stringify(db));
      if (sid === currentSubjectId && (typeof dbReadyForCurrent !== 'function' || dbReadyForCurrent())) DB = db;
      // 同步改变了卡片状态，旧学习会话（deck/pos/frontier）基于同步前数据，必须失效
      // ——否则重建逻辑不触发，表现为「不断推出已学过的卡、新卡不进来」
      try { localStorage.removeItem(sid + '_formula_session_v2'); } catch (e) {}
      try { idbSet(sid + '_formula_srs_v1', db); } catch (e) {}
      return true;
    } catch (e) { warnStorageFailure(); return false; }
  }
  function syncArchivePath(sid) {
    // 随机后缀防撞名：两台设备同毫秒归档时，PUT 无 sha 的同名新文件会失败
    return SYNC_DIR + '/archive/' + sid + '/' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + Math.random().toString(36).slice(2, 6) + '.json';
  }

  // sha 冲突（HTTP 409 / 422）：PUT 与服务器当前版本不一致——另一台设备刚写过
  function isShaConflict(err) {
    return err && /409|does not match|wasn't supplied/i.test(String(err.message || err));
  }
  // T180：PUT 响应里取新 blob sha，供目录索引缓存使用；老响应缺字段时返回空串（下次保守全量）。
  function syncPutSha(put) {
    return (put && put.content && put.content.sha) ? String(put.content.sha) : '';
  }

  // 归档治理：仅「分歧冲突」时归档（云端版本比本机上次同步所见的更新，说明另一端有本机未见的变化，
  // 此时的覆盖才真正丢弃信息）；常规单向推送/拉取不再归档（合并结果已包含被覆盖方的全部信息）。
  // 每次同步后把归档目录修剪到每科最多 KEEP 份，防止仓库无限膨胀。
  const ARCHIVE_KEEP = 10;

  // —— T180：一轮同步内的受限并发 ——
  // runExclusive 的总闸仍然保留（同一设备同一时刻只跑一轮，防两轮对同一文件 GET 相同 sha 后
  // 先后 PUT 收 409）；这里只是把「一轮内部」由 28 个文件完全串行改成最多 4 路并发。
  // 不同学科是不同云端文件，彼此不会冲突，每科自己的 409 重试照旧。
  const SYNC_CONCURRENCY = 4;
  async function mapLimit(items, limit, fn) {
    const out = new Array(items.length);
    let cursor = 0;
    const n = Math.max(1, Math.min(limit, items.length));
    async function worker() {
      while (true) {
        const i = cursor++;
        if (i >= items.length) return;
        try { out[i] = { ok: true, value: await fn(items[i], i) }; }
        catch (e) { out[i] = { ok: false, error: e }; }
      }
    }
    const workers = [];
    for (let i = 0; i < n; i++) workers.push(worker());
    await Promise.all(workers);
    return out;
  }

  // —— T180：云端目录索引（零写入 manifest）——
  // 一次 GET athena-sync/data/ 就能拿到每个文件当前的 blob sha，据此判断哪些学科变了。
  // 刻意不另维护一个 manifest 文件：目录 API 是服务端真值，旧版设备直接写 data/ 也能被
  // 立刻发现，不会因 manifest 没更新而漏同步；还省掉一次 PUT 与一处多设备并发冲突点。
  function syncLastSha(sid) {
    const cfg = syncCfg();
    return (cfg.lastSyncSha && cfg.lastSyncSha[sid]) || '';
  }
  function syncSetLastSha(map) {
    const cfg = syncCfg();
    if (!cfg.lastSyncSha) cfg.lastSyncSha = {};
    Object.keys(map || {}).forEach(function (k) { cfg.lastSyncSha[k] = map[k]; });
    saveSyncCfg(cfg);
  }
  async function syncRemoteIndex() {
    try {
      const j = await ghRequest(SYNC_DIR + '/data/');
      if (j.notFound || !Array.isArray(j)) return null;
      const files = {};
      j.forEach(function (f) {
        if (!f || typeof f.name !== 'string' || !/\.json$/.test(f.name)) return;
        files[f.name.replace(/\.json$/, '')] = String(f.sha || '');
      });
      return files;
    } catch (e) {
      if (e.stopIndexFallback) throw e;
      return null; // 目录未建立或目录接口不可用时仍逐科核对
    }
  }
  // 纯函数判据：索引缺失 / 没有历史 sha / 云端 sha 变了 ⇒ 必须拉；
  // 本机时间戳回退也需核对，防止恢复旧备份后沿用原索引。
  function syncNeedFetch(remoteSha, lastSha, localUp, seenUp, tolerance) {
    if (remoteSha == null || !lastSha) return true;
    if (remoteSha !== lastSha) return true;
    return (Number(localUp) || 0) !== (Number(seenUp) || 0);
  }

  function syncLastUp(sid) {
    const cfg = syncCfg();
    return (cfg.lastSyncUp && cfg.lastSyncUp[sid]) || 0;
  }
  function syncSetLastUp(sid, ts) {
    const cfg = syncCfg();
    if (!cfg.lastSyncUp) cfg.lastSyncUp = {};
    cfg.lastSyncUp[sid] = ts;
    saveSyncCfg(cfg);
  }

  async function pruneArchives(sid) {
    try {
      const j = await ghRequest(SYNC_DIR + '/archive/' + sid + '/');
      if (j.notFound || !Array.isArray(j)) return 0;
      if (j.length <= ARCHIVE_KEEP) return 0;
      const sorted = j.slice().sort(function (x, y) { return x.name < y.name ? -1 : 1; }); // ISO 文件名字典序=时间序
      const victims = sorted.slice(0, sorted.length - ARCHIVE_KEEP);
      for (const v of victims) {
        try { await ghRequest(SYNC_DIR + '/archive/' + sid + '/' + v.name, { method: 'DELETE', body: { message: 'Athena 归档修剪', sha: v.sha } }); }
        catch (e) { /* 单个删除失败不影响同步 */ }
      }
      return victims.length;
    } catch (e) { return 0; } // 修剪失败不影响同步
  }

  // 对单个学科执行一次合并式同步（内置 409 重试：两台设备同时写入时，后到的 PUT 会被
  // GitHub 以 sha 不匹配拒绝——重新拉取云端、重新合并后再写，最多 3 次）。
  // 返回 { action: push / pull / merge / skip }
  // push = 云端被本地更新；pull = 本地被云端更新；merge = 两端都更新为合并结果。
  async function syncSubject(sid) {
    const seenUp = syncLastUp(sid);
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const remote = await ghGetJson(SYNC_DIR + '/data/' + sid + '.json');
        if (sid === currentSubjectId) settleLocalSave();
        const local = syncSnapshot(syncLocalDb(sid));
        const localUp = (local && typeof local.updatedAt === 'number') ? local.updatedAt : 0;
        const remoteUp = (remote && remote.data && typeof remote.data.updatedAt === 'number') ? remote.data.updatedAt : 0;
        let put = null, archived = false;
        if (local && !remote) {
          try {
            put = await ghPutJson(SYNC_DIR + '/data/' + sid + '.json', local);
            syncSetLastUp(sid, localUp);
            return { action: 'push', up: localUp, sha: syncPutSha(put), archived: false };
          } catch (err) { if (isShaConflict(err)) { lastErr = err; continue; } throw err; }
        }
        if (!local && remote) {
          if (!syncWriteLocalDb(sid, remote.data)) throw new Error('本地写入失败（存储空间不足？）');
          syncSetLastUp(sid, remoteUp);
          return { action: 'pull', up: remoteUp, sha: remote.sha || '', archived: false };
        }
        if (!local && !remote) return { action: 'skip', up: 0, sha: '', archived: false };
        let merged = mergeDb(local, remote.data);
        let changedFromRemote = merged.__changedFromRemote === true;
        // 比较合并内容本身，不依赖时间戳差：较旧一侧也可能有另一侧独有的数据。
        let changedForCloud = merged.__changedFromLocal === true
          || (localUp > seenUp && !syncEqual(local.settings || {}, remote.data.settings || {}));
        let mergedUp = (typeof merged.updatedAt === 'number') ? merged.updatedAt : 0;
        const cloudDiverged = remoteUp > seenUp || (remote.sha && remote.sha !== syncLastSha(sid));
        let action = 'skip';
        if (changedFromRemote) {
          if (cloudDiverged) { await ghPutJson(syncArchivePath(sid), local); archived = true; }
          if (sid === currentSubjectId) settleLocalSave();
          const latest = syncSnapshot(syncLocalDb(sid));
          if (!syncEqual(latest, local)) {
            if (!syncTimerDriftOnly(local, latest)) {
              lastErr = new Error('本机学习数据在同步期间发生变化'); continue;
            }
            merged = mergeDb(latest, remote.data);
            changedFromRemote = merged.__changedFromRemote === true;
            changedForCloud = merged.__changedFromLocal === true
              || ((Number(latest.updatedAt) || 0) > seenUp && !syncEqual(latest.settings || {}, remote.data.settings || {}));
            mergedUp = Number(merged.updatedAt) || 0;
          }
          if (changedFromRemote) {
            if (!syncWriteLocalDb(sid, merged)) throw new Error('本地写入失败（存储空间不足？）');
            action = 'pull';
          }
        }
        if (changedForCloud) {
          if (cloudDiverged) { await ghPutJson(syncArchivePath(sid), remote.data); archived = true; }
          try { put = await ghPutJson(SYNC_DIR + '/data/' + sid + '.json', syncSnapshot(merged), remote.sha); }
          catch (err) { if (isShaConflict(err)) { lastErr = err; continue; } throw err; }
          action = changedFromRemote ? 'merge' : 'push';
        }
        const finalUp = Math.max(remoteUp, mergedUp);
        // 记住实际参与本轮的本地快照，避免云端仅时间戳领先导致重复读取。
        syncSetLastUp(sid, changedFromRemote ? mergedUp : localUp);
        return { action: action, up: finalUp, sha: put ? syncPutSha(put) : (remote.sha || ''), archived: archived };
      } catch (err) {
        if (isShaConflict(err)) { lastErr = err; continue; }
        throw err;
      }
    }
    throw new Error('数据在同步期间持续变化，重试 3 次未成功（' + (lastErr && lastErr.message ? lastErr.message : '') + '）');
  }

  // 同步全部学科（合并式）。summary：cloud=云端被更新，local=本地被更新，both=双向合并。
  // 串行排队：启动同步/防抖推送/前台回归/手动按钮/完全上传下载可能重叠，同一设备同一时刻只跑一轮，
  // 否则两轮并发对同一文件 GET 相同 sha 后先后 PUT，后到的一方必收 409。
  let syncChain = Promise.resolve();
  let syncProgressState = null;
  function syncProgress(callback, label, done, total) {
    syncProgressState = label ? { label: label, done: done || 0, total: total || 0 } : null;
    if (typeof showSyncProgress === 'function') { try { showSyncProgress(syncProgressState); } catch (e) {} }
    if (typeof callback === 'function') { try { callback(syncProgressState); } catch (e) {} }
  }
  function runExclusive(fn) {
    if (typeof fetch === 'undefined') return Promise.reject(new Error('当前环境不支持网络请求'));
    const p = syncChain.then(function () {
      if (typeof deviceBackupLocked !== 'undefined' && deviceBackupLocked) throw new Error('正在恢复备份，请完成后再同步');
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('当前离线，学习记录保留在本机。联网后请重新同步。');
      if (!syncConfigured()) throw new Error('云同步未配置完整：请先在设置中填写 Token 与仓库名');
      return fn();
    });
    syncChain = p.catch(function () {});
    return p;
  }
  function runSync(onProgress) {
    return runExclusive(function () { return doRunSync(onProgress); }).finally(function () { syncProgress(onProgress, null); });
  }

  async function doRunSync(onProgress) {
    settleLocalSave();
    syncProgress(onProgress, '正在检查云端数据', 0, 0);
    const summary = { cloud: [], local: [], both: [], skipped: [], failed: [] };
    const sids = Object.keys(subjectList());

    // T180：一次目录 GET 拿全部云端 sha，只处理「云端变了」或「本机有新改动」的学科。
    // 索引不可用时 syncNeedFetch 恒为 true，自动退回全量扫描，宁可多拉不可漏拉。
    const index = await syncRemoteIndex();
    const localUps = {};
    const localPresent = {};
    sids.forEach(function (sid) {
      const l = syncLocalDb(sid);
      localUps[sid] = (l && typeof l.updatedAt === 'number') ? l.updatedAt : 0;
      localPresent[sid] = !!l;
    });
    const todo = sids.filter(function (sid) {
      // 索引可用、本机没这份库、云端也没有这个文件 ⇒ 两边都空，连 404 的 GET 都省掉。
      // 从未学过的学科通常占 27 科里的大半，不省这一步索引就白建了。
      if (index && !localPresent[sid]) return index[sid] != null;
      return syncNeedFetch(index ? index[sid] : null, syncLastSha(sid), localUps[sid], syncLastUp(sid), SYNC_TOLERANCE_MS);
    });
    const todoSet = {};
    todo.forEach(function (sid) { todoSet[sid] = 1; });
    sids.forEach(function (sid) { if (!todoSet[sid]) summary.skipped.push(sid); });

    let done = 0; const total = todo.length + 3;
    syncProgress(onProgress, '正在同步学科', done, total);
    const results = await mapLimit(todo, SYNC_CONCURRENCY, async function (sid) {
      try { return await syncSubject(sid); }
      finally { done++; syncProgress(onProgress, '正在同步学科', done, total); }
    });
    const shaMap = {};
    const needPrune = [];
    results.forEach(function (r, i) {
      const sid = todo[i];
      if (!r.ok) {
        summary.failed.push(sid + '：' + (r.error && r.error.message ? r.error.message : '未知错误'));
        return;
      }
      const res = r.value;
      if (res.action === 'push') summary.cloud.push(sid);
      else if (res.action === 'pull') summary.local.push(sid);
      else if (res.action === 'merge') summary.both.push(sid);
      else summary.skipped.push(sid);
      if (res.sha) shaMap[sid] = res.sha;
      if (res.archived) needPrune.push(sid);
    });
    // 没进 todo 的学科把索引 sha 记下来，否则 lastSyncSha 一直为空、每轮都退化成全量扫描。
    sids.forEach(function (sid) {
      if (!todoSet[sid] && !shaMap[sid] && index && index[sid]) shaMap[sid] = index[sid];
    });
    syncSetLastSha(shaMap);

    // 行动模块（习惯/计划/专注）：独立文件，不触碰 *_formula_srs_v1 的 updatedAt
    try {
      const actRes = await syncActModule();
      if (actRes.action === 'push') summary.cloud.push('_act');
      else if (actRes.action === 'pull') summary.local.push('_act');
      else if (actRes.action === 'merge') summary.both.push('_act');
      else summary.skipped.push('_act');
    } catch (err) {
      summary.failed.push('行动模块：' + (err && err.message ? err.message : '未知错误'));
    }
    done++; syncProgress(onProgress, '正在同步学习计划', done, total);
    await recordPlanSync(summary,'merge');
    done++; syncProgress(onProgress, '正在整理同步结果', done, total);
    const cfg = syncCfg();
    cfg.lastSyncAt = Date.now();
    cfg.lastSyncSummary = { cloud: summary.cloud.length, local: summary.local.length, both: summary.both.length, failed: summary.failed.length };
    cfg.lastError = summary.failed.length ? summary.failed.join('；') : '';
    saveSyncCfg(cfg);

    // 只收到计划时不重建学科队列。保留尚未提交的计划表单，保存时再核对基线。
    const changed=summary.local.concat(summary.both);
    const editing=()=>typeof currentView!=='undefined' && currentView==='home' &&
      document.querySelector('.plan-page[open]');
    if (changed.includes(currentSubjectId)) {
      settleLocalSave();
      await loadDBAsync();
      buildSession(0);
      if (!editing()) renderApp();
    } else if (changed.includes('_plans') && typeof currentView!=='undefined' && currentView==='home' && !editing()) {
      renderApp();
    }
    // 归档修剪：只对这一轮确实写了归档的学科跑，且 4 路并发（原来每科无条件 GET 一次目录）。
    await mapLimit(needPrune, SYNC_CONCURRENCY, function (sid) { return pruneArchives(sid); });
    syncProgress(onProgress, '同步处理完成', total, total);
    return summary;
  }

  // 单向覆盖前先冲掉待写数据。归档失败或同步期间本机再次变化时停止覆盖。
  function settleLocalSave() { if (typeof flushSave === 'function') flushSave(); }
  function recordForceSummary(kind, summary) {
    const cfg = syncCfg();
    cfg.lastSyncAt = Date.now();
    cfg.lastSyncSummary = { force: kind, ok: summary.ok.length, skipped: summary.skipped.length, failed: summary.failed.length };
    cfg.lastError = summary.failed.length ? summary.failed.join('；') : '';
    saveSyncCfg(cfg);
  }
  async function forceUploadSubject(sid) {
    if (sid === currentSubjectId) settleLocalSave();
    const local = syncSnapshot(syncLocalDb(sid));
    if (!local) return { action: 'skip' };
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const remote = await ghGetJson(SYNC_DIR + '/data/' + sid + '.json');
        if (remote && remote.data) await ghPutJson(syncArchivePath(sid), remote.data);
        const put = await ghPutJson(SYNC_DIR + '/data/' + sid + '.json', local, remote && remote.sha);
        syncSetLastUp(sid, Number(local.updatedAt) || 0);
        if (syncPutSha(put)) syncSetLastSha({ [sid]: syncPutSha(put) });
        return { action: 'upload' };
      } catch (err) { if (isShaConflict(err)) { lastErr = err; continue; } throw err; }
    }
    throw new Error('云端更新冲突，请重试（' + (lastErr && lastErr.message || '') + '）');
  }
  async function forceDownloadSubject(sid) {
    const remote = await ghGetJson(SYNC_DIR + '/data/' + sid + '.json');
    if (!remote || !remote.data) return { action: 'skip' };
    if (sid === currentSubjectId) settleLocalSave();
    const local = syncSnapshot(syncLocalDb(sid));
    if (local) await ghPutJson(syncArchivePath(sid), local);
    if (sid === currentSubjectId) settleLocalSave();
    const latest = syncSnapshot(syncLocalDb(sid));
    if (!syncEqual(latest, local) && !syncTimerDriftOnly(local, latest)) throw new Error('下载期间本机数据发生变化，请重试');
    const downloaded = syncTimerDriftOnly(local, latest) ? syncPreserveElapsed(remote.data, local, latest) : remote.data;
    if (!syncWriteLocalDb(sid, downloaded)) throw new Error('本地写入失败（存储空间不足？）');
    syncSetLastUp(sid, Number(remote.data.updatedAt) || 0);
    if (remote.sha) syncSetLastSha({ [sid]: remote.sha });
    return { action: 'download' };
  }
  async function forceUploadAct() {
    const local = syncSnapshot(actModuleLocalPayload());
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const remote = await ghGetJson(ACT_SYNC_PATH);
        if (remote && remote.data) await ghPutJson(syncArchivePath('_act'), remote.data);
        const put = await ghPutJson(ACT_SYNC_PATH, local, remote && remote.sha);
        syncSetLastUp('_act', local.updatedAt || Date.now());
        if (syncPutSha(put)) syncSetLastSha({ _act: syncPutSha(put) });
        const cfg = syncCfg(); cfg.lastActFingerprint = syncFingerprint(syncActContent(local)); saveSyncCfg(cfg);
        return { action: 'upload' };
      } catch (err) { if (isShaConflict(err)) { lastErr = err; continue; } throw err; }
    }
    throw new Error('行动数据云端更新冲突，请重试（' + (lastErr && lastErr.message || '') + '）');
  }
  async function forceDownloadAct() {
    const remote = await ghGetJson(ACT_SYNC_PATH);
    if (!remote || !remote.data) return { action: 'skip' };
    const local = syncSnapshot(actModuleLocalPayload());
    const fingerprint = syncFingerprint(syncActContent(local));
    await ghPutJson(syncArchivePath('_act'), local);
    if (syncFingerprint(syncActContent(actModuleLocalPayload())) !== fingerprint) throw new Error('下载期间本机行动数据发生变化，请重试');
    if (!actModuleWriteLocal(remote.data)) throw new Error('行动数据写入本机失败');
    syncSetLastUp('_act', Number(remote.data.updatedAt) || 0);
    if (remote.sha) syncSetLastSha({ _act: remote.sha });
    const cfg = syncCfg(); cfg.lastActFingerprint = syncFingerprint(syncActContent(remote.data)); saveSyncCfg(cfg);
    return { action: 'download' };
  }

  // —— 单向全覆盖（危险操作，跳过 mergeDb；与合并式「立即同步」并存）——
  // 完全上传：本机 → 云端（单向覆盖）。返回 { ok, skipped, failed }
  async function doForceUploadAll(onProgress) {
    settleLocalSave();
    const summary = { ok: [], skipped: [], failed: [] };
    const sids = Object.keys(subjectList());
    let done = 0; const total = sids.length + 3;
    syncProgress(onProgress, '正在上传学科', done, total);
    const results = await mapLimit(sids, SYNC_CONCURRENCY, async function (sid) {
      try { return await forceUploadSubject(sid); }
      finally { done++; syncProgress(onProgress, '正在上传学科', done, total); }
    });
    results.forEach(function (r, i) {
      if (!r.ok) { summary.failed.push(sids[i] + '：' + (r.error && r.error.message ? r.error.message : '未知错误')); return; }
      if (r.value.action === 'upload') summary.ok.push(sids[i]);
      else summary.skipped.push(sids[i]);
    });
    try {
      const ares = await forceUploadAct();
      if (ares.action === 'upload') summary.ok.push('_act');
      else summary.skipped.push('_act');
    } catch (err) {
      summary.failed.push('行动模块：' + (err && err.message ? err.message : '未知错误'));
    }
    done++; syncProgress(onProgress, '正在上传学习计划', done, total);
    await recordPlanSync(summary,'upload');
    done++; syncProgress(onProgress, '正在整理归档', done, total);
    recordForceSummary('upload', summary);
    // 完全上传每科都会写归档，只对成功且非 _act 的学科修剪，4 路并发
    const pruneIds = summary.ok.filter(function (sid) { return sid !== '_act' && sid !== '_plans'; });
    await mapLimit(pruneIds, SYNC_CONCURRENCY, function (sid) { return pruneArchives(sid); });
    syncProgress(onProgress, '上传处理完成', total, total);
    return summary;
  }

  // 完全下载：云端 → 本机（单向覆盖）。返回 { ok, skipped, failed }
  async function doForceDownloadAll(onProgress) {
    settleLocalSave();
    const summary = { ok: [], skipped: [], failed: [] };
    const sids = Object.keys(subjectList());
    let done = 0; const total = sids.length + 3;
    syncProgress(onProgress, '正在下载学科', done, total);
    const results = await mapLimit(sids, SYNC_CONCURRENCY, async function (sid) {
      try { return await forceDownloadSubject(sid); }
      finally { done++; syncProgress(onProgress, '正在下载学科', done, total); }
    });
    results.forEach(function (r, i) {
      if (!r.ok) { summary.failed.push(sids[i] + '：' + (r.error && r.error.message ? r.error.message : '未知错误')); return; }
      if (r.value.action === 'download') summary.ok.push(sids[i]);
      else summary.skipped.push(sids[i]);
    });
    try {
      const ares = await forceDownloadAct();
      if (ares.action === 'download') summary.ok.push('_act');
      else summary.skipped.push('_act');
    } catch (err) {
      summary.failed.push('行动模块：' + (err && err.message ? err.message : '未知错误'));
    }
    done++; syncProgress(onProgress, '正在下载学习计划', done, total);
    await recordPlanSync(summary,'download');
    done++; syncProgress(onProgress, '正在整理归档', done, total);
    recordForceSummary('download', summary);
    // 当前学科被云端覆盖：重载内存 DB、重建学习队列并刷新界面（与 doRunSync 一致，串行收尾）
    if (summary.ok.indexOf(currentSubjectId) !== -1) {
      settleLocalSave();
      await loadDBAsync();
      buildSession(0);
      renderApp();
    }
    const pruneIds = summary.ok.filter(function (sid) { return sid !== '_act' && sid !== '_plans'; });
    await mapLimit(pruneIds, SYNC_CONCURRENCY, function (sid) { return pruneArchives(sid); });
    syncProgress(onProgress, '下载处理完成', total, total);
    return summary;
  }

  function forceUploadAll(onProgress) {
    return runExclusive(function () { return doForceUploadAll(onProgress); }).finally(function () { syncProgress(onProgress, null); });
  }
  function forceDownloadAll(onProgress) {
    return runExclusive(function () { return doForceDownloadAll(onProgress); }).finally(function () { syncProgress(onProgress, null); });
  }

  // —— 自动同步调度 ——
  let syncPushTimer = null;
  function waitForSyncIdle() {
    if (syncPushTimer) { clearTimeout(syncPushTimer); syncPushTimer = null; }
    return syncChain;
  }
  function scheduleSyncPush() {
    if (typeof isDeviceBackupSyncPaused === 'function' && isDeviceBackupSyncPaused()) return;
    const cfg = syncCfg();
    if (!cfg.enabled || !syncConfigured()) return;
    if (syncPushTimer) clearTimeout(syncPushTimer);
    syncPushTimer = setTimeout(function () {
      syncPushTimer = null;
      if (!syncReady()) return;
      if (typeof isDeviceBackupSyncPaused === 'function' && isDeviceBackupSyncPaused()) return;
      runSync().catch(function () {});
    }, 30000); // 防抖 30s：连续评分合并为一次上传
  }
  function autoSyncOnLaunch() {
    if (typeof isDeviceBackupSyncPaused === 'function' && isDeviceBackupSyncPaused()) return;
    const cfg = syncCfg();
    if (!cfg.enabled || !syncConfigured()) return;
    // doRunSync 已按变化范围刷新，不再二次重建会话。
    runSync().catch(function () {});
  }

export { mergePlanPayloads, planPayload, b64encodeUtf8, b64decodeUtf8, b64encodeBytes, b64decodeBytes, syncIsGzipBytes, syncGzipEncode, syncGzipDecode, syncEncodeContent, syncDecodeContent, syncCaptureChanges, mapLimit, syncNeedFetch, syncPutSha, mergeDb, mergeActModule, mergeNodesByIdUpdatedAt, mergeMileHits, actModuleLocalPayload, actModuleWriteLocal, runSync, forceUploadAll, forceDownloadAll, syncReady, syncConfigured, syncCfg, saveSyncCfg, syncValidate, autoSyncOnLaunch };
