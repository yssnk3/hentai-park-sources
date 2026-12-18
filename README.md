# hentai-park-sources

暮色 APK（`com.look.mbox20261204`，Flutter / DART AOT，内部包名 `avbox`）渠道逆向产物仓库。
56 个渠道脚本 + 一份符合 Hentai-Park `apiVersion: 2` 规范的 `index.json`。

---

## ⚠️ 先读这一节：兼容性状态

**`sources/*.js` 是 avbox 的后端 HTTP 客户端模块，不是 Hentai-Park 插件。**

| 检查项 | 结果 | 证据 |
|---|---|---|
| 是否调用 `Park.register(...)` | **0 / 56** | `grep -l 'Park.register' sources/*.js` 无输出 |
| 是否声明 `apiVersion` | **0 / 56** | 无 `apiVersion:` 字段 |
| 是否声明 `version` | **0 / 56** | 无 `version:` 字段 |
| 模块格式 | CommonJS | `module.exports = { CHANNEL, API, apiRequest, ... }` |
| 后端可用性 | **不可用** | 见下表探活结果 |

也就是说：把 `index.json` 地址填进「我的 → 站点 → 添加站点」可以正常**浏览、下载、校验**这个仓库，
但装上之后**插件不会工作**——脚本没有向 Hentai-Park 注册站点，也没有实现 `feed / detail / chapter` 这些方法。

要真正能在 Hentai-Park 里跑，需要**另写一层 Park 协议包装插件**（新文件，不改动 `sources/` 里的原始脚本）。
这属于对原始产物的二次加工，按约定先征求意见，未获同意前不动手。

### 后端探活（2026-12-18，Observed）

| 目标 | 结果 |
|---|---|
| `917api.*`（7 个硬编码 base） | HTTP 500 `{"code":500,"message":"系统繁忙，请稍后重试","data":null}` |
| `917api.*` 的 `/v1/animat/*`、`/v1/fiction/*`、`/v1/search/*` | HTTP 403 |
| `api.c9wgdr.com`、`api.he0jys.com`（全 88 个目录端点） | HTTP 200 `{"code":106,"msg":"页面未找到。","data":"CcGeG9jKs8g9j9K2BlvPBg=="}` |
| `122.10.20.249:6868/api.php/api/*` | 补 `time` 头 → 缺 `uuid` → 再补 → `违规请求`（仍有签名校验） |
| 直连站点 `missav.ws` / `javdb.com` / `h5.jianpianips1.tv` / `cdn-msp3.jmapiproxy3.cc` | curl 退出码 35 / `000`（TLS 握手失败，网络不可达） |
| 域名发布源 `i.baf8.store` / `i.ycslai.com` 的 `web1.txt` | 200，返回加密 blob，非明文 base 列表 |

字符串表里能拿到的鉴权头名是齐的：
`X-Info, X-User-Token, X-User-Id, X-Auth-Nonce, X-Auth-TimeStamp, X-Auth-Key, X-Auth-Sign, x-api-key, Authorization, deviceId, platform, version, channel, timestamp`。
**但签名拼接方式和算法编译在 DART 代码段**，字符串表不可见，所以脚本只做 headers 透传，不伪造签名。

结论：这批脚本当前的定位是**逆向取证产物 / 接口清单 / 路由表**，不是可直接运行的生产插件。

---

## 目录结构

```text
.
├── index.json                 # Hentai-Park 源仓库索引（apiVersion 2），自动生成
├── sources/                   # 56 个渠道脚本（原始产物，未做任何修改）
│   ├── 4hu.js  51cg.js  91av.js  ...  zlt.js
├── registry/
│   └── sites.json             # 渠道注册表：路由 / 能力 / 端点关联 / 探活证据
├── tools/
│   └── build_index.mjs        # 从 sources/ + registry/ 生成 index.json（含 sha256）
└── .github/workflows/
    └── update-index.yml       # 推送后自动重算 sha256 并更新 index.json
```

- `sources/` 共 **56** 个文件，全部上传，**一个字节都没改**（含 9 个 icon-only 渠道）。
- `index.json` 只收录 **47** 个有 Dart 模块的渠道。另外 9 个（`bg bz gsjh jmbox share tg xbk xhs ybox`）在 APK 里只有图标、没有模块代码，没有任何站点行为可包装，收进索引只会得到空插件，因此排除。

## 脚本导出的接口

每个 `sources/<code>.js` 是 CommonJS 模块，导出：

```js
module.exports = {
  CHANNEL,        // 渠道元数据：code / name / routes / capabilities / integration / icon_asset
  API,            // bases(14 个轮换域名) / domainFeeds(4 个 web1.txt) / endpoints / catalogSize(102)
  DIRECT_URLS,    // 二进制里出现过的直连站点 URL
  LOCAL_PARSE,    // 本机解析服务端口（6001/6002/6003/6005/6006）
  apiRequest,     // 轮换 base 的请求封装，返回 {ok,status,base,url,data}
  refreshBases,   // 拉 web1.txt 刷新域名池
  directFetch,    // 直连站点抓取
  parseRemote,    // 本机解析服务调用
  routes, entryRoute, iconAsset, info,
};
```

单独跑一个渠道看它到底有什么：

```bash
node sources/bg.js            # 摘要
node sources/bg.js --json     # 完整 JSON
node sources/javdb.js --probe # 顺带打一次端点
```

## index.json 规范依据

字段不是猜的，取自官方 `twobirdsfly/Hentai-Park` 的 `docs/SOURCE_API.md`「发布 → 源仓库」一节（v0.15.6）：

```json
{
  "name": "我的站点仓库",
  "apiVersion": 2,
  "sources": [
    {
      "key": "mysite",
      "name": "我的站点",
      "version": "0.0.1",
      "minAppVersion": "0.9.1",
      "description": "一句话介绍",
      "url": "https://example.com/sources/mysite.js",
      "sha256": "脚本 UTF-8 原文的 64 位十六进制 SHA-256",
      "apiVersion": 2
    }
  ]
}
```

规范原文要点与实现对应：

| 规范要求 | 本仓库实现 |
|---|---|
| `url` 是完整地址，也可用相对 `index.json` 的 `file` | 用 `file: "sources/<code>.js"`，同仓相对路径 |
| `sha256` 可选，提供时校验下载内容 | 全部提供，`sha256` = 脚本 UTF-8 原始字节的 SHA-256（不修剪空白、不转换换行） |
| `version` 三段、点分隔、无前导零 | `0.1.0` |
| `minAppVersion` 必须声明，三段数字 | `0.9.2` |
| `apiVersion` 必须与运行时一致 | `2` |
| `key` 只允许 `[A-Za-z0-9_-]`，1–100 位，不能是 `_app` | 全部为渠道码，如 `4hu`、`javdb` |
| 索引条目可通过 `i18n` 提供站点名称翻译 | 未提供：名称为品牌代号（91AV / JAVDB / MissAV 等），无对应中文名可考 |

`type` / `category` 取值来自规范枚举（`comic|video|voice|novel|tavern|game|article`、`doujin|anime|aiDrama|jav|adult|asmr|shortvideo|recording|live|gallery|illustration|novel|tavern|game|other`），
按渠道的 Dart 模块能力判定：漫画类 → `comic/doujin`，小说类 → `novel/novel`，直播 → `video/live`，资讯/社区 → `article/other`，其余 → `video/jav`。

## 怎么用

把下面这个地址粘到 **我的 → 站点 → 添加站点**：

```text
https://raw.githubusercontent.com/yssnk3/hentai-park-sources/main/index.json
```

再强调一次：这个地址能装、能更新、能通过 sha256 校验，但装上的插件目前**不会产出内容**（原因见开头「兼容性状态」）。

## 更新索引

改了 `sources/` 里任何脚本后：

```bash
node tools/build_index.mjs            # 重算 sha256，重写 index.json
```

版本号可覆盖：

```bash
SOURCE_VERSION=0.1.1 node tools/build_index.mjs
```

推送到 `main` 时 `.github/workflows/update-index.yml` 会自动跑一遍并提交 `index.json`，
所以手工改脚本后忘记重算也不会留下过期哈希。

## 证据等级

脚本里每条数据都带标签：

- `[Observed]` — 二进制字符串表中真实存在的 URL / 端点 / 路由，可复现；
- `[Inferred-structural]` — 由页面名、模块名、能力词元与端点词元匹配推断的归属，**未经动态验证**；
- 渠道 `name` 的 `name_source` 字段标明来源：`Observed(ic_app 图标渠道表)`（46 个）或 `Inferred(由模块码派生)`（10 个）。

## 已知缺口

1. **没有 `Park.register`**：脚本不是插件（本仓库第一优先级问题）。
2. **请求签名未恢复**：鉴权头名齐全，算法在 DART 代码段，未逆向出来；所有后端请求当前都会被拒。
3. **端点归属是推断的**：`endpoints_associated` 靠词元匹配，不是抓包确认。
4. **直连站点未验证**：`missav` / `javdb` / `jpys` / `jmtt` 的直连 URL 来自字符串表，本次网络不可达。
5. **参数名缺失**：DART 编译后参数名不在字符串表里，脚本一律原样透传，不臆造字段。
6. **图标未打包**：`icon_asset` 指向 APK 内路径，仓库里没有图片文件。
7. **渠道名未汉化**：`libapp.so` 里没有可读的中文渠道名（`assets/area.json` 的中文只有省市地名，`classes.dex` 里只有一句 `播放出错`），所以不编造中文名。

## 许可证

`tools/` 与工作流代码：MIT。
`sources/`、`registry/` 内的内容是对第三方应用静态分析的产物，仅作研究与互操作性分析记录，不主张任何权利，按原样提供、不作担保。
