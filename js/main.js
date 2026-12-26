/* 翔鼎龍獅戰鼓團 官網 — 共用腳本（i18n、header、輪播、詢價表單） */
(function () {
  'use strict';

  // LINE 官方帳號 ID（含 @）；團長在後台換 LINE 網址時由 content.js 更新，空字串＝詢價不帶入 LINE
  var LINE_ID = '@epr5484z';
  // 前台在 GitHub Pages，表單與後台在 Railway；本機 dev server 前後台同源
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '' : 'https://web-production-8db7847b.up.railway.app';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- i18n ---------------- */
  var DICT = {
    zh: {
      'title.home': '翔鼎藝研坊 龍獅戰鼓團｜戰鼓、醒獅、祥龍、巨龍陣演出邀約',
      'title.works': '歷年作品｜翔鼎藝研坊 龍獅戰鼓團',
      'skip': '跳到主要內容',
      'brand.sub': '翔鼎藝研坊<br class="brand-br">龍獅戰鼓團',
      'nav.home': '首頁', 'nav.works': '作品', 'nav.collab': '合作邀約', 'nav.contact': '聯絡我們',
      'nav.label': '主選單', 'nav.toggle': '開關選單', 'nav.homeLabel': '翔鼎龍獅戰鼓團 首頁', 'lang.label': '切換語言',
      'nav.cta': '邀演洽詢', 'intro.sur': '翔鼎藝研坊',
      'hero.brand': '<span class="hero__brand-name">翔鼎藝研坊</span> <span class="hero__brand-sub">龍獅戰鼓團</span>', 'hero.label': '首頁主視覺輪播', 'hero.prev': '上一張', 'hero.next': '下一張', 'hero.pause': '暫停輪播', 'hero.music': '音樂', 'hero.play': '繼續輪播',
      'slide.lion': '<span class="hero__card-pre">翔鼎・</span>醒獅賀喜', 'slide.lion.n': '翔鼎・醒獅賀喜', 'slide.lion.t': '<span class="nw">宮廟慶典、</span><span class="nw">開幕剪綵的</span><span class="nw">醒獅演出</span>',
      'slide.dragon': '<span class="hero__card-pre">翔鼎・</span>巨龍展藝', 'slide.dragon.n': '翔鼎・巨龍展藝', 'slide.dragon.t': '<span class="nw">遶境與大型活動的</span><span class="nw">巨龍陣演出</span>',
      'hero.credit': '巨龍影像：2026 艋舺青山王祭，經剪輯',
      'slide.drum': '<span class="hero__card-pre">翔鼎・</span>戰鼓雷鳴', 'slide.drum.n': '翔鼎・戰鼓雷鳴', 'slide.drum.t': '震撼開場的戰鼓演出', 'slide.end': '翔鼎藝研坊', 'slide.end.t': '龍獅戰鼓團',
      'slider.label': '翔鼎出陣精選', 'cta2.title': '告訴我們你的活動',
      'lineup.title': '<span class="nw">龍獅戰鼓的<span class="accent">陣容</span></span>', 'lineup.drum': '<small class="tile__kind">戰鼓演出</small>戰鼓雷鳴', 'lineup.lion': '<small class="tile__kind">醒獅演出</small>醒獅賀喜', 'lineup.dragon': '<small class="tile__kind">巨龍陣演出</small>巨龍展藝',
      'h1': '<span class="nw accent">翔鼎龍獅戰鼓</span><span class="intro__motto"><span class="nw">龍騰獅躍・</span><span class="nw">鼓動乾坤</span></span>',
      'statement.title': '<span class="nw">200 多本出陣相簿，</span><span class="nw">從 2014 年記到今天</span>',
      'statement.cta': '看歷年作品',
      'mosaic.cta': '看全部作品', 'mosaic.by': '翔鼎 ×',
      'tag.dragon': '巨龍陣', 'tag.lion': '醒獅', 'tag.drum': '戰鼓',
      'ind.title': '服務項目',
      'ind.temple': '<span class="nw">廟會慶典・</span><span class="nw">遶境進香</span>', 'ind.ground': '<span class="nw">開工動土・</span><span class="nw">入厝喬遷</span>', 'ind.corp': '<span class="nw">商業開幕・</span><span class="nw">企業活動</span>', 'ind.mall': '<span class="nw">百貨週年慶・</span><span class="nw">品牌推廣</span>', 'ind.wedding': '<span class="nw">婚禮迎娶・</span><span class="nw">喜慶壽宴</span>', 'ind.banquet': '<span class="nw">春酒尾牙・</span><span class="nw">慶功晚宴</span>', 'ind.campaign': '<span class="nw">選舉造勢・</span><span class="nw">大型活動</span>', 'ind.press': '<span class="nw">記者會・</span><span class="nw">開幕典禮</span>', 'ind.folk': '<span class="nw">節慶活動・</span><span class="nw">民俗文化展演</span>', 'ind.funeral': '<span class="nw">喪禮禮儀・</span><span class="nw">傳統藝陣演出</span>',
      'eb.story': '肆',
      'nav.story': '關於翔鼎',
      'story.title': '關於翔鼎',
      'story.tag': '<span class="nw">專業演出・</span><span class="nw">活動統籌・</span><span class="nw">民俗藝術傳承</span>',
      'story.p1': '翔鼎藝研坊（龍獅戰鼓團）創立於 2010 年，長期致力於龍獅藝術、戰鼓表演及傳統民俗藝陣文化的推廣與傳承。憑藉多年累積的演出經驗、嚴謹的團隊紀律及用心負責的服務態度，演出品質屢獲各界肯定與好評。',
      'story.p2': '本團秉持專業、熱忱、團結、傳承的理念，提供從前期活動規劃、演出企劃、流程安排、現場統籌，至活動圓滿完成的一站式整合服務。',
      'story.p3': '我們將依照客戶需求、活動性質及現場環境，量身打造專屬的龍獅表演內容，並可協助撰寫專業演出企劃書，讓每一場活動都能展現獨特的氣勢與風采。',
      'story.h1': '<span class="nw">專業服務・</span><span class="nw">品質堅持</span>',
      'story.q1': '翔鼎藝研坊對於團員的服裝儀容、團隊紀律、表演技巧及服務態度皆有嚴格要求。',
      'story.q2': '每場演出均統一穿著整齊制服，並於演出前一小時抵達活動現場，進行場地確認、器材準備及演出流程安排。',
      'story.q3': '從每一個動作、每一聲鼓響，到團隊之間的默契配合，皆力求盡善盡美，以最高的熱忱與最專業的態度，呈現精彩的演出品質。',
      'story.h2': '<span class="nw">多元藝陣・</span><span class="nw">精彩演出</span>',
      'act.dragon': '<span class="nw">祥龍獻瑞・</span><span class="nw">舞龍表演</span>',
      'act.giant': '<span class="nw">巨龍展藝・</span><span class="nw">巨龍陣</span>',
      'act.lion': '<span class="nw">醒獅賀喜・</span><span class="nw">舞獅表演</span>',
      'act.drum': '<span class="nw">戰鼓雷鳴・</span><span class="nw">戰鼓表演</span>',
      'act.nezha': '電音三太子',
      'act.wealth': '<span class="nw">迎財接福・</span><span class="nw">財神迎賓</span>',
      'act.promo': '<span class="nw">跳加官・</span><span class="nw">賜福獻瑞</span>',
      'act.folk': '民俗舞蹈藝術團',
      'act.troupes': '各式傳統民俗藝陣',
      'act.class': '<span class="nw">龍獅戰鼓教學</span><span class="nw">與團隊培訓</span>',
      'story.acts': '本團不斷精進表演技藝，融合傳統民俗文化與現代舞台演出元素，透過震撼的鼓聲、靈活的龍獅身姿及整齊的團隊默契，為活動營造熱鬧、喜慶且氣勢磅礡的現場氛圍。',
      'story.h3': '<span class="nw">活動策劃・</span><span class="nw">服務項目</span>',
      'story.h4': '<span class="nw">團隊精神・</span><span class="nw">文化傳承</span>',
      'story.r1': '我們深信，龍獅藝術不僅是一項表演技藝，更是一份值得珍惜與傳承的文化使命。',
      'story.r2': '每一次的練習、每一場的演出，都是團隊共同努力與成長的成果。',
      'story.r3': '翔鼎藝研坊將持續秉持著認真、負責、團結及傳承的精神，凝聚每一位熱愛龍獅藝術的夥伴，讓傳統文化薪火相傳，讓更多人看見臺灣民俗藝術的魅力。',
      'story.h5': '<span class="nw">演出邀約・</span><span class="nw">合作洽詢</span>',
      'story.s1': '歡迎各界企業、宮廟、社團及活動單位洽詢合作。',
      'story.s2': '<span class="nw">活動策劃｜</span><span class="nw">龍獅演出｜</span><span class="nw">戰鼓表演｜</span><span class="nw">民俗藝陣｜</span><span class="nw">專業教學</span>',
      'story.spirit': '<span class="nw">翔鼎藝研坊・</span><span class="nw">品牌精神</span>',
      'story.motto': '<span class="nw">以專業展現氣勢，</span><span class="nw">以團隊成就精彩，</span><span class="nw">以傳承延續文化。</span>',
      'story.together': '<span class="nw">因龍獅而相聚，</span><span class="nw">因熱愛而同行。</span>',
      'form.title1': '告訴我們你的活動，', 'form.title2': '我們幫你排好陣容。',
      'form.name': '姓名', 'form.contact': '電話或 LINE ID', 'form.org': '單位名稱（公司或宮廟）', 'form.date': '活動日期', 'form.place': '活動地點', 'form.message': '需求說明',
      'form.optional': '（選填）', 'form.submit': '送出', 'form.problem': '請修正以下問題',
      'form.done': '已收到你的需求。我們會盡快依你留下的聯絡方式聯絡你，報價前會先確認日期、地點和陣容。',
      'steps.label': '邀演流程', 'steps.1': '加 LINE 或填表', 'steps.2': '確認日期、地點、陣容', 'steps.3': '依場合與編制報價', 'steps.4': '出陣演出',
      'form.consent': '我已閱讀並同意<a href="privacy.html" target="_blank" rel="noopener">隱私權政策</a>', 'err.consent': '請勾選同意隱私權政策', 'nav.privacy': '隱私權政策',
      'form.hp': '請勿填寫', 'form.sending': '送出中…', 'form.privacy': '<span class="nw">您填寫的資料</span><span class="nw">僅用於本次邀演</span><span class="nw">聯繫與報價，</span><span class="nw">結案後保存 12 個月</span><span class="nw">即刪除。</span>',
      'form.fail': '送出失敗，請直接來電：', 'form.busy': '送出太頻繁，請稍後再試或直接來電：',
      'err.required': '請填寫「{label}」', 'err.max': '「{label}」最多 {max} 個字',
      'news.video': '影片', 'works.video': '影片', 'works.open': '看活動', 'ev.close': '關閉', 'ev.prev': '上一張', 'ev.next': '下一張', 'ev.photos': '活動照片', 'ev.video': '活動影片',
      'news.title': '最新出陣', 'news.more': '看相簿', 'news.pre': '共', 'news.suf': '張照片', 'tag.other': '各式陣頭', 'corp.title': '商演',
      'band.title': '邀演洽詢',
      'line.cta': 'LINE 洽詢', 'line.add': '加 LINE 好友', 'line.title': '加 LINE，直接問', 'line.qr': '翔鼎 LINE 官方帳號 QR code', 'footer.line': 'LINE 官方帳號',
      'line.scan': '用手機掃 QR code，或在 LINE 搜尋這個 ID。', 'line.next': '<span class="nw">加入後點「邀演詢問」，</span><span class="nw">照格式填好傳回來。</span>', 'line.or': '或填寫表單', 'line.done': '流程或場地照片，可以加 LINE 傳來。', 'line.sent': '<span class="nw">想在 LINE 接著聊，</span><span class="nw">內容已經填好，按「傳送」就行。</span><span class="nw">LINE 沒有打開的話，請按：</span>', 'line.send': '開 LINE 傳送',
      'foot.tag': '<span class="nw accent">龍騰獅躍・鼓動乾坤</span><span class="nw">宮廟遶境、企業商演、</span><span class="nw">開幕慶典</span>', 'foot.cta': '邀演洽詢', 'footer.partners': '合作單位',
      'footer.site': '網站', 'footer.phone': '洽詢電話', 'footer.social': '社群',
      'footer.xiaopi': '0981-142-292（陳炫忖・小屁）', 'footer.agou': '0930-311-370（陳俊宇・阿狗）',
      'footer.copy': '© {year} 翔鼎藝研坊 龍獅戰鼓團',
      'footer.reg': '© {year} {name}（統一編號 {tax}） 龍獅戰鼓團', 'footer.regn': '© {year} {name} 龍獅戰鼓團',
      'faq.title': '常見問題', 'notice.label': '網站公告', 'notice.close': '關閉公告',
      'eb.ig': '參', 'stories.title': '<span class="nw">限時動態</span>', 'stories.label': '限時動態',
      'stories.lead': '<span class="nw">取自翔鼎 Instagram 的</span><span class="nw">貼文影片，</span><span class="nw">點開全螢幕播放，</span><span class="nw">每支都附原文連結。</span>', 'stories.follow': '追蹤 @ting_hsiang',
      'stories.src': '在 Instagram 看原文', 'stories.open': '播放 {d} 的影片', 'stories.dialog': '限時動態播放器',
      'stories.close': '關閉', 'stories.prev': '上一支', 'stories.next': '下一支', 'stories.unmute': '開啟聲音', 'stories.mute': '關閉聲音',
      'stories.pos': '第 {n} 支，共 {m} 支', 'stories.rowPrev': '往左捲動', 'stories.rowNext': '往右捲動',
      'works.title': '歷年作品', 'works.desc': '翔鼎從 2014 年至今的出陣相簿，點進去會開啟 Facebook 相簿。',
      'works.filters': '篩選', 'works.search': '搜尋', 'works.empty': '沒有符合的作品，換個條件看看。', 'works.searchHint': '標題或客戶',
      'works.type': '類型', 'works.occasion': '場合', 'works.year': '年份', 'works.all': '全部',
      'works.photos': '共 {n} 張照片', 'works.albums': '{n} 本相簿', 'works.by': '翔鼎 × {c}',
      'works.more': '載入更多', 'works.view': '看相簿', 'works.count': '共 {n} 件作品',
      'opt.dragon': '巨龍陣', 'opt.lion': '醒獅', 'opt.drum': '戰鼓', 'opt.others': '各式陣頭', 'opt.other': '其他', 'opt.temple': '宮廟', 'opt.corp': '企業',
      'hero.works': '看作品', 'hero.thumbs': '選擇演出類型', 'totop': '回頂端',
      'intro.lead': '專業演出・<wbr>活動統籌・<wbr>民俗藝術傳承。<wbr>創立於 2010 年，<wbr>致力於龍獅藝術、<wbr>戰鼓表演及<wbr>民俗藝陣的<wbr>推廣與傳承，<wbr>從活動規劃<wbr>到現場統籌<wbr>一站式服務，<wbr>全台都能出陣。',
      'eb.albums': '相簿', 'eb.lineup': '伍', 'eb.news': '貳', 'eb.booking': '壹', 'eb.brand': '翔鼎'
    },
    en: {
      'title.home': 'Ting Hsiang Lion, Dragon & Drum Troupe | Book a Performance',
      'title.works': 'Our Work | Ting Hsiang Lion, Dragon & Drum Troupe',
      'skip': 'Skip to main content',
      'brand.sub': 'Ting Hsiang<br class="brand-br">Lion · Dragon · Drums',
      'nav.home': 'Home', 'nav.works': 'Works', 'nav.collab': 'Work With Us', 'nav.contact': 'Contact',
      'nav.label': 'Main menu', 'nav.toggle': 'Toggle menu', 'nav.homeLabel': 'Ting Hsiang troupe home', 'lang.label': 'Change language',
      'nav.cta': 'Book Us', 'intro.sur': 'Ting Hsiang Art Studio',
      'hero.brand': '<span class="hero__brand-name">Ting Hsiang</span> <span class="hero__brand-sub">Lion, Dragon &amp; Drum Troupe</span>', 'hero.label': 'Featured performances', 'hero.prev': 'Previous slide', 'hero.next': 'Next slide', 'hero.pause': 'Pause slideshow', 'hero.music': 'Music', 'hero.play': 'Resume slideshow',
      'slide.lion': 'Lion Dance', 'slide.lion.n': 'Lion Dance', 'slide.lion.t': 'Auspicious lions for temple festivals and opening ceremonies',
      'slide.dragon': 'Dragon Dance', 'slide.dragon.n': 'Dragon Dance', 'slide.dragon.t': 'Dragon troupes for parades and large events',
      'hero.credit': 'Dragon footage: 2026 Monga Qingshan King Festival, edited',
      'slide.drum': 'War Drums', 'slide.drum.n': 'War Drums', 'slide.drum.t': 'A war-drum line to open the show', 'slide.end': 'Ting Hsiang', 'slide.end.t': 'Lion · Dragon · Drums',
      'slider.label': 'Performance highlights', 'cta2.title': 'Tell us about your event',
      'lineup.title': 'Our <span class="accent">lineup</span>', 'lineup.drum': 'War Drums', 'lineup.lion': 'Lion Dance', 'lineup.dragon': 'Giant Dragon',
      'h1': '<span class="accent">Lion dance, dragon dance and drums</span>: a troupe for temple parades, corporate shows and grand openings',
      'statement.title': '200+ photo albums, kept since 2014',
      'statement.cta': 'See our work',
      'mosaic.cta': 'View all work', 'mosaic.by': 'Ting Hsiang ×',
      'tag.dragon': 'Giant Dragon', 'tag.lion': 'Lion Dance', 'tag.drum': 'War Drums',
      'ind.title': 'Services',
      'ind.temple': 'Temple festivals and processions', 'ind.ground': 'Groundbreakings and housewarmings', 'ind.corp': 'Business openings and corporate events', 'ind.mall': 'Department store anniversaries and brand promotions', 'ind.wedding': 'Weddings and birthday banquets', 'ind.banquet': 'Year-end, spring and celebration banquets', 'ind.campaign': 'Election rallies and large events', 'ind.press': 'Press conferences and opening ceremonies', 'ind.folk': 'Festivals and folk-culture showcases', 'ind.funeral': 'Funeral rites and traditional troupes',
      'eb.story': '肆',
      'nav.story': 'About Us',
      'story.title': 'About Us',
      'story.tag': 'Performance, event planning and folk-art heritage',
      'story.p1': 'Ting Hsiang Art Studio (Lion, Dragon & Drum Troupe) was founded in 2010 and has worked ever since to promote and pass on lion and dragon dance, war drums and traditional folk troupes. Years of stage experience, strict team discipline and a responsible attitude have earned our performances steady praise.',
      'story.p2': 'We hold to four ideas: professionalism, enthusiasm, unity and heritage. Our service covers everything from early event planning, show design and scheduling to on-site coordination, until the event is successfully completed.',
      'story.p3': 'We tailor each lion and dragon performance to your needs, the nature of the event and the venue. We can also help write a professional performance proposal, so every event shows its own presence and style.',
      'story.h1': 'Professional service, consistent quality',
      'story.q1': 'We set strict standards for our members’ dress, discipline, performance skills and service.',
      'story.q2': 'For every show we wear matching uniforms and arrive one hour early to check the venue, prepare equipment and go over the running order.',
      'story.q3': 'From each movement and each drumbeat to the way the team works together, we aim for the best we can do, with full enthusiasm and a professional attitude.',
      'story.h2': 'Our performances',
      'act.dragon': 'Dragon dance',
      'act.giant': 'Giant dragon',
      'act.lion': 'Lion dance',
      'act.drum': 'War drums',
      'act.nezha': 'Techno Third Prince (Nezha)',
      'act.wealth': 'God of Wealth greeting',
      'act.promo': 'Tiao Jia Guan blessing dance',
      'act.folk': 'Folk dance troupe',
      'act.troupes': 'Other traditional folk troupes',
      'act.class': 'Lion, dragon and drum classes and team training',
      'story.acts': 'We keep refining our craft, blending folk tradition with modern stagecraft. Powerful drums, agile lions and dragons and tight teamwork give each event a lively, festive and grand atmosphere.',
      'story.h3': 'Events we serve',
      'story.h4': 'Team spirit and heritage',
      'story.r1': 'We believe lion and dragon dance is more than a performing skill. It is a cultural mission worth treasuring and passing on.',
      'story.r2': 'Every practice and every show is the result of the team working and growing together.',
      'story.r3': 'With dedication, responsibility, unity and respect for heritage, we will keep bringing together everyone who loves this art, so the tradition lives on and more people see the appeal of Taiwanese folk arts.',
      'story.h5': 'Bookings and partnerships',
      'story.s1': 'Companies, temples, associations and event organizers are all welcome to contact us.',
      'story.s2': 'Event planning | Lion and dragon dance | War drums | Folk troupes | Classes',
      'story.spirit': 'What we stand for',
      'story.motto': 'Presence through professionalism, brilliance through teamwork, culture through heritage.',
      'story.together': 'Brought together by the lion and the dragon, moving forward with passion.',
      'form.title1': 'Tell us about your event.', 'form.title2': "We'll line up the troupe.",
      'form.name': 'Name', 'form.contact': 'Phone or LINE ID', 'form.org': 'Organization (company or temple)', 'form.date': 'Event date', 'form.place': 'Venue', 'form.message': 'Message',
      'form.optional': ' (optional)', 'form.submit': 'Submit', 'form.problem': "There's a problem",
      'form.done': "Thank you. We have your request and will contact you soon using the contact details you left. Before quoting, we'll confirm the date, venue and lineup.",
      'steps.label': 'How booking works', 'steps.1': 'Message us on LINE or fill in the form', 'steps.2': 'We confirm date, venue, lineup', 'steps.3': 'Quote by occasion and lineup', 'steps.4': 'We perform',
      'form.consent': 'I have read and agree to the <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>', 'err.consent': 'Please agree to the Privacy Policy', 'nav.privacy': 'Privacy Policy',
      'form.hp': 'Do not fill this in', 'form.sending': 'Sending…', 'form.privacy': 'Your details are used only to contact you about this booking and quote, and are deleted 12 months after the case closes.',
      'form.fail': 'Sending failed. Please call us: ', 'form.busy': 'Too many requests. Please try again later or call us: ',
      'err.required': 'The field {label} is required', 'err.max': 'The field {label} must be at most {max} characters',
      'news.video': 'Video', 'works.video': 'Video', 'works.open': 'View event', 'ev.close': 'Close', 'ev.prev': 'Previous photo', 'ev.next': 'Next photo', 'ev.photos': 'Event photos', 'ev.video': 'Event video',
      'news.title': 'Latest Performances', 'news.more': 'View album', 'news.pre': ' ', 'news.suf': 'photos', 'tag.other': 'Folk Troupes', 'corp.title': 'Corporate Shows',
      'band.title': 'Book Us',
      'line.cta': 'Chat on LINE', 'line.add': 'Add us on LINE', 'line.title': 'Ask us on LINE', 'line.qr': 'QR code for the Ting Hsiang LINE account', 'footer.line': 'LINE Official Account',
      'line.scan': 'Scan the QR code with your phone, or search this ID in LINE.', 'line.next': 'Then tap 邀演詢問 (booking) in the menu and send back the details.', 'line.or': 'Or fill in the form', 'line.done': 'You can also send us the run of show or venue photos on LINE.', 'line.sent': "Want to keep chatting on LINE? Your details are already filled in, so just tap Send. If LINE didn't open, tap:", 'line.send': 'Open LINE to send',
      'foot.tag': '<span class="accent">Lion dance, dragon dance and drums</span> for temple parades, corporate shows and grand openings', 'foot.cta': 'Book a performance', 'footer.partners': 'Partners',
      'footer.site': 'Site', 'footer.phone': 'Call us', 'footer.social': 'Social',
      'footer.xiaopi': '0981-142-292 (陳炫忖・小屁)', 'footer.agou': '0930-311-370 (陳俊宇・阿狗)',
      'footer.copy': '© {year} Ting Hsiang Art Studio. Lion, Dragon & Drum Troupe',
      'footer.reg': '© {year} {name} (Tax ID {tax}). Lion, Dragon & Drum Troupe', 'footer.regn': '© {year} {name}. Lion, Dragon & Drum Troupe',
      'faq.title': 'FAQ', 'notice.label': 'Site notice', 'notice.close': 'Dismiss notice',
      'eb.ig': '參', 'stories.title': '<span class="nw">Stories</span>', 'stories.label': 'Stories',
      'stories.lead': 'Videos from the Ting Hsiang Instagram posts. Open one to play it full screen; each links back to the original post.', 'stories.follow': 'Follow @ting_hsiang',
      'stories.src': 'View on Instagram', 'stories.open': 'Play the video from {d}', 'stories.dialog': 'Stories player',
      'stories.close': 'Close', 'stories.prev': 'Previous video', 'stories.next': 'Next video', 'stories.unmute': 'Turn sound on', 'stories.mute': 'Turn sound off',
      'stories.pos': 'Video {n} of {m}', 'stories.rowPrev': 'Scroll left', 'stories.rowNext': 'Scroll right',
      'works.title': 'Our Work', 'works.desc': 'Performance albums from 2014 to today. Each card opens its Facebook album.',
      'works.filters': 'Filters', 'works.search': 'Search', 'works.empty': 'No matching work. Try different filters.', 'works.searchHint': 'Title or client',
      'works.type': 'Type', 'works.occasion': 'Occasion', 'works.year': 'Year', 'works.all': 'All',
      'works.photos': '{n} photos', 'works.albums': '{n} albums', 'works.by': 'Ting Hsiang × {c}',
      'works.more': 'Load more', 'works.view': 'View album', 'works.count': '{n} albums',
      'opt.dragon': 'Giant Dragon', 'opt.lion': 'Lion Dance', 'opt.drum': 'War Drums', 'opt.others': 'Folk Troupes', 'opt.other': 'Other', 'opt.temple': 'Temple', 'opt.corp': 'Corporate',
      'hero.works': 'See the work', 'hero.thumbs': 'Choose a performance', 'totop': 'Back to top',
      'intro.lead': 'Founded in 2010. We perform and pass on lion dance, dragon dance, war drums and folk troupes, and manage events across Taiwan from planning to show day.',
      'eb.albums': 'ALBUMS', 'eb.lineup': '伍', 'eb.news': '貳', 'eb.booking': '壹', 'eb.brand': '翔鼎'
    }
  };
  var lang = 'zh';
  try { if (localStorage.getItem('lang') === 'en') lang = 'en'; } catch (e) { /* ignore */ }

  function t(key, vars) {
    var s = (DICT[lang] && DICT[lang][key]) || DICT.zh[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function applyI18n(root) {
    root = root || document;
    var year = new Date().getFullYear();
    $$('[data-i18n]', root).forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n'), { year: year }); });
    $$('[data-i18n-html]', root).forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-attr]', root).forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'); if (p.length === 2) el.setAttribute(p[0], t(p[1]));
      });
    });
    var tk = document.body.getAttribute('data-title-key');
    if (tk) document.title = t(tk);
  }
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'zh';
    try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
    applyI18n(); refreshPhones();
    var cur = $('#lang-current'); if (cur) cur.textContent = lang === 'en' ? 'EN' : '繁中';
    var sel = $('#language-switcher'); if (sel) sel.value = lang;
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }
  // 團長後台的聯絡電話（content.js 傳入）：a[data-phone="i"] 的文字跟語言走；沒有就維持寫死的兩支
  var PHONES = null;
  function phoneText(p) {
    var l = document.body.getAttribute('data-page') === 'privacy' ? 'zh' : lang;   // 隱私權頁只有中文
    return l === 'en' ? p.number + ' (' + p.name + ')' : p.number + '（' + p.name + '）';
  }
  function refreshPhones() {
    if (PHONES) $$('a[data-phone]').forEach(function (a) { var p = PHONES[+a.getAttribute('data-phone')]; if (p) a.textContent = phoneText(p); });
  }
  window.TH = { t: t, getLang: function () { return lang; }, applyI18n: applyI18n, setLineId: function (id) { LINE_ID = id; },
    setPhones: function (list) { PHONES = list; refreshPhones(); }, phoneText: phoneText };

  /* ---------------- header ---------------- */
  function initHeader() {
    var burger = $('.header__hamburger-menu'), side = $('#side-nav');
    var sw = $('#lang-switch'), swBtn = $('.language-switcher__active-lang', sw), swList = $('#language-switcher-list');

    function menuOpen() { return !side.hidden; }
    function openMenu() {
      side.hidden = false; burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('overflow-hidden', 'menu-open'); document.documentElement.classList.add('overflow-hidden');
      var first = $('a', side); if (first) first.focus();
    }
    function closeMenu(returnFocus) {
      side.hidden = true; burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('overflow-hidden', 'menu-open'); document.documentElement.classList.remove('overflow-hidden');
      if (returnFocus) burger.focus();
    }
    burger.addEventListener('click', function () { menuOpen() ? closeMenu(true) : openMenu(); });
    $$('a', side).forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024 && menuOpen()) closeMenu(false); });

    // header 疊在 hero 上（absolute）；捲過 200px 加 class 換半透明底
    var hd = $('.header');
    function onScroll() { hd.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset) > 200); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    function closeLang(returnFocus) {
      swList.hidden = true; sw.classList.remove('language-switcher--open'); swBtn.setAttribute('aria-expanded', 'false');
      if (returnFocus) swBtn.focus();
    }
    swBtn.addEventListener('click', function () {
      var open = swList.hidden;
      swList.hidden = !open; sw.classList.toggle('language-switcher--open', open); swBtn.setAttribute('aria-expanded', String(open));
    });
    $$('.language-switcher__lang', swList).forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); closeLang(true); });
    });
    $('#language-switcher').addEventListener('change', function (e) { setLang(e.target.value); });
    document.addEventListener('click', function (e) { if (!swList.hidden && !sw.contains(e.target)) closeLang(false); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (menuOpen()) { closeMenu(true); }
        else if (!swList.hidden) { closeLang(true); }
        return;
      }
      if (e.key === 'Tab' && menuOpen()) {
        var f = [burger].concat($$('a, select', side)).filter(function (el) { return el && el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $$('.header__logo').forEach(function (a) { a.addEventListener('click', function () { if (menuOpen()) closeMenu(false); }); });
  }

  /* ---------------- carousel（橫向滑動：data-speed 為滑動 ms，data-delay＋data-speed 為自動換張週期，單張可用自己的 data-delay 覆寫；data-hover-pause 滑鼠停上暫停） ---------------- */
  function initCarousel(root) {
    var slides = $$('.carousel__slide', root), n = slides.length; if (!n) return;
    var DELAY = +root.getAttribute('data-delay') || 4000, FADE = +root.getAttribute('data-speed') || 1000;
    var hasVideo = root.hasAttribute('data-video');
    var mobile = window.matchMedia('(max-width: 599px)');
    var cur = -1, timer = 0, paused = false, visible = true, /* Sir 12-12：進站一律自動播（含 iPhone「減少動態效果」），要停按暫停鈕 */ hover = false, leaveTimer = 0;
    var pauseBtn = $('.carousel__pause', root), thumbs = $$('[data-slide]', root);
    // 首頁主視覺：等 content/site.json 讀完（最多 1.5 秒）再載影片，團長換片時才不會先下載原本的大檔；poster 照常先顯示
    var hold = root.id === 'hero-carousel' && !!(window.THC && window.THC.ready);

    function setSources(slide) {
      var v = $('video', slide), m = mobile.matches, base = slide.getAttribute('data-video');
      if (!v || v.getAttribute('data-mode') === (m ? 'm' : 'd')) return;
      v.setAttribute('data-mode', m ? 'm' : 'd');
      v.poster = slide.getAttribute(m ? 'data-poster-m' : 'data-poster');
      while (v.firstChild) v.removeChild(v.firstChild);
      var sfx = m ? '-m' : '';
      [['.av1.mp4', 'video/mp4; codecs="av01.0.08M.08"'], ['.mp4', 'video/mp4']].filter(function (it) { return !(slide.hasAttribute('data-noav1') && it[0] === '.av1.mp4'); }).forEach(function (it) {
        var s = document.createElement('source'); s.src = base + sfx + it[0]; s.type = it[1]; v.appendChild(s);
      });
      v.load();
    }
    function sync() {
      if (!hasVideo || hold) return;
      slides.forEach(function (sl, i) {
        var v = $('video', sl); if (!v) return;
        if (i === cur && !paused && visible && !document.hidden) {
          setSources(sl);
          var p = v.play(); if (p && p.catch) p.catch(function () { /* 自動播放被擋時顯示 poster */ });
        } else if (i === cur) { v.pause(); }
        else { setTimeout(function () { if (slides.indexOf(sl) !== cur) v.pause(); }, FADE); }
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused && !hover && visible && !document.hidden) timer = setTimeout(function () { show(cur + 1, 1); }, (+(slides[cur] && slides[cur].getAttribute('data-delay')) || DELAY) + FADE);
    }
    function show(i, dir) {
      i = (i % n + n) % n;
      var prev = cur; cur = i; dir = dir || 1;
      var slide = prev > -1 && prev !== i && !reduceMotion.matches;
      clearTimeout(leaveTimer);
      slides.forEach(function (sl, k) {
        sl.classList.toggle('is-active', k === i); sl.setAttribute('aria-hidden', k === i ? 'false' : 'true');
        sl.classList.toggle('is-leaving', slide && k === prev);
        sl.setAttribute('aria-label', (k + 1) + ' / ' + n);
        if (!(slide && (k === i || k === prev))) { sl.style.transition = ''; sl.style.transform = ''; }
      });
      if (slide) {
        var a = slides[i], b = slides[prev], tr = 'transform ' + FADE + 'ms ease';
        a.style.transition = 'none'; a.style.transform = 'translateX(' + (dir * 100) + '%)';
        void a.offsetWidth;
        a.style.transition = tr; a.style.transform = 'translateX(0)';
        b.style.transition = tr; b.style.transform = 'translateX(' + (-dir * 100) + '%)';
        leaveTimer = setTimeout(function () { b.classList.remove('is-leaving'); b.style.transition = ''; b.style.transform = ''; }, FADE);
      }
      thumbs.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      root.setAttribute('data-index', i);
      sync(); schedule();
    }
    function setPaused(p) {
      paused = p; root.classList.toggle('is-paused', p); root.setAttribute('data-paused', p ? '1' : '0');
      if (pauseBtn) { pauseBtn.setAttribute('aria-pressed', String(p)); pauseBtn.setAttribute('aria-label', t(p ? 'hero.play' : 'hero.pause')); }
      sync(); schedule();
    }
    $('.carousel__prev', root).addEventListener('click', function () { show(cur - 1, -1); });
    $('.carousel__next', root).addEventListener('click', function () { show(cur + 1, 1); });
    if (pauseBtn) pauseBtn.addEventListener('click', function () { setPaused(!paused); });
    thumbs.forEach(function (b) {
      b.addEventListener('click', function () { var k = +b.getAttribute('data-slide'); if (k !== cur) show(k, k > cur ? 1 : -1); });
    });
    if (root.hasAttribute('data-hover-pause')) {
      root.addEventListener('mouseenter', function () { hover = true; schedule(); });
      root.addEventListener('mouseleave', function () { hover = false; schedule(); });
    }
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, -1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, 1); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); schedule(); }, { threshold: 0.1 }).observe(root);
    }
    document.addEventListener('visibilitychange', function () { sync(); schedule(); });
    if (mobile.addEventListener) mobile.addEventListener('change', function () { slides.forEach(function (sl) { var v = $('video', sl); if (v) v.removeAttribute('data-mode'); }); sync(); });
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', function () { if (reduceMotion.matches) setPaused(true); });
    document.addEventListener('langchange', function () { if (pauseBtn) pauseBtn.setAttribute('aria-label', t(paused ? 'hero.play' : 'hero.pause')); });
    if (hold) {
      var release = function () { if (!hold) return; hold = false; sync(); };
      window.THC.ready.then(release, release); setTimeout(release, 1500);
      document.addEventListener('herochange', sync);   // 逾時後才讀到換片設定：重新挑來源
    }
    setPaused(paused); show(0);
  }

  /* ---------------- inquiry form ---------------- */
  function initForm() {
    var form = $('#inquiry'); if (!form) return;
    var date = $('#EventDate'); /* 日期欄空值時加 is-empty，讓「年/月/日」顯示成提示字灰 */
    function markDate() { date.classList.toggle('is-empty', !date.value); }
    if (date) { markDate(); date.addEventListener('input', markDate); date.addEventListener('change', markDate); }
    var summary = $('#error-summary'), list = $('.errorList', summary);
    var rules = [
      { id: 'Name', label: 'form.name', req: true, max: 50 },
      { id: 'Contact', label: 'form.contact', req: true, max: 100 },
      { id: 'Message', label: 'form.message', req: true, max: 1000 }
    ];
    function clearError(id) {
      var input = document.getElementById(id), err = document.getElementById(id + '-error');
      input.removeAttribute('aria-invalid'); err.hidden = true; err.textContent = '';
    }
    function validate() {
      var errors = [];
      list.innerHTML = '';
      $$('.form__field input, .form__field textarea', form).forEach(function (el) { clearError(el.id); });
      rules.forEach(function (r) {
        var input = document.getElementById(r.id), v = input.value.trim(), label = t(r.label), msg = '';
        if (r.req && !v) msg = t('err.required', { label: label });
        else if (v.length > r.max) msg = t('err.max', { label: label, max: r.max });
        if (msg) errors.push({ id: r.id, msg: msg });
      });
      var consent = document.getElementById('Consent');
      if (consent && !consent.checked) errors.push({ id: 'Consent', msg: t('err.consent') });
      errors.forEach(function (e) {
        var input = document.getElementById(e.id), err = document.getElementById(e.id + '-error');
        input.setAttribute('aria-invalid', 'true'); err.textContent = e.msg; err.hidden = false;
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + e.id; a.textContent = e.msg;
        a.addEventListener('click', function (ev) { ev.preventDefault(); input.focus(); });
        li.appendChild(a); list.appendChild(li);
      });
      summary.hidden = errors.length === 0;
      return errors;
    }
    var submitBtn = $('.form__submit', form), submitLabel = $('[data-i18n]', submitBtn);
    var sending = false, failBox = null;
    function setSending(on) {
      sending = on; submitBtn.disabled = on;
      submitLabel.setAttribute('data-i18n', on ? 'form.sending' : 'form.submit');
      submitLabel.textContent = t(on ? 'form.sending' : 'form.submit');
    }
    // 送出失敗：表單上方顯示錯誤＋兩支洽詢電話（tel: 連結）
    function showFail(key) {
      if (failBox) failBox.remove();
      failBox = document.createElement('div');
      failBox.className = 'errorSummary'; failBox.id = 'submit-error';
      failBox.setAttribute('role', 'alert'); failBox.tabIndex = -1;
      var msg = document.createElement('p'); msg.className = 'errorSummary__heading'; msg.setAttribute('data-i18n', key);
      var phones = document.createElement('ul'); phones.className = 'errorList';
      if (PHONES) {
        PHONES.forEach(function (p, i) {
          var li = document.createElement('li'), a = document.createElement('a');
          a.href = 'tel:' + p.number.replace(/[^\d+]/g, ''); a.setAttribute('data-phone', i); a.textContent = phoneText(p); li.appendChild(a); phones.appendChild(li);
        });
      } else [['0981142292', 'footer.xiaopi'], ['0930311370', 'footer.agou']].forEach(function (ph) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = 'tel:' + ph[0]; a.setAttribute('data-i18n', ph[1]); li.appendChild(a); phones.appendChild(li);
      });
      failBox.appendChild(msg); if (phones.firstChild) failBox.appendChild(phones);
      form.insertBefore(failBox, form.firstChild);
      applyI18n(failBox);
      failBox.focus();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      if (failBox) { failBox.remove(); failBox = null; }
      var errors = validate();
      if (errors.length) { document.getElementById(errors[0].id).focus(); return; }
      var v = function (id) { return document.getElementById(id).value.trim(); };
      var hp = document.getElementById('Website');
      var data = { name: v('Name'), contact: v('Contact'), organization: v('Organization'), eventDate: v('EventDate'), place: v('Place'), message: v('Message'), website: hp ? hp.value : '' };
      setSending(true);
      fetch(API + '/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (res) {
          if (res.status !== 201) { showFail(res.status === 429 ? 'form.busy' : 'form.fail'); return; }
          if (LINE_ID && window.matchMedia('(hover: none) and (pointer: coarse)').matches) {   // 電腦開 oaMessage 只會到 LINE 首頁，所以只在手機帶入
            var lines = ['【翔鼎詢價】', '姓名：' + v('Name'), '電話或 LINE ID：' + v('Contact')];
            if (v('Organization')) lines.push('單位名稱：' + v('Organization'));
            if (v('EventDate')) lines.push('活動日期：' + v('EventDate'));
            if (v('Place')) lines.push('活動地點：' + v('Place'));
            var msg = Array.from(v('Message'));   // 整條網址超過約 8,000 字元 LINE 會打不開（414），長的只帶前 500 字
            lines.push('需求說明：' + (msg.length > 500 ? msg.slice(0, 500).join('') + '…（完整內容已由表單送出）' : v('Message')));
            var url = 'https://line.me/R/oaMessage/' + encodeURIComponent(LINE_ID) + '/?' + encodeURIComponent(lines.join('\n'));
            // 瀏覽器擋掉自動開啟時，客人按這顆。不能用 <a href>：GA 會把外連網址整條記下來，裡面有姓名電話
            var note = $('.confirmationMessage__line'), send = document.createElement('button');
            send.type = 'button'; send.className = 'confirmationMessage__send'; send.setAttribute('data-i18n', 'line.send');
            send.addEventListener('click', function () { window.open(url, '_blank'); });
            note.replaceChild(send, $('a', note));
            $('span', note).removeAttribute('data-i18n'); $('span', note).setAttribute('data-i18n-html', 'line.sent');
            applyI18n(note);
            window.open(url, '_blank');
          }
          form.hidden = true;
          var c = $('#confirmation'); c.hidden = false;
          $('.confirmationMessage__heading', c).focus();
        }, function () { showFail('form.fail'); })
        .then(function () { setSending(false); });
    });
    $$('.form__field input, .form__field textarea', form).forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true') { clearError(el.id); if (!$$('[aria-invalid="true"]', form).length) summary.hidden = true; }
      });
    });
  }

  /* ---------------- LINE 入口：手機直接開 LINE；電腦留在 #contact 掃 QR code ---------------- */
  function initLine() {
    var add = $('a[data-social="line"]'), fab = $('.line-fab'); if (!add) return;
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) $$('a[data-line-cta]').forEach(function (a) {
      a.href = add.href; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-social', 'line');   // content.js 換 LINE 網址時一起換
    });
    if (!fab || !('IntersectionObserver' in window)) return;
    var seen = [];   // 畫面上已經有 LINE 按鈕或 QR code 時，浮動鈕收起來
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen = seen.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) seen.push(e.target); });
      fab.classList.toggle('is-off', seen.length > 0);
    }, { rootMargin: '0px 0px -230px 0px' });
    ['.hero__thumbs', '#line', '#form-wrap', '.footer'].forEach(function (q) { var n = $(q); if (n) io.observe(n); });
  }

  /* ---------------- 後台入口：footer logo 1.5 秒內連點三下 ---------------- */
  function initAdminEntry() {
    var logo = $('.footer__logo'); if (!logo) return;
    var taps = [];
    logo.style.touchAction = 'manipulation'; // iOS 連點不觸發雙擊縮放
    logo.addEventListener('click', function () {
      var now = Date.now();
      taps = taps.filter(function (x) { return now - x < 1500; });
      taps.push(now);
      if (taps.length >= 3) { taps = []; location.href = API + '/admin'; }
    });
  }

  /* ---------------- motion（捲動進場；不支援或要求減少動態時完全不啟用） ---------------- */
  function initMotion() {
    if (!('IntersectionObserver' in window) || reduceMotion.matches || !$('.statement')) return;
    document.documentElement.classList.add('motion');
    var map = [];
    function add(el, items) { if (el) map.push({ el: el, items: items }); }
    $$('.section-head, .news__head').forEach(function (el) { add(el, [el]); });
    ['.tiles__row', '.news__list', '.statement__tiles'].forEach(function (sel) {
      $$(sel).forEach(function (g) { add(g, Array.prototype.slice.call(g.children)); });
    });
    map.forEach(function (m) { m.items.forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--i', Math.min(i, 5)); }); });
    add($('.intro'), []); add($('.statement'), []);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        map.forEach(function (m) { if (m.el === e.target) { m.el.classList.add('is-in'); m.items.forEach(function (el) { el.classList.add('is-in'); }); } });
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    map.forEach(function (m) { io.observe(m.el); });
  }

  /* ---------------- hero 背景音樂（瀏覽器不准有聲自動播放，預設不播，按「音樂」鍵才播；切到別的分頁就暫停） ---------------- */
  function initHeroSound() {
    var btn = $('.carousel__sound'), audio = $('.hero__audio'); if (!btn || !audio) return;
    var on = false;
    function apply() {
      btn.setAttribute('aria-pressed', String(on));
      if (on && !document.hidden) { var p = audio.play(); if (p && p.catch) p.catch(function () { on = false; btn.setAttribute('aria-pressed', 'false'); }); }
      else audio.pause();
    }
    btn.addEventListener('click', function () { on = !on; apply(); });
    document.addEventListener('visibilitychange', apply);
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if (document.body.getAttribute('data-page') === 'privacy') return;   // 隱私權頁只借 TH（電話格式），不啟動版面腳本、不改語言
    setLang(lang);
    initHeader(); $$('.carousel').forEach(initCarousel); initHeroSound(); initForm(); initLine(); initAdminEntry(); initMotion();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
