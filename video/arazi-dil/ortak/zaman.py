import json,sys
import os as _o;_K=f"/home/claude/kd/{_o.environ['L']}/{_o.environ['V']}/";_o.chdir(_K)
sys.path.insert(0,'/home/claude/kd/ortak');from senaryo import B,K,L,V,BIL
S=json.load(open(_K+'ses/seg.json'));dok=json.load(open(_K+'kat/dok.json'));FPS=30
r=lambda x:round(x*FPS)
P=[];t=0
for i in range(1,len(B)+1):
  if i>1:P.append(dict(tip='bolum',b=i,f0=t,n=r(1.7)));t+=r(1.7)
  for j,(a,bz) in enumerate(S[str(i)],1):
    k=f'{i:02d}-{j:02d}';son=(i==len(B) and j==len(S[str(len(B))]))
    bek=.42;d=bz-a;n=r(max(2.6,bek+d+.5+(3.2 if son else 0)))
    P.append(dict(tip='s',b=i,k=k,f0=t,n=n,a=a,z=bz,v=t+r(bek),dok=dok.get(k),td=r(bek+min(d*.62,d-.5) if d>1.4 else bek+.5)));t+=n
TOP=t
if __name__=='__main__':
  print(TOP/FPS/60);
  for i in range(1,len(B)+1):
    f=next(p['f0'] for p in P if p['b']==i);s=f//FPS;print(f'{s//60}:{s%60:02d} {B[i-1][0]}')
