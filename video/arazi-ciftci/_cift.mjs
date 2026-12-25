import { chromium } from 'playwright';import fs from 'node:fs';import {execSync} from 'node:child_process';
const PW='Ornek-Sifre-1!',O='/home/claude/kc/s/',APP='http://localhost:8081',R=fs.existsSync(O+'r.json')?JSON.parse(fs.readFileSync(O+'r.json')):{};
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
const login=async(role,mail)=>{const p=await(await ctx()).newPage();await p.addInitScript(()=>setInterval(()=>{if(!document.body)return;const k=document.createTreeWalker(document.body,4);let n;while(n=k.nextNode())if(/ali\d+@ornek\.test/.test(n.data))n.data=n.data.replace(/ali\d+@ornek\.test/,'ali@ornek.com')},100));p.setDefaultTimeout(9000);await p.goto(APP);await w(p,2500);await v(p.getByText(role)).first().click();await w(p,800);
 await v(p.getByLabel('E-posta adresiniz')).fill(mail);await v(p.getByLabel('Şifreniz')).fill(PW);await v(B(p,'Giriş yap')).click();await w(p,4000);return p};
const code=async m=>{for(let i=0;i<30;i++){const l=await(await fetch('http://127.0.0.1:54324/api/v1/search?query=to:'+encodeURIComponent(m))).json();if(l.messages?.[0]){const f=await(await fetch('http://127.0.0.1:54324/api/v1/message/'+l.messages[0].ID)).json();const c=/\b(\d{6})\b/.exec(f.Text??'')?.[1];if(c)return c}await new Promise(r=>setTimeout(r,500))}};
const blur=p=>p.evaluate(()=>document.activeElement.blur());
const more=async(p,x,n)=>{await T(p,n+'-diger',tab(p,'Diğer'));await T(p,n+'-kutu',B(p,x),[],2500)};
const maskele=(p,m)=>p.evaluate(m=>{const k=document.createTreeWalker(document.body,4);let n;while(n=k.nextNode())if(n.data.includes(m))n.data=n.data.replace(m,'hasan@ornek.com')},m);
const scenes={
async kayit(){const p=await(await ctx()).newPage();p.setDefaultTimeout(9000);const m='ali'+Date.now()+'@ornek.test';const M=()=>maskele(p,m);await p.goto(APP);await w(p,2500);
 await S(p,'k1-roller',null,[B(p,/Çiftçi girişi/)]);await T(p,'k2-ciftci',B(p,/Çiftçi girişi/));await S(p,'k3a-giris');await p.mouse.move(195,500);await p.mouse.wheel(0,2000);await w(p,600);await T(p,'k3-giris',B(p,/Hesap oluştur|Hesabınız yok/));
 await v(p.getByLabel('Adınız soyadınız')).fill('Ali Yılmaz');await v(p.getByLabel('E-posta adresiniz')).fill('ali@ornek.com');await v(p.getByLabel(/ifreniz/)).fill('12345678');await blur(p);await S(p,'k4-form',B(p,'Hesap oluştur'));
 await v(p.getByLabel('E-posta adresiniz')).fill(m);await v(p.getByLabel(/ifreniz/)).fill(PW);await v(B(p,'Hesap oluştur')).last().click();await w(p,2500);const c=await code(m);await v(p.getByLabel(/6 haneli/)).fill(c);await p.evaluate(m=>{const k=document.createTreeWalker(document.body,4);let n;while(n=k.nextNode())if(n.data.includes(m))n.data=n.data.replace(m,'ali@ornek.com')},m);await blur(p);await T(p,'k5-kod',B(p,'Doğrula'),[],4500);
 fs.writeFileSync('/home/claude/kc/mail',m);
 const d=await login(/danışman girişi/i,'sahip@ornek.test');await d.goto(APP+'/farmers/fa000000-0000-0000-0000-0000000000a0');await w(d,3000);await v(B(d,'Bağlantı kodu oluştur')).click();await w(d,3000);await v(B(d,/WhatsApp ile gönder/)).last().scrollIntoViewIfNeeded();await S(d,'b0-bayi-kod',null);
 const k=(await d.innerText('body')).match(/\b(\d)\s?(\d)\s?(\d)\s?(\d)\b(?=[\s\S]{0,60}geçerli)/);const kod=k.slice(1,5).join('');
 await T(p,'b1-kodgir',B(p,/kodunu gir/),[],1500);await v(p.getByLabel('Bağlantı kodu')).fill(kod);await blur(p);await T(p,'b2-kod-yaz',B(p,'Bağlan'),[],4000);await S(p,'b3-baglandi')},
async plan(){const m=fs.readFileSync('/home/claude/kc/mail','utf8');const p=await login('Çiftçi girişi',m);await w(p,1500);
 await S(p,'p1-ilk',null,[p.getByText(/Bugün 2 plan geldi/)]);await p.mouse.move(195,500);
 await p.mouse.wheel(0,330);await S(p,'p2-plan');await p.mouse.wheel(0,330);await S(p,'p3-not');await v(p.getByText('Güncellendi')).last().scrollIntoViewIfNeeded();await S(p,'p4-guncellendi',null,[p.getByText('Güncellendi')]);await p.mouse.wheel(0,3000);await w(p,500);await S(p,'p5-alt');
 await T(p,'p6-eski',p.getByText(/^Eski planlar/),[],2500);await S(p,'p7-eskiler');await p.goto(APP+'/farmer/plans');await w(p,3500);await p.mouse.wheel(0,4000);await w(p,500);await T(p,'p8-iptal',p.getByText('İptal Edilenler'),[],2500);await S(p,'p9-iptaller');
 await p.goto(APP+'/farmer/plans');await w(p,3000);await T(p,'e1-sekme',tab(p,'Arazilerim'),[],2500);await S(p,'e2-arazi')},
async satis(){const m=fs.readFileSync('/home/claude/kc/mail','utf8');await sql(`delete from public.sale_seasons where owner_id=(select id from auth.users where email='${m}')`);const p=await login('Çiftçi girişi',m);await T(p,'s1-profil',tab(p,'Profil'),[],2000);await T(p,'s2-satislarim',B(p,/Satışlarım/),[],2500);await S(p,'s3-sezon-ekle',B(p,/Ürün sezonu ekle/));await v(B(p,/Ürün sezonu ekle/)).click();await w(p,1500);
 await v(p.getByLabel(/Ürün sezonunun adı/)).fill('Domates');await blur(p);await S(p,'s4a-form');console.log((await p.innerText('body')).slice(-500));const inp=p.locator('input[type=date]');if(await inp.count()){await inp.first().fill('2027-06-30')}await blur(p);await T(p,'s4-sezon',B(p,'Kaydet'),[],3000);
 await S(p,'s5-kart');
 await sql(`set timezone='Europe/Istanbul';with u as (select id from auth.users where email='${m}'),e as (insert into public.sale_seasons(owner_id,name,ends_on,currency) select id,'Biber','2026-11-30','TRY' from u returning id,owner_id) insert into public.sales(owner_id,season_id,sold_on,quantity,unit,unit_price,channel,commission_pct) select owner_id,id,d::date,q,'kg',f,'broker',10 from e,(values ('2026-10-12',800,30),('2026-11-05',950,32)) x(d,q,f)`);
 await sql(`insert into public.sales(owner_id,season_id,sold_on,quantity,unit,unit_price,channel,commission_pct) select s.owner_id,s.id,x.d::date,x.q,'kg',x.f,x.c,x.k from public.sale_seasons s,(values ('2026-12-12',900,25,'broker',10),('2026-12-18',1100,27,'direct',0)) x(d,q,f,c,k) where s.name='Domates' and s.owner_id=(select id from auth.users where email='${m}')`);
 await p.goto(APP+'/sales');await w(p,3500);await T(p,'s6-satis-ekle',B(p,'Satış ekle'),[],2500);await v(p.getByLabel('Miktar')).fill('1.250');await v(p.getByLabel(/1 kg fiyatı/)).fill('28');await blur(p);await S(p,'s7-miktar',null,[p.getByLabel('Miktar'),p.getByLabel(/1 kg fiyatı/)]);
 await v(p.getByText('Komisyoncu',{exact:true})).last().click();await w(p,400);await v(p.getByLabel(/Komisyon \/ aracı/)).fill('10');await blur(p);await S(p,'s8-komisyon',null,[p.getByText('Komisyoncu',{exact:true}),p.getByText('Direkt satış',{exact:true}),p.getByLabel(/Komisyon \/ aracı/)]);await T(p,'s9-kaydet',B(p,'Kaydet'),[p.getByText(/= net/)],3500);
 await p.goto(APP+'/sales');await w(p,3500);await S(p,'s10-toplam');await T(p,'s11-kart',B(p,/^Domates\./),[],3000);await S(p,'s12-ozet');await v(p.getByText(/1\.100 kg/)).last().scrollIntoViewIfNeeded();await w(p,300);await v(p.getByText(/1\.100 kg/)).last().click();await w(p,1200);await S(p,'s13-duzelt',null,[B(p,'Düzenle'),B(p,'Sil')]);
 await p.goto(APP+'/sales');await w(p,3500);await p.mouse.move(195,500);await p.mouse.wheel(0,3000);await S(p,'s14-gecmis',null,[p.getByText('Geçmiş sezonlar')])},
async ilac(){const m=fs.readFileSync('/home/claude/kc/mail','utf8');const p=await login('Çiftçi girişi',m);await T(p,'i1-sekme',tab(p,'İlaç Bilgisi'),[],2500);await S(p,'i2-ilk',null,[p.getByText('Domates',{exact:true}),p.getByText('Biber',{exact:true}),p.getByText('Tümü',{exact:true})]);const a=p.getByLabel(/Ticari isim/);
 for(const[n,x]of[['i3-ticari','örnek b'],['i4-etkili','örnekonazol'],['i5-hastalik','külleme'],['i6-zararli','kırmızı örümcek']]){await v(a).fill(x);await blur(p);await w(p,1800);await S(p,n,null,[a])}
 await S(p,'i7-hasat',null,[p.getByText(/Son ilaçlama ile hasat/)]);await S(p,'i8-bombus',null,[p.getByText(/Bombus:.*kovan/)]);await v(a).fill('');await v(p.getByText('Biber',{exact:true})).first().click();await w(p,1800);await S(p,'i9-biber',null,[p.getByText('Orius',{exact:true}).first(),p.getByText('Swirskii',{exact:true}).first()]);await S(p,'i10-secili',null,[p.getByText('Sıkılmaz').first()]);await v(p.getByRole('switch')).click();await w(p,1800);await S(p,'i12-sikilabilir')},
async diger(){const m=fs.readFileSync('/home/claude/kc/mail','utf8');const p=await login('Çiftçi girişi',m);await T(p,'q1-sekme',tab(p,'Karışım'),[],2500);await T(p,'q6-sec',p.getByText('Kalsiyum nitrat',{exact:true}).first(),[],1500);await S(p,'q7-sonuc');
 await v(tab(p,'Profil')).click();await w(p,2000);await S(p,'a1-baska',B(p,/Başka bayi/));await T(p,'a2-yazi',B(p,'Yazı boyutu'),[],1500);await S(p,'a3-yazi');await p.goto(APP+'/farmer/profile');await w(p,3000);await T(p,'a5-yardim',B(p,'Yardım'),[],2500);await S(p,'a6-yardim')},
};
for(const k of only.length?only:Object.keys(scenes)){try{await scenes[k]()}catch(e){console.log('HATA',k,e.message.split('\n').slice(0,3).join(' | '));for(const c of b.contexts())for(const p of c.pages())await p.screenshot({path:O+'hata-'+k+'.png'}).catch(()=>{})}
 for(const c of b.contexts())await c.close();fs.writeFileSync(O+'r.json',JSON.stringify(R))}
await b.close();
