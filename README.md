# SooCare (수케어 / スケア / 舒康)

**Busan Dental · Beauty & Stay** — 부산 제휴 치과·피부 클리닉 상담과 양산 호텔 스테이를 한 번에 예약하는
**소개 홈페이지 + 6단계 예약 PWA**입니다.

- 배포: **`https://soocare.kr/`** (커스텀 도메인) — GitHub Pages, repo `cnddmlek-hash/SooCare`
  · 저장소 주소 `https://cnddmlek-hash.github.io/SooCare/` 는 이제 커스텀 도메인으로 301 리다이렉트됩니다.
- 언어: 한국어 / 日本語 / 中文(간체) / English — 상단 토글에서 즉시 전환
- 통화: 언어에 따라 ¥JPY · ¥CNY · ₩KRW · $USD 참고 병기 (기준 통화 KRW)
- 백엔드: Google 스프레드시트 + Apps Script(`Code.gs`) — URL만 넣으면 즉시 연동, 없으면 localStorage 데모

---

## 1. 화면 구성

| 화면 | 내용 |
| --- | --- |
| **홈 (소개)** | 히어로 + 3대 케어 카드(치과 심미 · 안면 미용 · 힐링 스테이) + 동선 안내 + 객실 미리보기 + 큰 「예약 시작하기」 CTA |
| 1 일정 | 체크인/체크아웃(숙박일수 자동 계산), 성인/아동 인원 |
| 2 케어 | ① 치과 심미·임플란트 ② 안면 미용·피부 ③ 종합(치과+피부) ④ 상담 후 결정 ⑤ 숙박·힐링만 — 기본 미선택, 고른 케어에 맞는 호텔↔클리닉 동선만 표시(공항 29분, 동래 35분, 남포 42분) |
| 3 객실 | 실제 호텔 객실 9종(비즈니스/스탠다드/디럭스 더블·트윈·온돌·트리플/프리미어/스위트 더블·패밀리), 정원 초과 자동 비활성 |
| 4 옵션 | 공항 픽업(왕복/도착/출발), 클리닉 픽업(왕복/편도), 조식(성인 ₩16,500) |
| 5 예약자 정보 | 이름·후리가나/영문명, 메신저(LINE·WeChat·WhatsApp·KakaoTalk·Email), 연락처, 도착예정, 요청사항, 개인정보 동의 |
| 6 확인 | 전체 요약 + 예상 합계, 예약 신청 |
| 완료 | 예약번호 `SC-YYMMDD-XXXX` 발급, 기기 저장, 「예약확인」에서 조회 |

하단 탭: **홈 / 예약 / 예약확인 / 호텔정보**(호텔 정보 + 관리자 모드 진입)

- 홈의 케어 카드를 누르면 해당 케어가 선택된 채로 **예약 1단계**가 열립니다(「예약 시작하기」로 열면 케어는 미선택).
- 주소 해시로 바로 열 수 있습니다: `#book`, `#my`, `#info`, `#care`, `#route`, `#rooms`

### 관리자 모드 (한국어) — `admin.html`
- 예약 목록·상태 변경(신규/확인/확정/취소요청/취소) · 검색 · 기간/상태 필터
- 예약 상세에서 수정, **취소는 기록 유지**(행 삭제 없음 + 이력), 취소된 예약에 **재예약**
- **완전 삭제는 시험용 예약에만** 가능(실예약은 서버가 거부)
- **통계**: 기간별 건수 · 상태 비율 · 취소율 · 매출 합계(취소 제외) · 케어별 분포
- **병원·호텔 정보** 4개 국어 입력 → 예약 2단계에서 치과 케어를 선택했을 때 보여 주는 카드에 반영(빈 언어는 한국어 값)
- 보안: 6자리 PIN → Apps Script가 발급한 **세션 토큰**(12시간)만 브라우저에 저장, 5회 실패 시 60초 잠금

### 백엔드 구조 — 수메디팜 홈페이지와 같은 방식
- Apps Script 웹 앱 **1개**(`doGet`/`doPost` + `action` 라우팅, 응답 `{ok,...}`), 구글 시트가 저장소, 배포는 **실행: 나 / 액세스: 모든 사용자**.
- 주소는 사이트 공통 상수 하나(`config.js`).

### 백엔드 주소는 `config.js` 한 곳
- `config.js` 의 `api` 에 Apps Script `/exec` 주소를 넣으면 **모든 방문자**에게 동일하게 적용됩니다.
- 주소가 비어 있으면 예약 화면에 「예약 접수 준비 중」 안내가 뜨고, **접수된 것처럼 완료 화면을 보여 주지 않습니다**(입력값은 유지).
- 임시 테스트는 `?api=https://script.google.com/.../exec` 로만 덮어쓸 수 있습니다(저장 안 함).
- 배포 순서는 **`apps-script-instructions.md`** 참고.

### 문의 채널(카카오톡·인스타그램)도 `config.js` 한 곳
- `config.js` 의 `contact` 에 주소를 넣으면 「호텔정보 → 문의」 카드, **예약 완료 화면**, 푸터에 그대로 나타납니다.
- 카카오톡은 **채널 홈**(`kakaoChannel`, `https://pf.kakao.com/_DcrxmX`)을 씁니다. 1:1 채팅 바로가기(`/chat`)는 PC 웹에서 카카오 로그인 화면으로 넘어가 카카오톡이 없는 해외 고객이 막히기 때문입니다(모바일에서는 채널 홈의 「채팅방」 버튼으로 1:1 채팅이 열립니다).
- LINE·WhatsApp·WeChat·대표 이메일(`line`·`whatsapp`·`wechat`·`email`)은 **빈 값이면 버튼이 생기지 않고**, 준비되면 주소만 채우면 됩니다.

---

## 2. 마스코트 교체 방법 (한 파일만 고치면 끝)

마스코트는 **`assets/mascots.js`** 한 파일에 모여 있습니다.

```js
{
  id: 'dental',
  imgSrc: '',                        // ← 여기에 이미지 경로만 넣으면 바로 교체
  color: '#2aa79b',
  messages: { ko: ['여기를 눌러 예약해요!'], ja: ['ここから予約できます！'], ... },
  action: { type: 'book', care: 'dental' }
}
```

1. 캐릭터 이미지를 `assets/mascots/` 폴더에 넣습니다. (권장 128×128 PNG 또는 SVG, 투명 배경)
2. `imgSrc` 값을 `'assets/mascots/dental.png'` 처럼 바꿉니다.
3. `imgSrc` 가 비어 있으면 내장 기본 SVG 캐릭터(치과=이, 뷰티=반짝이, 스테이=베개)가 그려집니다.
4. 말풍선 문구는 `messages[언어]` 배열, 클릭 동작은 `action`
   (`{type:'book', care:'dental'}` = 그 케어로 예약 열기, `{type:'scroll', target:'route'}` = 해당 섹션으로 이동)에서 바꿉니다.

동작: 본문 위를 돌아다니지 않고 **오른쪽 아래 구석 도크**에 작게 모여 앉아 있습니다(탭바·'다음' 버튼 막대 바로 위). 탭하면 표정·몸짓과 말풍선이 나오고, 도크의 `×` 로 숨기며 `✦` 로 다시 켭니다.
클릭하면 말풍선 + 해당 동작 실행. 오른쪽 위 `×` 로 숨기고, 숨긴 뒤에는 `✦` 버튼으로 다시 켤 수 있습니다
(숨김 상태는 기기에 저장). `prefers-reduced-motion` 에서는 움직임이 꺼집니다.

---

## 3. Google 스프레드시트 연동 (Code.gs)

1. 새 구글 스프레드시트 생성 (예: `SooCare_예약`)
2. `확장 프로그램 → Apps Script` → `Code.gs` 내용 전체 붙여넣기
3. `배포 → 새 배포 → 웹 앱` — 실행 계정: **나**, 액세스 권한: **모든 사용자**
4. 배포 후 나온 `https://script.google.com/macros/s/.../exec` URL 복사
5. 앱 → **호텔정보 → 관리자 모드 → 구글 스프레드시트 연동** 칸에 붙여넣고 `저장`
6. `연결 테스트` → "시트 연결 성공" 확인. 예약을 넣으면 `예약` 시트에 자동 기록됩니다.

### API
| 방식 | 요청 | 응답 |
| --- | --- | --- |
| GET | `?action=ping` | `{ok, mode:'sheet', count}` |
| GET | `?action=list` | `{ok, bookings:[...]}` |
| POST | `{action:'booking', booking:{...}}` | `{ok, no}` |
| POST | `{action:'status', no, status}` | `{ok, status}` |

브라우저 CORS preflight를 피하려고 `Content-Type: text/plain` + JSON 문자열로 POST합니다.

---

## 4. 파일 구조

```
soocare/
├─ index.html          # 셸(상단바·탭바·마스코트 컨테이너)
├─ app.js              # 4개 국어 · 홈/예약/예약확인/호텔정보/관리자 + 6단계 플로우
├─ assets/
│  ├─ style.css        # 브랜드 팔레트 · 랜딩 · 마스코트 스타일
│  └─ mascots.js       # ★ 마스코트 정의/동작 (이미지·문구·클릭 동작)
├─ icons/              # SooCare 아이콘 (svg · 192 · 512 · maskable · apple-touch)
├─ manifest.json       # PWA (start_url/scope: './' — 저장소 이름 대소문자와 무관)
├─ sw.js               # 서비스워커 (캐시 이름 soocare-v45)
├─ Code.gs             # 구글 시트 백엔드
├─ preview.html        # 390×844 미리보기 (자동 클릭 스크립트)
├─ favicon.ico         # 파비콘 (16·32·48·64)
├─ og-image.png        # 공유 미리보기 1200×630
├─ robots.txt          # 검색 허용 (admin.html 만 제외)
└─ sitemap.xml
```

> `manifest.json` 의 `id`/`start_url`/`scope` 는 **`./`(상대경로)**입니다. 그래서 `https://soocare.kr/`
> 루트에서도, 예전 `https://cnddmlek-hash.github.io/SooCare/` 서브패스에서도 같은 파일이 그 위치 기준으로
> 맞아떨어집니다. 절대경로(`/SooCare/`)로 고정하면 루트 도메인에서 404가 납니다.

---

## 5. 배포 (GitHub Pages)

```bash
cd soocare
git init -b main
git add -A && git commit -m "feat: SooCare landing + booking PWA"
git remote add origin https://github.com/cnddmlek-hash/SooCare.git
git push -u origin main
# Pages 켜기
gh api -X POST repos/cnddmlek-hash/SooCare/pages -f 'source[branch]=main' -f 'source[path]=/'
```

배포 주소: `https://soocare.kr/` — 루트에 `CNAME` 파일(`soocare.kr`)이 있어 GitHub Pages가 이 도메인으로 서빙합니다.
(`https://cnddmlek-hash.github.io/SooCare/` 는 커스텀 도메인으로 리다이렉트)

수정 후에는 `sw.js` 의 `CACHE = 'soocare-v45'` 숫자를 올려 주세요(예: `v46`). 그래야 기기에 저장된
옛 화면이 아니라 새 화면이 뜹니다.

---

## 6. 참고

- 이 사이트는 **예약 데모(프로토타입)**입니다. 실제 예약 확정·결제는 이루어지지 않습니다.
- 제휴 클리닉·픽업 요금은 확정 전이며, 화면에도 그렇게 안내됩니다.
- 검색 노출은 열어 두었습니다(`index.html` 의 `index,follow` + `robots.txt` Allow + `sitemap.xml`, canonical `https://soocare.kr/`).
  관리자 화면(`admin.html`)만 `noindex` 와 `robots.txt` Disallow 로 제외합니다.
