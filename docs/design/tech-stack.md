# 인스타그램 공구 모아보기 기술 스택

## 채택 기술

| 영역 | 기술 | 적용 방식 |
| --- | --- | --- |
| 웹 | Astro 정적 빌드, TypeScript, CSS | 홈, 찜, 공구 상세를 정적 HTML로 생성한다. 검색, 필터, 찜, 일정 상태 계산은 브라우저의 TypeScript로 처리한다. |
| 개발·빌드 | Node.js 24 LTS, npm | 로컬과 CI에서 같은 Node.js 버전을 사용하고 `package-lock.json`과 `npm ci`로 의존성을 고정한다. |
| 공구 원본 | Google Sheets, Google Sheets API v4 | 운영자가 시트를 수정한다. 배포 작업이 `spreadsheets.values.get`으로 지정한 범위의 값을 읽는다. |
| 데이터 변환 | Node.js 스크립트, TypeScript, Zod | 공개할 필드만 선택해 검증하고 JSON으로 만든다. 이 데이터를 정적 HTML 생성과 브라우저 검색에 공통으로 사용한다. |
| 찜 | `localStorage` | 고정 공구 ID 배열만 저장한다. 목록과 상세에서 로그인 없이 찜을 추가하고 해제한다. |
| 홈 화면 설치 | Web App Manifest, 앱 아이콘, HTTPS | 모바일 홈 화면에서 앱을 열 수 있게 한다. 매니페스트와 `apple-touch-icon`에 [앱 아이콘 설계](ui-flow.md#앱-아이콘)의 PNG를 사용한다. |
| 웹 배너 광고 | Google AdSense 수동 디스플레이 광고 제안 | Astro 홈에 반응형 광고 단위를 한 곳에 삽입한다. |
| 자동 동기화·배포 | GitHub Actions | 매시 17분에 동기화를 실행하는 것을 초기값으로 잡는다. 수동 실행과 기본 브랜치 변경 시 배포도 지원한다. |
| 호스팅 | Cloudflare Workers Static Assets, Wrangler | `dist/`를 `wrangler deploy`로 배포한다. Astro 어댑터나 요청을 처리하는 Worker 스크립트 없이 정적 파일을 제공한다. |

[Astro 정적 라우팅](https://docs.astro.build/en/guides/routing/) · [Node.js 24 LTS](https://nodejs.org/en/blog/migrations/v22-to-v24) · [Sheets API](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/get) · [Web Storage](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) · [PWA 설치](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) · [Cloudflare의 Astro 정적 배포 가이드](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)

## 동기화와 배포

1. GitHub Actions가 OIDC와 Google Cloud Workload Identity Federation으로 전용 서비스 계정의 단기 액세스 토큰을 발급받는다. 시트는 서비스 계정에 뷰어 권한으로 공유하고, 토큰은 `spreadsheets.readonly` 범위로 발급해 CI 작업에서만 사용한다. [Google Cloud 배포 파이프라인 인증](https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines) · [Google Sheets OAuth 범위](https://developers.google.com/workspace/sheets/api/scopes)
2. 동기화 스크립트가 공개 대상 행을 검증하고 `deals.json`을 생성한다. 고정 ID, 상품명, 브랜드, 카테고리, 셀러 계정, 인스타그램 원문 URL, 구매 URL, 시작·마감 일정, 가격, 품절 여부, 마지막 확인 시점 중 해당 행에 확인된 공개값만 포함한다. 필수값 누락, ID 중복, 잘못된 날짜나 링크가 있으면 문제가 있는 행을 기록하고 배포를 중단한다.
3. Astro가 같은 데이터로 목록과 `/deals/<id>/` 상세 HTML을 생성한다. 브라우저는 동일 출처의 정적 JSON을 사용해 검색과 필터를 적용한다. 오늘 오픈·마감과 진행 상태는 한국 시간(`Asia/Seoul`) 기준으로 접속 시 계산한다.
4. CI가 검증과 빌드를 통과한 결과물만 배포한다. 운영 배포 작업은 동시에 실행되지 않도록 설정한다. 시트 조회나 검증, 빌드가 실패하면 직전 배포가 계속 서비스된다. 예약 실행은 지연될 수 있으므로 긴급 수정은 수동 실행으로 반영한다. [GitHub Actions 예약 실행 안내](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows)

## 첫 버전 운영 기준

- 운영자는 인스타그램 셀러의 공개 공지를 확인해 시트에 직접 등록한다. 방문자는 로그인 없이 정적 페이지에서 공구를 찾고 셀러의 공지나 구매 페이지로 이동한다.
- 공구 ID는 등록 이후 유지한다. 시트에서 이름이나 행 순서가 바뀌어도 기존 찜을 같은 공구에 연결한다.
- 구글 시트는 운영 데이터 원본으로, 브라우저 저장소는 찜 목록 저장에 사용한다. 운영 사이트 배포에 필요한 스프레드시트, 서비스 계정 및 Cloudflare 프로젝트 연결은 구현 단계에서 설정한다.

## 배너 광고 연동안

- Google AdSense의 웹용 스크립트와 수동 반응형 디스플레이 광고 단위 하나를 Astro 홈에 삽입한다. 자동 광고는 끄고 UI 목업의 배너 위치를 사용한다. [Google 디스플레이 광고 단위](https://support.google.com/adsense/answer/9274025)
- 운영 도메인을 AdSense에 등록해 심사를 받고, 발급된 광고 판매자 정보를 `public/ads.txt`로 배포해 사이트 루트에서 제공한다. 모바일 Safari와 아이폰 홈 화면에서 실행한 웹앱은 각각 광고 표시와 레이아웃을 확인한다. [AdSense 사이트 관리](https://support.google.com/adsense/answer/12131223)
- 광고 도입 시 처리방침에 광고 제공업체와 실제 데이터 처리 방식, 쿠키·IP 주소 등 사용 기술을 명시한다. 찜 ID 목록은 광고 요청에 포함하지 않는다. [Google 게시자 개인정보 공개 정책](https://support.google.com/publisherpolicies/answer/10437794)
