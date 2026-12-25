import json,re,os
K='/home/claude/kd/';W='https://arazi.aisaasavran.com';AS='https://apps.apple.com/app/id6849014354'
T={
'en':dict(d=('How to Use Savran Field: Full App Guide for Dealers and Agronomists','A complete walkthrough of Savran Field for fertilizer dealers and agronomists: signing up, adding farmers and fields, writing fertilization plans, sending them to the farmer, field visits, the map and reports.'),
 c=('Savran Field for Farmers: How to Use the Free App','A complete walkthrough of Savran Field for farmers: connecting to your dealer or agronomist, reading your fertilization plan, recording your sales and checking which fertilizers can be mixed.\n\nFree for farmers.'),
 dl='Download for free',site='Website',br='Open the app in your browser',not_='Names, plans and sales figures in the video are examples. Always follow the product label.',tag='Savran Field,fertilization plan,agronomist app,fertilizer dealer,farm app,fertigation,crop advisor,free farm app,field visits,greenhouse'),
'es':dict(d=('Cómo usar Savran Field: guía completa para distribuidores y asesores agrícolas','Recorrido completo por Savran Field para distribuidores de fertilizantes y asesores agrícolas: crear la cuenta, añadir agricultores y parcelas, escribir planes de fertilización, enviarlos al agricultor, visitas, mapa e informes.'),
 c=('Savran Field para agricultores: cómo usar la aplicación gratis','Recorrido completo por Savran Field para agricultores: conectarse con su distribuidor o asesor, leer el plan de fertilización, anotar sus ventas y ver qué fertilizantes se pueden mezclar.\n\nGratis para agricultores.'),
 dl='Descárguela gratis',site='Web',br='Abra la aplicación en el navegador',not_='Los nombres, planes y ventas del vídeo son ejemplos. Siga siempre la etiqueta del producto.',tag='Savran Field,plan de fertilización,asesor agrícola,distribuidor de fertilizantes,app agricultura,fertirriego,agronomía,app gratis agricultores,invernadero'),
'pt':dict(d=('Como usar o Savran Field: guia completo para revendedores e agrônomos','Passo a passo completo do Savran Field para revendedores de fertilizantes e agrônomos: criar a conta, adicionar agricultores e talhões, escrever planos de adubação, enviar ao agricultor, visitas, mapa e relatórios.'),
 c=('Savran Field para agricultores: como usar o aplicativo grátis','Passo a passo completo do Savran Field para agricultores: conectar-se ao revendedor ou agrônomo, ler o plano de adubação, anotar as vendas e ver quais adubos podem ser misturados.\n\nGrátis para agricultores.'),
 dl='Baixe grátis',site='Site',br='Abra o aplicativo no navegador',not_='Nomes, planos e vendas do vídeo são exemplos. Siga sempre o rótulo do produto.',tag='Savran Field,plano de adubação,agrônomo,revenda agrícola,aplicativo agrícola,fertirrigação,agronomia,app grátis agricultor,estufa'),
'de':dict(d=('Savran Field: So funktioniert die App für Händler und Agrarberater','Savran Field Schritt für Schritt für Düngemittelhändler und Agrarberater: Konto erstellen, Landwirte und Felder anlegen, Düngepläne schreiben und senden, Feldbesuche, Karte und Berichte.'),
 c=('Savran Field für Landwirte: So nutzen Sie die kostenlose App','Savran Field Schritt für Schritt für Landwirte: mit Ihrem Händler oder Berater verbinden, den Düngeplan lesen, Verkäufe notieren und prüfen, welche Dünger gemischt werden dürfen.\n\nKostenlos für Landwirte.'),
 dl='Kostenlos nutzen',site='Website',br='App im Browser öffnen',not_='Namen, Pläne und Verkaufszahlen im Video sind Beispiele. Beachten Sie immer das Produktetikett.',tag='Savran Field,Düngeplan,Agrarberater,Düngemittelhändler,Landwirtschaft App,Fertigation,Düngung,kostenlose App Landwirte,Gewächshaus'),
'fr':dict(d=('Comment utiliser Savran Field : guide complet pour distributeurs et conseillers','Présentation complète de Savran Field pour les distributeurs d’engrais et les conseillers agricoles : créer un compte, ajouter agriculteurs et parcelles, écrire et envoyer un plan de fertilisation, visites, carte et rapports.'),
 c=('Savran Field pour les agriculteurs : comment utiliser l’application gratuite','Présentation complète de Savran Field pour les agriculteurs : se connecter à son distributeur ou conseiller, lire le plan de fertilisation, noter ses ventes et vérifier quels engrais se mélangent.\n\nGratuit pour les agriculteurs.'),
 dl='Utilisez-la gratuitement',site='Site',br='Ouvrir l’application dans le navigateur',not_='Les noms, plans et ventes de la vidéo sont des exemples. Suivez toujours l’étiquette du produit.',tag='Savran Field,plan de fertilisation,conseiller agricole,distributeur engrais,application agricole,fertirrigation,agronomie,application gratuite agriculteur,serre'),
'it':dict(d=('Come usare Savran Field: guida completa per rivenditori e agronomi','Guida completa a Savran Field per rivenditori di concimi e agronomi: creare l’account, aggiungere agricoltori e campi, scrivere e inviare piani di concimazione, visite, mappa e report.'),
 c=('Savran Field per gli agricoltori: come usare l’app gratuita','Guida completa a Savran Field per gli agricoltori: collegarsi al rivenditore o agronomo, leggere il piano di concimazione, annotare le vendite e vedere quali concimi si possono miscelare.\n\nGratis per gli agricoltori.'),
 dl='Usala gratis',site='Sito',br='Apri l’app nel browser',not_='Nomi, piani e vendite nel video sono esempi. Segui sempre l’etichetta del prodotto.',tag='Savran Field,piano di concimazione,agronomo,rivenditore concimi,app agricoltura,fertirrigazione,agronomia,app gratis agricoltori,serra')}
SIRA=['en','es','pt','de','fr','it'];AVR={'de','fr','it'}  # App Store'da henüz görünmeyen ülkeler: yalnız tarayıcı bağlantısı
O=K+'isler/';os.makedirs(O,exist_ok=True);takvim={}
for g,l in enumerate(SIRA):
  gun=f'2026-12-{26+g}';t=T[l]
  for v in 'dc':
    zf=K+f'{l}/{v}/zaman.txt'
    if not os.path.exists(K+f'{l}/{v}/son.mp4'):continue
    b=[x for x in open(zf,encoding='utf-8').read().split('\n') if re.match(r'\d+:\d\d ',x)]
    ad=f'savran-field-kullanim-{"bayi" if v=="d" else "ciftci"}-{l}'
    bas,ac=t[v];nb=': ' if l!='fr' else ' : '
    lk=[f"{t['br']}{nb}{W}/uygulama"]
    if l not in AVR:lk.insert(0,f"{t['dl']} (iPhone){nb}{AS}")
    else:lk[0]=f"{t['dl']} – {t['br']}{nb}{W}/uygulama"
    lk.append(f"{t['site']}{nb}{W}")
    j=dict(kanal='en',video=f'uzun/{ad}.mp4',kapak=f'kapak/{ad}.jpg',baslik=bas,aciklama=ac+'\n\n'+'\n'.join(lk)+'\n\n'+'\n'.join(b)+'\n\n'+t['not_'],etiketler=t['tag'].split(','),kategori=28,dil='pt-BR' if l=='pt' else l,yayin=f'{gun}T{"20" if v=="d" else "21"}:00:00+03:00',listeler=[])
    assert len(bas)<=100 and b[0].startswith('0:00') and len(b)>=8,(ad,len(bas))
    json.dump(j,open(O+ad+'.json','w'),ensure_ascii=False,indent=1);takvim.setdefault(gun,[]).append(f'yt/sira/{ad}.json')
json.dump(takvim,open(O+'takvim.json','w'),indent=1);print({k:len(v) for k,v in takvim.items()})
