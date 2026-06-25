# ERD

이 ERD는 `PRD.md`, `기능명세서.md`, `데이터흐름도.md`, `권한정책.md`의 MVP 데이터 명세를 기준으로 작성한다.

## 가정

- MVP에서 실제 저장 대상으로 명시된 데이터는 공고와 수집 실행 이력이다.
- `source`는 초기값 `SMART_FACTORY`를 사용하는 사이트 코드이며, 별도 출처 테이블은 문서에 정의되어 있지 않아 코드값으로 둔다.
- 공고 중복 판단은 `detail_url` 기준이다.
- 수집 실행 이력과 공고 사이에는 문서상 직접 FK가 정의되어 있지 않으므로, `source`와 수집 시각을 통한 논리적 연관으로 표현한다.
- 로그인, 사용자 권한, 변경 이력, 첨부파일, 알림, 관심 키워드는 MVP 제외 범위라 ERD에 포함하지 않는다.

## Mermaid

```mermaid
erDiagram
    COLLECTION_RUN ||--o{ ANNOUNCEMENT : "collects by source"

    ANNOUNCEMENT {
        uuid id PK "internal identifier"
        string source "source site code, initial SMART_FACTORY"
        string title "announcement title"
        string organization "organization or source"
        string raw_status "status text from source site"
        string normalized_status "OPEN, UPCOMING, CLOSED"
        date application_start_date "application start date"
        date application_end_date "application end date"
        string detail_url UK "detail page URL"
        datetime first_seen_at "first collected at"
        datetime last_seen_at "last collected at"
        datetime status_changed_at "status changed at"
        datetime created_at "DB created at"
        datetime updated_at "DB updated at"
    }

    COLLECTION_RUN {
        uuid id PK "internal identifier"
        string source "target source site code"
        datetime started_at "collection started at"
        datetime finished_at "collection finished at"
        string status "SUCCESS, FAILED"
        int found_count "found announcement count"
        int new_count "new announcement count"
        int status_changed_count "status changed announcement count"
        string error_message "failure reason"
    }
```

## 제약 조건

| 대상 | 제약 |
| --- | --- |
| `ANNOUNCEMENT.detail_url` | 같은 상세 URL은 같은 공고로 판단하므로 유니크해야 한다. |
| `ANNOUNCEMENT.normalized_status` | `OPEN`, `UPCOMING`, `CLOSED` 중 하나여야 한다. |
| `COLLECTION_RUN.status` | `SUCCESS`, `FAILED` 중 하나여야 한다. |
| `ANNOUNCEMENT.first_seen_at` | 신규 저장 시 설정한다. |
| `ANNOUNCEMENT.last_seen_at` | 신규 저장 및 기존 공고 갱신 시 설정한다. |
| `ANNOUNCEMENT.status_changed_at` | 기존 공고의 표준 상태가 변경될 때 설정 또는 갱신한다. |

