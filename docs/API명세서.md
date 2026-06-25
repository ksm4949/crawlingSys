# API 명세서

## 1. 작성 기준

이 문서는 `PRD.md`, `기능명세서.md`, `데이터흐름도.md`, `ERD.md`, `권한정책.md`의 MVP 범위를 기준으로 작성한다.

## 2. 가정

- 구현된 API route가 문서에 명시되어 있지 않으므로, 아래 경로는 MVP 요구사항을 만족하기 위한 제안 경로다.
- 대시보드 조회 API와 수집 실행 API는 권한을 분리한다.
- MVP에서는 화면 로그인과 사용자별 권한을 구현하지 않는다.
- 수동 수집 API를 공개 URL로 제공하는 경우 비밀키 검사를 적용한다.
- 공고 생성, 갱신, 상태 변경은 수집 실행 흐름에서만 수행한다.
- 사용자가 대시보드에서 공고나 수집 이력을 직접 생성, 수정, 삭제하는 API는 제공하지 않는다.

## 3. API 구성

```mermaid
flowchart TD
    U["내부 담당자"] -->|"GET /api/announcements"| A["공고 목록 조회 API"]
    U -->|"GET /api/dashboard/summary"| S["대시보드 요약 조회 API"]
    M["관리자용 수동 실행자"] -->|"POST /api/collections/run"| R["수집 실행 API"]
    C["Vercel Cron"] -->|"POST /api/collections/run"| R

    A --> DB[("Supabase Postgres")]
    S --> DB
    R --> F["수집 실행 함수"]
    F --> W["스마트공장사업관리시스템 사업공고 목록 요청"]
    F --> DB
```

## 4. 엔드포인트 요약

| Method | Path | 목적 | 권한 |
| --- | --- | --- | --- |
| `GET` | `/api/announcements` | 공고 목록 조회, 공고명 검색, 상태 필터 | 비공개 URL 접근 사용자 |
| `GET` | `/api/dashboard/summary` | 요약 카드, 최근 수집 정보, 상태 분포, 마감 임박 공고 조회 | 비공개 URL 접근 사용자 |
| `POST` | `/api/collections/run` | 자동 또는 수동 수집 실행 | Vercel Cron 또는 비밀키를 가진 관리자용 수동 실행자 |

## 5. 공통 규칙

```mermaid
flowchart TD
    A["클라이언트 요청"] --> B{API 유형}
    B -->|"조회 API"| C["저장된 공고와 수집 이력 조회"]
    B -->|"수집 실행 API"| D{비밀키 필요?}
    D -->|"예"| E{비밀키 일치?}
    E -->|"아니오"| F["401 Unauthorized"]
    E -->|"예"| G["수집 실행"]
    D -->|"아니오"| G
    C --> H["200 OK"]
    G --> H
```

| 항목 | 규칙 |
| --- | --- |
| 응답 형식 | JSON |
| 날짜/시간 | ISO 8601 문자열 |
| 상태 값 | `OPEN`, `UPCOMING`, `CLOSED` |
| 수집 결과 값 | `SUCCESS`, `FAILED` |
| 비밀 정보 | DB 연결 정보와 API 비밀키는 환경변수로 관리 |

## 6. `GET /api/announcements`

공고 목록을 조회한다. 공고명 검색과 상태 필터를 지원한다.

### Query

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `keyword` | string | 아니오 | 공고명 검색어 |
| `status` | string | 아니오 | `OPEN`, `UPCOMING`, `CLOSED` 중 하나 |
| `source` | string | 아니오 | 출처 사이트 코드. 기본 대상은 `SMART_FACTORY` |

### 처리 흐름

```mermaid
sequenceDiagram
    participant Client as 대시보드
    participant API as GET /api/announcements
    participant DB as Supabase Postgres

    Client->>API: 공고 목록 요청
    API->>API: keyword, status, source 조건 확인
    API->>DB: 공고 목록 조회
    DB-->>API: 공고 목록
    API-->>Client: 200 OK
```

### Response

```mermaid
classDiagram
    class AnnouncementListResponse {
        Announcement items
    }

    class Announcement {
        string id
        string source
        string title
        string organization
        string raw_status
        string normalized_status
        string application_start_date
        string application_end_date
        string detail_url
        string first_seen_at
        string last_seen_at
        string status_changed_at
        string created_at
        string updated_at
    }

    AnnouncementListResponse "1" --> "*" Announcement
```

### 예시 응답

```json
{
  "items": [
    {
      "id": "uuid",
      "source": "SMART_FACTORY",
      "title": "2026년 스마트공장 지원사업 공고",
      "organization": "스마트공장사업관리시스템",
      "raw_status": "접수중",
      "normalized_status": "OPEN",
      "application_start_date": "2026-06-01",
      "application_end_date": "2026-06-30",
      "detail_url": "https://example.com/notice/1",
      "first_seen_at": "2026-06-25T09:00:00+09:00",
      "last_seen_at": "2026-06-25T09:00:00+09:00",
      "status_changed_at": null,
      "created_at": "2026-06-25T09:00:00+09:00",
      "updated_at": "2026-06-25T09:00:00+09:00"
    }
  ]
}
```

## 7. `GET /api/dashboard/summary`

대시보드 상단 요약 카드와 우측 정보 패널에 필요한 데이터를 조회한다.

### Query

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `source` | string | 아니오 | 출처 사이트 코드. 기본 대상은 `SMART_FACTORY` |

### 처리 흐름

```mermaid
sequenceDiagram
    participant Client as 대시보드
    participant API as GET /api/dashboard/summary
    participant DB as Supabase Postgres

    Client->>API: 요약 정보 요청
    API->>DB: 상태별 공고 수 조회
    API->>DB: 최근 수집 이력 조회
    API->>DB: 마감 임박 공고 조회
    DB-->>API: 요약 데이터
    API-->>Client: 200 OK
```

### Response

```mermaid
classDiagram
    class DashboardSummaryResponse {
        StatusSummary status_summary
        CollectionRun latest_collection_run
        Announcement closing_soon
    }

    class StatusSummary {
        int open_count
        int upcoming_count
        int closed_count
        int new_count
        int status_changed_count
    }

    class CollectionRun {
        string id
        string source
        string started_at
        string finished_at
        string status
        int found_count
        int new_count
        int status_changed_count
        string error_message
    }

    class Announcement {
        string id
        string title
        string normalized_status
        string application_end_date
        string detail_url
    }

    DashboardSummaryResponse --> StatusSummary
    DashboardSummaryResponse --> CollectionRun
    DashboardSummaryResponse "1" --> "*" Announcement
```

### 예시 응답

```json
{
  "status_summary": {
    "open_count": 12,
    "upcoming_count": 3,
    "closed_count": 40,
    "new_count": 2,
    "status_changed_count": 1
  },
  "latest_collection_run": {
    "id": "uuid",
    "source": "SMART_FACTORY",
    "started_at": "2026-06-25T09:00:00+09:00",
    "finished_at": "2026-06-25T09:00:10+09:00",
    "status": "SUCCESS",
    "found_count": 55,
    "new_count": 2,
    "status_changed_count": 1,
    "error_message": null
  },
  "closing_soon": [
    {
      "id": "uuid",
      "title": "2026년 스마트공장 지원사업 공고",
      "normalized_status": "OPEN",
      "application_end_date": "2026-06-30",
      "detail_url": "https://example.com/notice/1"
    }
  ]
}
```

## 8. `POST /api/collections/run`

Vercel Cron 또는 관리자용 수동 실행자가 수집 실행 함수를 호출한다.

### Header

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `Authorization` | 조건부 | 공개 URL로 수동 실행 API를 제공하는 경우 `Bearer {secret}` 형식으로 전달 |

### Request Body

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `source` | string | 아니오 | 수집 대상 사이트 코드. 기본값은 `SMART_FACTORY` |

### 처리 흐름

```mermaid
sequenceDiagram
    participant Caller as Vercel Cron 또는 관리자
    participant API as POST /api/collections/run
    participant Collector as 수집 실행 함수
    participant Source as 스마트공장사업관리시스템
    participant DB as Supabase Postgres

    Caller->>API: 수집 실행 요청
    API->>API: 비밀키 검사
    API->>Collector: 수집 실행
    Collector->>DB: 수집 실행 이력 생성
    Collector->>Source: 사업공고 목록 요청
    Source-->>Collector: 목록 HTML
    Collector->>Collector: HTML 파싱
    Collector->>Collector: 상태 정규화
    Collector->>DB: 신규 저장 또는 기존 공고 갱신
    Collector->>DB: 수집 실행 이력 완료 처리
    API-->>Caller: 200 OK
```

### 수집 내부 판단

```mermaid
flowchart TD
    A["공고 목록 추출"] --> B{표준 상태로 매핑 가능?}
    B -->|"아니오"| C["수집 오류 기록"]
    B -->|"예"| D["OPEN / UPCOMING / CLOSED 정규화"]
    D --> E{같은 detail_url이 있는가?}
    E -->|"없음"| F["신규 공고 저장"]
    F --> G["first_seen_at 설정"]
    F --> H["last_seen_at 설정"]
    E -->|"있음"| I["기존 공고 갱신"]
    I --> J["last_seen_at 갱신"]
    J --> K{normalized_status 변경?}
    K -->|"예"| L["normalized_status 갱신"]
    L --> M["status_changed_at 갱신"]
    K -->|"아니오"| N["상태 변경 없음"]
```

### Response

```mermaid
classDiagram
    class CollectionRunResponse {
        CollectionRun collection_run
    }

    class CollectionRun {
        string id
        string source
        string started_at
        string finished_at
        string status
        int found_count
        int new_count
        int status_changed_count
        string error_message
    }

    CollectionRunResponse --> CollectionRun
```

### 예시 응답

```json
{
  "collection_run": {
    "id": "uuid",
    "source": "SMART_FACTORY",
    "started_at": "2026-06-25T09:00:00+09:00",
    "finished_at": "2026-06-25T09:00:10+09:00",
    "status": "SUCCESS",
    "found_count": 55,
    "new_count": 2,
    "status_changed_count": 1,
    "error_message": null
  }
}
```

## 9. 상태 값

```mermaid
stateDiagram-v2
    [*] --> UPCOMING: 접수예정
    UPCOMING --> OPEN: 접수 시작
    OPEN --> CLOSED: 접수 마감
    CLOSED --> [*]
```

| 값 | 의미 |
| --- | --- |
| `OPEN` | 접수중 |
| `UPCOMING` | 접수예정 |
| `CLOSED` | 마감 |

## 10. 오류 응답

```mermaid
flowchart TD
    A["API 요청"] --> B{오류 유형}
    B -->|"비밀키 없음 또는 불일치"| C["401 Unauthorized"]
    B -->|"지원하지 않는 상태 필터"| D["400 Bad Request"]
    B -->|"수집 실패"| E["500 Internal Server Error"]
    B -->|"정상"| F["200 OK"]
```

| Status | 발생 조건 | 응답 예시 |
| --- | --- | --- |
| `400` | `status`가 `OPEN`, `UPCOMING`, `CLOSED`가 아닌 경우 | `{ "message": "Invalid status" }` |
| `401` | 수집 실행 API의 비밀키가 없거나 일치하지 않는 경우 | `{ "message": "Unauthorized" }` |
| `500` | 수집 실행 중 목록 요청, 파싱, 저장에 실패한 경우 | `{ "message": "Collection failed" }` |

## 11. 제외 API

```mermaid
flowchart TD
    A["MVP 제외 API"] --> B["로그인 / 로그아웃"]
    A --> C["사용자와 역할 관리"]
    A --> D["공고 직접 생성 / 수정 / 삭제"]
    A --> E["알림 발송"]
    A --> F["첨부파일 다운로드와 분석"]
    A --> G["관심 키워드 개인화"]
```
