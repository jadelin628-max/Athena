import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));

test('韩语词汇与所选词典资料逐条可追溯且不重复', () => {
  const subject = read('content/subjects/kr.json');
  const source = read('content/korean-sources.json');
  assert.equal(source.vocabulary.commit, '7114e27246c10a53feccb3b6b1dba83d3e17cda0');
  assert.equal(source.dictionary.mirrorRevision, '1ba29964518a8e859e5898cdeacfc46ff8215a60');
  assert.equal(source.records.length, 1122);
  assert.equal(new Set(source.records.map(x => x.card)).size, source.records.length);
  assert.equal(new Set(source.records.map(x => x.word)).size, source.records.length);
  const cards = new Map(subject.DATA.map(c => [c.id, c]));
  for (const r of source.records) {
    const card = cards.get(r.card);
    assert.ok(card && !card.archived, r.card);
    assert.equal(card.title, r.word);
    assert.ok(['vocab','vadv'].includes(card.cat));
    assert.match(card.front, /的常见含义是什么/);
    assert.match(card.back, /^[\u3400-\u9fff，、； 。]+$/);
    assert.match(r.dictionaryTextSha256, /^[a-f0-9]{64}$/);
    assert.equal(createHash('sha256').update(card.back).digest('hex'), r.glossSha256, r.word + ' 的释义变化须重新核对来源');
    assert.match(r.sourceEntry, /^v0[1-6]-c\d+-u\d+-\d+$/);
  }
  assert.equal(source.vocabulary.files.length, 6);
  assert.ok(source.vocabulary.files.every(f => /^[a-f0-9]{64}$/.test(f.sha256) && f.url.includes(source.vocabulary.commit)));
  assert.match(subject.SOURCE_NOTICE, /CC BY-SA 3\.0/);
  assert.ok(!source.records.some(x => x.word === '사물'), '释义不一致的候选词不得自动导入');
  const income = source.records.find(x => x.word === '저소득층');
  assert.equal(cards.get(income.card).back, '低收入阶层。');
});
