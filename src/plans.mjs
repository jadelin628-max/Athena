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
      box.replaceChildren(planEditor(plan,book,commit,redraw));
    }
    if (!active) {
      const details=el('details');
      details.append(el('summary','','创建学习计划'),planEditor(emptyPlan(),book,commit,redraw));
      box.append(details);
      return box;
    }
    const top=el('div','plan-tools');
    const select=el('select');
    select.setAttribute('aria-label','切换学习计划');
    for (const p of book.items) select.add(new Option(p.name,p.id));
    select.value=active.id;
    select.onchange=()=>{if(!commit({...book,selected:select.value})) select.value=active.id;};
    top.append(select,planButton('编辑',()=>edit(active)),planButton('新建',()=>edit(emptyPlan())),contextHelp('help-budget'));
    box.append(top,el('p','muted',active.purpose+' · '+(active.date||'无截止日期')+(active.rotate?' · 自动轮换':'')));
    if (active.conflict) box.append(el('p','','各科原目标不一致，请编辑并确认统一名称和日期。原设置已保留。'));
    const subjects=planRows(active,rows);
    const sum=k=>subjects.reduce((a,r)=>a+r[k],0);
    const mean=k=>planAverage(subjects,k);
    const range=readinessText({low:mean('low'),high:mean('high'),distant:subjects[0]?.distant},active.date);
    const stats=el('div','plan-summary');
    const count=subjects.filter(r=>r.memory!=null).length;
    const metric=(name,value)=>{
      const cell=el('div');
      cell.append(el('span','muted',name),el('strong','',value));
      stats.append(cell);
    };
    metric('学习进度',recallText(mean('progress')));
    metric('掌握度 · '+count+'/'+subjects.length+' 科',recallText(mean('memory')));
    metric('目标准备度',range);
    box.append(stats);
    const detail=readinessSummary(subjects);
    if (detail) box.append(el('p','muted plan-readiness',detail));
    box.append(el('strong','','今日计划'));
    const goal=(label,done,target,unit)=>{
      const line=el('div','plan-goal');
      const bar=el('progress');
      bar.max=Math.max(1,target);
      bar.value=target ? Math.min(target,done) : 0;
      bar.setAttribute('aria-label',label);
      line.append(el('span','',label),bar,el('span','',done+' / '+target+unit));
      box.append(line);
    };
    goal('新学',sum('fresh'),active.fresh,' 张');
    if (active.review==null) box.append(el('div','plan-goal','复习　已完成 '+sum('review')+' 张 · 目标为全部到期'));
    else goal('复习',sum('review'),active.review,' 张');
    goal('时间',sum('min'),active.minutes,' 分');
    box.append(el('p','muted','待复习 '+sum('due')+' 张'));
    const list=el('div','plan-list');
    for (const row of subjects) {
      const b=planButton('',()=>startPlan(active,row.sid),'plan-subject');
      const pct=recallText(100*row.weight/sum('weight'));
      b.append(el('strong','',subjectList()[row.sid].short+' · '+pct),
        el('span','','进度 '+recallText(row.progress)+'　掌握 '+recallText(row.memory)+'　准备 '+readinessText(row,active.date)),
        el('small','muted','新学 '+row.fresh+'/'+row.newGoal+'　复习 '+row.review+'/'+(row.reviewGoal??'全部到期')+'　'+row.min+'/'+row.minutes+' 分'));
      if (row.cap<row.newGoal) b.append(el('small','','本科上限 '+row.cap+' 张，低于分配目标 '+(row.newGoal-row.cap)+' 张'));
      list.append(b);
    }
    box.append(list,planForecast(active,subjects),planButton('继续计划学习',()=>startPlan(active),'btn primary plan-start'));
    return box;
  }

  function planEditor(source,book,commit,cancel) {
    const p=JSON.parse(JSON.stringify(source)), ids=new Map(p.subjects.map(s=>[s.sid,s.weight]));
    const form=el('form','plan-editor course-budget');
    const fields=el('div','plan-fields'), grid=el('div','plan-grid'), tags=el('div','plan-tags');
    const lines=el('div','budget-lines'), footer=el('div','plan-tools');
    function field(label,key,type,options) {
      const wrap=el('label','',label);
      const input=el(options?'select':'input');
      if (options) for (const value of options) input.add(new Option(value,value));
      else input.type=type;
      input.name=key;
      input.value=p[key]??'';
      if (type==='number') {
        input.min=key==='minutes'?1:0;
        input.max=key==='minutes'?1440:Number.MAX_SAFE_INTEGER;
        input.step=1;
      }
      input.required=!['date','review'].includes(key);
      input.onchange=()=>{
        p[key]=type==='number' ? (input.value===''?null:input.valueAsNumber) : input.value.trim();
        if (key==='mode' && p.mode==='等权') for (const sid of ids.keys()) ids.set(sid,1);
        if (['mode','minutes','fresh','review'].includes(key) && input.validity.valid) draw();
      };
      wrap.append(input); fields.append(wrap);
      return input;
    }
    const name=field('计划名称','name','text'); name.maxLength=40;
    const purpose=field('学习目的','purpose',null,['系统学习','考试备考','长期保持']);
    field('统一目标日期','date','date');
    field('每日分钟','minutes','number');
    field('每日新学目标','fresh','number');
    field('每日复习目标','review','number').placeholder='全部到期';
    field('权重方式','mode',null,['等权','考试分值','自定义']);
    const rotate=el('label','plan-rotate'), cb=el('input'); cb.type='checkbox'; cb.checked=p.rotate;
    rotate.append(cb,document.createTextNode('每次评分后轮换学科'));
    const save=el('button','btn primary','保存'); save.type='submit';
    function draw() {
      lines.replaceChildren();
      save.disabled=!ids.size;
      for (const b of grid.children) b.setAttribute('aria-pressed',String(ids.has(b.dataset.sid)));
      p.subjects=Array.from(ids,([sid,weight])=>({sid,weight}));
      const allocation=k=>dailyTargets([...ids.keys()],planBudget(p,p[k]||0),todayStr());
      const minutes=allocation('minutes'), fresh=allocation('fresh'), review=allocation('review');
      for (const [sid,weight] of ids) {
        const sub=subjectList()[sid];
        const row=el('div','budget-course'), w=el('input');
        w.type='number'; w.value=weight; w.min=1; w.max=Number.MAX_SAFE_INTEGER; w.required=true;
        w.disabled=p.mode==='等权';
        w.setAttribute('aria-label',sub.name+(p.mode==='考试分值'?'分值':'权重'));
        w.onchange=()=>{ if (w.validity.valid) { ids.set(sid,w.valueAsNumber); draw(); } };
        const used=homeSubjectRowsCache.find(r=>r.sid===sid)?.min||0;
        row.append(el('strong','',sub.short),w,el('span','','新学 '+fresh[sid]+' · 复习 '+(p.review==null?'到期':review[sid])),
          el('output','',used+' / '+minutes[sid]+' 分'));
        lines.append(row);
      }
    }
    const homeSubjectRowsCache=homeSubjectRows();
    for (const [label,list] of Object.entries({...studyGoals,清空:[]})) {
      tags.append(planButton(list.length?'＋ '+label:label,()=>{
        if (!list.length) ids.clear();
        if (!ids.size && list.length && p.name==='学习计划') {
          name.value=p.name=label;
          if (!['经典背诵','编程实践'].includes(label)) purpose.value=p.purpose='考试备考';
        }
        for (const sid of list) if (subjectList()[sid] && !ids.has(sid)) ids.set(sid,1);
        draw();
      }));
    }
    for (const sid of Object.values(studyDomains).flat()) if (subjectList()[sid]) {
      const b=planButton(subjectList()[sid].short,()=>{ if (ids.has(sid)) ids.delete(sid); else ids.set(sid,1); draw(); });
      b.dataset.sid=sid;
      grid.append(b);
    }
    const exists=book.items.some(item=>item.id===p.id);
    const rest=book.items.filter(item=>item.id!==p.id);
    function submit(run) {
      if (!form.reportValidity() || !ids.size) return;
      p.name=name.value.trim();
      p.rotate=cb.checked;
      delete p.conflict;
      const items=exists?book.items.map(item=>item.id===p.id?p:item):[...rest,p];
      if (commit({selected:p.id,items}) && run) startPlan(p);
    }
    form.onsubmit=e=>{e.preventDefault();submit(false);};
    footer.append(save,planButton('保存并开始',()=>submit(true),'btn plan-start'),planButton('取消',cancel),contextHelp('help-budget'));
    if (exists) footer.append(planButton('删除计划',()=>{
      if (confirm('删除「'+source.name+'」？同步后其他设备也会删除此计划。各科学习记录和记忆会完整保留。')) commit({selected:rest[0]?.id||'',items:rest});
    }));
    const calendar=el('fieldset','plan-calendar');
    calendar.append(el('legend','','新学日（仅用于预测）'));
    const checks=[];
    for (const i of [1,2,3,4,5,6,0]) {
      const label=el('label','plan-rotate'), input=el('input');
      input.type='checkbox';
      input.checked=!!((p.studyMask??127)&(1<<i));
      input.value=1<<i;
      checks.push(input);
      input.onchange=()=>{
        p.studyMask=checks.reduce((mask,c)=>mask|(c.checked?Number(c.value):0),0);
        checks[0].setCustomValidity(p.studyMask?'':'至少选择一个新学日');
      };
      label.append(input,'周'+'日一二三四五六'[i]);
      calendar.append(label);
    }
    const reserve=field('目标日预留天数（从当天倒数）','reserve','number');
    reserve.value=p.reserve??0;
    reserve.oninput=reserve.onchange;
    calendar.append(reserve.parentElement);
    form.append(fields,tags,grid,lines,rotate,calendar,footer);
    draw();
    return form;
  }

  function plannedNext() {
    if (!pendingAdvance) return null;
    const p=runningPlan();
    if (!p?.rotate || p.subjects.length<2) return null;
    return chooseCourse(p.subjects.map(s=>s.sid),homeSubjectRows(),currentSubjectId,planBudget(p),todayStr());
  }
  function showPlanBar(app) {
    const p=runningPlan();
    if (!p) return;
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
    app.append(bar);
  }
