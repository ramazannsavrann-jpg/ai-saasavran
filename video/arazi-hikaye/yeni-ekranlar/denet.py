import json,sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
  for l in __import__('sys').argv[1:]:
    g=b.new_page(viewport={'width':1080,'height':1920});g.goto(f'file:///home/claude/film/{l}/v.html');g.wait_for_timeout(1500);g.evaluate('fit()');z=json.load(open(l+'/z.json'));T=z['T']+[z['END']];n=len(T)-1
    W=Image.new('RGB',(n*300,3*530),'#888')
    for i in range(n):
      d=T[i+1]-T[i]
      for r,f in enumerate((.32,.55,.8)):
        g.evaluate(f'seek({T[i]+d*f})');g.screenshot(path='q.jpg',type='jpeg',quality=92);W.paste(Image.open('q.jpg').resize((294,523),Image.LANCZOS),(i*300,r*530))
    h=(n+1)//2
    W.crop((0,0,h*300,1590)).save(f'/home/claude/v/n-{l}-1.jpg',quality=90);W.crop((h*300,0,n*300,1590)).save(f'/home/claude/v/n-{l}-2.jpg',quality=90)
