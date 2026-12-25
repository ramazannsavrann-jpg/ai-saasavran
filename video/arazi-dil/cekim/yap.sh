#!/bin/bash
# yap.sh <dil> <d|c>
export L=$1 V=$2; O=/home/claude/kd/ortak; cd /home/claude/kd/$L/$V || exit 1; mkdir -p kare ses par kat
N=$(grep -c '^#' /home/claude/kd/metin/$L-$V.txt)
python3 $O/hiza2.py 2>&1 | grep -v Warn
python3 $O/katman.py
S=$(seq 1 $N); (python3 $O/ciz.py $(seq 1 2 $N) >/dev/null & python3 $O/ciz.py $(seq 2 2 $N) >/dev/null & wait)
for i in $(seq -w 1 $N); do printf "file 'par/%02d.mp4'\n" $((10#$i)); done > liste.txt
python3 $O/zaman.py > zaman.txt; python3 $O/sesm.py && ffmpeg -v error -y -f concat -i liste.txt -i ses/miks.m4a -map 0:v -map 1:a -c copy -movflags +faststart son.mp4
echo "== $L $V $(ffprobe -v error -show_entries format=duration -of csv=p=0 son.mp4) sn"; python3 $O/bak2.py 2>&1 | grep -v Warn
