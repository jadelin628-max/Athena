import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { importanceSignature } from './importance-signature.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJSON = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const subjectPath = (base, id) => path.join(base, 'content', 'subjects', id + '.json');
const manifest = base => readJSON(path.join(base, 'content', 'manifest.json'));
function subject(base, id) {
  if (!manifest(base).subjects.includes(id)) throw new Error('学科不存在');
  const raw = fs.readFileSync(subjectPath(base, id), 'utf8');
  return { data: JSON.parse(raw), revision: hash(raw) };
}
function occurrences(value, needles, at = '') {
  const hits = [];
  if (typeof value === 'string' && needles.includes(value)) hits.push(at);
  else if (value && typeof value === 'object') for (const [key, v] of Object.entries(value)) {
    if (needles.includes(key)) hits.push(at + '/' + key);
    hits.push(...occurrences(v, needles, at + '/' + key));
  }
  return hits;
}
export function references(base, sid, id, data) {
  const other = structuredClone(data);
  delete other.DATA; delete other.META;
  const hits = occurrences(other, [id, sid + ':' + id]).map(p => '本学科' + p);
  const mf = manifest(base);
  for (const otherId of mf.subjects) if (otherId !== sid) {
    hits.push(...occurrences(subject(base, otherId).data, [sid + ':' + id]).map(p => otherId + p));
  }
  for (const bank of mf.banks) {
    const b = readJSON(path.join(base, 'content', 'banks', bank + '.json'));
    hits.push(...occurrences(b, bank === sid ? [id, sid + ':' + id] : [sid + ':' + id]).map(p => '题库 ' + bank + p));
  }
  return hits;
}
function bank(base, id) {
  if (!manifest(base).banks.includes(id)) throw new Error('题库不存在');
  const raw = fs.readFileSync(path.join(base, 'content', 'banks', id + '.json'), 'utf8');
  return { data: JSON.parse(raw), revision: hash(raw) };
}
// 重要度由构建工具计算，编辑器只读取结果；旧 META 星级仅保留作兼容回退。
export function editorImportance(base, sid) {
  const s = subject(base, sid).data;
  const output = path.join(base, 'data', 'importance.js');
  if (!fs.existsSync(output)) return { stars: {}, stale: true };
  const raw = fs.readFileSync(output, 'utf8');
  const marker = 'window.IMPORTANCE = ';
  const start = raw.indexOf(marker), end = raw.lastIndexOf(';');
  if (start < 0 || end < start) throw new Error('重要度结果格式无效，请重新计算');
  const data = JSON.parse(raw.slice(start + marker.length, end));
  const cards = data.subjects?.[sid]?.cards || {};
  const stars = {};
  for (const card of s.DATA || []) {
    const n = cards[card.id]?.k;
    if (Number.isInteger(n) && n >= 1 && n <= 5) stars[card.id] = n;
  }
  const bankFile = path.join(base, 'content', 'banks', sid + '.json');
  const mathBankFile = path.join(base, 'content', 'banks', 'math3.json');
  const currentBank = fs.existsSync(bankFile) ? readJSON(bankFile) : { questions: [] };
  const mathBank = sid === 'stats' && fs.existsSync(mathBankFile) ? readJSON(mathBankFile) : null;
  const expected = importanceSignature(s, currentBank, mathBank);
  const stale = data.subjects?.[sid]?.inputHash !== expected;
  return { stars, stale };
}
function saveFile(base, file, data, prefix) {
  const backupDir = path.join(base, 'backup', 'content-editor');
  fs.mkdirSync(backupDir, { recursive: true });
  const backup = path.join(backupDir, `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.json`);
  fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL);
  const tmp = file + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' }); fs.renameSync(tmp, file); }
  finally { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); }
  return { revision: hash(fs.readFileSync(file)), backup: path.relative(base, backup) };
}
export function updateQuestion(base, sid, input) {
  const {data, revision} = bank(base, sid);
  if (revision !== input.revision) throw new Error('文件已被其他操作修改，请重新加载后再保存');
  const {operation, question:q} = input;
  if (!q || typeof q.id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{1,99}$/.test(q.id)) throw new Error('题目标识无效');
  const i = data.questions.findIndex(x => x.id === q.id);
  if (operation === 'delete') {
    if (i < 0) throw new Error('题目不存在');
    const others = structuredClone(data); others.questions.splice(i, 1);
    const refs = occurrences(others, [q.id]);
    if (refs.length) throw new Error('题库中仍有引用，不能删除：' + refs.slice(0, 5).join('、'));
    data.questions.splice(i,1);
  } else {
    if (!['add','edit'].includes(operation)) throw new Error('不支持的操作');
    if (operation === 'add' && i >= 0) throw new Error('题目标识已存在');
    if (operation === 'edit' && i < 0) throw new Error('题目不存在');
    for (const k of ['no','school','stem','answer']) if (typeof q[k] !== 'string' || !q[k].trim()) throw new Error('题号、来源、题干和答案均不能为空');
    if (!Number.isInteger(q.year) || q.year < 1900 || q.year > 2100 || !q.school.includes(String(q.year))) throw new Error('年份无效或来源未包含年份');
    if (!data.types.some(t => t.key === q.type)) throw new Error('题型不在题库中');
    if (!Number.isInteger(q.star) || q.star < 1 || q.star > 5) throw new Error('难度应为 1–5');
    if (!Array.isArray(q.tags) || !q.tags.length || new Set(q.tags).size !== q.tags.length) throw new Error('至少填写一个不重复的知识点标签');
    for (const tag of q.tags) {
      if (typeof tag !== 'string') throw new Error('标签无效');
      const [a,b,...rest] = tag.split(':');
      if (rest.length) throw new Error('标签无效：' + tag);
      const target = b ? a : data.subjectId || sid, id = b || a;
      if (!manifest(base).subjects.includes(target) || !subject(base,target).data.DATA.some(c => c.id === id)) throw new Error('知识点标签不存在：' + tag);
    }
    if (!q.src || typeof q.src.file !== 'string' || !q.src.file.trim() || typeof q.src.no !== 'string' || !q.src.no.trim()) throw new Error('请填写真实题源文件与出处题号');
    if (q.options && (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some(x => typeof x !== 'string' || !x.trim()))) throw new Error('选择题必须填写四个选项');
    if (q.origin && q.origin !== 'year') throw new Error('只允许收录真实真题');
    const next = {...(i >= 0 ? data.questions[i] : {}), ...q, src:{...(i >= 0 ? data.questions[i].src : {}), ...q.src}};
    if (!Object.hasOwn(q.src, 'page')) delete next.src.page;
    if (!q.src.note || !q.src.note.trim()) delete next.src.note;
    for (const key of ['options','hint','traps','altAnswer']) if (!q[key] || (typeof q[key] === 'string' && !q[key].trim())) delete next[key];
    if (i < 0) { next.origin='year'; data.questions.push(next); } else data.questions[i]=next;
  }
  return saveFile(base, path.join(base,'content','banks',sid+'.json'), data, 'bank-'+sid);
}
export function updateCard(base, sid, input) {
  const { data, revision } = subject(base, sid);
  if (input.revision !== revision) throw new Error('文件已被其他操作修改，请重新加载后再保存');
  const { operation, card, meta } = input;
  if (!card || typeof card.id !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_-]{1,63}$/.test(card.id)) throw new Error('卡片标识须为 2–64 位字母、数字、下划线或连字符，并以字母开头');
  const i = data.DATA.findIndex(c => c.id === card.id);
  if (operation === 'delete') {
    if (i < 0) throw new Error('卡片不存在');
    const refs = references(base, sid, card.id, data);
    if (refs.length) throw new Error('仍有关联，不能直接删除：' + refs.slice(0, 6).join('、') + (refs.length > 6 ? ' 等' : ''));
    data.DATA.splice(i, 1); delete data.META[card.id];
  } else {
    if (!['add', 'edit'].includes(operation)) throw new Error('不支持的操作');
    if (operation === 'add' && i >= 0) throw new Error('卡片标识已存在');
    if (operation === 'edit' && i < 0) throw new Error('卡片不存在');
    if (!Object.hasOwn(data.CATS, card.cat)) throw new Error('请选择已有章节');
    for (const key of ['title', 'front', 'back']) if (typeof card[key] !== 'string' || !card[key].trim()) throw new Error('标题、正面和答案均不能为空');
    const phrase = typeof input.phrase === 'string' ? input.phrase : Array.isArray(meta) ? meta[1] : '';
    if (typeof phrase !== 'string' || !phrase.trim()) throw new Error('检索短语不能为空');
    if (card.ctype && !['concept','formula','theorem','distinction','procedure','application'].includes(card.ctype)) throw new Error('卡片类型无效');
    // 保留既有对象上的其它属性，避免表单编辑时丢失信息。
    const next = { ...(i >= 0 ? data.DATA[i] : {}), id: card.id, cat: card.cat, title: card.title, front: card.front, back: card.back };
    if (card.ctype) next.ctype = card.ctype; else delete next.ctype;
    if (card.archived) next.archived = true; else delete next.archived;
    if (i >= 0) data.DATA[i] = next; else data.DATA.push(next);
    const previous = data.META[card.id];
    const fallback = Array.isArray(previous) && Number.isInteger(previous[0]) && previous[0] >= 1 && previous[0] <= 5 ? previous[0] : 3;
    data.META[card.id] = [fallback, phrase];
  }
  return saveFile(base, subjectPath(base, sid), data, sid);
}
export function createEditor(base = root) {
  const token = crypto.randomBytes(32).toString('hex');
  const html = fs.readFileSync(path.join(root, 'tools', 'content-editor.html'));
  const bankHtml = fs.readFileSync(path.join(root, 'tools', 'bank-editor.html'));
  const server = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
    const reply = (status, obj) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
    try {
      const url = new URL(req.url, 'http://localhost');
      if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host || '')) return reply(403, {error:'仅限本机访问'});
      if ((req.method === 'GET' || req.method === 'OPTIONS') && url.pathname === '/health') {
        const origin = req.headers.origin || '';
        if (origin) {
          let parsed; try { parsed = new URL(origin); } catch { return reply(403, {error:'来源无效'}); }
          const local = parsed.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname);
          const official = origin === 'https://jadelin628-max.github.io';
          if (!local && !official) return reply(403, {error:'来源无权查询'});
          res.setHeader('Access-Control-Allow-Origin', origin);
          res.setHeader('Vary', 'Origin');
          if (req.headers['access-control-request-private-network'] === 'true') res.setHeader('Access-Control-Allow-Private-Network', 'true');
        }
        if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Methods':'GET, OPTIONS' }); return res.end(); }
        return reply(200, { service:'athena-content-editor', ready:true, workspace:editorWorkspaceId(base) });
      }
      if (req.method === 'GET' && url.pathname === '/open') {
        if (req.headers['sec-fetch-mode'] !== 'navigate' || req.headers['sec-fetch-dest'] !== 'document') return reply(403,{error:'请在浏览器中打开'});
        const theme = url.searchParams.get('theme');
        const query = (theme === 'light' || theme === 'dark') ? '?theme=' + theme : '';
        res.writeHead(302, {Location:'/' + query + '#' + token, 'Referrer-Policy':'no-referrer'}); return res.end();
      }
      if (req.method === 'GET' && url.pathname === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(html); }
      if (req.method === 'GET' && url.pathname === '/bank') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(bankHtml); }
      if (req.method === 'GET' && url.pathname.startsWith('/katex/')) {
        const rel = url.pathname.slice('/katex/'.length);
        if (!/^(?:katex\.min\.(?:js|css)|fonts\/[A-Za-z0-9_.-]+\.(?:woff2?|ttf))$/.test(rel)) return reply(404, {error:'路径不存在'});
        const file = path.join(root,'katex',rel); if (!fs.existsSync(file)) return reply(404,{error:'资源不存在'});
        const mime = rel.endsWith('.js') ? 'text/javascript' : rel.endsWith('.css') ? 'text/css' : rel.endsWith('.woff2') ? 'font/woff2' : rel.endsWith('.woff') ? 'font/woff' : 'font/ttf';
        res.writeHead(200,{'Content-Type':mime}); return fs.createReadStream(file).pipe(res);
      }
      if (req.method === 'GET' && (url.pathname === '/editor-theme.css' || url.pathname === '/fonts/inter-latin.woff2')) {
        const file = url.pathname === '/editor-theme.css' ? path.join(root, 'tools', 'editor-theme.css') : path.join(root, 'fonts', 'inter-latin.woff2');
        res.writeHead(200, {'Content-Type': url.pathname.endsWith('.css') ? 'text/css; charset=utf-8' : 'font/woff2'});
        return fs.createReadStream(file).pipe(res);
      }
      if (req.method === 'GET' && url.pathname === '/editor-theme.js') { res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'}); return fs.createReadStream(path.join(root,'tools','editor-theme.js')).pipe(res); }
      if (req.method === 'GET' && url.pathname === '/preview.js') { res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'}); return fs.createReadStream(path.join(root,'tools','editor-preview.js')).pipe(res); }
      if (req.headers['x-editor-token'] !== token) return reply(403, { error: '无访问权限' });
      if (req.method === 'GET' && url.pathname === '/api/subjects') return reply(200, manifest(base).subjects.map(id => { const d = subject(base, id).data; return { id, name: d.name }; }));
      if (req.method === 'GET' && url.pathname === '/api/subject') return reply(200, subject(base, url.searchParams.get('id')));
      if (req.method === 'GET' && url.pathname === '/api/importance') return reply(200, editorImportance(base, url.searchParams.get('id')));
      if (req.method === 'GET' && url.pathname === '/api/banks') return reply(200, manifest(base).banks.map(id => { const d = bank(base, id).data; return {id, name:d.name}; }));
      if (req.method === 'GET' && url.pathname === '/api/bank') return reply(200, bank(base, url.searchParams.get('id')));
      if (req.method === 'POST' && ['/api/card','/api/question'].includes(url.pathname)) {
        let raw = ''; for await (const chunk of req) { raw += chunk; if (raw.length > 500000) throw new Error('请求过大'); }
        const input = JSON.parse(raw); return reply(200, url.pathname === '/api/card' ? updateCard(base, input.subject, input) : updateQuestion(base, input.subject, input));
      }
      reply(404, { error: '路径不存在' });
    } catch (error) { reply(400, { error: error.message }); }
  });
  return { server, token };
}
export function editorWorkspaceId(base) {
  return crypto.createHash('sha256').update(path.resolve(base)).digest('hex').slice(0, 16);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { server, token } = createEditor();
  server.listen(17846, '127.0.0.1', () => console.log(`内容编辑器已启动，打开 http://127.0.0.1:${server.address().port}/#${token}\n结束时按 Ctrl+C。请勿分享此地址。`));
}
