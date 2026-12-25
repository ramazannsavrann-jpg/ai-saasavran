import sys,subprocess,numpy as np,soundfile as sf
import os as _o;_K=f"/home/claude/kd/{_o.environ['L']}/{_o.environ['V']}/";_o.chdir(_K)
sys.path.insert(0,'/home/claude/kd/ortak');from zaman import P,FPS,TOP,BIL
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;N=int(TOP/FPS*sr);v=np.zeros(N);fx=np.zeros(N);rng=np.random.default_rng(2);W={}
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def ek(b,t,x,g):
  i=int(t*sr);x=x[:N-i];b[i:i+len(x)]+=x*g
t=np.arange(int(sr*.06))/sr;tap=(np.sin(2*np.pi*1500*t)*.5+bp(rng.standard_normal(len(t)),1500,6000)*.6)*np.exp(-t*110)
n=int(sr*.5);e=np.sin(np.pi*np.linspace(0,1,n)**.7)**2;m=np.linspace(0,1,n);x=rng.standard_normal(n);wh=(bp(x,350,1050)*(1-m)+bp(x,1500,4600)*m)*e;wh/=abs(wh).max()
for p in P:
  if p['tip']=='bolum':ek(fx,p['f0']/FPS,wh,.10);continue
  if p['b'] not in W:
    a,_=sf.read(f"ses/c{p['b']:02d}.wav");W[p['b']]=resample_poly(a,2,1)
  s=W[p['b']][int(p['a']*sr):int(p['z']*sr)].copy();k=int(.012*sr);s[:k]*=np.linspace(0,1,k);s[-k:]*=np.linspace(1,0,k);ek(v,p['v']/FPS,s,1)
  if p['dok']:ek(fx,(p['f0']+p['td'])/FPS,tap,.22)
  if p['k']==BIL:
    q=np.arange(int(sr*.9))/sr;ek(fx,(p['f0']+18)/FPS,(np.sin(2*np.pi*1046*q)+.6*np.sin(2*np.pi*1568*q))*np.exp(-q*6),.10)
sf.write('ses/v.wav',v,sr);sf.write('ses/fx.wav',fx,sr);E=TOP/FPS
fc=f"[0:a]highpass=f=70,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,asplit=2[v][sc];[1:a]aresample=48000,aformat=channel_layouts=mono,volume=.13,atrim=0:{E},afade=t=in:d=1.5,afade=t=out:st={E-3}:d=3[m];[m][sc]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=500[d];[v][d][2:a]amix=3:duration=first:normalize=0,alimiter=limit=.89:level=0,aformat=channel_layouts=stereo[o]"
subprocess.run(['ffmpeg','-v','error','-y','-i','ses/v.wav','-stream_loop','-1','-i','/home/claude/ai-saasavran/video/music.wav','-i','ses/fx.wav','-filter_complex',fc,'-map','[o]','-t',str(E),'-c:a','aac','-b:a','192k','ses/miks.m4a'],check=True)
