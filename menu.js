/* まちプロ支援サービス：スマホ・狭い画面の「☰」メニュー
 * ヘッダーのプランのリンク（header.site nav）を、右上の☰ボタンで開くメニューに並べる。
 * 広い画面ではヘッダーにそのまま並ぶので、ボタンは出さない（CSSで切りかえ）。 */
(function () {
  'use strict';
  var header = document.querySelector('header.site');
  var nav = header && header.querySelector('nav');
  if (!header || !nav) return;
  var top = location.pathname === '/' || /\/index\.html$/.test(location.pathname);
  var base = top ? '' : '/';
  var LINE = 'https://line.me/R/ti/p/%40397ganyr';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-btn';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'site-menu');
  btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="lbl">メニュー</span>';
  header.querySelector('.wrap').appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'site-menu';
  panel.className = 'site-menu';
  panel.hidden = true;
  // どのページでも同じ5つのプランを並べる（トップの料金の欄へ）
  var PLANS = [
    ['marutto', '丸っとプラン', '月34,800円＋初期5,000円・まとめて任せる'],
    ['sns', 'SNS自動投稿', '月11,000円から・初期0円・縛りなし'],
    ['hp', 'ホームページ', '制作費0円・月10,000円から＋初期5,000円'],
    ['seo', 'マップ・検索', '月10,000円・先着5店舗'],
    ['ec', 'EC出品', '月0円から・作り手の方へ']
  ];
  var html = '<p class="sm-h">プランを選ぶ</p><ul class="sm-plans">';
  PLANS.forEach(function (p) {
    html += '<li><a href="' + base + '#' + p[0] + '" data-ev="menu_' + p[0] + '"><b>' + p[1] + '</b><small>' + p[2] + '</small><span aria-hidden="true">→</span></a></li>';
  });
  html += '</ul>';
  if (!top) { // サービス別・業種別のページでは、くわしいページへの入口も
    html += '<p class="sm-h">くわしいページ</p><ul class="sm-more">';
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) { html += '<li><a href="' + a.getAttribute('href') + '">' + a.textContent + '</a></li>'; });
    html += '</ul>';
  }
  html += '<p class="sm-h">ほかに</p><ul class="sm-more">' +
    '<li><a href="' + base + '#plans" data-ev="menu_plans">すべての料金と申し込み</a></li>' +
    '<li><a href="' + base + '#check" data-ev="menu_check">5問の無料診断（名前・連絡先不要）</a></li>' +
    '<li><a href="' + base + '#faq" data-ev="menu_faq">よくある質問</a></li>' +
    '<li><a class="sm-line" href="' + LINE + '" data-ev="menu_line">LINEで相談</a></li></ul>';
  panel.innerHTML = html;
  header.appendChild(panel);

  function setOpen(on) {
    panel.hidden = !on;
    btn.setAttribute('aria-expanded', String(on));
    btn.classList.toggle('is-open', on);
    document.documentElement.classList.toggle('menu-open', on);
    btn.querySelector('.lbl').textContent = on ? '閉じる' : 'メニュー';
  }
  btn.addEventListener('click', function () {
    var on = panel.hidden;
    setOpen(on);
    if (on) { var f = panel.querySelector('a'); if (f) f.focus(); }
  });
  panel.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!panel.hidden && !header.contains(e.target)) setOpen(false); });
  window.addEventListener('resize', function () { if (!panel.hidden && window.innerWidth > 1080) setOpen(false); });
})();
