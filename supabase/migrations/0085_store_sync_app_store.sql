-- 0085: App Store (iPhone) abonelikleri de işçide yeniden sorulur (20 Aralık). Kurallar 0078 ile aynı; satıra platform eklendi,
-- işçi Google Play satırını Google'a, App Store satırını Apple'a sorar.
drop function if exists store_subscriptions_due(int);
create function store_subscriptions_due(p_limit int default 50)
returns table (purchase_token text, workspace_id uuid, product_id text, platform text)
language sql stable security definer set search_path = public as $$
  select s.purchase_token, s.workspace_id, s.product_id, s.platform from store_subscriptions s
   where (
       (s.expiry_at < now() and s.updated_at < s.expiry_at and s.updated_at < now() - interval '10 minutes')
       or (s.updated_at < now() - interval '6 hours'
           and (s.active or s.expiry_at > now() - interval '3 days'
                or (s.expiry_at is null and s.state = 'SUBSCRIPTION_STATE_PENDING' and s.updated_at > now() - interval '7 days')
                or (s.state in ('SUBSCRIPTION_STATE_ON_HOLD', 'SUBSCRIPTION_STATE_PAUSED', 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD')
                    and coalesce(s.expiry_at, s.updated_at) > now() - interval '90 days')))
     )
   order by (s.expiry_at < now() and s.updated_at < s.expiry_at) desc nulls last, s.updated_at
   limit p_limit;
$$;
revoke all on function store_subscriptions_due(int) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on function store_subscriptions_due(int) from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then execute 'revoke all on function store_subscriptions_due(int) from authenticated'; end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then execute 'grant execute on function store_subscriptions_due(int) to service_role'; end if;
end $$;
