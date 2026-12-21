import re,json
base=open('v3.html').read()
css=base[base.index('<style>'):base.index('</style>')]+'''
.kilit{position:absolute;inset:0;background:linear-gradient(170deg,#0b3a75,#1668d8 55%,#58b7ea)}
.saat{position:absolute;left:0;right:0;top:400px;text-align:center;color:#fff;font-size:190px;font-weight:700;letter-spacing:-.03em}
.dur{position:absolute;left:62px;top:34px;color:#fff;font-size:34px;font-weight:700}
.gun{position:absolute;left:0;right:0;top:640px;text-align:center;color:#fff;font-size:42px;font-weight:600}
.bil{position:absolute;left:22px;right:22px;top:92px;border-radius:44px;background:#fff;box-shadow:0 24px 60px #00143a66;padding:30px 30px;display:flex;gap:26px;align-items:center}
.bil img{width:120px;border-radius:28px;border:1px solid #e3e9f1}.bil>div{flex:1}.bil b i{float:right;font-style:normal;font-weight:500;font-size:30px;color:#7b8a9a;margin-top:6px}.bil b{display:block;font-size:40px;font-weight:800;color:#102a43}.bil span{font-size:34px;line-height:1.28;color:#33475b;font-weight:500}
.alt{position:absolute;top:1245px;width:1080px;text-align:center;font-size:54px;font-weight:700;color:#1668d8}
</style>'''
i=base.index('<div class=s data-a=0 '); logo=base[i:base.index('<div class=s data-a=3 ')]
j=base.index('<div class=s data-a=34 '); end=base[j:base.index('<script>')]; js=base[base.index('<script>'):]
for A,Z in (('logo(t);S','logo(t*1.25);S'),('e(u/.4)','e(u/.28)'),('(+m.dataset.d||0))/.6)','(+m.dataset.d||0)*.4)/.38)'),('(u-.35)/.4','(u-.2)/.3'),('(u-1.1)/.45','(u-.5)/.35')):
  assert A in js,A;js=js.replace(A,Z)
js=js.replace("s.querySelectorAll('.pop')","s.querySelectorAll('.nab').forEach(m=>{const w=c((u-1.1)/.5);m.style.transform=`scale(${1+.16*Math.sin(w*Math.PI)})`});s.querySelectorAll('.alt').forEach(m=>{m.style.opacity=e((u-1.55)/.3)});s.querySelectorAll('.bil').forEach(m=>{const x=c((u-.3)/.55),k=x-1,p=x<=0?0:1+2.1*k*k*k+1.1*k*k;m.style.transform=`translateY(${(1-p)*-330}px)`;m.style.visibility=u<.3?'hidden':'visible';const w=c((u-.4)/.4),sh=w>0&&w<1?Math.sin(w*40)*4*(1-w):0;m.parentElement.style.marginLeft=sh+'px'});\ns.querySelectorAll('.pop')")
def sub(t,y=470): return f'<div class=sub style="top:{y}px">{t}</div>' if t else ''
def one(t,f,sb='',x=''):
  o=75 if sb else 0
  return f'<h1>{t}</h1>{sub(sb)}<div class=p style="--w:660px;left:210px;top:{530+o}px"><img src={f}.png></div>{x}'
def two(t,l,r,L='',R='',sb=''):
  o=(125 if '<br>' in sb else 70) if sb else 0
  tag=lambda x,y,n,d='':f'<div class=tag {d} style="left:{x}px;width:240px;text-align:center;padding:14px 0;top:{y}px">{n}</div>' if n else ''
  return f'<h1>{t}</h1>{sub(sb)}<div class=p data-r=-3 style="--w:500px;left:42px;top:{610+o}px"><img src={l}.png></div><div class=p data-r=3 data-d=.25 style="--w:500px;left:538px;top:{720+o}px"><img src={r}.png></div>{tag(172,510+o,L)}{tag(668,620+o,R,"data-d=.25")}'
def bil(t,ar,sb=''):
  return f'''<h1>{t}</h1><div class=p style="--w:860px;left:110px;top:560px;padding:0;height:1500px"><div class=kilit><div class=dur>14:20</div><div class=saat>14:20</div><div class=gun>21 Aralık Pazartesi</div></div><div class=bil><img src=icon.jpg><div><b>Yeşil Vadi Tarım<i>şimdi</i></b><span>Yeni gübreleme planlamanız hazır.<br>{ar}</span></div></div></div>'''
def magaza():
  return '''<h1 style="font-size:70px">App Store’a girin,<br>Savran Arazi Takip’i indirin</h1><div class=p style="--w:980px;left:50px;top:550px;background:#fff;padding-top:64px"><div style="position:relative"><img src=magaza.png><img class=nab src=indir.png style="position:absolute;left:35.77%;top:13.27%;width:20.1%"></div></div>'''
def crop(src,box,name):
  from PIL import Image
  k=3; im=Image.open(src+'.png').convert('RGB'); im.crop([int(v*k) for v in box]).save(name+'.png')

SP={'bayi':[(.27,2.98),(3.66,5.53),(6.12,8.17),(8.68,10.95),(11.39,13.64),(14.05,16.06),(16.53,18.46),(19.04,24.7),(25.22,28.38),(28.81,31.34),(31.75,34.47),(34.93,37.67),(38.2,39.82),(40.21,43.01),(43.57,45.01)],
'ciftci':[(.23,2.76),(3.28,5.19),(5.72,8.23),(8.71,11.46),(12.1,14.51),(15.06,17.48),(17.92,19.88),(20.44,22.94),(23.47,27.83),(28.26,29.93),(30.48,33.3),(33.77,35.25)]}
def sure(n,i,N,bi):
  x,y=SP[n][i];v=(y-x+.16)/1.24
  if i==0: return round(max(2.6,.3+v+.15),2)
  if i==N-1: return 2.6
  return round(max(1.9,(.75 if i==bi else .15)+v+.12),2)
def build(out,altyazi,sc,son=None):
  sc=sc+[(4,magaza())]
  N=len(sc)+2;bi={'bayi':5,'ciftci':2}[out];assert N==len(SP[out]);sc=[(sure(out,i+1,N,bi),x) for i,(d,x) in enumerate(sc)]
  t=sure(out,0,N,bi);h=logo.replace('data-b=3>',f'data-b={t}>').rstrip();assert h.endswith('</div>');h=h[:-6]+f'<div class=alt style="left:0">{altyazi}</div></div>\n';B=[0,t]
  for d,x in sc: h+=f'<div class=s data-a={t} data-b={t+d}>{x}</div>\n'; t+=d;B.append(round(t,2))
  E2=end
  if son:
    for a,b in zip(('b4-harita','c2-plan','b1-planlar'),son): E2=E2.replace('src='+a+'.png','src='+b+'.png')
  h+=re.sub(r'data-a=34 data-b=38.5',f'data-a={t} data-b={t+2.6}',E2);B.append(t+2.6)
  open(out+'.html','w').write('<!doctype html><meta charset=utf-8>'+css+'<body>\n'+h+js);json.dump(B,open(out+'.json','w'));print(out,B)
crop('b07-gonder',(18,506,372,572),'pop-gonder')
pop=lambda f,y:f'<img class=pop src={f}.png style="top:{y}px">'
build('bayi','Gübre bayileri için',[
 (4,two('Çiftçinizi ve arazisini kaydedin','b01-ciftci-ekle','b02-ciftci-detay')),
 (3.5,one('Arazinin yerini haritada işaretleyin','b03-konum')),
 (4,two('Gübreyi seçin, dekara miktarını yazın','b04-gubre-sec','b05-doz')),
 (4,one('Planı tek dokunuşla çiftçinize gönderin','b07-gonder','',pop('pop-gonder',1378))),
 (4.5,bil('Çiftçinizin telefonuna bildirim gitsin','Sahil Serası')),
 (3.5,one('Çalışanlarınızı ekibinize ekleyin','b10-calisanlar')),
 (5,two('Tüm ekip aynı planda buluşur','b09-planlar','b18-calisan-planlar','Bayi','Çalışan','Siz yazın, ekibiniz görsün.<br>Ekibiniz yazsın, siz görün.')),
 (3.5,one('Kim yazdı, kim ziyaret etti, raporda görün','b15-rapor')),
 (4,two('Arazileri haritada görün, rotanızı çıkarın','b11-harita','b12-rota')),
 (3.5,one('Uzun süredir gidilmeyen araziyi hemen fark edin','b13-ziyaret')),
 (4,two('İlaç bilgisi ve gübre karışımı elinizin altında','d3-ilac','b8-karisim')),
 (3.5,one('Kendi ürününüzü kataloğa ekleyin','b16-katalog'))],('b4-harita','c2-plan','b09-planlar'))
crop('c05-ilac',(30,474,330,506),'pop-hasat')
build('ciftci','Çiftçiler için',[
 (3.5,one('Bayinizin verdiği kodla bağlanın','c10-baglan')),
 (4.5,bil('Yeni planınız telefonunuza bildirimle gelsin','Domates Serası')),
 (4.5,two('Hangi sulamada hangi gübre, kaç kilo, görün','c01-planlarim','c02-plan')),
 (4,two('Arazileriniz ve eski planlarınız bir arada','c04-arazilerim','c03-eski')),
 (4,one('İlaçtan kaç gün sonra hasat yapılır, bakın','c05-ilac','','<img class=pop src=pop-hasat.png style="top:1320px;background:#fff;padding:24px 28px">')),
 (4,one('Arı kovanını kaç gün çıkaracağınızı bilin','c05-ilac','','<img class=pop src=kovan.png style="top:1376px">')),
 (3.5,one('Hangi gübreler aynı tanka konmaz, görün','c06-karisim')),
 (5,two('Satışınızı yazın, net kazancınızı görün','c07-satislarim','c08-satis-detay','','','Yalnız siz görürsünüz, bayiniz göremez.')),
 (3.5,two('Yazıları büyütün, rahat okuyun','c11-yazi','c12-plan-buyuk'))],('c05-ilac','c07-satislarim','c02-plan'))
