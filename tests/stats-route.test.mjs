import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {joint} from '../tools/stats-joint.mjs';
import {simulate,topicOrder} from '../tools/stats-route.mjs';

const {ORDER, CATS, DATA, REL} = JSON.parse(readFileSync(new URL('../content/subjects/stats.json', import.meta.url)));
const cards = DATA.filter(x => !x.archived);
const chapterOrder = ORDER.map(k => CATS[k]);
const category = new Map(cards.map(c=>[c.id,c.cat]));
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

  test(mode+'：全量唯一、前置先学、两阶段推进，综合卡延后，必要前置原路返回', () => {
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
          if (required < step && !seen.has(c.id)) {
            const delayed = rows.find(y=>y.id===c.id);
            assert.equal(delayed.why,'跨章综合',c.title);
            assert.equal(delayed.phase,r.phase);
            assert.ok(!core.has(c.id));
            assert.ok(new Set(parents(c.id).map(id=>category.get(id))).size>1);
            assert.ok(parents(c.id).some(id=>!seen.has(id) &&
              ORDER.indexOf(category.get(id))>ORDER.indexOf(c.cat)));
          }
        }
      }
      if (r.why==='跨章综合') {
        assert.ok(chapterOrder.indexOf(r.actual)<chapterOrder.indexOf(r.chapter));
        assert.ok(r.parents.some(n=>rows[n-1].chapter===r.chapter));
      } else if (r.chapter !== r.actual) {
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
        assert.equal(r.slot,r.why==='跨章综合'?'跨章综合':'跨章待返回');
        continue;
      }
      const recent = rows.slice(0,i+1).filter(y=>main.has(y.id)).slice(-4)
        .filter(y=>y.actual===r.chapter);
      const topics=topicOrder[category.get(r.id)];
      const prev=topics[topics.indexOf(r.topic)-1];
      const prior=rows.slice(0,i).some(y=>y.actual===r.chapter && y.topic===prev);
      const first = !rows.slice(0,i).some(y=>y.actual===r.chapter && y.topic===r.topic);
      const eligible = [];
      for (const c of cards) {
        const topic=info.get(c.id).topic, adjacent=topic!==r.topic;
        if (CATS[c.cat]!==r.chapter || main.has(c.id) || seen.has(c.id) ||
            !parents(c.id).every(p=>seen.has(p)) || (adjacent && (!prior || topic!==prev))) continue;
        for (const anchor of recent) {
          if (anchor.topic!==r.topic && anchor.topic!==topic) continue;
          const k=tags(c.id,anchor.id);
          if (k<0 || (adjacent && k===2) || (k!==0 && info.get(c.id).role==='辅助')) continue;
          if (!adjacent && first && k!==0 && parents(c.id).some(p=>p!==r.id)) continue;
          eligible.push({id:c.id,anchor:anchor.title,k:k+(adjacent?3:0)});
        }
      }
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
