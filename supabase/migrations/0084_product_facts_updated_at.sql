-- 0084 (20 Aralık): Ürün Doğruluğu kontrolü ürün bilgileri değişince eskir.
-- Sorun: AI SaaSavran Growth Lab'deki "Gümüş paketi" ürünü 11 Kasım'da "Plus 20 $" bilgileriyle kontrol edilmişti.
-- Ürün adı ve bilgileri sonra Gümüş 130 $ olarak güncellendi, ama İyileştirme rehberi eski kontrolün "Doğrusu: Plus 20 $"
-- satırını hâlâ güncel yanlış bilgi diye gösteriyordu. Artık ürünün adı, fiyatı ya da bilgileri değişince zamanı tutulur;
-- bu zamandan önceki kontroller arayüzde "eski" sayılır ve rehbere girmez (motor: currentWrongClaims).
alter table products add column if not exists facts_updated_at timestamptz;

-- Geçmiş için: son kontrolün sorusunda ürünün bugünkü adı geçmiyorsa ürün kontrolden sonra değiştirilmiştir (ad değişti).
-- Bu ürünlerde zaman şimdi sayılır (eski kontrol eskir); diğerlerinde ürünün oluşturulma zamanı.
update products p set facts_updated_at = case
  when exists (
    select 1 from product_checks c
     where c.product_id = p.id
       and c.created_at = (select max(x.created_at) from product_checks x where x.product_id = p.id)
       and position(lower(p.name) in lower(c.question)) = 0
  ) then now()
  else p.created_at
end
where p.facts_updated_at is null;

alter table products alter column facts_updated_at set default now();
alter table products alter column facts_updated_at set not null;

-- Zamanı yalnız sunucu yazar: eklemede şimdi; güncellemede ad/fiyat/bilgi değiştiyse şimdi, değişmediyse eski değer.
create or replace function stamp_product_facts() returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.facts_updated_at := now();
  elsif new.name is distinct from old.name or new.price is distinct from old.price or new.facts is distinct from old.facts then
    new.facts_updated_at := now();
  else
    new.facts_updated_at := old.facts_updated_at;
  end if;
  return new;
end $$;
drop trigger if exists products_facts_stamp on products;
create trigger products_facts_stamp before insert or update on products for each row execute function stamp_product_facts();
