import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {joint} from '../tools/stats-joint.mjs';
import {simulate,topicOrder} from '../tools/stats-route.mjs';

const {ORDER, CATS, DATA, REL} = JSON.parse(readFileSync(new URL('../content/subjects/stats.json', import.meta.url)));
const cards = DATA.filter(x => !x.archived);
const chapterOrder = ORDER.map(k => CATS[k]);
const info = new Map(joint().rows.map(x => [x.id,x]));
const parents = id => REL[id].filter(e => e.tag === '前置').map(e => e.to);
const has = (a,b,tag) => REL[a].some(e => e.to === b && e.tag === tag);
function closure(ids) {
  const all = new Set(ids);
  for (const id of all) for (const p of parents(id)) all.add(p);
  return all;
}

test('课程主题表覆盖实际章内主题，无重复或空主题', () => {
  for (const cat of ORDER) {
    const topics = cards.filter(c=>c.cat===cat).map(c=>info.get(c.id).topic);
    assert.deepEqual([...new Set(topics)].sort(), [...topicOrder[cat]].sort());
  }
});

for (const mode of ['base','exam']) {
  const {rows} = simulate(mode);
  const main = closure(cards.filter(c => info.get(c.id)[mode] >= 4).map(c => c.id));
  const core = closure(cards.filter(c => info.get(c.id)[mode] === 5).map(c => c.id));

  test(mode+'：全量唯一、所有前置先学、两阶段按章节推进，跨章只补必要前置', () => {
    assert.deepEqual(rows,simulate(mode).rows);
    assert.equal(rows.length,cards.length);
    assert.deepEqual(new Set(rows.map(r=>r.id)), new Set(cards.map(c=>c.id)));
    const seen = new Map();
    let progress = -1;
    for (const [i,r] of rows.entries()) {
      assert.equal(r.n,i+1);
      for (const p of parents(r.id)) assert.ok(seen.has(p),r.title);
      assert.deepEqual(r.parents,parents(r.id).map(p=>seen.get(p)));
      const step = (r.phase-1)*ORDER.length + chapterOrder.indexOf(r.chapter);
      assert.ok(step >= progress);
      if (step > progress) {
        for (const c of cards) {
          const required = (main.has(c.id) ? 0 : ORDER.length) + ORDER.indexOf(c.cat);
          if (required < step) assert.ok(seen.has(c.id),c.title);
        }
      }
      if (r.chapter !== r.actual) {
        const target = rows.slice(i+1).find(x=>x.title===r.target && x.chapter===r.chapter);
        assert.ok(target && target.phase===r.phase && target.actual===r.chapter);
        assert.ok(closure([target.id]).has(r.id));
        assert.ok(rows.slice(i,target.n-1).every(x=>x.kind!=='穿插'));
      }
      if (main.has(r.id)) {
        assert.equal(r.phase,1);
        assert.equal(r.kind,core.has(r.id)?'核心主干':'常规主干');
      } else assert.equal(r.kind,r.phase===1?'穿插':'拓展');
      progress=step;
      seen.set(r.id,r.n);
    }
  });

  test(mode+'：先基础方法后综合运用，方差分析在主干内连贯完成', () => {
    const pos = id => rows.findIndex(r=>r.id===id);
    assert.ok(parents('ss10').includes('jj02') && parents('ss10').includes('mv02'));
    assert.ok(!parents('ss10').includes('xt01'));
    assert.ok(parents('ts06').includes('reg03'));
    assert.ok(pos('nc03')<pos('nc06') && pos('est05')<pos('est06'));
    assert.ok(pos('jj02')<pos('ss10') && rows[pos('ss10')].phase===1);
    assert.equal(rows[pos('reg03')].phase,1);
    for (const id of ['est34','reg15','test13']) assert.notEqual(rows[pos(id)].kind,'穿插');
  });

  test(mode+'：每四张主干尝试一次，跨章不插入，空位不累积', () => {
    let n = 0;
    const seen = new Set();
    const tags = (a,b) => [
      has(a,b,'辨析') || has(b,a,'辨析'), has(a,b,'应用'), has(a,b,'前置'),
    ].indexOf(true);
    for (const [i,r] of rows.entries()) {
      seen.add(r.id);
      if (r.kind==='穿插') {
        assert.equal(rows[i-1].slot,'穿插');
        assert.equal(r.actual,rows[i-1].actual);
        continue;
      }
      if (!main.has(r.id) || ++n%4!==0) {
        assert.equal(r.slot,'');
        continue;
      }
      if (r.actual!==r.chapter) {
        assert.equal(r.slot,'跨章待返回');
        continue;
      }
      const recent = rows.slice(0,i+1).filter(y=>main.has(y.id)).slice(-4)
        .filter(y=>y.actual===r.chapter && y.topic===r.topic);
      const first = !rows.slice(0,i).some(y=>y.actual===r.chapter && y.topic===r.topic);
      const eligible = cards.filter(c=>CATS[c.cat]===r.chapter && !main.has(c.id) &&
        !seen.has(c.id) && info.get(c.id).topic===r.topic && parents(c.id).every(p=>seen.has(p)))
        .flatMap(c=>recent.map(y=>({id:c.id,anchor:y.title,k:tags(c.id,y.id)})))
        .filter(({id,k})=>k===0 || (k>0 && info.get(id).role!=='辅助' &&
          (!first || parents(id).every(p=>p===r.id))));
      if (!eligible.length) assert.equal(r.slot,'无合适拓展');
      else {
        assert.equal(r.slot,'穿插');
        assert.equal(rows[i+1].kind,'穿插');
        const best = Math.min(...eligible.map(e=>e.k));
        assert.ok(eligible.some(e=>e.id===rows[i+1].id && e.anchor===rows[i+1].target && e.k===best));
      }
    }
    assert.equal(n,main.size);
  });
}
