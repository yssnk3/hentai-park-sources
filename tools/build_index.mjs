// 由 park/*.js 生成 HentaiPark apiVersion:2 源索引（index.json）。
// 规范：https://github.com/twobirdsfly/Hentai-Park/blob/main/docs/SOURCE_API.md §发布/§源仓库
//   { name, apiVersion: 2, sources: [{ key, name, version, minAppVersion, file, sha256, apiVersion: 2 }] }
// 条目字段全部来自包装层里 Park.register 的定义，不再依赖 registry/ 快照。
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PARK = path.join(ROOT, 'park');

const isKey = k => typeof k === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(k) && k !== '_app';
const isVer = v => /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v);
const sha256 = b => createHash('sha256').update(b).digest('hex');

// 生成器对 version/minAppVersion 用单引号、其余字段用双引号，两种引号都要接受
// 兼容两种生成器形状：var __def = { ... } 与 Park.register({ ... })
const DEF = /(?:__def = \{|Park\.register\(\{)\s*\n\s*key: ['"]([^'"]+)['"],\n\s*name: ['"]([^'"]+)['"],\n\s*version: ['"]([^'"]+)['"],\n\s*minAppVersion: ['"]([^'"]+)['"]/;

const entries = [];
const problems = [];
const seen = new Set();

for (const file of readdirSync(PARK).filter(f => f.endsWith('.js')).sort()) {
  const buf = readFileSync(path.join(PARK, file));
  const text = buf.toString('utf8');
  const m = DEF.exec(text);
  if (!m) { problems.push(file + ': 找不到 Park.register 定义（先跑 scripts/gen_park.mjs）'); continue; }
  const [, key, name, version, minAppVersion] = m;
  if (!isKey(key)) problems.push(file + ': key 非法 ' + key);
  if (key + '.js' !== file) problems.push(file + ': 文件名与 key 不一致');
  if (seen.has(key)) problems.push(file + ': key 重复');
  seen.add(key);
  if (!isVer(version)) problems.push(file + ': version 非 x.y.z');
  if (!isVer(minAppVersion)) problems.push(file + ': minAppVersion 非 x.y.z');
  entries.push({
    key,
    name,
    version,
    minAppVersion,
    file: 'park/' + file,
    sha256: sha256(buf),
    apiVersion: 2,
  });
}

// 发布前自检：索引里每个 file 必须真实存在，摘要必须与磁盘字节一致。
for (const e of entries) {
  const p = path.join(ROOT, e.file);
  if (!existsSync(p)) { problems.push(e.key + ': file 不存在'); continue; }
  if (sha256(readFileSync(p)) !== e.sha256) problems.push(e.key + ': sha256 与文件不一致');
}
if (problems.length) { console.error('INVALID:\n' + problems.join('\n')); process.exit(1); }

const index = {
  name: 'sources',
  apiVersion: 2,
  sources: entries.sort((a, b) => a.key.localeCompare(b.key)),
};
writeFileSync(path.join(ROOT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
console.log(JSON.stringify({ entries: index.sources.length, names: index.sources.map(s => s.key).join(' ') }, null, 2));
