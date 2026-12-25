import os,sys,json,re,subprocess,difflib,wave
import os as _o;_K=f"/home/claude/kd/{_o.environ['L']}/{_o.environ['V']}/";_o.chdir(_K)
import numpy as np
sys.path.insert(0,'/home/claude/kd/ortak');from senaryo import B,K,L,V,BIL
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
tr=lambda s:re.sub(r'[^a-z0-9]','',__import__('unicodedata').normalize('NFD',s.lower().replace('ß','ss')))
S={}
sec=[int(x) for x in sys.argv[1:]]
if os.path.exists('ses/seg.json'):S={int(k):v for k,v in json.load(open('ses/seg.json')).items()}
for i,(b,_,l) in enumerate(B,1):
  if sec and i not in sec:continue
  p=f'/home/claude/ai-saasavran/video/ses-out/ses-arazidil-{V}-c{i:02d}-{L}.ogg';o=f'ses/c{i:02d}.wav'
  subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-af','loudnorm=I=-18:TP=-2:LRA=11','-ar','24000','-ac','1','-c:a','pcm_s16le',o],check=True)
  a=__import__('soundfile').read(o,dtype='float32')[0];D=len(a)/24000
  a16=np.interp(np.arange(int(D*16000))/16000,np.arange(len(a))/24000,a).astype(np.float32)
  ws=[w for s in m.transcribe(a16,language=L,word_timestamps=True,condition_on_previous_text=False,beam_size=5)[0] for w in s.words]
  # duyulan harf dizisi -> zaman
  H='';T=[]
  for w in ws:
    t=tr(w.word)
    for k in range(len(t)):H+=t[k];T.append(w.start+(w.end-w.start)*k/len(t))
  M='';sin=[]
  for x in l:sin.append(len(M));M+=tr(x[2])
  sm=difflib.SequenceMatcher(None,M,H,autojunk=False);mp={}
  for q in sm.get_matching_blocks():
    for k in range(q.size):mp[q.a+k]=q.b+k
  # sessizlikler
  hop=240;e=np.sqrt(np.convolve(a**2,np.ones(480)/480,'same')[::hop]+1e-12);ses=e>10**(-42/20)
  gap=[];st=None
  for k,v in enumerate(ses):
    if not v and st is None:st=k
    if v and st is not None:
      if (k-st)*hop/24000>.12:gap.append((st*hop/24000,k*hop/24000))
      st=None
  bas=[0]
  for n in sin[1:]:
    k=min((q for q in mp if q>=n),default=None);t=T[mp[k]]
    g=min(gap,key=lambda g:abs(g[1]-t)-.25*min(g[1]-g[0],1));bas.append(g);
  seg=[];ilk=next((k*hop/24000 for k,v in enumerate(ses) if v),0);son=max(k*hop/24000 for k,v in enumerate(ses) if v)
  for k in range(len(l)):
    s0=ilk if k==0 else bas[k][1];s1=son if k==len(l)-1 else bas[k+1][0];seg.append([round(max(0,s0-.06),3),round(min(D,s1+.12),3)])
  S[i]=seg;or_=sm.ratio()
  hiz=[len(x[2])/(s[1]-s[0]) if s[1]>s[0] else -1 for x,s in zip(l,seg)]
  print(i,b,f'{D:.1f}sn eşleşme {or_:.3f} harf/sn {min(hiz):.1f}-{max(hiz):.1f}',[k+1 for k,h in enumerate(hiz) if not 9<h<24])
  open(f'ses/c{i:02d}.txt','w').write(' '.join(w.word.strip() for w in ws))
json.dump(S,open('ses/seg.json','w'))
