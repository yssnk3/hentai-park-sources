/* lclf — 暮色.apk 渠道插件（明文 JSON，实测端点） */
(function () {
  "use strict";
  var HOST = 'https://lclf.lol/';

  function http(method, url, headers, body) {
    return new Promise(function (resolve, reject) {
      var ac = new AbortController();
      var t = setTimeout(function () { ac.abort(); reject(new Error('timeout ' + url)); }, 20000);
      fetch(url, { method: method, headers: headers || {}, body: body, signal: ac.signal })
        .then(function (res) {
          res.text().then(function (txt) { clearTimeout(t); resolve({ status: res.status, text: txt }); },
            function (e) { clearTimeout(t); reject(e); });
        }, function (e) { clearTimeout(t); reject(e); });
    });
  }

  /* ---- generic item extraction: find first array of objects with a title-ish field ---- */
  var TITLE_KEYS = ["title", "name", "videoTitle", "movieName", "subject", "bookname", "nickname", "label"];
  var ID_KEYS = ["id", "film_id", "vid", "videoId", "movieId", "contentId"];
  var COVER_KEYS = ["cover", "cover_url", "thumb", "image", "pic", "poster", "img", "vertical_url"];

  function isObj(o) { return o && typeof o === "object" && !(o instanceof Array); }
  function pick(o, keys) {
    for (var i = 0; i < keys.length; i++) if (o[keys[i]] != null && o[keys[i]] !== "") return o[keys[i]];
    return null;
  }
  function findItems(node, depth) {
    if (depth > 6 || node == null) return null;
    if (node instanceof Array) {
      for (var i = 0; i < node.length; i++) {
        if (isObj(node[i]) && pick(node[i], TITLE_KEYS) != null) return node;
        var r = findItems(node[i], depth + 1);
        if (r) return r;
      }
      return null;
    }
    if (!isObj(node)) return null;
    var keys = Object.keys(node);
    for (i = 0; i < keys.length; i++) {
      var v = node[keys[i]];
      if (v instanceof Array) {
        if (v.length && isObj(v[0]) && pick(v[0], TITLE_KEYS) != null) return v;
        var rr = findItems(v, depth + 1);
        if (rr) return rr;
      } else if (isObj(v)) {
        rr = findItems(v, depth + 1);
        if (rr) return rr;
      }
    }
    return null;
  }
  function toPage(payload, page) {
    var arr = findItems(payload, 0);
    if (!arr || !arr.length) throw Park.error('PARSE', '响应结构未识别');
    var items = [];
    for (var i = 0; i < arr.length; i++) {
      var o = arr[i], t = pick(o, TITLE_KEYS);
      if (t == null) continue;
      items.push({
        id: String(pick(o, ID_KEYS) == null ? i + 1 : pick(o, ID_KEYS)),
        title: String(t),
        cover: String(pick(o, COVER_KEYS) == null ? '' : pick(o, COVER_KEYS)),
        mediaKind: 'article'
      });
    }
    if (!items.length) throw Park.error('PARSE', '响应结构未识别');
    return { items: items, page: page, hasNext: items.length > 0 };
  }


  function feedFn(path, paramsFn) {
    return async function (req) {
      var p = Number(req && req.page) || 1;
      var r = await http('POST', HOST.replace(/\/?$/, '/') + path, {
        'content-type': 'application/json; charset=utf-8',
        'user-agent': 'okhttp/4.12.0'
      }, JSON.stringify(paramsFn(p)));
      if (r.status !== 200) throw Park.error('NETWORK', 'HTTP ' + r.status);
      return toPage(JSON.parse(r.text), p);
    };
  }

  Park.register({
    key: 'lclf',
    name: 'LC-LF',
    version: '1.0.0',
    minAppVersion: '0.9.2',
    type: 'article',
    category: 'video',
    homepage: HOST,
    domains: [HOST.replace(/^https?:\/\//, '').replace(/\/?$/, '')],
    network: { mode: 'auto' },
    feeds: [{"key":"post","label":"图文","path":"api/post/feed","params":"(function (p) { return { pageNo: p, pageSize: 20, sort: 'new', Publish: 1 }; })"}],
    defaultFeed: 'post',
    async init() {},
    "post": feedFn('api/post/feed', (function (p) { return { pageNo: p, pageSize: 20, sort: 'new', Publish: 1 }; })),
    feed(key, req) {
      var map = { "post": "post" };
      var fn = this[map[key]];
      if (!fn) throw Park.error('CONFIG', '未知列表');
      return fn(req);
    }
  });
})();
