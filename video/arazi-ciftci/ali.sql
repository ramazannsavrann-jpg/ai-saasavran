set session_replication_role = replica;
delete from public.fields where id::text like '%a1' or id::text like '%a2'; delete from public.farmers where id::text like '%a0';
insert into public.farmers (id,dealer_id,full_name,phone,village,district) values ('fa000000-0000-0000-0000-0000000000a0','d0000000-0000-0000-0000-000000000001','Ali Yılmaz','0500 000 00 10','Mavikent','Kumluca');
insert into public.fields (id,dealer_id,farmer_id,name,crop,area_decare,latitude,longitude,location_set_at) values
('f1000000-0000-0000-0000-0000000000a1','d0000000-0000-0000-0000-000000000001','fa000000-0000-0000-0000-0000000000a0','Yeni Sera','Domates',5,36.3601,30.2871,now()-interval '60 days'),
('f1000000-0000-0000-0000-0000000000a2','d0000000-0000-0000-0000-000000000001','fa000000-0000-0000-0000-0000000000a0','Alt Sera','Biber',3,36.3611,30.2881,now()-interval '60 days');
do $$ declare r record; e uuid; o uuid; vid uuid; sid uuid; it jsonb; s jsonb; n int; k int; t timestamptz; vn int;
begin
 select user_id into e from public.dealer_members where role='employee' limit 1; select user_id into o from public.dealer_members where role='owner' limit 1;
 for r in select * from (values
  ('a1','a1','Domates',0,'10:20',1,'active','40 dakika su verin.','[[["16-8-24",2.5],["20-10-20",2]],[["18-18-18",2]]]'),
  ('a2','a2','Biber',0,'09:40',2,'active',null,'[[["20-10-20",3]],[["16-8-24",2]]]'),
  ('a3','a1','Domates',14,'11:15',1,'active',null,'[[["20-20-20",1.5]],[["20-10-20",2]]]'),
  ('a4','a2','Biber',16,'15:30',1,'active',null,'[[["18-18-18",2]]]'),
  ('a5','a1','Domates',9,'16:05',1,'cancelled',null,'[[["20-10-20",4]]]')) x(p,f,crop,ago,tm,ver,st,note,items) loop
  t:=((current_date-r.ago)+r.tm::time) at time zone 'Europe/Istanbul';
  insert into public.fertilization_plans(id,dealer_id,farmer_id,field_id,crop,status,cancelled_at,cancelled_by,created_by,created_at,updated_at) values (('9a000000-0000-0000-0000-0000000000'||r.p)::uuid,'d0000000-0000-0000-0000-000000000001','fa000000-0000-0000-0000-0000000000a0',('f1000000-0000-0000-0000-0000000000'||r.f)::uuid,r.crop,r.st,case when r.st='cancelled' then t+interval '2 hours' end,case when r.st='cancelled' then o end,o,t,t);
  for vn in 1..r.ver loop
   vid:=gen_random_uuid(); insert into public.plan_versions(id,dealer_id,plan_id,version_no,note,locked_at,sent_at,created_by,created_at,updated_at) values (vid,'d0000000-0000-0000-0000-000000000001',('9a000000-0000-0000-0000-0000000000'||r.p)::uuid,vn,r.note,t,t,o,t,t);
   insert into public.plan_shares(dealer_id,plan_id,version_id,channel,shared_by,shared_at) values ('d0000000-0000-0000-0000-000000000001',('9a000000-0000-0000-0000-0000000000'||r.p)::uuid,vid,'app',o,t);
   n:=0; for s in select * from jsonb_array_elements(r.items::jsonb) loop n:=n+1; sid:=gen_random_uuid();
    insert into public.plan_stages(id,dealer_id,version_id,stage_no) values (sid,'d0000000-0000-0000-0000-000000000001',vid,n);
    k:=0; for it in select * from jsonb_array_elements(s) loop k:=k+1;
     insert into public.plan_items(dealer_id,version_id,stage_id,position,product_id,product_name,dose_per_decare,unit) values ('d0000000-0000-0000-0000-000000000001',vid,sid,k,(select id from public.products where dealer_id is null and display_name=it->>0 limit 1),it->>0,(it->>1)::numeric,'kg'); end loop; end loop; end loop; end loop; end $$;
set session_replication_role = origin;
