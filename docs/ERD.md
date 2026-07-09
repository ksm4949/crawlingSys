# ERD

이 ERD는 현재 Supabase migrations와 애플리케이션 타입을 기준으로 작성한다.

## 가정

- 공고 중복 판단은 `detail_url` 기준이다.
- `source`는 수집 대상의 표시 이름 또는 식별자이며 기본값은 `스마트공장`이다.
- `collection_runs.source`와 `announcements.source`는 `collection_targets.source`를 논리적으로 참조한다.
- Supabase Auth 사용자는 `auth.users`에 저장되고, 애플리케이션 표시 정보와 역할은 `user_profiles`에 저장한다.
- 사용자별 관심 공고와 메모는 `user_favorite_announcements`에 저장한다.
- `support_amount_text`는 현재 모델에서 제거되었다.

## Mermaid

```mermaid
erDiagram
    AUTH_USER ||--|| USER_PROFILE : "has"
    AUTH_USER ||--o{ USER_FAVORITE_ANNOUNCEMENT : "saves"
    ANNOUNCEMENT ||--o{ USER_FAVORITE_ANNOUNCEMENT : "is saved as"
    COLLECTION_TARGET ||--o{ COLLECTION_RUN : "runs by source"
    COLLECTION_TARGET ||--o{ ANNOUNCEMENT : "collects by source"

    AUTH_USER {
        uuid id PK "Supabase auth user id"
        string email "login email"
    }

    USER_PROFILE {
        uuid user_id PK "references auth.users"
        string email "profile email"
        string name "display name"
        string role "admin, user"
        datetime created_at "DB created at"
        datetime updated_at "DB updated at"
    }

    ANNOUNCEMENT {
        uuid id PK "internal identifier"
        string source "source name, default 스마트공장"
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
        string source "target source"
        datetime started_at "collection started at"
        datetime finished_at "collection finished at"
        string status "SUCCESS, FAILED"
        int found_count "found announcement count"
        int new_count "new announcement count"
        int status_changed_count "status changed announcement count"
        string error_message "failure reason"
    }

    COLLECTION_TARGET {
        string source PK "target source"
        string name "display name"
        string list_url "list page URL"
        int max_pages "maximum pages"
        boolean enabled "enabled flag"
        string memo "admin memo"
        datetime created_at "DB created at"
        datetime updated_at "DB updated at"
    }

    USER_FAVORITE_ANNOUNCEMENT {
        uuid user_id PK "references auth.users"
        uuid announcement_id PK "references announcements"
        string memo "user memo"
        datetime created_at "DB created at"
    }
```

## 제약 조건

| 대상 | 제약 |
| --- | --- |
| `ANNOUNCEMENT.detail_url` | 같은 상세 URL은 같은 공고로 판단하므로 유니크해야 한다. |
| `ANNOUNCEMENT.normalized_status` | `OPEN`, `UPCOMING`, `CLOSED` 중 하나여야 한다. |
| `COLLECTION_RUN.status` | `SUCCESS`, `FAILED` 중 하나여야 한다. |
| `COLLECTION_TARGET.source` | 수집 대상 식별자이며 기본 키다. |
| `COLLECTION_TARGET.max_pages` | 1 이상이어야 한다. |
| `USER_PROFILE.user_id` | `auth.users.id`를 참조하며 사용자 삭제 시 함께 삭제된다. |
| `USER_PROFILE.role` | `admin`, `user` 중 하나여야 한다. |
| `USER_FAVORITE_ANNOUNCEMENT.user_id` | `auth.users.id`를 참조하며 사용자 삭제 시 함께 삭제된다. |
| `USER_FAVORITE_ANNOUNCEMENT.announcement_id` | `announcements.id`를 참조하며 공고 삭제 시 함께 삭제된다. |
| `USER_FAVORITE_ANNOUNCEMENT` | `(user_id, announcement_id)` 복합 기본 키로 같은 사용자의 중복 즐겨찾기를 막는다. |
| `ANNOUNCEMENT.first_seen_at` | 신규 저장 시 설정한다. |
| `ANNOUNCEMENT.last_seen_at` | 신규 저장 및 기존 공고 갱신 시 설정한다. |
| `ANNOUNCEMENT.status_changed_at` | 기존 공고의 표준 상태가 변경될 때 설정 또는 갱신한다. |

## 기본 수집 대상

| source | name | list_url | enabled |
| --- | --- | --- | --- |
| `스마트공장` | 스마트공장 | `https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc` | true |
| `NIPA` | NIPA 사업공고 | `https://www.nipa.kr/home/2-2` | true |
