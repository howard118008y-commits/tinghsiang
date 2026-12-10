/* 作品列表頁（label＋原生下拉篩選、3 欄相簿卡、載入更多）：載入 albums.json、URL query 同步 */
(function () {
  'use strict';
  var TH = window.TH, t = TH.t;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var PAGE_SIZE = 12;
  var TYPES = ['巨龍', '醒獅', '戰鼓', '其他'];
  var OCCASIONS = ['宮廟', '企業', '其他'];
  var KEY = { '巨龍': 'opt.dragon', '醒獅': 'opt.lion', '戰鼓': 'opt.drum', '其他': 'opt.other', '宮廟': 'opt.temple', '企業': 'opt.corp' };
  var FILTERS = ['type', 'occasion', 'year'];

  var albums = [], years = [];
  var state = { type: '', occasion: '', year: '', q: '', shown: PAGE_SIZE };

  function optionsOf(name) {
    return name === 'type' ? TYPES : name === 'occasion' ? OCCASIONS : years.map(String);
  }
  function label(v) { return KEY[v] ? t(KEY[v]) : v; }
  function readUrl() {
    var q = new URLSearchParams(location.search);
    FILTERS.forEach(function (n) { var v = q.get(n) || ''; state[n] = optionsOf(n).indexOf(v) > -1 ? v : ''; });
    state.q = (q.get('q') || '').trim();
  }
  function writeUrl() {
    var q = new URLSearchParams();
    FILTERS.forEach(function (n) { if (state[n]) q.set(n, state[n]); });
    if (state.q) q.set('q', state.q);
    var s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }
  function filtered() {
    return albums.filter(function (a) {
      if (state.type && a.types.indexOf(state.type) === -1) return false;
      if (state.occasion && a.occasion !== state.occasion) return false;
      if (state.year && String(a.year) !== state.year) return false;
      if (state.q && a.hay.indexOf(state.q.toLowerCase()) === -1) return false;
      return true;
    });
  }

  /* ---- 同一場活動合併：標題正規化後相同、日期相差 ≤ 3 天；封面與連結取張數最多那本 ---- */
  function normTitle(s) { return String(s).replace(/[^\p{L}\p{N}]/gu, ''); }
  function dayNum(d) { return Date.parse(d + 'T00:00:00Z') / 864e5; }
  function mergeAlbums(list) {
    var byTitle = {}, out = [];
    list.forEach(function (a) { var k = normTitle(a.title); (byTitle[k] = byTitle[k] || []).push(a); });
    Object.keys(byTitle).forEach(function (k) {
      var grp = byTitle[k].slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }), clusters = [];
      grp.forEach(function (a) {
        var c = clusters[clusters.length - 1];
        if (c && dayNum(a.date) - dayNum(c[c.length - 1].date) <= 3) c.push(a); else clusters.push([a]);
      });
      clusters.forEach(function (c) {
        var best = c.reduce(function (m, a) { return a.count > m.count ? a : m; }, c[0]);
        var m = Object.assign({}, best);
        m.count = c.reduce(function (n, a) { return n + a.count; }, 0);
        m.albums = c.length;
        m.date = c[c.length - 1].date;
        m.hay = c.map(function (a) { return a.title + ' ' + (a.client || ''); }).join(' ').toLowerCase();
        out.push(m);
      });
    });
    return out;
  }

  /* ---- selects ---- */
  function drawSelects() {
    FILTERS.forEach(function (n) {
      var sel = $('#filter-' + n);
      sel.innerHTML = '<option value="">' + esc(t('works.all')) + '</option>' +
        optionsOf(n).map(function (v) { return '<option value="' + esc(v) + '">' + esc(label(v)) + '</option>'; }).join('');
      sel.value = state[n];
    });
  }
  FILTERS.forEach(function (n) {
    $('#filter-' + n).addEventListener('change', function () { state[n] = this.value; state.shown = PAGE_SIZE; render(); });
  });

  /* ---- cards ---- */
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function card(a) {
    var cats = a.types.filter(function (v) { return v !== '其他'; });
    if (a.occasion !== '其他') cats.push(a.occasion);
    var cat = (cats.length ? cats : ['其他']).map(label).join(TH.getLang() === 'en' ? ', ' : '、');
    var date = a.dateApprox ? String(a.year) : a.date.replace(/-/g, '.');
    var photos = t('works.photos', { n: a.count }) + (a.albums > 1 ? ' · ' + t('works.albums', { n: a.albums }) : '');
    // 卡片：圖 → 標題 → 一行要點（類別、日期、張數）→ 金色條形按鈕
    return '<a class="post-item" href="' + esc(a.url) + '" target="_blank" rel="noopener">' +
      '<div class="post-item__media"><img src="' + esc(a.cover) + '" alt="" width="640" height="640" loading="lazy" decoding="async"></div>' +
      '<div class="post-item__content"><div class="post-item__labels"><h2 class="post-item__title">' + esc(a.title) + '</h2>' +
      '<p class="post-item__meta"><span class="post-item__cat">' + esc(cat) + '</span>' +
      '<span class="post-item__date">' + esc(date) + ' · ' + esc(photos) + '</span>' +
      (a.client ? '<span class="post-item__by">' + esc(t('works.by', { c: a.client })) + '</span>' : '') + '</p></div>' +
      '<span class="post-item__cta">' + esc(t('works.view')) + '</span></div></a>';
  }
  function render(focusFrom) {
    var list = filtered();
    var host = $('#project-items');
    host.innerHTML = list.slice(0, state.shown).map(card).join('');
    host.classList.add('is-loaded');
    $('#no-results').hidden = list.length > 0;
    $('#load-more').hidden = state.shown >= list.length;
    $('#works-status').textContent = t('works.count', { n: list.length });
    writeUrl();
    if (focusFrom != null && host.children[focusFrom]) host.children[focusFrom].focus();
  }
  $('#load-more').addEventListener('click', function () {
    var from = state.shown;
    state.shown += PAGE_SIZE;
    render(from);
  });

  var searchEl = $('#search');
  $('#filters').addEventListener('submit', function (e) { e.preventDefault(); });
  searchEl.addEventListener('input', function () {
    state.q = searchEl.value.trim(); state.shown = PAGE_SIZE;
    if (albums.length) render();
  });

  /* ---- boot ---- */
  function load() {
    return fetch('assets/data/albums.json').then(function (r) { if (!r.ok) throw new Error('albums.json ' + r.status); return r.json(); })
      .catch(function () { return fetch('assets/data/albums.sample.json').then(function (r) { return r.json(); }); });
  }
  load().then(function (data) {
    albums = mergeAlbums(Array.isArray(data) ? data : data.albums || []).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var ys = {}; albums.forEach(function (a) { ys[a.year] = 1; });
    years = Object.keys(ys).map(Number).sort(function (a, b) { return b - a; });
    readUrl(); drawSelects(); searchEl.value = state.q; render();
  });
  document.addEventListener('langchange', function () { if (albums.length) { drawSelects(); render(); } });
})();
