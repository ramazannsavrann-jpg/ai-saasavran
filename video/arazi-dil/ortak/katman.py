import sys,os,json
import os as _o;_K=f"/home/claude/kd/{_o.environ['L']}/{_o.environ['V']}/";_o.chdir(_K)
sys.path.insert(0,'/home/claude/kd/ortak')
from cerceve import sayfa,bolum,B,R
from playwright.sync_api import sync_playwright
O=_K+'kat/';os.makedirs(O,exist_ok=True);dok={};sec=sys.argv[1:]
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':1920,'height':1080})
  for i in range(len(B)):
    if i and not sec:g.set_content(bolum(i));g.evaluate('document.fonts.ready');g.screenshot(path=f'{O}bolum-{i+1:02d}.png')
    for j in range(len(B[i][2])):
      if sec and f'{i+1}-{j+1}' not in sec:continue
      for m in 'ab':
        g.set_content(sayfa(i,j,m));g.evaluate('document.fonts.ready');g.screenshot(path=f'{O}{i+1:02d}-{j+1:02d}{m}.png')
      g.set_content(sayfa(i,j,'c'));z=g.query_selector('.dok')
      if z:q=z.bounding_box();dok[f'{i+1:02d}-{j+1:02d}']=[q['x']+q['width']/2,q['y']+q['height']/2]
  b.close()
f=O+'dok.json';e=json.load(open(f)) if os.path.exists(f) else {};e.update(dok);json.dump(e,open(f,'w'));print(len(e))
