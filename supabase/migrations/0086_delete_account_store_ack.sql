-- 0086: Hesap silme mağaza aboneliği yüzünden engellenmez, yalnız uyarır (Apple hesap silme kuralı; sahip onayı 21 Aralık).
--  * İlk çağrı yine 'active_store_subscription' döner (eski uygulama sürümleri aynı davranır); p_store_ack = true ile silinir.
--  * Elle ücretsiz verilen (comped) paket ücret almaz: hesap silmeye engel değildir.
drop function if exists delete_my_account();
create function delete_my_account(p_store_ack boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  w record;
  heir uuid;
  t record;
begin
  if uid is null then return 'not_signed_in'; end if;
  if exists (select 1 from platform_admins where user_id = uid) then return 'admin'; end if;

  -- Yenilenecek mağaza aboneliği (askıdaki/duraklatılmış dahil): önce uyarılır. Kullanıcı ücretin mağazada iptal edilene
  -- kadar süreceğini onaylarsa (p_store_ack) hesap yine silinir. İptal edilmiş (yenilenmeyecek) olan için uyarı yok.
  if not coalesce(p_store_ack, false) and exists (
    select 1 from workspace_members m join store_subscriptions s on s.workspace_id = m.workspace_id
    where m.user_id = uid and m.role = 'owner' and store_sub_renewing(s)
      and not exists (select 1 from workspace_members o where o.workspace_id = m.workspace_id and o.role = 'owner' and o.user_id <> uid)
  ) then
    return 'active_store_subscription';
  end if;
  -- Sitedeki (Paddle) etkin abonelik: önce sitede iptal edilmeli
  if exists (
    select 1 from workspace_members m join workspaces ws on ws.id = m.workspace_id
    where m.user_id = uid and m.role = 'owner' and ws.billing_source = 'paddle'
      and not ws.comped
      and coalesce(ws.subscription_status, '') in ('active', 'trialing', 'past_due')
      and not exists (select 1 from workspace_members o where o.workspace_id = ws.id and o.role = 'owner' and o.user_id <> uid)
  ) then
    return 'active_subscription';
  end if;

  for w in
    select m.workspace_id from workspace_members m
    where m.user_id = uid and m.role = 'owner'
      and not exists (select 1 from workspace_members o where o.workspace_id = m.workspace_id and o.role = 'owner' and o.user_id <> uid)
  loop
    select o.user_id into heir from workspace_members o
      where o.workspace_id = w.workspace_id and o.user_id <> uid
      order by case o.role when 'admin' then 0 when 'editor' then 1 else 2 end, o.created_at
      limit 1;
    if heir is null then
      delete from workspaces where id = w.workspace_id;
    else
      update workspace_members set role = 'owner' where workspace_id = w.workspace_id and user_id = heir;
    end if;
  end loop;

  delete from workspace_invites where invited_by = uid;
  for t in
    select c.table_name from information_schema.columns c
    join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name
    where c.table_schema = 'public' and c.column_name = 'user_id' and tb.table_type = 'BASE TABLE'
  loop
    execute format('delete from public.%I where user_id = $1', t.table_name) using uid;
  end loop;

  if to_regclass('auth.users') is not null then
    execute 'delete from auth.users where id = $1' using uid;
  end if;
  return 'deleted';
end $$;
do $$ begin
  revoke all on function delete_my_account(boolean) from public;
  if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on function delete_my_account(boolean) from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then execute 'grant execute on function delete_my_account(boolean) to authenticated'; end if;
end $$;
