import sys
from playwright.sync_api import sync_playwright
from PIL import Image
ts=[float(x) for x in sys.argv[2:]];c=6
with sync_playwright() as p:
  g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']).new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:print('ERR',e));g.on('requestfailed',lambda r:print('yok',r.url));g.goto('file:///home/claude/film/cv.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(1200)
  W=Image.new('RGB',(c*336,-(-len(ts)//c)*604),'#888')
  for i,t in enumerate(ts):
    g.evaluate(f'seek({t})');g.screenshot(path='cq.jpg',type='jpeg',quality=90);W.paste(Image.open('cq.jpg').resize((330,587),Image.LANCZOS),(i%c*336,i//c*604))
  W.save(sys.argv[1])
