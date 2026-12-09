/* ============================================================
   SooCare — 마스코트 산책 레이어 (교체형)
   ------------------------------------------------------------
   ★ 캐릭터를 바꾸고 싶을 때: 아래 MASCOTS 배열에서 그 캐릭터의
     imgSrc 값에 이미지 경로만 넣으면 끝입니다.
       imgSrc: 'assets/mascots/pink.png'
     imgSrc 가 비어 있으면 내장 기본 SVG 모찌가 그려집니다.
     (권장 크기 128×128 PNG 또는 SVG, 투명 배경)

     - name    : 접근성 라벨(언어별)
     - messages: 말풍선 문구(언어별 배열, 무작위로 하나씩 표시)
     - action  : 말풍선 안 버튼을 눌렀을 때 할 일
                 { type:'book', care:'dental' }   → 해당 케어로 예약 열기
                 { type:'scroll', target:'care' } → 해당 섹션으로 이동
                 cta: 말풍선 버튼 문구(언어별)
     - color   : 말풍선·그림자 색조
     - size    : 화면에서의 크기(px)
     - start   : 처음 서 있는 자리 [가로%, 세로%]
     - speed   : 대장일 때 걷는 속도(px/초)
     - rest    : 도착 후 쉬는 시간 [최소ms, 최대ms] — 마스코트마다 다르게
   ============================================================ */
(function (global) {
  'use strict';

  var MASCOTS = [
    {
      id: 'pink',
      imgSrc: '',
      color: '#f5a3b6',
      size: 40,
      start: [0.09, 0.33],
      speed: 42,
      rest: [1100, 2300],
      label: { ko: '핑크 모찌', ja: 'ピンクもち', zh: '粉红麻薯', en: 'Pink mochi' },
      messages: {
        ko: ['안녕! 같이 예약해요', '여기 여기, 눌러 봐요'],
        ja: ['こんにちは！いっしょに予約', 'ここだよ、押してみて'],
        zh: ['你好！一起预订吧', '这里这里，点我'],
        en: ['Hi! Let’s book together', 'Here, tap me']
      },
      action: {
        type: 'scroll', target: 'care',
        cta: { ko: '진료 둘러보기', ja: '診療を見る', zh: '看看诊疗', en: 'Explore care' }
      }
    },
    {
      id: 'cat',
      imgSrc: '',
      color: '#e8b184',
      size: 56,
      start: [0.62, 0.68],
      speed: 46,
      rest: [1400, 2800],
      label: { ko: '고양이 모찌', ja: 'ねこもち', zh: '猫咪麻薯', en: 'Cat mochi' },
      messages: {
        ko: ['냐~ 치과 상담은 여기', '귀 쫑긋! 준비됐어요'],
        ja: ['にゃ〜 歯科はこちら', '耳ピン！準備できたよ'],
        zh: ['喵～牙科在这里', '耳朵竖起，准备好啦'],
        en: ['Meow — dental is here', 'Ears up, ready!']
      },
      action: {
        type: 'book', care: 'dental',
        cta: { ko: '치과 예약', ja: '歯科を予約', zh: '牙科预约', en: 'Book dental' }
      }
    },
    {
      id: 'tooth',
      imgSrc: '',
      color: '#f07167',
      size: 52,
      start: [0.30, 0.55],
      speed: 44,
      rest: [900, 2100],
      label: { ko: '치카 모찌', ja: 'シカもち', zh: '小牙麻薯', en: 'Toothy mochi' },
      messages: {
        ko: ['치카치카, 반짝반짝', '심미·임플란트 상담 여기요'],
        ja: ['しゅっしゅ、ぴかぴか', '審美・インプラントはこちら'],
        zh: ['刷刷牙，亮晶晶', '美学·种植咨询在这里'],
        en: ['Brush brush, sparkle', 'Aesthetic & implants here']
      },
      action: {
        type: 'book', care: 'dental',
        cta: { ko: '치과 예약', ja: '歯科を予約', zh: '牙科预约', en: 'Book dental' }
      }
    },
    {
      id: 'drop',
      imgSrc: '',
      color: '#8fc9e8',
      size: 50,
      start: [0.80, 0.44],
      speed: 45,
      rest: [1300, 2600],
      label: { ko: '세럼 모찌', ja: 'セラムもち', zh: '精华麻薯', en: 'Serum mochi' },
      messages: {
        ko: ['촉촉, 피부 상담 할까요?', '한 방울이면 충분해요'],
        ja: ['しっとり、美容はいかが？', '一滴で十分だよ'],
        zh: ['水润润，要做皮肤咨询吗？', '一滴就够啦'],
        en: ['Glow glow — skin care?', 'One drop is enough']
      },
      action: {
        type: 'book', care: 'beauty',
        cta: { ko: '미용 예약', ja: '美容を予約', zh: '美容预约', en: 'Book beauty' }
      }
    },
    {
      id: 'cloud',
      imgSrc: '',
      color: '#ddc6a0',
      size: 58,
      start: [0.16, 0.79],
      speed: 43,
      rest: [1600, 3200],
      label: { ko: '구름 모찌', ja: 'くももち', zh: '云朵麻薯', en: 'Cloud mochi' },
      messages: {
        ko: ['둥실둥실, 푹 쉬어요', '조용한 객실 보러 갈까요?'],
        ja: ['ふわふわ、ゆっくり休んで', '静かな客室を見に行こう'],
        zh: ['飘呀飘，好好休息', '去看看安静的客房吧'],
        en: ['Float float, rest well', 'Shall we see the quiet rooms?']
      },
      action: {
        type: 'scroll', target: 'rooms',
        cta: { ko: '객실 보기', ja: '客室を見る', zh: '看客房', en: 'See rooms' }
      }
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

  /* 대장의 발자국을 따라가는 무리 — 튜닝 값 */
  var CFG = {
    followSpeed: 88,          // 따라붙는 최고 속도(px/초) — 대장보다 살짝 빠르게
    followPull: 3.2,          // 가까워질수록 감속하는 정도
    lag: [54, 104, 152, 200], // 대장 뒤로 처지는 거리(px) — 겹치지 않게 넉넉히
    side: [-34, 38, -20, 46], // 진행 방향 기준 좌우 오프셋(px)
    trail: 320,               // 기억하는 대장 발자국 길이(px)
    idleRadius: [44, 66, 88, 108] // 대장이 서 있으면 둘러서는 반경
  };
  var LS_HIDDEN = 'sc_mascots_hidden';
  var LS_LEADER = 'sc_mascot_leader';

  var st = {
    root: null, lang: 'ko', hidden: false, mounted: false, active: false,
    leader: 'cat', followOrder: [], idleBase: 0,
    nodes: {}, pos: {}, path: [],
    raf: null, last: 0, dimAt: 0, boundsAt: 0, reduced: false,
    bubbleTimer: null, cycleTimer: null, introTimer: null, introDone: false
  };

  /* ---------------- 작은 도우미들 ---------------- */
  function byId(id) {
    for (var i = 0; i < MASCOTS.length; i++) if (MASCOTS[i].id === id) return MASCOTS[i];
    return null;
  }
  function lang(l) {
    if (['ko', 'ja', 'zh', 'en'].indexOf(l) > -1) return l;
    return 'ko';
  }
  function pick(o) { return o ? (o[st.lang] || o.ko || o.en || '') : ''; }
  function art(id) { return ART[id] || ART.pink; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(x1, y1, x2, y2) { return Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)); }

  function bounds() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var vh = window.innerHeight || document.documentElement.clientHeight || 640;
    var top = 62;
    var tb = document.querySelector('.topbar');
    if (tb) {
      var r = tb.getBoundingClientRect();
      if (r.height > 0 && r.bottom > 0) top = r.bottom;
    }
    var tabh = 66;
    try {
      var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabbar-h'));
      if (isFinite(v) && v > 0) tabh = v;
    } catch (e) {}
    var b = {
      l: 8, r: vw - 8,
      t: Math.round(top) + 10,
      b: Math.round(vh - tabh - 14),
      vw: vw, vh: vh
    };
    if (b.b - 64 < b.t) b.t = Math.max(6, b.b - 64);
    return b;
  }

  /* ---------------- 말풍선 ---------------- */
  function pickText(m) {
    var arr = m.messages[st.lang] || m.messages.ko || [];
    return arr.length ? arr[Math.floor(Math.random() * arr.length)] : '';
  }

  /* 말풍선이 떠 있는 동안은 그 마스코트가 멈춰 서서 버튼을 누를 수 있게 한다. */
  var hold = { id: null };
  function releaseHold() {
    if (hold.id && st.pos[hold.id]) st.pos[hold.id].rest = 0;
    hold.id = null;
  }

  function hideBubble(id) {
    clearTimeout(st.bubbleTimer);
    var node = st.nodes[id];
    if (node && node.bubble) node.bubble.classList.remove('is-on');
    if (node && node.wrap) node.wrap.classList.remove('is-talking');
    if (!hold.id || hold.id === id) releaseHold();
  }
  function hideAllBubbles() {
    for (var id in st.nodes) {
      if (st.nodes[id].bubble) st.nodes[id].bubble.classList.remove('is-on');
      if (st.nodes[id].wrap) st.nodes[id].wrap.classList.remove('is-talking');
    }
    releaseHold();
  }

  /* 자동 말풍선은 제목·버튼을 덮는 자리에서는 잠시 미룬다. */
  function showBubbleSafe(id, text, holdMs) {
    var node = st.nodes[id];
    if (node && node.wrap.classList.contains('is-dim')) return false;
    showBubble(id, text, holdMs);
    return true;
  }

  function showBubble(id, text, holdMs) {
    var node = st.nodes[id];
    if (!node) return;
    var m = byId(id) || {};
    hideAllBubbles();

    node.bubbleText.textContent = text || pickText(m);
    var cta = m.action && m.action.cta ? pick(m.action.cta) : '';
    if (cta) {
      node.bubbleBtn.hidden = false;
      node.bubbleBtn.textContent = cta;
      node.bubbleBtn.setAttribute('data-mid', id);
    } else {
      node.bubbleBtn.hidden = true;
    }
    node.wrap.classList.add('is-talking');
    node.bubble.classList.add('is-on');
    if (st.pos[id]) { hold.id = id; st.pos[id].rest = 1e9; }
    clearTimeout(st.bubbleTimer);
    st.bubbleTimer = setTimeout(function () {
      node.bubble.classList.remove('is-on');
      node.wrap.classList.remove('is-talking');
      releaseHold();
    }, holdMs || 6200);
  }

  /* ---------------- DOM ---------------- */
  var CROWN =
    '<svg viewBox="0 0 24 20" aria-hidden="true">' +
      '<path d="M2.4 17.4h19.2l-2-11-4.6 3.9L12 3.2 9 10.3 4.4 6.4z" fill="#ffcf5c" stroke="#dda63a" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<circle cx="12" cy="2.4" r="1.7" fill="#fff2c0" stroke="#dda63a" stroke-width="1"/>' +
      '<circle cx="2.6" cy="17.4" r="1.2" fill="#ffe9a3"/>' +
      '<circle cx="21.4" cy="17.4" r="1.2" fill="#ffe9a3"/>' +
    '</svg>';

  function build() {
    if (!st.root) return;
    st.root.innerHTML = '';
    st.root.hidden = false;
    st.nodes = {};
    hideAllBubbles();
    clearTimeout(st.bubbleTimer);

    if (st.hidden) {
      var show = document.createElement('button');
      show.type = 'button';
      show.className = 'mascot-show';
      show.setAttribute('data-act', 'mascot-show');
      show.setAttribute('aria-label', '마스코트 다시 보기');
      show.innerHTML = '<span aria-hidden="true">✦</span>';
      st.root.appendChild(show);
      return;
    }

    MASCOTS.forEach(function (m) {
      var wrap = document.createElement('div');
      wrap.className = 'mascot-wrap mascot-' + m.id;
      wrap.setAttribute('data-mid', m.id);
      wrap.style.setProperty('--sz', m.size + 'px');
      wrap.style.setProperty('--d', (m.start[0] * 3) + 's');
      wrap.style.setProperty('--tint', m.color || '#f5a3b6');

      var btn = document.createElement('div');
      btn.className = 'mascot';
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
      btn.setAttribute('data-act', 'mascot');
      btn.setAttribute('data-mid', m.id);
      btn.setAttribute('aria-label', pick(m.label));

      var crown = document.createElement('span');
      crown.className = 'mascot-crown';
      crown.setAttribute('aria-hidden', 'true');
      crown.innerHTML = CROWN;

      var hop = document.createElement('span');
      hop.className = 'mascot-hop';

      var flip = document.createElement('span');
      flip.className = 'mascot-flip';

      var bob = document.createElement('span');
      bob.className = 'mascot-bob';
      bob.innerHTML = m.imgSrc
        ? '<img class="mascot-img" src="' + m.imgSrc + '" alt="">'
        : art(m.id);

      flip.appendChild(bob);
      hop.appendChild(flip);
      btn.appendChild(crown);
      btn.appendChild(hop);

      var bub = document.createElement('span');
      bub.className = 'mascot-bubble';
      bub.setAttribute('role', 'status');
      bub.setAttribute('aria-live', 'polite');

      var bubT = document.createElement('span');
      bubT.className = 'mb-t';
      var bubB = document.createElement('button');
      bubB.type = 'button';
      bubB.className = 'mb-a';
      bubB.setAttribute('data-act', 'mascot-action');
      bubB.setAttribute('data-mid', m.id);
      bubB.hidden = true;

      bub.appendChild(bubT);
      bub.appendChild(bubB);

      wrap.appendChild(btn);
      wrap.appendChild(bub);
      st.root.appendChild(wrap);

      st.nodes[m.id] = {
        wrap: wrap, mascot: btn, hop: hop, flip: flip,
        bubble: bub, bubbleText: bubT, bubbleBtn: bubB
      };
    });

    var hide = document.createElement('button');
    hide.type = 'button';
    hide.className = 'mascot-hide';
    hide.setAttribute('data-act', 'mascot-hide');
    hide.setAttribute('aria-label', '마스코트 숨기기');
    hide.innerHTML = '×';
    st.root.appendChild(hide);

    updateCrown();
    paint();
  }

  function updateCrown() {
    for (var id in st.nodes) {
      if (st.nodes[id].mascot) {
        st.nodes[id].mascot.classList.toggle('is-leader', id === st.leader);
        st.nodes[id].mascot.setAttribute('aria-pressed', id === st.leader ? 'true' : 'false');
        if (st.nodes[id].wrap) st.nodes[id].wrap.classList.toggle('is-leading', id === st.leader);
      }
    }
  }

  /* ---------------- 자리 ---------------- */
  function initPositions() {
    var b = bounds();
    MASCOTS.forEach(function (m) {
      if (!st.pos[m.id]) {
        st.pos[m.id] = { x: 0, y: 0, tx: 0, ty: 0, face: 1, rest: 0 };
      }
      var p = st.pos[m.id];
      var nx = clamp(m.start[0] * b.vw - m.size / 2, b.l, b.r - m.size);
      var ny = clamp(m.start[1] * b.vh - m.size / 2, b.t, b.b - m.size);
      p.x = nx; p.y = ny; p.tx = nx; p.ty = ny;
    });
  }

  /* 움직임을 줄이는 설정: 글자·버튼을 피해 화면 가장자리에 정적으로 세운다. */
  function staticLayout() {
    var rects = avoidRects();
    var placed = [];
    MASCOTS.forEach(function (m) {
      var p = st.pos[m.id];
      var spot = null;
      for (var t = 0; t < 40; t++) {
        var w = pickWaypoint(m, p);
        var ok = !hitsRects(w.x, w.y, m.size, rects, 4);
        for (var k = 0; ok && k < placed.length; k++) {
          var q = placed[k];
          if (w.x + m.size + 8 > q.x && w.x - 8 < q.x + q.w &&
              w.y + m.size + 8 > q.y && w.y - 8 < q.y + q.h) ok = false;
        }
        spot = w;
        if (ok) break;
      }
      p.x = spot.x; p.y = spot.y; p.tx = spot.x; p.ty = spot.y;
      p.face = spot.x + st.bounds.vw / 2 < p.x + m.size / 2 ? -1 : 1;
      placed.push({ x: p.x, y: p.y, w: m.size, h: m.size });
    });
    paint();
    dimTick();
  }

  /* 처음엔 글자를 피해 흩어져 서 있다가, 대장이 먼저 걸어 나간다. */
  function beginWalk() {
    var lm = byId(st.leader), lp = st.pos[st.leader];
    if (!lm || !lp) return;
    st.path = [{ x: lp.x + lm.size / 2, y: lp.y + lm.size / 2 }];
    lp.rest = 0;
    var w = pickWaypoint(lm, lp);
    lp.tx = w.x; lp.ty = w.y;
  }

  function clampToBounds(p, m) {
    var b = st.bounds || bounds();
    p.tx = clamp(p.tx, b.l, Math.max(b.l, b.r - m.size));
    p.ty = clamp(p.ty, b.t, Math.max(b.t, b.b - m.size));
  }

  /* 글자·버튼을 오래 덮지 않도록: 화면에 보이는 주요 요소의 사각형을 모은다. */
  var AVOID_SEL = '.hh-title,.hh-lead,.hh-kicker,.hh-cta,.btn,.cc-title,.cc-desc,.cc-btn,.home-band';
  function avoidRects() {
    var out = [];
    try {
      var list = document.querySelectorAll(AVOID_SEL);
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) out.push(r);
      }
    } catch (e) {}
    return out;
  }
  function hitsRects(x, y, size, rects, pad) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x + size + pad > r.left && x - pad < r.right &&
          y + size + pad > r.top && y - pad < r.bottom) return true;
    }
    return false;
  }

  /* 목표점 고르기: 가장자리·모서리를 좋아하고, 화면 가운데 위쪽은 피한다. */
  function pickWaypoint(m, p) {
    var b = st.bounds || bounds();
    var maxX = Math.max(b.l, b.r - m.size);
    var maxY = Math.max(b.t, b.b - m.size);
    var minD = dist(p.x, p.y, b.vw / 2, b.vh / 2) * 0.45 + 70;
    var zoneX0 = b.vw * 0.20, zoneX1 = b.vw * 0.80;
    var zoneY1 = b.t + (b.b - b.t) * 0.52;
    var rects = avoidRects();
    var fallback = null, relaxed = null;

    for (var i = 0; i < 22; i++) {
      var x, y;
      if (Math.random() < 0.62) {
        // 가장자리 선호
        if (Math.random() < 0.5) x = b.l + Math.random() * (b.vw * 0.18);
        else x = b.r - m.size - Math.random() * (b.vw * 0.18);
      } else {
        x = b.l + Math.random() * (maxX - b.l);
      }
      x = clamp(x, b.l, maxX);

      if (Math.random() < 0.55) y = b.t + (maxY - b.t) * (0.45 + Math.random() * 0.55);
      else y = b.t + Math.random() * (maxY - b.t);
      y = clamp(y, b.t, maxY);

      var cx = x + m.size / 2, cy = y + m.size / 2;
      var inBand = (cx > zoneX0 && cx < zoneX1 && cy < zoneY1);
      var nearBtn = (cx > b.vw - 58 && cy > b.b - 48); // 우하단 숨김 버튼 자리
      var onText = hitsRects(x, y, m.size, rects, 7);  // 제목·버튼 위는 되도록 피한다
      if (inBand || nearBtn || onText) { if (!fallback) fallback = { x: x, y: y }; continue; }
      if (dist(p.x, p.y, x, y) >= minD) return { x: x, y: y };
      if (!relaxed) relaxed = { x: x, y: y };
    }
    // 가까운 곳밖에 없으면 '글자를 덮지 않는' 후보를 우선 쓴다
    return relaxed || fallback || { x: maxX, y: maxY };
  }

  function arrive(m, p) {
    p.rest = rand(m.rest[0], m.rest[1]);
    var w = pickWaypoint(m, p);
    p.tx = w.x; p.ty = w.y;
  }

  /* ---------------- 대장 발자국 ---------------- */
  function recordTrail(x, y) {
    var path = st.path;
    var last = path[path.length - 1];
    if (last && dist(x, y, last.x, last.y) < 3) return;
    path.push({ x: x, y: y });
    var total = 0, i;
    for (i = path.length - 1; i > 0; i--) {
      total += dist(path[i].x, path[i].y, path[i - 1].x, path[i - 1].y);
      if (total > CFG.trail) { path.splice(0, i - 1); break; }
    }
  }

  var behind = { x: 0, y: 0, tx: 0, ty: 0 };
  function pointBehind(need) {
    var path = st.path;
    if (!path.length) return null;
    var last = path[path.length - 1];
    var px = last.x, py = last.y;
    for (var i = path.length - 2; i >= 0; i--) {
      var ax = path[i].x, ay = path[i].y;
      var seg = dist(px, py, ax, ay);
      if (seg >= need && seg > 0.001) {
        var k = need / seg;
        behind.x = px + (ax - px) * k;
        behind.y = py + (ay - py) * k;
        behind.tx = (px - ax) / seg;
        behind.ty = (py - ay) / seg;
        return behind;
      }
      need -= seg; px = ax; py = ay;
    }
    behind.x = px; behind.y = py; behind.tx = 0; behind.ty = 0;
    return behind;
  }

  /* ---------------- 걷기 ---------------- */
  function stepLeader(dt) {
    var m = byId(st.leader);
    var p = st.pos[st.leader];
    if (!m || !p) return;

    if (p.rest > 0) { p.rest -= dt * 1000; return; }

    var dx = p.tx - p.x, dy = p.ty - p.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (!isFinite(d) || d < 2) { arrive(m, p); return; }

    var step = Math.min(d, m.speed * dt);
    p.x += (dx / d) * step;
    p.y += (dy / d) * step;
    if (dx < -0.4) p.face = -1;
    else if (dx > 0.4) p.face = 1;

    recordTrail(p.x + m.size / 2, p.y + m.size / 2);
  }

  function stepFollowers(dt) {
    var lm = byId(st.leader);
    var lp = st.pos[st.leader];
    if (!lm || !lp) return;
    var b = st.bounds || bounds();
    var idle = lp.rest > 0;
    var n = st.followOrder.length;

    for (var i = 0; i < n; i++) {
      var id = st.followOrder[i];
      var m = byId(id);
      var p = st.pos[id];
      if (!m || !p) continue;

      var tx, ty;
      if (idle) {
        // 대장이 서 있으면 옹기종기 둘러서기
        var ang = st.idleBase + i * (Math.PI * 2 / Math.max(1, n));
        var rad = Math.min(CFG.idleRadius[i] || 60, Math.max(38, b.vw * 0.26));
        tx = lp.x + lm.size / 2 + Math.cos(ang) * rad - m.size / 2;
        ty = lp.y + lm.size / 2 + Math.sin(ang) * rad - m.size / 2;
      } else {
        var q = pointBehind(CFG.lag[i] || (36 + i * 22));
        if (!q) continue;
        tx = q.x + (-q.ty) * (CFG.side[i] || 0) - m.size / 2;
        ty = q.y + (q.tx) * (CFG.side[i] || 0) - m.size / 2;
      }

      tx = clamp(tx, b.l, Math.max(b.l, b.r - m.size));
      ty = clamp(ty, b.t, Math.max(b.t, b.b - m.size));

      var dx = tx - p.x, dy = ty - p.y;
      var d = Math.sqrt(dx * dx + dy * dy);

      if (d > 1.4) {
        var spd = Math.min(CFG.followSpeed, d * CFG.followPull);
        p.x += (dx / d) * spd * dt;
        p.y += (dy / d) * spd * dt;
        if (dx < -0.5) p.face = -1;
        else if (dx > 0.5) p.face = 1;
      } else if (idle) {
        // 모여 섰을 때는 대장 쪽을 바라본다
        var lx = (lp.x + lm.size / 2) - (p.x + m.size / 2);
        if (lx < -2) p.face = -1; else if (lx > 2) p.face = 1;
      }
    }
    separate(dt);
  }

  /* 서로 완전히 겹치지 않게 살짝만 밀어 준다 (물리엔진 아님). */
  function separate(dt) {
    var b = st.bounds || bounds();
    var k;
    for (var i = 0; i < MASCOTS.length; i++) {
      for (var j = i + 1; j < MASCOTS.length; j++) {
        var ma = MASCOTS[i], mb = MASCOTS[j];
        var a = st.pos[ma.id], c = st.pos[mb.id];
        if (!a || !c) continue;
        var ax = a.x + ma.size / 2, ay = a.y + ma.size / 2;
        var cx2 = c.x + mb.size / 2, cy2 = c.y + mb.size / 2;
        var dx = cx2 - ax, dy = cy2 - ay;
        var d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        var minD = (ma.size + mb.size) / 2 * 0.82;
        if (d >= minD) continue;
        var push = (minD - d) * 0.5 * Math.min(1, dt * 5);
        var nx = dx / d, ny = dy / d;
        a.x -= nx * push; a.y -= ny * push;
        c.x += nx * push; c.y += ny * push;
      }
    }
    for (k = 0; k < MASCOTS.length; k++) {
      var m2 = MASCOTS[k], p2 = st.pos[m2.id];
      p2.x = clamp(p2.x, b.l, Math.max(b.l, b.r - m2.size));
      p2.y = clamp(p2.y, b.t, Math.max(b.t, b.b - m2.size));
    }
  }

  var DIM_SEL = '.hh-title,.hh-lead,.hh-kicker,.hh-cta,.btn,.cc-title,.cc-desc,.cc-btn,.home-band,.brand,.lang-toggle,.tabbar,.mascot-hide';

  function dimTick() {
    var els = [];
    try {
      var list = document.querySelectorAll(DIM_SEL);
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) {
          els.push(r);
        }
      }
    } catch (e) {}

    for (var id in st.pos) {
      var node = st.nodes[id];
      if (!node) continue;
      var p = st.pos[id];
      var m = byId(id);
      var mx0 = p.x + 4, my0 = p.y + 4;
      var mx1 = p.x + (m ? m.size : 50) - 4, my1 = p.y + (m ? m.size : 50) - 4;
      var hit = false;
      for (var k = 0; k < els.length; k++) {
        var e = els[k];
        if (mx1 > e.left && mx0 < e.right && my1 > e.top && my0 < e.bottom) { hit = true; break; }
      }
      node.wrap.classList.toggle('is-dim', hit);
    }
  }

  function paint() {
    var vw = window.innerWidth || 360;
    for (var id in st.pos) {
      var node = st.nodes[id];
      if (!node) continue;
      var p = st.pos[id];
      var m = byId(id);
      var size = m ? m.size : 50;
      node.wrap.style.transform = 'translate3d(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px,0)';
      node.wrap.style.setProperty('--face', p.face < 0 ? -1 : 1);
      node.wrap.classList.toggle('is-top', p.y < 96);
      var cx = p.x + size / 2;
      node.wrap.classList.toggle('is-edge-l', cx < 100);
      node.wrap.classList.toggle('is-edge-r', cx > vw - 100);
    }
  }

  function loop(ts) {
    if (!st.active) { st.raf = null; return; }
    st.raf = requestAnimationFrame(loop);
    var dt = st.last ? (ts - st.last) / 1000 : 0.016;
    st.last = ts;
    if (dt > 0.08) dt = 0.08;
    if (!st.mounted || st.hidden || st.reduced) { return; }
    if (ts - st.boundsAt > 2500) { st.boundsAt = ts; st.bounds = bounds(); }

    stepLeader(dt);
    stepFollowers(dt);
    paint();
    if (ts - st.dimAt > 300) { st.dimAt = ts; dimTick(); }
  }

  function start() {
    if (st.reduced || st.raf || !st.active) return;
    st.last = 0;
    st.raf = requestAnimationFrame(loop);
  }
  function stop() {
    if (st.raf) cancelAnimationFrame(st.raf);
    st.raf = null;
  }

  /* ---------------- 대장 ---------------- */
  function reform() {
    var lm = byId(st.leader);
    var lp = st.pos[st.leader];
    if (!lm || !lp) return;
    var cx = lp.x + lm.size / 2, cy = lp.y + lm.size / 2;

    st.followOrder = MASCOTS
      .filter(function (m) { return m.id !== st.leader; })
      .sort(function (a, b) {
        var pa = st.pos[a.id], pb = st.pos[b.id];
        return dist(pa.x, pa.y, cx, cy) - dist(pb.x, pb.y, cx, cy);
      })
      .map(function (m) { return m.id; });

    st.path = [{ x: cx, y: cy }];
    lp.tx = lp.x; lp.ty = lp.y;
    lp.rest = Math.max(lp.rest, 520);
    st.idleBase = Math.random() * Math.PI * 2;
  }

  function setLeader(id, silent) {
    if (!byId(id)) return;
    if (st.leader === id) { updateCrown(); return; }
    st.leader = id;
    try { localStorage.setItem(LS_LEADER, id); } catch (e) {}
    updateCrown();
    reform();
    if (!silent) { try { hideAllBubbles(); } catch (e) {} }
  }

  /* ---------------- 자동 말풍선 ---------------- */
  function cycle() {
    clearTimeout(st.cycleTimer);
    if (st.hidden || !st.mounted) return;
    var wait = rand(9000, 15000);
    st.cycleTimer = setTimeout(function () {
      if (!st.hidden && st.mounted && st.active) {
        var m = byId(st.leader) || MASCOTS[0];
        // 탭한 말풍선을 방해하지 않는다
        var busy = false;
        for (var id in st.nodes) {
          if (st.nodes[id].bubble && st.nodes[id].bubble.classList.contains('is-on')) busy = true;
        }
        if (!busy) {
          if (!showBubbleSafe(m.id, pickText(m), 4800)) {
            clearTimeout(st.cycleTimer);
            st.cycleTimer = setTimeout(cycle, 4000);
            return;
          }
        }
      }
      cycle();
    }, wait);
  }

  /* ---------------- 공개 API ---------------- */
  var API = {
    /* 앱이 처음 한 번 호출: 화면에 마스코트를 붙인다. */
    mount: function (opts) {
      st.root = opts && opts.root;
      st.lang = lang((opts && opts.lang) || 'ko');
      st.mounted = true;
      try {
        st.hidden = localStorage.getItem(LS_HIDDEN) === '1';
        var saved = localStorage.getItem(LS_LEADER);
        if (saved && byId(saved)) st.leader = saved;
      } catch (e) {}
      try {
        st.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) { st.reduced = false; }

      st.bounds = bounds();
      initPositions();
      build();
      reform();
      staticLayout();          // 시작은 글자를 피해 흩어진 자리에서
      if (!st.reduced) beginWalk();
      paint();
      cycle();

      try {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        var onMq = function (ev) {
          st.reduced = !!ev.matches;
          if (st.reduced) { stop(); st.bounds = bounds(); staticLayout(); }
          else { for (var id in st.pos) { st.pos[id].rest = 0; } start(); }
        };
        if (mq.addEventListener) mq.addEventListener('change', onMq);
        else if (mq.addListener) mq.addListener(onMq);
      } catch (e) {}

      window.addEventListener('resize', function () {
        st.bounds = bounds();
        for (var id in st.pos) {
          var m = byId(id), p = st.pos[id], b = st.bounds;
          p.x = clamp(p.x, b.l, Math.max(b.l, b.r - m.size));
          p.y = clamp(p.y, b.t, Math.max(b.t, b.b - m.size));
          p.tx = clamp(p.tx, b.l, Math.max(b.l, b.r - m.size));
          p.ty = clamp(p.ty, b.t, Math.max(b.t, b.b - m.size));
        }
        paint();
        if (st.reduced) staticLayout();
      }, { passive: true });
    },

    /* 언어가 바뀔 때: 문구 언어만 갱신한다. */
    setLang: function (l) {
      var next = lang(l);
      if (next === st.lang) return;
      st.lang = next;
      if (st.mounted) { build(); paint(); }
    },

    setHidden: function (v) {
      st.hidden = !!v;
      try { localStorage.setItem(LS_HIDDEN, st.hidden ? '1' : '0'); } catch (e) {}
      build();
      paint();
      if (!st.hidden) cycle();
    },
    isHidden: function () { return st.hidden; },

    /* 홈 화면일 때만 움직인다. */
    setActive: function (v) {
      var on = !!v;
      if (on === st.active) { if (on) start(); return; }
      st.active = on;
      if (on) {
        start();
        if (!st.introDone && !st.reduced) {
          st.introDone = true;
          clearTimeout(st.introTimer);
          st.introTimer = setTimeout(function () {
            if (!st.hidden && st.active && st.mounted) {
              var m = byId(st.leader);
              if (m) showBubbleSafe(m.id, pickText(m), 5600);
            }
          }, 1500);
        }
      } else {
        stop();
        hideAllBubbles();
      }
    },
    isActive: function () { return st.active; },

    /* 탭: 그 마스코트가 대장이 되고, 놀라서 폴짝 + 말풍선 한 번. */
    tap: function (id) {
      var m = byId(id);
      if (!m) return;
      setLeader(id, true);
      var node = st.nodes[id];
      if (node) {
        node.hop.classList.remove('is-hop');
        // reflow로 애니메이션을 다시 시작
        void node.hop.offsetWidth;
        node.hop.classList.add('is-hop');
        setTimeout(function () { node.hop.classList.remove('is-hop'); }, 720);
      }
      var p = st.pos[id];
      if (p) p.rest = Math.max(p.rest, 620);
      showBubble(id, pickText(m));
    },

    hideBubble: hideBubble,

    getLeader: function () { return st.leader; },
    setLeader: function (id) { setLeader(id); },

    /* 다른 화면(케어 카드 등)에서 같은 그림을 쓸 수 있게 내준다. */
    art: function (id) { return art(id); },

    /* 마스코트의 동작 정보를 돌려준다. */
    get: function (id) { return byId(id); },

    sayRandom: function () {
      if (st.hidden || !MASCOTS.length) return;
      var m = byId(st.leader) || MASCOTS[0];
      showBubble(m.id, pickText(m));
    },

    list: MASCOTS
  };

  global.SOOMascots = API;
})(window);
