-- 0092 (23 Aralık, sahibin kararı): kendi laboratuvarımızda (Growth Lab) otomatik tekrar kapalıysa haftalık Google Shopping kontrolü de durur.
-- Müşteri alanlarında davranış değişmez; elle istenen kontrol her yerde çalışır.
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
       or (p.rival_of is null and (w.kind <> 'growth_lab' or b.auto_weekly)
           and not exists (select 1 from shopping_checks c where c.product_id = p.id and c.created_at > now() - interval '7 days'))
     )
   order by (p.shopping_requested_at is null), (p.rival_of is not null), (select max(c.created_at) from shopping_checks c where c.product_id = p.id) nulls first, p.created_at
   limit p_limit;
$$;
