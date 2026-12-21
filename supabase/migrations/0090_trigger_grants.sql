-- 0088/0089 tetikleyici fonksiyonları yalnız tetikleyicide çalışır; ziyaretçi ve kullanıcı doğrudan çağıramaz (güvenlik denetimi).
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function reopen_quota_paused() from anon, authenticated;
    revoke all on function require_plan_for_run() from anon, authenticated;
  end if;
end $$;
revoke all on function reopen_quota_paused() from public;
revoke all on function require_plan_for_run() from public;
