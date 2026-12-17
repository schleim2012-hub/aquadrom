import sys,os,glob
from PIL import Image
D=sys.argv[1]; q=int(sys.argv[2]) if len(sys.argv)>2 else 80
tot=0
for f in sorted(glob.glob(D+'/p*.png'))+[D+'/portraits.png']:
    if not os.path.exists(f): continue
    im=Image.open(f); o=f[:-4]+'.webp'; im.save(o,'WEBP',quality=q,method=6,alpha_quality=90); os.remove(f); tot+=os.path.getsize(o)
print('webp total KB',tot//1024)
