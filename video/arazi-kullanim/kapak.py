import sys;sys.path.insert(0,'.')
from cerceve import FONT,LOGO,enc
from PIL import Image
from playwright.sync_api import sync_playwright
im=enc(Image.open('s/n1-planlar.png').convert('RGB'))
h=f'''<!doctype html><meta charset=utf-8><style>{FONT}*{{box-sizing:border-box;margin:0}}body{{width:1280px;height:720px;background:#1769D2;font-family:I;color:#fff;overflow:hidden;position:relative}}
.t{{position:absolute;right:70px;top:56px;width:400px;height:840px;border-radius:58px;background:#0b1622;padding:11px;box-shadow:0 26px 60px #06265588}}.e{{width:378px;height:818px;border-radius:48px;overflow:hidden;background:#f4f6fb;padding-top:34px}}.e img{{width:378px;display:block}}
.l{{position:absolute;left:64px;top:52px;background:#fff;border-radius:28px;width:120px;height:120px;padding:12px}}.l img{{width:96px}}h1{{position:absolute;left:64px;top:212px;font-size:112px;line-height:1.02;font-weight:800;letter-spacing:-4px}}p{{position:absolute;left:64px;top:592px;font-size:44px;font-weight:700;background:#102A43;border-radius:18px;padding:12px 28px}}</style>
<div class=l><img src="{LOGO}"></div><h1>Arazi Takip<br>nasıl<br>kullanılır?</h1><p>Baştan sona, 9 dakikada</p><div class=t><div class=e><img src="{im}"></div></div>'''
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':1280,'height':720});g.set_content(h);g.evaluate('document.fonts.ready');g.screenshot(path='kapak.jpg',type='jpeg',quality=92);b.close()
