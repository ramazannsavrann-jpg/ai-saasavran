"""Savran Field yurt dışı kullanım videolarının sesi (Ramazan, 2026-12-25: ücretli Gemini kullanılabilir, bilgi vererek).
Yalnız sesi OLMAYAN narration-arazidil-*.txt dosyalarını seslendirir. Flash modelin günlük hakkı (100 istek) dolunca Pro modele geçer (aynı ses: Charon).
Gerçek token kullanımı ses-out/arazidil-kullanim.json'da; tavan: USD_TAVAN."""
import base64,glob,json,os,subprocess,threading,time,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor
K=os.environ['GEMINI_CANLI_API_KEY'];TAVAN=float(os.environ.get('USD_TAVAN','3'));kapali=set();kilit=threading.Lock()
FIY={'gemini-2.5-flash-preview-tts':(.5,10),'gemini-2.5-pro-preview-tts':(1,20)}
F='video/ses-out/arazidil-kullanim.json';U=json.load(open(F)) if os.path.exists(F) else {}
para=lambda u:(u['g']*FIY[u.get('m','gemini-2.5-flash-preview-tts')][0]+u['c']*FIY[u.get('m','gemini-2.5-flash-preview-tts')][1])/1e6
def oku(f):
  ad=os.path.basename(f)[len('narration-'):-4]
  b=json.dumps({'contents':[{'parts':[{'text':open(f,encoding='utf-8').read().strip()}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':'Charon'}}}}}).encode()
  for m in FIY:
    for t in range(4):
      if m in kapali or sum(map(para,U.values()))>TAVAN:break
      try:
        r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',b,{'x-goog-api-key':K,'Content-Type':'application/json'}),timeout=300))
        d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data']);u=r['usageMetadata']
        subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-c:a','libopus','-b:a','72k',f'video/ses-out/ses-{ad}.ogg'],input=d,check=True)
        with kilit:
          U[ad]={'g':u.get('promptTokenCount',0),'c':u.get('candidatesTokenCount',0),'n':1,'m':m};json.dump(U,open(F,'w'),indent=1)
        print(ad,m,round(len(d)/48000,1),'sn',flush=True);return
      except urllib.error.HTTPError as x:
        y=x.read().decode();print(ad,m,x.code,y[:1500],flush=True)
        if x.code==429 and ('per_day' in y or 'PerDay' in y or 'credit' in y.lower()):kapali.add(m);break
        time.sleep(20*(t+1))
      except Exception as x:print(ad,m,'hata',repr(x)[:200],flush=True);time.sleep(10)
os.makedirs('video/ses-out',exist_ok=True)
E1=[f for f in sorted(glob.glob('video/narration-arazidil-*.txt'),key=lambda f:(f[-6:]!='en.txt',f[-6:],f)) if not os.path.exists('video/ses-out/ses-'+os.path.basename(f)[10:-4]+'.ogg')]
print(len(E1),'eksik')
with ThreadPoolExecutor(3) as h:list(h.map(oku,E1))
print('TOPLAM $',round(sum(map(para,U.values())),4))
