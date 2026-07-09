# UX QA 루브릭

이 문서는 `docs/*.md` 요구사항을 기준으로 대시보드 UX가 성공 기준에 얼마나 가까운지 평가하기 위한 루브릭이다.

## 평가 기준

| 영역 | 성공 기준 | 검증 방법 | Blocker |
| --- | --- | --- | --- |
| 문서 요구사항 충족 | 대시보드 핵심 흐름이 화면에 존재한다: 요약 카드, 검색, 상태 필터, 공고 목록, 상세 링크, 수집/마감/지역/키워드 정보 | 문서 체크리스트와 브라우저 DOM/스크린샷 대조 | 문서상 주요 기능 1개 이상 누락 |
| 데스크톱 사용성 | 1440px에서 핵심 정보가 한 화면에 읽히고 검색, 필터, 페이지네이션, 상세 링크가 동작한다 | Playwright 캡처와 직접 조작 | 주요 액션 실패 또는 데이터 상태와 화면 불일치 |
| 모바일 접근성 | 390px에서 모든 주요 섹션에 도달 가능하고 페이지 또는 내부 영역 스크롤이 막히지 않는다 | 모바일 캡처, `scrollY`, `scrollHeight`, 실제 wheel/touch 검증 | 아래 콘텐츠 접근 불가 |
| 태블릿/좁은 화면 | 768px에서 표와 패널이 잘리지 않거나 명확한 내부 가로 스크롤 affordance를 제공한다 | 태블릿 screenshot과 overflow 검사 | 표 핵심 열이 잘려 정보를 읽을 수 없음 |
| CJK 품질 | 한글 깨짐, tofu, 의미 없는 줄바꿈, 버튼/칩 텍스트 clipping이 없다 | DOM text와 screenshot 직접 검사 | 한글 깨짐 또는 핵심 라벨 clipping |
| 데이터 신뢰성 | 요약 숫자, 필터 결과 수, 테이블 row 수가 API/상태와 일관된다 | `/api/announcements`, `/api/dashboard/summary`와 화면 비교 | 필터 후 총건수, 목록, 요약이 서로 모순 |
| 외부 이동 | 상세 링크가 원문 URL로 새 탭 이동한다 | 샘플 링크의 `href`, `target` 검사 | 링크 없음, 잘못된 URL, dead link |
| 콘솔/런타임 안정성 | 페이지 에러가 없고 API 실패 시 사용자에게 이해 가능한 오류를 표시한다 | console, pageerror, API status 수집 | uncaught runtime error 또는 blank 화면 |
| 빌드/검증 위생 | `npm run build`가 통과하고 lint/test는 generated/worktree 파일 제외 기준으로 안정 실행된다 | build, lint, test 실행 | build 실패 |

## 팀모드 분할안

| 멤버 | 담당 범위 | 성공 기준 |
| --- | --- | --- |
| `responsive-access` | 모바일/태블릿 스크롤, `100vh`, `overflow: hidden`, 테이블 폭 문제 | 390/768/1440 fresh screenshot에서 모든 섹션 접근 가능 |
| `dashboard-flows` | 검색, 상태 필터, 페이지네이션, 상세 링크, API-화면 일관성 | 문서의 사용자 흐름을 브라우저에서 모두 재현 |
| `cjk-visual` | 한글 라벨, 표 줄바꿈, 칩/버튼 clipping, 정보 밀도 | CJK blocker 0개, 주요 정보 clipping 없음 |
| `verification-hygiene` | build/lint/test/QA artifact 기준 정리 | generated 파일 제외 후 검증 명령 재실행 가능 |

## 현재 관찰된 주요 리스크

- 모바일에서 페이지 스크롤이 막히면 하단 콘텐츠에 접근할 수 없다.
- 태블릿/모바일에서 고정 폭 테이블이 좁은 화면보다 넓어 핵심 열이 잘릴 수 있다.
- lint는 generated/worktree 산출물을 제외하지 않으면 실제 앱 소스가 아닌 파일에서 실패할 수 있다.

## 완료 판정

최종 PASS는 다음 조건을 모두 만족해야 한다.

1. 문서 요구사항 체크리스트의 모든 핵심 흐름이 브라우저에서 재현된다.
2. 390px, 768px, 1440px fresh screenshot에서 접근 불가 영역이 없다.
3. CJK 깨짐, clipping, 의미 없는 줄바꿈 blocker가 없다.
4. 검색, 상태 필터, 페이지네이션, 상세 링크가 실제 데이터로 동작한다.
5. `npm run build`가 통과하고 검증 명령의 실패가 앱 소스 문제인지 산출물 포함 문제인지 구분되어 있다.
