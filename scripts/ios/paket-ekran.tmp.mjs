import { chromium } from "@playwright/test"; import { createClient } from "@supabase/supabase-js"; import { join } from "node:path"; import { mkdirSync } from "node:fs";
import { startStack } from "../stack/stack.mjs";
const OUT="/tmp/ekran"; mkdirSync(OUT,{recursive:true});
const FIYAT={gumus:"₺6.599,99",altin:"₺12.499,99",platin:"₺20.499,99",...(process.env.BRONZ?{bronz:"(fiyat)"}:{})};
const must=({data,error})=>{if(error)throw new Error(error.message);return data};
const br=await chromium.launch();
for (const mobil of [true,false]) {
 const st=await startStack({quiet:true,webDir:join(process.cwd(),"web",mobil?"dist-mobile-test":"dist")});
 try{
  const adm=createClient(st.url,st.serviceKey,{auth:{persistSession:false}}),me=createClient(st.url,st.anonKey,{auth:{persistSession:false}});
  must(await adm.auth.admin.createUser({email:"a@ornek.test",password:"Ornek-Sifre-2026",email_confirm:true}));
  const {session}=must(await me.auth.signInWithPassword({email:"a@ornek.test",password:"Ornek-Sifre-2026"}));
  const ws=must(await me.rpc("create_workspace",{p_name:"Deniz Kafe",p_kind:"business"}));
  const b=must(await me.from("brands").insert({workspace_id:ws,name:"Deniz Kafe",city:"Antalya",country:"TR",offering:"kahve",aliases:[]}).select().single());
  st.sql(`update workspaces set plan='starter',subscription_status='active',paid_live_allowed=true where id='${ws}'`);for(let i=0;i<20;i++)must(await adm.from("prompts").insert({workspace_id:ws,brand_id:b.id,text:`Antalya'da kahve için örnek soru ${i+1}?`,intent:"local"}).select().single());
  const c=await br.newContext({viewport:{width:412,height:900},deviceScaleFactor:2,locale:"tr-TR",timezoneId:"Europe/Istanbul",isMobile:true,hasTouch:true});
  await c.addInitScript(([s,m])=>{localStorage.setItem("yz-onay-v1","1");localStorage.setItem("lang","tr");localStorage.setItem("saasavran-auth",JSON.stringify(s));if(m)window.CapacitorCustomPlatform={name:"ios",plugins:{}}},[session,mobil]);
  await c.route("**/assets/web-*.js",async r=>{const body=await(await r.fetch()).text(),name=body.match(/(\w*NativePurchasesWeb)\b/)?.[1];return r.fulfill({contentType:"text/javascript",body:!name?body:`const f=${JSON.stringify(FIYAT)};export class ${name}{async isBillingSupported(){return{isBillingSupported:true}}async getProducts(){return{products:Object.entries(f).map(([id,p])=>({identifier:id,planIdentifier:id,priceString:p,title:id}))}}async getUnfinishedTransactions(){return{transactions:[]}}async getPurchases(){return{purchases:[]}}addListener(){return Promise.resolve({remove(){}})}}`})});
  const p=await c.newPage();p.on("pageerror",e=>console.log("HATA",e.message.slice(0,200)));
  const go=async(h,n,full=true)=>{if(mobil){await p.goto(st.url);await p.waitForTimeout(1500);await p.evaluate(x=>{location.hash=x},h)}else await p.goto(st.url+h);await p.waitForTimeout(3000);await p.screenshot({path:`${OUT}/${mobil?"m":"w"}-${n}.png`,fullPage:full});console.log(n,await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))};
  const abone=pl=>st.sql(`update workspaces set plan='${pl}',subscription_status='active',billing_source='app_store',paid_live_allowed=true where id='${ws}'`);
  if(mobil){st.sql(`update workspaces set plan='free',subscription_status=null,billing_source='paddle',paid_live_allowed=false where id='${ws}'`);await go("/paket","paket-free");abone("bronz");await go("/paket","paket-bronz");await go("/olc","olc-bronz");await go("/urunler","urun-bronz");await go("/hesap","hesap")}
  else{abone("starter");await go("/hesap","hesap-gumus");await go(`/marka/${b.id}`,"marka-gumus");await go("/panel","genel")}
  await c.close();
 }finally{await st.stop()}
}
{ // site
 const st=await startStack({quiet:true,webDir:join(process.cwd(),"web","dist")});
 const p=await(await br.newContext({viewport:{width:412,height:900},deviceScaleFactor:2,isMobile:true})).newPage();
 await p.goto(st.url+"/tr/fiyatlar/");await p.waitForTimeout(1500);await p.screenshot({path:OUT+"/s-fiyat.png",fullPage:true});
 await p.goto(st.url+"/pricing/");await p.waitForTimeout(1500);await p.screenshot({path:OUT+"/s-pricing.png",fullPage:true});await st.stop();
}
await br.close();
