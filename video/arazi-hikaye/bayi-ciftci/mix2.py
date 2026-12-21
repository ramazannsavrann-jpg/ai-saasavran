import json,subprocess,sys
n=sys.argv[1];out=sys.argv[2];ek=json.load(open(n+'.json'));D=ek[-1]
SP={'bayi':[(.27,2.98),(3.66,5.53),(6.12,8.17),(8.68,10.95),(11.39,13.64),(14.05,16.06),(16.53,18.46),(19.04,24.7),(25.22,28.38),(28.81,31.34),(31.75,34.47),(34.93,37.67),(38.2,39.82),(40.21,43.01),(43.57,45.01)],
'ciftci':[(.23,2.76),(3.28,5.19),(5.72,8.23),(8.71,11.46),(12.1,14.51),(15.06,17.48),(17.92,19.88),(20.44,22.94),(23.47,27.83),(28.26,29.93),(30.48,33.3),(33.77,35.25)]}[n]
bi={'bayi':5,'ciftci':2}[n];assert len(SP)==len(ek)-1;f=[]
for i,(a,b) in enumerate(SP):
  x=max(0,a-.06);y=b+.12;t=ek[i]+(.6 if i==0 else 1.85 if i==bi else .15 if (n=='bayi' and i==7) else .35);e=t+(y-x)/1.24;print(i,round(t,2),round(e,2),ek[i+1]);assert e<ek[i+1]+.02
  f.append(f'[1:a]atrim={x}:{y},asetpts=PTS-STARTPTS,atempo=1.24,afade=t=in:d=0.02,aresample=44100,adelay={int(t*1000)}:all=1[a{i}]')
N=len(SP)
fc=';'.join(f)+';'+''.join(f'[a{i}]' for i in range(N))+f"amix={N}:normalize=0,volume=1.6,apad=whole_dur={D},asplit=2[vo][sc];[2:a]aresample=44100,volume=0.35,atrim=0:{D},afade=t=out:st={D-1.5}:d=1.5[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[dk];[3:a]adelay={int((ek[bi]+1.15)*1000)}:all=1,apad=whole_dur={D}[dn];[dk][vo][dn]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.85:level=0[o]"
B=len(ek)-1;open(n+'.txt','w').write(''.join(f'file {n}_s{i:02d}.mp4\n' for i in range(B)))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-i',n+'.txt','-i',f's_{n}.wav','-stream_loop','-1','-i','../ai-saasavran/video/music.wav','-i','ding.wav','-filter_complex',fc,'-map','0:v','-map','[o]','-t',str(D),'-c:v','copy','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart',out],check=True)
