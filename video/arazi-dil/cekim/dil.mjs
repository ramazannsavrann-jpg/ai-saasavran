import { execSync } from 'node:child_process';import {D as DD} from './veri.mjs';const LG=process.argv[2],D=DD[LG];
const sql=q=>execSync('docker exec -i supabase_db_savran-arazi-takip psql -U postgres -qAt -v ON_ERROR_STOP=1',{input:q}).toString().trim();
if(LG==='tr')process.exit();
const e=s=>s.replace(/'/g,"''");const F=i=>`fa000000-0000-0000-0000-00000000000${i}`,FI=i=>`f1000000-0000-0000-0000-00000000000${i}`;
// TR'deki iğne yerleşimi aynı kalsın: Kumluca merkezine göre kaydır
const off={0:[36.3702,30.2905],1:[36.3790,30.2790],2:[36.3850,30.3010],3:[36.3735,30.3080],4:[36.3620,30.3035],5:[36.3590,30.2795],9:[36.3655,30.2850]};
let q=`set session_replication_role=replica;update public.dealers set name='${e(D.dealer)}',country='${D.cc}',phone=null,city='${D.city}',district=null;
update public.profiles set full_name='${e(D.own)}' where id=(select user_id from dealer_members where role='owner');update public.profiles set full_name='${e(D.emp)}' where id=(select user_id from dealer_members where role='employee');`;
D.f.forEach((n,i)=>q+=`update public.farmers set full_name='${e(n)}',village='${e(D.v[i])}',district='${D.city}',phone='${D.ph(i+1)}' where id='${F(i)}';`);
[0,1,2,3,4,5,9].forEach((i,k)=>q+=`update public.fields set name='${e(D.a[k])}',crop='${D.cr[k]}',area_decare=${D.ar[k].toFixed(3)},latitude=${D.c[0]+(off[i][0]-36.3702)*Math.cos(D.c[0]*Math.PI/180)/Math.cos(36.3702*Math.PI/180)},longitude=${D.c[1]+off[i][1]-30.2905} where id='${FI(i)}';`);
q+=`update public.fertilization_plans p set crop=f.crop from public.fields f where f.id=p.field_id;`;q+=`delete from public.visits where visited_at>now()-interval '45 days';insert into public.visits (dealer_id,field_id,visited_at,visited_by) select 'd0000000-0000-0000-0000-000000000001',('f1000000-0000-0000-0000-00000000000'||f)::uuid,now()-make_interval(days=>d)-interval '1 minute',(select user_id from public.dealer_members where role=r limit 1) from (values (0,0,'owner'),(9,2,'employee'),(1,8,'owner'),(2,30,'owner'),(4,0,'employee'),(5,5,'employee')) v(f,d,r);
do $$ declare r record; d date:=(now() at time zone 'Europe/Istanbul')::date; begin for r in select * from (values ('0','14:20'),('1','11:45'),('2','10:10'),('3','15:05')) v(i,t) loop
update public.fertilization_plans set created_at=(d+r.t::time) at time zone 'Europe/Istanbul' where id=('9a000000-0000-0000-0000-00000000000'||r.i)::uuid;
update public.plan_versions set created_at=(d+r.t::time) at time zone 'Europe/Istanbul',sent_at=case when sent_at is not null then (d+r.t::time) at time zone 'Europe/Istanbul' end,whatsapp_shared_at=case when whatsapp_shared_at is not null then (d+r.t::time) at time zone 'Europe/Istanbul' end where plan_id=('9a000000-0000-0000-0000-00000000000'||r.i)::uuid;end loop;end $$;
update public.plan_shares s set shared_at=coalesce(v.sent_at,v.whatsapp_shared_at) from public.plan_versions v where v.plan_id=s.plan_id and v.plan_id::text ~ '^9a.*000[012]$';
update public.plan_versions set note='${e(D.note)}' where note is not null;`;
const ids=sql("select i.id||'|'||i.unit from plan_items i join plan_stages s on s.id=i.stage_id join plan_versions v on v.id=i.version_id where v.plan_id::text ~ '^9a000000-0000-0000-0000-00000000000[0123]$' order by v.plan_id,s.stage_no,i.position").split('\n');
ids.forEach((x,k)=>{const[id,u]=x.split('|');q+=`update public.plan_items set dose_per_decare=${(u==='L'?D.q[k]*D.lp:D.d(D.q[k])).toFixed(3)} where id='${id}';`});
sql(q+"set session_replication_role=origin;");

sql(`delete from public.seasons;`);
