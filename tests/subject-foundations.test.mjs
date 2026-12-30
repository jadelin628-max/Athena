import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function graph(sid) {
  const course = JSON.parse(readFileSync(new URL('../content/subjects/'+sid+'.json',import.meta.url)));
  return new Map(course.DATA.filter(c=>!c.archived).map(c=>[
    c.id,(course.REL[c.id]||[]).filter(e=>e.tag==='前置').map(e=>e.to)
  ]));
}

const chains = {
  xingce: ['xcmeasure xcx020 zl01 zl02 zl03 zl18 xcprice','xcden zl06 zl18 xcx033','zl02 zl10 xcx024'],
  shenlun: ['slclaim yd20 gk03 dc04 slmechanism sltransfer','slclaim slcompare yd22 slproof'],
  kr: ['ys05 ys06 krstem ys23 ys28','ys11 krrole ys18 krplace ys57','ys06 ys16 krv702'],
  py: ['pp07 pyidentity pp13','pp26 pybind pp63 pyfactory pyteststate','pp07 pp21 pp61 pp62'],
  dsa: ['dsgraph dsadj dsa17 dsav705','dsgraph dsrelax dsa19','dsgraph dsa18 dsdag dsa21 dsa22','dstree dsbst dsa09 dsa10'],
  research: ['resunit research01 researchv701 resinterval researchv807','resunit research09 research10 researchv805','research21 resaudit researchv706']
};

for (const [sid,paths] of Object.entries(chains)) {
  test(sid+' 的主干可从先修概念逐层抵达',()=>{
    const deps=graph(sid);
    const complete=new Set();
    const order=[];
    function visit(id,stack){
      if(complete.has(id))return;
      assert.ok(deps.has(id),sid+'/'+id);
      assert.ok(!stack.includes(id),stack.concat(id).join(' → '));
      for(const p of deps.get(id))visit(p,stack.concat(id));
      complete.add(id);
      order.push(id);
    }
    for(const id of deps.keys())visit(id,[]);
    for(const path of paths){
      const ids=path.split(' ');
      for(let i=1;i<ids.length;i++){
        assert.ok(deps.get(ids[i]).includes(ids[i-1]),path);
        assert.ok(order.indexOf(ids[i-1])<order.indexOf(ids[i]),path);
      }
    }
  });
}

test('2024 年公报初步核算的现价结构和可比价拉动分别核算',()=>{
  // https://www.stats.gov.cn/sj/zxfb/202502/t20250228_1958817.html
  const gdp=91414+492087+765583;
  assert.equal(gdp,1349084);
  assert.equal((765583/gdp*100).toFixed(1),'56.7');
  assert.equal((2.2+1.3+1.5).toFixed(1),'5.0');
});
