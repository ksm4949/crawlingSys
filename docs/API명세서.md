# API 명세서

## 1. 작성 기준

이 문서는 현재 `src/app/api/**/route.ts`, `src/lib/api.ts`, `src/lib/auth.ts`, `src/lib/types.ts` 구현을 기준으로 작성한다.

## 2. 가정

- 조회 API는 Supabase Auth access token을 `Authorization: Bearer <token>` 헤더로 받는다.
- 관리자 API는 `user_profiles.role = admin`인 사용자만 호출할 수 있다.
- `POST /api/collections/run`은 관리자 토큰 또는 `COLLECTION_SECRET` Bearer 토큰으로 호출할 수 있다.
- 공고 생성, 갱신, 상태 변경은 수집 실행 흐름에서만 수행한다.
- 사용자가 직접 수정할 수 있는 공고 관련 데이터는 즐겨찾기와 메모뿐이다.

## 3. API 구성

```mermaid
flowchart TD
    U["인증 사용자"] -->|"GET /api/auth/profile"| P["프로필 조회 API"]
    U -->|"GET /api/announcements"| A["공고 목록 조회 API"]
    U -->|"GET /api/dashboard/summary"| S["대시보드 요약 조회 API"]
    U -->|"GET/POST/DELETE /api/favorites"| F["즐겨찾기 API"]
    U -->|"GET /api/collections/targets"| T["수집 대상 조회 API"]

    AD["관리자"] -->|"POST /api/collections/run"| R["수집 실행 API"]
    AD -->|"GET /api/collections/runs"| L["수집 로그 API"]
    AD -->|"POST /api/collections/targets"| CT["수집 대상 생성 API"]
    C["Vercel Cron 또는 외부 스케줄러"] -->|"POST /api/collections/run + COLLECTION_SECRET"| R

    A --> DB[("Supabase Postgres")]
    S --> DB
    F --> DB
    T --> DB
    L --> DB
    CT --> DB
    R --> K["수집 실행 함수"]
    K --> SF["스마트공장 목록 요청"]
    K --> NIPA["NIPA 목록 요청"]
    K --> DB
```

## 4. 엔드포인트 요약

| Method | Path | 목적 | 권한 |
| --- | --- | --- | --- |
| `GET` | `/api/auth/profile` | 현재 사용자 프로필과 역할 조회 | 인증 사용자 |
| `GET` | `/api/announcements` | 공고 목록 조회, 공고명 검색, 상태/출처 필터 | 인증 사용자 |
| `GET` | `/api/dashboard/summary` | 요약 카드, 최근 수집 정보, 상태 분포, 마감 임박 공고 조회 | 인증 사용자 |
| `GET` | `/api/favorites` | 내 즐겨찾기 공고 ID와 메모 조회 | 인증 사용자 |
| `POST` | `/api/favorites` | 즐겨찾기 등록 또는 메모 저장 | 인증 사용자 |
| `DELETE` | `/api/favorites` | 즐겨찾기 해제 | 인증 사용자 |
| `GET` | `/api/collections/targets` | 수집 대상 목록 조회 | 인증 사용자 |
| `POST` | `/api/collections/targets` | 수집 대상 생성 | 관리자 |
| `GET` | `/api/collections/runs` | 최근 수집 로그 조회 | 관리자 |
| `POST` | `/api/collections/run` | 전체 또는 대상별 수집 실행 | 관리자 또는 수집 비밀키 |

## 5. 공통 규칙

| 항목 | 규칙 |
| --- | --- |
| 응답 형식 | JSON |
| 날짜/시간 | ISO 8601 문자열 |
| 인증 헤더 | `Authorization: Bearer <token>` |
| 상태 값 | `OPEN`, `UPCOMING`, `CLOSED` |
| 수집 결과 값 | `SUCCESS`, `FAILED` |
| 사용자 역할 | `admin`, `user` |
| 비밀 정보 | Supabase 키와 수집 비밀키는 환경변수로 관리 |

```mermaid
flowchart TD
    A["클라이언트 요청"] --> B{API 유형}
    B -->|"인증 조회 API"| C{Bearer 토큰 유효?}
    B -->|"관리자 API"| D{admin 역할?}
    B -->|"수집 실행 API"| E{COLLECTION_SECRET 일치 또는 admin?}
    C -->|"아니오"| X["401 Unauthorized"]
    D -->|"아니오"| Y["401 Unauthorized 또는 403 Forbidden"]
    E -->|"아니오"| Y
    C -->|"예"| OK["200 OK"]
    D -->|"예"| OK
    E -->|"예"| OK
```

## 6. `GET /api/auth/profile`

현재 Supabase 세션 사용자의 프로필을 조회한다. 프로필이 없으면 `user` 역할로 생성한다.

### Response

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "user@example.com",
    "role": "user"
  }
}
```

## 7. `GET /api/announcements`

공고 목록을 조회한다. 공고명 검색, 상태 필터, 출처 필터를 지원한다.

### Query

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `keyword` | string | 아니오 | 공고명 검색어 |
| `status` | string | 아니오 | `OPEN`, `UPCOMING`, `CLOSED` 중 하나 |
| `source` | string | 아니오 | 출처 이름. 예: `스마트공장`, `NIPA` |

### Response

```json
{
  "items": [
    {
      "id": "uuid",
      "source": "스마트공장",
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

### 오류

| 상태 | 조건 |
| --- | --- |
| `400` | `status`가 허용된 표준 상태가 아님 |
| `401` | 인증 토큰 없음 또는 유효하지 않음 |

## 8. `GET /api/dashboard/summary`

대시보드 상단 요약 카드와 우측 정보 패널에 필요한 데이터를 조회한다.

### Query

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `source` | string | 아니오 | 출처 이름. 없으면 전체 기준 |

### Response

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
    "source": "스마트공장",
    "started_at": "2026-06-25T09:00:00+09:00",
    "finished_at": "2026-06-25T09:00:10+09:00",
    "status": "SUCCESS",
    "found_count": 55,
    "new_count": 2,
    "status_changed_count": 1,
    "error_message": null
  },
  "closing_soon": []
}
```

## 9. `/api/favorites`

사용자별 관심 공고와 메모를 관리한다.

### `GET /api/favorites`

```json
{
  "announcement_ids": ["announcement-uuid"],
  "favorites": [
    {
      "announcement_id": "announcement-uuid",
      "memo": "검토 필요"
    }
  ]
}
```

즐겨찾기 테이블이 아직 없는 환경에서는 빈 배열을 반환한다.

### `POST /api/favorites`

즐겨찾기를 등록하거나 메모를 저장한다. 같은 사용자와 공고 조합은 upsert로 처리한다.

```json
{
  "announcement_id": "announcement-uuid",
  "memo": "검토 필요"
}
```

### `DELETE /api/favorites`

즐겨찾기를 해제한다. `memo`는 생략할 수 있다.

```json
{
  "announcement_id": "announcement-uuid"
}
```

### 오류

| 상태 | 조건 |
| --- | --- |
| `400` | `announcement_id`가 없거나 `memo` 타입이 문자열이 아님 |
| `401` | 인증 토큰 없음 또는 유효하지 않음 |
| `500` | 즐겨찾기 저장 또는 삭제 실패 |

## 10. `/api/collections/targets`

수집 대상 목록을 조회하거나 생성한다.

### `GET /api/collections/targets`

인증된 사용자가 호출할 수 있다.

```json
{
  "items": [
    {
      "source": "스마트공장",
      "name": "스마트공장",
      "list_url": "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc",
      "max_pages": 20,
      "enabled": true,
      "memo": "스마트공장 사업공고 수집"
    }
  ]
}
```

### `POST /api/collections/targets`

관리자만 호출할 수 있다. `source`는 서버에서 `name`을 기반으로 생성한다.

```json
{
  "name": "NIPA 사업공고",
  "list_url": "https://www.nipa.kr/home/2-2",
  "max_pages": 20,
  "enabled": true,
  "memo": "NIPA 알림마당 사업공고 수집"
}
```

### 오류

| 상태 | 조건 |
| --- | --- |
| `400` | 대상 이름, URL, 최대 페이지 수가 유효하지 않음 |
| `401` | 인증 토큰 없음 또는 유효하지 않음 |
| `403` | 관리자 역할이 아님 |

## 11. `GET /api/collections/runs`

최근 수집 로그를 조회한다. 관리자만 호출할 수 있다.

### Query

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| `source` | string | 아니오 | 출처 이름. 없으면 기본값 `스마트공장` |

### Response

```json
{
  "items": [
    {
      "id": "uuid",
      "source": "스마트공장",
      "started_at": "2026-06-25T09:00:00+09:00",
      "finished_at": "2026-06-25T09:00:10+09:00",
      "status": "SUCCESS",
      "found_count": 55,
      "new_count": 2,
      "status_changed_count": 1,
      "error_message": null
    }
  ]
}
```

## 12. `POST /api/collections/run`

전체 또는 대상별 수집을 실행한다.

### 권한

- `Authorization: Bearer <admin access token>`
- 또는 `Authorization: Bearer <COLLECTION_SECRET>`

### Request

요청 본문이 비어 있거나 `source`가 없으면 활성화된 모든 수집 대상을 실행한다.

```json
{}
```

`source`가 있으면 해당 수집 대상만 실행한다.

```json
{
  "source": "NIPA"
}
```

### Response

전체 수집 실행 응답:

```json
{
  "collection_runs": [
    {
      "id": "uuid",
      "source": "NIPA",
      "started_at": "2026-06-25T09:00:00+09:00",
      "finished_at": "2026-06-25T09:00:10+09:00",
      "status": "SUCCESS",
      "found_count": 10,
      "new_count": 1,
      "status_changed_count": 0,
      "error_message": null
    }
  ]
}
```

대상별 실행 응답:

```json
{
  "collection_run": {
    "id": "uuid",
    "source": "NIPA",
    "started_at": "2026-06-25T09:00:00+09:00",
    "finished_at": "2026-06-25T09:00:10+09:00",
    "status": "SUCCESS",
    "found_count": 10,
    "new_count": 1,
    "status_changed_count": 0,
    "error_message": null
  },
  "collection_runs": [
    {
      "id": "uuid",
      "source": "NIPA",
      "started_at": "2026-06-25T09:00:00+09:00",
      "finished_at": "2026-06-25T09:00:10+09:00",
      "status": "SUCCESS",
      "found_count": 10,
      "new_count": 1,
      "status_changed_count": 0,
      "error_message": null
    }
  ]
}
```

### 오류

| 상태 | 조건 |
| --- | --- |
| `401` | 인증 토큰 없음 또는 유효하지 않음 |
| `403` | 관리자 역할이 아님 |
| `500` | 수집 실행 중 처리되지 않은 오류 |
