#!/usr/bin/env python3
# Kopiert die Suno-Tracks aus art-src/music/ nach www/music/ und schreibt www/js/musiclist.js
# Erwartete Namen: titel hallenbad freibad strand alien liminal event minispiel eroeffnung (.mp3)
import os, shutil
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY={'titel':'title','hallenbad':'hallenbad','freibad':'freibad','strand':'strand','alien':'alien','liminal':'liminal','event':'event','minispiel':'mini','eroeffnung':'open'}
os.makedirs(R+'/www/music',exist_ok=True); have=[]
for n,k in KEY.items():
    s=R+'/art-src/music/'+n+'.mp3'; d=R+'/www/music/'+n+'.mp3'
    if os.path.isfile(s): shutil.copyfile(s,d)
    if os.path.isfile(d): have.append(k)
open(R+'/www/js/musiclist.js','w').write('// Automatisch erzeugt von tools/music_copy.py – welche Musikdateien in www/music/ vorhanden sind\nexport const HAVE=['+','.join("'"+k+"'" for k in have)+'];\n')
print('vorhanden:',have)
