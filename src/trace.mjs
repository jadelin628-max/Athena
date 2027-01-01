// 追溯只持有本次查阅的路径。原任务不切科、不切视图、不重排队列。
function traceGroups(rel, id) {
  const groups = new Map();
  for (const name of ['前置','辨析','应用','后继']) groups.set(name, []);
  for (const [to,labels] of relationIndex(rel,id)) {
    for (const label of labels) {
      const group = label === '使用' || label === '用于' ? '应用' : label;
      const note = (rel[id] || []).find(e=>e.to===to && e.tag===group)?.note;
      groups.get(group).push({to,label,note});
    }
  }
  return [...groups].filter(([,rows])=>rows.length);
}

function traceButton(cls, label, run) {
  const b = el('button',cls,label);
  b.type = 'button';
  b.onclick = run;
  return b;
}

function traceLinks(ctx, id, visit, inside) {
  const groups = traceGroups(ctx.rel,id);
  if (!groups.length) return null;
  const box = el('div','trace-links');
  const bar = el('div','trace-tabs');
  const list = el('div','trace-list');
  box.append(bar,list);
  for (const [name,rows] of groups) {
    const tab = traceButton('trace-tab',name+' '+rows.length,()=>{
      const expand = tab.getAttribute('aria-expanded') !== 'true';
      for (const other of bar.children) other.setAttribute('aria-expanded','false');
      list.replaceChildren();
      if (!expand) return;
      tab.setAttribute('aria-expanded','true');
      for (const {to,label,note} of rows) {
        const card = ctx.cards.get(to);
        if (!card) continue;
        const link = traceButton('trace-link',null,()=>visit(to,link));
        link.dataset.traceId = to;
        const text = el('span','trace-name');
        if (name === '应用') text.append(el('small','',label+' '));
        text.append(texEl('span','',card.title));
        if (note) text.append(texEl('small','trace-reason',note));
        link.append(text,el('span','trace-chevron','›'));
        list.append(link);
      }
    });
    tab.dataset.group = name;
    tab.setAttribute('aria-expanded','false');
    bar.append(tab);
  }
  if (inside && groups[0][0] === '前置') bar.firstChild.click();
  return box;
}

function traceHere() {
  return {sid:currentSubjectId, cards:new Map(DATA.map(c=>[c.id,c])),rel:REL,db:DB};
}

// 跨科只读目标库快照。写笔记时再读取最新本地副本，只合入这一张卡的笔记。
async function traceContext(sid) {
  if (sid === currentSubjectId) return traceHere();
  const sub = subjectList()[sid];
  if (!sub) throw Error('找不到目标科目');
  const key = sid+'_formula_srs_v1';
  const local = localStorage.getItem(key);
  const db = local === null ? (await idbGet(key) || {schemaVersion:1,cards:{},settings:{},log:{}}) : JSON.parse(local);
  if (!backupObject(db?.cards) || db.schemaVersion > 1) throw Error('无法读取目标科目的学习记录');
  const cards = new Map();
  for (const c of sub.DATA) {
    const ov = db.cardOverrides?.[c.id];
    if (!c.archived && !ov?.hidden) cards.set(c.id,{...c,...ov,id:c.id});
  }
  for (const c of Object.values(db.custom || {})) if (c?.id) cards.set(c.id,c);
  return {sid,db,key,cards,rel:activeRelations({...sub.REL,...db.customRel},cards.keys())};
}

function traceSaveNote(ctx,id,value) {
  if (deviceBackupWriting) throw Error('正在恢复数据');
  const raw = ctx.key && localStorage.getItem(ctx.key);
  const db = raw ? JSON.parse(raw) : ctx.db;
  if (!backupObject(db.cards) || db.schemaVersion > 1 || (!ctx.key && DB !== db)) throw Error('目标库不可写');
  const state = db.cards[id] || defaultCard();
  state.notes = value;
  state.noteUpd = Math.max(Date.now(),(Number(state.noteUpd)||0)+1);
  db.cards[id] = state;
  if (!ctx.key) { saveDB(); return; }
  db.updatedAt = Math.max(Date.now(),(Number(db.updatedAt)||0)+1);
  localStorage.setItem(ctx.key,JSON.stringify(db));
  ctx.db = db;
  idbSet(ctx.key,db);
  scheduleSyncPush();
}

async function openTrace(target, origin) {
  if (document.querySelector('.trace-panel') || !dbReadyForCurrent()) return;
  const source = traceHere();
  const {subject:sid,id:first} = bankTagParts(source.sid,target);
  const trigger = origin.trigger || document.activeElement;
  const rootId = origin.kind === 'card' && source.sid === sid ? origin.id : null;
  let ctx;
  try { ctx = await traceContext(sid); }
  catch { toast('读取知识点失败，请检查本地数据'); return; }
  if (source.db !== DB || !trigger?.isConnected || document.querySelector('.trace-panel')) return;
  if (!ctx.cards.has(first)) { toast('知识点已隐藏或不可用'); return; }
  const dialog = el('dialog','trace-panel');
  dialog.setAttribute('aria-label','查阅知识点');
  const head = el('div','trace-head');
  const stack = [];
  const body = el('div','trace-body');
  const foot = el('div','trace-foot');
  const back = traceButton('trace-back','‹ 返回',()=>pop(stack.length-2));
  const close = traceButton('trace-close','关闭',finish);
  const path = el('div','trace-path');
  head.append(back,path,close);
  dialog.append(head,body,foot);
  document.body.append(dialog);
  const scroll = window.scrollY;
  const originTitle = rootId ? source.cards.get(rootId).title : origin.kind==='bank' ? '原题' : '原错题';
  function finish() {
    dialog.close();
    dialog.remove();
    trigger.focus({preventScroll:true});
    window.scrollTo({top:scroll,behavior:'instant'});
  }
  function pop(index) {
    if (index<0) { finish(); return; }
    stack.length = index+1;
    paint();
  }
  function paint() {
    const layer = stack.at(-1);
    path.replaceChildren(texEl('span','',originTitle));
    for (const entry of stack.slice(0,-1)) path.append(' › ',texEl('span','',ctx.cards.get(entry.id).title));
    path.scrollLeft = path.scrollWidth;
    body.replaceChildren(layer.page);
    layer.refresh();
    const repair = traceButton('trace-repair','＋ 临时补卡',()=>{
      try {
        if (deviceBackupWriting || DB!==source.db) throw Error('学习库已变化');
        repair.textContent=repairFromTrace(ctx.sid,ctx.db,layer.id);
        repair.disabled=true;
      }
      catch { repair.textContent='未保存，点此重试'; }
    });
    const status = repairFromTrace(ctx.sid,ctx.db,layer.id,true);
    if (status) { repair.disabled=true; repair.textContent=status; }
    foot.replaceChildren(repair,traceButton('btn primary trace-return',stack.length===1?'回到原任务':'返回上一层',back.onclick));
    (layer.focus || back).focus({preventScroll:true});
    body.scrollTop = layer.y;
  }
  function visit(id,button) {
    if (id===rootId) { finish(); return; }
    const prev = stack.at(-1);
    if (prev) { prev.y=body.scrollTop; prev.focus=button; }
    const old = stack.findIndex(entry=>entry.id===id);
    if (old>=0) { pop(old); return; }
    const f = ctx.cards.get(id);
    const page = el('article','trace-page');
    page.dataset.cardId=id;
    const q = buildQuestion(f);
    page.append(el('small','trace-subject',subjectList()[sid].name),texEl('h2','',f.title));
    if (q.prompt!==f.title) page.append(texEl('div','trace-prompt',q.prompt));
    page.append(structModulesView(q,''));
    const links = traceLinks(ctx,id,visit,true);
    if (links) page.append(links);
    const notes = el('details','trace-notes');
    const select = el('select','trace-target');
    select.setAttribute('aria-label','笔记写入位置');
    const input = el('textarea','card-notes');
    input.setAttribute('aria-label','查阅笔记');
    input.placeholder='记录你的理解…';
    const warning = el('div','trace-warning');
    warning.setAttribute('role','alert');
    const current = el('option','','当前卡 · '+f.title);
    current.value='current';
    select.append(current);
    if (origin.input || origin.id) {
      const root = el('option','','原任务 · '+originTitle);
      root.value='origin';
      select.append(root);
    }
    const preview = notePreviewElement(input);
    function refresh() {
      const root = select.value==='origin';
      const text = !root ? ctx.db.cards[id]?.notes : origin.input?.value ??
        (origin.kind==='bank' ? bankNoteGet(origin.id) : source.db.wrongs[origin.id]?.notes);
      if (input.value!==(text || '')) input.value=text || '';
      notePreviewRefresh(preview);
    }
    select.onchange=refresh;
    input.oninput=()=>{
      try {
        if (DB!==source.db || deviceBackupWriting) throw Error('学习库已变化');
        if (select.value==='current') traceSaveNote(ctx,id,input.value);
        else if (origin.input) {
          origin.input.value=input.value;
          origin.input.dispatchEvent(new Event('input',{bubbles:true}));
        } else if (origin.kind==='bank') bankNoteSet(origin.id,input.value);
        else {
          const w = DB.wrongs[origin.id];
          w.notes=input.value;
          w.noteUpd=Math.max(Date.now(),(Number(w.noteUpd)||0)+1);
          saveDB();
        }
        warning.textContent='';
      } catch { warning.textContent='未能保存，请先复制笔记。'; }
    };
    notes.append(el('summary','','我的笔记'),select,input,warning,preview);
    page.append(notes);
    stack.push({id,page,refresh,y:0});
    paint();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();back.click();});
  for (const type of ['keydown','touchstart','touchmove','touchend','click']) {
    dialog.addEventListener(type,e=>e.stopPropagation());
  }
  dialog.showModal();
  visit(first);
}
