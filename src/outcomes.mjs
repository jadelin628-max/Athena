  // Join with live revlogs on the original rating identity. Undo and sync can remove rows.
  function outcomeRows(log, marks, now, active) {
    const day=86400000;
    const groups=['研读后回忆','直接回忆','未标记'].map(name=>({
      name,first:0,recalled:0,seconds:[],windows:[[0,0,0],[0,0,0]]
    }));
    const first=new Map();
    const rows=(log?.revlogs||[]).filter(r=>r && r.k==='k' && r.t<=now && r.r>=1 && r.r<=4 &&
      (!active || active.has(r.cid)) && !log.revlogUndos?.[[r.t,r.cid,r.r].join('|')]).sort((a,b)=>a.t-b.t);
    for(const r of rows) {
      if(r.st===0) {
        const m=marks[r.cid];
        const group=groups[m?.t===r.t && m.r===r.r ? (m.read ? 0 : 1) : 2];
        first.set(r.cid,{at:r.t,group,recalled:r.r>1,seen:[false,false],seconds:m?.t===r.t && m.r===r.r ? m.seconds : null});
        continue;
      }
      const item=first.get(r.cid);
      if (!item) continue;
      const age=(r.t-item.at)/day;
      const i=age>=1 && age<2 ? 0 : age>=7 && age<9 ? 1 : -1;
      if(i<0 || item.seen[i]) continue;
      item.seen[i]=true;
      item.result ||= [];
      item.result[i]=r.r>1;
    }
    for(const item of first.values()) {
      const g=item.group;
      g.first++;
      if (item.recalled) g.recalled++;
      if(Number.isFinite(item.seconds)) g.seconds.push(item.seconds);
      for(const i of [0,1]) {
        if(now-item.at >= (i?7:1)*day) g.windows[i][2]++;
        if(item.seen[i]) {
          g.windows[i][1]++;
          if(item.result[i]) g.windows[i][0]++;
        }
      }
    }
    return groups;
  }
  function saveFirstOutcome(entry) {
    if(!entry || entry.st!==0) return;
    const key='athena_outcomes_v1_'+currentSubjectId;
    const marks=localStudy(key,{});
    const read=readIntroductions()[entry.cid];
    const elapsed=Date.now()-cardShownAt;
    marks[entry.cid]={t:entry.t,r:entry.r,read:!!read,
      seconds:cardShownAt>0 && elapsed>=0 && elapsed<600000 ? Math.round(elapsed/1000) : null};
    storeStudy(key,marks);
  }
  function outcomePanel() {
    const section=el('section','retention-panel');
    const heading=el('h3','','延迟回忆');
    heading.append(contextHelp('help-retention'));
    const grid=el('div','retention-grid');
    const groups=outcomeRows(DB.log,localStudy('athena_outcomes_v1_'+currentSubjectId,{}),Date.now(),new Set(DATA.map(f=>f.id)));
    for(const g of groups) {
      if(!g.first && g.name==='未标记') continue;
      const box=el('div','retention-cell');
      g.seconds.sort((a,b)=>a-b);
      const midpoint=Math.floor(g.seconds.length/2);
      const seconds=g.seconds.length ? Math.round((g.seconds[midpoint]+g.seconds[Math.floor((g.seconds.length-1)/2)])/2) : null;
      box.append(el('strong','',g.name),el('small','muted',g.first+' 张首评'+(seconds==null?'':' · 中位 '+seconds+' 秒')));
      [[g.recalled,g.first,null],...g.windows].forEach(([success,n,eligible],i)=>{
        const line=el('div','retention-line');
        const rate=n?Math.round(100*success/n)+'%':'—';
        line.append(el('span','',['首评','次日','一周'][i]),el('b','',rate),el('small','muted',success+' / '+n+(i?' · 已满期 '+eligible:'')));
        const meter=el('progress');
        meter.max=n||1;meter.value=success;
        meter.setAttribute('aria-label',(['首评','次日','一周'][i])+'回忆成功 '+success+' / '+n);
        line.append(meter); box.append(line);
      });
      grid.append(box);
    }
    section.append(heading,grid);
    return section;
  }
