-- 1 Aralık denetimi: ücretsiz kontrolde Gemini hiç cevap vermezse (total boş kalır) kayıt yine "kişi başına 2" ve "günde 80" sınırına
-- sayılıyordu: kullanıcı hiçbir sonuç görmeden hakkını kaybediyordu. Artık yalnız sonuçlanmış kontroller ve son 10 dakikada başlamış
-- (hâlâ sürebilecek) kontroller sayılır; böylece aynı anda çok istekle sınır aşılamaz.
create or replace function reserve_free_check(
  p_ip_hash text, p_lang text, p_brand text, p_category text, p_city text, p_calls int, p_daily_limit int
) returns text language plpgsql security definer set search_path = public as $$
declare used int; new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('free_check'));
  if (select count(*) from free_checks where ip_hash = p_ip_hash and created_at > now() - interval '30 days'
        and (total > 0 or created_at > now() - interval '10 minutes')) >= 2 then
    return 'person_limit';
  end if;
  if (select count(*) from free_checks where created_at >= current_date and (total > 0 or created_at > now() - interval '10 minutes')) >= 80 then return 'daily_limit'; end if;
  insert into provider_daily_usage(provider, day, calls) values ('gemini', current_date, 0) on conflict do nothing;
  update provider_daily_usage set calls = calls + p_calls
   where provider = 'gemini' and day = current_date and calls + p_calls <= p_daily_limit
   returning calls into used;
  if used is null then return 'daily_limit'; end if;
  insert into free_checks (ip_hash, lang, brand, category, city) values (p_ip_hash, p_lang, p_brand, p_category, nullif(p_city, ''))
    returning id into new_id;
  return 'ok:' || new_id;
end $$;
revoke all on function reserve_free_check(text, text, text, text, text, int, int) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function reserve_free_check(text, text, text, text, text, int, int) from anon, authenticated;
  end if;
end $$;
