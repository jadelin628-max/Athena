#!/usr/bin/env node
// 本机预览及内容编辑服务；只监听回环地址，编辑器继续使用独立的访问令牌。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEditor, editorWorkspaceId } from './content-editor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const allowedFiles = new Set(['index.html', 'app.js', 'style.css', 'linear-preview.css', 'sw.js', 'manifest.webmanifest', 'manifest-linear.webmanifest']);
const allowedDirs = ['data/', 'assets/', 'fonts/', 'icons/', 'katex/'];
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'application/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.woff2':'font/woff2', '.woff':'font/woff', '.ttf':'font/ttf', '.webmanifest':'application/manifest+json; charset=utf-8' };

export function createPreviewServer() {
  return http.createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return; }
    let name;
    try { name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html'; }
    catch { res.writeHead(400); res.end(); return; }
    const file = path.resolve(root, name);
    const rel = path.relative(root, file).replace(/\\/g, '/');
    if (rel.startsWith('..') || path.isAbsolute(rel) || !(allowedFiles.has(rel) || allowedDirs.some(dir => rel.startsWith(dir)))) { res.writeHead(404); res.end(); return; }
    fs.stat(file, (err, stat) => {
      if (err || !stat.isFile()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      if (req.method === 'HEAD') res.end(); else fs.createReadStream(file).pipe(res);
    });
  });
}

const listen = (server, port) => new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(port, '127.0.0.1', () => { server.removeListener('error', reject); resolve(); });
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const preview = createPreviewServer();
  const editor = createEditor().server;
  try {
    await listen(preview, 8080);
    try { await listen(editor, 17846); }
    catch (error) {
      if (error.code !== 'EADDRINUSE') throw error;
      const health = await fetch('http://127.0.0.1:17846/health', { signal: AbortSignal.timeout(2000) }).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!health || health.service !== 'athena-content-editor' || !health.ready) throw error;
      if (health.workspace !== editorWorkspaceId(root)) throw new Error('编辑器端口 17846 被其他工作树的服务占用；请关闭那个服务后重试');
      console.log('内容编辑服务已在运行。');
    }
    console.log('Athena 本机预览：http://127.0.0.1:8080/');
    console.log('设置 → 数据与同步 → 本机内容编辑器。结束时按 Ctrl+C。');
  } catch (error) {
    preview.close(); editor.close();
    console.error('启动失败：' + (error.code === 'EADDRINUSE' ? '端口已被其他程序占用。' : error.message));
    process.exitCode = 1;
  }
}
