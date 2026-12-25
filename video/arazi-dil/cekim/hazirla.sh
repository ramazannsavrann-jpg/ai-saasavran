#!/bin/bash
# hazirla.sh <dil> <d|c>
cd /home/claude/savran-arazi-takip; P="docker exec -i supabase_db_savran-arazi-takip psql -U postgres -q -v ON_ERROR_STOP=1"
npx supabase db reset >/tmp/reset.log 2>&1 || tail -3 /tmp/reset.log; sleep 4; node e2e/_veri.mjs >/dev/null; $P < /home/claude/ai-saasavran/video/arazi-kullanim/ayar.sql; $P < /home/claude/ai-saasavran/video/arazi-kullanim/ek.sql
if [ $2 = d ]; then node e2e/_ali.mjs >/dev/null; else $P < /home/claude/kc/ali.sql; fi
node /home/claude/kd/dil.mjs $1; node /home/claude/kd/ali.mjs $1 $2
