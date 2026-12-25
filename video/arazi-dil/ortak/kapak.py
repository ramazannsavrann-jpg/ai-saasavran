# L=dil V=d|c: kapak.jpg (1280x720)
import os,sys;sys.path.insert(0,'/home/claude/kd/ortak')
from cerceve import FONT,LOGO,enc
from PIL import Image
from playwright.sync_api import sync_playwright
L,V=os.environ['L'],os.environ['V']
B={'en':('How to use<br>Savran<br>Field','Savran Field<br>for farmers','Free download'),'es':('Cómo usar<br>Savran<br>Field','Savran Field<br>para<br>agricultores','Descarga gratis'),
'de':('So geht<br>Savran<br>Field','Savran Field<br>für<br>Landwirte','Kostenlos herunterladen'),'fr':('Comment<br>utiliser<br>Savran Field','Savran Field<br>pour les<br>agriculteurs','Téléchargement gratuit'),
'pt':('Como usar o<br>Savran<br>Field','Savran Field<br>para<br>agricultores','Baixe grátis'),'it':('Come usare<br>Savran<br>Field','Savran Field<br>per gli<br>agricoltori','Scaricala gratis')}[L]
A={'en':'For dealers and agronomists','es':'Para distribuidores y asesores','de':'Für Händler und Berater','fr':'Distributeurs et conseillers','pt':'Para revendedores e agrônomos','it':'Per rivenditori e agronomi'}[L]
im=enc(Image.open(f'/home/claude/kd/{L}/{V}/'+('p1-ilk.png' if V=='c' else 'n1-planlar.png')).convert('RGB'))
h=f'''<!doctype html><meta charset=utf-8><style>{FONT}*{{box-sizing:border-box;margin:0}}body{{width:1280px;height:720px;background:#1769D2;font-family:I;color:#fff;overflow:hidden;position:relative}}
.t{{position:absolute;right:60px;top:56px;width:380px;height:840px;border-radius:58px;background:#0b1622;padding:11px;box-shadow:0 26px 60px #06265588}}.e{{width:358px;height:818px;border-radius:48px;overflow:hidden;background:#f4f6fb;padding-top:34px}}.e img{{width:358px;display:block}}
.l{{position:absolute;left:60px;top:48px;background:#fff;border-radius:28px;width:112px;height:112px;padding:11px}}.l img{{width:90px}}h1{{position:absolute;left:60px;top:{188 if V=='c' else 182}px;font-size:{104 if V=='c' else 96}px;line-height:1.03;font-weight:800;letter-spacing:-4px;white-space:nowrap}}
.a{{position:absolute;left:62px;top:500px;font-size:42px;font-weight:700;white-space:nowrap}}p{{position:absolute;left:60px;top:592px;font-size:42px;font-weight:700;background:#102A43;border-radius:18px;padding:12px 28px;white-space:nowrap}}</style>
<div class=l><img src="{LOGO}"></div><h1>{B[V=='c']}</h1>{'' if V=='c' else '<div class=a>'+A+'</div>'}<p>{B[2]}</p><div class=t><div class=e><img src="{im}"></div></div>
<script>document.fonts.ready.then(()=>{{const h=document.querySelector('h1');let s=parseFloat(getComputedStyle(h).fontSize);while(h.getBoundingClientRect().right>825&&s>50)h.style.fontSize=(s-=2)+'px'}})</script>'''
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':1280,'height':720});g.set_content(h);g.evaluate('document.fonts.ready');g.wait_for_timeout(300);g.screenshot(path=f'/home/claude/kd/{L}/{V}/kapak.jpg',type='jpeg',quality=92);b.close()
