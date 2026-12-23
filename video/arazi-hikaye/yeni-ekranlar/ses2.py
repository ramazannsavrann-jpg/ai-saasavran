import json,sys,numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
L=sys.argv[1];O=f'/home/claude/film/{L}/';z=json.load(open(O+'z.json'));T,V,END,seg,KZ,N=z['T'],z['V'],z['END'],z['seg'],z['KZ'],z['N'];sr=44100;rng=np.random.default_rng(4)
fx=np.zeros((int(sr*END)+sr,2))
def add(t,x,g=1,pan=0):
  i=int(t*sr);x=x[:len(fx)-i];fx[i:i+len(x),0]+=x*g*(1-max(0,pan));fx[i:i+len(x),1]+=x*g*(1+min(0,pan))
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def whoosh(d=.5,f=(350,2600)):
  n=int(sr*d);e=np.sin(np.pi*np.linspace(0,1,n)**.7)**2;x=rng.standard_normal(n);m=np.linspace(0,1,n);y=bp(x,f[0],f[0]*3)*(1-m)+bp(x,f[1]*.6,f[1]*1.8)*m;return y*e/np.abs(y).max()
def pop(f=520,d=.13):
  t=np.arange(int(sr*d))/sr;return np.sin(2*np.pi*(f*t+f*1.2*(1-np.exp(-t*40))/40))*np.exp(-t*32)*np.minimum(t/.002,1)
def tap():
  t=np.arange(int(sr*.06))/sr;return (np.sin(2*np.pi*1500*t)*.5+bp(rng.standard_normal(len(t)),1500,6000)*.6)*np.exp(-t*110)
def thud():
  t=np.arange(int(sr*.35))/sr;return np.sin(2*np.pi*(62*t+50*(1-np.exp(-t*28))/28))*np.exp(-t*11)*np.minimum(t/.003,1)
S=lambda i,u,x,g,p=0:add(T[i]+u/KZ[i],x,g,p)
for i in range(5):add(.95+i*.1,pop(430+i*70),.13)
add(T[1]-.5,whoosh(.6,(300,3200)),.2);add(T[1]+.05,pop(330,.2),.22);add(T[1]+.12,thud(),.4)
for i in range(2,N):
  if i==N-2:add(T[i],whoosh(.95,(1800,350)),.2);continue
  add(T[i]-.3,whoosh(.5),.13);add(T[i]-.34,pop(900,.07),.07)
for k in range(3):S(2,.45+k*.2,pop(480+k*80),.13)
for k in range(7):S(3,.22+k*.07,pop(480+k*55,.09),.09)
S(4,1.12,pop(520),.16);S(5,.5,pop(560),.13,-.3);S(5,.72,pop(640),.13,.3);S(5,1.5,tap(),.4)
D=z['ding'];d,_=sf.read(O+'ding.wav');S(D,.42,d if d.ndim==1 else d[:,0],.8);S(D,1.6,pop(600),.13)
for i in range(D+1,N-2):S(i,.4,pop(520),.12);S(i,.72,pop(620),.12)
for k in range(9):add(T[N-2]+.52+k*.045,pop(460+k*48,.1),.1)
add(T[N-1]+.08,pop(420,.2),.18)
sf.write(O+'fx.wav',fx[:int(sr*END)],sr)
f=[]
for i,(a,b) in enumerate(seg):f.append(f'[0:a]atrim={max(0,a-.05)}:{b+.1},asetpts=PTS-STARTPTS,atempo={z["TE"]},afade=t=in:d=0.02,aresample=44100,adelay={int((V[i]-.04)*1000)}:all=1[a{i}]')
fc=';'.join(f)+';'+''.join(f'[a{i}]' for i in range(N))+f"amix={N}:normalize=0,volume=1.6,aformat=channel_layouts=stereo,apad=whole_dur={END},asplit=2[vo][sc];[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=.38,atrim=0:{END},afade=t=out:st={END-1.6}:d=1.6[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=7:attack=20:release=280[dk];[2:a]volume=.8[f];[vo][dk][f]amix=3:duration=first:normalize=0,alimiter=limit=.85:level=0[o]"
subprocess.run(['ffmpeg','-v','error','-y','-i',f'/home/claude/v/a/{L}.wav','-stream_loop','-1','-i','/home/claude/ai-saasavran/video/music.wav','-i',O+'fx.wav','-filter_complex',fc,'-map','[o]','-t',str(END),O+'miks.wav'],check=True)
