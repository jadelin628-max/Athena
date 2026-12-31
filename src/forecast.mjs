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
function forecastMinutes(log,cal) { return forecastSample(log,cal).rate; }
function forecastSample(log,cal) {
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
  const sample={days:rates.length,total,rate:null};
  if (rates.length<3 || total<10) return sample;
  rates.sort((a,b)=>a-b);
  sample.rate=(rates[(rates.length-1)>>1]+rates[rates.length>>1])/2;
  return sample;
}

// 负载表和准备度共用同一个按日推演。只复制评分所需数值；新卡按首评日成批计量。
// 每天按当地中午估算，今天不早于当前时刻，目标取当天结束。
function projectCourse(cal,row,db,ids,repairs,retention,now,weight,days=null) {
  const pace=forecastPace(cal,row,db.log?.counts?.[cal.today]?.n||0);
  const last=days ? days.length-1 : cal.target;
  if (last==null || last<0 || last>1095) return {low:null,high:null,budgeted:null,distant:last>1095};
  const sample=forecastSample(db.log,cal), rate=sample.rate;
  const end=+new Date(cal.date(last)+'T23:59:59.999');
  const times=Array.from({length:last+1},(_,i)=>Math.max(now,+new Date(cal.date(i)+'T12:00:00')));
  const initial=[];
  let total=0, unseen=0, natural=0, fixed=0, overdue=0, unknown=0;
  const recall=(s,t)=>fsrsRetention(Math.max(0,end-t)/DAY,s);
  for (const id of ids) {
    const c=db.cards?.[id], w=weight(id);
    total+=w;
    if (!c || c.state==='new') { unseen+=w; continue; }
    const t=c.lastR || (Array.isArray(c.hist) ? c.hist.at(-1)?.t : null);
    const known=Number.isFinite(t) && t>0 && t<=now && Number.isFinite(c.stab) && c.stab>0;
    const held=known ? w*recall(c.stab,t) : 0;
    natural+=held;
    const early=c.state==='review' && repairs.has(id);
    const due=early ? Math.min(now,c.due||now) : c.due;
    const valid=Number.isFinite(due) && due>0 && due<=8640000000000000;
    if (!valid || due>end) {
      fixed+=held;
      if (!known || !valid) unknown++;
      continue;
    }
    const i=cal.offset(fmtDate(new Date(due)));
    if (i<0) overdue++;
    const step=c.state==='learning' ? (c.step ? 1 : 2) : c.state==='relearning' ? 1 : 0;
    const usable=known && Number.isFinite(c.diff) && (step>0 || c.state==='review');
    if (!usable) { unknown++; fixed+=held; }
    initial.push({i:Math.max(0,i),due,n:1,w,s:c.stab,d:c.diff,t,step,usable,key:'due'});
  }
  initial.sort((a,b)=>a.due-b.due);
  const percent=value=>total ? Math.min(100,100*value/total) : null;
  function run(limited) {
    const queue=Array.from({length:last+1},()=>[]);
    for (const event of initial) queue[event.i].push({...event});
    let value=fixed, left=pace.remaining, reviews=0, delayedDays=0, pending=0;
    const waiting=[];
    let head=0;
    function schedule(e,i) {
      const next=i+fsrsInterval(e.s,retention);
      if (next>last) value+=e.n*e.w*recall(e.s,e.t);
      else queue[next].push(e);
    }
    for (let i=0;i<=last;i++) {
      const day=days?.[i];
      const minutes=i ? row.minutes : (row.todayMinutes??Math.max(0,row.minutes-row.min));
      let slots=limited ? Math.floor(minutes/rate) : Infinity;
      for (const e of queue[i]) { waiting.push(e); pending+=e.n; }
      queue[i]=null;
      const before=reviews;
      while (slots>0 && head<waiting.length) {
        const e=waiting[head], n=Math.min(e.n,slots);
        slots-=n;
        pending-=n;
        reviews+=n;
        if (day) day[e.key]+=n;
        e.n-=n;
        if (!e.n) waiting[head++]=null;
        if (!e.usable) continue;
        const t=Math.max(times[i],e.due);
        let {s,d}=e;
        if (e.step) {
          for (let j=0;j<e.step;j++) s=fsrsShortTermStability(s,3);
        } else {
          d=fsrsDifficulty(d,3);
          s=fsrsSuccessStability(d,s,fsrsRetention(Math.max(0,t-e.t)/DAY,s),3);
        }
        schedule({n,w:e.w,s,d,t,due:0,usable:true,key:e.key==='added'?'added':'again'},i);
      }
      if (pending) delayedDays++;
      const study=day ? day.study : cal.active(i) && i<=cal.end;
      const fresh=study ? Math.min(left,slots,i ? pace.pace : pace.room) : 0;
      if (fresh) {
        left-=fresh;
        schedule({n:fresh,w:unseen/pace.remaining,s:fsrsShortTermStability(fsrsInitStability(3),3),
          d:fsrsInitDifficulty(3),t:times[i],due:0,usable:true,key:'added'},i);
      }
      if (day) {
        day.fresh+=fresh;
        const load=fresh+reviews-before;
        if (load && rate==null) day.missing=true;
        else day.minutes+=load*rate;
      }
    }
    // 未赶上的卡保留最后一次实际或模拟评分后的自然衰减，不凭空补评。
    for (;head<waiting.length;head++) {
      const e=waiting[head];
      if (e.usable) value+=e.n*e.w*recall(e.s,e.t);
    }
    return {score:percent(value),fresh:pace.remaining-left,reviews,pending,delayedDays};
  }
  const planned=run(false);
  const budget=days ? null : rate!=null ? run(true) : !planned.reviews && !planned.fresh ? planned : null;
  return {...pace,sample,rate,unknown,overdue,low:percent(natural),high:planned.score,budgeted:budget?.score??null,planned,budget};
}

function forecastCourse(days,cal,row,db,ids,repairs,retention) {
  const now=Date.now();
  const at=fmtDate(new Date(now))===cal.today ? now : +new Date(cal.today+'T12:00:00');
  return projectCourse(cal,row,db,ids,repairs,retention,at,()=>1,days);
}

export { forecastCalendar, forecastPace, forecastMinutes, forecastCourse, projectCourse };

function readinessSummary(rows) {
  if (rows.some(r=>r.distant)) return '目标日超过 1095 天，暂不推演准备度。';
  const active=rows.filter(r=>r.size>0);
  if (!active.length || active.some(r=>!r.planned)) return '';
  const enough=active.every(r=>r.budgeted!=null);
  const budget=enough ? recallText(planAverage(active,'budgeted')) : '计时样本不足';
  const missing=active.reduce((sum,r)=>sum+r.unknown,0);
  return '自然保持 '+recallText(planAverage(active,'low'))+' · 按配额 '+recallText(planAverage(active,'high'))+
    ' · 按时间预算 '+budget+(missing?' · '+missing+' 张数据不全，仅计可估部分':'');
}

function readinessPanel(plan,rows) {
  const box=el('div','plan-scenarios');
  const active=rows.filter(r=>r.size);
  const title=el('div','scenario-title','目标日准备度');
  box.append(title);
  if (!active.length || active.some(r=>!r.planned)) {
    title.append(' · '+(active.length ? readinessText(active[0],plan.date) : '暂无有效卡'));
    return box;
  }
  const line=el('div','plan-readiness');
  line.setAttribute('role','group');
  line.setAttribute('aria-label',readinessSummary(rows));
  for (const [label,key] of [['自然保持','low'],['按配额','high'],['按时间预算','budgeted']]) {
    const cell=el('div'), enough=active.every(r=>r[key]!=null);
    const value=enough ? recallText(planAverage(active,key)) : '计时样本不足';
    cell.append(el('span','muted',label+' '),el('strong',enough?'':'sample-missing',value));
    line.append(cell);
  }
  box.append(line,el('small','muted scenario-note','按配额假设有足够时间完成任务。按时间预算先复习，再用剩余时间新学。'));
  const missing=active.reduce((n,r)=>n+r.unknown,0);
  if (missing) box.append(el('small','muted',missing+' 张数据不全，仅计可估部分'));
  return box;
}

// 复用逐日试算结果。零负载保持空白，精确数值见展开后的表格。
function planLoadChart(days,cal) {
  const plot=el('span','plan-plot'), bars=el('span','load-bars'), legend=el('span','load-legend');
  const loads=days.map(d=>d.fresh+d.due+d.again+d.added);
  const max=Math.max(...loads);
  legend.append(el('span','','未来 '+days.length+' 天'),el('span','load-new','新学'),el('span','load-review','复习'));
  bars.setAttribute('role','img');
  bars.setAttribute('aria-label','最高单日负载 '+max+' 张，展开查看每日张数');
  days.forEach((day,i)=>{
    const bar=el('span','load-bar');
    const fresh=el('span','load-new'), reviews=el('span','load-review');
    const n=loads[i]-day.fresh;
    bar.title=cal.date(i)+' · 新学 '+day.fresh+' 张 · 复习 '+n+' 张';
    fresh.style.height=(100*day.fresh/(max||1))+'%';
    reviews.style.height=(100*n/(max||1))+'%';
    bar.append(reviews,fresh);
    bars.append(bar);
  });
  const axis=el('span','load-axis');
  axis.append(el('span','','今天'),el('span','','单日峰值 '+max+' 张'),el('span','',cal.date(days.length-1).slice(5)));
  plot.append(legend,bars,axis);
  return plot;
}

function planForecast(plan,rows,preview=false) {
  const panel=el('details','plan-forecast'), body=el('div');
  const horizon=el('select');
  horizon.setAttribute('aria-label','预测天数');
  for (const n of [7,14,30]) horizon.add(new Option('未来 '+n+' 天（含今天）',n));
  horizon.value='14';
  const hint=el('span','forecast-hint');
  const summary=el('summary',''), heading=el('span','load-heading');
  heading.append(icon('chart'),'计划可行性与未来负载',icon('chevron'));
  summary.append(heading,hint);
  panel.append(summary,horizon,body);
  function draw() {
    const cal=forecastCalendar(plan,todayStr());
    const days=Array.from({length:Number(horizon.value)},(_,i)=>({
      study:cal.active(i) && (cal.end==null || i<=cal.end),
      fresh:0,due:0,again:0,added:0,minutes:0,missing:false
    }));
    const courses=rows.map(row=>{
      const db=planSubjectDB(row.sid), ids=Object.keys(subjectActiveCardIds(row.sid,db)||{});
      const repairs=new Set(db.cards ? repairRead(row.sid,db).map(r=>r.id) : []);
      return {...row,...forecastCourse(days,cal,row,db,ids,repairs,row.retention)};
    });
    const plot=planLoadChart(days,cal);
    if (preview) summary.replaceChildren(heading,hint,plot);
    const sum=k=>courses.reduce((s,r)=>s+r[k],0);
    const remaining=sum('remaining'), gap=sum('gap');
    const finish=courses.some(r=>r.finish==null) ? null : Math.max(...courses.map(r=>r.finish));
    const slots=cal.future+Number(cal.end!=null && cal.end>=0 && cal.active(0));
    const status=!remaining ? '已完成新学' : cal.target==null ? '未设目标日' :
      cal.target<0 ? '目标日已过' : !slots ? '已无可用新学日' :
      gap ? '预计还差 '+gap+' 张' : '按配额可完成新学';
    body.replaceChildren(el('strong','',status+' · 剩余 '+remaining+' 张'));
    if (!preview) body.prepend(plot);
    const note=text=>body.append(el('p','muted',text));
    if (cal.target!=null && cal.target>=0) note('目标日 '+plan.date+' · 预留 '+(plan.reserve??0)+' 天 · 可新学 '+slots+' 天（含符合条件的今天）');
    if (rows.some(r=>r.planned && r.size)) {
      const block=el('div','forecast-readiness');
      block.append(el('strong','','目标日准备度 · '+plan.date));
      for (const r of rows) {
        if (!r.planned || !r.size) continue;
        const a=r.planned, b=r.budget;
        block.append(el('div','forecast-course',subjectList()[r.sid].short+' · 自然保持 '+recallText(r.low)+
          ' · 按配额 '+recallText(r.high)+'（新学 '+a.fresh+' 张，复习 '+a.reviews+' 张次）'+
          (b?' · 按预算 '+recallText(r.budgeted)+'（新学 '+b.fresh+' 张，复习 '+b.reviews+
          ' 张次，目标日仍待复习 '+b.pending+' 张）':' · 计时样本不足，暂不估算预算情景')));
      }
      body.append(block);
      note('预算情景先复习再新学，未完成的复习顺延。下表按到期均完成估算，切换天数不改变目标日预测。');
    }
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
    const capped=courses.find(r=>r.cap<r.newGoal && r.remaining);
    hint.textContent=cal.target!=null && cal.target<0 ? '目标日已过，请核对日期' :
      gap ? status : capped ? subjectList()[capped.sid].short+'每日上限低于分配目标' :
      over ? days.length+' 天内预计有 '+over+' 天超时' :
      remaining && finish!=null ? '按当前配额预计 '+cal.date(finish)+' 学完新卡' :
      remaining ? '有科目每日可学量为零' : status;
    if (over) note(over+' 天预计超过时间预算（今天剩 '+budget(0)+' 分钟），可考虑减少新学。');
    if (heavy) note(heavy+' 天待复习量高于每日复习目标，建议优先消化到期卡。');
    if (days.some(d=>d.missing)) note('部分科目计时样本不足，相关日期的总用时显示为 —。');
    if (sum('unknown')) note(sum('unknown')+' 张卡片排期或记忆数据不完整，仅列可确定的到期量。');
    const timing=el('details','plan-timing');
    timing.append(el('summary','','用时是怎样估算的？'),
      el('p','','按配额假设完成全部新学配额和到期复习，不限制用时。按时间预算先做复习，只用剩余时间新学。复习多时可能学不完，时间充足时两种结果会接近。'),
      el('p','','过去 28 个完整日，按科目用每天的前台分钟除以当天评分的不同知识卡数，取中位数。排除混有其他评分的日期。至少需要 3 天且累计 10 张次。'));
    for (const r of courses) {
      const {days:n,total,rate}=r.sample;
      timing.append(el('div','forecast-course',subjectList()[r.sid].short+' · '+n+' 天 / '+total+' 张次 · '+
        (rate==null?'样本不足':'约 '+Math.max(1,Math.round(rate*60))+' 秒/张')));
    }
    timing.append(el('p','muted','前台时长包含阅读和停留，新学与复习按同一均速估算。实际用时可能不同。'));
    body.append(timing);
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
  draw();
  return panel;
}
