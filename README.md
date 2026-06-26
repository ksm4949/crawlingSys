# crawlingSys

사업공고 크롤링 모니터링 MVP입니다. `docs` 아래 기획 문서를 기준으로 Next.js, Supabase, HTTP 크롤러, 대시보드, Vercel Cron을 구성했습니다.

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`에는 다음 값을 설정합니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
COLLECTION_SECRET=
SMART_FACTORY_URL=https://www.smart-factory.kr/
SMART_FACTORY_MAX_PAGES=20
```

Supabase에는 `supabase/migrations/001_init.sql`을 적용합니다.

## Commands

```bash
npm test
npm run lint
npm run build
```

## Notes

- `POST /api/collections/run`은 `COLLECTION_SECRET`이 설정되어 있으면 `Authorization: Bearer {COLLECTION_SECRET}`를 요구합니다.
- `SUPABASE_SERVICE_ROLE_KEY`가 없으면 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`를 서버 연결 키로 사용합니다. 실제 운영에서는 서버 전용 secret/service 키를 권장합니다.
- `SMART_FACTORY_URL`은 환경변수로 교체할 수 있습니다. 현재 기본값은 메인 페이지의 공고소식 영역을 Playwright fallback으로 렌더링해 수집합니다.
- `SMART_FACTORY_MAX_PAGES`는 스마트공장 목록 API의 최대 수집 페이지 수입니다. 기본값은 20이며 현재 접수중/접수예정 전체를 커버합니다.
