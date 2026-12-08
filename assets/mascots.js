/* ============================================================
   SooCare — 마스코트 레이어 (교체형)
   ------------------------------------------------------------
   ★ 캐릭터를 바꾸고 싶을 때: 아래 MASCOTS 배열에서 그 캐릭터의
     imgSrc 값에 이미지 경로만 넣으면 끝입니다.
       imgSrc: 'assets/mascots/pink.png'
     imgSrc 가 비어 있으면 내장 기본 SVG 모찌가 그려집니다.
     (권장 크기 128×128 PNG 또는 SVG, 투명 배경)

     - name    : 접근성 라벨(언어별)
     - messages: 말풍선 문구(언어별 배열, 무작위로 하나씩 표시)
     - action  : 클릭했을 때 할 일
                 { type:'book', care:'dental' }  → 해당 케어로 예약 열기
                 { type:'scroll', target:'care' } → 해당 섹션으로 이동
     - color   : 말풍선·그림자 색조
     - size    : 화면에서의 크기(px)
     - x       : 가로 위치(%)
     - delay   : 움직임 시작 시간(초) — 겹치지 않게 조금씩 다르게
     - dur     : 한 바퀴 움직이는 시간(초)
   ============================================================ */
(function (global) {
  'use strict';

  var MASCOTS = [
    {
      id: 'pink',
      imgSrc: '',
      color: '#f5a3b6',
      size: 40,
      x: 8,
      label: { ko: '핑크 모찌', ja: 'ピンクもち', zh: '粉红麻薯', en: 'Pink mochi' },
      messages: {
        ko: ['안녕! 같이 예약해요', '여기 여기, 눌러 봐요'],
        ja: ['こんにちは！いっしょに予約', 'ここだよ、押してみて'],
        zh: ['你好！一起预订吧', '这里这里，点我'],
        en: ['Hi! Let’s book together', 'Here, tap me']
      },
      action: { type: 'scroll', target: 'care' },
      delay: 2.8,
      dur: 12
    },
    {
      id: 'cat',
      imgSrc: '',
      color: '#e8b184',
      size: 56,
      x: 23,
      label: { ko: '고양이 모찌', ja: 'ねこもち', zh: '猫咪麻薯', en: 'Cat mochi' },
      messages: {
        ko: ['냐~ 치과 상담은 여기', '귀 쫑긋! 준비됐어요'],
        ja: ['にゃ〜 歯科はこちら', '耳ピン！準備できたよ'],
        zh: ['喵～牙科在这里', '耳朵竖起，准备好啦'],
        en: ['Meow — dental is here', 'Ears up, ready!']
      },
      action: { type: 'book', care: 'dental' },
      delay: 0,
      dur: 15
    },
    {
      id: 'tooth',
      imgSrc: '',
      color: '#f07167',
      size: 52,
      x: 41,
      label: { ko: '치카 모찌', ja: 'シカもち', zh: '小牙麻薯', en: 'Toothy mochi' },
      messages: {
        ko: ['치카치카, 반짝반짝', '심미·임플란트 상담 여기요'],
        ja: ['しゅっしゅ、ぴかぴか', '審美・インプラントはこちら'],
        zh: ['刷刷牙，亮晶晶', '美学·种植咨询在这里'],
        en: ['Brush brush, sparkle', 'Aesthetic & implants here']
      },
      action: { type: 'book', care: 'dental' },
      delay: 1.4,
      dur: 13.5
    },
    {
      id: 'drop',
      imgSrc: '',
      color: '#8fc9e8',
      size: 50,
      x: 59,
      label: { ko: '세럼 모찌', ja: 'セラムもち', zh: '精华麻薯', en: 'Serum mochi' },
      messages: {
        ko: ['촉촉, 피부 상담 할까요?', '한 방울이면 충분해요'],
        ja: ['しっとり、美容はいかが？', '一滴で十分だよ'],
        zh: ['水润润，要做皮肤咨询吗？', '一滴就够啦'],
        en: ['Glow glow — skin care?', 'One drop is enough']
      },
      action: { type: 'book', care: 'beauty' },
      delay: 3.6,
      dur: 16
    },
    {
      id: 'cloud',
      imgSrc: '',
      color: '#ddc6a0',
      size: 58,
      x: 78,
      label: { ko: '구름 모찌', ja: 'くももち', zh: '云朵麻薯', en: 'Cloud mochi' },
      messages: {
        ko: ['둥실둥실, 푹 쉬어요', '조용한 객실 보러 갈까요?'],
        ja: ['ふわふわ、ゆっくり休んで', '静かな客室を見に行こう'],
        zh: ['飘呀飘，好好休息', '去看看安静的客房吧'],
        en: ['Float float, rest well', 'Shall we see the quiet rooms?']
      },
      action: { type: 'scroll', target: 'rooms' },
      delay: 4.8,
      dur: 17.5
    }
  ];

  /* ---------- 기본 캐릭터 그림 (imgSrc 가 없을 때만 사용) ----------
     눈 두 개는 .mo-eye — CSS에서 깜빡입니다.                     */
  var ART = {
    pink:
      '<svg viewBox="0 0 64 64" class="mo mo-pink" aria-hidden="true">' +
        '<ellipse cx="32" cy="58" rx="14" ry="3" fill="#d98fa1" opacity=".16"/>' +
        '<path d="M32 24c0-4.2 3.2-7.2 7.6-7.4-.4 4.6-3.3 7.3-7.6 7.4z" fill="#a8d9b8" stroke="#7dbb98" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M32 25.5c-.2-3.6-1.8-6.2-4.6-8" fill="none" stroke="#7dbb98" stroke-width="1.4" stroke-linecap="round"/>' +
        '<circle cx="32" cy="40" r="16.5" fill="#ffd9e1" stroke="#f3b3c4" stroke-width="2.4"/>' +
        '<ellipse cx="23.5" cy="42.5" rx="3" ry="1.8" fill="#ff9fb2" opacity=".75"/>' +
        '<ellipse cx="40.5" cy="42.5" rx="3" ry="1.8" fill="#ff9fb2" opacity=".75"/>' +
        '<ellipse class="mo-eye" cx="27" cy="38.5" rx="1.9" ry="2.3" fill="#5b4038"/>' +
        '<ellipse class="mo-eye" cx="37" cy="38.5" rx="1.9" ry="2.3" fill="#5b4038"/>' +
        '<path d="M30.4 43.2c.5.8 1.1 1.2 1.6 1.2s1.1-.4 1.6-1.2" fill="none" stroke="#8c5d64" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>',
    cat:
      '<svg viewBox="0 0 64 64" class="mo mo-cat" aria-hidden="true">' +
        '<ellipse cx="32" cy="58" rx="16" ry="3.2" fill="#c08352" opacity=".16"/>' +
        '<path d="M18.5 29.5 15 14.8c-.4-1.6 1.4-2.7 2.7-1.7l11 8.2" fill="#fff0dc" stroke="#e9bb8d" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M45.5 29.5 49 14.8c.4-1.6-1.4-2.7-2.7-1.7l-11 8.2" fill="#fff0dc" stroke="#e9bb8d" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M17.2 22.4 15.4 15.8l5.6 4.1z" fill="#ffcbbb"/>' +
        '<path d="M46.8 22.4l1.8-6.6-5.6 4.1z" fill="#ffcbbb"/>' +
        '<path d="M12 45.5c0-11.6 8.9-20.2 20-20.2s20 8.6 20 20.2c0 6.6-6.6 10-20 10s-20-3.4-20-10z" fill="#fff0dc" stroke="#e9bb8d" stroke-width="2.4"/>' +
        '<ellipse cx="22.5" cy="44" rx="3.2" ry="1.9" fill="#ffb9a6" opacity=".8"/>' +
        '<ellipse cx="41.5" cy="44" rx="3.2" ry="1.9" fill="#ffb9a6" opacity=".8"/>' +
        '<ellipse class="mo-eye" cx="26.2" cy="39.4" rx="2" ry="2.5" fill="#5b4038"/>' +
        '<ellipse class="mo-eye" cx="37.8" cy="39.4" rx="2" ry="2.5" fill="#5b4038"/>' +
        '<path d="M30.4 44.4c.5.7 1 1 1.6 1s1.1-.3 1.6-1" fill="none" stroke="#8c5d64" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M14.5 41.5h-4M14.5 45h-4M49.5 41.5h4M49.5 45h4" stroke="#dcae83" stroke-width="1.3" stroke-linecap="round"/>' +
      '</svg>',
    tooth:
      '<svg viewBox="0 0 64 64" class="mo mo-tooth" aria-hidden="true">' +
        '<ellipse cx="32" cy="57" rx="15" ry="3" fill="#c98b6e" opacity=".14"/>' +
        '<path d="M32 15c-4.6-4.3-11.2-4.6-14.9.2-3.5 4.6-2.9 11-0.8 17.9 1.3 4.2 2 9.5 4.8 10.3 2.3.7 2.9-4.8 4.5-7.9 1-2 2.4-3.2 6.4-3.2s5.4 1.2 6.4 3.2c1.6 3.1 2.2 8.6 4.5 7.9 2.8-.8 3.5-6.1 4.8-10.3 2.1-6.9 2.7-13.3-.8-17.9C43.2 10.4 36.6 10.7 32 15z" fill="#ffffff" stroke="#f0cdbf" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="22.6" cy="34.5" rx="3" ry="1.8" fill="#ffb9a6" opacity=".75"/>' +
        '<ellipse cx="41.4" cy="34.5" rx="3" ry="1.8" fill="#ffb9a6" opacity=".75"/>' +
        '<ellipse class="mo-eye" cx="26.4" cy="30.5" rx="2" ry="2.4" fill="#5b4038"/>' +
        '<ellipse class="mo-eye" cx="37.6" cy="30.5" rx="2" ry="2.4" fill="#5b4038"/>' +
        '<path d="M29.4 36.4c.8 1.2 1.7 1.8 2.6 1.8s1.8-.6 2.6-1.8" fill="none" stroke="#8c5d64" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M46 13.4l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" fill="#ffd98e"/>' +
      '</svg>',
    drop:
      '<svg viewBox="0 0 64 64" class="mo mo-drop" aria-hidden="true">' +
        '<defs><linearGradient id="scDrop" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#e3f5ff"/><stop offset="1" stop-color="#a9daf3"/>' +
        '</linearGradient></defs>' +
        '<ellipse cx="32" cy="58" rx="14" ry="3" fill="#6aa6c7" opacity=".14"/>' +
        '<path d="M32 9.5c0 0 15.5 18.7 15.5 28.4 0 9.2-6.9 16.6-15.5 16.6S16.5 47.1 16.5 37.9C16.5 28.2 32 9.5 32 9.5z" fill="url(#scDrop)" stroke="#8fc9e8" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="24.5" cy="33" rx="3.6" ry="6" transform="rotate(-18 24.5 33)" fill="#ffffff" opacity=".6"/>' +
        '<ellipse cx="22.4" cy="43.5" rx="3" ry="1.8" fill="#ffb9c8" opacity=".8"/>' +
        '<ellipse cx="41.6" cy="43.5" rx="3" ry="1.8" fill="#ffb9c8" opacity=".8"/>' +
        '<ellipse class="mo-eye" cx="26.5" cy="39.6" rx="2" ry="2.4" fill="#3f5566"/>' +
        '<ellipse class="mo-eye" cx="37.5" cy="39.6" rx="2" ry="2.4" fill="#3f5566"/>' +
        '<path d="M29.5 45.2c.8 1.1 1.7 1.7 2.5 1.7s1.7-.6 2.5-1.7" fill="none" stroke="#5f7d8f" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>',
    cloud:
      '<svg viewBox="0 0 64 64" class="mo mo-cloud" aria-hidden="true">' +
        '<ellipse cx="32" cy="57" rx="18" ry="3.2" fill="#bfa273" opacity=".14"/>' +
        '<path d="M17.5 48c-6.4 0-11.5-4.7-11.5-10.7 0-5.6 4.5-10.2 10.3-10.7C17.9 19.5 23.8 14.5 31 14.5c7.6 0 13.9 5.5 15 12.7 5.2.5 9.3 4.5 9.3 9.6 0 5.5-4.7 10.2-10.6 10.2z" fill="#fffdf7" stroke="#ead7b6" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="22.5" cy="42" rx="3" ry="1.8" fill="#ffc4ae" opacity=".8"/>' +
        '<ellipse cx="41.5" cy="42" rx="3" ry="1.8" fill="#ffc4ae" opacity=".8"/>' +
        '<ellipse class="mo-eye" cx="26.3" cy="37.6" rx="2" ry="2.4" fill="#5b4a3e"/>' +
        '<ellipse class="mo-eye" cx="37.7" cy="37.6" rx="2" ry="2.4" fill="#5b4a3e"/>' +
        '<path d="M29.5 43c.8 1.1 1.7 1.7 2.5 1.7s1.7-.6 2.5-1.7" fill="none" stroke="#8c7a5f" stroke-width="1.5" stroke-linecap="round"/>' +
        '<text x="47" y="24" font-size="8" fill="#ddc6a0" font-family="sans-serif" font-weight="700">z</text>' +
        '<text x="51" y="18" font-size="6" fill="#ddc6a0" font-family="sans-serif" font-weight="700">z</text>' +
      '</svg>'
  };

  var st = {
    root: null, onTap: null, lang: 'ko', hidden: false,
    bubbleTimer: null, cycleTimer: null, mounted: false
  };

  function lang(l) {
    if (['ko', 'ja', 'zh', 'en'].indexOf(l) > -1) return l;
    return 'ko';
  }
  function pick(o) { return o ? (o[st.lang] || o.ko || o.en || '') : ''; }
  function art(id) { return ART[id] || ART.pink; }

  function build() {
    if (!st.root) return;
    st.root.innerHTML = '';
    st.root.hidden = false;   // 표시/숨김은 앱(updateMascots)이 관리하고, 여기서는 내용만 바꾼다.

    if (st.hidden) {
      // 다시 켜는 작은 버튼 하나만 남긴다.
      var show = document.createElement('button');
      show.type = 'button';
      show.className = 'mascot-show';
      show.setAttribute('data-act', 'mascot-show');
      show.setAttribute('aria-label', '마스코트 다시 보기');
      show.innerHTML = '<span aria-hidden="true">✦</span>';
      st.root.appendChild(show);
      return;
    }

    var hide = document.createElement('button');
    hide.type = 'button';
    hide.className = 'mascot-hide';
    hide.setAttribute('data-act', 'mascot-hide');
    hide.setAttribute('aria-label', '마스코트 숨기기');
    hide.innerHTML = '×';
    st.root.appendChild(hide);

    MASCOTS.forEach(function (m) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mascot mascot-' + m.id;
      btn.setAttribute('data-act', 'mascot');
      btn.setAttribute('data-mid', m.id);
      btn.setAttribute('aria-label', pick(m.label));
      btn.style.setProperty('--d', m.delay + 's');
      btn.style.setProperty('--dur', m.dur + 's');
      btn.style.setProperty('--x', m.x + '%');
      btn.style.setProperty('--sz', m.size + 'px');
      btn.style.setProperty('--tint', m.color || '#f5a3b6');

      var bob = document.createElement('span');
      bob.className = 'mascot-bob';
      bob.innerHTML = m.imgSrc
        ? '<img class="mascot-img" src="' + m.imgSrc + '" alt="">'
        : art(m.id);

      var bub = document.createElement('span');
      bub.className = 'mascot-bubble';
      bub.setAttribute('role', 'status');
      bub.setAttribute('aria-live', 'polite');

      btn.appendChild(bub);
      btn.appendChild(bob);
      st.root.appendChild(btn);
    });
  }

  function showBubble(id, text) {
    if (!st.root) return;
    var all = st.root.querySelectorAll('.mascot-bubble');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('is-on');
    var btn = st.root.querySelector('.mascot[data-mid="' + id + '"] .mascot-bubble');
    if (!btn) return;
    btn.textContent = text;
    btn.classList.add('is-on');
    clearTimeout(st.bubbleTimer);
    st.bubbleTimer = setTimeout(function () { btn.classList.remove('is-on'); }, 4600);
  }

  function cycle() {
    clearTimeout(st.cycleTimer);
    if (st.hidden || !st.mounted) return;
    var wait = 5200 + Math.random() * 5200;
    st.cycleTimer = setTimeout(function () {
      if (!st.hidden && st.mounted && MASCOTS.length) {
        var m = MASCOTS[Math.floor(Math.random() * MASCOTS.length)];
        var arr = m.messages[st.lang] || m.messages.ko || [];
        if (arr.length) showBubble(m.id, arr[Math.floor(Math.random() * arr.length)]);
      }
      cycle();
    }, wait);
  }

  var API = {
    /* 앱이 처음 한 번 호출: 화면에 마스코트를 붙인다. */
    mount: function (opts) {
      st.root = opts && opts.root;
      st.onTap = opts && opts.onTap;
      st.lang = lang((opts && opts.lang) || 'ko');
      st.mounted = true;
      try { st.hidden = localStorage.getItem('sc_mascots_hidden') === '1'; } catch (e) {}
      build();
      cycle();
    },
    /* 언어가 바뀔 때: 문구 언어만 갱신한다. */
    setLang: function (l) {
      st.lang = lang(l);
      if (st.mounted) build();
    },
    setHidden: function (v) {
      st.hidden = !!v;
      try { localStorage.setItem('sc_mascots_hidden', st.hidden ? '1' : '0'); } catch (e) {}
      build();
      if (!st.hidden) cycle();
    },
    isHidden: function () { return st.hidden; },
    /* 다른 화면(케어 카드 등)에서 같은 그림을 쓸 수 있게 내준다. */
    art: function (id) { return art(id); },
    /* 클릭한 마스코트의 동작 정보를 돌려준다. */
    get: function (id) {
      return MASCOTS.filter(function (m) { return m.id === id; })[0] || null;
    },
    sayRandom: function () {
      if (st.hidden || !MASCOTS.length) return;
      var m = MASCOTS[Math.floor(Math.random() * MASCOTS.length)];
      var arr = m.messages[st.lang] || [];
      if (arr.length) showBubble(m.id, arr[0]);
    },
    list: MASCOTS
  };

  global.SOOMascots = API;
})(window);
