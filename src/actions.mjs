  // ---------------- 导入 / 导出共用 ----------------
  // 把对象序列化为 JSON 并触发浏览器下载
  function downloadJson(payload, filename) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  // 弹出文件选择框读取 JSON 文本（单科导入与全科目导入共用）
  function pickJsonFile(onLoaded) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.onchange = function () {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () { onLoaded(String(reader.result)); };
      reader.readAsText(file);
    };
    input.click();
  }

  // 错题自测（错题模块二级项 wrongQuiz）：进入 currentModule='wrong' + currentView='quiz'，
  // 与错题本内「📝 错题自测」入口（src/wrong.mjs 的 wrongQuizEntry）等价——没有进行中的错题自测
  // 会话时重开一个，避免把卡片自测（mode !== 'wrong'）的会话带进错题自测视图；进行中的错题自测
  // 会话保持不动（二级栏重渲染/误点不丢进度）。
  function enterWrongQuiz() {
    if (!quiz || quiz.mode !== 'wrong') quiz = null;
  }

  function handleAction(action, arg) {
    if (typeof deviceBackupLocked !== 'undefined' && deviceBackupLocked) return;
    if (action === 'nav' && arg === 'actHelp') { openAppHelp('m-act'); return; }
    switch (action) {
      case 'nav':
        closeDrawer();
        // 错题自测（错题模块二级项）复用自测视图：视图值落 'quiz' 而不是 'wrongQuiz'（后者不是渲染分支，
        // 否则 renderApp 无从分发）；currentModule='wrong' 由下面的分支保证，与 wrongQuizEntry 同一状态对。
        currentView = (arg === 'wrongQuiz') ? 'quiz' : arg;
        if (arg === 'wrong' || arg === 'wrongQuiz' || arg === 'wrongBrowse' || arg === 'wrongStats') currentModule = 'wrong';
        else if (arg === 'network') currentModule = 'network';
        else if (arg === 'learn' || arg === 'browse' || arg === 'quiz' || arg === 'statistics' || arg === 'bank') currentModule = 'cards';
        else if (arg === 'actPlan' || arg === 'actHabit' || arg === 'actFocus' || arg === 'actHelp') currentModule = 'act';
        else if (arg === 'mile') currentModule = 'cards';
        if (arg === 'wrongQuiz') enterWrongQuiz();
        // 卡片自测：若当前是错题自测会话则清掉，避免把题目/选项带进卡片自测视图；
        // 进行中的卡片自测会话保留（二级栏误点不丢进度）。
        else if (arg === 'quiz' && quiz && quiz.mode === 'wrong') quiz = null;
        renderApp();
        break;
      case 'module':
        closeDrawer();
        // 一级模块项：'wrongQuiz' 归错题模块（它不是一个模块 id），与上面的 nav 分支同一状态对
        currentModule = (arg === 'wrongQuiz') ? 'wrong' : arg;
        currentView = (arg === 'wrong') ? 'wrong' : (arg === 'wrongQuiz') ? 'quiz' : (arg === 'act') ? 'actFocus' : (arg === 'network') ? 'network' : 'learn';
        if (arg === 'wrongQuiz') enterWrongQuiz();
        // 卡片自测：若当前是错题自测会话则清掉，避免把题目/选项带进卡片自测视图；
        // 进行中的卡片自测会话保留（二级栏误点不丢进度）。
        else if (arg === 'quiz' && quiz && quiz.mode === 'wrong') quiz = null;
        renderApp();
        break;
      case 'menuclose':
        closeDrawer();
        break;
      case 'importance':
        if (typeof openImportanceInfo === 'function') openImportanceInfo(arg);
        break;
      case 'netMode':
        netSetMode(arg);
        break;
      case 'netReset':
        netResetView();
        break;
      case 'netFull':
        netToggleFullscreen();
        break;
      case 'netClear':
        netClosePanel();
        break;
      case 'netLegend':
        netToggleTag(arg);
        break;
      case 'netLegendOpen': {
        var lg = document.querySelector('.net-legend-wrap');
        if (lg) lg.classList.toggle('open');
        break;
      }
      case 'mapclose':
        mapSel = null;
        renderApp();
        break;
      case 'countdown-close': {
        const m = document.querySelector('.countdown-modal');
        if (m) m.remove();
        break;
      }
      case 'mapzoom':
        if (arg === 'in') mapScale = Math.min(2.5, mapScale + 0.2);
        else if (arg === 'out') mapScale = Math.max(0.4, mapScale - 0.2);
        else mapScale = 1;
        renderApp();
        break;
      case 'heatdate':
        heatSel = arg;
        renderApp();
        document.querySelector('.activity-calendar .heat-detail')?.scrollIntoView({block:'center'});
        break;
      case 'heatclose':
        heatSel = null;
        renderApp();
        break;
      case 'goback':
        if (pos > 0) { pos--; pendingAdvance = false; saveSession(); renderApp(); }
        break;
      case 'gofront':
        pos = frontier;
        pendingAdvance = false;
        saveSession();
        renderApp();
        break;
      case 'wgoback':
        if (wrongPos > 0) { wrongPos--; renderApp(); }
        break;
      case 'wgofront':
        wrongPos = wrongFrontier;
        renderApp();
        break;
      case 'jump':
        jumpToCard(arg);
        break;
      case 'badgecfg':
        // T189 第 3 条：卡面滑块 → 「界面与外观」里的卡面数据标签定制区
        openBadgeSettings();
        break;
      case 'statstagcfg':
        // T190 第 6 条：顶部统计条齿轮 → 「界面与外观」里的数据条标签定制区
        openStatsTagSettings();
        break;
      case 'pathcfg':
        // T189 第 5 条：统计页 → 设置里的「学习路径」开关
        openPathSettings();
        break;
      case 'restart':
        buildSession();
        renderApp();
        break;
      case 'reveal':
        revealCurrent();
        break;
      case 'activate':
        activateCard(deck[frontier]);
        break;
      case 'deactivate':
        deactivateCard(deck[frontier]);
        break;
      // R6：初学建构会话的动作。建构模式不使用 rate/reveal 等提取会话动作。
      case 'cdiag':
        constructDiagnose(arg === 'yes');
        break;
      case 'cadvance':
        constructJudge(true);
        break;
      case 'creveal':
        constructReveal();
        break;
      case 'ccue':
        constructCue();
        break;
      case 'cchoice':
        constructChoose(parseInt(arg, 10));
        break;
      case 'cstep':
        constructStepContinue();
        break;
      case 'cjudge':
        constructJudge(arg === 'yes' || arg === 'explained', arg);
        break;
      case 'cmode':
        constructSetMode(arg === 'construct' ? 'construct' : 'retrieval');
        break;
      case 'cgraduate':
        constructGraduate();
        break;
      case 'creset':
        constructResetProgress();
        break;
      case 'rate':
        doRate(parseInt(arg, 10));
        break;
      case 'wreveal':
        revealWrong();
        break;
      case 'wok':
        wrongVerdictOk();
        break;
      case 'wpick':
        wrongPick(arg);
        break;
      case 'wpicknext':
        // T190 第 7 条：自选知识点是独立一步，确认后才进三档错因评分
        wrongPickDone();
        break;
      case 'wretry':
        wrongRetry();
        break;
      case 'wconfirm':
        wrongConfirm();
        break;
      case 'wrate':
        doWrongRate(parseInt(arg, 10));
        break;
      case 'wopen':
        if (typeof openWrongSource === 'function') openWrongSource(arg);
        break;
      case 'wopen':
        if (typeof openWrongSource === 'function') openWrongSource(arg);
        break;
      case 'undo':
        undoLastRating();
        break;
      case 'bcat':
        browseCat = arg;
        browseExpanded = {};
        renderApp();
        break;
      case 'bmastery':
        browseMastery = arg;
        browseExpanded = {};
        renderApp();
        break;
      case 'bstars':
        browseStars = arg;
        browseExpanded = {};
        renderApp();
        break;
      case 'btoggle':
        browseExpanded[arg] = !browseExpanded[arg];
        renderApp();
        break;
      case 'wtoggle':
        wrongExpanded[arg] = !wrongExpanded[arg];
        renderApp();
        break;
      case 'resetcard':
        DB.cards[arg] = defaultCard();
        saveDB();
        renderApp();
        toast('已重置该卡片');
        break;
      case 'qstart':
        startQuiz();
        break;
      case 'qreveal':
        revealQuizCard();
        break;
      case 'qrate':
        doQuizRate(Number(arg));
        break;
      case 'qwrate':
        doQuizWrongRate(Number(arg));
        break;
      case 'qwpick':
        doQuizWrongPick(arg);
        break;
      case 'qnext':
        quizNext();
        break;
      // ---- 题库（POC）：筛选 / 开题 / 加错题 / 上一题下一题 / 返回 / 重置 ----
      // bank.mjs 只负责渲染与 data-action 标记，状态改写与重渲染统一收口在这里。
      case 'bankFilter': {
        // data-arg 有 type= / tag= / star= / frequency= / year=。
        const eq = String(arg == null ? '' : arg).indexOf('=');
        if (eq < 0) break;
        const key = String(arg).slice(0, eq);
        const value = String(arg).slice(eq + 1);
        if (key === 'type') bankType = value;
        else if (key === 'tag') bankTag = value;
        else if (key === 'star') bankStar = value;
        else if (key === 'frequency') bankFrequency = value;
        // t14：年份/卷 的「全部」用 '' 表示（谓词里 ''/'all' 等价，但会话状态只存 ''
        // 或 '年份'/'年份|来源'，避免把 UI 首项值当成年份存进状态）
        else if (key === 'year') bankYear = (value === 'all' ? '' : value);
        else if (key === 'query') bankQuery = value;
        else break;
        bankOpen = null; // 改筛选即回到列表，避免详情页与筛选条件不一致
        renderApp();
        if (typeof bankRestoreFilterFocus === 'function') bankRestoreFilterFocus(key);
        break;
      }
      case 'bankOpen': {
        const q = bankQuestionById(arg);
        if (!q) break;
        bankListScrollY = window.scrollY || 0;
        bankOpen = q.id;
        renderApp();
        window.scrollTo(0, 0);
        break;
      }
      case 'bankJump': {
        const q = bankQuestionById(arg);
        if (!q) break;
        bankOpen = q.id;
        currentModule = 'cards';
        currentView = 'bank';
        renderApp();
        break;
      }
      case 'bankTagJump':
        bankTag = arg;
        bankOpen = null;
        currentModule = 'cards';
        currentView = 'bank';
        renderApp();
        break;
      case 'bankStep': {
        // 优先在当前筛选结果里走动；若该题不在筛选结果中（从错题本等入口进来），退化为全库顺序
        const step = parseInt(arg, 10) < 0 ? -1 : 1;
        const rowIndex = function (list, id) {
          for (let i = 0; i < list.length; i++) if (list[i].id === id) return i;
          return -1;
        };
        let rows = bankFilteredQuestions();
        let idx = rowIndex(rows, bankOpen);
        if (idx < 0) {
          rows = bankAllQuestions();
          idx = rowIndex(rows, bankOpen);
        }
        const next = idx + step;
        if (idx < 0 || next < 0 || next >= rows.length) break;
        bankOpen = rows[next].id;
        renderApp();
        break;
      }
      case 'bankBack':
        bankOpen = null;
        renderApp();
        requestAnimationFrame(function () { window.scrollTo(0, bankListScrollY); });
        break;
      case 'bankRetry':
        bankLoadAttempted = false;
        bankLoadFailed = {};
        renderApp();
        break;
      case 'bankAddWrong': {
        const q = bankQuestionById(arg);
        if (!q) break;
        bankAddToWrong(q); // 内部走 markAsWrong：命中查重会自行跳转错题本并 renderApp
        renderApp(); // 新增路径不自带重渲染 → 这里刷新「已在错题本」按钮态
        break;
      }
      case 'bankSort':
        if (arg === 'dir') bankSortDir = bankSortDir === 'desc' ? 'asc' : 'desc';
        else if (arg === 'year' || arg === 'no' || arg === 'star' || arg === 'frequency') bankSort = arg;
        else break;
        bankOpen = null;
        renderApp();
        break;
      case 'bankReset':
        bankType = 'all';
        bankTag = 'all';
        bankStar = 'all';
        bankFrequency = 'all';
        bankYear = ''; // t14：年份/卷 回到全选态
        bankQuery = '';
        bankSort = 'year';
        bankSortDir = 'desc';
        bankOpen = null;
        renderApp();
        toast('已重置题库筛选');
        break;
      case 'export': {
        const subj = subjectList()[currentSubjectId];
        downloadJson(
          { format: 'formula-memory', version: 2, subject: currentSubjectId, db: DB },
          (subj ? subj.short : '公式') + (subjKind() === 'qa' ? '知识点记忆-备份.json' : '公式记忆-备份.json')
        );
        toast('已导出');
        break;
      }
      case 'importjson': {
        pickJsonFile(function (text) {
          try {
            previewDeviceBackup(text);
          } catch (err) {
            toast(err.message || '导入失败');
          }
        });
        break;
      }
      case 'exportall': {
        if (typeof flushSave === 'function') flushSave();
        downloadJson({ format: 'athena-all-backup', version: 1, subjects: exportAllSubjects() }, 'Athena-全部科目备份.json');
        toast('已导出全部科目');
        break;
      }
      case 'importall': {
        pickJsonFile(function (text) {
          try {
            previewDeviceBackup(text);
          } catch (err) {
            toast(err.message || '导入失败');
          }
        });
        break;
      }
      case 'exportdevice':
        if (typeof deviceBackupProgress === 'function') deviceBackupProgress('正在准备完整备份…');
        exportDeviceBackup().catch(function (err) { toast(err.message || '备份导出失败'); })
          .finally(function () { if (typeof deviceBackupProgress === 'function') deviceBackupProgress(null); });
        break;
      case 'importdevice':
        pickJsonFile(function (text) {
          try { previewDeviceBackup(text); } catch (err) { toast(err.message || '无法读取备份'); }
        });
        break;
      case 'backupbefore':
        if (typeof deviceBackupProgress === 'function') deviceBackupProgress('正在读取恢复前副本…');
        downloadDeviceRecoveryBackup().catch(function (err) { toast(err.message || '无法下载恢复前副本'); })
          .finally(function () { if (typeof deviceBackupProgress === 'function') deviceBackupProgress(null); });
        break;
      case 'resetall':
        if (confirm('确定要清空全部学习进度吗？（知识卡与错题的记忆安排、统计一并归零，便于重新测试）')) {
          DB.cards = {};
          DATA.forEach(function (f) { DB.cards[f.id] = defaultCard(); });
          // 错题：只清记忆进度，保留题目/解析/关联内容
          Object.keys(DB.wrongs || {}).forEach(function (wid) {
            const w = DB.wrongs[wid];
            const keep = { kind: w.kind, q: w.q, a: w.a, a2: w.a2, src: w.src, linked: w.linked, errType: w.errType };
            DB.wrongs[wid] = Object.assign(defaultWrongCard(), keep);
          });
          DB.log = {};
          resetSessionState();
          buildSession(0);
          localStorage.removeItem(sessionKey());
          currentView = 'learn';
          currentModule = 'cards';
          renderApp();
          toast('已重置（统计已清空）');
        }
        break;
      case 'togglog': {
        const body = document.querySelector('.changelog-body');
        if (!body) break;
        const hidden = body.classList.toggle('hidden');
        const btn = document.querySelector('[data-action="togglog"]');
        if (btn) btn.textContent = hidden ? '展开' : '收起';
        break;
      }
      case 'clearcache': {
        // 强制清除缓存并更新。移动端踩过三个坑，这里一并堵住：
        //  ① 只清 CacheStorage 不注销 SW：旧 worker 继续接管页面，刷新仍走它的缓存策略；
        //  ② 用同 URL 的 reload 刷新：GitHub Pages 的 index.html 带 max-age，
        //     移动端 Safari 直接用 HTTP 缓存里的旧 HTML（里面还引用旧的 ?v=），
        //     表现就是「清了缓存还是旧版本」——CacheStorage 清了，HTTP 缓存没清；
        //  ③ 只注销当前 scope 的一个 registration：有多个 worker / 多 scope 时清不干净。
        // 顺序固定为：注销全部 registration → 清空全部 CacheStorage → 带一次性参数硬跳转。
        toast('正在清除缓存并重新加载…');
        const cacheStatus = el('div', 'app-loading', '正在清除缓存并重新加载…');
        cacheStatus.setAttribute('role', 'status');
        const cacheProgress = el('progress', 'wait-progress'); cacheProgress.setAttribute('aria-label', '清除缓存中');
        cacheStatus.appendChild(cacheProgress);
        const cacheApp = document.getElementById('app'); if (cacheApp) cacheApp.prepend(cacheStatus);
        // 记下清之前的版本：落地后如果版本没变，说明这次更新没成功（PWA 冻结 / HTTP 缓存），
        // 应当明确告诉用户去手动重开，而不是让他自己怀疑按钮坏了。
        try { sessionStorage.setItem('athena_clear_from', (typeof VERSION !== 'undefined') ? VERSION : ''); } catch (e) {}
        const hardReload = function () {
          try {
            const u = new URL(location.href);
            u.searchParams.set('_r', String(Date.now()));
            location.replace(u.toString());
          } catch (e) {
            location.href = location.pathname + '?_r=' + Date.now();
          }
        };
        const clearCaches = function () {
          if (!('caches' in window) || !window.caches.keys) return Promise.resolve();
          return window.caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (k) { return window.caches.delete(k); }));
          });
        };
        const unregisterAll = function () {
          if (!('serviceWorker' in navigator)) return Promise.resolve();
          const sw = navigator.serviceWorker;
          if (sw.getRegistrations) {
            return sw.getRegistrations().then(function (regs) {
              return Promise.all((regs || []).map(function (r) { return r.unregister(); }));
            });
          }
          if (sw.getRegistration) {
            return sw.getRegistration().then(function (r) { return r ? r.unregister() : null; });
          }
          return Promise.resolve();
        };
        // 注销 → 清缓存 → 再注销再清一次：unregister 与清 cache 之间有竞态，
        // 旧 worker 可能在两次之间把刚删掉的预缓存重建出来，跑两轮把窗口压掉。
        unregisterAll()
          .then(clearCaches)
          .then(unregisterAll)
          .then(clearCaches)
          .then(hardReload)
          .catch(hardReload);
        // 兜底：PWA 独立窗口 / 省电模式下 location.replace 可能被静默吞掉，
        // 3.5 秒还没走就给手动指引，别让用户对着「正在清除」干等。
        setTimeout(function () {
          if (!document.hidden) toast('没有自动刷新？请把应用从后台彻底关闭后重新打开');
        }, 3500);
        break;
      }
    }
  }

  // ---------------- 全局事件 ----------------
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    handleAction(t.getAttribute('data-action'), t.getAttribute('data-arg'));
  });

  document.addEventListener('keydown', function (e) {
    // 键盘刷卡：知识卡学习页与错题重做页共用（Space/Enter 显示答案，1-4 评分，←/→ 切卡）
    if (currentView !== 'learn' && currentView !== 'wrong') return;
    // R6：建构会话没有四档评分 / 切卡，1-4、Space、←→ 一概不接管，
    // 避免把提取会话的快捷键误用到一条完全不同的学习路径上。
    if (currentView === 'learn' && typeof constructModeFor === 'function'
      && constructModeFor(currentSubjectId) === 'construct') return;
    // 输入焦点守卫：在输入框/文本域里打字（如错题录入弹窗）绝不能触发刷卡评分
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    // 交互控件和可滚动数据条的按键属于控件本身，不能变成翻卡或显示答案。
    if (t && typeof t.closest === 'function' && t.closest('button, a, [role="button"], .stats-track')) return;
    if (t && inScrollable(t)) return;
    const isLearn = currentView === 'learn';
    // ←/→ 切卡（上一张/下一张·回到当前）。与 1-4 评分、Space/Enter 显示答案互不占用；
    // 带 Ctrl/Meta/Alt 时放行，不劫持浏览器/系统快捷键。
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const back = isLearn ? 'goback' : 'wgoback';
      const front = isLearn ? 'gofront' : 'wgofront';
      handleAction(e.key === 'ArrowLeft' ? back : front);
      return;
    }
    if ((e.key === 'h' || e.key === 'H') && isLearn) {
      const reveal = document.querySelector('.controls');
      if (reveal && !reveal.classList.contains('hidden')) {
        e.preventDefault();
        handleAction('reveal');
      }
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      const reveal = document.querySelector('.controls');
      if (reveal && !reveal.classList.contains('hidden')) {
        e.preventDefault();
        if (isLearn) revealCurrent(); else revealWrong();
        return;
      }
      // T181：重提取阶段（解析已看 / 已遮住）用 Space/Enter 推进到下一步，不误触评分
      const retry = document.querySelector('.retry-controls [data-action]');
      if (retry) { e.preventDefault(); handleAction(retry.getAttribute('data-action')); return; }
    }
    const rating = document.querySelector('.rating');
    if (rating && !rating.classList.contains('hidden')) {
      // T190 第 7 条：错题重做后只剩三档错因，「4 做对了」已并入第一阶段的二元判定。
      const map = isLearn ? { '1': 0, '2': 1, '3': 2, '4': 3 } : { '1': 0, '2': 1, '3': 2 };
      if (map[e.key] != null) {
        if (isLearn) doRate(map[e.key]); else doWrongRate(map[e.key]);
      }
    }
  });

  // 触屏手势：右滑「上一张」，左滑「下一张/回到当前」
  let touchStart = null;
  // 判断目标是否处于（横向或纵向）可滚动容器内：容器内部滚动时不应触发卡片翻页
  function inScrollable(t) {
    let n = t;
    while (n && n !== document.body && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      const ox = cs.overflowX, oy = cs.overflowY;
      if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 2) return true;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 2) return true;
      n = n.parentElement;
    }
    return false;
  }
  document.addEventListener('touchstart', function (e) {
    if (currentView !== 'learn') return;
    if (e.touches.length !== 1) { touchStart = null; return; }
    const isStats = e.target && typeof e.target.closest === 'function' && e.target.closest('.stats-track');
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, scroll: !!isStats || inScrollable(e.target), locked: false };
  }, { passive: true });
  // 滑动过程中一旦出现明显纵向位移（页面/长答案滚动），锁定本次触摸为「滚动」，结束后不再翻页
  document.addEventListener('touchmove', function (e) {
    if (currentView !== 'learn' || !touchStart || touchStart.locked) return;
    if (e.touches.length !== 1) { touchStart = null; return; }
    const t = e.touches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) touchStart.locked = true;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (currentView !== 'learn' || !touchStart) return;
    if (e.touches.length || !e.changedTouches.length) { touchStart = null; return; }
    const d = document.getElementById('drawer');
    if (d && d.classList.contains('open')) { touchStart = null; return; } // 抽屉打开时不触发翻页
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    const wasScroll = touchStart.scroll || touchStart.locked;
    touchStart = null;
    if (wasScroll) return; // 公式/长答案滚动时，不触发卡片翻页
    // 需「明显水平滑动」：水平位移 ≥ 60px 且 ≥ 1.5 倍纵向位移（防止斜滑/轻微横移误翻页）
    if (Math.abs(dx) < 60 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    if (dx < 0 && pos < frontier) handleAction('gofront');
    else if (dx > 0 && pos > 0) handleAction('goback');
  }, { passive: true });
  document.addEventListener('touchcancel', function () { touchStart = null; }, { passive: true });

  // iOS/移动端稳定性：切后台或关页前先结算学习计时、再强制落盘，避免合并写尚未 flush 就丢进度
  // （两个监听按注册顺序执行：先 settleStudyTime 记账，后 flushSave 写盘，顺序不可换）
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') settleStudyTime(); });
  window.addEventListener('pagehide', settleStudyTime);
  window.addEventListener('pagehide', function () { if (typeof flushSave === 'function') flushSave(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && typeof flushSave === 'function') flushSave(); });
  // 前台期间每 15 秒结算一次学习时长（内存记账，随各次 saveDB / 切后台落盘）
  setInterval(settleStudyTime, 15000);
  // 云同步：切回前台且距上次同步超过 5 分钟时立即同步——先吸收云端变化再学习，
  // 配合合并式同步（sync.mjs mergeDb），多端同时打开不会互相覆盖
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    if (typeof isDeviceBackupSyncPaused === 'function' && isDeviceBackupSyncPaused()) return;
    const c = syncCfg();
    if (c.enabled && syncConfigured() && Date.now() - (c.lastSyncAt || 0) > 5 * 60000) {
      runSync().catch(function () {});
    }
  });

  // ---------------- 主题 ----------------
  function applyTheme() {
    // T190 第 6 条：外观页的全局偏好是唯一真源；旧主题键只作迁移期的兜底，并同步写入以兼容旧读法。
    let t = 'light';
    if (typeof loadAppearance === 'function') t = loadAppearance().theme;
    else t = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', t === 'dark' ? '#191B21' : '#FFFFFF');
  }
  document.getElementById('themeToggle').addEventListener('click', function () {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    // T190 第 6 条：顶栏快捷键与「界面与外观」页写的是同一份全局偏好
    if (typeof saveAppearance === 'function') saveAppearance({ theme: next });
    applyTheme();
  });

  // 侧栏只改变布局；偏好沿用现有的全局外观键并随设备备份。
  function setupLinearSidebar() {
    const toggle = document.getElementById('sidebarCollapse');
    const sidebar = document.getElementById('sidebar');
    if (!toggle || !sidebar) return;
    const nav = sidebar.querySelector('.sidebar-nav');
    const homeLabel = nav.querySelector('[data-shell="home"] span');
    const wrongLabel = nav.querySelector('[data-shell="wrong"] span');
    const networkLabel = nav.querySelector('[data-shell="network"] span');
    if (homeLabel) homeLabel.textContent = '今日';
    if (wrongLabel) wrongLabel.textContent = '错题本';
    if (networkLabel) networkLabel.textContent = '知识网络';
    [['home', '今日'], ['network', '知识网络']].forEach(function (item) {
      const button = document.querySelector('#drawer [data-action="nav"][data-arg="' + item[0] + '"]');
      if (button && button.lastChild && button.lastChild.nodeType === 3) button.lastChild.nodeValue = ' ' + item[1];
    });
    const learningGroup = el('span', 'sidebar-group sidebar-learning-group', '学习空间');
    const actionGroup = el('span', 'sidebar-group sidebar-action-group', '行动与成长');
    nav.appendChild(learningGroup); nav.appendChild(actionGroup);
    const location = el('span', 'workspace-location'); location.setAttribute('aria-live', 'polite');
    document.querySelector('header .brand').appendChild(location);
    const cmd = el('button', 'workspace-command'); cmd.type = 'button'; cmd.id = 'workspaceCommand';
    cmd.setAttribute('aria-label', '打开命令面板'); cmd.appendChild(icon('search'));
    cmd.appendChild(el('span', null, '命令'));
    cmd.appendChild(el('kbd', null, /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'));
    cmd.addEventListener('click', openCmdPalette);
    const headerNav = document.querySelector('header nav');
    headerNav.insertBefore(cmd, document.getElementById('themeToggle'));
    const compact = window.matchMedia('(min-width: 768px) and (max-width: 1023px) and (min-height: 501px)');
    let preferred = !!loadAppearance().sidebarCollapsed;
    let temporary = null;
    function update(collapsed) {
      if (collapsed) document.documentElement.dataset.sidebar = 'collapsed';
      else delete document.documentElement.dataset.sidebar;
      const label = collapsed ? '展开侧边栏' : '收起侧边栏';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
      toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      sidebar.querySelectorAll('.sidebar-btn').forEach(function (button) {
        const text = button.querySelector('span');
        if (collapsed && text) button.setAttribute('title', text.textContent.trim());
        else button.removeAttribute('title');
      });
    }
    function applyWidth() { update(compact.matches ? (temporary === null ? true : temporary) : preferred); }
    applyWidth();
    const onWidthChange = function () { temporary = null; applyWidth(); };
    if (compact.addEventListener) compact.addEventListener('change', onWidthChange);
    else if (compact.addListener) compact.addListener(onWidthChange);
    toggle.addEventListener('click', function () {
      const collapsed = document.documentElement.dataset.sidebar !== 'collapsed';
      if (compact.matches) temporary = collapsed;
      else { preferred = collapsed; saveAppearance({ sidebarCollapsed: collapsed }); }
      update(collapsed);
    });
  }

  // 沉浸模式：顶栏按钮、退出按钮、Esc 与设置页共用一份全局外观偏好
  const setImmersive = function (on) {
    document.body.classList.toggle('immersive', !!on);
    if (typeof saveAppearance === 'function') saveAppearance({ immersive: !!on });
  };
  const itBtn = document.getElementById('immersiveToggle');
  if (itBtn) itBtn.addEventListener('click', function () { setImmersive(!document.body.classList.contains('immersive')); });
  const ieBtn = document.getElementById('immersiveExit');
  if (ieBtn) ieBtn.addEventListener('click', function () { setImmersive(false); });

  // ☰ 抽屉菜单（移动端导航）
  function openDrawer() {
    const d = document.getElementById('drawer');
    const b = document.getElementById('drawerBackdrop');
    if (d) { d.removeAttribute('inert'); d.setAttribute('aria-hidden', 'false'); d.classList.add('open'); }
    if (b) b.classList.add('open');
    const toggle = document.getElementById('menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    const d = document.getElementById('drawer');
    const b = document.getElementById('drawerBackdrop');
    if (d) { d.classList.remove('open'); d.setAttribute('inert', ''); d.setAttribute('aria-hidden', 'true'); }
    if (b) b.classList.remove('open');
    const toggle = document.getElementById('menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }
  const menuBtn = document.getElementById('menuToggle');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      const d = document.getElementById('drawer');
      if (d && d.classList.contains('open')) closeDrawer();
      else openDrawer();
    });
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (cmdPalette) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (cmdPalette) { closeCmdPalette(); return; }
      // 已展开的题库菜单由自身的 Escape 处理，不连带退出沉浸模式。
      if (typeof bankSelectOpen !== 'undefined' && bankSelectOpen) return;
      if (typeof setImmersive === 'function') setImmersive(false);
      else document.body.classList.remove('immersive');
      closeDrawer(); const cm = document.querySelector('.countdown-modal'); if (cm) cm.remove();
    }
  });

  // 导图 Ctrl+滚轮缩放
  document.addEventListener('wheel', function (e) {
    if (currentView !== 'map' || !e.ctrlKey) return;
    e.preventDefault();
    if (e.deltaY < 0) mapScale = Math.min(2.5, mapScale + 0.15);
    else mapScale = Math.max(0.4, mapScale - 0.15);
    renderApp();
  }, { passive: false });

  // 「强制清除缓存并更新」的硬跳转带一次性参数 _r（绕开 HTTP 缓存），
  // 落地后从地址栏抹掉，避免分享出去的链接带着时间戳。
  if (location.search.indexOf('_r=') >= 0) {
    try {
      const from = sessionStorage.getItem('athena_clear_from');
      if (from) {
        sessionStorage.removeItem('athena_clear_from');
        const nowV = (typeof VERSION !== 'undefined') ? VERSION : '';
        if (nowV && from === nowV) {
          setTimeout(function () {
            if (typeof toast === 'function') {
              toast('缓存已清空，但版本仍是 ' + nowV + '：请把应用从后台彻底关闭再打开一次');
            }
          }, 1400);
        }
      }
    } catch (e) {}
    try {
      const clean = new URL(location.href);
      clean.searchParams.delete('_r');
      history.replaceState(null, '', clean.toString());
    } catch (e) {}
  }

  // ---------------- PWA / 离线 ----------------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    window.addEventListener('load', function () {
      // updateViaCache: 'none' —— sw.js 本身也受 GitHub Pages 的 max-age，
      // 默认策略下浏览器会隔很久才回源检查，导致「新版本已发但 SW 还是旧的」。
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(function () {});
    });
  }

  // ---------------- 学科切换与选择器 ----------------
  // 下拉角标 due 口径与 stats().due 一致：仅知识卡 review 且到期；不含错题/学习中
  function subjectDueCount(sid, now) {
    const t = now || Date.now();
    let db = null;
    try { db = JSON.parse(localStorage.getItem(sid + '_formula_srs_v1')); } catch (e) {}
    if (!db || !db.cards) return 0;
    let due = 0;
    const active = typeof subjectActiveCardIds === 'function' ? subjectActiveCardIds(sid, db) : null;
    Object.keys(db.cards).forEach(function (id) {
      if (active && !active[id]) return;
      const c = db.cards[id];
      if (c && c.state === 'review' && typeof c.due === 'number' && c.due <= t) due++;
    });
    return due;
  }
  // 刷新学科下拉各科待复习角标（0 不显示）；复用 .nav-badge
  // 数据源：各科 localStorage 快照（与主页同源）。不在此 flushSave——setSubject 会先改
  // currentSubjectId 再调 renderSubjectDropdown，此时 dbKey() 已指向新科，flush 会写串库。
  function updateSubjectDdBadges() {
    const menu = document.getElementById('subjectMenu');
    if (!menu) return;
    const now = Date.now();
    const items = menu.querySelectorAll('.subject-dd-item');
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const sid = item.getAttribute('data-sid');
      if (!sid) continue;
      const due = subjectDueCount(sid, now);
      let badge = item.querySelector('.nav-badge');
      if (due > 0) {
        if (!badge) {
          badge = el('span', 'nav-badge');
          badge.textContent = String(due);
          item.appendChild(badge);
        } else badge.textContent = String(due);
      } else if (badge) badge.remove();
    }
  }
  function switchSubject(id, destination, onReady) {
    if (id === currentSubjectId || !subjectList()[id]) return;
    // 先保存旧科待写数据，避免切科后写入目标科的键。
    if (typeof flushSave === 'function') flushSave();
    if (!setSubject(id)) return;
    const target = id;
    // 普通切科保留当前页面与模块；首页等显式入口仍可指定目标页面。
    const nextView = destination || currentView;
    const nextModule = destination ? (destination === 'wrong' ? 'wrong' : 'cards') : currentModule;
    resetSessionState(); // 清除上一个学科的队列、筛选和临时状态
    currentModule = nextModule;
    currentView = nextView;
    const app = document.getElementById('app');
    if (app) {
      const loading = el('div', 'app-loading', '正在切换学科…'); loading.setAttribute('role', 'status');
      const progress = el('progress', 'wait-progress'); progress.setAttribute('aria-label', '正在切换学科');
      loading.appendChild(progress); app.replaceChildren(loading);
    }
    loadDBAsync().then(function (loaded) {
      // 期间若再次切科则丢弃过期结果；期间的主动导航不能被加载完成的回调覆盖。
      if (!loaded || currentSubjectId !== target) return;
      if (!loadSession()) buildSession(0);
      renderApp();
      if (typeof onReady === 'function') onReady();
    });
  }
  function renderSubjectDropdown() {
    const cur = document.getElementById('subjectCurrent');
    const menu = document.getElementById('subjectMenu');
    if (!cur || !menu) return;
    cur.innerHTML = '';
    menu.innerHTML = '';
    const list = subjectList();
    const GROUP_LABELS = { acad: '学业类', skill: '技能类', lang: '语言类', hobby: '爱好类' };
    // 按分组渲染二级菜单；未标注 group 的学科归入学业类（兼容）
    ['acad', 'skill', 'lang', 'hobby'].forEach(function (g) {
      const sids = Object.keys(list).filter(function (id) { return (list[id].group || 'acad') === g; });
      if (!sids.length) return;
      menu.appendChild(el('div', 'subject-dd-group', GROUP_LABELS[g]));
      sids.forEach(function (id) {
        const s = list[id];
        const item = el('button', 'subject-dd-item' + (id === currentSubjectId ? ' active' : ''), '');
        item.type = 'button';
        item.setAttribute('data-sid', id);
        const img = document.createElement('img');
        img.src = subjectIconUrl(id) || '';
        img.className = 'subject-icon';
        img.alt = '';
        item.appendChild(img);
        item.appendChild(document.createTextNode(s.short));
        item.addEventListener('click', function () {
          closeSubjectDropdown();
          switchSubject(id);
        });
        menu.appendChild(item);
      });
    });
    updateSubjectDdBadges();
    const cs = list[currentSubjectId];
    if (cs) {
      const cimg = document.createElement('img');
      cimg.src = subjectIconUrl(currentSubjectId) || '';
      cimg.className = 'subject-icon';
      cimg.alt = '';
      cur.appendChild(cimg);
      cur.appendChild(document.createTextNode(cs.short));
      // 总体掌握度徽标（数值由 renderApp → updateBrand 刷新）
      const pct = el('span', 'subject-pct', '');
      pct.id = 'subjectPct';
      cur.appendChild(pct);
    }
  }

  function setupSubjectDropdown() {
    const cur = document.getElementById('subjectCurrent');
    const menu = document.getElementById('subjectMenu');
    if (!cur || !menu) return;
    cur.addEventListener('click', function (e) {
      e.stopPropagation();
      const willShow = menu.classList.contains('hidden');
      if (willShow) {
        // 打开前先落盘：保证随后读到的各科 due 含刚评过的卡（与主页同源）
        if (typeof flushSave === 'function') flushSave();
        // 菜单挂在 body 根节点：fixed 定位到按钮下方（视口坐标），
        // 不受 sticky/backdrop-filter 祖先的包含块与命中测试影响（移动端 WebKit 曾因此无法选中其他学科）
        const r = cur.getBoundingClientRect();
        const vh = window.innerHeight;
        menu.style.left = r.left + 'px';
        menu.style.minWidth = Math.max(r.width, 150) + 'px';
        // 高度兜底：学科数超过一屏时菜单限高并允许滚动；下方空间放不下时改为向上弹出
        const below = vh - r.bottom - 12;
        const above = r.top - 12;
        const cap = Math.max(200, Math.round(vh * 0.62));
        if (below >= 180 || below >= above) {
          menu.style.removeProperty('bottom');
          menu.style.top = (r.bottom + 4) + 'px';
          menu.style.maxHeight = Math.min(cap, Math.max(below, 160)) + 'px';
        } else {
          menu.style.removeProperty('top');
          menu.style.bottom = (vh - r.top + 4) + 'px';
          menu.style.maxHeight = Math.min(cap, above) + 'px';
        }
        menu.classList.remove('hidden');
        updateSubjectDdBadges(); // 展开后再刷角标（收起时该函数会短路，避免全科扫描）
        // 屏幕右缘溢出兜底：窄屏上按钮靠右时把菜单收回屏内
        const mr = menu.getBoundingClientRect();
        if (mr.right > window.innerWidth - 8) {
          menu.style.left = Math.max(8, window.innerWidth - mr.width - 8) + 'px';
        }
      } else {
        menu.classList.add('hidden');
      }
      cur.setAttribute('aria-expanded', willShow ? 'true' : 'false');
    });
    function isOutside(e) {
      return !e.target.closest('#subjectDropdown') && !e.target.closest('#subjectMenu');
    }
    document.addEventListener('click', function (e) {
      if (isOutside(e)) closeSubjectDropdown();
    });
    // 触屏兜底：个别移动浏览器点外部时只派发 touchstart 不派发 click，同样收起
    document.addEventListener('touchstart', function (e) {
      if (isOutside(e)) closeSubjectDropdown();
    }, { passive: true });
  }

  function closeSubjectDropdown() {
    const menu = document.getElementById('subjectMenu');
    if (menu) menu.classList.add('hidden');
    const cur = document.getElementById('subjectCurrent');
    if (cur) cur.setAttribute('aria-expanded', 'false');
  }

  // 重绘后刷新学科下拉角标：挂到 updateBrand（renderApp 出口与 updateNavBadge 同拍）。
  // 仅菜单展开时扫描——收起状态下的角标在下次打开时会重刷，避免每帧解析全科 localStorage。
  (function hookSubjectDdBadgesOnRender() {
    const prevUpdateBrand = updateBrand;
    updateBrand = function () {
      prevUpdateBrand.apply(this, arguments);
      const menu = document.getElementById('subjectMenu');
      if (menu && !menu.classList.contains('hidden')) updateSubjectDdBadges();
    };
  })();

  // ---------------- 命令面板（⌘K / Ctrl+K） ----------------
  let cmdPalette = null;
  let cmdQuery = '';
  let cmdIndex = 0;
  let cmdReturnFocus = null;

  function cmdItems() {
    return [
      { label: '今日', hint: 'Today', run: function () { currentModule = 'cards'; currentView = 'home'; renderApp(); } },
      { label: '学习 · 知识卡', hint: 'learn', run: function () { currentModule = 'cards'; currentView = 'learn'; renderApp(); } },
      { label: '学习 · 浏览', hint: 'browse', run: function () { currentModule = 'cards'; currentView = 'browse'; renderApp(); } },
      { label: '学习 · 自测', hint: 'quiz', run: function () { currentModule = 'cards'; currentView = 'quiz'; if (quiz && quiz.mode === 'wrong') quiz = null; renderApp(); } },
      { label: '学习 · 题库', hint: 'bank', run: function () { currentModule = 'cards'; currentView = 'bank'; renderApp(); } },
      { label: '学习 · 学科向导', hint: 'help', run: function () { currentModule = 'cards'; currentView = 'help'; renderApp(); } },
      { label: '帮助导航', hint: 'appHelp', run: function () { openAppHelp('help-start'); } },
      { label: '知识网络', hint: 'network', run: function () { currentModule = 'network'; currentView = 'network'; renderApp(); } },
      { label: '错题本', hint: 'wrong', run: function () { currentModule = 'wrong'; currentView = 'wrong'; renderApp(); } },
      { label: '行动 · 专注链', hint: 'actFocus', run: function () { currentModule = 'act'; currentView = 'actFocus'; renderApp(); } },
      { label: '行动 · 归档', hint: '专注链 · 归档', run: function () { focusGoArchive(); } },
      { label: '行动 · 计划', hint: 'actPlan', run: function () { currentModule = 'act'; currentView = 'actPlan'; renderApp(); } },
      { label: '行动 · 习惯树', hint: 'actHabit', run: function () { currentModule = 'act'; currentView = 'actHabit'; renderApp(); } },
      { label: '行动 · 帮助', hint: 'actHelp', run: function () { currentModule = 'act'; currentView = 'actHelp'; renderApp(); } },
      { label: '里程碑', hint: 'mile', run: function () { currentView = 'mile'; renderApp(); } },
      { label: '统计', hint: 'statistics', run: function () { currentModule = 'cards'; currentView = 'statistics'; renderApp(); } },
      { label: '原理 · 知识库', hint: 'principle', run: function () { currentModule = 'cards'; currentView = 'principle'; renderApp(); } },
      { label: '设置', hint: 'settings', run: function () { currentModule = 'cards'; currentView = 'settings'; renderApp(); } }
    ];
  }

  function cmdFiltered() {
    const q = cmdQuery.trim().toLowerCase();
    const list = cmdItems();
    if (!q) return list;
    return list.filter(function (it) {
      return (it.label + ' ' + it.hint).toLowerCase().indexOf(q) >= 0;
    });
  }

  function closeCmdPalette() {
    if (cmdPalette) { cmdPalette.remove(); cmdPalette = null; }
    cmdQuery = '';
    cmdIndex = 0;
    const previous = cmdReturnFocus; cmdReturnFocus = null;
    if (previous && previous.isConnected && typeof previous.focus === 'function') previous.focus();
  }

  function runCmd(it) {
    closeCmdPalette();
    if (it && it.run) it.run();
    toast(it ? it.label : '');
  }

  function renderCmdList() {
    if (!cmdPalette) return;
    const list = cmdPalette.querySelector('.cmd-list');
    if (!list) return;
    list.innerHTML = '';
    const items = cmdFiltered();
    if (cmdIndex >= items.length) cmdIndex = Math.max(0, items.length - 1);
    items.forEach(function (it, i) {
      const row = el('button', 'cmd-item' + (i === cmdIndex ? ' active' : ''), '');
      row.type = 'button';
      row.appendChild(el('span', null, it.label));
      row.appendChild(el('span', 'muted cmd-hint', it.hint || ''));
      row.addEventListener('click', function () { runCmd(it); });
      list.appendChild(row);
    });
    if (!items.length) list.appendChild(el('div', 'cmd-empty', '没有匹配的命令，请换个关键词'));
  }

  function openCmdPalette() {
    if (cmdPalette) return;
    cmdReturnFocus = document.activeElement;
    cmdPalette = el('div', 'cmd-palette');
    const backdrop = el('div', 'map-modal-backdrop');
    backdrop.addEventListener('click', closeCmdPalette);
    cmdPalette.appendChild(backdrop);
    const box = el('div', 'cmd-box');
    const input = el('input', 'cmd-input');
    input.type = 'text';
    input.placeholder = '跳转模块 / 专注链 / 习惯树…';
    input.addEventListener('input', function () { cmdQuery = input.value; cmdIndex = 0; renderCmdList(); });
    input.addEventListener('keydown', function (e) {
      const items = cmdFiltered();
      if (e.key === 'ArrowDown') { e.preventDefault(); cmdIndex = Math.min(cmdIndex + 1, Math.max(0, items.length - 1)); renderCmdList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIndex = Math.max(cmdIndex - 1, 0); renderCmdList(); }
      else if (e.key === 'Enter') { e.preventDefault(); runCmd(items[cmdIndex]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCmdPalette(); }
    });
    box.appendChild(input);
    box.appendChild(el('div', 'cmd-list'));
    cmdPalette.appendChild(box);
    document.body.appendChild(cmdPalette);
    renderCmdList();
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 30);
  }

  // ---------------- 启动 ----------------
  async function initApp() {
    observeShellGeometry();
    observeModalViewport();
    const backupRecovered = await recoverDeviceBackupOnBoot();
    applyTheme();
    setupLinearSidebar();
    // T190 第 6 条：沉浸模式也归入全局外观偏好，启动时按保存值恢复，不再只在本次会话内有效。
    if (typeof loadAppearance === 'function' && loadAppearance().immersive) {
      document.body.classList.add('immersive');
    }
    setupSubjectDropdown();
    let saved = null;
    try { saved = localStorage.getItem(SUBJECT_KEY); } catch (e) {}
    setSubject(saved);
    migrateLegacy();
    return loadDBAsync().then(function () {
      if (!loadSession()) buildSession(0);
      currentView = 'home'; // 启动落仪表盘主页；「继续学习」一键进入上次学科
      currentModule = 'cards';
      renderApp();
      if (backupRecovered) toast('上次恢复未完成，已回退到恢复前数据');
      setTimeout(maybeShowCountdownPopup, 350);
      setTimeout(autoSyncOnLaunch, 1200); // 启动自动同步（等首屏渲染完成后再联网比对）
    });
  }

  initApp().catch(function (err) {
    const app = document.getElementById('app');
    app.textContent = err.message || '数据加载失败，请重新载入后重试';
    const retry = el('button', 'btn primary', '重新载入');
    retry.addEventListener('click', function () { location.reload(); }); app.appendChild(retry);
    const backup = el('button', 'btn', '下载恢复前副本');
    backup.addEventListener('click', function () {
      downloadDeviceRecoveryBackup().catch(function (error) { toast(error.message || '副本暂不可用，请稍后重试'); });
    }); app.appendChild(backup);
  });
  bootKatex(0);

  // ---------------- 自检钩子（?selftest=1 时全量渲染校验，供 tools/check_render.mjs 使用；正常使用零影响） ----------------
  (function maybeSelftest() {
    if (typeof location === 'undefined') return;
    let want = false;
    try { want = new URLSearchParams(location.search).has('selftest'); } catch (e) { return; }
    if (!want) return;
    window.__selftestReady = false;
    window.__selftestResult = null;

    function checkField(sid, id, field, str, holder, problems, stats) {
      if (typeof str !== 'string' || str.length === 0) return;
      stats.fields++;
      const el = document.createElement('div');
      holder.appendChild(el);
      renderTex(el, str);
      // KaTeX 渲染错误（throwOnError:false 时以 .katex-error 标记）
      const kerr = el.querySelectorAll('.katex-error').length;
      // 只检查「散文文本节点」：排除 .katex 子树（其 MathML <annotation> 含原始 TeX 源码，
      // textContent 必然包含 \frac/\text 等命令，属正常现象，不能据此判错）
      let prose = '';
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode()) !== null) {
        const pEl = n.parentElement;
        if (pEl && pEl.closest && pEl.closest('.katex')) continue;
        if (pEl && pEl.closest && pEl.closest('.codeblock')) continue; // 代码块内 **、\n 等是合法字面内容
        prose += n.textContent;
      }
      const litStar = /\*\*/.test(prose);
      // 散文中残留任意 \命令 都算未渲染（renderProse 只把 textbf/underline 等转 HTML，
      // 其余 \xxx 若漏进散文就是没被处理的 LaTeX）
      const litCmd = /\\([A-Za-z]+)/.test(prose);
      if (kerr || litStar || litCmd) {
        problems.push({ sid: sid, id: id, field: field, kerr: kerr, litStar: litStar, litCmd: litCmd, snippet: prose.slice(0, 80) });
      }
      holder.removeChild(el);
    }

    function run() {
      const subs = subjectList();
      const holder = document.createElement('div');
      holder.style.cssText = 'position:absolute;left:-99999px;top:0;';
      document.body.appendChild(holder);
      const problems = [];
      const stats = { cards: 0, fields: 0 };
      for (const sid of Object.keys(subs)) {
        const mod = subs[sid];
        const data = (mod.DATA || mod.data) || [];
        for (const c of data) {
          if (!c || !c.id) continue;
          stats.cards++;
          checkField(sid, c.id, 'title', c.title, holder, problems, stats);
          checkField(sid, c.id, 'front', c.front, holder, problems, stats);
          checkField(sid, c.id, 'back', c.back, holder, problems, stats);
        }
        const ex = mod.EXAMPLE || {};
        for (const id of Object.keys(ex)) {
          const arr = Array.isArray(ex[id]) ? ex[id] : [ex[id]];
          arr.forEach(function (e, i) {
            if (!e) return;
            checkField(sid, id, 'ex' + i + '.q', e.q, holder, problems, stats);
            checkField(sid, id, 'ex' + i + '.a', e.a, holder, problems, stats);
            checkField(sid, id, 'ex' + i + '.a2', e.a2, holder, problems, stats);
          });
        }
        const pf = mod.PITFALL || {};
        for (const id of Object.keys(pf)) checkField(sid, id, 'pitfall', pf[id], holder, problems, stats);
        const mn = mod.MNEM || {};
        for (const id of Object.keys(mn)) checkField(sid, id, 'mnem', mn[id], holder, problems, stats);
        const rel = mod.REL || {};
        for (const id of Object.keys(rel)) {
          const arr = Array.isArray(rel[id]) ? rel[id] : [];
          arr.forEach(function (r, i) {
            if (!r || typeof r !== 'object') return;
            checkField(sid, id, 'rel.tag[' + i + ']', r.tag, holder, problems, stats);
            checkField(sid, id, 'rel.note[' + i + ']', r.note, holder, problems, stats);
          });
        }
        // META[id][1] 是检索短语，会作为识别线索出现在提问与导图里，也要过同一条渲染管线。
        const meta = mod.META || {};
        for (const id of Object.keys(meta)) {
          const arr = Array.isArray(meta[id]) ? meta[id] : [meta[id]];
          arr.forEach(function (x, i) { checkField(sid, id, 'meta[' + i + ']', x, holder, problems, stats); });
        }
      }
      document.body.removeChild(holder);
      window.__selftestResult = {
        cards: stats.cards,
        fields: stats.fields,
        problems: problems
      };
      window.__selftestReady = true;
    }

    // 等 KaTeX 就绪（bootKatex 本地优先；最多等 15s）
    const t0 = Date.now();
    (function waitKatex() {
      if (typeof window.katex !== 'undefined' && window.katex.render) { run(); return; }
      if (Date.now() - t0 > 15000) { run(); return; }
      setTimeout(waitKatex, 120);
    })();
  })();
})();
