import json,base64,io,sys,glob,os
from PIL import Image
sys.path.insert(0,'/home/claude/kv');from senaryo import B
K='/home/claude/kv/';R=json.load(open(K+'s/r.json'))
# vurgusu ölçülmemiş sahnelerin yakın çekim alanı (x,y,g,y) ekran pikseli
Z={'k3-giris':(20,576,350,220),'k6-hangisi':(20,358,350,86),'p2b-arazi':(20,166,350,184),'k1-roller':(20,120,350,270),'k4-form':(20,165,350,270),'k7-basvuru':(20,196,350,262),'k8-ilk':(20,120,350,250),'c6b-menu':(12,310,366,524),'f5-arazi':(20,355,350,160),'g2-harita':(100,360,190,130),
'b2-kod':(60,335,270,370),'p6-secildi':(20,250,350,235),'p7-miktar':(36,207,322,420),'p12-kaydet':(20,500,350,235),'s4-ciftci-plan':(28,342,340,345),'n6-plan':(28,376,344,365),'n8-aralik-acik':(20,466,350,112),
'd2-duzenle':(36,308,322,220),'d9-iptaller':(20,302,350,130),'z2-liste':(20,376,350,340),'z3-gecmis':(20,250,350,236),'z5-harita':(20,120,350,162),'z6-pin':(20,426,350,262),'r2-rapor':(20,398,350,200),'r4-kisi':(20,470,350,150),
'i2-ilk':(20,262,350,140),'i7-hasat':(28,430,340,195),'i8-bombus':(28,430,340,195),'i9-biber':(20,430,350,115),'i10-secili':(28,306,340,254),'i12-sikilabilir':(20,470,350,56),'q7-sonuc':(20,418,350,245),'a3-yazi':(20,200,350,225),'a4-sik':(20,232,350,236),'n14-arazi-planlari':(20,304,350,245)}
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
h1{font-size:74px;line-height:1.1;font-weight:800;letter-spacing:-1.5px;text-wrap:balance}
.yak{align-self:flex-start;border-radius:26px;overflow:hidden;border:3px solid #C9DAEE;box-shadow:0 14px 34px #102a4322}
.yak img{display:block}
.alt{position:absolute;left:0;right:0;bottom:0;height:70px;background:#102A43;display:flex;gap:6px;align-items:center;padding:0 28px}
.alt i{height:10px;border-radius:5px;background:#ffffff33;flex:1;overflow:hidden}.alt i b{display:block;height:100%;background:#45B6E8}
.not{position:absolute;right:28px;bottom:84px;font-size:22px;font-weight:500;color:#5b6f84}
.bil{position:absolute;left:14px;right:14px;top:50px;background:#fffffff2;border-radius:24px;padding:14px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px #0004;font-size:16px;line-height:1.3}
.bil img{width:46px;height:46px;border-radius:11px;background:#fff}.bil b{font-weight:700;display:block}
.logo{height:190px;align-self:flex-start}'''
LOGO='data:image/png;base64,'+base64.b64encode(open(K+'logo.png','rb').read()).decode()
def sayfa(bi,si,mod='c'):
  b,rol,l=B[bi];ad,bas,_=l[si];ad,*et=ad.split('@');et=et[0] if et else ''
  im=Image.open(f'{K}s/{ad}.png').convert('RGB');k=412/390;r=R.get(ad,{})
  c='#%02x%02x%02x'%im.getpixel((600,6));kara=sum(im.getpixel((600,6)))<420
  tel=f'<img class=s src="{enc(im)}">'
  over=''
  intro=ad=='n1-planlar' and bi==0
  if not intro and et!='son':
    if r.get('tap'):
      x,y,w,h=r['tap'];over+=f'<div class=halka style="left:{x*k-5}px;top:{y*k+44-5}px;width:{w*k+10}px;height:{h*k+10}px"></div><div class=dok style="left:{(x+w*.72)*k}px;top:{(y+h*.62)*k+44}px"></div>'
    else:
      m=[bolge(ad)] if (ad in Z and Z[ad]) else [q for q in r.get('mark',[]) if q]
      for x,y,w,h in [q for q in m if q]:over+=f'<div class=halka style="left:{x*k-8}px;top:{y*k+44-6}px;width:{w*k+16}px;height:{h*k+12}px"></div>'
  if mod=='a':over=''
  if mod=='b':over=over.split('<div class=dok')[0]
  if et=='bildirim' and mod!='a':over+=f'<div class=bil><img src="{LOGO}"><div><b>Yeni gübreleme planlamanız hazır</b>Yeni Sera · Yeşil Vadi Tarım</div></div>'
  yak='';z=None if intro or et=='son' else ((160,756,70,84) if ad=='p1-yeni' else bolge(ad))
  if ad in('c1-numara','c5-onayla','c6b-menu'):rol='Çalışan'
  if z:
    x,y,w,h=z;p=4;x0,y0,x1,y1=max(0,x-p),max(0,y-p),min(390,x+w+p),min(844,y+h+p)
    cr=im.crop([int(v*3) for v in (x0,y0,x1,y1)]);o=min(1000/(x1-x0),500/(y1-y0),3.0)
    yak=f'<div class=yak><img style="width:{(x1-x0)*o:.0f}px" src="{enc(cr)}"></div>'
  bar=''.join(f'<i><b style="width:{100 if i<bi else (100*(si+1)/len(l) if i==bi else 0):.0f}%"></b></i>' for i in range(len(B)))
  ust=f'<img class=logo src="{LOGO}">' if intro or et=='son' else f'<div class=bol>{b}'+(f'<span class=rol>{rol}</span>' if rol else '')+'</div>'
  no='<div class=not>İlaç adları ve süreler örnektir.</div>' if b=='İlaç Bilgisi' and ad not in('i1-kutu','i2-ilk') else ''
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
