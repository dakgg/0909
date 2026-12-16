# 공구모아 오픈소스 라이선스 및 외부 자료 고지

> 출시용 초안. 현재 저장소의 목업과 기획 문서 기준으로 작성했다. 공개 전 실제 배포물에 포함된 항목을 확인하고 이 초안 안내를 제거한다.

## 글꼴

현재 웹 목업은 기기에 설치된 시스템 글꼴을 사용합니다. Apple 기기에서는 시스템 UI 글꼴과 Apple SD Gothic Neo, Windows에서는 맑은 고딕(Malgun Gothic)을 우선 사용하며, 해당 글꼴이 없으면 브라우저의 기본 산세리프 글꼴로 표시합니다. 목업은 글꼴 파일을 포함하거나 외부에서 내려받지 않습니다. [웹 목업](../favorites-calendar.html) · [브라우저의 글꼴 선택 방식](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-family)

웹폰트나 앱에 포함하는 글꼴이 확정되면 이름·버전, 원본 출처, 저작권 표시, 라이선스를 기록합니다. SIL Open Font License 1.1 글꼴을 직접 배포하는 경우 공급자가 제공한 저작권 고지와 라이선스 전문을 함께 제공합니다. 글꼴을 변환하거나 일부 문자만 추려 배포할 때는 예약 글꼴 이름 및 수정본 조건도 확인합니다. [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/) · [OFL 글꼴 수정·재배포 안내](https://openfontlicense.org/how-to-modify-ofl-fonts/)

## 소프트웨어

공구모아는 Expo, React Native, React Native Web, AsyncStorage, @noble/ciphers, @noble/hashes, csv-parse, fflate를 사용합니다. AdMob 테스트 빌드에는 React Native Google Mobile Ads가 포함됩니다. Crashlytics를 포함하는 빌드는 Firebase와 직접·간접 의존성도 확인합니다. 실제 배포본에서 사용한 버전과 브라우저 번들 및 앱 바이너리에 포함된 의존성을 확인해 필요한 저작권·라이선스 원문과 `NOTICE`를 추가합니다. 외부 서비스의 제품 약관과 데이터 고지는 출시 체크리스트에 따라 검토합니다. [기술 스택](../tech-stack.md) · [출시 체크리스트](launch-checklist.md)

## 아이콘과 이미지

장바구니 앱 아이콘은 저장소의 PNG를 사용합니다. 화면 시안의 예시 상품 이미지는 이미지 생성 도구로 제작한 시안 자료입니다. 실제 서비스에서 판매처 사진·설명, 외부 아이콘이나 이미지 등을 사용하면 출처, 이용 허락, 저작권과 라이선스 조건을 확인하고 필요한 표시를 추가합니다. [앱 아이콘과 모바일 화면 시안](../ui-flow.md)

## 배포 항목 기록 양식

| 구분 | 이름·버전 | 원본 출처 | 저작권 표시 | 라이선스 원문 또는 고지 파일 | 배포 위치·수정 여부 |
| --- | --- | --- | --- | --- | --- |
| 글꼴·소프트웨어·이미지 등 | [실제 항목] | [공식 출처] | [원본 표기] | [라이선스 또는 NOTICE] | [포함 위치와 수정 내역] |

문서 구성 참고 [카드 모험단 오픈소스 라이선스](https://playseed.co.kr/cardexpedition/ko/licenses.html)
