# 공구모아 재방문과 App Store 출시 검토

## 재방문을 만드는 순서

1. **열어볼 때마다 일정이 맞아야 한다.** 초기에는 공구를 꾸준히 확인할 수 있는 카테고리부터 운영한다. 오늘 오픈·마감과 이번 주 예정 공구를 채우고, 일정 변경·품절·깨진 구매 링크를 우선 반영한다. 사용자가 공구를 놓치지 않으려면 정확한 일정이 먼저 필요하다.
2. **찜이 다음 방문으로 이어지게 한다.** 첫 사용에서 원하는 상품을 찾아 찜하고, 다시 들어왔을 때 해당 공구의 오픈·마감 또는 품절 상태를 바로 확인하는 경험을 우선 검증한다. 같은 상품의 다음 회차 알림은 공구 회차별 찜과 구분되는 후속 제안이다.
3. **알림은 사용자가 고른 공구부터 시작한다.** 웹앱에서는 캘린더 추가를 가벼운 실험 후보로 둔다. 네이티브 앱에서는 사용자가 요청한 공구의 오픈 시각에 로컬 알림을 예약하는 안을 검토한다. 알림은 상세로 연결하고, 찜을 해제하거나 앱이 변경된 일정을 다시 읽으면 예약을 취소하거나 수정한다. 기기가 새 일정을 읽기 전에는 이미 예약한 알림에 변경이 반영되기 어렵다. [Apple 로컬 알림](https://developer.apple.com/documentation/UserNotifications/scheduling-a-notification-locally-from-your-app) · [권한 요청 가이드](https://developer.apple.com/documentation/UserNotifications/asking-permission-to-use-notifications)

## 초기 검증

- 웹앱 테스트에서는 참가자가 첫 방문에 원하는 공구를 찾아 찜하고, 오픈일이나 마감일에 찜 목록으로 돌아와 확인하는지 관찰한다. 이후 같은 상품의 공구가 다시 열리는지 궁금해하는지도 묻는다.
- 운영 지표는 오늘·내일 대상 공구 중 일정과 구매 링크의 유효성이 확인된 비율이다. 웹앱의 D1·D7 재방문율은 GA4에서 최초 방문 집단의 해당 날짜 재방문으로 본다. 로그인 계정이 없는 구조에서는 브라우저와 기기를 기준으로 해석한다. [GA4 측정 설계](../design/tech-stack.md#ga4-잔존율-측정)
- App Store 출시 후에는 App Store Connect에서 설치 후 첫째 날과 일곱째 날의 재방문을 본다. Apple의 사용 데이터 공유에 동의한 기기에서 나온 표본임을 함께 고려한다. [App Store Connect 리텐션](https://developer.apple.com/help/app-store-connect-analytics/engagement/app-retention/)

## App Store 출시 시 확인할 부분

- **앱의 독립적인 효용.** 심사에서는 웹사이트를 그대로 감싼 앱이나 링크 모음이 제한될 수 있다. 앱 안에서 검색하고 찜하며 예약한 공구를 다시 찾는 흐름을 iPhone 실기기에서 검증한다. 오픈 알림은 공구 일정 관리에 직접 도움이 되는 후보 기능이다. [App Review 지침 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality)
- **판매처와 콘텐츠.** 실물 상품 구매는 셀러의 외부 결제 흐름을 사용한다. 셀러 공지의 링크와 사실 정보, 사진이나 설명의 사용 권한을 확인한다. 심사에는 동작하는 원문·구매처 링크와 실제 게시할 데이터를 제공한다. [App Review 지침 2.1·3.1.3(e)·5.2](https://developer.apple.com/app-store/review/guidelines/)
- **개인정보와 광고.** 공개용 개인정보 처리방침과 지원 URL을 제출하고, 광고 SDK를 포함한 실제 데이터 처리 내역을 앱 개인정보 항목에 반영한다. 사용하는 SDK와 API에 적용되는 개인정보 매니페스트 및 서명 요건을 확인한다. 앱 추적에 해당하는 경우에는 Apple의 추적 권한 요건을 적용한다. [앱 개인정보 공개](https://developer.apple.com/app-store/app-privacy-details/) · [타사 SDK 요건](https://developer.apple.com/support/third-party-SDK-requirements/) · [Apple 추적 권한 안내](https://developer.apple.com/app-store/user-privacy-and-data-use/)
