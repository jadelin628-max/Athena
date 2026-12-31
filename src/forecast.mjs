// 以本地日期标签计算日差，避免夏令时造成跨日偏移。第 0 天为今天。
function forecastCalendar(plan,today) {
  const start=Date.parse(today), mask=plan.studyMask??127;
  const offset=date=>(Date.parse(date)-start)/DAY;
  const date=i=>new Date(start+i*DAY).toISOString().slice(0,10);
  const weekday=new Date(start).getUTCDay();
  const active=i=>!!(mask & (1<<((weekday+i)%7)));
  const count=n=>{
    let days=0;
    for (let i=1;i<=n;i++) if (active(i)) days++;
    return days;
  };
  const weekly=count(7);
  const target=plan.date ? offset(plan.date) : null;
  const end=target==null ? null : target-(plan.reserve??0);
  const future=end==null ? null : end<=0 ? 0 : Math.floor(end/7)*weekly+count(end%7);
  // 从明天起第 n 个新学日。
  function nth(n) {
    const weeks=Math.floor((n-1)/weekly);
    let left=n-weeks*weekly;
    for (let i=1;i<=7;i++) if (active(i) && !--left) return weeks*7+i;
  }
  return {today,offset,date,active,target,end,future,nth};
}

function forecastPace(cal,row,used) {
  const remaining=row.size-row.learned, pace=Math.min(row.cap,row.newGoal);
  const room=cal.active(0) ? Math.max(0,Math.min(row.newGoal-row.fresh,row.cap-Math.max(used,row.fresh))) : 0;
  const after=Math.max(0,remaining-room);
  const finish=!after ? 0 : pace ? cal.nth(Math.ceil(after/pace)) : null;
  const today=cal.active(0) && cal.end!=null && cal.end>=0;
  const slots=cal.future+Number(today);
  const minimum=done=>Math.min(Math.ceil((remaining+(today?done:0))/slots),
    cal.future ? Math.ceil(remaining/cal.future) : Infinity);
  const gap=cal.end==null ? null : Math.max(0,remaining-(today?room:0)-cal.future*pace);
  const need=cal.end!=null && slots && remaining ? minimum(row.fresh) : null;
  const capNeed=need==null ? null : minimum(Math.max(used,row.fresh));
  return {remaining,pace,room,finish,gap,need,capNeed};
}

// 前台时间只能估计整体速度。剔除混有其他任务的日期，同科同日同卡只算一次。
function forecastMinutes(log,cal) {
  const days=new Map(), mixed=new Set(), from=+new Date(cal.date(-28)+'T00:00:00'), end=+new Date(cal.today+'T00:00:00');
  for (const r of log?.revlogs||[]) {
    if (!Number.isFinite(r?.t) || r.t<from || r.t>=end || ![1,2,3,4].includes(r.r) ||
        log.revlogUndos?.[[r.t,r.cid,r.r].join('|')]) continue;
    const key=fmtDate(new Date(r.t));
    if (r.k!=='k') { mixed.add(key); continue; }
    if (!days.has(key)) days.set(key,new Set());
    days.get(key).add(r.cid);
  }
  const rates=[];
  let total=0;
  for (const [key,ids] of days) {
    const ms=log.studyTime?.[key];
    if (mixed.has(key) || !Number.isFinite(ms) || ms<=0) continue;
    rates.push(ms/60000/ids.size);
    total+=ids.size;
  }
  if (rates.length<3 || total<10) return null;
  rates.sort((a,b)=>a-b);
  return (rates[(rates.length-1)>>1]+rates[rates.length>>1])/2;
}

// 只在局部变量上推演 Good。首个排期与推演出的后续复习分列，同日短步合并。
function forecastCourse(days,cal,row,db,ids,repairs,retention) {
  const pace=forecastPace(cal,row,db.log?.counts?.[cal.today]?.n||0);
  const rate=forecastMinutes(db.log,cal);
  const visits=days.map(()=>0);
  let overdue=0, unknown=0, left=pace.remaining;
  function repeat(i,n,s,d,key) {
    while (i<days.length) {
      const interval=fsrsInterval(s,retention);
      i+=interval;
      if (i>=days.length) break;
      days[i][key]+=n;
      visits[i]+=n;
      d=fsrsDifficulty(d,3);
      s=fsrsSuccessStability(d,s,fsrsRetention(interval,s),3);
    }
  }
  for (const id of ids) {
    const c=db.cards?.[id];
    if (!c || c.state==='new') continue;
    const early=c.state==='review' && repairs.has(id);
    const knownDue=Number.isFinite(c.due) && c.due>0 && c.due<=8640000000000000;
    if (!knownDue && !early) { unknown++; continue; }
    const due=knownDue ? cal.offset(fmtDate(new Date(c.due))) : 0;
    const i=early ? 0 : Math.max(0,due);
    if (i>=days.length) continue;
    if (due<0) overdue++;
    days[i].due++;
    visits[i]++;
    let s=c.stab, d=c.diff;
    if (!(s>0) || !Number.isFinite(s) || !Number.isFinite(d)) { unknown++; continue; }
    if (c.state==='review' && c.lastR>0) {
      const elapsed=Math.max(0,i-cal.offset(fmtDate(new Date(c.lastR))));
      d=fsrsDifficulty(d,3);
      s=fsrsSuccessStability(d,s,fsrsRetention(elapsed,s),3);
    } else if (c.state==='learning' || c.state==='relearning') {
      s=fsrsShortTermStability(s,3);
      if (c.state==='learning' && !c.step) s=fsrsShortTermStability(s,3);
    } else { unknown++; continue; }
    repeat(i,1,s,d,'again');
  }
  for (const [i,day] of days.entries()) {
    const fresh=day.study ? Math.min(left,i ? pace.pace : pace.room) : 0;
    left-=fresh;
    day.fresh+=fresh;
    if (fresh) repeat(i,fresh,fsrsShortTermStability(fsrsInitStability(3),3),fsrsInitDifficulty(3),'added');
    const load=fresh+visits[i];
    if (load && rate==null) day.missing=true;
    else day.minutes+=load*rate;
  }
  return {...pace,overdue,unknown,rate};
}

export { forecastCalendar, forecastPace, forecastMinutes, forecastCourse };

function planForecast(plan,rows) {
  const panel=el('details','plan-forecast'), body=el('div');
  const horizon=el('select');
  horizon.setAttribute('aria-label','预测天数');
  for (const n of [7,14,30]) horizon.add(new Option('未来 '+n+' 天（含今天）',n));
  horizon.value='14';
  panel.append(el('summary','','计划可行性与未来负载'),horizon,body);
  function draw() {
    const cal=forecastCalendar(plan,todayStr()), g=loadGlobalPrefs();
    const days=Array.from({length:Number(horizon.value)},(_,i)=>({
      study:cal.active(i) && (cal.end==null || i<=cal.end),
      fresh:0,due:0,again:0,added:0,minutes:0,missing:false
    }));
    const courses=rows.map(row=>{
      const db=planSubjectDB(row.sid), ids=Object.keys(subjectActiveCardIds(row.sid,db)||{});
      const repairs=new Set(db.cards ? repairRead(row.sid,db).map(r=>r.id) : []);
      return {...row,...forecastCourse(days,cal,row,db,ids,repairs,planPref(db,'fdr',g))};
    });
    const sum=k=>courses.reduce((s,r)=>s+r[k],0);
    const remaining=sum('remaining'), gap=sum('gap');
    const finish=courses.some(r=>r.finish==null) ? null : Math.max(...courses.map(r=>r.finish));
    const slots=cal.future+Number(cal.end!=null && cal.end>=0 && cal.active(0));
    const status=!remaining ? '已完成新学' : cal.target==null ? '未设目标日' :
      cal.target<0 ? '目标日已过' : !slots ? '已无可用新学日' :
      gap ? '预计还差 '+gap+' 张' : '按配额可完成新学';
    body.replaceChildren(el('strong','',status+' · 剩余 '+remaining+' 张'));
    const note=text=>body.append(el('p','muted',text));
    if (cal.target!=null && cal.target>=0) note('目标日 '+plan.date+' · 预留 '+(plan.reserve??0)+' 天 · 可新学 '+slots+' 天（含符合条件的今天）');
    if (remaining) note(finish==null ? '有科目每日可学量为零，暂无法估计完成日。' :
      '按当前配额持续新学，预计 '+cal.date(finish)+' 学完。');
    for (const r of courses) {
      if (!r.remaining) continue;
      const parts=[subjectList()[r.sid].short+' 剩 '+r.remaining+' 张','分配 '+r.newGoal,'上限 '+r.cap];
      if (r.need!=null) parts.push('每天至少需 '+r.need);
      if (r.gap) parts.push('缺 '+r.gap+' 张');
      if (r.need>r.newGoal) parts.push('可调整权重或新学目标');
      if (r.capNeed>r.cap) parts.push('科目上限至少需 '+r.capNeed);
      body.append(el('div','forecast-course',parts.join(' · ')));
    }
    if (gap) note('可考虑推迟目标日、增加新学日或减少预留天数。');
    const budget=i=>Math.max(0,plan.minutes-(i?0:sum('min')));
    const reviews=d=>d.due+d.again+d.added;
    const peak=days.reduce((a,d,i)=>reviews(d)>reviews(days[a])?i:a,0);
    const over=days.filter((d,i)=>d.minutes>budget(i)).length;
    const heavy=days.filter(d=>plan.review!=null && reviews(d)>plan.review).length;
    body.append(el('strong','','复习峰值 '+reviews(days[peak])+' 张'+(reviews(days[peak])?' · '+cal.date(peak):'')+
      '　逾期 '+sum('overdue')+' 张'));
    if (over) note(over+' 天预计超过时间预算（今天剩 '+budget(0)+' 分钟），可考虑减少新学。');
    if (heavy) note(heavy+' 天待复习量高于每日复习目标，建议优先消化到期卡。');
    if (days.some(d=>d.missing)) note('部分科目计时样本不足，相关日期的总用时显示为 —。');
    if (sum('unknown')) note(sum('unknown')+' 张卡片排期或记忆数据不完整，仅列可确定的到期量。');
    const table=el('table');
    function line(tag,values) {
      const tr=el('tr');
      for (const value of values) tr.append(el(tag,'',value));
      table.append(tr);
      return tr;
    }
    line('th',['日期','新学','待复习','再复习','新学带来','分钟']);
    days.forEach((d,i)=>{
      const tr=line('td',[i?cal.date(i).slice(5):'今天',d.fresh,d.due,d.again,d.added,d.missing?'—':Math.ceil(d.minutes)]);
      if (!d.study) tr.firstChild.append(el('small','muted',cal.target!=null && i>cal.target?'已过期':!cal.active(i)?'休息':'预留'));
      if (d.minutes>budget(i)) tr.lastChild.append('↑');
    });
    note('待复习含已排期和补卡。再复习和新学带来的复习按每次到期都评「良好」估算，同日短步合并。↑ 表示超预算。');
    body.append(table);
    note('仅供参考。休息日和预留期仍显示复习，目标日后不再试算新学。实际用时、遗忘和积压会影响结果。');
  }
  horizon.onchange=draw;
  panel.ontoggle=()=>{ if (panel.open) draw(); };
  return panel;
}
