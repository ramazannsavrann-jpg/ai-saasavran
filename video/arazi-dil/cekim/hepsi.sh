#!/bin/bash
cd /home/claude/savran-arazi-takip
for l in es de fr pt it; do /home/claude/kd/cek.sh $l > /home/claude/kd/$l.log 2>&1; done
/home/claude/kd/hazirla.sh en d; node e2e/_cek.mjs en d kayit calisan bilgi ziyaret > /home/claude/kd/en2.log 2>&1
/home/claude/kd/hazirla.sh en c; node e2e/_cek.mjs en c kayit satis >> /home/claude/kd/en2.log 2>&1
echo TAMAM >> /home/claude/kd/en2.log
