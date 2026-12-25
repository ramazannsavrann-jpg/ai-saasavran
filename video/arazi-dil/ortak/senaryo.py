import os
L=os.environ['L'];V=os.environ['V'];K=f'/home/claude/kd/{L}/{V}/'
B=[]
for a in open(f'/home/claude/kd/metin/{L}-{V}.txt',encoding='utf-8').read().strip().split('\n'):
  if a[0]=='#':
    b,_,r=a[1:].partition('|');B.append((b,r or None,[]))
  else:B[-1][2].append(tuple(a.split('|')))
BIL=next(f'{i:02d}-{j:02d}' for i,x in enumerate(B,1) for j,y in enumerate(x[2],1) if '@bildirim' in y[0])
X={'en':dict(c='Employee',o='Their screen',r='Sample figures.',n='Your new fertilization plan is ready.',f='Free for farmers',w='Our website',t='Open the app in your browser',b='Part {} of {}'),
'es':dict(c='Empleado',o='Su pantalla',r='Cifras de ejemplo.',f='Gratis para agricultores',w='Nuestra web',t='Abra la aplicación en el navegador',b='Parte {} de {}'),
'de':dict(c='Mitarbeiter',o='Sein Bildschirm',r='Beispielzahlen.',f='Kostenlos für Landwirte',w='Unsere Website',t='App im Browser öffnen',b='Teil {} von {}'),
'fr':dict(c='Employé',o='Son écran',r='Chiffres donnés à titre d’exemple.',f='Gratuit pour les agriculteurs',w='Notre site',t='Ouvrir l’application dans le navigateur',b='Partie {} sur {}'),
'pt':dict(c='Funcionário',o='A tela dele',r='Números de exemplo.',f='Grátis para agricultores',w='Nosso site',t='Abra o aplicativo no navegador',b='Parte {} de {}'),
'it':dict(c='Dipendente',o='Il suo schermo',r='Cifre di esempio.',f='Gratis per gli agricoltori',w='Il nostro sito',t='Apri l’app nel browser',b='Parte {} di {}')}[L]
import re
_m=open('/home/claude/savran-arazi-takip/supabase/migrations/20261222220000_bildirim_dili.sql',encoding='utf-8').read()
X['n']=re.search(r"\('plan_new', '"+L+r"', '((?:[^']|'')*)'\)",_m)[1].replace("''","'")
