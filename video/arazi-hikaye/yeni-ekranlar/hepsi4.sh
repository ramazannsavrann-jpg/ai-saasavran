cd /home/claude/film
for l in de fr pt it; do n=$(python3 -c "import json;print(round(json.load(open('$l/z.json'))['END']*30))"); h=$((n/2))
python3 cek2.py $l 0 $h $l/p1.mp4 & python3 cek2.py $l $h $n $l/p2.mp4 & wait
printf "file p1.mp4\nfile p2.mp4\n" > $l/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $l/l.txt -i $l/miks.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart $l/son.mp4 && echo "TAMAM $l $(date +%T)"; done
