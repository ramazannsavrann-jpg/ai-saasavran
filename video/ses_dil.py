"""Savran Field yurt dışı kullanım videolarının sesi (Ramazan, 2026-12-25: ücretli Gemini kullanılabilir, bilgi vererek).
Değişen narration-arazidil-*.txt dosyalarını seslendirir, gerçek token kullanımını ses-out/arazidil-kullanim.json'a ekler. Tavan: USD_TAVAN."""
import base64,json,os,subprocess,sys,time,urllib.request,urllib.error
M='gemini-2.5-flash-preview-tts';K=os.environ['GEMINI_CANLI_API_KEY'];TAVAN=float(os.environ.get('USD_TAVAN','3'))
F='video/ses-out/arazidil-kullanim.json';U=json.load(open(F)) if os.path.exists(F) else {};para=lambda u:u['g']*.5/1e6+u['c']*10/1e6
os.makedirs('video/ses-out',exist_ok=True)
for f in sys.argv[1:]:
  ad=os.path.basename(f)[len('narration-'):-4]
  if sum(map(para,U.values()))>TAVAN:print('TAVAN doldu, durdu');break
  b=json.dumps({'contents':[{'parts':[{'text':open(f,encoding='utf-8').read().strip()}]}],'generationConfig':{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':'Charon'}}}}}).encode()
  for t in range(5):
    try:
      r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent',b,{'x-goog-api-key':K,'Content-Type':'application/json'}),timeout=300))
      d=base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data']);u=r['usageMetadata']
      subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-c:a','libopus','-b:a','72k',f'video/ses-out/ses-{ad}.ogg'],input=d,check=True);e=U.get(ad,{'g':0,'c':0,'n':0});U[ad]={'g':e['g']+u.get('promptTokenCount',0),'c':e['c']+u.get('candidatesTokenCount',0),'n':e['n']+1}
      print(ad,round(len(d)/48000,1),'sn',U[ad],flush=True);break
    except urllib.error.HTTPError as x:print(ad,x.code,x.read()[:300],flush=True);time.sleep(20*(t+1))
    except Exception as x:print(ad,'hata',repr(x)[:200],flush=True);time.sleep(10)
  json.dump(U,open(F,'w'),indent=1)
print('TOPLAM $',round(sum(map(para,U.values())),4))
