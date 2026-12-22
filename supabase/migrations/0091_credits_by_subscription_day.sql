-- 0091 (22 Aralık, sahibin kararı): yanıt hakkı ayın 1'inde değil abonelik gününde yenilenir.
-- Neden: 20 Aralık'ta alan müşteri 1 Ocak'ta ikinci kez hak alıyor, tek ödemeyle iki aylık maliyet çıkabiliyordu.
-- Dönem, ödenen dönemin sonundan (current_period_end) geriye sayılır. Yenileme ödemesi işlenmeden yeni hak açılmaz:
-- dönem sonu geçtiyse (ödeme gecikti) eski dönem sürer. Apple/Google yenilemeyi 24 saat önce işlerse yeni dönem günü gelince başlar.
-- Dönem sonu bilinmeyen alanlar (Growth Lab, elle verilen süresiz paket) takvim ayıyla sayılır.
-- Önceki dönem saklanır: (1) dönem ortasında paket yükseltmede (Apple/Google yeni dönem başlatır) eski dönemin harcaması eski dönem
-- bitene kadar düşülür, art arda yükseltmeyle bedava hak birikmez; (2) 31'inde başlayan abonelikte kısa ay kayması düzelir.
alter table workspaces add column if not exists credit_prev_start timestamptz;
alter table workspaces add column if not exists credit_prev_end timestamptz;

create or replace function credit_period_start(p_workspace uuid) returns timestamptz
language plpgsql stable security definer set search_path = public as $$
declare w record; s timestamptz; k int := 1;
begin
  select current_period_end e, credit_prev_start ps, credit_prev_end pe into w from workspaces where id = p_workspace and is_subscribed(id);
  if w.e is null then return date_trunc('month', now()); end if;
  while w.e - make_interval(months => k) > now() and k < 1200 loop k := k + 1; end loop;
  s := w.e - make_interval(months => k);
  if w.pe > now() and w.ps < s then return w.ps; end if;
  if w.pe <= now() and w.pe > s and w.pe - s < interval '4 days' then return w.pe; end if;
  return s;
end $$;

-- Hakların yenileneceği an. Ödeme gecikmesinde geçmişte kalmasın diye en az 1 gün sonrası.
create or replace function credit_period_end(p_workspace uuid) returns timestamptz
language plpgsql stable security definer set search_path = public as $$
declare e timestamptz; k int := 1;
begin
  select current_period_end into e from workspaces where id = p_workspace and is_subscribed(id);
  if e is null then return date_trunc('month', now()) + interval '1 month'; end if;
  while e - make_interval(months => k) > now() and k < 1200 loop k := k + 1; end loop;
  return greatest(e - make_interval(months => k - 1), now() + interval '1 day');
end $$;

create or replace function remember_credit_period() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.plan = 'free' then
    new.credit_prev_start := null; new.credit_prev_end := null;
  elsif new.current_period_end is distinct from old.current_period_end and old.current_period_end is not null and is_subscribed(old.id) then
    new.credit_prev_start := credit_period_start(old.id); new.credit_prev_end := old.current_period_end;
  end if;
  return new;
end $$;
drop trigger if exists workspaces_credit_period on workspaces;
create trigger workspaces_credit_period before update on workspaces for each row execute function remember_credit_period();

-- Takvim ayına bakan fonksiyonlar yalnız tarih sınırı değişerek yeniden kurulur; yetkileri aynı kalır.
-- schedule_weekly_runs (abone olmayan yol) ve runs_this_month (ücretsiz paket) takvim ayında kalır.
do $$
declare x record; d text; y text;
begin
  for x in select * from (values
    ('my_engines(uuid)',                 'w.id',        2),
    ('set_workspace_engines(uuid,text[])', 'p_workspace', 1),
    ('quota_extra_credits(uuid)',        'p_workspace', 1),
    ('quota_status(uuid)',               'p_workspace', 1),
    ('request_run(uuid,boolean)',        'w.id',        1),
    ('reserve_engine_call(uuid,text,billing_tier,numeric,integer)', 'p_workspace', 1),
    ('workspace_usage(uuid)',            'w.id',        3),
    ('paid_budget(uuid)',                'w.id',        1),
    ('grant_quota_pack(text,text,uuid,uuid,text)', 'p_workspace', 1),
    ('record_aux_call(uuid,uuid,text,text,text,integer,integer,numeric)', 'p_workspace', 1),
    ('resume_quota_paused()',            'id',          1)
  ) as v(imza, alan, adet) loop
    d := pg_get_functiondef(('public.' || x.imza)::regprocedure);
    if (length(d) - length(replace(d, 'date_trunc(''month'', now())', ''))) / length('date_trunc(''month'', now())') <> x.adet then
      raise exception '0091: % beklenen biçimde değil', x.imza;
    end if;
    y := replace(d, '(date_trunc(''month'', now()) + interval ''1 month'')::date', 'credit_period_end(' || x.alan || ')::date');
    y := replace(y, 'date_trunc(''month'', now()) + interval ''1 month''', 'credit_period_end(' || x.alan || ')');
    y := replace(y, 'date_trunc(''month'', now())', 'credit_period_start(' || x.alan || ')');
    y := replace(y, 'bu ay % hakkınız kaldı. Hakkınız yeni ay başında yenilenir.', '% hakkınız kaldı. Hakkınız abonelik gününüzde yenilenir.');
    execute y;
  end loop;
end $$;

revoke all on function credit_period_start(uuid) from public;
revoke all on function credit_period_end(uuid) from public;
revoke all on function remember_credit_period() from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function credit_period_start(uuid) from anon, authenticated;
    revoke all on function credit_period_end(uuid) from anon, authenticated;
    revoke all on function remember_credit_period() from anon, authenticated;
  end if;
end $$;
