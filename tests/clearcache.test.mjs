// tests/clearcache.test.mjs —— 「强制清除缓存并更新」在移动端的三个坑
//
// 用户报障：移动端点了这个按钮，刷新后还是旧版本。实测（headless + iPhone UA）
// 按钮本身能点、也确实 reload 了，但 CacheStorage 清空后又被旧内容填回来——
// 根因是 reload 用的是同一个 URL，移动端 Safari 直接命中 index.html 的 HTTP 缓存
// （里面还引用着旧的 ?v=），CacheStorage 清了、HTTP 缓存没清。
// 这组守卫锁住修法：注销全部 registration → 清空全部 CacheStorage → 带一次性参数硬跳转。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = fs.readFileSync(path.join(ROOT, 'src', 'actions.mjs'), 'utf8');

const start = SRC.indexOf("case 'clearcache':");
const BLOCK = start < 0 ? '' : SRC.slice(start, start + 2600);

test('清缓存分支存在，且按「注销 → 清缓存 → 跳转」串联', () => {
  assert.ok(start > 0, '找不到 clearcache 分支');
  assert.ok(
    BLOCK.includes('unregisterAll().then(clearCaches).then(hardReload)'),
    '三步必须串成一条链：先停掉旧 worker，再清缓存，最后跳转'
  );
});

test('注销的是全部 registration，不是当前 scope 的一个', () => {
  assert.ok(BLOCK.includes('getRegistrations'), '优先用 getRegistrations 取全部 worker');
  assert.ok(BLOCK.includes('r.unregister()'), '逐个 unregister，多 scope / 多 worker 才清得干净');
  assert.ok(BLOCK.includes('getRegistration'), '旧浏览器没有 getRegistrations 时仍要能降级');
});

test('跳转带一次性参数，不再用同 URL 的 reload', () => {
  assert.ok(BLOCK.includes("searchParams.set('_r'"), '硬跳转必须带一次性参数绕开 HTTP 缓存');
  assert.ok(BLOCK.includes('location.replace'), '用 replace 而不是 reload');
  assert.ok(!BLOCK.includes('location.reload()'), '同 URL reload 会命中移动端 HTTP 缓存，正是本次报障的根因');
});

test('落地后从地址栏抹掉 _r，避免分享链接带时间戳', () => {
  assert.ok(SRC.includes("searchParams.delete('_r')"), '页面加载后清理一次性参数');
});

test('PWA 吞掉跳转时有手动兜底，不让用户干等', () => {
  assert.ok(BLOCK.includes('3500'), '3.5 秒兜底计时器');
  assert.ok(BLOCK.includes('彻底关闭'), '给出 iOS 独立窗口的手动指引');
});
