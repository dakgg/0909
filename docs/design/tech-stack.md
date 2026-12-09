# 인스타그램 공구 모아보기 기술 스택

## 채택 기술

| 영역 | 기술 | 적용 방식 |
| --- | --- | --- |
| 웹 | Astro 정적 빌드, TypeScript, CSS | 홈, 찜, 공구 상세를 정적 HTML로 생성한다. 검색, 필터, 찜, 일정 상태 계산은 브라우저의 TypeScript로 처리한다. |
| 개발·빌드 | Node.js 24 LTS, npm | 로컬과 CI에서 같은 Node.js 버전을 사용하고 `package-lock.json`과 `npm ci`로 의존성을 고정한다. |
| 공구 원본 | Google Sheets, SheetLoader | 운영자가 공구 전용 시트를 수정한다. `SheetLoader/`에 `word`와 같은 .NET 9 도구를 Git 서브모듈로 고정해 탭별 CSV를 가져온다. |
| 데이터 변환 | Node.js 스크립트, TypeScript, Zod | SheetLoader가 생성한 CSV에서 공개 필드만 선택해 검증하고 `deals.json`으로 변환한다. 정적 HTML 생성과 브라우저 검색에서 이 데이터를 공통으로 사용한다. |
| 찜 | `localStorage` | 고정 공구 ID 배열만 저장한다. 목록과 상세에서 로그인 없이 찜을 추가하고 해제한다. |
| 홈 화면 설치 | Web App Manifest, 앱 아이콘, HTTPS | 모바일 홈 화면에서 앱을 열 수 있게 한다. 매니페스트와 `apple-touch-icon`에 [앱 아이콘 설계](ui-flow.md#앱-아이콘)의 PNG를 사용한다. |
| 웹 배너 광고 | Google AdSense 수동 디스플레이 광고 제안 | Astro 홈과 찜에 페이지별 반응형 광고 단위를 한 곳씩 배치한다. |
| 재방문 분석 | Google Analytics 4 | 웹앱에는 Google 태그로 방문 데이터를 수집한다. 향후 네이티브 앱의 Firebase Analytics 데이터는 iOS 스트림으로 구분한다. |
| 빌드·배포 | GitHub Actions | 검증된 데이터 스냅샷으로 정적 웹을 빌드하고 배포한다. 시트 동기화는 운영자 환경에서 먼저 검증한다. 예약 동기화는 CI 인증 방식이 정해진 뒤 적용한다. |
| 호스팅 | Cloudflare Workers Static Assets, Wrangler | `dist/`를 `wrangler deploy`로 배포한다. Astro 어댑터나 요청을 처리하는 Worker 스크립트 없이 정적 파일을 제공한다. |

[Astro 정적 라우팅](https://docs.astro.build/en/guides/routing/) · [Node.js 24 LTS](https://nodejs.org/en/blog/migrations/v22-to-v24) · [Web Storage](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) · [PWA 설치](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) · [Cloudflare의 Astro 정적 배포 가이드](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)

## 동기화와 배포

1. 운영 시트는 `env/sheet.json`, 테스트 시트는 `env/test/sheet.json`에서 지정한다. `./scripts/sync-sheets.sh`는 운영 시트를, `./scripts/sync-sheets.sh test`는 테스트 시트를 읽는다. SheetLoader는 환경별 설정과 읽기 전용 OAuth 인증을 사용해 매번 새 출력 폴더에 탭별 CSV를 내보낸다.
2. TypeScript 변환기가 `deals.csv`에 상품과 셀러 정보를 ID로 연결하고 공개용 `deals.json`을 생성한다. 데이터에 확인된 공개 필드만 포함한다. 필수값 누락, 중복 ID, 존재하지 않는 상품·셀러 참조, 잘못된 날짜나 링크가 있으면 문제가 있는 행을 기록하고 배포를 중단한다. 배포 입력에는 검증된 공개 데이터만 전달한다.
3. Astro가 같은 데이터로 목록과 `/deals/<id>/` 상세 HTML을 생성한다. 브라우저는 같은 사이트의 정적 JSON으로 검색과 필터를 적용한다. 오늘 오픈·마감과 진행 상태는 한국 시간(`Asia/Seoul`) 기준으로 접속 시 계산한다.
4. CI가 검증과 빌드를 통과한 결과물만 Cloudflare에 배포한다. 운영 배포 작업은 동시에 실행되지 않도록 설정한다. 시트 조회·변환·빌드가 실패하면 직전 배포본이 계속 서비스된다.

### 로컬 시트 동기화

저장소를 새로 받았다면 `git submodule update --init`을 실행한다. SheetLoader 빌드에는 .NET 9 호환 SDK와 .NET 9 런타임이 필요하다. 운영 시트와 테스트 시트 각각의 ID를 대응하는 설정 파일에 `{"spreadsheetIds":["해당 시트 ID"]}` 형식으로 저장한다.

Google Sheets API를 사용하는 데스크톱 앱 OAuth 클라이언트 파일을 `env/credentials.json`에 둔다. 운영과 테스트가 같은 Google 계정을 사용하도록 아래 명령으로 테스트 설정에 인증 파일과 토큰 캐시를 연결한다. 첫 실행 시 브라우저에서 해당 시트를 읽을 수 있는 Google 계정으로 로그인한다.

```sh
mkdir -p env/test env/token.json
ln -s ../credentials.json env/test/credentials.json
ln -s ../token.json env/test/token.json
./scripts/sync-sheets.sh test
```

출력 위치는 실행 끝에 표시된다. `.sheetloader-output/` 아래에 실행별 `deals.csv`, `products.csv`, `sellers.csv`가 생긴다. 시트 ID와 인증 정보가 들어 있는 `env/`와 출력 폴더는 로컬에 둔다. GitHub Actions에서 시트까지 자동으로 읽으려면 비대화형 인증을 먼저 정한다.

### 구글 시트 탭과 필드

| 탭 | 행의 단위 | 필드 |
| --- | --- | --- |
| `deals` | 셀러가 여는 공구 한 건 | `id`, `product_id`, `seller_id`, `instagram_post_url`, `purchase_url`, `starts_at`, `ends_at`, `price_krw`, `sold_out`, `verified_at` |
| `products` | 상품 한 개 | `id`, `name`, `brand`, `category` |
| `sellers` | 셀러 한 명 또는 판매처 한 곳 | `id`, `name`, `instagram_handle`, `instagram_url` |

각 탭의 첫 행은 헤더이고 둘째 행은 SheetLoader 타입이다. 데이터는 3행부터 입력한다. 각 탭의 첫 열에 고정 ID를 둔다. `deals.product_id`는 `products.id`를, `deals.seller_id`는 `sellers.id`를 참조한다. 일정과 마지막 확인 시각은 한국 시간 기준 `yyyy-mm-dd hh:mm`으로 가져온다.

### 앱 버전과 공구 데이터 갱신

- 홈 화면에 추가한 웹앱은 현재 사이트를 열기 때문에 시트 변경분을 SheetLoader로 가져와 정적 웹에 배포하면 다음 접속이나 새로고침 때 새 공구 내용을 표시한다. [Apple의 웹앱 설치 안내](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)
- 향후 App Store에 앱을 배포한다면, 앱이 실행되거나 새로고침될 때 Cloudflare에 게시된 `deals.json`을 HTTPS로 읽고 기존 화면에 표시하도록 처음부터 설계한다. 공구 추가, 가격·마감일 변경, 품절 처리는 데이터 재배포로 반영한다. 앱 기능이나 실행 코드를 바꾸는 변경은 새 앱 버전으로 제출한다. [App Review 지침 2.5.2](https://developer.apple.com/app-store/review/guidelines/#software-requirements)
- 이미 배포된 앱도 새 데이터를 읽을 수 있도록 공개 JSON의 필드와 타입을 호환되게 유지한다. 찜이 이어지도록 공구의 고정 ID를 보존한다.

## 첫 버전 운영 기준

- 운영자는 인스타그램 셀러의 공개 공지를 확인해 시트에 직접 등록한다. 방문자는 로그인 없이 정적 페이지에서 공구를 찾고 셀러의 공지나 구매 페이지로 이동한다.
- 공구 ID는 등록 이후 유지한다. 시트에서 이름이나 행 순서가 바뀌어도 기존 찜을 같은 공구에 연결한다.
- 구글 시트는 운영 데이터 원본으로, 브라우저 저장소는 찜 목록 저장에 사용한다. 운영·테스트 시트는 SheetLoader로 CSV를 받을 수 있으며 Cloudflare 프로젝트 설정은 배포 단계에서 진행한다.

## 배너 광고 연동안

- Google AdSense의 웹용 스크립트와 수동 반응형 디스플레이 광고 단위를 사용한다. 홈 배너와 찜 배너의 광고 단위 ID를 구분한다. 찜의 목록·캘린더 전환과 날짜 선택은 같은 광고 영역의 표시 상태에만 반영한다. 자동 광고는 끄고 UI 목업의 배너 위치를 사용한다. [Google 디스플레이 광고 단위](https://support.google.com/adsense/answer/9274025) · [Google 광고 자동 새로고침 정책](https://support.google.com/adsense/answer/1346295?hl=ko)
- 운영 도메인을 AdSense에 등록해 심사를 받고, 발급된 광고 판매자 정보를 `public/ads.txt`로 배포해 사이트 루트에서 제공한다. 모바일 Safari와 아이폰 홈 화면에서 실행한 웹앱은 각각 광고 표시와 레이아웃을 확인한다. [AdSense 사이트 관리](https://support.google.com/adsense/answer/12131223)
- 광고 도입 시 처리방침에 광고 제공업체와 실제 데이터 처리 방식, 쿠키·IP 주소 등 사용 기술을 명시한다. 찜 ID 목록은 광고 요청에 포함하지 않는다. [Google 게시자 개인정보 공개 정책](https://support.google.com/publisherpolicies/answer/10437794)

## GA4 잔존율 측정

- 운영 웹앱을 GA4 웹 데이터 스트림에 등록하고 측정 ID를 Astro 공통 레이아웃의 Google 태그에 연결한다. 속성 시간대는 `Asia/Seoul`로 설정한다. 네이티브 iOS 앱 출시 시 Firebase Analytics를 연결하고 웹과 iOS는 각 데이터 스트림을 기준으로 본다. [GA4 웹 태그 설정](https://support.google.com/analytics/answer/14183469?hl=ko) · [Firebase Analytics 시작하기](https://firebase.google.com/docs/analytics/get-started?hl=ko)
- GA4의 코호트 탐색에서 진입 기준은 최초 방문, 재방문 기준은 웹의 `page_view`로 둔다. 일 단위·표준 계산·코호트 사용자 비율을 사용해 각 최초 방문 집단이 1일째(D1), 7일째(D7), 30일째(D30)에 다시 방문한 비율을 본다. 각 지표는 해당 날짜까지 관측이 끝난 집단으로 판단한다. [GA4 코호트 탐색](https://support.google.com/analytics/answer/9670133?hl=ko)
- 찜 추가와 캘린더 열기는 별도 이벤트 `favorite_add`와 `favorites_calendar_view`로 집계해 기능 사용을 확인한다. 이벤트에는 찜 목록, 이메일, 상품 ID를 넣지 않는다. GA4가 재방문을 구분하는 분석 쿠키나 식별자는 실제 처리에 맞춰 처리방침에 안내하고, 측정 활성화 전에 적용할 동의 설정을 검토한다. [GA4 쿠키와 사용자 식별](https://developers.google.com/tag-platform/security/concepts/cookies) · [Google 태그 개인정보 설정](https://developers.google.com/tag-platform/security/guides/privacy)
- 운영 측정을 시작하기 전에 테스트 환경의 DebugView에서 페이지 조회와 두 이벤트가 들어오는지 확인한다. 운영 코호트는 실제 방문이 쌓인 뒤 확인한다. [GA4 DebugView](https://support.google.com/analytics/answer/7201382?hl=ko)

### 프로토타입 연결

[찜 캘린더 프로토타입](favorites-calendar.html)은 [GA4 이벤트 코드](retention-analytics.js)를 사용한다. HTTP(S)로 열고 테스트용 GA4 측정 ID를 `gonggumoah-ga4-id` 메타 태그에 지정한 뒤, 사이트의 동의 UI가 선택을 전달할 때 수집이 시작된다. 이벤트 코드에서 광고 동의 상태는 수정하지 않는다.

```js
window.dispatchEvent(new CustomEvent('gonggumoah:analytics-consent', { detail: true }));
```

동의 철회 시 `detail: false`를 전달한다. 프로토타입의 측정 ID는 비워 둔다. 실제 도입 시 운영 측정 ID와 사용자 동의 UI를 연결한다. [Google 웹 동의 설정](https://developers.google.com/tag-platform/security/guides/consent)
