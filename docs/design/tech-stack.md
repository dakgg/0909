# 공구모아 개발 스택

공구모아는 Expo SDK 58, React Native 0.88, React 19.3을 사용한다. iOS·Android에서는 네이티브 화면을 렌더링하고 웹에서는 React Native Web으로 같은 화면을 제공한다. 화면 코드는 `src/`에서 관리한다. [Expo SDK 호환 표](https://docs.expo.dev/versions/v58.0.0/) · [전환 범위와 검증 기준](expo-migration.md)

| 영역 | 기술 | 역할 |
| --- | --- | --- |
| 앱 화면과 빌드 | React Native, Expo, Metro, React Native Web | 홈·검색·찜, 상세·서비스 메뉴를 세 플랫폼에서 실행한다. |
| 개발 도구 | Node.js 24 LTS, npm, .NET 9 런타임과 호환 SDK | Expo CLI와 SheetLoader·SheetEncryptor를 실행한다. |
| 카탈로그 원본 | Google Sheets, SheetLoader, Git | 운영 `products`, `sellers` 탭을 CSV로 동기화한다. |
| 카탈로그 파일 | SheetEncryptor, AES, SHA-256 | CSV를 `.dat`로 패키징하고 파일별 해시와 시각을 `version.txt`에 기록한다. |
| 앱 데이터 | `@noble/ciphers`, `@noble/hashes`, `csv-parse`, `fflate` | 공구 데이터의 해시·열·참조를 검증한 뒤 목록과 셀러를 연결한다. |
| 기기 저장 | 웹 `localStorage`, iOS·Android AsyncStorage | 공구·셀러 찜과 잔여 추가 횟수, 캘린더 접기 상태, 검증된 CDN 패키지를 저장한다. |

## 로컬 개발

```sh
git submodule update --init --recursive
nvm use
npm ci
npm run dev
```

`npm run dev`는 저장소 CSV로 앱에 포함할 카탈로그를 만든 뒤 Metro를 실행한다. 실행 화면에서 웹은 `w`, iOS 시뮬레이터는 `i`, Android 에뮬레이터는 `a`를 사용한다. Expo Go를 지원하는 기기에서는 Metro에 표시되는 QR을 열 수 있다. AdMob이나 Crashlytics를 확인하려면 해당 모듈을 포함한 네이티브 빌드를 사용한다. [Expo 로컬 앱 개발](https://docs.expo.dev/get-started/start-developing/)

## 로컬 웹 빌드

```sh
npm run build
python3 -m http.server 8001 --directory out
```

웹 배포에는 `out/`을 사용한다. 맥에서는 `http://localhost:8001/`로 확인하고, 같은 Wi-Fi에 연결된 휴대폰에서는 맥의 Wi-Fi 주소와 포트 `8001`을 연다. 웹의 기존 찜은 저장 당시와 프로토콜·호스트·포트가 같은 주소에서 이어진다. 카탈로그 패키지의 공개 경로는 `/data/version.txt`와 `/data/<해시>/<파일>.dat`다. [Expo 정적 웹 내보내기](https://docs.expo.dev/guides/publishing-websites/)

## 플랫폼별 앱 빌드

앱 ID는 두 플랫폼 모두 `com.igjg.gonggumoah`다. Expo Prebuild가 앱 설정과 플러그인에서 `ios/` 및 `android/`를 생성한다. 생성된 프로젝트를 갱신하면 해당 디렉터리를 다시 만든다. 네이티브 설정은 Expo 설정 파일에 반영한다. [Expo Prebuild](https://docs.expo.dev/workflow/continuous-native-generation/)

### iPhone 빌드

macOS에서 Xcode와 iOS 시뮬레이터 런타임, CocoaPods, Node.js 24, .NET 9 런타임과 호환 SDK를 준비한다. 최소 지원 버전은 iOS 16.4다.

```sh
npm run ios:build
```

이 명령과 CI의 `iPhone simulator build`는 Metro 없이 실행할 수 있는 서명 없는 시뮬레이터 앱을 `.build/ios-expo/Gonggumoah.app`에 만든다. 개발 중 기기에 설치하려면 `npm run ios`를 사용한다. TestFlight와 App Store에 올릴 때는 Apple Developer 팀으로 서명하고 기기용 아카이브를 만든다. [Expo iOS 시뮬레이터](https://docs.expo.dev/workflow/ios-simulator/) · [App Store 등록 자료](release/app-store/listing-ko.md)

### Android 빌드

JDK 21, Android SDK Platform 37, Build Tools 37.0.0, NDK 27.1.12297006을 설치하고 `JAVA_HOME`과 `ANDROID_HOME`을 설정한다. 최소 지원 버전은 Android 8.0(API 26)이며 타깃은 API 37이다.

```sh
npm run android:build
```

이 명령과 CI의 `Android build`는 Metro 없이 실행할 수 있는 테스트 키로 서명한 `android/app/build/outputs/apk/release/app-release.apk`를 만든다. 이후 `npm run android:bundle`로 서명 전 Release AAB를 만든다. 개발 중 기기에 설치하려면 `npm run android`를 사용한다. Google Play에는 업로드 키로 서명한 AAB를 제출한다. [Expo Android 에뮬레이터](https://docs.expo.dev/workflow/android-studio-emulator/) · [Google Play 등록 자료](release/google-play/listing-ko.md)

## CDN 데이터 갱신

Cloudflare R2는 `version.txt`와 정적 공구 데이터 `.dat`를 제공한다. Expo 앱은 세 플랫폼에서 번들에 포함된 데이터를 먼저 표시하고, 실행 시 운영 R2 주소에서 새 데이터를 확인한다. 일정 상태는 한국 시간 기준이며 화면을 열어 두는 동안 오픈·마감 경계를 다시 계산한다. 운영 버킷은 서비스에서 관리하는 도메인을 연결한다. [Cloudflare 공개 버킷](https://developers.cloudflare.com/r2/buckets/public-buckets/)

1. 빌드 환경의 `GONGGUMOAH_CDN_VERSION_URL`에 공개 `version.txt` 주소를 지정한다. 로컬 검증 단계에서는 이 값을 비워 둔다.
2. CDN에 `<패키지 해시>/` 폴더와 파일을 먼저 올리고, 최신 `version.txt`를 마지막에 게시한다. 웹과 CDN 출처가 다르면 CDN에서 웹 출처의 읽기 요청을 허용한다.
3. 앱은 `version.txt`를 읽고 번들 및 기기 캐시의 파일별 해시를 비교한다. 해시가 달라진 `.dat`만 내려받아 SHA-256을 확인한다.
4. 모든 테이블의 복호화와 참조 검증이 끝나면 홈·찜·상세를 함께 갱신한다. 갱신에 실패하면 이전 데이터를 계속 표시한다.

R2 연결 후 햄버거 메뉴의 `데이터 정보` 구성을 다시 정한다. 현재는 `버전`과 `기준 시각`만 표시하며, CDN 확인 결과(최신·갱신·실패) 표시 여부는 실제 R2 동작을 본 뒤 결정한다.

## Supabase 도입 기준

계정별 찜 동기화가 필요해지면 Supabase Auth와 PostgreSQL을 도입한다. 찜 레코드는 사용자 ID와 기존 공구 ID를 연결하고, 행 수준 보안(RLS)에서 로그인한 사용자의 찜만 읽고 수정할 수 있게 한다. 기존 브라우저 찜의 계정 이전 방식은 도입 시 정한다.

로그인에 필요한 클라이언트 세션 저장 방식과 서버 기능을 계정 도입 시 검토한다. 공개 공구는 같은 ID와 스키마를 사용한다. [Supabase 행 수준 보안](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 시트 동기화와 패키징

### 로컬 시트 동기화

저장소를 새로 받았다면 `git submodule update --init`을 실행한다. SheetLoader 빌드에는 .NET 9 호환 SDK와 .NET 9 런타임이 필요하다. `env/sheet.json`에 운영 스프레드시트의 ID를 `{"spreadsheetIds":["운영 스프레드시트 ID"]}` 형식으로 저장한다.

Google Sheets API를 사용하는 데스크톱 앱 OAuth 클라이언트 파일을 `env/credentials.json`에 둔다. 첫 실행 시 브라우저에서 운영 스프레드시트를 읽을 수 있는 Google 계정으로 로그인한다.

```sh
./scripts/sync-sheets.sh
```

동기화는 상품 정보와 공구 일정·링크가 들어 있는 통합 `products` 탭과 `sellers` 탭을 가져온다. 원본 탭의 헤더와 고정 ID, 각 공구에 연결된 셀러를 검증한다. 검증을 통과하면 `data/` 바로 아래의 기존 `.csv` 파일을 백업하고 삭제한 뒤 `data/products.csv`와 `data/sellers.csv`를 설치한다. 필수 탭이 비었거나 검증이 실패하면 기존 CSV를 사용한다. 교체 도중 오류가 발생하면 백업을 복원한다. 시트 ID와 인증 정보가 들어 있는 `env/`는 로컬에 보관한다. GitHub Actions에서 시트까지 자동으로 읽으려면 비대화형 인증이 필요하다.

### 웹 데이터 패키징

```sh
./scripts/package-web-data.mjs
```

이 명령은 두 CSV를 AES로 암호화해 `products.dat`와 `sellers.dat`를 `public/data/<패키지 해시>/`에 저장한다. 웹에서는 `/data/version.txt`를 요청하고, `/data/<hash>/<sheets 항목의 path>`로 바뀐 파일을 가져온다. 각 파일의 해시도 `sheets`에 들어 있다. 패키징이 성공한 뒤 루트 버전 파일을 갱신하고, 데이터가 같으면 이전 패키지를 그대로 사용한다. 클라우드에 게시할 때는 별도 `SheetUploader`에 패키지 폴더와 저장소 목적지를 지정한다.

첫 로컬 실행에서 공개 데이터용 키와 IV를 `env/web-data-encryption.json`에 만든다. 웹·모바일 번들과 CDN 패키지는 같은 키와 IV를 사용한다. 자동화 환경에서는 `SHEET_CSV_AES_KEY`와 `SHEET_CSV_AES_IV`에 각각 32자리 16진수로 전달할 수 있다. `npm run data:prepare`는 세 플랫폼이 카탈로그를 읽도록 공개 데이터 패키지와 키를 `src/generated/catalog.json`에 구성한다.

### 구글 시트 탭과 필드

| 탭 | 행의 단위 | 필드 |
| --- | --- | --- |
| `products` | 셀러가 여는 상품별 공구 한 건 | `id`, `name`, `brand`, `category`, `seller_id`, `instagram_post_url`, `purchase_url`, `starts_at`, `ends_at`, `order` |
| `sellers` | 셀러 한 명 또는 판매처 한 곳 | `id`, `name`, `instagram_handle`, `instagram_url`, `official` |

각 탭의 첫 행은 헤더이고 둘째 행은 SheetLoader 타입이다. 데이터는 3행부터 입력한다. `id`와 `seller_id`에는 양의 정수를 입력한다. `id`, `seller_id`, `order`의 타입은 `int`, `official`은 `bool`, 그 외에는 `string`이다. 새 행에는 해당 탭에서 마지막으로 발급한 ID에 1을 더해 입력하고, 정렬이나 삭제 후에도 기존 ID를 바꾸거나 재사용하지 않는다. 같은 상품을 다시 공구하면 새 ID로 등록한다. 셀러 한 곳이 여러 공구를 열 때는 각 행에 같은 `seller_id`를 입력한다. 오픈·마감 일정은 한국 시간 기준 `yyyy-mm-dd` 또는 `yyyy-mm-dd hh:mm`으로 기록한다.

`order`에는 필요할 때만 1부터 2,147,483,647 사이의 정수를 입력한다. 작은 값부터 표시한 다음 빈칸을 표시한다. 같은 값이나 빈칸끼리의 정렬은 [화면별 기준](ui-flow.md#홈-묶음카테고리와-셀러-검색)을 따른다. 시트 동기화와 웹 패키징에서 `order` 열과 입력값을 확인한다.

셀러가 브랜드에서 직접 운영하는 판매처로 확인되면 `official`에 `TRUE`를 입력한다. 직접 운영 판매처가 아님을 확인하면 `FALSE`를 입력한다. 확인 전에는 비워 둔다. 시트 동기화와 웹 패키징에서 열과 입력값을 검증하며, `TRUE`와 `FALSE`는 대소문자를 구분하지 않는다.

앱은 `products.id`를 공구 ID로 사용한다. 통합 전 공구 ID를 사용하므로 기존 찜이 같은 공구에 연결된다.

### 앱 버전과 공구 데이터 갱신

- 홈 화면에 추가한 웹앱은 현재 사이트를 열기 때문에 시트 변경분을 SheetLoader로 가져와 정적 웹에 배포하면 다음 접속이나 새로고침 때 새 공구 내용을 표시한다. [Apple의 웹앱 설치 안내](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)
- iOS와 Android 앱은 실행 시 CDN의 `/data/version.txt`를 HTTPS로 확인하도록 설계한다. 공구 추가와 마감일 변경은 데이터 재배포로 반영한다. 앱 기능이나 실행 코드를 바꾸는 변경은 각 스토어에 새 앱 버전으로 제출한다. [App Review 지침 2.5.2](https://developer.apple.com/app-store/review/guidelines/#software-requirements)
- 최신 앱은 두 테이블과 공구 일정이 별도인 이전 세 테이블 형식을 읽는다. 이전 패키지에 `order` 또는 `official` 열이 없으면 해당 값을 빈칸으로 처리한다. 앱은 오픈·마감 일정으로 공구 상태를 판단하며 이전 패키지의 `price_krw`, `verified_at`, `sold_out`은 표시하지 않는다.
- 이전 앱이 읽을 수 없는 형식의 CDN 패키지를 받으면 마지막으로 검증한 데이터나 앱에 포함된 데이터를 사용한다. `order` 또는 `official`이 들어간 패키지를 받으려면 해당 열을 읽을 수 있는 앱 버전이 필요하다. 찜이 이어지도록 공구의 고정 ID를 보존한다.

## 첫 버전 운영 기준

- 운영자는 인스타그램 셀러의 공개 공지를 확인해 시트에 직접 등록한다. 방문자는 로그인 없이 정적 페이지에서 공구를 찾고 셀러의 공지나 구매 페이지로 이동한다.
- 공구 ID는 등록 이후 유지한다. 시트에서 이름이나 행 순서가 바뀌어도 기존 찜을 같은 공구에 연결한다.
- 공구모아 운영 스프레드시트는 공구 데이터 원본으로, 브라우저와 네이티브 앱의 저장소에 찜 목록을 저장한다. Cloudflare 프로젝트 설정은 배포 단계에서 진행한다.

## 배너 광고

- Google AdSense의 웹용 스크립트와 수동 반응형 디스플레이 광고 단위를 사용한다. 홈 배너와 찜 배너의 광고 단위 ID를 구분한다. 찜의 목록·캘린더 전환과 날짜 선택은 같은 광고 영역의 표시 상태에만 반영한다. 자동 광고는 끄고 UI 목업의 배너 위치를 사용한다. [Google 디스플레이 광고 단위](https://support.google.com/adsense/answer/9274025) · [Google 광고 자동 새로고침 정책](https://support.google.com/adsense/answer/1346295?hl=ko)
- 운영 도메인을 AdSense에 등록해 심사를 받고, 발급된 광고 판매자 정보를 `public/ads.txt`로 배포해 사이트 루트에서 제공한다. 모바일 Safari와 아이폰 홈 화면에서 실행한 웹앱은 각각 광고 표시와 레이아웃을 확인한다. [AdSense 사이트 관리](https://support.google.com/adsense/answer/12131223)
- iOS와 Android는 Google 공식 데모 광고 단위로 하단 적응형 배너를 확인할 수 있다. 앱은 공구 ID, 검색어, 찜 목록을 광고 요청에 전달하지 않는다. [iOS 테스트 광고](https://developers.google.com/admob/ios/test-ads) · [Android 테스트 광고](https://developers.google.com/admob/android/next-gen/test-ads)
- iOS와 Android의 운영 앱 ID 및 하단 배너 광고 단위 ID는 [AdMob 식별자 설정](../../web/admob-ids.mjs)에 플랫폼별로 기록한다. Google UMP의 동의 요청과 광고 개인정보 옵션, 처리방침, 스토어 개인정보 답변을 운영 설정과 대조한다. 스토어에 연결한 앱은 개발자 웹사이트의 `app-ads.txt` 검증과 AdMob 준비 상태 심사를 거친다. [Google 게시자 개인정보 공개 정책](https://support.google.com/publisherpolicies/answer/10437794) · [앱 광고 검증](https://support.google.com/admob/answer/14538460)

기본 iOS·Android 빌드는 배너 없이 실행한다. Google 데모 배너와 보상 광고를 확인할 때는 아래 환경 변수로 AdMob 네이티브 SDK를 연결한다. GitHub Actions의 `admob_test` 수동 실행 옵션도 같은 설정을 사용한다. Android 광고 워크플로는 테스트 키로 서명한 APK를 생성한다.

```sh
GONGGUMOAH_ADMOB_TEST=1 npm run ios:build
GONGGUMOAH_ADMOB_TEST=1 npm run android:build
```

테스트 빌드의 배너는 식별자 설정의 데모 값을 사용한다. 운영 광고를 활성화할 때는 Expo의 Google Mobile Ads 설정 플러그인에 플랫폼별 운영 앱 ID를 설정한다. 같은 플랫폼의 운영 배너 광고 단위를 연결하고 UMP 및 출시 체크리스트를 확인한다. [출시 체크리스트](release/launch-checklist.md#ga4광고-활성화-전-확인)

## 찜 추가 보상 광고

- 찜 추가는 기본 10회이며 찜을 해제해도 사용한 횟수는 유지된다. 남은 횟수가 0회일 때 미찜 공구의 하트를 누른 뒤 `광고 보기`를 선택하면 보상 광고를 연다. SDK가 보상을 확인하면 5회를 충전하고 선택한 공구를 찜할 때 1회를 사용한다. [Google 보상형 광고 정책](https://support.google.com/admob/answer/7313578) · [React Native 보상 광고 연동](https://docs.page/invertase/react-native-google-mobile-ads/ad-formats/rewarded-ads)
- 셀러 찜은 공개 데이터의 `seller_id`로 연결한다. 공구 찜과 별도로 기본 3회를 저장하고, 셀러 찜에서 광고를 완료하면 셀러 찜 추가 3회를 충전한다. 셀러가 갱신된 카탈로그에서 빠져도 찜 목록에서 해당 셀러를 해제할 수 있다.
- Android와 iOS의 데모 보상 광고 단위를 사용하며 운영 보상 광고에는 플랫폼별 보상형 광고 단위 ID가 필요하다. 웹과 SDK를 포함하지 않는 빌드에서는 추가 횟수 소진을 안내한다. [Android 테스트 광고](https://developers.google.com/admob/android/test-ads) · [iOS 보상 광고](https://developers.google.com/admob/ios/rewarded)

## Firebase Crashlytics

iOS와 Android의 네이티브 앱 비정상 종료를 Firebase Crashlytics로 수집한다. Android 11 이상에서는 SDK가 지원하는 ANR도 수집한다.

Firebase 콘솔에서 Bundle ID와 Android 패키지 이름이 각각 `com.igjg.gonggumoah`인 앱을 등록한다. 내려받은 파일은 Git에 추가하지 않고 각 빌드 환경에 둔다. 설정 파일이 없는 기본 빌드는 진단을 전송하지 않는다. [iOS 설정](https://firebase.google.com/docs/crashlytics/ios/get-started) · [Android 설정](https://firebase.google.com/docs/crashlytics/android/get-started)

| 대상 | 설정 파일 | 배포 빌드 확인 |
| --- | --- | --- |
| iOS | `env/GoogleService-Info.plist` 또는 `GONGGUMOAH_FIREBASE_IOS_FILE`로 지정한 경로 | Xcode Release 아카이브의 dSYM을 같은 Firebase 앱에 업로드한다. |
| Android | `env/google-services.json` 또는 `GONGGUMOAH_FIREBASE_ANDROID_FILE`로 지정한 경로 | Release 빌드 후 Crashlytics Gradle 플러그인의 R8 매핑 업로드 결과를 확인한다. |

iOS dSYM은 Firebase 콘솔의 Crashlytics dSYM 탭에서 올리거나, CocoaPods가 설치한 도구로 업로드한다. 설정 파일과 배포 아카이브의 경로를 지정한다. [iOS dSYM 업로드](https://firebase.google.com/docs/crashlytics/ios/get-deobfuscated-reports) · [Android R8 매핑](https://firebase.google.com/docs/crashlytics/android/get-deobfuscated-reports)

```sh
ios/Pods/FirebaseCrashlytics/upload-symbols \
  -gsp env/GoogleService-Info.plist -p ios "$APP_ARCHIVE/dSYMs"
```

운영과 분리된 Firebase 테스트 앱에서 디버거를 분리한 상태로 임시 테스트 충돌을 일으킨다. 앱을 다시 실행한 뒤 해당 버전의 보고서와 읽을 수 있는 스택이 콘솔에 표시되는지 확인한다. [iOS 테스트 충돌](https://firebase.google.com/docs/crashlytics/ios/test-implementation) · [Android 테스트 충돌](https://firebase.google.com/docs/crashlytics/android/test-implementation)

## GA4 잔존율 측정

- 운영 웹앱을 GA4 웹 데이터 스트림에 등록하고 측정 ID를 웹 배포 설정에 연결한다. 속성 시간대는 `Asia/Seoul`로 설정한다. 스토어 앱 출시 시 Firebase Analytics를 연결하고 웹, iOS, Android의 각 데이터 스트림을 기준으로 본다. [GA4 웹 태그 설정](https://support.google.com/analytics/answer/14183469?hl=ko) · [Firebase Analytics 시작하기](https://firebase.google.com/docs/analytics/get-started?hl=ko)
- GA4의 코호트 탐색에서 진입 기준은 최초 방문, 재방문 기준은 웹의 `page_view`로 둔다. 일 단위·표준 계산·코호트 사용자 비율을 사용해 각 최초 방문 집단이 1일째(D1), 7일째(D7), 30일째(D30)에 다시 방문한 비율을 본다. 각 지표는 해당 날짜까지 관측이 끝난 집단으로 판단한다. [GA4 코호트 탐색](https://support.google.com/analytics/answer/9670133?hl=ko)
- 찜 추가와 캘린더 열기는 별도 이벤트 `favorite_add`와 `favorites_calendar_view`로 집계해 기능 사용을 확인한다. 이벤트에는 찜 목록, 이메일, 상품 ID를 넣지 않는다. GA4가 재방문을 구분하는 분석 쿠키나 식별자는 실제 처리에 맞춰 처리방침에 안내하고, 측정 활성화 전에 적용할 동의 설정을 검토한다. [GA4 쿠키와 사용자 식별](https://developers.google.com/tag-platform/security/concepts/cookies) · [Google 태그 개인정보 설정](https://developers.google.com/tag-platform/security/guides/privacy)
- 운영 측정을 시작하기 전에 테스트 환경의 DebugView에서 페이지 조회와 두 이벤트가 들어오는지 확인한다. 운영 코호트는 실제 방문이 쌓인 뒤 확인한다. [GA4 DebugView](https://support.google.com/analytics/answer/7201382?hl=ko)

### 프로토타입 연결

[찜 캘린더 프로토타입](favorites-calendar.html)은 [GA4 이벤트 코드](retention-analytics.js)를 사용한다. HTTP(S)로 열고 테스트용 GA4 측정 ID를 `gonggumoah-ga4-id` 메타 태그에 지정한 뒤, 사이트의 동의 UI가 선택을 전달할 때 수집이 시작된다. 이벤트 코드에서 광고 동의 상태는 수정하지 않는다.

```js
window.dispatchEvent(new CustomEvent('gonggumoah:analytics-consent', { detail: true }));
```

동의 철회 시 `detail: false`를 전달한다. 프로토타입의 측정 ID는 비워 둔다. 실제 도입 시 운영 측정 ID와 사용자 동의 UI를 연결한다. [Google 웹 동의 설정](https://developers.google.com/tag-platform/security/guides/consent)
