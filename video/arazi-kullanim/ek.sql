set session_replication_role = replica;
delete from public.pesticide_cards;
set session_replication_role = origin;
insert into public.pesticide_cards(registration_id,trade_name,active_ingredient,crop,crop_group,pests,harvest_min,harvest_max,bumblebee_kind,bumblebee_days,search_text,beneficial_orius,beneficial_swirskii,beneficial_persimilis,beneficial_aphidius,beneficial_nesidiocoris,beneficial_orius_wait) values
(1,'ÖRNEK A 25 SC','250 g/l Örnekonazol','DOMATES (Sera)','domates','{Külleme,"Erken yaprak yanıklığı"}',3,3,'close',1,'',null,null,null,null,null,null),
(2,'ÖRNEK B 10 EC','100 g/l Örnekmektin','DOMATES (Sera)','domates','{"İki noktalı kırmızıörümcek","Tütün beyazsineği"}',7,7,'remove',3,'',null,null,null,null,null,null),
(3,'ÖRNEK C WG','%50 Örnekostrobin','DOMATES (Sera)','domates','{Mildiyö,Külleme}',3,7,'compatible',null,'',null,null,null,null,null,null),
(4,'ÖRNEK A 25 SC','250 g/l Örnekonazol','BİBER (Sera)','biber','{Külleme}',3,3,null,null,'','ok','ok','ok','ok','caution',null),
(5,'ÖRNEK B 10 EC','100 g/l Örnekmektin','BİBER (Sera)','biber','{"İki noktalı kırmızıörümcek","Çiçek tripsi"}',7,7,null,null,'','no','caution','no','no','no',14),
(6,'ÖRNEK D SL','200 g/l Örnekamid','BİBER (Sera)','biber','{"Şeftali yaprakbiti"}',3,3,null,null,'','ok','ok','caution','ok','ok',null);
update public.app_settings set auto_approve_dealers = true where id;
