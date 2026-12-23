import { chromium } from 'playwright';import fs from 'node:fs';
const PW='Ornek-Sifre-1!',O='/home/claude/v/s/',APP='http://localhost:8081',R={};
const b=await chromium.launch();
const login=async(role,mail)=>{const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,locale:'tr-TR',timezoneId:'Europe/Istanbul',geolocation:{latitude:36.3702,longitude:30.2905},permissions:['geolocation']})).newPage();
 await p.goto(APP);await p.waitForTimeout(3000);await p.getByText(role).filter({visible:true}).first().click();
 await p.getByLabel('E-posta adresiniz').filter({visible:true}).fill(mail);await p.getByLabel('Şifreniz').filter({visible:true}).fill(PW);
 await p.getByRole('button',{name:'Giriş yap',exact:true}).filter({visible:true}).click();await p.waitForTimeout(5000);return p};
const snap=async(p,n)=>{await p.waitForTimeout(600);await p.screenshot({path:O+n+'.png'});R[n]=await p.evaluate(()=>[...document.querySelectorAll('[role],div')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>60&&r.height>34&&r.height<420&&r.top>=0&&r.top<844&&parseFloat(s.borderRadius)>=10&&e.innerText&&s.visibility!='hidden'}).map(e=>{const r=e.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom),e.innerText.replace(/\n/g,'|').slice(0,50)]}));console.log('ok',n)};
const go=async(p,u,n,w=3500)=>{try{await p.goto(APP+u);await p.waitForTimeout(w);await snap(p,n)}catch(e){console.log('HATA',n,e.message.split('\n')[0])}};
const p=await login(/danışman girişi/i,'sahip@ornek.test');const v=l=>l.filter({visible:true});
for(const [u,n,w] of [['/dealer/plans','planlar'],['/plans/9a000000-0000-0000-0000-000000000003','gonder'],['/dealer/visits','ziyaret'],['/dealer/map','harita',9000],['/reports','rapor'],['/dealer-employees','calisan'],['/pesticides','ilac'],['/catalog','katalog'],['/farmers/fa000000-0000-0000-0000-000000000000','ciftci']]) await go(p,u,n,w);
try{await p.goto(APP+'/fertilizer-mix');await p.waitForTimeout(3000);await v(p.getByText('Kalsiyum nitrat',{exact:true})).first().click();await snap(p,'karisim')}catch(e){console.log('HATA karisim',e.message.split('\n')[0])}
try{await p.goto(APP+'/plans/new?fieldId=f1000000-0000-0000-0000-000000000009');await p.waitForTimeout(3500);await v(p.getByRole('button',{name:'Gübre ekle'})).first().click();await p.waitForTimeout(1500);await snap(p,'gubre0');await v(p.getByText('NPK ve saf gübreler')).first().click();await p.waitForTimeout(900);
 for(const g of ['16-8-24','20-10-20'])await v(p.getByRole('checkbox',{name:new RegExp(g)})).first().click();await p.waitForTimeout(500);await snap(p,'gubre');
 await v(p.getByRole('button',{name:/2 gübreyi/})).first().click();await p.waitForTimeout(1200);
 await v(p.getByLabel('16-8-24: Dekara miktar')).first().fill('2,5');await v(p.getByLabel('20-10-20: Dekara miktar')).first().fill('3');await p.evaluate(()=>document.activeElement.blur());await snap(p,'doz')}catch(e){console.log('HATA plan',e.message.split('\n')[0]);await p.screenshot({path:O+'hata.png'})}
const f=await login('Çiftçi girişi','ciftci@ornek.test');await go(f,'/farmer/plans','c-planlar');
fs.writeFileSync(O+'r.json',JSON.stringify(R));await b.close();
