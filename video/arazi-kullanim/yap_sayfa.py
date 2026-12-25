import html,base64,io,re,sys
sys.path.insert(0,'/home/claude/kv');from senaryo import B
from PIL import Image
K='/home/claude/kv/';e=html.escape
DEG={'2.2','2.3','2.5','2.6','3.1','3.2','3.3','3.5','3.6','6.2','6.3','10.4','12.5','12.6'}
def im(i,j):
  b=io.BytesIO();Image.open(f'{K}kare/{i:02d}-{j:02d}.jpg').resize((1120,630),Image.LANCZOS).save(b,'JPEG',quality=80,optimize=True,progressive=True);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
n=sum(len(l) for _,_,l in B);nav=''.join(f'<a href="#b{i}">{e(b)}</a>' for i,(b,_,_) in enumerate(B,1))
dl=''.join(f'<a href="#s{x.replace(".","-")}">{x}</a>' for x in sorted(DEG,key=lambda a:tuple(map(int,a.split('.')))))
sec=''
for i,(b,r,l) in enumerate(B,1):
  sec+=f'<section id="b{i}"><h2>{i}. {e(b)}</h2>'
  for j,(a,t,k) in enumerate(l,1):
    d=f'{i}.{j}' in DEG
    sec+=f'<figure id="s{i}-{j}"><img src="{im(i,j)}" width="1120" height="630" alt="{e(t)}"><figcaption><b>{i}.{j}</b>'+('<mark>Değişti</mark>' if d else '')+f'{e(k)}</figcaption></figure>'
  sec+='</section>'
s=open(K+'sayfa/index.html').read()
bas=s[:s.index('<header>')].replace('</style>','.dg{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;align-items:center}.dg a{color:#102a43;background:#fff;text-decoration:none;font-weight:700;font-size:16px;border-radius:10px;padding:10px 13px;min-height:44px}mark{background:#ff7a1a;color:#1b0d00;font-size:14px;font-weight:700;border-radius:7px;padding:3px 8px;margin-right:10px}</style>',1)
open(K+'sayfa/tek.html','w').write(bas+f'<header><div><h1>Kullanım videosu: sahneler ve okunacak metin</h1><p>14 bölüm, {n} sahne, yaklaşık 9 dakika. Her resmin altında o sırada okunacak cümle var. İsimler ve ilaçlar uydurmadır.</p><div class="dg"><span>Değişen sahneler:</span>{dl}</div></div></header><nav aria-label="Bölümler">{nav}</nav><main>{sec}</main></body></html>')
