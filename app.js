/* ============================================================
   SooCare (수케어 / スケア / 舒康)
   Busan Dental · Beauty · Stay — 소개 홈페이지 + 6단계 예약 PWA
   Vanilla JS — no external dependencies
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- Constants ---------------- */
  var KRW_PER_100JPY = 950;            // 参考レート: 100円 ≒ 950원
  var EXTRA_ADULT_FEE = 15000;         // 基準人数超過 1名1泊
  var BREAKFAST_ADULT = 16500;
  // 儿童费用（住宿・早餐）统一为「酒店咨询」— 不在本页计算，取消费用数字
  var MAX_ROOMS = 5;

  var LS = {
    bookings: 'sc_bookings_v1',
    settings: 'sc_settings_v1',
    lang: 'sc_lang_v1',
    draft: 'sc_draft_v1'
  };

  var HOTEL = {
    tel: '055-384-0093',
    telHref: '+82553840093',
    email: 'ysbenikeahotel@naver.com',
    address: {
      ja: '慶尚南道 梁山市 東面 金梧10ギル 51',
      ko: '경상남도 양산시 동면 금오10길 51'
    },
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=BENIKEA+Yangsan+Hotel'
  };

  /* ---------------- Contact channels ----------------
     값의 단일 출처는 config.js 의 contact 입니다(없으면 아래 기본값).
     빈 값은 화면에 버튼을 만들지 않습니다 — 채널이 준비되면 config.js 값만 채우면 됩니다. */
  var CONTACT_DEFAULT = {
    kakaoChannel: 'https://pf.kakao.com/_DcrxmX',
    kakaoChat: 'https://pf.kakao.com/_DcrxmX/chat',
    instagram: 'https://www.instagram.com/soocare.korea/',
    line: '',
    whatsapp: '',
    wechat: '',
    email: ''
  };
  var CONTACT = (function () {
    var cfg = (window.SOO_CONFIG && window.SOO_CONFIG.contact) || {};
    var out = {};
    Object.keys(CONTACT_DEFAULT).forEach(function (k) {
      var v = Object.prototype.hasOwnProperty.call(cfg, k) ? cfg[k] : CONTACT_DEFAULT[k];
      out[k] = (typeof v === 'string') ? v.replace(/^\s+|\s+$/g, '') : '';
    });
    return out;
  })();

  /* 카카오톡은 채널 홈을 엽니다 — 1:1 채팅 바로가기(/chat)는 PC 웹에서
     카카오 계정 로그인 화면으로 넘어가 카카오톡이 없는 해외 고객에게 막힙니다.
     채널 홈에는 「채팅방」 버튼이 있어 모바일에서도 한 번 더 누르면 1:1 채팅이 열립니다. */
  function kakaoUrl() { return CONTACT.kakaoChannel || CONTACT.kakaoChat; }
  function contactRow(kind, href, icon, title, sub) {
    if (!href) return '';
    return '<a class="contact-link ' + kind + '" href="' + esc(href) + '" target="_blank" rel="noopener">' +
      '<span class="ico">' + icon + '</span>' +
      '<span>' + esc(title) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
      '<span class="arrow">' + ICON.arrow + '</span></a>';
  }
  function kakaoRow(sub) { return contactRow('is-kakao', kakaoUrl(), ICON.kakao, t('contactKakao'), sub || t('contactKakaoSub')); }
  function instaRow(sub) { return contactRow('is-insta', CONTACT.instagram, ICON.insta, t('contactInsta'), sub || t('contactInstaSub')); }

  /* ---------------- Icons ---------------- */
  var ICON = {
    tooth: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.6c-1.6-1.6-4-1.9-5.5-.6-1.6 1.4-1.7 3.6-1.2 6 .3 1.5.6 3.2.9 4.8.3 1.8.6 3.7 1.6 3.9 1.2.2 1.5-1.5 1.8-3.2.2-1.4.5-2.6 1.4-2.6s1.2 1.2 1.4 2.6c.3 1.7.6 3.4 1.8 3.2 1-.2 1.3-2.1 1.6-3.9.3-1.6.6-3.3.9-4.8.5-2.4.4-4.6-1.2-6C16 3.7 13.6 4 12 5.6z"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
    combo: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="5.2"/><circle cx="15.5" cy="15.5" r="5.2"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4c0 8.3-4.4 13-11.5 13H5.5C5.5 9.7 10.7 4 20 4z"/><path d="M4 21c1.6-5 4.6-8.2 9-10"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.4"/></svg>',
    route: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18h5.1a3.5 3.5 0 0 0 0-7H10a3.5 3.5 0 0 1 0-7h5.6"/></svg>',
    plane: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13.5l18-8.5-5.5 16-4.5-6z"/><path d="M11 15l3.5-6"/></svg>',
    train: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="14" height="13" rx="3"/><path d="M5 10.5h14M9 20l-1.5 2M15 20l1.5 2M9 13.8h.01M15 13.8h.01"/></svg>',
    bus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 20v-3M16 20v-3M8 8h.01M16 8h.01"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s6.5-5.6 6.5-10.6a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.4a11 11 0 0 0 5.1 5.1l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
    kakao: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 3.6c-4.86 0-8.8 3.05-8.8 6.81 0 2.42 1.66 4.55 4.16 5.77-.16 1.24-.68 2.43-1.45 3.42-.14.18.02.43.24.38 1.72-.3 3.2-1.05 4.29-1.91.5.08 1.02.12 1.56.12 4.86 0 8.8-3.05 8.8-6.81S16.86 3.6 12 3.6z"/></svg>',
    insta: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><path d="M16.9 7.1h.01"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h16v11H9.5L4 19.5z"/><path d="M8 10h8M8 13h5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    empty: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>'
  };

  /* ---------------- Data: rooms ---------------- */
  var ROOMS = [
    { id: 'business-twin', cat: 'standard', rate: 109000, size: 29.7, base: 2, max: 3,
      tc: ['#f8ecdf', '#e7d2bb'],
      ja: { name: 'ビジネスツイン', bed: 'シングルベッド2台', note: '' },
      ko: { name: '비즈니스 트윈', bed: '싱글 베드 2개', note: '' },
      zh: { name: '商务双床房', bed: '两张单人床', note: '' },
      en: { name: 'Business Twin', bed: 'Two single beds', note: '' } },
    { id: 'standard-twin', cat: 'standard', rate: 119000, size: 29.7, base: 2, max: 4,
      tc: ['#fbe7da', '#f2cdb8'],
      ja: { name: 'スタンダードツイン', bed: 'ダブルベッド2台', note: '' },
      ko: { name: '스탠다드 트윈', bed: '더블 베드 2개', note: '' },
      zh: { name: '标准双床房', bed: '两张双人床', note: '' },
      en: { name: 'Standard Twin', bed: 'Two double beds', note: '' } },
    { id: 'deluxe-double', cat: 'deluxe', rate: 109000, size: 29.7, base: 2, max: 3,
      tc: ['#fde9de', '#f5c9b4'],
      ja: { name: 'デラックスダブル', bed: 'キングベッド1台', note: '' },
      ko: { name: '디럭스 더블', bed: '킹 베드 1개', note: '' },
      zh: { name: '豪华大床房', bed: '一张特大床', note: '' },
      en: { name: 'Deluxe Double', bed: 'One king bed', note: '' } },
    { id: 'deluxe-twin', cat: 'deluxe', rate: 129000, size: 29.7, base: 2, max: 3,
      tc: ['#fde9de', '#f5c9b4'],
      ja: { name: 'デラックストゥイン', bed: 'シングル1台＋キング1台', note: '' },
      ko: { name: '디럭스 트윈', bed: '싱글 1개 + 킹 1개', note: '' },
      zh: { name: '豪华双床房', bed: '一张单人床＋一张特大床', note: '' },
      en: { name: 'Deluxe Twin', bed: 'One single + one king bed', note: '' } },
    { id: 'deluxe-ondol', cat: 'deluxe', rate: 129000, size: 29.7, base: 2, max: 3,
      tc: ['#f8ecdd', '#ecd6bc'],
      ja: { name: 'デラックス温突（オンドル）', bed: '布団1組', note: '' },
      ko: { name: '디럭스 온돌', bed: '이불 1채', note: '' },
      zh: { name: '豪华地暖房（温突）', bed: '被褥一套', note: '' },
      en: { name: 'Deluxe Ondol', bed: 'One futon set', note: '' } },
    { id: 'deluxe-triple', cat: 'deluxe', rate: 129000, size: 29.7, base: 3, max: 4,
      tc: ['#fde9de', '#f5c9b4'],
      ja: { name: 'デラックストリプル', bed: 'シングル3台', note: '' },
      ko: { name: '디럭스 트리플', bed: '싱글 3개', note: '' },
      zh: { name: '豪华三人房', bed: '三张单人床', note: '' },
      en: { name: 'Deluxe Triple', bed: 'Three single beds', note: '' } },
    { id: 'premier-twin', cat: 'deluxe', rate: 139000, size: 29.7, base: 2, max: 4,
      tc: ['#fde9de', '#f5c9b4'],
      ja: { name: 'プレミアツイン', bed: 'キング2台', note: '' },
      ko: { name: '프리미어 트윈', bed: '킹 2개', note: '' },
      zh: { name: '高级双床房', bed: '两张特大床', note: '' },
      en: { name: 'Premier Twin', bed: 'Two king beds', note: '' } },
    { id: 'suite-double', cat: 'suite', rate: 210000, size: 60, base: 2, max: 4,
      tc: ['#fbe8d2', '#ecd0ac'],
      ja: { name: 'スイートダブル', bed: 'キング1台＋3人掛けソファ2', note: '' },
      ko: { name: '스위트 더블', bed: '킹 1개 + 3인 소파 2개', note: '' },
      zh: { name: '套房大床房', bed: '一张特大床＋双人沙发2个', note: '' },
      en: { name: 'Suite Double', bed: 'One king + two 3-seat sofas', note: '' } },
    { id: 'suite-family', cat: 'suite', rate: 260000, size: 60, base: 4, max: 6,
      tc: ['#fbe8d2', '#ecd0ac'],
      ja: { name: 'スイートファミリー', bed: 'キング2台', note: '' },
      ko: { name: '스위트 패밀리', bed: '킹 2개', note: '' },
      zh: { name: '家庭套房', bed: '两张特大床', note: '' },
      en: { name: 'Suite Family', bed: 'Two king beds', note: '' } }
  ];

  /* ---------------- Data: care packages ---------------- */
  var CARE = [
    { id: 'dental', icon: 'tooth',
      ja: {
        title: '歯科 審美・インプラントケア',
        area: '釜山 東萊・南浦 提携歯科',
        desc: 'カウンセリングと治療計画のご相談。審美治療・インプラント・ホワイトニングなど、ご希望に合わせて提携歯科をご案内します。',
        tags: ['日本語カウンセリング', 'ホテル⇔クリニック送迎']
      },
      ko: {
        title: '치과 심미·임플란트 케어',
        area: '부산 동래·남포 제휴 치과',
        desc: '상담부터 치료 계획까지 함께 봅니다. 심미 치료·임플란트·미백 등 원하시는 분야에 맞춰 제휴 치과를 소개해 드립니다.',
        tags: ['한국어 상담', '호텔⇔클리닉 픽업']
      },
      zh: {
        title: '牙科 美学·种植护理',
        area: '釜山 东莱·南浦 合作牙科',
        desc: '咨询与治疗计划洽谈。美学修复、种植、美白等，按您的需求推荐合作牙科。',
        tags: ['中文咨询', '酒店⇔诊所接送']
      },
      en: {
        title: 'Dental aesthetics & implants',
        area: 'Partner dental clinics, Dongnae · Nampo',
        desc: 'Consultation and treatment planning. Aesthetic dentistry, implants and whitening — we introduce a partner clinic that matches your needs.',
        tags: ['English support', 'Hotel ↔ clinic transfer']
      } },
    { id: 'beauty', icon: 'sparkle',
      ja: {
        title: '顔面美容・皮膚ケア',
        area: '釜山 東萊・南浦 提携クリニック',
        desc: 'レーザー・フィラーなどの美容皮膚相談。ダウンタイムを考えたスケジュールで、ホテル滞在と組み合わせてご案内します。',
        tags: ['日本語カウンセリング', 'ホテル⇔クリニック送迎']
      },
      ko: {
        title: '안면 미용·피부 케어',
        area: '부산 동래·남포 제휴 클리닉',
        desc: '레이저·필러 등 미용 피부 상담. 회복 기간(다운타임)을 고려한 일정으로 호텔 숙박과 함께 안내해 드립니다.',
        tags: ['한국어 상담', '호텔⇔클리닉 픽업']
      },
      zh: {
        title: '面部美容·皮肤护理',
        area: '釜山 东莱·南浦 合作诊所',
        desc: '激光、填充等美容皮肤咨询。结合恢复期安排行程，与酒店住宿一并提供。',
        tags: ['中文咨询', '酒店⇔诊所接送']
      },
      en: {
        title: 'Facial aesthetics & skin care',
        area: 'Partner clinics, Dongnae · Nampo',
        desc: 'Laser and filler consultations. We plan around downtime and combine it with your hotel stay.',
        tags: ['English support', 'Hotel ↔ clinic transfer']
      } },
    { id: 'combined', icon: 'combo',
      ja: {
        title: '総合ケア（歯科＋皮膚）',
        area: '釜山 東萊・南浦 提携クリニック',
        desc: '1回のご滞在で歯科と皮膚のケアをまとめて受けられるスケジュールをご提案。診療時間と移動を考えて組み立てます。',
        tags: ['日本語カウンセリング', '送迎手配']
      },
      ko: {
        title: '종합 케어 (치과 + 피부)',
        area: '부산 동래·남포 제휴 클리닉',
        desc: '한 번의 숙박으로 치과와 피부 케어를 함께 받는 일정을 제안합니다. 진료 시간과 이동 시간을 고려해 동선을 짭니다.',
        tags: ['한국어 상담', '픽업 지원']
      },
      zh: {
        title: '综合护理（牙科＋皮肤）',
        area: '釜山 东莱·南浦 合作诊所',
        desc: '建议在一次住宿中同时安排牙科与皮肤护理的行程。将结合诊疗时间与移动路线规划。',
        tags: ['中文咨询', '接送安排']
      },
      en: {
        title: 'Combined care (dental + skin)',
        area: 'Partner clinics, Dongnae · Nampo',
        desc: 'A combined dental and skin care schedule in one stay, planned around treatment times and travel.',
        tags: ['English support', 'Transfers available']
      } },
    { id: 'advice', icon: 'info',
      ja: {
        title: 'カウンセリング後に決定',
        area: 'ご予算・ご希望に合わせてご提案',
        desc: 'どの施術が合うかまだ決められない方は、まずカウンセリングから。ご予算とご希望を伺って、ぴったりのクリニックと日程をご提案します。',
        tags: ['日本語カウンセリング', 'ホテル⇔クリニック送迎']
      },
      ko: {
        title: '상담 후 결정',
        area: '예산과 성향에 맞춘 맞춤 안내',
        desc: '어떤 시술이 맞을지 아직 정하지 못하셨다면 상담부터. 예산과 성향을 살펴 맞는 병원과 일정을 제안해 드립니다.',
        tags: ['한국어 상담', '호텔⇔클리닉 픽업']
      },
      zh: {
        title: '咨询后再决定',
        area: '根据预算与需求定制推荐',
        desc: '还不确定哪种治疗适合自己？先从咨询开始。我们会根据您的预算与需求，为您推荐合适的医院与行程。',
        tags: ['中文咨询', '酒店⇔诊所接送']
      },
      en: {
        title: 'Decide after consultation',
        area: 'Tailored to your budget & needs',
        desc: 'Not sure which treatment fits you yet? Start with a consultation. We will match a clinic and schedule to your budget and needs.',
        tags: ['English support', 'Hotel ↔ clinic transfer']
      } },
    { id: 'stay', icon: 'leaf',
      ja: {
        title: 'ホテル滞在・ヒーリングのみ',
        area: 'ベニキア・ヤンサン・ホテル',
        desc: '治療を伴わない滞在プラン。静かな客室とヒーリングステイの落ち着いた環境で、ゆっくりお過ごしいただけます。',
        tags: ['滞在のみ', '空港送迎は手配可']
      },
      ko: {
        title: '호텔 숙박·힐링만',
        area: '베니키아 양산 호텔',
        desc: '치료 없이 숙박만 하는 플랜. 조용한 객실에서 편히 쉬실 수 있습니다.',
        tags: ['숙박만', '공항 픽업 가능']
      },
      zh: {
        title: '仅酒店住宿·疗愈',
        area: '贝尼基亚梁山酒店',
        desc: '不含治疗的住宿方案。安静客房与疗愈住宿的闲适环境，让您充分休息。',
        tags: ['仅住宿', '可安排机场接送']
      },
      en: {
        title: 'Hotel stay & healing only',
        area: 'BENIKEA Yangsan Hotel',
        desc: 'A stay without treatment. Quiet rooms and a calm healing stay to rest properly.',
        tags: ['Stay only', 'Airport transfer available']
      } }
  ];

  /* ---------------- Translations ---------------- */
  var TX = {
    ja: {
      appTitle: 'SooCare スケア',
      tabHome: 'ホーム', tabBook: '予約', tabMy: '予約確認', tabInfo: 'ホテル情報',

      /* --- 紹介ホームページ --- */
      homeHeroEyebrow: 'KOREA · DENTAL / BEAUTY / STAY',
      homeHeroTitle: '治療も、美容も、癒しも。\n韓国で、ひとつの滞在で。',
      homeHeroLead: '金海空港から約29分。静かなヒーリングステイを拠点に、釜山の提携歯科・皮膚科とご宿泊をまとめてご予約。',
      homeCtaMain: '予約をはじめる',
      homeCtaSub: '3つのケアを見る',
      homeCtaNote: '6ステップ・約1分',
      homeTrust1: '空港29分', homeTrust2: 'オーダーメイド提案', homeTrust3: '日本語で相談可能', homeTrust4: 'ホテル⇔クリニック送迎',
      badgeAirport: '空港',
      homeCareEyebrow: 'THREE CARES',
      homeCareTitle: '3つのケア、ひとつのスケジュール',
      homeCareLead: '必要な分だけ選んで、ひとつの滞在に。',
      homeCareDental: '歯科 審美・インプラント',
      homeCareDentalDesc: 'カウンセリングから治療計画まで、日本語で。',
      homeCareBeauty: '顔面美容・皮膚ケア',
      homeCareBeautyDesc: 'レーザー・フィラー相談、ダウンタイムも考えて。',
      homeCareStay: 'ヒーリングステイ',
      homeCareStayDesc: '治療なしでも。静かな客室でゆっくり。',
      homeCareBtn: 'このケアで予約',
      homeCareNote: '診療内容・料金は提携クリニックと確定します。',
      homeRouteEyebrow: 'ROUTE',
      homeRouteTitle: '移動は短く、回復はゆっくり',
      homeRouteLead: '空港からホテルまで約29分。ホテルとクリニックの間は専用送迎で移動します。',
      homeRouteNote: '所要時間は交通状況により前後します。',
      homeRoomsEyebrow: 'STAY',
      homeRoomsTitle: '9タイプ・全82室',
      homeRoomsLead: 'スタンダードからファミリースイートまで。施術後もゆっくり休める静かな客室です。',
      homeRoomsBtn: '客室を見る',
      homeBandTitle: 'いま、SooCareで予約する',
      homeBandLead: 'ご相談は日本語で。予約は6ステップで完了します。',
      homeFootTag: 'SooCare — Korea Dental, Beauty & Stay',
      homeFootNote: '提携先・料金は確定後にご案内します。',
      homeFootInfo: 'ホテル情報', homeFootAdmin: 'スタッフ用',
      scrollHint: '下へスクロールして3つのケアを',

      heroTitle: '治療も、美容も、癒しも。\nひとつの滞在で。',
      heroLead: '金海国際空港から車で約29分。静かなヒーリングステイを拠点に、釜山の提携歯科・皮膚科でのカウンセリングとご滞在を、まとめてご予約いただけます。',
      chipAirport: '空港29分', chipDongnae: '東萊35分', chipNampo: '南浦42分', chipRooms: '全82室',

      clinicName: 'ウリミ歯科',
      clinicWhere: '釜山 東莱区 忠烈大路248 仁村ビル3階 · 空港→医院31分 · 医院→ホテル35分',
      clinicHours: '診療時間 · 予約確定後にご案内',

      st1: '日程', st2: 'ケア', st3: '客室', st4: 'オプション', st5: 'お客様情報', st6: '確認',

      s1Title: 'ご宿泊日と人数',
      checkin: 'チェックイン', checkout: 'チェックアウト',
      nightsUnit: '泊', nightsLabel: 'ご宿泊', guests: 'ご人数', extraGuests: '追加人数',
      adults: '大人', adultsSub: '13歳以上',
      children: '子ども', childrenSub: '0〜12歳',
      childFeeNote: 'お子様の料金はホテルへお問い合わせください（合計には含まれません）。',
      roomLimitNote: '1予約につき最大5室まで承ります。本アプリでは1室ずつご予約ください。',
      timeNote: 'チェックイン 15:00 / チェックアウト 11:00',

      s2Title: 'ご希望のケア・パッケージ',
      s2Lead: 'ご希望のケアを自由にお選びください。まだ決められない方は「カウンセリング後に決定」を。ご予算とご希望に合わせて、提携クリニックとホテルからの動線をご案内します。',
      careDefaultNote: '1つお選びください。治療をご希望でなければ「ホテル滞在・ヒーリングのみ」、まだお迷いなら「カウンセリング後に決定」がおすすめです。',
      flowTitle: 'ホテルと提携先の動線',
      flowAirport: '金海国際空港', flowHotel: 'ヒーリングステイ', flowDongnae: '東萊 提携歯科', flowNampo: '南浦 提携クリニック',
      flowAirportNote: '空港⇔ホテルは専用送迎を手配できます（別途・事前予約）。',
      flowClinicNote: 'ホテル⇔クリニック間の専用送迎もオプションで手配できます（別途）。所要時間は道路状況により前後します。',
      carePartnerNote: '提携先クリニックと送迎料金は現在調整中です。確定後に本アプリでご案内します。',

      s3Title: '客室タイプ',
      s3Lead: 'ご人数に合う客室をお選びください。料金は税・サービス料込みの1泊あたりの参考料金です。',
      fAll: 'すべて', fStandard: 'スタンダード', fDeluxe: 'デラックス', fSuite: 'スイート',
      capacity: '定員{n}名（最大{m}名）',
      perNight: '/ 1泊', fromRate: '〜',
      best: 'おすすめ', over: '定員を超えています',
      roomNote: '表示料金は参考です。実際の空室・料金はホテルにお問い合わせください。',

      s4Title: 'オプション',
      transferTitle: '空港送迎（金海国際空港 PUS）',
      transferNone: 'なし', transferRound: '往復', transferPickup: '到着時', transferDrop: '出発時',
      transferSub: 'ホテルが手配後に料金をご案内します（合計に含まれません）',
      clinicTransferTitle: 'ホテル⇔提携クリニック 専用送迎',
      clinicNone: 'なし', clinicRound: '往復', clinicOne: '片道',
      clinicTransferSub: 'ケア選択時のみ手配できます（別途）',
      clinicOff: '「滞在のみ」では手配できません',
      breakfastTitle: '朝食（2F レストラン）',
      breakfastShort: '朝食', transferShort: '空港送迎', clinicShort: 'クリニック送迎',
      breakfastSub: 'ビュッフェ　平日 06:30–09:00 / 週末 07:30–09:30',
      breakfastChildNote: 'お子様の朝食代はホテルへお問い合わせください（合計には含まれません）。',
      optionFeeNote: '送迎はホテル手配後の別途精算です。',

      s5Title: 'お客様情報',
      nameLabel: 'お名前', namePh: '例）山田 太郎',
      kanaLabel: 'フリガナ／ローマ字', kanaPh: '例）ヤマダ タロウ / YAMADA TARO',
      emailLabel: 'メールアドレス', emailPh: 'example@mail.com',
      lineLabel: 'LINE ID', linePh: '例）taro_y',
      contactRule: 'お使いのメッセンジャーIDまたはメールアドレスをご入力ください。',
      phoneLabel: '電話番号', phonePh: '例）+81 90 1234 5678',
      arrivalLabel: '到着予定時刻', arrivalUndecided: '未定',
      requestsLabel: 'ご要望・ご質問', requestsPh: '例）高層階を希望、空港送迎の時間相談 など',
      consentLabel: '個人情報の取扱いに同意します',
      consentNote: 'ご入力内容は予約手配のためにのみ使用します。',

      s6Title: 'ご予約内容の確認',
      secStay: '日程', secCare: 'ケア', secRoom: '客室', secOptions: 'オプション', secGuest: 'お客様', secPrice: '料金',
      guestsValue: '大人{a}名・子ども{c}名',
      nightValue: '{n}泊',
      totalLabel: '合計（税込・目安）',
      submit: 'この内容で予約を申し込む',
      submitNote: '送信後、予約番号を発行します。内容を確認のうえ、ホテルからご連絡します。',

      doneTitle: 'ご予約を受け付けました',
      doneSub: '予約内容をこの端末に保存しました。ホテルからの確認をお待ちください。',
      doneNo: '予約番号', viewBooking: '予約確認を見る', newBooking: '新しい予約をする',
      doneNote: '確認のご連絡はホテルから差し上げます。ご不明な点はお問い合わせください。',

      myTitle: '予約確認', myLead: 'この端末に保存された予約を表示します。',
      myEmptyTitle: 'まだ予約がありません', myEmptySub: '「予約」タブから宿泊日とケアを選んでお進みください。',
      myEmptyBtn: '予約をはじめる',
      statusNew: '新規', statusConfirmed: '確認済み', statusFixed: '確定', statusCancelled: 'キャンセル', statusCancelRequested: 'キャンセル希望',
      cancelAsk: 'キャンセルを希望する', cancelDone: 'キャンセル希望を記録しました。ホテルからのご連絡をお待ちください。',
      detail: '詳細を見る', deviceOnly: '予約データはこのブラウザにのみ保存されます。',

      infoTag: 'HOTEL INFORMATION',
      infoName: 'ベニキア・ヤンサン・ホテル',
      infoTagline: '静かに整う、ヒーリングステイの拠点。',
      infoStars: '★★★ 3つ星・全82室',
      iCheckin: 'チェックイン', iCheckout: 'チェックアウト', iRooms: '客室数', iAirport: '空港から',
      iCheckinV: '15:00', iCheckoutV: '11:00', iRoomsV: '82室', iAirportV: '約29分',
      accessTitle: 'アクセス',
      accAirport: '金海国際空港（PUS）', accAirportD: '車・送迎 約29分',
      accDongnae: '東萊（トンネ）・寿安エリア', accDongnaeD: '車 約35分',
      accNampo: '南浦洞（ナンポドン）', accNampoD: '車 約42分',
      accSubway: '釜山都市鉄道1号線 釜山大梁山キャンパス駅', accSubwayD: '徒歩 約15分',
      accBus: '釜山高速バスターミナル', accBusD: '車 約15分',
      accMulgem: '勿禁（ムルグム）駅', accMulgemD: '車 約10分',
      accNote: '所要時間は目安です。',
      facilitiesTitle: '館内施設',
      fac1: 'フィットネスセンター', fac2: 'ビジネスラウンジ', fac3: '宴会場・ウェディングホール',
      fac4: 'レストラン＆カフェ（2F）', fac5: '無料駐車場', fac6: '無料Wi-Fi',
      aboutTitle: 'SooCareについて',
      aboutText: 'SooCareは、ヒーリングステイを拠点に、釜山の提携歯科・皮膚科クリニックでのカウンセリングとご滞在をまとめてご案内する統合ブランドです。提携先・料金・送迎の詳細は確定後に更新します。',
      contactTitle: 'お問い合わせ',
      callHotel: 'ホテルに電話する', callHotelSub: '055-384-0093（韓国）',
      emailHotel: 'メールで問い合わせる', emailHotelSub: 'ysbenikeahotel@naver.com',
      contactKakao: 'カカオトークで問い合わせる', contactKakaoSub: '1:1チャット・ご予約のご相談',
      contactInsta: 'Instagram', contactInstaSub: '@soocare.korea・最新情報',
      doneKakaoSub: '予約番号をお知らせいただくとスムーズです',
      linkKakao: 'カカオトーク', linkInsta: 'Instagram',
      mapLink: '地図で見る',
      install: 'ホーム画面に追加',
      installHint: 'ブラウザのメニューから「ホーム画面に追加」を選ぶと、アプリのように使えます。',
      footerNote: '掲載の料金・提携先は参考情報です。最新の内容はホテルへお問い合わせください。',
      adminLink: 'スタッフ用（韓国語）',
      prepTitle: '予約受付の準備中です',
      prepBody: '現在オンラインでの予約受付は準備中です。入力内容は送信されず、この画面に残ります。ご予約はホテルへ直接お問い合わせください。',
      sendFailTitle: '送信できませんでした',
      sendFailBody: '予約はまだ送信されていません。入力内容はこの画面に残っています。しばらくしてからもう一度お試しください。',
      retry: 'もう一度送信', sending: '送信中…',

      next: '次へ', back: '戻る', edit: '変更',
      toastRoomPick: '客室をお選びください',
      toastCarePick: 'ご希望のケアをお選びください',
      toastDates: 'チェックアウト日はチェックイン日より後にしてください',
      toastRoomReset: 'ご人数が定員を超えたため、客室を選び直してください',
      toastSaved: '保存しました',
      errName: 'お名前をご入力ください',
      errKana: 'フリガナ／ローマ字をご入力ください',
      errContact: 'メールアドレスまたはLINE IDをご入力ください',
      errEmail: 'メールアドレスの形式をご確認ください',
      errPhone: '電話番号をご入力ください',
      errConsent: '個人情報の取扱いへの同意が必要です',
      yenNote: '円表示は目安（1円＝9.5원）。精算はウォンです。',
      krwRef: '参考',
      reqTag: '必須', optTag: '任意', recTag: 'おすすめ',
      contact: 'ご連絡先',
      msgLabel: 'メッセンジャー',
      msgHint: 'メッセンジャーでのご連絡がスムーズです',
      lineHint: 'メッセンジャーでのご連絡がスムーズです（IDをお持ちでない場合はメールで）',
      breakfastPrice: '¥1,700 / 1名1泊',
      breakfastAdd: '朝食を追加する'
    },

    zh: {
      appTitle: 'SooCare 舒康',
      tabHome: '首页', tabBook: '预订', tabMy: '预订查询', tabInfo: '酒店信息',

      /* --- 介绍首页 --- */
      homeHeroEyebrow: 'KOREA · DENTAL / BEAUTY / STAY',
      homeHeroTitle: '治疗、美容、疗愈，\n在韩国一次安排。',
      homeHeroLead: '距金海机场约29分钟。以静谧的疗愈住宿为据点，一并预订釜山合作牙科、皮肤科与住宿。支持中文咨询。',
      homeCtaMain: '开始预订',
      homeCtaSub: '查看三大护理',
      homeCtaNote: '6个步骤 · 约1分钟',
      homeTrust1: '距机场29分', homeTrust2: '定制医院推荐', homeTrust3: '支持中文咨询', homeTrust4: '酒店⇔诊所接送',
      badgeAirport: '机场',
      homeCareEyebrow: 'THREE CARES',
      homeCareTitle: '三大护理，一个行程',
      homeCareLead: '按需选择，一次住宿完成。',
      homeCareDental: '牙科 美学·种植',
      homeCareDentalDesc: '从咨询到治疗计划，用中文沟通。',
      homeCareBeauty: '面部美容·皮肤护理',
      homeCareBeautyDesc: '激光、填充咨询，兼顾恢复期。',
      homeCareStay: '疗愈住宿',
      homeCareStayDesc: '无需治疗，安静客房好好休息。',
      homeCareBtn: '以此护理预订',
      homeCareNote: '诊疗范围与费用由合作诊所确认。',
      homeRouteEyebrow: 'ROUTE',
      homeRouteTitle: '路程更短，恢复更从容',
      homeRouteLead: '机场到酒店约29分钟。酒店与诊所之间使用专车接送。',
      homeRouteNote: '所需时间受路况影响。',
      homeRoomsEyebrow: 'STAY',
      homeRoomsTitle: '9种房型 · 共82间',
      homeRoomsLead: '从标准间到家庭套房，术后也能安心休息的安静客房。',
      homeRoomsBtn: '查看客房',
      homeBandTitle: '现在，用 SooCare 预订',
      homeBandLead: '中文贴心咨询，六个步骤完成预订。',
      homeFootTag: 'SooCare — Korea Dental, Beauty & Stay',
      homeFootNote: '合作机构与费用将在预订后与您确认。',
      homeFootInfo: '酒店信息', homeFootAdmin: '员工用',
      scrollHint: '向下滑动查看三大护理',

      heroTitle: '治疗、美容与疗愈，\n一次住宿全部安排。',
      heroLead: '距金海国际机场约29分钟车程。以静谧的疗愈住宿为据点，可一并预约釜山合作牙科、皮肤科的咨询与住宿。',
      chipAirport: '距机场29分', chipDongnae: '东莱35分', chipNampo: '南浦42分', chipRooms: '共82间',

      clinicName: '我们美牙科',
      clinicWhere: '釜山 东莱区 忠烈大路248 仁村大厦3层 · 机场→医院31分 · 医院→酒店35分',
      clinicHours: '诊疗时间 · 预约确认后告知',

      st1: '日期', st2: '护理', st3: '客房', st4: '选项', st5: '住客信息', st6: '确认',

      s1Title: '入住日期与人数',
      checkin: '入住', checkout: '退房',
      nightsUnit: '晚', nightsLabel: '住宿', guests: '人数', extraGuests: '追加人数',
      adults: '成人', adultsSub: '13岁以上',
      children: '儿童', childrenSub: '0～12岁',
      childFeeNote: '儿童费用请咨询酒店（不含在合计内）。',
      roomLimitNote: '每个预订最多5间客房。本应用请逐间预订。',
      timeNote: '入住 15:00 / 退房 11:00',

      s2Title: '希望的项目·套餐',
      s2Lead: '请自由选择您需要的护理。还拿不定主意的话，可选「咨询后再决定」。我们会根据您的预算与需求，推荐合适的合作诊所和从酒店出发的路线。',
      careDefaultNote: '请选择一项。不需要治疗可选「仅酒店住宿·疗愈」；还在犹豫的话，推荐选「咨询后再决定」。',
      flowTitle: '酒店与合作机构的动线',
      flowAirport: '金海机场', flowHotel: '疗愈住宿', flowDongnae: '东莱合作牙科', flowNampo: '南浦合作诊所',
      flowAirportNote: '可安排机场⇔酒店专车接送（另计·需预约）。',
      flowClinicNote: '酒店⇔诊所专车接送也可作为选项安排（另计）。所需时间受路况影响。',
      carePartnerNote: '合作诊所及接送费用正在协调中，确定后将在本应用中说明。',

      s3Title: '客房类型',
      s3Lead: '请选择适合人数的客房。价格为含税及服务费的每晚参考价。',
      fAll: '全部', fStandard: '标准', fDeluxe: '豪华', fSuite: '套房',
      capacity: '可住{n}人（最多{m}人）',
      perNight: '/ 晚', fromRate: '起',
      best: '推荐', over: '超出定员',
      roomNote: '所示价格为参考，实际房态与价格请向酒店确认。',

      s4Title: '选项',
      transferTitle: '机场接送（金海国际机场 PUS）',
      transferNone: '不需要', transferRound: '往返', transferPickup: '接机', transferDrop: '送机',
      transferSub: '酒店安排后告知费用（不含在合计中）',
      clinicTransferTitle: '酒店⇔合作诊所 专车接送',
      clinicNone: '不需要', clinicRound: '往返', clinicOne: '单程',
      clinicTransferSub: '仅选择护理项目时可用（另计）',
      clinicOff: '「仅住宿」无法安排',
      breakfastTitle: '早餐（2F 餐厅）',
      breakfastShort: '早餐', transferShort: '机场接送', clinicShort: '诊所接送',
      breakfastSub: '自助餐　平日 06:30–09:00 / 周末 07:30–09:30',
      breakfastPrice: '¥85 / 每人每晚',
      breakfastAdd: '添加早餐',
      breakfastChildNote: '儿童早餐费用请咨询酒店（不含在合计内）。',
      optionFeeNote: '接送费用由酒店安排后另行结算。',

      s5Title: '住客信息',
      nameLabel: '姓名', namePh: '例）山田 太郎',
      kanaLabel: '拼音／英文姓名', kanaPh: '例）YAMADA TARO / SHAN TIAN',
      emailLabel: '电子邮箱', emailPh: 'example@mail.com',
      lineLabel: 'LINE ID', linePh: '例）taro_y',
      contactRule: '请填写 Messenger ID 或邮箱中的一项。',
      phoneLabel: '联系电话', phonePh: '例）+86 138 0000 0000',
      arrivalLabel: '预计到达时间', arrivalUndecided: '未定',
      requestsLabel: '需求·问题', requestsPh: '例）希望高楼层、希望协商接机时间 等',
      consentLabel: '同意个人信息处理',
      consentNote: '所填信息仅用于预订安排。',

      s6Title: '确认预订内容',
      secStay: '日期', secCare: '护理', secRoom: '客房', secOptions: '选项', secGuest: '住客', secPrice: '费用',
      guestsValue: '成人{a}人·儿童{c}人',
      nightValue: '{n}晚',
      totalLabel: '合计（含税·参考）',
      submit: '提交预订申请',
      submitNote: '提交后将生成预订号。酒店确认内容后会与您联系。',

      doneTitle: '已收到您的预订',
      doneSub: '预订内容已保存在本设备。请等待酒店确认。',
      doneNo: '预订号', viewBooking: '查看预订', newBooking: '重新预订',
      doneNote: '酒店将与您联系确认。如有疑问请咨询酒店。',

      myTitle: '预订查询', myLead: '显示保存在本设备上的预订。',
      myEmptyTitle: '还没有预订', myEmptySub: '请从「预订」标签选择日期和护理项目。',
      myEmptyBtn: '开始预订',
      statusNew: '新预订', statusConfirmed: '已确认', statusFixed: '确定', statusCancelled: '已取消', statusCancelRequested: '申请取消',
      cancelAsk: '申请取消', cancelDone: '已记录取消申请，请等待酒店联系。',
      detail: '查看详情', deviceOnly: '预订数据仅保存在此浏览器中。',

      infoTag: 'HOTEL INFORMATION',
      infoName: '贝尼基亚梁山酒店',
      infoTagline: '静心调养的疗愈住宿据点。',
      infoStars: '★★★ 三星级 · 共82间',
      iCheckin: '入住', iCheckout: '退房', iRooms: '客房数', iAirport: '距机场',
      iCheckinV: '15:00', iCheckoutV: '11:00', iRoomsV: '82间', iAirportV: '约29分钟',
      accessTitle: '交通',
      accAirport: '金海国际机场（PUS）', accAirportD: '驾车·接送 约29分钟',
      accDongnae: '东莱·水安一带', accDongnaeD: '驾车 约35分钟',
      accNampo: '南浦洞', accNampoD: '驾车 约42分钟',
      accSubway: '釜山都市铁道1号线 釜山大梁山校区站', accSubwayD: '步行 约15分钟',
      accBus: '釜山高速客运站', accBusD: '驾车 约15分钟',
      accMulgem: '勿禁站', accMulgemD: '驾车 约10分钟',
      accNote: '所需时间为参考。',
      facilitiesTitle: '馆内设施',
      fac1: '健身中心', fac2: '商务休息室', fac3: '宴会厅·婚礼厅',
      fac4: '餐厅&咖啡厅（2F）', fac5: '免费停车', fac6: '免费Wi-Fi',
      aboutTitle: '关于 SooCare',
      aboutText: 'SooCare 是以疗愈住宿为据点，将釜山合作牙科、皮肤科诊所的咨询与住宿一并安排的综合品牌。合作机构、费用及接送详情将在确定后更新。',
      contactTitle: '联系方式',
      callHotel: '致电酒店', callHotelSub: '055-384-0093（韩国）',
      emailHotel: '邮件咨询', emailHotelSub: 'ysbenikeahotel@naver.com',
      contactKakao: '通过 KakaoTalk 咨询', contactKakaoSub: '1:1 聊天・预约咨询',
      contactInsta: 'Instagram', contactInstaSub: '@soocare.korea・最新动态',
      doneKakaoSub: '附上预约编号会更快捷',
      linkKakao: 'KakaoTalk 频道', linkInsta: 'Instagram',
      mapLink: '在地图中查看',
      install: '添加到主屏幕',
      installHint: '在浏览器菜单中选择「添加到主屏幕」，即可像应用一样使用。',
      footerNote: '所列费用及合作机构仅供参考，最新信息请咨询酒店。',
      adminLink: '员工用（韩语）',
      prepTitle: '在线预约准备中',
      prepBody: '目前在线预约功能正在准备中。填写内容不会被提交，仍保留在此页面。预约请直接联系酒店。',
      sendFailTitle: '未能提交',
      sendFailBody: '预约尚未提交。填写内容仍保留在此页面，请稍后再试。',
      retry: '重新提交', sending: '提交中…',

      next: '下一步', back: '返回', edit: '修改',
      toastRoomPick: '请选择客房',
      toastCarePick: '请选择护理项目',
      toastDates: '退房日期需晚于入住日期',
      toastRoomReset: '人数超出定员，请重新选择客房',
      toastSaved: '已保存',
      errName: '请填写姓名',
      errKana: '请填写拼音／英文姓名',
      errContact: '请填写 Messenger ID 或邮箱',
      errEmail: '请检查邮箱格式',
      errPhone: '请填写联系电话',
      errConsent: '需要同意个人信息处理',
      yenNote: '人民币为参考（1元≈195韩元），实际以韩元结算。',
      krwRef: '参考',
      reqTag: '必填', optTag: '选填', recTag: '推荐',
      contact: '联系方式',
      msgLabel: '聊天软件',
      msgHint: '用微信联系最方便',
      lineHint: '用微信联系最方便（没有微信也可填写邮箱）'
    },

    en: {
      appTitle: 'SooCare',
      tabHome: 'Home', tabBook: 'Book', tabMy: 'My Booking', tabInfo: 'Hotel',

      /* --- Landing page --- */
      homeHeroEyebrow: 'KOREA · DENTAL / BEAUTY / STAY',
      homeHeroTitle: 'Treatment, beauty\n& rest in Korea.',
      homeHeroLead: '29 min from Gimhae Airport. Enjoy a quiet healing stay and book partner dental and skin care in Busan.',
      homeCtaMain: 'Start booking',
      homeCtaSub: 'See the three cares',
      homeCtaNote: '6 steps · about 1 minute',
      homeTrust1: '29 min airport', homeTrust2: 'Custom Matching', homeTrust3: 'English Support Available', homeTrust4: 'Hotel ↔ clinic transfer',
      badgeAirport: 'airport',
      homeCareEyebrow: 'THREE CARES',
      homeCareTitle: 'Three cares, one schedule',
      homeCareLead: 'Pick only what you need, in one stay.',
      homeCareDental: 'Dental aesthetics & implants',
      homeCareDentalDesc: 'From consultation to treatment plan, in English.',
      homeCareBeauty: 'Facial aesthetics & skin',
      homeCareBeautyDesc: 'Laser and filler advice, planned around downtime.',
      homeCareStay: 'Healing stay',
      homeCareStayDesc: 'No treatment needed. A quiet room to rest.',
      homeCareBtn: 'Book this care',
      homeCareNote: 'Treatment scope and fees are confirmed with the partner clinic.',
      homeRouteEyebrow: 'ROUTE',
      homeRouteTitle: 'Short transfers, slow recovery',
      homeRouteLead: '29 minutes from the airport to the hotel. Move between the hotel and clinics with a private transfer.',
      homeRouteNote: 'Times vary with traffic.',
      homeRoomsEyebrow: 'STAY',
      homeRoomsTitle: '9 room types · 82 rooms',
      homeRoomsLead: 'From standard to family suite — quiet rooms to rest properly after treatment.',
      homeRoomsBtn: 'See rooms',
      homeBandTitle: 'Book with SooCare today',
      homeBandLead: 'English support for your questions. Six steps to book.',
      homeFootTag: 'SooCare — Korea Dental, Beauty & Stay',
      homeFootNote: 'Partners and rates are confirmed with you after booking.',
      homeFootInfo: 'Hotel info', homeFootAdmin: 'Staff',
      scrollHint: 'Scroll for the three cares',

      heroTitle: 'Treatment, beauty and rest.\nOne stay in Korea.',
      heroLead: 'About 29 minutes by car from Gimhae International Airport. Based at a quiet healing stay, book a consultation at a partner dental or skin clinic in Busan together with your stay.',
      chipAirport: '29 min from airport', chipDongnae: 'Dongnae 35 min', chipNampo: 'Nampo 42 min', chipRooms: '82 rooms',

      clinicName: 'Woorimi Dental',
      clinicWhere: '3F Inchon Bldg, 248 Chungnyeol-daero, Dongnae-gu, Busan · airport→clinic 31 min · clinic→hotel 35 min',
      clinicHours: 'Opening hours · confirmed with your booking',

      st1: 'Dates', st2: 'Care', st3: 'Room', st4: 'Options', st5: 'Guest', st6: 'Review',

      s1Title: 'Stay dates & guests',
      checkin: 'Check-in', checkout: 'Check-out',
      nightsUnit: 'night(s)', nightsLabel: 'Nights', guests: 'Guests', extraGuests: 'Extra guests',
      adults: 'Adults', adultsSub: '13 and over',
      children: 'Children', childrenSub: '0–12',
      childFeeNote: "Children's rates are advised by the hotel (not included in the total).",
      roomLimitNote: 'Up to 5 rooms per booking. Please book one room at a time in this app.',
      timeNote: 'Check-in 15:00 / Check-out 11:00',

      s2Title: 'Care & package',
      s2Lead: 'Choose any care you like. Not sure yet? Pick “Decide after consultation” and we will match a clinic to your budget and needs, together with the route from the hotel.',
      careDefaultNote: 'Please choose one. If you do not need treatment, choose “Hotel stay only”; if you are still unsure, “Decide after consultation” is a good option.',
      flowTitle: 'Hotel ↔ partner route',
      flowAirport: 'Gimhae Airport', flowHotel: 'Healing stay', flowDongnae: 'Dongnae partner dental', flowNampo: 'Nampo partner clinic',
      flowAirportNote: 'A private airport ⇔ hotel transfer can be arranged (extra, in advance).',
      flowClinicNote: 'A private hotel ⇔ clinic transfer is also available as an option (extra). Times vary with traffic.',
      carePartnerNote: 'Partner clinics and transfer rates are being finalized and will be updated here.',

      s3Title: 'Room type',
      s3Lead: 'Choose a room that fits your party. Rates are per night, including tax and service charge, for reference.',
      fAll: 'All', fStandard: 'Standard', fDeluxe: 'Deluxe', fSuite: 'Suite',
      capacity: 'Sleeps {n} (max {m})',
      perNight: '/ night', fromRate: 'from',
      best: 'Best', over: 'Over capacity',
      roomNote: 'Rates are for reference. Please confirm availability and rates with the hotel.',

      s4Title: 'Options',
      transferTitle: 'Airport transfer (Gimhae Intl. PUS)',
      transferNone: 'None', transferRound: 'Round trip', transferPickup: 'Arrival', transferDrop: 'Departure',
      transferSub: 'Rate advised by the hotel after arrangement (not included in total)',
      clinicTransferTitle: 'Hotel ⇔ partner clinic transfer',
      clinicNone: 'None', clinicRound: 'Round trip', clinicOne: 'One way',
      clinicTransferSub: 'Available with a care package (extra)',
      clinicOff: 'Not available with “stay only”',
      breakfastTitle: 'Breakfast (2F restaurant)',
      breakfastShort: 'Breakfast', transferShort: 'Airport', clinicShort: 'Clinic',
      breakfastSub: 'Buffet  Weekdays 06:30–09:00 / Weekends 07:30–09:30',
      breakfastPrice: '$12 USD / night',
      breakfastAdd: 'Add breakfast',
      breakfastChildNote: "Children's breakfast rates are advised by the hotel (not included in the total).",
      optionFeeNote: 'Transfer fees are settled separately after hotel arrangement.',

      s5Title: 'Guest details',
      nameLabel: 'Name', namePh: 'e.g. Taro Yamada',
      kanaLabel: 'Furigana / Roman name', kanaPh: 'e.g. YAMADA TARO',
      emailLabel: 'Email', emailPh: 'example@mail.com',
      lineLabel: 'LINE ID', linePh: 'e.g. taro_y',
      contactRule: 'Please enter your messenger ID or email address.',
      phoneLabel: 'Phone', phonePh: 'e.g. +81 90 1234 5678',
      arrivalLabel: 'Expected arrival', arrivalUndecided: 'Not decided',
      requestsLabel: 'Requests', requestsPh: 'e.g. high floor, airport pickup time',
      consentLabel: 'I agree to the handling of my personal data',
      consentNote: 'Your details are used only to arrange this booking.',

      s6Title: 'Review your booking',
      secStay: 'Dates', secCare: 'Care', secRoom: 'Room', secOptions: 'Options', secGuest: 'Guest', secPrice: 'Price',
      guestsValue: '{a} adults · {c} children',
      nightValue: '{n} night(s)',
      totalLabel: 'Total (incl. tax · est.)',
      submit: 'Request this booking',
      submitNote: 'A booking number is issued after sending. The hotel will review your request and contact you.',

      doneTitle: 'Your request has been received',
      doneSub: 'Saved on this device. Please wait for confirmation from the hotel.',
      doneNo: 'Booking no.', viewBooking: 'View booking', newBooking: 'Make another booking',
      doneNote: 'The hotel will contact you to confirm. Please get in touch if you have any questions.',

      myTitle: 'My booking', myLead: 'Bookings saved in this browser.',
      myEmptyTitle: 'No bookings yet', myEmptySub: 'Start from the Book tab and choose dates and care.',
      myEmptyBtn: 'Start booking',
      statusNew: 'New', statusConfirmed: 'Confirmed', statusFixed: 'Fixed', statusCancelled: 'Cancelled', statusCancelRequested: 'Cancellation requested',
      cancelAsk: 'Request cancellation', cancelDone: 'Cancellation request recorded. Please wait for the hotel.',
      detail: 'Details', deviceOnly: 'Booking data is stored in this browser only.',

      infoTag: 'HOTEL INFORMATION',
      infoName: 'BENIKEA Yangsan Hotel',
      infoTagline: 'A quiet healing-stay base for your medical trip.',
      infoStars: '★★★ 3-star · 82 rooms',
      iCheckin: 'Check-in', iCheckout: 'Check-out', iRooms: 'Rooms', iAirport: 'From airport',
      iCheckinV: '15:00', iCheckoutV: '11:00', iRoomsV: '82', iAirportV: '~29 min',
      accessTitle: 'Access',
      accAirport: 'Gimhae International Airport (PUS)', accAirportD: 'Car/transfer ~29 min',
      accDongnae: 'Dongnae · Suan area', accDongnaeD: 'Car ~35 min',
      accNampo: 'Nampo-dong', accNampoD: 'Car ~42 min',
      accSubway: 'Busan Metro Line 1, Pusan Nat. Univ. Yangsan Campus Stn.', accSubwayD: 'Walk ~15 min',
      accBus: 'Busan Express Bus Terminal', accBusD: 'Car ~15 min',
      accMulgem: 'Mulgeum Station', accMulgemD: 'Car ~10 min',
      accNote: 'Times are approximate.',
      facilitiesTitle: 'Facilities',
      fac1: 'Fitness center', fac2: 'Business lounge', fac3: 'Banquet & wedding hall',
      fac4: 'Restaurant & cafe (2F)', fac5: 'Free parking', fac6: 'Free Wi-Fi',
      aboutTitle: 'About SooCare',
      aboutText: 'SooCare is the integrated brand that arranges consultations at partner dental and skin clinics in Busan together with a healing stay. Partners, rates and transfers will be updated once finalized.',
      contactTitle: 'Contact',
      callHotel: 'Call the hotel', callHotelSub: '055-384-0093 (Korea)',
      emailHotel: 'Email the hotel', emailHotelSub: 'ysbenikeahotel@naver.com',
      contactKakao: 'Message us on KakaoTalk', contactKakaoSub: '1:1 chat · booking questions',
      contactInsta: 'Instagram', contactInstaSub: '@soocare.korea · latest news',
      doneKakaoSub: 'Include your booking number for a faster reply',
      linkKakao: 'KakaoTalk', linkInsta: 'Instagram',
      mapLink: 'Open in Maps',
      install: 'Add to Home Screen',
      installHint: 'Choose “Add to Home Screen” from the browser menu to use it like an app.',
      footerNote: 'Rates and partners shown are for reference; please contact the hotel for the latest details.',
      adminLink: 'Staff (Korean)',
      prepTitle: 'Online booking is being prepared',
      prepBody: 'Online booking is not open yet. What you entered is not submitted and stays on this screen. Please contact the hotel directly for a reservation.',
      sendFailTitle: 'Not submitted',
      sendFailBody: 'Your reservation has not been submitted. What you entered stays on this screen — please try again in a moment.',
      retry: 'Try again', sending: 'Sending…',

      next: 'Next', back: 'Back', edit: 'Edit',
      toastRoomPick: 'Please choose a room',
      toastCarePick: 'Please choose a care package',
      toastDates: 'Check-out must be after check-in',
      toastRoomReset: 'Party exceeds capacity — please choose another room',
      toastSaved: 'Saved',
      errName: 'Please enter your name',
      errKana: 'Please enter furigana / roman name',
      errContact: 'Please enter a messenger ID or email',
      errEmail: 'Please check the email format',
      errPhone: 'Please enter a phone number',
      errConsent: 'Please agree to the personal data handling',
      yenNote: 'KRW is the settlement currency (₩1,350 ≈ $1 USD).',
      krwRef: 'KRW',
      reqTag: 'Required', optTag: 'Optional', recTag: 'Recommended',
      contact: 'Contact',
      msgLabel: 'Messenger',
      msgHint: 'A messaging app is the quickest way to reach you',
      lineHint: 'A messaging app is quickest (email is fine too)'
    },

    ko: {
      appTitle: 'SooCare 수케어',
      tabHome: '홈', tabBook: '예약', tabMy: '예약확인', tabInfo: '호텔정보',

      /* --- 소개 홈페이지 --- */
      homeHeroEyebrow: 'KOREA · DENTAL / BEAUTY / STAY',
      homeHeroTitle: '치료도, 미용도, 힐링도\n한국에서 한 번의 숙박으로.',
      homeHeroLead: '김해공항에서 29분. 조용한 힐링 스테이를 거점으로 부산 제휴 치과·피부 상담과 숙박을 한 번에.',
      homeCtaMain: '예약 시작하기',
      homeCtaSub: '3대 케어 보기',
      homeCtaNote: '6단계 · 약 1분',
      homeTrust1: '공항 29분', homeTrust2: '맞춤형 병원 추천', homeTrust3: '한국어 상담 가능', homeTrust4: '호텔⇔클리닉 픽업',
      badgeAirport: '공항',
      homeCareEyebrow: 'THREE CARES',
      homeCareTitle: '세 가지 케어, 하나의 일정',
      homeCareLead: '필요한 만큼만 골라 담아, 한 번의 숙박으로.',
      homeCareDental: '치과 심미·임플란트',
      homeCareDentalDesc: '상담부터 치료 계획까지, 한국어로.',
      homeCareBeauty: '안면 미용·피부',
      homeCareBeautyDesc: '레이저·필러 상담, 회복 일정까지 맞춰서.',
      homeCareStay: '힐링 스테이',
      homeCareStayDesc: '치료 없이도. 조용한 객실에서 푹.',
      homeCareBtn: '이 케어로 예약',
      homeCareNote: '상담·시술 범위는 제휴 클리닉과 확정합니다.',
      homeRouteEyebrow: 'ROUTE',
      homeRouteTitle: '이동은 짧게, 회복은 길게',
      homeRouteLead: '공항에서 호텔까지 29분. 호텔과 클리닉 사이는 전용 픽업으로 이동합니다.',
      homeRouteNote: '소요 시간은 교통 상황에 따라 달라질 수 있습니다.',
      homeRoomsEyebrow: 'STAY',
      homeRoomsTitle: '9가지 객실, 82실',
      homeRoomsLead: '스탠다드부터 패밀리 스위트까지. 시술 후 편히 쉬실 수 있는 조용한 객실입니다.',
      homeRoomsBtn: '객실 보기',
      homeBandTitle: '지금, SooCare로 예약하세요',
      homeBandLead: '상담은 한국어로, 예약은 6단계면 끝납니다.',
      homeFootTag: 'SooCare — Korea Dental, Beauty & Stay',
      homeFootNote: '제휴처·요금은 예약 후 확정해서 안내해 드립니다.',
      homeFootInfo: '호텔 정보', homeFootAdmin: '관리자 모드',
      scrollHint: '아래로 내려 3대 케어를 확인하세요',

      heroTitle: '치료도, 미용도, 힐링도.\n한 번의 숙박으로.',
      heroLead: '김해공항에서 차로 약 29분. 조용한 힐링 스테이를 거점으로 부산 제휴 치과·피부과 상담과 숙박을 한 번에 예약하실 수 있습니다.',
      chipAirport: '공항 29분', chipDongnae: '동래 35분', chipNampo: '남포 42분', chipRooms: '전체 82실',

      clinicName: '우리미치과',
      clinicWhere: '부산 동래구 충렬대로 248 인촌빌딩 3층 · 공항→병원 31분 · 병원→호텔 35분',
      clinicHours: '진료 시간 · 예약 확정 후 안내',

      st1: '일정', st2: '케어', st3: '객실', st4: '옵션', st5: '예약자', st6: '확인',

      s1Title: '숙박 일정과 인원',
      checkin: '체크인', checkout: '체크아웃',
      nightsUnit: '박', nightsLabel: '숙박', guests: '인원', extraGuests: '추가 인원',
      adults: '성인', adultsSub: '13세 이상',
      children: '아동', childrenSub: '0~12세',
      childFeeNote: '아동 요금은 호텔에 별도 문의(합계 미포함).',
      roomLimitNote: '예약 1건당 최대 5실까지 가능합니다. 이 앱에서는 한 실씩 예약해 주세요.',
      timeNote: '체크인 15:00 / 체크아웃 11:00',

      s2Title: '케어·패키지 선택',
      s2Lead: '원하는 케어를 자유롭게 선택해 주세요. 아직 정하지 못하셨다면 「상담 후 결정」을 골라 주세요. 예산과 성향에 맞는 제휴 클리닉과 호텔에서 오가는 동선을 함께 안내해 드립니다.',
      careDefaultNote: '하나만 선택해 주세요. 치료를 원하지 않으시면 「호텔 숙박·힐링만」, 아직 고민 중이시면 「상담 후 결정」을 골라 주세요.',
      flowTitle: '호텔과 제휴 클리닉 동선',
      flowAirport: '김해공항', flowHotel: '힐링 스테이', flowDongnae: '동래 제휴 치과', flowNampo: '남포 제휴 클리닉',
      flowAirportNote: '공항⇔호텔 전용 픽업도 예약할 수 있습니다(별도 요금·사전 예약).',
      flowClinicNote: '호텔⇔클리닉 전용 픽업도 옵션으로 예약할 수 있습니다(별도 요금). 소요 시간은 도로 상황에 따라 달라질 수 있습니다.',
      carePartnerNote: '제휴 클리닉과 픽업 요금은 현재 조정 중입니다. 확정되면 앱에서 안내해 드립니다.',

      s3Title: '객실 타입',
      s3Lead: '인원에 맞는 객실을 선택해 주세요. 요금은 세금·봉사료 포함 1박 기준 참고 요금입니다.',
      fAll: '전체', fStandard: '스탠다드', fDeluxe: '디럭스', fSuite: '스위트',
      capacity: '기준 {n}인 (최대 {m}인)',
      perNight: ' / 1박', fromRate: '~',
      best: '추천', over: '정원 초과',
      roomNote: '표시 요금은 참고이며 실제 객실·요금은 호텔에 문의해 주세요.',

      s4Title: '옵션',
      transferTitle: '공항 픽업 (김해공항 PUS)',
      transferNone: '없음', transferRound: '왕복', transferPickup: '도착 시', transferDrop: '출발 시',
      transferSub: '호텔에서 배차를 확인한 뒤 요금을 알려드립니다 (합계 미포함)',
      clinicTransferTitle: '호텔⇔제휴 클리닉 전용 픽업',
      clinicNone: '없음', clinicRound: '왕복', clinicOne: '편도',
      clinicTransferSub: '케어를 선택했을 때만 고를 수 있습니다 (별도 요금)',
      clinicOff: '「숙박만」을 고르면 선택할 수 없습니다',
      breakfastTitle: '조식 (2F 레스토랑)',
      breakfastShort: '조식', transferShort: '공항 픽업', clinicShort: '클리닉 픽업',
      breakfastSub: '뷔페 평일 06:30–09:00 / 주말 07:30–09:30',
      breakfastChildNote: '아동 조식 요금은 호텔에 별도 문의(합계 미포함).',
      optionFeeNote: '픽업 요금은 호텔에서 배차를 확인한 뒤 따로 정산합니다.',

      s5Title: '예약자 정보',
      nameLabel: '이름', namePh: '예) 홍길동',
      kanaLabel: '영문명 / 후리가나', kanaPh: '예) HONG GILDONG / ホン・ギルドン',
      emailLabel: '이메일', emailPh: 'example@mail.com',
      lineLabel: 'LINE ID', linePh: '예) taro_y',
      contactRule: '사용하시는 메신저 ID 또는 이메일 중 하나는 꼭 입력해 주세요.',
      phoneLabel: '연락처', phonePh: '예) +81 90 1234 5678',
      arrivalLabel: '도착 예정 시간', arrivalUndecided: '미정',
      requestsLabel: '요청사항', requestsPh: '예) 고층 요청, 공항 픽업 시간 조정 등',
      consentLabel: '개인정보 수집·이용에 동의합니다',
      consentNote: '입력하신 내용은 예약 진행 목적으로만 사용합니다.',

      s6Title: '예약 내용 확인',
      secStay: '일정', secCare: '케어', secRoom: '객실', secOptions: '옵션', secGuest: '예약자', secPrice: '요금',
      guestsValue: '성인 {a}인 · 아동 {c}인',
      nightValue: '{n}박',
      totalLabel: '합계 (세금 포함·참고)',
      submit: '이 내용으로 예약 신청',
      submitNote: '보내시면 예약번호가 발급되고, 내용을 확인한 뒤 호텔에서 연락드립니다.',

      doneTitle: '예약이 접수되었습니다',
      doneSub: '예약 내용을 이 기기에 저장했습니다. 호텔의 확인을 기다려 주세요.',
      doneNo: '예약번호', viewBooking: '예약확인 보기', newBooking: '새 예약하기',
      doneNote: '확인 연락은 호텔에서 드립니다. 궁금한 점은 호텔로 문의해 주세요.',

      myTitle: '예약확인', myLead: '이 기기에 저장된 예약을 보여드립니다.',
      myEmptyTitle: '아직 예약이 없습니다', myEmptySub: '「예약」 탭에서 숙박 일정과 케어를 선택해 진행해 주세요.',
      myEmptyBtn: '예약 시작하기',
      statusNew: '신규', statusConfirmed: '확인', statusFixed: '확정', statusCancelled: '취소', statusCancelRequested: '취소 요청',
      cancelAsk: '취소 요청하기', cancelDone: '취소 요청을 기록했습니다. 호텔 연락을 기다려 주세요.',
      detail: '상세 보기', deviceOnly: '예약 데이터는 이 브라우저에만 저장됩니다.',

      infoTag: 'HOTEL INFORMATION',
      infoName: '베니키아 양산 호텔',
      infoTagline: '조용히 정돈되는 힐링 스테이의 거점.',
      infoStars: '★★★ 3성급 · 전체 82실',
      iCheckin: '체크인', iCheckout: '체크아웃', iRooms: '객실 수', iAirport: '공항에서',
      iCheckinV: '15:00', iCheckoutV: '11:00', iRoomsV: '82실', iAirportV: '약 29분',
      accessTitle: '오시는 길',
      accAirport: '김해국제공항 (PUS)', accAirportD: '차량·픽업 약 29분',
      accDongnae: '동래·수안 지역', accDongnaeD: '차량 약 35분',
      accNampo: '남포동', accNampoD: '차량 약 42분',
      accSubway: '부산도시철도 1호선 부산대양산캠퍼스역', accSubwayD: '도보 약 15분',
      accBus: '부산고속버스터미널', accBusD: '차량 약 15분',
      accMulgem: '물금역', accMulgemD: '차량 약 10분',
      accNote: '소요 시간은 참고치입니다.',
      facilitiesTitle: '부대시설',
      fac1: '피트니스센터', fac2: '비즈니스 라운지', fac3: '연회장·웨딩홀',
      fac4: '레스토랑·카페 (2F)', fac5: '무료 주차', fac6: '무료 Wi-Fi',
      aboutTitle: 'SooCare 소개',
      aboutText: 'SooCare는 힐링 스테이를 거점으로 부산의 제휴 치과·피부과 클리닉 상담과 숙박을 함께 안내하는 통합 브랜드입니다. 제휴처·요금·픽업 상세는 확정되는 대로 업데이트합니다.',
      contactTitle: '문의',
      callHotel: '호텔에 전화하기', callHotelSub: '055-384-0093 (한국)',
      emailHotel: '이메일 문의', emailHotelSub: 'ysbenikeahotel@naver.com',
      contactKakao: '카카오톡 채널로 문의', contactKakaoSub: '1:1 채팅 · 예약·상담 문의',
      contactInsta: '인스타그램', contactInstaSub: '@soocare.korea · 최신 소식',
      doneKakaoSub: '예약번호를 함께 보내 주시면 빠릅니다',
      linkKakao: '카카오톡 채널', linkInsta: '인스타그램',
      mapLink: '지도에서 보기',
      install: '홈 화면에 추가',
      installHint: '브라우저 메뉴에서 「홈 화면에 추가」를 선택하면 앱처럼 사용할 수 있습니다.',
      footerNote: '요금·제휴처는 참고 정보이며, 최신 내용은 호텔로 문의해 주세요.',
      adminLink: '관리자 모드',
      prepTitle: '예약 접수 준비 중',
      prepBody: '지금은 온라인 예약 접수가 준비 중입니다. 작성하신 내용은 접수되지 않고 이 화면에 그대로 남습니다. 예약은 호텔로 직접 문의해 주세요.',
      sendFailTitle: '접수되지 않았습니다',
      sendFailBody: '예약이 아직 접수되지 않았습니다. 입력하신 내용은 이 화면에 남아 있으니 잠시 후 다시 시도해 주세요.',
      retry: '다시 접수', sending: '접수 중…',

      next: '다음', back: '이전', edit: '변경',
      toastRoomPick: '객실을 선택해 주세요',
      toastCarePick: '받으실 케어를 선택해 주세요',
      toastDates: '체크아웃 날짜는 체크인 이후로 선택해 주세요',
      toastRoomReset: '인원이 정원을 넘어 객실을 다시 선택해 주세요',
      toastSaved: '저장했습니다',
      errName: '이름을 입력해 주세요',
      errKana: '영문명 또는 후리가나를 입력해 주세요',
      errContact: '메신저 ID 또는 이메일을 입력해 주세요',
      errEmail: '이메일 형식을 확인해 주세요',
      errPhone: '연락처를 입력해 주세요',
      errConsent: '개인정보 수집·이용 동의가 필요합니다',
      yenNote: '엔화 표시는 참고(1엔=9.5원). 결제는 원화 기준입니다.',
      krwRef: '참고',
      reqTag: '필수', optTag: '선택', recTag: '추천',
      contact: '연락처',
      msgLabel: '메신저',
      msgHint: '메신저로 연락드리면 가장 빠릅니다',
      lineHint: '메신저로 연락드리면 가장 빠릅니다 (없으시면 이메일로)',
      breakfastPrice: '₩16,500 / 1인 1박',
      breakfastAdd: '조식 추가'
    }
  };

  var ADMIN_TX = {
    title: '관리자 모드', badge: 'PROTOTYPE', back: '앱으로 돌아가기',
    note: 'URL을 연결하면 구글 시트의 예약 전체를 읽고, 접수·상태 변경이 시트에 바로 기록됩니다. 미연결 시에는 이 브라우저(localStorage)에 저장된 예약만 표시하는 데모로 동작합니다.',
    statNew: '신규', statConfirmed: '확인', statFixed: '확정', statCancelled: '취소',
    csv: 'CSV 내보내기', refresh: '새로고침', empty: '저장된 예약이 없습니다.',
    webhook: '구글 스프레드시트 연동 (Apps Script 웹 앱)', webhookPh: 'https://script.google.com/macros/s/AKfy.../exec',
    webhookNote: 'Code.gs를 시트에 붙여넣고 「웹 앱」으로 배포(실행: 나 / 액세스: 모든 사용자)한 뒤 /exec URL을 넣으세요. 예약 접수·목록 조회·상태 변경이 시트와 동기화됩니다.',
    save: '저장', test: '연결 테스트', saved: '저장했습니다', testOk: '시트 연결 성공', testFail: '연결 실패: ',
    modeSheet: 'SHEET 연동', modeLocal: 'LOCAL', connected: '연결됨', syncing: '불러오는 중...',
    syncFail: '시트 오류: ', lastSync: '마지막 동기화', rows: '건',
    statusLabel: '상태 변경', detail: '상세 보기',
    sNew: '신규', sConfirmed: '확인', sFixed: '확정', sCancelled: '취소', sCancelRequested: '취소 요청',
    fields: '예약번호', created: '접수', stay: '숙박', guests: '인원', room: '객실', care: '케어',
    options: '옵션', price: '요금', guest: '예약자', contact: '연락처', arrival: '도착', req: '요청사항',
    noData: '—', exported: 'CSV 파일을 내려받았습니다'
  };

  /* ---------------- State ---------------- */
  function todayISO() { return toISO(new Date()); }
  function toISO(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function parseISO(s) {
    var p = String(s).split('-').map(Number);
    return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  }
  function addDays(s, n) {
    var d = parseISO(s); d.setDate(d.getDate() + n); return toISO(d);
  }
  function nightsOf(a, b) {
    return Math.max(0, Math.round((parseISO(b) - parseISO(a)) / 86400000));
  }
  var WD = {
    ja: ['日', '月', '火', '水', '木', '金', '土'],
    ko: ['일', '월', '화', '수', '목', '금', '토'],
    zh: ['日', '一', '二', '三', '四', '五', '六'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };
  var MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  var savedLang = null;
  try { savedLang = localStorage.getItem(LS.lang); } catch (e) {}
  function detectLang() {
    var n = String(navigator.language || navigator.userLanguage || 'ja').toLowerCase();
    if (n.indexOf('ko') === 0) return 'ko';
    if (n.indexOf('zh') === 0) return 'zh';
    if (n.indexOf('en') === 0) return 'en';
    return 'ja';
  }
  var DEFAULT_MSG = { ja: 'LINE', zh: 'WeChat', en: 'WhatsApp', ko: 'KakaoTalk' };
  var SAVE_FAIL = { ja: '保存に失敗しました', zh: '保存失败', en: 'Could not save', ko: '저장 공간이 부족합니다' };

  var state = {
    lang: savedLang || detectLang(),
    view: 'home',
    step: 1,
    checkin: todayISO(),
    checkout: addDays(todayISO(), 1),
    adults: 2,
    children: 0,
    care: null,               /* 기본 선택 없음 — 2단계에서 사용자가 직접 고른다 */
    room: null,
    filter: 'all',
    opt: { airport: 'none', clinic: 'none', breakfast: false },
    /* 메신저 기본값은 화면 언어에 맞춘다(한국어=KakaoTalk·일본어=LINE·중국어=WeChat·영어=WhatsApp).
       비워 두면 아래에서 DEFAULT_MSG[state.lang] 로 채워진다. */
    guest: { name: '', kana: '', messenger: '', msgId: '', email: '', phone: '', arrival: '', requests: '' },
    agree: false,
    completed: null,
    sending: false,
    submitError: '',
    errors: {}
  };

  if (!state.guest.messenger) state.guest.messenger = DEFAULT_MSG[state.lang] || 'LINE';

  var bookings = loadJSON(LS.bookings, []);
  if (!Array.isArray(bookings)) bookings = [];
  var settings = loadJSON(LS.settings, { api: '' });
  if (!settings || typeof settings !== 'object') settings = { api: '' };
  if (typeof settings.api !== 'string') settings.api = (typeof settings.webhook === 'string' ? settings.webhook : '');

  var remote = { loading: false, error: null, bookings: null, lastSync: null };
  function adminList() { return remote.bookings || bookings; }

  /* 백엔드 주소의 단일 출처는 config.js (= 사이트 공통).
     링크 파라미터로 예약 전송처를 바꿀 수 없도록 덮어쓰기는 허용하지 않습니다. */
  function configApi() {
    var cfg = window.SOO_CONFIG || {};
    return String(cfg.api || '').trim();
  }
  function apiUrl() { return configApi(); }

  /* ---------------- Helpers ---------------- */
  function t(k) {
    var d = TX[state.lang] || TX.ja;
    return (k in d) ? d[k] : (TX.ja[k] || k);
  }
  function pickLang(obj) {
    if (!obj) return '';
    return obj[state.lang] || obj.ja || obj.en || obj.ko || '';
  }
  var nf = new Intl.NumberFormat('en-US');
  function krw(n) { return '₩' + nf.format(Math.round(n || 0)); }
  function jpy(n) {
    var yen = Math.round((n || 0) / (KRW_PER_100JPY / 100) / 100) * 100;
    return '¥' + nf.format(yen);
  }
  function cny(n) {
    var v = Math.round((n || 0) / 195 / 10) * 10;
    return '¥' + nf.format(v);
  }
  function usd(n) {
    var v = Math.round((n || 0) / 1350);
    return '$' + nf.format(v);
  }
  function priceMain(n) {
    if (state.lang === 'ja') return jpy(n);
    if (state.lang === 'zh') return cny(n);
    return krw(n);
  }
  function priceSub(n) {
    if (state.lang === 'ja' || state.lang === 'zh') return krw(n) + ' ' + t('krwRef');
    if (state.lang === 'en') return usd(n) + ' USD';
    return jpy(n);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function contactText(g) {
    if (!g) return '—';
    var m = g.messenger || 'LINE';
    var id = g.msgId || g.line || '';
    if (m === 'Email') return g.email || '—';
    var out = m + (id ? ' ' + id : '');
    if (g.email) out += ' / ' + g.email;
    return out;
  }
  function langCode(l) {
    return { ja: 'JP', zh: 'CN', ko: 'KO', en: 'EN' }[l] || 'JP';
  }
  function nl2br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function fmtDate(iso) {
    if (!iso) return '—';
    var d = parseISO(iso);
    if (state.lang === 'ko') return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WD.ko[d.getDay()] + ')';
    if (state.lang === 'zh') return (d.getMonth() + 1) + '月' + d.getDate() + '日(周' + WD.zh[d.getDay()] + ')';
    if (state.lang === 'en') return MON_EN[d.getMonth()] + ' ' + d.getDate() + ' (' + WD.en[d.getDay()] + ')';
    return (d.getMonth() + 1) + '月' + d.getDate() + '日(' + WD.ja[d.getDay()] + ')';
  }
  function fmtDateShort(iso) {
    if (!iso) return '—';
    var d = parseISO(iso);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function fmtDateTime(isoStr) {
    if (!isoStr) return '—';
    var d = new Date(String(isoStr).replace(' ', 'T'));
    if (isNaN(d.getTime())) return '—';
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function nights() { return Math.max(1, nightsOf(state.checkin, state.checkout) || 1); }
  function careObj() { return CARE.filter(function (c) { return c.id === state.care; })[0] || null; }
  function roomLabel(b) {
    if (!b || !b.room) return '—';
    var r = ROOMS.filter(function (x) { return x.id === b.room.id; })[0];
    if (r) return pickLang(r).name;
    return b.room.name[state.lang] || b.room.name.ja || '—';
  }
  function careLabel(b) {
    if (!b || !b.care) return '—';
    var c = CARE.filter(function (x) { return x.id === b.care.id; })[0];
    if (c) return pickLang(c).title;
    return b.care.title[state.lang] || b.care.title.ja || '—';
  }
  function roomObj() {
    return ROOMS.filter(function (r) { return r.id === state.room; })[0] || null;
  }
  function guests() { return state.adults + state.children; }
  function nightsText(n) {
    if (state.lang === 'zh') return n + '晚';
    if (state.lang === 'ko') return n + '박';
    if (state.lang === 'en') return n + (n > 1 ? ' nights' : ' night');
    return n + '泊';
  }
  function roomFits(r) { return r && guests() <= r.max; }

  function calc() {
    var r = roomObj();
    var n = nights();
    var roomTotal = r ? r.rate * n : 0;
    var extraAdults = r ? Math.max(0, state.adults - r.base) : 0;
    var extraFee = extraAdults * EXTRA_ADULT_FEE * n;
    var breakfastFee = state.opt.breakfast ? state.adults * BREAKFAST_ADULT * n : 0;
    var total = roomTotal + extraFee + breakfastFee;
    return {
      room: r, nights: n, roomTotal: roomTotal, extraAdults: extraAdults,
      extraFee: extraFee, breakfastFee: breakfastFee, total: total
    };
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2600);
  }

  /* ---------------- Room art ---------------- */
  function roomArt(r) {
    var tc = r.tc || ['#fbe7da', '#f2cdb8'];
    var id = 'g_' + r.id;
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(pickLang(r).name) + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + tc[0] + '"/><stop offset="1" stop-color="' + tc[1] + '"/></linearGradient></defs>' +
      '<rect width="100" height="100" fill="url(#' + id + ')"/>' +
      '<circle cx="76" cy="24" r="13" fill="#fff" opacity=".28"/>' +
      '<rect x="14" y="58" width="72" height="6" rx="3" fill="#ffffff" opacity=".5"/>' +
      '<rect x="18" y="40" width="10" height="22" rx="4" fill="#c99f83" opacity=".6"/>' +
      '<rect x="22" y="52" width="62" height="16" rx="5" fill="#fff" opacity=".92"/>' +
      '<rect x="26" y="55" width="20" height="8" rx="3" fill="#efd3c2"/>' +
      '<rect x="52" y="55" width="20" height="8" rx="3" fill="#efd3c2"/>' +
      '<rect x="22" y="64" width="62" height="5" rx="2" fill="#c08f6f" opacity=".6"/>' +
      '<rect x="30" y="28" width="16" height="4" rx="2" fill="#fff" opacity=".55"/>' +
      '<rect x="54" y="28" width="16" height="4" rx="2" fill="#fff" opacity=".55"/>' +
      '</svg>';
  }

  /* ---------------- Render: shell ---------------- */
  function render() {
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.lang = state.lang;
    document.body.dataset.lang = state.lang;
    var bn = document.getElementById('brandName');
    if (bn) bn.textContent = t('appTitle');

    var i18nEls = document.querySelectorAll('[data-i18n]');
    for (var q = 0; q < i18nEls.length; q++) {
      i18nEls[q].textContent = t(i18nEls[q].dataset.i18n);
    }

    var langBtns = document.querySelectorAll('[data-act="lang"]');
    for (var i = 0; i < langBtns.length; i++) {
      langBtns[i].classList.toggle('is-on', langBtns[i].dataset.lang === state.lang);
    }
    var tabs = document.querySelectorAll('[data-act="tab"]');
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].classList.toggle('is-on', tabs[j].dataset.tab === state.view);
    }
    document.body.className = 'view-' + state.view + (state.view === 'admin' ? ' admin-mode' : '');

    var main = document.getElementById('main');
    if (!main) return;

    if (state.view === 'admin') {
      main.innerHTML = viewAdmin();
    } else if (state.view === 'my') {
      main.innerHTML = viewMy();
    } else if (state.view === 'info') {
      main.innerHTML = viewInfo();
    } else if (state.view === 'book') {
      main.innerHTML = viewBook();
    } else {
      main.innerHTML = viewHome();
    }

    updateMascots();
    scheduleCare();
  }

  /* ---------------- Mascots (assets/mascots.js) ---------------- */
  function updateMascots() {
    var root = document.getElementById('mascots');
    if (!root) return;
    var home = (state.view === 'home');
    /* 예약·예약확인·호텔정보에서는 대장 한 마리만 조용히 (관리자 화면은 없음) */
    var solo = !home && state.view !== 'admin';
    var on = home || solo;
    if (window.SOOMascots) {
      window.SOOMascots.setLang(state.lang);
      window.SOOMascots.setSolo(solo);
      window.SOOMascots.setActive(on);
    }
    root.hidden = !on;
    root.setAttribute('aria-hidden', solo ? 'true' : (on ? 'false' : 'true'));
  }

  /* ---------------- 담당 비서의 뷰별 케어 안내 ---------------- */
  var careTimer = 0;
  var careShown = '';
  function careKeyNow() {
    if (state.view === 'home') return 'home';
    if (state.view === 'book') return state.completed ? 'done' : 'book:' + state.step;
    if (state.view === 'my') return 'my:' + ((bookings && bookings.length) ? '1' : '0');
    if (state.view === 'info') return 'info';
    return '';
  }
  /* 화면이 실제로 바뀌었을 때만 한 번 — 담당 비서가 상황에 맞춰 조용히 건넨다 */
  function scheduleCare() {
    var key = careKeyNow();
    if (!key || key === careShown) return;
    clearTimeout(careTimer);
    var say = function (retry) {
      if (!window.SOOMascots || !window.SOOMascots.care) return;
      if (careKeyNow() !== key) return;       // 그 사이 화면이 또 바뀌었으면 건너뛴다
      if (window.SOOMascots.care(key)) { careShown = key; return; }
      /* 첫 인사 중이거나 말풍선 자리가 가려졌으면 잠시 뒤 한 번만 더 */
      if (retry) careTimer = setTimeout(function () { say(false); }, 2600);
    };
    careTimer = setTimeout(function () { say(true); }, 1100);
  }

  /* 마스코트를 탭하면 그 아이가 담당 비서가 되고, 표정·몸짓이 돌아가며 말풍선을 띄운다.
     그 캐릭터의 파스텔 톤이 탭한 자리에서 원형으로 번져 페이지 배경이 바뀐다. */
  function onMascotTap(id, ev) {
    var point = null;
    if (ev && typeof ev.clientX === 'number' && typeof ev.clientY === 'number' &&
        (ev.clientX > 0 || ev.clientY > 0)) {
      point = { x: ev.clientX, y: ev.clientY };   // 키보드로 누른 경우엔 캐릭터 중심에서
    }
    if (!window.SOOMascots) return;
    var m = window.SOOMascots.get(id);
    if (m && m.tone) paintTone(m.tone, point);
    window.SOOMascots.tap(id);
  }

  /* ---------------- 탭한 자리에서 번지는 배경 톤 (MONODRIP) ---------------- */
  var TONE_MS = 760;
  var TONE = { wash: null, circle: null, color: '', token: 0, timer: 0 };

  function toneLayer() {
    var app = document.getElementById('app');
    if (!app) return null;
    if (!TONE.wash || !TONE.wash.isConnected) {
      var layer = document.createElement('div');
      layer.className = 'tone';
      layer.setAttribute('aria-hidden', 'true');
      var wash = document.createElement('div');
      wash.className = 'tone-wash';
      var circle = document.createElement('div');
      circle.className = 'tone-circle';
      layer.appendChild(wash);
      layer.appendChild(circle);
      app.appendChild(layer);          // 레이아웃에 영향 없음(position:absolute)
      TONE.wash = wash;
      TONE.circle = circle;
    }
    return TONE;
  }

  /* color: '#rrggbb' 파스텔 톤 · point: 탭한 좌표(없으면 캐릭터 중심) */
  function paintTone(color, point) {
    if (!color) return;
    var t = toneLayer();
    var app = document.getElementById('app');
    if (!t || !app) return;

    var reduced = false;
    try {
      reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {}

    var w = app.clientWidth || window.innerWidth || 360;
    var h = app.clientHeight || window.innerHeight || 640;
    var rect = app.getBoundingClientRect();
    var vh = window.innerHeight || 720;
    var x = point ? point.x - rect.left : w / 2;
    var y = point ? point.y - rect.top : Math.min(h * 0.4, vh * 0.5);
    x = Math.max(0, Math.min(w, x));
    y = Math.max(0, Math.min(h, y));

    /* 화면에 보이는 부분을 덮을 만큼만 퍼뜨리고, 바탕에 색을 확정한다 */
    var top = Math.max(0, -rect.top);
    var bot = Math.min(h, -rect.top + vh);
    var r = Math.ceil(Math.max(
      Math.hypot(x, y - top), Math.hypot(x - w, y - top),
      Math.hypot(x, y - bot), Math.hypot(x - w, y - bot)
    )) + 60;

    /* 진행 중이던 원은 지금 보이던 색으로 바탕에 먼저 확정 */
    if (TONE.color) t.wash.style.backgroundColor = TONE.color;
    TONE.color = color;
    var token = ++TONE.token;
    clearTimeout(TONE.timer);

    if (reduced) {
      t.wash.style.backgroundColor = color;
      t.circle.style.transition = 'none';
      t.circle.style.backgroundColor = 'transparent';
      t.circle.style.clipPath = 'circle(0px at 50% 50%)';
      return;
    }

    var c = t.circle;
    c.style.transition = 'none';
    c.style.backgroundColor = color;
    c.style.clipPath = 'circle(0px at ' + Math.round(x) + 'px ' + Math.round(y) + 'px)';
    void c.offsetWidth;                 // reflow — 원을 0 에서부터 다시 키운다
    c.style.transition = 'clip-path ' + TONE_MS + 'ms cubic-bezier(.24,.62,.32,1)';
    c.style.clipPath = 'circle(' + r + 'px at ' + Math.round(x) + 'px ' + Math.round(y) + 'px)';

    TONE.timer = setTimeout(function () {
      if (token !== TONE.token) return;  // 그 사이 또 눌렀으면 새 원이 이어받는다
      t.wash.style.backgroundColor = TONE.color;
      c.style.transition = 'none';
      c.style.backgroundColor = 'transparent';
      c.style.clipPath = 'circle(0px at 50% 50%)';
    }, TONE_MS + 70);
  }

  /* 말풍선 안의 작은 버튼(예약하기 / 둘러보기)을 눌렀을 때만 이동한다. */
  /* 마스코트가 가리키는 케어 이름 → 예약 플로우의 케어 id */
  var CARE_ALIAS = { skin: 'beauty' };

  function onMascotAction(id) {
    var m = (window.SOOMascots && window.SOOMascots.get(id)) || null;
    if (!m || !m.action) return;
    if (window.SOOMascots && window.SOOMascots.hideBubble) window.SOOMascots.hideBubble(id);
    if (m.action.type === 'book') {
      if (m.action.care) state.care = CARE_ALIAS[m.action.care] || m.action.care;
      state.completed = null;
      state.view = 'book';
      state.step = 1;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (m.action.type === 'scroll') {
      scrollToSection(m.action.target);
    }
  }

  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goBook(care) {
    /* '예약 시작하기'처럼 케어를 지정하지 않고 들어오면 미선택 상태로 연다 —
       특정 케어(치과 등)가 미리 선택된 채로 시작하지 않게 한다. */
    state.care = care || null;
    if (!state.care || state.care === 'stay') state.opt.clinic = 'none';
    state.completed = null;
    state.view = 'book';
    state.step = 1;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- Render: landing page ---------------- */
  function viewHome() {
    var artOf = function (id) {
      return (window.SOOMascots && window.SOOMascots.art) ? window.SOOMascots.art(id) : '';
    };
    var careCard = function (id, icon, title, desc, num, mochi) {
      var face = artOf(mochi) || icon;
      return '<article class="care-card" data-care="' + id + '">' +
        '<div class="cc-top"><span class="cc-icon ' + id + '">' + face + '</span><span class="cc-kicker">' + num + '</span></div>' +
        '<h3 class="cc-title">' + esc(title) + '</h3>' +
        '<p class="cc-desc">' + esc(desc) + '</p>' +
        '<button type="button" class="cc-btn" data-act="carebook" data-care="' + id + '">' + esc(t('homeCareBtn')) + ' ' + ICON.arrow + '</button>' +
        '</article>';
    };

    var art =
      '<div class="hh-art" aria-hidden="true">' +
        '<span class="petal p1"></span><span class="petal p2"></span><span class="petal p3"></span><span class="petal p4"></span>' +
        '<span class="hh-spark hh-s1">✦</span><span class="hh-spark hh-s2">✦</span><span class="hh-spark hh-s3">✦</span>' +
      '</div>';

    var html = '';

    /* 1. Hero */
    html += '<section class="home-hero">' +
      '<div class="hh-copy">' +
      '<p class="hh-eyebrow">' + esc(t('homeHeroEyebrow')) + '</p>' +
      '<h1 class="hh-title">' + nl2br(t('homeHeroTitle')) + '</h1>' +
      '<p class="hh-lead">' + esc(t('homeHeroLead')) + '</p>' +
      '<div class="hh-chips">' +
        '<span class="chip">' + ICON.plane + ' ' + esc(t('homeTrust1')) + '</span>' +
        '<span class="chip">' + ICON.sparkle + ' ' + esc(t('homeTrust2')) + '</span>' +
        '<span class="chip">' + ICON.chat + ' ' + esc(t('homeTrust3')) + '</span>' +
      '</div>' +
      '<div class="hh-cta">' +
        '<button type="button" class="btn btn-primary btn-hero" data-act="startbook">' + esc(t('homeCtaMain')) + ' ' + ICON.arrow + '</button>' +
        '<button type="button" class="btn btn-ghost btn-hero2" data-act="scroll" data-target="care">' + esc(t('homeCtaSub')) + '</button>' +
      '</div>' +
      '<p class="hh-note">' + esc(t('homeCtaNote')) + '</p>' +
      '</div>' + art +
      '</section>';

    /* 2. Three cares */
    html += '<section class="home-sec" id="care">' +
      '<header class="sec-head"><p class="sec-eyebrow">' + esc(t('homeCareEyebrow')) + '</p>' +
      '<h2 class="sec-title">' + esc(t('homeCareTitle')) + '</h2>' +
      '<p class="sec-lead">' + esc(t('homeCareLead')) + '</p></header>' +
      '<div class="care-grid">' +
        careCard('dental', ICON.tooth, t('homeCareDental'), t('homeCareDentalDesc'), '01', 'tooth') +
        careCard('beauty', ICON.sparkle, t('homeCareBeauty'), t('homeCareBeautyDesc'), '02', 'peach') +
        careCard('stay', ICON.leaf, t('homeCareStay'), t('homeCareStayDesc'), '03', 'pillow') +
      '</div>' +
      '<p class="sec-note">' + ICON.info + ' ' + esc(t('homeCareNote')) + '</p>' +
      '</section>';

    /* 4. Route */
    html += '<section class="home-sec home-route" id="route">' +
      '<header class="sec-head"><p class="sec-eyebrow">' + esc(t('homeRouteEyebrow')) + '</p>' +
      '<h2 class="sec-title">' + esc(t('homeRouteTitle')) + '</h2>' +
      '<p class="sec-lead">' + esc(t('homeRouteLead')) + '</p></header>' +
      '<ol class="route-line">' +
        '<li><span class="rl-ico">' + ICON.plane + '</span><b>' + esc(t('flowAirport')) + '</b><small>PUS</small></li>' +
        '<li class="rl-mid"><span class="rl-time">29′</span></li>' +
        '<li><span class="rl-ico">' + ICON.pin + '</span><b>' + esc(t('flowHotel')) + '</b><small>BENIKEA</small></li>' +
        '<li class="rl-mid split"><span class="rl-time">35′ / 42′</span></li>' +
        '<li class="rl-pair">' +
          '<span class="rl-branch"><span class="rl-ico">' + ICON.tooth + '</span><b>' + esc(t('homeCareDental')) + '</b><small>' + esc(t('flowDongnae')) + '</small></span>' +
          '<span class="rl-branch"><span class="rl-ico">' + ICON.sparkle + '</span><b>' + esc(t('homeCareBeauty')) + '</b><small>' + esc(t('flowNampo')) + '</small></span>' +
        '</li>' +
      '</ol>' +
      '<p class="sec-note">' + ICON.info + ' ' + esc(t('homeRouteNote')) + '</p>' +
      '</section>';

    /* 5. Rooms teaser */
    var teaser = ['business-twin', 'deluxe-double', 'suite-family'].map(function (id) {
      var r = ROOMS.filter(function (x) { return x.id === id; })[0];
      if (!r) return '';
      return '<button type="button" class="room-tease" data-act="startbook">' +
        '<span class="rt-art">' + roomArt(r) + '</span>' +
        '<span class="rt-name">' + esc(pickLang(r).name) + '</span></button>';
    }).join('');

    html += '<section class="home-sec" id="rooms">' +
      '<header class="sec-head"><p class="sec-eyebrow">' + esc(t('homeRoomsEyebrow')) + '</p>' +
      '<h2 class="sec-title">' + esc(t('homeRoomsTitle')) + '</h2>' +
      '<p class="sec-lead">' + esc(t('homeRoomsLead')) + '</p></header>' +
      '<div class="room-tease-row">' + teaser + '</div>' +
      '<button type="button" class="btn btn-ghost wide" data-act="startbook">' + esc(t('homeRoomsBtn')) + ' ' + ICON.arrow + '</button>' +
      '</section>';

    /* 6. Band */
    html += '<section class="home-band">' +
      '<h2>' + esc(t('homeBandTitle')) + '</h2>' +
      '<p>' + esc(t('homeBandLead')) + '</p>' +
      '<button type="button" class="btn btn-gold btn-hero" data-act="startbook">' + esc(t('homeCtaMain')) + ' ' + ICON.arrow + '</button>' +
      '</section>';

    /* 7. Footer */
    html += '<footer class="home-foot">' +
      '<p class="hf-brand">' + esc(t('homeFootTag')) + '</p>' +
      '<p class="hf-note">' + esc(t('homeFootNote')) + '</p>' +
      '<div class="hf-links">' +
        (kakaoUrl() ? '<a href="' + esc(kakaoUrl()) + '" target="_blank" rel="noopener">' + esc(t('linkKakao')) + '</a>' : '') +
        (CONTACT.instagram ? '<a href="' + esc(CONTACT.instagram) + '" target="_blank" rel="noopener">' + esc(t('linkInsta')) + '</a>' : '') +
        '<button type="button" data-act="tab" data-tab="info">' + esc(t('homeFootInfo')) + '</button>' +
        '<button type="button" data-act="tab" data-tab="my">' + esc(t('tabMy')) + '</button>' +
        '<a href="' + HOTEL.mapUrl + '" target="_blank" rel="noopener">Google Maps</a>' +
        '<button type="button" data-act="admin">' + esc(t('homeFootAdmin')) + '</button>' +
      '</div>' +
      '<p class="hf-lang">SooCare · スケア · 舒康 · 수케어</p>' +
      '</footer>';

    return '<div class="home">' + html + '</div>';
  }

  /* ---------------- Render: booking ---------------- */
  function viewBook() {
    if (state.completed) return '<div class="wrap">' + viewDone() + '</div>';
    var html = '';
    if (state.step === 1) {
      html += '<section class="hero">' +
        '<p class="hero-eyebrow">SOOCARE · KOREA</p>' +
        '<h1 class="hero-title">' + nl2br(t('heroTitle')) + '</h1>' +
        '<p class="hero-lead">' + esc(t('heroLead')) + '</p>' +
        '<div class="hero-chips">' +
        '<span class="chip">' + ICON.plane + ' ' + esc(t('chipAirport')) + '</span>' +
        '<span class="chip">' + esc(t('chipDongnae')) + '</span>' +
        '<span class="chip">' + esc(t('chipNampo')) + '</span>' +
        '<span class="chip">' + esc(t('chipRooms')) + '</span>' +
        '</div></section>';
    }
    html += renderStepper();
    /* 접수처(config.js)가 비어 있으면 입력 전부터 분명히 알린다
       (제출 후 이미 안내 상자가 뜨면 중복으로 띄우지 않는다) */
    if (!apiUrl() && !state.submitError) {
      html += '<div class="prep-banner" role="status">' +
        '<b>' + esc(t('prepTitle')) + '</b>' +
        '<span>' + esc(t('prepBody')) + '</span></div>';
    }
    /* 특정 치과 안내 카드는 1단계에서 먼저 보여 주지 않는다 —
       2단계에서 치과 케어를 직접 고른 경우에만 보여 준다. */
    html += '<div class="step" data-step="' + state.step + '">' + stepBody() + '</div>';
    html += renderActions();
    if (state.step >= 3) {
      html += '<p class="hint" style="text-align:center;padding:2px 24px 8px;color:#c0a6a2">' + esc(t('yenNote')) + '</p>';
    }
    return html;
  }

  /* 2단계에서 치과 케어를 선택했을 때만 보여 주는 제휴 치과 안내 (문서 확인 값만) */
  function renderClinicCard() {
    return '<aside class="clinic-card" aria-label="' + esc(t('clinicName')) + '">' +
      '<p class="clinic-name">' + esc(t('clinicName')) + '</p>' +
      '<p class="clinic-line">' + esc(t('clinicWhere')) + '</p>' +
      '<p class="clinic-line is-muted">' + esc(t('clinicHours')) + '</p>' +
      '</aside>';
  }

  function renderStepper() {
    var labels = [t('st1'), t('st2'), t('st3'), t('st4'), t('st5'), t('st6')];
    var out = '<ol class="stepper" aria-label="step">';
    for (var i = 1; i <= 6; i++) {
      var cls = i === state.step ? 'is-on' : (i < state.step ? 'is-done' : '');
      out += '<li class="stepper-item ' + cls + '">' +
        '<span class="st-num">' + (i < state.step ? '✓' : i) + '</span>' +
        '<span class="st-label">' + esc(labels[i - 1]) + '</span>' +
        '</li>';
    }
    return out + '</ol>';
  }

  function stepBody() {
    switch (state.step) {
      case 1: return step1();
      case 2: return step2();
      case 3: return step3();
      case 4: return step4();
      case 5: return step5();
      default: return step6();
    }
  }

  /* ----- Step 1: dates & guests ----- */
  function step1() {
    var n = nightsOf(state.checkin, state.checkout);
    return '<section class="card">' +
      '<div class="card-head"><h2 class="h2"><span class="num">1</span>' + esc(t('s1Title')) + '</h2></div>' +
      '<div class="s1-body">' +
      '<div class="date-grid">' +
      '<label class="field"><span class="field-label">' + esc(t('checkin')) + '</span>' +
      '<input class="input" type="date" data-act="date" data-k="checkin" value="' + state.checkin + '" min="' + todayISO() + '"></label>' +
      '<label class="field"><span class="field-label">' + esc(t('checkout')) + '</span>' +
      '<input class="input" type="date" data-act="date" data-k="checkout" value="' + state.checkout + '" min="' + addDays(state.checkin, 1) + '"></label>' +
      '</div>' +
      '<div class="nights-badge">' + ICON.info + ' <b>' + esc(nightsText(n)) + '</b> ' +
      ' <span style="color:#b09692">· ' + fmtDate(state.checkin) + ' → ' + fmtDate(state.checkout) + '</span></div>' +
      '<div class="s1-guests">' +
      counterRow('adults', t('adults'), t('adultsSub'), 1, 6) +
      counterRow('children', t('children'), t('childrenSub'), 0, 6) +
      '</div>' +
      '</div>' +
      '<p class="hint">' + esc(t('childFeeNote')) + '</p>' +
      '</section>' +
      '<section class="card soft">' +
      '<div class="note">' + ICON.info + '<span>' + esc(t('timeNote')) + '<br>' + esc(t('roomLimitNote')) + '</span></div>' +
      '</section>';
  }

  function counterRow(key, label, sub, min, max) {
    var v = state[key];
    return '<div class="counter">' +
      '<div><span class="counter-label">' + esc(label) + '</span>' +
      '<span class="counter-sub">' + esc(sub) + '</span></div>' +
      '<div class="stepper-ctl">' +
      '<button type="button" class="stepper-btn" data-act="count" data-k="' + key + '" data-d="-1" aria-label="minus"' + (v <= min ? ' disabled' : '') + '>−</button>' +
      '<span class="counter-val" aria-live="polite">' + v + '</span>' +
      '<button type="button" class="stepper-btn" data-act="count" data-k="' + key + '" data-d="1" aria-label="plus"' + (v >= max ? ' disabled' : '') + '>＋</button>' +
      '</div></div>';
  }

  /* ----- Step 2: care / package ----- */
  function step2() {
    var cards = CARE.map(function (c) {
      var on = state.care === c.id;
      var co = c[state.lang] || c.ja;
      return '<button type="button" class="care' + (on ? ' is-selected' : '') + '" data-act="care" data-id="' + c.id + '" aria-pressed="' + on + '">' +
        '<span class="care-icon">' + ICON[c.icon] + '</span>' +
        '<span class="care-body">' +
        '<span class="care-title">' + esc(co.title) +
        '<span class="care-check">' + (on ? ICON.check : '') + '</span></span>' +
        '<span class="care-area">' + esc(co.area) + '</span>' +
        '<span class="care-desc">' + esc(co.desc) + '</span>' +
        '<span class="care-tags">' + co.tags.map(function (tg) { return '<span class="tag">' + esc(tg) + '</span>'; }).join('') + '</span>' +
        '</span></button>';
    }).join('');

    /* 선택한 케어에 맞는 동선만 보여 준다 (치과 선택 시에만 동래 치과 줄, 미용 선택 시에만 남포 줄) */
    var showClinicCard = (state.care === 'dental' || state.care === 'combined');
    return '<section class="card">' +
      '<div class="card-head"><h2 class="h2"><span class="num">2</span>' + esc(t('s2Title')) + '</h2></div>' +
      '<p class="sub" style="margin:-6px 0 12px">' + esc(t('s2Lead')) + '</p>' +
      '<div class="care-list">' + cards + '</div>' +
      '<div class="note" style="margin-top:12px">' + ICON.info + '<span>' + esc(t('careDefaultNote')) + '</span></div>' +
      '</section>' + (showClinicCard ? renderClinicCard() : '') + flowCard();
  }

  function flowCard() {
    var c = state.care;
    var needDental = (c === 'dental' || c === 'combined');
    var needBeauty = (c === 'beauty' || c === 'combined');
    var showClinic = needDental || needBeauty || c === 'advice';
    var rows = '<div class="flow-row"><span class="flow-node">' + esc(t('flowAirport')) + '</span>' +
      '<span class="flow-line"></span><span class="flow-time">29 min</span>' +
      '<span class="flow-node">' + esc(t('flowHotel')) + '</span></div>';
    if (showClinic) {
      if (c === 'advice' || needDental) {
        rows += '<div class="flow-row"><span class="flow-node">' + esc(t('flowHotel')) + '</span>' +
          '<span class="flow-line"></span><span class="flow-time">35 min</span>' +
          '<span class="flow-node">' + esc(t('flowDongnae')) + '</span></div>';
      }
      if (c === 'advice' || needBeauty) {
        rows += '<div class="flow-row"><span class="flow-node">' + esc(t('flowHotel')) + '</span>' +
          '<span class="flow-line"></span><span class="flow-time">42 min</span>' +
          '<span class="flow-node">' + esc(t('flowNampo')) + '</span></div>';
      }
    }
    return '<section class="flow">' +
      '<p class="flow-title">' + ICON.route + ' ' + esc(t('flowTitle')) + '</p>' +
      rows +
      '<p class="flow-note">' + esc(showClinic ? t('flowClinicNote') : t('flowAirportNote')) + '</p>' +
      '<p class="flow-note" style="opacity:.75">' + esc(t('carePartnerNote')) + '</p>' +
      '</section>';
  }

  /* ----- Step 3: rooms ----- */
  function step3() {
    var cats = [
      ['all', t('fAll')], ['standard', t('fStandard')], ['deluxe', t('fDeluxe')], ['suite', t('fSuite')]
    ];
    var filters = '<div class="filters">' + cats.map(function (c) {
      return '<button type="button" class="filter' + (state.filter === c[0] ? ' is-on' : '') + '" data-act="filter" data-v="' + c[0] + '">' + esc(c[1]) + '</button>';
    }).join('') + '</div>';

    var list = ROOMS.filter(function (r) { return state.filter === 'all' || r.cat === state.filter; });
    var rec = ROOMS.filter(roomFits).sort(function (a, b) { return a.rate - b.rate; })[0];
    var cards = list.map(function (r) {
      var fits = roomFits(r);
      var on = state.room === r.id;
      var ro = r[state.lang] || r.ja;
      var best = !!rec && rec.id === r.id;
      return '<button type="button" class="room' + (on ? ' is-selected' : '') + (fits ? '' : ' is-off') + '" data-act="room" data-id="' + r.id + '"' + (fits ? '' : ' data-off="1"') + ' aria-pressed="' + on + '">' +
        '<span class="room-media">' + roomArt(r) + '</span>' +
        '<span class="room-body">' +
        '<span class="room-top"><span class="room-name">' + esc(ro.name) +
        (state.lang === 'ko' ? '' : '<span class="room-name-ko">' + esc(r.ko.name) + '</span>') + '</span>' +
        (best ? '<span class="room-badge gold">' + esc(t('best')) + '</span>' : '') +
        '</span>' +
        '<span class="room-meta">' +
        '<span>' + esc(t('capacity').replace('{n}', r.base).replace('{m}', r.max)) + '</span>' +
        '<span>' + r.size + '㎡</span>' +
        '<span>' + esc(ro.bed) + '</span>' +
        '</span>' +
        '<span class="room-foot">' +
        '<span class="room-rate">' + esc(priceMain(r.rate)) + '<small>' + esc(t('perNight')) + '</small></span>' +
        '<span class="room-rate-jpy">' + esc(priceSub(r.rate)) + '</span>' +
        '</span>' +
        (fits ? '' : '<span class="room-off-note">' + esc(t('over')) + '</span>') +
        '</span></button>';
    }).join('');

    return '<section class="card" style="padding-bottom:14px">' +
      '<div class="card-head"><h2 class="h2"><span class="num">3</span>' + esc(t('s3Title')) + '</h2></div>' +
      '<p class="sub" style="margin-top:-6px">' + esc(t('s3Lead')) + '</p>' +
      '</section>' + filters +
      '<section class="card" style="margin-top:10px"><div class="rooms">' + cards + '</div>' +
      '<p class="hint">' + esc(t('roomNote')) + '</p></section>';
  }

  /* ----- Step 4: options ----- */
  function seg(key, values, current, disabled) {
    return '<div class="seg">' + values.map(function (v) {
      return '<button type="button" class="seg-btn' + (current === v[0] ? ' is-on' : '') + '" data-act="seg" data-k="' + key + '" data-v="' + v[0] + '"' +
        (disabled ? ' disabled' : '') + '>' + esc(v[1]) + '</button>';
    }).join('') + '</div>';
  }

  function step4() {
    var clinicDisabled = state.care === 'stay';
    return '<section class="card">' +
      '<div class="card-head"><h2 class="h2"><span class="num">4</span>' + esc(t('s4Title')) + '</h2></div>' +

      '<div class="opt-block opt-transfer">' +
      '<div class="opt-head"><div><div class="opt-title">' + esc(t('transferTitle')) + '</div>' +
      '<div class="opt-note">' + esc(t('transferSub')) + '</div></div></div>' +
      seg('airport', [['none', t('transferNone')], ['round', t('transferRound')], ['pickup', t('transferPickup')], ['drop', t('transferDrop')]], state.opt.airport, false) +
      '</div>' +

      '<div class="opt-block opt-clinic">' +
      '<div class="opt-head"><div><div class="opt-title">' + esc(t('clinicTransferTitle')) + '</div>' +
      '<div class="opt-note">' + esc(clinicDisabled ? t('clinicOff') : t('clinicTransferSub')) + '</div></div></div>' +
      seg('clinic', [['none', t('clinicNone')], ['round', t('clinicRound')], ['one', t('clinicOne')]], state.opt.clinic, clinicDisabled) +
      '</div>' +

      '<div class="opt-block opt-breakfast">' +
      '<div class="opt-title" style="margin-bottom:3px">' + esc(t('breakfastTitle')) + '</div>' +
      '<div class="opt-note" style="margin-bottom:10px">' + esc(t('breakfastSub')) + '</div>' +
      '<div class="check-row' + (state.opt.breakfast ? ' is-on' : '') + '" data-act="toggle" data-k="breakfast" role="checkbox" aria-checked="' + state.opt.breakfast + '" tabindex="0">' +
      '<span class="check-box">' + (state.opt.breakfast ? ICON.check : '') + '</span>' +
      '<span class="check-body"><span class="check-title">' + esc(t('breakfastAdd')) + '</span></span>' +
      '<span class="check-price">' + esc(t('breakfastPrice')) + '</span>' +
      '</div>' +
      '<p class="hint" style="margin-top:8px">' + esc(t('breakfastChildNote')) + '</p>' +
      '</div>' +

      '<p class="hint">' + esc(t('optionFeeNote')) + '</p>' +
      '</section>';
  }

  /* ----- Step 5: guest ----- */
  function step5() {
    var g = state.guest, er = state.errors || {};
    var arrivals = ['15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00', '00:00'];
    var arrOpts = '<option value="">' + esc(t('arrivalUndecided')) + '</option>' +
      arrivals.map(function (a) {
        return '<option value="' + a + '"' + (g.arrival === a ? ' selected' : '') + '>' + a + '</option>';
      }).join('');

    return '<section class="card">' +
      '<div class="card-head"><h2 class="h2"><span class="num">5</span>' + esc(t('s5Title')) + '</h2></div>' +
      '<div class="form-grid">' +

      '<div class="form-col">' +
      '<div class="field-row">' +
      '<label class="field' + (er.name ? ' is-error' : '') + '"><span class="field-label">' + esc(t('nameLabel')) + ' <span class="req">' + esc(t('reqTag')) + '</span></span>' +
      '<input class="input" type="text" autocomplete="name" data-g="name" value="' + esc(g.name) + '" placeholder="' + esc(t('namePh')) + '">' +
      (er.name ? '<span class="err">' + esc(er.name) + '</span>' : '') + '</label>' +
      '</div>' +
      '<div class="field-row">' +
      '<label class="field' + (er.kana ? ' is-error' : '') + '"><span class="field-label">' + esc(t('kanaLabel')) + ' <span class="req">' + esc(t('reqTag')) + '</span></span>' +
      '<input class="input" type="text" data-g="kana" value="' + esc(g.kana) + '" placeholder="' + esc(t('kanaPh')) + '">' +
      (er.kana ? '<span class="err">' + esc(er.kana) + '</span>' : '') + '</label>' +
      '</div>' +
      '<div class="field-row">' +
      '<span class="field-label">' + esc(t('msgLabel')) + '</span>' +
      '<div class="msg-chips">' +
      ['LINE', 'WeChat', 'WhatsApp', 'KakaoTalk', 'Email'].map(function (m) {
        return '<button type="button" class="msg-chip' + (g.messenger === m ? ' is-on' : '') + '" data-act="msgr" data-v="' + m + '">' + m + '</button>';
      }).join('') +
      '</div></div>' +
      (g.messenger !== 'Email' ?
        '<div class="field-row">' +
        '<label class="field"><span class="field-label">' + esc(g.messenger) + ' ID <span class="opt">' + esc(t('recTag')) + '</span></span>' +
        '<input class="input" type="text" data-g="msgId" value="' + esc(g.msgId) + '" placeholder="' + esc(g.messenger) + ' ID" autocomplete="off">' +
        '<span class="hint" style="margin-top:0">' + esc(t('lineHint')) + '</span></label></div>' : '') +
      '</div>' +

      '<div class="form-col">' +
      '<div class="field-row">' +
      '<label class="field' + (er.email ? ' is-error' : '') + '"><span class="field-label">' + esc(t('emailLabel')) + ' <span class="opt">' + esc(g.messenger === 'Email' ? t('reqTag') : t('optTag')) + '</span></span>' +
      '<input class="input" type="email" inputmode="email" autocomplete="email" data-g="email" value="' + esc(g.email) + '" placeholder="' + esc(t('emailPh')) + '">' +
      (er.email ? '<span class="err">' + esc(er.email) + '</span>' : '') + '</label>' +
      '</div>' +
      '<div class="field-row">' +
      '<label class="field' + (er.phone ? ' is-error' : '') + '"><span class="field-label">' + esc(t('phoneLabel')) + ' <span class="req">' + esc(t('reqTag')) + '</span></span>' +
      '<input class="input" type="tel" inputmode="tel" autocomplete="tel" data-g="phone" value="' + esc(g.phone) + '" placeholder="' + esc(t('phonePh')) + '">' +
      (er.phone ? '<span class="err">' + esc(er.phone) + '</span>' : '') + '</label>' +
      '</div>' +
      '<div class="field-row">' +
      '<label class="field"><span class="field-label">' + esc(t('arrivalLabel')) + ' <span class="opt">' + esc(t('optTag')) + '</span></span>' +
      '<select class="select" data-g="arrival">' + arrOpts + '</select></label>' +
      '</div>' +
      '</div>' +

      '</div>' +
      '<p class="hint" style="margin:-4px 0 0">' + esc(t('contactRule')) + (er.contact ? ' <span class="err">' + esc(er.contact) + '</span>' : '') + '</p>' +
      '<div class="field-row">' +
      '<label class="field"><span class="field-label">' + esc(t('requestsLabel')) + ' <span class="opt">' + esc(t('optTag')) + '</span></span>' +
      '<textarea class="textarea" data-g="requests" placeholder="' + esc(t('requestsPh')) + '">' + esc(g.requests) + '</textarea></label>' +
      '</div>' +
      '<div class="check-row' + (state.agree ? ' is-on' : '') + (er.agree ? ' is-error' : '') + '" data-act="toggle" data-k="agree" role="checkbox" aria-checked="' + state.agree + '" tabindex="0" style="margin-top:16px">' +
      '<span class="check-box">' + (state.agree ? ICON.check : '') + '</span>' +
      '<span class="check-body"><span class="check-title">' + esc(t('consentLabel')) + '</span>' +
      '<span class="check-sub">' + esc(t('consentNote')) + '</span></span></div>' +
      (er.agree ? '<p class="err" style="margin-top:6px">' + esc(er.agree) + '</p>' : '') +
      '</section>';
  }

  /* ----- Step 6: confirm ----- */
  function step6() {
    var c = calc(), r = c.room, care = careObj();
    if (!r) return '<section class="card"><p class="sub">' + esc(t('toastRoomPick')) + '</p></section>';
    var n = c.nights;

    var notice = '';
    if (state.submitError) {
      var noEp = state.submitError === 'no_endpoint';
      notice = '<div class="submit-note is-error" role="alert">' +
        '<b>' + esc(t(noEp ? 'prepTitle' : 'sendFailTitle')) + '</b>' +
        '<span>' + esc(t(noEp ? 'prepBody' : 'sendFailBody')) + '</span></div>';
    }

    var optRows = [];
    if (state.opt.airport !== 'none') optRows.push(t('transferShort') + ' ' + labelOfAirport(state.opt.airport));
    if (state.opt.clinic !== 'none') optRows.push(t('clinicShort') + ' ' + labelOfClinic(state.opt.clinic));
    if (state.opt.breakfast) optRows.push(t('breakfastShort'));

    return notice + '<section class="card">' +
      '<div class="card-head"><h2 class="h2"><span class="num">6</span>' + esc(t('s6Title')) + '</h2></div>' +

      '<div class="sum-grid"><div class="sum-col">' +

      '<div class="sum-section">' +
      '<div class="sum-section-head"><span class="sum-section-title">' + esc(t('secStay')) + '</span>' +
      '<button type="button" class="sum-edit" data-act="step" data-n="1">' + esc(t('edit')) + '</button></div>' +
      '<div class="sum">' +
      sumRow(t('checkin'), fmtDate(state.checkin)) +
      sumRow(t('checkout'), fmtDate(state.checkout)) +
      sumRow(t('guests'), t('guestsValue').replace('{a}', state.adults).replace('{c}', state.children)) +
      '</div></div>' +

      '<div class="sum-section">' +
      '<div class="sum-section-head"><span class="sum-section-title">' + esc(t('secCare')) + '</span>' +
      '<button type="button" class="sum-edit" data-act="step" data-n="2">' + esc(t('edit')) + '</button></div>' +
      '<div class="sum">' + sumRow(t('secCare'), care ? pickLang(care).title : '—') + '</div></div>' +

      '<div class="sum-section">' +
      '<div class="sum-section-head"><span class="sum-section-title">' + esc(t('secRoom')) + '</span>' +
      '<button type="button" class="sum-edit" data-act="step" data-n="3">' + esc(t('edit')) + '</button></div>' +
      '<div class="sum">' +
      sumRow(t('secRoom'), pickLang(r).name + ' · ' + pickLang(r).bed) +
      sumRow(t('nightsLabel'), nightsText(n)) +
      '</div></div>' +

      '</div><div class="sum-col">' +

      '<div class="sum-section">' +
      '<div class="sum-section-head"><span class="sum-section-title">' + esc(t('secOptions')) + '</span>' +
      '<button type="button" class="sum-edit" data-act="step" data-n="4">' + esc(t('edit')) + '</button></div>' +
      '<div class="sum">' +
      sumRow(t('secOptions'), optRows.length ? optRows.join(' · ') : t('transferNone')) +
      '</div></div>' +

      '<div class="sum-section">' +
      '<div class="sum-section-head"><span class="sum-section-title">' + esc(t('secGuest')) + '</span>' +
      '<button type="button" class="sum-edit" data-act="step" data-n="5">' + esc(t('edit')) + '</button></div>' +
      '<div class="sum">' +
      sumRow(t('nameLabel'), esc(state.guest.name) + ' / ' + esc(state.guest.kana)) +
      sumRow(t('msgLabel'), esc(contactText(state.guest))) +
      sumRow(t('phoneLabel'), esc(state.guest.phone || '—')) +
      sumRow(t('arrivalLabel'), esc(state.guest.arrival || t('arrivalUndecided'))) +
      (state.guest.requests ? sumRow(t('requestsLabel'), nl2br(state.guest.requests)) : '') +
      '</div></div>' +

      '</div></div>' +

      '<div class="sum-section sum-price">' +
      '<div class="sum-section-head"><span class="sum-section-title">' + esc(t('secPrice')) + '</span></div>' +
      '<div class="sum">' +
      '<div class="sum-row small"><span class="sum-label">' + esc(pickLang(r).name) + '</span><span class="sum-value">' + esc(priceMain(c.roomTotal)) + ' <small class="sum-sub">' + esc(priceSub(c.roomTotal)) + '</small></span></div>' +
      (c.extraAdults > 0 ? '<div class="sum-row small"><span class="sum-label">' + esc(t('extraGuests')) + '</span><span class="sum-value">' + esc(priceMain(c.extraFee)) + ' <small class="sum-sub">' + esc(priceSub(c.extraFee)) + '</small></span></div>' : '') +
      (c.breakfastFee > 0 ? '<div class="sum-row small"><span class="sum-label">' + esc(t('breakfastShort')) + '</span><span class="sum-value">' + esc(priceMain(c.breakfastFee)) + ' <small class="sum-sub">' + esc(priceSub(c.breakfastFee)) + '</small></span></div>' : '') +
      '<div class="sum-row total"><span class="sum-label">' + esc(t('totalLabel')) + '</span>' +
      '<span class="sum-value">' + esc(priceMain(c.total)) + '<small>' + esc(priceSub(c.total)) + '</small></span></div>' +
      '</div>' +
      (state.opt.airport !== 'none' || state.opt.clinic !== 'none' ? '<p class="hint">' + esc(t('optionFeeNote')) + '</p>' : '') +
      '</div>' +

      '<div class="note" style="margin-top:16px">' + ICON.info + '<span>' + esc(t('submitNote')) + '</span></div>' +
      '</section>';
  }

  function sumRow(label, value) {
    return '<div class="sum-row"><span class="sum-label">' + esc(label) + '</span><span class="sum-value">' + value + '</span></div>';
  }
  function labelOfAirport(v) {
    return { round: t('transferRound'), pickup: t('transferPickup'), drop: t('transferDrop') }[v] || t('transferNone');
  }
  function labelOfClinic(v) {
    return { round: t('clinicRound'), one: t('clinicOne') }[v] || t('clinicNone');
  }

  function renderActions() {
    var backBtn = state.step > 1
      ? '<button type="button" class="btn btn-back" data-act="back" aria-label="' + esc(t('back')) + '">‹</button>' : '';
    if (state.step === 6) {
      var retry = !!(state.submitError && apiUrl());
      return '<div class="actions">' + backBtn +
        '<button type="button" class="btn btn-gold" data-act="submit"' + (state.sending ? ' disabled' : '') + '>' +
        (state.sending ? '<span class="spin"></span> ' + esc(t('sending')) : esc(t(retry ? 'retry' : 'submit'))) +
        '</button></div>';
    }
    return '<div class="actions">' + backBtn +
      '<button type="button" class="btn btn-primary" data-act="next">' + esc(t('next')) + ' ›</button></div>';
  }

  /* ----- Done ----- */
  function viewDone() {
    var b = state.completed;
    var r = null;
    if (b && b.room && b.room.id) {
      r = ROOMS.filter(function (x) { return x.id === b.room.id; })[0] || null;
    }
    return '<section class="done">' +
      '<div class="done-check"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg></div>' +
      '<h1 class="done-title">' + esc(t('doneTitle')) + '</h1>' +
      '<p class="done-sub">' + esc(t('doneSub')) + '</p>' +
      '<div class="done-no"><span>' + esc(t('doneNo')) + '</span><b>' + esc(b ? b.no : '') + '</b></div>' +
      '<div class="card" style="text-align:left">' +
      '<div class="sum">' +
      sumRow(t('secStay'), fmtDate(b.checkin) + ' → ' + fmtDate(b.checkout) + ' · ' + nightsText(b.nights)) +
      sumRow(t('secRoom'), esc(roomLabel(b))) +
      sumRow(t('secCare'), esc(careLabel(b))) +
      sumRow(t('totalLabel'), esc(priceMain(b.price.total)) + ' <small class="sum-sub">' + esc(priceSub(b.price.total)) + '</small>') +
      '</div>' +
      '<div class="note" style="margin-top:12px">' + ICON.info + '<span>' + esc(t('doneNote')) + '</span></div>' +
      (kakaoUrl() ? '<div class="contact-box" style="margin-top:10px">' + kakaoRow(t('doneKakaoSub')) + '</div>' : '') +
      '</div>' +
      '<div class="actions">' +
      '<button type="button" class="btn btn-primary" data-act="tab" data-tab="my">' + esc(t('viewBooking')) + '</button>' +
      '</div>' +
      '<button type="button" class="btn-sub" data-act="new">' + esc(t('newBooking')) + '</button>' +
      '</section>';
  }

  /* ----- My bookings ----- */
  function viewMy() {
    var list = bookings.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var head = '<div class="page-head"><p class="page-eyebrow">MY BOOKING</p>' +
      '<h1 class="page-title">' + esc(t('myTitle')) + '</h1>' +
      '<p class="page-lead">' + esc(t('myLead')) + '</p></div>';

    if (!list.length) {
      return head + '<div class="empty">' +
        '<div class="empty-icon">' + ICON.empty + '</div>' +
        '<p class="empty-title">' + esc(t('myEmptyTitle')) + '</p>' +
        '<p class="empty-sub">' + esc(t('myEmptySub')) + '</p>' +
        '<button type="button" class="btn btn-primary" style="max-width:240px;margin:0 auto" data-act="tab" data-tab="book">' + esc(t('myEmptyBtn')) + '</button>' +
        '</div>';
    }

    var cards = list.map(function (b) {
      var r = roomLabel(b);
      var care = careLabel(b);
      var st = b.status || 'new';
      var canCancel = st === 'new' || st === 'confirmed';
      return '<article class="bk">' +
        '<div class="bk-top"><span class="bk-no">' + esc(b.no) + '</span>' +
        '<span class="status status-' + st + '">' + esc(statusLabel(st)) + '</span></div>' +
        '<div class="bk-title">' + esc(r) + '</div>' +
        '<div class="bk-sub">' + fmtDate(b.checkin) + ' → ' + fmtDate(b.checkout) + ' · ' + nightsText(b.nights) + '</div>' +
        '<div class="bk-rows">' +
        '<div class="bk-row"><span>' + esc(t('secCare')) + '</span><b>' + esc(care) + '</b></div>' +
        '<div class="bk-row"><span>' + esc(t('guests')) + '</span><b>' + esc(t('guestsValue').replace('{a}', b.adults).replace('{c}', b.children)) + '</b></div>' +
        '<div class="bk-row"><span>' + esc(t('totalLabel')) + '</span><b>' + esc(priceMain(b.price.total)) + ' <span style="color:#c0a6a2">' + esc(priceSub(b.price.total)) + '</span></b></div>' +
        '</div>' +
        '<details><summary>' + esc(t('detail')) + '</summary>' +
        '<div class="admin-detail">' +
        '<div><b>' + esc(t('nameLabel')) + '</b> ' + esc(b.guest.name) + '</div>' +
        '<div><b>' + esc(t('contact')) + '</b> ' + esc(contactText(b.guest)) + '</div>' +
        '<div><b>' + esc(t('phoneLabel')) + '</b> ' + esc(b.guest.phone || '—') + '</div>' +
        '<div><b>' + esc(t('arrivalLabel')) + '</b> ' + esc(b.guest.arrival || t('arrivalUndecided')) + '</div>' +
        (b.guest.requests ? '<div><b>' + esc(t('requestsLabel')) + '</b><br>' + nl2br(b.guest.requests) + '</div>' : '') +
        '<div><b>' + esc(t('secOptions')) + '</b> ' + esc([b.opt.airport !== 'none' ? t('transferShort') + ' ' + labelOfAirport(b.opt.airport) : '', b.opt.clinic !== 'none' ? t('clinicShort') + ' ' + labelOfClinic(b.opt.clinic) : '', b.opt.breakfast ? t('breakfastShort') : ''].filter(Boolean).join(' · ') || t('transferNone')) + '</div>' +
        '</div></details>' +
        '<div class="bk-foot">' + (canCancel ?
          '<button type="button" class="btn btn-sm btn-ghost" data-act="cancel" data-no="' + esc(b.no) + '">' + esc(t('cancelAsk')) + '</button>' : '') +
        '</div></article>';
    }).join('');

    return head + cards + '<p class="hint" style="padding:4px 18px 10px">' + esc(t('deviceOnly')) + '</p>';
  }

  function statusLabel(st) {
    return {
      new: t('statusNew'), confirmed: t('statusConfirmed'), fixed: t('statusFixed'),
      cancelled: t('statusCancelled'), cancel_requested: t('statusCancelRequested')
    }[st] || st;
  }

  /* ----- Hotel info ----- */
  function viewInfo() {
    return '<section class="info-hero">' +
      '<span class="h-tag">' + esc(t('infoTag')) + '</span>' +
      '<h2>' + esc(t('infoName')) + '</h2>' +
      '<p>' + esc(t('infoTagline')) + '</p>' +
      '<div class="stars">' + esc(t('infoStars')) + '</div>' +
      '</section>' +

      '<div class="wrap"><div class="info-grid">' +
      infoItem(t('iCheckin'), t('iCheckinV')) +
      infoItem(t('iCheckout'), t('iCheckoutV')) +
      infoItem(t('iRooms'), t('iRoomsV')) +
      infoItem(t('iAirport'), t('iAirportV')) +
      '</div></div>' +

      '<section class="card"><h3 class="h3">' + esc(t('accessTitle')) + '</h3>' +
      '<ul class="access-list">' +
      accessRow(ICON.plane, t('accAirport'), t('accAirportD')) +
      accessRow(ICON.route, t('accDongnae'), t('accDongnaeD')) +
      accessRow(ICON.route, t('accNampo'), t('accNampoD')) +
      accessRow(ICON.train, t('accSubway'), t('accSubwayD')) +
      accessRow(ICON.bus, t('accBus'), t('accBusD')) +
      accessRow(ICON.train, t('accMulgem'), t('accMulgemD')) +
      '</ul>' +
      '<p class="hint">' + esc(t('accNote')) + ' · ' + esc(HOTEL.address[state.lang]) + '</p>' +
      '<a class="contact-link" href="' + HOTEL.mapUrl + '" target="_blank" rel="noopener" style="margin-top:10px">' +
      '<span class="ico">' + ICON.pin + '</span><span>' + esc(t('mapLink')) + '</span><span class="arrow">' + ICON.arrow + '</span></a>' +
      '</section>' +

      '<section class="card"><h3 class="h3">' + esc(t('facilitiesTitle')) + '</h3>' +
      '<div class="facility-list">' +
      [t('fac1'), t('fac2'), t('fac3'), t('fac4'), t('fac5'), t('fac6')].map(function (f) {
        return '<span class="pill">' + esc(f) + '</span>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><h3 class="h3">' + esc(t('aboutTitle')) + '</h3>' +
      '<p class="sub">' + esc(t('aboutText')) + '</p></section>' +

      '<section class="card"><h3 class="h3">' + esc(t('contactTitle')) + '</h3>' +
      '<div class="contact-box">' +
      '<a class="contact-link" href="tel:' + HOTEL.telHref + '">' +
      '<span class="ico">' + ICON.phone + '</span><span>' + esc(t('callHotel')) + '<small>' + esc(t('callHotelSub')) + '</small></span><span class="arrow">' + ICON.arrow + '</span></a>' +
      '<a class="contact-link" href="mailto:' + HOTEL.email + '">' +
      '<span class="ico">' + ICON.mail + '</span><span>' + esc(t('emailHotel')) + '<small>' + esc(t('emailHotelSub')) + '</small></span><span class="arrow">' + ICON.arrow + '</span></a>' +
      kakaoRow() + instaRow() +
      '</div>' +
      '<button type="button" class="btn btn-ghost" style="margin-top:10px" id="installBtn" data-act="install" hidden>' + esc(t('install')) + '</button>' +
      '</section>' +

      '<div class="footer">' + esc(t('footerNote')) +
      '<div class="links">' +
      (kakaoUrl() ? '<a href="' + esc(kakaoUrl()) + '" target="_blank" rel="noopener">' + esc(t('linkKakao')) + '</a>' : '') +
      (CONTACT.instagram ? '<a href="' + esc(CONTACT.instagram) + '" target="_blank" rel="noopener">' + esc(t('linkInsta')) + '</a>' : '') +
      '<button type="button" data-act="admin">' + esc(t('adminLink')) + '</button>' +
      '<a href="' + HOTEL.mapUrl + '" target="_blank" rel="noopener" style="font-size:10.5px;color:#6d7b8b">Google Maps</a></div>' +
      '</div>';
  }

  function infoItem(k, v) {
    return '<div class="info-item"><div class="k">' + esc(k) + '</div><div class="v">' + esc(v) + '</div></div>';
  }
  function accessRow(ico, title, desc) {
    return '<li><span class="access-ico">' + ico + '</span><span><b>' + esc(title) + '</b><span>' + esc(desc) + '</span></span></li>';
  }

  /* ----- Admin (Korean) ----- */
  function viewAdmin() {
    var A = ADMIN_TX;
    var list = adminList();
    var counts = { new: 0, confirmed: 0, fixed: 0, cancelled: 0 };
    list.forEach(function (b) {
      var s = b.status || 'new';
      if (s === 'cancel_requested') counts.new++;
      else if (counts[s] != null) counts[s]++;
    });

    var stats = '<div class="admin-stats">' +
      '<div class="admin-stat"><b>' + counts.new + '</b><span>' + A.statNew + '</span></div>' +
      '<div class="admin-stat"><b>' + counts.confirmed + '</b><span>' + A.statConfirmed + '</span></div>' +
      '<div class="admin-stat"><b>' + counts.fixed + '</b><span>' + A.statFixed + '</span></div>' +
      '<div class="admin-stat"><b>' + counts.cancelled + '</b><span>' + A.statCancelled + '</span></div>' +
      '</div>';

    var sorted = list.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    var cards = sorted.length ? sorted.map(adminCard).join('') : '<div class="admin-empty">' + A.empty + '</div>';
    var modeChip = apiUrl() ? '<span class="mode">' + A.modeSheet + '</span>' : '<span class="badge">' + A.modeLocal + '</span>';

    return '<div class="admin-bar"><h2>' + A.title + '</h2>' + modeChip +
      '<button type="button" data-act="tab" data-tab="book">' + A.back + '</button></div>' +
      '<div class="admin-wrap">' +
      '<div class="admin-note">' + A.note + '</div>' +
      stats +
      '<div class="admin-tools">' +
      '<button type="button" class="btn btn-sm btn-primary" data-act="admcsv">' + A.csv + '</button>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-act="admrefresh">' + (remote.loading ? A.syncing : A.refresh) + '</button>' +
      '</div>' +
      '<div class="admin-card">' +
      '<div class="top"><b style="font-size:12px">' + A.webhook + '</b>' +
      (apiUrl() ? '<span class="status status-fixed" style="margin-left:auto">' + A.connected + '</span>' : '<span class="status status-new" style="margin-left:auto">' + A.localMode + '</span>') + '</div>' +
      '<div style="height:9px"></div>' +
      '<input type="url" id="apiUrl" placeholder="' + A.webhookPh + '" value="' + esc(settings.api) + '">' +
      '<div class="admin-tools" style="margin-bottom:0">' +
      '<button type="button" class="btn btn-sm btn-primary" data-act="admsave">' + A.save + '</button>' +
      '<button type="button" class="btn btn-sm btn-ghost" data-act="admtest">' + A.test + '</button>' +
      '</div>' +
      '<div class="admin-detail" style="margin-top:9px">' + A.webhookNote + '</div>' +
      (remote.error ? '<div class="admin-detail" style="margin-top:8px;color:#a83a3a">' + esc(A.syncFail + remote.error) + '</div>' : '') +
      (remote.lastSync ? '<div class="admin-detail" style="margin-top:8px">' + A.lastSync + ' ' + fmtDateTime(remote.lastSync) + ' · ' + list.length + A.rows + '</div>' : '') +
      '</div>' +
      cards +
      '</div>';
  }

  function adminCard(b) {
    var A = ADMIN_TX;
    var r = b.room ? (b.room.name.ko || b.room.name.ja) : '—';
    var care = b.care ? (b.care.title.ko || b.care.title.ja) : '—';
    var st = b.status || 'new';
    var opts = [b.opt.airport !== 'none' ? '공항 ' + ({ round: '왕복', pickup: '도착', drop: '출발' }[b.opt.airport] || b.opt.airport) : '',
      b.opt.clinic !== 'none' ? '클리닉 ' + ({ round: '왕복', one: '편도' }[b.opt.clinic] || b.opt.clinic) : '',
      b.opt.breakfast ? '조식' : ''].filter(Boolean).join(' · ') || '—';

    return '<div class="admin-card">' +
      '<div class="top"><span class="no">' + esc(b.no) + '</span>' +
      '<span class="status status-' + st + '">' + (A['s' + cap(st)] || st) + '</span>' +
      '<span class="date">' + fmtDateTime(b.createdAt) + '</span></div>' +
      '<div class="who">' + esc(b.guest.name) + ' <span style="font-weight:500;color:#6d7b8b;font-size:11px">' + esc(b.guest.kana) + '</span></div>' +
      '<div class="what">' + fmtDateShort(b.checkin) + '–' + fmtDateShort(b.checkout) + ' · ' + b.nights + '박 · 성인 ' + b.adults + ' · 아동 ' + b.children + ' · ' + esc(r) + '</div>' +
      '<div class="what">' + esc(care) + '</div>' +
      '<div class="money">' + krw(b.price.total) + '</div>' +
      '<select data-act="admstatus" data-no="' + esc(b.no) + '" aria-label="' + A.statusLabel + '">' +
      statusOption('new', st) + statusOption('confirmed', st) + statusOption('fixed', st) +
      statusOption('cancel_requested', st) + statusOption('cancelled', st) +
      '</select>' +
      '<details><summary>' + A.detail + '</summary><div class="admin-detail">' +
      '<div><b>' + A.contact + '</b> ' + esc(contactText(b.guest)) + '</div>' +
      '<div><b>' + A.guest + '</b> ' + esc(b.guest.phone || '—') + ' · ' + A.arrival + ' ' + esc(b.guest.arrival || '미정') + '</div>' +
      '<div><b>' + A.options + '</b> ' + esc(opts) + '</div>' +
      '<div><b>' + A.price + '</b> ' + (b.price.roomTotal ? ('객실 ' + krw(b.price.roomTotal) + (b.price.extraFee ? ' + 추가 ' + krw(b.price.extraFee) : '') + (b.price.breakfastFee ? ' + 조식 ' + krw(b.price.breakfastFee) : '') + ' = ') : '') + krw(b.price.total) + '</div>' +
      (b.guest.requests ? '<div><b>' + A.req + '</b><br>' + nl2br(b.guest.requests) + '</div>' : '') +
      '</div></details>' +
      '</div>';
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function statusOption(v, cur) {
    var A = ADMIN_TX;
    var label = { new: A.sNew, confirmed: A.sConfirmed, fixed: A.sFixed, cancelled: A.sCancelled, cancel_requested: A.sCancelRequested }[v];
    return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + label + '</option>';
  }

  /* ---------------- Actions ---------------- */
  function setStep(n) {
    state.step = Math.max(1, Math.min(6, n));
    state.errors = {};
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function nextStep() {
    if (state.step === 1) {
      if (!(nightsOf(state.checkin, state.checkout) >= 1)) {
        showToast(t('toastDates'));
        return;
      }
    }
    if (state.step === 2) {
      if (!state.care) { showToast(t('toastCarePick')); return; }
    }
    if (state.step === 3) {
      if (!state.room) { showToast(t('toastRoomPick')); return; }
      if (!roomFits(roomObj())) { showToast(t('toastRoomReset')); return; }
    }
    if (state.step === 5) {
      if (!validateGuest()) return;
    }
    setStep(state.step + 1);
  }

  function validateGuest() {
    var g = state.guest, er = {};
    if (!g.name.trim()) er.name = t('errName');
    if (!g.kana.trim()) er.kana = t('errKana');
    var msgOk = g.messenger === 'Email' ? !!g.email.trim() : !!(g.msgId.trim() || g.email.trim());
    if (!msgOk) er.contact = t('errContact');
    if (g.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g.email.trim())) er.email = t('errEmail');
    if (!g.phone.trim()) er.phone = t('errPhone');
    if (!state.agree) er.agree = t('errConsent');
    state.errors = er;
    if (Object.keys(er).length) {
      render();
      var first = document.querySelector('.field.is-error, .check-row.is-error');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  }

  function makeBooking() {
    var c = calc(), r = c.room, care = careObj();
    var no;
    var attempts = 0;
    do {
      no = 'SC-' + todayISO().slice(2).replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000));
      attempts++;
    } while (bookings.some(function (b) { return b.no === no; }) && attempts < 20);

    return {
      no: no,
      createdAt: new Date().toISOString(),
      lang: state.lang,
      checkin: state.checkin,
      checkout: state.checkout,
      nights: c.nights,
      adults: state.adults,
      children: state.children,
      care: care ? { id: care.id, title: care.ja.title, titleKo: care.ko.title } : null,
      room: r ? { id: r.id, name: { ja: r.ja.name, ko: r.ko.name }, rate: r.rate } : null,
      opt: { airport: state.opt.airport, clinic: state.opt.clinic, breakfast: state.opt.breakfast },
      price: { roomTotal: c.roomTotal, extraFee: c.extraFee, breakfastFee: c.breakfastFee, total: c.total },
      guest: {
        name: state.guest.name.trim(), kana: state.guest.kana.trim(),
        messenger: state.guest.messenger,
        msgId: state.guest.msgId.trim(),
        email: state.guest.email.trim(),
        phone: state.guest.phone.trim(), arrival: state.guest.arrival,
        requests: state.guest.requests.trim()
      },
      status: 'new'
    };
  }

  function submitBooking() {
    if (!state.room) { showToast(t('toastRoomPick')); setStep(3); return; }
    if (!validateGuest()) {
      state.step = 5;
      render();
      var firstErr = document.querySelector('.field.is-error, .check-row.is-error');
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var b = makeBooking();

    /* 접수처가 없거나 설정되지 않았으면 완료처럼 보이게 하지 않는다.
       입력값은 그대로 두고, 이 화면에서 안내만 한다. */
    if (!apiUrl()) {
      state.submitError = 'no_endpoint';
      saveDraft();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    state.sending = true;
    state.submitError = '';
    render();

    apiPost({ action: 'booking', booking: b }).then(function (res) {
      state.sending = false;
      if (res && res.ok) {
        bookings.push(b);
        saveJSON(LS.bookings, bookings);
        clearDraft();
        state.completed = b;
        state.submitError = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      state.submitError = (res && res.error) || 'unknown';
      saveDraft();
      render();
      showToast(t('sendFailTitle'));
    }).catch(function (e) {
      state.sending = false;
      state.submitError = String((e && e.message) || e);
      saveDraft();
      render();
      showToast(t('sendFailTitle'));
    });
  }

  /* ----- 작성 중 값 보관 (접수 실패·준비 중일 때 잃지 않도록) ----- */
  function saveDraft() {
    saveJSON(LS.draft, {
      checkin: state.checkin, checkout: state.checkout,
      adults: state.adults, children: state.children,
      care: state.care, room: state.room, opt: state.opt,
      guest: state.guest, agree: state.agree,
      at: new Date().toISOString()
    });
  }
  function clearDraft() {
    try { localStorage.removeItem(LS.draft); } catch (e) {}
  }
  function loadDraft() {
    var d = loadJSON(LS.draft, null);
    if (!d || !d.guest || !d.guest.name) return;
    state.guest = d.guest;
    if (!state.guest.messenger) state.guest.messenger = DEFAULT_MSG[state.lang] || 'LINE';
    if (d.checkin) state.checkin = d.checkin;
    if (d.checkout) state.checkout = d.checkout;
    if (d.adults) state.adults = d.adults;
    if (d.children != null) state.children = d.children;
    if (d.care) state.care = d.care;
    if (d.room) state.room = d.room;
    if (d.opt) state.opt = d.opt;
    state.agree = !!d.agree;
  }

  /* ----- Google Sheets (Apps Script web app) bridge ----- */
  function apiGet(params) {
    var url = apiUrl();
    if (!url) return Promise.reject(new Error('no url'));
    var q = Object.keys(params || {}).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + q, { method: 'GET', redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }

  function apiPost(payload) {
    var url = apiUrl();
    if (!url) return Promise.reject(new Error('no url'));
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); });
  }

  /* 병원·호텔 안내 문구 — 설정 시트 값을 사이트 문구에 반영 (빈 언어는 한국어 값 사용) */
  function loadSiteInfo() {
    if (!apiUrl()) return;
    apiGet({ action: 'site' }).then(function (res) {
      if (res && res.ok && res.site) {
        applySite(res.site);
        render();
      }
    }).catch(function () {});
  }

  function applySite(site) {
    var keys = ['clinicName', 'clinicWhere', 'clinicHours'];
    ['ko', 'ja', 'zh', 'en'].forEach(function (lang) {
      if (!TX[lang]) return;
      keys.forEach(function (k) {
        var v = site[k] && (site[k][lang] || site[k].ko);
        if (v) TX[lang][k] = v;
      });
    });
  }

  function refreshRemote(silent) {
    if (!apiUrl()) { remote.bookings = null; remote.error = null; remote.loading = false; return; }
    remote.loading = true;
    if (!silent) render();
    apiGet({ action: 'list' }).then(function (res) {
      if (res && res.ok && Array.isArray(res.bookings)) {
        remote.bookings = res.bookings;
        remote.error = null;
        remote.lastSync = new Date().toISOString();
      } else {
        remote.error = (res && res.error) || 'invalid response';
      }
      remote.loading = false;
      render();
    }).catch(function (e) {
      remote.error = String((e && e.message) || e);
      remote.loading = false;
      render();
      if (!silent) showToast(ADMIN_TX.syncFail + remote.error);
    });
  }

  function syncBooking(b) {
    if (!apiUrl()) return;
    apiPost({ action: 'booking', booking: b }).then(function (res) {
      b.synced = !!(res && res.ok);
      saveJSON(LS.bookings, bookings);
      if (!b.synced) showToast(ADMIN_TX.syncFail + ((res && res.error) || ''));
      if (state.view === 'admin') refreshRemote(true);
    }).catch(function (e) {
      b.synced = false;
      saveJSON(LS.bookings, bookings);
      showToast(ADMIN_TX.syncFail + String((e && e.message) || e));
    });
  }

  function changeStatus(no, status) {
    var local = bookings.filter(function (x) { return x.no === no; })[0];
    if (local) {
      local.status = status;
      saveJSON(LS.bookings, bookings);
    }
    if (apiUrl()) {
      if (remote.bookings) {
        remote.bookings = remote.bookings.map(function (x) {
          return x.no === no ? Object.assign({}, x, { status: status }) : x;
        });
      }
      render();
      apiPost({ action: 'status', no: no, status: status }).then(function (res) {
        if (!(res && res.ok)) showToast(ADMIN_TX.syncFail + ((res && res.error) || ''));
        refreshRemote(true);
      }).catch(function (e) {
        showToast(ADMIN_TX.syncFail + String((e && e.message) || e));
      });
      return;
    }
    render();
  }

  function csvEscape(v) {
    if (v == null) return '';
    var s = String(v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  var AIRPORT_KO = { none: '없음', round: '왕복', pickup: '도착', drop: '출발' };
  var CLINIC_KO = { none: '없음', round: '왕복', one: '편도' };
  var STATUS_KO = { new: '신규', confirmed: '확인', fixed: '확정', cancel_requested: '취소요청', cancelled: '취소' };

  function exportCSV() {
    var head = ['예약번호', '접수일시', '언어', '진료/패키지', '객실', '체크인', '체크아웃', '숙박', '성인', '아동', '공항픽업', '클리닉픽업', '조식', '이름', '후리가나', '메신저', '메신저ID', '이메일', '전화', '도착예정', '요청사항', '합계', '상태'];
    var rows = adminList().map(function (b) {
      return [
        b.no, fmtDateTime(b.createdAt), langCode(b.lang),
        b.care ? (b.care.titleKo || b.care.title || '') : '',
        b.room ? b.room.name.ko : '', b.checkin, b.checkout, b.nights, b.adults, b.children,
        AIRPORT_KO[b.opt.airport] || '', CLINIC_KO[b.opt.clinic] || '', b.opt.breakfast ? 'Y' : 'N',
        b.guest.name, b.guest.kana, b.guest.messenger, b.guest.msgId, b.guest.email, b.guest.phone, b.guest.arrival, b.guest.requests,
        b.price.total, STATUS_KO[b.status] || b.status
      ].map(csvEscape).join(',');
    }).join('\r\n');

    var csv = '\ufeff' + head.join(',') + '\r\n' + rows;
    try {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'benikea-bookings-' + todayISO() + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showToast(ADMIN_TX.exported);
    } catch (e) {
      showToast('CSV error');
    }
  }

  /* ---------------- Events ---------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    /* 담당 비서 교체 패널 밖을 누르면 패널을 접는다 */
    if (window.SOOMascots && window.SOOMascots.closePicker) {
      var inside = e.target.closest && e.target.closest('.assistant');
      if (!inside) window.SOOMascots.closePicker();
    }
    if (!el) return;
    if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
    var act = el.dataset.act;

    if (act === 'lang') {
      state.lang = el.dataset.lang;
      if (!state.guest.msgId) state.guest.messenger = DEFAULT_MSG[state.lang] || state.guest.messenger;
      try { localStorage.setItem(LS.lang, state.lang); } catch (err) {}
      render();
      return;
    }

    if (act === 'msgr') {
      state.guest.messenger = el.dataset.v;
      state.errors = {};
      render();
      return;
    }

    if (act === 'tab') {
      state.view = el.dataset.tab;
      if (state.view === 'book' && state.completed) { /* keep done screen */ }
      render();
      try { history.replaceState(null, '', '#' + state.view); } catch (e1) {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (act === 'startbook') { goBook(); return; }
    if (act === 'carebook') { goBook(el.dataset.care); return; }
    if (act === 'scroll') { scrollToSection(el.dataset.target); return; }

    if (act === 'mascot') { onMascotTap(el.dataset.mid, e); return; }
    if (act === 'mascot-action') { onMascotAction(el.dataset.mid); return; }
    if (act === 'mascot-bubble-close') {
      if (window.SOOMascots && window.SOOMascots.hideBubble) window.SOOMascots.hideBubble(el.dataset.mid);
      return;
    }
    if (act === 'assistant-switch') {
      if (window.SOOMascots && window.SOOMascots.togglePicker) window.SOOMascots.togglePicker();
      return;
    }
    if (act === 'assistant-pick') {
      var pickM = window.SOOMascots && window.SOOMascots.get(el.dataset.mid);
      if (pickM && pickM.tone) paintTone(pickM.tone, e);
      if (window.SOOMascots && window.SOOMascots.pick) window.SOOMascots.pick(el.dataset.mid);
      return;
    }
    if (act === 'mascot-hide') { if (window.SOOMascots) window.SOOMascots.setHidden(true); return; }
    if (act === 'mascot-show') {
      if (window.SOOMascots) window.SOOMascots.setHidden(false);
      return;
    }

    if (act === 'next') { nextStep(); return; }
    if (act === 'back') { setStep(state.step - 1); return; }

    if (act === 'step') {
      var n = parseInt(el.dataset.n, 10);
      if (n >= 1 && n <= 6) setStep(n);
      return;
    }

    if (act === 'count') {
      var k = el.dataset.k, d = parseInt(el.dataset.d, 10);
      var min = k === 'adults' ? 1 : 0;
      var next = Math.max(min, Math.min(6, state[k] + d));
      if (next === state[k]) return;
      state[k] = next;
      var r0 = roomObj();
      if (r0 && !roomFits(r0)) {
        state.room = null;
        showToast(t('toastRoomReset'));
      }
      render();
      return;
    }

    if (act === 'care') {
      state.care = el.dataset.id;
      if (state.care === 'stay') state.opt.clinic = 'none';
      render();
      return;
    }

    if (act === 'filter') {
      state.filter = el.dataset.v;
      render();
      return;
    }

    if (act === 'room') {
      if (el.dataset.off) { showToast(t('over')); return; }
      state.room = el.dataset.id;
      render();
      return;
    }

    if (act === 'seg') {
      var kk = el.dataset.k, vv = el.dataset.v;
      if (el.disabled) return;
      state.opt[kk] = vv;
      render();
      return;
    }

    if (act === 'toggle') {
      var key = el.dataset.k;
      if (key === 'agree') state.agree = !state.agree;
      else state.opt[key] = !state.opt[key];
      render();
      return;
    }

    if (act === 'submit') { submitBooking(); return; }

    if (act === 'new') {
      state.completed = null;
      state.step = 1;
      state.care = null;
      state.opt.clinic = 'none';
      state.guest = { name: '', kana: '', messenger: DEFAULT_MSG[state.lang] || 'LINE', msgId: '', email: '', phone: '', arrival: '', requests: '' };
      state.agree = false;
      state.errors = {};
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (act === 'cancel') {
      var no = el.dataset.no;
      var bk = bookings.filter(function (x) { return x.no === no; })[0];
      if (bk && (bk.status === 'new' || bk.status === 'confirmed')) {
        bk.status = 'cancel_requested';
        saveJSON(LS.bookings, bookings);
        if (apiUrl()) {
          apiPost({ action: 'cancel_request', no: no }).catch(function () {});
        }
        render();
        showToast(t('cancelDone'));
      }
      return;
    }

    if (act === 'admin') {
      location.href = './admin.html';
      return;
    }

    if (act === 'admcsv') { exportCSV(); return; }
    if (act === 'admrefresh') {
      if (!apiUrl()) { render(); showToast(ADMIN_TX.localMode); return; }
      refreshRemote(false);
      return;
    }

    if (act === 'admsave') {
      var input = document.getElementById('apiUrl');
      settings.api = input ? input.value.trim() : '';
      saveJSON(LS.settings, settings);
      showToast(ADMIN_TX.saved);
      if (apiUrl()) refreshRemote(false);
      else { remote.bookings = null; remote.error = null; render(); }
      return;
    }

    if (act === 'admtest') {
      var inp = document.getElementById('apiUrl');
      if (inp) settings.api = inp.value.trim();
      saveJSON(LS.settings, settings);
      if (!settings.api) { showToast(ADMIN_TX.testFail + 'URL'); return; }
      showToast(ADMIN_TX.syncing);
      apiGet({ action: 'ping' }).then(function (r) {
        if (r && r.ok) {
          showToast(ADMIN_TX.testOk);
          refreshRemote(true);
        } else {
          showToast(ADMIN_TX.testFail + ((r && r.error) || 'invalid response'));
        }
      }).catch(function (e) {
        showToast(ADMIN_TX.testFail + String((e && e.message) || e));
      });
      return;
    }

    if (act === 'install') {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt = null;
      } else {
        showToast(t('installHint'));
      }
      return;
    }
  });

  // Status select (change event)
  document.addEventListener('change', function (e) {
    var el = e.target;

    if (el.matches('[data-act="admstatus"]')) {
      changeStatus(el.dataset.no, el.value);
      return;
    }

    if (el.matches('[data-act="date"]')) {
      var k = el.dataset.k;
      var val = el.value;
      if (!val) return;
      if (k === 'checkin') {
        state.checkin = val;
        if (nightsOf(state.checkin, state.checkout) < 1) state.checkout = addDays(val, 1);
      } else {
        state.checkout = val;
        if (nightsOf(state.checkin, state.checkout) < 1) {
          showToast(t('toastDates'));
          state.checkout = addDays(state.checkin, 1);
        }
      }
      render();
      return;
    }

    if (el.matches('[data-g]')) {
      state.guest[el.dataset.g] = el.value;
      return;
    }

    if (el.matches('#apiUrl')) {
      settings.api = el.value.trim();
      saveJSON(LS.settings, settings);
      return;
    }
  });

  // Text inputs (no re-render)
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.matches('[data-g]')) {
      state.guest[el.dataset.g] = el.value;
      // clear field error while typing
      var field = el.closest('.field');
      if (field && field.classList.contains('is-error')) {
        field.classList.remove('is-error');
        var err = field.querySelector('.err');
        if (err) err.remove();
        if (state.errors && state.errors[el.dataset.g]) delete state.errors[el.dataset.g];
      }
    }
  });

  // Keyboard support for custom checkboxes
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act="toggle"]')) {
      e.preventDefault();
      e.target.click();
    }
  });

  /* ---------------- PWA ---------------- */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.getElementById('installBtn');
    if (btn) btn.hidden = false;
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
    });
  }

  /* ---------------- Boot ---------------- */
  try {
    var qp = new URLSearchParams(location.search);
    var qlang = qp.get('lang');
    if (qlang && ['ja', 'zh', 'en', 'ko'].indexOf(qlang) > -1) {
      state.lang = qlang;
      if (!state.guest.msgId) state.guest.messenger = DEFAULT_MSG[qlang];
      try { localStorage.setItem(LS.lang, qlang); } catch (e2) {}
    }
    var h = String(location.hash || '').replace('#', '');
    if (h === 'admin') { location.replace('./admin.html'); return; }
    if (h === 'book' || h === 'my' || h === 'info') state.view = h;
    else if (h === 'care' || h === 'route' || h === 'rooms') state.view = 'home';
  } catch (e3) {}

  loadDraft();

  render();

  /* 마스코트: assets/mascots.js — 여기서 한 번만 불러오면 끝. */
  if (window.SOOMascots) {
    window.SOOMascots.mount({
      root: document.getElementById('mascots'),
      lang: state.lang,
      onTap: function () {}
    });
    updateMascots();
    var h0 = String(location.hash || '').replace('#', '');
    if (h0 === 'care' || h0 === 'route' || h0 === 'rooms') {
      setTimeout(function () { scrollToSection(h0); }, 350);
    }
  }

  if (apiUrl()) loadSiteInfo();
})();
