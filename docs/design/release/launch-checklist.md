# 공구모아 출시 서류 체크리스트

배포 대상은 웹, iOS, Android다. 먼저 로컬 웹을 검증하고, 공개 웹과 스토어 앱을 준비한다. 초기 버전의 이용자는 가입 없이 공구 일정을 탐색하고 사용 중인 브라우저 또는 앱에 찜을 저장한다. 주문·결제·배송은 외부 판매처에서 진행된다. 공구모아는 시안용 이름이며 공개 전에 최종 서비스명을 확인한다. [화면 설계](../ui-flow.md) · [기술 스택](../tech-stack.md)

## 공개할 문서

| 문서 | 공개 위치 및 준비 상태 |
| --- | --- |
| [개인정보 처리방침](privacy-policy.md) | 기존 설계의 `/privacy/`. 공개용 초안 작성. 운영자, 책임자, 처리 항목·근거·기간, 수탁·이전 내역 및 시행일 확인 필요. |
| [문의 안내](support.md) | 기존 설계의 `/support/`. 공개용 초안 작성. 실제 문의 주소와 처리 담당자 확인 필요. |
| [서비스 이용약관](terms-of-service.md) | 공개용 초안 작성. 운영자·시행일·변경 공지 기준과 공개 경로 확정 필요. |
| [오픈소스 라이선스 및 외부 자료 고지](licenses.md) | 글꼴·소프트웨어·아이콘·이미지 고지 초안 작성. 목업은 기기의 시스템 글꼴을 참조한다. 최종 배포본의 의존성·자산을 대조하고 필요한 저작권 표시, 라이선스 전문과 고지 파일을 추가한다. |
| 계정 삭제 안내 | 첫 버전은 계정을 생성하지 않는다. 찜 삭제 방법은 처리방침과 문의 안내에 기재했다. 계정 기능을 추가하면 앱 내 삭제 흐름과 스토어별 외부 삭제 경로 요건을 다시 확인한다. |

[카드 모험단 문서 구성 참고](https://playseed.co.kr/cardexpedition/ko/privacy) · [개인정보 보호법](https://www.law.go.kr/법령/개인정보보호법) · [2026 개인정보 처리방침 작성지침](https://www.privacy.go.kr/front/bbs/bbsView.do?bbsNo=BBSMSTR_000000000049&bbscttNo=20885)

## 게시 전 운영 확인

- [ ] 서비스명, 운영자명, 개인정보 보호책임자, 문의 메일 및 연락처, 시행일을 확정한다. 메일의 외부 수신과 회신을 확인한다.
- [ ] Cloudflare의 접속 처리와 로그 설정, 문의 메일 서비스, 공구 원본 시트의 실제 항목·목적·처리 근거·보유 기간과 삭제 절차를 기록한다. 법정보존 사항과 백업 삭제 방법을 확인한다.
- [ ] 공개 공지에서 가져오는 판매처 이름·계정명·링크에 개인 식별 정보가 포함되는지, 공개 목적과 처리 근거가 적절한지 확인한다. 정정·삭제 요청이 오면 원본 시트와 공개 배포 데이터에 함께 반영한다. 사진·설명 등은 재사용 권한을 확인한 자료만 게시한다.
- [ ] 공급자별 위탁·재위탁·제3자 제공 및 국외 이전 여부를 계약과 설정 기준으로 확인한다. 국외 이전이 있으면 근거, 항목, 국가, 시기·방법, 받는 자와 연락처, 목적·기간, 거부 방법과 효과를 명시한다. [개인정보 보호법 제28조의8](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1033215841)
- [ ] 판매처와의 계약, 제휴 수수료 및 실제 주문 흐름에 비추어 통신판매중개 등에 해당하는지 확인한다. 해당하면 판매 주체 고지와 판매처 정보 제공 등 필요한 조치를 반영한다. 제휴 링크를 도입하면 경제적 이해관계를 링크 가까이에 명확히 표시한다. [전자상거래법 제20조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031806281) · [추천·보증 등에 관한 표시·광고 심사지침](https://case.ftc.go.kr/com/dscv/dscvHtmlView.do?docCnvrMnNo=14914&docId=20251203165009524429)
- [ ] 공개본에서 초안 안내와 대괄호 항목을 정리하고, 실제 동작과 맞는지 점검한다. 공개 URL은 로그인 없이 열 수 있게 하고 모바일과 홈 화면에서 연 웹앱으로 확인한다. 화면 구성이나 문구를 확정하면 관련 설계와 목업에 반영한다.

## GA4·광고 활성화 전 확인

| 연동 | 확인할 처리와 공개 내용 |
| --- | --- |
| GA4 | 현재 캘린더 목업의 측정 ID는 비어 있다. 운영에서 활성화하면 선택 동의 이후에 Google 태그가 로드되는지 확인한다. 페이지 조회, 찜 추가, 캘린더 열기와 쿠키·기기 또는 브라우저 정보 등 실제 전송 항목을 기록한다. 찜 목록, 상품 ID, 이메일, 검색어가 전송되지 않는지 점검한다. 향상된 측정, 보유 기간과 새 활동 시 기간 재설정, 광고 기능 설정을 확인한다. 이용자에게 목적·항목·기간, 분석을 거부하거나 철회하는 실제 경로와 효과를 안내한다. |
| AdSense | 현재 설계의 광고 위치는 목업 기준이다. 실제로 연결할 때 광고 제공자, 쿠키·웹 비콘·IP 주소 등 처리 기술과 항목, 맞춤 광고 여부, 선택·거부 방법을 처리방침에 반영한다. GA4 분석 동의와 광고 선택을 각각 적용하고 찜 목록이 광고 요청에 포함되지 않는지 확인한다. 서비스 제공 지역에 적용되는 동의 요건도 확인한다. |
| AdMob | 기본 빌드는 광고 없이 제출할 수 있다. 광고를 포함하는 버전은 iOS·Android별 운영 앱 ID와 배너 광고 단위를 연결한다. 실기기에서 하단 탭과 광고의 배치, UMP 동의 요청과 선택 변경을 확인하고, SDK의 실제 수집 항목을 앱 개인정보 답변과 Google Play 데이터 보안 양식에 반영한다. 스토어에 연결한 앱의 `app-ads.txt`와 광고 준비 상태를 확인한다. [테스트 빌드](../tech-stack.md#배너-광고) · [앱 광고 검증](https://support.google.com/admob/answer/14538460) |

- [ ] 출시 빌드에서 최초 방문, 동의하지 않음, 동의, 철회 및 새로고침을 각각 시험해 스크립트 로드, 쿠키, 전송 요청과 문서가 일치하는지 확인한다. [Google 태그 동의 설정](https://developers.google.com/tag-platform/security/guides/consent) · [GA4 데이터 보호](https://support.google.com/analytics/answer/6004245) · [GA4 보유 기간](https://support.google.com/analytics/answer/7667196) · [AdSense 개인정보 공개 요건](https://support.google.com/publisherpolicies/answer/10437794)

## Crashlytics 활성화 전 확인

- [ ] 플랫폼별 실제 설정을 넣은 빌드에서 테스트 충돌을 일으킨다. 앱을 다시 실행한 뒤 Firebase 콘솔에서 해당 빌드의 예외와 iOS dSYM·Android R8 매핑이 적용된 스택을 확인한다. [설정 및 검증](../tech-stack.md#firebase-crashlytics)
- [ ] Crashlytics 및 함께 포함되는 Firebase SDK가 처리하는 오류 로그, 기기·앱 상태, 설치 식별자와 보존 기간을 실제 빌드 기준으로 확인한다. 적용되는 공개 처리방침, App Store 개인정보 답변, Google Play 데이터 보안 양식에 반영한다. [Apple 플랫폼 데이터 수집](https://firebase.google.com/docs/ios/app-store-data-collection) · [Google Play 데이터 공개](https://firebase.google.com/docs/android/play-data-disclosure#crashlytics) · [Firebase 개인정보 보호](https://firebase.google.com/support/privacy/)

## 스토어 제출 준비

2026년 12월 10일 기준 제출 절차다. 두 스토어에는 계정 없이 공구를 검색하고, 찜한 공구를 캘린더에서 다시 확인하고, 외부 판매처에서 실물 상품을 구매하는 첫 버전을 제출한다. [iPhone 등록 자료](app-store/listing-ko.md) · [Google Play 등록 자료](google-play/listing-ko.md)

### 두 스토어의 공통 출시 조건

- [ ] 운영 정보를 확정하고 개인정보 처리방침과 문의 페이지를 공개 HTTPS 주소에 게시한다. 앱 화면의 문의 주소는 `igjg.official@gmail.com`으로 반영했다. 앱에서 처리방침과 문의를 열고, 스토어 등록용 URL에 로그인 없이 직접 접속한다. 문의 주소에서 수신·회신까지 확인한다.
- [ ] 심사 기간에 열려 있는 공구와 정상 판매처 링크를 유지한다. 앱 빌드에 운영 `GONGGUMOAH_CDN_VERSION_URL`을 넣고 실기기에서 데이터 갱신을 확인한다. 변수 값이 비어 있으면 빌드에 포함된 공구만 표시된다. CDN을 쓰는 경우 첫 실행, 업데이트, 네트워크 단절, 손상된 응답에 대한 기본·캐시 데이터 유지 여부를 확인한다. [웹 데이터 로더](../../../web/catalog-client.mjs) R2를 연결한 뒤 메뉴의 `데이터 정보` 구성(CDN 확인 결과 표시 여부)을 다시 정한다.
- [ ] 제출 후보를 새로 설치해 홈 → `검색` 탭 → 검색과 필터 → 상세 → 판매처 → 앱 복귀, 공구에 하트 누르기 → `찜` 탭 → 캘린더 → 앱 재실행 후 복원·해제를 확인한다. 최소 지원 OS와 최신 OS에서 작은 화면, 안전 영역, Android 뒤로 가기, 오픈·마감의 한국 시각 경계를 확인한다. 심사 메모에는 로그인 없는 접근과 이 흐름을 적고 운영 데이터 제공 방식과 외부 실물 거래를 설명한다. [App Review 지침 §4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality) · [App Review 정보 안내](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review) · [Google Play 기능·콘텐츠 정책](https://support.google.com/googleplay/android-developer/answer/9898783)
- [ ] 최종 바이너리에서 네트워크 요청, SDK와 권한, 운영 서버 로그 및 실제 광고·분석 활성화 여부를 확인한다. 찜은 현재 기기에 저장된다. 공개 게시물과 앱에서 제어하는 WebView를 포함해 운영자와 제공업체가 실제로 처리하는 데이터를 대조한 뒤 App Privacy와 Data safety에 각각 답한다. [App Store 앱 개인정보 공개](https://developer.apple.com/app-store/app-privacy-details/) · [Google Play 데이터 보안 양식](https://support.google.com/googleplay/android-developer/answer/10787469)
- [ ] `홈`·`검색`·`찜` 탭이 반영된 제출 바이너리에서 스크린샷을 다시 촬영한다. 스토어 설명이 실제 기능과 일치하는지 확인하고 판매처 이미지·로고 및 오픈소스 고지를 점검한다. [Apple 스크린샷 규격](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications) · [Google Play 이미지 규격](https://support.google.com/googleplay/android-developer/answer/9866151)

### iOS 업로드와 App Store 심사

- [x] iPhone 대상과 Bundle ID `com.igjg.gonggumoah`, 앱 버전 `1.0`, 초기 빌드 번호 `1`을 Xcode 프로젝트에서 확인했다. iPhone 앱 아이콘과 시뮬레이터 빌드 경로가 있다.
- [ ] Apple Developer Program 멤버십과 약관 상태를 확인한다. App Store Connect에 앱 레코드와 일치하는 Bundle ID를 등록하고, Xcode에서 해당 팀의 배포 서명을 적용한다. 한국 소재 계정은 Business → Agreements → Korean Law에서 해당 연락처와 식별 정보를 검증한다. [Apple 배포 준비](https://developer.apple.com/documentation/xcode/preparing-your-app-for-distribution) · [한국 규정 준수 정보](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-korea-compliance-information)
- [ ] Xcode 26 및 iOS 26 SDK 이상에서 Release 기기 아카이브를 만들고 Organizer에서 검증한다. 기존 시뮬레이터 검증 이후 배포 서명과 실제 아카이브 검증이 필요하다. 같은 버전에 다시 올릴 때는 빌드 번호를 올린다. [Apple 제출 요건](https://developer.apple.com/support/upcoming-requirements/) · [App Store Connect 빌드 업로드](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/)
- [ ] 최소 지원 iOS 16.0에서 번들 카탈로그를 읽는지 검증한다. iOS 16.0~16.3과 같이 `DecompressionStream`이 없는 환경에서는 gzip 대체 처리를 사용한다. [WebKit 16.4 변경 사항](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/)
- [ ] 앱과 모든 SDK의 개인정보 매니페스트, 필수 사유 API, SDK 서명과 권한 사용 설명을 최종 아카이브에서 확인한다. 추적 기능이 있다면 App Tracking Transparency 적용 여부를 확인한다. [Apple 타사 SDK 요건](https://developer.apple.com/support/third-party-SDK-requirements/) · [필수 사유 API](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api)
- [ ] App Store Connect에서 수출 규정 설문을 작성한다. HTTPS와 함께 앱 내 카탈로그 로더에서 `@noble/ciphers`의 AES-CBC 복호화를 사용한다. 앱에 포함된 암호화와 배포 국가를 기준으로 면제·제출 여부를 확정하고 콘솔이 요구하는 문서를 등록한다. [수출 규정 판단 및 제출](https://developer.apple.com/help/app-store-connect/manage-app-information/determine-and-upload-app-encryption-documentation)
- [ ] 배포 빌드를 업로드하고 TestFlight로 실기기에서 공통 흐름을 확인한다. App Store Connect에서 한국어 메타데이터, 지원·처리방침 URL, 연령 등급, 개인정보 답변, 콘텐츠 권리, 심사 연락처와 메모, 배포 국가와 공개 시점을 확정한다. 별도 라이선스 계약을 제공하지 않으면 Apple 표준 EULA가 적용된다. [TestFlight](https://developer.apple.com/testflight/) · [App Store Connect 등록 항목](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information) · [App Store 라이선스 계약](https://developer.apple.com/help/app-store-connect/manage-app-information/provide-a-custom-license-agreement/)

### Android 업로드와 Google Play 심사

- [x] Capacitor Android 프로젝트를 API 37로 로컬 및 CI에서 빌드하고, 디버그 APK와 서명 전 Release AAB를 생성했다. Release AAB에 웹 화면과 공구 데이터가 포함되고 네이티브 `.so` 파일이 없는 것을 확인했다. [Android 빌드 절차](../tech-stack.md#android-빌드) · [CI 빌드 결과](https://github.com/dakgg/0909/actions/runs/48482914869)
- [x] Google Play 등록 원고와 그래픽을 작성하고 Android 15 에뮬레이터에서 휴대전화 스크린샷 4장을 촬영했다. [Google Play 등록 자료](google-play/listing-ko.md#등록-이미지)
- [x] Android 15 에뮬레이터에서 시스템 뒤로 가기로 공구 상세를 닫고, 문의에서 처리방침과 서비스 메뉴를 차례로 거쳐 홈으로 돌아가는 것을 확인했다.
- [ ] Play Console 계정 유형, 개발자 신원·연락처 확인, 테스트 및 프로덕션 권한 상태를 확인한다. 2023년 11월 13일 이후 개설한 개인 계정은 첫 프로덕션 접근 신청 전에 비공개 테스트에 테스터 12명 이상이 연속 14일간 참여 상태를 유지해야 한다. 해당하면 Play Console 앱에서 Android 실기기 확인을 마치고 한국 개발자 연락처도 확인한다. [개발자 계정 정보](https://support.google.com/googleplay/android-developer/answer/13628312) · [신규 개인 계정 테스트 요건](https://support.google.com/googleplay/android-developer/answer/14151465) · [실기기 확인](https://support.google.com/googleplay/android-developer/answer/14316361) · [한국 개발자 정보](https://support.google.com/googleplay/android-developer/answer/6223646)
- [ ] 앱 ID `com.igjg.gonggumoah`와 버전 코드를 확정하고, Android 16 API 36 이상을 타깃으로 하는 Release AAB를 업로드 키로 서명한다. Play App Signing을 설정하고 키와 비밀번호는 저장소 밖에 보관한다. 번들과 생성 APK의 64비트 16KB 페이지 호환을 확인한다. 네이티브 라이브러리가 포함되면 정렬을 검증한다. [타깃 API 요건](https://support.google.com/googleplay/android-developer/answer/11926878) · [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756) · [16KB 호환성](https://developer.android.com/guide/practices/page-sizes)
- [ ] 서명한 AAB를 내부 테스트 트랙에 업로드한다. Play에서 설치한 후보 빌드로 공통 흐름과 사전 출시 보고서를 확인하고, 계정에 해당하면 비공개 테스트와 프로덕션 액세스 승인을 마친다. [Google Play 테스트 트랙](https://support.google.com/googleplay/android-developer/answer/9845334)
- [ ] Play Console에서 한국어 등록정보에 이름·간단한 설명·자세한 설명, 아이콘 512×512, 대표 그래픽 1024×500, 제출 빌드 스크린샷 2장 이상을 준비한다. 고객지원 이메일, 개인정보 처리방침, 앱 액세스, 광고 표시 여부, 콘텐츠 등급, 타깃 연령, 데이터 보안과 콘솔에 표시되는 추가 선언을 확인한다. 프로덕션 국가·지역과 공개 시점을 확정한다. 계정 생성 기능을 도입하는 경우 앱 안과 앱 밖에서 삭제를 요청할 수 있는 경로를 제공한다. [Play Console 시작 안내](https://support.google.com/googleplay/android-developer/answer/9859152) · [앱 콘텐츠 설문](https://support.google.com/googleplay/android-developer/answer/9859455) · [계정 삭제 요건](https://support.google.com/googleplay/android-developer/answer/13327111)
