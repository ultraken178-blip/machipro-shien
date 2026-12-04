/* 丸っとプランの特典コード
 * コードそのものや特典用の決済リンクはページに書かず、コードを鍵にして暗号化したものだけを置いています。
 * 正しいコードを入れたときだけ、特典用の決済リンクが復元されます。 */
(function () {
  'use strict';
  var CODES = [
    // 天野呉服店さま：丸っとプラン 月30,000円・初期費用なし
    { s: 'MiOZJFe8XjreH8UQrxYccA==', i: '/z2vxyY9f6OlG9r4', c: 'HI5hwrsVHObVFDb0s7dP6FgpqXt+v6GIDo5HZJgWkCmki7aPmUnX3fy6/KnrlWlPjoq16vg5AQ/51F5h9eIqjJxOInLSNuE34JrLf2e4PGuwfBkLk279NNekFw6zdkMfdqQI4Ao=' }
  ];
  var f = document.getElementById('promo');
  if (!f) return;
  var input = document.getElementById('promo-code'), msg = document.getElementById('promo-msg'),
      go = document.getElementById('promo-go'), link = document.getElementById('promo-link');
  var subtle = window.crypto && window.crypto.subtle;
  function say(t, bad) { msg.textContent = t; msg.className = 'promo-msg' + (bad ? ' bad' : ' ok'); msg.hidden = false; }
  function norm(v) { v = String(v || ''); if (v.normalize) v = v.normalize('NFKC'); return v.replace(/[\s　]/g, ''); }
  function b64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var k = 0; k < b.length; k++) a[k] = b.charCodeAt(k); return a; }
  function tryOne(code, x) {
    return subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return subtle.deriveKey({ name: 'PBKDF2', salt: b64(x.s), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      })
      .then(function (key) { return subtle.decrypt({ name: 'AES-GCM', iv: b64(x.i) }, key, b64(x.c)); })
      .then(function (buf) { return new TextDecoder().decode(buf); }, function () { return null; });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    go.hidden = true;
    var code = norm(input.value);
    if (!code) { say('特典コードを入力してください。', true); return; }
    if (!subtle) { say('この画面では特典コードを確認できません。お手数ですがLINEかメールでご連絡ください。', true); return; }
    say('確認しています…');
    var p = Promise.resolve(null);
    CODES.forEach(function (x) { p = p.then(function (r) { return r || tryOne(code, x); }); });
    p.then(function (url) {
      if (url && /^https:\/\/buy\.stripe\.com\//.test(url)) {
        link.href = url;
        say('特典コードを確認しました。下のボタンから、特典価格でお申し込みいただけます。');
        go.hidden = false;
        if (window.dataLayer) window.dataLayer.push({ event: 'promo_ok' });
      } else {
        say('特典コードが正しくないようです。もう一度お確かめください。', true);
      }
    });
  });
})();
