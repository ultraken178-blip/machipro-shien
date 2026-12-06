/* まちプロ支援サービス：ボタンのクリックを dataLayer に記録する（data-ev の名前で）。
 * GA4 / Googleタグマネージャーを入れたときに、そのまま「診断開始・LINEクリック・料金クリック」などを数えられる。
 * 個人情報は扱わない。index.html では check.js が同じことをしているので、サブページだけで読み込む */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-ev]') : null;
    if (!a) return;
    try { (window.dataLayer = window.dataLayer || []).push({ event: a.getAttribute('data-ev'), page: location.pathname }); } catch (_) {}
  });
})();
