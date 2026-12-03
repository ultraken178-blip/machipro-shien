/* ホームページ制作：「カードで申し込む」を押したら、オプションを選んでからStripeの決済画面へ進む */
(function () {
  var PLANS = {
    light:    { name: 'ライト（1ページ）',          month: 10000, pay: 'https://buy.stripe.com/bJe00l72S3f0g1n5HbbQY01', payVideo: 'https://buy.stripe.com/dRm7sNfzo5n84iFb1vbQY07',
                payShoot: 'https://buy.stripe.com/eVq9AVbj8dTE8yV9XrbQY0b', payVideoShoot: 'https://buy.stripe.com/6oU6oJ3QGbLw8yVfhLbQY0c' },
    standard: { name: 'スタンダード（2〜6ページ）', month: 16000, pay: 'https://buy.stripe.com/5kQ28t86W02O16td9DbQY02', payVideo: 'https://buy.stripe.com/00w4gBgDs3f0bL7fhLbQY08',
                payShoot: 'https://buy.stripe.com/28EfZj2MC7vg9CZ5HbbQY0d', payVideoShoot: 'https://buy.stripe.com/aFa9AV3QGg1MbL7d9DbQY0e' },
    advance:  { name: 'アドバンス（7〜12ページ）',  month: 21000, pay: 'https://buy.stripe.com/bJe00l1IycPA9CZ2uZbQY03', payVideo: 'https://buy.stripe.com/7sY4gBgDs4j402p2uZbQY09',
                payShoot: 'https://buy.stripe.com/eVq5kFgDs8zk5mJ0mRbQY0f', payVideoShoot: 'https://buy.stripe.com/4gMdRb72S02O9CZ9XrbQY0g' }
  };
  var SETUP = 5000, VIDEO = 5000, SHOOT = 20000;
  // 有効な特典コードの確認用（Stripe用コードをさらにSHA-256したもの。合言葉そのものは書かない）
  var CODE_OK = 'd6715f456ce4afa69e3db4398a8c65eebf0e82f588f1112ef062e18d80d45c60';
  var yen = function (n) { return n.toLocaleString('ja-JP'); };

  var css = '' +
    '.hpo-back{position:fixed;inset:0;z-index:1000;background:rgba(20,40,55,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.hpo-back[hidden]{display:none}' +
    '.hpo{background:#fff;color:#222;border-radius:18px;max-width:480px;width:100%;max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3);font-family:"Zen Kaku Gothic New","Hiragino Sans",sans-serif;letter-spacing:.03em}' +
    '.hpo-h{padding:20px 22px 14px;border-bottom:1px solid #DCE4EA;position:relative}' +
    '.hpo-h small{display:block;color:#21839A;font-weight:700;font-size:12.5px;letter-spacing:.1em}' +
    '.hpo-h b{display:block;font-size:19px;line-height:1.5;margin-top:2px}' +
    '.hpo-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;background:#F1F5F8;border-radius:50%;font-size:20px;line-height:1;cursor:pointer;color:#555}' +
    '.hpo-b{padding:16px 22px 6px}' +
    '.hpo-b h4{margin:0 0 10px;font-size:14px;color:#555}' +
    '.hpo-o{display:flex;gap:12px;align-items:flex-start;border:2px solid #DCE4EA;border-radius:12px;padding:13px 14px;margin-bottom:10px;cursor:pointer;line-height:1.6}' +
    '.hpo-o:has(input:checked){border-color:#2E9FBA;background:#E4F3F7}' +
    '.hpo-o input{width:22px;height:22px;margin:2px 0 0;flex:none;accent-color:#2E9FBA}' +
    '.hpo-o b{display:block;font-size:15.5px}' +
    '.hpo-o span{display:block;font-size:13px;color:#555}' +
    '.hpo-o em{font-style:normal;color:#E2553F;font-weight:700;white-space:nowrap}' +
    '.hpo-area{margin:-4px 0 12px 48px;display:flex;flex-wrap:wrap;gap:8px}' +
    '.hpo-area[hidden]{display:none}' +
    '.hpo-area label{display:flex;align-items:center;gap:6px;border:2px solid #DCE4EA;border-radius:999px;padding:7px 14px;font-size:14px;cursor:pointer}' +
    '.hpo-area label:has(input:checked){border-color:#2E9FBA;background:#E4F3F7;font-weight:700}' +
    '.hpo-area input{accent-color:#2E9FBA;margin:0}' +
    '.hpo-code{margin:4px 0 12px}' +
    '.hpo-code label{display:block;font-weight:700;font-size:14.5px;margin-bottom:6px}' +
    '.hpo-code label small{font-weight:500;color:#7A8790;font-size:12.5px;margin-left:4px}' +
    '.hpo-code input{width:100%;box-sizing:border-box;border:2px solid #DCE4EA;border-radius:10px;padding:12px 14px;font:inherit;font-size:16px;letter-spacing:.06em}' +
    '.hpo-code input:focus{outline:none;border-color:#2E9FBA}' +
    '.hpo-code p{margin:6px 0 0;font-size:12.5px;color:#555;line-height:1.6}' +
    '.hpo-code p b{color:#E2553F}' +
    '.hpo-sum{margin:6px 0 0;background:#F1F5F8;border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.8}' +
    '.hpo-sum div{display:flex;justify-content:space-between;gap:10px}' +
    '.hpo-sum .tot{border-top:1px solid #DCE4EA;margin-top:6px;padding-top:6px;font-weight:700;font-size:16px}' +
    '.hpo-sum .tot b{color:#E2553F;font-size:20px}' +
    '.hpo-sum s{color:#7A8790;margin-right:6px}' +
    '.hpo-sum .ok{color:#21839A;font-weight:700}' +
    '.hpo-sum .later{border-top:1px dashed #DCE4EA;margin-top:6px;padding-top:6px;color:#555;font-size:13px}' +
    '.hpo-code .msg{font-weight:700}' +
    '.hpo-code .msg.ok{color:#21839A}' +
    '.hpo-code .msg.ng{color:#E2553F}' +
    '.hpo-f{padding:14px 22px 20px}' +
    '.hpo-go{display:block;width:100%;border:0;border-radius:999px;background:#2E9FBA;color:#fff;font-family:inherit;font-weight:700;font-size:16.5px;line-height:1;padding:17px 10px;cursor:pointer;box-shadow:0 3px 0 #21839A}' +
    '.hpo-go:hover{background:#21839A}' +
    '.hpo-note{margin:10px 0 0;font-size:12px;color:#7A8790;text-align:center;line-height:1.6}';

  var back, box, cur = null, codeState = '', codeSeq = 0;

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    back = document.createElement('div');
    back.className = 'hpo-back'; back.hidden = true;
    back.innerHTML =
      '<div class="hpo" role="dialog" aria-modal="true" aria-labelledby="hpo-title">' +
        '<div class="hpo-h"><small>お支払いの前に｜オプションの選択</small><b id="hpo-title"></b>' +
          '<button type="button" class="hpo-x" aria-label="閉じる">×</button></div>' +
        '<div class="hpo-b">' +
          '<h4>ご希望のオプションにチェックを入れてください（なしでもOK）</h4>' +
          '<label class="hpo-o"><input type="checkbox" id="hpo-video"><div><b>動画の掲載　<em>＋5,000円</em></b><span>お店や商品の動画をホームページに載せます（初回のみ）</span></div></label>' +
          '<label class="hpo-o"><input type="checkbox" id="hpo-shoot"><div><b>スタッフによる現地撮影　<em>＋20,000円</em></b><span>1回分。撮影の日程は担当からご相談します。静岡県内は交通費無料、県外は交通費（実費）を撮影後に請求書でお支払いいただきます</span></div></label>' +
          '<div class="hpo-area" id="hpo-area" hidden><label><input type="radio" name="hpo-area" value="in" checked>静岡県内</label><label><input type="radio" name="hpo-area" value="out">静岡県外</label></div>' +
          '<div class="hpo-code"><label for="hpo-code">特典コード<small>（お持ちの方のみ）</small></label>' +
            '<input type="text" id="hpo-code" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="">' +
            '<p class="msg" id="hpo-msg" hidden></p></div>' +
          '<div class="hpo-sum" id="hpo-sum"></div>' +
        '</div>' +
        '<div class="hpo-f"><button type="button" class="hpo-go" id="hpo-go">カードのお支払いへ進む →</button>' +
          '<p class="hpo-note">次の画面（Stripe）でカード情報を入力します。最低契約期間は6か月です。</p></div>' +
      '</div>';
    document.body.appendChild(back);
    box = back.querySelector('.hpo');
    back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('.hpo-x')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !back.hidden) close(); });
    back.querySelector('#hpo-video').addEventListener('change', sum);
    back.querySelector('#hpo-shoot').addEventListener('change', function () {
      back.querySelector('#hpo-area').hidden = !this.checked; sum();
    });
    Array.prototype.forEach.call(back.querySelectorAll('input[name=hpo-area]'), function (r) { r.addEventListener('change', sum); });
    back.querySelector('#hpo-code').addEventListener('input', checkCode);
    back.querySelector('#hpo-go').addEventListener('click', go);
  }

  function sum() {
    var p = PLANS[cur.plan], v = back.querySelector('#hpo-video').checked, sh = back.querySelector('#hpo-shoot').checked;
    var ok = codeState === 'ok', setup = ok ? 0 : SETUP;
    var out = sh && back.querySelector('input[name=hpo-area][value=out]').checked;
    var first = setup + p.month + (v ? VIDEO : 0) + (sh ? SHOOT : 0);
    back.querySelector('#hpo-sum').innerHTML =
      '<div><span>月額（' + p.name.replace(/（.*/, '') + '）</span><span>' + yen(p.month) + '円</span></div>' +
      '<div><span>初期費用（初回のみ）' + (ok ? '<span class="ok">　特典適用</span>' : '') + '</span><span>' +
        (ok ? '<s>' + yen(SETUP) + '円</s>0円' : yen(SETUP) + '円') + '</span></div>' +
      (v ? '<div><span>動画の掲載（初回のみ）</span><span>' + yen(VIDEO) + '円</span></div>' : '') +
      (sh ? '<div><span>現地撮影（1回）</span><span>' + yen(SHOOT) + '円</span></div>' +
        '<div style="color:#555;font-size:13px"><span>交通費（' + (out ? '静岡県外' : '静岡県内') + '）</span><span>' + (out ? '撮影後に請求書' : '無料') + '</span></div>' : '') +
      '<div class="tot"><span>初回のお支払い（税込）</span><span><b>' + yen(first) + '</b>円</span></div>' +
      '<div style="color:#555;font-size:13px"><span>2か月目から</span><span>毎月 ' + yen(p.month) + '円</span></div>' +
      (out ? '<div class="later"><span>静岡県外の交通費（実費）は、撮影後に請求書でお支払いください</span></div>' : '');
  }

  // 特典コード：入力された言葉を整えてから、Stripe用のコード（MP＋ハッシュ10桁）に変える。
  // 正しい言葉そのものはこのファイルに書かない。正しいかどうかはStripeが判断する。
  function word() {
    return back.querySelector('#hpo-code').value.normalize('NFKC').replace(/\s+/g, '')
      .replace(/[\u30A1-\u30F6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).toLowerCase();
  }
  function stripeCode(w) {
    if (!w || !(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve('');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(w)).then(function (buf) {
      return 'MP' + Array.prototype.map.call(new Uint8Array(buf).slice(0, 5), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
    }).catch(function () { return ''; });
  }

  // 入力中の特典コードを確かめて、金額欄に反映する
  function checkCode() {
    var seq = ++codeSeq, w = word(), msg = back.querySelector('#hpo-msg');
    if (!w) { codeState = ''; msg.hidden = true; sum(); return; }
    stripeCode(w).then(function (c) {
      return c ? crypto.subtle.digest('SHA-256', new TextEncoder().encode(c)) : null;
    }).then(function (buf) {
      if (seq !== codeSeq) return;  // 入力が進んでいたら古い結果は捨てる
      var h = buf ? Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') : '';
      codeState = h === CODE_OK ? 'ok' : 'ng';
      msg.hidden = false;
      msg.className = 'msg ' + codeState;
      msg.textContent = codeState === 'ok' ? '特典コードを確認しました。初期費用が0円になります。' : 'このコードは使えません。もう一度ご確認ください。';
      sum();
    }).catch(function () {});
  }

  function open(plan, opts) {
    if (!back) build();
    cur = { plan: plan, ref: (opts && opts.ref) || '' };
    back.querySelector('#hpo-title').textContent = 'ホームページ ' + PLANS[plan].name;
    back.querySelector('#hpo-video').checked = !!(opts && opts.video);
    back.querySelector('#hpo-shoot').checked = false;
    back.querySelector('#hpo-area').hidden = true;
    back.querySelector('input[name=hpo-area][value=in]').checked = true;
    back.querySelector('#hpo-code').value = '';
    codeState = ''; codeSeq++;
    back.querySelector('#hpo-msg').hidden = true;
    sum();
    back.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    back.querySelector('#hpo-go').focus();
  }
  function close() { back.hidden = true; document.documentElement.style.overflow = ''; }

  function go() {
    var p = PLANS[cur.plan];
    var v = back.querySelector('#hpo-video').checked, s = back.querySelector('#hpo-shoot').checked;
    // 選んだ内容は Stripe の記録（client_reference_id：英数字・-・_ のみ）に添えて担当に届ける
    var area = s ? (back.querySelector('input[name=hpo-area][value=out]').checked ? 'out' : 'in') : 'no';
    var ref = [cur.ref.replace(/_?video-(yes|no)/, ''), 'plan-' + cur.plan, 'video-' + (v ? 'yes' : 'no'), 'shoot-' + (s ? area : 'no')].filter(Boolean).join('_').slice(0, 200);
    var base = s ? (v ? p.payVideoShoot : p.payShoot) : (v ? p.payVideo : p.pay);
    var url = base + '?client_reference_id=' + encodeURIComponent(ref);
    stripeCode(word()).then(function (c) {
      if (c && codeState !== 'ng') url += '&prefilled_promo_code=' + encodeURIComponent(c);  // Stripeの決済画面にコードを入れた状態で開く
      location.href = url;
    });
  }

  window.HPOptions = { open: open };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-hp-plan]');
    if (!a || !PLANS[a.dataset.hpPlan]) return;
    e.preventDefault();
    open(a.dataset.hpPlan, { video: a.dataset.video === 'yes', ref: a.dataset.ref || '' });
  });
})();
