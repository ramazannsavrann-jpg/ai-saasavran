// uygulama metinlerini her dil için düz listeye çevirir: anahtar → metin
import { createRequire } from 'node:module';import fs from 'node:fs';
const root='/home/claude/savran-arazi-takip';const { runnerImport } = await import(createRequire(root+'/apps/web/package.json').resolve('vite').replace(/index\.cjs$/,'dist/node/index.js'));
const { module:m } = await runnerImport(root+'/packages/i18n/src/index.ts');
const out={};const A=['§1','§2','§3','§4'];
const flat=(o,p,r)=>{for(const[k,v]of Object.entries(o)){const q=p?p+'.'+k:k;if(q.startsWith('help.dealer')||q.startsWith('help.farmer')||q.startsWith('admin')||q.startsWith('web'))continue;
 if(typeof v==='string')r[q]=v;else if(typeof v==='function'){for(const a of [A,[3,'§2','§3']]){try{const x=v(...a);if(typeof x==='string'){r[q+'()']=x;break}}catch{}}for(const n of [1,2]){try{const x=v(n,n,n);if(typeof x==='string')r[q+'()'+n]=x}catch{}try{const x=v(n,0);if(typeof x==='string')r[q+'()0'+n]=x}catch{}}}else if(Array.isArray(v))v.forEach((x,i)=>typeof x==='string'?r[q+'.'+i]=x:flat(x,q+'.'+i,r));else if(v&&typeof v==='object')flat(v,q,r)}return r};
for(const l of m.LANGS){m.setLang(l);m.setAreaUnit(l==='tr'?'decare':l==='en'?'acre':'hectare');out[l]=flat(m.tr,'',{})}
const P=JSON.parse(fs.readFileSync(root+'/packages/i18n/src/products.en.json'));for(const l of m.LANGS){const q=l==='tr'?null:JSON.parse(fs.readFileSync(root+`/packages/i18n/src/products.${l}.json`));for(const k of Object.keys(P))out[l]['urun.'+k]=q?(q[k]??k):k}
fs.writeFileSync('/home/claude/kd/m.json',JSON.stringify(out));console.log(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,Object.keys(v).length])));
