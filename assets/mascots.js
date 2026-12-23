/* ============================================================
   SooCare — 마스코트 산책 레이어 (교체형)
   ------------------------------------------------------------
   ★ 캐릭터를 바꾸고 싶을 때: 아래 MASCOTS 배열에서 그 캐릭터의
     imgSrc 값에 이미지 경로만 넣으면 끝입니다.
       imgSrc: 'assets/mascots/panda.png'
     imgSrc 가 비어 있으면 내장 기본 SVG 모찌가 그려집니다.
     (권장 크기 128×128 PNG 또는 SVG, 투명 배경)

     - name    : 접근성 라벨(언어별)
     - messages: 말풍선 문구(언어별 배열) — 탭할 때마다 첫 문구부터 차례로 순환
     - action  : 말풍선 안 버튼을 눌렀을 때 할 일
                 { type:'book', care:'dental' }   → 해당 케어로 예약 열기
                 { type:'scroll', target:'care' } → 해당 섹션으로 이동
                 cta: 말풍선 버튼 문구(언어별)
     - color   : 말풍선·그림자 색조
     - tone    : 이 캐릭터를 탭할 때 페이지 배경이 원형으로 번지는 파스텔 톤
     - size    : 화면에서의 크기(px)
     - start   : 처음 서 있는 자리 [가로%, 세로%]
     - speed   : 대장일 때 걷는 속도(px/초)
     - rest    : 도착 후 쉬는 시간 [최소ms, 최대ms] — 마스코트마다 다르게
   ============================================================ */
(function (global) {
  'use strict';

  var MASCOTS = [
    {
      id: 'cat',
      imgSrc: '',
      color: '#e8b184',
      tone: '#fff4e6',
      size: 56,
      start: [0.62, 0.68],
      speed: 46,
      rest: [1400, 2800],
      label: { ko: '고양이 모찌', ja: 'ねこもち', zh: '猫咪麻薯', en: 'Cat mochi' },
      messages: {
        ko: ['안녕! 오늘 일정 같이 짜요', '숙박·진료·이동, 한 번에 챙겨 드려요', '먼저 예약부터 시작해 볼까요, 냐~'],
        ja: ['こんにちは！今日の予定を一緒に組みましょう', '宿泊・診療・移動、まとめて手配します', 'まずは予約から始めましょう、にゃ〜'],
        zh: ['你好！一起安排这次的行程吧', '住宿、诊疗、出行都交给我', '先从预订开始吧喵～'],
        en: ['Hi! Let’s plan your stay together', 'Stay, care and transfers in one go', 'Let’s start with a booking, meow']
      },
      action: {
        type: 'book',
        cta: { ko: '예약 시작', ja: '予約をはじめる', zh: '开始预订', en: 'Start booking' }
      }
    },
    {
      id: 'panda',
      imgSrc: '',
      color: '#f3cad3',
      tone: '#f2faf5',
      size: 54,
      start: [0.09, 0.33],
      speed: 42,
      rest: [1100, 2300],
      label: { ko: '팬더 모찌', ja: 'パンダもち', zh: '熊猫麻薯', en: 'Panda mochi' },
      messages: {
        ko: ['김해공항 도착 시간 알려 주세요', '통역은 제가 옆에서 할게요', '공항부터 호텔까지 모시고 갈게요'],
        ja: ['金海空港の到着時間を教えてください', '通訳は私がそばで担当します', '空港からホテルまでお連れします'],
        zh: ['请告诉我金海机场的到达时间', '翻译交给我来负责', '从机场到酒店都由我陪同'],
        en: ['Tell me your arrival time at Gimhae', 'I’ll support you in English all the way', 'I’ll take you from the airport to the hotel']
      },
      action: {
        type: 'scroll', target: 'route',
        cta: { ko: '픽업·이동 안내', ja: '送迎・移動のご案内', zh: '接送·交通指南', en: 'Pickup & transfers' }
      }
    },
    {
      id: 'tooth',
      imgSrc: '',
      color: '#dd8a80',
      tone: '#ecfcf7',
      size: 56,
      start: [0.30, 0.55],
      speed: 44,
      rest: [900, 2100],
      label: { ko: '치카 모찌', ja: 'シカもち', zh: '小牙麻薯', en: 'Toothy mochi' },
      messages: {
        ko: ['치카치카, 반짝반짝', '심미·임플란트 상담 여기요', '이 빠지면 나는요?'],
        ja: ['しゅっしゅ、ぴかぴか', '審美・インプラントはこちら', 'この歯が抜けたら私の番？'],
        zh: ['刷刷牙，亮晶晶', '美学·种植咨询在这里', '这颗牙掉了就轮到我？'],
        en: ['Brush brush, sparkle', 'Aesthetic & implants here', 'If a tooth falls, I’m up']
      },
      action: {
        type: 'book', care: 'dental',
        cta: { ko: '치과 예약', ja: '歯科を予約', zh: '牙科预约', en: 'Book dental' }
      }
    },
    {
      id: 'peach',
      imgSrc: '',
      color: '#f7b49b',
      tone: '#fff1ea',
      size: 54,
      start: [0.80, 0.44],
      speed: 45,
      rest: [1300, 2600],
      label: { ko: '복숭아 모찌', ja: 'もももち', zh: '水蜜桃麻薯', en: 'Peach mochi' },
      messages: {
        ko: ['촉촉한 피부로 돌아가요', '피부 상담, 제가 챙겨 드릴게요', '물광 피부, 한 번 눌러 볼까요'],
        ja: ['しっとりした肌でお帰りに', '肌のご相談、私が担当します', '水光肌、押してみてね'],
        zh: ['让皮肤水润地回去', '皮肤咨询由我来安排', '水光肌，点我看看吧'],
        en: ['Go home with dewy skin', 'Skin care is my part — just ask', 'Water-glow skin, tap me']
      },
      action: {
        type: 'book', care: 'skin',
        cta: { ko: '피부 예약', ja: '肌を予約', zh: '皮肤预约', en: 'Book skin' }
      }
    },
    {
      id: 'pillow',
      imgSrc: '',
      color: '#e2d6bd',
      tone: '#fff5ee',
      size: 58,
      start: [0.16, 0.79],
      speed: 43,
      rest: [1600, 3200],
      label: { ko: '베개 모찌', ja: 'まくらもち', zh: '枕头麻薯', en: 'Pillow mochi' },
      messages: {
        ko: ['푹신한 베개, 오늘 밤 여기서', '호텔 예약, 제가 도와드릴게요', '포근한 방 준비해 둘게요'],
        ja: ['ふかふかの枕で、今夜はここで', 'ホテル予約、お手伝いします', 'あたたかいお部屋をご用意しますね'],
        zh: ['软软的枕头，今晚就住这儿', '酒店预订我来帮您', '给您留一间暖暖的房间'],
        en: ['Fluffy pillow — stay tonight', 'I can help you book the hotel', 'Cozy room, waiting for you']
      },
      action: {
        type: 'book', care: 'stay',
        cta: { ko: '호텔 예약', ja: 'ホテル予約', zh: '酒店预订', en: 'Book hotel' }
      }
    }
  ];

  /* ================= 담당 비서 문구 =================
     칩·패널·첫 방문 안내·뷰별 케어 한마디 (ko/ja/zh/en) */
  var TXT = {
    badge: { ko: '담당 비서', ja: '専属アシスタント', zh: '专属助理', en: 'My Assistant' },
    change: { ko: '변경', ja: '変更', zh: '更换', en: 'Change' },
    close: { ko: '닫기', ja: '閉じる', zh: '关闭', en: 'Close' },
    pickTitle: { ko: '누가 챙겨 드릴까요?', ja: '誰に担当してもらいますか？', zh: '让谁来照顾您？', en: 'Who looks after you?' },
    onboard: {
      ko: '안녕하세요! 오늘부터 제가 담당 비서예요. 다른 친구나 아래 칩을 누르면 담당 비서가 바뀌어요.',
      ja: 'こんにちは！今日から私が担当アシスタントです。他の子や下のチップを押すと担当が変わります。',
      zh: '你好！从今天起由我来当您的专属助理。点其他小家伙或下面的小标签就能更换。',
      en: 'Hi! I’m your assistant from today. Tap another friend or the chip below to switch.'
    }
  };

  /* 뷰별 전담 케어 한마디 — 담당 비서가 지금 화면에 맞춰 건네는 말 */
  var CARE = {
    home: {
      cat: {
        ko: '오늘 일정부터 같이 짜 볼까요? 숙박·진료·이동 모두 제가 챙길게요',
        ja: '今日の予定から一緒に組みましょう。宿泊・診療・移動まで私が担当します',
        zh: '先从今天的行程看起吧，住宿、诊疗、出行都交给我',
        en: 'Shall we plan the whole stay? Lodging, care and transfers are mine'
      },
      panda: {
        ko: '공항 픽업과 통역은 제가 맡아요. 도착편 시간만 알려 주세요',
        ja: '空港送迎と通訳は私が担当します。到着便の時間だけ教えてください',
        zh: '机场接送和翻译由我负责，只要告诉我到达时间',
        en: 'Airport pickup and interpreting are mine — just tell me your flight time'
      },
      tooth: {
        ko: '치아 상태 먼저 확인해 볼까요? 상담은 3분이면 돼요',
        ja: 'まず歯の状態を確認しましょう。相談は3分で大丈夫',
        zh: '先看看牙齿状态吧，咨询只要3分钟',
        en: 'Shall we check your teeth first? A consult takes 3 minutes'
      },
      peach: {
        ko: '피부 컨디션 좋은 날로 시술 일정을 잡아 드릴게요',
        ja: '肌の調子がいい日に施術を合わせますね',
        zh: '帮您把护理排在皮肤状态好的日子',
        en: 'I’ll line up your treatment on a good skin day'
      },
      pillow: {
        ko: '숙소부터 잡으면 마음이 편해요. 제가 도와드릴게요',
        ja: '宿から決めると安心です。お手伝いしますね',
        zh: '先定好住宿会安心些，我来帮您',
        en: 'Once the stay is set the rest feels easy — let me help'
      }
    },
    book: {
      1: {
        ko: '일정과 인원만 정하면 나머지는 제가 챙겨요. 체크인 날짜부터 볼까요?',
        ja: '日程と人数だけ決めれば、あとは私が。チェックイン日から見ましょうか？',
        zh: '只要定好日期和人数，其余交给我。先看入住日吧？',
        en: 'Just set the dates and guests — I’ll handle the rest. Start with check-in?'
      },
      2: {
        ko: '받고 싶은 케어를 고르면 잘 맞는 객실을 골라 드려요',
        ja: '受けたいケアを選んだら、合う客室を選びますね',
        zh: '选好想做的护理，我帮您挑合适的客房',
        en: 'Pick the care you want — I’ll match the right room'
      },
      3: {
        ko: '조용한 층으로 잡아 드릴까요? 인원에 맞춰 골라 드려요',
        ja: '静かな階にしましょうか？人数に合わせて選びます',
        zh: '要不要选安静的楼层？按人数帮您挑',
        en: 'Shall I pick a quiet floor? I’ll match it to your party'
      },
      4: {
        ko: '공항 픽업, 클리닉 이동, 조식까지 여기서 한 번에 챙길 수 있어요',
        ja: '空港送迎、クリニック移動、朝食までここで一度に手配できます',
        zh: '机场接送、诊所移动、早餐都能在这里一次搞定',
        en: 'Airport pickup, clinic transfers and breakfast — all here at once'
      },
      5: {
        ko: '연락처만 남겨 주시면 예약 확인 소식을 제가 보내 드려요',
        ja: '連絡先だけ入れてもらえば、確認のご連絡は私から送ります',
        zh: '只要留下联系方式，确认消息由我来发',
        en: 'Leave your contact and I’ll send the confirmation for you'
      },
      6: {
        ko: '마지막 확인이에요. 날짜·인원·옵션 한 번만 봐 주세요',
        ja: '最後の確認です。日程・人数・オプションを一度だけ見てください',
        zh: '最后确认一下，请看一眼日期、人数和选项',
        en: 'Last check — one look at dates, guests and options'
      }
    },
    myHave: {
      ko: '예약 확인했어요. 체크인과 시술 전 준비사항, 미리 알려 드릴게요',
      ja: '予約を確認しました。チェックインと施術前の注意、事前にお知らせしますね',
      zh: '预约已确认，入住和术前注意事项我会提前告诉您',
      en: 'Booking confirmed — I’ll remind you of check-in and pre-treatment prep'
    },
    myNone: {
      ko: '아직 예약이 없어요. 지금 바로 잡아 드릴까요?',
      ja: 'まだ予約がありません。今すぐ取りましょうか？',
      zh: '还没有预约，现在帮您订好吗？',
      en: 'No booking yet — shall I set one up now?'
    },
    done: {
      ko: '예약이 접수됐어요. 확정되면 가장 먼저 알려 드릴게요',
      ja: '予約を受け付けました。確定したら真っ先にお知らせします',
      zh: '预约已受理，一旦确认我会第一时间通知您',
      en: 'Your booking is in — I’ll tell you the moment it’s confirmed'
    },
    info: {
      ko: '호텔은 양산 BENIKEA예요. 김해공항에서 29분, 클리닉까지 픽업도 돼요',
      ja: 'ホテルは梁山のBENIKEA。金海空港から29分、クリニックまでの送迎もできます',
      zh: '酒店在梁山的BENIKEA，距金海机场29分钟，去诊所也能接送',
      en: 'The hotel is BENIKEA Yangsan — 29 min from Gimhae Airport, with clinic transfers'
    }
  };

  /* ---------- 손그림 크레용 그림 (imgSrc 가 없을 때만 사용) ----------
     5마리 × 6표정(idle·walk·happy·sleep·wink·shy)을 모두 인라인 SVG로 그린다.
       · 먹선: 진회색(#4a423d), 둥근 끝(round cap), 좌표를 결정적으로 조금씩
         흔들어(wob) 삐뚤빼뚤한 손그림 선을 만든다.
       · 질감: feTurbulence + feDisplacementMap 필터로 선 가장자리를 거칠게
         긁어 크레용/연필 느낌을 낸다. (필터 id 는 인스턴스마다 새로 발급)
       · 채색은 최소: 흰 바탕 + 볼 분홍 + 캐릭터별 포인트 1색.
     눈 두 개를 CSS(.mo-eye)로 깜빡이던 예전 방식은 표정 전환으로 대신한다. */
  var INK = '#4a423d';
  var PAPER = '#fffdf8';
  var FILL = { cat: '#fffdf8', panda: '#fffdf8', tooth: '#fffefb', peach: '#ffdcc9', pillow: '#fdfaf1' };
  var CHEEK = '#f6c1cb';
  var CHEEK_BY = { peach: '#f0917f' };    // 복숭이는 살구빛 볼
  var CRAYON_FILTER = true;   // false 로 두면 필터 없이 선만으로 그린다
  var EXPR = ['idle', 'walk', 'happy', 'sleep', 'wink', 'shy'];
  var fidSeq = 0;

  function hash(s) {
    var x = 2166136261;
    for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    return x >>> 0;
  }
  function rng(a) {
    a = a >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), 1 | t);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function fmt(v) { return String(Math.round(v * 10) / 10); }
  function wob(d, seed, amp) {
    var r = rng(seed);
    return d.replace(/-?\d+(?:\.\d+)?/g, function (m) {
      var v = parseFloat(m);
      return fmt(v + (r() * 2 - 1) * amp);
    });
  }
  function shape(d, key, fill, sw, amp) {
    return '<path d="' + wob(d, hash(key), amp == null ? 0.45 : amp) + '" fill="' + (fill || PAPER) +
      '" stroke="' + INK + '" stroke-width="' + (sw || 2.7) + '" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  function outline(d, key, sw) {
    return '<path d="' + wob(d, hash(key + 'ol'), 0.46) + '" fill="none" stroke="' + INK +
      '" stroke-width="' + (sw || 2.92) + '" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  function stroke(d, key, sw, color, amp) {
    return '<path d="' + wob(d, hash(key), amp == null ? 0.2 : amp) + '" fill="none" stroke="' + (color || INK) +
      '" stroke-width="' + (sw || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function fillShape(d, key, fill, amp) {
    return '<path d="' + wob(d, hash(key), amp == null ? 0.45 : amp) + '" fill="' + fill + '" stroke="none"/>';
  }
  /* 베갯잇 스티치 — 얇은 점선 한 줄 (크레용 톤이므로 좌표만 살짝 흔든다) */
  function stitch(d, key, sw, color) {
    return '<path d="' + wob(d, hash(key), 0.16) + '" fill="none" stroke="' + (color || '#c3b2a0') +
      '" stroke-width="' + (sw || 1.05) + '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.1 2.4"/>';
  }
  function cheek(cx, cy, rx, ry, key, base) {
    return '<ellipse cx="' + fmt(cx + 0.1) + '" cy="' + fmt(cy) + '" rx="' + fmt(rx) + '" ry="' + fmt(ry) +
      '" transform="rotate(' + (hash(key) % 13 - 6) + ' ' + fmt(cx) + ' ' + fmt(cy) + ')" fill="' + (base || CHEEK) + '" opacity=".92"/>';
  }
  function dot(x, y, r, color) {
    return '<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(r) + '" fill="' + (color || INK) + '"/>';
  }

  /* --- decorations (ink doodles) --- */
  function heart(x, y, s, key) {
    var k = s / 4.4;
    var d = 'M' + fmt(x) + ' ' + fmt(y + 4.4 * k) +
      'C' + fmt(x - 4.6 * k) + ' ' + fmt(y + 0.4 * k) + ' ' + fmt(x - 5.6 * k) + ' ' + fmt(y - 3.4 * k) + ' ' + fmt(x - 2.7 * k) + ' ' + fmt(y - 4.4 * k) +
      'C' + fmt(x - 1.0 * k) + ' ' + fmt(y - 5.0 * k) + ' ' + fmt(x + 0.1 * k) + ' ' + fmt(y - 3.6 * k) + ' ' + fmt(x + 0.2 * k) + ' ' + fmt(y - 2.4 * k) +
      'C' + fmt(x + 0.3 * k) + ' ' + fmt(y - 3.6 * k) + ' ' + fmt(x + 1.4 * k) + ' ' + fmt(y - 5.0 * k) + ' ' + fmt(x + 3.1 * k) + ' ' + fmt(y - 4.4 * k) +
      'C' + fmt(x + 6.0 * k) + ' ' + fmt(y - 3.4 * k) + ' ' + fmt(x + 5.0 * k) + ' ' + fmt(y + 0.4 * k) + ' ' + fmt(x) + ' ' + fmt(y + 4.4 * k) + 'Z';
    return stroke(d, key, 1.6, INK, 0.1);
  }
  function zee(x, y, s, key) {
    var d = 'M' + fmt(x) + ' ' + fmt(y) + 'h' + fmt(s) + 'l' + fmt(-s) + ' ' + fmt(s * 1.02) + 'h' + fmt(s);
    return stroke(d, key, 1.65, INK, 0.08);
  }
  function sparkle(x, y, s, key, color) {
    var d = 'M' + fmt(x) + ' ' + fmt(y - s) + 'q' + fmt(s * 0.34) + ' ' + fmt(s * 0.66) + ' ' + fmt(s) + ' ' + fmt(s) +
      'q' + fmt(-s * 0.66) + ' ' + fmt(s * 0.34) + ' ' + fmt(-s) + ' ' + fmt(s) +
      'q' + fmt(-s * 0.34) + ' ' + fmt(-s * 0.66) + ' ' + fmt(-s) + ' ' + fmt(-s) +
      'q' + fmt(s * 0.66) + ' ' + fmt(-s * 0.34) + ' ' + fmt(s) + ' ' + fmt(-s) + 'Z';
    return '<path d="' + wob(d, hash(key), 0.1) + '" fill="' + (color || INK) + '" stroke="none"/>';
  }
  function dash(x, y, len, ang, key, sw) {
    var r = ang * Math.PI / 180;
    var d = 'M' + fmt(x) + ' ' + fmt(y) + 'L' + fmt(x + Math.cos(r) * len) + ' ' + fmt(y + Math.sin(r) * len);
    return stroke(d, key, sw || 1.6, INK, 0.06);
  }

  /* --- face per expression ---
     눈 색: 팬더는 까만 눈 패치 위에서도 표정이 또렷하게 보이도록 흰 눈선을 쓴다.
     (입은 모든 캐릭터가 먹선 그대로) */
  var EYE_INK = { panda: '#fffdf8' };
  var EYE_W = { panda: 1.3 };

  function face(g, expr, key, id) {
    var s = '';
    var ex1 = g.eyes[0], ex2 = g.eyes[1], ey = g.ey, mx = g.mx, my = g.my;
    var cs = (expr === 'happy' || expr === 'wink') ? 1.15 : (expr === 'shy' ? 1.32 : 1);
    var ei = EYE_INK[id] || INK;      // 눈선 색
    var ew = EYE_W[id] || 1;          // 눈선 굵기 배율
    s += cheek(g.cheeks[0][0], g.cheeks[0][1], g.cw * cs, g.ch * cs, key + 'c1', CHEEK_BY[id]);
    s += cheek(g.cheeks[1][0], g.cheeks[1][1], g.cw * cs, g.ch * cs, key + 'c2', CHEEK_BY[id]);

    if (expr === 'walk') {
      s += stroke('M' + fmt(ex1 - 4.5) + ' ' + fmt(ey - 1.7) + 'L' + fmt(ex1 - 2.2) + ' ' + fmt(ey) + 'L' + fmt(ex1 - 4.5) + ' ' + fmt(ey + 1.7), key + 'e1', 1.65 * ew, ei);
      s += stroke('M' + fmt(ex2 + 4.5) + ' ' + fmt(ey - 1.7) + 'L' + fmt(ex2 + 2.2) + ' ' + fmt(ey) + 'L' + fmt(ex2 + 4.5) + ' ' + fmt(ey + 1.7), key + 'e2', 1.65 * ew, ei);
      s += stroke('M' + fmt(mx - 3.3) + ' ' + fmt(my - 0.7) + 'q1.65 2.3 3.3 0q1.65 2.3 3.3 0', key + 'm', 1.6);
    } else if (expr === 'happy') {
      s += stroke('M' + fmt(ex1 - 2.7) + ' ' + fmt(ey + 1.1) + 'q2.7 -3.4 5.4 0', key + 'e1', 1.7 * ew, ei);
      s += stroke('M' + fmt(ex2 - 2.7) + ' ' + fmt(ey + 1.1) + 'q2.7 -3.4 5.4 0', key + 'e2', 1.7 * ew, ei);
      s += stroke('M' + fmt(mx - 3.4) + ' ' + fmt(my - 1.1) + 'q3.4 3.7 6.8 0', key + 'm', 1.65);
    } else if (expr === 'wink') {
      /* 한쪽 눈은 웃으며 감고, 다른 쪽은 초롱초롱 — 윙크 */
      s += stroke('M' + fmt(ex1 - 2.9) + ' ' + fmt(ey + 1.0) + 'q2.9 -3.6 5.8 0', key + 'e1', 1.75 * ew, ei);
      s += dot(ex2, ey, 1.95 * ew, ei);
      s += stroke('M' + fmt(ex2 - 2.4) + ' ' + fmt(ey - 3.6) + 'q2.4 -2.0 4.8 0', key + 'bw', 1.1 * ew, ei);
      s += stroke('M' + fmt(mx - 2.9) + ' ' + fmt(my - 0.9) + 'q2.9 3.3 5.8 0', key + 'm', 1.7);
      s += stroke('M' + fmt(mx + 1.4) + ' ' + fmt(my + 1.5) + 'q1.1 1.2 0 2.0', key + 'tg', 1.15);
    } else if (expr === 'shy') {
      /* 부끄 — 눈을 살짝 내리깔고 입은 작은 동그라미 */
      s += stroke('M' + fmt(ex1 - 2.6) + ' ' + fmt(ey - 0.5) + 'q2.6 3.0 5.2 0', key + 'e1', 1.7 * ew, ei);
      s += stroke('M' + fmt(ex2 - 2.6) + ' ' + fmt(ey - 0.5) + 'q2.6 3.0 5.2 0', key + 'e2', 1.7 * ew, ei);
      s += '<ellipse cx="' + fmt(mx) + '" cy="' + fmt(my + 0.8) + '" rx="1.55" ry="1.9" fill="' + INK + '"/>';
    } else if (expr === 'sleep') {
      s += stroke('M' + fmt(ex1 - 2.8) + ' ' + fmt(ey - 0.6) + 'q2.8 2.7 5.6 0', key + 'e1', 1.65 * ew, ei);
      s += stroke('M' + fmt(ex2 - 2.8) + ' ' + fmt(ey - 0.6) + 'q2.8 2.7 5.6 0', key + 'e2', 1.65 * ew, ei);
      s += stroke('M' + fmt(mx - 2.0) + ' ' + fmt(my - 0.4) + 'q1 1.5 2 0q1 1.5 2 0', key + 'm', 1.55);
    } else {
      s += dot(ex1, ey, 1.55 * ew, ei);
      s += dot(ex2, ey, 1.55 * ew, ei);
      s += stroke('M' + fmt(mx - 1.7) + ' ' + fmt(my - 1.5) + 'L' + fmt(mx + 1.7) + ' ' + fmt(my + 1.5), key + 'm1', 1.55);
      s += stroke('M' + fmt(mx + 1.7) + ' ' + fmt(my - 1.5) + 'L' + fmt(mx - 1.7) + ' ' + fmt(my + 1.5), key + 'm2', 1.55);
    }
    return s;
  }

  /* --- decorations by expression (자리: 캐릭터별) --- */
  var DASH = {
    cat:   [[3.2, 30.0, -12, 4.0], [2.2, 37.4, -2, 4.6], [3.8, 44.4, 10, 3.4]],
    panda: [[4.4, 28.0, -12, 4.0], [3.4, 35.0, -2, 4.6], [4.8, 42.0, 9, 3.4]],
    tooth: [[5.6, 26.0, -10, 3.8], [4.6, 33.0, -2, 4.4], [6.0, 40.0, 8, 3.2]],
    peach: [[5.4, 27.0, -12, 4.0], [4.4, 34.0, -2, 4.6], [5.8, 41.0, 8, 3.4]],
    pillow: [[4.6, 30.0, -12, 4.0], [3.4, 37.2, -2, 4.4], [4.8, 44.2, 10, 3.2]]
  };
  var ZZZ = {
    cat:   [[5.2, 13.4, 3.2], [9.8, 7.8, 2.4]],
    panda: [[45.8, 12.0, 3.2], [50.8, 6.4, 2.4]],
    tooth: [[49.4, 10.8, 3.0], [53.4, 5.6, 2.3]],
    peach: [[45.0, 13.0, 3.1], [50.2, 7.4, 2.4]],
    pillow: [[44.2, 9.2, 3.0], [49.8, 4.4, 2.3]]
  };

  function deco(expr, id, key) {
    var s = '';
    if (expr === 'happy') {
      s += heart(52.4, 7.6, 3.4, key + 'h');
    } else if (expr === 'wink') {
      s += sparkle(51.6, 20.4, 2.4, key + 'sp', '#f4c65c');
      s += sparkle(10.8, 13.4, 1.6, key + 'sp2', '#f4c65c');
    } else if (expr === 'shy') {
      s += heart(52.2, 8.2, 2.8, key + 'h');
      s += sparkle(9.6, 18.6, 1.5, key + 'sp', '#f4c65c');
    } else if (expr === 'sleep') {
      var z = ZZZ[id] || ZZZ.cat;
      s += zee(z[0][0], z[0][1], z[0][2], key + 'z1');
      s += zee(z[1][0], z[1][1], z[1][2], key + 'z2');
    } else if (expr === 'walk') {
      var d = DASH[id] || DASH.cat;
      s += dash(d[0][0], d[0][1], d[0][3], d[0][2], key + 'd1', 1.5);
      s += dash(d[1][0], d[1][1], d[1][3], d[1][2], key + 'd2', 1.5);
      s += dash(d[2][0], d[2][1], d[2][3], d[2][2], key + 'd3', 1.5);
    }
    return s;
  }

  function wrap(inner, id, expr) {
    var cls = 'mo mo-' + id + ' expr-' + expr;
    if (!CRAYON_FILTER) return '<svg viewBox="0 0 64 64" class="' + cls + '" aria-hidden="true">' + inner + '</svg>';
    var fid = 'scCr' + (++fidSeq);
    return '<svg viewBox="0 0 64 64" class="' + cls + '" aria-hidden="true">' +
      '<defs><filter id="' + fid + '" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="2" seed="' + (fidSeq % 9 + 3) + '" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.0" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>' +
      '<g filter="url(#' + fid + ')">' + inner + '</g></svg>';
  }

  /* ================= 캐릭터별 그림 ================= */
  var GEO = {
    cat:   { eyes: [26.4, 38.4], ey: 32.8, mx: 32.4, my: 37.0, cheeks: [[20.6, 37.8], [44.2, 37.8]], cw: 3.1, ch: 2.1 },
    panda: { eyes: [25.4, 38.6], ey: 35.4, mx: 32.0, my: 44.6, cheeks: [[17.0, 44.0], [47.0, 44.0]], cw: 3.0, ch: 2.0 },
    tooth: { eyes: [25.3, 38.9], ey: 24.8, mx: 32.0, my: 29.9, cheeks: [[19.7, 29.3], [44.3, 29.3]], cw: 3.0, ch: 1.9 },
    peach: { eyes: [26.2, 38.0], ey: 36.6, mx: 32.0, my: 41.8, cheeks: [[21.0, 42.0], [43.0, 42.0]], cw: 2.9, ch: 2.0 },
    pillow: { eyes: [26.0, 37.2], ey: 37.3, mx: 32.2, my: 41.8, cheeks: [[20.9, 42.6], [43.6, 42.6]], cw: 2.9, ch: 2.0 }
  };

  var BODY = {
    cat:
      'M12.2 21.6C11.0 17.2 11.6 12.6 13.2 9.8C13.8 8.9 14.6 9.0 14.9 9.9C17.2 13.2 21.0 15.0 24.8 15.4C28.2 14.2 31.8 14.0 34.8 14.8C38.4 14.6 42.4 12.8 45.0 9.6C45.4 8.8 46.2 9.0 46.6 9.8C48.2 12.6 49.2 16.8 48.4 21.0C52.2 24.6 55.0 29.4 55.4 34.4C56.0 43.4 46.2 49.8 32.8 50.0C19.6 50.2 8.6 44.4 7.4 36.0C6.8 30.4 8.8 25.4 12.2 21.6Z',
    panda:
      'M32.2 12.6C45.0 12.4 55.6 20.6 55.9 32.2C56.2 44.4 46.0 52.8 32.2 53.0C18.4 52.8 8.2 44.4 8.5 32.2C8.8 20.6 19.4 12.4 32.2 12.6Z',
    tooth:
      'M31.7 13.9C26.1 9.5 17.9 9.1 13.3 14.2C8.7 19.3 9.7 26.9 12.3 34.8C14 39.7 15.1 46.7 18.7 47.6C21.8 48.5 22.5 41.8 24.6 38.3C25.9 36 27.6 34.6 32 34.6C36.4 34.6 38.1 36 39.4 38.3C41.5 41.8 42.2 48.5 45.3 47.6C48.9 46.7 50 39.7 51.7 34.8C54.3 26.9 55.3 19.3 50.7 14.2C46.1 9.1 37.9 9.5 32.3 13.9Z',
    peach:
      'M32.0 18.6C29.4 13.8 25.2 11.6 21.8 13.0C16.0 15.4 11.6 21.8 11.4 30.2C11.2 40.0 18.4 51.0 27.4 52.6C30.6 53.1 33.4 53.1 36.6 52.6C45.6 51.0 52.8 40.0 52.6 30.2C52.4 21.8 48.0 15.4 42.2 13.0C38.8 11.6 34.6 13.8 32.0 18.6Z',
    pillow:
      'M14.8 12.5C22.0 10.9 26.8 15.2 32.2 15.3C37.6 15.2 42.4 10.9 49.4 12.5C51.7 14.0 52.9 16.4 53.0 18.9L53.2 45.6C53.2 48.4 51.2 50.6 48.4 50.8C44.6 51.9 38.4 52.1 32.2 52.1C26.0 52.0 19.6 51.8 15.8 50.9C13.2 51.0 10.9 48.9 10.9 46.2L10.8 18.6C10.8 16.2 12.2 13.9 14.8 12.5Z'
  };

  function extra(id, key, layer) {
    var s = '';
    if (id === 'panda' && layer === 'behind') {
      // 동글동글한 까만 귀 두 개 (얼굴 뒤에 깔린다)
      s += '<circle cx="15.6" cy="16.0" r="7.6" fill="' + INK + '" stroke="none"/>';
      s += '<circle cx="48.8" cy="16.0" r="7.6" fill="' + INK + '" stroke="none"/>';
      s += '<circle cx="15.6" cy="15.4" r="3.6" fill="#6b625c" stroke="none"/>';
      s += '<circle cx="48.8" cy="15.4" r="3.6" fill="#6b625c" stroke="none"/>';
    } else if (id === 'peach' && layer === 'behind') {
      // 꼭지 + 연두 잎사귀 (작게 그리면 묻혀서 넉넉하게)
      s += stroke('M32.0 18.9C32.5 16.2 32.7 14.2 32.3 12.4', key + 'stem', 1.7, '#7fa04f');
      s += '<path d="' + wob('M32.6 13.2C34.8 8.4 40.2 7.8 42.8 10.4C40.8 14.4 35.8 15.6 32.6 13.2Z', hash(key + 'leaf1'), 0.24) +
        '" fill="#aad46f" stroke="#7fa04f" stroke-width="1.5" stroke-linejoin="round"/>';
      s += '<path d="' + wob('M31.8 14.0C29.8 10.4 26.2 9.9 24.0 11.9C25.6 15.0 29.3 15.8 31.8 14.0Z', hash(key + 'leaf2'), 0.24) +
        '" fill="#c3e28d" stroke="#7fa04f" stroke-width="1.3" stroke-linejoin="round"/>';
    } else if (id === 'cat' && layer === 'front') {
      // 회색 반점(왼쪽 귀 + 이마) + 크레용 결
      s += fillShape('M14.3 10.6C16.8 13.8 20.6 15.8 24.8 16.8C27.8 17.6 30.4 18.2 32.4 17.8C33.4 20.4 31.8 23.8 28.4 25.4C24.8 27.0 20.4 26.2 17.2 23.6C14.4 21.4 12.6 17.2 12.4 13.6C12.2 11.8 13.0 10.6 14.3 10.6Z', key + 'patch', '#cdc6bf');
      s += stroke('M15.8 12.4C18.2 15.4 21.2 17.4 24.8 18.4', key + 'h1', 1.05, '#b0a8a1', 0.1);
      s += stroke('M19.0 12.0C21.2 14.8 23.6 16.6 26.4 17.8', key + 'h2', 0.95, '#b8b0a9', 0.1);
      s += stroke('M17.4 17.4C19.4 19.8 21.8 21.6 24.4 22.6', key + 'h3', 0.95, '#b8b0a9', 0.1);
      s += stroke('M21.2 21.0C23.4 22.6 25.8 23.4 27.8 23.6', key + 'h4', 0.9, '#c0b8b1', 0.1);
      s += fillShape('M10.6 36.4C12.4 34.8 14.8 35.4 15.4 37.0C14.4 38.8 11.8 38.6 10.6 36.4Z', key + 'smudge', '#d3ccc5');
    } else if (id === 'tooth' && layer === 'front') {
      s += sparkle(56.0, 22.0, 2.2, key + 'sp', '#f0d391');
      s += sparkle(8.0, 21.2, 1.6, key + 'sp2', '#f0d391');
    } else if (id === 'panda' && layer === 'front') {
      // 꼬리표 눈 패치 두 개 — 표정 눈은 흰 눈선으로 이 위에 그린다
      s += '<ellipse cx="25.4" cy="35.4" rx="5.6" ry="6.4" transform="rotate(14 25.4 35.4)" fill="' + INK + '" stroke="none"/>';
      s += '<ellipse cx="38.6" cy="35.4" rx="5.6" ry="6.4" transform="rotate(-14 38.6 35.4)" fill="' + INK + '" stroke="none"/>';
    } else if (id === 'peach' && layer === 'front') {
      // 촉촉한 과즙 광택 + 가운데 잔 골
      s += '<path d="' + wob('M22.6 25.0C24.4 22.0 27.2 20.2 30.0 19.4C30.9 19.1 31.6 20.1 31.0 20.9C28.8 23.4 26.6 26.2 25.4 29.0C25.0 30.1 23.3 29.8 23.2 28.6C23.1 27.3 23.6 26.2 22.6 25.0Z', hash(key + 'shine'), 0.18) + '" fill="#ffffff" opacity=".72" stroke="none"/>';
      s += stroke('M32.1 20.6C31.5 25.4 31.4 30.0 31.9 33.6', key + 'seam', 1.3, '#e8a189', 0.12);
    } else if (id === 'pillow' && layer === 'front') {
      // 베갯잇 가장자리를 따라 얇은 스티치 두 줄 (윗변 눌린 곡선 + 아랫변)
      s += stitch('M16.2 16.4C22.6 15.0 27.2 18.8 32.2 18.9C37.2 18.8 41.8 15.0 48.2 16.4', key + 'st1');
      s += stitch('M15.4 47.0C19.6 48.0 25.8 48.4 32.2 48.4C38.6 48.4 44.8 47.8 48.6 46.9', key + 'st2');
    }
    return s;
  }

  function art(id, expr) {
    id = BODY[id] ? id : 'cat';
    expr = EXPR.indexOf(expr) > -1 ? expr : 'idle';
    var g = GEO[id], key = id + ':' + expr;
    var head = shape(BODY[id], key + 'body', FILL[id], 2.92, 0.46);
    var inner = extra(id, key, 'behind') + head + extra(id, key, 'front') +
      (id === 'cat' ? outline(BODY[id], key + 'body') : '') + face(g, expr, key, id) + deco(expr, id, key);
    return wrap(inner, id, expr);
  }

  /* 5마리 × 6표정을 미리 만들어 둔다(전환할 때 문자열만 갈아 끼우면 됨). */
  var ART = {};
  ['cat', 'panda', 'tooth', 'peach', 'pillow'].forEach(function (id) {
    ART[id] = {};
    EXPR.forEach(function (e) { ART[id][e] = art(id, e); });
  });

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

  /* 이전 버전에서 쓰던 마스코트 id → 지금 id
     (저장된 대장 값이 그대로 남아 있어도 지금 캐릭터로 읽힌다) */
  var ID_ALIAS = { cloud: 'pillow', drop: 'peach', pink: 'panda' };
  function canonId(id) { return ID_ALIAS[id] || id; }

  var st = {
    root: null, lang: 'ko', hidden: false, mounted: false, active: false,
    leader: 'cat', followOrder: [], idleBase: 0,
    nodes: {}, pos: {}, path: [], expr: {}, solo: false,
    reactIdx: {}, msgIdx: {},
    picker: false, hadSaved: false, assistNode: null, chipNode: null, panelNode: null,
    /* 교체형 산책 레이어 → 하단 구석 고정 도크. 본문 위를 돌아다니지 않는다. */
    docked: true, dockNode: null,
    raf: null, last: 0, dimAt: 0, boundsAt: 0, reduced: false,
    bubbleTimer: null, cycleTimer: null, introTimer: null, introDone: false
  };

  /* 표정 규칙 — 걷는 중 walk · 2초 멈추면 idle · 6초 멈추면 sleep
     탭하면 REACTIONS 순서대로 표정+몸짓이 한 번씩 나온다. */
  var EXPR_CFG = { walkStop: 2000, sleepStop: 6000 };

  /* 탭 리액션 — 누를 때마다 이 순서로 표정과 몸짓이 바뀐다.
       expr: 얼굴 그림 · move: CSS 몸짓 클래스(is-) · ms: 지속 시간 */
  var REACTIONS = [
    { expr: 'happy', move: 'hop',    ms: 760 },   // 방긋 + 폴짝
    { expr: 'wink',  move: 'spin',   ms: 980 },   // 윙크 + 빙글 점프 회전
    { expr: 'shy',   move: 'wiggle', ms: 900 },   // 부끄 + 좌우로 흔들
    { expr: 'sleep', move: 'doze',   ms: 1080 }   // 졸기 + 스르르
  ];
  /* 마스코트마다 첫 리액션을 다르게 시작해, 처음 눌렀을 때도 서로 다른 몸짓이 나온다. */
  function reactStart(id) {
    for (var i = 0; i < MASCOTS.length; i++) if (MASCOTS[i].id === id) return i % REACTIONS.length;
    return 0;
  }
  function nextReaction(id) {
    if (st.reactIdx[id] === undefined) st.reactIdx[id] = reactStart(id);
    var i = st.reactIdx[id] % REACTIONS.length;
    st.reactIdx[id] = (i + 1) % REACTIONS.length;
    return REACTIONS[i];
  }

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
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function dist(x1, y1, x2, y2) { return Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)); }

  /* 화면 폭에 따른 캐릭터 배율 — 하단 구석 도크에 작게 모여 앉는 크기.
     MASCOTS 의 size(기준 px)에 이 배율을 곱해 실제 크기로 쓴다.
     모바일은 30px 안팎(왼쪽 담당 비서 칩과 겹치지 않는 폭), 넓은 화면은 조금 더 크게. */
  function sizeScale() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    if (vw >= 1100) return 0.95;
    if (vw >= 700) return 0.80;
    if (vw >= 390) return 0.54;   /* 30~31px — 왼쪽 담당 비서 칩과 겹치지 않는 폭 */
    return 0.50;
  }
  function applySize() {
    var s = sizeScale();
    for (var i = 0; i < MASCOTS.length; i++) {
      var m = MASCOTS[i];
      if (!m._base) m._base = m.size;
      m.size = Math.max(8, Math.round(m._base * s));
    }
  }

  /* 도크를 탭바(그리고 예약 화면의 '다음' 버튼 막대) 바로 위 오른쪽 구석에 고정한다.
     오른쪽 끝은 앱 카드의 오른쪽 선에 맞춘다. */
  function placeDock() {
    var dock = st.dockNode;
    if (!dock) return;
    var vh = window.innerHeight || document.documentElement.clientHeight || 640;
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var bottom = 10;
    var tb = document.querySelector('.tabbar');
    if (tb) {
      var tr = tb.getBoundingClientRect();
      if (tr.height > 0 && tr.bottom > 0) bottom = Math.max(bottom, Math.round(vh - tr.top + 8));
    }
    var act = document.querySelector('.actions');
    if (act) {
      var ar = act.getBoundingClientRect();
      if (ar.height > 0 && ar.top > 0 && ar.top < vh) bottom = Math.max(bottom, Math.round(vh - ar.top + 8));
    }
    var right = 10;
    var app = document.getElementById('app');
    if (app) {
      var apr = app.getBoundingClientRect();
      if (apr.width > 0) right = Math.max(10, Math.round(vw - apr.right + 10));
    }
    dock.style.bottom = bottom + 'px';
    dock.style.right = right + 'px';
  }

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
    if (st.solo) {
      /* 예약 화면: 아래 고정 '다음' 버튼(.actions)·입력칸을 건드리지 않도록 위쪽 띠에서만 */
      var actH = 0;
      var act = document.querySelector('.actions');
      if (act) {
        var ar = act.getBoundingClientRect();
        if (ar.height > 0) actH = Math.max(0, b.vh - ar.top) + 8;
      }
      b.b = Math.min(b.b, Math.round(b.vh - tabh - actH));
      b.b = Math.min(b.b, Math.round(b.t + (b.b - b.t) * 0.55));
    }
    return b;
  }

  /* ---------------- 말풍선 ---------------- */
  function msgList(m) {
    return m.messages[st.lang] || m.messages.ko || [];
  }
  /* 자동 말풍선은 무작위 */
  function pickText(m) {
    var arr = msgList(m);
    return arr.length ? arr[Math.floor(Math.random() * arr.length)] : '';
  }
  /* 탭할 때는 세 문구를 차례로 — 연달아 눌러도 매번 다른 대사가 나온다. */
  function nextText(m) {
    var arr = msgList(m);
    if (!arr.length) return '';
    var i = (st.msgIdx[m.id] || 0) % arr.length;
    st.msgIdx[m.id] = (i + 1) % arr.length;
    return arr[i];
  }

  /* 말풍선이 떠 있는 동안은 그 마스코트가 멈춰 서서 버튼을 누를 수 있게 한다. */
  var hold = { id: null };
  function releaseHold() {
    if (hold.id && st.pos[hold.id]) st.pos[hold.id].rest = 0;
    hold.id = null;
  }

  /* 말풍선이 떠 있는 동안은 모바일 담당 비서 칩을 잠시 숨김 — 칩이 말풍선 글자를 가리지 않게 */
  function syncAssistantSilent() {
    if (!st.assistNode) return;
    var any = false;
    for (var id in st.nodes) {
      var n = st.nodes[id];
      if (n && n.bubble && n.bubble.classList.contains('is-on')) { any = true; break; }
    }
    st.assistNode.classList.toggle('is-silent', any);
  }

  function hideBubble(id) {
    clearTimeout(st.bubbleTimer);
    var node = st.nodes[id];
    if (node && node.bubble) { node.bubble.classList.remove('is-on'); node.bubble.classList.remove('is-care'); }
    if (node && node.bubbleX) node.bubbleX.hidden = true;
    if (node && node.wrap) node.wrap.classList.remove('is-talking');
    if (!hold.id || hold.id === id) releaseHold();
    syncAssistantSilent();
  }
  function hideAllBubbles() {
    for (var id in st.nodes) {
      if (st.nodes[id].bubble) { st.nodes[id].bubble.classList.remove('is-on'); st.nodes[id].bubble.classList.remove('is-care'); }
      if (st.nodes[id].bubbleX) st.nodes[id].bubbleX.hidden = true;
      if (st.nodes[id].wrap) st.nodes[id].wrap.classList.remove('is-talking');
    }
    releaseHold();
    syncAssistantSilent();
  }

  /* 자동 말풍선은 제목·버튼을 덮는 자리에서는 잠시 미룬다. */
  function showBubbleSafe(id, text, holdMs, isCare) {
    var node = st.nodes[id];
    if (node && node.wrap.classList.contains('is-dim')) return false;
    showBubble(id, text, holdMs, isCare);
    return true;
  }

  function showBubble(id, text, holdMs, isCare) {
    if (st.solo && !isCare) return;   // 예약 화면의 탭 말풍선은 띄우지 않는다(케어 안내만)
    var node = st.nodes[id];
    if (!node) return;
    var m = byId(id) || {};
    hideAllBubbles();

    node.bubbleText.textContent = text || pickText(m);
    /* 예약 화면(한 마리 모드)에서는 화면 이동을 유도하는 CTA 를 달지 않는다 */
    var cta = (!st.solo && m.action && m.action.cta) ? pick(m.action.cta) : '';
    if (cta) {
      node.bubbleBtn.hidden = false;
      node.bubbleBtn.textContent = cta;
      node.bubbleBtn.setAttribute('data-mid', id);
    } else {
      node.bubbleBtn.hidden = true;
    }
    /* 안내(케어) 말풍선은 접을 수 있게 × 버튼을 같이 보여 준다 */
    node.bubble.classList.toggle('is-care', !!isCare);
    if (node.bubbleX) {
      node.bubbleX.hidden = !isCare;
      node.bubbleX.setAttribute('data-mid', id);
    }
    node.wrap.classList.add('is-talking');
    node.bubble.classList.add('is-on');
    syncAssistantSilent();
    if (st.pos[id]) { hold.id = id; st.pos[id].rest = 1e9; }
    clearTimeout(st.bubbleTimer);
    st.bubbleTimer = setTimeout(function () {
      node.bubble.classList.remove('is-on');
      node.wrap.classList.remove('is-talking');
      releaseHold();
      syncAssistantSilent();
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

  /* ---------- 표정 전환용 최소 CSS (style.css 는 건드리지 않는다) ---------- */
  var STYLE_ID = 'sc-mascot-art-style';
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var css =
      '.mo-art{display:block;width:100%;height:100%;transform-origin:50% 100%;}' +
      '.mascots.is-solo .mascot{opacity:.78;}' +
      '.mascots.is-solo .mascot::after{inset:2px;}' +
      '.mascots.is-solo .mascot-wrap.is-dim .mascot{opacity:.6;}' +
      '.mo-art.is-pop{animation:scArtPop .34s cubic-bezier(.34,1.4,.64,1);}' +
      '@keyframes scArtPop{0%{transform:scale(.96)}58%{transform:scale(1.015)}100%{transform:scale(1)}}' +
      '@media (prefers-reduced-motion: reduce){.mo-art.is-pop{animation:none !important;}}';
    var el = document.createElement('style');
    el.id = STYLE_ID;
    el.appendChild(document.createTextNode(css));
    document.head.appendChild(el);
  }

  function build() {
    if (!st.root) return;
    st.root.innerHTML = '';
    st.root.hidden = false;
    st.nodes = {};
    st.expr = {};
    hideAllBubbles();
    clearTimeout(st.bubbleTimer);

    st.root.classList.toggle('is-solo', st.solo);

    /* 하단 구석 도크(오른쪽 아래 고정) */
    var dock = document.createElement('div');
    dock.className = 'mascot-dock' + (st.solo ? ' is-solo' : '');
    st.dockNode = dock;
    st.root.appendChild(dock);
    placeDock();

    if (st.hidden) {
      if (st.solo) return;   // 예약 화면에서 숨김 상태면 아무것도 그리지 않는다
      var show = document.createElement('button');
      show.type = 'button';
      show.className = 'mascot-show';
      show.setAttribute('data-act', 'mascot-show');
      show.setAttribute('aria-label', '마스코트 다시 보기');
      show.innerHTML = '<span aria-hidden="true">✦</span>';
      dock.appendChild(show);
      return;
    }

    var shown = st.solo
      ? MASCOTS.filter(function (m) { return m.id === st.leader; })
      : MASCOTS;

    shown.forEach(function (m) {
      var wrap = document.createElement('div');
      wrap.className = 'mascot-wrap mascot-' + m.id;
      wrap.setAttribute('data-mid', m.id);
      wrap.style.setProperty('--sz', m.size + 'px');
      wrap.style.setProperty('--d', (m.start[0] * 3) + 's');
      wrap.style.setProperty('--tint', m.color || '#f5a3b6');
      if (st.docked) wrap.classList.add('is-edge-r');   /* 말풍선이 화면 밖으로 나가지 않게 오른쪽 정렬 */

      var btn = document.createElement('div');
      btn.className = 'mascot';
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', st.solo ? '-1' : '0');
      if (st.solo) btn.setAttribute('aria-hidden', 'true');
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

      /* 표정 그림은 이 안에서만 갈아 끼운다 (튀는 느낌도 여기에만 건다) */
      var face = document.createElement('span');
      face.className = 'mo-art';
      face.innerHTML = m.imgSrc
        ? '<img class="mascot-img" src="' + m.imgSrc + '" alt="">'
        : art(m.id, 'idle');
      bob.appendChild(face);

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
      var bubX = document.createElement('button');
      bubX.type = 'button';
      bubX.className = 'mb-x';
      bubX.setAttribute('data-act', 'mascot-bubble-close');
      bubX.setAttribute('aria-label', pick(TXT.close));
      bubX.textContent = '×';
      bubX.hidden = true;
      var bubB = document.createElement('button');
      bubB.type = 'button';
      bubB.className = 'mb-a';
      bubB.setAttribute('data-act', 'mascot-action');
      bubB.setAttribute('data-mid', m.id);
      bubB.hidden = true;

      bub.appendChild(bubT);
      bub.appendChild(bubX);
      bub.appendChild(bubB);

      wrap.appendChild(btn);
      wrap.appendChild(bub);
      dock.appendChild(wrap);

      st.nodes[m.id] = {
        wrap: wrap, mascot: btn, hop: hop, flip: flip, art: face,
        bubble: bub, bubbleText: bubT, bubbleBtn: bubB, bubbleX: bubX
      };
    });

    if (!st.solo) {
      var hide = document.createElement('button');
      hide.type = 'button';
      hide.className = 'mascot-hide';
      hide.setAttribute('data-act', 'mascot-hide');
      hide.setAttribute('aria-label', '마스코트 숨기기');
      hide.innerHTML = '×';
      dock.appendChild(hide);
      buildAssistant();          // 현재 담당 비서 칩 + 교체 패널
    } else {
      /* 예약·확인 화면(solo)에서는 칩을 그리지 않는다 — body 에 붙은 이전 칩도 같이 걷어낸다 */
      if (st.assistNode && st.assistNode.parentNode) st.assistNode.parentNode.removeChild(st.assistNode);
      st.assistNode = null; st.chipNode = null; st.panelNode = null;
    }

    updateCrown();
    paint();
  }

  /* ---------- 담당 비서 칩 + 교체 패널 ---------- */
  function buildAssistant() {
    if (!st.root) return;
    if (st.assistNode && st.assistNode.parentNode) {
      st.assistNode.parentNode.removeChild(st.assistNode);   // 언어·비서 변경 시 다시 그린다
    }
    var m = byId(st.leader) || MASCOTS[0];

    var wrap = document.createElement('div');
    wrap.className = 'assistant' + (st.picker ? ' is-open' : '');

    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'ab-chip';
    chip.setAttribute('data-act', 'assistant-switch');
    chip.setAttribute('aria-expanded', st.picker ? 'true' : 'false');
    chip.innerHTML =
      '<span class="ab-crown" aria-hidden="true">' + CROWN + '</span>' +
      '<span class="ab-txt"><span class="ab-label">' + pick(TXT.badge) + '</span>' +
      '<span class="ab-name">' + pick(m.label) + '</span></span>' +
      '<span class="ab-change">' + pick(TXT.change) + '</span>';

    var panel = document.createElement('div');
    panel.className = 'ab-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', pick(TXT.badge));
    panel.hidden = !st.picker;

    var html = '<p class="ab-title">' + pick(TXT.pickTitle) + '</p>';
    MASCOTS.forEach(function (mm) {
      var on = mm.id === st.leader;
      html += '<button type="button" class="ab-item' + (on ? ' is-on' : '') + '" data-act="assistant-pick" data-mid="' + mm.id + '" aria-pressed="' + on + '">' +
        '<span class="ab-art" aria-hidden="true">' + art(mm.id, 'idle') + '</span>' +
        '<span class="ab-item-name">' + pick(mm.label) + '</span>' +
        '<span class="ab-tick" aria-hidden="true">' + (on ? '\u2713' : '') + '</span>' +
        '</button>';
    });
    panel.innerHTML = html;

    wrap.appendChild(chip);
    wrap.appendChild(panel);
    document.body.appendChild(wrap);   /* 탭바(50)보다 위에 서도록 body 에 붙인다 */
    st.assistNode = wrap;
    st.chipNode = chip;
    st.panelNode = panel;
    schedulePlace();
  }

  /* 담당 비서가 바뀌면 칩과 패널의 이름·체크를 다시 그린다. */
  function refreshAssistant() {
    if (!st.assistNode) return;
    buildAssistant();
  }

  /* ---------- 담당 비서 칩이 본문 글자를 덮지 않게 ----------
     칩은 화면 왼쪽 아래에 떠 있으므로, 스크롤이 멈출 때마다
     같은 세로 띠(x 범위) 안의 글자 사각형과 겹치는지 보고
     겹치면 위로 비켜 선다. 옮길 자리가 없으면 살짝 투명해진다. */
  var CHIP_TXT_SEL = 'h1,h2,h3,h4,p,li,label,button,b,strong,small,em,td,th,dt,dd,' +
    '.tag,.chip,.sum-row,.bk-row,.info-item,.room-tease,.cc-title,.care-title,.flow-node,.rl-time,' +
    /* 글자는 아니지만 가리면 어색한 그림·아이콘 */
    '.cc-icon,.care-icon,.room-media,.rt-art,.hh-art';
  var chipHideClass = 'is-over-text';
  var CHIP_VISUAL = /(cc-icon|care-icon|room-media|rt-art|hh-art)/;

  function collectTextRects(chipRect) {
    var out = [];
    try {
      var list = document.querySelectorAll(CHIP_TXT_SEL);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (st.root && st.root.contains(el)) continue;   /* 마스코트·칩 자신 */
        var b = el.getBoundingClientRect();
        if (b.width < 2 || b.height < 2) continue;
        if (b.bottom <= 0 || b.top >= window.innerHeight) continue;
        if (b.right <= chipRect.left - 6 || b.left >= chipRect.right + 6) continue;
        var own = false;
        for (var k = 0; k < el.childNodes.length; k++) {
          var nd = el.childNodes[k];
          if (nd.nodeType === 3 && nd.textContent.trim()) { own = true; break; }
        }
        if (!own && el.tagName !== 'LI' && !CHIP_VISUAL.test(el.getAttribute('class') || '')) continue;
        out.push(b);
      }
    } catch (e) {}
    return out;
  }

  function placeAssistant() {
    var node = st.assistNode, chip = st.chipNode;
    if (!node || !chip || st.hidden) return;
    /* 넓은 화면(900px+)은 탭바에 붙어 있어 본문을 가리지 않는다 */
    if (window.innerWidth >= 900) { node.style.transform = ''; node.classList.remove(chipHideClass); return; }
    if (st.picker) { node.style.transform = ''; node.classList.remove(chipHideClass); return; }

    /* 칩의 기준 자리 — 지금 적용된 transform 만큼 되돌려 계산한다
       (전환(.26s) 중에 쪼정해도 현재 값 기준이라 어긋나지 않는다) */
    var r0 = chip.getBoundingClientRect();
    var ty0 = 0;
    try {
      var mtx = getComputedStyle(node).transform;
      if (mtx && mtx !== 'none') {
        var nums = mtx.match(/matrix\(([^)]+)\)/);
        if (nums) { var arr = nums[1].split(','); ty0 = parseFloat(arr[5]) || 0; }
      }
    } catch (e) {}
    var base = {
      left: r0.left, top: r0.top - ty0,
      width: chip.offsetWidth, height: chip.offsetHeight
    };
    base.right = base.left + base.width;
    base.bottom = base.top + base.height;
    if (!base.height) return;
    var chipRect = { left: base.left, right: base.right, top: base.top, bottom: base.bottom };
    var rects = collectTextRects(chipRect);

    var top = null, tabTop = null;
    try {
      var tb = document.querySelector('.topbar');
      if (tb) { var tr = tb.getBoundingClientRect(); if (tr.bottom > 0) top = tr.bottom; }
      var tbb = document.querySelector('.tabbar');
      if (tbb) tabTop = tbb.getBoundingClientRect().top;
    } catch (e) {}
    var laneTop = (top === null ? 10 : top + 12);
    /* 기준 자리에서 너무 멀리 날아가지 않게 — 위로 300px, 아래로는 탭바 위까지 */
    var maxUp = Math.min(Math.max(0, base.top - laneTop), 300);
    var maxDown = tabTop === null ? 0 : Math.max(0, Math.min(300, tabTop - 14 - base.bottom));

    /* dy 만큼 올렸을 때(음수면 내렸을 때) 글자·카드와 겹치지 않는가 */
    function clearAt(dy) {
      var t = base.top - dy, b2 = base.bottom - dy;
      for (var i = 0; i < rects.length; i++) {
        var r = rects[i];
        if (t < r.bottom + 4 && b2 > r.top - 4) return false;
      }
      return true;
    }

    /* 기준 자리에서 가장 가까운 빈 틈을 찾고, 그 틈의 가운데에 선다 */
    var STEP = 4;
    var best = null;
    for (var d = 0; d <= Math.max(maxUp, maxDown); d += STEP) {
      if (d <= maxUp && clearAt(d)) { best = d; break; }
      if (d <= maxDown && clearAt(-d)) { best = -d; break; }
    }
    var dy = 0, found = false;
    if (best !== null) {
      found = true;
      dy = Math.round(best / 2) * 2;   /* 2px 단위로 부드럽게 */
    }
    node.style.transform = dy ? 'translateY(' + (-dy) + 'px)' : '';
    if (found) node.classList.remove(chipHideClass);
    else node.classList.add(chipHideClass);
  }

  function schedulePlace() {
    if (st.chipTimer) clearTimeout(st.chipTimer);
    st.chipTimer = setTimeout(function () { st.chipTimer = 0; placeAssistant(); }, 120);
  }

  function setPicker(open) {
    st.picker = !!open;
    if (st.panelNode) st.panelNode.hidden = !st.picker;
    if (st.chipNode) st.chipNode.setAttribute('aria-expanded', st.picker ? 'true' : 'false');
    if (st.assistNode) st.assistNode.classList.toggle('is-open', st.picker);
    schedulePlace();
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
    /* 가만히 서 있는 배치이므로 표정은 차분한 기본으로 */
    for (var id in st.nodes) setExpr(id, 'idle');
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
  var AVOID_SEL = '.hh-title,.hh-lead,.hh-kicker,.hh-cta,.btn,.cc-title,.cc-desc,.cc-btn,.home-band,.route-line,.care-card,.room-tease';
  var AVOID_SEL_FORM = '.hero-title,.hero-lead,.hero-chips,.stepper,.field,.input,.opt-block,.opt-title,.opt-note,.bk-title,.bk-sub,.actions,.price-lines,.seg,.seg-btn,.room,.chip';
  function avoidSel() { return st.solo ? (AVOID_SEL + ',' + AVOID_SEL_FORM) : AVOID_SEL; }
  function avoidRects() {
    var out = [];
    try {
      var list = document.querySelectorAll(avoidSel());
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
    if (st.solo) {
      /* 예약 화면: 화면 가운데(폼) 대신 좌우 가장자리를 조용히 오간다.
         같은 쪽에 머무는 편(0.8)이라 가운데를 길게 가로지르지 않는다. */
      var sx2 = Math.max(b.l, b.r - m.size);
      var sy2 = Math.max(b.t, b.b - m.size);
      var curLeft = (p.x + m.size / 2) < b.vw / 2;
      var left = Math.random() < 0.8 ? curLeft : !curLeft;
      var rects = avoidRects();
      var pickX = function (isLeft) {
        return isLeft ? b.l + Math.random() * b.vw * 0.14
                      : b.r - m.size - Math.random() * b.vw * 0.14;
      };
      var cand = null;
      for (var t2 = 0; t2 < 12; t2++) {
        var x2 = clamp(pickX(left), b.l, sx2);
        var y2 = clamp(b.t + Math.random() * (sy2 - b.t), b.t, sy2);
        cand = { x: x2, y: y2 };
        if (!hitsRects(x2, y2, m.size, rects, 6)) return cand;
      }
      return cand;
    }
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
    /* 가끔은 길게 쉬어 간다 — 그때 6초가 지나면 다같이 졸린 표정이 된다.
       예약 화면(solo)에서는 폼을 오래 가리지 않도록 짧게만 쉰다. */
    if (st.solo) p.rest = rand(1300, 3000);
    else p.rest = Math.random() < 0.3 ? rand(7000, 9000) : rand(m.rest[0], m.rest[1]);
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
    if (st.solo) return;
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
    if (st.solo) return;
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
  function dimSel() { return st.solo ? (DIM_SEL + ',' + AVOID_SEL_FORM) : DIM_SEL; }

  function dimTick() {
    var els = [];
    try {
      var list = document.querySelectorAll(dimSel());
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
    if (st.docked) return;   /* 도크 모드는 CSS 가 자리를 잡는다 */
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

  /* ---------------- 표정 ---------------- */
  function nowMs() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  /* 그림만 갈아 끼우고, 아주 살짝 튀는 느낌만 준다. */
  function setExpr(id, expr) {
    var node = st.nodes[id], m = byId(id);
    if (!node || !node.art || (m && m.imgSrc)) return;
    if (st.expr[id] === expr) return;
    st.expr[id] = expr;
    node.art.innerHTML = art(id, expr);
    if (st.reduced) return;
    node.art.classList.remove('is-pop');
    void node.art.offsetWidth;      // reflow — 애니메이션을 처음부터
    node.art.classList.add('is-pop');
  }

  /* 프레임마다: 움직였는지 보고 표정을 고른다. */
  function exprTick(ts) {
    for (var i = 0; i < MASCOTS.length; i++) {
      var m = MASCOTS[i], p = st.pos[m.id];
      if (!p) continue;
      /* 0.8초마다 실제로 6px 넘게 움직였는지 본다 — 미세한 흔들림은 '정지'로 친다. */
      if (p.sT === undefined) { p.sx = p.x; p.sy = p.y; p.sT = ts; p.lastMove = ts; }
      else if (ts - p.sT > 800) {
        if (dist(p.x, p.y, p.sx, p.sy) > 6) p.lastMove = ts;
        p.sx = p.x; p.sy = p.y; p.sT = ts;
      }

      var want;
      var node = st.nodes[m.id];
      if (p.reactExpr && p.reactUntil && ts < p.reactUntil) want = p.reactExpr;
      else if (node && node.bubble && node.bubble.classList.contains('is-on')) want = 'idle'; // 말하는 중엔 잠들지 않는다
      else if (p.lastMove === undefined || ts - p.lastMove < EXPR_CFG.walkStop) want = 'walk';
      else if (ts - p.lastMove < EXPR_CFG.sleepStop) want = 'idle';
      else want = 'sleep';

      setExpr(m.id, want);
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
    exprTick(ts);
    if (ts - st.dimAt > 300) { st.dimAt = ts; dimTick(); }
  }

  function start() {
    if (st.docked) return;   /* 도크 모드: 걷기 루프를 돌리지 않는다 */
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
    id = canonId(id);
    if (!byId(id)) return;
    if (st.leader === id) { updateCrown(); return; }
    st.leader = id;
    try { localStorage.setItem(LS_LEADER, id); } catch (e) {}
    updateCrown();
    refreshAssistant();
    reform();
    if (!silent) { try { hideAllBubbles(); } catch (e) {} }
  }

  /* 저장된 대장 읽기 — 옛 id 는 새 id 로 다시 써 두고,
     알 수 없는 값은 기본 대장으로 되돌려 저장한다. */
  function readLeader() {
    var saved = null;
    try { saved = localStorage.getItem(LS_LEADER); } catch (e) { return; }
    if (!saved) { st.hadSaved = false; return; }
    st.hadSaved = true;
    var next = canonId(saved);
    if (!byId(next)) { next = 'cat'; if (!byId(next)) return; }
    st.leader = next;
    if (next !== saved) { try { localStorage.setItem(LS_LEADER, next); } catch (e) {} }
  }

  /* ---------------- 자동 말풍선 ---------------- */
  function cycle() {
    clearTimeout(st.cycleTimer);
    if (st.docked) return;   /* 도크 모드: 자동 말풍선 없이 차분하게 */
    if (st.hidden || !st.mounted || st.solo) return;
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

  /* 탭: 그 마스코트가 담당 비서가 되고, 누를 때마다 표정·몸짓·대사가 순환한다. */
  function doTap(id) {
    var m = byId(id);
    if (!m) return;
    var node = st.nodes[id];
    if (!st.solo) setLeader(id, true);
    var r = nextReaction(id);
    if (node) {
      /* 같은 몸짓을 연달아 눌러도 처음부터 다시 — 클래스 비우고 reflow */
      node.hop.className = 'mascot-hop';
      void node.hop.offsetWidth;
      node.hop.className = 'mascot-hop is-' + r.move;
      clearTimeout(node.moveTimer);
      node.moveTimer = setTimeout(function () {
        node.hop.className = 'mascot-hop';
      }, r.ms);
    }
    var p = st.pos[id];
    if (p) {
      p.rest = Math.max(p.rest, st.solo ? Math.max(380, r.ms) : r.ms + 120);
      p.reactExpr = r.expr;
      p.reactUntil = nowMs() + r.ms;
    }
    setExpr(id, r.expr);
    if (st.docked) {
      /* 도크 모드: 걷기 루프가 없으므로 리액션이 끝나면 기본 표정으로 돌아온다 */
      clearTimeout(node && node.reactTimer);
      if (node) node.reactTimer = setTimeout(function () {
        if (node.bubble && node.bubble.classList.contains('is-on')) return;
        setExpr(id, 'idle');
      }, r.ms + 80);
    }
    if (st.solo) return;          // 예약 화면: 몸짓 + 표정만, 화면 이동 없음
    showBubble(id, nextText(m));
  }

  /* 뷰에 맞춘 전담 케어 한마디 */
  function careText(key, m) {
    if (!key) return '';
    if (key === 'home') return pick(CARE.home[m.id] || CARE.home.cat);
    if (key === 'info') return pick(CARE.info);
    if (key === 'done') return pick(CARE.done);
    if (key === 'my:1') return pick(CARE.myHave);
    if (key === 'my:0') return pick(CARE.myNone);
    var s = /^book:(\d)$/.exec(key);
    if (s && CARE.book[s[1]]) return pick(CARE.book[s[1]]);
    return '';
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
      } catch (e) {}
      readLeader();
      try {
        st.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) { st.reduced = false; }

      st.bounds = bounds();
      applySize();
      initPositions();
      injectStyle();
      build();
      reform();
      placeDock();
      if (!st.docked) {
        staticLayout();          // 시작은 글자를 피해 흩어진 자리에서
        if (!st.reduced) beginWalk();
        paint();
      }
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

      window.addEventListener('scroll', schedulePlace, { passive: true });
      window.addEventListener('load', schedulePlace);
      setTimeout(schedulePlace, 350);
      setTimeout(schedulePlace, 1200);
      try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedulePlace); } catch (e) {}

      window.addEventListener('resize', function () {
        schedulePlace();
        applySize();
        st.bounds = bounds();
        for (var id in st.pos) {
          var m = byId(id), p = st.pos[id], b = st.bounds;
          var node = st.nodes[id];
          if (node && node.wrap) node.wrap.style.setProperty('--sz', m.size + 'px');
          p.x = clamp(p.x, b.l, Math.max(b.l, b.r - m.size));
          p.y = clamp(p.y, b.t, Math.max(b.t, b.b - m.size));
          p.tx = clamp(p.tx, b.l, Math.max(b.l, b.r - m.size));
          p.ty = clamp(p.ty, b.t, Math.max(b.t, b.b - m.size));
        }
        placeDock();
        if (st.docked) return;
        paint();
        if (st.reduced) staticLayout();
      }, { passive: true });
    },

    /* 언어가 바뀔 때: 문구 언어만 갱신한다. */
    setLang: function (l) {
      var next = lang(l);
      if (next === st.lang) return;
      st.lang = next;
      if (st.mounted) { build(); placeDock(); paint(); }
    },

    /* 예약·예약확인·호텔정보 화면: 대장 한 마리만, 조용히. */
    setSolo: function (v) {
      var next = !!v;
      if (next === st.solo) return;
      st.solo = next;
      st.bounds = bounds();
      var b = st.bounds;
      for (var id in st.pos) {
        var m = byId(id), p = st.pos[id];
        if (!m || !p) continue;
        p.x = clamp(p.x, b.l, Math.max(b.l, b.r - m.size));
        p.y = clamp(p.y, b.t, Math.max(b.t, b.b - m.size));
        p.tx = p.x; p.ty = p.y;
        p.rest = Math.min(p.rest, 900);
        p.sT = undefined;
      }
      hideAllBubbles();
      build();
      placeDock();
      paint();
      if (!st.hidden) cycle();
    },
    isSolo: function () { return st.solo; },

    setHidden: function (v) {
      st.hidden = !!v;
      try { localStorage.setItem(LS_HIDDEN, st.hidden ? '1' : '0'); } catch (e) {}
      build();
      placeDock();
      paint();
      if (!st.hidden) cycle();
    },
    isHidden: function () { return st.hidden; },

    /* 화면이 그려질 때마다 호출된다 — 도크 위치를 다시 맞추고, 첫 방문 안내를 띄운다. */
    setActive: function (v) {
      var on = !!v;
      placeDock();
      if (on === st.active) { if (on) start(); return; }
      st.active = on;
      if (on) {
        start();
        if (!st.introDone && !st.reduced) {
          st.introDone = true;
          clearTimeout(st.introTimer);
          st.introTimer = setTimeout(function () {
            if (!st.hidden && st.active && st.mounted && !st.solo) {
              var m = byId(st.leader);
              if (!m) return;
              /* 첫 방문이면 담당 비서가 반기며 선택을 권한다 */
              if (!st.hadSaved) {
                st.hadSaved = true;
                st.introHoldUntil = nowMs() + 7800;
                showBubbleSafe(m.id, pick(TXT.onboard), 7600, true);
              } else {
                showBubbleSafe(m.id, careText('home', m) || pickText(m), 6200, true);
              }
            }
          }, 1500);
        }
      } else {
        stop();
        hideAllBubbles();
      }
    },
    isActive: function () { return st.active; },
    place: placeDock,

    /* 탭: 그 마스코트가 담당 비서가 되고, 누를 때마다 표정·몸짓·대사가 순환한다. */
    tap: doTap,

    /* 교체 패널에서 골랐을 때: 패널을 닫고 그 아이를 담당 비서로 */
    pick: function (id) {
      setPicker(false);
      doTap(id);
    },
    togglePicker: function () { setPicker(!st.picker); },
    closePicker: function () { if (st.picker) setPicker(false); },

    /* 뷰별 케어 안내 — 담당 비서가 지금 화면에 맞춰 조용히 건넨다.
       key: 'home' | 'book:1'~'book:6' | 'my:0' | 'my:1' | 'info' | 'done' */
    care: function (key, opts) {
      if (st.hidden || !st.mounted) return false;
      if (nowMs() < (st.introHoldUntil || 0)) return false;   // 첫 인사 중에는 방해하지 않는다
      var m = byId(st.leader);
      if (!m) return false;
      var text = careText(key, m);
      if (!text) return false;
      var ms = (opts && opts.ms) || 7200;
      /* 예약·확인·호텔정보 화면(solo)은 가장자리를 걷는 한 마리뿐이라
         폼과 살짝 겹쳐도 안내를 건넨다(× 로 바로 접을 수 있다). */
      if (st.solo) { showBubble(m.id, text, ms, true); return true; }
      return showBubbleSafe(m.id, text, ms, true);
    },

    hideBubble: hideBubble,

    getLeader: function () { return st.leader; },
    setLeader: function (id) { setLeader(id); },

    /* 다른 화면(케어 카드 등)에서 같은 그림을 쓸 수 있게 내준다. */
    art: function (id, expr) { return art(id, expr); },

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
