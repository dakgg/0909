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
| AdMob | 스토어 앱에 iOS·Android별 앱 ID와 광고 단위를 적용한다. 테스트 광고로 기기별 동작을 확인하고, SDK의 실제 수집 항목을 앱 개인정보 답변과 Google Play 데이터 보안 양식에 반영한다. 스토어에 연결한 앱의 `app-ads.txt`와 광고 준비 상태를 확인한다. [테스트 광고](https://support.google.com/admob/answer/9388275) · [앱 광고 검증](https://support.google.com/admob/answer/14538460) |

- [ ] 출시 빌드에서 최초 방문, 동의하지 않음, 동의, 철회 및 새로고침을 각각 시험해 스크립트 로드, 쿠키, 전송 요청과 문서가 일치하는지 확인한다. [Google 태그 동의 설정](https://developers.google.com/tag-platform/security/guides/consent) · [GA4 데이터 보호](https://support.google.com/analytics/answer/6004245) · [GA4 보유 기간](https://support.google.com/analytics/answer/7667196) · [AdSense 개인정보 공개 요건](https://support.google.com/publisherpolicies/answer/10437794)

## 스토어 제출 준비

iPhone용 [등록 문구, 심사 메모, 아이콘 및 스크린샷](app-store/listing-ko.md)을 준비했다. 제출 빌드에서 스크린샷과 외부 판매처 이동을 확인하고, 실제 서비스의 지원 URL과 처리방침 URL을 연결한다.

| 대상 | 제출 준비 |
| --- | --- |
| App Store | 앱 안과 App Store Connect에 공개 개인정보 처리방침 URL을 연결하고 지원 URL을 등록한다. 앱과 제3자 SDK의 실제 수집 항목, 목적, 사용자 연결·추적 여부로 앱 개인정보 공개 답변을 작성한다. 적용되는 SDK 서명·개인정보 매니페스트·추적 권한을 확인한다. 심사 메모에 실물 구매가 외부 판매처에서 이뤄지는 점과 검색·찜 확인 경로를 적는다. 별도 라이선스 계약을 제출하지 않으면 Apple 표준 EULA가 적용된다. |
| Google Play | 앱 안과 Play Console에 공개 처리방침 링크를 제공하고 최종 바이너리와 SDK 기준으로 데이터 보안 양식을 작성한다. 계정 생성을 도입하는 경우 앱 안과 앱 밖에서 삭제를 요청할 수 있는 경로를 제공한다. |

[App Review 지침](https://developer.apple.com/app-store/review/guidelines/) · [App Store 앱 개인정보 공개](https://developer.apple.com/app-store/app-privacy-details/) · [Apple 타사 SDK 요건](https://developer.apple.com/support/third-party-SDK-requirements/) · [App Store 라이선스 계약](https://developer.apple.com/help/app-store-connect/manage-app-information/provide-a-custom-license-agreement/) · [Google Play 사용자 데이터 정책](https://support.google.com/googleplay/android-developer/answer/10144311) · [Google Play 계정 삭제 요건](https://support.google.com/googleplay/android-developer/answer/13327111)
