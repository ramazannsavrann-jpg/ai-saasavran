import cv2,numpy as np,subprocess,sys,json,os
src,out=sys.argv[1],sys.argv[2]; dry=len(sys.argv)>3
W,H,F=1080,1920,30
kf=[float(x.split(',')[0]) for x in subprocess.run(['ffprobe','-v','error','-select_streams','v','-skip_frame','nokey','-show_entries','frame=pts_time','-of','csv=p=0',src],capture_output=True,text=True).stdout.split()]
n=int(subprocess.run(['ffprobe','-v','error','-select_streams','v','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',src],capture_output=True,text=True).stdout.strip().strip(','))
K=kf[-1]; k0=round(K*F); m=n-k0
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(K-.001),'-i',src,'-frames:v',str(m),'-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3); assert len(fr)==m,(len(fr),m)
P=cv2.imread('pill.png',-1); a=P[...,3:].astype(np.float32)/255; pr=P[...,2::-1].astype(np.float32); ph,pw=P.shape[:2]
SH=160; Y=1478; ease=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x))); o=lambda x:1-(1-min(1,max(0,x)))**3
enc=None
if not dry: enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-qp','0','-preset','ultrafast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out+'.tail.mkv'],stdin=subprocess.PIPE)
pick=[int(float(x)*F) for x in sys.argv[3].split(',')] if dry else range(m); keep=[]
for i in pick:
    u=i/F; f=fr[min(i,m-1)]; d=SH*ease((u-.25)/.75)
    g=cv2.warpAffine(f,np.float32([[1,0,0],[0,1,-d]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) if d>0 else f.copy()
    al=o((u-.95)/.4)
    if al>0:
        y=int(round(Y+(1-al)*50)); x=(W-pw)//2; r=g[y:y+ph,x:x+pw].astype(np.float32); g[y:y+ph,x:x+pw]=(r*(1-a*al)+pr*a*al+.5).astype(np.uint8)
    if dry: keep.append(cv2.resize(g,(360,640),interpolation=cv2.INTER_AREA))
    else: enc.stdin.write(g.tobytes())
if dry: cv2.imwrite(out,cv2.cvtColor(np.hstack(keep),cv2.COLOR_RGB2BGR)); print(src,'K',K,'kare',m,'sure',m/F)
else:
    enc.stdin.close(); assert enc.wait()==0
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-i',out+'.tail.mkv','-filter_complex',f'[0:v]trim=end_frame={k0},setpts=PTS-STARTPTS,fps=30[a];[1:v]fps=30[b];[a][b]concat=n=2:v=1[v]','-map','[v]','-map','0:a','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','copy','-movflags','+faststart',out+'.tmp.mp4'],check=True)
    os.rename(out+'.tmp.mp4',out);os.remove(out+'.tail.mkv')
    print(out,n,subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_type,nb_read_packets,duration','-of','csv=p=0',out],capture_output=True,text=True).stdout.replace('\n',' '))
