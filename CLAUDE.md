# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 프로젝트

공구모아는 인스타그램 공동구매를 모아 보는 로그인 없는 앱이다. Expo의 React Native 화면을 iOS·Android에서 실행하고 React Native Web으로 웹을 제공한다. [화면 흐름](docs/design/ui-flow.md)과 [개발 스택](docs/design/tech-stack.md)을 기준으로 작업한다.

## 명령

```sh
git submodule update --init --recursive   # SheetLoader(.NET 9) 서브모듈
npm ci
npm run dev        # 데이터 패키징 후 Expo Metro 실행
npm run build      # 데이터 패키징 후 정적 빌드 → out/
python3 -m http.server 8001 --directory out   # 배포 전 검증은 out/에서
npm run ios:build
npm run android:build
./scripts/sync-sheets.sh   # 운영 Google Sheets → data/products.csv, data/sellers.csv (env/ 인증 필요)
```

- 테스트·린트 스크립트는 없다. 검증은 모바일 뷰포트(390×844, 320×568)의 실제 브라우저에서 한다. 샘플 데이터 프로토타입은 `docs/design/`을 정적 서버로 띄운 뒤 `favorites-calendar.html?view=home|search`, `&ad=off|test`, `&reward=demo`로 상태를 연다.
- CI(`.github/workflows/`)는 iPhone 시뮬레이터 빌드와 Android 빌드만 수행한다.

## 아키텍처

- 실제 화면은 `src/App.jsx`, `src/screens.jsx`, `src/Overlays.jsx`에서 관리한다. `docs/design/`의 클릭형 목업은 샘플 데이터를 보여준다.
- 모든 일정 판단은 한국 시간(`Asia/Seoul`) 분 단위이며 열린 화면에서도 매분 경계를 다시 계산한다. 날짜만 있는 일정은 00:00 오픈 ~ 23:59 마감으로 본다.
- 찜과 잔여 횟수를 웹의 `localStorage` 또는 네이티브 AsyncStorage에 보관한다. 공구는 기본 10회·보상 5회, 셀러는 기본 3회·보상 3회를 사용한다. `src/favorite-data.mjs`의 기존 공구 ID 매핑으로 예전 찜을 복원한다.

Google Sheets의 `products`·`sellers`를 `scripts/sync-sheets.sh`로 `data/*.csv`에 저장한다. `npm run data:prepare`는 `public/data/`에 기존 배포 형식의 패키지를 만들고 `src/generated/catalog.json`을 앱 번들에 넣을 입력으로 생성한다. `web/catalog-client.mjs`가 해시를 검증하고 복호화한 뒤 상품과 셀러를 연결한다. `GONGGUMOAH_CDN_VERSION_URL`이 있으면 CDN의 버전과 비교해 바뀐 파일만 받는다. 이전 3테이블(`deals`) 패키지와 기존 찜에서 쓰는 공구·셀러 ID를 지원한다.

네이티브 프로젝트는 Expo Prebuild에서 생성한다. AdMob 데모는 `GONGGUMOAH_ADMOB_TEST=1`로 활성화한 네이티브 빌드에서 확인한다.

## 주의

- `env/`(시트 ID, OAuth, 웹 데이터 키/IV)는 Git에 없다. 없으면 `npm run dev/build`가 첫 실행 시 `env/web-data-encryption.json`을 만든다. CI 등에서는 `SHEET_CSV_AES_KEY`/`SHEET_CSV_AES_IV`로 전달한다.
- 화면·흐름·문구를 바꾸면 `docs/design/ui-flow.md`와 목업 이미지(`docs/design/*.png`)를 같은 작업에서 갱신하고, `docs/work-log/YYYY-MM-DD.md`(한국 날짜)에 기록한다(`AGENTS.md` 규칙).
