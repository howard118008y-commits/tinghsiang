/* 團長後台寫入的 content/site.json：頁尾社群連結、首頁「最新出陣」、供 works.js 取活動。讀不到就維持 HTML 原樣。
   site.json 的文字一律走 textContent／createElement，不拼 innerHTML；媒體路徑只收 content/media/ 開頭。 */
(function () {
  'use strict';
  var TYPES = ['醒獅', '巨龍', '戰鼓', '其他'], OCCASIONS = ['宮廟', '企業', '其他'];
  var TAG_KEY = { '巨龍': 'tag.dragon', '醒獅': 'tag.lion', '戰鼓': 'tag.drum', '其他': 'tag.other' };
  var SOCIAL = ['facebook', 'instagram', 'youtube', 'tiktok', 'threads'];
  var TH = window.TH;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function str(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
  function httpsUrl(v) { return typeof v === 'string' && /^https:\/\/[^\s<>"']+$/i.test(v) ? v : ''; }
  function media(v) { return typeof v === 'string' && /^content\/media\/[\w\-./]+$/.test(v) && v.indexOf('..') === -1 ? v : ''; }
  function validDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d; }

  function cleanEvent(e) {
    if (!e || typeof e !== 'object') return null;
    var id = typeof e.id === 'string' && /^e\d{8}-[a-z0-9]{4}$/.test(e.id) ? e.id : '';
    var title = str(e.title, 60), date = typeof e.date === 'string' ? e.date : '';
    if (!id || !title || !validDate(date)) return null;
    var photos = (Array.isArray(e.photos) ? e.photos : []).map(media).filter(Boolean).slice(0, 30);
    var vid = e.video && typeof e.video === 'object' ? { src: media(e.video.src), poster: media(e.video.poster) } : null;
    if (vid && !vid.src) vid = null;
    var cover = photos[0] || (vid && vid.poster) || '';
    if (!cover) return null;
    var types = (Array.isArray(e.types) ? e.types : []).filter(function (x) { return TYPES.indexOf(x) > -1; });
    return {
      id: id, title: title, date: date, place: str(e.place, 60), text: str(e.text, 500), cover: cover,
      types: types.length ? types : ['其他'], occasion: OCCASIONS.indexOf(e.occasion) > -1 ? e.occasion : '其他',
      photos: photos, video: vid
    };
  }
  function clean(d) {
    if (!d || typeof d !== 'object') return null;
    var social = {};
    SOCIAL.concat('line').forEach(function (k) {
      var v = d.social && d.social[k];
      if (v === '') social[k] = '';                 // 空字串＝隱藏
      else if (httpsUrl(v)) social[k] = v;          // 非 https 視為沒有這個鍵
    });
    var events = (Array.isArray(d.events) ? d.events : []).map(cleanEvent).filter(Boolean);
    return { social: social, events: events };
  }

  /* ---- 頁尾社群連結 ---- */
  function applySocial(social) {
    $$('.footer__social').forEach(function (ul) {
      SOCIAL.forEach(function (k) {
        var a = ul.querySelector('a[data-social="' + k + '"]');
        if (!a || !(k in social)) return;
        if (social[k] === '') a.parentNode.parentNode.removeChild(a.parentNode); else a.setAttribute('href', social[k]);
      });
      if (social.line) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.setAttribute('data-social', 'line'); a.href = social.line; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'LINE';
        li.appendChild(a); ul.appendChild(li);
      }
    });
    // line.me/R/ti/p/@xxx → 詢價表單送出後帶 LINE 訊息（oaMessage 要含 @）
    var m = social.line && /^https:\/\/line\.me\/R\/ti\/p\/(?:%40|@)([\w.\-]+)\/?$/i.exec(social.line);
    if (m && TH && TH.setLineId) TH.setLineId('@' + m[1]);
  }

  /* ---- 首頁最新出陣 ---- */
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function i18nSpan(key) { var s = el('span'); s.setAttribute('data-i18n', key); return s; }
  function newsCard(e) {
    var li = el('li'), a = el('a', 'news-card'), img = el('img'), body = el('div', 'news-card__body');
    a.href = 'works.html?event=' + encodeURIComponent(e.id);
    img.src = e.cover; img.alt = ''; img.width = 768; img.height = 549; img.loading = 'lazy'; img.decoding = 'async';
    var meta = el('div', 'news-card__meta'), time = el('time', null, e.date.replace(/-/g, '.')), tags = el('span', 'news-card__tags');
    time.setAttribute('datetime', e.date);
    e.types.forEach(function (ty) { var s = el('span', 'news-card__tag'); s.setAttribute('data-i18n', TAG_KEY[ty]); tags.appendChild(s); });
    meta.appendChild(time); meta.appendChild(tags);
    var p = el('p', 'news-card__text');
    if (e.place) p.appendChild(document.createTextNode(e.place + ' · '));
    if (e.photos.length) {
      p.appendChild(i18nSpan('news.pre')); p.appendChild(document.createTextNode(' ' + e.photos.length + ' ')); p.appendChild(i18nSpan('news.suf'));
    } else p.appendChild(i18nSpan('news.video'));
    var more = el('span', 'news-card__more'); more.appendChild(i18nSpan('news.more'));
    body.appendChild(el('h3', 'news-card__title', e.title)); body.appendChild(meta); body.appendChild(p); body.appendChild(more);
    a.appendChild(img); a.appendChild(body); li.appendChild(a);
    return li;
  }
  function applyNews(events) {
    var ul = document.querySelector('#news .news__list');
    if (!ul || !events.length) return;
    var items = $$('li', ul).map(function (li) { var tm = li.querySelector('time'); return { node: li, date: tm ? tm.getAttribute('datetime') : '', ev: 0 }; });
    events.forEach(function (e) { items.push({ node: null, date: e.date, ev: 1, e: e }); });
    items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : b.ev - a.ev; });   // 新到舊；同日活動排前面
    items = items.slice(0, 3);
    while (ul.firstChild) ul.removeChild(ul.firstChild);
    items.forEach(function (it) { ul.appendChild(it.node || newsCard(it.e)); });
    if (TH && TH.applyI18n) TH.applyI18n(ul);
  }

  var ready = fetch('content/site.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('site.json ' + r.status); return r.json(); })
    .then(clean)
    .catch(function () { return null; });
  window.THC = { ready: ready };
  ready.then(function (site) {
    if (!site) return;
    try { applySocial(site.social); applyNews(site.events); } catch (e) { /* 維持現狀 */ }
  });
})();
