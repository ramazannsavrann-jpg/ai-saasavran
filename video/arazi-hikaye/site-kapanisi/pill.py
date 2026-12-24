from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']).new_page(viewport={'width':1080,'height':300})
    g.goto('file:///home/claude/tt/son/pill.html'); g.wait_for_timeout(600); print(g.evaluate("document.fonts.check('800 60px A')")); g.locator('#p').screenshot(path='pill.png',omit_background=True)
