/* ============================================================
   SooCare 관리자 — 한국어 단일 · 모바일 우선
   백엔드: Code.gs (Apps Script 웹 앱) — PIN 로그인 → 세션 토큰
   ============================================================ */
(function () {
  'use strict';

  var KEY_TOKEN = 'sc_admin_token';

  var CARE = [
    { id: 'dental', ko: '치과 심미·임플란트 케어', ja: '歯科 審美・インプラントケア' },
    { id: 'beauty', ko: '안면 미용·피부 케어', ja: '顔面美容・皮膚ケア' },
    { id: 'combined', ko: '종합 케어 (치과 + 피부)', ja: '総合ケア（歯科＋皮膚）' },
    { id: 'advice', ko: '상담 후 결정', ja: 'カウンセリング後に決定' },
    { id: 'stay', ko: '호텔 숙박·힐링만', ja: 'ホテル滞在・ヒーリングのみ' }
  ];

  var ROOMS = [
    { id: 'business-twin', ko: '비즈니스 트윈', ja: 'ビジネスツイン' },
    { id: 'standard-twin', ko: '스탠다드 트윈', ja: 'スタンダードツイン' },
    { id: 'deluxe-double', ko: '디럭스 더블', ja: 'デラックスダブル' },
    { id: 'deluxe-twin', ko: '디럭스 트윈', ja: 'デラックストゥイン' },
    { id: 'deluxe-ondol', ko: '디럭스 온돌', ja: 'デラックス温突（オンドル）' },
    { id: 'deluxe-triple', ko: '디럭스 트리플', ja: 'デラックストリプル' },
    { id: 'premier-twin', ko: '프리미어 트윈', ja: 'プレミアツイン' },
    { id: 'suite-double', ko: '스위트 더블', ja: 'スイートダブル' },
    { id: 'suite-family', ko: '스위트 패밀리', ja: 'スイートファミリー' }
  ];

  var STATUS = [
    { id: 'new', ko: '신규' },
    { id: 'confirmed', ko: '확인' },
    { id: 'fixed', ko: '확정' },
    { id: 'cancel_requested', ko: '취소요청' },
    { id: 'cancelled', ko: '취소' }
  ];
  var STATUS_KO = { new: '신규', confirmed: '확인', fixed: '확정', cancel_requested: '취소요청', cancelled: '취소' };

  var SITE_KEYS = [
    { id: 'clinicName', label: '병원 이름', hint: '예약 2단계에서 치과 케어를 선택했을 때 보여 주는 카드의 큰 제목' },
    { id: 'clinicWhere', label: '위치 · 이동 시간', hint: '주소와 공항/호텔 이동 시간' },
    { id: 'clinicHours', label: '진료시간 안내', hint: '진료 시간·휴진 안내' }
  ];
  var LANGS = [
    { id: 'ko', label: '한국어', base: true },
    { id: 'ja', label: '日本語', base: false },
    { id: 'zh', label: '中文', base: false },
    { id: 'en', label: 'English', base: false }
  ];

  var S = {
    tab: 'list',
    token: '',
    exp: 0,
    endpoint: '',
    conn: 'unknown',       // none | ok | error | unknown
    connAt: 0,
    connErr: '',
    bookings: [],
    stats: null,
    site: null,
    filter: 'all',
    q: '',
    statsPeriod: 'month',
    statsFrom: '',
    statsTo: '',
    detail: null,
    busy: false
  };

  /* ---------------- 작은 도구 ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function money(n) {
    var v = Number(n) || 0;
    return '₩' + v.toLocaleString('ko-KR');
  }
  function num(n) { return (Number(n) || 0).toLocaleString('ko-KR'); }
  function dShort(s) {
    if (!s) return '—';
    var p = String(s).slice(0, 10).split('-');
    return p.length === 3 ? (Number(p[1]) + '.' + Number(p[2])) : String(s);
  }
  function dFull(s) { return s ? String(s).slice(0, 10) : '—'; }
  function timeShort(iso) {
    if (!iso) return '—';
    var s = String(iso);
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (m) return m[2] + '.' + m[3] + ' ' + m[4] + ':' + m[5];
    var d = new Date(s);
    if (isNaN(d.getTime())) return '—';
    return String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function todayKST() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function monthRange(offset) {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + offset;
    var first = new Date(Date.UTC(y, m, 1));
    var last = new Date(Date.UTC(y, m + 1, 0));
    var f = function (x) { return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0'); };
    return { from: f(first), to: f(last) };
  }
  function daysRange(n) {
    var end = new Date(Date.now() + 9 * 3600 * 1000);
    var start = new Date(end.getTime() - (n - 1) * 86400000);
    var f = function (x) { return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0'); };
    return { from: f(start), to: f(end) };
  }

  var toastTimer = 0;
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  /* ---------------- 주소 / 연결 ---------------- */
  function configApi() {
    var cfg = window.SOO_CONFIG || {};
    return String(cfg.api || '').trim();
  }
  function endpoint() {
    return S.endpoint;
  }
  function endpointTail(url) {
    if (!url) return '';
    var m = String(url).match(/\/macros\/s\/([A-Za-z0-9_-]+)\/exec/);
    if (m) return '…' + m[1].slice(-8);
    return url.length > 42 ? url.slice(0, 20) + '…' + url.slice(-12) : url;
  }

  function apiGet(params) {
    var url = endpoint();
    if (!url) return Promise.reject(new Error('no endpoint'));
    var q = Object.keys(params || {}).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + q, { method: 'GET', redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }

  function apiPost(payload) {
    var url = endpoint();
    if (!url) return Promise.reject(new Error('no endpoint'));
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); });
  }

  /* 토큰이 만료·거부되면 로그인으로 돌려보낸다 */
  function authLost(msg) {
    S.token = '';
    S.exp = 0;
    try { localStorage.removeItem(KEY_TOKEN); } catch (e) {}
    $('appView').hidden = true;
    $('loginView').hidden = false;
    setLoginMsg(msg || '다시 로그인해 주세요.', false);
    closeSheet();
    checkConnection();
  }

  function guarded(promise) {
    return promise.then(function (res) {
      if (res && res.code === 'unauthorized') {
        authLost('로그인이 만료되었습니다. PIN을 다시 넣어 주세요.');
        var e = new Error('unauthorized');
        e.handled = true;
        throw e;
      }
      return res;
    });
  }

  function setLoginMsg(text, good) {
    var el = $('loginMsg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'msg' + (good ? ' info' : '');
  }

  function paintConn() {
    var dot = $('connDot');
    var text = $('connText');
    var help = $('connHelp');
    var chip = $('serverChip');
    var map = {
      none: { cls: 'is-none', label: '서버 미설정', help: 'config.js 의 api 값이 비어 있습니다. 관리자 안내(apps-script-instructions.md)대로 Apps Script를 배포한 뒤 이 값을 채우고 커밋하면 모든 방문자에게 적용됩니다.' },
      ok: { cls: 'is-ok', label: '서버 연결됨', help: '마지막 확인 ' + timeShort(new Date(S.connAt).toISOString()) + ' · ' + endpointTail(endpoint()) },
      error: { cls: 'is-error', label: '서버 연결 오류', help: (S.connErr || '연결하지 못했습니다.') + ' · config.js 의 주소와 배포 상태를 확인해 주세요.' },
      unknown: { cls: '', label: '연결 확인 중…', help: '' }
    };
    var m = map[S.conn] || map.unknown;
    if (dot) dot.className = 'dot ' + m.cls;
    if (text) text.textContent = m.label;
    if (help) help.textContent = m.help;
    if (chip) {
      chip.textContent = S.conn === 'ok' ? '연결됨' : (S.conn === 'error' ? '연결 오류' : (S.conn === 'none' ? '미설정' : '확인 중'));
      chip.className = 'chip' + (S.conn === 'ok' ? ' on' : '');
    }
  }

  function checkConnection() {
    if (!endpoint()) {
      S.conn = 'none';
      S.connAt = Date.now();
      paintConn();
      return Promise.resolve(false);
    }
    S.conn = 'unknown';
    paintConn();
    return apiGet({ action: 'ping' }).then(function (res) {
      if (res && res.ok) {
        S.conn = 'ok';
        S.connErr = '';
      } else {
        S.conn = 'error';
        S.connErr = (res && res.error) || '응답이 올바르지 않습니다.';
      }
      S.connAt = Date.now();
      paintConn();
      return S.conn === 'ok';
    }).catch(function (e) {
      S.conn = 'error';
      S.connErr = String((e && e.message) || e);
      S.connAt = Date.now();
      paintConn();
      return false;
    });
  }

  /* ---------------- 로그인 ---------------- */
  function readToken() {
    var raw = null;
    try { raw = localStorage.getItem(KEY_TOKEN); } catch (e) {}
    if (!raw) return false;
    var o = null;
    try { o = JSON.parse(raw); } catch (e) { o = null; }
    if (!o || !o.token) return false;
    if (o.exp && o.exp < Date.now()) {
      try { localStorage.removeItem(KEY_TOKEN); } catch (e2) {}
      return false;
    }
    S.token = o.token;
    S.exp = o.exp || 0;
    return true;
  }
  function saveToken(token, exp) {
    S.token = token;
    S.exp = exp || 0;
    try { localStorage.setItem(KEY_TOKEN, JSON.stringify({ token: token, exp: exp })); } catch (e) {}
  }

  var lockTimer = 0;
  function doLogin() {
    var pinEl = $('pin');
    var btn = $('loginBtn');
    var pin = (pinEl.value || '').replace(/\D/g, '');
    if (!endpoint()) {
      setLoginMsg('서버 주소가 설정되지 않았습니다. config.js 안내를 먼저 확인해 주세요.');
      return;
    }
    if (pin.length !== 6) {
      setLoginMsg('6자리 숫자를 입력해 주세요.');
      pinEl.focus();
      return;
    }
    btn.disabled = true;
    btn.innerHTML = '<span class="spin"></span> 확인 중';
    setLoginMsg('');
    apiPost({ action: 'login', pin: pin }).then(function (res) {
      btn.disabled = false;
      btn.textContent = '들어가기';
      if (res && res.ok && res.token) {
        saveToken(res.token, res.exp);
        pinEl.value = '';
        startApp();
        return;
      }
      if (res && res.code === 'locked') {
        startLock(res.retryAfter || 60);
        return;
      }
      if (res && res.code === 'no_pin') {
        setLoginMsg(res.error || 'ADMIN_PIN이 설정되지 않았습니다.');
        return;
      }
      setLoginMsg((res && res.error) || 'PIN이 맞지 않습니다.');
      pinEl.focus();
    }).catch(function (e) {
      btn.disabled = false;
      btn.textContent = '들어가기';
      setLoginMsg('서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.');
      S.conn = 'error';
      S.connErr = String((e && e.message) || e);
      paintConn();
    });
  }

  function startLock(sec) {
    clearInterval(lockTimer);
    var left = Math.max(1, Number(sec) || 60);
    var btn = $('loginBtn');
    btn.disabled = true;
    var tick = function () {
      setLoginMsg('시도 횟수를 초과했습니다. ' + left + '초 후 다시 시도할 수 있습니다.');
      if (left <= 0) {
        clearInterval(lockTimer);
        btn.disabled = false;
        btn.textContent = '들어가기';
        setLoginMsg('다시 시도할 수 있습니다.');
        return;
      }
      left--;
    };
    tick();
    lockTimer = setInterval(tick, 1000);
  }

  function startApp() {
    $('loginView').hidden = true;
    $('appView').hidden = false;
    setLoginMsg('');
    S.tab = 'list';
    paintTabs();
    loadAll();
  }

  function logout() {
    S.token = '';
    S.exp = 0;
    try { localStorage.removeItem(KEY_TOKEN); } catch (e) {}
    S.bookings = [];
    S.stats = null;
    S.site = null;
    S.detail = null;
    $('appView').hidden = true;
    $('loginView').hidden = false;
    closeSheet();
    setLoginMsg('로그아웃했습니다.', true);
    checkConnection();
  }

  /* ---------------- 데이터 ---------------- */
  function loadAll() {
    S.busy = true;
    S.error = '';
    if (!endpoint()) {
      S.busy = false;
      S.error = '서버 주소가 아직 없습니다. 저장소의 config.js 에 Apps Script /exec 주소를 넣고 커밋하면 연결됩니다.';
      render();
      return;
    }
    render();
    Promise.all([loadBookings(), checkConnection()]).then(function () {
      S.busy = false;
      render();
    });
  }

  function loadBookings() {
    return guarded(apiGet({ action: 'list', token: S.token })).then(function (res) {
      if (res && res.ok && Array.isArray(res.bookings)) {
        S.bookings = res.bookings;
        S.error = '';
      } else {
        S.error = (res && res.error) || '목록을 불러오지 못했습니다.';
      }
    }).catch(function (e) {
      if (e && e.handled) return;
      S.error = '목록을 불러오지 못했습니다: ' + String((e && e.message) || e);
    });
  }

  function loadStats() {
    var r = statsRange();
    return guarded(apiGet({ action: 'stats', token: S.token, from: r.from, to: r.to })).then(function (res) {
      if (res && res.ok && res.stats) S.stats = res.stats;
      else toast((res && res.error) || '통계를 불러오지 못했습니다.');
    }).catch(function (e) {
      if (e && e.handled) return;
      toast('통계를 불러오지 못했습니다.');
    });
  }

  function loadSite() {
    return guarded(apiGet({ action: 'settings', token: S.token })).then(function (res) {
      if (res && res.ok && res.site) S.site = res.site;
      else toast((res && res.error) || '정보를 불러오지 못했습니다.');
    }).catch(function (e) {
      if (e && e.handled) return;
      toast('정보를 불러오지 못했습니다.');
    });
  }

  /* ---------------- 렌더 ---------------- */
  function paintTabs() {
    var btns = document.querySelectorAll('.tabs button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('on', btns[i].dataset.tab === S.tab);
    }
  }

  function render() {
    paintTabs();
    var main = $('main');
    if (!main) return;
    if (S.tab === 'list') main.innerHTML = viewList();
    else if (S.tab === 'stats') main.innerHTML = viewStats();
    else main.innerHTML = viewInfo();
  }

  function byFilter(list) {
    var q = S.q.trim().toLowerCase();
    return list.filter(function (b) {
      if (S.filter !== 'all' && b.status !== S.filter) return false;
      if (!q) return true;
      var hay = [b.no, b.guest.name, b.guest.kana, b.guest.phone, b.guest.email, b.guest.msgId, b.room ? b.room.name.ko : '', b.care ? b.care.text : ''].join(' ').toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function counts() {
    var c = { all: S.bookings.length, new: 0, confirmed: 0, fixed: 0, cancel_requested: 0, cancelled: 0 };
    S.bookings.forEach(function (b) { if (c[b.status] != null) c[b.status]++; });
    return c;
  }

  function viewList() {
    var c = counts();
    var chips = [{ id: 'all', ko: '전체' }].concat(STATUS).map(function (s) {
      var n = c[s.id] || 0;
      return '<button type="button" data-filter="' + s.id + '" class="' + (S.filter === s.id ? 'on' : '') + '">' +
        s.ko + '<span class="n">' + n + '</span></button>';
    }).join('');

    var head = '<div class="toolbar">' +
      '<div class="search"><input id="q" type="text" inputmode="search" placeholder="이름 · 연락처 · 예약번호 검색" value="' + esc(S.q) + '"></div>' +
      '<div class="chips">' + chips + '</div>' +
      '</div>';

    var body = '';
    if (S.error) {
      body += '<div class="card" style="border-color:#f7d7d5;background:#fff8f7">' +
        '<h2 style="color:#c24f49;margin-bottom:4px">불러오지 못했습니다</h2>' +
        '<p class="note" style="margin:0">' + esc(S.error) + '</p></div>';
    } else if (S.busy && !S.bookings.length) {
      body += '<div class="empty"><b>불러오는 중…</b>잠시만 기다려 주세요.</div>';
    } else {
      body += '<div id="bkList">' + cards() + '</div>';
    }
    return head + body;
  }

  function cards() {
    var list = byFilter(S.bookings).slice().sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
    if (!list.length) {
      if (!S.bookings.length) {
        return '<div class="empty"><b>아직 예약이 없습니다</b>예약이 들어오면 이 화면에 바로 표시됩니다.</div>';
      }
      return '<div class="empty"><b>조건에 맞는 예약이 없습니다</b>필터나 검색어를 바꿔 보세요.</div>';
    }
    var confirmBtn = function (b) {
      if (b.status === 'new' || b.status === 'confirmed') {
        return '<button type="button" class="btn soft sm quick" data-quick="' + esc(b.no) + '">확정</button>';
      }
      if (b.status === 'cancelled') {
        return '<button type="button" class="btn ghost sm quick" data-rebook="' + esc(b.no) + '">재예약</button>';
      }
      return '';
    };
    return list.map(function (b) {
      var room = b.room ? b.room.name.ko : '—';
      var care = b.care ? b.care.text : '—';
      var careKo = care.indexOf(' / ') > -1 ? care.split(' / ')[1] : care;
      return '<article class="bk" data-open="' + esc(b.no) + '" role="button" tabindex="0">' +
        '<div class="bk-top">' +
        '<span class="no">' + esc(b.no) + '</span>' +
        '<span class="st st-' + esc(b.status) + '">' + esc(STATUS_KO[b.status] || b.status) + '</span>' +
        (b.test ? '<span class="tag-test">시험용</span>' : '') +
        '<time>' + esc(timeShort(b.createdAt)) + '</time>' +
        '</div>' +
        '<h3>' + esc(b.guest.name) + (b.guest.kana ? '<small>' + esc(b.guest.kana) + '</small>' : '') + '</h3>' +
        '<p class="line">' + esc(dShort(b.checkin)) + '–' + esc(dShort(b.checkout)) + ' · ' + (b.nights || 0) + '박 · 성인 ' + (b.adults || 0) +
        (b.children ? ' · 아동 ' + b.children : '') + ' · ' + esc(room) + '</p>' +
        '<p class="line muted">' + esc(careKo) + '</p>' +
        '<div class="foot">' +
        '<span class="money">' + money(b.price.total) + '</span>' +
        '<span class="meta">' + esc(b.guest.messenger) + (b.guest.msgId ? ' ' + esc(b.guest.msgId) : '') + '</span>' +
        confirmBtn(b) +
        '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------------- 상세 ---------------- */
  function findBooking(no) {
    return S.bookings.filter(function (b) { return b.no === no; })[0] || null;
  }

  function openSheet(no) {
    var b = findBooking(no);
    if (!b) return;
    S.detail = b;
    $('sheetNo').textContent = b.no + ' · ' + (STATUS_KO[b.status] || b.status) + (b.test ? ' · 시험용' : '');
    $('sheetBody').innerHTML = detailHtml(b);
    $('sheet').hidden = false;
    $('scrim').hidden = false;
    requestAnimationFrame(function () {
      $('sheet').classList.add('on');
      $('scrim').classList.add('on');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    var sheet = $('sheet');
    if (!sheet) return;
    sheet.classList.remove('on');
    $('scrim').classList.remove('on');
    document.body.style.overflow = '';
    setTimeout(function () {
      if (!sheet.classList.contains('on')) {
        sheet.hidden = true;
        $('scrim').hidden = true;
        $('sheetBody').innerHTML = '';
      }
    }, 220);
    S.detail = null;
  }

  function careOption(b) {
    var t = b.care ? b.care.text : '';
    var ko = t.indexOf(' / ') > -1 ? t.split(' / ')[1].trim() : t.trim();
    var ja = t.indexOf(' / ') > -1 ? t.split(' / ')[0].trim() : t.trim();
    var hit = CARE.filter(function (c) { return c.ko === ko || c.ja === ja; })[0];
    return { id: hit ? hit.id : (t ? 'keep' : ''), ko: ko, ja: ja, text: t };
  }
  function roomOption(b) {
    var t = b.room ? b.room.name.ko : '';
    var ja = b.room ? b.room.name.ja : '';
    var hit = ROOMS.filter(function (r) { return r.ko === t || r.ja === ja; })[0];
    return { id: hit ? hit.id : (t ? 'keep' : ''), text: t, ja: ja };
  }

  function detailHtml(b) {
    var co = careOption(b);
    var ro = roomOption(b);
    var careSel = CARE.map(function (c) {
      return '<option value="' + c.id + '"' + (co.id === c.id ? ' selected' : '') + '>' + esc(c.ko) + '</option>';
    }).join('');
    if (co.id === 'keep') careSel = '<option value="keep" selected>' + esc(co.ko || '현재 값') + ' (그대로)</option>' + careSel;

    var roomSel = ROOMS.map(function (r) {
      return '<option value="' + r.id + '"' + (ro.id === r.id ? ' selected' : '') + '>' + esc(r.ko) + '</option>';
    }).join('');
    if (ro.id === 'keep') roomSel = '<option value="keep" selected>' + esc(ro.text || '현재 값') + ' (그대로)</option>' + roomSel;

    var statusBtns = STATUS.map(function (s) {
      return '<button type="button" data-status="' + s.id + '" class="' + (b.status === s.id ? 'on' : '') + '">' + s.ko + '</button>';
    }).join('');

    var history = (b.history && b.history.length)
      ? '<ul class="history">' + b.history.slice().reverse().map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>'
      : '<p class="hint" style="margin:0">이력이 없습니다.</p>';

    var actions = '';
    if (b.status === 'cancelled') {
      actions += '<button type="button" class="btn soft" data-act="rebook">재예약 (같은 정보로 새 예약)</button>';
    } else {
      actions += '<button type="button" class="btn ghost" data-act="rebook">재예약으로 새로 만들기</button>';
    }
    actions += '<button type="button" class="btn" data-act="save">변경 저장</button>';
    if (b.test) actions += '<button type="button" class="btn danger" data-act="delete">완전 삭제 (시험용)</button>';

    return '' +
      '<div class="card">' +
      '<dl class="kv">' +
      '<dt>접수</dt><dd>' + esc(b.createdAt) + '</dd>' +
      (b.updatedAt ? '<dt>수정</dt><dd>' + esc(b.updatedAt) + '</dd>' : '') +
      '<dt>언어</dt><dd>' + esc(String(b.lang || '').toUpperCase()) + '</dd>' +
      '</dl>' +
      '</div>' +

      '<div class="card">' +
      '<h2>상태</h2>' +
      '<div class="status-grid">' + statusBtns + '</div>' +
      '<p class="hint">상태를 누르면 바로 저장됩니다. 「취소」는 기록을 지우지 않고 상태만 바꿉니다.</p>' +
      '</div>' +

      '<div class="card">' +
      '<h2>예약자</h2>' +
      '<div class="grid2">' +
      '<div class="field full"><label for="f-name">이름</label><input id="f-name" type="text" value="' + esc(b.guest.name) + '"></div>' +
      '<div class="field full"><label for="f-kana">후리가나 / 영문명</label><input id="f-kana" type="text" value="' + esc(b.guest.kana) + '"></div>' +
      '<div class="field"><label for="f-phone">연락처</label><input id="f-phone" type="tel" value="' + esc(b.guest.phone) + '"></div>' +
      '<div class="field"><label for="f-email">이메일</label><input id="f-email" type="email" value="' + esc(b.guest.email) + '"></div>' +
      '<div class="field"><label for="f-messenger">메신저</label><select id="f-messenger">' +
      ['LINE', 'WeChat', 'WhatsApp', 'KakaoTalk', 'Email'].map(function (m) {
        return '<option' + (b.guest.messenger === m ? ' selected' : '') + '>' + m + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label for="f-msgid">메신저 ID</label><input id="f-msgid" type="text" value="' + esc(b.guest.msgId) + '"></div>' +
      '<div class="field"><label for="f-arrival">도착 예정</label><input id="f-arrival" type="text" value="' + esc(b.guest.arrival) + '" placeholder="예: 18:00"></div>' +
      '<div class="field"><label for="f-requests">요청사항</label><textarea id="f-requests">' + esc(b.guest.requests) + '</textarea></div>' +
      '</div></div>' +

      '<div class="card">' +
      '<h2>숙박 · 케어</h2>' +
      '<div class="grid2">' +
      '<div class="field"><label for="f-checkin">체크인</label><input id="f-checkin" type="date" value="' + esc(dFull(b.checkin)) + '"></div>' +
      '<div class="field"><label for="f-checkout">체크아웃</label><input id="f-checkout" type="date" value="' + esc(dFull(b.checkout)) + '"></div>' +
      '<div class="field"><label for="f-adults">성인</label><input id="f-adults" type="number" min="0" max="20" value="' + (b.adults || 0) + '"></div>' +
      '<div class="field"><label for="f-children">아동</label><input id="f-children" type="number" min="0" max="20" value="' + (b.children || 0) + '"></div>' +
      '<div class="field full"><label for="f-care">케어</label><select id="f-care">' + careSel + '</select></div>' +
      '<div class="field full"><label for="f-room">객실</label><select id="f-room">' + roomSel + '</select></div>' +
      '<div class="field full"><label for="f-price">예상금액 (원)</label><input id="f-price" type="number" min="0" step="1000" value="' + (b.price.total || 0) + '"></div>' +
      '</div></div>' +

      '<div class="actions">' + actions + '</div>' +
      '<button type="button" class="btn ghost sm" data-act="cancelStatus" style="margin-top:8px">이 예약 취소 처리 (기록 유지)</button>' +

      '<div class="section-title">이력</div>' +
      '<div class="card">' + history + '</div>';
  }

  function collectPatch(b) {
    var patch = { guest: {}, opt: {} };
    patch.guest.name = $('f-name').value;
    patch.guest.kana = $('f-kana').value;
    patch.guest.phone = $('f-phone').value;
    patch.guest.email = $('f-email').value;
    patch.guest.messenger = $('f-messenger').value;
    patch.guest.msgId = $('f-msgid').value;
    patch.guest.arrival = $('f-arrival').value;
    patch.guest.requests = $('f-requests').value;

    patch.checkin = $('f-checkin').value;
    patch.checkout = $('f-checkout').value;
    patch.adults = Number($('f-adults').value);
    patch.children = Number($('f-children').value);
    patch.price = { total: Number($('f-price').value) || 0 };

    var careId = $('f-care').value;
    if (careId !== 'keep') {
      var c = CARE.filter(function (x) { return x.id === careId; })[0];
      patch.care = c ? { title: c.ja, titleKo: c.ko } : { title: '', titleKo: '' };
    }
    var roomId = $('f-room').value;
    if (roomId !== 'keep') {
      var r = ROOMS.filter(function (x) { return x.id === roomId; })[0];
      patch.room = r ? { name: { ja: r.ja, ko: r.ko } } : { name: { ja: '', ko: '' } };
    }
    return patch;
  }

  function saveDetail() {
    var b = S.detail;
    if (!b || S.busy) return;
    var patch = collectPatch(b);
    if (patch.checkin && patch.checkout && patch.checkout <= patch.checkin) {
      toast('체크아웃은 체크인 다음 날 이후로 정해 주세요.');
      return;
    }
    S.busy = true;
    guarded(apiPost({ action: 'update', token: S.token, no: b.no, patch: patch })).then(function (res) {
      S.busy = false;
      if (res && res.ok) {
        if (res.booking) replaceLocal(res.booking);
        toast(res.changed && res.changed.length ? ('저장했습니다 · ' + res.changed.join(', ')) : '변경된 내용이 없습니다.');
        render();
        openSheet(b.no);
      } else {
        toast((res && res.error) || '저장하지 못했습니다.');
      }
    }).catch(function (e) {
      S.busy = false;
      if (!(e && e.handled)) toast('저장하지 못했습니다.');
    });
  }

  function replaceLocal(b) {
    S.bookings = S.bookings.map(function (x) { return x.no === b.no ? b : x; });
  }

  function setStatus(no, status, opts) {
    var b = findBooking(no);
    if (!b) return;
    var label = STATUS_KO[status] || status;
    guarded(apiPost({ action: 'status', token: S.token, no: no, status: status })).then(function (res) {
      if (res && res.ok) {
        b.status = status;
        toast(b.no + ' → ' + label + ' 으로 바꿨습니다.');
        render();
        if (S.detail && S.detail.no === no) {
          S.detail.status = status;
          $('sheetNo').textContent = no + ' · ' + label + (b.test ? ' · 시험용' : '');
          $('sheetBody').innerHTML = detailHtml(findBooking(no));
        }
      } else {
        toast((res && res.error) || '상태를 바꾸지 못했습니다.');
      }
    }).catch(function (e) {
      if (!(e && e.handled)) toast('상태를 바꾸지 못했습니다.');
    });
  }

  function rebook(no) {
    var b = findBooking(no);
    if (!b) return;
    if (!window.confirm(b.no + ' 예약의 이름·연락처·케어·일정을 그대로 새 예약으로 만들까요?\n(원래 예약은 취소 상태 그대로 남습니다)')) return;
    guarded(apiPost({ action: 'rebook', token: S.token, no: no })).then(function (res) {
      if (res && res.ok) {
        toast('새 예약 ' + res.no + ' 을 만들었습니다.');
        loadBookings().then(function () {
          render();
          if (S.detail) closeSheet();
          openSheet(res.no);
        });
      } else {
        toast((res && res.error) || '재예약을 만들지 못했습니다.');
      }
    }).catch(function (e) {
      if (!(e && e.handled)) toast('재예약을 만들지 못했습니다.');
    });
  }

  function deleteTest(no) {
    var b = findBooking(no);
    if (!b) return;
    if (!window.confirm('시험용 예약 ' + no + ' 을(를) 완전히 지웁니다.\n되돌릴 수 없습니다. 계속할까요?')) return;
    guarded(apiPost({ action: 'delete', token: S.token, no: no, confirm: true })).then(function (res) {
      if (res && res.ok) {
        S.bookings = S.bookings.filter(function (x) { return x.no !== no; });
        $('sheetBody').innerHTML = '';
        $('sheet').classList.remove('on');
        $('sheet').hidden = true;
        $('scrim').classList.remove('on');
        $('scrim').hidden = true;
        document.body.style.overflow = '';
        S.detail = null;
        render();
        toast('삭제했습니다.');
      } else {
        toast((res && res.error) || '삭제하지 못했습니다.');
      }
    }).catch(function (e) {
      if (!(e && e.handled)) toast('삭제하지 못했습니다.');
    });
  }

  /* ---------------- 통계 ---------------- */
  function statsRange() {
    if (S.statsPeriod === 'month') return monthRange(0);
    if (S.statsPeriod === 'last') return monthRange(-1);
    if (S.statsPeriod === 'd30') return daysRange(30);
    if (S.statsPeriod === 'all') return { from: '', to: '' };
    return { from: S.statsFrom || '', to: S.statsTo || '' };
  }

  function viewStats() {
    var period = [
      { id: 'month', ko: '이번 달' },
      { id: 'last', ko: '지난 달' },
      { id: 'd30', ko: '최근 30일' },
      { id: 'all', ko: '전체' },
      { id: 'custom', ko: '직접' }
    ].map(function (p) {
      return '<button type="button" data-period="' + p.id + '" class="' + (S.statsPeriod === p.id ? 'on' : '') + '">' + p.ko + '</button>';
    }).join('');

    var range = '';
    if (S.statsPeriod === 'custom') {
      range = '<div class="range">' +
        '<input type="date" id="sfrom" value="' + esc(S.statsFrom) + '">' +
        '<input type="date" id="sto" value="' + esc(S.statsTo) + '">' +
        '</div>';
    }

    var st = S.stats;
    var body = '';
    if (!st) {
      body = '<div class="empty"><b>통계를 불러오는 중…</b></div>';
    } else {
      var maxCare = st.byCare.reduce(function (m, x) { return Math.max(m, x.count); }, 1);
      var careBars = st.byCare.length ? st.byCare.map(function (x) {
        return '<div class="bar-row"><span class="lbl">' + esc(x.label) + '</span><span class="val">' + x.count + '건</span>' +
          '<div class="bar"><i style="width:' + Math.round((x.count / maxCare) * 100) + '%"></i></div></div>';
      }).join('') : '<p class="hint" style="margin:0">해당 기간 예약이 없습니다.</p>';

      var statusRows = STATUS.map(function (s) {
        var n = st.byStatus[s.id] || 0;
        var pct = st.total ? Math.round((n / st.total) * 100) : 0;
        return '<div class="bar-row"><span class="lbl">' + s.ko + '</span><span class="val">' + n + '건 · ' + pct + '%</span>' +
          '<div class="bar mint"><i style="width:' + pct + '%"></i></div></div>';
      }).join('');

      body =
        '<div class="kpis">' +
        '<div class="kpi hero"><span>예약 건수</span><b>' + num(st.total) + '건</b>' +
        '<span style="margin-top:4px;font-weight:700">' + esc(st.period.from || '처음') + ' ~ ' + esc(st.period.to || '오늘') + '</span></div>' +
        '<div class="kpi"><span>매출 합계 (취소 제외)</span><b class="small">' + money(st.revenue) + '</b></div>' +
        '<div class="kpi"><span>확정 매출</span><b class="small">' + money(st.revenueFixed) + '</b></div>' +
        '<div class="kpi"><span>취소율</span><b>' + st.cancelRate + '%</b></div>' +
        '<div class="kpi"><span>취소 건수</span><b>' + num(st.cancelled) + '건</b></div>' +
        '<div class="kpi"><span>합계 숙박 · 인원</span><b class="small">' + num(st.nights) + '박 · ' + num(st.guests) + '명</b></div>' +
        '</div>' +
        '<div class="section-title">상태별</div><div class="card"><div class="bars">' + statusRows + '</div></div>' +
        '<div class="section-title">케어별</div><div class="card"><div class="bars">' + careBars + '</div></div>' +
        '<p class="note">금액은 예약의 「예상금액」을 합한 값입니다. 취소된 예약은 매출에서 빠집니다.</p>';
    }

    return '<div class="period" style="margin-bottom:10px">' + period + '</div>' + range + body;
  }

  /* ---------------- 정보 수정 ---------------- */
  function siteValue(key, lang) {
    var v = S.site && S.site[key] ? S.site[key][lang] : '';
    return v || '';
  }

  function viewInfo() {
    var blocks = SITE_KEYS.map(function (k) {
      var rows = LANGS.map(function (l) {
        var val = siteValue(k.id, l.id);
        var effective = val || siteValue(k.id, 'ko');
        return '<div class="lang-row">' +
          '<label for="s-' + k.id + '-' + l.id + '">' + esc(l.label) + (l.base ? '<span class="badge">기준</span>' : '') + '</label>' +
          '<input id="s-' + k.id + '-' + l.id + '" type="text" data-key="' + k.id + '" data-lang="' + l.id + '" value="' + esc(val) + '"' +
          (l.base ? '' : ' placeholder="비우면 한국어 값이 그대로 나갑니다"') + '>' +
          (!l.base && !val && effective ? '<p class="eff">→ 사이트에는 «' + esc(effective) + '» 로 나갑니다</p>' : '') +
          '</div>';
      }).join('');
      return '<div class="card"><h2>' + esc(k.label) + '</h2>' +
        '<p class="hint" style="margin:-4px 0 2px">' + esc(k.hint) + '</p>' + rows + '</div>';
    }).join('');

    var conn = '<div class="card">' +
      '<h2>서버 연결</h2>' +
      '<dl class="kv">' +
      '<dt>상태</dt><dd>' + (S.conn === 'ok' ? '연결됨' : (S.conn === 'error' ? '오류' : (S.conn === 'none' ? '미설정' : '확인 중'))) + '</dd>' +
      '<dt>주소</dt><dd style="word-break:break-all;font-size:11.5px">' + esc(endpoint() || 'config.js 에 주소가 비어 있습니다') + '</dd>' +
      '<dt>마지막 확인</dt><dd>' + esc(S.connAt ? timeShort(new Date(S.connAt).toISOString()) : '—') + '</dd>' +
      '</dl>' +
      '<p class="hint">주소는 저장소의 <b>config.js</b> 한 곳에서 정합니다(사이트 공통). 바꾼 뒤 커밋하면 모든 방문자에게 적용됩니다.</p>' +
      '</div>';

    return conn + blocks +
      '<div class="save-bar"><button type="button" class="btn" data-act="saveSite">사이트에 반영하기</button></div>' +
      '<p class="note">저장하면 사이트의 예약 1단계 카드에 바로 반영됩니다(방문자는 새로고침 후 확인).</p>';
  }

  function saveSite() {
    var inputs = document.querySelectorAll('[data-key][data-lang]');
    var site = {};
    SITE_KEYS.forEach(function (k) { site[k.id] = { ko: '', ja: '', zh: '', en: '' }; });
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      site[el.dataset.key][el.dataset.lang] = (el.value || '').trim();
    }
    if (!site.clinicName.ko) {
      toast('병원 이름의 한국어 값은 비울 수 없습니다.');
      return;
    }
    var btn = document.querySelector('[data-act="saveSite"]');
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> 저장 중'; }
    guarded(apiPost({ action: 'settings', token: S.token, site: site })).then(function (res) {
      if (btn) { btn.disabled = false; btn.textContent = '사이트에 반영하기'; }
      if (res && res.ok) {
        S.site = res.site || site;
        toast('저장했습니다. 사이트에 반영됩니다.');
        render();
      } else {
        toast((res && res.error) || '저장하지 못했습니다.');
      }
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = '사이트에 반영하기'; }
      if (!(e && e.handled)) toast('저장하지 못했습니다.');
    });
  }

  /* ---------------- 이벤트 ---------------- */
  var ACT_KEYS = ['tab', 'filter', 'period', 'open', 'quick', 'rebook', 'status', 'act'];
  function closestAction(node) {
    var el = node;
    while (el && el !== document.body) {
      if (el.dataset) {
        for (var i = 0; i < ACT_KEYS.length; i++) {
          if (el.dataset[ACT_KEYS[i]]) return el;
        }
      }
      el = el.parentNode;
    }
    return null;
  }

  document.addEventListener('click', function (e) {
    var hit = closestAction(e.target);
    if (!hit) return;
    var d = hit.dataset;

    if (d.tab) {
      S.tab = d.tab;
      render();
      if (S.tab === 'stats' && !S.stats) loadStats().then(render);
      if (S.tab === 'info' && !S.site) loadSite().then(render);
      window.scrollTo({ top: 0 });
      return;
    }
    if (d.filter) {
      S.filter = d.filter;
      render();
      return;
    }
    if (d.period) {
      S.statsPeriod = d.period;
      if (d.period === 'custom' && !S.statsFrom) {
        var r = monthRange(0);
        S.statsFrom = r.from;
        S.statsTo = r.to;
      }
      render();
      loadStats().then(render);
      return;
    }
    if (d.open) { openSheet(d.open); return; }
    if (d.quick) {
      e.stopPropagation();
      setStatus(d.quick, 'fixed');
      return;
    }
    if (d.rebook) {
      e.stopPropagation();
      rebook(d.rebook);
      return;
    }
    if (d.status) { setStatus(S.detail.no, d.status); return; }
    if (d.act === 'save') { saveDetail(); return; }
    if (d.act === 'rebook') { rebook(S.detail.no); return; }
    if (d.act === 'delete') { deleteTest(S.detail.no); return; }
    if (d.act === 'cancelStatus') {
      if (window.confirm('이 예약을 「취소」로 바꿉니다.\n기록은 그대로 남습니다. 계속할까요?')) setStatus(S.detail.no, 'cancelled');
      return;
    }
    if (d.act === 'saveSite') { saveSite(); return; }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'q') {
      S.q = e.target.value;
      var box = $('bkList');
      if (box) box.innerHTML = cards();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && (e.target.id === 'sfrom' || e.target.id === 'sto')) {
      S.statsFrom = ($('sfrom') || {}).value || '';
      S.statsTo = ($('sto') || {}).value || '';
      loadStats().then(render);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Enter' && e.target && e.target.id === 'pin') {
      e.preventDefault();
      doLogin();
    }
    if (e.key === 'Enter' && e.target && e.target.dataset && e.target.dataset.open) {
      openSheet(e.target.dataset.open);
    }
  });

  function boot() {
    try {
      var qp = new URLSearchParams(location.search);
      var qapi = qp.get('api');
      S.endpoint = (qapi && /^https:\/\/script\.google\.com\//.test(qapi)) ? qapi : configApi();
    } catch (e) {
      S.endpoint = configApi();
    }

    var pinEl = $('pin');
    if (pinEl) {
      pinEl.addEventListener('input', function () {
        pinEl.value = pinEl.value.replace(/\D/g, '').slice(0, 6);
      });
    }
    $('loginBtn').addEventListener('click', doLogin);
    $('logoutBtn').addEventListener('click', logout);
    $('refreshBtn').addEventListener('click', function () {
      if (!S.token) { checkConnection(); return; }
      loadAll();
      if (S.tab === 'stats') loadStats().then(render);
      if (S.tab === 'info') loadSite().then(render);
      toast('새로고침했습니다.');
    });
    $('sheetClose').addEventListener('click', closeSheet);
    $('scrim').addEventListener('click', closeSheet);

    checkConnection();

    if (readToken() && endpoint()) {
      startApp();
    } else {
      $('loginView').hidden = false;
      $('appView').hidden = true;
    }
  }

  boot();
})();
