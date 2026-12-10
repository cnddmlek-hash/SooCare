/**
 * ============================================================
 *  SooCare — Busan Dental, Beauty & Stay
 *  예약 백엔드 v2 (BENIKEA 양산 × 부산 제휴 클리닉) — Google Apps Script
 * ============================================================
 *
 *  [설치 방법 — 자세한 단계는 저장소의 apps-script-instructions.md 참고]
 *  1) 구글 스프레드시트를 새로 만들고 이름을 정합니다. (예: SooCare_예약)
 *  2) 확장 프로그램 > Apps Script 를 열고 이 파일 내용 전체를 Code.gs 에 붙여넣습니다.
 *  3) 프로젝트 설정 > 스크립트 속성에 아래 두 개를 추가합니다.
 *       ADMIN_PIN    = 6자리 숫자 (관리자 비밀번호)
 *       NOTIFY_EMAIL = 새 예약 알림 받을 메일 (쉼표로 여러 개, 비우면 cnddmlek@gmail.com)
 *       (ADMIN_TOKEN_SECRET 은 처음 로그인할 때 자동으로 만들어집니다)
 *  4) 배포 > 새 배포 > 유형 "웹 앱"
 *       - 실행 계정: 나
 *       - 액세스 권한: 모든 사용자
 *     로 배포하고 나오는 /exec URL 을 복사합니다.
 *  5) 사이트의 admin.html 에서 그 URL 을 붙여넣고 PIN 으로 로그인합니다.
 *
 *  [시트]
 *  - '예약' : 예약 1건 = 1행 (23열 + 수정일시·이력·시험용 3열 = 26열)
 *  - '설정' : 병원·호텔 안내 문구(4개 국어). 없으면 자동 생성
 *
 *  [공개 API — 누구나]
 *   GET  ?action=ping                      연결 확인
 *   GET  ?action=site                      병원·호텔 안내 문구(설정 시트)
 *   POST {action:'booking', booking:{...}} 예약 1건 추가 (손님 앱이 사용)
 *                                         → 저장 직후 NOTIFY_EMAIL 로 알림 메일 1통
 *   POST {action:'cancel_request', no}     손님이 '예약 취소 요청'만 (상태 제한)
 *
 *  [관리자 API — PIN 으로 받은 토큰 필요]
 *   POST {action:'login', pin}             → {token, exp}
 *   GET  ?action=list&token=               예약 전체 목록
 *   GET  ?action=stats&from&to&token=      기간별 통계
 *   GET  ?action=settings&token=           설정 조회
 *   POST {action:'update',    token, no, patch}
 *   POST {action:'status',    token, no, status}
 *   POST {action:'rebook',    token, no, patch?}
 *   POST {action:'delete',    token, no, confirm}   ← 시험용 예약만
 *   POST {action:'settings',  token, site}
 *   POST {action:'test_booking', token}             ← 연습용 가짜 예약 1건
 *
 *  주의: 앱은 Content-Type: text/plain 으로 POST합니다(브라우저 CORS preflight 회피).
 *        본문은 e.postData.contents 의 JSON 문자열입니다.
 * ============================================================
 */

var SPREADSHEET_ID = '';           // 바인딩 스크립트면 비워 두세요.
var SHEET_NAME = '예약';
var SETTINGS_SHEET = '설정';

var HEADERS = [
  '예약번호', '접수일시', '언어', '진료/패키지', '객실',
  '체크인', '체크아웃', '박수', '성인', '아동',
  '공항픽업', '클리닉픽업', '조식',
  '예약자명', '후리가나', '메신저', '메신저ID', '이메일', '연락처',
  '도착예정', '요청사항', '예상금액(원)', '상태',
  '수정일시', '이력', '시험용'
];

/* 열 번호(1부터) — HEADERS 순서와 같습니다. */
var C = {
  no: 1, createdAt: 2, lang: 3, care: 4, room: 5,
  checkin: 6, checkout: 7, nights: 8, adults: 9, children: 10,
  airport: 11, clinic: 12, breakfast: 13,
  name: 14, kana: 15, messenger: 16, msgId: 17, email: 18, phone: 19,
  arrival: 20, requests: 21, total: 22, status: 23,
  updatedAt: 24, history: 25, test: 26
};

/* 텍스트로 고정할 열 구간(1부터, 양끝 포함)
   - 1–7  : 예약번호·접수일시·언어·케어·객실·체크인·체크아웃
   - 11–21: 픽업·조식·예약자 정보·도착예정·요청사항
   - 23–26: 상태·수정일시·이력·시험용
   (8–10 박수·성인·아동, 22 예상금액은 숫자라 제외) */
var TEXT_BANDS = [[1, 7], [11, 21], [23, 26]];

var AIRPORT_OUT = { none: '없음', round: '왕복', pickup: '도착', drop: '출발' };
var AIRPORT_IN  = { '없음': 'none', '왕복': 'round', '도착': 'pickup', '출발': 'drop' };
var CLINIC_OUT  = { none: '없음', round: '왕복', one: '편도' };
var CLINIC_IN   = { '없음': 'none', '왕복': 'round', '편도': 'one' };
var STATUS_OUT  = { 'new': '신규', confirmed: '확인', fixed: '확정', cancel_requested: '취소요청', cancelled: '취소' };
var STATUS_IN   = { '신규': 'new', '확인': 'confirmed', '확정': 'fixed', '취소요청': 'cancel_requested', '취소': 'cancelled' };
var LANG_OUT    = { ja: 'JP', zh: 'CN', ko: 'KO', en: 'EN' };
var LANG_IN     = { JP: 'ja', CN: 'zh', KO: 'ko', EN: 'en' };
var LANGS       = ['ko', 'ja', 'zh', 'en'];

var TOKEN_TTL_SEC   = 12 * 60 * 60;   // 12시간
var MAX_PIN_FAILS   = 5;
var LOCK_MS         = 60 * 1000;      // 5회 실패 → 60초 잠금
var HISTORY_MAX     = 15;

var SITE_KEYS = ['clinicName', 'clinicWhere', 'clinicHours'];

/* ---------------- Entry points ---------------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || 'ping').trim();
  var callback = p.callback || '';
  try {
    if (action === 'ping') {
      var sheet0 = getSheet_();
      return json_({
        ok: true,
        result: {
          app: 'SooCare',
          api: 2,
          mode: 'sheet',
          sheet: sheet0.getName(),
          count: Math.max(0, sheet0.getLastRow() - 1),
          time: new Date().toISOString()
        },
        app: 'SooCare',
        api: 2,
        mode: 'sheet',
        count: Math.max(0, sheet0.getLastRow() - 1),
        time: new Date().toISOString()
      }, callback);
    }

    if (action === 'site') {
      return json_({ ok: true, site: readSite_() }, callback);
    }

    /* --- 이 아래는 토큰 필요 --- */
    if (!checkToken_(p.token)) return json_(err_('unauthorized', '로그인이 필요합니다.'), callback);

    var sheet = getSheet_();

    if (action === 'list') {
      return json_({ ok: true, bookings: listBookings_(sheet), time: new Date().toISOString() }, callback);
    }

    if (action === 'stats') {
      return json_({ ok: true, stats: stats_(sheet, p.from || '', p.to || '') }, callback);
    }

    if (action === 'settings') {
      return json_({ ok: true, site: readSite_() }, callback);
    }

    return json_(err_('unknown_action', 'unknown action: ' + action), callback);
  } catch (err) {
    return json_(err_('exception', messageOf_(err)), callback);
  }
}

function doPost(e) {
  var body = {};
  try {
    var raw = (e && e.postData && e.postData.contents) || '{}';
    body = JSON.parse(raw);
  } catch (parseErr) {
    return json_(err_('bad_request', '요청 본문을 해석하지 못했습니다.'));
  }

  try {
    var action = body.action || 'booking';

    /* --- 공개: 예약 접수 --- */
    if (action === 'booking') {
      return json_(appendBooking_(getSheet_(), body.booking || {}));
    }

    /* --- 공개: 손님의 취소 요청만 (상태는 취소요청으로만 바뀜) --- */
    if (action === 'cancel_request') {
      return json_(requestCancel_(getSheet_(), body.no));
    }

    if (action === 'test') {
      return json_({ ok: true, message: 'test ok' });
    }

    /* --- 로그인 --- */
    if (action === 'login') {
      return json_(login_(body.pin));
    }

    /* --- 이 아래는 토큰 필요 --- */
    if (!checkToken_(body.token)) {
      return json_(err_('unauthorized', '로그인이 필요합니다.'));
    }

    var sheet = getSheet_();

    if (action === 'status') {
      return json_(setStatus_(sheet, body.no, body.status, '관리자'));
    }
    if (action === 'update') {
      return json_(updateBooking_(sheet, body.no, body.patch || {}));
    }
    if (action === 'rebook') {
      return json_(rebook_(sheet, body.no, body.patch || {}));
    }
    if (action === 'delete') {
      return json_(deleteBooking_(sheet, body.no, body.confirm === true));
    }
    if (action === 'settings') {
      return json_(writeSite_(body.site || {}));
    }
    if (action === 'test_booking') {
      return json_(appendBooking_(sheet, makeTestBooking_()));
    }

    return json_(err_('unknown_action', 'unknown action: ' + action));
  } catch (err) {
    return json_(err_('exception', messageOf_(err)));
  }
}

/* 시트 위에 뜨는 메뉴 — 수메디팜 CRM 과 같은 요령 (필수 시트 자동 생성) */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('SooCare')
      .addItem('필수 시트 자동 생성/점검', 'setupSooCare')
      .addSeparator()
      .addItem('연결 확인(ping)', 'testPing')
      .addToUi();
  } catch (err) { /* 웹 앱 실행 시에는 UI 가 없어 무시 */ }
}

/**
 * [예약]·[설정] 시트와 머리글을 준비한다. 기존 데이터는 그대로 둔다.
 * 메뉴 「SooCare → 필수 시트 자동 생성/점검」 과 같은 일을 한다.
 */
function setupSooCare() {
  var sheet = getSheet_();
  getSettingsSheet_();
  var msg = '시트 준비 완료 — ' + sheet.getName() + ' ' + HEADERS.length + '\uC5F4 / ' + SETTINGS_SHEET;
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
  return msg;
}

function testPing() {
  var sheet = getSheet_();
  var out = 'ok · ' + sheet.getName() + ' · 예약 ' + Math.max(0, sheet.getLastRow() - 1) + '건';
  try { SpreadsheetApp.getUi().alert(out); } catch (e) {}
  return out;
}

/* ---------------- 로그인 / 토큰 ---------------- */

function login_(pin) {
  var props = PropertiesService.getScriptProperties();
  var now = Date.now();

  var lockUntil = Number(props.getProperty('ADMIN_LOCK_UNTIL') || 0);
  if (lockUntil > now) {
    var locked = err_('locked', '시도 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요.');
    locked.retryAfter = Math.ceil((lockUntil - now) / 1000);
    return locked;
  }

  var expected = String(props.getProperty('ADMIN_PIN') || '').trim();
  if (!expected) {
    return err_('no_pin', 'ADMIN_PIN이 설정되지 않았습니다. Apps Script 프로젝트 설정 > 스크립트 속성에 추가해 주세요.');
  }

  var given = String(pin == null ? '' : pin).trim();

  if (given !== expected) {
    var fails = Number(props.getProperty('ADMIN_FAIL_COUNT') || 0) + 1;
    if (fails >= MAX_PIN_FAILS) {
      props.setProperty('ADMIN_FAIL_COUNT', '0');
      props.setProperty('ADMIN_LOCK_UNTIL', String(now + LOCK_MS));
      Utilities.sleep(1200);
      var lockRes = err_('locked', 'PIN을 ' + MAX_PIN_FAILS + '회 틀렸습니다. ' + Math.ceil(LOCK_MS / 1000) + '초 후 다시 시도해 주세요.');
      lockRes.retryAfter = Math.ceil(LOCK_MS / 1000);
      return lockRes;
    }
    props.setProperty('ADMIN_FAIL_COUNT', String(fails));
    Utilities.sleep(Math.min(1500, 300 * fails));
    var bad = err_('bad_pin', 'PIN이 맞지 않습니다. (' + (MAX_PIN_FAILS - fails) + '회 남음)');
    bad.remaining = MAX_PIN_FAILS - fails;
    return bad;
  }

  props.setProperty('ADMIN_FAIL_COUNT', '0');
  props.deleteProperty('ADMIN_LOCK_UNTIL');

  var exp = now + TOKEN_TTL_SEC * 1000;
  return {
    ok: true,
    token: exp + '.' + hmacHex_(String(exp)),
    exp: exp,
    ttl: TOKEN_TTL_SEC
  };
}

function tokenSecret_() {
  var props = PropertiesService.getScriptProperties();
  var s = props.getProperty('ADMIN_TOKEN_SECRET');
  if (!s) {
    s = hex_(Utilities.getUuid().replace(/-/g, ''));
    props.setProperty('ADMIN_TOKEN_SECRET', s);
  }
  return s;
}

function hmacHex_(msg) {
  var raw = Utilities.computeHmacSha256Signature(String(msg), tokenSecret_());
  var out = '';
  for (var i = 0; i < raw.length; i++) {
    var b = raw[i] < 0 ? raw[i] + 256 : raw[i];
    out += (b < 16 ? '0' : '') + b.toString(16);
  }
  return out;
}

function checkToken_(t) {
  if (!t) return false;
  var parts = String(t).split('.');
  if (parts.length !== 2) return false;
  var exp = Number(parts[0]);
  if (!exp || !isFinite(exp) || exp < Date.now()) return false;
  var want = hmacHex_(parts[0]);
  if (want.length !== String(parts[1]).length) return false;
  var diff = 0;
  for (var i = 0; i < want.length; i++) {
    diff |= want.charCodeAt(i) ^ String(parts[1]).charCodeAt(i);
  }
  return diff === 0;
}

function hex_(s) {
  var out = '';
  for (var i = 0; i < s.length; i++) {
    out += ('0' + s.charCodeAt(i).toString(16)).slice(-2);
  }
  return out;
}

/* ---------------- 시트 헬퍼 ---------------- */

function getSheet_() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('스프레드시트를 찾을 수 없습니다. SPREADSHEET_ID를 설정하세요.');

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  ensureHeader_(sheet);
  return sheet;
}

function ensureHeader_(sheet) {
  var need = HEADERS.length;
  var lastCol = Math.max(sheet.getLastColumn(), need);
  var row = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

  var same = true;
  for (var i = 0; i < need; i++) {
    if (String(row[i] == null ? '' : row[i]).trim() !== HEADERS[i]) { same = false; break; }
  }
  if (same) return;

  sheet.getRange(1, 1, 1, need).setValues([HEADERS]);
  sheet.getRange(1, 1, 1, need)
    .setFontWeight('bold')
    .setBackground('#f3e3d8')
    .setFontColor('#4a373d');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(4, 220);
  sheet.setColumnWidth(21, 260);
  sheet.setColumnWidth(25, 320);
}

function nowStamp_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
}

/* ---------------- 시트에 RAW 로 쓰기 ----------------
 * appendRow() 는 값을 USER_ENTERED 로 넣기 때문에
 *   '+81 90 1234 5678'  → 수식으로 해석돼 #ERROR!
 *   '18:00'             → 시간값(1899-12-30 …)
 *   '2026-12-20 22:30'  → 날짜/시간값
 * 처럼 셀이 깨진다. 예약 행은 setValues(RAW) 로만 쓰고,
 * 텍스트 열은 표시 형식도 '@'(일반 텍스트)로 고정해 둔다.
 */
function isTextCol_(col) {
  for (var i = 0; i < TEXT_BANDS.length; i++) {
    if (col >= TEXT_BANDS[i][0] && col <= TEXT_BANDS[i][1]) return true;
  }
  return false;
}

/** 한 행을 RAW 로 덧붙이고 그 행 번호를 돌려준다. (수식·날짜·시간 해석 없음) */
function writeRowRaw_(sheet, values) {
  var rowIndex = sheet.getLastRow() + 1;
  sheet.getRange(rowIndex, 1, 1, values.length).setValues([values]);
  return rowIndex;
}

/** 예약 행 전용 — 텍스트 열을 '@' 로 고정한 뒤 RAW 로 기록한다. */
function writeBookingRow_(sheet, values) {
  var rowIndex = sheet.getLastRow() + 1;
  for (var i = 0; i < TEXT_BANDS.length; i++) {
    sheet.getRange(rowIndex, TEXT_BANDS[i][0], 1, TEXT_BANDS[i][1] - TEXT_BANDS[i][0] + 1).setNumberFormat('@');
  }
  sheet.getRange(rowIndex, 1, 1, values.length).setValues([values]);
  return rowIndex;
}

/* ---------------- 예약 접수 (공개 계약 유지) ---------------- */

function appendBooking_(sheet, b) {
  if (!b || !b.no) return err_('bad_request', 'booking.no is required');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (findRow_(sheet, b.no) > 0) {
      return { ok: true, duplicate: true, no: b.no };
    }

    var g = b.guest || {};
    var opt = b.opt || {};
    var price = b.price || {};
    var care = b.care || null;
    var room = b.room || null;

    var careText = care
      ? [care.title || '', care.titleKo || ''].filter(Boolean).join(' / ')
      : '';
    var roomText = room && room.name
      ? [room.name.ja || '', room.name.ko || ''].filter(Boolean).join(' / ')
      : '';

    var row = [
      b.no,
      b.createdAt || nowStamp_(),
      LANG_OUT[b.lang] || 'JP',
      careText,
      roomText,
      b.checkin || '',
      b.checkout || '',
      b.nights || '',
      b.adults || '',
      b.children || '',
      AIRPORT_OUT[opt.airport] || '없음',
      CLINIC_OUT[opt.clinic] || '없음',
      opt.breakfast ? 'Y' : 'N',
      g.name || '',
      g.kana || '',
      g.messenger || 'LINE',
      g.msgId || g.line || '',
      g.email || '',
      g.phone || '',
      g.arrival || '미정',
      g.requests || '',
      price.total || 0,
      STATUS_OUT[b.status] || '신규',
      '',
      '',
      b.test === true ? 'Y' : ''
    ];

    writeBookingRow_(sheet, row);
    SpreadsheetApp.flush();
    notifyNewBooking_(b);

    return { ok: true, no: b.no, mode: 'sheet' };
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- 새 예약 알림 메일 ----------------
 * 예약이 시트에 기록된 직후 운영자에게 메일 한 통을 보낸다.
 * 수신자는 스크립트 속성 NOTIFY_EMAIL (쉼표로 여러 개). 없으면 아래 기본값.
 * 메일 발송이 실패해도 예약 접수({ok:true})는 절대 막지 않는다 — try/catch.
 */
function notifyNewBooking_(b) {
  try {
    var prop = PropertiesService.getScriptProperties();
    var to = String(prop.getProperty('NOTIFY_EMAIL') || '')
      .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!to.length) to = ['cnddmlek@gmail.com'];

    var g = b.guest || {}, opt = b.opt || {}, price = b.price || {};
    var body = [
      '예약번호: ' + b.no,
      '접수: ' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'),
      '',
      '숙박: ' + b.checkin + ' → ' + b.checkout + ' (' + b.nights + '박 / 성인 ' + b.adults + ' · 아동 ' + b.children + ')',
      '객실: ' + (b.room && b.room.name ? b.room.name.ko + ' / ' + b.room.name.ja : '—'),
      '케어: ' + (b.care ? b.care.titleKo + ' / ' + b.care.title : '없음'),
      '옵션: 공항 ' + (opt.airport || 'none') + ' · 클리닉 ' + (opt.clinic || 'none') + ' · 조식 ' + (opt.breakfast ? 'Y' : 'N'),
      '예상금액: ' + Number(price.total || 0).toLocaleString('ko-KR') + '원',
      '',
      '고객: ' + (g.name || '') + (g.kana ? ' (' + g.kana + ')' : ''),
      '연락: ' + (g.messenger || '') + ' ' + (g.msgId || '') +
        (g.email ? ' / ' + g.email : '') + (g.phone ? ' / ' + g.phone : ''),
      '도착: ' + (g.arrival || '미정'),
      '요청: ' + (g.requests || '—'),
      '',
      '관리자: https://soocare.kr/admin.html'
    ].join('\n');

    MailApp.sendEmail({
      to: to.join(','),
      name: 'SooCare 예약',
      subject: '[SooCare] 새 예약 ' + b.no + ' · ' + (g.name || '') + ' · ' + b.checkin,
      body: body,
      replyTo: g.email || undefined
    });
  } catch (e) {
    console.error('notifyNewBooking_ failed: ' + e);
  }
}

/* 손님의 취소 요청 — 신규/확인 상태에서만 '취소요청'으로 */
function requestCancel_(sheet, no) {
  if (!no) return err_('bad_request', 'no is required');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = findRow_(sheet, no);
    if (row < 1) return err_('not_found', 'booking not found: ' + no);
    var cur = String(sheet.getRange(row, C.status).getValue() || '');
    if (cur !== '신규' && cur !== '확인' && cur !== '확정') {
      return { ok: true, no: no, status: STATUS_IN[cur] || cur, changed: false };
    }
    sheet.getRange(row, C.status).setValue('취소요청');
    sheet.getRange(row, C.updatedAt).setValue(nowStamp_());
    appendHistory_(sheet, row, '손님 취소 요청 (' + cur + ' → 취소요청)');
    SpreadsheetApp.flush();
    return { ok: true, no: no, status: 'cancel_requested', label: '취소요청' };
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- 관리자: 조회 ---------------- */

function listBookings_(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    if (!r[0]) continue;
    out.push(rowToBooking_(r));
  }
  out.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  return out;
}

function rowToBooking_(r) {
  var createdAt = r[C.createdAt - 1];
  if (createdAt instanceof Date) createdAt = Utilities.formatDate(createdAt, 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
  var updatedAt = r[C.updatedAt - 1];
  if (updatedAt instanceof Date) updatedAt = Utilities.formatDate(updatedAt, 'Asia/Seoul', 'yyyy-MM-dd HH:mm');

  var careText = String(r[C.care - 1] || '');
  var roomText = String(r[C.room - 1] || '');
  var total = Number(String(r[C.total - 1] || '0').replace(/[^0-9.-]/g, '')) || 0;
  var historyRaw = String(r[C.history - 1] || '');

  return {
    no: String(r[C.no - 1] || ''),
    createdAt: String(createdAt || ''),
    updatedAt: String(updatedAt || ''),
    lang: LANG_IN[String(r[C.lang - 1] || 'JP').toUpperCase()] || 'ja',
    care: careText ? { title: careText, titleKo: careText, text: careText } : null,
    room: roomText ? { name: { ja: roomText, ko: roomText }, rate: 0 } : null,
    checkin: fmtDateCell_(r[C.checkin - 1]),
    checkout: fmtDateCell_(r[C.checkout - 1]),
    nights: Number(r[C.nights - 1]) || 0,
    adults: Number(r[C.adults - 1]) || 0,
    children: Number(r[C.children - 1]) || 0,
    opt: {
      airport: AIRPORT_IN[String(r[C.airport - 1] || '없음')] || 'none',
      clinic: CLINIC_IN[String(r[C.clinic - 1] || '없음')] || 'none',
      breakfast: String(r[C.breakfast - 1] || 'N').toUpperCase() === 'Y'
    },
    price: { total: total },
    guest: {
      name: String(r[C.name - 1] || ''),
      kana: String(r[C.kana - 1] || ''),
      messenger: String(r[C.messenger - 1] || 'LINE'),
      msgId: String(r[C.msgId - 1] || ''),
      email: String(r[C.email - 1] || ''),
      phone: String(r[C.phone - 1] || ''),
      arrival: fmtTimeCell_(r[C.arrival - 1]),
      requests: String(r[C.requests - 1] || '')
    },
    status: STATUS_IN[String(r[C.status - 1] || '신규')] || 'new',
    history: historyRaw ? historyRaw.split('\n').filter(function (x) { return x.trim(); }) : [],
    test: String(r[C.test - 1] || '').toUpperCase() === 'Y'
  };
}

function fmtDateCell_(v) {
  if (!v) return '';
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd');
  return String(v);
}

/* appendRow 시절 '18:00' 이 시간값(Date)으로 저장된 기존 행을 'HH:mm' 로 되살린다. */
function fmtTimeCell_(v) {
  if (!v) return '';
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', 'HH:mm');
  return String(v);
}

/* ---------------- 관리자: 상태 변경 / 수정 / 삭제 / 재예약 ---------------- */

function setStatus_(sheet, no, status, by) {
  if (!no) return err_('bad_request', 'no is required');
  if (!STATUS_OUT[status]) return err_('bad_status', 'unknown status: ' + status);

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = findRow_(sheet, no);
    if (row < 1) return err_('not_found', 'booking not found: ' + no);

    var cur = STATUS_IN[String(sheet.getRange(row, C.status).getValue() || '신규')] || 'new';
    sheet.getRange(row, C.status).setValue(STATUS_OUT[status]);
    sheet.getRange(row, C.updatedAt).setValue(nowStamp_());
    if (cur !== status) appendHistory_(sheet, row, '상태 ' + (STATUS_OUT[cur] || cur) + ' → ' + STATUS_OUT[status] + ' (' + (by || '관리자') + ')');
    SpreadsheetApp.flush();
    return { ok: true, no: no, status: status, label: STATUS_OUT[status] };
  } finally {
    lock.releaseLock();
  }
}

function updateBooking_(sheet, no, patch) {
  if (!no) return err_('bad_request', 'no is required');
  if (!patch || typeof patch !== 'object') return err_('bad_request', 'patch is required');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = findRow_(sheet, no);
    if (row < 1) return err_('not_found', 'booking not found: ' + no);

    var cur = rowToBooking_(sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0]);
    var changed = [];
    var g = patch.guest || {};
    var opt = patch.opt || {};

    function put(col, value, label, before) {
      var next = value == null ? '' : String(value);
      if (String(before == null ? '' : before) === next) return;
      var cell = sheet.getRange(row, col);
      if (isTextCol_(col)) cell.setNumberFormat('@');   // '+81 …'·'18:00' 이 수식/시간으로 바뀌지 않게
      cell.setValue(value == null ? '' : value);
      changed.push(label);
    }

    if ('name' in g)     put(C.name, cut_(g.name, 80), '이름', cur.guest.name);
    if ('kana' in g)     put(C.kana, cut_(g.kana, 80), '후리가나', cur.guest.kana);
    if ('messenger' in g) put(C.messenger, cut_(g.messenger, 20), '메신저', cur.guest.messenger);
    if ('msgId' in g)    put(C.msgId, cut_(g.msgId, 120), '메신저ID', cur.guest.msgId);
    if ('email' in g)    put(C.email, cut_(g.email, 120), '이메일', cur.guest.email);
    if ('phone' in g)    put(C.phone, cut_(g.phone, 40), '연락처', cur.guest.phone);
    if ('arrival' in g)  put(C.arrival, cut_(g.arrival, 40), '도착예정', cur.guest.arrival);
    if ('requests' in g) put(C.requests, cut_(g.requests, 1000), '요청사항', cur.guest.requests);

    if ('checkin' in patch)  put(C.checkin, dateOrThrow_(patch.checkin), '체크인', cur.checkin);
    if ('checkout' in patch) put(C.checkout, dateOrThrow_(patch.checkout), '체크아웃', cur.checkout);
    if ('adults' in patch)   put(C.adults, intOrThrow_(patch.adults, 0, 20), '성인', cur.adults);
    if ('children' in patch) put(C.children, intOrThrow_(patch.children, 0, 20), '아동', cur.children);

    if ('airport' in opt)   put(C.airport, AIRPORT_OUT[opt.airport] || '없음', '공항픽업', AIRPORT_OUT[cur.opt.airport]);
    if ('clinic' in opt)    put(C.clinic, CLINIC_OUT[opt.clinic] || '없음', '클리닉픽업', CLINIC_OUT[cur.opt.clinic]);
    if ('breakfast' in opt) put(C.breakfast, opt.breakfast ? 'Y' : 'N', '조식', cur.opt.breakfast ? 'Y' : 'N');

    if ('care' in patch) {
      var care = patch.care;
      var careText = '';
      if (care && typeof care === 'object') careText = [care.title || '', care.titleKo || ''].filter(Boolean).join(' / ');
      put(C.care, cut_(careText, 200), '케어', cur.care ? cur.care.text : '');
    }

    if ('room' in patch) {
      var room = patch.room;
      var roomText = '';
      if (room && typeof room === 'object' && room.name) roomText = [room.name.ja || '', room.name.ko || ''].filter(Boolean).join(' / ');
      else if (typeof room === 'string') roomText = room;
      put(C.room, cut_(roomText, 200), '객실', cur.room ? cur.room.name.ja : '');
    }

    if ('price' in patch && patch.price && 'total' in patch.price) {
      put(C.total, intOrThrow_(patch.price.total, 0, 100000000), '금액', cur.price.total);
    }

    if ('status' in patch) {
      if (!STATUS_OUT[patch.status]) return err_('bad_status', 'unknown status: ' + patch.status);
      put(C.status, STATUS_OUT[patch.status], '상태', STATUS_OUT[cur.status]);
    }

    /* 박수는 체크인/체크아웃에서 다시 계산 */
    var ci = 'checkin' in patch ? dateOrThrow_(patch.checkin) : cur.checkin;
    var co = 'checkout' in patch ? dateOrThrow_(patch.checkout) : cur.checkout;
    if (ci && co) {
      var nights = Math.max(0, Math.round((parseDate_(co) - parseDate_(ci)) / 86400000));
      var oldNights = Number(sheet.getRange(row, C.nights).getValue()) || 0;
      if (nights !== oldNights) {
        sheet.getRange(row, C.nights).setValue(nights || '');
        if (changed.indexOf('체크인') < 0 && changed.indexOf('체크아웃') < 0) changed.push('박수');
      }
    }

    if (!changed.length) {
      return { ok: true, no: no, changed: [], booking: cur };
    }

    sheet.getRange(row, C.updatedAt).setValue(nowStamp_());
    appendHistory_(sheet, row, '정보 수정: ' + changed.join(', '));
    SpreadsheetApp.flush();

    var fresh = rowToBooking_(sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0]);
    return { ok: true, no: no, changed: changed, booking: fresh };
  } finally {
    lock.releaseLock();
  }
}

function deleteBooking_(sheet, no, confirm) {
  if (!no) return err_('bad_request', 'no is required');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = findRow_(sheet, no);
    if (row < 1) return err_('not_found', 'booking not found: ' + no);

    var isTest = String(sheet.getRange(row, C.test).getValue() || '').toUpperCase() === 'Y' ||
                 String(no).indexOf('SC-TEST') === 0;
    if (!isTest) {
      return err_('not_test', '실제 예약은 삭제할 수 없습니다. 대신 상태를 「취소」로 남겨 주세요.');
    }
    if (confirm !== true) {
      return err_('need_confirm', '삭제 확인이 필요합니다.');
    }

    sheet.deleteRow(row);
    SpreadsheetApp.flush();
    return { ok: true, no: no, deleted: true };
  } finally {
    lock.releaseLock();
  }
}

function rebook_(sheet, no, patch) {
  if (!no) return err_('bad_request', 'no is required');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = findRow_(sheet, no);
    if (row < 1) return err_('not_found', 'booking not found: ' + no);

    var src = rowToBooking_(sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0]);
    var p = patch || {};

    var booking = {
      no: nextNo_(sheet),
      createdAt: nowStamp_(),
      lang: src.lang,
      care: src.care ? { title: src.care.title, titleKo: src.care.titleKo } : null,
      room: src.room ? { name: { ja: src.room.name.ja, ko: src.room.name.ko } } : null,
      checkin: p.checkin || src.checkin,
      checkout: p.checkout || src.checkout,
      nights: src.nights,
      adults: p.adults != null ? p.adults : src.adults,
      children: p.children != null ? p.children : src.children,
      opt: src.opt,
      price: src.price,
      guest: src.guest,
      status: 'new'
    };

    var res = appendBooking_(sheet, booking);
    if (!res.ok) return res;

    var newRow = findRow_(sheet, booking.no);
    if (newRow > 0) {
      appendHistory_(sheet, newRow, '재예약 (원예약 ' + no + ')');
      sheet.getRange(newRow, C.updatedAt).setValue(nowStamp_());
    }
    appendHistory_(sheet, row, '재예약 → ' + booking.no);
    sheet.getRange(row, C.updatedAt).setValue(nowStamp_());
    SpreadsheetApp.flush();

    return { ok: true, no: booking.no, from: no };
  } finally {
    lock.releaseLock();
  }
}

function nextNo_(sheet) {
  var d = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyMMdd');
  for (var i = 0; i < 30; i++) {
    var no = 'SC-' + d + '-' + pad_(Math.floor(Math.random() * 9000) + 1000, 4);
    if (findRow_(sheet, no) < 1) return no;
  }
  return 'SC-' + d + '-' + String(Date.now()).slice(-4);
}

function makeTestBooking_() {
  var d1 = Utilities.formatDate(new Date(Date.now() + 14 * 86400000), 'Asia/Seoul', 'yyyy-MM-dd');
  var d2 = Utilities.formatDate(new Date(Date.now() + 16 * 86400000), 'Asia/Seoul', 'yyyy-MM-dd');
  return {
    no: 'SC-TEST-' + pad_(Math.floor(Math.random() * 9000) + 1000, 4),
    lang: 'ja',
    checkin: d1,
    checkout: d2,
    nights: 2,
    adults: 2,
    children: 0,
    care: { title: '歯科 審美・インプラントケア', titleKo: '치과 심미·임플란트 케어' },
    room: { name: { ja: 'デラックスダブル', ko: '디럭스 더블' } },
    opt: { airport: 'round', clinic: 'none', breakfast: true },
    price: { total: 284000 },
    guest: {
      name: 'テスト 太郎', kana: 'テスト タロウ', messenger: 'LINE', msgId: 'test_taro',
      email: 'test@example.com', phone: '+81 90 0000 0000', arrival: '18:00', requests: 'テスト用の予約です（削除できます）'
    },
    status: 'new',
    test: true
  };
}

/* ---------------- 이력 ---------------- */

function appendHistory_(sheet, row, text) {
  var cell = sheet.getRange(row, C.history);
  var prev = String(cell.getValue() || '');
  var lines = prev ? prev.split('\n') : [];
  lines.push(nowStamp_() + ' · ' + text);
  if (lines.length > HISTORY_MAX) lines = lines.slice(lines.length - HISTORY_MAX);
  cell.setValue(lines.join('\n'));
  cell.setWrap(true);
}

/* ---------------- 통계 ---------------- */

function stats_(sheet, from, to) {
  var list = listBookings_(sheet);
  var inRange = list.filter(function (b) {
    var d = String(b.createdAt || '').slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });

  var byStatus = { new: 0, confirmed: 0, fixed: 0, cancel_requested: 0, cancelled: 0 };
  var careMap = {};
  var revenue = 0, revenueFixed = 0, nights = 0, guests = 0;

  for (var i = 0; i < inRange.length; i++) {
    var b = inRange[i];
    if (byStatus[b.status] == null) byStatus[b.status] = 0;
    byStatus[b.status]++;

    var label = b.care ? shortCare_(b.care.text) : '미지정';
    careMap[label] = (careMap[label] || 0) + 1;

    nights += b.nights || 0;
    guests += (b.adults || 0) + (b.children || 0);

    if (b.status !== 'cancelled') {
      revenue += b.price.total || 0;
      if (b.status === 'fixed') revenueFixed += b.price.total || 0;
    }
  }

  var byCare = Object.keys(careMap).map(function (k) { return { label: k, count: careMap[k] }; })
    .sort(function (a, b) { return b.count - a.count; });

  var cancelled = byStatus.cancelled || 0;

  return {
    period: { from: from || '', to: to || '' },
    total: inRange.length,
    byStatus: byStatus,
    byCare: byCare,
    cancelled: cancelled,
    cancelRate: inRange.length ? Math.round((cancelled / inRange.length) * 1000) / 10 : 0,
    revenue: revenue,
    revenueFixed: revenueFixed,
    nights: nights,
    guests: guests
  };
}

function shortCare_(text) {
  var parts = String(text || '').split(' / ');
  return (parts[1] || parts[0] || '미지정').trim();
}

/* ---------------- 병원·호텔 안내 문구 (설정 시트) ---------------- */

function getSettingsSheet_() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('스프레드시트를 찾을 수 없습니다.');
  var sheet = ss.getSheetByName(SETTINGS_SHEET);
  if (!sheet) sheet = ss.insertSheet(SETTINGS_SHEET);

  var head = sheet.getRange(1, 1, 1, 5).getValues()[0];
  if (String(head[0] || '') !== '키' || String(head[1] || '') !== 'ko') {
    sheet.getRange(1, 1, 1, 5).setValues([['키', 'ko', 'ja', 'zh', 'en']]);
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#f3e3d8');
    sheet.setColumnWidth(1, 130);
    sheet.setColumnWidth(2, 380);
    sheet.setColumnWidth(3, 380);
    sheet.setColumnWidth(4, 380);
    sheet.setColumnWidth(5, 380);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readSite_() {
  var sheet = getSettingsSheet_();
  var out = {};
  SITE_KEYS.forEach(function (k) {
    out[k] = { ko: '', ja: '', zh: '', en: '' };
  });

  var last = sheet.getLastRow();
  if (last < 2) return out;

  var values = sheet.getRange(2, 1, last - 1, 5).getValues();
  for (var i = 0; i < values.length; i++) {
    var key = String(values[i][0] || '').trim();
    if (SITE_KEYS.indexOf(key) < 0) continue;
    for (var j = 0; j < LANGS.length; j++) {
      out[key][LANGS[j]] = String(values[i][j + 1] || '').trim();
    }
  }
  return out;
}

function writeSite_(site) {
  if (!site || typeof site !== 'object') return err_('bad_request', 'site is required');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSettingsSheet_();
    var last = sheet.getLastRow();
    var values = last > 1 ? sheet.getRange(2, 1, last - 1, 5).getValues() : [];
    var rowOf = {};
    for (var i = 0; i < values.length; i++) {
      var k = String(values[i][0] || '').trim();
      if (k) rowOf[k] = i + 2;
    }

    SITE_KEYS.forEach(function (key) {
      var src = site[key] || {};
      var ko = cut_(src.ko, 400);
      var line = [key, ko, cut_(src.ja, 400), cut_(src.zh, 400), cut_(src.en, 400)];
      if (rowOf[key]) sheet.getRange(rowOf[key], 1, 1, 5).setValues([line]);
      else writeRowRaw_(sheet, line);
    });

    SpreadsheetApp.flush();
    return { ok: true, site: readSite_() };
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- 기타 헬퍼 ---------------- */

function findRow_(sheet, no) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var values = sheet.getRange(2, 1, last - 1, 1).getValues();
  var target = String(no).trim();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === target) return i + 2;
  }
  return 0;
}

function cut_(v, max) {
  if (v == null) return '';
  var s = String(v);
  return s.length > max ? s.slice(0, max) : s;
}

function pad_(n, len) {
  var s = String(n);
  while (s.length < len) s = '0' + s;
  return s;
}

function parseDate_(s) {
  var p = String(s).split('-').map(Number);
  return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
}

function dateOrThrow_(v) {
  var s = String(v == null ? '' : v).trim();
  if (s && !/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('날짜 형식은 YYYY-MM-DD 이어야 합니다: ' + s);
  return s;
}

function intOrThrow_(v, min, max) {
  var n = Number(v);
  if (!isFinite(n) || Math.floor(n) !== n) throw new Error('숫자가 아닙니다: ' + v);
  if (n < min || n > max) throw new Error('범위를 벗어났습니다: ' + v);
  return n;
}

function json_(obj, callback) {
  var text = JSON.stringify(obj);
  if (callback) {
    text = String(callback).replace(/[^A-Za-z0-9_$.]/g, '') + '(' + text + ');';
  }
  return ContentService
    .createTextOutput(text)
    .setMimeType(callback ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}

/* 실패 응답 — 수메디팜 CRM 과 같은 모양: {ok:false, code, message, error} */
function err_(code, message) {
  return { ok: false, code: code, message: message, error: message };
}

function messageOf_(err) {
  if (!err) return 'unknown error';
  if (typeof err === 'string') return err;
  return String(err.message || err);
}

/* ---------------- 에디터에서 빠른 확인용 ---------------- */

function testAppend() {
  var res = appendBooking_(getSheet_(), makeTestBooking_());
  Logger.log(res);
}

function testLogin() {
  Logger.log(login_(PropertiesService.getScriptProperties().getProperty('ADMIN_PIN')));
}
