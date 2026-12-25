import json,sys
sys.path.insert(0,'/home/claude/kv');from senaryo import B
S=json.load(open('/home/claude/kv/ses/seg.json'));dok=json.load(open('/home/claude/kv/kat/dok.json'));FPS=30
r=lambda x:round(x*FPS)
P=[];t=0
for i in range(1,15):
  if i>1:P.append(dict(tip='bolum',b=i,f0=t,n=r(1.7)));t+=r(1.7)
  for j,(a,bz) in enumerate(S[str(i)],1):
    k=f'{i:02d}-{j:02d}';son=(i==14 and j==len(S['14']))
    bek=.42;d=bz-a;n=r(max(2.6,bek+d+.5+(3.2 if son else 0)))
    P.append(dict(tip='s',b=i,k=k,f0=t,n=n,a=a,z=bz,v=t+r(bek),dok=dok.get(k),td=r(bek+min(d*.62,d-.5) if d>1.4 else bek+.5)));t+=n
TOP=t
if __name__=='__main__':
  print(TOP/FPS/60);
  for i in range(1,15):
    f=next(p['f0'] for p in P if p['b']==i);s=f//FPS;print(f'{s//60}:{s%60:02d} {B[i-1][0]}')
