import soundfile as sf,numpy as np,sys,re,json,subprocess,difflib;sys.path.insert(0,'/home/claude/kd/ortak')
import os as _o;_K=f"/home/claude/kd/{_o.environ['L']}/{_o.environ['V']}/";_o.chdir(_K)
from zaman import P,FPS;from senaryo import B,K,L,V,BIL
from faster_whisper import WhisperModel
subprocess.run('ffmpeg -v error -y -i son.mp4 -ac 1 -ar 16000 t.wav',shell=True,check=True)
W=[w for s in WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2).transcribe(sf.read('t.wav',dtype='float32')[0],language=L,word_timestamps=True,condition_on_previous_text=False)[0] for w in s.words]
n=lambda s:re.sub(r'[^a-z0-9]','',__import__('unicodedata').normalize('NFD',s.lower().replace('ß','ss')))
for p in P:
  if p['tip']!='s':continue
  a=p['f0']/FPS;z=a+p['n']/FPS;h=n(''.join(w.word for w in W if a-.15<=(w.start+w.end)/2<z+.05));i,j=map(int,p['k'].split('-'));t=n(B[i-1][2][j-1][2]);r=difflib.SequenceMatcher(None,t,h).ratio()
  if r<.9:print(p['k'],round(r,2),h)
print('bitti',len(P))
