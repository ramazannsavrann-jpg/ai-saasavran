set session_replication_role = replica;
update public.fields set crop='Patlıcan' where id='f1000000-0000-0000-0000-000000000004';
update public.fields set crop='Kabak' where id='f1000000-0000-0000-0000-000000000003';
-- bugünkü planlar: Mehmet, Osman, Ayşe(→Zeynep), Hüseyin(→Zeynep taslak yerine eski)
update public.fertilization_plans set farmer_id='fa000000-0000-0000-0000-000000000005', field_id='f1000000-0000-0000-0000-000000000005', crop='Biber' where id='9a000000-0000-0000-0000-000000000002';
update public.fertilization_plans set crop='Patlıcan' where id='9a000000-0000-0000-0000-000000000001';
update public.fertilization_plans set farmer_id='fa000000-0000-0000-0000-000000000000', field_id='f1000000-0000-0000-0000-000000000009', crop='Hıyar' where id='9a000000-0000-0000-0000-000000000003';
insert into public.fields (id, dealer_id, farmer_id, name, crop, area_decare, latitude, longitude, location_set_at) values ('f1000000-0000-0000-0000-000000000009','d0000000-0000-0000-0000-000000000001','fa000000-0000-0000-0000-000000000000','Yol Üstü Sera','Hıyar',4,36.3655,30.2850,now()-interval '60 days') on conflict do nothing;
do $$ declare r record; begin for r in select * from (values ('0','14:20'),('1','11:45'),('2','10:10'),('3','15:05')) v(i,t) loop
 update public.fertilization_plans set created_at=(current_date + r.t::time) at time zone 'Europe/Istanbul' where id=('9a000000-0000-0000-0000-00000000000'||r.i)::uuid;
 update public.plan_versions set created_at=(current_date + r.t::time) at time zone 'Europe/Istanbul', sent_at=case when sent_at is not null then (current_date + r.t::time) at time zone 'Europe/Istanbul' end, whatsapp_shared_at=case when whatsapp_shared_at is not null then (current_date + r.t::time) at time zone 'Europe/Istanbul' end where plan_id=('9a000000-0000-0000-0000-00000000000'||r.i)::uuid;
end loop; end $$;
delete from public.visits where visited_at > now()-interval '40 days';
insert into public.visits (dealer_id, field_id, visited_at, visited_by) select 'd0000000-0000-0000-0000-000000000001', ('f1000000-0000-0000-0000-00000000000'||f)::uuid, now()-make_interval(days=>d)-interval '9 hours', (select user_id from public.dealer_members where role=r limit 1) from (values (0,0,'owner'),(9,2,'employee'),(1,8,'owner'),(2,30,'owner'),(4,0,'employee'),(5,5,'employee')) v(f,d,r);
delete from public.pesticide_cards; delete from public.pesticide_dataset;
insert into public.pesticide_cards(registration_id,trade_name,active_ingredient,crop,crop_group,pests,harvest_min,harvest_max,bumblebee_kind,bumblebee_days,search_text) values (1,'ÖRNEK İLAÇ A','Örnek etkili madde','Domates (Sera)','domates','{Yeşilkurt}',7,7,'remove',3,'ornek'),(2,'ÖRNEK İLAÇ B','Örnek etkili madde','Domates (Sera)','domates','{Külleme}',3,3,'close',1,'ornek');
insert into public.pesticide_dataset(source_date,card_count,bumblebee_count) values (current_date,2,2);
set session_replication_role = origin;
