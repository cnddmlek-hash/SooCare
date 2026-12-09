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
  updatedAt: '2026-12-09'
};
