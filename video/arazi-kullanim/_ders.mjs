import { chromium } from 'playwright';import fs from 'node:fs';import {execSync} from 'node:child_process';
const PW='Ornek-Sifre-1!',O='/home/claude/kv/s/',APP='http://localhost:8081',R=fs.existsSync(O+'r.json')?JSON.parse(fs.readFileSync(O+'r.json')):{};
const sql=async q=>execSync('docker exec -i supabase_db_savran-arazi-takip psql -U postgres -qAt',{input:q}).toString().trim();
const only=process.argv.slice(2);const b=await chromium.launch();
const ctx=()=>b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,locale:'tr-TR',timezoneId:'Europe/Istanbul',geolocation:{latitude:36.3601,longitude:30.2871},permissions:['geolocation']});
export const v=l=>l.filter({visible:true});
const w=(p,ms)=>p.waitForTimeout(ms);
// n: ad, tap: basılacak yer, mark: vurgulanacak yerler
const S=async(p,n,tap,mark=[])=>{await w(p,500);const bx=async l=>{const el=v(l).last();await el.scrollIntoViewIfNeeded().catch(()=>{});return el.boundingBox()};
 if(tap)await bx(tap).catch(()=>{});for(const m of mark)await bx(m).catch(()=>{});await w(p,250);
 const r={};try{if(tap){const z=await v(tap).last().boundingBox();r.tap=[z.x,z.y,z.width,z.height].map(Math.round)}}catch(e){r.err=1}
 r.mark=[];for(const m of mark){const z=await v(m).last().boundingBox().catch(()=>null);r.mark.push(z&&[z.x,z.y,z.width,z.height].map(Math.round))}
 await p.screenshot({path:O+n+'.png'});R[n]=r;console.log(n,JSON.stringify(r))};
const T=async(p,n,l,mark,ms=1300)=>{await S(p,n,l,mark);await v(l).last().click({timeout:8000});await w(p,ms)};
const B=(p,x)=>p.getByRole('button',typeof x=='string'?{name:x,exact:true}:{name:x});
const tab=(p,x)=>p.getByRole('tab',{name:x,exact:true});
const login=async(role,mail)=>{const p=await(await ctx()).newPage();p.setDefaultTimeout(9000);await p.goto(APP);await w(p,2500);await v(p.getByText(role)).first().click();await w(p,800);
 await v(p.getByLabel('E-posta adresiniz')).fill(mail);await v(p.getByLabel('Şifreniz')).fill(PW);await v(B(p,'Giriş yap')).click();await w(p,4000);return p};
const code=async m=>{for(let i=0;i<30;i++){const l=await(await fetch('http://127.0.0.1:54324/api/v1/search?query=to:'+encodeURIComponent(m))).json();if(l.messages?.[0]){const f=await(await fetch('http://127.0.0.1:54324/api/v1/message/'+l.messages[0].ID)).json();const c=/\b(\d{6})\b/.exec(f.Text??'')?.[1];if(c)return c}await new Promise(r=>setTimeout(r,500))}};
const blur=p=>p.evaluate(()=>document.activeElement.blur());
const more=async(p,x,n)=>{await T(p,n+'-diger',tab(p,'Diğer'));await T(p,n+'-kutu',B(p,x),[],2500)};
const maskele=(p,m)=>p.evaluate(m=>{const k=document.createTreeWalker(document.body,4);let n;while(n=k.nextNode())if(n.data.includes(m))n.data=n.data.replace(m,'hasan@ornek.com')},m);
const scenes={
async kayit(){const p=await(await ctx()).newPage();p.setDefaultTimeout(9000);const m='yeni'+Date.now()+'@ornek.test';await p.goto(APP);await w(p,2500);
 await S(p,'k1-roller',null,[p.getByText('Bayi/Zirai danışman girişi'),p.getByText('Bayi/zirai danışman çalışanıyım'),p.getByText('Çiftçi girişi')]);
 await T(p,'k2-bayi',B(p,/Zirai danışman girişi/));await p.mouse.move(195,500);await p.mouse.wheel(0,2000);await w(p,600);await T(p,'k3-giris',B(p,/Hesap oluştur|Hesabınız yok/));
 await v(p.getByLabel('Adınız soyadınız')).fill('Hasan Yıldız');await v(p.getByLabel('E-posta adresiniz')).fill('hasan@ornek.com');await v(p.getByLabel(/ifreniz/)).fill('12345678');await blur(p);
 await S(p,'k4-form',B(p,'Hesap oluştur'));await v(p.getByLabel('E-posta adresiniz')).fill(m);await v(p.getByLabel(/ifreniz/)).fill(PW);await v(B(p,'Hesap oluştur')).last().click();await w(p,2500);
 const c=await code(m);await v(p.getByLabel(/6 haneli/)).fill(c);await p.evaluate(m=>{const k=document.createTreeWalker(document.body,4);let n;while(n=k.nextNode())if(n.data.includes(m))n.data=n.data.replace(m,'hasan@ornek.com')},m);await blur(p);await T(p,'k5-kod',B(p,'Doğrula'),[],4000);
 await maskele(p,m);await v(p.getByText('Zirai danışman',{exact:true})).first().waitFor();await S(p,'k6-hangisi',null,[p.getByText('Bayi',{exact:true}),p.getByText('Zirai danışman',{exact:true})]);
 const f=async(l,x)=>{try{await v(p.getByLabel(l)).first().fill(x,{timeout:3000})}catch{console.log('alan yok',l)}};
 await f('Bayi adı','Yeşil Vadi Tarım');await p.evaluate(m=>{const k=document.createTreeWalker(document.body,4);let n;while(n=k.nextNode())if(n.data.includes(m))n.data=n.data.replace(m,'hasan@ornek.com')},m);await f('Bayi telefonu','0242 000 00 00');await f('İl','Antalya');await f('İlçe','Kumluca');await blur(p);await T(p,'k7-basvuru',B(p,'Başvuruyu gönder'),[],4000);await S(p,'k8-ilk')},
async calisan(){const p=await login('Bayi/zirai danışman çalışanıyım','yeni-calisan@ornek.test');await S(p,'c1-numara',null,[p.getByText(/^ST\d+/)]);const no=await v(p.getByText(/^ST\d+/)).last().innerText();
 const q=await login(/danışman girişi/i,'sahip@ornek.test');await more(q,'Çalışanlar','c2');await v(q.getByLabel('Çalışanın üye numarası')).fill(no);await blur(q);await T(q,'c3-numara-yaz',B(q,'Çalışan ekle'),[],2500);await S(q,'c4-bekliyor',null,[q.getByText(/Onay bekliyor/)]);
 await p.reload();await w(p,4000);await T(p,'c5-onayla',B(p,'Onayla'),[],4500);await S(p,'c6-calisan-acildi');await v(tab(p,'Diğer')).click();await w(p,1200);await S(p,'c6b-menu');
 await q.reload();await w(q,3500);await T(q,'c7-ortak',B(q,/Ortak yap/).first());await S(q,'c8-ortak-evet',B(q,'Evet, ortak yap'))},
async ciftci(){const p=await login(/danışman girişi/i,'sahip@ornek.test');await T(p,'f1-sekme',tab(p,'Çiftçiler'),[],2500);await T(p,'f2-ekle',B(p,/Çiftçi ekle/));
 await v(p.getByLabel('Ad soyad')).fill('Ali Yılmaz');await v(p.getByLabel('Telefon')).fill('0500 000 00 10');await v(p.getByLabel(/Köy/)).fill('Mavikent');await blur(p);await T(p,'f3-form',B(p,'Kaydet'),[],2800);
 await T(p,'f4-ciftci',B(p,/Arazi ekle/));await v(p.getByLabel(/Arazi \/ sera adı/)).fill('Yeni Sera');await v(p.getByLabel(/^Alan/)).fill('5');await blur(p);await v(p.getByText('Domates',{exact:true})).first().click();await S(p,'f5-arazi',null,[p.getByText('Ekili ürün')]);await T(p,'f5b-arazi',B(p,'Kaydet'),[],3000);
 await S(p,'f6-arazi-sonra');},

async konum(){const p=await login(/danışman girişi/i,'sahip@ornek.test');const f=await sql("select id from public.fields where name='Yeni Sera'");await p.goto(APP+'/fields/'+f);await w(p,3000);await T(p,'g1-konum',B(p,/Konumu belirle/),[],15000);await T(p,'g2-harita',B(p,'Bu konumu kaydet'),[],3500);await S(p,'g3-kayitli',null,[p.getByText('Konum kayıtlı.')]);
 await p.goto(APP+'/farmers/fa000000-0000-0000-0000-000000000003');await w(p,3000);await T(p,'g4-pasif',B(p,'Pasife al'));await S(p,'g5-pasif-onay')},
async bagla(){const p=await login(/danışman girişi/i,'sahip@ornek.test');const f=await sql("select id from public.farmers where full_name='Ali Yılmaz'");await p.goto(APP+'/farmers/'+f);await w(p,3000);await T(p,'b1-kod-olustur',B(p,'Bağlantı kodu oluştur'),[],3000);await S(p,'b2-kod',null,[B(p,/WhatsApp ile gönder/)]);
 const k=(await p.innerText('body')).match(/\b(\d)\s?(\d)\s?(\d)\s?(\d)\b(?=[\s\S]{0,60}geçerli)/);const kod=k?k.slice(1,5).join(''):null;console.log('kod',kod);
 const q=await login('Çiftçi girişi','ali@ornek.test');await S(q,'b3-ciftci-ilk');await v(tab(q,'Profil')).click();await w(q,2000);const e=B(q,/kodunu gir/);if(await v(e).count())await T(q,'b4-profil',e,[],1500);await v(q.getByLabel('Bağlantı kodu')).fill(kod);await blur(q);await T(q,'b5-kod-yaz',B(q,'Bağlan'),[],3500);await S(q,'b6-baglandi');
 await p.reload();await w(p,3500);await S(p,'b7-bagli',null,[p.getByText(/Uygulamaya bağlı/)])},
async plan(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await T(p,'p1-yeni',B(p,'Yeni plan'),[],2500);await S(p,'p2a-kayitsiz',null,[B(p,/Kayıtsız çiftçi/)]);await T(p,'p2-ciftci',B(p,/Ali Yılmaz/),[],3000);await S(p,'p3-bos',null);await T(p,'p4-gubre-ekle',B(p,'Gübre ekle'),[],2000);
 await T(p,'p5-kategori',p.getByText('NPK ve saf gübreler'),[],1200);for(const g of ['16-8-24','20-10-20'])await v(p.getByRole('checkbox',{name:new RegExp(g)})).first().click();await T(p,'p6-secildi',B(p,/2 gübreyi/),[p.getByRole('checkbox',{name:/16-8-24/}),p.getByRole('checkbox',{name:/20-10-20/})],1500);
 await v(p.getByLabel('16-8-24: Dekara miktar')).first().fill('2,5');await v(p.getByLabel('20-10-20: Dekara miktar')).first().fill('2');await blur(p);await S(p,'p7-miktar',null,[p.getByLabel('16-8-24: Dekara miktar'),p.getByLabel('20-10-20: Dekara miktar')]);
 await T(p,'p8-sulama-ekle',B(p,'Sulama ekle'),[],1500);await S(p,'p9-ikinci');await v(B(p,'Gübre ekle')).last().click();await w(p,1800);await S(p,'p10-listede-yok',B(p,/kendim yazayım/i));await v(p.getByText('NPK ve saf gübreler')).first().click().catch(()=>{});await w(p,900);await v(p.getByRole('checkbox',{name:/18-18-18/})).first().click();await w(p,400);await v(B(p,/1 gübreyi/)).click();await w(p,1500);
 await v(p.getByLabel('18-18-18: Dekara miktar')).first().fill('2');await v(p.getByLabel('Not')).fill('40 dakika su verin.');await blur(p);await S(p,'p11-not',null,[p.getByLabel('Not')]);await T(p,'p12-kaydet',B(p,'Kaydet'),[],4000);
 await S(p,'s1-kaydedildi');await S(p,'s1b-whatsapp',B(p,/WhatsApp ile Paylaş/));await T(p,'s2-gonder',B(p,/Çiftçiye gönder/),[],3500);await S(p,'s3-gonderildi');
 const q=await login('Çiftçi girişi','ali@ornek.test');await w(q,1500);await S(q,'s4-ciftci-plan');
 const g=await login(/danışman girişi/i,'calisan@ornek.test');await v(B(g,'Yeni plan')).click();await w(g,2000);await T(g,'s5-kayitsiz',B(g,/Kayıtsız çiftçi/),[],2500);await v(g.getByLabel(/Çiftçi adı/)).fill('Veli').catch(()=>{});await blur(g);await S(g,'s6-kayitsiz-plan')},
async bul(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await S(p,'n1-planlar',tab(p,'Planlar'));await S(p,'n2-gunler',null,[p.getByText('Bugün',{exact:true}),p.getByText('Dün',{exact:true}),p.getByText('Tarih aralığı')]);
 const a=p.getByLabel('Çiftçi adıyla ara');await S(p,'n3-ara',a);await v(a).fill('Mehmet');await blur(p);await w(p,2000);await S(p,'n4-sonuc',null,[p.getByText(/plan bulundu/)]);const c=v(B(p,/Mehmet Demir/)).last();await S(p,'n5-ac',B(p,/Mehmet Demir/).nth(1));await v(B(p,/Mehmet Demir/)).nth(1).click();await w(p,3000);await S(p,'n6-plan');
 await p.goto(APP+'/dealer/plans');await w(p,3000);await T(p,'n7-aralik',p.getByText('Tarih aralığı'),[],1500);await S(p,'n8-aralik-acik');
 await p.goto(APP+'/dealer/plans');await w(p,3000);await T(p,'n9-bekleyen',B(p,/Bekleyen/),[],2500);await S(p,'n10-bekleyenler');
 await p.goto(APP+'/dealer/plans');await w(p,3000);await T(p,'n11-calisan',B(p,/^Hasan Yıldız:/),[],2500);await S(p,'n12-calisan-plan');
 await p.goto(APP+'/farmers/fa000000-0000-0000-0000-000000000000');await w(p,3000);await T(p,'n13-ciftci-arazi',p.getByText('Domates Serası').first(),[],3000);await p.mouse.move(195,500);await p.mouse.wheel(0,900);await S(p,'n14-arazi-planlari')},
async degistir(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await p.goto(APP+'/plans/9a000000-0000-0000-0000-000000000000');await w(p,3500);await S(p,'d1-plan',B(p,/Düzenle/));await v(B(p,/Düzenle/)).last().click();await w(p,3000);const d=v(p.getByLabel(/Dekara miktar/)).first();await d.fill('3');await blur(p);await S(p,'d2-duzenle');await T(p,'d3-kaydet',B(p,'Kaydet'),[],3500);await S(p,'d4-tekrar-gonder',B(p,/Çiftçiye gönder/));await S(p,'d5-kopya',B(p,/Bu plandan yeni plan/));
 await p.goto(APP+'/plans/9a000000-0000-0000-0000-000000000003');await w(p,3500);await T(p,'d6-iptal',B(p,'Planı iptal et'));await T(p,'d7-iptal-evet',B(p,'Evet, iptal et'),[],3000);await p.goto(APP+'/dealer/plans');await w(p,3000);await more(p,'İptal Edilenler','d8');await S(p,'d9-iptaller')},
async ziyaret(){const p=await login(/danışman girişi/i,'sahip@ornek.test');await T(p,'z1-sekme',tab(p,'Ziyaret'),[],3000);await S(p,'z2-liste',null,[p.getByText('Önce bunlara gidin')]);await p.goto(APP+'/fields/f1000000-0000-0000-0000-000000000002');await w(p,3000);await p.mouse.move(195,500);await p.mouse.wheel(0,900);await S(p,'z3-gecmis');
 await p.goto(APP+'/dealer/plans');await w(p,2500);await more(p,'Harita','z4');await w(p,8000);await S(p,'z5-harita');R['z5-harita'].tap=[243,331,42,42];await p.mouse.click(264,352);await w(p,1500);await S(p,'z6-pin',B(p,/Yol tarifi/),[B(p,/Rotaya ekle/)]);
 await p.goto(APP+'/dealer/plans');await w(p,2500);await more(p,'Raporlar','r1');await S(p,'r2-rapor');await v(p.getByText('Bu hafta')).first().click();await w(p,2500);await S(p,'r3-hafta');await S(p,'r4-kisi',null,[p.getByText('Planı yazanlar')]);await S(p,'r5-paylas',B(p,/WhatsApp ile paylaş/))},
async ilac(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await more(p,'İlaç Bilgisi','i1');await S(p,'i2-ilk',null,[p.getByText('Domates',{exact:true}),p.getByText('Biber',{exact:true}),p.getByText('Tümü',{exact:true})]);const a=p.getByLabel(/Ticari isim/);
 for(const[n,x]of[['i3-ticari','örnek b'],['i4-etkili','örnekonazol'],['i5-hastalik','külleme'],['i6-zararli','kırmızı örümcek']]){await v(a).fill(x);await blur(p);await w(p,1800);await S(p,n,null,[a])}
 await S(p,'i7-hasat',null,[p.getByText(/Son ilaçlama ile hasat/)]);await S(p,'i8-bombus',null,[p.getByText(/Bombus:.*kovan/)]);await v(a).fill('');await v(p.getByText('Biber',{exact:true})).first().click();await w(p,1800);await S(p,'i9-biber',null,[p.getByText('Orius',{exact:true}).first(),p.getByText('Swirskii',{exact:true}).first()]);await S(p,'i10-secili',null,[p.getByText('Sıkılmaz').first()]);await S(p,'i11-sadece',p.getByRole('switch'));await v(p.getByRole('switch')).click();await w(p,1800);await S(p,'i12-sikilabilir')},
async bilgi(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await more(p,'Gübre kataloğu','q1');await S(p,'q2-katalog');await T(p,'q3-ekle',B(p,/Kendi ürününü ekle/),[],2000);await S(p,'q4-urun');
 await p.goto(APP+'/dealer/plans');await w(p,2500);await more(p,'Gübre Karışımı','q5');await T(p,'q6-sec',p.getByText('Kalsiyum nitrat',{exact:true}).first(),[],1500);await S(p,'q7-sonuc');
 await p.goto(APP+'/dealer/plans');await w(p,2500);await more(p,'Ayarlar','a1');await S(p,'a2-ayarlar');await v(p.getByText('Yazı boyutu')).first().click();await w(p,1500);await S(p,'a3-yazi');await p.goto(APP+'/frequent-settings');await w(p,2500);await S(p,'a4-sik');
 await p.goto(APP+'/dealer/plans');await w(p,2500);await v(tab(p,'Diğer')).click();await w(p,1200);await T(p,'a5-yardim',B(p,'Yardım'),[],2000);await S(p,'a6-yardim')},
async ek(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await p.goto(APP+'/fields/f1000000-0000-0000-0000-000000000000');await w(p,3000);await p.mouse.move(195,500);await p.mouse.wheel(0,420);await S(p,'n14-arazi-planlari',null,[p.getByText('Gübreleme planları')]);await p.mouse.wheel(0,2500);await S(p,'z3-gecmis');await p.goto(APP+'/dealer/plans');await w(p,2500);await v(tab(p,'Diğer')).click();await w(p,1200);await S(p,'c6b-menu')},
async ikiarazi(){const p=await login(/danışman girişi/i,'calisan@ornek.test');await v(B(p,'Yeni plan')).click();await w(p,2500);await T(p,'p2-ciftci',B(p,/Ali Yılmaz/),[],2500);await S(p,'p2b-arazi',B(p,/Yeni Sera/),[p.getByText('Hangi arazi?')]);
 const f=await sql("select id from public.farmers where full_name='Ali Yılmaz'");const q=await login(/danışman girişi/i,'sahip@ornek.test');await q.goto(APP+'/farmers/'+f);await w(q,3000);await S(q,'b7-bagli',null,[q.getByText(/Uygulamaya bağlı/)])},
};
for(const k of only.length?only:Object.keys(scenes)){try{await scenes[k]()}catch(e){console.log('HATA',k,e.message.split('\n').slice(0,3).join(' | '));for(const c of b.contexts())for(const p of c.pages())await p.screenshot({path:O+'hata-'+k+'.png'}).catch(()=>{})}
 for(const c of b.contexts())await c.close();fs.writeFileSync(O+'r.json',JSON.stringify(R))}
await b.close();
