-- 1 Aralık mobil denetimi:
-- (1) Durdurulmuş bir soru "Ölçmeye devam et" ile yeniden açılınca paketin soru sınırı kontrol edilmiyordu (yalnız INSERT kontrolü vardı):
--     kullanıcı sınırın üstüne çıkabiliyor, işçi bütün aktif soruları ölçtüğü için hak ve bütçe harcanıyordu.
-- (2) Hazırlanamayan (failed) içerik planı 7 gün boyunca yeniden istenemiyordu ("yakın zamanda plan hazırlandı").
--     Artık başarısız plan yeniden istenebilir; sonsuz deneme olmasın diye soru başına 7 günde en fazla 3 başarısız deneme.
create or replace function guard_prompt_limits() returns trigger language plpgsql security definer set search_path = public as $$
declare pl record; n int; b record;
begin
  select * into b from brands where id = new.brand_id;
  if b.workspace_id is distinct from new.workspace_id or b.is_competitor then
    raise exception 'Soru aynı çalışma alanındaki bir ana markaya ait olmalı';
  end if;
  if length(trim(new.text)) not between 5 and 300 then raise exception 'Soru 5–300 karakter olmalı'; end if;
  if new.active and (tg_op = 'INSERT' or not coalesce(old.active, false)) then
    select p.* into pl from workspaces w join plans p on p.id = w.plan where w.id = new.workspace_id;
    select count(*) into n from prompts where brand_id = new.brand_id and active and id <> new.id;
    if n >= pl.max_prompts_per_brand then raise exception 'Paket limiti: marka başına en fazla % aktif soru', pl.max_prompts_per_brand; end if;
  end if;
  return new;
end $$;

create or replace function request_content_brief(p_brand uuid, p_prompt uuid) returns void
language plpgsql security definer set search_path = public as $$
declare b record; w record;
begin
  select * into b from brands where id = p_brand and not is_competitor;
  if not found then raise exception 'Marka bulunamadı'; end if;
  if not is_member(b.workspace_id, 'editor') then raise exception 'Yetki yok'; end if;
  if not exists (select 1 from prompts where id = p_prompt and brand_id = p_brand) then raise exception 'Soru bulunamadı'; end if;
  select * into w from workspaces where id = b.workspace_id;
  if w.plan = 'free' and w.kind <> 'growth_lab' then raise exception 'İçerik planı ücretli paketlerde'; end if;
  if exists (select 1 from content_briefs where brand_id = p_brand and prompt_id = p_prompt
               and (status = 'queued' or (status <> 'failed' and created_at > now() - interval '7 days'))) then
    raise exception 'Bu soru için yakın zamanda plan hazırlandı';
  end if;
  if (select count(*) from content_briefs where brand_id = p_brand and prompt_id = p_prompt and status = 'failed'
        and created_at > now() - interval '7 days') >= 3 then
    raise exception 'Bu soru için plan şu an hazırlanamıyor; birkaç gün sonra tekrar deneyin';
  end if;
  if (select count(*) from content_briefs where brand_id = p_brand and created_at > now() - interval '30 days' and status <> 'failed') >= 20 then
    raise exception 'Bu marka için 30 günde en fazla 20 içerik planı hazırlanabilir';
  end if;
  insert into content_briefs (workspace_id, brand_id, prompt_id) values (b.workspace_id, p_brand, p_prompt);
end $$;
revoke all on function request_content_brief(uuid, uuid) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function request_content_brief(uuid, uuid) from anon;
    grant execute on function request_content_brief(uuid, uuid) to authenticated;
  end if;
end $$;
