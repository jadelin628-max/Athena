  // ---------------- 知识库 · 原理与依据（V2-F：左目录 + 搜索 + 条目详情） ----------------
  // 证据分级：数据用语义键（hi/mid/warn），显示文案在这里统一映射（2.1.7 起不用彩色 emoji）
  const KB_GRADE_LABEL = { hi: '高', mid: '中', warn: '争议' };
  const KB_CATS = window.ATHENA_PRINCIPLES.categories;
  const KB_ENTRIES = window.ATHENA_PRINCIPLES.entries;

  let kbQuery = '';
  let kbSel = null;

  function kbEntryText(e) {
    return [e.title, e.summary, (e.points || []).join(' '),
      (e.evidence || []).map(function (x) { return x.g + ' ' + x.ref; }).join(' '),
      (e.features || []).map(function (x) { return x.label; }).join(' ')
    ].join(' ');
  }

  function kbMatches(e, q) {
    if (!q) return true;
    return kbEntryText(e).toLowerCase().indexOf(q) !== -1;
  }

  function renderPrinciples() {
    const app = document.getElementById('app');
    const wrap = el('div', 'principles-wrap kb-wrap');

    wrap.appendChild(el('h2', null, '知识库 · 原理与依据'));
    wrap.appendChild(el('p', 'muted', '可检索条目库：每条写明研究者/年份/期刊或来源，并标证据分级（高 / 中 / 争议·社区方法）。界面不堆长科普，细节只在这里。最上方「本版更新依据」收录这一版界面与提问方式改动背后的结论。'));

    const search = el('input', 'search kb-search');
    search.type = 'search';
    search.placeholder = '搜索条目（如：睡眠 / 多巴胺 / WOOP / RSIP / 证伪）…';
    search.value = kbQuery;
    wrap.appendChild(search);

    const layout = el('div', 'kb-layout');
    const side = el('div', 'kb-side');
    const detail = el('div', 'kb-detail');
    layout.appendChild(side);
    layout.appendChild(detail);
    wrap.appendChild(layout);

    const empty = el('p', 'muted', '没有匹配的条目——换个关键词试试。');
    empty.classList.add('hidden');

    function visibleEntries() {
      const q = kbQuery.trim().toLowerCase();
      return KB_ENTRIES.filter(function (e) { return kbMatches(e, q); });
    }

    function renderSide() {
      side.innerHTML = '';
      const vis = visibleEntries();
      if (!vis.length) {
        side.appendChild(el('p', 'muted', '无匹配'));
        return;
      }
      KB_CATS.forEach(function (cat) {
        const list = vis.filter(function (e) { return e.cat === cat.id; });
        if (!list.length) return;
        const head = el('div', 'kb-cat-label', cat.title);
        side.appendChild(head);
        list.forEach(function (e) {
          const item = el('button', 'kb-item' + (e.id === kbSel ? ' active' : ''), e.title);
          item.addEventListener('click', function () {
            kbSel = e.id;
            renderSide();
            renderDetail();
          });
          side.appendChild(item);
        });
      });
    }

    function renderDetail() {
      detail.innerHTML = '';
      const vis = visibleEntries();
      empty.classList.toggle('hidden', vis.length > 0 || !kbQuery.trim());
      if (!vis.length) {
        detail.appendChild(empty);
        return;
      }
      let e = KB_ENTRIES.find(function (x) { return x.id === kbSel && kbMatches(x, kbQuery.trim().toLowerCase()); });
      if (!e) {
        e = vis[0];
        kbSel = e.id;
        renderSide();
      }

      const card = el('div', 'kb-card');
      const head = el('div', 'kb-head');
      head.appendChild(el('strong', null, e.title));
      card.appendChild(head);
      card.appendChild(el('p', 'kb-summary', e.summary));

      if (e.points && e.points.length) {
        card.appendChild(el('div', 'mini-label', '要点'));
        const ul = el('ul', 'kb-points');
        e.points.forEach(function (p) {
          ul.appendChild(el('li', null, p));
        });
        card.appendChild(ul);
      }

      card.appendChild(el('div', 'mini-label', '依据'));
      const evBox = el('div', 'kb-evidence');
      (e.evidence || []).forEach(function (x) {
        const row = el('div', 'kb-evi-row');
        row.appendChild(el('span', 'kb-evi-grade g' + x.g, KB_GRADE_LABEL[x.g] || x.g));
        row.appendChild(el('span', 'kb-evi-ref', x.ref));
        evBox.appendChild(row);
      });
      card.appendChild(evBox);

      if (e.liveMastery) {
        const s = stats();
        const legend = el('div', 'legend');
        const levels = ['未学', '初学', '生疏', '巩固中', '已掌握', '熟练', '稳固', '毕业'];
        const counts = {};
        DATA.forEach(function (f) { const l = mastery(f.id).label; counts[l] = (counts[l] || 0) + 1; });
        levels.forEach(function (lv) {
          const p = el('span', 'legend-item');
          p.textContent = lv + ' ' + (counts[lv] || 0);
          legend.appendChild(p);
        });
        card.appendChild(legend);
        card.appendChild(el('p', 'muted', '当前整体平均掌握度 ' + s.avg + '%（实时统计，按卡片重要度加权）。'));
      }

      if (e.features && e.features.length) {
        card.appendChild(el('div', 'mini-label', '关联功能'));
        const chips = el('div', 'chips kb-features');
        e.features.forEach(function (f) {
          const b = el('button', 'chip', f.label);
          if (f.nav) {
            b.setAttribute('data-action', 'nav');
            b.setAttribute('data-arg', f.nav);
          }
          chips.appendChild(b);
        });
        card.appendChild(chips);
      }

      if (e.id === 'rsip' || e.id === 'ctdp') {
        card.appendChild(el('p', 'muted how', '社区技术文条目：引用方法论原文思想，不是同行评议研究；产品实现以 docs/ACT.md 与 docs/ACT.md 为准。'));
      }

      detail.appendChild(card);
    }

    search.addEventListener('input', function () {
      kbQuery = search.value;
      renderSide();
      renderDetail();
    });

    if (!kbSel || !KB_ENTRIES.some(function (x) { return x.id === kbSel; })) kbSel = KB_ENTRIES[0].id;
    renderSide();
    renderDetail();
    app.appendChild(wrap);
  }
  // ---------------- 思维导图视图 ----------------
  function svgEl(tag, attrs) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function mapEdge(x1, y1, w1, h1, x2, y2, w2, h2, color) {
    const rx1 = w1 / 2, ry1 = h1 / 2, rx2 = w2 / 2, ry2 = h2 / 2;
    const dx = x2 - x1, dy = y2 - y1;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const ux = dx / d, uy = dy / d;
    const t1 = 1 / Math.sqrt(Math.pow(ux / rx1, 2) + Math.pow(uy / ry1, 2));
    const t2 = 1 / Math.sqrt(Math.pow(ux / rx2, 2) + Math.pow(uy / ry2, 2));
    const sx = x1 + ux * t1, sy = y1 + uy * t1;
    const ex = x2 - ux * t2, ey = y2 - uy * t2;
    const midX = sx + (ex - sx) * 0.5;
    return svgEl('path', { d: 'M ' + sx + ' ' + sy + ' C ' + midX + ' ' + sy + ', ' + midX + ' ' + ey + ', ' + ex + ' ' + ey, fill: 'none', stroke: color, 'stroke-width': '1.5', 'stroke-linecap': 'round' });
  }
  function masteryColor(pct) {
    if (pct < 1) return '#EDEBE4';
    if (pct < 25) return '#D3D1C7';
    if (pct < 45) return '#B5D4F4';
    if (pct < 65) return '#76AFE8';
    if (pct < 85) return '#378ADD';
    if (pct < 95) return '#2A75C0';
    return '#D4537E'; // 樱粉=已记牢（与品牌对勾同色）
  }
  function textWidth(text, fontSize) {
    fontSize = +fontSize || 0;
    let w = 0;
    for (let i = 0; i < text.length; i++) {
      w += (text.charCodeAt(i) > 255) ? fontSize : fontSize * 0.62;
    }
    return w;
  }
  function plainText(str) {
    return String(str).replace(/\$\$?/g, '').replace(/\\[a-zA-Z]+/g, '').replace(/[{}^_]/g, '');
  }
  function measureTitle(text, fontSize) {
    const meas = document.createElement('div');
    meas.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;white-space:nowrap;font-size:' + fontSize + 'px;font-weight:600;line-height:1.25;';
    document.body.appendChild(meas);
    renderTex(meas, text);
    const w = meas.scrollWidth || 0;
    const h = meas.scrollHeight || fontSize;
    document.body.removeChild(meas);
    return { w: w, h: h };
  }
  function mapPillHtml(x, y, text, fill, color, ring, tip, fontSize) {
    fontSize = parseFloat(fontSize) || 13;
    const m = measureTitle(text, fontSize);
    const padX = fontSize * 0.9, padY = fontSize * 0.45;
    const w = Math.max(fontSize * 2.2, m.w + padX * 2);
    const h = Math.max(fontSize * 1.75, m.h + padY * 2);
    const p = document.createElement('div');
    p.style.cssText = 'position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.25;box-sizing:border-box;left:' + x + 'px;top:' + y + 'px;width:' + Math.ceil(w) + 'px;height:' + Math.ceil(h) + 'px;background:radial-gradient(circle at 30% 25%, rgba(255,255,255,.92), ' + fill + ' 55%, ' + fill + ');border:' + (ring ? '3px solid #378ADD' : '1.3px solid #E4E1D8') + ';color:' + color + ';font-size:' + fontSize + 'px;font-weight:600;border-radius:' + Math.ceil(h / 2) + 'px;cursor:pointer;';
    if (tip) p.title = plainText(tip);
    renderTex(p, text);
    return { el: p, w: w, h: h };
  }
  function categoryAvg(cat) {
    const list = DATA.filter(function (f) { return f.cat === cat; });
    if (!list.length) return 0;
    let s = 0;
    list.forEach(function (f) { s += mastery(f.id).pct; });
    return Math.round(s / list.length);
  }
  function catOrder() {
    const subj = subjectList()[currentSubjectId];
    return (subj && Array.isArray(subj.ORDER) && subj.ORDER.length) ? subj.ORDER : Object.keys(CATS);
  }

  function renderMap() {
    const app = document.getElementById('app');
    const subj = subjectList()[currentSubjectId];
    const cats = catOrder();
    if (!mapCat || !CATS[mapCat]) mapCat = cats[0];
    const cards = DATA.filter(function (f) { return f.cat === mapCat; });

    const wrap = el('div', 'map-wrap');
    const bar = el('div', 'map-toolbar');
    bar.appendChild(el('strong', null, (subj ? subj.name : '') + ' · 思维导图'));
    bar.appendChild(el('span', 'muted', '拖动/滚动查看 · Ctrl+滚轮或按钮缩放 · 点分类展开 · 点知识点看详情'));
    const zoom = el('span', 'map-zoom-ctrl');
    const mkz = function (label, arg) { const b = el('button', 'btn small', label); b.setAttribute('data-action', 'mapzoom'); b.setAttribute('data-arg', arg); zoom.appendChild(b); };
    mkz('−', 'out'); mkz('＋', 'in'); mkz('⟲', 'reset');
    bar.appendChild(zoom);
    wrap.appendChild(bar);

    const rowH = 48;
    const W = 1180;
    const H = Math.max(860, (Math.max(cats.length, cards.length) + 2) * rowH + 40);
    const scroll = el('div', 'map-scroll');
    const zoomWrap = el('div', 'map-zoom');
    zoomWrap.style.width = (W * mapScale) + 'px';
    zoomWrap.style.height = (H * mapScale) + 'px';
    const canvas = el('div', 'map-canvas');
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    canvas.style.transform = 'scale(' + mapScale + ')';
    canvas.style.transformOrigin = '0 0';
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: '100%' });
    svg.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;';
    canvas.appendChild(svg);
    zoomWrap.appendChild(canvas);
    scroll.appendChild(zoomWrap);

    const root = mapPillHtml(90, H / 2, subj ? subj.name : '', '#D4537E', '#fff', false, subj ? subj.name : '', '18');
    canvas.appendChild(root.el);

    const catX = 330;
    const catStartY = (H - (cats.length - 1) * rowH) / 2;
    const catMeta = {};
    cats.forEach(function (k, i) {
      const y = catStartY + i * rowH;
      const avg = categoryAvg(k);
      const fill = masteryColor(avg);
      const txt = avg >= 85 ? '#fff' : '#1c2333';
      const p = mapPillHtml(catX, y, CATS[k], fill, txt, (k === mapCat), CATS[k] + ' · 平均掌握 ' + avg + '%', '15');
      catMeta[k] = { x: catX, y: y, w: p.w, h: p.h };
      svg.appendChild(mapEdge(90, H / 2, root.w, root.h, catX, y, p.w, p.h, '#DCD9D0'));
      p.el.addEventListener('click', function () { mapCat = k; mapSel = null; renderApp(); });
      canvas.appendChild(p.el);
    });

    const cardX = 660;
    const base = catMeta[mapCat];
    const cardStartY = (H - (cards.length - 1) * rowH) / 2;
    cards.forEach(function (f, i) {
      const y = cardStartY + i * rowH;
      const sel = (f.id === mapSel);
      const mp = mastery(f.id).pct;
      const fill = sel ? '#D4537E' : masteryColor(mp);
      const txt = (sel || mp >= 85) ? '#fff' : '#1c2333';
      const p = mapPillHtml(cardX, y, f.title, fill, txt, sel, f.title + ' · 掌握 ' + mp + '%', '13');
      svg.appendChild(mapEdge(base.x, base.y, base.w, base.h, cardX, y, p.w, p.h, '#DCD9D0'));
      p.el.addEventListener('click', function () { mapSel = f.id; renderApp(); });
      canvas.appendChild(p.el);
    });

    wrap.appendChild(scroll);

    app.appendChild(wrap);

    if (mapSel) {
      const f = DATA.find(function (x) { return x.id === mapSel; });
      if (f) app.appendChild(mapModal(f));
    }
  }

  function buildMapPanel(f) {
    const panel = el('div');
    const h = el('div', 'map-panel-head');
    h.appendChild(el('span', 'badge', CATS[f.cat]));
    h.appendChild(texEl('strong', null, f.title));
    h.appendChild(el('span', 'star-badge small', starText(metaOf(f.id)[0])));
    panel.appendChild(h);
    const cont = el('div', 'map-card-content');
    cont.appendChild(el('div', 'mini-label', '提示'));
    const fq = el('div', 'map-front'); renderTex(fq, f.front); cont.appendChild(fq);
    // 导图层同样一次呈现完整答案正文。
    cont.appendChild(el('div', 'mini-label', '知识内容'));
    cont.appendChild(structModulesView(f, ''));
    panel.appendChild(cont);
    const mn = mnemOf(f.id);
    if (mn) {
      const mb = el('div', 'mnem-box');
      mb.appendChild(el('span', 'mnem-label', '助记：'));
      mb.appendChild(texEl('span', null, mn));
      panel.appendChild(mb);
    }
    const rels = relOf(f.id);
    if (rels.length) {
      const rw = el('div', 'rel-list');
      rw.appendChild(el('div', 'mini-label', '相关知识点（点击跳转）'));
      rels.forEach(function (r) {
        const tf = DATA.find(function (x) { return x.id === r.to; });
        if (!tf) return;
        const chip = texEl('button', 'chip rel-chip', (r.tag ? '[' + r.tag + '] ' : '') + tf.title);
        chip.setAttribute('data-action', 'jump');
        chip.setAttribute('data-arg', tf.id);
        rw.appendChild(chip);
      });
      panel.appendChild(rw);
    } else {
      panel.appendChild(el('p', 'muted', '暂无关联标签。'));
    }
    return panel;
  }

  function mapModal(f) {
    const modal = el('div', 'map-modal');
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.setAttribute('data-action', 'mapclose');
    modal.appendChild(backdrop);
    const card = el('div', 'map-modal-card');
    const close = el('button', 'map-modal-close', '×');
    close.setAttribute('data-action', 'mapclose');
    close.setAttribute('title', '关闭');
    card.appendChild(close);
    card.appendChild(buildMapPanel(f));
    modal.appendChild(card);
    return modal;
  }

  // ---------------- 动作分发 ----------------
