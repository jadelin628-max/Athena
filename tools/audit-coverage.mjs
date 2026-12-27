// 按当前内容源计算教学与考核覆盖。跨科真题归到知识点所属章节。
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = path => JSON.parse(fs.readFileSync(new URL('../content/'+path+'.json',import.meta.url),'utf8'));
const {subjects,banks}=read('manifest');
const refs=new Map(), originals=new Set();
for(const sid of banks) for(const q of read('banks/'+sid).questions){
  if(q.src?.file?.startsWith?.('https://ocw.mit.edu/')){
    if(q.src.file==='https://ocw.mit.edu/courses/15-402-finance-theory-ii-spring-2003/1b7794a483837216bde34614ff89f51b_final02.pdf'){
      assert.ok(q.src.author==='John Chalmers' && q.src.no && !q.src.license && q.src.note.includes('许可'),q.id);
    }else{
      assert.ok(q.src.author && q.src.no && q.src.license==='CC BY-NC-SA 4.0' && q.src.note.includes('节译'),q.id);
    }
    const key=q.src.file+'#'+q.src.no;
    assert.ok(!originals.has(key),key);
    originals.add(key);
  }
  for(const tag of q.tags){
    const id=tag.includes(':')?tag:sid+':'+tag;
    if(!refs.has(id)) refs.set(id,new Set());
    refs.get(id).add(q.id);
  }
}
const rows=[];
for(const sid of subjects){
 const s=read('subjects/'+sid);
 const active=s.DATA.filter(c=>!c.archived);
 const ids=new Set(active.map(c=>c.id)), linked=new Set();
 for(const [from,edges] of Object.entries(s.REL||{})) for(const {to} of edges)
   if(ids.has(from)&&ids.has(to)&&from!==to){linked.add(from);linked.add(to)}
 for(const [cat,name] of Object.entries(s.CATS)){
   const cards=active.filter(c=>c.cat===cat);
   const count=fn=>cards.filter(c=>fn(c.id)).length;
   rows.push({学科:s.name,章节:name,有效卡:cards.length,无科内关联:count(id=>!linked.has(id)),
     推演:count(id=>s.GUIDED?.[id]?.steps),迁移:count(id=>(s.GUIDED?.[id]||s.PRACTICE?.[id])?.transfer),
     考核:count(id=>['poem','sishu','wujing'].includes(sid)?!s.GUIDED?.[id]&&!s.PRACTICE?.[id]:s.GUIDED?.[id]?.assessment),
     真题:new Set(cards.flatMap(c=>[...refs.get(sid+':'+c.id)||[]])).size});
 }
}
if(process.argv.includes('--html')){
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;');
 console.log('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Athena · 课程覆盖</title><style>body{font:15px system-ui;color:#21304b;margin:4vw}table{border-collapse:collapse;width:100%}td,th{padding:8px;text-align:left}th{position:sticky;top:0;background:#4354bb;color:white}tr:nth-child(even){background:#eff3fc}</style><h1>课程覆盖 · '+subjects.length+' 科 / '+rows.length+' 章</h1><p>按在用卡统计。推演与迁移只计专门编写的材料。考核统计独立任务或可抽背篇目。真题按章去重，跨章重复计入。背诵篇目无需强制连边。数量不能证明考纲覆盖或考试通过率。</p><table><thead><tr>'+Object.keys(rows[0]).map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+Object.values(r).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
}else if(process.argv.includes('--json')) console.log(JSON.stringify(rows,null,2));
else {
 console.table(rows);
 for(const k of ['有效卡','推演','迁移','考核','真题']) console.log(k,rows.filter(r=>r[k]).length,'/',rows.length,'章');
 console.log('OCW',originals.size);
}
