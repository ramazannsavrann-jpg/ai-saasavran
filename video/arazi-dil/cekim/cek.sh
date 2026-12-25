#!/bin/bash
# cek.sh <dil>
cd /home/claude/savran-arazi-takip
/home/claude/kd/hazirla.sh $1 d; node e2e/_cek.mjs $1 d kayit calisan ciftci konum bagla plan bul degistir ziyaret bilgi ek ikiarazi
/home/claude/kd/hazirla.sh $1 c; node e2e/_cek.mjs $1 c kayit plan satis diger
echo BITTI $1
