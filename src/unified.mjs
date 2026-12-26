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

  // Work only with the remaining session. A read counts as exposure, never as a rating.
  function unifiedOrder(ids, rel, state, read, order, now = Date.now()) {
    const review=[], fresh=[], ready=[], waiting=[], steps=[];
    for (const id of ids) {
      const phase=state(id);
      if (phase!=='new') (phase==='learning'||phase==='relearning'?steps:review).push(id);
      else if (!read[id]) fresh.push(id);
      else (read[id].gap>=2 || now-read[id].at>=90000 ? ready : waiting).push(id);
    }
    const byTime=(a,b)=>read[a].at-read[b].at;
    const learn=ready.sort(byTime).concat(prereqOrder(fresh,rel,id=>!!read[id] || state(id)!=='new'),waiting.sort(byTime));
    return steps.concat(order==='new'?learn.concat(review):review.concat(learn));
  }
  function introduceCard(id,wrap) {
    const sid=currentSubjectId;
    revealCurrent();
    wrap.classList.add('reading-now');
    const guide=BASE_SUBJ?.GUIDED?.[id] || BASE_SUBJ?.PRACTICE?.[id];
    const original=BASE_SUBJ?.DATA?.find(f=>f.id===id);
    const current=DATA.find(f=>f.id===id);
    if (guide && original && original.front===current.front && original.back===current.back) {
      const details=el('details','study-guide');
      details.append(el('summary','','推演与迁移'));
      for (const [title,body] of guide.steps||[]) {
        if (!guide.transfer || !body.includes(guide.transfer[0])) details.append(texEl('p','',title+' · '+body));
      }
      if (guide.transfer) {
        const task=el('details');
        task.append(texEl('summary','',guide.transfer[0]),texEl('p','',guide.transfer[1]));
        details.append(task);
      }
      wrap.querySelector('.back').append(details);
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
  function chooseCourse(ids, rows, after) {
    const i=ids.indexOf(after)+1;
    const round=ids.slice(i).concat(ids.slice(0,i)).filter(id=>id!==after);
    return round.find(id=>rows.some(r=>r.sid===id && r.due>0)) || round[0];
  }
  function studyPlanner(rows) {
    const box=el('details','today-subjects plan-box');
    const summary=el('summary');
    const selected=new Set(planSubjects());
    const presets=el('div','plan-tags');
    const grid=el('div','plan-grid');
    const start=el('button','btn primary plan-start','开始计划');
    const refresh=()=>{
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
      homeOpenSubject(chooseCourse([...selected],rows),'learn');
    };
    const option=el('label','plan-rotate');
    const rotate=el('input');
    rotate.type='checkbox';
    rotate.checked=localStudy('athena_rotate_v1',false)===true;
    rotate.onchange=()=>storeStudy('athena_rotate_v1',rotate.checked);
    option.append(rotate,document.createTextNode('每次评分后轮换学科'));
    refresh();box.append(summary,presets,grid,option,start,contextHelp('help-path'));return box;
  }
  function plannedNext() {
    if(!pendingAdvance || !localStudy('athena_rotate_v1',false) || sessionStorage.getItem(planKey)!=='on') return null;
    const ids=planSubjects();
    if(ids.length<2 || !ids.includes(currentSubjectId)) return null;
    return chooseCourse(ids,homeSubjectRows(),currentSubjectId);
  }
  function showPlanBar(app) {
    const ids=planSubjects();
    if(ids.length<2 || !ids.includes(currentSubjectId) || sessionStorage.getItem(planKey)!=='on') return;
    const next=chooseCourse(ids,homeSubjectRows(),currentSubjectId);
    const bar=el('div','plan-bar');
    const jump=el('button','btn small','下一科 · '+subjectList()[next].short+' →');
    jump.onclick=()=>homeOpenSubject(next,'learn');
    const stop=el('button','btn small','退出计划');
    stop.onclick=()=>{ sessionStorage.removeItem(planKey);renderApp(); };
    bar.append(el('strong','',ids.length+' 科联学'),jump,stop); app.append(bar);
  }
