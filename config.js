/* ============================================================
   SooCare 사이트 공통 설정
   ------------------------------------------------------------
   예약·관리자 백엔드(Google Apps Script 웹 앱) 주소를 여기 한 곳에 넣습니다.
   여기 값을 바꿔 커밋·푸시하면 GitHub Pages 를 여는 모든 방문자에게
   같은 주소가 적용됩니다. (기기별 localStorage 설정이 아닙니다)

   - api       : Apps Script 웹 앱 /exec 주소. 비어 있으면 "예약 접수 준비 중"으로 표시됩니다.
   - apiNote   : 관리자 화면에 보여 줄 메모(선택)
   - updatedAt : 주소를 마지막으로 바꾼 날짜(선택, 관리자 화면 표시용)

   테스트용 임시 주소는 주소창에 ?api=https://script.google.com/.../exec 를
   붙여 덮어쓸 수 있습니다. (저장되지 않고 그 탭에서만 적용)
   ============================================================ */
window.SOO_CONFIG = {
  api: 'https://script.google.com/macros/s/AKfycbz34gfyC3DObShWeSCjio0zSxmL2XV3B0AEpBXInSTclfLTR4N3p8F6mn96p8_WPEtT_A/exec',
  apiNote: '',
  updatedAt: '2026-12-09',

  /* 문의 채널 — 사이트의 「문의」 카드·예약 완료 화면·푸터에 그대로 나타납니다.
     값을 채우면 그 채널이 바로 노출되고, 빈 값('')은 표시되지 않습니다.
     - kakaoChannel : 카카오톡 채널 홈 (누구나 열리는 주소 — 이 링크를 씁니다)
     - kakaoChat    : 1:1 채팅 바로가기 (PC 웹에서는 카카오 로그인 화면으로 넘어가므로 기본 링크로 쓰지 않음)
     - instagram    : 인스타그램 프로필
     - line / whatsapp / wechat / email : 추후 확보되면 주소만 입력 */
  contact: {
    kakaoChannel: 'https://pf.kakao.com/_DcrxmX',
    kakaoChat: 'https://pf.kakao.com/_DcrxmX/chat',
    instagram: 'https://www.instagram.com/soocare.korea/',
    line: '',
    whatsapp: '',
    wechat: '',
    email: ''
  },
  contactUpdatedAt: '2026-12-10'
};
