  // ---------------- 学科向导与应用帮助：均不参与学习调度 ----------------
  let helpState = { open: {} };
  let appHelpState = { selected: 'help-start', query: '' };
  const appHelpExtra = {};

  function openAppHelp(id) {
    appHelpState.selected = id || 'help-start'; appHelpState.query = '';
    currentView = 'appHelp';
    if (typeof closeDrawer === 'function') closeDrawer();
    renderApp();
  }

  function helpTopic(id) {
    const list = (window.ATHENA_HELP && window.ATHENA_HELP.topics) || [];
    return list.find(function (t) { return t.id === id; }) || list[0];
  }

  function contextHelp(id, text) {
    const topic = helpTopic(id);
    const box = el('details', 'context-help');
    const trigger = el('summary', 'context-help-trigger', '?');
    trigger.setAttribute('aria-label', '了解' + (topic ? topic.title : '此项'));
    box.appendChild(trigger);
    const panel = el('div', 'context-help-popover');
    panel.setAttribute('role', 'group');
    panel.appendChild(el('strong', null, topic ? topic.title : '说明'));
    const brief = text || (topic && topic.summary) || '';
    panel.appendChild(el('p', null, brief.length > 110 ? brief.slice(0, 107) + '…' : brief));
    const more = el('button', 'context-help-more', '更多'); more.type = 'button';
    more.addEventListener('click', function () { openAppHelp(id); }); panel.appendChild(more);
    box.appendChild(panel);
    box.addEventListener('toggle', function () {
      if (box.open) {
        document.querySelectorAll('details.context-help[open]').forEach(function (other) { if (other !== box) other.open = false; });
        const r = trigger.getBoundingClientRect();
        const width = Math.min(320, window.innerWidth - 24);
        panel.style.width = width + 'px';
        panel.style.left = Math.max(12, Math.min(window.innerWidth - width - 12, r.left)) + 'px';
        const height = panel.getBoundingClientRect().height;
        panel.style.top = Math.max(12, Math.min(window.innerHeight - height - 12, r.bottom + 8)) + 'px';
      }
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.open) { e.preventDefault(); e.stopPropagation(); box.open = false; trigger.focus(); } });
    return box;
  }

  if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
    document.querySelectorAll('details.context-help[open]').forEach(function (box) { if (!box.contains(e.target)) box.open = false; });
  });

  function helpTopicForView() {
    if (currentView === 'settings') {
      const tab = (typeof renderSettings === 'function' && renderSettings._tab) || 'study';
      return tab === 'act' ? 'm-act' : tab === 'data' ? 'help-backup' : tab === 'study' ? 'help-study-settings' : 'help-display';
    }
    const map = { learn:'m-learn', browse:'m-learn', quiz:'m-quiz', bank:'m-bank', statistics:'m-stats', wrong:'m-wrong', wrongBrowse:'m-wrong', wrongStats:'m-wrong', network:'m-net', actFocus:'ctdp', actPlan:'m-act', actHabit:'rsip', settings:'help-display', home:'help-start', mile:'m-act' };
    return map[currentView] || 'help-start';
  }

  // 长篇操作说明收进就近问号；状态、错误、风险和必须作出的决定仍直接显示。
  function simplifyExplanations(root) {
    if (!root || currentView === 'appHelp' || currentView === 'help' || currentView === 'principle') return;
    root.querySelectorAll('p.muted, .act-hint').forEach(function (p) {
      const text = p.textContent.trim();
      if (text.length < 60 || p.querySelector('button,a,input,select,textarea') || /^全部历史|^当前|^今日|^目标日期/.test(text) || /失败|无法|错误|异常|警告|风险|覆盖|不可撤销|删除|清空|请确认|尚无|暂无|没有|加载中|未完成|剩余|不支持/.test(text)) return;
      const id = /备份|恢复|导入|导出|同步/.test(text) ? 'help-backup'
        : /预测|未来负载/.test(text) ? 'help-forecast'
        : /习惯树|内化|入树/.test(text) ? 'rsip'
        : /专注链|预约窗/.test(text) ? 'ctdp'
        : /初学建构|学习路径/.test(text) ? 'help-path'
        : /掌握度|稳定性|可提取|FSRS/.test(text) ? 'help-memory' : helpTopicForView();
      const list = appHelpExtra[id] || (appHelpExtra[id] = []);
      if (list.indexOf(text) < 0) list.push(text);
      const previous = p.previousElementSibling;
      if (previous && /^H[2-4]$/.test(previous.tagName)) { previous.appendChild(contextHelp(id, text)); p.remove(); }
      else { const row = el('div', 'inline-explanation'); row.appendChild(contextHelp(id, text)); p.replaceWith(row); }
    });
  }

  function renderAppHelp() {
    const app = document.getElementById('app');
    const wrap = el('div', 'app-help-wrap');
    wrap.appendChild(el('h2', 'workspace-title', '帮助导航'));
    const search = el('input', 'search app-help-search'); search.type = 'search'; search.placeholder = '搜索使用方法与机制'; search.value = appHelpState.query;
    wrap.appendChild(search);
    const layout = el('div', 'app-help-layout');
    const directory = el('select', 'app-help-directory'); directory.setAttribute('aria-label', '帮助目录');
    const detail = el('article', 'app-help-detail');
    layout.appendChild(directory); layout.appendChild(detail); wrap.appendChild(layout);
    function draw() {
      directory.innerHTML = ''; detail.innerHTML = '';
      const query = appHelpState.query.trim().toLowerCase();
      const topics = ((window.ATHENA_HELP && window.ATHENA_HELP.topics) || []).filter(function (t) { return !query || [t.title,t.summary,(t.points || []).join(' '),(appHelpExtra[t.id] || []).join(' ')].join(' ').toLowerCase().indexOf(query) >= 0; });
      detail.classList.toggle('app-help-empty', !topics.length);
      if (!topics.length) {
        const empty = el('option', null, '没有匹配的帮助条目'); empty.value = ''; directory.appendChild(empty); directory.disabled = true;
        const illustration = el('img', 'app-help-illustration'); illustration.src = 'assets/empty-help-search.png'; illustration.alt = ''; illustration.loading = 'lazy'; detail.appendChild(illustration);
        detail.appendChild(el('p', 'muted', '没有匹配的帮助条目。')); return;
      }
      directory.disabled = false;
      if (!topics.some(function (t) { return t.id === appHelpState.selected; })) appHelpState.selected = topics[0].id;
      topics.forEach(function (t) {
        const option = el('option', null, t.title); option.value = t.id; directory.appendChild(option);
      });
      directory.value = appHelpState.selected;
      const topic = topics.find(function (t) { return t.id === appHelpState.selected; });
      detail.appendChild(el('h3', null, topic.title)); detail.appendChild(el('p', 'app-help-summary', topic.summary));
      const points = el('ul', 'app-help-points'); (topic.points || []).forEach(function (p) { points.appendChild(el('li', null, p)); }); detail.appendChild(points);
      const extras = appHelpExtra[topic.id] || [];
      if (extras.length) { const more = el('details', 'app-help-supplement'); more.appendChild(el('summary', null, '页面补充说明')); extras.forEach(function (t) { more.appendChild(el('p', null, t)); }); detail.appendChild(more); }
      if (topic.id === 'm-act' && typeof renderActHelp === 'function') {
        const actionGuide = el('details', 'app-help-supplement'); actionGuide.appendChild(el('summary', null, '行动模块详细步骤'));
        const content = el('div', 'act-help-content'); renderActHelp(content); actionGuide.appendChild(content); detail.appendChild(actionGuide);
      }
      if (topic.features && topic.features.length) {
        const actions = el('div', 'chips app-help-actions');
        topic.features.forEach(function (f) { if (!f.nav || f.nav === 'actHelp') return; const b=el('button','chip',f.label); b.type='button'; b.setAttribute('data-action','nav'); b.setAttribute('data-arg',f.nav); actions.appendChild(b); });
        detail.appendChild(actions);
      }
    }
    directory.addEventListener('change', function () { appHelpState.selected = directory.value; draw(); });
    search.addEventListener('input', function () { appHelpState.query = search.value; draw(); });
    draw(); app.appendChild(wrap);
  }

  // 章节考核仅持有当前视图的草稿，评分不写入学习库。
  function chapterAssessment(subject) {
    const byChapter = new Map();
    const recite = ['poem','sishu','wujing'].includes(subject.id);
    for (const c of subject.DATA) {
      if (c.archived) continue;
      const guide = subject.GUIDED?.[c.id] || subject.PRACTICE?.[c.id];
      if (recite ? !!guide : !guide?.assessment) continue;
      if (!byChapter.has(c.cat)) byChapter.set(c.cat, []);
      byChapter.get(c.cat).push({c,guide});
    }
    if (!byChapter.size) return null;
    if (recite) for (const tasks of byChapter.values()) {
      const index=Math.floor(Math.random()*tasks.length);
      [tasks[0],tasks[index]]=[tasks[index],tasks[0]];
    }
    const rubrics = {
      interview:['模拟口试','先脱稿回答，再记下核心论据','回应全部任务','证据与职责可核对','说明限制与下一步'],
      reasoning:['推理检验','写出假设、推理和结论','适用条件正确','推导可复核','结论或单位正确'],
      procedure:['操作检验','写出状态变化和边界测试','初始状态明确','步骤可复现','能检查边界输入'],
      language:['语境表达','写出表达并说明选择理由','语义准确','形式与搭配正确','语体符合情境'],
      recite:['篇章默写','默写后再核对原文','字词准确','次序正确','没有漏句'],
      concept:['概念辨析','解释判断，并举出适用边界','定义准确','依据充分','能指出边界'],
      practice:['情境决策','给出行动方案和验证方式','识别限制','行动可执行','有验证方法'],
      music:['乐理实作','写出判断，并用谱例或节奏验证','术语准确','节拍或音程可核对','能实际示范'],
      research:['研究评议','写出判断、证据缺口和补救办法','问题明确','证据支持判断','说明局限与改进']
    };
    const root=el('details','chapter-exam subject-guide-section');
    root.appendChild(el('summary',null,(subject.id==='interview'?'原创模拟口试':'章节考核')+' · '+byChapter.size+' 章'));
    const header=el('div','exam-toolbar'), select=el('select','exam-select');
    select.setAttribute('aria-label','考核章节');
    for (const key of Object.keys(subject.CATS)) if (byChapter.has(key)) select.add(new Option(subject.CATS[key],key));
    header.append(select,contextHelp('help-assess'));
    const stage=el('div','exam-stage');
    root.append(header,stage);
    const progress=new Map(), drafts=new Map();
    function button(title,action,primary=false) {
      const b=el('button',primary?'btn primary':'btn',title);
      b.type='button'; b.addEventListener('click',action); return b;
    }
    function present() {
      const cat=select.value, tasks=byChapter.get(cat);
      const index=progress.get(cat)||0;
      const {c,guide}=tasks[index];
      const type=['research','music','interview'].includes(subject.id)?subject.id:teachingTrack(subject.id,c,guide);
      const [label,hint,...criteria]=rubrics[type];
      const [prompt,answer]=type==='recite'?[c.title,c.back]:guide.assessment;
      const draft=el('textarea','exam-draft');
      draft.placeholder=hint; draft.setAttribute('aria-label',hint);
      const bar=el('div','exam-actions');
      const reveal=button('核对答案',()=>{
        draft.readOnly=true;
        const reference=texEl('div','exam-reference',answer);
        const score=el('output'), checks=el('fieldset');
        checks.appendChild(el('legend',null,'自评'));
        criteria.forEach(text=>{
          const row=el('label'), box=el('input');
          box.type='checkbox'; row.append(box,document.createTextNode(text)); checks.appendChild(row);
        });
        const update=()=>{score.textContent='符合 '+checks.querySelectorAll(':checked').length+' / '+criteria.length+' 项';};
        checks.addEventListener('change',update); update();
        bar.replaceChildren(score,button('重做',()=>{drafts.delete(c.id); present();}),button(index+1<tasks.length?(recite?'下一篇':'下一题'):'下一章',()=>{
          drafts.delete(c.id);
          progress.set(cat,(index+1)%tasks.length);
          if (index+1===tasks.length) select.selectedIndex=(select.selectedIndex+1)%select.length;
          present(); select.focus();
        },true));
        bar.before(reference,checks);
        reference.tabIndex=-1; reference.focus();
      },true);
      draft.value=drafts.get(c.id)||'';
      reveal.disabled=!draft.value.trim();
      draft.addEventListener('input',()=>{drafts.set(c.id,draft.value);reveal.disabled=!draft.value.trim();});
      bar.appendChild(reveal);
      stage.replaceChildren(el('small',null,label+' · '+(index+1)+' / '+tasks.length),
        texEl('div','exam-prompt',prompt),draft,bar);
    }
    select.addEventListener('change',present);
    root.addEventListener('toggle',()=>{if(root.open&&!stage.children.length)present();});
    return root;
  }


  function renderHelp() {
    if (!helpState.open) helpState.open = {};
    if (helpState.subject !== currentSubjectId) { helpState.subject = currentSubjectId; helpState.q = ''; helpState.open = {}; }
    const app = document.getElementById('app');
    app.innerHTML = ''; // 搜索/展开会直接重入本函数：先清容器，避免 DOM 叠加
    const wrap = el('div', 'help-wrap');
    wrap.appendChild(el('h2', 'workspace-title', '学科向导 · ' + (BASE_SUBJ ? BASE_SUBJ.name : '')));
    const assessment = BASE_SUBJ && chapterAssessment(BASE_SUBJ);
    if (assessment) wrap.appendChild(assessment);
    const guide = window.ATHENA_GUIDES && window.ATHENA_GUIDES.subjects[currentSubjectId];
    if (guide) {
      const guideGrid = el('div', 'subject-guide-grid');
      [['前备知识','prerequisites'],['如何起步','start'],['学习路径','path'],['推荐方法','method'],['常见误区与注意事项','pitfalls'],['考试类型与分值','exam']].forEach(function (pair) {
        if (!guide[pair[1]]) return;
        const section = el('section', 'subject-guide-section'); section.appendChild(el('h3', null, pair[0])); section.appendChild(el('p', null, guide[pair[1]])); guideGrid.appendChild(section);
      });
      const refs = el('section', 'subject-guide-section'); refs.appendChild(el('h3', null, '推荐书籍与课程'));
      (guide.books || []).forEach(function (title) { refs.appendChild(el('div', 'subject-guide-book', title)); });
      (guide.resources || []).forEach(function (r) { const a = el('a', 'subject-guide-resource', r.title); a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; refs.appendChild(a); });
      guideGrid.appendChild(refs); wrap.appendChild(guideGrid);
    } else wrap.appendChild(el('p', 'muted', '本学科的向导尚未配置。'));

    const search = el('input', 'help-search');
    search.type = 'search';
    search.placeholder = '搜索帮助文章…';
    search.value = helpState.q || '';
    search.addEventListener('input', function () {
      helpState.q = search.value;
      renderApp();
      const box = document.querySelector('.help-search');
      if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
    });
    wrap.appendChild(search);

    const arts = ((BASE_SUBJ && BASE_SUBJ.HELP) || []).filter(function (a) { return !/朗读.*按钮|本科目卡片怎么用/.test(a.title); });
    const q = (helpState.q || '').trim().toLowerCase();
    const list = arts.filter(function (a) {
      return !q || a.title.toLowerCase().indexOf(q) !== -1 || String(a.body).toLowerCase().indexOf(q) !== -1;
    });
    if (!arts.length) {
      search.classList.add('hidden');
    } else if (!list.length) {
      wrap.appendChild(el('p', 'muted', '没有匹配「' + helpState.q + '」的文章。'));
    }
    list.forEach(function (a) {
      const item = el('div', 'help-item');
      const head = el('button', 'help-head' + (helpState.open[a.id] ? ' open' : ''), '');
      head.type = 'button';
      head.appendChild(el('span', null, a.title));
      head.appendChild(el('span', 'help-arrow', helpState.open[a.id] ? '▾' : '▸'));
      head.addEventListener('click', function () {
        helpState.open[a.id] = !helpState.open[a.id];
        renderApp();
      });
      item.appendChild(head);
      if (helpState.open[a.id]) {
        const body = el('div', 'help-body');
        renderTex(body, a.body);
        item.appendChild(body);
      }
      wrap.appendChild(item);
    });
    app.appendChild(wrap);
  }

  function renderBrowse() {
    const app = document.getElementById('app');
    // 「无真题」角标要读题库：当前科未加载时后台拉取，加载完成重绘列表（角标随之出现）。
    if (typeof bankSubjectLoadable === 'function' && bankSubjectLoadable(currentSubjectId)
      && typeof bankEnsureSubject === 'function' && !bankData(currentSubjectId)) {
      bankEnsureSubject(currentSubjectId, function () { renderApp(); });
    }

    const head = el('div', 'browse-head');
    const search = el('input', 'search');
    search.type = 'search';
    search.placeholder = subjKind() === 'qa' ? '搜索知识点（名称 / 内容）…' : '搜索公式（名称 / 内容）…';
    search.value = browseQuery;
    // 输入时只重绘列表，不重建整个视图（避免销毁搜索框导致输入/IME 被打断）；
    // 150ms 防抖：停止输入后才做全量过滤 + 重建列表，逐键不再卡顿。
    // IME 保护：拼音等输入法组合期间（上屏未选字）value 是拼音中间态，
    // 此时过滤会得到"没有匹配"的假象（移动端搜索失效报告的根因）——
    // 组合期间跳过过滤，compositionend（选字/上屏）后立即按最终文本过滤。
    let searchTimer = null;
    let composing = false;
    const scheduleList = function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        const old = app.querySelector('.browse-list');
        if (old) old.replaceWith(buildBrowseList());
      }, 150);
    };
    search.addEventListener('compositionstart', function () { composing = true; });
    search.addEventListener('compositionend', function () {
      composing = false;
      browseQuery = search.value;
      scheduleList();
    });
    search.addEventListener('input', function () {
      if (composing) return;
      browseQuery = search.value;
      scheduleList();
    });
    head.appendChild(search);
    app.appendChild(head);

    const chips = el('div', 'chips');
    const allChip = el('button', 'chip' + (browseCat === 'all' ? ' active' : ''), '全部');
    allChip.setAttribute('data-action', 'bcat');
    allChip.setAttribute('data-arg', 'all');
    chips.appendChild(allChip);
    catOrder().forEach(function (k) {
      const b = el('button', 'chip' + (browseCat === k ? ' active' : ''), CATS[k]);
      b.setAttribute('data-action', 'bcat');
      b.setAttribute('data-arg', k);
      chips.appendChild(b);
    });
    app.appendChild(chips);

    const chipsM = el('div', 'chips');
    chipsM.appendChild(el('span', 'filter-label', '掌握'));
    ['all', '未学', '初学', '生疏', '巩固中', '已掌握', '熟练', '稳固', '毕业'].forEach(function (v) {
      const b = el('button', 'chip' + (browseMastery === v ? ' active' : ''), v === 'all' ? '全部' : v);
      b.setAttribute('data-action', 'bmastery');
      b.setAttribute('data-arg', v);
      chipsM.appendChild(b);
    });
    app.appendChild(chipsM);

    const chipsS = el('div', 'chips');
    chipsS.appendChild(el('span', 'filter-label', '重要'));
    ['all', '1', '2', '3', '4', '5'].forEach(function (v) {
      const b = el('button', 'chip' + (browseStars === v ? ' active' : ''), v === 'all' ? '全部' : v + '★');
      b.setAttribute('data-action', 'bstars');
      b.setAttribute('data-arg', v);
      chipsS.appendChild(b);
    });
    app.appendChild(chipsS);

    app.appendChild(buildBrowseList());
  }

  // 构建浏览列表（独立函数，供搜索输入时局部重绘，避免整页重建打断输入）
  // 浏览页的星标口径：先取算法算出的重要度（data/importance.js），缺失时退回 META 手工星级。
  // 之前筛选与列表徽标都读 metaOf(id)[0]，和详情弹层（importanceOf）不是同一个数——
  // 于是「按 5★ 筛选」筛的是旧手工标注，看起来完全无效。
  function browseStarOf(id) {
    if (typeof importanceStarOf === 'function') {
      const k = importanceStarOf(id, typeof currentSubjectId !== 'undefined' ? currentSubjectId : '');
      if (k) return k;
    }
    return (metaOf(id) && metaOf(id)[0]) || 0;
  }

  function buildBrowseList() {
    const list = el('div', 'browse-list');
    let n = 0;
    DATA.forEach(function (f) {
      if (browseCat !== 'all' && f.cat !== browseCat) return;
      if (browseMastery !== 'all' && mastery(f.id).label !== browseMastery) return;
      if (browseStars !== 'all' && String(browseStarOf(f.id)) !== browseStars) return;
      if (browseQuery) {
        const hay = (f.title + ' ' + f.front + ' ' + f.back).toLowerCase();
        if (hay.indexOf(browseQuery.trim().toLowerCase()) === -1) return;
      }
      n++;
      list.appendChild(browseItem(f));
    });
    if (n === 0) { list.appendChild(illus('empty-search')); list.appendChild(el('p', 'muted', subjKind() === 'qa' ? '没有匹配的知识点。' : '没有匹配的公式。')); }
    return list;
  }

  function browseItem(f) {
    const item = el('div', 'browse-item');
    item.setAttribute('data-card', f.id);
    const head = el('button', 'browse-item-head');
    head.setAttribute('data-action', 'btoggle');
    head.setAttribute('data-arg', f.id);
    const left = el('div', 'browse-title');
    left.appendChild(el('span', 'badge', CATS[f.cat]));
    left.appendChild(texEl('span', 'browse-name', f.title));
    left.appendChild(el('span', 'star-badge small browse-star', starText(browseStarOf(f.id))));
    // 与学习卡片同一判定：题库已加载且确实没有引用时才显示；补题后自动消失。
    const refState = (typeof bankHasCardRef === 'function') ? bankHasCardRef(f.id, currentSubjectId) : null;
    if (refState === false) left.appendChild(el('span', 'no-bank-badge', '无真题'));
    const m = mastery(f.id);
    const mark = el('span', 'browse-state');
    mark.textContent = m.label + ' ' + m.pct + '%';
    left.appendChild(mark);
    head.appendChild(left);
    item.appendChild(head);

    const bar = el('div', 'mastery-bar');
    const fill = el('div', 'mastery-fill');
    fill.style.width = m.pct + '%';
    bar.appendChild(fill);
    item.appendChild(bar);

    if (browseExpanded[f.id]) {
      const body = el('div', 'browse-body');
      const q = el('div', 'browse-q');
      q.appendChild(el('div', 'mini-label', '提示'));
      const qb = el('div');
      renderTex(qb, f.front);
      q.appendChild(qb);
      body.appendChild(q);
      // 知识内容一次呈现完整答案正文。
      const a = el('div', 'browse-a');
      a.appendChild(el('div', 'mini-label', '知识内容'));
      a.appendChild(structModulesView(f, ''));
      body.appendChild(a);
      const mn = mnemOf(f.id);
      if (mn) {
        const mb = el('div', 'mnem-box');
        mb.appendChild(el('span', 'mnem-label', '助记：'));
        mb.appendChild(texEl('span', null, mn));
        body.appendChild(mb);
      }
      // 笔记模块置于真题/相关知识点模块之前（与学习页一致）
      const notesBox = el('div', 'notes-box');
      notesBox.appendChild(el('div', 'mini-label', '我的笔记（感想 / 补充 / 易错点）'));
      const notes = el('textarea', 'card-notes');
      notes.placeholder = '在这里记录你的理解、补充或易错点…';
      notes.value = card(f.id).notes || '';
      let notesTimer;
      notes.addEventListener('input', function () {
        card(f.id).notes = notes.value;
        card(f.id).noteUpd = Date.now(); // 笔记独立时间戳（云同步合并用）
        clearTimeout(notesTimer);
        notesTimer = setTimeout(saveDB, 400);
      });
      notesBox.append(notes, notePreviewElement(notes));
      body.appendChild(notesBox);
      const extras = buildExtras(f.id, '');
      if (extras) body.appendChild(extras);
      body.appendChild(memoryBox(f.id));
      const edit = el('button', 'btn small');
      edit.appendChild(icon('pencil'));
      edit.appendChild(document.createTextNode(' 编辑'));
      edit.addEventListener('click', function () { openCardEdit(f.id); });
      body.appendChild(edit);
      const reset = el('button', 'btn small danger', '重置此卡片进度');
      reset.setAttribute('data-action', 'resetcard');
      reset.setAttribute('data-arg', f.id);
      body.appendChild(reset);
      item.appendChild(body);
    }
    return item;
  }

  // ================== 自测（可配置队列 + 独立测试会话 + 报告） ==================
  // 知识卡自测（默认）：配置（数量 / 章节 / 难度 / 掌握度）→ 抽卡 → 正面独立回忆 →
  //   翻面看全答案 → 四档自评。首答与回炉分别统计，遗忘卡按回炉最终结果结算；
  //   只有 Again 档以 source:'wrong'（from:'quiz'）加入 athena_active_queue_v1 重点队列。
  // 错题自测（currentModule==='wrong'）：正面重做 → 翻面看解析 / 巧解 → 四档自评
  //   （不会 / 思路错 / 算错 / 会做对）；不会 / 思路错回炉一次并 markCardDueNow 提前到期，
  //   勾选的关联知识卡进入临时补卡。两种来源共用抽卡与四档自评，题面来源不同。

  // ===== BEGIN TESTABLE quiz core helpers =====
  // 纯函数区（无 DOM / 无 DB 依赖）：tests/quiz.test.mjs 用标记块抽取到 vm 求值回归。
  const QUIZ_MAX_COUNT = 50;       // 数量上限（配置面板边界校验）
  const QUIZ_DEFAULT_COUNT = 10;
  const QUIZ_WEAK_ACC = 60;        // 自测档位阈值：quizVerdict 的「及格」线（90/75/60）
  // 「难度」维度＝知识卡难度标签（★1–★5，取卡片星标 META[id][0]，见 learn.mjs 的 metaOf）。
  // 与 FSRS 记忆难度 D（算法维护的 1–10）是两个口径：D 既不参与筛选，也不在卡面展示
  // （t20：题头的 D 参考行已删，卡面只以星标呈现难度）。
  const QUIZ_DIFF_MIN = 1;
  const QUIZ_DIFF_MAX = 5;
  const QUIZ_MASTERY_MIN = 0;      // 掌握度（%）值域
  const QUIZ_MASTERY_MAX = 100;
  const QUIZ_DEFAULT_DIFF = 3;     // 卡片没有星标标记（metaOf 缺省）时按 ★3 计，与 learn.mjs:182 同口径
  const QUIZ_UNCATED = '未关联';    // 错题没有关联知识点时的章节桶
  const QUIZ_MAX_RECORDS = 200;    // DB.log.quiz 保留条数上限

  function quizDefaultConfig() {
    return {
      count: QUIZ_DEFAULT_COUNT,
      cats: [],
      diff: [QUIZ_DIFF_MIN, QUIZ_DIFF_MAX],
      mastery: [QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX]
    };
  }

  function quizShuffle(arr, rnd) {
    const a = (Array.isArray(arr) ? arr : []).slice();
    const rand = (typeof rnd === 'function') ? rnd : Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1)) % (i + 1);
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function quizClampNum(v, lo, hi, dflt) {
    const n = (typeof v === 'number') ? v : parseFloat(v);
    if (!isFinite(n)) return dflt;
    if (n < lo) return lo;
    if (n > hi) return hi;
    return n;
  }

  // 难度标签（★1–★5）归一：与浏览页 starText / metaOf 完全同规则——
  // 非有限数回落缺省 ★QUIZ_DEFAULT_DIFF（未打星标的卡按 ★3），否则四舍五入再夹到 1–5。
  function quizStarNorm(v) {
    const n = (typeof v === 'number') ? v : parseFloat(v);
    if (!isFinite(n)) return QUIZ_DEFAULT_DIFF;
    return Math.max(QUIZ_DIFF_MIN, Math.min(QUIZ_DIFF_MAX, Math.round(n) || QUIZ_DEFAULT_DIFF));
  }

  // 区间净化：夹取到 [lo,hi]；下限大于上限时自动交换
  function quizSanitizeRange(pair, lo, hi, dflt) {
    const a = Array.isArray(pair) ? pair : [];
    const l = quizClampNum(a[0], lo, hi, dflt[0]);
    const h = quizClampNum(a[1], lo, hi, dflt[1]);
    return l <= h ? [l, h] : [h, l];
  }

  // 四维配置净化（配置面板的边界校验）：数量 1–50、难度 ★1–5（知识卡难度标签）、掌握度 0–100，
  // 越界夹取、非法值回落默认、未知章节丢弃、重复章节去重。
  function quizSanitizeConfig(raw, allCats) {
    const r = (raw && typeof raw === 'object') ? raw : {};
    const keys = Array.isArray(allCats) ? allCats : [];
    const seen = {};
    const cats = [];
    if (Array.isArray(r.cats)) {
      r.cats.forEach(function (k) {
        if (typeof k !== 'string' || !k) return;
        if (keys.length && keys.indexOf(k) === -1) return;
        if (seen[k]) return;
        seen[k] = true;
        cats.push(k);
      });
    }
    return {
      count: Math.round(quizClampNum(r.count, 1, QUIZ_MAX_COUNT, QUIZ_DEFAULT_COUNT)),
      cats: cats,
      diff: quizSanitizeRange(r.diff, QUIZ_DIFF_MIN, QUIZ_DIFF_MAX, [QUIZ_DIFF_MIN, QUIZ_DIFF_MAX]),
      mastery: quizSanitizeRange(r.mastery, QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX, [QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX])
    };
  }

  // 候选筛选：章节范围（空数组=全部）+ 难度标签范围（★1–★5）+ 掌握度范围，三段都命中才留在池子里
  function quizFilterEntries(entries, cfg) {
    const c = cfg || quizDefaultConfig();
    const cats = c.cats || [];
    const d = c.diff || [QUIZ_DIFF_MIN, QUIZ_DIFF_MAX];
    const m = c.mastery || [QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX];
    return (Array.isArray(entries) ? entries : []).filter(function (e) {
      if (!e || !e.id) return false;
      if (cats.length && cats.indexOf(e.cat) === -1) return false;
      // 难度维度取「卡片难度标签」星标（非 FSRS 记忆难度 D），与浏览页 starText / metaOf 同口径
      const diff = quizStarNorm(e.diff);
      const mast = (typeof e.mastery === 'number' && isFinite(e.mastery)) ? e.mastery : 0;
      if (!(diff >= d[0] && diff <= d[1])) return false;
      return mast >= m[0] && mast <= m[1];
    });
  }

  // 自测档位阈值：quizVerdict 的「及格」线（90/75/60），两种自测共用。
  function quizVerdict(pct) {
    if (typeof pct !== 'number' || !isFinite(pct)) return '—';
    if (pct >= 90) return '优秀';
    if (pct >= 75) return '良好';
    if (pct >= QUIZ_WEAK_ACC) return '及格';
    return '待加强';
  }

  // 错题自测报告：完全做对率（会做对）/ 四档分布 / 章节表现 / 用时 / 回炉清单。
  // 回炉 = 不会 / 思路错；重试作答（retry）不计入原题分母，单独记 retryCount。
  function quizBuildWrongCardReport(rec) {
    const r = rec || {};
    const all = (Array.isArray(r.answers) ? r.answers : []).filter(function (a) { return a && a.id; });
    const answers = all.filter(function (a) { return !a.retry; });
    const retries = all.filter(function (a) { return !!a.retry; });
    const total = answers.length;
    const counts = { noIdea: 0, wrongIdea: 0, calc: 0, done: 0 };
    const keys = ['noIdea', 'wrongIdea', 'calc', 'done'];
    answers.forEach(function (a) {
      const rr = Number(a.r);
      if (rr >= 0 && rr <= 3) counts[keys[rr]]++;
    });
    const correct = counts.done;
    const pct = total ? Math.round(correct / total * 100) : 0;
    const ms = (typeof r.ms === 'number' && isFinite(r.ms) && r.ms > 0) ? Math.round(r.ms) : 0;
    const order = [];
    const bucket = {};
    answers.forEach(function (a) {
      const k = a.cat || QUIZ_UNCATED;
      if (!bucket[k]) { bucket[k] = { cat: k, n: 0, ok: 0 }; order.push(k); }
      bucket[k].n++;
      if (Number(a.r) === 3) bucket[k].ok++;
    });
    const byCat = order.map(function (k) {
      const b = bucket[k];
      return { cat: b.cat, n: b.n, ok: b.ok, pct: b.n ? Math.round(b.ok / b.n * 100) : 0 };
    });
    return {
      mode: 'wrong',
      total: total,
      correct: correct,
      pct: pct,
      ms: ms,
      msAvg: total ? Math.round(ms / total) : 0,
      byCat: byCat,
      counts: counts,
      retryCount: retries.length,
      verdict: total ? quizVerdict(pct) : '—',
      weakIds: quizWrongRequeueIds(all),
      answers: all
    };
  }

  // 统计页聚合（纯）：自测次数 / 张数 / 自评正确率 / 用时 / 入队张数
  function quizLogStats(records, fromTs) {
    const list = (Array.isArray(records) ? records : []).filter(function (r) {
      return r && typeof r.t === 'number' && isFinite(r.t) && (!fromTs || r.t >= fromTs);
    }).sort(function (a, b) { return a.t - b.t; });
    let totalQ = 0, correctQ = 0, ms = 0, weak = 0, queued = 0;
    const byMode = {
      cards: { n: 0, total: 0, correct: 0, ms: 0 },
      wrong: { n: 0, total: 0, correct: 0, ms: 0 }
    };
    list.forEach(function (r) {
      const t = (typeof r.total === 'number') ? r.total : 0;
      const c = (typeof r.correct === 'number') ? r.correct : 0;
      const m = (typeof r.ms === 'number' && isFinite(r.ms)) ? r.ms : 0;
      totalQ += t; correctQ += c; ms += m;
      weak += (Array.isArray(r.weak) ? r.weak.length : 0);
      queued += (Array.isArray(r.queued) ? r.queued.length : 0);
      const k = r.mode === 'wrong' ? 'wrong' : 'cards';
      byMode[k].n++; byMode[k].total += t; byMode[k].correct += c; byMode[k].ms += m;
    });
    return {
      n: list.length,
      totalQ: totalQ,
      correctQ: correctQ,
      ms: ms,
      weak: weak,
      queued: queued,
      acc: totalQ ? Math.round(correctQ / totalQ * 100) : null,
      msAvg: totalQ ? Math.round(ms / totalQ) : 0,
      byMode: byMode,
      last: list.length ? list[list.length - 1] : null,
      list: list
    };
  }
  // 知识卡候选（纯）：只保留筛选 / 报告需要的元数据；题面与答案在渲染时经 buildQuestion() 取，
  // 保证卡片自测与学习页共用同一条提问路径（PRINCIPLES §5 单一路径）。
  function quizCardCandidates(data, masteryOf, starOf) {
    return (Array.isArray(data) ? data : []).map(function (f) {
      return {
        id: f.id,
        cat: f.cat,
        diff: quizStarNorm((typeof starOf === 'function') ? starOf(f.id) : NaN),
        mastery: (typeof masteryOf === 'function') ? (masteryOf(f.id) || 0) : 0
      };
    });
  }

  // 错题候选（纯）：wrongs 为错题表，data 为知识点数组（把关联知识点映射到章节）；
  // masteryOf(wid)→掌握度%、starOf(kid)→知识卡难度标签 ★1–★5。
  // 难度维度用「关联知识点」的卡片星标（错题记录自身没有星标）；无 linked / 关联不到卡片
  // 时回落缺省 ★3。卡片自测只取元数据，题面 / 解析在渲染时从 DB.wrongs 取。
  function quizWrongCardCandidates(wrongs, data, masteryOf, starOf, knowledgeIds) {
    const list = Array.isArray(data) ? data : [];
    return Object.keys(wrongs || {}).map(function (wid) {
      const w = wrongs[wid] || {};
      let cat = QUIZ_UNCATED;
      let star = NaN;
      const linked = typeof knowledgeIds === 'function' ? knowledgeIds(w) : (w.linked || []);
      if (linked.length) {
        const f = list.find(function (x) { return x.id === linked[0]; });
        if (f) cat = f.cat;
        if (f && typeof starOf === 'function') star = starOf(f.id);
      }
      return {
        id: wid,
        cat: cat,
        diff: quizStarNorm(star),
        mastery: (typeof masteryOf === 'function') ? (masteryOf(wid) || 0) : 0
      };
    });
  }
  // 错题回炉 → 提前到期（纯）：ids 为不会 / 思路错清单；retriever(id)→错题对象；
  // dueNow(card) 为既有「提前复习」接口（= sched.mjs 的 markCardDueNow，只提前到期时间，
  // 不动记忆历史）。接口返回 true → 计入 queued（已提前到现在）；false（新卡/已到期，接口
  // 一个字段都不写）或卡片不存在 → 计入 skipped（无需提前）。不新增任何排期算法。
  function quizEnqueue(ids, retriever, dueNow) {
    const queued = [], skipped = [];
    (Array.isArray(ids) ? ids : []).forEach(function (id) {
      const c = (typeof retriever === 'function') ? retriever(id) : null;
      if (!c) { skipped.push(id); return; }
      if (typeof dueNow === 'function' && dueNow(c)) queued.push(id);
      else skipped.push(id);
    });
    return { queued: queued, skipped: skipped };
  }

  // 「配置 → 卡片自测队列」纯函数：只抽卡，不生成题面 / 选项——题面与答案由
  // buildQuestion() 在渲染时给，自测与学习页共用同一条提问路径。
  function quizBuildCardQueue(entries, cfg, rnd) {
    const rand = (typeof rnd === 'function') ? rnd : Math.random;
    const c = quizSanitizeConfig(cfg, []);
    const list = Array.isArray(entries) ? entries : [];
    const pool = quizFilterEntries(list, c);
    const want = Math.min(c.count, pool.length);
    const qs = quizShuffle(pool, rand).slice(0, want).map(function (e) {
      return {
        id: e.id,
        cat: e.cat,
        diff: quizStarNorm(e.diff),
        mastery: (typeof e.mastery === 'number' && isFinite(e.mastery)) ? e.mastery : 0
      };
    });
    return { qs: qs, poolSize: pool.length, totalSize: list.length };
  }

  // 卡片自测的弱项＝Again 档；只有它进学习页重点队列（Hard/Good/Easy 只记报告）。
  function quizAgainIds(answers) {
    const out = [];
    (Array.isArray(answers) ? answers : []).forEach(function (a) {
      if (!a || !a.id) return;
      if (a.r === 0 && out.indexOf(a.id) === -1) out.push(a.id);
    });
    return out;
  }

  // 错题自测的回炉清单＝不会 / 思路错（r<=1）；两档都回炉并提前到期。
  function quizWrongRequeueIds(answers) {
    const out = [];
    (Array.isArray(answers) ? answers : []).forEach(function (a) {
      if (!a || !a.id) return;
      const rr = Number(a.r);
      if (rr >= 0 && rr <= 1 && out.indexOf(a.id) === -1) out.push(a.id);
    });
    return out;
  }

  // 卡片自测报告：自评回忆率（良好 + 简单）/ 章节表现 / 用时 / 四档分布 / Again 清单。
  // 与错题自测的 quizBuildWrongCardReport 分开：这里没有「正确率」概念，只有学习者自己的四档判断。
  function quizBuildCardReport(rec) {
    const r = rec || {};
    const all = (Array.isArray(r.answers) ? r.answers : []).filter(function (a) { return a && a.id; });
    const answers = all.filter(function (a) { return !a.retry; });
    const retries = all.filter(function (a) { return !!a.retry; });
    const lastRetry = {};
    retries.forEach(function (a) { lastRetry[a.id] = a; });
    const total = answers.length;
    const keys = ['again', 'hard', 'good', 'easy'];
    const counts = { again: 0, hard: 0, good: 0, easy: 0 };
    answers.forEach(function (a) {
      const rr = Number(a.r);
      if (rr >= 0 && rr <= 3) counts[keys[rr]]++;
    });
    const correct = counts.good + counts.easy;
    const pct = total ? Math.round(correct / total * 100) : 0;
    const ms = (typeof r.ms === 'number' && isFinite(r.ms) && r.ms > 0) ? Math.round(r.ms) : 0;
    const order = [];
    const bucket = {};
    answers.forEach(function (a) {
      const k = a.cat || QUIZ_UNCATED;
      if (!bucket[k]) { bucket[k] = { cat: k, n: 0, ok: 0 }; order.push(k); }
      bucket[k].n++;
      if (Number(a.r) >= 2) bucket[k].ok++;
    });
    const byCat = order.map(function (k) {
      const b = bucket[k];
      return { cat: b.cat, n: b.n, ok: b.ok, pct: b.n ? Math.round(b.ok / b.n * 100) : 0 };
    });
    return {
      mode: 'cards',
      total: total,
      plannedCount: Math.max(total, Number(r.plannedCount) || total),
      unanswered: Math.max(0, (Number(r.plannedCount) || total) - total),
      retryCount: retries.length,
      retryCards: Object.keys(lastRetry).length,
      retryRecovered: Object.keys(lastRetry).filter(function (id) { return Number(lastRetry[id].r) >= 2; }).length,
      correct: correct,
      pct: pct,
      ms: ms,
      msAvg: total ? Math.round(ms / total) : 0,
      byCat: byCat,
      counts: counts,
      verdict: total ? quizVerdict(pct) : '—',
      weakIds: quizAgainIds(answers),
      answers: answers
    };
  }

  // Again → 重点队列（纯）：add(id) 返回 true=新加入 / 'already'=已在队列 / false=无效。
  // 纯函数只做三态归类，实际写 localStorage 由适配层（finishQuiz）负责。
  function quizEnqueueActive(ids, add) {
    const queued = [], already = [], skipped = [];
    (Array.isArray(ids) ? ids : []).forEach(function (id) {
      if (!id) return;
      const r = (typeof add === 'function') ? add(id) : false;
      if (r === 'already') already.push(id);
      else if (r) queued.push(id);
      else skipped.push(id);
    });
    return { queued: queued, already: already, skipped: skipped };
  }
  // ===== END TESTABLE quiz core helpers =====

  // —— 自测会话/配置状态 ——
  // 配置按来源分别持久化到 DB.settings.quizCfg（新存储键，见交付说明）；会话对象沿用 learn.mjs 的 quiz。
  let quizCfg = null;

  // 来源模式：错题模块进入时用 wrong，其余（一级导航「自测」）用知识卡
  function quizMode() { return currentModule === 'wrong' ? 'wrong' : 'cards'; }

  function quizCatLabel(k) { return (CATS && CATS[k]) || k; }

  function quizCfgStore() {
    if (!DB.settings || typeof DB.settings !== 'object') DB.settings = {};
    if (!DB.settings.quizCfg || typeof DB.settings.quizCfg !== 'object') DB.settings.quizCfg = {};
    return DB.settings.quizCfg;
  }

  // 知识卡候选（适配层）：只取筛选元数据；题面/答案在渲染时由 buildQuestion() 生成，
  // 不再把 back 预先塞进候选对象（自测的题面就是卡片正面）。
  // 难度维度＝卡片自身的难度标签星标 metaOf(id)[0]（缺省 ★3），与浏览页 star-badge / 星标筛选同源
  function quizCardEntries() {
    return quizCardCandidates(
      DATA,
      function (id) { return mastery(id).pct; },
      function (id) {
        if (typeof importanceStarOf === 'function') {
          const k = importanceStarOf(id, currentSubjectId);
          if (k) return k;
        }
        return metaOf(id)[0];
      }
    );
  }

  // 错题候选（适配层）：只取筛选元数据；题面/解析在渲染时从 DB.wrongs 取。
  // 难度维度＝关联知识点的卡片星标（无关联时由 quizWrongCardCandidates 回落 ★3）
  function quizWrongEntries() {
    return quizWrongCardCandidates(
      DB.wrongs,
      DATA,
      function (wid) { return wrongMastery(wid).pct; },
      function (kid) {
        if (typeof importanceStarOf === 'function') {
          const k = importanceStarOf(kid, currentSubjectId);
          if (k) return k;
        }
        return metaOf(kid)[0];
      },
      wrongKnowledgeIds
    );
  }

  function quizEntries(mode) {
    return ((mode || quizMode()) === 'wrong') ? quizWrongEntries() : quizCardEntries();
  }

  // 章节范围可选项＝当前来源实际出现过的分类（错题可含「未关联」桶）
  function quizCatOptions(mode) {
    const seen = {};
    quizEntries(mode).forEach(function (e) { if (e.cat) seen[e.cat] = true; });
    const keys = [];
    catOrder().forEach(function (k) { if (seen[k]) { keys.push(k); delete seen[k]; } });
    Object.keys(seen).forEach(function (k) { keys.push(k); });
    return keys;
  }

  function quizGetCfg(mode) {
    const m = mode || quizMode();
    if (!quizCfg) quizCfg = quizCfgStore();
    return quizSanitizeConfig(quizCfg[m], quizCatOptions(m));
  }

  function quizSetCfg(mode, next) {
    const m = mode || quizMode();
    const clean = quizSanitizeConfig(next, quizCatOptions(m));
    quizCfgStore()[m] = clean;
    if (typeof saveDB === 'function') saveDB();
    return clean;
  }

  // 自测过程只落本地，按科目与来源隔离；评分历史仍由学习库保存。
  function quizSessionKey(mode) {
    return 'athena_quiz_session_v1:' + currentSubjectId + ':' + (mode || quizMode());
  }

  function saveQuizSession() {
    if (!quiz) return;
    if (typeof flushSave === 'function') flushSave();
    try {
      localStorage.setItem(quizSessionKey(quiz.mode), JSON.stringify({ v: 1, savedAt: Date.now(), session: quiz }));
    } catch (e) { if (typeof warnStorageFailure === 'function') warnStorageFailure(); }
  }

  function clearQuizSession() {
    try { localStorage.removeItem(quizSessionKey(quiz ? quiz.mode : quizMode())); } catch (e) {}
    quiz = null;
  }

  function restoreQuizSession() {
    const key = quizSessionKey();
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      if (!raw) return false;
      const s = raw.session;
      const mode = quizMode();
      const validId = function (id) {
        return typeof id === 'string' && (mode === 'wrong'
          ? !!(DB.wrongs || {})[id] : (DATA || []).some(function (f) { return f.id === id; }));
      };
      if (raw.v !== 1 || !s || s.mode !== mode || !Array.isArray(s.qs) || !s.qs.length || s.qs.length > QUIZ_MAX_COUNT * 3
          || !s.qs.every(function (q) { return q && validId(q.id); })
          || !Array.isArray(s.answers) || s.answers.length > s.qs.length
          || !s.answers.every(function (a) { return a && validId(a.id) && Number.isInteger(a.r) && a.r >= 0 && a.r <= 3; })
          || !Number.isInteger(s.idx) || s.idx < 0 || s.idx > s.qs.length
          || !Number.isFinite(s.startedAt) || !Number.isFinite(raw.savedAt)
          || (s.report && (!Array.isArray(s.report.byCat) || !Array.isArray(s.report.weakIds)))) throw new Error('bad quiz session');
      const pending = s.pendingSettle || {};
      if (typeof pending !== 'object' || Array.isArray(pending) || !Object.keys(pending).every(validId)) throw new Error('bad pending quiz');
      quiz = s;
      quiz.pendingSettle = pending;
      quiz.settled = s.settled || {};
      // 离线时间不算作答用时；已显示的答案与已选评分原样恢复。
      quiz.startedAt += Math.max(0, Date.now() - raw.savedAt);
      quiz.qAt = Date.now();
      quiz.qTimerIdx = quiz.idx;
      return true;
    } catch (e) {
      try { localStorage.removeItem(key); } catch (ignored) {}
      return false;
    }
  }

  function endQuiz() {
    if (!quiz) return;
    if (quiz.mode === 'wrong') commitWrongPicks(quiz.qs[quiz.idx]);
    finishQuiz();
    quiz.idx = quiz.qs.length;
    saveQuizSession();
    renderApp();
  }

  function quizEndButton(top) {
    const end = el('button', 'btn small', '结束并查看报告');
    end.addEventListener('click', endQuiz);
    top.appendChild(end);
  }

  function quizItemLabel(mode, id) {
    if (mode === 'wrong') {
      const w = (DB.wrongs || {})[id];
      return w ? w.q : id;
    }
    const f = (DATA || []).find(function (x) { return x.id === id; });
    return f ? f.title : id;
  }

  // —— 配置面板控件 ——
  function quizNumRow(label, lo, hi, step, value, onSet) {
    const row = el('div', 'quiz-cfg-row');
    row.appendChild(el('span', 'quiz-cfg-label', label));
    const inp = el('input', 'quiz-cfg-num');
    inp.type = 'number';
    inp.min = String(lo);
    inp.max = String(hi);
    inp.step = String(step);
    inp.value = String(value);
    inp.addEventListener('change', function () {
      const raw = parseFloat(inp.value);
      const clean = quizClampNum(raw, lo, hi, value);
      if (isFinite(raw) && Math.abs(raw - clean) > 1e-9) toast(label + ' 允许 ' + lo + '–' + hi + '，已调整为 ' + clean);
      onSet(clean);
    });
    row.appendChild(inp);
    return row;
  }

  function quizRangeRow(mode, label, hint, lo, hi, step, key, cfg) {
    const row = el('div', 'quiz-cfg-row');
    row.appendChild(el('span', 'quiz-cfg-label', label));
    const box = el('div', 'quiz-cfg-inputs');
    const commit = function (idx, raw) {
      const clean = quizClampNum(raw, lo, hi, cfg[key][idx]);
      const pair = (idx === 0) ? [clean, cfg[key][1]] : [cfg[key][0], clean];
      if (isFinite(raw) && Math.abs(raw - clean) > 1e-9) toast(label + ' 允许 ' + lo + '–' + hi + '，已调整为 ' + clean);
      if (pair[0] > pair[1]) toast(label + ' 下限大于上限，已自动交换');
      const patch = {};
      patch[key] = pair;
      quizSetCfg(mode, Object.assign({}, cfg, patch));
      renderApp();
    };
    for (let idx = 0; idx < 2; idx++) {
      const inp = el('input', 'quiz-cfg-num');
      inp.type = 'number';
      inp.min = String(lo);
      inp.max = String(hi);
      inp.step = String(step);
      inp.value = String(cfg[key][idx]);
      (function (i, node) {
        node.addEventListener('change', function () { commit(i, parseFloat(node.value)); });
      })(idx, inp);
      box.appendChild(inp);
      if (idx === 0) box.appendChild(el('span', 'quiz-cfg-sep muted', '–'));
    }
    row.appendChild(box);
    if (hint) row.appendChild(el('span', 'quiz-cfg-hint muted', hint));
    return row;
  }

  function quizCatRow(mode, cfg) {
    const row = el('div', 'quiz-cfg-row');
    row.appendChild(el('span', 'quiz-cfg-label', '章节范围'));
    const chips = el('div', 'chips quiz-cfg-chips');
    const all = el('button', 'chip' + (cfg.cats.length ? '' : ' active'), '全部');
    all.addEventListener('click', function () {
      quizSetCfg(mode, Object.assign({}, cfg, { cats: [] }));
      renderApp();
    });
    chips.appendChild(all);
    quizCatOptions(mode).forEach(function (k) {
      const on = cfg.cats.indexOf(k) !== -1;
      const b = el('button', 'chip' + (on ? ' active' : ''), quizCatLabel(k));
      b.addEventListener('click', function () {
        const cats = on ? cfg.cats.filter(function (x) { return x !== k; }) : cfg.cats.concat([k]);
        quizSetCfg(mode, Object.assign({}, cfg, { cats: cats }));
        renderApp();
      });
      chips.appendChild(b);
    });
    row.appendChild(chips);
    return row;
  }

  // ---------------- 自测视图：配置 → 出题 → 报告 ----------------
  function renderQuiz() {
    if (currentModule === 'wrong' && wrongEnsureBank()) {
      document.getElementById('app').appendChild(el('p', 'muted', '正在加载题库中的错题内容…'));
      return;
    }
    if (quiz && quiz.mode !== quizMode()) quiz = null;
    if (!quiz) restoreQuizSession();
    if (!quiz) { renderQuizConfig(); return; }
    if (quiz.report) { renderQuizResult(); return; }
    if (quiz.idx >= quiz.qs.length || (quiz.mode !== 'wrong' && quiz.qs.every(function (q) { return q.done; }))) {
      finishQuiz(); renderQuizResult(); return;
    }
    if (quiz.mode === 'wrong') renderQuizWrongCardQuestion(quiz.qs[quiz.idx]);
    else renderQuizCardQuestion(quiz.qs[quiz.idx]);
  }

  function renderQuizConfig() {
    const app = document.getElementById('app');
    const mode = quizMode();
    const entries = quizEntries(mode);
    const cfg = quizGetCfg(mode);
    const wrap = el('div', 'quiz-wrap');

    const top = el('div', 'learn-top');
    top.appendChild(el('span', 'muted', mode === 'wrong' ? '错题自测' : '知识卡自测'));
    if (mode === 'wrong') {
      const back = el('button', 'btn small', '← 返回错题本');
      back.addEventListener('click', function () { currentView = 'wrong'; renderApp(); });
      top.appendChild(back);
    }
    wrap.appendChild(top);

    const box = el('div', 'quiz-config');
    box.appendChild(el('p', 'muted', mode === 'wrong'
      ? '按范围抽题：正面重做、翻面看解析，按不会 / 思路错 / 算错 / 会做对自评。不会 / 思路错会回炉并提前到期；可选关联知识点卡临时补习（不改记忆历史）。'
      : '按范围抽卡：正面独立回忆，翻面后按四档自评。首次选「再来一次」会记录遗忘并回炉，最多回炉两次；回炉结束按最终结果结算。首答表现与回炉结果分别统计，刷新后可继续本次自测。'));

    box.appendChild(quizNumRow('数量', 1, QUIZ_MAX_COUNT, 1, cfg.count, function (v) {
      quizSetCfg(mode, Object.assign({}, cfg, { count: v }));
      renderApp();
    }));
    box.appendChild(quizCatRow(mode, cfg));
    // 难度维度＝知识卡的难度标签（★1–★5，取卡片星标 META[id][0]，与浏览页星标同源）；
    // 不再是 FSRS 记忆难度 D（算法维护的 1–10，不参与筛选，也不在卡面展示）。
    const diffHint = '知识卡难度标签（★1–★5，取自卡片星标）'
      + (mode === 'wrong'
        ? '；错题按关联知识点的星标计，未关联的按缺省 ★' + QUIZ_DEFAULT_DIFF + ' 计'
        : '；没有星标标记的卡按缺省 ★' + QUIZ_DEFAULT_DIFF + ' 计');
    box.appendChild(quizRangeRow(mode, '难度范围（★）', diffHint, QUIZ_DIFF_MIN, QUIZ_DIFF_MAX, 1, 'diff', cfg));
    box.appendChild(quizRangeRow(mode, '掌握度范围', '掌握度 %（0–100）；口径与「浏览」/「错题统计」一致', QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX, 1, 'mastery', cfg));
    wrap.appendChild(box);

    const pool = quizFilterEntries(entries, cfg);
    const take = Math.min(cfg.count, pool.length);
    const unit = mode === 'wrong' ? '道' : '张';
    const info = el('div', 'quiz-cfg-info');
    info.appendChild(el('span', 'quiz-pool-count', '命中 ' + pool.length + ' / 共 ' + entries.length + ' ' + unit));
    info.appendChild(el('span', 'muted', take
      ? '本次将抽 ' + take + ' ' + unit + (pool.length < cfg.count ? '（候选不足，按实际数量出题）' : '')
      : '当前范围没有可用卡片，请放宽章节 / 难度 / 掌握度范围'));
    wrap.appendChild(info);

    const acts = el('div', 'quiz-actions');
    const start = el('button', 'btn primary', take ? '开始自测（' + take + ' ' + unit + '）' : '开始自测');
    start.setAttribute('data-action', 'qstart');
    if (!take) start.disabled = true;
    acts.appendChild(start);
    const reset = el('button', 'btn small', '恢复默认范围');
    reset.addEventListener('click', function () {
      quizSetCfg(mode, quizDefaultConfig());
      renderApp();
    });
    acts.appendChild(reset);
    wrap.appendChild(acts);

    app.appendChild(wrap);
  }

  // 卡片自测：正面独立回忆 → 翻面看全 → 四档自评。题面/答案经 buildQuestion()，与学习页同一路径。
  function renderQuizCardQuestion(q) {
    const app = document.getElementById('app');
    const f = (DATA || []).find(function (x) { return x.id === q.id; });
    if (!f) { quiz.idx++; renderApp(); return; }
    if (quiz.qTimerIdx !== quiz.idx) { quiz.qTimerIdx = quiz.idx; quiz.qAt = Date.now(); }
    const task = buildQuestion(f, 'recall', {});
    const wrap = el('div', 'quiz-wrap');

    const top = el('div', 'learn-top');
    top.appendChild(el('span', 'muted', '第 ' + (quiz.idx + 1) + ' / ' + quiz.qs.length + ' 张'));
    top.appendChild(el('span', 'badge', q.requeued ? '回炉 · 完成后结算' : '首答 · 独立回忆'));
    top.appendChild(el('span', 'muted', '难度 ' + starText(quizStarNorm(q.diff)) + ' · 掌握 ' + Math.round(q.mastery || 0) + '%'));
    quizEndButton(top);
    wrap.appendChild(top);

    const cardEl = el('div', 'card');
    const frontBox = el('div', 'front');
    if (!q.revealed) frontBox.setAttribute('data-action', 'qreveal');
    renderTex(frontBox, task.prompt);
    cardEl.appendChild(frontBox);
    if (q.revealed) {
      const backBox = el('div', 'back');
      backBox.appendChild(structModulesView(task, ''));
      cardEl.appendChild(backBox);
    }
    wrap.appendChild(cardEl);

    if (!q.revealed) {
      const controls = el('div', 'controls');
      const reveal = el('button', 'btn primary', '显示答案');
      reveal.setAttribute('data-action', 'qreveal');
      controls.appendChild(reveal);
      wrap.appendChild(controls);
      wrap.appendChild(el('p', 'muted', '先独立回忆，再翻面自评。首次遗忘会记录并回炉；结束本次自测时，未完成的回炉按遗忘结算，未作答卡不评分。'));
    } else if (!q.done) {
      // 复用学习页的吸附底栏（.rating）：长答案翻面后四档仍在视口内，不需要滚到底。
      wrap.classList.add('rating-open');
      const rating = el('div', 'rating quiz-card-rating');
      [
        ['再来一次', '完全没想起'],
        ['困难', '想起一部分'],
        ['良好', '能独立想起'],
        ['简单', '很轻松']
      ].forEach(function (it, r) {
        const b = el('button', 'btn rate r' + r);
        b.setAttribute('data-action', 'qrate');
        b.setAttribute('data-arg', String(r));
        b.appendChild(el('span', null, it[0]));
        b.appendChild(el('small', 'rate-prev', it[1]));
        rating.appendChild(b);
      });
      wrap.appendChild(rating);
      wrap.appendChild(el('p', 'muted', q.requeued
        ? '回炉按本次结果结算；完成后今天不再重复复习。'
        : '首答「再来一次」记录遗忘并回炉；其余三档只记本次报告。'));
    } else {
      const done = el('div', 'quiz-card-done');
      const labels = ['再来一次', '困难', '良好', '简单'];
      done.appendChild(el('p', null, '本次自评：' + labels[q.r] + (q.r === 0 && q.againCount <= 2 ? '——已记录，本卷稍后回炉' : '')));
      const next = el('button', 'btn primary', quiz.idx + 1 >= quiz.qs.length ? '查看报告' : '下一张');
      next.setAttribute('data-action', 'qnext');
      done.appendChild(next);
      wrap.appendChild(done);
    }

    app.appendChild(wrap);
  }

  function revealQuizCard() {
    if (!quiz) return;
    const q = quiz.qs[quiz.idx];
    if (!q || q.revealed || q.done) return;
    q.revealed = true;
    saveQuizSession();
    renderApp();
  }

  // 回炉结算：把这一题按「回炉后的最终结果」落账——算 FSRS 的下一档、写日志，
  // 再把到期推过今天末。否则 Again 的 learning 间隔只有几分钟，它会在今天的复习队列里
  // 再冒一次，等于同一张卡今天被复习两遍（用户明确要求不要这次二次复习）。
  function settleQuizCard(id, r, alreadyLogged) {
    const c = card(id);
    if (!c || !quiz) return;
    if (!quiz.settled) quiz.settled = {};
    if (quiz.settled[id]) return;
    const pending = (quiz.pendingSettle || {})[id];
    // 学习库先落盘、会话快照后落盘。恢复旧快照时，已更新过的卡不重复结算。
    if (pending && typeof pending.lastR === 'number' && (c.lastR || 0) !== pending.lastR) {
      quiz.settled[id] = true;
      delete quiz.pendingSettle[id];
      saveQuizSession();
      return;
    }
    const before = c.state;
    if (typeof applyRating === 'function') applyRating(id, r);
    // 与学习页评分一致：合并选边和下次遗忘曲线都依赖真实的最近评分时刻。
    c.lastR = Date.now();
    c.ivlR = c.ivl || 0;
    if (!alreadyLogged && typeof pushRevlog === 'function') pushRevlog(id, r, before, c.ivl, 'q');
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const nextDay = end.getTime() + 60 * 1000;
    if (c.due <= end.getTime() && typeof settleCardDue === 'function') settleCardDue(c, nextDay);
    if (quiz && quiz.pendingSettle) delete quiz.pendingSettle[id];
    quiz.settled[id] = true;
    if (typeof saveDB === 'function') saveDB();
    saveQuizSession();
  }

  function doQuizRate(r) {
    if (!quiz || quiz.mode === 'wrong') return;
    const q = quiz.qs[quiz.idx];
    if (!q || !q.revealed || q.done) return;
    const rr = Math.max(0, Math.min(3, Number(r) | 0));
    q.done = true;
    q.r = rr;
    q.ms = Math.max(0, Date.now() - (quiz.qAt || Date.now()));
    quiz.answers.push({
      id: q.id,
      cat: q.cat,
      r: rr,
      ms: q.ms,
      mastery: q.mastery,
      retry: !!q.requeued
    });
    // 首答遗忘先记录，回炉完成再结算；连续三次遗忘不再追加回炉。
    if (rr === 0) {
      const c0 = card(q.id);
      if (!quiz.pendingSettle) quiz.pendingSettle = {};
      if (c0 && !quiz.pendingSettle[q.id]) quiz.pendingSettle[q.id] = { lastR: c0.lastR || 0 };
      q.againCount = (q.againCount || 0) + 1;
      if (q.againCount <= 2) {
        if (c0 && typeof pushRevlog === 'function') pushRevlog(q.id, 0, c0.state, c0.ivl, 'q');
        if (typeof saveDB === 'function') saveDB();
        // 回炉上限 2 次：避免一直选「再来一次」把卷子拖成无限循环
        quiz.qs.push({
          id: q.id, cat: q.cat, mastery: q.mastery, diff: q.diff,
          revealed: false, done: false, r: null, againCount: q.againCount, requeued: true
        });
      } else {
        // 连着三次都没想起来：按遗忘结算，不再回炉
        settleQuizCard(q.id, 0);
      }
    } else if (q.requeued) {
      // 回炉后评到了其他档：按这一档结算今日这一次复习，之后不再进今天的复习队列
      settleQuizCard(q.id, rr);
    }
    if (quiz.idx + 1 >= quiz.qs.length) finishQuiz();
    saveQuizSession();
    renderApp();
  }

  function renderQuizWrongCardQuestion(q) {
    const app = document.getElementById('app');
    const w = (DB.wrongs || {})[q.id];
    if (!w) { quiz.idx++; renderApp(); return; }
    if (quiz.qTimerIdx !== quiz.idx) { quiz.qTimerIdx = quiz.idx; quiz.qAt = Date.now(); }
    const wrap = el('div', 'quiz-wrap');

    const top = el('div', 'learn-top');
    top.appendChild(el('span', 'muted', '第 ' + (quiz.idx + 1) + ' / ' + quiz.qs.length + ' 题'));
    top.appendChild(el('span', 'badge', '错题自测 · 遗忘题提前到期'));
    top.appendChild(el('span', 'muted', '难度 ' + starText(quizStarNorm(q.diff)) + ' · 掌握 ' + Math.round(q.mastery || 0) + '%'));
    quizEndButton(top);
    wrap.appendChild(top);

    const cardEl = el('div', 'card');
    const frontBox = el('div', 'front');
    if (!q.revealed) frontBox.setAttribute('data-action', 'qreveal');
    const live = wrongLiveView(w);
    wrongRenderQuestion(frontBox, live, !!q.revealed);
    cardEl.appendChild(frontBox);
    if (q.revealed) {
      const backBox = el('div', 'back');
      backBox.appendChild(el('div', 'mini-label', '解析'));
      const a = el('div', 'answer-body');
      renderTex(a, live.a || '（无解析）');
      backBox.appendChild(a);
      if (w.a2) {
        backBox.appendChild(el('div', 'mini-label', '巧解'));
        const a2 = el('div', 'answer-body');
        renderTex(a2, w.a2);
        backBox.appendChild(a2);
      }
      cardEl.appendChild(backBox);
    }
    wrap.appendChild(cardEl);

    if (!q.revealed) {
      const controls = el('div', 'controls');
      const reveal = el('button', 'btn primary', '显示解析');
      reveal.setAttribute('data-action', 'qreveal');
      controls.appendChild(reveal);
      wrap.appendChild(controls);
      wrap.appendChild(el('p', 'muted', '先独立重做，再看解析；按不会 / 思路错 / 算错 / 会做对自评。不会 / 思路错会回炉并提前到期。'));
    } else if (!q.done) {
      wrap.classList.add('rating-open');
      const rating = el('div', 'rating quiz-card-rating');
      [
        ['不会', '完全没思路'],
        ['思路错', '知道考什么但走错'],
        ['算错', '思路对，计算错'],
        ['会做对', '完整做对']
      ].forEach(function (it, r) {
        const b = el('button', 'btn rate r' + r);
        b.setAttribute('data-action', 'qwrate');
        b.setAttribute('data-arg', String(r));
        b.appendChild(el('span', null, it[0]));
        b.appendChild(el('small', 'rate-prev', it[1]));
        rating.appendChild(b);
      });
      wrap.appendChild(rating);
      wrap.appendChild(el('p', 'muted', '不会 / 思路错：本题回炉并提前到期；算错 / 会做对：不回炉。自评不写 FSRS、不写 revlog。'));
    } else {
      const done = el('div', 'quiz-card-done');
      const labels = ['不会', '思路错', '算错', '会做对'];
      done.appendChild(el('p', null, '本次自评：' + labels[q.r]));
      if (q.r <= 1) {
        done.appendChild(el('p', 'muted', q.retry
          ? '本题已回炉过一次，本轮不再重复；报告生成时提前到期。'
          : '本题会在本轮再出现一次，并在报告生成时提前到期。'));
        if (wrongKnowledgeIds(w).length) renderQuizWrongLinks(done, w, q);
      } else if (q.r === 2) {
        done.appendChild(el('p', 'muted', '算错不回炉：思路已经对了，下次限时把计算过程独立写完。'));
      } else {
        done.appendChild(el('p', 'muted', '会做对：本题不回炉。'));
      }
      const next = el('button', 'btn primary', quiz.idx + 1 >= quiz.qs.length ? '查看报告' : '下一题');
      next.setAttribute('data-action', 'qnext');
      done.appendChild(next);
      wrap.appendChild(done);
    }

    app.appendChild(wrap);
  }

  // 错题自测的可选补卡：只列本题的 linked 知识点，勾选后点「下一题」才安排临时补卡。
  function renderQuizWrongLinks(container, w, q) {
    const box = el('div', 'quiz-wrong-links');
    box.appendChild(el('div', 'mini-label', '关联知识点（可选临时补卡）'));
    const chips = el('div', 'chips');
    wrongKnowledgeIds(w).forEach(function (id) {
      const f = (DATA || []).find(function (x) { return x.id === id; });
      if (!f) return;
      const on = !!(q.picks && q.picks[id]);
      const b = texEl('button', 'chip' + (on ? ' active' : ''), f.title);
      b.type = 'button';
      if (repairReviewed(id, Date.now())) {
        b.disabled = true;
        b.appendChild(document.createTextNode(' · 今日已复习'));
      }
      b.setAttribute('data-action', 'qwpick');
      b.setAttribute('data-arg', id);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      chips.appendChild(b);
    });
    box.appendChild(chips);
    box.appendChild(el('p', 'muted', '不选也能继续；点「下一题」安排补卡，已复习的卡今天不重复安排。'));
    container.appendChild(box);
  }

  function doQuizWrongRate(r) {
    if (!quiz || quiz.mode !== 'wrong') return;
    const q = quiz.qs[quiz.idx];
    if (!q || !q.revealed || q.done) return;
    const rr = Math.max(0, Math.min(3, Number(r) | 0));
    q.done = true;
    q.r = rr;
    q.ms = Math.max(0, Date.now() - (quiz.qAt || Date.now()));
    quiz.answers.push({
      id: q.id,
      cat: q.cat,
      r: rr,
      ms: q.ms,
      retry: !!q.retry
    });
    // 不会 / 思路错：回炉一次（同题不再二次回炉）；算错 / 会做对不回炉。
    if (rr <= 1 && !q.retry && !quiz.retryIds[q.id]) {
      quiz.retryIds[q.id] = true;
      quiz.qs.push({ id: q.id, cat: q.cat, diff: q.diff, mastery: q.mastery, retry: true });
    }
    saveQuizSession();
    renderApp();
  }

  function doQuizWrongPick(id) {
    if (!quiz || quiz.mode !== 'wrong') return;
    const q = quiz.qs[quiz.idx];
    if (!q || !q.done || q.r > 1) return;
    if (!q.picks) q.picks = {};
    q.picks[id] = !q.picks[id];
    saveQuizSession();
    renderApp();
  }

  // 把卡片自测的弱项加入学习页重点队列；纯写本地队列，不动 FSRS / 到期时间。
  function quizActiveAdd(ids, from) {
    const sid = currentSubjectId;
    const all = (DATA || []).map(function (f) { return f.id; });
    let st = activeQueueRead();
    let order = 0;
    const enq = quizEnqueueActive(ids, function (id) {
      if (all.indexOf(id) < 0) return false;
      const cur = (queueSubject(st, sid).items || []).find(function (x) { return x.id === id; });
      if (cur && (cur.weight || 0) >= SOURCE_WEIGHT.wrong) return 'already';
      st = queueAdd(st, sid, {
        id: id,
        source: 'wrong',
        weight: SOURCE_WEIGHT.wrong,
        addedAt: Date.now() + (order++),
        from: from
      });
      return cur ? 'already' : true;
    });
    if (enq.queued.length || enq.already.length) {
      activeQueueSave(st);
      // 只刷新徽标；activeQueueSeen 保持旧值，交给 renderLearn 的 syncActiveQueueForUI 并入 deck。
      activeIdsForUI = queueIds(activeQueueRead(), sid, all);
    }
    return enq;
  }

  function commitWrongPicks(q) {
    if (!q || !q.picks) return;
    const ids = Object.keys(q.picks).filter(function (id) { return q.picks[id]; });
    if (!ids.length) return;
    const res = repairAdd(ids, q.id, q.r);
    res.queued.forEach(function (id) { if (quiz.linkedAdded.indexOf(id) < 0) quiz.linkedAdded.push(id); });
    res.already.forEach(function (id) { if (quiz.linkedAlready.indexOf(id) < 0) quiz.linkedAlready.push(id); });
    q.picks = {};
  }

  function quizNext() {
    if (!quiz) return;
    const q = quiz.qs[quiz.idx];
    if (!q || !q.done) return;
    if (quiz.mode === 'wrong') {
      commitWrongPicks(q);
      if (quiz.idx + 1 >= quiz.qs.length) finishQuiz();
    }
    quiz.idx++;
    saveQuizSession();
    renderApp();
  }

  // 收尾只执行一次：未完成回炉按遗忘结算，再生成首答报告、入队和保存。
  function finishQuiz() {
    if (!quiz || quiz.report) return;
    const ms = Math.max(0, Date.now() - (quiz.startedAt || Date.now()));
    if (quiz.mode === 'wrong') {
      const rep = quizBuildWrongCardReport({ mode: 'wrong', answers: quiz.answers, ms: ms });
      const enq = quizEnqueue(rep.weakIds, function (id) {
        return (DB.wrongs || {})[id];
      }, markCardDueNow);
      rep.dueCount = enq.queued.length;
      rep.dueSkipped = enq.skipped.length;
      rep.linked = (quiz.linkedAdded || []).slice();
      rep.linkedAlready = (quiz.linkedAlready || []).slice();
      rep.queued = rep.linked;
      rep.already = rep.linkedAlready;
      quiz.report = rep;
      quizSaveRecord(rep);
      if (typeof saveDB === 'function') saveDB();
      saveQuizSession();
      return;
    }
    // 收尾：还有「评了再来一次但没走完回炉」的卡（用户中途结束），按遗忘结算，别让它没排期
    if (quiz.pendingSettle) {
      Object.keys(quiz.pendingSettle).forEach(function (id) { settleQuizCard(id, 0, true); });
    }
    // 卡片自测：Again 卡结算后仍进重点队列（身份保留，明天到期时排最前）
    const rep = quizBuildCardReport({ mode: 'cards', answers: quiz.answers, ms: ms,
      plannedCount: quiz.qs.filter(function (q) { return !q.requeued; }).length });
    const enq = quizActiveAdd(rep.weakIds, 'quiz');
    rep.queued = enq.queued;
    rep.already = enq.already;
    quiz.report = rep;
    quizSaveRecord(rep);
    if (typeof saveDB === 'function') saveDB();
    saveQuizSession();
  }

  // 落盘：DB.log.quiz（自测记录，新存储键）+ DB.log.counts[今日].q（每日自测题数）
  function quizSaveRecord(rep) {
    if (!DB.log || typeof DB.log !== 'object') DB.log = {};
    if (!Array.isArray(DB.log.quiz)) DB.log.quiz = [];
    const recordAt = quiz.recordAt || quiz.startedAt;
    if (DB.log.quiz.some(function (r) { return r.t === recordAt; })) return;
    DB.log.quiz.push({
      t: recordAt,
      reportVersion: 2,
      mode: rep.mode,
      total: rep.total,
      correct: rep.correct,
      pct: rep.pct,
      ms: rep.ms,
      msAvg: rep.msAvg,
      verdict: rep.verdict,
      byCat: rep.byCat.map(function (c) { return { c: c.cat, n: c.n, ok: c.ok }; }),
      weak: rep.weakIds,
      queued: rep.queued,
      already: rep.already || [],
      counts: rep.counts || null,
      dueCount: rep.dueCount || 0,
      dueSkipped: rep.dueSkipped || 0,
      linked: rep.linked || [],
      linkedAlready: rep.linkedAlready || [],
      retryCount: rep.retryCount || 0,
      retryCards: rep.retryCards || 0,
      retryRecovered: rep.retryRecovered || 0,
      plannedCount: rep.plannedCount || rep.total,
      unanswered: rep.unanswered || 0,
      // 口径提示：这里的 diff 是本次筛选用的「知识卡难度标签 ★1–★5」（不是 FSRS 记忆难度 D）；
      // 字段名沿用 diff 以兼容旧记录/云同步，读侧不应再按 1–10 的 D 语义解释。
      diff: quiz.cfg ? quiz.cfg.diff : null,
      mastery: quiz.cfg ? quiz.cfg.mastery : null,
      cats: quiz.cfg ? quiz.cfg.cats : null
    });
    if (DB.log.quiz.length > QUIZ_MAX_RECORDS) DB.log.quiz.splice(0, DB.log.quiz.length - QUIZ_MAX_RECORDS);
    const t = todayStr();
    if (!DB.log.counts || typeof DB.log.counts !== 'object') DB.log.counts = {};
    if (!DB.log.counts[t] || typeof DB.log.counts[t] !== 'object') DB.log.counts[t] = {};
    DB.log.counts[t].q = (DB.log.counts[t].q || 0) + rep.total;
  }

  // 卡片自测报告：自评回忆率 / 四档分布 / 章节表现 / Again 入队清单。
  // 不展示「预测掌握度差距」：自评回忆率与存储强度不是同一量纲，旧口径已下线。
  function renderQuizCardResult(rep) {
    const app = document.getElementById('app');
    const wrap = el('div', 'quiz-wrap quiz-report');

    const top = el('div', 'learn-top');
    top.appendChild(el('span', 'muted', '知识卡自测 · 报告'));
    wrap.appendChild(top);

    const head = el('div', 'stat-card quiz-report-head');
    head.appendChild(el('h2', null, '自测完成'));
    head.appendChild(el('p', 'big-score', rep.correct + ' / ' + rep.total));
    head.appendChild(el('p', 'muted', '首答自评回忆率 ' + rep.pct + '% · ' + rep.verdict + '（良好 + 简单记为回忆起）'));
    head.appendChild(el('p', 'muted', '首答 ' + rep.total + ' 张 · 回炉 ' + (rep.retryCount || 0) + ' 次 · 回炉后能独立想起 ' + (rep.retryRecovered || 0) + ' 张'
      + (rep.unanswered ? ' · 未作答 ' + rep.unanswered + ' 张（不评分）' : '')));
    const qcfg = quiz.cfg;
    if (qcfg && Array.isArray(qcfg.diff)) {
      const mm = Array.isArray(qcfg.mastery) ? qcfg.mastery : [QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX];
      head.appendChild(el('p', 'muted', '筛选范围：难度 ★' + qcfg.diff[0] + '–★' + qcfg.diff[1]
        + '（知识卡难度标签，取自卡片星标；非 FSRS 记忆难度 D）· 掌握度 ' + mm[0] + '–' + mm[1] + '%'));
    }
    wrap.appendChild(head);

    const kpi = function (label, val) {
      const c = el('div', 'stat-kpi');
      c.appendChild(el('strong', null, String(val)));
      c.appendChild(el('span', 'muted', label));
      return c;
    };
    const already = Array.isArray(rep.already) ? rep.already : [];
    const queued = Array.isArray(rep.queued) ? rep.queued : [];
    const weakIds = Array.isArray(rep.weakIds) ? rep.weakIds : [];
    const counts = rep.counts || { again: 0, hard: 0, good: 0, easy: 0 };
    const ov = el('div', 'stat-overview');
    ov.appendChild(kpi('自评回忆率', rep.pct + '%'));
    ov.appendChild(kpi('用时', fmtStudyMs(rep.ms)));
    ov.appendChild(kpi('平均每张', rep.msAvg >= 60000 ? fmtStudyMs(rep.msAvg) : Math.round(rep.msAvg / 1000) + ' 秒'));
    ov.appendChild(kpi('Again', counts.again + ' 张'));
    ov.appendChild(kpi('入重点队列', queued.length + ' 张'));
    wrap.appendChild(ov);

    wrap.appendChild(el('h3', null, '四档自评'));
    const db = el('div', 'stat-card');
    const dist = el('div', 'chips');
    [['again', '再来一次'], ['hard', '困难'], ['good', '良好'], ['easy', '简单']].forEach(function (k) {
      dist.appendChild(el('span', 'chip', k[1] + ' ' + counts[k[0]]));
    });
    db.appendChild(dist);
    db.appendChild(el('p', 'muted', '四档分布与章节表现只统计首答，回炉结果单独列出。首答遗忘的卡保留重点队列身份，到期后优先安排。'));
    wrap.appendChild(db);

    wrap.appendChild(el('h3', null, '章节表现'));
    const cb = el('div', 'stat-card');
    if (!rep.byCat.length) cb.appendChild(el('p', 'muted', '本次没有可统计的章节数据。'));
    rep.byCat.forEach(function (c) {
      const row = el('div', 'cat-bar-row');
      row.appendChild(el('span', 'cat-bar-name', c.cat === QUIZ_UNCATED ? c.cat : quizCatLabel(c.cat)));
      const bar = el('div', 'cat-bar');
      const fill = el('div', 'cat-bar-fill');
      fill.style.width = c.pct + '%';
      fill.style.background = masteryColor(c.pct);
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'cat-bar-val', c.ok + '/' + c.n + ' · ' + c.pct + '%'));
      cb.appendChild(row);
    });
    wrap.appendChild(cb);

    wrap.appendChild(el('h3', null, 'Again → 学习页重点队列'));
    const wb = el('div', 'stat-card');
    wb.appendChild(el('p', null, 'Again ' + weakIds.length + ' 张 · 新加入重点队列 ' + queued.length + ' 张'
      + (already.length ? ' · 已在队列 ' + already.length + ' 张' : '')));
    if (weakIds.length) {
      const list = el('div', 'quiz-weak-list');
      weakIds.forEach(function (id) {
        list.appendChild(texEl('span', 'chip quiz-weak-item', quizItemLabel('cards', id)));
      });
      wb.appendChild(list);
    }
    wb.appendChild(el('p', 'muted', '遗忘卡已按回炉最终结果结算；提前结束时，未完成的回炉按遗忘结算。已结算卡今天不再重复复习，到期后仍优先安排。'));
    wrap.appendChild(wb);

    const acts = el('div', 'quiz-actions');
    const again = el('button', 'btn primary', '再来一组');
    again.setAttribute('data-action', 'qstart');
    acts.appendChild(again);
    const cfgBtn = el('button', 'btn', '调整配置');
    cfgBtn.addEventListener('click', function () { clearQuizSession(); renderApp(); });
    acts.appendChild(cfgBtn);
    const backBtn = el('button', 'btn', '返回学习');
    backBtn.addEventListener('click', function () {
      clearQuizSession();
      currentView = 'learn';
      renderApp();
    });
    acts.appendChild(backBtn);
    wrap.appendChild(acts);

    app.appendChild(wrap);
  }

  function renderQuizResult() {
    const rep = quiz.report || (quiz.mode === 'wrong'
      ? quizBuildWrongCardReport({ mode: 'wrong', answers: quiz.answers, ms: 0 })
      : quizBuildCardReport({ mode: 'cards', answers: quiz.answers, ms: 0 }));
    if (rep.mode === 'wrong') { renderQuizWrongCardResult(rep); return; }
    renderQuizCardResult(rep);
  }

  // 错题自测报告：完全做对率 / 四档分布 / 章节表现 / 用时 / 回炉与提前到期 / 补卡入队。
  function renderQuizWrongCardResult(rep) {
    const app = document.getElementById('app');
    const wrap = el('div', 'quiz-wrap quiz-report');

    const top = el('div', 'learn-top');
    top.appendChild(el('span', 'muted', '错题自测 · 报告'));
    wrap.appendChild(top);

    const head = el('div', 'stat-card quiz-report-head');
    head.appendChild(el('h2', null, '自测完成'));
    head.appendChild(el('p', 'big-score', rep.correct + ' / ' + rep.total));
    head.appendChild(el('p', 'muted', '完全做对率 ' + rep.pct + '% · ' + rep.verdict + '（只算「会做对」；回炉 ' + (rep.retryCount || 0) + ' 次不计入原题）'));
    const qcfg = quiz.cfg;
    if (qcfg && Array.isArray(qcfg.diff)) {
      const mm = Array.isArray(qcfg.mastery) ? qcfg.mastery : [QUIZ_MASTERY_MIN, QUIZ_MASTERY_MAX];
      head.appendChild(el('p', 'muted', '筛选范围：难度 ★' + qcfg.diff[0] + '–★' + qcfg.diff[1]
        + '（知识卡难度标签，取自卡片星标；非 FSRS 记忆难度 D）· 掌握度 ' + mm[0] + '–' + mm[1] + '%'));
    }
    wrap.appendChild(head);

    const kpi = function (label, val) {
      const c = el('div', 'stat-kpi');
      c.appendChild(el('strong', null, String(val)));
      c.appendChild(el('span', 'muted', label));
      return c;
    };
    const counts = rep.counts || { noIdea: 0, wrongIdea: 0, calc: 0, done: 0 };
    const linked = Array.isArray(rep.linked) ? rep.linked : [];
    const linkedAlready = Array.isArray(rep.linkedAlready) ? rep.linkedAlready : [];
    const weakIds = Array.isArray(rep.weakIds) ? rep.weakIds : [];
    const ov = el('div', 'stat-overview');
    ov.appendChild(kpi('完全做对率', rep.pct + '%'));
    ov.appendChild(kpi('用时', fmtStudyMs(rep.ms)));
    ov.appendChild(kpi('平均每道', rep.msAvg >= 60000 ? fmtStudyMs(rep.msAvg) : Math.round(rep.msAvg / 1000) + ' 秒'));
    ov.appendChild(kpi('不会 + 思路错', (counts.noIdea + counts.wrongIdea) + ' 道'));
    ov.appendChild(kpi('补卡入队', linked.length + ' 张'));
    wrap.appendChild(ov);

    wrap.appendChild(el('h3', null, '四档自评'));
    const db = el('div', 'stat-card');
    const dist = el('div', 'chips');
    [['noIdea', '不会'], ['wrongIdea', '思路错'], ['calc', '算错'], ['done', '会做对']].forEach(function (k) {
      dist.appendChild(el('span', 'chip', k[1] + ' ' + counts[k[0]]));
    });
    db.appendChild(dist);
    db.appendChild(el('p', 'muted', '不会 / 思路错：回炉并提前到期；算错 / 会做对：不回炉。自评不写 FSRS、不写 revlog。'));
    wrap.appendChild(db);

    wrap.appendChild(el('h3', null, '章节表现'));
    const cb = el('div', 'stat-card');
    if (!rep.byCat.length) cb.appendChild(el('p', 'muted', '本次没有可统计的章节数据。'));
    rep.byCat.forEach(function (c) {
      const row = el('div', 'cat-bar-row');
      row.appendChild(el('span', 'cat-bar-name', c.cat === QUIZ_UNCATED ? c.cat : quizCatLabel(c.cat)));
      const bar = el('div', 'cat-bar');
      const fill = el('div', 'cat-bar-fill');
      fill.style.width = c.pct + '%';
      fill.style.background = masteryColor(c.pct);
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', 'cat-bar-val', c.ok + '/' + c.n + ' · ' + c.pct + '%'));
      cb.appendChild(row);
    });
    wrap.appendChild(cb);

    wrap.appendChild(el('h3', null, '回炉 / 提前到期'));
    const wb = el('div', 'stat-card');
    const dueCount = Array.isArray(rep.dueCount) ? rep.dueCount.length : (Number(rep.dueCount) || 0);
    const dueSkipped = Array.isArray(rep.dueSkipped) ? rep.dueSkipped.length : (Number(rep.dueSkipped) || 0);
    wb.appendChild(el('p', null, '不会 / 思路错 ' + weakIds.length + ' 道 · 已提前到期 ' + dueCount + ' 道'
      + (dueSkipped ? ' · 已到期或新题 ' + dueSkipped + ' 道' : '')));
    if (weakIds.length) {
      const list = el('div', 'quiz-weak-list');
      weakIds.forEach(function (id) {
        list.appendChild(texEl('span', 'chip quiz-weak-item', quizItemLabel('wrong', id)));
      });
      wb.appendChild(list);
    }
    wb.appendChild(el('p', 'muted', '「提前到期」只把错题的 due 移到现在，不动稳定性 / 难度 / 遗忘次数 / 评分日志；下一轮错题重做会按原算法继续。'));
    wrap.appendChild(wb);

    wrap.appendChild(el('h3', null, '关联知识点卡 → 临时补卡'));
    const lb = el('div', 'stat-card');
    lb.appendChild(el('p', null, '新加入 ' + linked.length + ' 张' + (linkedAlready.length ? ' · 已在队列 ' + linkedAlready.length + ' 张' : '')));
    if (linked.length || linkedAlready.length) {
      const list = el('div', 'quiz-weak-list');
      const allLinked = linked.concat(linkedAlready).filter(function (id, i, arr) { return arr.indexOf(id) === i; });
      allLinked.forEach(function (id) {
        const f = (DATA || []).find(function (x) { return x.id === id; });
        if (f) list.appendChild(texEl('span', 'chip quiz-weak-item', f.title));
      });
      lb.appendChild(list);
    }
    lb.appendChild(el('p', 'muted', '已学卡可提前复习，实际评分后退出临时补卡。'));
    wrap.appendChild(lb);

    const acts = el('div', 'quiz-actions');
    const again = el('button', 'btn primary', '再来一组');
    again.setAttribute('data-action', 'qstart');
    acts.appendChild(again);
    const cfgBtn = el('button', 'btn', '调整配置');
    cfgBtn.addEventListener('click', function () { clearQuizSession(); renderApp(); });
    acts.appendChild(cfgBtn);
    const backBtn = el('button', 'btn', '返回错题本');
    backBtn.addEventListener('click', function () {
      clearQuizSession();
      currentView = 'wrong';
      renderApp();
    });
    acts.appendChild(backBtn);
    wrap.appendChild(acts);

    app.appendChild(wrap);
  }

  // 开始自测（既有 action 名 qstart 复用，actions.mjs 无需改动）：
  // 读当前模式的四维配置 → 纯函数出题 → 建立会话状态（记录起始时间，用于报告「用时」）
  function startQuiz() {
    if (quiz && !quiz.report) finishQuiz();
    const mode = quizMode();
    const cfg = quizGetCfg(mode);
    const all = quizEntries(mode);
    // 两种来源都只抽卡：知识卡的题面/答案经 buildQuestion()，错题的题面/解析从 DB.wrongs 取。
    const built = quizBuildCardQueue(all, cfg, Math.random);
    if (!built.qs.length) {
      toast(mode === 'wrong' ? '没有符合条件的题目——请放宽章节 / 难度 / 掌握度范围' : '没有符合条件的卡片——请放宽章节 / 难度 / 掌握度范围');
      return;
    }
    const now = Date.now();
    quiz = {
      mode: mode,
      cfg: cfg,
      qs: built.qs,
      idx: 0,
      answers: [],
      pendingSettle: {},
      settled: {},
      startedAt: now,
      recordAt: Math.max(now, 1 + Math.max(0, ...((DB.log || {}).quiz || []).map(function (r) { return Number(r.t) || 0; }))),
      qAt: now,
      qTimerIdx: 0,
      poolSize: built.poolSize,
      totalSize: built.totalSize,
      // 错题自测：回炉去重表 + 本轮临时补卡
      retryIds: {},
      linkedAdded: [],
      linkedAlready: [],
      report: null
    };
    saveQuizSession();
    renderApp();
  }

  // ---------------- 设置视图 ----------------
