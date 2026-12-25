#!/bin/bash
while ! grep -q TAMAM /home/claude/kd/en2.log 2>/dev/null; do sleep 10; done
cd /home/claude/savran-arazi-takip; /home/claude/kd/hazirla.sh de d; node e2e/_cek.mjs de d kayit > /home/claude/kd/de2.log 2>&1; echo TAMAM >> /home/claude/kd/de2.log
