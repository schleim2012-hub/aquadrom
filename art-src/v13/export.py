from PIL import Image
import glob, os, json
O='/workspace/aquadrom/www/art'; os.makedirs(O,exist_ok=True)
meta={}
for f in sorted(glob.glob('cut/*.png')):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGBA')
    if n.startswith('b_'): mx=380
    else: mx=340
    s=min(1,mx/max(im.size)); full=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS) if s<1 else im
    full.save(f'{O}/{n}.webp','WEBP',quality=88,method=6)
    meta[n]={'w':full.width,'h':full.height,'H0':im.height}
    if n.startswith(('c_','s_')) and not n.endswith('_fkk'):
        # Porträt: Kopf + Schultern
        h=im.height; w=im.width; top=0; bot=int(h*0.34)
        # Kopfzentrum: Spalten mit Alpha im oberen 18%
        import numpy as np
        a=np.asarray(im)[:int(h*0.16),:,3]; xs=np.where(a.max(0)>100)[0]; cx=int((xs.min()+xs.max())/2) if len(xs) else w//2
        half=int(bot*0.42); x0=max(0,cx-half); x1=min(w,cx+half)
        pr=im.crop((x0,top,x1,bot)); pr=pr.resize((256,round(256*pr.height/pr.width)),Image.LANCZOS)
        pr.save(f'{O}/p_{n[2:]}.webp','WEBP',quality=90,method=6)
for b in ['dream','sunset','alien','summer']:
    im=Image.open(f'bg_{b}.jpg').convert('RGB'); im.save(f'{O}/bg_{b}.jpg','JPEG',quality=84,optimize=True,progressive=True)
json.dump(meta,open(f'{O}/meta.json','w'))
print(len(meta))
