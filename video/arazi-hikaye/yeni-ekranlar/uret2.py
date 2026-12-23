import json,sys,os,re,shutil,glob
L=sys.argv[1];B='/home/claude/film/';O=B+L+'/';os.makedirs(O,exist_ok=True)
src=B if L=='tr' else f'/home/claude/v/s-{L}/'
for n in ['planlar','gonder','ziyaret','rapor','calisan','karisim','doz','gubre','c-planlar','mapc']+(['ilac'] if L=='tr' else ['katalog','secim','harita']):
    if os.path.exists(src+n+'.png'): shutil.copy(src+n+'.png',O)
for f in ['a1.woff2','a2.woff2','bitki.png','icon.jpg','ding.wav']: shutil.copy(B+f,O)
shutil.copy(B+'rozet.svg' if L=='tr' else {'en':'/tmp/b-en-us.svg','es':'/tmp/b-es-es.svg'}.get(L,f'/tmp/b-{L}.svg'),O+'rozet.svg')
if L!='tr':
    from PIL import Image
    Image.open(O+'harita.png').convert('RGB').crop((0,297*3,1170,684*3)).resize((1560,1548),Image.LANCZOS).save(O+'mapc.png')
r=json.load(open(('/home/claude/v/s/' if L=='tr' else src)+'r.json'))
W=lambda k:[b for b in r[k] if b[0]==20 and b[2]==370]
zi=[b[:4] for b in W('ziyaret') if b[1]>380 and 80<b[3]-b[1]<130][:3]
dz=[b[:4] for b in r['doz'] if b[0]==36 and b[3]-b[1]>150][0]
gb=[b[:4] for b in r['gubre'] if b[0]==20 and b[2]==370 and '16-8-24' in b[4]][0]
gp=[b[:4] for b in W('gonder') if '20-20-20' in b[4]][0]
g1=[b[:4] for b in r['gonder'] if b[1]>750 and b[2]<200][0];g2=[b[:4] for b in r['gonder'] if b[1]>750 and b[0]>190][0]
cw=[b for b in r['c-planlar'] if b[0]==34][0];cp=[24,cw[3]+7,366,cw[3]+155]
pt=W('planlar')[0][:4];pc=[b[:4] for b in W('planlar') if b[1]>470 and b[3]-b[1]<130][:2]
cb=[b[:4] for b in W('calisan') if b[3]-b[1]<60][-1];ce=[b[:4] for b in W('calisan') if b[1]>cb[3]][:2]
ra=[b[:4] for b in W('rapor') if b[3]-b[1]>180][:2]
kt=[b for b in W('karisim') if b[1]>250][0];kk=[20,kt[3]+15,370,kt[3]+235]
P=dict(zi=zi,dz=dz,gp=gp,g1=g1,g2=g2,cp=cp,pt=pt,pc=pc,cb=cb,ce=ce,ra=ra,kk=kk)
if L!='tr':
    P['ka']=W('katalog')[0][:4];P['kr']=[b[:4] for b in W('katalog') if b[1]>P['ka'][3]+60 and 50<b[3]-b[1]<75][:4]
    P['sg']=[b[:4] for b in W('secim') if 60<b[3]-b[1]<120][0];P['sr']=[b[:4] for b in W('secim') if b[1]>P['sg'][3]][:3]
print(P)
X=dict(tr=dict(q=['Bugün önce','hangi araziye?'],l=['Karşınızda','<b>Savran</b> <b>Arazi</b> <b>Takip</b>'],ad='Savran Arazi Takip',al='Gübre bayileri ve<br>zirai danışmanlar için',never='Hiç',z=['Önce gidilecekler','en üstte'],h=['Kaç gündür gidilmedi,','haritada görün'],veri='Veri',d=['Gübreyi seçin,','dekara miktarını yazın'],g=['Uygulamadan ya da','WhatsApp’tan gönderin'],t=['Plan, çiftçinizin','telefonunda'],p=['Kim, kime, ne yazdı,','tek bakışta görün'],e=['Çalışanınızı,','ortağınızı ekleyin'],r=['Kim araziye gitti,','raporda görün'],rn=['plan yazıldı','plan gönderildi','araziye gidildi'],i=['İlaç bilgisi ve','gübre karışımı','elinizin altında'],s=['Hepsi tek','uygulamada'],and_='Android çok yakında',n=['Yeşil Vadi Tarım','şimdi','Yeni gübreleme planlamanız hazır.','Domates Serası'],saat='14:20'),
en=dict(q=['Which field','first today?'],l=['Meet','<b>Savran</b> <b>Field</b>'],ad='Savran Field',al='For fertilizer dealers<br>and agronomists',never='Never',z=['Visit first,','right at the top'],h=['Days since each visit,','on the map'],veri='Data',d=['Pick the fertilizer,','enter the rate per acre'],g=['Send it in the app','or on WhatsApp'],t=['The plan is on your','farmer’s phone'],u=['Farmer not registered?','Write the plan anyway'],p=['Who wrote what,','at a glance'],e=['Add your employees','and your partner'],r=['Who visited which field,','in your reports'],rn=['plans written','plans sent','fields visited'],k=['Know what never','shares a tank'],c=['Add your','own products'],s=['All in','one app'],and_='Android coming soon',n=['Green Valley Farm Supply','now','Your new fertilization plan is ready.','Tomato Greenhouse'],saat='2:20'),
de=dict(q=['Welches Feld','heute zuerst?'],l=['Das ist','<b>Savran</b> <b>Field</b>'],ad='Savran Field',al='Für Düngerhändler<br>und Berater',never='Nie',z=['Dringende Felder','ganz oben'],h=['Tage seit dem Besuch,','auf der Karte'],veri='Daten',d=['Dünger wählen,','Menge eingeben'],g=['Per App oder','WhatsApp senden'],t=['Der Plan ist auf dem','Handy des Landwirts'],u=['Nicht registriert?','Plan trotzdem schreiben'],p=['Wer hat was geschrieben?','Auf einen Blick'],e=['Mitarbeiter und','Partner hinzufügen'],r=['Wer war auf welchem','Feld? Im Bericht'],rn=['Pläne erstellt','Pläne gesendet','Felder besucht'],k=['Was nicht in','denselben Tank darf'],c=['Eigene Produkte','hinzufügen'],s=['Alles in','einer App'],and_='Android kommt bald',n=['Grüntal Agrar','jetzt','Ihr neuer Düngeplan ist fertig.','Tomatenhaus'],saat='14:20'),
fr=dict(q=['Quelle parcelle','en premier ?'],l=['Voici','<b>Savran</b> <b>Field</b>'],ad='Savran Field',al='Pour distributeurs d’engrais<br>et conseillers agricoles',never='Jamais',z=['Les plus urgentes,','tout en haut'],h=['Jours sans visite,','sur la carte'],veri='Données',d=['Choisissez l’engrais,','saisissez la dose'],g=['Envoyez-le dans l’app','ou sur WhatsApp'],t=['Le plan, sur le téléphone','de votre agriculteur'],u=['Agriculteur non enregistré ?','Rédigez le plan quand même'],p=['Qui a écrit quoi,','en un coup d’œil'],e=['Ajoutez vos employés','et votre associé'],r=['Qui a visité quoi,','dans les rapports'],rn=['plans écrits','plans envoyés','parcelles visitées'],k=['Ce qui ne va pas','dans la même cuve'],c=['Ajoutez vos','propres produits'],s=['Tout dans','une seule app'],and_='Android arrive bientôt',n=['Agro Val Vert','maintenant','Votre nouveau plan de fertilisation est prêt.','Serre de tomates'],saat='14:20'),
pt=dict(q=['Qual talhão','primeiro hoje?'],l=['Conheça o','<b>Savran</b> <b>Field</b>'],ad='Savran Field',al='Para revendedores de adubo<br>e agrônomos',never='Nunca',z=['Os mais urgentes,','no topo'],h=['Dias sem visita,','no mapa'],veri='Dados',d=['Escolha o adubo,','informe a dose'],g=['Envie pelo app','ou pelo WhatsApp'],t=['O plano no celular','do seu agricultor'],u=['Agricultor não cadastrado?','Escreva o plano mesmo assim'],p=['Quem escreveu o quê,','num relance'],e=['Adicione funcionários','e seu sócio'],r=['Quem visitou o quê,','nos relatórios'],rn=['planos escritos','planos enviados','talhões visitados'],k=['O que não vai no','mesmo tanque'],c=['Adicione seus','próprios produtos'],s=['Tudo em','um só app'],and_='Android, em breve',n=['Agro Vale Verde','agora','Seu novo plano de adubação está pronto.','Estufa de tomate'],saat='14:20'),
it=dict(q=['Quale campo','per primo oggi?'],l=['Ecco','<b>Savran</b> <b>Field</b>'],ad='Savran Field',al='Per rivenditori di concimi<br>e agronomi',never='Mai',z=['I più urgenti,','in cima'],h=['Giorni senza visita,','sulla mappa'],veri='Dati',d=['Scegli il concime,','inserisci la dose'],g=['Invialo dall’app','o su WhatsApp'],t=['Il piano, sul telefono','del tuo agricoltore'],u=['Agricoltore non registrato?','Scrivi comunque il piano'],p=['Chi ha scritto cosa,','a colpo d’occhio'],e=['Aggiungi dipendenti','e il tuo socio'],r=['Chi ha visitato ogni','campo, nei report'],rn=['piani scritti','piani inviati','campi visitati'],k=['Cosa non va nella','stessa cisterna'],c=['Aggiungi i tuoi','prodotti'],s=['Tutto in','una sola app'],and_='Android arriva presto',n=['Agro Valle Verde','ora','Il tuo nuovo piano di concimazione è pronto.','Serra pomodori'],saat='14:20'),
es=dict(q=['¿Qué parcela','primero hoy?'],l=['Le presentamos','<b>Savran</b> <b>Field</b>'],ad='Savran Field',al='Para distribuidores de<br>fertilizantes y asesores',never='Nunca',z=['Las más urgentes,','arriba del todo'],h=['Días sin visita,','en el mapa'],veri='Datos',d=['Elija el fertilizante,','escriba la dosis'],g=['Envíelo por la app','o por WhatsApp'],t=['El plan, en el teléfono','de su agricultor'],u=['¿Agricultor sin registrar?','Escriba el plan igualmente'],p=['Quién escribió qué,','de un vistazo'],e=['Añada a sus empleados','y a su socio'],r=['Quién visitó cada','parcela, en informes'],rn=['planes escritos','planes enviados','visitas hechas'],k=['Qué no debe ir en','el mismo tanque'],c=['Añada sus','propios productos'],s=['Todo en una','sola app'],and_='Android, muy pronto',n=['Agro Valle Verde','ahora','Su nuevo plan de fertilización está listo.','Invernadero de tomate'],saat='14:20'))[L]
j=lambda v:json.dumps(v,ensure_ascii=False)
s=open(B+'film2.html').read()
def R(a,b,c=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b)
# metinler
R("['Bugün önce','hangi araziye?']",j(X['q']));R("['Karşınızda','<b>Savran</b> <b>Arazi</b> <b>Takip</b>']",j(X['l']));R("Savran Arazi Takip</div>`,S.e);\nconst K",X['ad']+"</div>`,S.e);\nconst K")
R('Gübre bayileri ve<br>zirai danışmanlar için',X['al']);R("'Hiç'",j(X['never']));R('>Savran Arazi Takip</div><div class=a',f">{X['ad']}</div><div class=a")
R("['Önce gidilecekler','en üstte']",j(X['z']));R("['Kaç gündür gidilmedi,','haritada görün']",j(X['h']));R('Veri: OpenStreetMap',X['veri']+': OpenStreetMap');R("['Gübreyi seçin,','dekara miktarını yazın']",j(X['d']));R("['Uygulamadan ya da','WhatsApp’tan gönderin']",j(X['g']));R("['Plan, çiftçinizin','telefonunda']",j(X['t']));R("['Kim, kime, ne yazdı,','tek bakışta görün']",j(X['p']));R("['Çalışanınızı,','ortağınızı ekleyin']",j(X['e']));R("['Kim yazdı, kim gitti','raporda görün']",j(X['r']));R("['Hepsi tek','uygulamada']",j(X['s']));R('Android çok yakında',X['and_'])
for a,b in zip(['plan yazıldı','plan gönderildi','araziye gidildi'],X['rn']):R(a,b)
for a,b in zip(['Yeşil Vadi Tarım','>şimdi<','Yeni gübreleme planlamanız hazır.'],[X['n'][0],'>'+X['n'][1]+'<',X['n'][2]]):R(a,b)
R('<br>Domates Serası','<br>'+X['n'][3]);R('>14:20<',f">{X['saat']}<")
if L!='tr': R("font-size:32px;letter-spacing:-.02em;white-space:nowrap","font-size:%dpx;letter-spacing:-.03em;white-space:nowrap"%(29 if L=='en' else 27))
# kutular
R("[[20,410,370,498],[20,510,370,608],[20,620,370,718]]",j(P['zi']));R("[20,177,370,267]",j(gb));R("[36,208,358,426]",j(P['dz']));R("top:346px",f"top:{16+(dz[1]-43)*2}px");R("P),k=P.pop('gonder'","P),alt=D(`<div style=\"position:absolute;left:28px;top:1462px;width:756px;height:240px;background:#F4F6F9;transform:translateZ(.5px)\"></div>`,P),k=P.pop('gonder'") if gp[1]>350 else 0;R("bos.style.opacity=","alt.style.opacity=bos.style.opacity=") if gp[1]>350 else 0;R("[20,344,370,464]",j(P['gp']));R("[16,768,190,832]",j(P['g1']));R("[200,768,374,832]",j(P['g2']));R("[20,334,370,480]",j(P['cp']));R("[20,104,370,300]",j(P['pt']));R("[[20,508,370,610],[20,622,370,724]]",j(P['pc']));R("[20,297,370,353]",j(P['cb']));R("[20,371,370,448]",j(P['ce'][0]));R("[20,466,370,591]",j(P['ce'][1]));R("[20,348,370,552]",j(P['ra'][0]));R("[20,566,370,770]",j(P['ra'][1]));R("[20,420,370,640]",j(P['kk']))
y=P['gp'];pb=s.index("t=tap(P,150,1085)");s=s.replace("t=tap(P,150,1085)",f"t=tap(P,150,{16+(P['ce'][1][3]-46)*2+46*1})")
bg={'z':'#C9DFF9','h':'#EAF3EA','d':'#1769D2','g':'#C0E5F8','t':'#0E7A4F','u':'#E2602F','p':'#F5BE2B','e':'#0F6E7A','r':'#F0F5FA','i':'#6D3FC0','k':'#6D3FC0','c':'#1259B8'}
order='zhdgtperi'
if L!='tr':
    order='zhdgtuperkc'
    guest=r'''/* kayıtsız çiftçi */
{const S=scene('radial-gradient(1200px 1200px at 40% 60%,#F58A5C,#E2602F 65%,#C94E20)');head(S,__U__,'b',.04,.06);
const P=phone(S,'secim'),g=P.pop('secim',__SG__,16),c=__SR__.map(b=>P.pop('secim',b,16)),t=tap(P,406,__TY__);
S.f.push(u=>{const a=q(U(u,0,.65));P.set(540,L(1700,1340,a)-u*8,.95,L(20,7,a),L(-26,-10,a)+u*3,0);g.lift(bk(U(u,.4,.42)),190,1.17,0,-10,-1);c.forEach((m,i)=>m.lift(o(U(u,.6+i*.1,.35)),40+i*12,1.02,i%2?14:-14));t.go(u,1.35)});}

'''.replace('__U__',j(X['u'])).replace('__SG__',j(P['sg'])).replace('__SR__',j(P['sr'])).replace('__TY__',str(16+(P['sg'][1]+P['sg'][3])))
    i=s.index('/* 8 — planlar');s=s[:i]+guest+s[i:]
    a=s.index('/* 11 — ilaç');b=s.index('/* 12 —')
    s=s[:a]+r'''/* karışım */
{const S=scene('radial-gradient(1200px 1300px at 30% 55%,#8A5BDB,#6D3FC0 60%,#5B31A8)');head(S,__K__,'b',.04,.07);
const P=phone(S,'karisim'),k=P.pop('karisim',__KT__,16),p=P.pop('karisim',__KK__,16);
S.f.push(u=>{const a=q(U(u,0,.65));P.set(540,L(1700,1330,a)-u*8,.95,L(20,7,a),L(28,10,a)-u*3,0);k.lift(o(U(u,.25,.35)),70,1.05,0,-10);p.lift(bk(U(u,.6,.45)),200,1.18,0,10,1)});}
/* katalog */
{const S=scene('radial-gradient(1200px 1200px at 70% 55%,#3C8CEB,#1769D2 60%,#1259B8)');head(S,__C__,'b',.03,.06);const P=phone(S,'katalog');const b=P.pop('katalog',__KA__,14),t=tap(P,406,__KY__);const rs=__KR__.map(x=>P.pop('katalog',x,14));
S.f.push(u=>{const a=q(U(u,-.05,.6));P.set(540,L(1700,1330,a),.98,L(34,12,a),-12+u*6,3);b.lift(o(U(u,.2,.35)),90,1.09,0,20);t.go(u,1.0);rs.forEach((r,i)=>r.lift(o(U(u,.35+i*.07,.35)),60+i*26,1.02,i%2?26:-26))});}

'''.replace('__K__',j(X['k'])).replace('__KT__',j(kt[:4])).replace('__KK__',j(P['kk'])).replace('__C__',j(X['c'])).replace('__KA__',j(P['ka'])).replace('__KY__',str(16+P['ka'][1]+P['ka'][3])).replace('__KR__',j(P['kr']))+s[b:]
else: R("['İlaç bilgisi ve','gübre karışımı','elinizin altında']",j(X['i']))
# geçişler: "hepsi" sahnesi sondan bir önceki
R("n!=11","n!=H");R("i+1!=11","i+1!=H");R("i!=11","i!=H");R("const IR=","const H=SC.length-2,IR=")
# sahne hızı: kısa cümlede hareket sahneye sığsın
R("s.f.forEach(f=>f(t-T[n]))","s.f.forEach(f=>f((t-T[n])*KZ[n]))");R("const J=__KOK__","const KZ=__KZ__,J=__KOK__")
R("seek(0)</script>","""seek(0);window.fit=()=>document.querySelectorAll('.h').forEach(h=>{const ls=[...h.querySelectorAll('.l')];if(!ls.length)return;const sc=h.closest('.s'),od=sc.style.display;sc.style.display='block';let f=parseFloat(getComputedStyle(h).fontSize);const w=()=>Math.max(...ls.map(l=>{const k=[...l.children];return k[k.length-1].offsetLeft+k[k.length-1].offsetWidth-k[0].offsetLeft}));while(w()>(h.style.textAlign=='center'?900:925)&&f>60){f-=2;h.style.fontSize=f+'px'}sc.style.display=od});</script>""")
if L!='tr': s=s.replace("font-size:118px\">"+X['ad'],"font-size:150px\">"+X['ad']).replace("font:850 118px/1 A;font-stretch:84%;letter-spacing:-.022em;color:#102A43\">"+X['ad'],"font:850 150px/1 A;font-stretch:84%;letter-spacing:-.022em;color:#102A43\">"+X['ad'])
s=re.sub(r'@font-face\{font-family:K[^}]*\}\n?','',s)
s=s.replace('n.length>2?.34:.5','n.length>3?1.15/n.length:n.length>2?.34:.5').replace('p[2].length>2?60:86','p[2].length>3?(p[2].length>5?38:p[2].length>4?43:50):p[2].length>2?60:86').replace('translate3d(-240px,${L(330','translate3d(-212px,${L(330')
if L!='tr': s=s.replace('top:1440px;left:0;right:0','top:1405px;left:0;right:0')
# zaman
import subprocess
SIL=dict(tr=[(2.553,3.110),(8.378,9.293),(10.816,11.649),(13.589,14.459),(16.681,17.471),(19.346,20.116),(21.638,22.545),(24.747,25.658),(27.493,28.178),(30.078,30.891),(33.449,34.086),(35.293,35.923)],
en=[(2.077,2.845),(6.462,7.198),(9.588,10.502),(12.862,13.728),(16.044,16.908),(18.748,19.673),(21.383,22.273),(24.62,25.516),(27.876,28.715),(30.365,31.264),(33.36,34.247),(36.53,37.444),(38.953,39.866),(40.851,41.739)],
de=[(2.374,3.022),(6.030,6.620),(8.770,9.568),(12.736,13.471),(15.858,16.567),(18.118,18.786),(20.794,21.590),(24.479,25.236),(28.096,28.669),(30.525,31.149),(33.435,34.130),(36.892,37.539),(39.717,40.438),(41.458,42.061)],
fr=[(2.361,2.656),(6.614,7.198),(8.997,9.596),(12.711,13.229),(15.497,15.860),(18.191,18.589),(20.746,21.114),(23.778,24.303),(26.715,27.190),(29.007,29.584),(31.779,32.055),(34.138,34.438),(36.254,36.838),(38.132,38.598)],
pt=[(2.216,2.917),(6.782,7.952),(10.442,11.509),(14.676,15.771),(18.538,19.683),(22.032,23.026),(25.216,26.307),(29.259,30.297),(33.036,34.125),(36.318,37.351),(39.815,40.871),(43.486,44.537),(46.713,47.746),(49.179,50.218)],
it=[(2.229,2.775),(6.416,7.081),(9.372,10.137),(12.707,13.446),(16.098,16.875),(19.001,19.806),(22.053,22.855),(25.714,26.473),(29.201,30.011),(32.217,32.962),(35.430,36.238),(38.911,39.684),(41.388,42.264),(43.377,44.124)],
es=[(1.985,2.499),(7.812,8.359),(10.658,11.534),(13.96,14.717),(17.618,18.178),(20.326,21.112),(23.111,23.81),(26.575,27.344),(29.917,30.574),(32.459,33.185),(35.602,36.318),(39.031,39.754),(41.617,42.318),(43.756,44.42)])[L]
end=dict(tr=38.45,en=44.4,es=47.2,de=44.6,fr=41.0,pt=53.45,it=47.35)[L];TE=1.24 if L=='tr' else 1.2
seg=[];a=0
for x,y_ in SIL: seg.append((a,x));a=y_
seg.append((a,end));N=len(seg)
T=[0];V=[];t=0
for i,(a,b) in enumerate(seg):
    st=t+(.1 if i else .15);V.append(round(st,3));d=(b-a+.1)/TE+(.1 if i else .15)+.16
    m={0:2.5,1:3.3,N-2:2.75}.get(i,2.05)
    t=round(t+max(d,m),3);T.append(t)
END=round(max(T[-1],T[-2]+3.3)+.5,3);T=T[:-1]
KZ=[1]*N
for i in range(2,N-2):KZ[i]=round(max(1,2.45/(T[i+1]-T[i])),3)
json.dump({'T':T,'V':V,'END':END,'seg':seg,'TE':TE,'KZ':KZ,'N':N,'ding':order.index('t')+2},open(O+'z.json','w'))
print('END',END,T)
v=s.replace('__KOK__',open(B+'kok.json').read()).replace('__KZ__',j(KZ)).replace('__T__',j(T)).replace('__IR__','{}').replace('__BG__',j([bg[c] for c in order][-9:]))
open(O+'v.html','w').write(v)
# küçük resimler + kontrol kareleri
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    g=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']).new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:print('ERR',e));g.goto('file://'+O+'v.html');g.wait_for_timeout(1500);g.evaluate('fit()')
    for i in range(9):
        k=N-11+i;g.evaluate(f'seek({T[k+1]-(.36 if i<8 else .0005)})');g.screenshot(path=O+f'mini{i}.jpg',type='jpeg',quality=95)
    g.reload();g.wait_for_timeout(1500);g.evaluate('fit()')
    ts=[T[1]-.6]+[T[i+1]-.4 for i in range(1,N-1)]+[END-.3]+[T[N-2]+1.3]
    c=8;Z=Image.new('RGB',(c*246,-(-len(ts)//c)*436),'#888')
    for i,t in enumerate(ts):
        g.evaluate(f'seek({t})');g.screenshot(path=O+'q.jpg',type='jpeg',quality=90);Z.paste(Image.open(O+'q.jpg').resize((240,427),Image.LANCZOS),(i%c*246,i//c*436))
    Z.save(f'/home/claude/v/k-{L}.jpg',quality=90)
