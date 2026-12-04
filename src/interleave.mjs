  // ---------------- 交错练习 · 辨析聚类 ----------------
  // 原理：把「相关需辨析」的卡（REL 中 symmetric && discrim 的 tag）聚成簇、簇内相邻出现，
  //       簇与无关联的单卡再按章节轮转——只让「真有关系」的卡在一起，无关联的卡不硬凑。
  // 纯函数（依赖注入 rel / catOf），便于 tools 对拍测试，不碰任何运行时全局。
  //
  // 辨析 tag 名单的唯一真源是 src/relations.mjs 的中央元数据表：浏览器里该模块与本模块
  // 拼进 app.js 的同一 IIFE，discrimTagMap() 直接可用；node 单测独立 import 本模块时
  // 中央表未被拼接，用同构兼容兜底（tests/relations.test.mjs 断言二者逐字一致）。
  // 算法规则不变：聚类仍只对 symmetric && discrim 的 tag 生效，MAX_CLUSTER 仍为 6。

  const DISCRIM_TAGS = (typeof discrimTagMap === 'function')
    ? discrimTagMap()
    : { '同类': 1, '对比': 1 };
  const MAX_CLUSTER = 6; // 簇过大时切成小段，避免同类卡整章连排成「分块」

  // 并查集：把「辨析相关」的卡片聚成同一簇；簇内保持输入顺序。
  // T195 可选 typeOf：同类边还要求两端卡片类型相同（概念↔做题程序不误聚）。
  // 这是**删边而非加边**，簇只会变小或不变；缺省时行为与旧版逐字一致。
  function buildClusters(ids, rel, typeOf) {
    const idSet = {};
    ids.forEach(function (id) { idSet[id] = 1; });
    const parent = {};
    const find = function (x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    ids.forEach(function (id) { parent[id] = id; });
    ids.forEach(function (id) {
      const edges = (rel && rel[id]) || [];
      for (let i = 0; i < edges.length; i++) {
        const e = edges[i];
        const to = e && e.to;
        if (to && idSet[to] && DISCRIM_TAGS[e.tag]) {
          if (typeof typeOf === 'function' && typeOf(id) !== typeOf(to)) continue;
          const ra = find(id), rb = find(to);
          if (ra !== rb) parent[ra] = rb;
        }
      }
    });
    const groups = {};
    ids.forEach(function (id) {
      const r = find(id);
      (groups[r] = groups[r] || []).push(id);
    });
    return Object.keys(groups).map(function (k) { return groups[k]; });
  }

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // 辨析交错：相关卡聚成簇、簇内相邻出现；大簇切成小段；簇/单卡按章节轮转（同章不连续）
  // 反预热分组键：默认仍只用章节；传入 keyOf 时可把「同模板前缀」并入分组，
  // 让同一检索模板（META 检索短语「：」前缀）的卡不连排，避免上一张的措辞预热下一张。
  // 簇内相邻是辨析交错的既定行为，不在这里打散。
  function interleaveRelated(ids, rel, catOf, keyOf, typeOf) {
    const clusters = buildClusters(ids, rel, typeOf);
    // 大簇切成小段（每段 ≤ MAX_CLUSTER），相关卡仍较近、又不至于整章连排
    const segments = [];
    clusters.forEach(function (cluster) {
      for (let i = 0; i < cluster.length; i += MAX_CLUSTER) {
        segments.push(cluster.slice(i, i + MAX_CLUSTER));
      }
    });
    const byCat = {};
    segments.forEach(function (seg) {
      const keyOfSeg = keyOf || catOf;
      const c = keyOfSeg(seg[0]) || '?';
      (byCat[c] = byCat[c] || []).push(seg);
    });
    const groups = Object.keys(byCat).map(function (k) { return shuffleArr(byCat[k]); });
    const out = [];
    let added = true;
    while (added) {
      added = false;
      for (let i = 0; i < groups.length; i++) {
        if (groups[i].length) {
          const seg = groups[i].shift();
          for (let j = 0; j < seg.length; j++) out.push(seg[j]);
          added = true;
        }
      }
    }
    return out;
  }

  // 线索泄漏：正面若抄了背面的主体（如「重要极限：lim sin x/x」对「lim sin x/x = 1」），
  // 提取就退化成填空。归一化去掉 LaTeX 命令与定界符后，用最长公共连续子串的相对占比判断：
  // 公式型短卡归一化后往往只有 5–10 字，绝对长度门槛会把这类最典型的泄漏放过去。
  function cueLeak(front, back) {
    const norm = function (s) {
      return String(s == null ? '' : s)
        .replace(/\\[a-zA-Z]+/g, '')
        .replace(/[{}$^_&=+\-\s\\]/g, '')
        .replace(/[()（）,，。、：:；;？?！!]/g, '');
    };
    const f = norm(front);
    const b = norm(back);
    if (f.length < 5 || b.length < 5) return false;
    let best = 0;
    let prev = new Array(b.length + 1).fill(0);
    for (let i = 1; i <= f.length; i++) {
      const cur = new Array(b.length + 1).fill(0);
      for (let j = 1; j <= b.length; j++) {
        if (f[i - 1] === b[j - 1]) {
          cur[j] = prev[j - 1] + 1;
          if (cur[j] > best) best = cur[j];
        }
      }
      prev = cur;
    }
    return best >= 4 && best / Math.min(f.length, b.length) >= 0.7;
  }

  // 一条本地提取信号（只供呈现与后续入队参考，绝不进 FSRS 输入、不进云同步载荷）
  function pilotSignal(id, r, ms, t) {
    return {
      id: String(id || ''),
      r: (r === 0 || r === 1 || r === 2 || r === 3) ? r : -1,
      ms: Math.max(0, Math.round(Number(ms) || 0)),
      t: Math.max(0, Math.round(Number(t) || 0))
    };
  }

  export {
    DISCRIM_TAGS, MAX_CLUSTER, buildClusters, interleaveRelated,
    cueLeak, pilotSignal
  };
