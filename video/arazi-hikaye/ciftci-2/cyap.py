s=open('film.html').read()
def cut(a,b):
  i=s.index(a);return s[:i],s[s.index(b):]
A=s[:s.index('/* 1 —')];B2=s[s.index('/* 2 —'):s.index('/* 3 —')];Z=s[s.index('/* 12 —'):]
B2=B2.replace("['Gübre bayileri ve','<b>zirai</b> <b>danışmanlar</b> için']","['Çiftçiler','için']").replace("h.style.fontSize='100px';h.query","h.style.cssText='font-size:150px;text-align:center;top:210px';h.query").replace("b.style.color='#1769D2'","b.style.color='#1769D2'")
B2=B2.replace("u,1.78,.4","u,1.0,.4").replace(",'',.12,.12)",",'',.1,.14)").replace("Y0=480","Y0=470")
Z=Z.replace('Gübre bayileri ve<br>zirai danışmanlar için','Çiftçiler için').replace("font:750 56px/1.16 A","font:750 72px/1.16 A")
M=r'''/* 1 — sorular */
{const S=scene('radial-gradient(1300px 1500px at 45% 40%,#DDF3DC,#9FD3A6)');
const N=[['18-18-18 miydi,<br>20-20-20 mi?',50,620,-3,0,-1],['Dekara kaç<br>kilo demiştin?',470,800,3,1,-1],['2. sulamada ne<br>veriyorduk?',70,1010,2,0,-.1],['Geçen yazdığını<br>bulamadım',430,1190,-3,1,.12],['Domatesi ne zaman<br>toplarım?',50,1390,-2,0,.45],['Kovanı kaç gün<br>çıkaracağız?',440,1570,3,1,.75]];
const E=N.map(([h,x,y,r,k])=>D(`<div style="position:absolute;left:${x}px;top:${y}px;font:750 54px/1.16 A;font-stretch:92%;white-space:nowrap;padding:34px 44px 38px;border-radius:46px ${k?'46px 10px 46px':'46px 46px 10px'};background:${k?'#1769D2':'#fff'};color:${k?'#fff':'#102A43'};box-shadow:0 22px 44px #1b5b2a33">${h}</div>`,S.w));
const h1=head(S,['Hangi','gübreydi?'],'',-.5,.05),h2=head(S,['Kaç','kiloydu?'],'',.98,.06);
S.f.push(u=>{h1.out(u,.84);const X=T[1]-.52;h2.out(u,X);E.forEach((e,i)=>{const [,x,y,r,k,d]=N[i];const p=bk(U(u,d,.36)),s=io(U(u,X+i*.022,.42)),cx=x+e.offsetWidth/2,cy=y+e.offsetHeight/2;
 e.style.opacity=c(p*3);e.style.transform=`translate(${(540-cx)*s+Math.sin(s*2.2)*160*(1-s)*s*4}px,${(1010-cy)*s+(1-p)*90}px) rotate(${r*p+s*220+Math.sin(u*2+i)*.6}deg) scale(${p*(1-s*.985)})`})});}

'''+B2+r'''/* 3 — kodla bağlan */
{const S=scene('linear-gradient(165deg,#DDEBFC,#B7D4F8)');const h=head(S,['Bayinizin/zirai','danışmanınızın','koduyla bağlanın'],'',.05,.12);
const P=phone(S,'n10-baglan'),b=P.pop('n10-baglan',[20,310,370,366],14),t=tap(P,406,16+338*2);
const G=[4,8,2,9].map((n,i)=>D(`<div style="position:absolute;left:${54+i*180}px;top:${16+184*2}px;width:164px;height:196px;border-radius:34px;background:#fff;border:6px solid #1769D2;text-align:center;font:900 150px/182px A;color:#102A43;box-shadow:0 40px 70px #0a254040">${n}</div>`,P));
S.f.push(u=>{const a=q(U(u,-.05,.7));P.set(540,L(1650,1440,a),.96+u*.01,L(26,7,a),L(-28,-10,a)+u*5,L(4,-1,a));
 G.forEach((e,i)=>{const p=bk(U(u,.5+i*.22,.36));e.style.visibility=u>.5+i*.22?'visible':'hidden';e.style.transform=`translate3d(0,${(1-p)*-760}px,${L(420,120,c(p))}px) rotate(${(1-p)*(i%2?40:-40)}deg)`});
 b.lift(o(U(u,1.7,.3)),110,1.1);t.go(u,2.25)});}

/* 4 — bildirim */
{const S=scene('linear-gradient(160deg,#E9FBF4,#A5E3CF)');head(S,['Yeni planınız','bildirimle gelsin'],'',.04,.08);
const Q=phone(S,`<img src=c01-planlarim.png class=y2><div class=y1 style="position:absolute;inset:0;background:linear-gradient(170deg,#0b4d9c,#1769D2 45%,#58b7ea)"><div style="position:absolute;top:470px;width:100%;text-align:center;color:#fff;font:700 210px/1 Inter;letter-spacing:-.04em">14:20</div><div style="position:absolute;top:410px;width:100%;text-align:center;color:#fff;font:600 42px/1 Inter">21 Aralık Pazartesi</div></div>`),y1=Q.querySelector('.y1');
const no=D(`<div style="position:absolute;left:34px;top:66px;width:744px;border-radius:46px;background:#fff;padding:32px;display:flex;gap:26px;align-items:center;font-family:Inter"><img src=icon.jpg style="width:122px;border-radius:28px;border:2px solid #e3e9f1"><div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:center;font-size:38px;font-weight:800;color:#102a43">Yeşil Vadi Tarım<span style="font-size:28px;font-weight:500;color:#5b6b7d">şimdi</span></div><div style="font-size:32px;letter-spacing:-.02em;white-space:nowrap;line-height:1.3;color:#33475b;font-weight:500;margin-top:4px">Yeni gübreleme planlamanız hazır.<br>Sahil Serası</div></div></div>`,Q);
const t=tap(Q,420,170),k=Q.pop('c01-planlarim',[20,120,370,289],16);
S.f.push(u=>{const a=q(U(u,-.05,.6)),w=U(u,.72,.34),sh=w>0&&w<1?Math.sin(w*44)*7*(1-w):0;Q.set(540+sh,L(1750,1470,a),1.02+u*.008,L(24,4,a),L(28,-9,a)+u*4,0);
 const n=bk(U(u,.6,.42)),z=o(U(u,.85,.35)),g=o(U(u,1.92,.2));no.style.visibility=u>.6&&g<1?'visible':'hidden';no.style.transform=`translate3d(0,${(1-n)*-260}px,${L(4,120,z)}px) scale(${L(1,1.12,z)*(1-.1*g)})`;no.style.opacity=1-g;no.style.clipPath=u<.72?`inset(${Math.max(0,(1-n)*230)}px -80px -120px -80px)`:'none';no.style.boxShadow='0 50px 90px #0a254059';
 t.go(u,1.82);const v=io(U(u,1.92,.34));y1.style.clipPath=v>0?`circle(${(1-v)*1900}px at 50% 10%)`:'none';y1.style.visibility=v>=1?'hidden':'visible';k.lift(bk(U(u,2.2,.35)),150,1.1)});}

/* 5 — sulama sulama plan */
{const S=scene('radial-gradient(1200px 1200px at 70% 55%,#3C8CEB,#1769D2 60%,#1259B8)');head(S,['Hangi sulamada','kaç kilo, görün'],'b',.04,.08);
const P=phone(S,'c02-plan'),K=[[20,333,370,478],[20,531,370,604],[20,657,370,803]].map(b=>P.pop('c02-plan',b,16));
S.f.push(u=>{const a=q(U(u,-.05,.65));P.set(540,L(1800,1420,a),.94+u*.012,L(30,9,a),L(-34,-15,a)+u*5,L(-6,2,a));K.forEach((k,i)=>k.lift(bk(U(u,.42+i*.3,.4)),170,1.13,[-24,30,-14][i],[-24,0,24][i],[-2,1.5,-1.5][i]))});}

/* 6 — araziler + eski planlar */
{const S=scene('linear-gradient(165deg,#F3FBE9,#CBE9B4)');head(S,['Arazileriniz ve eski','planlarınız bir arada'],'',.04,.07).style.fontSize='104px';
const A=phone(S,'n04-arazilerim'),B=phone(S,'c03-eski'),a1=A.pop('n04-arazilerim',[20,103,370,190],16),a2=A.pop('n04-arazilerim',[20,202,370,288],16),b1=B.pop('c03-eski',[20,212,370,307],16);
S.f.push(u=>{const a=q(U(u,-.05,.6)),b=q(U(u,.12,.6));A.style.zIndex=u<1?3:1;B.style.zIndex=u<1?1:3;A.set(L(-600,380,a),1330,.76,6,L(55,17,a)-u*3,-4);B.set(L(1700,745,b),1530,.76,6,L(-55,-17,b)+u*3,4,-60);
 const f=1-U(u,.88,.14);a1.lift(bk(U(u,.35,.35))*f,150,1.16,10);a2.lift(bk(U(u,.5,.35))*f,150,1.16,10);b1.lift(bk(U(u,1.0,.4)),190,1.22,-40,0,-2)});}

/* 7 — hasat */
const NOT=(S,k)=>D(`<div style="position:absolute;left:0;width:1080px;bottom:250px;text-align:center;font:650 38px/1.2 A;color:${k}">Örnek: Emamectin, sera domatesi.<br>Uygulamadan önce ürün etiketini okuyun.</div>`,S.e);
const kart=(S,f,b,z)=>D(`<div class=po style="left:0;top:0;width:${(b[2]-b[0])*z}px;height:${(b[3]-b[1])*z}px;border-radius:40px;box-shadow:0 60px 110px #40100a66"><img src=${f}.png style="width:${390*z}px;left:${-b[0]*z}px;top:${-b[1]*z}px"></div>`,S.w);
const RK=(S,k,y=610)=>D(`<div style="position:absolute;left:0;width:1080px;top:${y}px;text-align:center;white-space:nowrap;color:${k};font:900 660px/1 A;font-stretch:80%;letter-spacing:-.04em"><span>0</span><span style="font-size:190px;letter-spacing:-.02em;margin-left:34px">gün</span></div>`,S.w);
{const S=scene('radial-gradient(1200px 1200px at 50% 60%,#FF7A4D,#E9502B 62%,#CF3D1B)');head(S,['İlaçtan kaç gün sonra','hasat yapılır, bakın'],'b',.04,.06).style.fontSize='98px';
const n=RK(S,'#fff'),k=kart(S,'c05-ilac',[30,424,368,508],2.72);NOT(S,'#fff');
S.f.push(u=>{n.firstChild.textContent=Math.round(7*o(U(u,.25,.9)));n.style.transform=`scale(${1+.05*Math.sin(U(u,1.1,.3)*Math.PI)+u*.012})`;const a=bk(U(u,.55,.45));k.style.visibility=a>0?'visible':'hidden';k.style.transform=`translate3d(80px,${L(1950,1270,a)}px,120px) rotateX(${L(-60,4,a)}deg) rotateY(${-8+u*4}deg) rotate(-3deg)`});}

/* 8 — arı kovanı */
{const S=scene('radial-gradient(1200px 1200px at 50% 60%,#FFE07A,#FFC93C 60%,#F7B21B)');head(S,['Arı kovanını kaç gün','çıkaracağınızı bilin'],'',.04,.06).style.fontSize='100px';
const n=RK(S,'#102A43'),k=kart(S,'c05-ilac',[34,506,362,557],2.86);NOT(S,'#102A43');
const BEE=[0,1,2,3].map(()=>D(`<svg viewBox="-60 -50 120 100" width=190 height=158 style="left:-95px;top:-79px"><g class=kn fill="#ffffffd9" stroke="#102A43" stroke-width=4><ellipse cx=-6 cy=-30 rx=15 ry=25 transform="rotate(-24 -6 -30)"/><ellipse cx=16 cy=-28 rx=13 ry=22 transform="rotate(20 16 -28)"/></g><ellipse rx=42 ry=27 fill="#FFB400" stroke="#102A43" stroke-width=5 /><path d="M-14 -25V25M6 -26V26M24 -21V21" stroke="#102A43" stroke-width=10 /><circle cx=33 cy=-5 r=4 fill="#102A43"/></svg>`,S.e));
S.f.push(u=>{n.firstChild.textContent=Math.round(3*o(U(u,.2,.6)));n.style.transform=`scale(${1+.05*Math.sin(U(u,.8,.3)*Math.PI)+u*.012})`;const a=bk(U(u,.45,.42));k.style.visibility=a>0?'visible':'hidden';k.style.transform=`translate3d(71px,${L(1950,1330,a)}px,120px) rotateX(${L(-60,4,a)}deg) rotateY(${8-u*4}deg) rotate(2.5deg)`;
 BEE.forEach((e,i)=>{const p=U(u,-.1+i*.16,1.9),x=L(-140,1240,p),y=[700,1190,960,600][i]+Math.sin(p*9+i*2)*80;e.style.transform=`translate(${x}px,${y}px) rotate(${Math.cos(p*9+i*2)*16}deg) scale(${[1,.8,1.15,.7][i]})`;e.querySelector('.kn').setAttribute('transform',`scale(1 ${.55+.45*Math.abs(Math.sin(u*38+i))})`)})});}

/* 9 — karışım */
{const S=scene('radial-gradient(1200px 1300px at 30% 55%,#8A5BDB,#6D3FC0 60%,#5B31A8)');head(S,['Hangi gübreler aynı','tanka konmaz, görün'],'b',.04,.07).style.fontSize='104px';
const P=phone(S,'b8-karisim',395),R=[[20,419,371,573],[20,574,371,634],[20,634,371,692],[20,692,371,750]].map((b,i)=>P.pop('b8-karisim',b,12,395));
S.f.push(u=>{const a=q(U(u,-.05,.65));P.set(L(1500,540,a),1440,1.0,L(20,10,a),L(-50,13,a)-u*5,L(-6,-3,a));R.forEach((r,i)=>r.lift(bk(U(u,.4+i*.2,.36)),180-i*22,1.09,i%2?26:-22,i*14,i%2?1:-1))});}

/* 10 — satışlar */
{const S=scene('radial-gradient(1300px 1300px at 30% 55%,#1C9A67,#0E7A4F 60%,#0B6742)');head(S,['Satışınızı yazın,','net kazancınızı görün'],'b',.04,.07).style.fontSize='100px';
const n=D(`<div style="position:absolute;left:0;width:1080px;top:560px;text-align:center;white-space:nowrap;color:#fff;font:900 236px/1 A;font-stretch:76%;letter-spacing:-.03em">0</div>`,S.w),l=D(`<div class=lab style="left:0;top:0">Yalnız siz görürsünüz</div>`,S.e);l.style.zIndex=9;
const P=phone(S,'n07-satislarim'),k=P.pop('n07-satislarim',[20,148,370,285],16),g=P.pop('n07-satislarim',[20,370,370,470],16),g2=P.pop('n07-satislarim',[20,485,370,585],16);
S.f.push(u=>{const a=q(U(u,-.05,.65));n.textContent=Math.round(88796*o(U(u,.3,1.2))).toLocaleString('tr-TR')+' ₺';n.style.transform=`scale(${1+.05*Math.sin(U(u,1.4,.3)*Math.PI)})`;P.set(540,L(1900,1660,a),.98,L(30,9,a),L(28,11,a)-u*5,0);k.lift(bk(U(u,.4,.4)),170,1.1);g.lift(bk(U(u,.7,.4)),130,1.06,-20,10);g2.lift(bk(U(u,.85,.4)),130,1.06,20,20);
 const p=bk(U(u,1.3,.35));l.style.transform=`translate(${540-l.offsetWidth/2}px,1490px) rotate(-3deg) scale(${p})`;l.style.visibility=p>0?'visible':'hidden'});}

/* 11 — yazı boyutu */
{const S=scene('linear-gradient(165deg,#FFFFFF,#CFE4FB)');
const h=D(`<div class=h style="transform-origin:0 0"><div class=a style="transform-origin:0 0;white-space:nowrap">Yazıları büyütün,</div><div class=a style="transform-origin:0 0;white-space:nowrap">rahat okuyun</div></div>`,S.e);
const P=phone(S,'<img src=c11-yazi.png class=z1><img src=c12-plan-buyuk.png class=z2>'),k=P.pop('c11-yazi',[20,406,370,470],14),t=tap(P,406,16+438*2),z1=P.querySelector('.z1'),z2=P.querySelector('.z2');const w=P.pop('c12-plan-buyuk',[20,368,370,514],16);
S.f.push(u=>{const a=q(U(u,-.05,.6)),b=bk(U(u,.62,.45));h.children[0].style.transform=`scale(${L(.42,1,b)})`;h.children[1].style.transform=`translateY(${L(-62,0,b)}px) scale(${L(.42,1,b)})`;P.set(540,L(1800,1420,a),.96+u*.012,L(26,8,a),L(-26,-11,a)+u*6,0);
 k.lift(o(U(u,.18,.3))*(1-U(u,.72,.12)),130,1.1);t.go(u,.6);const v=io(U(u,.7,.3));z2.style.opacity=v;z2.style.transform=`scale(${L(.8,1,v)})`;z2.style.transformOrigin='50% 40%';w.lift(bk(U(u,1.05,.4)),200,1.2,0,0,-2)});}

'''
open('cfilm.html','w').write(A+M+Z)
u=open('uret.py').read();i=u.index('seg=[[');j=u.index('TE=1.24')
u=u[:i]+"seg=[[x] for x in [(.24,1.965),(2.538,4.66),(5.175,8.315),(8.754,10.872),(11.375,13.818),(14.136,16.31),(16.603,18.851),(19.303,21.12),(21.349,23.796),(24.061,26.661),(26.953,28.357),(28.631,29.596),(29.957,32.269),(32.542,34.0)]]\n"+u[j:]
u=u.replace('TE=1.24','TE=1.15').replace("hold={0:.32,1:.3,4:.75,5:.25,11:1.75,12:.45}","hold={0:.55,1:.35,3:.95,4:.25,5:.3,7:.4,8:.25,9:.3,10:.65,11:1.75,12:.45}").replace("'z.json'","'cz.json'").replace("'v.html'","'cv.html'").replace("'film.html'","'cfilm.html'").replace('mini','cmini')
import re
u=re.sub(r"IR=\{.*\}","IR={1:[540,1010],3:[560,1240],4:[540,1290],5:[420,1290],6:[600,1500],7:[540,1000],8:[540,960],9:[420,1300],10:[540,700],12:[540,1000],13:[560,960]}",u)
u=re.sub(r"\['#C9DFF9'.*?\]","['#CBE0FA','#C4EEDF','#1769D2','#DDF1CB','#E9502B','#FFC93C','#6D3FC0','#0E7A4F','#E4F0FC']",u)
u=u.replace(".read().replace('__KOK__'",".read().replace('mini${i}.jpg','cmini${i}.jpg').replace('__KOK__'")
open('curet.py','w').write(u)
for f in ('mini','bak','cek'):
  t=open(f+'.py').read().replace('z.json','cz.json').replace('film/v.html','film/cv.html').replace("'mini{i}.jpg'","'cmini{i}.jpg'").replace("'q.jpg'","'cq.jpg'").replace("'tmp_'","'ctmp_'");open('c'+f+'.py','w').write(t)
s=open('cfilm.html').read()
def r(a,b):
  global s
  assert a in s,a[:60]; s=s.replace(a,b)
r("['Çiftçiler','için']","['Çiftçiler için']");r("font-size:150px;text-align:center;top:210px","font-size:146px;text-align:center;top:260px;left:20px;right:20px;color:#1769D2")
r("'koduyla bağlanın'],'',.05,.12)","'koduyla bağlanın'],'',.05,.12);h.style.fontSize='106px'");r("L(1650,1440,a),.96","L(1650,1490,a),.94")
r("L(1800,1420,a),.94+u*.012,L(30,9,a),L(-34,-15,a)+u*5","L(1800,1235,a),.75+u*.01,L(30,7,a),L(-34,-15,a)+u*5")
r("[30,424,368,508],2.72","[24,419,367,507],2.68")
r("L(1900,1660,a),.98","L(1900,1790,a),.98");r("px,1490px) rotate(-3deg)","px,800px) rotate(-2deg)")
r("z2.style.opacity=v;z2.style.transform=`scale(${L(.8,1,v)})`;z2.style.transformOrigin='50% 40%'","z2.style.clipPath=`circle(${v*1500}px at 50% ${438/844*100}%)`")
open('cfilm.html','w').write(s)
