import json,base64,io,sys,glob,os
from PIL import Image
sys.path.insert(0,'/home/claude/kc');from senaryo import B
K='/home/claude/kc/';R=json.load(open(K+'s/r.json'))
# vurgusu ölçülmemiş sahnelerin yakın çekim alanı (x,y,g,y) ekran pikseli
Z={'k3-giris':(20,576,350,220),'k4-form':(20,165,350,300),'k5-kod':(20,162,350,160),'b2-kod-yaz':(20,180,350,190),'b0-bayi-kod':(60,376,270,366),'s7-miktar':(20,402,350,274),'b3-baglandi':(20,175,350,78),
'p1-ilk':(20,120,350,160),'p2-plan':(28,182,335,260),'p3-not':(20,112,350,76),'p4-guncellendi':(20,212,350,145),'p9-iptaller':(20,160,350,108),'e2-arazi':(20,143,350,192),
's4-sezon':(20,145,350,360),'s8-komisyon':(20,670,350,174),'s9-kaydet':(20,655,350,145),'s10-toplam':(20,146,350,142),'s12-ozet':(20,166,350,252),'s14-gecmis':(20,560,350,148),
'i2-ilk':(20,262,350,140),'i7-hasat':(28,430,340,195),'i8-bombus':(28,430,340,195),'i9-biber':(20,430,350,115),'i10-secili':(28,274,340,260),'i12-sikilabilir':(20,434,350,50),'q7-sonuc':(20,418,350,245),'a3-yazi':(20,200,350,225)}
def enc(im,q=92):
  b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
def bolge(ad):
  r=R.get(ad,{});m=[x for x in r.get('mark',[]) if x]
  if r.get('tap'):m=m or [r['tap']]
  if ad in Z and Z[ad]:return Z[ad]
  if not m:return None
  x=min(a[0] for a in m);y=min(a[1] for a in m);X=max(a[0]+a[2] for a in m);Y=max(a[1]+a[3] for a in m)
  return (x,y,X-x,Y-y)
F='/home/claude/savran-arazi-takip/'+os.popen('cd /home/claude/savran-arazi-takip; dirname $(dirname $(find node_modules -name Inter_800ExtraBold.ttf | head -1))').read().strip()+'/'
def font(w,n):
  p=glob.glob(F+f'{w}*/Inter_*.ttf');p=[a for a in p if 'Italic' not in a][0]
  return f"@font-face{{font-family:I;font-weight:{w};src:url(data:font/ttf;base64,{base64.b64encode(open(p,'rb').read()).decode()})}}"
FONT=''.join(font(w,0) for w in (500,600,700,800))
CSS='''*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;background:#fff;font-family:I;color:#102A43;overflow:hidden;position:relative}
.sol{position:absolute;left:0;top:0;width:740px;height:1010px;background:#1769D2}
.tel{position:absolute;left:153px;top:28px;width:434px;height:958px;border-radius:66px;background:#0b1622;padding:11px;box-shadow:0 26px 60px #06265566}
  .ek{width:412px;height:936px;border-radius:56px;overflow:hidden;position:relative}
.sb{height:44px;display:flex;justify-content:space-between;align-items:center;padding:6px 32px 0 40px;font-weight:700;font-size:17px}
.ada{position:absolute;left:50%;top:9px;width:108px;height:30px;margin-left:-56px;border-radius:20px;background:#0b1622}
.ek img.s{width:412px;height:892px;display:block}
.halka{position:absolute;border:5px solid #FF7A1A;border-radius:18px;box-shadow:0 0 0 5px #ff7a1a38}
.dok{position:absolute;width:74px;height:74px;margin:-37px;border-radius:50%;background:#ff7a1a59;border:5px solid #fff;box-shadow:0 4px 18px #0006}
.sag{position:absolute;left:820px;right:90px;top:0;height:1010px;display:flex;flex-direction:column;justify-content:center;gap:34px}
.bol{font-size:32px;font-weight:700;color:#1769D2;display:flex;gap:18px;align-items:center}
.rol{background:#102A43;color:#fff;border-radius:12px;padding:8px 18px;font-size:26px}
h1{font-size:72px;line-height:1.1;font-weight:800;letter-spacing:-1.5px;text-wrap:balance}
.yak{align-self:flex-start;border-radius:26px;overflow:hidden;border:3px solid #C9DAEE;box-shadow:0 14px 34px #102a4322}
.yak img{display:block}
.alt{position:absolute;left:0;right:0;bottom:0;height:70px;background:#102A43;display:flex;gap:6px;align-items:center;padding:0 28px}
.alt i{height:10px;border-radius:5px;background:#ffffff33;flex:1;overflow:hidden}.alt i b{display:block;height:100%;background:#45B6E8}
.not{position:absolute;right:28px;bottom:84px;font-size:22px;font-weight:500;color:#5b6f84}
.bil{position:absolute;left:14px;right:14px;top:50px;background:#fffffff2;border-radius:24px;padding:14px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px #0004;font-size:16px;line-height:1.3}
.bil img{width:46px;height:46px;border-radius:11px;background:#fff}.bil b{font-weight:700;display:block}
  .mg{display:flex;gap:24px}.mg span{display:flex;align-items:center;gap:20px;background:#102A43;color:#fff;border-radius:22px;padding:0 40px;height:104px;font-size:44px;font-weight:700}
.ad{border-top:3px solid #C9DAEE;padding-top:30px}.ad p{font-size:30px;font-weight:600;color:#526a82;margin-bottom:2px}.ad b{display:block;font-size:60px;font-weight:800;color:#1769D2;letter-spacing:-1.5px}.logo{height:190px;align-self:flex-start}'''
LOGO='data:image/png;base64,'+base64.b64encode(open(K+'logo.png','rb').read()).decode()
def sayfa(bi,si,mod='c'):
  b,rol,l=B[bi];ad,bas,_=l[si];ad,*et=ad.split('@');et=et[0] if et else ''
  im=Image.open(f'{K}s/{ad}.png').convert('RGB');k=412/390;r=R.get(ad,{})
  c='#%02x%02x%02x'%im.getpixel((600,6));kara=sum(im.getpixel((600,6)))<420
  tel=f'<img class=s src="{enc(im)}">'
  over=''
  intro=et in('giris','kapanis')
  if not intro and et!='son':
    if r.get('tap'):
      x,y,w,h=r['tap'];over+=f'<div class=halka style="left:{x*k-5}px;top:{y*k+44-5}px;width:{w*k+10}px;height:{h*k+10}px"></div><div class=dok style="left:{(x+w*.72)*k}px;top:{(y+h*.62)*k+44}px"></div>'
    else:
      m=[bolge(ad)] if (ad in Z and Z[ad]) else [q for q in r.get('mark',[]) if q]
      for x,y,w,h in [q for q in m if q]:over+=f'<div class=halka style="left:{x*k-8}px;top:{y*k+44-6}px;width:{w*k+16}px;height:{h*k+12}px"></div>'
  if et=='bildirim':over=''
  if mod=='a':over=''
  if mod=='b':over=over.split('<div class=dok')[0]
  if et=='bildirim' and mod!='a':over+=f'<div class=bil><img src="{LOGO}"><div><b>Yeni gübreleme planlamanız hazır</b>Yeni Sera · Yeşil Vadi Tarım</div></div>'
  yak='';z=None if intro or et=='son' else ((164,756,62,84) if ad=='p1-yeni' else bolge(ad))
  if ad=='b0-bayi-kod':rol='Onun ekranı'
  if z:
    x,y,w,h=z;p=4;x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(390,x+w+p),min(844,y+h+p)
    cr=im.crop([int(v*3) for v in (x0,y0,x1,y1)])
    if ad=='p1-yeni':
      px=cr.load()
      for yy in range(int((770-y0)*3)):
        for xx in range(cr.width):
          a=px[xx,yy]
          if yy<(760-y0)*3 or (a[0]<235 and a[2]-a[0]<75):px[xx,yy]=(255,255,255)
    o=min(1000/(x1-x0),500/(y1-y0),3.0)
    yak=f'<div class=yak><img style="width:{(x1-x0)*o:.0f}px" src="{enc(cr)}"></div>'
  if et=='bildirim':yak=f'<div class=yak style="display:flex;gap:28px;align-items:center;padding:30px 40px;font-size:36px;line-height:1.35;width:1000px"><img src="{LOGO}" style="height:110px"><div><b>Yeni gübreleme planlamanız hazır</b><br>Yeni Sera · Yeşil Vadi Tarım</div></div>'
  bar=''.join(f'<i><b style="width:{100 if i<bi else (100*(si+1)/len(l) if i==bi else 0):.0f}%"></b></i>' for i in range(len(B)))
  ust=f'<img class=logo src="{LOGO}">' if intro or et=='son' else f'<div class=bol>{b}'+(f'<span class=rol>{rol}</span>' if rol else '')+'</div>'
  if et=='kapanis':
    AP='<svg width="50" height="60" viewBox="0 0 384 512" fill="#fff"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>'
    AN='<svg width="68" height="42" viewBox="0 0 68 42"><path d="M4 40a30 30 0 0 1 60 0z" fill="#3DDC84"/><path d="M18 14 11 3M50 14 57 3" stroke="#3DDC84" stroke-width="4" stroke-linecap="round"/><circle cx="21" cy="27" r="3.4" fill="#102A43"/><circle cx="47" cy="27" r="3.4" fill="#102A43"/></svg>'
    bas='Ücretsiz indirin<br><span style="font-size:40px;font-weight:600;letter-spacing:0;color:#526a82">Çiftçiler için ücretsiz</span>'
    yak=f'<div class=mg><span>{AP}iPhone</span><span>{AN}Android</span></div><div class=ad><p>Sitemiz</p><b>arazi.aisaasavran.com</b><p style="margin-top:26px">Uygulamayı tarayıcıdan açın</p><b>arazi.aisaasavran.com/uygulama</b></div>'
  no='<div class=not>İlaç adları ve süreler örnektir.</div>' if b=='İlaç Bilgisi' and ad not in('i1-sekme','i2-ilk') else '<div class=not>Rakamlar örnektir.</div>' if b=='Satışlarım' and ad>'s6' or ad=='s10-toplam' else ''
  return f'<!doctype html><meta charset=utf-8><style>{FONT}{CSS}</style><div class=sol><div class=tel><div class=ek style="background:{c};color:{"#fff" if kara else "#0f172a"}"><div class=sb><span>9:41</span><span>%100</span></div><div class=ada></div>{tel}{over}</div></div></div><div class=sag>{ust}<h1>{bas}</h1>{yak}</div>{no}<div class=alt>{bar}</div>'
def bolum(i):
  bar=''.join(f'<i><b style="width:{100 if k<i else 0}%"></b></i>' for k in range(len(B)))
  return f'<!doctype html><meta charset=utf-8><style>{FONT}{CSS}.bb{{position:absolute;inset:0 0 70px 0;background:#1769D2;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 150px;gap:26px}}.bb p{{font-size:40px;font-weight:600;color:#cfe3ff}}.bb h1{{font-size:120px;line-height:1.05;letter-spacing:-3px;max-width:1500px}}</style><div class=bb><p>Bölüm {i+1} / {len(B)}</p><h1>{B[i][0]}</h1></div><div class=alt>{bar}</div>'
if __name__=='__main__':
  from playwright.sync_api import sync_playwright
  os.makedirs(K+'kare',exist_ok=True);sec=sys.argv[1:]
  with sync_playwright() as p:
    br=p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium_headless_shell-1243/*/*')[0] if 0 else None);pg=br.new_page(viewport={'width':1920,'height':1080})
    n=0
    for i in range(len(B)):
      for j in range(len(B[i][2])):
        n+=1;o=f'{K}kare/{i+1:02d}-{j+1:02d}.jpg'
        if sec and f'{i+1}-{j+1}' not in sec:continue
        pg.set_content(sayfa(i,j));pg.evaluate('document.fonts.ready');pg.screenshot(path=o,type='jpeg',quality=90)
    br.close()
