import json
from playwright.sync_api import sync_playwright
T=json.load(open('cz.json'))['T']
with sync_playwright() as p:
  g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']).new_page(viewport={'width':1080,'height':1920});g.goto('file:///home/claude/film/cv.html');g.wait_for_timeout(1500)
  for i in range(9):
    g.evaluate(f'seek({T[i+3]-(.36 if i<8 else .0005)})');g.screenshot(path=f'cmini{i}.jpg',type='jpeg',quality=95)
