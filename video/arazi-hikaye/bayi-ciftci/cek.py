import json,subprocess,sys
n=sys.argv[1];B=json.load(open(n+'.json'))
for i in map(int,sys.argv[2:]): subprocess.run(['python3','kesit.py',n,str(B[i]),str(B[i+1]),f'{n}_s{i:02d}.mp4'],check=True);print(n,i,flush=True)
