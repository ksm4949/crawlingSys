update announcements
set source = '스마트공장'
where source = 'SMART_FACTORY';

update collection_runs
set source = '스마트공장'
where source = 'SMART_FACTORY';

update collection_targets
set name = '스마트공장'
where source = 'SMART_FACTORY';

alter table announcements
alter column source set default '스마트공장';

alter table collection_runs
alter column source set default '스마트공장';
