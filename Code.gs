/**
 * ============================================================
 *  SooCare — Busan Dental, Beauty & Stay
 *  예약 백엔드 (V1: BENIKEA 양산 × 부산 제휴 클리닉) — Google Apps Script
 * ============================================================
 *
 *  [설치 방법]
 *  1) 구글 스프레드시트를 새로 만들고 이름을 정합니다. (예: SooCare_예약)
 *  2) 확장 프로그램 > Apps Script 를 열고 이 파일 내용 전체를 Code.gs 에 붙여넣습니다.
 *  3) (선택) 스프레드시트에 바인딩하지 않고 독립 스크립트로 쓸 경우
 *     아래 SPREADSHEET_ID 에 시트 ID를 넣습니다.
 *  4) 배포 > 새 배포 > 유형 "웹 앱"
 *       - 실행 계정: 나
 *       - 액세스 권한: 모든 사용자
 *     로 배포하고 나오는 /exec URL 을 복사합니다.
 *  5) 앱의 [관리자 모드] > 구글 스프레드시트 연동 칸에 그 URL을 붙여넣고 [저장].
 *     → 예약 접수/목록/상태 변경이 이 시트와 바로 동기화됩니다.
 *
 *  [시트]
 *  - 시트 이름: 예약 (없으면 자동 생성, 헤더 자동 기록)
 *  - doGet  ?action=ping   → 연결 확인
 *  - doGet  ?action=list   → 예약 전체 목록(JSON)
 *  - doPost {action:'booking', booking:{...}}  → 예약 1건 추가
 *  - doPost {action:'status', no:'SC-...', status:'confirmed'} → 상태 변경
 *
 *  주의: 앱은 Content-Type: text/plain 으로 POST합니다(브라우저 CORS preflight 회피).
 *        본문은 e.postData.contents 의 JSON 문자열입니다.
 * ============================================================
 */

var SPREADSHEET_ID = '';           // 바인딩 스크립트면 비워 두세요.
var SHEET_NAME = '예약';

var HEADERS = [
  '예약번호', '접수일시', '언어', '진료/패키지', '객실',
  '체크인', '체크아웃', '박수', '성인', '아동',
  '공항픽업', '클리닉픽업', '조식',
  '예약자명', '후리가나', '메신저', '메신저ID', '이메일', '연락처',
  '도착예정', '요청사항', '예상금액(원)', '상태'
];

var AIRPORT_OUT = { none: '없음', round: '왕복', pickup: '도착', drop: '출발' };
var AIRPORT_IN  = { '없음': 'none', '왕복': 'round', '도착': 'pickup', '출발': 'drop' };
var CLINIC_OUT  = { none: '없음', round: '왕복', one: '편도' };
var CLINIC_IN   = { '없음': 'none', '왕복': 'round', '편도': 'one' };
var STATUS_OUT  = { 'new': '신규', confirmed: '확인', fixed: '확정', cancel_requested: '취소요청', cancelled: '취소' };
var STATUS_IN   = { '신규': 'new', '확인': 'confirmed', '확정': 'fixed', '취소요청': 'cancel_requested', '취소': 'cancelled' };
var LANG_OUT    = { ja: 'JP', zh: 'CN', ko: 'KO', en: 'EN' };
var LANG_IN     = { JP: 'ja', CN: 'zh', KO: 'ko', EN: 'en' };

/* ---------------- Entry points ---------------- */

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'ping';
    var sheet = getSheet_();

    if (action === 'ping') {
      return json_({
        ok: true,
        mode: 'sheet',
        sheet: sheet.getName(),
        count: Math.max(0, sheet.getLastRow() - 1),
        time: new Date().toISOString()
      });
    }

    if (action === 'list') {
      return json_({ ok: true, mode: 'sheet', bookings: listBookings_(sheet) });
    }

    return json_({ ok: false, error: 'unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '{}';
    var body = JSON.parse(raw);
    var action = body.action || 'booking';
    var sheet = getSheet_();

    if (action === 'booking') {
      return json_(appendBooking_(sheet, body.booking || {}));
    }
    if (action === 'status') {
      return json_(updateStatus_(sheet, body.no, body.status));
    }
    if (action === 'test') {
      return json_({ ok: true, message: 'test ok' });
    }
    return json_({ ok: false, error: 'unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/* ---------------- Sheet helpers ---------------- */

function getSheet_() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('스프레드시트를 찾을 수 없습니다. SPREADSHEET_ID를 설정하세요.');

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  ensureHeader_(sheet);
  return sheet;
}

function ensureHeader_(sheet) {
  var firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  var needsHeader = true;
  for (var i = 0; i < HEADERS.length; i++) {
    if (String(firstRow[i]).trim() !== HEADERS[i]) { needsHeader = true; break; }
    needsHeader = false;
  }
  if (needsHeader) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#f3e3d8')
      .setFontColor('#4a373d');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidth(4, 220);
    sheet.setColumnWidth(21, 260);
  }
}

function appendBooking_(sheet, b) {
  if (!b || !b.no) return { ok: false, error: 'booking.no is required' };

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
      Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'),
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
      '신규'
    ];

    sheet.appendRow(row);
    SpreadsheetApp.flush();

    return { ok: true, no: b.no, mode: 'sheet' };
  } finally {
    lock.releaseLock();
  }
}

function updateStatus_(sheet, no, status) {
  if (!no) return { ok: false, error: 'no is required' };
  var row = findRow_(sheet, no);
  if (row < 1) return { ok: false, error: 'booking not found: ' + no };

  var label = STATUS_OUT[status] || status;
  sheet.getRange(row, HEADERS.indexOf('상태') + 1).setValue(label);
  SpreadsheetApp.flush();
  return { ok: true, no: no, status: status, label: label };
}

function findRow_(sheet, no) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var values = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === String(no).trim()) return i + 2;
  }
  return 0;
}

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
  var createdAt = r[1];
  if (createdAt instanceof Date) {
    createdAt = Utilities.formatDate(createdAt, 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
  }

  var careText = String(r[3] || '');
  var roomText = String(r[4] || '');
  var total = Number(String(r[21] || '0').replace(/[^0-9.-]/g, '')) || 0;

  return {
    no: String(r[0] || ''),
    createdAt: String(createdAt || ''),
    lang: LANG_IN[String(r[2] || 'JP').toUpperCase()] || 'ja',
    care: careText ? { id: '', title: careText, titleKo: careText } : null,
    room: roomText ? { id: '', name: { ja: roomText, ko: roomText }, rate: 0 } : null,
    checkin: fmtDateCell_(r[5]),
    checkout: fmtDateCell_(r[6]),
    nights: Number(r[7]) || 0,
    adults: Number(r[8]) || 0,
    children: Number(r[9]) || 0,
    opt: {
      airport: AIRPORT_IN[String(r[10] || '없음')] || 'none',
      clinic: CLINIC_IN[String(r[11] || '없음')] || 'none',
      breakfast: String(r[12] || 'N').toUpperCase() === 'Y'
    },
    price: { roomTotal: 0, extraFee: 0, breakfastFee: 0, total: total },
    guest: {
      name: String(r[13] || ''),
      kana: String(r[14] || ''),
      messenger: String(r[15] || 'LINE'),
      msgId: String(r[16] || ''),
      email: String(r[17] || ''),
      phone: String(r[18] || ''),
      arrival: String(r[19] || ''),
      requests: String(r[20] || '')
    },
    status: STATUS_IN[String(r[22] || '신규')] || 'new'
  };
}

function fmtDateCell_(v) {
  if (!v) return '';
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd');
  return String(v);
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- Optional: quick self-test in the editor ---------------- */

function testAppend() {
  var sheet = getSheet_();
  var res = appendBooking_(sheet, {
    no: 'SC-TEST-0001',
    lang: 'ja',
    checkin: '2026-12-20',
    checkout: '2026-12-22',
    nights: 2,
    adults: 2,
    children: 0,
    care: { title: '歯科 審美・インプラントケア', titleKo: '치과 심미·임플란트 케어' },
    room: { name: { ja: 'デラックスダブル', ko: '디럭스 더블' }, rate: 109000 },
    opt: { airport: 'round', clinic: 'none', breakfast: true },
    price: { roomTotal: 218000, extraFee: 0, breakfastFee: 66000, total: 284000 },
    guest: {
      name: 'テスト 太郎', kana: 'テスト タロウ', messenger: 'LINE', msgId: 'test_taro',
      email: 'test@example.com', phone: '+81 90 0000 0000', arrival: '18:00', requests: '高層階希望'
    },
    status: 'new'
  });
  Logger.log(res);
}
