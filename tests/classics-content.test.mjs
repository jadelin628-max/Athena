import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (name) => JSON.parse(readFileSync(new URL('../content/subjects/' + name + '.json', import.meta.url), 'utf8'));
const digest = (cards) => createHash('sha256').update(cards.map(c => c.back.replace(/\s/g, '')).join('')).digest('hex');

test('四书来源原文保持完整且章节可定位', () => {
  const s = read('sishu');
  const cases = {
    dx: [16, '04bb1cdc687a092a9d849a13b05622909abf979c6001502cc382369c74698a83'],
    zy: [43, 'd6c20d60fd51e64e9e7d2f760ac4b814886c72e1eae9bcce63a5dae35e7ed910'],
    ly: [512, '88632158fc176a81056a63da1ce3b4e799d5db92afe20e1b21139c8efec4321c'],
    mz: [690, 'ded12986667e71a0a1f979abfe4716eff358411dcf03ea43974240d8c057dffe']
  };
  for (const [cat, [count, expected]] of Object.entries(cases)) {
    const cards = s.DATA.filter(c => c.cat === cat && !c.archived && c.id !== 'ssdxz01');
    assert.equal(cards.length, count, cat + ' 段落缺失');
    // 第二十二章保留原有简体旧卡；校验底本时按相同章节的同底本转换卡核对。
    const sourceCards = cards.map(c => c.id === 'zy07' ? s.DATA.find(x => x.id === 'sszy025') : c);
    assert.equal(digest(sourceCards), expected, cat + ' 原文字节顺序发生变化，须核对底本');
  }
  const zy = s.DATA.filter(c => c.cat === 'zy' && !c.archived);
  assert.equal(new Set(zy.map(c => /第(\d+)章/.exec(c.title)?.[1])).size, 33);
  assert.ok(zy.every(c => c.back.length > 3 && !/[《「『]$/.test(c.back) && !/^[》」』]/.test(c.back)));
  assert.ok(zy.find(c => c.title.includes('第33章·第1段')).back.startsWith('《诗》'));
  assert.equal(new Set(s.DATA.filter(c => c.cat === 'ly' && !c.archived).map(c => c.title.split('·')[1])).size, 20);
  assert.equal(new Set(s.DATA.filter(c => c.cat === 'mz' && !c.archived).map(c => c.title.split('·')[1])).size, 14);
  assert.ok(s.DATA.filter(c => c.archived).length >= 151, '原选段定义必须保留以便恢复学习记录');
});

test('孟子十四篇的章目、段次及正文可按固定版本核对', () => {
  const s = read('sishu');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const refs = source.mengziChapterReferences.pages;
  const counts = {梁惠王上:7,梁惠王下:16,公孫丑上:9,公孫丑下:14,滕文公上:5,滕文公下:10,
    離婁上:28,離婁下:33,萬章上:9,萬章下:9,告子上:20,告子下:16,盡心上:46,盡心下:38};
  const cards = s.DATA.filter(c => !c.archived && c.id.startsWith('ssmz'));
  assert.equal(refs.length, 14);
  assert.equal(refs.reduce((n,p) => n + p.chapterCount, 0), 260);
  for (const page of refs) {
    assert.equal(page.chapterCount, counts[page.section], page.section);
    assert.equal(page.url, 'https://zh.wikisource.org/wiki/Special:Redirect/revision/' + page.revision);
    assert.equal(page.chapters.length, page.chapterCount);
    for (const [i, chapter] of page.chapters.entries()) {
      assert.equal(chapter.number, i + 1, page.section);
      const first = cards.findIndex(c => c.id === chapter.firstCard);
      const last = cards.findIndex(c => c.id === chapter.lastCard);
      assert.ok(first >= 0 && last >= first, page.section + chapter.number);
      const items = cards.slice(first, last + 1);
      for (const [part, card] of items.entries()) {
        assert.equal(card.title, `《孟子》· ${page.displaySection}·第${chapter.number}章·第${part + 1}段`);
        assert.equal(card.front, '请完整背诵' + card.title + '。');
      }
      assert.equal(digest(items), chapter.textSha256, page.section + chapter.number + '：正文变化须核对底本');
    }
  }
  const corrected = cards.find(c => c.id === 'ssmz13008');
  assert.match(corrected.back, /见且犹不得亟/);
  assert.ok(!/\d|孟子正義/.test(corrected.back), '异文脚注不属于背诵正文');
  assert.ok(source.sourceCorrections.some(c => c.card === corrected.id));
});

test('四书五经活动卡无节选标题，朱熹补传保留独立来源', () => {
  for (const sid of ['sishu', 'wujing']) {
    const s = read(sid);
    assert.ok(s.DATA.filter(c => !c.archived).every(c => !/节选|節選/.test(c.title)), sid);
  }
  const s = read('sishu');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const record = source.supplements.find(p => p.card === 'ssdxz01');
  const card = s.DATA.find(c => c.id === record.card);
  const old = s.DATA.find(c => c.id === record.oldCard);
  assert.ok(old?.archived && card && !card.archived);
  assert.match(card.title, /朱熹.*补传/);
  assert.equal(record.url, 'https://zh.wikisource.org/wiki/Special:Redirect/revision/14096746');
  assert.equal(digest([card]), record.textSha256);
  assert.match(card.back, /^所谓致知在格物者/);
  assert.match(card.back, /此谓物格，此谓知之至也。$/);
  assert.ok(!/……|\.\.\./.test(card.back));
  const chapter = source.verifiedExistingClassics.find(p => p.card === 'zy07');
  const previous = s.DATA.find(c => c.id === chapter.card);
  const duplicate = s.DATA.find(c => c.id === chapter.duplicateCard);
  assert.ok(previous && !previous.archived && duplicate?.archived, '完整旧章恢复学习，重复卡保留但不重复学习');
  assert.ok(!/节选|節選/.test(previous.title));
  assert.equal(previous.front, '请完整背诵' + previous.title + '。');
  assert.equal(previous.back, '唯天下至诚，为能尽其性；能尽其性，则能尽人之性；能尽人之性，则能尽物之性；能尽物之性，则可以赞天地之化育；可以赞天地之化育，则可以与天地参矣。');
  assert.equal(digest([previous]), chapter.textSha256);
  assert.equal(digest([duplicate]), chapter.duplicateTextSha256);
});

test('每张归档的典籍旧选段都有可追溯的现行原文', () => {
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const records = source.excerptReplacements.records;
  const subjects = {sishu:read('sishu'),wujing:read('wujing')};
  const oldCards = Object.entries(subjects).flatMap(([sid,s]) =>
    s.DATA.filter(c => c.archived && /节选|節選/.test(c.title)).map(c => sid + ':' + c.id)).sort();
  assert.deepEqual(records.map(r => r.subject + ':' + r.oldCard).sort(), oldCards);
  for (const record of records) {
    const data = subjects[record.subject].DATA;
    const old = data.find(c => c.id === record.oldCard);
    assert.ok(old?.archived && record.passageCards.length > 0, record.oldCard);
    for (const id of record.passageCards) {
      const current = data.find(c => c.id === id);
      assert.ok(current && !current.archived, record.oldCard + ' → ' + id);
      assert.ok(current.cat === old.cat || (old.cat === 'cq' && current.cat === 'zhuan'), record.oldCard);
    }
  }
});

test('诗经每篇完整保留在独立卡中', () => {
  const s = read('wujing');
  const cards = s.DATA.filter(c => c.cat === 'shi' && !c.archived);
  assert.equal(cards.length, 305);
  assert.equal(new Set(cards.map(c => c.title)).size, 305);
  assert.equal(digest(cards), '9e9f0fc503d740ce56f91857e8a92e9e3d04e9fd98ef94a9733bfea68f12d7fc');
  assert.ok(cards.every(c => c.back.trim() && !/……|\.\.\./.test(c.back)));
});

test('五经固定来源覆盖章目并可核对每页对应原文', () => {
  const s = read('wujing');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const active = s.DATA.filter(c => !c.archived);
  assert.equal(source.pages.filter(p => p.work === '周易').length, 69);
  assert.equal(source.pages.filter(p => p.work === '尚书').length, 58);
  assert.equal(source.pages.filter(p => p.work === '礼记').length, 49);
  assert.equal(source.pages.filter(p => p.work === '左传').length, 12);
  assert.equal(source.pages.filter(p => p.work.startsWith('春秋经·')).length, 242);
  const jing = active.filter(c => c.cat === 'cq');
  const zhuan = active.filter(c => c.cat === 'zhuan');
  assert.equal(new Set(jing.map(c => c.title.split('·')[1])).size, 242);
  assert.equal(new Set(zhuan.map(c => c.title.split('·')[1]).filter(s => /公.*年/.test(s))).size, 255);
  assert.ok(zhuan.some(c => c.title.includes('悼公')));
  assert.ok(jing.some(c => c.back.includes('郑伯克段于鄢')));
  assert.ok(zhuan.some(c => c.back.includes('郑伯克段于鄢')));
  for (const page of source.pages) {
    assert.equal(page.url, 'https://zh.wikisource.org/wiki/Special:Redirect/revision/' + page.revision);
    const first = active.findIndex(c => c.id === page.firstCard);
    const last = active.findIndex(c => c.id === page.lastCard);
    assert.ok(first >= 0 && last >= first, page.section);
    const cards = active.slice(first, last + 1);
    assert.ok(cards.every(c => c.cat === page.category), page.section);
    assert.equal(digest(cards), page.textSha256, page.section + '：原文改变后需要重新核对底本');
  }
  assert.ok(active.every(c => !/【章目：|\{\{|\}\}|\[\[|\]\]|<\/?(?:ref|span)/i.test(c.back)));
  assert.ok(s.DATA.filter(c => c.archived).length >= 85);
});

test('周易引导语并入正文，来源网页标记归档且可保留学习记录', () => {
  const s = read('wujing');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const byId = Object.fromEntries(s.DATA.map(c => [c.id, c]));
  const repairs = source.structuralRepairs;
  assert.deepEqual(repairs.artifacts, ['wjyi00001', 'wjshu00116', 'wjli00480', 'wjzz00639']);
  for (const id of repairs.artifacts) assert.equal(byId[id]?.archived, true, id);
  assert.equal(repairs.headingPairs.length, 130);
  for (const pair of repairs.headingPairs) {
    assert.equal(byId[pair.oldCard]?.archived, true, pair.oldCard);
    assert.equal(byId[pair.oldCard]?.back, pair.heading);
    assert.ok(!byId[pair.card]?.archived && byId[pair.card]?.back.startsWith(pair.heading), pair.card);
  }
  const active = s.DATA.filter(c => !c.archived);
  assert.ok(active.every(c => !/^(?:彖曰：|象曰：|文言曰：|'{3,}|__\w+__|pt:Em Tradução:.*)$/.test(c.back)));
  for (const page of source.pages.filter(p => p.work === '周易' && p.section.startsWith('周易/'))) {
    const first = active.findIndex(c => c.id === page.firstCard);
    const last = active.findIndex(c => c.id === page.lastCard);
    const titles = active.slice(first, last + 1).map(c => c.title);
    assert.ok(titles.some(t => t.includes('·经文·第1段')), page.section);
    assert.ok(titles.some(t => t.includes('·彖传·第1段')), page.section);
    assert.ok(titles.some(t => t.includes('·象传·第1段')), page.section);
    assert.ok(titles.every(t => !t.includes('·第0段')), page.section);
  }
  assert.match(byId.wjshu00117.title, /第1段·第1组$/);
});

test('礼记长段按章次拆分并保留旧记录，字词次序不丢失', () => {
  const s = read('wujing');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const byId = Object.fromEntries(s.DATA.map(c => [c.id, c]));
  const normalize = text => text.replace(/[\s「」『』]/g, '');
  for (const repair of source.longPassageRepairs) {
    const old = repair.oldCards.map(id => byId[id]);
    const current = repair.cards.map(id => byId[id]);
    assert.ok(old.every(c => c?.archived) && current.every(c => c && !c.archived));
    assert.equal(normalize(old.map(c => c.back).join('')), normalize(current.map(c => c.back).join('')));
    assert.ok(current.every(c => /[。．！？」』]$/.test(c.back)), repair.oldCards.join(','));
    for (const c of current) {
      for (const [left,right] of [['「','」'],['『','』']]) assert.equal(c.back.split(left).length,c.back.split(right).length,c.id);
    }
    assert.ok(repair.reference.startsWith('https://'));
  }
  const zhongyong = s.DATA.filter(c => !c.archived && c.title.startsWith('《礼记》· 中庸·第'));
  for (let ch = 20; ch <= 33; ch++) {
    assert.ok(zhongyong.some(c => c.title.includes('第' + ch + '章·')), '中庸第 ' + ch + ' 章');
  }
  assert.ok(byId['wjli00403-p03'].back.startsWith('自诚明'));
  assert.ok(byId['wjli00339-p01'].back.startsWith('宰我曰'));
});

test('核对后的四书章节引号完整且修订有来源', () => {
  const s = read('sishu');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const ids = ['sszy011', 'sszy012', 'sszy013', 'sszy014', 'sszy015', 'sszy016',
    'ssly11022', 'ssly16012', 'ssly18004', 'ssmz10015'];
  for (const id of ids) {
    const card = s.DATA.find(c => c.id === id);
    assert.ok(card && !card.archived, id);
    for (const [left, right] of [['「', '」'], ['『', '』'], ['“', '”']]) {
      assert.equal(card.back.split(left).length, card.back.split(right).length, id + ' 引号未配对');
    }
    assert.match(source.sourceCorrections.find(c => c.card === id)?.reference || '', /^https:\/\//, id);
  }
});

test('诗词替换保留旧记录对应卡，活动卡的标题和提示符合规范', () => {
  const s = read('poem');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const records = source.poems.filter(p => p.oldCard);
  assert.equal(records.length, 22);
  for (const record of records) {
    const old = s.DATA.find(c => c.id === record.oldCard);
    const current = s.DATA.find(c => c.id === record.card);
    assert.ok(old?.archived && current && !current.archived, record.oldCard);
    assert.ok(current.back.length > old.back.length, record.oldCard);
  }
  const active = s.DATA.filter(c => !c.archived);
  assert.ok(active.every(c => !/节选/.test(c.title) && !/……|\.\.\./.test(c.back)));
  assert.ok(active.every(c => c.front === '请完整背诵' + c.title + '。'), '诗词正面应以作品名提问');
  for (const record of source.verifiedExistingPoems) {
    const card = active.find(c => c.id === record.card);
    assert.ok(card && digest([card]) === record.textSha256, record.card + '：已核对的旧诗正文发生变化');
    if (record.revision) assert.equal(record.url, 'https://zh.wikisource.org/wiki/Special:Redirect/revision/' + record.revision);
  }
  assert.match(active.find(c => c.id === 'pn56').title, /四句传本/);
  for (const [id, author] of [['pn101','杜牧'], ['pn43','于谦']]) {
    assert.ok(active.find(c => c.id === id).title.includes('传' + author), id + '：作者争议需保留');
    assert.ok(source.verifiedExistingPoems.find(r => r.card === id)?.supportingURL, id + '：保留争议依据');
  }
  const byId = Object.fromEntries(active.map(c => [c.id, c]));
  assert.match(byId.pf55.back, /雄兔/);
  assert.match(byId.pf94.back, /江州司馬青衫濕/);
  assert.match(byId.pf197.back, /世人苦被明日累/);
  assert.deepEqual(active.filter(c=>c.id.startsWith('pa')).map(c=>c.id).sort(),
    source.poems.filter(p=>p.card.startsWith('pa')).map(p=>p.card).sort());
});

test('旧诗自动对照记录固定来源，并随正文变化要求复核', () => {
  const s = read('poem');
  const source = JSON.parse(readFileSync(new URL('../content/classics-sources.json', import.meta.url), 'utf8'));
  const comparison = source.automaticPoemComparisons;
  const active = Object.fromEntries(s.DATA.filter(c => !c.archived).map(c => [c.id, c]));
  assert.match(comparison.description, /不能代替人工校勘/);
  assert.equal(new Set(comparison.records.map(r => r.card)).size, comparison.records.length);
  assert.ok(comparison.records.length >= 80);
  for (const r of comparison.records) {
    const file = comparison.files[r.source];
    assert.ok(active[r.card] && digest([active[r.card]]) === r.textSha256, r.card);
    assert.ok(Number.isInteger(r.sourceIndex) && r.sourceIndex >= 0, r.card);
    assert.match(r.normalizedTextSha256, /^[0-9a-f]{64}$/);
    assert.ok(file?.url.includes(source.chinesePoetry.commit) && /^[0-9a-f]{64}$/.test(file.sha256), r.card);
  }
  assert.match(active.pn13.title, /其三/);
  assert.match(active.pn175.title, /作者有争议/);
  for (const record of source.poemTitleClarifications) {
    assert.ok(active[record.card] && record.reference.startsWith('https://'), record.card);
  }
});

test('新原典卡不提前展示答案正文，并附可追溯许可', () => {
  for (const sid of ['sishu', 'wujing', 'poem']) {
    const s = read(sid);
    assert.match(s.SOURCE_NOTICE, /classics-sources/);
    for (const c of s.DATA.filter(c => !c.archived && (sid === 'poem' || /^(?:ssdx|sszy|ssly|ssmz|wjshi|wjyi|wjshu|wjli|wjcq|wjzz)/.test(c.id)))) {
      assert.ok(c.front.startsWith('请完整背诵'), c.id);
      assert.ok(!c.front.includes(c.back.slice(0, 12)), c.id);
    }
  }
  const license = readFileSync(new URL('../content/licenses/chinese-poetry-MIT.txt', import.meta.url), 'utf8');
  assert.match(license, /Copyright \(c\) 2016 JackeyGao/);
});
