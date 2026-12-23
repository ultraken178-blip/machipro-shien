/* まちプロ支援サービス：業種別の困りごと／無料の集客・業務診断
 * 業種を増やすときは INDUSTRIES に1件足すだけで、カードと診断の両方に出ます。
 * 診断では名前・連絡先などの個人情報は扱いません（回答はページの中だけで使います）。 */
(function () {
  'use strict';

  var LINE_ID = '%40397ganyr';
  var SVC = {
    sns: { name: 'SNS Pilot（月11,000円から）', href: '#sns' },
    hp: { name: 'ホームページ制作（制作費0円・月10,000円から）', href: '#hp' },
    seo: { name: '検索・マップ・AI検索 見直しプラン（月10,000円から）', href: '#seo' },
    ec: { name: 'しずおか作り手市場 出品（月0円から）', href: '#ec' },
    itdx: { name: 'IT・DXコンサルティング（月50,000円税込・月10時間まで）', href: '#itdx' },
    marutto: { name: '全サービス丸っとプラン（月59,800円税込）', href: '#marutto' },
    pack_light: { name: '集客ライト（HPライト＋SNS月8本、月19,800円税込）', href: '#pack-light' },
    pack_sns_report: { name: 'SNSベーシック＋見直しレポート（月29,800円税込）', href: '#pack-sns-report' },
    pack_report_dx: { name: '見直しレポート＋DXコンサル（月55,000円税込）', href: '#pack-report-dx' },
    pack_exec_dx: { name: '見直し改善実行＋DXコンサル（月89,800円税込）', href: '#pack-exec-dx' },
    pack_marutto_dx: { name: '全サービス丸っと＋DXコンサル（月99,800円税込）', href: '#pack-marutto-dx' }
  };

  // 業種 → 困りごと（困りごと → やること → 毎月見る数字 → 使うサービス）
  var INDUSTRIES = [
    { id: 'food', name: '飲食店', items: [
      { pain: '新しいお客さんが増えない', fix: 'Googleマップの写真・メニュー・営業時間を整え、週2回の投稿を代行します。', kpi: 'マップの表示回数・ルート検索・電話のタップ', svc: ['seo', 'sns'] },
      { pain: 'メニューや臨時休業の更新が追いつかない', fix: '写真とひとことを送ってもらえれば、マップ・SNS・ホームページにまとめて反映します。', kpi: 'ネットまわりにかかる月の作業時間', svc: ['sns', 'hp'] },
      { pain: '平日や昼すぎの時間が空く', fix: '空いている時間帯向けのメニューやセットを発信のテーマにして、投稿する時間も合わせます。', kpi: '曜日・時間帯ごとの来店数（お店の記録）', svc: ['sns'] },
      { pain: '売上集計や注文の転記に時間がかかる', fix: '売上や注文データの流れを整理し、繰り返し入力の削減や自動化を検討します。', kpi: '集計・転記にかかる時間とミス', svc: ['itdx'] }
    ] },
    { id: 'stay', name: '宿泊施設', items: [
      { pain: '平日の予約が弱い', fix: '公式サイト・Googleマップ・SNSの導線と、平日の過ごし方や周辺の見どころの発信を整理します。', kpi: '平日の予約数・自社予約の割合', svc: ['hp', 'seo', 'sns'] },
      { pain: '予約サイト経由ばかりで手数料が重い', fix: '公式サイトに予約・問い合わせの入口をわかりやすく置き、マップからも公式サイトへ案内します。', kpi: '公式サイトからの予約・問い合わせの数', svc: ['hp', 'seo'] },
      { pain: '発信やマップの手入れまで手が回らない', fix: '投稿の下書き・予約投稿と、マップの情報更新をまちプロが代わりにおこないます。', kpi: '投稿数・作業時間', svc: ['sns', 'seo'] },
      { pain: '予約情報や日報の転記が多い', fix: '予約・日報の業務フローと既存システムを確認し、二重入力を減らす方法を検討します。', kpi: '日報や転記にかかる時間', svc: ['itdx'] }
    ] },
    { id: 'beauty', name: '美容・健康', items: [
      { pain: '新しい予約が増えない', fix: 'マップの写真・施術メニュー・料金を整え、探す人が使う言葉で発信します。', kpi: 'マップの表示回数・予約ページへのクリック', svc: ['seo', 'sns'] },
      { pain: 'リピートにつながらない', fix: '季節のケアや次に来るとよい時期を伝える投稿を、定期的に続けます。', kpi: '再来店の割合（お店の記録）', svc: ['sns'] },
      { pain: '施術の違いや良さが伝わらない', fix: '施術の流れ・料金・スタッフ紹介をページにまとめます。', kpi: 'ページの閲覧数・問い合わせ数', svc: ['hp'] },
      { pain: '予約や申し送りの記録が手間', fix: '記録の入力方法と必要な情報を整理し、個人情報を適切に扱いながら作業負担を減らす方法を検討します。', kpi: '記録の作成・確認時間', svc: ['itdx'] }
    ] },
    { id: 'shop', name: '小売・生産者', items: [
      { pain: '商品の良さが伝わらない', fix: 'つくり手の話や使い方を、写真と一緒に発信します。', kpi: '保存数・プロフィールへのアクセス', svc: ['sns'] },
      { pain: '地元以外にも売りたい', fix: 'しずおか作り手市場に出品し、商品の物語と一緒に全国へ届けます。', kpi: '商品ページの閲覧数・売上', svc: ['ec'] },
      { pain: '店頭とネットの情報がばらばら', fix: '営業日や取扱商品を、マップとホームページでそろえます。', kpi: 'マップの表示回数・問い合わせ数', svc: ['seo', 'hp'] },
      { pain: '在庫や売上の集計が手作業', fix: '在庫・売上のデータを整理し、既存のツールと連携できる作業から改善を検討します。', kpi: '集計時間・入力ミス', svc: ['itdx'] }
    ] },
    { id: 'pro', name: '工務店・士業・その他', items: [
      { pain: '比べられたときに選ばれにくい', fix: '施工例・事例・料金の目安・担当者の顔をページに載せます。', kpi: '問い合わせ数・事例ページの閲覧数', svc: ['hp'] },
      { pain: '問い合わせが少ない', fix: '「地域名＋業種」で検索やマップに出るよう整え、問い合わせの入口をわかりやすくします。', kpi: '検索・マップの表示回数・問い合わせ数', svc: ['seo'] },
      { pain: '発信する時間がない', fix: '現場の写真を送ってもらえれば、投稿はまちプロが代わりにおこないます。', kpi: '投稿数・作業時間', svc: ['sns'] },
      { pain: '見積書・書類や定型作業に時間がかかる', fix: '書類作成や事務の流れを整理し、安全にAIや自動化を活用できる作業を検討します。', kpi: '書類作成・事務作業時間', svc: ['itdx'] }
    ] }
  ];

  var QUESTIONS = [
    { key: 'ind', q: 'どんなお仕事ですか？', opts: INDUSTRIES.map(function (x) { return { v: x.id, t: x.name }; }) },
    { key: 'pain', q: 'いちばん困っていることは？', opts: [
      { v: 'new', t: '新しいお客さんが来ない・増えない' },
      { v: 'time', t: '発信や更新の手間が回らない' },
      { v: 'dx', t: '事務作業の手間を減らしたい・ITやAIを活用したい' },
      { v: 'dx_growth', t: '業務効率化と集客改善を両方進めたい' },
      { v: 'hp_sns', t: 'ホームページとSNSで集客を始めたい' },
      { v: 'sns_search', t: 'SNS発信と検索・マップの見直しを進めたい' },
      { v: 'book', t: '予約・問い合わせが少ない' },
      { v: 'sell', t: 'ネットで商品を売りたい' },
      { v: 'other', t: 'その他・よくわからない' }
    ] },
    { key: 'tools', multi: true, q: '今使っているものは？（いくつでも）', opts: [
      { v: 'sns', t: 'SNS（Instagramなど）' },
      { v: 'hp', t: 'ホームページ' },
      { v: 'map', t: 'Googleマップのお店の情報' },
      { v: 'ec', t: 'ネット販売' },
      { v: 'biz', t: '業務管理ツール（売上・予約・顧客管理など）' },
      { v: 'ai', t: 'AIツール（ChatGPTなど）' },
      { v: 'none', t: 'どれも使っていない・わからない' }
    ] },
    { key: 'inq', q: '問い合わせや予約は、今どこから来ていますか？', opts: [
      { v: 'offline', t: 'ほとんど電話・来店・紹介' },
      { v: 'some', t: 'ネットからも少しある' },
      { v: 'many', t: 'ネットからが多い' },
      { v: 'unknown', t: 'わからない' }
    ] },
    { key: 'scope', q: 'どこまで任せたいですか？', opts: [
      { v: 'talk', t: 'まずは相談だけしたい' },
      { v: 'part', t: '困っているところだけ任せたい' },
      { v: 'all', t: 'ネットまわりをまとめて任せたい' }
    ] }
  ];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function findInd(id) { for (var i = 0; i < INDUSTRIES.length; i++) if (INDUSTRIES[i].id === id) return INDUSTRIES[i]; return INDUSTRIES[0]; }
  function track(name, data) {
    try { var o = { event: name }; for (var k in data || {}) o[k] = data[k]; (window.dataLayer = window.dataLayer || []).push(o); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-ev]') : null;
    if (a) track(a.getAttribute('data-ev'));
  });

  /* ---------- 業種別の困りごとカード ---------- */
  var tabs = document.getElementById('ind-tabs'), cards = document.getElementById('ind-cards');
  function showInd(id) {
    var ind = findInd(id);
    Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.id === id)); });
    cards.textContent = '';
    ind.items.forEach(function (it) {
      var c = el('article', 'wcard');
      var rows = [['困りごと', it.pain, 'w-pain'], ['やること', it.fix], ['毎月見る数字', it.kpi], ['使うサービス', null]];
      rows.forEach(function (r) {
        var row = el('div', 'w-row' + (r[2] ? ' ' + r[2] : ''));
        row.appendChild(el('span', 'w-lbl', r[0]));
        if (r[1] != null) { row.appendChild(el('p', null, r[1])); }
        else {
          var p = el('p', 'w-svc');
          it.svc.forEach(function (k) { var a = el('a', null, SVC[k].name.replace(/（.*$/, '')); a.href = SVC[k].href; p.appendChild(a); });
          row.appendChild(p);
        }
        c.appendChild(row);
      });
      cards.appendChild(c);
    });
  }
  if (tabs && cards) {
    INDUSTRIES.forEach(function (x, i) {
      var b = el('button', 'ind-tab', x.name);
      b.type = 'button'; b.dataset.id = x.id; b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { showInd(x.id); track('worries_tab', { industry: x.id }); });
      tabs.appendChild(b);
    });
    showInd(INDUSTRIES[0].id);
  }

  /* ---------- 診断 ---------- */
  var box = document.getElementById('quiz');
  if (!box) return;
  var ans = {}, step = 0, started = false, completed = false;

  function has(t) { return (ans.tools || []).indexOf(t) >= 0; }

  // 回答から、先にやること（1〜3つ）とおすすめのサービスを決める
  function decide() {
    var ind = ans.ind, pain = ans.pain, pri = [], svc = [];
    var noMap = !has('map'), noHp = !has('hp'), noSns = !has('sns');
    function add(title, why, k) {
      if (pri.length >= 3) return;
      for (var i = 0; i < pri.length; i++) if (pri[i].title === title) return;
      pri.push({ title: title, why: why });
      if (k && svc.indexOf(k) < 0) svc.push(k);
    }
    if (pain === 'dx_growth') {
      add('集客と日々の業務を分けて、優先順位を決める', '集客の課題を把握すると同時に、手入力・転記など減らせる作業を整理します。', null);
      if (ans.scope === 'all') add('集客・販売・業務効率化をまとめて進める', 'ホームページ、SNS、検索・マップの改善、EC出品とIT・DXコンサルティングをまとめてご相談できます。', 'pack_marutto_dx');
      else if (ans.scope === 'talk') add('見直しレポートとDXの相談から始める', '今の集客の数字と業務の流れを確認し、必要な改善を相談できます。', 'pack_report_dx');
      else add('検索・マップの改善実行と業務効率化を進める', '集客施策の実行と日々の手間を減らすIT・DX支援を組み合わせます。', 'pack_exec_dx');
      add('毎月の作業時間と集客の数字を確認する', '結果と作業負担の変化を見て、改善の優先順位を調整します。', null);
      return { pri: pri, svc: svc };
    }
    if (pain === 'hp_sns' || pain === 'sns_search') {
      add('集客の入口と発信を整理する', 'お客さんに必要な情報が届きやすいよう、複数の入口をまとめて整えます。', null);
      if (ans.scope === 'all') add('集客と販売をまとめて支援する', 'ホームページ・SNS・検索/マップ/AI検索の改善実行・EC出品をひとつのプランでご相談できます。', 'marutto');
      else if (pain === 'hp_sns') add('ホームページとSNSを基本から始める', '1ページのホームページと月8本のSNS発信から、必要な集客の土台を整えます。', 'pack_light');
      else add('SNS発信と検索・マップの月次分析を進める', '月16本のSNS発信と検索・マップ・AI検索の月次レポートを組み合わせます。', 'pack_sns_report');
      return { pri: pri, svc: svc };
    }
    if (pain === 'dx') {
      add('まず、繰り返し作業と業務の流れを整理する', '手入力・転記・確認・情報共有などにかかる時間を把握し、減らしたい作業から優先順位をつけます。', 'itdx');
      if (has('biz') || has('ai')) add('今あるツールを活かして、無理のない改善を考える', '既存の業務管理ツールやAIを確認し、二重入力や手作業を減らす方法を検討します。', 'itdx');
      else add('小さな業務改善からIT・AIを試す', 'いきなり新しいシステムを入れるのではなく、日々の作業に合うツールや自動化を選びます。', 'itdx');
      add('作業時間やミスの変化を確かめる', '導入前後の数字を比べて、効果がある改善を続けられるようにします。', null);
      return { pri: pri, svc: svc };
    }
    if (pain === 'sell') {
      if (ind === 'shop') add('しずおか作り手市場への出品から', '売り場と発送のしくみを自分で作らなくても、全国に向けて販売を始められます。まずは無料のFREEプランで試せます。', 'ec');
      else add('売りたい商品とお客さんを整理する', 'ネットで売れる形（商品・価格・送り方）にできるかを、先に一緒に確かめます。', null);
      if (noSns) add('商品とつくり手の発信を始める', 'ネットで買う人は、作り手の顔や使い方を見て決めることが多いため、出品と一緒に発信も始めると見つけてもらいやすくなります。', 'sns');
    }
    if (noMap && (pain === 'new' || pain === 'book')) add('まずGoogleマップのお店の情報を整える', 'お店を探す人は、地図アプリで近くのお店を見比べてから選ぶことがよくあります。写真・営業時間・メニューを整えるのは、費用に対して効果を確かめやすい一歩です。', 'seo');
    if (pain === 'new') {
      if (noSns) add('週2回の発信から始める', '新しいお客さんに知ってもらう入口を増やします。お店は写真を送って確認するだけです。', 'sns');
      else add('近くの同業店と比べて、発信の中身を見直す', 'すでに発信している場合は、回数を増やすより、何を見せるかを見直すほうが早いことがあります。', 'sns');
      if (!noMap) add('マップの写真・口コミの返信を手入れする', 'マップに情報があっても、写真が古い・返信がないと見比べたときに不利になりがちです。', 'seo');
    }
    if (pain === 'time') {
      add('発信の作業をまとめて任せる', '下書き・予約投稿・結果の確認をまちプロが引き受け、お店の作業は「写真を送る・承認する」だけにします。', 'sns');
      if (!noHp) add('ホームページの更新も任せる', 'メニューやお知らせの修正をLINEで頼めるようにすると、更新のための作業時間を減らせます。', 'hp');
    }
    if (pain === 'book') {
      if (noHp) add('予約・問い合わせの入口になるページを作る', '検索やマップから来た人が、迷わず予約・問い合わせできる場所が必要です。1ページから始められます。', 'hp');
      else add('今のホームページの予約・問い合わせの入口を見直す', '新しく作り直す前に、ボタンの場所や情報の古さなど、今のページで直せるところから手を入れます。', 'seo');
      if (ans.inq === 'offline' || ans.inq === 'unknown') add('どこから予約が来ているかを測り始める', '今どこから予約が来ているかがわかると、力を入れるところを決めやすくなります。', 'seo');
    }
    if (pain === 'other') add('無料相談で、困りごとを一緒に整理する', 'まだはっきりしていなくても大丈夫です。今の状況を伺い、近くの同業店とも見比べたうえで、やることを一緒に決めます。', null);
    if (pri.length < 2 && noHp && pain !== 'book' && ind !== 'shop') add('ホームページは、今の状況を見て判断', 'マップとSNSで足りるお店もあります。新しく作るかどうかは、ご相談のときに一緒に決めます。', null);
    if (pri.length < 2 && ans.scope === 'talk' && pain !== 'other') add('まずは無料相談で、今の状況を一緒に確かめる', 'いきなり申し込む必要はありません。近くの同業店と見比べた結果をお見せしたうえで、続けるかどうかを決めていただけます。', null);
    if (pri.length < 2) add('毎月同じ数字を測って、変化を確かめる', '始める前の数字を記録しておくと、やったことが効いているかどうかを確かめられます。', ans.scope === 'talk' ? null : 'seo');

    if (ans.scope === 'all' && svc.length >= 2 && pain !== 'sell') svc.unshift('marutto');
    return { pri: pri, svc: svc.slice(0, 3) };
  }

  function label(key, v) {
    var q = QUESTIONS.filter(function (x) { return x.key === key; })[0];
    var f = function (val) { var o = q.opts.filter(function (x) { return x.v === val; })[0]; return o ? o.t : ''; };
    return Array.isArray(v) ? v.map(f).join('・') : f(v);
  }

  function renderQ() {
    var Q = QUESTIONS[step];
    box.textContent = '';
    var head = el('div', 'q-head');
    head.appendChild(el('span', 'q-step', '質問 ' + (step + 1) + ' / ' + QUESTIONS.length));
    var bar = el('div', 'q-bar'); var fill = el('i'); fill.style.width = ((step) / QUESTIONS.length * 100) + '%'; bar.appendChild(fill);
    head.appendChild(bar);
    box.appendChild(head);
    var h = el('h3', 'q-title', Q.q); h.tabIndex = -1; box.appendChild(h);
    var list = el('div', 'q-opts' + (Q.multi ? ' multi' : ''));
    var cur = ans[Q.key], go = null;
    Q.opts.forEach(function (o) {
      var b = el('button', 'q-opt', o.t); b.type = 'button';
      var on = Q.multi ? (cur || []).indexOf(o.v) >= 0 : cur === o.v;
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', function () {
        if (!started) { started = true; track('check_start'); }
        if (Q.multi) {
          var arr = (ans[Q.key] || []).slice();
          if (o.v === 'none') arr = arr.indexOf('none') >= 0 ? [] : ['none'];
          else { arr = arr.filter(function (x) { return x !== 'none'; }); var i = arr.indexOf(o.v); if (i >= 0) arr.splice(i, 1); else arr.push(o.v); }
          ans[Q.key] = arr;
          Array.prototype.forEach.call(list.children, function (x, j) { x.setAttribute('aria-pressed', String(arr.indexOf(Q.opts[j].v) >= 0)); });
          if (go) go.disabled = !arr.length;
        } else { ans[Q.key] = o.v; next(); }
      });
      list.appendChild(b);
    });
    box.appendChild(list);
    var nav = el('div', 'q-nav');
    if (step > 0) { var back = el('button', 'q-back', '← 前の質問へ'); back.type = 'button'; back.addEventListener('click', function () { step--; renderQ(); focusTop(); }); nav.appendChild(back); }
    if (Q.multi) {
      go = el('button', 'btn', '次へ'); go.type = 'button';
      go.disabled = !(ans[Q.key] && ans[Q.key].length);
      go.addEventListener('click', next);
      nav.appendChild(go);
    }
    box.appendChild(nav);
  }

  function next() {
    if (step < QUESTIONS.length - 1) { step++; renderQ(); focusTop(); }
    else renderResult();
  }
  function focusTop() {
    var t = box.querySelector('.q-title,.r-title');
    if (t) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } var r = box.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * 0.5) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  function renderResult() {
    var r = decide(), ind = findInd(ans.ind);
    if (!completed) { completed = true; track('check_complete', { industry: ans.ind, pain: ans.pain }); }
    box.textContent = '';
    var head = el('div', 'q-head'); head.appendChild(el('span', 'q-step', '診断結果'));
    var bar = el('div', 'q-bar'); var fill = el('i'); fill.style.width = '100%'; bar.appendChild(fill); head.appendChild(bar);
    box.appendChild(head);
    var t = el('h3', 'r-title', ind.name + 'のあなたに、先にやるとよいこと'); t.tabIndex = -1; box.appendChild(t);
    var ol = el('ol', 'r-pri');
    r.pri.forEach(function (p) { var li = el('li'); li.appendChild(el('b', null, p.title)); li.appendChild(el('span', null, p.why)); ol.appendChild(li); });
    box.appendChild(ol);

    if (r.svc.length) {
      var s = el('div', 'r-svc'); s.appendChild(el('h4', null, '合いそうなサービス'));
      var ul = el('ul');
      r.svc.forEach(function (k) { var li = el('li'); var a = el('a', null, SVC[k].name); a.href = SVC[k].href; li.appendChild(a); ul.appendChild(li); });
      s.appendChild(ul);
      s.appendChild(el('p', 'meta', '全部をまとめて申し込む必要はありません。まずは1つから始められます。'));
      box.appendChild(s);
    }

    // 5問ではわからないこと（相談で確かめること）
    var un = el('div', 'r-unknown'); un.appendChild(el('h4', null, 'この診断では、まだわからないこと'));
    var uu = el('ul');
    ((ans.pain === 'dx' || ans.pain === 'dx_growth') ? ['日々の作業の流れ・手入力や重複作業の内容', '現在使っているツール・連携の可否・権限', '改善前の作業時間・費用・導入時の注意点'] : ['近くの同業店と比べて、どこに差があるか（マップの写真・口コミ・検索の順番など）', '今の数字（マップの表示回数・問い合わせや予約の数など）', 'お店で用意できるもの（写真・権限・作業の時間）']).forEach(function (t) { uu.appendChild(el('li', null, t)); });
    un.appendChild(uu); un.appendChild(el('p', 'meta', 'ここはご相談のときに一緒に確かめます。全部のサービスを申し込む必要はありません。'));
    box.appendChild(un);

    var msg = 'まちプロの無料診断をしました。\n業種：' + ind.name + '\n困りごと：' + label('pain', ans.pain) + '\n使っているもの：' + label('tools', ans.tools || []) + '\n問い合わせ・予約：' + label('inq', ans.inq) + '\n希望：' + label('scope', ans.scope) + '\n先にやること：' + r.pri.map(function (p) { return p.title; }).join('／') + '\n合いそうなサービス：' + (r.svc.length ? r.svc.map(function(k) { return SVC[k].name; }).join('／') : '個別にご相談') + '\nこの診断結果を見ながら、30分ほど相談したいです。';
    var cta = el('div', 'r-cta');
    cta.appendChild(el('h4', null, 'この診断結果を見ながら、30分の無料相談'));
    cta.appendChild(el('p', null, (ans.pain === 'dx' || ans.pain === 'dx_growth') ? '下のボタンで、診断の内容が入ったLINEのメッセージが開きます。そのまま送っていただければ、業務の現状と改善の進め方を30分ほどで一緒に整理します（相談の日時はLINEで決めます）。連絡先の入力はいりません。' : '下のボタンで、診断の内容が入ったLINEのメッセージが開きます。そのまま送っていただければ、近くの同業店と見比べた結果と一緒に、進め方を30分ほどでご説明します（相談の日時はLINEで決めます）。連絡先の入力はいりません。'));
    var line = el('a', 'btn line', 'この結果をLINEで送って30分相談する');
    line.href = 'https://line.me/R/oaMessage/' + LINE_ID + '/?' + encodeURIComponent(msg);
    line.setAttribute('data-ev', 'check_line');
    cta.appendChild(line);
    var plans = el('a', 'btn ghost', '相談せずにサービス・料金を見る'); plans.href = '#plans'; plans.setAttribute('data-ev', 'check_plans');
    cta.appendChild(plans);
    box.appendChild(cta);
    box.appendChild(el('p', 'meta', '診断の結果は目安です。お店の状況を伺ったうえで、あらためてご提案します。結果を保証するものではありません。'));

    var nav = el('div', 'q-nav');
    var back = el('button', 'q-back', '← 回答を直す'); back.type = 'button';
    back.addEventListener('click', function () { step = QUESTIONS.length - 1; renderQ(); focusTop(); });
    var again = el('button', 'q-back', 'はじめからやり直す'); again.type = 'button';
    again.addEventListener('click', function () { ans = {}; step = 0; started = false; completed = false; renderQ(); focusTop(); });
    nav.appendChild(back); nav.appendChild(again);
    box.appendChild(nav);
    focusTop();
  }

  renderQ();
})();
