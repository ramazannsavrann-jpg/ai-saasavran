import sys,subprocess,os,json
from playwright.sync_api import sync_playwright
a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
with sync_playwright() as p:
  g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']).new_page(viewport={'width':1080,'height':1920});g.goto('file:///home/claude/film/cv.html');g.wait_for_timeout(1500)
  f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-crf','17','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360','ctmp_'+o],stdin=subprocess.PIPE)
  for i in range(a,b): g.evaluate(f'seek({i/30+1e-4})');f.stdin.write(g.screenshot(type='jpeg',quality=92))
  f.stdin.close();assert f.wait()==0
os.rename('ctmp_'+o,o)
