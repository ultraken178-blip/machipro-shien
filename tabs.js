/* サービスと料金：タブで1つずつ表示する（JSが動かない環境では全部並んだまま） */
(function () {
  'use strict';
  // 以前の出品フォームの場所（#early）へのリンクは新しいページへ
  if (location.hash === '#early') { location.replace('ec-apply.html'); return; }
  var bar = document.getElementById('ptabs');
  if (!bar || !document.querySelector) return;
  var tabs = bar.querySelectorAll('[data-panel]');
  var ids = [], panels = {};
  Array.prototype.forEach.call(tabs, function (t) {
    var id = t.getAttribute('data-panel'), p = document.getElementById(id);
    if (p) { ids.push(id); panels[id] = p; t.setAttribute('aria-controls', id); }
  });
  if (!ids.length) return;
  document.documentElement.className += ' js-tabs';

  // 各パネルの最後に「ほかのサービスを見る」を足す
  ids.forEach(function (id) {
    var a = document.createElement('a');
    a.href = '#plans'; a.className = 'ptab-back'; a.textContent = '↑ ほかのサービスと料金を見る';
    panels[id].appendChild(a);
  });

  var current = null;
  function show(id) {
    if (!panels[id]) return;
    current = id;
    ids.forEach(function (k) {
      var on = k === id;
      panels[k].classList.toggle('is-off', !on);
      var t = bar.querySelector('[data-panel="' + k + '"]');
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    var now = document.getElementById('ptabs-now');
    if (now) {
      now.hidden = false;
      now.innerHTML = '';
      now.appendChild(document.createTextNode('▼ いま表示中：'));
      var b = document.createElement('b');
      b.textContent = bar.querySelector('[data-panel="' + id + '"]').getAttribute('data-name');
      now.appendChild(b);
      now.appendChild(document.createTextNode(' の内容・料金・お申し込み'));
    }
  }
  // ページ内リンクの行き先がタブの中なら、先にそのタブを開く
  function panelOf(hash) {
    if (!hash || hash.length < 2) return null;
    var el;
    try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return null; }
    while (el && el !== document.body) {
      if (el.classList && el.classList.contains('ppanel')) return el.id;
      el = el.parentNode;
    }
    return null;
  }

  bar.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-panel]') : null;
    if (!t) return;
    e.preventDefault();
    show(t.getAttribute('data-panel'));
    try { history.replaceState(null, '', '#' + current); } catch (er) {}
    if (window.dataLayer) window.dataLayer.push({ event: 'plan_tab', plan: current });
  });
  bar.addEventListener('keydown', function (e) {
    var i = ids.indexOf(current);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      i = (i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length;
      show(ids[i]);
      bar.querySelector('[data-panel="' + ids[i] + '"]').focus();
    }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || bar.contains(a)) return;
    var id = panelOf(a.getAttribute('href'));
    if (id) show(id);
  }, true);
  window.addEventListener('hashchange', function () {
    var id = panelOf(location.hash);
    if (id && id !== current) {
      show(id);
      var el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView();
    }
  });

  var first = panelOf(location.hash);
  show(first || ids[0]);
  if (first) {
    var el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(function () { el.scrollIntoView(); }, 0);
  }
})();
