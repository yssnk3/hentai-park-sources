// Build a HentaiPark apiVersion:2 source index (index.json) from sources/*.js + registry/sites.json.
// Spec: https://github.com/twobirdsfly/Hentai-Park/blob/main/docs/SOURCE_API.md (§发布 / §源仓库)
//   repo index = { name, apiVersion: 2, sources: [{ key, name, version, minAppVersion, type, category,
//                  description, file|url, sha256, apiVersion }] }
// Validation mirrors tools/publish_sources.mjs: key [A-Za-z0-9_-]{1,100} != _app, version x.y.z, sha256 64 hex.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'sources');
const REG = JSON.parse(readFileSync(path.join(ROOT, 'registry/sites.json'), 'utf8'));
const VERSION = process.env.SOURCE_VERSION || '0.1.0';
const MIN_APP = process.env.MIN_APP_VERSION || '0.9.2';

const CAP_ZH = {
  home: '首页推荐', search: '搜索', detail: '详情/播放', actor: '演员',
  category: '分类/标签', novel: '小说', comic: '漫画', live: '直播',
  community: '社区', gallery: '图集',
};
// 类型判定：先按显式覆盖，再按能力词元；type 决定内容行为，category 决定归类。
const OVERRIDE = {
  live: ['video', 'live'], qysq: ['video', 'live'],
  akmh: ['comic', 'doujin'], mmmh: ['comic', 'doujin'], hhlz: ['comic', 'doujin'],
  mw: ['comic', 'doujin'], jmtt: ['comic', 'doujin'],
  javdb: ['video', 'jav'], jdb: ['video', 'jav'],
  box: ['article', 'other'], selection: ['article', 'other'],
};
function kind(ch) {
  if (OVERRIDE[ch.code]) return OVERRIDE[ch.code];
  const caps = ch.capabilities || [];
  if (caps.includes('comic')) return ['comic', 'doujin'];
  if (caps.includes('novel') && !caps.includes('comic')) return ['novel', 'novel'];
  if (caps.includes('gallery') && !caps.includes('detail')) return ['gallery', 'gallery'];
  return ['video', 'jav'];
}
function describe(ch, type) {
  const caps = (ch.capabilities || []).map(c => CAP_ZH[c]).filter(Boolean);
  const bits = [];
  bits.push(caps.length ? `支持${caps.join('、')}` : '无页面能力声明');
  if (ch.network.parse) bits.push('含直连站点解析(parse.dart)');
  if (ch.network.transformer) bits.push('含响应转换(transformer.dart)');
  if (ch.direct_urls.length) bits.push(`直连站点 ${[...new Set(ch.direct_urls.map(u => { try { return new URL(u).host; } catch { return ''; } }))].filter(Boolean).join(' / ')}`);
  bits.push('后端经 917api 轮换域名，需签名头（算法未恢复）');
  return bits.join('；');
}
const isKey = k => typeof k === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(k) && k !== '_app';
const isVer = v => /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v);
const sha256 = b => createHash('sha256').update(b).digest('hex');

const files = new Set(readdirSync(SRC).filter(f => f.endsWith('.js') && f !== 'index.js'));
const entries = [];
const skipped = [];
for (const ch of REG.channels) {
  if (!ch.has_module) { skipped.push({ key: ch.code, reason: 'icon-only：无 Dart 模块，不是站点插件' }); continue; }
  const file = ch.code + '.js';
  if (!files.has(file)) { skipped.push({ key: ch.code, reason: 'sources/ 下缺文件' }); continue; }
  if (!isKey(ch.code)) throw new Error('invalid key: ' + ch.code);
  const buf = readFileSync(path.join(SRC, file));
  const [type, category] = kind(ch);
  entries.push({
    key: ch.code,
    name: ch.name,
    version: VERSION,
    minAppVersion: MIN_APP,
    type,
    category,
    description: describe(ch, type),
    file: 'sources/' + file,
    sha256: sha256(buf),
    apiVersion: 2,
  });
  files.delete(file);
}
// 图标渠道的脚本仍随仓库发布（保留原始产物），只是不进索引，不算孤儿。
const iconOnly = new Set(REG.channels.filter(c => !c.has_module).map(c => c.code + '.js'));
for (const orphan of files) {
  if (!iconOnly.has(orphan)) skipped.push({ key: orphan, reason: 'sources/ 中存在但注册表无对应渠道' });
}

// ---- validation ----
const problems = [];
const seen = new Set();
for (const e of entries) {
  if (seen.has(e.key)) problems.push(e.key + ': duplicate key');
  seen.add(e.key);
  if (!isVer(e.version)) problems.push(e.key + ': version not x.y.z');
  if (!isVer(e.minAppVersion)) problems.push(e.key + ': minAppVersion not x.y.z');
  if (!/^[0-9a-f]{64}$/.test(e.sha256)) problems.push(e.key + ': sha256 malformed');
  if (e.apiVersion !== 2) problems.push(e.key + ': apiVersion must be 2');
  if (!existsSync(path.join(ROOT, e.file))) problems.push(e.key + ': file missing');
}
if (problems.length) { console.error('INVALID:', problems); process.exit(1); }

const index = {
  name: '暮色 avbox 渠道逆向源（HentaiPark 第三方仓库）',
  apiVersion: 2,
  sources: entries.sort((a, b) => a.key.localeCompare(b.key)),
};
writeFileSync(path.join(ROOT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
console.log(JSON.stringify({
  entries: index.sources.length,
  skipped: skipped.length,
  bytes: index.sources.reduce((a, e) => a + readFileSync(path.join(ROOT, e.file)).length, 0),
  types: index.sources.reduce((m, e) => (m[e.type] = (m[e.type] || 0) + 1, m), {}),
  categories: index.sources.reduce((m, e) => (m[e.category] = (m[e.category] || 0) + 1, m), {}),
}, null, 2));
if (skipped.length) console.log('skipped:', JSON.stringify(skipped));
