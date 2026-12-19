/* hdb — 暮色.apk 渠道插件（HDB RSA+AES 信封，实测验证） */
(function () {
  "use strict";
  var HOST = 'https://api.b7f3192.com/';

  function localDate(offsetDays) {
    var d = new Date(Date.now() - offsetDays * 86400000);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

/* Pure-JS MD5 + AES-128/256-CBC (PKCS7) for the Hentai-Park sandbox
 * (Park.crypto lacks CBC; verified against Node crypto on live samples). */
(function (global) {
  "use strict";

  /* ---------- MD5 (classic Joseph Myers public-domain layout) ---------- */
  function md5(str) {
    function rl(n, c) { return (n << c) | (n >>> (32 - c)); }
    function cmn(q, a, b, x, s, t) {
      a = (((a + q) | 0) + ((x + t) | 0)) | 0;
      return (((a << s) | (a >>> (32 - s))) + b) | 0;
    }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }
    function toHex(n) {
      var s = "", v;
      for (var i = 0; i < 4; i++) { v = (n >>> (i * 8)) & 255; s += (v < 16 ? "0" : "") + v.toString(16); }
      return s;
    }
    var input = unescape(encodeURIComponent(str));
    var n = input.length;
    var state = [1732584193, -271733879, -1732584194, 271733878];
    var i;
    for (i = 0; i < n + 8; i += 64) { /* placeholder; handled below */ break; }
    // build padded message
    var total = (n + 8 >> 6) + 1; // blocks
    var words = new Array(total * 16).fill(0);
    for (i = 0; i < n; i++) words[i >> 2] |= input.charCodeAt(i) << ((i % 4) * 8);
    words[i >> 2] |= 0x80 << ((i % 4) * 8);
    words[total * 16 - 2] = n * 8;
    var K = [0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,
             0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,
             0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,
             0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,
             0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,
             0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,
             0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,
             0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391];
    for (var blk = 0; blk < total; blk++) {
      var x = words.slice(blk * 16, blk * 16 + 16);
      var a = state[0], b = state[1], c = state[2], d = state[3];
      a = ff(a, b, c, d, x[0], 7, K[0]);   d = ff(d, a, b, c, x[1], 12, K[1]);
      c = ff(c, d, a, b, x[2], 17, K[2]);  b = ff(b, c, d, a, x[3], 22, K[3]);
      a = ff(a, b, c, d, x[4], 7, K[4]);   d = ff(d, a, b, c, x[5], 12, K[5]);
      c = ff(c, d, a, b, x[6], 17, K[6]);  b = ff(b, c, d, a, x[7], 22, K[7]);
      a = ff(a, b, c, d, x[8], 7, K[8]);   d = ff(d, a, b, c, x[9], 12, K[9]);
      c = ff(c, d, a, b, x[10], 17, K[10]);b = ff(b, c, d, a, x[11], 22, K[11]);
      a = ff(a, b, c, d, x[12], 7, K[12]); d = ff(d, a, b, c, x[13], 12, K[13]);
      c = ff(c, d, a, b, x[14], 17, K[14]);b = ff(b, c, d, a, x[15], 22, K[15]);
      a = gg(a, b, c, d, x[1], 5, K[16]);  d = gg(d, a, b, c, x[6], 9, K[17]);
      c = gg(c, d, a, b, x[11], 14, K[18]);b = gg(b, c, d, a, x[0], 20, K[19]);
      a = gg(a, b, c, d, x[5], 5, K[20]);  d = gg(d, a, b, c, x[10], 9, K[21]);
      c = gg(c, d, a, b, x[15], 14, K[22]);b = gg(b, c, d, a, x[4], 20, K[23]);
      a = gg(a, b, c, d, x[9], 5, K[24]);  d = gg(d, a, b, c, x[14], 9, K[25]);
      c = gg(c, d, a, b, x[3], 14, K[26]); b = gg(b, c, d, a, x[8], 20, K[27]);
      a = gg(a, b, c, d, x[13], 5, K[28]); d = gg(d, a, b, c, x[2], 9, K[29]);
      c = gg(c, d, a, b, x[7], 14, K[30]); b = gg(b, c, d, a, x[12], 20, K[31]);
      a = hh(a, b, c, d, x[5], 4, K[32]);  d = hh(d, a, b, c, x[8], 11, K[33]);
      c = hh(c, d, a, b, x[11], 16, K[34]);b = hh(b, c, d, a, x[14], 23, K[35]);
      a = hh(a, b, c, d, x[1], 4, K[36]);  d = hh(d, a, b, c, x[4], 11, K[37]);
      c = hh(c, d, a, b, x[7], 16, K[38]); b = hh(b, c, d, a, x[10], 23, K[39]);
      a = hh(a, b, c, d, x[13], 4, K[40]); d = hh(d, a, b, c, x[0], 11, K[41]);
      c = hh(c, d, a, b, x[3], 16, K[42]); b = hh(b, c, d, a, x[6], 23, K[43]);
      a = hh(a, b, c, d, x[9], 4, K[44]);  d = hh(d, a, b, c, x[12], 11, K[45]);
      c = hh(c, d, a, b, x[15], 16, K[46]);b = hh(b, c, d, a, x[2], 23, K[47]);
      a = ii(a, b, c, d, x[0], 6, K[48]);  d = ii(d, a, b, c, x[7], 10, K[49]);
      c = ii(c, d, a, b, x[14], 15, K[50]);b = ii(b, c, d, a, x[5], 21, K[51]);
      a = ii(a, b, c, d, x[12], 6, K[52]); d = ii(d, a, b, c, x[3], 10, K[53]);
      c = ii(c, d, a, b, x[10], 15, K[54]);b = ii(b, c, d, a, x[1], 21, K[55]);
      a = ii(a, b, c, d, x[8], 6, K[56]);  d = ii(d, a, b, c, x[15], 10, K[57]);
      c = ii(c, d, a, b, x[6], 15, K[58]); b = ii(b, c, d, a, x[13], 21, K[59]);
      a = ii(a, b, c, d, x[4], 6, K[60]);  d = ii(d, a, b, c, x[11], 10, K[61]);
      c = ii(c, d, a, b, x[2], 15, K[62]); b = ii(b, c, d, a, x[9], 21, K[63]);
      state[0] = (state[0] + a) | 0; state[1] = (state[1] + b) | 0;
      state[2] = (state[2] + c) | 0; state[3] = (state[3] + d) | 0;
    }
    return toHex(state[0]) + toHex(state[1]) + toHex(state[2]) + toHex(state[3]);
  }
  /* ---------- AES (S-box table) ---------- */
  var SBOX = new Uint8Array(256), INV = new Uint8Array(256);
  (function () {
    var TBL = [0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
      0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
      0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
      0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
      0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
      0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
      0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
      0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
      0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
      0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
      0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
      0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
      0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
      0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
      0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
      0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
    for (var i = 0; i < 256; i++) { SBOX[i] = TBL[i]; INV[TBL[i]] = i; }
  })();

  function xtime(a) { return ((a << 1) ^ ((a & 128) ? 27 : 0)) & 255; }
  function mul(a, b) {
    var r = 0;
    while (b) { if (b & 1) r ^= a; a = xtime(a); b >>= 1; }
    return r & 255;
  }

  function keyExpansion(key) {
    var nk = key.length / 4, nr = nk + 6;
    var w = [], i, k;
    for (i = 0; i < nk; i++) w.push([key[4 * i], key[4 * i + 1], key[4 * i + 2], key[4 * i + 3]]);
    var rcon = 1;
    for (i = nk; i < 4 * (nr + 1); i++) {
      var t = w[i - 1].slice();
      if (i % nk === 0) {
        t = [t[1], t[2], t[3], t[0]];
        for (k = 0; k < 4; k++) t[k] = SBOX[t[k]];
        t[0] ^= rcon;
        rcon = xtime(rcon);
      } else if (nk > 6 && i % nk === 4) {
        for (k = 0; k < 4; k++) t[k] = SBOX[t[k]];
      }
      for (k = 0; k < 4; k++) t[k] ^= w[i - nk][k];
      w.push(t);
    }
    return { w: w, nr: nr };
  }

  function addRoundKey(st, ctx, round) {
    for (var i = 0; i < 16; i++) st[i] ^= ctx.w[round * 4 + (i >> 2)][i & 3];
    return st;
  }

  function aesEncryptBlock(block, ctx) {
    var st = block.slice(), i, t;
    addRoundKey(st, ctx, 0);
    for (var round = 1; round <= ctx.nr; round++) {
      for (i = 0; i < 16; i++) st[i] = SBOX[st[i]];
      t = st[1]; st[1] = st[5]; st[5] = st[9]; st[9] = st[13]; st[13] = t;
      t = st[2]; st[2] = st[10]; st[10] = t; t = st[6]; st[6] = st[14]; st[14] = t;
      t = st[3]; st[3] = st[15]; st[15] = st[11]; st[11] = st[7]; st[7] = t;
      if (round < ctx.nr) {
        for (i = 0; i < 16; i += 4) {
          var a0 = st[i], a1 = st[i + 1], a2 = st[i + 2], a3 = st[i + 3];
          st[i]   = mul(a0, 2) ^ mul(a1, 3) ^ a2 ^ a3;
          st[i+1] = a0 ^ mul(a1, 2) ^ mul(a2, 3) ^ a3;
          st[i+2] = a0 ^ a1 ^ mul(a2, 2) ^ mul(a3, 3);
          st[i+3] = mul(a0, 3) ^ a1 ^ a2 ^ mul(a3, 2);
        }
      }
      addRoundKey(st, ctx, round);
    }
    return st;
  }

  function aesDecryptBlock(block, ctx) {
    var st = block.slice(), i, t, round;
    addRoundKey(st, ctx, ctx.nr);
    for (round = ctx.nr - 1; round >= 1; round--) {
      // InvShiftRows
      t = st[13]; st[13] = st[9]; st[9] = st[5]; st[5] = st[1]; st[1] = t;
      t = st[2]; st[2] = st[10]; st[10] = t; t = st[6]; st[6] = st[14]; st[14] = t;
      t = st[3]; st[3] = st[7]; st[7] = st[11]; st[11] = st[15]; st[15] = t;
      for (i = 0; i < 16; i++) st[i] = INV[st[i]];
      addRoundKey(st, ctx, round);
      for (i = 0; i < 16; i += 4) {
        var a0 = st[i], a1 = st[i + 1], a2 = st[i + 2], a3 = st[i + 3];
        st[i]   = mul(a0, 14) ^ mul(a1, 11) ^ mul(a2, 13) ^ mul(a3, 9);
        st[i+1] = mul(a0, 9) ^ mul(a1, 14) ^ mul(a2, 11) ^ mul(a3, 13);
        st[i+2] = mul(a0, 13) ^ mul(a1, 9) ^ mul(a2, 14) ^ mul(a3, 11);
        st[i+3] = mul(a0, 11) ^ mul(a1, 13) ^ mul(a2, 9) ^ mul(a3, 14);
      }
    }
    t = st[13]; st[13] = st[9]; st[9] = st[5]; st[5] = st[1]; st[1] = t;
    t = st[2]; st[2] = st[10]; st[10] = t; t = st[6]; st[6] = st[14]; st[14] = t;
      t = st[3]; st[3] = st[7]; st[7] = st[11]; st[11] = st[15]; st[15] = t;
    for (i = 0; i < 16; i++) st[i] = INV[st[i]];
    addRoundKey(st, ctx, 0);
    return st;
  }

  function utf8Bytes(str) {
    var out = [], u = unescape(encodeURIComponent(String(str)));
    for (var i = 0; i < u.length; i++) out.push(u.charCodeAt(i) & 255);
    return out;
  }
  function b64ToBytes(b64) {
    var bin = atob(b64), out = [];
    for (var i = 0; i < bin.length; i++) out.push(bin.charCodeAt(i) & 255);
    return out;
  }
  function bytesToB64(arr) {
    var bin = "";
    for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }
  function bytesToStr(arr) {
    var s = "";
    for (var i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
    return decodeURIComponent(escape(s));
  }

  function padPkcs7(data) {
    var n = 16 - (data.length % 16), out = data.slice();
    for (var i = 0; i < n; i++) out.push(n);
    return out;
  }

  function cbcEncrypt(keyBytes, ivBytes, dataBytes) {
    var ctx = keyExpansion(keyBytes);
    var data = padPkcs7(dataBytes);
    var prev = ivBytes.slice(), out = [];
    for (var off = 0; off < data.length; off += 16) {
      var block = [];
      for (var i = 0; i < 16; i++) block[i] = data[off + i] ^ prev[i];
      var c = aesEncryptBlock(block, ctx);
      for (i = 0; i < 16; i++) out.push(c[i]);
      prev = c;
    }
    return out;
  }

  function cbcDecrypt(keyBytes, ivBytes, cipherBytes) {
    var ctx = keyExpansion(keyBytes);
    var out = [], prev = ivBytes.slice();
    for (var off = 0; off < cipherBytes.length; off += 16) {
      var block = cipherBytes.slice(off, off + 16);
      var p = aesDecryptBlock(block, ctx);
      for (var i = 0; i < 16; i++) out.push(p[i] ^ prev[i]);
      prev = block;
    }
    var n = out.length ? out[out.length - 1] : 0;
    if (n >= 1 && n <= 16) out = out.slice(0, out.length - n);
    return out;
  }

  global.ParkCrypto = {
    md5: md5,
    utf8: utf8Bytes,
    b64: b64ToBytes,
    toB64: bytesToB64,
    cbcEncrypt: cbcEncrypt,
    cbcDecrypt: cbcDecrypt,
    bytesToStr: bytesToStr,
  };
})(typeof window !== "undefined" ? window : globalThis);

  var md5 = ParkCrypto.md5, utf8 = ParkCrypto.utf8,
      cbcEncrypt = ParkCrypto.cbcEncrypt, cbcDecrypt = ParkCrypto.cbcDecrypt,
      bytesToStr = ParkCrypto.bytesToStr;


  /* ---- base64 (no atob/btoa assumptions) ---- */
  var B64C = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function b64dec(s) {
    s = String(s).replace(/[^A-Za-z0-9+\/]/g, "");
    var out = [], bits = 0, acc = 0;
    for (var i = 0; i < s.length; i++) {
      acc = (acc << 6) | B64C.indexOf(s[i]); bits += 6;
      if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); }
    }
    return out;
  }
  function b64enc(arr) {
    var out = "", i;
    for (i = 0; i < arr.length; i += 3) {
      var b = [arr[i], arr[i + 1], arr[i + 2]];
      var has1 = i + 1 < arr.length, has2 = i + 2 < arr.length;
      out += B64C[b[0] >> 2];
      out += B64C[((b[0] & 3) << 4) | (has1 ? b[1] >> 4 : 0)];
      out += has1 ? B64C[((b[1] & 15) << 2) | (has2 ? b[2] >> 6 : 0)] : "=";
      out += has2 ? B64C[b[2] & 63] : "=";
    }
    return out;
  }


  /* ---- RSA-2048 PKCS1v1.5 (BigInt) ----
     App 内嵌两对密钥（asm 实测）：
     - 请求加密用 PUBLIC KEY（N_ENC，e=65537）
     - 响应解密用 PRIVATE KEY（N/D，同一对；服务器响应用该对公钥回加密） */
  var RSA_N_ENC = 0xb475e7afa8bd0f11e5d71109a1ccd742f38652b44e2d69fcf5079d098d897a58ce3aa8ff0876beaea9f3cb2f6aca5c7c594404ec160586d2e2f1eace819e177b36c92d17d6a1c7123078c05b42a44bda3631729d9ab156965455c3bb8c1145cd5954c9537bbe61665c50cc48eb3f77079319a89a223a59de23c89cc35d6d84e120ba8df080fa4918320bad722c08174e7a93b29376a36077e75a76e6ef6e44dbc50db9e8327542f1200b4ab3432e3b1a061e12a5126e427e7d566393cc1f5ebd4fe003d3594254d8ecd8c5270dfdba88efbbbe28ef634fd8f778e78d3fe7dcc56629f18ce2080e287537a8a6a63dfe64c25662a49e8243047c24ba2d9313fe91n;
  var RSA_N = 0xccdd22a5c2156295fb69168745067e22b31ad29bd3711bf2b7531eaa4281fbeefb3ba4990606bf1886bd56a26dacd9da57cf35ead7b233d07c75c28a0348a5a540ee80b24f6ecb0d7795370b62ddd309a77794821e6bf0507fbe4bc53946c8b374403f64818d14f9aaa19cac57ad2890d1fae3b43d75bc5f21fca3d9c9d92783bbc0b0064039ba278f12a8ab353e373e14cd475de36c55f64aee43b79495ccfa169867ebff99c5cd96742aff7205528634a171b1fc2383143c7975e99b8916cdc33344e02292fa083d242eecefb94fda56097a78daf0c83ab834bf35d5df9f457d93ea77e23bbe1351767fdef95baebac1979672f71db298ffa82fa58fee761fn;
  var RSA_D = 0x381b746acb6e09f323c9134776eb214ea598fa077d706404249b5a31ad4766557c6f485434a7525d084200e1398276a3eb1ab01ca27886e259c3f2c4d3c368c28ab7077e4e6cfca5b293a660b2f227e363ff47281fe6d60966031b4367bd70285df55ea74b27f58faf60d5c509ba3dfaf3d76fd7a4618376d69b17d1050c395ac86f9b5d275398ef7f5bbf2740a2d8e421cb1071384bd38bb5985fba14d066b3ba53891e92a7eed9bee0c1575c0567a3a300879df5a21c48942a485563c708321dc4fa466cd4142bdb545ca81d6ffd709e88ab0d7b7254384657d76e1d6f7e136b1604e206231c3ca5bdd22924a553d808b6a310ba3644cb54848cd9f8a50bc9n;
  var RSA_E = 0x10001n;

  function modPow(base, exp, mod) {
    var result = 1n;
    base %= mod;
    while (exp > 0n) {
      if (exp & 1n) result = (result * base) % mod;
      base = (base * base) % mod;
      exp >>= 1n;
    }
    return result;
  }
  function os2int(bytes) { /* big-endian Uint8Array -> BigInt */
    var r = 0n;
    for (var i = 0; i < bytes.length; i++) r = (r << 8n) | BigInt(bytes[i]);
    return r;
  }
  function int2os(x, len) {
    var out = new Array(len).fill(0);
    for (var i = len - 1; i >= 0; i--) { out[i] = Number(x & 255n); x >>= 8n; }
    return out;
  }
  function rsaDecrypt(block) { /* PKCS1v1.5 type 02 -> inner bytes */
    var em = int2os(modPow(os2int(block), RSA_D, RSA_N), block.length);
    if (em[0] !== 0 || em[1] !== 2) throw new Error('RSA block type != 02');
    var i = 2;
    while (i < em.length && em[i] !== 0) i++;
    return em.slice(i + 1);
  }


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


  function encRequest(params) {
    var key = [], iv = [];
    for (var i = 0; i < 16; i++) { key.push(Math.floor(Math.random() * 256)); iv.push(Math.floor(Math.random() * 256)); }
    var encrypt_data = b64enc(cbcEncrypt(key, iv, utf8(JSON.stringify(params))));
    var inner = JSON.stringify({ key: b64enc(key), iv: b64enc(iv) });
    /* PKCS1v1.5 type 02 encrypt with e=65537 */
    var msg = utf8(inner);
    var k = 256, psLen = k - 3 - msg.length;
    var em = [0, 2];
    for (var i = 0; i < psLen; i++) em.push(1 + Math.floor(Math.random() * 255));
    em.push(0);
    for (i = 0; i < msg.length; i++) em.push(msg[i]);
    var c = int2os(modPow(os2int(em), RSA_E, RSA_N_ENC), 256);
    return { encrypt_data: encrypt_data, encrypt_key: b64enc(c) };
  }

  function decResponse(txt) {
    var j = JSON.parse(txt);
    if (!j.encrypt_data) return j;
    var kp = JSON.parse(bytesToStr(rsaDecrypt(b64dec(j.encrypt_key))));
    return JSON.parse(bytesToStr(cbcDecrypt(b64dec(kp.key), b64dec(kp.iv), b64dec(j.encrypt_data))));
  }

  async function call(path, params) {
    var r = await http('POST', HOST.replace(/\/?$/, '/') + path, {
      'content-type': 'application/json; charset=utf-8',
      'user-agent': 'okhttp/4.12.0',
      channelcode: 'pwa_254_0714', platform: '6', version: '2.5.4',
      nettype: 'wifi', deviceid: '9471361b-b296-4aa4-b4ee-7ad9ee4b7de2', model: 'Win32'
    }, JSON.stringify(encRequest(params)));
    if (r.status !== 200) throw Park.error('NETWORK', 'HTTP ' + r.status);
    return decResponse(r.text);
  }

  function feedFn(path, paramsFn) {
    return async function (req) {
      var p = Number(req && req.page) || 1;
      var data = await call(path, paramsFn(p));
      return toPage(data, p);
    };
  }

  Park.register({
    key: 'hdb',
    name: 'HDB',
    version: '1.0.0',
    minAppVersion: '0.9.2',
    type: 'article',
    category: 'video',
    homepage: HOST,
    domains: ['api.b7f3192.com'],
    network: { mode: 'auto' },
    feeds: [
      { key: 'daily', label: '每日' },
      { key: 'search', label: '搜索' }
    ],
    defaultFeed: 'daily',
    async init() {
      if (typeof BigInt === 'undefined') throw Park.error('CONFIG', '运行时缺少 BigInt，RSA 信封不可用');
    },
    daily: async function (req) {
      var p = Number(req && req.page) || 1;
      var data = await call('pwa/v2_0/dailyList', { page: p, length: 20, country: -1, censorship_type: -1, date: localDate(0) });
      if (!data.data || !(data.data.list || []).length) {
        /* 当日无更新时回退昨日（服务器当日空列表属正常，实测 12-19 空、12-18 有 140 条） */
        data = await call('pwa/v2_0/dailyList', { page: p, length: 20, country: -1, censorship_type: -1, date: localDate(1) });
      }
      return toPage(data, p);
    },
    search: async function (req) {
      var p = Number(req && req.page) || 1;
      var kw = (req && req.word && String(req.word).length >= 2) ? String(req.word)
             : ((req && req.keyword && String(req.keyword).length >= 2) ? String(req.keyword) : 'ssis');
      var data = await call('pwa/v2_0/searchV21List', { page: p, length: 20, word: kw });
      return toPage(data, p);
    },
    feed(key, req) {
      var map = { daily: 'daily', search: 'search' };
      var fn = this[map[key]];
      if (!fn) throw Park.error('CONFIG', '未知列表');
      return fn(req);
    }
  });
})();
