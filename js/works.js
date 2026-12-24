/* 作品列表頁（label＋原生下拉篩選、3 欄相簿卡、載入更多）：載入 albums.json＋後台 content/site.json 的活動（點開彈窗）、URL query 同步 */
(function () {
  'use strict';
  var TH = window.TH, t = TH.t;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var PAGE_SIZE = 12;
  var TYPES = ['戰鼓', '醒獅', '巨龍', '其他'];   // 資料值（網址參數、後台共用）；顯示文字看 KEY／TYPE_OTHER
  var OCCASIONS = ['宮廟', '企業', '其他'];
  var KEY = { '巨龍': 'opt.dragon', '醒獅': 'opt.lion', '戰鼓': 'opt.drum', '其他': 'opt.other', '宮廟': 'opt.temple', '企業': 'opt.corp' };
  var FILTERS = ['type', 'occasion', 'year'];

  var albums = [], years = [], evById = {};
  var state = { type: '', occasion: '', year: '', q: '', shown: PAGE_SIZE };
  var wantEvent = '', openEv = null;

  function optionsOf(name) {
    return name === 'type' ? TYPES : name === 'occasion' ? OCCASIONS : years.map(String);
  }
  function label(v) { return KEY[v] ? t(KEY[v]) : v; }
  function typeLabel(v) { return v === '其他' ? t('opt.others') : label(v); }   // 類型的「其他」叫各式陣頭，場合的「其他」不變
  function readUrl() {
    var q = new URLSearchParams(location.search);
    FILTERS.forEach(function (n) { var v = q.get(n) || ''; state[n] = optionsOf(n).indexOf(v) > -1 ? v : ''; });
    state.q = (q.get('q') || '').trim();
    wantEvent = q.get('event') || '';
  }
  function writeUrl() {
    var q = new URLSearchParams();
    FILTERS.forEach(function (n) { if (state[n]) q.set(n, state[n]); });
    if (state.q) q.set('q', state.q);
    if (openEv) q.set('event', openEv.id);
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
        optionsOf(n).map(function (v) { return '<option value="' + esc(v) + '">' + esc(n === 'type' ? typeLabel(v) : label(v)) + '</option>'; }).join('');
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
    var cat = (cats.length ? cats.map(label) : [typeLabel('其他')]).join(' / ');
    var date = a.dateApprox ? String(a.year) : a.date.replace(/-/g, '.');
    var photos = t('works.photos', { n: a.count }) + (a.albums > 1 ? ' · ' + t('works.albums', { n: a.albums }) : '');
    // 卡片：圖 → 標題 → 日期／類別（靠右）→ 客戶 · 張數 → 長箭頭連結；排法與首頁「最新出陣」卡相同
    return '<a class="post-item" href="' + esc(a.url) + '" target="_blank" rel="noopener">' +
      '<div class="post-item__media"><img src="' + esc(a.cover) + '" alt="" width="640" height="640" loading="lazy" decoding="async"></div>' +
      '<div class="post-item__content"><div class="post-item__labels"><h2 class="post-item__title">' + esc(a.title) + '</h2>' +
      '<p class="post-item__meta"><span class="post-item__date">' + esc(date) + '</span>' +
      '<span class="post-item__cat">' + esc(cat) + '</span>' +
      '<span class="post-item__by">' + esc((a.client ? t('works.by', { c: a.client }) + ' · ' : '') + photos) + '</span></p></div>' +
      '<span class="post-item__cta">' + esc(t('works.view')) + '</span></div></a>';
  }
  function albumNode(a) { var d = document.createElement('div'); d.innerHTML = card(a); return d.firstChild; }
  /* 活動卡（來自 site.json）：全程 createElement／textContent；點了開彈窗，沒有 JS 時是 ?event= 連結 */
  function mk(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function eventMeta(ev) {
    var cats = ev.types.filter(function (v) { return v !== '其他'; });
    if (ev.occasion !== '其他') cats.push(ev.occasion);
    return (cats.length ? cats.map(label) : [typeLabel('其他')]).join(' / ');
  }
  function eventCard(a) {
    var ev = a.ev, c = mk('a', 'post-item'), media = mk('div', 'post-item__media'), img = mk('img');
    c.href = 'works.html?event=' + encodeURIComponent(ev.id); c.setAttribute('data-event', ev.id);
    img.src = ev.cover; img.alt = ''; img.width = 640; img.height = 640; img.loading = 'lazy'; img.decoding = 'async';
    media.appendChild(img);
    var content = mk('div', 'post-item__content'), labels = mk('div', 'post-item__labels'), meta = mk('p', 'post-item__meta');
    meta.appendChild(mk('span', 'post-item__date', ev.date.replace(/-/g, '.')));
    meta.appendChild(mk('span', 'post-item__cat', eventMeta(ev)));
    meta.appendChild(mk('span', 'post-item__by', (ev.place ? ev.place + ' · ' : '') + (ev.photos.length ? t('works.photos', { n: ev.photos.length }) : t('works.video'))));
    labels.appendChild(mk('h2', 'post-item__title', ev.title)); labels.appendChild(meta);
    content.appendChild(labels); content.appendChild(mk('span', 'post-item__cta', t('works.open')));
    c.appendChild(media); c.appendChild(content);
    c.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault(); openEvent(ev, c);
    });
    return c;
  }

  /* ---- 活動彈窗：照片左右切（按鈕／方向鍵／滑動）、影片、Esc／關閉鈕／點背景關閉、焦點回原卡、背景不捲動 ---- */
  var modal, mImg, mCount, mPrev, mNext, mStage, mVideo, mTitle, mMeta, mText, mClose, slide = 0, opener = null;
  function buildModal() {
    modal = mk('div', 'evm'); modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'evm-title');
    var panel = mk('div', 'evm__panel');
    mClose = mk('button', 'evm__close', '×'); mClose.type = 'button'; mClose.setAttribute('data-i18n-attr', 'aria-label:ev.close');
    mStage = mk('div', 'evm__stage'); mStage.setAttribute('role', 'group'); mStage.setAttribute('data-i18n-attr', 'aria-label:ev.photos');
    mImg = mk('img', 'evm__img'); mImg.alt = ''; mImg.decoding = 'async';
    mPrev = mk('button', 'evm__nav evm__nav--prev', '‹'); mPrev.type = 'button'; mPrev.setAttribute('data-i18n-attr', 'aria-label:ev.prev');
    mNext = mk('button', 'evm__nav evm__nav--next', '›'); mNext.type = 'button'; mNext.setAttribute('data-i18n-attr', 'aria-label:ev.next');
    mCount = mk('span', 'evm__count'); mCount.setAttribute('aria-live', 'polite');
    [mImg, mPrev, mNext, mCount].forEach(function (n) { mStage.appendChild(n); });
    mVideo = mk('div', 'evm__video');
    var info = mk('div', 'evm__info');
    mTitle = mk('h2', 'evm__title'); mTitle.id = 'evm-title'; mMeta = mk('p', 'evm__meta'); mText = mk('p', 'evm__text');
    [mTitle, mMeta, mText].forEach(function (n) { info.appendChild(n); });
    [mClose, mStage, mVideo, info].forEach(function (n) { panel.appendChild(n); });
    modal.appendChild(panel); document.body.appendChild(modal);
    TH.applyI18n(modal);
    mClose.addEventListener('click', closeEvent);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeEvent(); });
    mPrev.addEventListener('click', function () { go(-1); });
    mNext.addEventListener('click', function () { go(1); });
    var x0 = null, y0 = 0;
    mStage.addEventListener('touchstart', function (e) { var p = e.changedTouches[0]; x0 = p.clientX; y0 = p.clientY; }, { passive: true });
    mStage.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var p = e.changedTouches[0], dx = p.clientX - x0, dy = p.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (!openEv) return;
      if (e.key === 'Escape') { e.preventDefault(); closeEvent(); }
      else if (e.key === 'ArrowLeft' && e.target.tagName !== 'VIDEO') go(-1);
      else if (e.key === 'ArrowRight' && e.target.tagName !== 'VIDEO') go(1);
      else if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(modal.querySelectorAll('button,video[controls]'), function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  function fillInfo() {
    if (!openEv) return;
    mMeta.textContent = [openEv.date.replace(/-/g, '.'), eventMeta(openEv), openEv.place].filter(Boolean).join(' · ');
  }
  function show(i) {
    var n = openEv.photos.length;
    slide = (i + n) % n;
    mImg.src = openEv.photos[slide]; mImg.alt = openEv.title + ' ' + (slide + 1) + '/' + n;
    mCount.textContent = (slide + 1) + ' / ' + n;
  }
  function go(d) { if (openEv && openEv.photos.length > 1) show(slide + d); }
  function openEvent(ev, trigger) {
    if (!modal) buildModal();
    openEv = ev; opener = trigger || null;
    mTitle.textContent = ev.title; fillInfo();
    mText.textContent = ev.text; mText.hidden = !ev.text;
    mStage.hidden = !ev.photos.length;
    var multi = ev.photos.length > 1; mPrev.hidden = mNext.hidden = mCount.hidden = !multi;
    if (ev.photos.length) show(0); else mImg.removeAttribute('src');
    mVideo.textContent = '';
    if (ev.video) {
      var v = mk('video'); v.controls = true; v.setAttribute('playsinline', ''); v.preload = 'none';
      if (ev.video.poster) v.poster = ev.video.poster;
      v.setAttribute('aria-label', t('ev.video')); v.src = ev.video.src;
      mVideo.appendChild(v);
    }
    mVideo.hidden = !ev.video;
    modal.hidden = false;
    document.documentElement.classList.add('overflow-hidden'); document.body.classList.add('overflow-hidden');
    modal.firstChild.scrollTop = 0;
    writeUrl(); mClose.focus();
  }
  function closeEvent() {
    if (!openEv) return;
    var id = openEv.id, back = opener;
    var v = mVideo.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    mVideo.textContent = ''; mImg.removeAttribute('src');
    modal.hidden = true; openEv = null; opener = null;
    document.documentElement.classList.remove('overflow-hidden'); document.body.classList.remove('overflow-hidden');
    writeUrl();
    var card = back && document.body.contains(back) ? back : $('#project-items [data-event="' + id + '"]');
    if (!card) {   // 直接用網址開的、卡片還沒載到：把列表展開到那張再回焦
      var idx = filtered().findIndex(function (a) { return a.ev && a.ev.id === id; });
      if (idx > -1) { state.shown = Math.max(state.shown, idx + 1); render(); card = $('#project-items [data-event="' + id + '"]'); }
    }
    if (card) card.focus();
  }
  function render(focusFrom) {
    var list = filtered();
    var host = $('#project-items');
    host.textContent = '';
    list.slice(0, state.shown).forEach(function (a) { host.appendChild(a.ev ? eventCard(a) : albumNode(a)); });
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
  var siteReady = window.THC ? window.THC.ready : Promise.resolve(null);
  Promise.all([load(), siteReady]).then(function (r) {
    var data = r[0], site = r[1], events = site ? site.events : [];
    events.forEach(function (e) { evById[e.id] = e; });
    var evCards = events.map(function (e) {
      return { ev: e, title: e.title, date: e.date, year: Number(e.date.slice(0, 4)), types: e.types, occasion: e.occasion, hay: (e.title + ' ' + e.place).toLowerCase() };
    });
    albums = mergeAlbums(Array.isArray(data) ? data : data.albums || []).concat(evCards).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ev ? 1 : 0) - (a.ev ? 1 : 0); });
    var ys = {}; albums.forEach(function (a) { ys[a.year] = 1; });
    years = Object.keys(ys).map(Number).sort(function (a, b) { return b - a; });
    readUrl(); drawSelects(); searchEl.value = state.q; render();
    if (wantEvent && evById[wantEvent]) openEvent(evById[wantEvent], null);
  });
  document.addEventListener('langchange', function () { if (albums.length) { drawSelects(); render(); fillInfo(); } });
})();
