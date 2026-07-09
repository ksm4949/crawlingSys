update collection_targets
set
  source = '스마트공장',
  name = '스마트공장',
  updated_at = now()
where source = 'SMART_FACTORY'
  and not exists (
    select 1
    from collection_targets
    where source = '스마트공장'
  );

update collection_targets
set
  enabled = false,
  updated_at = now()
where source = 'SMART_FACTORY';

insert into collection_targets (source, name, list_url, max_pages, enabled, memo)
values
  (
    '스마트공장',
    '스마트공장',
    'https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc',
    20,
    true,
    '스마트공장 사업공고 수집'
  ),
  (
    'NIPA',
    'NIPA 사업공고',
    'https://www.nipa.kr/home/2-2',
    20,
    true,
    'NIPA 알림마당 사업공고 수집'
  )
on conflict (source) do update
set
  name = excluded.name,
  list_url = excluded.list_url,
  max_pages = excluded.max_pages,
  enabled = excluded.enabled,
  memo = excluded.memo,
  updated_at = now();
