-- 0088: Aylık yanıt hakkı + motor seçimi (22 Aralık, sahibin kararı). 1 yanıt = 1 sorunun 1 yapay zekâya 1 kez sorulması.
-- Bronz 40 $ (yeni): 175 yanıt, 2 motor · Gümüş 130 $: 800, 3 motor · Altın 250 $: 1.600, 4 motor · Platin 400 $: 2.800, 4 motor.
-- %30 haftalık / %70 istek ayrımı kalktı: tek havuz. Haftalık otomatik ölçüm de elle ölçüm de seçilen motorların her birine
-- her soruyu 1 kez sorar. TruthGuard, ürün doğruluğu ve Google Shopping Gümüş ve üstünde (plans.extras).
alter table plans add column if not exists max_engines int not null default 4 check (max_engines between 1 and 4);
alter table plans add column if not exists extras boolean not null default true;

insert into plans (id, name, price_usd, max_brands, max_prompts_per_brand, max_competitors, monthly_engine_calls, monthly_paid_cap_usd)
values ('bronz', 'Bronz', 40, 1, 40, 3, 175, 8)
on conflict (id) do nothing;
-- Tavanlar: hakkın tamamı en pahalı motorla (ölçülen p90 2,2 sent) kullanılsa da yeter; kesintiler sonrası fiyatın altında kalır.
update plans set max_engines = 2, extras = false, weekly_share = 1, max_members = 1 where id = 'bronz';
update plans set max_engines = 3, weekly_share = 1, monthly_engine_calls = 800,  max_prompts_per_brand = 100, monthly_paid_cap_usd = 30  where id = 'starter';
update plans set weekly_share = 1, monthly_engine_calls = 1600, max_prompts_per_brand = 100, monthly_paid_cap_usd = 55  where id = 'altin';
update plans set weekly_share = 1, monthly_engine_calls = 2800, max_prompts_per_brand = 100, monthly_paid_cap_usd = 95  where id = 'pro';
update plans set weekly_share = 1, max_prompts_per_brand = 100 where id = 'agency';

-- 0063 kısıtı Bronz'u da kabul etsin (yoksa Bronz abonelik hiç açılamaz)
alter table workspaces drop constraint if exists paid_live_only_lab_or_subscriber;
alter table workspaces add constraint paid_live_only_lab_or_subscriber check (
  not paid_live_allowed or kind = 'growth_lab'
  or (kind in ('business', 'agency') and plan in ('bronz', 'starter', 'altin', 'pro', 'agency') and coalesce(subscription_status, '') in ('active', 'trialing', 'past_due')));

create or replace function is_subscribed(p_workspace uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from workspaces where id = p_workspace and kind in ('business', 'agency')
                 and plan in ('bronz', 'starter', 'altin', 'pro', 'agency') and subscription_status in ('active', 'trialing', 'past_due'));
$$;

create or replace function apply_subscription(
  p_workspace uuid, p_plan text, p_status text, p_subscription text, p_customer text, p_period_end timestamptz
) returns text language plpgsql security definer set search_path = public as $$
declare w record; active boolean := p_status in ('active', 'trialing', 'past_due');
begin
  select * into w from workspaces where id = p_workspace for update;
  if not found then return 'workspace_not_found'; end if;
  if w.kind not in ('business', 'agency') then return 'not_customer_workspace'; end if;
  if p_plan not in ('bronz', 'starter', 'altin', 'pro', 'agency') then return 'unknown_plan'; end if;
  -- Eski bir aboneliğin iptal olayı, alanın yeni aktif aboneliğini geri almasın
  if w.paddle_subscription_id is not null and w.paddle_subscription_id <> p_subscription
     and w.subscription_status in ('active', 'trialing', 'past_due') and not active then
    return 'stale_event';
  end if;
  -- Alan şu an mağaza (Google Play) aboneliğiyle ödüyorsa, eski Paddle aboneliğinin pasif olayı onu düşürmesin
  if not active and w.billing_source <> 'paddle' and w.subscription_status in ('active', 'trialing', 'past_due') then
    return 'other_billing_source';
  end if;
  -- Alanda yenilenecek mağaza aboneliği var: Paddle'a geçirme (iki yerden ücret). Kaydet; sahibi Paddle ödemesini iade eder.
  if active and exists (select 1 from store_subscriptions s where s.workspace_id = p_workspace and store_sub_renewing(s)) then
    insert into billing_conflicts (workspace_id, source, reference, detail)
    values (p_workspace, 'paddle', p_subscription, jsonb_build_object('plan', p_plan, 'status', p_status, 'customer', p_customer, 'period_end', p_period_end))
    on conflict (source, reference) do update set last_at = now(), hits = billing_conflicts.hits + 1, detail = excluded.detail;
    return 'store_subscription_active';
  end if;
  update workspaces set
    plan = case when active then p_plan else 'free' end,
    subscription_status = p_status,
    paddle_subscription_id = p_subscription,
    billing_source = case when active then 'paddle' else billing_source end,
    paddle_customer_id = coalesce(p_customer, paddle_customer_id),
    current_period_end = p_period_end,
    paid_live_allowed = active,
    status = case when active and status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap') then 'active' else status end,
    paused_reason = case when active and status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap') then null else paused_reason end
  where id = p_workspace;
  return 'ok';
end $$;

create or replace function admin_set_plan(p_workspace uuid, p_plan text, p_until date default null) returns text
language plpgsql security definer set search_path = public as $$
declare w record;
begin
  if not is_platform_admin() then raise exception 'Yetki yok'; end if;
  select * into w from workspaces where id = p_workspace for update;
  if not found then raise exception 'Çalışma alanı bulunamadı'; end if;
  if w.kind not in ('business', 'agency') then raise exception 'Yalnız müşteri çalışma alanlarına paket verilebilir'; end if;
  if w.paddle_subscription_id is not null and w.subscription_status in ('active', 'trialing', 'past_due') then
    raise exception 'Bu alanın ücretli (Paddle) aboneliği var; paketi abonelikten yönetilir';
  end if;
  if p_until is not null and p_until < current_date then raise exception 'Bitiş tarihi geçmişte olamaz'; end if;
  if p_plan = 'free' then
    update workspaces set plan = 'free', subscription_status = null, paid_live_allowed = false, comped = false, comped_until = null where id = p_workspace;
  elsif p_plan in ('bronz', 'starter', 'altin', 'pro', 'agency') then
    update workspaces set plan = p_plan, subscription_status = 'active', paid_live_allowed = true, comped = true, comped_until = p_until,
      status = case when status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap') then 'active' else status end,
      paused_reason = case when status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap') then null else paused_reason end
    where id = p_workspace;
  else
    raise exception 'Bilinmeyen paket: %', p_plan;
  end if;
  insert into admin_log (admin_id, workspace_id, action, detail)
    values (auth.uid(), p_workspace, 'set_plan', jsonb_build_object('from', w.plan, 'to', p_plan, 'until', p_until));
  return 'ok';
end $$;

create or replace function store_plan_for(p_product text) returns text language sql immutable as $$
  select case p_product when 'bronz' then 'bronz' when 'gumus' then 'starter' when 'altin' then 'altin' when 'platin' then 'pro' else null end;
$$;

create or replace function apply_store_subscription(
  p_platform text, p_token text, p_workspace uuid, p_user uuid, p_product text, p_state text,
  p_expiry timestamptz, p_auto boolean, p_order text, p_linked text default null
) returns text language plpgsql security definer set search_path = public as $$
declare w record; pl text := store_plan_for(p_product); act boolean; known record; best record;
begin
  if pl is null then return 'unknown_product'; end if;
  -- Önce alan kilitlenir, token sonra okunur: aynı yeni token'ın eşzamanlı iki doğrulamasında ikincisi ilkinin kaydını görür
  select * into w from workspaces where id = p_workspace for update;
  if not found then return 'workspace_not_found'; end if;
  select * into known from store_subscriptions where purchase_token = p_token;
  -- Token ilk kez geliyorsa: satın alan kullanıcı alanın düzenleyicisi olmalı (yenilemelerde token bilinir)
  if not found then
    if p_linked is not null and exists (select 1 from store_subscriptions where purchase_token = p_linked and workspace_id = p_workspace) then
      null; -- paket değişikliği: eski token aynı alana aitti
    elsif p_user is null or not exists (select 1 from workspace_members m where m.workspace_id = p_workspace and m.user_id = p_user and m.role in ('owner', 'admin', 'editor')) then
      return 'not_member';
    end if;
  elsif known.workspace_id <> p_workspace then
    return 'token_other_workspace';
  end if;
  if w.kind not in ('business', 'agency') then return 'not_customer_workspace'; end if;
  act := coalesce(p_state in ('SUBSCRIPTION_STATE_ACTIVE', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD')
         or (p_state = 'SUBSCRIPTION_STATE_CANCELED' and p_expiry > now()), false);   -- iptal: dönem sonuna kadar kullanır
  -- Sitede (Paddle) etkin aboneliği olan alana mağazadan ikinci abonelik bağlanmaz
  if act and w.billing_source = 'paddle' and w.subscription_status in ('active', 'trialing', 'past_due') and w.paddle_subscription_id is not null then
    update store_subscriptions set updated_at = now() where purchase_token = p_token;
    return 'already_subscribed_web';
  end if;
  -- Yeni token, bağlı (linked) değil ve alanda yenilenecek (askıdaki dahil) başka mağaza aboneliği var: çift abonelik
  if act and known.purchase_token is null and p_linked is null and exists (
       select 1 from store_subscriptions s where s.workspace_id = p_workspace and s.purchase_token <> p_token and store_sub_renewing(s)) then
    return 'already_subscribed_store';
  end if;
  insert into store_subscriptions (purchase_token, platform, workspace_id, user_id, product_id, plan, state, active, expiry_at, auto_renewing, order_id, linked_token, updated_at)
  values (p_token, p_platform, p_workspace, p_user, p_product, pl, p_state, act, p_expiry, p_auto, p_order, p_linked, now())
  on conflict (purchase_token) do update set product_id = excluded.product_id, plan = excluded.plan, state = excluded.state,
    active = excluded.active, expiry_at = excluded.expiry_at, auto_renewing = excluded.auto_renewing,
    order_id = coalesce(excluded.order_id, store_subscriptions.order_id), updated_at = now();
  -- Ödemesi bekleyen satın alma: kaydedilir, pakete dokunulmaz (tamamlanınca işçi/yeniden doğrulama işler)
  if p_state = 'SUBSCRIPTION_STATE_PENDING' then return 'pending'; end if;
  if p_linked is not null then update store_subscriptions set active = false, updated_at = now() where purchase_token = p_linked; end if;
  -- Paket: alanın etkin mağaza aboneliklerinin en yükseği
  select s.* into best from store_subscriptions s where s.workspace_id = p_workspace and s.active
   order by case s.plan when 'pro' then 4 when 'altin' then 3 when 'starter' then 2 when 'bronz' then 1 else 0 end desc, s.expiry_at desc nulls last limit 1;
  if not found then
    -- Etkin mağaza aboneliği kalmadı: alan şu an bu mağazayla ödüyorsa ücretsize iner; başka yolla (Paddle) ödüyorsa dokunulmaz
    if w.billing_source <> p_platform then return 'ok_not_billing_source'; end if;
    update workspaces set plan = 'free', subscription_status = 'canceled', current_period_end = p_expiry, paid_live_allowed = false
     where id = p_workspace;
    return 'ok';
  end if;
  update workspaces set
    plan = best.plan,
    subscription_status = case when best.state = 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD' then 'past_due' else 'active' end,
    billing_source = p_platform,
    current_period_end = best.expiry_at,
    paid_live_allowed = true,
    status = case when status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap') then 'active' else status end,
    paused_reason = case when status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap') then null else paused_reason end
  where id = p_workspace;
  return 'ok';
end $$;

-- ---------- Motor seçimi ----------
alter table workspaces add column if not exists engines text[];
alter table workspaces add column if not exists engines_changed_at timestamptz;

-- Alanda ölçülecek motorlar: seçim yoksa ya da paket küçüldüyse ilk N motor
create or replace function workspace_engines(p_workspace uuid) returns text[]
language sql stable security definer set search_path = public as $$
  select array(select e from unnest(coalesce(w.engines, array['openai', 'gemini', 'claude', 'perplexity'])) with ordinality as t(e, i)
                where e in ('openai', 'gemini', 'claude', 'perplexity') order by i limit p.max_engines)
    from workspaces w join plans p on p.id = w.plan where w.id = p_workspace;
$$;

create or replace function my_engines(p_workspace uuid) returns table (engines text[], max_engines int, can_change boolean, next_change date)
language sql stable security definer set search_path = public as $$
  select workspace_engines(w.id), p.max_engines,
         is_member(w.id, 'editor') and (w.engines_changed_at is null or w.engines_changed_at < date_trunc('month', now())),
         (date_trunc('month', now()) + interval '1 month')::date
    from workspaces w join plans p on p.id = w.plan
   where w.id = p_workspace and is_member(w.id) and is_subscribed(w.id);
$$;

-- Değişiklik ayda 1 kez: haftalar karşılaştırılabilir kalsın. Yalnız ekleme (paket büyüyünce) her zaman serbest.
create or replace function set_workspace_engines(p_workspace uuid, p_engines text[]) returns text[]
language plpgsql security definer set search_path = public as $$
declare w record; mx int; cur text[]; nw text[];
begin
  if not is_member(p_workspace, 'editor') then raise exception 'Yetki yok'; end if;
  select * into w from workspaces where id = p_workspace for update;
  if not is_subscribed(p_workspace) then raise exception 'Yapay zekâ seçimi ücretli paketlerde'; end if;
  select max_engines into mx from plans where id = w.plan;
  nw := array(select e from unnest(array['openai', 'gemini', 'claude', 'perplexity']) with ordinality as t(e, i) where e = any(p_engines) order by i);
  if coalesce(cardinality(nw), 0) = 0 or cardinality(nw) <> (select count(distinct x) from unnest(p_engines) x) then raise exception 'En az bir geçerli yapay zekâ seçin'; end if;
  if cardinality(nw) > mx then raise exception 'Paketinizde en fazla % yapay zekâ seçilebilir', mx; end if;
  cur := workspace_engines(p_workspace);
  if nw @> cur and cur @> nw then
    update workspaces set engines = nw where id = p_workspace;
    return nw;
  end if;
  if not (nw @> cur) and w.engines_changed_at >= date_trunc('month', now()) then
    raise exception 'Yapay zekâ seçimi ayda 1 kez değiştirilebilir';
  end if;
  update workspaces set engines = nw, engines_changed_at = case when nw @> cur then engines_changed_at else now() end where id = p_workspace;
  return nw;
end $$;

-- Ek özellikler (TruthGuard, ürün doğruluğu, Google Shopping): Gümüş ve üstü + Growth Lab
create or replace function has_extras(p_workspace uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select w.kind = 'growth_lab' or (w.plan <> 'free' and p.extras) from workspaces w join plans p on p.id = w.plan where w.id = p_workspace), false);
$$;

-- Bu ay geçerli ek paketler (Google Play)
create or replace function quota_extra_credits(p_workspace uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(credits), 0)::int from quota_extras
   where workspace_id = p_workspace and expires_at > now() and created_at >= date_trunc('month', now());
$$;

-- ---------- Tek havuz ----------
-- hybrid = alan yanıt hakkıyla çalışıyor (abone). Sütun adları eski uygulama sürümleri için aynı kaldı:
-- manual_cap = toplam hak, manual_used = kullanılan (otomatik + elle), manual_left = kalan.
create or replace function quota_hybrid(p_workspace uuid) returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(is_subscribed(p_workspace), false); $$;

create or replace function quota_status(p_workspace uuid) returns table (
  hybrid boolean, total int, weekly_cap int, weekly_used int, manual_cap int, manual_used int, manual_left int
) language sql stable security definer set search_path = public as $$
  with w as (select w.id, p.monthly_engine_calls + quota_extra_credits(w.id) total, quota_hybrid(w.id) hy
               from workspaces w join plans p on p.id = w.plan where w.id = p_workspace),
  u as (select count(*) filter (where r.trigger is distinct from 'manual')::int wk, count(*)::int al
          from cost_ledger c left join runs r on r.id = c.run_id
         where c.workspace_id = p_workspace and c.task = 'query_engine' and c.created_at >= date_trunc('month', now()))
  select w.hy, w.total, w.total, u.wk, w.total, u.al, greatest(0, w.total - u.al) from w, u;
$$;

create or replace function request_run(p_brand uuid, p_live boolean default false) returns uuid
language plpgsql security definer set search_path = public as $$
declare b record; w record; mr int; t measurement_type; r uuid; np int; live boolean; remaining numeric; budget numeric; q record; need int;
begin
  select * into b from brands where id = p_brand and not is_competitor;
  if not found then raise exception 'Marka bulunamadı'; end if;
  if not is_member(b.workspace_id, 'editor') then raise exception 'Yetki yok'; end if;
  select * into w from workspaces where id = b.workspace_id;
  if w.status = 'paused' then raise exception 'Çalışma alanı durduruldu: %', w.paused_reason; end if;
  select count(*) into np from prompts where brand_id = p_brand and active;
  if np = 0 then raise exception 'Önce en az bir soru ekleyin'; end if;
  if exists (select 1 from runs where brand_id = p_brand and status in ('queued', 'running')) then
    raise exception 'Bu marka için zaten bekleyen bir ölçüm var';
  end if;
  select monthly_runs into mr from plans where id = w.plan;
  if mr = 0 and w.kind in ('business', 'agency') then raise exception 'Ölçüm için bir paket gerekir. Paketinizi seçince ölçümü başlatabilirsiniz.'; end if;
  if mr is not null and runs_this_month(b.workspace_id) >= mr then
    raise exception 'Bu ayki ölçüm hakkınız doldu (% / ay). Yeni ay başında yenilenir.', mr;
  end if;
  if p_live and not w.paid_live_allowed then raise exception 'Canlı aramalı ölçüm bu hesapta kapalı'; end if;
  if is_subscribed(w.id) then
    select live_search_enabled into live from app_settings;
    select pl.monthly_paid_cap_usd + quota_extra_credits(w.id) * 0.025 - (select coalesce(sum(cost_usd), 0) from cost_ledger
            where workspace_id = w.id and billing = 'paid' and created_at >= date_trunc('month', now()))
      into remaining from plans pl where pl.id = w.plan;
  else
    select live_search_enabled, paid_total_cap_usd - (select coalesce(sum(c.cost_usd), 0) from cost_ledger c
             join workspaces w2 on w2.id = c.workspace_id where c.billing = 'paid' and w2.kind = 'growth_lab')
      into live, remaining from app_settings;
  end if;
  if (p_live or is_subscribed(w.id)) and remaining <= 0.05 then raise exception 'Ücretli kullanım tavanına ulaşıldı'; end if;
  t := case when w.kind = 'demo_lab' then 'simulated'
            when is_subscribed(w.id) then 'live_search'
            when live or p_live then 'live_search'
            else 'model_knowledge' end;
  if t = 'model_knowledge' and gemini_free_restricted(b.country) then
    raise exception 'Bu ülke için ücretsiz Gemini ölçümü kapalı. ChatGPT canlı aramalı ölçüm ücretli paketlerde kullanılabilir.';
  end if;
  -- Yanıt hakkı: soru × seçili motor; kalan hak yetmiyorsa ölçüm başlamaz
  select * into q from quota_status(w.id);
  if q.hybrid then
    need := np * cardinality(workspace_engines(w.id));
    if need > q.manual_left then
      raise exception 'Yanıt hakkınız yetmiyor: bu ölçüm % yanıt hakkı kullanır, bu ay % hakkınız kaldı. Hakkınız yeni ay başında yenilenir.', need, q.manual_left;
    end if;
  end if;
  budget := greatest((select monthly_paid_cap_usd from plans where id = w.plan) + quota_extra_credits(w.id) * 0.025, 0.01);
  if t = 'live_search' then budget := least(budget, greatest(remaining, 0.01)); end if;
  insert into runs (workspace_id, brand_id, status, data_origin, measurement_type, max_cost_usd, prompts_total, engines)
  values (b.workspace_id, p_brand, 'queued',
          case when t = 'simulated' then 'simulated' else 'live_api' end::data_origin,
          t, budget, np, case when q.hybrid then workspace_engines(w.id) end)
  returning id into r;
  return r;
end $$;

create or replace function schedule_weekly_runs(p_limit int default 50) returns int
language plpgsql security definer set search_path = public as $$
declare b record; n int := 0; np int; used int; reps int; t measurement_type; live boolean; q record; need int;
begin
  select live_search_enabled into live from app_settings;
  for b in
    select br.*, w.plan, w.kind, w.paid_live_allowed, is_subscribed(w.id) as subscribed, pl.monthly_engine_calls, pl.monthly_runs, pl.monthly_paid_cap_usd,
           not exists (select 1 from runs r where r.brand_id = br.id and r.measurement_type <> 'live_search'
                        and r.created_at > now() - make_interval(days => br.measure_every_days)) as regular_due,
           (w.kind = 'growth_lab' and w.paid_live_allowed and br.live_every_days is not null
            and not exists (select 1 from runs r where r.brand_id = br.id and r.measurement_type = 'live_search'
                             and r.created_at > now() - make_interval(days => br.live_every_days))) as lab_live
      from brands br
      join workspaces w on w.id = br.workspace_id
      join plans pl on pl.id = w.plan
     where not br.is_competitor and br.auto_weekly
       and w.status = 'active' and w.kind <> 'demo_lab'
       and not exists (select 1 from runs r where r.brand_id = br.id and r.status in ('queued', 'running'))
     order by br.created_at
  loop
    exit when n >= p_limit;
    continue when not (b.regular_due or b.lab_live or b.subscribed);
    select count(*) into np from prompts where brand_id = b.id and active;
    continue when np = 0;
    continue when b.monthly_runs is not null and runs_this_month(b.workspace_id) >= b.monthly_runs;
    select * into q from quota_status(b.workspace_id);
    if q.hybrid then
      -- Abone: her soru seçili motorların her birine 1 kez, canlı aramayla. Son ölçümden (elle ya da otomatik) N gün sonra.
      continue when exists (select 1 from runs r where r.brand_id = b.id and r.created_at > now() - make_interval(days => b.measure_every_days));
      need := np * cardinality(workspace_engines(b.workspace_id));
      -- Aynı turda bu alan için sıraya alınmış ama henüz harcanmamış ölçümler de düşülür (çok markalı paketler)
      select need + coalesce(sum(r.prompts_total * coalesce(cardinality(r.engines), 1)), 0) into need
        from runs r where r.workspace_id = b.workspace_id and r.status = 'queued' and r.measurement_type = 'live_search';
      continue when need > q.manual_left;
      insert into runs (workspace_id, brand_id, status, data_origin, measurement_type, max_cost_usd, prompts_total, trigger, engines)
      values (b.workspace_id, b.id, 'queued', 'live_api', 'live_search',
              greatest(b.monthly_paid_cap_usd + quota_extra_credits(b.workspace_id) * 0.025, 0.01), np, 'weekly', workspace_engines(b.workspace_id));
      n := n + 1;
      continue;
    end if;
    reps := case when b.plan = 'free' then 1 else 2 end;
    select count(*) into used from cost_ledger
     where workspace_id = b.workspace_id and task = 'query_engine' and created_at >= date_trunc('month', now());
    continue when used + np * reps > b.monthly_engine_calls;
    if b.regular_due then
      t := case when live then 'live_search' else 'model_knowledge' end;
      -- Ücretsiz Gemini (aramasız) ölçümü AEA, İsviçre ve Birleşik Krallık markalarında yapılmaz
      if t = 'live_search' or not gemini_free_restricted(b.country) then
        insert into runs (workspace_id, brand_id, status, data_origin, measurement_type, max_cost_usd, prompts_total, trigger)
        values (b.workspace_id, b.id, 'queued', 'live_api', t, greatest(b.monthly_paid_cap_usd, 0.01), np, 'weekly');
        n := n + 1;
      end if;
      -- Aboneler: ayrıca canlı web aramalı ölçüm (paket tavanıyla sınırlı)
      if b.subscribed and t <> 'live_search' then
        insert into runs (workspace_id, brand_id, status, data_origin, measurement_type, max_cost_usd, prompts_total, trigger)
        values (b.workspace_id, b.id, 'queued', 'live_api', 'live_search', greatest(b.monthly_paid_cap_usd, 0.01), np, 'weekly');
        n := n + 1;
        continue;
      end if;
    end if;
    -- Growth Lab: seçilen markalarda seyrek canlı aramalı ölçüm (toplam ücretli tavanla sınırlı)
    if b.lab_live and not exists (select 1 from runs r where r.brand_id = b.id and r.status in ('queued', 'running') and r.measurement_type = 'live_search') then
      insert into runs (workspace_id, brand_id, status, data_origin, measurement_type, max_cost_usd, prompts_total, trigger)
      values (b.workspace_id, b.id, 'queued', 'live_api', 'live_search', 1, np, 'weekly');
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- Satın alınan ek hak burada sayılmıyordu: alan paketin ilk hakkında duruyor, ek paket kullanılamıyordu (22 Aralık denetimi).
create or replace function reserve_engine_call(
  p_workspace uuid, p_provider text, p_billing billing_tier,
  p_worst_paid_usd numeric, p_free_daily_limit int default null
) returns text language plpgsql security definer set search_path = public as $$
declare
  ws record; pl record; used_calls int; used_paid numeric; today_calls int; total_paid numeric; total_cap numeric;
begin
  select * into ws from workspaces where id = p_workspace for update;
  if not found then return 'workspace_not_found'; end if;
  if ws.status = 'paused' then return 'workspace_paused'; end if;
  select * into pl from plans where id = ws.plan;

  if p_billing = 'paid' then
    if not ws.paid_live_allowed then return 'paid_not_allowed'; end if;
    -- Toplam (deneme) tavanı yalnız abonesiz alanlara (Growth Lab) uygulanır; abonelerde paket tavanı geçerli
    if not is_subscribed(p_workspace) then
      perform 1 from app_settings for update;
      select paid_total_cap_usd into total_cap from app_settings;
      select coalesce(sum(c.cost_usd), 0) into total_paid from cost_ledger c
        join workspaces w2 on w2.id = c.workspace_id where c.billing = 'paid' and w2.kind = 'growth_lab';
      if total_paid + p_worst_paid_usd > total_cap then return 'global_paid_cap'; end if;
    end if;
  end if;

  select count(*) filter (where task = 'query_engine'),
         coalesce(sum(cost_usd) filter (where billing = 'paid'), 0)
    into used_calls, used_paid
    from cost_ledger
   where workspace_id = p_workspace and created_at >= date_trunc('month', now());

  if used_calls >= pl.monthly_engine_calls + quota_extra_credits(p_workspace) then
    update workspaces set status='paused', paused_reason='monthly_call_quota', paused_at=now() where id=p_workspace;
    return 'monthly_call_quota';
  end if;
  if p_billing = 'paid' and used_paid + p_worst_paid_usd > pl.monthly_paid_cap_usd + quota_extra_credits(p_workspace) * 0.025 then
    update workspaces set status='paused', paused_reason='monthly_cost_cap', paused_at=now() where id=p_workspace;
    return 'monthly_cost_cap';
  end if;
  if p_billing = 'free' and p_free_daily_limit is not null then
    insert into provider_daily_usage(provider, day, calls) values (p_provider, current_date, 0)
      on conflict do nothing;
    update provider_daily_usage set calls = calls + 1
     where provider = p_provider and day = current_date and calls < p_free_daily_limit
     returning calls into today_calls;
    if today_calls is null then return 'provider_free_daily_limit'; end if;
  end if;
  return 'ok';
end $$;

create or replace function workspace_usage(p_workspace uuid) returns table (
  plan_id text, plan_name text, status ws_status, paused_reason text,
  engine_calls int, engine_call_limit int, free_calls int, paid_cost_usd numeric, paid_cap_usd numeric,
  brands_used int, brand_limit int, prompt_limit int, competitor_limit int, live_search_enabled boolean
) language sql stable security definer set search_path = public as $$
  select p.id, p.name, w.status, w.paused_reason,
    (select count(*)::int from cost_ledger c where c.workspace_id = w.id and c.task = 'query_engine' and c.created_at >= date_trunc('month', now())),
    p.monthly_engine_calls + quota_extra_credits(w.id),
    (select count(*)::int from cost_ledger c where c.workspace_id = w.id and c.task = 'query_engine' and c.billing = 'free' and c.created_at >= date_trunc('month', now())),
    (select coalesce(sum(cost_usd), 0) from cost_ledger c where c.workspace_id = w.id and c.billing = 'paid' and c.created_at >= date_trunc('month', now())),
    p.monthly_paid_cap_usd,
    (select count(*)::int from brands b where b.workspace_id = w.id and not b.is_competitor),
    p.max_brands, p.max_prompts_per_brand, p.max_competitors,
    (select live_search_enabled from app_settings)
  from workspaces w join plans p on p.id = w.plan
  where w.id = p_workspace and is_member(p_workspace);
$$;

create or replace function paid_budget(p_workspace uuid) returns table (allowed boolean, cap_usd numeric, spent_usd numeric)
language sql stable security definer set search_path = public as $$
  select w.paid_live_allowed,
         case when is_subscribed(w.id) then pl.monthly_paid_cap_usd + quota_extra_credits(w.id) * 0.025 else s.paid_total_cap_usd end,
         case when is_subscribed(w.id)
              then (select coalesce(sum(c.cost_usd), 0) from cost_ledger c
                     where c.workspace_id = w.id and c.billing = 'paid' and c.created_at >= date_trunc('month', now()))
              else (select coalesce(sum(c.cost_usd), 0) from cost_ledger c join workspaces w2 on w2.id = c.workspace_id
                     where c.billing = 'paid' and w2.kind = 'growth_lab')
         end
    from workspaces w join plans pl on pl.id = w.plan, app_settings s
   where w.id = p_workspace and is_member(w.id, 'viewer');
$$;

create or replace function pending_truth_checks(p_limit int default 40)
returns table (response_id uuid, workspace_id uuid, brand_id uuid, run_id uuid, prompt_id uuid, provider text, brand_name text, fact_card text, answer_text text)
language sql stable security definer set search_path = public as $$
  select x.response_id, x.workspace_id, x.brand_id, x.run_id, x.prompt_id, x.provider, x.brand_name, x.fact_card, x.answer_text from (
    select distinct on (b.id, r.prompt_id, r.provider) r.id response_id, r.workspace_id, b.id brand_id, r.run_id, r.prompt_id, r.provider, b.name brand_name, b.fact_card, r.answer_text, r.created_at
      from responses r
      join runs ru on ru.id = r.run_id and ru.status = 'done' and ru.data_origin = 'live_api' and ru.trigger <> 'seed'
      join workspaces w on w.id = r.workspace_id and has_extras(w.id)
      join brands b on b.fact_card is not null and (
             (b.id = ru.brand_id and not b.is_competitor)
          or (w.kind = 'growth_lab' and b.is_competitor and b.owner_brand_id = ru.brand_id))
      join mentions m on m.response_id = r.id and m.brand_id = b.id and m.mentioned
     where r.created_at > now() - interval '7 days'
       and not exists (select 1 from truth_checks t where t.brand_id = b.id and t.prompt_id = r.prompt_id and t.provider = r.provider
                         and t.created_at > now() - interval '6 days' and t.created_at > coalesce(b.fact_card_updated_at, '-infinity'))
     order by b.id, r.prompt_id, r.provider, r.created_at desc
  ) x order by x.created_at desc limit p_limit;
$$;

create or replace function pending_engine_conflicts(p_limit int default 20)
returns table (workspace_id uuid, brand_id uuid, prompt_id uuid, brand_name text, answers jsonb)
language sql stable security definer set search_path = public as $$
  with latest as (
    select distinct on (ru.brand_id, r.prompt_id, r.provider) ru.brand_id, r.prompt_id, r.provider, r.workspace_id, r.answer_text, r.created_at
      from responses r
      join runs ru on ru.id = r.run_id and ru.status = 'done' and ru.data_origin = 'live_api' and ru.trigger <> 'seed'
      join brands b on b.id = ru.brand_id and not b.is_competitor
      join workspaces w on w.id = r.workspace_id and has_extras(w.id)
      join mentions m on m.response_id = r.id and m.brand_id = b.id and m.mentioned
     where r.created_at > now() - interval '7 days'
     order by ru.brand_id, r.prompt_id, r.provider, r.created_at desc
  )
  select l.workspace_id, l.brand_id, l.prompt_id, b.name,
         jsonb_agg(jsonb_build_object('provider', l.provider, 'answer', left(l.answer_text, 4000)) order by l.provider)
    from latest l join brands b on b.id = l.brand_id
   where not exists (select 1 from engine_conflicts c where c.brand_id = l.brand_id and c.prompt_id = l.prompt_id and c.created_at > now() - interval '6 days')
   group by l.workspace_id, l.brand_id, l.prompt_id, b.name
  having count(*) >= 2
   order by max(l.created_at) desc
   limit p_limit;
$$;

create or replace function pending_shopping_checks(p_limit int default 5)
returns table (product_id uuid, workspace_id uuid, brand_name text, product_name text, shopping_query text, country text, rivals jsonb, requested boolean)
language sql security definer set search_path = public as $$
  select p.id, p.workspace_id, coalesce(p.rival_brand, b.name), p.name, p.shopping_query, coalesce(b.country, 'TR'),
         case when p.rival_of is null
              then coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'brand', r.rival_brand)) from products r where r.rival_of = p.id), '[]'::jsonb)
              else '[]'::jsonb end,
         p.shopping_requested_at is not null
    from products p join brands b on b.id = p.brand_id join workspaces w on w.id = p.workspace_id
   where w.status = 'active' and w.paid_live_allowed and has_extras(w.id) and b.data_origin <> 'simulated'
     and (p.shopping_attempted_at is null or p.shopping_attempted_at < now() - interval '20 hours')
     and (
       (p.shopping_requested_at is not null and not exists (select 1 from shopping_checks c where c.product_id = p.id and c.created_at >= p.shopping_requested_at))
       or (p.rival_of is null and not exists (select 1 from shopping_checks c where c.product_id = p.id and c.created_at > now() - interval '7 days'))
     )
   order by (p.shopping_requested_at is null), (p.rival_of is not null), (select max(c.created_at) from shopping_checks c where c.product_id = p.id) nulls first, p.created_at
   limit p_limit;
$$;

create or replace function request_product_check(p_product uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p record; w record;
begin
  select * into p from products where id = p_product;
  if not found then raise exception 'Ürün bulunamadı'; end if;
  if p.rival_of is not null then raise exception 'Doğruluk kontrolü yalnız kendi ürünleriniz için yapılır'; end if;
  if not is_member(p.workspace_id, 'editor') then raise exception 'Yetki yok'; end if;
  select * into w from workspaces where id = p.workspace_id;
  if not w.paid_live_allowed then raise exception 'Ürün doğruluğu kontrolü ChatGPT canlı aramalı ücretli paketlerde kullanılabilir'; end if;
  if not has_extras(w.id) then raise exception 'Ürün doğruluğu kontrolü Gümüş ve üstü paketlerde'; end if;
  if w.status = 'paused' then raise exception 'Çalışma alanı durduruldu: %', w.paused_reason; end if;
  if p.check_requested_at is not null and not exists (select 1 from product_checks c where c.product_id = p.id and c.created_at >= p.check_requested_at) then
    raise exception 'Bu ürün için zaten bekleyen bir kontrol var';
  end if;
  if exists (select 1 from product_checks c where c.product_id = p.id and c.created_at > now() - interval '20 hours') then
    raise exception 'Bu ürün bugün kontrol edildi. Yarın tekrar deneyebilirsiniz.';
  end if;
  update products set check_requested_at = now() where id = p_product;
end $$;

revoke all on function workspace_engines(uuid) from public;
revoke all on function my_engines(uuid) from public;
revoke all on function set_workspace_engines(uuid, text[]) from public;
revoke all on function has_extras(uuid) from public;
revoke all on function quota_extra_credits(uuid) from public;
grant execute on function my_engines(uuid) to authenticated;
grant execute on function set_workspace_engines(uuid, text[]) to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function workspace_engines(uuid) from anon, authenticated;
    revoke all on function has_extras(uuid) from anon, authenticated;
    revoke all on function quota_extra_credits(uuid) from anon, authenticated;
    revoke all on function my_engines(uuid) from anon;
    revoke all on function set_workspace_engines(uuid, text[]) from anon;
  end if;
end $$;

-- Güven puanı (0066): müşteri ölçümünde her soru her motora bir kez sorulur; ölçüm içinde tekrar yoksa
-- tutarlılık bir önceki ölçümdeki (en çok 35 gün) aynı soru × motor cevabıyla karşılaştırılarak bulunur.
create or replace function run_confidence(p_run uuid) returns table (
  provider text, answers int, prompts int, repeat_groups int, consistent_groups int
) language sql stable security invoker set search_path = public as $$
  with cur as (select id, brand_id, measurement_type, created_at from runs where id = p_run),
  prev as (
    select r.id from runs r, cur
    where r.brand_id = cur.brand_id and r.measurement_type = cur.measurement_type and r.status = 'done'
      and r.created_at < cur.created_at and r.created_at > cur.created_at - interval '35 days'
    order by r.created_at desc limit 1
  ),
  a as (
    select resp.run_id = p_run as own, resp.provider, resp.prompt_id, m.recommended
    from responses resp join cur on true
    join mentions m on m.response_id = resp.id and m.brand_id = cur.brand_id
    where resp.run_id = p_run or resp.run_id in (select id from prev)
  ),
  g as (
    select a.provider, a.prompt_id, count(*) filter (where own) as reps, count(*) as all_reps,
           bool_and(a.recommended) filter (where own) as own_yes, bool_or(a.recommended) filter (where own) as own_any,
           bool_and(a.recommended) as all_yes, bool_or(a.recommended) as any_yes
    from a group by a.provider, a.prompt_id having count(*) filter (where own) > 0
  )
  select g.provider, sum(g.reps)::int, count(*)::int,
         count(*) filter (where g.reps >= 2 or g.all_reps >= 2)::int,
         count(*) filter (where case when g.reps >= 2 then (g.own_yes or not g.own_any) else g.all_reps >= 2 and (g.all_yes or not g.any_yes) end)::int
  from g group by g.provider order by g.provider;
$$;

-- Hakkı bitince duraklatılan alan, ek paket alınca ya da paket yükselince hemen açılır (0012 yalnız yeni ayda açıyordu:
-- ödeyen müşteri ay sonuna kadar kullanamıyordu). Sınır hâlâ doluysa sonraki çağrı yeniden duraklatır.
create or replace function reopen_quota_paused() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'quota_extras' then
    update workspaces set status = 'active', paused_reason = null, paused_at = null
     where id = new.workspace_id and status = 'paused' and paused_reason in ('monthly_call_quota', 'monthly_cost_cap');
  elsif new.status = 'paused' and new.paused_reason in ('monthly_call_quota', 'monthly_cost_cap')
    and (select monthly_engine_calls from plans where id = new.plan) > (select monthly_engine_calls from plans where id = old.plan) then
    new.status := 'active'; new.paused_reason := null; new.paused_at := null;
  end if;
  return new;
end $$;
revoke all on function reopen_quota_paused() from public;
drop trigger if exists quota_extras_reopen on quota_extras;
create trigger quota_extras_reopen after insert on quota_extras for each row execute function reopen_quota_paused();
drop trigger if exists workspaces_plan_reopen on workspaces;
create trigger workspaces_plan_reopen before update of plan on workspaces for each row when (new.plan is distinct from old.plan) execute function reopen_quota_paused();
