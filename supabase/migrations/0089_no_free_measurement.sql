-- 0089 (22 Aralık 2026, sahip kararı): ücretsiz ölçüm tamamen kalktı. Hesap açmak ve soru hazırlamak serbest; ölçüm için paket gerekir.
-- Aramasız Gemini cevabı küçük işletmelerde yanıltıcı "yok" sonucu veriyordu. Eski ölçümler ve raporlar durur.
alter table plans drop constraint if exists plans_monthly_runs_check;
alter table plans add constraint plans_monthly_runs_check check (monthly_runs is null or monthly_runs >= 0);
update plans set monthly_runs = 0 where id = 'free';

-- Paketsiz alanda ölçüm isteği anlaşılır bir cümleyle reddedilir (request_run'daki "hakkınız doldu (0 / ay)" yerine).
create or replace function require_plan_for_run() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.data_origin <> 'simulated' and new.status = 'queued'
     and exists (select 1 from workspaces w join plans p on p.id = w.plan
                  where w.id = new.workspace_id and w.plan = 'free' and w.kind in ('business', 'agency') and p.monthly_runs = 0) then
    raise exception 'Ölçüm için bir paket gerekir. Paketinizi seçince ölçümü başlatabilirsiniz.';
  end if;
  return new;
end $$;
revoke all on function require_plan_for_run() from public;
drop trigger if exists runs_require_plan on runs;
create trigger runs_require_plan before insert on runs for each row execute function require_plan_for_run();

-- Üye olmadan ücretsiz kontrol kapandı: kayıt ve Gemini hakkı ayrılmaz.
create or replace function reserve_free_check(
  p_ip_hash text, p_lang text, p_brand text, p_category text, p_city text, p_calls int, p_daily_limit int
) returns text language sql security definer set search_path = public as $$ select 'closed'::text $$;
