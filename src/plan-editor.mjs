// 独立编辑页随关闭销毁。只有显式提交可以进入 savePlans。
function openPlanEditor(source,book,commit,cancel) {
  const p=JSON.parse(JSON.stringify(source));
  const exists=book.items.some(item=>item.id===p.id);
  const rest=book.items.filter(item=>item.id!==p.id);
  const selected=new Set(p.subjects.map(x=>x.sid));
  const weights=new Map(['考试分值','自定义'].map(mode=>[mode,new Map(
    p.subjects.map(x=>[x.sid,p.mode==='等权'?1:x.weight]))]));
  const meta=subjectList(), home=homeSubjectRows();
  const dialog=el('dialog','plan-page plan-box');
  dialog.setAttribute('aria-label',exists?'编辑学习计划':'新建学习计划');
  const form=el('form','plan-editor course-budget'), scroll=el('div','plan-scroll');
  const layout=el('div','plan-layout'), fields=el('div','plan-edit-fields');
  const preview=el('aside','plan-preview'), footer=el('div','plan-footer');
  const message=el('div','plan-message');
  message.setAttribute('role','status');
  const save=el('button','btn primary','保存');
  save.type='submit';
  const start=planButton('保存并开始',()=>submit(true),'btn plan-start');
  let timer,dirty=false;
  function close() {
    clearTimeout(timer);
    dialog.close();
    dialog.remove();
  }
  function discard() { close(); cancel(); }
  dialog.oncancel=e=>{
    e.preventDefault();
    if (!dirty || confirm('放弃未保存的计划修改？')) discard();
  };
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  const head=el('div','plan-page-head');
  head.append(icon('layers'),el('h2','',exists?'编辑学习计划':'新建学习计划'));
  const help=el('details','plan-inline-help');
  const topic=helpTopic('help-budget');
  help.append(el('summary','','计划说明'));
  for (const point of topic?.points||[]) help.append(el('p','muted',point));
  function section(label,symbol) {
    const box=el('section','plan-section');
    const title=el('h3','',label);
    title.prepend(icon(symbol));
    box.append(title);
    fields.append(box);
    return box;
  }
  function field(parent,label,key,type,options) {
    const wrap=el('label','plan-field',label), input=el(options?'select':'input');
    if (options) for (const value of options) input.add(new Option(value,value));
    else input.type=type;
    input.name=key;
    input.required=key!=='date';
    if (type==='number') {
      input.min=key==='minutes'?1:0;
      input.max=key==='minutes'?1440:Number.MAX_SAFE_INTEGER;
      input.step=1;
    }
    input.value=p[key]??'';
    wrap.append(input);
    parent.append(wrap);
    return input;
  }
  const basic=section('基本目标','pencil'), target=el('div','plan-fields');
  const name=field(basic,'计划名称','name','text');
  name.maxLength=40;
  const purpose=field(target,'学习目的','purpose',null,['系统学习','考试备考','长期保持']);
  const date=field(target,'目标日期','date','date');
  basic.append(target);
  const subjects=section('科目与权重','layers'), picker=el('details','plan-picker');
  const mode=field(subjects,'分配方式','mode',null,['等权','考试分值','自定义']);
  const lines=el('div','budget-lines'), totals=el('div','plan-totals');
  const search=el('input');
  search.type='search';
  search.placeholder='搜索科目';
  search.setAttribute('aria-label',search.placeholder);
  const tags=el('div','plan-tags'), groups=el('div'), empty=el('p','muted','没有匹配的科目');
  picker.append(el('summary','','＋ 添加或选择科目'),search,tags,groups,empty,planButton('完成选择',()=>{picker.open=false;}));
  picker.open=!selected.size;
  const splitBar=el('div','allocation-strip');
  splitBar.setAttribute('aria-hidden','true');
  subjects.append(splitBar,lines,totals,picker);
  const buttons=new Map();
  function filter() {
    const query=search.value.trim().toLowerCase();
    for (const [sid,b] of buttons) b.hidden=!(meta[sid].name+' '+meta[sid].short+' '+sid).toLowerCase().includes(query);
    for (const group of groups.children) group.hidden=!group.querySelector('button:not([hidden])');
    empty.hidden=!!groups.querySelector('button:not([hidden])');
  }
  search.oninput=filter;
  search.onkeydown=e=>{if (e.key==='Enter') e.preventDefault();};
  for (const [domain,list] of Object.entries(studyDomains)) {
    const group=el('section'), grid=el('div','plan-grid');
    group.append(el('strong','',domain),grid);
    groups.append(group);
    for (const sid of list) if (meta[sid]) {
      const b=planButton(meta[sid].short,()=>{
        if (selected.has(sid)) selected.delete(sid); else selected.add(sid);
        rebuild();
      });
      b.dataset.sid=sid;
      buttons.set(sid,b);
      grid.append(b);
    }
  }
  for (const [label,list] of Object.entries(studyGoals)) {
    tags.append(planButton('＋ '+label,()=>{
      if (!selected.size && name.value==='学习计划') {
        name.value=label;
        if (!exists && !purposeTouched && !['经典背诵','编程实践'].includes(label)) purpose.value='考试备考';
      }
      for (const sid of list) if (meta[sid]) selected.add(sid);
      rebuild();
    }));
  }
  tags.append(planButton('清空选择',()=>{selected.clear();rebuild();}));
  const daily=section('每日安排','clock'), limits=el('div','plan-fields');
  const minutes=field(limits,'每日分钟','minutes','number');
  const fresh=field(limits,'每日新学（张）','fresh','number');
  const reviewMode=field(limits,'复习安排','reviewMode',null,['全部到期','指定目标']);
  reviewMode.selectedIndex=p.review==null?0:1;
  const review=field(limits,'每日复习（张）','review','number');
  const rotate=el('label','plan-rotate'), cb=el('input');
  cb.type='checkbox'; cb.checked=p.rotate;
  rotate.append(cb,'每次评分后轮换学科');
  daily.append(limits,rotate);
  const calendar=section('学习日与预测','calendar'), week=el('fieldset','plan-calendar');
  week.append(el('legend','','新学日（仅用于预测）'));
  const checks=[];
  for (const i of [1,2,3,4,5,6,0]) {
    const label=el('label','plan-rotate'), input=el('input');
    input.type='checkbox'; input.checked=!!((p.studyMask??127)&(1<<i)); input.value=1<<i;
    label.append(input,'周'+'日一二三四五六'[i]);
    checks.push(input); week.append(label);
  }
  calendar.append(week);
  const reserve=field(calendar,'预留天数（从目标日倒数）','reserve','number');
  reserve.value=p.reserve??0;
  calendar.append(el('p','muted','预留期只安排复习。设为 1 天时，目标日不安排新学。'));
  if (exists) {
    const more=el('details','plan-more');
    more.append(el('summary','','更多操作'),planButton('删除计划',()=>{
      if (!confirm('删除「'+source.name+'」？同步后其他设备也会删除此计划。各科学习记录和记忆会完整保留。')) return;
      if (commit({selected:rest[0]?.id||'',items:rest})) close();
      else message.textContent='删除失败，请核对其他设备上的修改。';
    },'btn plan-delete'));
    fields.append(more);
  }
  const rows=new Map();
  let lastMode=mode.value,purposeTouched=false;
  function rebuild() {
    rows.clear();
    lines.replaceChildren();
    for (const [sid,b] of buttons) b.setAttribute('aria-pressed',String(selected.has(sid)));
    for (const sid of selected) {
      const line=el('div','budget-course'), weight=el('input'), info=el('span'), time=el('output');
      weight.type='number'; weight.min=1; weight.max=Number.MAX_SAFE_INTEGER; weight.required=true;
      weight.disabled=mode.value==='等权';
      weight.value=weights.get(mode.value)?.get(sid)??1;
      weight.setAttribute('aria-label',meta[sid].name+(mode.value==='考试分值'?'分值':'权重'));
      weight.oninput=weight.onchange=()=>weights.get(mode.value)?.set(sid,weight.value);
      const remove=planButton('×',()=>{selected.delete(sid);rebuild();},'plan-remove');
      remove.setAttribute('aria-label','移除'+meta[sid].name);
      line.append(planCourseLabel(sid),weight,remove,info,time);
      lines.append(line);
      rows.set(sid,{weight,info,time});
    }
    lastMode=mode.value;
    dirty=true;
    update();
  }
  function update() {
    clearTimeout(timer);
    review.disabled=!reviewMode.selectedIndex;
    review.parentElement.hidden=review.disabled;
    const mask=checks.reduce((m,x)=>x.checked?m|Number(x.value):m,0);
    const reason=!selected.size?'请至少选择一门科目':!name.value.trim()?'请填写计划名称':
      !mask?'请至少选择一个新学日':!form.checkValidity()?'请检查日期、每日目标和科目权重':'';
    splitBar.replaceChildren();
    message.textContent=reason;
    save.disabled=start.disabled=!!reason;
    if (reason) {
      preview.replaceChildren(el('h3','','计划试算'),el('p','muted',reason));
      totals.textContent='';
      for (const r of rows.values()) r.info.textContent=r.time.textContent='';
      return false;
    }
    Object.assign(p,{name:name.value.trim(),purpose:purpose.value,date:date.value,mode:mode.value,
      minutes:minutes.valueAsNumber,fresh:fresh.valueAsNumber,rotate:cb.checked,
      review:review.disabled?null:review.valueAsNumber,
      subjects:[...rows].map(([sid,r])=>({sid,weight:r.weight.valueAsNumber}))});
    if (source.studyMask!==undefined || mask!==127) p.studyMask=mask; else delete p.studyMask;
    if (source.reserve!==undefined || reserve.valueAsNumber) p.reserve=reserve.valueAsNumber; else delete p.reserve;
    const sum=p.subjects.reduce((n,x)=>n+x.weight,0);
    totals.textContent=p.subjects.length+' 门科目'+(p.mode==='等权'?'':' · '+(p.mode==='考试分值'?'总分值 ':'总权重 ')+sum);
    const split=n=>dailyTargets([...selected],planBudget(p,n),todayStr());
    const times=split(p.minutes), news=split(p.fresh), reviews=split(p.review||0);
    for (const [sid,r] of rows) {
      const segment=el('span');
      segment.style.flexGrow=String(r.weight.valueAsNumber);
      splitBar.append(segment);
      r.info.textContent=recallText(100*r.weight.valueAsNumber/sum)+' · 新学 '+news[sid]+' · 复习 '+(p.review==null?'到期':reviews[sid]);
      r.time.textContent=(home.find(x=>x.sid===sid)?.min||0)+' / '+times[sid]+' 分';
    }
    timer=setTimeout(()=>{
      if (!dialog.open) return;
      const courses=planRows(p,home);
      const forecast=planForecast(p,courses,true);
      const prev=preview.querySelector('.plan-forecast');
      if (prev?.open) {
        forecast.open=true;
        const span=forecast.querySelector('select');
        span.value=prev.querySelector('select').value;
        span.onchange();
      }
      const title=el('h3','','计划试算');
      title.prepend(icon('chart'));
      title.append(el('span','draft-tag','草稿'));
      preview.replaceChildren(title,el('p','muted','仅预览，保存后才会同步。'),
        readinessPanel(p,courses),forecast);
      for (const r of courses) if (r.cap<r.newGoal) {
        preview.append(el('p','plan-warning',meta[r.sid].short+'分配 '+r.newGoal+' 张，科目上限 '+r.cap+' 张，可在科目设置中调整。'));
      }
    },220);
    return true;
  }
  function change(e) {
    if (e.target===search || preview.contains(e.target)) return;
    dirty=true;
    if (e.target===purpose) purposeTouched=true;
    if (mode.value!==lastMode) rebuild(); else update();
  }
  form.oninput=change;
  form.addEventListener('change',change,true);
  function submit(run) {
    if (!update()) return;
    delete p.conflict;
    const items=exists?book.items.map(x=>x.id===p.id?p:x):[...rest,p];
    if (!commit({selected:p.id,items})) {
      message.textContent='保存失败，请检查存储或核对其他设备上的修改。';
      return;
    }
    close();
    if (run) startPlan(p);
  }
  form.onsubmit=e=>{e.preventDefault();submit(false);};
  const jump=planButton('看试算',()=>{
    preview.scrollIntoView({block:'start'});
    preview.focus({preventScroll:true});
  },'btn preview-jump');
  preview.tabIndex=-1;
  footer.append(message,jump,planButton('取消',discard),save,start);
  head.append(help);
  fields.prepend(head);
  layout.append(fields,preview);
  scroll.append(layout);
  form.append(scroll,footer);
  dialog.append(form);
  document.body.append(dialog);
  dialog.showModal();
  filter();
  rebuild();
  dirty=false;
}
