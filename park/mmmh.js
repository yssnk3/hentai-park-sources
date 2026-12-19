/* mmmh */
(function () {
  "use strict";

  /* ---- 宿主桩：Park 沙箱没有 module / require / process / fetch / URL / 定时器 ---- */
  var module = { exports: {} };
  var require = (function () {
    var fn = function () { return {}; };
    fn.main = null;
    fn.resolve = function (p) { return p; };
    fn.cache = {};
    return fn;
  })();
  var process = { argv: [], env: {}, platform: 'android', versions: {} };
  var console = { log: function () {}, warn: function () {}, error: function () {}, info: function () {} };

  var __def = null;
  var __http = null;
  var __chain = Promise.resolve();

  /* 同一源的所有请求串行执行：原脚本用模块级 fetch，串行可保证 http 归属正确 */
  function __q(fn) {
    var run = __chain.then(fn, fn);
    __chain = run.then(function () {}, function () {});
    return run;
  }

  function __run(ctx, fn) {
    return __q(function () {
      if (ctx && ctx.http) __http = ctx.http;
      else if (__def && __def.http) __http = __def.http;
      return fn();
    });
  }

  function URL(input) {
    var s = String(input == null ? '' : input);
    var m = /^([a-z][a-z0-9+.\-]*:)\/\/([^\/?#]*)([^?#]*)(?:\?([^#]*))?/i.exec(s);
    if (!m) throw new TypeError('Invalid URL: ' + s);
    var authority = m[2];
    var at = authority.lastIndexOf('@');
    if (at >= 0) authority = authority.slice(at + 1);
    var port = /:(\d+)$/.exec(authority);
    this.protocol = m[1].toLowerCase();
    this.host = authority;
    this.hostname = port ? authority.slice(0, -port[0].length) : authority;
    this.port = port ? port[1] : '';
    this.pathname = m[3] || '/';
    this.search = m[4] ? '?' + m[4] : '';
    this.hash = '';
    this.__map = [];
    var q = m[4] || '';
    if (q) {
      var parts = q.split('&');
      for (var i = 0; i < parts.length; i++) {
        if (!parts[i]) continue;
        var eq = parts[i].indexOf('=');
        this.__map.push(eq < 0 ? [parts[i], ''] : [parts[i].slice(0, eq), parts[i].slice(eq + 1)]);
      }
    }
    var self = this;
    this.searchParams = {
      set: function (k, v) { self.__set(String(k), String(v)); return this; },
      append: function (k, v) { self.__map.push([String(k), String(v)]); return this; },
      get: function (k) { var v = self.__get(String(k)); return v == null ? null : v; },
      has: function (k) { return self.__get(String(k)) != null; },
      delete: function (k) { self.__del(String(k)); return this; },
      toString: function () { return self.__qs(); }
    };
  }
  URL.prototype.__set = function (k, v) {
    for (var i = 0; i < this.__map.length; i++) if (this.__map[i][0] === k) { this.__map[i][1] = v; return; }
    this.__map.push([k, v]);
  };
  URL.prototype.__get = function (k) {
    for (var i = 0; i < this.__map.length; i++) if (this.__map[i][0] === k) return this.__map[i][1];
    return null;
  };
  URL.prototype.__del = function (k) {
    for (var i = this.__map.length - 1; i >= 0; i--) if (this.__map[i][0] === k) this.__map.splice(i, 1);
  };
  URL.prototype.__qs = function () {
    var out = [];
    for (var i = 0; i < this.__map.length; i++) {
      out.push(encodeURIComponent(this.__map[i][0]) + '=' + encodeURIComponent(this.__map[i][1]));
    }
    return out.length ? '?' + out.join('&') : '';
  };
  URL.prototype.toString = function () {
    return this.protocol + '//' + this.host + this.pathname + this.__qs();
  };

  function AbortController() {
    var signal = { aborted: false, onabort: null };
    this.signal = signal;
    this.abort = function () { signal.aborted = true; };
  }

  /* 沙箱没有定时器；原脚本只用来做超时兜底，这里返回句柄即可 */
  function setTimeout() { return 0; }
  function clearTimeout() {}

  function fetch(input, init) {
    var http = __http;
    if (!http) return Promise.reject(new Error('http unavailable'));
    var opts = { url: String(input), method: (init && init.method) || 'GET', responseType: 'text' };
    if (init) {
      if (init.headers) opts.headers = init.headers;
      if (init.body != null) opts.body = typeof init.body === 'string' ? init.body : String(init.body);
    }
    return Promise.resolve().then(function () {
      return http.request(opts);
    }).then(function (res) {
      var body = res && res.body != null ? String(res.body) : '';
      return {
        ok: !!(res && res.ok),
        status: res && res.status,
        url: (res && res.url) || opts.url,
        headers: (res && res.headers) || {},
        text: function () { return Promise.resolve(body); },
        json: function () { return Promise.resolve().then(function () { return JSON.parse(body); }); }
      };
    });
  }

  /* ---- 响应结构归一：后端字段名未知，按候选键在负载里找作品数组 ---- */
  var __TITLE = ['title', 'name', 'work_name', 'book_name', 'novel_name', 'comic_name', 'vod_name',
    'film_name', 'video_title', 'topic_title', 'post_title', 'article_title', 'nickname'];
  var __COVER = ['cover', 'cover_url', 'coverUrl', 'cover_img', 'img', 'img_url', 'imgUrl', 'image',
    'image_url', 'imageUrl', 'pic', 'pic_url', 'picurl', 'thumb', 'thumb_url', 'thumbnail',
    'thumbnailUrl', 'poster', 'vod_pic', 'litpic', 'imgPath', 'coverPath'];
  var __ID = ['id', 'vid', 'aid', 'book_id', 'novel_id', 'comic_id', 'video_id', 'gallery_id',
    'topic_id', 'post_id', 'article_id', 'mid', 'code', 'url', 'link'];
  var __DESC = ['description', 'desc', 'intro', 'summary', 'introduction', 'brief', 'content_intro', 'jianjie'];

  function __isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function __pick(o, keys) {
    for (var i = 0; i < keys.length; i++) {
      var v = o[keys[i]];
      if (v == null || v === '') continue;
      if (typeof v === 'string' || typeof v === 'number') return v;
    }
    return null;
  }

  function __walk(node, depth, out) {
    if (depth > 5 || node == null) return;
    if (Array.isArray(node)) {
      if (node.length && __isObj(node[0])) out.push(node);
      var lim = Math.min(node.length, 5);
      for (var i = 0; i < lim; i++) __walk(node[i], depth + 1, out);
      return;
    }
    if (!__isObj(node)) return;
    var keys = Object.keys(node);
    for (var k = 0; k < keys.length; k++) __walk(node[keys[k]], depth + 1, out);
  }

  function __score(arr) {
    var n = 0, t = 0, c = 0, d = 0;
    var lim = Math.min(arr.length, 6);
    for (var i = 0; i < lim; i++) {
      var o = arr[i];
      if (!__isObj(o)) continue;
      n++;
      if (__pick(o, __TITLE) != null) t++;
      if (__pick(o, __COVER) != null) c++;
      if (__pick(o, __ID) != null) d++;
    }
    if (!n || t * 2 < n) return 0;
    return t * 3 + c * 2 + d * 3;
  }

  function __absUrl(v) {
    var s = String(v);
    if (/^https:\/\//i.test(s)) return s;
    if (/^\/\//.test(s)) return 'https:' + s;
    return '';
  }

  function __items(arr, kind) {
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var o = arr[i];
      if (!__isObj(o)) continue;
      var title = __pick(o, __TITLE);
      if (title == null) continue;
      var id = __pick(o, __ID);
      var item = {
        id: String(id == null ? i + 1 : id),
        title: String(title),
        cover: __absUrl(__pick(o, __COVER) == null ? '' : __pick(o, __COVER))
      };
      if (kind === 'novel') item.mediaKind = 'novel';
      if (kind === 'article') item.mediaKind = 'article';
      out.push(item);
    }
    return out;
  }

  function __page(payload, page, kind) {
    var arrs = [];
    __walk(payload, 0, arrs);
    var best = null, bestScore = 0;
    for (var i = 0; i < arrs.length; i++) {
      var s = __score(arrs[i]);
      if (s > bestScore) { bestScore = s; best = arrs[i]; }
    }
    if (!best) throw Park.error('PARSE', '响应结构未识别');
    var items = __items(best, kind);
    if (!items.length) throw Park.error('PARSE', '响应结构未识别');
    var p = Number(page) || 1;
    return { items: items, page: p, hasNext: items.length > 0 };
  }

  function __unwrap(node) {
    for (var i = 0; i < 4; i++) {
      if (!__isObj(node)) break;
      if (__pick(node, __TITLE) != null) break;
      var next = null;
      var keys = ['data', 'detail', 'result', 'info', 'work', 'item'];
      for (var k = 0; k < keys.length; k++) {
        if (__isObj(node[keys[k]])) { next = node[keys[k]]; break; }
      }
      if (!next) break;
      node = next;
    }
    return node;
  }

  function __detail(payload, id, kind) {
    var out = { id: String(id), title: '', cover: '', description: '', tags: [], authors: [] };
    if (kind === 'novel') out.mediaKind = 'novel';
    if (kind === 'article') out.mediaKind = 'article';
    var node = __unwrap(payload);
    if (__isObj(node)) {
      var t = __pick(node, __TITLE);
      if (t != null) out.title = String(t);
      var c = __pick(node, __COVER);
      if (c != null) out.cover = __absUrl(c);
      var d = __pick(node, __DESC);
      if (d != null) out.description = String(d);
    }
    if (!out.title) out.title = String(id);
    return out;
  }

  function __fail(e) {
    if (e && e.code) throw e;
    throw Park.error('NETWORK', '请求失败：' + ((e && e.message) || String(e)));
  }

  /* ================= 原始渠道脚本（sources/mmmh.js 原样内联） ================= */
"use strict";
/**
 * avbox 渠道脚本 — mmmh (MMM-H)
 *
 * 样本: 暮色.apk (com.look.mbox20261204) · Flutter / DART AOT
 * 来源: lib/arm64-v8a/libapp.so 字符串表静态提取（非动态抓包）
 * 生成: tmp/scripts/gen_js.py
 *
 * 证据标签:
 *   [Observed]           二进制字符串中真实存在的 URL / 端点 / 路由
 *   [Inferred-structural] 由页面/模块词元推断的端点归属，未经动态验证
 * 参数说明: DART 代码里的请求参数名编译在代码段，字符串表不可见 →
 *          所有 params 原样透传，不臆造字段名。
 */

const CHANNEL = {
  "code": "mmmh",
  "name": "MMM-H",
  "name_source": "Observed(ic_app 图标渠道表)",
  "icon": true,
  "icon_asset": "assets/flutter_assets/assets/images/ic_app_mmmh.png",
  "has_module": true,
  "module_files": [
    "bean/anim_vo.dart",
    "bean/classify_vo.dart",
    "bean/comic_vo.dart",
    "bean/config_vo.dart",
    "bean/novel_vo.dart",
    "mmmh_main.dart",
    "network/interceptor.dart",
    "network/service.dart",
    "page/anim_child_page.dart",
    "page/anim_page.dart",
    "page/av_comic_page.dart",
    "page/classify_child_page.dart",
    "page/classify_detail_page.dart",
    "page/classify_page.dart",
    "page/comic_child_page.dart",
    "page/comic_page.dart",
    "page/novel_child_page.dart",
    "page/novel_page.dart",
    "page/player_page.dart",
    "page/read_comic_page.dart",
    "page/read_novel_page.dart",
    "page/search_page.dart",
    "router/mmmh_route.dart"
  ],
  "routes": [
    "/module/mmmh",
    "/module/mmmh/bean/anim_vo",
    "/module/mmmh/bean/classify_vo",
    "/module/mmmh/bean/comic_vo",
    "/module/mmmh/bean/config_vo",
    "/module/mmmh/bean/novel_vo",
    "/module/mmmh/classify/detail",
    "/module/mmmh/mmmh_main",
    "/module/mmmh/network/interceptor",
    "/module/mmmh/network/service",
    "/module/mmmh/page/anim_child_page",
    "/module/mmmh/page/anim_page",
    "/module/mmmh/page/av_comic_page",
    "/module/mmmh/page/classify_child_page",
    "/module/mmmh/page/classify_detail_page",
    "/module/mmmh/page/classify_page",
    "/module/mmmh/page/comic_child_page",
    "/module/mmmh/page/comic_page",
    "/module/mmmh/page/novel_child_page",
    "/module/mmmh/page/novel_page",
    "/module/mmmh/page/player_page",
    "/module/mmmh/page/read_comic_page",
    "/module/mmmh/page/read_novel_page",
    "/module/mmmh/page/search_page",
    "/module/mmmh/player",
    "/module/mmmh/read/comic",
    "/module/mmmh/read/novel",
    "/module/mmmh/router/mmmh_route",
    "/module/mmmh/search"
  ],
  "network": {
    "service": true,
    "interceptor": true,
    "parse": false,
    "transformer": false
  },
  "integration": "backend",
  "capabilities": [
    "category",
    "comic",
    "detail",
    "novel",
    "search"
  ],
  "direct_urls": [],
  "direct_urls_evidence": null,
  "endpoints_associated": [
    {
      "endpoint": "/v1/animat/category",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/animat/category/list",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/animat/pwa/media/720/",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/combine/animat/internal/",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/fiction/category",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/fiction/category/list",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/fiction/new",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/search/animat",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v1/search/fiction",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/animat/ranking?tab=4range1",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/combine/animat/index",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/combine/comic/internal/",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/comic/category",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/comic/category/list",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/comic/read",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v2/search/comic",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "/v3/combine/comic/index",
      "evidence": "Inferred-structural: 渠道能力[comic=漫画/动画] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/community/search",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/contents/detail_content",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/contents/list_category",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/contents/search",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/videos/detail",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/videos/list_category",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api.php/api/videos/searchOld",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/Novels/detailF",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/app/media/topic/details",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/app/search/details",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/book/cate",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/book/index",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/bookDetails",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/chaptersDetails",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/chaptersDirectories",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/crumb/filterOptions",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/crumb/list",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/novels/cate",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/query/tags_and_attr",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/special/video",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/stacks",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/stacksCategories",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/tag/lists",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/tags/navicate",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v1/video/key/",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/category/actor",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/category/actor/",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/long/search/keyword",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/menu",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/novels/index",
      "evidence": "Inferred-structural: 渠道能力[novel=小说/书籍/章节] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/search",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/search/videoV2",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/special/more",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/tags",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v2/video/details/",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v4/menu/",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/v4/movies/",
      "evidence": "Inferred-structural: 渠道能力[category=分类/标签/导航] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/video/detail",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/video/detailv2",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/video/search",
      "evidence": "Inferred-structural: 渠道能力[search=搜索] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/videos/detail",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    },
    {
      "endpoint": "api/vod/video",
      "evidence": "Inferred-structural: 渠道能力[detail=详情/播放] ↔ 端点词元匹配"
    }
  ]
};

const API = {
  // [Observed] 14 个硬编码 API 轮询域名（libapp.so 字符串表）
  bases: [
  "https://917api.26bb4xt.com/",
  "https://917api.4c86d03.com/",
  "https://917api.5ebd5d.com/",
  "https://917api.b675211.com/",
  "https://917api.deyhhc3.com",
  "https://917api.ecmxb7e.com/",
  "https://917api.fexsqz.com/",
  "https://api.0yhxyky2v099lb9.com/",
  "https://api.6b18726.com/",
  "https://api.7d87e17.com/",
  "https://api.b3d530f.com/",
  "https://api.b7f3192.com/",
  "https://api.c9wgdr.com/",
  "https://api.he0jys.com/"
],
  // [Observed] 域名发布源: 每行一个可用 base
  domainFeeds: [
  "https://i.baf8.store/web1.txt",
  "https://i.cocodea.live/web1.txt",
  "https://i.ycslai.com/web1.txt",
  "https://iq.axisa.cloud/web1.txt"
],
  // 该渠道关联端点（见 CHANNEL.endpoints_associated 的证据标签）
  endpoints: [
  "api/v2/menu",
  "/v2/comic/category/list",
  "api/video/detail",
  "api/book/index",
  "api/video/search"
],
  // [Observed] 全局端点目录（同进程其它渠道共用同一后端）
  catalogSize: 102,
};

const DIRECT_URLS = [];

const LOCAL_PARSE = [];

/* ---------------- 通用请求层 ---------------- */

function joinUrl(base, p) {
  return String(base).replace(/\/+$/, '') + '/' + String(p).replace(/^\/+/, '');
}

/**
 * 轮询 API.bases 发起请求，返回首个拿到响应的结果。
 * @param {string} p      端点路径（相对 API base）
 * @param {object} opts   {method, query, body, headers, timeout, baseIndex}
 */
async function apiRequest(p, opts = {}) {
  const { method = 'GET', query, body, headers = {}, timeout = 12000, baseIndex = 0 } = opts;
  if (!API.bases.length) throw new Error('no API base available');
  const order = API.bases.slice(baseIndex).concat(API.bases.slice(0, baseIndex));
  let lastErr = null;
  for (const base of order) {
    const url = new URL(joinUrl(base, p));
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
      }
    }
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeout);
    try {
      const res = await fetch(url, {
        method,
        headers: { accept: 'application/json', ...headers },
        body: body == null ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)),
        signal: ac.signal,
      });
      const text = await res.text();
      let data = text;
      try { data = JSON.parse(text); } catch (_) { /* 非 JSON 原样返回 */ }
      return { ok: res.ok, status: res.status, base, url: url.toString(), data };
    } catch (e) {
      lastErr = e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`apiRequest failed: ${p} :: ${lastErr && lastErr.message}`);
}

/** [Observed] 域名池刷新: web1.txt 每行一个 API base */
async function refreshBases(timeout = 8000) {
  const found = [];
  for (const feed of API.domainFeeds) {
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), timeout);
      const res = await fetch(feed, { signal: ac.signal });
      clearTimeout(t);
      if (!res.ok) continue;
      const txt = await res.text();
      for (const line of txt.split(/\r?\n/)) {
        const u = line.trim();
        if (/^https?:\/\//i.test(u)) found.push(u.endsWith('/') ? u : u + '/');
      }
    } catch (_) { /* 单个 feed 失败不影响其它 */ }
  }
  const uniq = [...new Set(found)];
  if (uniq.length) API.bases = uniq;
  return API.bases;
}

/* ---------------- 渠道能力 ---------------- */

/* [Inferred-structural] 能力=category → api/v2/menu */
async function listCategories(params = {}, opts = {}) {
  return apiRequest('api/v2/menu', { ...opts, query: params });
}

/* [Inferred-structural] 能力=comic → /v2/comic/category/list */
async function listComics(params = {}, opts = {}) {
  return apiRequest('/v2/comic/category/list', { ...opts, query: params });
}

/* [Inferred-structural] 能力=detail → api/video/detail */
async function getDetail(params = {}, opts = {}) {
  return apiRequest('api/video/detail', { ...opts, query: params });
}

/* [Inferred-structural] 能力=novel → api/book/index */
async function listNovels(params = {}, opts = {}) {
  return apiRequest('api/book/index', { ...opts, query: params });
}

/* [Inferred-structural] 能力=search → api/video/search */
async function search(params = {}, opts = {}) {
  return apiRequest('api/video/search', { ...opts, query: params });
}

/* ---------------- 直接站点（若有） ---------------- */

/** [Observed] 从二进制提取到的直连站点 URL */
async function directFetch(u = DIRECT_URLS[0], opts = {}) {
  if (!u) throw new Error('no direct url for this channel');
  const { timeout = 12000, headers = {} } = opts;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeout);
  try {
    const res = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0', ...headers }, signal: ac.signal });
    return { ok: res.ok, status: res.status, url: u, text: await res.text() };
  } finally { clearTimeout(t); }
}

/** [Observed] 本地解析服务: 本机 6001/6002/6003/6005/6006 端口 */
async function parseRemote(target, opts = {}) {
  if (!LOCAL_PARSE.length) throw new Error('no local parse endpoint for this channel');
  const { timeout = 15000 } = opts;
  let lastErr = null;
  for (const ep of LOCAL_PARSE) {
    const u = ep.includes('?') ? ep + encodeURIComponent(target) : joinUrl(ep, encodeURIComponent(target));
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), timeout);
    try {
      const res = await fetch(u, { signal: ac.signal });
      const text = await res.text();
      let data = text;
      try { data = JSON.parse(text); } catch (_) {}
      return { ok: res.ok, status: res.status, url: u, data };
    } catch (e) {
      lastErr = e;
    } finally { clearTimeout(t); }
  }
  throw new Error(`parseRemote failed: ${target} :: ${lastErr && lastErr.message}`);
}

/* ---------------- 路由 / 元信息 ---------------- */

/** [Observed] 该渠道在 App 内的 Flutter 路由（可直接作为 deep-link 目标） */
function routes() { return CHANNEL.routes.slice(); }

/** [Observed] 渠道入口路由（仅图标渠道没有 Dart 模块，返回 null） */
function entryRoute() {
  return CHANNEL.has_module ? `/module/${CHANNEL.code}` : null;
}

/** [Observed] 图标资源路径（APK 内 assets/flutter_assets/...） */
function iconAsset() { return CHANNEL.icon_asset; }

function info() {
  return {
    code: CHANNEL.code,
    name: CHANNEL.name,
    integration: CHANNEL.integration,
    capabilities: CHANNEL.capabilities,
    endpoints: API.endpoints,
    directUrls: DIRECT_URLS,
    hasModule: CHANNEL.has_module,
    iconAsset: CHANNEL.icon_asset,
    network: CHANNEL.network,
    evidence: {
      name: CHANNEL.name_source,
      directUrls: CHANNEL.direct_urls_evidence,
      endpoints: 'Inferred-structural（页面/模块词元 ↔ 端点词元）',
    },
  };
}

module.exports = {
  CHANNEL, API, DIRECT_URLS, LOCAL_PARSE,
  apiRequest, refreshBases, directFetch, parseRemote,
  routes, entryRoute, iconAsset, info,
  getDetail, listCategories, listComics, listNovels, search
};

/* ---------------- 独立运行 ---------------- */
if (require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const probe = args.includes('--probe');
  const out = info();
  console.log(asJson ? JSON.stringify(out, null, 2)
    : `[${out.code}] ${out.name} | ${out.integration} | caps=${out.capabilities.join(',') || '-'}\n` +
      `  endpoints(${out.endpoints.length}): ${out.endpoints.join(', ') || '-'}\n` +
      `  direct: ${out.directUrls.join(', ') || '-'}\n` +
      `  entry: ${entryRoute() || '(无模块，仅图标入口)'}  icon: ${out.iconAsset || '-'}`);
  if (probe && out.endpoints.length) {
    apiRequest(out.endpoints[0]).then(r => console.log('probe', out.endpoints[0], r.status, String(JSON.stringify(r.data)).slice(0, 300)))
      .catch(e => console.error('probe failed:', e.message));
  }
}
  /* ================= 内联结束 ================= */

  var SRC = module.exports || {};

  var __FEEDS = {
    "comic": SRC.listComics,
    "novel": SRC.listNovels
  };

  __def = {
    key: "mmmh",
    name: "MMM-H",
    version: "0.1.0",
    minAppVersion: "0.9.2",
    type: "comic",
    category: "doujin",
    homepage: "https://917api.26bb4xt.com/",
    domains: ["917api.26bb4xt.com","917api.4c86d03.com","917api.5ebd5d.com","917api.b675211.com","917api.deyhhc3.com","917api.ecmxb7e.com","917api.fexsqz.com","api.0yhxyky2v099lb9.com","api.6b18726.com","api.7d87e17.com","api.b3d530f.com","api.b7f3192.com","api.c9wgdr.com","api.he0jys.com","i.baf8.store","i.cocode.live","i.ycslai.com","iq.axisa.cloud"],
    network: { mode: 'auto', vpnHint: true },
    feeds: [{"key":"comic","label":"漫画"},{"key":"novel","label":"小说"}],
    defaultFeed: "comic",
    async init() {},

  async feed(key, req) {
    var p = Number(req && req.page) || 1;
    var fn = __FEEDS[key];
    if (!fn) throw Park.error('CONFIG', '未知列表');
    try {
      var res = await __run(this, function () { return fn({ page: p }); });
      return __page(res, p, "");
    } catch (e) { __fail(e); }
  },

  async search(req) {
    var r = req || {};
    var p = Number(r.page) || 1;
    var kw = r.keyword == null ? '' : String(r.keyword);
    try {
      var res = await __run(this, function () { return SRC.search({ keyword: kw, page: p }); });
      return __page(res, p, "");
    } catch (e) { __fail(e); }
  },

  async detail(id) {
    try {
      var res = await __run(this, function () { return SRC.getDetail({ id: id }); });
      return __detail(res, id, "");
    } catch (e) { __fail(e); }
  }
  };
  Park.register(__def);
})();
