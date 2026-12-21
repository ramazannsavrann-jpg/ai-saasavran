import sys,subprocess
from playwright.sync_api import sync_playwright
n,a,b,o=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
with sync_playwright() as p:
  g=p.chromium.launch().new_page(viewport={'width':1080,'height':1920});g.goto(f'file:///home/claude/film/{n}.html');g.wait_for_timeout(700)
  f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf',"scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,lutyuv=y='min(235,16+(val-16)*219/217)'",'-c:v','libx264','-crf','17','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360','-movflags','+faststart','tmp_'+o],stdin=subprocess.PIPE)
  for i in range(round(a*30),round(b*30)): g.evaluate(f'seek({i/30+1e-4})');f.stdin.write(g.screenshot(type='jpeg',quality=93))
  f.stdin.close();assert f.wait()==0
import os;os.rename('tmp_'+o,o)
