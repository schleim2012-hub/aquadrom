#!/usr/bin/env python3
# Kopiert die Suno-Tracks aus art-src/music/ nach www/music/ und schreibt www/js/musiclist.js
# Erwartete Namen: titel hallenbad freibad strand alien(strand) liminal event minispiel eroeffnung (.mp3)
# 2.0.1: Tracks > 192 kbit/s werden für die APK auf 192 kbit/s umkodiert (Original bleibt in art-src),
#        eroeffnung wird zur kurzen Fanfare (26 s, 4 s Fade-out) geschnitten.
import os, shutil, subprocess, json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEY={'titel':'title','hallenbad':'hallenbad','freibad':'freibad','strand':'strand','alien':'alien','liminal':'liminal','event':'event','minispiel':'mini','eroeffnung':'open'}
ALT={'alien':['alienstrand']}
FF=shutil.which('ffmpeg')
def br(p):
    try:
        o=subprocess.run(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=bit_rate','-of','json',p],capture_output=True,text=True).stdout
        return int(json.loads(o)['streams'][0].get('bit_rate',0))
    except Exception: return 0
os.makedirs(R+'/www/music',exist_ok=True); have=[]
for n,k in KEY.items():
    src=None
    for cand in [n]+ALT.get(n,[]):
        s=R+'/art-src/music/'+cand+'.mp3'
        if os.path.isfile(s): src=s; break
    d=R+'/www/music/'+n+'.mp3'
    if src:
        if FF and n=='eroeffnung':
            subprocess.run([FF,'-y','-v','error','-i',src,'-vn','-t','26','-af','afade=t=out:st=22:d=4','-b:a','192k',d],check=True)
        elif FF and br(src)>200000:
            subprocess.run([FF,'-y','-v','error','-i',src,'-vn','-b:a','192k',d],check=True)
        elif FF:
            subprocess.run([FF,'-y','-v','error','-i',src,'-vn','-c:a','copy',d],check=True)  # Cover-Bild raus, Ton unverändert
        else: shutil.copyfile(src,d)
    if os.path.isfile(d): have.append(k)
open(R+'/www/js/musiclist.js','w').write('// Automatisch erzeugt von tools/music_copy.py – welche Musikdateien in www/music/ vorhanden sind\nexport const HAVE=['+','.join("'"+k+"'" for k in have)+'];\n')
print('vorhanden:',have)
