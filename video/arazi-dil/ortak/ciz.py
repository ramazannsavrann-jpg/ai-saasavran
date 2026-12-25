import sys,subprocess,cv2,numpy as np
import os as _o;_K=f"/home/claude/kd/{_o.environ['L']}/{_o.environ['V']}/";_o.chdir(_K)
sys.path.insert(0,'/home/claude/kd/ortak');from zaman import P,FPS
K=_K+'kat/';oku=lambda n:cv2.imread(K+n+'.png')
es=lambda x:1-(1-min(1,max(0,x)))**3
def nokta(im,x,y,s=1,al=1,hal=None):
  R=int(60 if hal is None else 130);x0,y0=int(x)-R,int(y)-R
  X0,Y0=max(0,x0),max(0,y0);X1,Y1=min(1920,x0+2*R),min(1080,y0+2*R)
  roi=im[Y0:Y1,X0:X1];c=(int((x-X0)*16),int((y-Y0)*16));sh=4
  if hal is not None and hal<1:
    o=roi.copy();cv2.circle(o,c,int((37+80*es(hal))*16),(26,122,255),5,cv2.LINE_AA,sh);cv2.addWeighted(o,.75*(1-hal)*al,roi,1-.75*(1-hal)*al,0,roi)
  o=roi.copy();cv2.circle(o,c,int(33*s*16),(26,122,255),-1,cv2.LINE_AA,sh);cv2.addWeighted(o,.4*al,roi,1-.4*al,0,roi)
  o=roi.copy();cv2.circle(o,c,int(34.5*s*16),(255,255,255),5,cv2.LINE_AA,sh);cv2.addWeighted(o,al,roi,1-al,0,roi)
def kay(A,dy):
  if dy<=0:return A
  c=A.copy();c[:1010,740:]=255;c[dy:1010,740:]=A[:1010-dy,740:];return c
def son(p):
  if p['tip']=='bolum':return oku(f"bolum-{p['b']:02d}")
  B=oku(p['k']+'b')
  if p['dok']:nokta(B,*p['dok'])
  return B
def ciz(bolum,cik):
  L=[(q,p) for q,p in enumerate(P) if p['b']==bolum]
  e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','19','-tune','animation','-g','60','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',cik],stdin=subprocess.PIPE)
  for q,p in L:
    pr=son(P[q-1]) if q else np.full((1080,1920,3),255,np.uint8);TR=11
    if p['tip']=='bolum':A=B=oku(f"bolum-{p['b']:02d}")
    else:A=oku(p['k']+'a');B=oku(p['k']+'b')
    d=p.get('dok');td=p.get('td',0);sab=None
    for f in range(p['n']):
      if f<TR:
        u=es((f+1)/TR);g=A if p['tip']=='bolum' else kay(A,round(30*(1-u)));im=cv2.addWeighted(g,u,pr,1-u,0)
        if p['tip']=='s' and q and P[q-1]['tip']=='s':
          x=(f+1)/TR;R=np.s_[:1010,740:];by=np.full_like(im[R],255)
          im[R]=cv2.addWeighted(pr[R],1-x/.4,by,x/.4,0) if x<.4 else cv2.addWeighted(g[R],(x-.4)/.6,by,1-(x-.4)/.6,0)
      elif p['tip']=='bolum':im=A
      elif f<TR+4:im=A
      elif f<TR+12:u=(f-TR-3)/9;im=cv2.addWeighted(B,u,A,1-u,0)
      elif not d or f<td-11:im=B
      elif f>td+16:
        if sab is None:sab=B.copy();nokta(sab,*d)
        im=sab
      else:
        im=B.copy()
        if f<td:u=es((f-td+12)/12);nokta(im,d[0]+70*(1-u),d[1]+110*(1-u),1,u)
        else:h=(f-td)/16;nokta(im,*d,1-.2*np.sin(np.pi*min(1,h*2)),1,h)
      e.stdin.write(im.data if im.flags.c_contiguous else im.tobytes())
  e.stdin.close();assert e.wait()==0
if __name__=='__main__':
  import os;os.makedirs(_K+'par',exist_ok=True)
  for b in sys.argv[1:]:ciz(int(b),_K+f'par/{int(b):02d}.mp4');print(b,flush=True)
