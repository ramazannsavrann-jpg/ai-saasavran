-- Bilgi kartı taslağı (1 Aralık): site kontrolü, sitenin schema.org işletme bilgisinden (ad, adres, telefon, saatler…) taslak çıkarır.
-- Sahip okuyup onaylarsa doğru bilgi kartına geçer. Gerçek veri: müşterilerin hiçbiri kart yazmamıştı (0/6).
alter table site_audits add column if not exists fact_draft text check (fact_draft is null or length(fact_draft) <= 2000);
-- Kartı olmayan ve sitesi olan markalarda site kontrolü yeniden istenir: taslak bir saat içinde hazır olur (ücretsiz, yalnız ana sayfa okunur)
update brands set audit_requested_at = now()
 where not is_competitor and fact_card is null and website is not null and length(trim(website)) > 0 and data_origin = 'live_api';
