  const studyDomains = {
    数学与统计:['math3','stats'], 经济学:['econ','macro','metrics','games'],
    金融与会计:['mon','corp','inv','fsa','acct'], 计算机科学:['py','clang','cppl','java','js','rust','dsa','ai'],
    外国语言:['en','jp','kr','fr','es'], 人文与艺术:['poem','sishu','wujing','music'],
    心理与研究:['cognition','research'], 政治与公共事务:['politics','xingce','shenlun'], 职业与沟通:['interview','social']
  };
  const studyGoals = {
    金融硕士复试:['corp','inv','mon','macro','econ','stats','fsa','metrics','en','interview'],
    央行面试:['mon','macro','interview','stats','metrics','shenlun'],
    省考笔试:['xingce','shenlun','politics'], CFA:['inv','corp','fsa','mon','stats','econ','macro'],
    CPA:['acct','fsa','corp'], 考研统考:['math3','stats','politics','en'],
    编程实践:['py','clang','cppl','java','js','rust','ai','dsa'], 经典背诵:['poem','sishu','wujing']
  };
  function localStudy(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
  }
  function storeStudy(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); return true; }
    catch { warnStorageFailure(); return false; }
  }
  function readIntroductions() {
    const saved=localStudy('athena_read_v1_'+currentSubjectId,null);
    if (saved && typeof saved==='object' && !Array.isArray(saved)) return saved;
    const prior=subjectState(constructRead(),currentSubjectId);
    const result={};
    for (const [id,rec] of Object.entries(prior.cards||{})) {
      if (rec?.done?.[1] || rec?.phase>1) result[id]={at:0,gap:2};
    }
    return result;
  }

  // 已经研读的卡仍占新卡名额，按研读时间续接。未读部分保留原拓扑序。
  function resumeBatch(ordered, read, limit) {
    const seen=[], fresh=[];
    for(const id of ordered) (read[id] ? seen : fresh).push(id);
    seen.sort((a,b)=>read[a].at-read[b].at);
    return seen.concat(fresh).slice(0,Math.max(0,limit));
  }

  // 从现存记录计算短时穿插，撤回后无需回写研读记录。同一卡研读与评分只计一次。
  function recallSpacing(read,log,now) {
    const pending=Object.keys(read).filter(id=>read[id].gap<2 && now-read[id].at<90000);
    if (!pending.length) return read;
    const recent=new Map();
    for (const [id,m] of Object.entries(read)) if (m.at>now-90000 && m.at<=now) recent.set(id,m.at);
    for (const r of log?.revlogs || []) {
      if (!r || r.k!=='k' || r.t<=now-90000 || r.t>now || ![1,2,3,4].includes(r.r) ||
          log.revlogUndos?.[[r.t,r.cid,r.r].join('|')]) continue;
      recent.set(r.cid,Math.max(recent.get(r.cid)||0,r.t));
    }
    const out={...read};
    for (const id of pending) {
      let gap=0;
      for(const [other,t] of recent) if(other!==id && t>read[id].at && ++gap===2) break;
      if(gap>read[id].gap) out[id]={...read[id],gap};
    }
    return out;
  }

  // 入门路线只决定同样可学时的偏好。逐个提取目标的批内前置闭包，沿用原拓扑序。
  const courseStarts = {
    math3: ['lim23','lim23-q2','lim18','lim19','ext03','lim16','lim20','lim20-q2','lim21','lim21-q2','lim01','lim02','lim05','ext01','dr04'],
    kr: ['ys02','ys04','ys05','ys06','ys07','ys11','krrole','ys15','ys16','ys17','ys12','ys13','ys14','ys18','ys19','ys20']
  };
  function statsRoute(sid) {
    if (sid !== 'stats' || typeof window === 'undefined') return null;
    const route = window.ATHENA_STATS_ROUTE;
    return Array.isArray(route) && route.length ? route : null;
  }
  function courseOrder(ranked, rel, sid, resume = [], focus = []) {
    const route = statsRoute(sid);
    if (route) {
      // 只排列本批剩余卡。优先续学、显式重点及其前置，跳过已学/隐藏卡。
      // 课程顺序已在构建时验证，用户自建卡及新增前置按当前关系补入。
      const remaining = new Set(ranked), result = [];
      function take(id) {
        if (!remaining.delete(id)) return;
        for (const p of prereqOf(id,rel)) take(p);
        result.push(id);
      }
      for (const id of resume) take(id);
      for (const id of focus) take(id);
      for (const id of route) take(id);
      for (const id of ranked) take(id);
      return result;
    }
    if (!courseStarts[sid]) return ranked;
    const remaining = new Set(ranked), result = [];
    for (const target of [...resume,...focus,...courseStarts[sid]]) {
      if (!remaining.has(target)) continue;
      const path = new Set(), todo = [target];
      while (todo.length) {
        const id = todo.pop();
        if (!remaining.has(id) || path.has(id)) continue;
        path.add(id);
        for (const p of prereqOf(id,rel)) todo.push(p);
      }
      for (const id of ranked) if (path.has(id)) {
        remaining.delete(id);
        result.push(id);
      }
    }
    return result.concat([...remaining]);
  }

  // Work only with the remaining session. A read counts as exposure, never as a rating.
  function unifiedOrder(ids, rel, state, read, order, now = Date.now(), priority = [], sid = null, focus = []) {
    const review=[], fresh=[], ready=[], waiting=[], steps=[];
    for (const id of ids) {
      const phase=state(id);
      if (phase!=='new') (phase==='learning'||phase==='relearning'?steps:review).push(id);
      else if (!read[id]) fresh.push(id);
      else (read[id].gap>=2 || now-read[id].at>=90000 ? ready : waiting).push(id);
    }
    const byTime=(a,b)=>read[a].at-read[b].at;
    // Promote only strict ancestors already in the fresh pool. Stop at a prior exposure.
    const pool=new Set(fresh);
    const required=new Set();
    const stack=priority.filter(id=>pool.has(id));
    while(stack.length) {
      const id=stack.pop();
      if(required.has(id)) continue;
      required.add(id);
      for(const p of prereqOf(id,rel)) if(pool.has(p)) stack.push(p);
    }
    // 闭包包含所有批内未读前置。先分层再稳定分组，避免其他根节点拆散重点路径。
    const ranked=prereqOrder(fresh,rel,id=>!!read[id] || state(id)!=='new');
    const learn=ready.sort(byTime);
    const ordered = ranked.filter(id=>required.has(id)).concat(ranked.filter(id=>!required.has(id)));
    for (const id of courseOrder(ordered,rel,sid,[],focus)) learn.push(id);
    // 优先使用其他可学卡穿插。没有替代卡时仍可立即回忆。
    return steps.concat(order==='new'?learn.concat(review):review.concat(learn),waiting.sort(byTime));
  }
  function readingSteps(guide,back) {
    const steps = guide.steps || [];
    // 改写过的迁移核对由作者标明，普通推演的末步仍须显示。
    const compact = text => text.replace(/[\s。，、！？,.!?]/g,'');
    const transfer = (guide.transfer || []).map(compact);
    const seen = new Set();
    return steps.filter(([title,body]) => {
      if (guide.transfer && title === '迁移核对') return false;
      const key = compact(body);
      if (!key || seen.has(key) || compact(back).includes(key)) return false;
      seen.add(key);
      if (transfer.length && key.includes(transfer.join(''))) return false;
      return !transfer.some(text => key === text || (text.length > 2 && key.includes(text)));
    });
  }
  function introduceCard(id,wrap) {
    const sid=currentSubjectId;
    revealCurrent();
    wrap.classList.add('reading-now');
    const pre = wrap.querySelector('.trace-tab[data-group="前置"]');
    if (pre && pre.getAttribute('aria-expanded') !== 'true' && (REL[id] || []).filter(e=>isPrereqTag(e.tag)).length <= 2) pre.click();
    const guide=BASE_SUBJ?.GUIDED?.[id] || BASE_SUBJ?.PRACTICE?.[id];
    const original=BASE_SUBJ?.DATA?.find(f=>f.id===id);
    const current=DATA.find(f=>f.id===id);
    if (guide && original && original.front===current.front && original.back===current.back) {
      const details=el('details','study-guide');
      details.append(el('summary','','推演与迁移'));
      for (const [title,body] of readingSteps(guide,current.back)) {
        details.append(texEl('p','',title+' · '+body));
      }
      if (guide.transfer) {
        const task=el('details');
        task.append(texEl('summary','',guide.transfer[0]),texEl('p','',guide.transfer[1]));
        details.append(task);
      }
      if (details.childElementCount > 1) wrap.querySelector('.back').append(details);
    }
    const rating=wrap.querySelector('.rating');
    const done=el('button','btn primary finish-reading','已研读 · 继续');
    done.onclick=()=>{
      if (sid!==currentSubjectId || id!==deck[frontier] || !wrap.isConnected) return;
      const read=readIntroductions();
      for (const key of Object.keys(read)) {
        if (card(key)?.state!=='new') delete read[key];
        else read[key].gap++;
      }
      read[id]={at:Date.now(),gap:0};
      if (!storeStudy('athena_read_v1_'+sid,read)) return;
      presentedId = null;
      renderApp(); window.scrollTo(0,0);
    };
    rating.replaceChildren(done);
  }

  const filterSet=new Set();
  function courseFilters(root) {
    const tags=el('div','plan-tags');
    const apply=()=>{
      for(const group of root.querySelectorAll('.today-subject-group')) {
        for(const b of group.querySelectorAll('[data-course]')) {
          b.hidden=![...filterSet].every(k=>studyGoals[k].includes(b.dataset.course));
        }
        group.hidden=!group.querySelector('[data-course]:not([hidden])');
      }
      empty.hidden=!!root.querySelector('[data-course]:not([hidden])');
    };
    const empty=el('p','muted','没有同时符合这些标签的学科');
    for(const key of Object.keys(studyGoals)) {
      const b=el('button','btn small',key);
      b.setAttribute('aria-pressed',String(filterSet.has(key)));
      b.onclick=()=>{
        if(filterSet.has(key)) filterSet.delete(key); else filterSet.add(key);
        b.setAttribute('aria-pressed',String(filterSet.has(key))); apply();
      };
      tags.append(b);
    }
    root.append(tags,empty);
    return apply;
  }
  const planKey='athena_courses_v1';
  function planSubjects() {
    const ids=localStudy(planKey,[]);
    return Array.isArray(ids)?[...new Set(ids.filter(id=>subjectList()[id]))]:[];
  }
  const budgetKey='athena_budget_v1';
  function courseBudget() {
    const b=localStudy(budgetKey,{});
    return {minutes:Number.isInteger(b.minutes)&&b.minutes>0&&b.minutes<=1440?b.minutes:60,
      courses:b.courses && typeof b.courses==='object'?b.courses:{}};
  }
  function dailyTargets(ids, budget, day) {
    const weights=ids.map(id=>{
      const c=budget.courses[id]||{};
      const days=(Date.parse(c.date)-Date.parse(day))/86400000;
      const urgency=days>=0 && days<=30 ? 1+(30-days)/30 : 1;
      return ([1,2,3].includes(c.weight)?c.weight:1)*urgency;
    });
    const total=weights.reduce((sum,w)=>sum+w,0);
    const exact=weights.map(w=>budget.minutes*w/total);
    const parts=exact.map(Math.floor);
    const order=ids.map((_,i)=>i).sort((i,j)=>(exact[j]-parts[j])-(exact[i]-parts[i]));
    const extra=budget.minutes-parts.reduce((sum,p)=>sum+p,0);
    for(const i of order.slice(0,extra)) parts[i]++;
    return Object.fromEntries(ids.map((id,i)=>[id,parts[i]]));
  }
  function planBudgetEditor(selected,rows) {
    const budget=courseBudget();
    const box=el('div','course-budget');
    const label=el('label','','每日分钟');
    const minutes=el('input');
    minutes.type='number';minutes.min='1';minutes.max='1440';minutes.value=budget.minutes;
    label.append(minutes);
    const grid=el('div','budget-lines');
    function refresh(){
      const targets=dailyTargets([...selected],budget,todayStr());
      for(const output of grid.querySelectorAll('output')) {
        const id=output.dataset.id;
        const used=rows.find(r=>r.sid===id)?.min||0;
        output.textContent=used+' / '+targets[id]+' 分';
      }
    }
    function save(){storeStudy(budgetKey,budget);refresh();}
    minutes.onchange=()=>{
      if(minutes.value && minutes.validity.valid) budget.minutes=Number(minutes.value);
      minutes.value=budget.minutes;save();
    };
    box.append(label,contextHelp('help-budget'),grid);
    function draw(){
      grid.replaceChildren();
      for(const id of selected) {
        const course=subjectList()[id];
        const config=budget.courses[id]||{weight:1,date:''};
        const row=el('div','budget-course');
        const output=el('output');output.dataset.id=id;
        const weight=el('select');
        weight.setAttribute('aria-label',course.name+'优先级');
        for(const [i,name] of ['常规','重点','优先'].entries()) weight.add(new Option(name,i+1));
        weight.value=config.weight||1;
        const date=el('input');date.type='date';date.value=config.date||'';
        date.setAttribute('aria-label',course.name+'目标日');
        date.onchange=weight.onchange=()=>{
          budget.courses[id]={weight:Number(weight.value),date:date.value};save();
        };
        row.append(el('strong','',course.short),output,weight,date);
        grid.append(row);
      }
      box.hidden=!selected.size;
      refresh();
    }
    return {box,draw};
  }
  function chooseCourse(ids,rows,after,budget={minutes:60,courses:{}},day='') {
    const targets=dailyTargets(ids,budget,day);
    const i=ids.indexOf(after)+1;
    const round=ids.slice(i).concat(ids.slice(0,i)).filter(id=>id!==after);
    function score(id) {
      const r=rows.find(row=>row.sid===id);
      const left=targets[id] ? 1-(r?.min||0)/targets[id] : -1;
      return (r?.due>0?10000:0)+left+targets[id]/1000000;
    }
    return round.sort((a,b)=>score(b)-score(a))[0];
  }


  function studyPlanner(rows) {
    const box=el('details','today-subjects plan-box');
    const summary=el('summary');
    const selected=new Set(planSubjects());
    const editor=planBudgetEditor(selected,rows);
    const presets=el('div','plan-tags');
    const grid=el('div','plan-grid');
    const start=el('button','btn primary plan-start','开始计划');
    const refresh=()=>{
      editor.draw();
      summary.textContent='跨科学习计划'+(selected.size?' · '+selected.size+' 科':'');
      start.disabled=selected.size<2;
      for(const b of grid.children) b.setAttribute('aria-pressed',String(selected.has(b.dataset.sid)));
    };
    const update=()=>{ storeStudy(planKey,[...selected]); refresh(); };
    for (const [label,list] of Object.entries({...studyGoals,清空:[]})) {
      const b=el('button','btn small',list.length?'＋ '+label:label);
      b.onclick=()=>{ if(!list.length) selected.clear(); else list.forEach(id=>selected.add(id)); update(); };
      presets.append(b);
    }
    for (const ids of Object.values(studyDomains)) for(const sid of ids) {
      if (!subjectList()[sid]) continue;
      const b=el('button','btn small',subjectList()[sid].short);
      b.dataset.sid=sid;
      b.onclick=()=>{ if(selected.has(sid)) selected.delete(sid); else selected.add(sid); update(); };
      grid.append(b);
    }
    start.onclick=()=>{
      if (!storeStudy(planKey,[...selected])) return;
      sessionStorage.setItem(planKey,'on');
      homeOpenSubject(chooseCourse([...selected],rows,null,courseBudget(),todayStr()),'learn');
    };
    const option=el('label','plan-rotate');
    const rotate=el('input');
    rotate.type='checkbox';
    rotate.checked=localStudy('athena_rotate_v1',false)===true;
    rotate.onchange=()=>storeStudy('athena_rotate_v1',rotate.checked);
    option.append(rotate,document.createTextNode('每次评分后轮换学科'));
    refresh();box.append(summary,presets,grid,editor.box,option,start,contextHelp('help-path'));return box;
  }
  function plannedNext() {
    if(!pendingAdvance || !localStudy('athena_rotate_v1',false) || sessionStorage.getItem(planKey)!=='on') return null;
    const ids=planSubjects();
    if(ids.length<2 || !ids.includes(currentSubjectId)) return null;
    return chooseCourse(ids,homeSubjectRows(),currentSubjectId,courseBudget(),todayStr());
  }
  function showPlanBar(app) {
    const ids=planSubjects();
    if(ids.length<2 || !ids.includes(currentSubjectId) || sessionStorage.getItem(planKey)!=='on') return;
    const next=chooseCourse(ids,homeSubjectRows(),currentSubjectId,courseBudget(),todayStr());
    const bar=el('div','plan-bar');
    const jump=el('button','btn small','下一科 · '+subjectList()[next].short+' →');
    jump.onclick=()=>homeOpenSubject(next,'learn');
    const stop=el('button','btn small','退出计划');
    stop.onclick=()=>{ sessionStorage.removeItem(planKey);renderApp(); };
    bar.append(el('strong','',ids.length+' 科联学'),jump,stop); app.append(bar);
  }
