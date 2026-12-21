import json
from PIL import Image
im=Image.open('b11-harita.png').convert('RGB');im.crop((0,249*3,1170,680*3)).resize((1560,1724),Image.LANCZOS).save('harita.png')
seg=[[(.0,2.93)],[(4.156,7.81)],[(9.247,12.144)],[(13.528,15.636)],[(16.883,19.919)],[(21.111,25.9)],[(27.12,29.341)],[(30.753,33.612)],[(34.918,37.84)],[(39.1,41.61)],[(42.845,44.486)],[(45.689,46.748)],[(47.996,50.502)],[(51.702,53.148)]]
TE=1.24;T=[0];V=[];v0=.18
hold={0:.32,1:.3,4:.75,5:.25,11:1.75,12:.45}
t=0
for i,s in enumerate(seg):
  d=(s[0][1]-s[0][0]+.1)/TE; st=t+(v0 if i else .1); V.append(round(st,3)); t=round(st+d+hold.get(i,.16),3); T.append(t)
END=T[-2]+3.3;T=T[:-1]
print(T,END);json.dump({'T':T,'V':V,'END':END,'seg':[s[0] for s in seg]},open('z.json','w'))
IR={1:[540,1010],3:[520,1238],4:[560,1240],5:[420,1290],6:[540,1290],8:[540,1500],9:[420,1300],10:[700,1400],12:[540,1000],13:[560,960]}
k=open('kok.json').read()
open('v.html','w').write(open('film.html').read().replace('__KOK__',k).replace('__T__',json.dumps(T)).replace('__BG__',json.dumps(['#C9DFF9','#1769D2','#C0E5F8','#0E7A4F','#EAF3EA','#C92A1E','#F0F5FA','#6D3FC0','#0F6E7A'])).replace('__IR__',json.dumps(IR)))
