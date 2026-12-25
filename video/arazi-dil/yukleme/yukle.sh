# bitmiş videoları 'videolar' dalına, işleri main'e hazırlar: yukle.sh
cd /home/claude/w1; git fetch -q origin +videolar:refs/remotes/origin/videolar; git checkout -q --detach origin/videolar
for f in /home/claude/kd/isler/savran-field-kullanim-*.json; do a=$(basename $f .json); l=${a##*-}; case $a in *bayi*) v=d;; *) v=c;; esac
 git cat-file -e HEAD:uzun/$a.mp4 2>/dev/null && continue
 mkdir -p uzun kapak; cp /home/claude/kd/$l/$v/son.mp4 uzun/$a.mp4; cp /home/claude/kd/$l/$v/kapak.jpg kapak/$a.jpg; git add --sparse uzun/$a.mp4 kapak/$a.jpg; echo "+ $a"; done
git diff --cached --quiet || { git commit -qm "Savran Field yurt dışı kullanım videoları"; git push -q origin HEAD:videolar && echo pushed; }
