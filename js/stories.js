/* 限時動態：IG 貼文影片的橫向卡片列＋全螢幕播放器（只載入當前那一支） */
(function () {
  'use strict';
  var TH = window.TH, t = TH.t;
  var row = document.querySelector('.stories__row'); if (!row) return;
  var cards = Array.prototype.slice.call(row.querySelectorAll('.story-card'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var IG = 'https://www.instagram.com/p/';
  var logo = '<img src="assets/img/logo/logo-round-96.webp" width="30" height="30" alt="" loading="lazy">';
  var dlg, vid, bg, segs, srcEl, igEl, muteBtn, closeBtn, prevBtn, nextBtn, pos, opener, idx = -1, muted = true;

  function labelCards() {
    cards.forEach(function (c) { c.setAttribute('aria-label', t('stories.open', { d: c.dataset.date })); });
  }
  labelCards();
  document.addEventListener('langchange', function () { labelCards(); if (dlg && !dlg.hidden) labelDialog(); });

  function build() {
    dlg = document.createElement('div');
    dlg.className = 'story'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    dlg.innerHTML =
      '<div class="story__bg"><video muted playsinline loop aria-hidden="true" tabindex="-1"></video></div>' +
      '<div class="story__stage">' +
      '<video class="story__video" playsinline></video>' +
      '<button type="button" class="story__tap story__tap--prev"></button>' +
      '<button type="button" class="story__tap story__tap--next"></button>' +
      '<div class="story__top"><div class="story__bars" aria-hidden="true">' + cards.map(function () { return '<span><i></i></span>'; }).join('') + '</div>' +
      '<div class="story__who"><span class="ig-ring">' + logo + '</span><span class="story__src"></span>' +
      '<button type="button" class="story__btn story__mute" aria-pressed="false"></button>' +
      '<button type="button" class="story__btn story__close"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div></div>' +
      '<a class="story__ig" target="_blank" rel="noopener"><span></span> ↗</a>' +
      '<p class="sr-only story__pos" aria-live="polite"></p></div>';
    document.body.appendChild(dlg);
    vid = dlg.querySelector('.story__video'); bg = dlg.querySelector('.story__bg video');
    segs = Array.prototype.slice.call(dlg.querySelectorAll('.story__bars i'));
    srcEl = dlg.querySelector('.story__src'); igEl = dlg.querySelector('.story__ig');
    muteBtn = dlg.querySelector('.story__mute'); closeBtn = dlg.querySelector('.story__close');
    prevBtn = dlg.querySelector('.story__tap--prev'); nextBtn = dlg.querySelector('.story__tap--next');
    pos = dlg.querySelector('.story__pos');
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { go(idx - 1); });
    nextBtn.addEventListener('click', function () { go(idx + 1); });
    muteBtn.addEventListener('click', function () { muted = !muted; applyMute(); });
    vid.addEventListener('timeupdate', onTime);
    vid.addEventListener('ended', function () { if (!reduce.matches) go(idx + 1); });
    vid.addEventListener('loadedmetadata', function () { dlg.querySelector('.story__stage').classList.toggle('is-land', vid.videoWidth > vid.videoHeight); });
    dlg.addEventListener('keydown', onKey);
  }
  function labelDialog() {
    dlg.setAttribute('aria-label', t('stories.dialog'));
    closeBtn.setAttribute('aria-label', t('stories.close'));
    prevBtn.setAttribute('aria-label', t('stories.prev'));
    nextBtn.setAttribute('aria-label', t('stories.next'));
    igEl.firstChild.textContent = t('stories.src');
    applyMute();
    pos.textContent = idx > -1 ? t('stories.pos', { n: idx + 1, m: cards.length }) : '';
  }
  function applyMute() {
    vid.muted = muted;
    muteBtn.setAttribute('aria-pressed', String(!muted));
    muteBtn.setAttribute('aria-label', t(muted ? 'stories.unmute' : 'stories.mute'));
    muteBtn.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  }
  function paint(frac) {
    segs.forEach(function (s, i) {
      var f = i < idx ? 1 : i > idx ? 0 : (reduce.matches ? 1 : frac);
      s.style.transform = 'scaleX(' + f + ')';
    });
  }
  function onTime() {
    if (vid.duration) paint(vid.currentTime / vid.duration);
    if (Math.abs(bg.currentTime - vid.currentTime) > .4) bg.currentTime = vid.currentTime;
  }
  function go(i) {
    if (i < 0) i = 0;
    if (i >= cards.length) { close(); return; }
    idx = i;
    var c = cards[i], src = c.dataset.src;
    var text = '@ting_hsiang · ' + c.dataset.date;
    srcEl.textContent = text;
    var manual = c.hasAttribute('data-manual'), ig = manual ? c.dataset.ig : IG + c.dataset.code + '/';   // 手動上傳的沒有 igUrl 就不放連結
    igEl.hidden = !ig;
    if (ig) igEl.href = ig; else igEl.removeAttribute('href');
    igEl.setAttribute('data-code', c.dataset.code);
    vid.poster = bg.poster = c.dataset.poster || src.replace(/\.mp4$/, '.jpg');
    vid.src = bg.src = src;
    paint(0);
    labelDialog();
    var p = vid.play(); if (p && p.catch) p.catch(function () { /* 使用者可點擊重播 */ });
    var q = bg.play(); if (q && q.catch) q.catch(function () { /* 背景可略 */ });
  }
  function open(card) {
    if (!dlg) build();
    opener = card;
    dlg.hidden = false; document.documentElement.classList.add('story-open');
    go(cards.indexOf(card));
    closeBtn.focus();
  }
  function close() {
    if (!dlg || dlg.hidden) return;
    vid.pause(); bg.pause();
    vid.removeAttribute('src'); bg.removeAttribute('src'); vid.load(); bg.load();
    dlg.hidden = true; idx = -1; document.documentElement.classList.remove('story-open');
    if (opener) opener.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.slice.call(dlg.querySelectorAll('button, a[href]')).filter(function (el) { return el.offsetParent !== null; });
    var first = f[0], last = f[f.length - 1];
    if (!dlg.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  cards.forEach(function (c) { c.addEventListener('click', function () { open(c); }); });

  // IG 新影片：GitHub Actions 每天寫進 ig/stories.json（只在 Pages 上有）；HTML 已寫死的不重複，依日期插入
  function addCards(items) {
    if (dlg && !dlg.hidden) return;
    var have = {}; cards.forEach(function (c) { have[c.dataset.code] = 1; });
    items.forEach(function (s) {
      if (!s || !s.code || !s.src || !s.date || have[s.code]) return;
      have[s.code] = 1;
      var li = document.createElement('li'); li.className = 'story-item';
      li.innerHTML = '<button type="button" class="story-card"><video preload="none" muted playsinline tabindex="-1" aria-hidden="true"></video>' +
        '<span class="story-card__top"><span class="ig-ring">' + logo + '</span><span class="story-card__src"></span></span></button>' +
        '<a class="story-item__link" target="_blank" rel="noopener"><span data-i18n="stories.src"></span> ↗</a>';
      var link = li.querySelector('.story-item__link');
      var btn = li.firstChild, v = btn.firstChild;
      btn.dataset.src = s.src; btn.dataset.code = s.code; btn.dataset.date = s.date;
      v.src = s.src; v.poster = s.poster || s.src.replace(/\.mp4$/, '.jpg');
      li.querySelector('.story-card__src').textContent = '@ting_hsiang · ' + s.date;
      if (s.manual) {                       // 團長後台手動上傳：poster 用 site.json 給的，igUrl 有值才顯示原文連結
        btn.setAttribute('data-manual', '1'); btn.dataset.ig = s.igUrl || ''; btn.dataset.poster = s.poster || '';
        if (s.igUrl) link.href = s.igUrl; else link.parentNode.removeChild(link);
      } else link.href = IG + s.code + '/';
      var lab = li.querySelector('[data-i18n]'); if (lab) lab.textContent = t('stories.src');
      btn.addEventListener('click', function () { open(btn); });
      var older = Array.prototype.filter.call(row.querySelectorAll('.story-card'), function (c) { return c.dataset.date < s.date; })[0];
      row.insertBefore(li, older ? older.parentNode : null);
    });
    cards = Array.prototype.slice.call(row.querySelectorAll('.story-card'));
    labelCards();
    if (dlg) { dlg.remove(); dlg = null; } // 進度條數量跟著卡片數，下次打開重建
    if (rowPrev && rowNext) rowUpdate();
  }
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    fetch('ig/stories.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.items) addCards(d.items); })
      .catch(function () { /* 沒有清單就只顯示寫死的 */ });
  }

  // 團長後台手動上傳的限時動態（content/site.json 的 stories）：本機測試也要能用，所以不受上面的 localhost 限制
  if (window.THC && window.THC.ready) {
    window.THC.ready.then(function (site) {
      if (!site || !site.stories || !site.stories.length) return;
      addCards(site.stories.map(function (x) {
        return { code: x.id, src: x.src, poster: x.poster, date: x.date.replace(/-/g, '.'), igUrl: x.igUrl, manual: true };   // 日期格式跟卡片一致（YYYY.MM.DD）
      }));
    });
  }

  // 卡片列左右按鈕：一次捲過一整頁完整卡片；到頭或到尾就藏起該側按鈕
  var rowPrev = document.querySelector('.stories__nav--prev'), rowNext = document.querySelector('.stories__nav--next');
  if (!rowPrev || !rowNext) return;
  function rowStep() {
    var gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    var w = row.querySelector('.story-item').getBoundingClientRect().width + gap;
    return w * Math.max(1, Math.floor((row.clientWidth + gap) / w));
  }
  function rowScroll(dir) { row.scrollBy({ left: dir * rowStep(), behavior: reduce.matches ? 'auto' : 'smooth' }); }
  function rowUpdate() {
    var a = document.activeElement;
    rowPrev.hidden = row.scrollLeft <= 2;
    rowNext.hidden = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
    if (a === rowPrev && rowPrev.hidden && !rowNext.hidden) rowNext.focus();
    if (a === rowNext && rowNext.hidden && !rowPrev.hidden) rowPrev.focus();
  }
  rowPrev.addEventListener('click', function () { rowScroll(-1); });
  rowNext.addEventListener('click', function () { rowScroll(1); });
  row.addEventListener('scroll', rowUpdate, { passive: true });
  window.addEventListener('resize', rowUpdate);
  rowUpdate();
})();
