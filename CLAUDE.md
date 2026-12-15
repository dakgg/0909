# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 프로젝트

공구모아: 인스타그램 공동구매(공구)를 모아 보는 로그인 없는 모바일 앱. Next.js 정적 내보내기(`output: 'export'`) 하나를 웹·iOS·Android(Capacitor)가 공유한다. 기획·기술 문서는 한국어로 `docs/design/`에 있으며, 동작의 기준은 `docs/design/ui-flow.md`(화면 흐름)와 `docs/design/tech-stack.md`(빌드·데이터·광고)다.

## 명령

```sh
git submodule update --init --recursive   # SheetLoader(.NET 9) 서브모듈
npm ci
npm run dev        # 데이터 패키징 후 next dev (http://localhost:3000)
npm run build      # 데이터 패키징 후 정적 빌드 → out/
python3 -m http.server 8001 --directory out   # 배포 전 검증은 out/에서
npm run ios:build / npm run android:build     # Capacitor 동기화 + 시뮬레이터/디버그 APK 빌드
./scripts/sync-sheets.sh   # 운영 Google Sheets → data/products.csv, data/sellers.csv (env/ 인증 필요)
```

- 테스트·린트 스크립트는 없다. 검증은 모바일 뷰포트(390×844, 320×568)의 실제 브라우저에서 한다. 샘플 데이터 프로토타입은 `docs/design/`을 정적 서버로 띄운 뒤 `favorites-calendar.html?view=home|search`, `&ad=off|test`, `&reward=demo`로 상태를 연다.
- CI(`.github/workflows/`)는 iPhone 시뮬레이터 빌드와 Android 빌드만 수행한다.

## 아키텍처

**화면 코드는 `docs/design/`에 있다.** `app/page.jsx`가 빌드 시 `docs/design/favorites-calendar.html`의 `<body>` 마크업을 잘라 그대로 렌더링하고, `app/layout.jsx`가 `favorites-calendar.css`를 불러오며, `app/catalog.jsx`가 클라이언트에서 `favorites-calendar.mjs`의 `mountFavoritesCalendar({ live: true, home: true })`를 실행한다. 즉 같은 HTML/CSS/JS 파일이 클릭형 목업(샘플 데이터)이자 실제 앱 화면이다. UI 변경은 React 컴포넌트가 아니라 이 파일들의 DOM 조작 코드를 고친다.

- `favorites-calendar.mjs`: 홈·검색·찜(목록/캘린더/셀러) 탭, 상세 모달, 메뉴·서비스 정보, 찜 횟수 제한과 보상 광고 흐름. `live`가 아니면 오늘 날짜 기준으로 이동하는 샘플 공구를 쓴다. 반환 함수 `(deals, sellers) => …`로 실데이터를 주입받는다.
- `favorite-sellers.mjs`: 셀러 찜(저장, 횟수, 셀러별 공구 보기).
- 모든 일정 판단은 한국 시간(`Asia/Seoul`) 분 단위이며 열린 화면에서도 매분 경계를 다시 계산한다. 날짜만 있는 일정은 00:00 오픈 ~ 23:59 마감으로 본다.
- 찜은 `localStorage`에만 저장한다(`gonggumoah-favorites`, `gonggumoah-favorite-sellers`). 공구 기본 10회/보상 5회, 셀러 기본 3회/보상 3회. `legacyDealIds`는 예전 문자열 ID 찜을 정수 ID로 이관하므로 지우지 않는다.

**데이터 파이프라인:** Google Sheets(`products`, `sellers` 탭) → `scripts/sync-sheets.sh`(SheetLoader) → `data/*.csv`(Git 관리) → `scripts/package-web-data.mjs`가 AES 암호화한 `.dat`와 해시를 `public/data/<hash>/`, `public/data/version.txt`에 생성 → `app/page.jsx`가 빌드 시 페이지에 포함 → `web/catalog-client.mjs`가 브라우저에서 복호화·해시 검증·CSV 파싱 후 상품과 셀러를 연결한다. `GONGGUMOAH_CDN_VERSION_URL`이 있으면 CDN의 `version.txt`와 비교해 바뀐 파일만 받아 갱신한다. 로더는 이전 3테이블(`deals`) 패키지도 읽어야 한다. 공구·셀러 ID는 정수이고 재사용하지 않는다(찜이 ID에 묶여 있음).

**네이티브:** `capacitor.config.js`의 `webDir`은 `out`. AdMob 플러그인은 `GONGGUMOAH_ADMOB_TEST=1`일 때만 포함된다. 광고 코드는 `web/admob-*.mjs`, 스토어 빌드는 `GONGGUMOAH_STORE_BUILD`/`GONGGUMOAH_IOS_BUILD`로 `body.store-build`(배너 자리 제거)를 켠다.

## 주의

- `env/`(시트 ID, OAuth, 웹 데이터 키/IV)는 Git에 없다. 없으면 `npm run dev/build`가 첫 실행 시 `env/web-data-encryption.json`을 만든다. CI 등에서는 `SHEET_CSV_AES_KEY`/`SHEET_CSV_AES_IV`로 전달한다.
- `next dev`/`next build`는 `AGENTS.md` 끝에 Next.js 에이전트 안내 블록을 자동으로 추가한다. 의도하지 않은 diff로 보이면 사용자에게 커밋 여부를 확인한다. 이 Next.js(16.x)는 학습 데이터와 API가 다를 수 있으니 Next.js API를 쓸 때는 `node_modules/next/dist/docs/`를 확인한다.
- 화면·흐름·문구를 바꾸면 `docs/design/ui-flow.md`와 목업 이미지(`docs/design/*.png`)를 같은 작업에서 갱신하고, `docs/work-log/YYYY-MM-DD.md`(한국 날짜)에 기록한다(`AGENTS.md` 규칙).
