import json,subprocess
sp=json.load(open('sp.json'));G=[(0,0),(1,1),(2,2),(3,3),(4,6),(7,7),(8,8),(9,9),(10,10),(11,11),(12,14)]
S=[0,3,6,9.5,13,18.3,21.3,24.3,28.8,31.8,34.8];D=39.3;f=[]
for i,(a,b) in enumerate(G):
  x=max(0,sp[a][0]-.06);y=sp[b][1]+.12;t=S[i]+(.8 if i==0 else .35);e=t+(y-x)/1.24
  print(i,round(t,2),round(e,2),'sahne sonu',(S+[D])[i+1]);assert e<(S+[D])[i+1]
  f.append(f'[1:a]atrim={x}:{y},asetpts=PTS-STARTPTS,atempo=1.24,afade=t=in:d=0.02,aresample=44100,adelay={int(t*1000)}:all=1[a{i}]')
fc=';'.join(f)+';'+''.join(f'[a{i}]' for i in range(11))+f"amix=11:normalize=0,volume=1.6,apad=whole_dur={D},asplit=2[vo][sc];[2:a]aresample=44100,volume=0.35,atrim=0:{D},afade=t=out:st={D-1.5}:d=1.5[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[dk];[dk][vo]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.85:level=0[o]"
subprocess.run(['ffmpeg','-v','error','-y','-i','v_sessiz.mp4','-i','ses2.wav','-stream_loop','-1','-i','../ai-saasavran/video/music.wav','-filter_complex',fc,'-map','0:v','-map','[o]','-t',str(D),'-c:v','copy','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart','Savran Arazi Takip hikaye videosu sesli.mp4'],check=True)
