-- 1 Aralık denetimi: paid_budget 0005'ten beri güncellenmemişti. Herkese Growth Lab deneme tavanını ve BÜTÜN platformun ücretli
-- harcamasını döndürüyordu. Sonuç (canlıda doğrulandı: platform 27,11 $ > tavan 27 $): ücretli abonenin panelde "Canlı aramalı ölçüm"
-- düğmesi kapanıyor, mobilde "Şimdi ölç" sessizce aramasız ölçüme düşüyordu; ayrıca abone başka müşterilerin harcamasını görüyordu.
-- Artık request_run ile aynı kural: aboneye kendi paketinin aylık tavanı ve bu ayki kendi harcaması; abone olmayanda (Growth Lab)
-- yalnız Growth Lab alanlarının harcaması.
create or replace function paid_budget(p_workspace uuid) returns table (allowed boolean, cap_usd numeric, spent_usd numeric)
language sql stable security definer set search_path = public as $$
  select w.paid_live_allowed,
         case when is_subscribed(w.id) then pl.monthly_paid_cap_usd else s.paid_total_cap_usd end,
         case when is_subscribed(w.id)
              then (select coalesce(sum(c.cost_usd), 0) from cost_ledger c
                     where c.workspace_id = w.id and c.billing = 'paid' and c.created_at >= date_trunc('month', now()))
              else (select coalesce(sum(c.cost_usd), 0) from cost_ledger c join workspaces w2 on w2.id = c.workspace_id
                     where c.billing = 'paid' and w2.kind = 'growth_lab')
         end
    from workspaces w join plans pl on pl.id = w.plan, app_settings s
   where w.id = p_workspace and is_member(w.id, 'viewer');
$$;
revoke all on function paid_budget(uuid) from public;
grant execute on function paid_budget(uuid) to authenticated;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function paid_budget(uuid) from anon;
  end if;
end $$;
