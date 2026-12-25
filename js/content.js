/* 團長後台寫入的 content/site.json：頁尾社群連結／聯絡資訊、公告、常見問題、輪播換片、首頁「最新出陣」、供 works.js／stories.js 取活動與限時動態。讀不到就維持 HTML 原樣。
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
    return {
      social: social, events: events, contact: cleanContact(d.contact), notice: cleanNotice(d.notice), faq: cleanFaq(d.faq),
      stories: cleanStories(d.stories), hero: cleanHero(d.hero)
    };
  }

  /* ---- v2 欄位驗證：任何一塊不合格就當沒有（維持 HTML 寫死的樣子） ---- */
  function cleanContact(c) {
    if (!c || typeof c !== 'object') return null;
    var out = { phones: null, email: '', address: '', name: '', taxId: '' };
    if (Array.isArray(c.phones)) {
      out.phones = c.phones.map(function (p) {
        if (!p || typeof p !== 'object') return null;
        var name = str(p.name, 10), num = typeof p.number === 'string' ? p.number.trim() : '', digits = num.replace(/\D/g, '');
        return name && /^[\d\-\s+]+$/.test(num) && digits.length >= 8 && digits.length <= 15 ? { name: name, number: num } : null;
      }).filter(Boolean).slice(0, 3);
    }
    var em = str(c.email, 80); if (/^[^\s@<>"'?&=]+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em)) out.email = em;
    out.address = str(c.address, 60);
    var r = c.registration && typeof c.registration === 'object' ? c.registration : {};
    out.name = str(r.name, 40); out.taxId = /^\d{8}$/.test(r.taxId) ? r.taxId : '';
    return out;
  }
  function cleanNotice(n) {
    if (!n || typeof n !== 'object') return null;
    var text = str(n.text, 80); if (!text) return null;
    var link = typeof n.link === 'string' ? n.link.trim() : '';
    if (!(httpsUrl(link) || /^#[a-z0-9-]+$/.test(link))) link = '';
    var until = typeof n.until === 'string' && validDate(n.until) ? n.until : '';
    return { text: text, link: link, until: until };
  }
  function cleanFaq(f) {
    if (!Array.isArray(f)) return [];
    return f.map(function (x) {
      if (!x || typeof x !== 'object') return null;
      var q = str(x.q, 60), a = str(x.a, 500);
      return q && a ? { q: q, a: a } : null;
    }).filter(Boolean).slice(0, 20);
  }
  function cleanStories(a) {
    if (!Array.isArray(a)) return [];
    return a.map(function (x) {
      if (!x || typeof x !== 'object') return null;
      var id = typeof x.id === 'string' && /^s\d{8}-[a-z0-9]{4}$/.test(x.id) ? x.id : '', date = typeof x.date === 'string' ? x.date : '';
      var src = media(x.src), poster = media(x.poster);
      if (!id || !validDate(date) || !src) return null;
      var ig = typeof x.igUrl === 'string' && /^https:\/\/(www\.)?instagram\.com\/[^\s<>"']*$/i.test(x.igUrl) ? x.igUrl : '';
      return { id: id, date: date, src: src, poster: poster, igUrl: ig };
    }).filter(Boolean).slice(0, 30);
  }
  function cleanHero(h) {
    var out = {};
    if (!h || typeof h !== 'object') return out;
    ['lion', 'dragon', 'drum'].forEach(function (k) {
      var b = h[k] && typeof h[k] === 'object' ? h[k].base : '';
      if (typeof b === 'string' && /^content\/media\/hero\/[\w\-]+$/.test(b)) out[k] = b;
    });
    return out;
  }

  /* ---- 頁尾社群連結 ---- */
  function applySocial(social) {
    $$('.footer__social').forEach(function (ul) {
      SOCIAL.forEach(function (k) {
        var a = ul.querySelector('a[data-social="' + k + '"]');
        if (!a || !(k in social)) return;
        if (social[k] === '') a.parentNode.parentNode.removeChild(a.parentNode); else a.setAttribute('href', social[k]);
      });
    });
    // line.me/R/ti/p/@xxx → 詢價表單送出後帶 LINE 訊息（oaMessage 要含 @）
    var m = social.line && /^https:\/\/line\.me\/R\/ti\/p\/(?:%40|@)([\w.\-]+)\/?$/i.exec(social.line);
    if (social.line && TH && TH.setLineId) TH.setLineId(m ? '@' + m[1] : '');   // 短網址看不出 ID，就不帶入，免得傳到舊帳號
    // LINE 按鈕寫死在頁面；團長填了才換網址。換成別的帳號時，寫死的 QR code 和 ID 不適用，收起來
    if (social.line) $$('a[data-social="line"]').forEach(function (a) { a.setAttribute('href', social.line); });
    if (m && m[1] !== 'epr5484z') $$('[data-line-own]').forEach(function (n) { n.hidden = true; });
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

  /* ---- 聯絡資訊：頁尾電話／Email／地址、版權列統編、privacy 內文電話 ---- */
  var DEF_NAME = { zh: '翔鼎藝研坊', en: 'Ting Hsiang Art Studio' };
  function curLang() { return document.body.getAttribute('data-page') === 'privacy' ? 'zh' : (TH && TH.getLang ? TH.getLang() : 'zh'); }
  function telHref(n) { return 'tel:' + n.replace(/[^\d+]/g, ''); }
  function applyContact(c) {
    if (!c) return;
    var list = c.phones;
    if (list && TH && TH.setPhones) TH.setPhones(list);
    $$('nav[data-i18n-attr="aria-label:footer.phone"]').forEach(function (nav) {
      var ul = nav.querySelector('ul'); if (!ul) return;
      if (list) {
        while (ul.firstChild) ul.removeChild(ul.firstChild);
        list.forEach(function (p, i) {
          var li = el('li'), a = el('a'); a.href = telHref(p.number); a.setAttribute('data-phone', i); li.appendChild(a); ul.appendChild(li);
        });
      }
      if (c.email) { var le = el('li', 'footer__meta'), ae = el('a', null, c.email); ae.href = 'mailto:' + c.email; le.appendChild(ae); ul.appendChild(le); }
      if (c.address) { var la = el('li', 'footer__meta'); la.appendChild(el('span', null, c.address)); ul.appendChild(la); }
      nav.hidden = !ul.firstChild;
    });
    if (list && TH && TH.setPhones) TH.setPhones(list);   // 新建的 a[data-phone] 立刻填字
    // 版權列：有營業登記才改
    if (c.name || c.taxId) {
      var cp = document.querySelector('.footer__copyright[data-i18n="footer.copy"]');
      if (cp) {
        cp.removeAttribute('data-i18n');
        var paint = function () {
          var l = curLang(), name = c.name || DEF_NAME[l];
          cp.textContent = TH.t(c.taxId ? 'footer.reg' : 'footer.regn', { year: new Date().getFullYear(), name: name, tax: c.taxId });
        };
        paint(); document.addEventListener('langchange', paint);
      }
    }
    // privacy.html：內文電話與頁尾（只有中文）
    var inline = document.querySelector('[data-phones-inline]'), foot = document.querySelector('[data-phones]');
    if (list && inline) {
      if (list.length) inline.textContent = list.map(function (p) { return p.number; }).join(' 或 ');
      else { var sen = document.querySelector('[data-phones-sentence]'); if (sen) sen.textContent = '請透過頁尾的聯絡方式提出。'; }
    }
    if (list && foot) {
      while (foot.firstChild) foot.removeChild(foot.firstChild);
      list.forEach(function (p, i) {
        if (i) foot.appendChild(document.createTextNode('、'));
        var a = el('a', null, p.number + '（' + p.name + '）'); a.href = telHref(p.number); foot.appendChild(a);
      });
      var wrap = document.querySelector('[data-phones-wrap]'); if (wrap) wrap.hidden = !list.length;
    }
    var reg = document.querySelector('[data-reg]');
    if (reg && (c.name || c.taxId)) reg.textContent = (c.name || DEF_NAME.zh) + (c.taxId ? '（統一編號 ' + c.taxId + '）' : '');
    var pc = document.querySelector('.footer__copyright[data-phones-host]');
    if (pc && (c.email || c.address)) {
      var line = el('span', 'footer__copyright');
      if (c.email) { var m = el('a', null, c.email); m.href = 'mailto:' + c.email; line.appendChild(m); }
      if (c.email && c.address) line.appendChild(document.createTextNode('　|　'));
      if (c.address) line.appendChild(document.createTextNode(c.address));
      pc.parentNode.appendChild(line);
    }
  }

  /* ---- 公告橫幅（index、works） ---- */
  var NOTICE_KEY = 'thc-notice-closed';
  function twToday() { return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); }   // 台灣日期
  function applyNotice(n, faq) {
    var header = document.querySelector('header.header');
    if (!n || !header || document.querySelector('.notice')) return;
    if (n.until && twToday() > n.until) return;                 // until 當天還在，隔天起不顯示
    try { if (sessionStorage.getItem(NOTICE_KEY) === n.text) return; } catch (e) { /* ignore */ }
    var box = el('div', 'notice'); box.setAttribute('role', 'region'); box.setAttribute('data-i18n-attr', 'aria-label:notice.label');
    var inner = el('div', 'notice__inner'), msg;
    if (n.link) {
      msg = el('a', 'notice__text', n.text); msg.href = n.link === '#faq' && !faq.length ? '#contact' : n.link; // 常見問題沒題目時不會有 #faq 區塊
      if (n.link.charAt(0) !== '#') { msg.target = '_blank'; msg.rel = 'noopener'; }
    } else msg = el('p', 'notice__text', n.text);
    var x = el('button', 'notice__close'); x.type = 'button'; x.setAttribute('data-i18n-attr', 'aria-label:notice.close');
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    x.addEventListener('click', function () {
      try { sessionStorage.setItem(NOTICE_KEY, n.text); } catch (e) { /* ignore */ }
      window.removeEventListener('resize', place); box.parentNode && box.parentNode.removeChild(box);
    });
    inner.appendChild(msg); inner.appendChild(x); box.appendChild(inner);
    header.parentNode.insertBefore(box, header.nextSibling);
    function place() { box.style.top = header.offsetHeight + 'px'; }   // 緊貼固定 header 下緣，浮在版面上、不推動內容
    place(); window.addEventListener('resize', place);
    if (TH && TH.applyI18n) TH.applyI18n(box);
  }

  /* ---- 常見問題（index #contact 表單前） ---- */
  function applyFaq(items) {
    var band = document.querySelector('#contact'), form = document.querySelector('#form-wrap');
    if (!band || !form || !items.length || document.querySelector('#faq')) return;
    var sec = el('div', 'faq'); sec.id = 'faq';
    var h = el('h3', 'faq__title'); h.setAttribute('data-i18n', 'faq.title'); sec.appendChild(h);
    items.forEach(function (it) {
      var d = el('details', 'faq__item'), sm = el('summary', 'faq__q', it.q), a = el('div', 'faq__a', it.a);
      d.appendChild(sm); d.appendChild(a); sec.appendChild(d);
    });
    band.insertBefore(sec, form);
    if (TH && TH.applyI18n) TH.applyI18n(sec);
  }

  /* ---- 首頁輪播換片 ---- */
  function applyHero(hero) {
    var keys = ['lion', 'dragon', 'drum'], slides = $$('#hero-carousel .hero__slide[data-video]'), changed = false;
    keys.forEach(function (k, i) {
      var base = hero[k], sl = slides[i]; if (!base || !sl) return;
      sl.setAttribute('data-video', base); sl.setAttribute('data-poster', base + '.jpg'); sl.setAttribute('data-poster-m', base + '-m.jpg');
      sl.setAttribute('data-noav1', '1');                                       // 換上去的片沒有 av1 版本
      var v = sl.querySelector('video'); if (v) { v.setAttribute('poster', base + '.jpg'); v.removeAttribute('data-mode'); }
      var th = document.querySelector('#hero-carousel .hero__thumb[data-slide="' + i + '"] img'); if (th) th.src = base + '.jpg';
      var cr = sl.querySelector('.hero__credit'); if (cr) cr.parentNode.removeChild(cr);   // 原片的影像授權標示不適用於新片
      changed = true;
    });
    if (changed) document.dispatchEvent(new CustomEvent('herochange'));
  }

  var ready = fetch('content/site.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('site.json ' + r.status); return r.json(); })
    .then(clean)
    .catch(function () { return null; });
  window.THC = { ready: ready };
  ready.then(function (site) {
    if (!site) return;
    try { applySocial(site.social); applyNews(site.events); } catch (e) { /* 維持現狀 */ }
    // 每一塊各自 try，某一塊壞了不影響其他塊
    [function () { applyHero(site.hero); }, function () { applyContact(site.contact); }, function () { applyNotice(site.notice, site.faq); }, function () { applyFaq(site.faq); }]
      .forEach(function (f) { try { f(); } catch (e) { /* 維持現狀 */ } });
  });
})();
