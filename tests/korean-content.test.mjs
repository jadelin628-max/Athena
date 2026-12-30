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

test('韩语基础读音采用官方示例，并记录规则来源', () => {
  const subject = read('content/subjects/kr.json');
  const source = read('content/korean-sources.json');
  const card = id => subject.DATA.find(c => c.id === id);
  assert.match(card('ys02').back,/ㅜ 与 ㅠ 各相差一短竖/);
  assert.match(card('ys05').back,/双写收音.*ㅆ.*复合收音.*ㄺ.*ㄵ/);
  const liaison = card('ys07').back;
  assert.ok(liaison.includes('옷 单独读 [옫]') && liaison.includes('옷이 读 [오시]'));
  for (const example of ['먹어요 → [머거요]', '있어요 → [이써요]', '밥을 → [바블]']) {
    assert.ok(liaison.includes(example), example);
  }
  assert.ok(!/먹\/거\/요|바쁠/.test(liaison), '不得使用已确认的错误读音');
  assert.ok(liaison.includes('收音 ㅇ 不转移'));
  assert.ok(card('ys08').back.includes('같이 [가치]') && card('ys08').back.includes('국물 [궁물]'));
  assert.ok(card('ys09').back.includes('신라 [실라]') && card('ys09').back.includes('설날 [설랄]'));
  assert.ok(card('ys10').back.includes('ga、kka、ka'));
  for (const id of ['ys02','ys04','ys05','ys06','ys07','ys08','ys09','ys10']) {
    const entry = source.pronunciationCorrections.find(r => r.card === id);
    assert.ok(entry?.url?.startsWith('https://'), id + ' 缺少可复核的来源');
  }
});

test('补充语法有可复核词典条目并保留韩文语境', () => {
  const subject = read('content/subjects/kr.json');
  const source = read('content/korean-sources.json');
  const cards = Object.fromEntries(subject.DATA.filter(c => !c.archived).map(c => [c.id, c]));
  assert.deepEqual(source.grammarAdditions.map(r => r.card).sort(), Object.keys(cards).filter(id => /^kga\d+$/.test(id)).sort());
  assert.equal(new Set(source.grammarAdditions.map(r => r.card)).size, source.grammarAdditions.length);
  for (const record of source.grammarAdditions) {
    const card = cards[record.card];
    assert.ok(card && ['gram', 'gmid', 'gadv'].includes(card.cat), record.card);
    assert.match(card.back, /[가-힣]/, record.card);
    assert.match(record.url, /^https:\/\/krdict\.korean\.go\.kr\/kor\/dicSearch\/SearchView\?ParaWordNo=\d+$/);
    assert.match(record.scope, /本项目撰写/);
  }
});

test('听觉动词的不规则活用', () => {
  assert.match(read('content/subjects/kr.json').DATA.find(c=>c.id==='ys77').back,/ㄷ 不规则/);
});
