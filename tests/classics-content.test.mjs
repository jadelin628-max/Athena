import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (name) => JSON.parse(readFileSync(new URL('../content/subjects/' + name + '.json', import.meta.url), 'utf8'));
const digest = (cards) => createHash('sha256').update(cards.map(c => c.back.replace(/\s/g, '')).join('')).digest('hex');

test('四书来源原文保持完整且章节可定位', () => {
  const s = read('sishu');
  const cases = {
    dx: [16, '79be71ed68d8e22545a05c38490eec15562f20bcdfb30b13b38a8b88e0c1f3fb'],
    zy: [43, 'b2a0a770c2224a744ba26f61759c3d55ed5dde533e0d4f45d4c19818151c040f'],
    ly: [512, 'be861676c8c44f8e62a11be5653bd4469dc4fdf4933beb4bd0f151893adab977'],
    mz: [690, '48e6965cc3d617acc3f0ea3e0cde2916f129a68ebda64fd44cc95c6507bb285e']
  };
  for (const [cat, [count, expected]] of Object.entries(cases)) {
    const cards = s.DATA.filter(c => c.cat === cat && !c.archived && c.id !== 'ssdxz01');
    assert.equal(cards.length, count, cat + ' 段落缺失');
    // 第二十二章保留原有简体旧卡；校验底本时按相同章节的繁体来源卡核对。
    const sourceCards = cards.map(c => c.id === 'zy07' ? s.DATA.find(x => x.id === 'sszy025') : c);
    assert.equal(digest(sourceCards), expected, cat + ' 原文字节顺序发生变化，须核对底本');
  }
  const zy = s.DATA.filter(c => c.cat === 'zy' && !c.archived);
  assert.equal(new Set(zy.map(c => /第(\d+)章/.exec(c.title)?.[1])).size, 33);
  assert.ok(zy.every(c => c.back.length > 3 && !/[《「『]$/.test(c.back) && !/^[》」』]/.test(c.back)));
  assert.ok(zy.find(c => c.title.includes('第33章·第1段')).back.startsWith('《詩》'));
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
        assert.equal(card.title, `《孟子》· ${page.section}·第${chapter.number}章·第${part + 1}段`);
        assert.equal(card.front, '请完整背诵' + card.title + '。');
      }
      assert.equal(digest(items), chapter.textSha256, page.section + chapter.number + '：正文变化须核对底本');
    }
  }
  const corrected = cards.find(c => c.id === 'ssmz13008');
  assert.match(corrected.back, /見且猶不得亟/);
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
  assert.match(card.back, /^所謂致知在格物者/);
  assert.match(card.back, /此謂物格，此謂知之至也。$/);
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
  assert.equal(digest(cards), '36165921f252c05037a9e2f8215204b28c6e8c00b564369e5798bf087e49e089');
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
  assert.ok(jing.some(c => c.back.includes('鄭伯克段于鄢')));
  assert.ok(zhuan.some(c => c.back.includes('鄭伯克段于鄢')));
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
  assert.equal(active.filter(c => c.id.startsWith('pa')).length, 28);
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
