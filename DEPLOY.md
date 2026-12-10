# 배포 안내 (GitHub Pages)

> 이 폴더(`soocare/`)는 그대로 커밋·푸시할 수 있는 상태입니다.
> 저장소 `cnddmlek-hash/SooCare` 가 생성되어 있으면 바로 올리고 Pages를 켤 수 있습니다.

## 1. 저장소

- 이름: **`SooCare`** (대소문자 그대로)
- Public / README·gitignore·license 추가하지 않음

## 2. 푸시

```bash
cd soocare
git init -b main
git add -A && git commit -m "feat: SooCare landing + booking PWA"
git remote add origin https://github.com/cnddmlek-hash/SooCare.git
git push -u origin main
```

## 3. GitHub Pages 켜기

```bash
gh api -X POST repos/cnddmlek-hash/SooCare/pages \
  -f 'source[branch]=main' -f 'source[path]=/'
```

(웹 UI: Settings → Pages → Deploy from a branch → `main` / `(root)`)

## 4. 확인

- **https://soocare.kr/** (커스텀 도메인 — 루트 `CNAME` 파일이 `soocare.kr`)
- https://cnddmlek-hash.github.io/SooCare/ → 커스텀 도메인으로 301
- 언어별: `?lang=ko` · `?lang=ja` · `?lang=zh` · `?lang=en`
- 바로가기: `#book` · `#my` · `#info` · `#care` · `#route` · `#rooms`
- 시트 연동: `?api=<Apps Script /exec URL>` 로도 바로 설정 가능

## 5. Google 스프레드시트 연동 (+ 관리자 모드)

자세한 단계·화면 설명은 **`apps-script-instructions.md`** 를 그대로 따라 하세요.

1. 새 스프레드시트(`SooCare_예약`) → 확장 프로그램 → Apps Script
2. `Code.gs` 전체 붙여넣기 → 저장
3. 프로젝트 설정 → 스크립트 속성 `ADMIN_PIN` = 6자리 숫자
4. 배포 → 새 배포 → 웹 앱 / 실행: 나 / **액세스: 모든 사용자** → `/exec` URL 복사
5. `config.js` 의 `api` 에 그 URL을 넣고 커밋 → 사이트 전체에 적용
6. 관리자: `/admin.html` → PIN 로그인

## 참고

- `.nojekyll` 포함 (Jekyll 처리 없이 정적 파일 그대로 서빙)
- `robots.txt` + `index.html` `canonical`/`sitemap.xml` 로 검색 노출 허용 (관리자 화면만 `noindex`)
- 서비스 워커 캐시 버전: `sw.js` 의 `soocare-v29` (수정 배포 시 `v30`, `v31` … 으로 올리기)
- `admin.html`·`admin.js`·`admin.css` 는 서비스워커 캐시에서 제외(항상 최신)
- `manifest.json` 의 `start_url`/`scope` 는 상대경로 `./` — 저장소 이름의 대소문자가 바뀌어도 그대로 동작합니다.
