import json,numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt
z=json.load(open('cz.json'));T,V,END,seg=z['T'],z['V'],z['END'],z['seg'];sr=44100;rng=np.random.default_rng(4)
fx=np.zeros((int(sr*END)+sr,2))
def add(t,x,g=1,pan=0):
  i=int(t*sr);x=x[:len(fx)-i];fx[i:i+len(x),0]+=x*g*(1-max(0,pan));fx[i:i+len(x),1]+=x*g*(1+min(0,pan))
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def whoosh(d=.5,f=(350,2600)):
  n=int(sr*d);e=np.sin(np.pi*np.linspace(0,1,n)**.7)**2;x=rng.standard_normal(n);m=np.linspace(0,1,n)
  y=bp(x,f[0],f[0]*3)*(1-m)+bp(x,f[1]*.6,f[1]*1.8)*m;return y*e/np.abs(y).max()
def pop(f=520,d=.13):
  t=np.arange(int(sr*d))/sr;return np.sin(2*np.pi*(f*t+f*1.2*(1-np.exp(-t*40))/40))*np.exp(-t*32)*np.minimum(t/.002,1)
def tap():
  t=np.arange(int(sr*.06))/sr;return (np.sin(2*np.pi*1500*t)*.5+bp(rng.standard_normal(len(t)),1500,6000)*.6)*np.exp(-t*110)
def thud():
  t=np.arange(int(sr*.35))/sr;return np.sin(2*np.pi*(62*t+50*(1-np.exp(-t*28))/28))*np.exp(-t*11)*np.minimum(t/.003,1)
def paper():
  n=int(sr*.16);t=np.linspace(0,1,n);x=bp(rng.standard_normal(n),1800,8000);return x/np.abs(x).max()*np.exp(-t*7)
W=.13
for d,f in((.0,520),(.14,440),(.47,560),(.77,470)):add(d,pop(f),.15)
add(T[1]-.55,whoosh(.6,(300,3200)),.2);add(T[1]+.05,pop(330,.2),.22);add(T[1]+.12,thud(),.4)
for i in range(2,14):
  if i==11: add(T[i],whoosh(.95,(1800,350)),.2);continue
  add(T[i]-.3,whoosh(.5),W);add(T[i]-.34,pop(900,.07),.07)
S=lambda i,u,x,g,p=0:add(T[i]+u,x,g,p)
for i in range(4):S(2,.6+i*.22,tap(),.32);S(2,.62+i*.22,pop(420+i*70,.1),.12)
S(2,2.25,tap(),.4);S(3,1.82,tap(),.4);S(3,2.2,pop(560),.14)
for i in range(3):S(4,.45+i*.3,pop(440+i*100),.15)
S(5,.38,pop(560),.12);S(5,.53,pop(640),.12);S(5,1.03,pop(500),.14)
S(6,.6,whoosh(.4,(500,2200)),.1);S(6,1.12,thud(),.45);S(7,.5,whoosh(.4,(500,2200)),.1);S(7,.8,thud(),.35)
n=int(sr*1.9);t=np.arange(n)/sr;b=np.sign(np.sin(2*np.pi*(205*t+1.6*np.sin(2*np.pi*3.1*t))));b=bp(b,180,900);b=b/np.abs(b).max()*np.sin(np.pi*t/1.9)**1.5*(.75+.25*np.sin(2*np.pi*7*t));add(T[7]-.05,b,.09,-.2)
for i in range(4):S(8,.42+i*.2,pop(520-i*50),.13)
for i in range(11):S(9,.3+i*.1,pop(700+i*30,.05),.05)
S(9,1.45,thud(),.4);S(9,1.32,pop(600),.13);S(10,.6,tap(),.4);S(10,.7,pop(360,.22),.2);S(10,1.07,pop(520),.14)
for i in range(9):S(11,.52+i*.045,pop(460+i*48,.1),.1)
S(11,1.5,whoosh(.7,(900,400)),.1);S(12,1.25,tap(),.45);S(13,.08,pop(420,.2),.18)
d,_=sf.read('ding.wav');add(T[3]+.62,d if d.ndim==1 else d[:,0],.9)
sf.write('cfx.wav',fx[:int(sr*END)],sr)
P=['-i','c.wav','-stream_loop','-1','-i','/home/claude/ai-saasavran/video/music.wav','-i','cfx.wav'];f=[]
for i,(a,b) in enumerate(seg):
  src=0
  x=max(0,a-.05);f.append(f'[{src}:a]atrim={x}:{b+.1},asetpts=PTS-STARTPTS,atempo=1.15,afade=t=in:d=0.02,aresample=44100,adelay={int((V[i]-.04)*1000)}:all=1[a{i}]')
fc=';'.join(f)+';'+''.join(f'[a{i}]' for i in range(len(seg)))+f"amix={len(seg)}:normalize=0,volume=1.6,aformat=channel_layouts=stereo,apad=whole_dur={END},asplit=2[vo][sc];[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=.38,atrim=0:{END},afade=t=out:st={END-1.6}:d=1.6[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=7:attack=20:release=280[dk];[2:a]volume=.8[f];[vo][dk][f]amix=3:duration=first:normalize=0,alimiter=limit=.85:level=0[o]"
subprocess.run(['ffmpeg','-v','error','-y',*P,'-filter_complex',fc,'-map','[o]','-t',str(END),'cmiks.wav'],check=True)
