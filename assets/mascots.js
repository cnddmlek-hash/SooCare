/* ============================================================
   SooCare — 마스코트 레이어 (교체형)
   ------------------------------------------------------------
   ★ 캐릭터를 바꾸고 싶을 때: 아래 MASCOTS 배열에서 그 캐릭터의
     imgSrc 값에 이미지 경로만 넣으면 끝입니다.
       imgSrc: 'assets/mascots/dental.png'
     imgSrc 가 비어 있으면 내장 기본 SVG 캐릭터가 그려집니다.
     (권장 크기 128×128 PNG 또는 SVG, 투명 배경)

     - name    : 접근성 라벨(언어별)
     - messages: 말풍선 문구(언어별 배열, 무작위로 하나씩 표시)
     - action  : 클릭했을 때 할 일
                 { type:'book', care:'dental' }  → 해당 케어로 예약 열기
                 { type:'scroll', target:'route' } → 해당 섹션으로 이동
     - delay   : 움직임 시작 시간(초) — 겹치지 않게 조금씩 다르게
   ============================================================ */
(function (global) {
  'use strict';

  var MASCOTS = [
    {
      id: 'dental',
      imgSrc: '',
      color: '#2aa79b',
      label: { ko: '치카', ja: 'シカ', zh: '小牙', en: 'Toothy' },
      messages: {
        ko: ['여기를 눌러 예약해요!', '치과 심미 상담은 저에게!'],
        ja: ['ここから予約できます！', '歯科のご相談はこちら'],
        zh: ['点这里就能预订！', '牙科咨询找我'],
        en: ['Tap here to book!', 'Dental care, right here!']
      },
      action: { type: 'book', care: 'dental' },
      delay: 0
    },
    {
      id: 'beauty',
      imgSrc: '',
      color: '#f08a70',
      label: { ko: '뷰티', ja: 'ビューティ', zh: '小美', en: 'Beauty' },
      messages: {
        ko: ['공항에서 29분!', '피부·미용 상담도 가능해요'],
        ja: ['空港から29分！', '皮膚・美容のご相談も'],
        zh: ['距机场29分钟！', '皮肤美容也可以咨询'],
        en: ['29 min from the airport!', 'Skin & beauty too']
      },
      action: { type: 'scroll', target: 'route' },
      delay: 2.4
    },
    {
      id: 'stay',
      imgSrc: '',
      color: '#5f9fd6',
      label: { ko: '스테이', ja: 'ステイ', zh: '小宿', en: 'Stay' },
      messages: {
        ko: ['4개 국어로 상담해요', '조용한 객실에서 푹 쉬세요'],
        ja: ['4言語でご案内します', '静かな客室でゆっくり'],
        zh: ['四种语言为您服务', '安静客房好好休息'],
        en: ['We speak 4 languages', 'Rest in a quiet room']
      },
      action: { type: 'scroll', target: 'rooms' },
      delay: 4.6
    }
  ];

  /* ---------- 기본 캐릭터 그림 (imgSrc 가 없을 때만 사용) ---------- */
  var ART = {
    dental:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<ellipse cx="32" cy="57" rx="14" ry="3.2" fill="#0b5f59" opacity=".10"/>' +
        '<path d="M32 15c-4.7-4.4-11.4-4.7-15.2.2-3.6 4.7-3 11.2-.8 18.2 1.3 4.3 2 9.7 4.9 10.5 2.4.7 3-4.9 4.6-8.1 1-2 2.4-3.2 6.5-3.2s5.5 1.2 6.5 3.2c1.6 3.2 2.2 8.8 4.6 8.1 2.9-.8 3.6-6.2 4.9-10.5 2.2-7 2.8-13.5-.8-18.2C43.4 10.3 36.7 10.6 32 15z" fill="#fff" stroke="#2aa79b" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<circle cx="25.4" cy="28" r="1.9" fill="#274a46"/><circle cx="38.6" cy="28" r="1.9" fill="#274a46"/>' +
        '<path d="M28 34.4c1.1 1.7 2.5 2.5 4 2.5s2.9-.8 4-2.5" fill="none" stroke="#274a46" stroke-width="1.9" stroke-linecap="round"/>' +
        '<ellipse cx="20.6" cy="33" rx="2.6" ry="1.6" fill="#ffb5a4" opacity=".8"/><ellipse cx="43.4" cy="33" rx="2.6" ry="1.6" fill="#ffb5a4" opacity=".8"/>' +
        '<path d="M45 13.6l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#ffd27a"/>' +
      '</svg>',
    beauty:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<ellipse cx="32" cy="57" rx="14" ry="3.2" fill="#8a4a34" opacity=".10"/>' +
        '<circle cx="32" cy="35" r="19" fill="#ffeae3" stroke="#f08a70" stroke-width="2.6"/>' +
        '<path d="M45 12.4l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2-3.2-1.3 3.2-1.3z" fill="#ffcf7a"/>' +
        '<path d="M25.6 30.6c.9-1.5 2.5-1.5 3.4 0M35 30.6c.9-1.5 2.5-1.5 3.4 0" fill="none" stroke="#6b4034" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M28 38c1.2 1.8 2.6 2.6 4 2.6s2.8-.8 4-2.6" fill="none" stroke="#6b4034" stroke-width="1.9" stroke-linecap="round"/>' +
        '<ellipse cx="22" cy="35.4" rx="2.8" ry="1.7" fill="#ffb3a2" opacity=".85"/><ellipse cx="42" cy="35.4" rx="2.8" ry="1.7" fill="#ffb3a2" opacity=".85"/>' +
      '</svg>',
    stay:
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
        '<ellipse cx="32" cy="57" rx="15" ry="3.2" fill="#26456b" opacity=".10"/>' +
        '<path d="M16 40c0-8.8 7.2-16 16-16s16 7.2 16 16c0 6.4-5.2 10.4-16 10.4S16 46.4 16 40z" fill="#eef8ff" stroke="#5f9fd6" stroke-width="2.6"/>' +
        '<path d="M32 24c0-4.4 3.2-7.6 8-8-0.4 4.8-3.4 8-8 8z" fill="#8fd6b0" stroke="#3f9d7c" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M25.8 38c1-1.7 2.8-1.7 3.8 0M34.4 38c1-1.7 2.8-1.7 3.8 0" fill="none" stroke="#2c5378" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M29 43.4c1 1.4 2 2 3 2s2-.6 3-2" fill="none" stroke="#2c5378" stroke-width="1.9" stroke-linecap="round"/>' +
        '<text x="46" y="30" font-size="9" fill="#5f9fd6" font-family="sans-serif" font-weight="700">z</text>' +
        '<text x="50" y="24" font-size="7" fill="#5f9fd6" font-family="sans-serif" font-weight="700">z</text>' +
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
      btn.style.setProperty('--tint', m.color || '#2aa79b');

      var bob = document.createElement('span');
      bob.className = 'mascot-bob';
      bob.innerHTML = m.imgSrc
        ? '<img class="mascot-img" src="' + m.imgSrc + '" alt="">'
        : (ART[m.id] || ART.stay);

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
    var wait = 7000 + Math.random() * 6000;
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
