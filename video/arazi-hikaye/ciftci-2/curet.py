import json
from PIL import Image
im=Image.open('b11-harita.png').convert('RGB');im.crop((0,249*3,1170,680*3)).resize((1560,1724),Image.LANCZOS).save('harita.png')
seg=[[x] for x in [(.24,1.965),(2.538,4.66),(5.175,8.315),(8.754,10.872),(11.375,13.818),(14.136,16.31),(16.603,18.851),(19.303,21.12),(21.349,23.796),(24.061,26.661),(26.953,28.357),(28.631,29.596),(29.957,32.269),(32.542,34.0)]]
TE=1.15;T=[0];V=[];v0=.18
hold={0:.55,1:.35,3:.95,4:.25,5:.3,7:.4,8:.25,9:.3,10:.65,11:1.75,12:.45}
t=0
for i,s in enumerate(seg):
  d=(s[0][1]-s[0][0]+.1)/TE; st=t+(v0 if i else .1); V.append(round(st,3)); t=round(st+d+hold.get(i,.16),3); T.append(t)
END=T[-2]+3.3;T=T[:-1]
print(T,END);json.dump({'T':T,'V':V,'END':END,'seg':[s[0] for s in seg]},open('cz.json','w'))
IR={1:[540,1010],3:[560,1240],4:[540,1290],5:[420,1290],6:[600,1500],7:[540,1000],8:[540,960],9:[420,1300],10:[540,700],12:[540,1000],13:[560,960]}
k=open('kok.json').read()
open('cv.html','w').write(open('cfilm.html').read().replace('mini${i}.jpg','cmini${i}.jpg').replace('__KOK__',k).replace('__T__',json.dumps(T)).replace('__BG__',json.dumps(['#CBE0FA','#C4EEDF','#1769D2','#DDF1CB','#E9502B','#FFC93C','#6D3FC0','#0E7A4F','#E4F0FC'])).replace('__IR__',json.dumps(IR)))
