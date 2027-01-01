  // 只读投影。计划不持有卡片、评分或排期。
  function recallAt(c, at) {
    if (!c || c.state === 'new' || !(c.stab > 0) || !Number.isFinite(c.stab)) return null;
    const last = c.lastR || (Array.isArray(c.hist) ? c.hist.at(-1)?.t : null);
    return Number.isFinite(last) && last > 0 ? fsrsRetention(Math.max(0, at-last)/DAY, c.stab) : null;
  }
  function recallText(pct) { return pct == null ? '—' : Math.round(pct)+'%'; }

  function subjectIndicators(ids, cards, sid, now, date, retention) {
    const end = date ? new Date(date+'T23:59:59').getTime() : NaN;
    const predict = end >= now;
    let learned=0, total=0, known=0, sum=0, low=0, high=0;
    const stability=[];
    for (const id of ids) {
      const w=masteryWeight(id,sid), c=cards[id];
      total+=w;
      if (!c || c.state==='new') continue;
      learned++;
      const r=recallAt(c,now);
      if (r==null) continue;
      known+=w;
      sum+=r*w;
      stability.push(c.stab);
      if (!predict) continue;
      const held=recallAt(c,end);
      low+=held*w;
      // 没有长期排期的步进卡仅估计自然保持，不假造毕业时间。
      high+=w*(c.state==='review' && c.due>0 && c.lastR>0 && Number.isFinite(c.diff)
        ? simulateExamRetention(c,0,retention,end,now) : held);
    }
    stability.sort((a,b)=>a-b);
    const n=stability.length;
    return {learned, size:ids.length, progress:100*learned/(ids.length||1),
      memory:known ? 100*sum/known : null,
      median:n ? (stability[(n-1)>>1]+stability[n>>1])/2 : null,
      stability, low:predict && total ? 100*low/total : null,
      high:predict && total ? 100*high/total : null};
  }

  function planDay(log,day) {
    const fresh=new Set(), review=new Set();
    const start=new Date(day+'T00:00:00'), next=new Date(start);
    next.setDate(next.getDate()+1);
    for (const r of log?.revlogs||[]) {
      if (r?.k!=='k'||!(r.t>=+start && r.t<+next)||![1,2,3,4].includes(r.r)||
          log.revlogUndos?.[[r.t,r.cid,r.r].join('|')]) continue;
      if (r.st===0) fresh.add(r.cid);
      else review.add(r.cid);
    }
    for (const id of fresh) review.delete(id);
    return {fresh:fresh.size,review:review.size};
  }

  function planAverage(rows,key) {
    let sum=0, weights=0;
    for (const row of rows) if (Number.isFinite(row[key])) {
      sum+=row[key]*row.weight;
      weights+=row.weight;
    }
    return weights ? sum/weights : null;
  }

  function readinessText(row,date) {
    if (!date) return '未设日期';
    if (row.distant) return '目标日过远';
    if (date<todayStr()) return '已结束';
    if (row.low==null || row.high==null) return '—';
    return recallText(row.low)+'～'+recallText(row.high);
  }

  const plansKey='athena_plans_v1', runningKey='athena_running_plan_v1';
  function planPref(db,key,g) {
    const s=db?.settings||{};
    const scope=key==='dailyNew' && g.scope?.[key] ? g.scope : s.prefScope;
    return prefResolveValue(key,s[key],g[key],scope);
  }
  function planSubjectDB(sid) {
    return sid===currentSubjectId && DB ? DB : localStudy(sid+'_formula_srs_v1',{});
  }
  function emptyPlan() {
    const id=typeof crypto!=='undefined' && crypto.randomUUID ? crypto.randomUUID()
      : 'p'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    return {id,name:'学习计划',purpose:'系统学习',date:'',
      minutes:60,fresh:10,review:null,rotate:false,mode:'等权',subjects:[]};
  }
  // 只给实际修改过的字段递增版本。切换首页选项不产生云端改动。
  function planChanges(before,next) {
    const old=new Map(before.items.map(p=>[p.id,p]));
    const deleted=new Set(before.deleted||[]);
    const items=next.items.map(p=>{
      const prior=old.get(p.id);
      old.delete(p.id);
      const versions={...prior?.versions};
      for (const group of planGroups()) {
        const key=group[0];
        if (!prior && ['studyMask','reserve'].includes(key) && p[key]===undefined) continue;
        if (!prior || group.some(k=>JSON.stringify(prior[k])!==JSON.stringify(p[k]))) {
          versions[key]=(versions[key]||0)+1;
        }
      }
      return Object.keys(versions).length ? {...p,versions} : p;
    });
    for (const id of old.keys()) deleted.add(id);
    return {selected:next.selected,items,deleted:[...deleted].sort()};
  }

  function savePlans(next,base) {
    const current=planBook();
    if (!current || (base && JSON.stringify(base)!==JSON.stringify(current))) {
      toast('计划已在其他设备或标签页更新，请取消编辑后重新核对');
      return false;
    }
    const book=planChanges(current,next);
    if (!validPlanBook(book,Object.keys(subjectList()))) { toast('请核对计划名称、日期、科目和目标'); return false; }
    const saved=storeStudy(plansKey,book) && JSON.stringify(localStudy(plansKey,null))===JSON.stringify(book);
    if (saved && typeof scheduleSyncPush==='function' &&
        (JSON.stringify(book.items)!==JSON.stringify(current.items) || book.deleted.length!==(current.deleted||[]).length)) scheduleSyncPush();
    return saved;
  }
  function planBook() {
    let existing;
    try { existing=JSON.parse(localStorage.getItem(plansKey)??'null'); } catch { return null; }
    if (existing!==null) return validPlanBook(existing,Object.keys(subjectList())) ? existing : null;
    const ids=planSubjects(), book={selected:'',items:[]};
    if (!ids.length) return book;
    const budget=courseBudget(), g=loadGlobalPrefs(), names=new Set(), dates=new Set();
    const p=emptyPlan();
    p.id='legacy';
    p.minutes=budget.minutes;
    p.rotate=localStudy('athena_rotate_v1',false)===true;
    p.mode='自定义';
    p.fresh=0;
    for (const sid of ids) {
      const db=planSubjectDB(sid), c=budget.courses[sid];
      p.subjects.push({sid,weight:[1,2,3].includes(c?.weight)?c.weight:1});
      p.fresh=Math.min(Number.MAX_SAFE_INTEGER,p.fresh+dailyNewLimit(planPref(db,'dailyNew',g)));
      names.add(planPref(db,'goalTitle',g));
      for (const date of [c?.date,planPref(db,'examDate',g)]) if (validPlanDate(date) && date) dates.add(date);
    }
    if (names.size===1) p.name=[...names][0] || p.name;
    if (dates.size===1) p.date=[...dates][0];
    if (names.size>1 || dates.size>1) p.conflict=true;
    book.selected=p.id;
    book.items.push(p);
    // 无版本旧设置作为版本零参与合并，不能覆盖已同步的新编辑。
    if (!validPlanBook(book,Object.keys(subjectList())) || !storeStudy(plansKey,book)) return null;
    return book;
  }
  function runningPlan() {
    const id=sessionStorage.getItem(runningKey);
    if (!id) return null;
    return planBook()?.items.find(p=>p.id===id && p.subjects.some(s=>s.sid===currentSubjectId))||null;
  }
  function planBudget(p,amount=p.minutes) {
    return {minutes:amount,courses:Object.fromEntries(p.subjects.map(s=>[s.sid,s]))};
  }
  function planRows(p,homeRows,only=null) {
    const ids=p.subjects.map(s=>s.sid), now=Date.now(), g=loadGlobalPrefs(), day=todayStr();
    const split=amount=>dailyTargets(ids,planBudget(p,amount),day);
    const times=split(p.minutes), news=split(p.fresh), reviews=split(p.review||0);
    const spent=new Map(homeRows.map(r=>[r.sid,r.min]));
    const remaining=Math.max(0,p.minutes-ids.reduce((n,id)=>n+spent.get(id),0));
    const unused=id=>Math.max(0,times[id]-spent.get(id));
    const available=ids.reduce((n,id)=>n+unused(id),0);
    const cal=forecastCalendar(p,day);
    return p.subjects.filter(x=>!only || x.sid===only).map(({sid,weight})=>{
      const db=planSubjectDB(sid), active=subjectActiveCardIds(sid,db)||{};
      const row=homeRows.find(r=>r.sid===sid);
      const keys=Object.keys(active), fdr=planPref(db,'fdr',g);
      const retention=Number.isFinite(fdr) && fdr>=.8 && fdr<=.98 ? fdr : .9;
      const metrics=subjectIndicators(keys,db.cards||{},sid,now);
      const done=planDay(db.log,day);
      const course={...metrics,...done,sid,weight,retention,minutes:times[sid],min:row.min,due:row.due,
        todayMinutes:available ? unused(sid)*remaining/available : 0,
        newGoal:news[sid],reviewGoal:p.review==null ? null : reviews[sid],
        cap:dailyNewLimit(planPref(db,'dailyNew',g))};
      const repairs=new Set(db.cards ? repairRead(sid,db).map(x=>x.id) : []);
      const outlook=projectCourse(cal,course,db,keys,repairs,retention,now,id=>masteryWeight(id,sid));
      return {...course,...outlook};
    });
  }

  function planButton(label,action,style='btn small') {
    const button=el('button',style,label);
    button.type='button';
    button.onclick=action;
    return button;
  }

  function startPlan(p,sid) {
    sessionStorage.setItem(runningKey,p.id);
    const ids=p.subjects.map(s=>s.sid);
    homeOpenSubject(sid||chooseCourse(ids,homeSubjectRows(),null,planBudget(p),todayStr()),'learn',true);
  }

  function planCourseLabel(sid) {
    const label=el('strong','plan-course-name');
    const url=subjectIconUrl(sid);
    if (url) {
      const img=el('img');
      img.src=url;
      img.alt='';
      label.append(img);
    }
    label.append(subjectList()[sid].short);
    return label;
  }

  function studyPlanner(rows) {
    const box=el('section','today-subjects plan-box');
    const book=planBook();
    if (!book) {
      box.append(el('p','','计划配置无法读取，原数据已保留。请从完整设备备份恢复。'));
      return box;
    }
    const active=book.items.find(p=>p.id===book.selected);
    function redraw() { renderApp(); }
    function commit(next) {
      if (!savePlans(next,book)) return false;
      if (sessionStorage.getItem(runningKey)!==next.selected) sessionStorage.removeItem(runningKey);
      redraw();
      return true;
    }
    function edit(plan) {
      openPlanEditor(plan,book,commit,redraw);
    }
    if (!active) {
      box.append(planButton('创建学习计划',()=>edit(emptyPlan()),'btn plan-create'),
        el('span','muted','统一安排目标日期和每日学习量'));
      return box;
    }
    const top=el('div','plan-tools');
    const select=el('select');
    select.setAttribute('aria-label','切换学习计划');
    for (const p of book.items) select.add(new Option(p.name,p.id));
    select.value=active.id;
    select.onchange=()=>{if(!commit({...book,selected:select.value})) select.value=active.id;};
    const editButton=planButton('编辑',()=>edit(active)), create=planButton('新建',()=>edit(emptyPlan()));
    editButton.prepend(icon('pencil'));
    create.prepend(icon('plus'));
    const picker=el('div','plan-switch');
    picker.append(icon('layers'),select,icon('chevron'));
    top.append(picker,editButton,create,contextHelp('help-budget'));
    const meta=el('div','plan-meta');
    meta.append(el('span','plan-purpose',active.purpose),icon('calendar'),active.date||'无截止日期');
    if (active.rotate) meta.append(icon('refresh'),'自动轮换');
    box.append(top,meta);
    if (active.conflict) box.append(el('p','','各科原目标不一致，请编辑并确认统一名称和日期。原设置已保留。'));
    const subjects=planRows(active,rows);
    const sum=k=>subjects.reduce((a,r)=>a+r[k],0);
    const mean=k=>planAverage(subjects,k);
    const next=chooseCourse(active.subjects.map(s=>s.sid),rows,null,planBudget(active),todayStr());
    const due=sum('due'), left=Math.max(0,active.fresh-sum('fresh'));
    const today=el('section','plan-today'), goals=el('div','plan-goals');
    const work=el('div','plan-next');
    const go=planButton('继续计划学习 · '+subjectList()[next].short,()=>startPlan(active,next),'btn primary plan-start');
    go.append(icon('chevron'));
    work.append(el('strong','','待复习 '+due+' 张 · 剩余新学 '+left+' 张'),go);
    today.append(work,goals);
    box.append(today);
    const goal=(label,key,done,target,unit)=>{
      const line=el('div','plan-goal'), title=el('span','');
      title.append(icon(key),label);
      const count=el('span','plan-count');
      count.append(el('strong','',done),target==null?' 张 · 全部到期':' / '+target+unit);
      const bar=el('progress');
      bar.max=Math.max(1,target??(done+due));
      bar.value=target===0 ? 0 : Math.min(bar.max,done);
      bar.setAttribute('aria-label',label);
      if (target==null) bar.setAttribute('aria-valuetext','已复习 '+done+' 张，待复习 '+due+' 张');
      line.append(title,count,bar);
      goals.append(line);
    };
    goal('新学','layers',sum('fresh'),active.fresh,' 张');
    goal('复习','refresh',sum('review'),active.review,' 张');
    goal('用时','clock',sum('min'),active.minutes,' 分');
    const progress=el('section','plan-progress');
    const stats=el('div','plan-summary');
    stats.append(el('strong','','计划进展'),el('span','','已学 '+recallText(mean('progress'))),
      el('span','','掌握度 '+recallText(mean('memory'))));
    progress.append(stats,readinessPanel(active,subjects),planForecast(active,subjects));
    box.append(progress);
    const group=el('details','plan-courses'), list=el('div','plan-list');
    const heading=el('summary','');
    heading.append(icon('layers'),'计划科目',el('span','plan-badge',subjects.length),icon('chevron'));
    group.append(heading,list);
    for (const row of subjects) {
      const b=planButton('',()=>startPlan(active,row.sid),'plan-subject');
      const label=planCourseLabel(row.sid);
      label.append(el('small','muted',recallText(100*row.weight/sum('weight'))));
      b.append(label,
        el('span','','待复习 '+row.due+' 张 · 新学 '+row.fresh+'/'+row.newGoal),
        el('small','muted','进度 '+recallText(row.progress)+' · 掌握 '+recallText(row.memory)+' · 已用 '+row.min+'/'+row.minutes+' 分'));
      if (row.cap<row.newGoal) b.append(el('small','','科目上限 '+row.cap+' 张，低于分配目标 '+(row.newGoal-row.cap)+' 张'));
      list.append(b);
    }
    box.append(group);
    return box;
  }

  function plannedNext() {
    if (!pendingAdvance) return null;
    const p=runningPlan();
    if (!p?.rotate || p.subjects.length<2) return null;
    return chooseCourse(p.subjects.map(s=>s.sid),homeSubjectRows(),currentSubjectId,planBudget(p),todayStr());
  }
  // 计划可在另一设备或标签页变更。只换学习栏，保留当前题、输入框和翻面状态。
  function refreshRunningPlan() {
    const prior=document.querySelector('.plan-bar');
    if (prior) showPlanBar(prior.parentElement,prior);
  }
  function showPlanBar(app,prior=null) {
    const p=runningPlan();
    if (!p) {
      if (prior) {
        prior.remove();
        sessionStorage.removeItem(runningKey);
      }
      return;
    }
    const bar=el('div','plan-bar');
    const ids=p.subjects.map(s=>s.sid);
    const day=todayStr();
    const row={...planDay(DB.log,day),newGoal:dailyTargets(ids,planBudget(p,p.fresh),day)[currentSubjectId],
      reviewGoal:p.review==null ? null : dailyTargets(ids,planBudget(p,p.review),day)[currentSubjectId]};
    bar.append(el('strong','',p.name+' · 新学 '+row.fresh+'/'+row.newGoal+' · 复习 '+row.review+'/'+(row.reviewGoal??'到期')));
    if (ids.length>1) {
      const next=chooseCourse(ids,homeSubjectRows(),currentSubjectId,planBudget(p),todayStr());
      bar.append(planButton('下一科 · '+subjectList()[next].short+' →',()=>startPlan(p,next)));
    }
    bar.append(planButton('退出计划',()=>{ sessionStorage.removeItem(runningKey);renderApp(); }));
    if (prior) prior.replaceWith(bar);
    else app.append(bar);
  }
