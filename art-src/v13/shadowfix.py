import numpy as np, glob, json, os
from PIL import Image
from scipy import ndimage as nd
O='/workspace/aquadrom/www/art'; meta=json.load(open(O+'/meta.json'))
for f in sorted(glob.glob('cut/b_*.png')):
    n=os.path.basename(f)[:-4]
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32); H,W=a.shape[:2]
    rgb=a[...,:3]/255; mx=rgb.max(2); mn=rgb.min(2); sat=(mx-mn)/(mx+1e-6)
    cand=(sat<0.07)&(mx>0.55)&(mx<0.95)&(a[...,3]>0)
    rows=np.arange(H)[:,None]>=H*0.62
    # nur mit Hintergrund verbundene Kandidaten-Regionen
    trans=a[...,3]<20
    lab,nl=nd.label(cand&rows)
    touch=np.unique(lab[nd.binary_dilation(trans,iterations=2)&(lab>0)])
    sh=np.isin(lab,touch)&(lab>0)
    # weiche Kante
    al=np.clip((0.97-mx)/0.42,0,1)*0.55*255
    a[...,3]=np.where(sh,al,a[...,3]); 
    for i in range(3): a[...,i]=np.where(sh,20,a[...,i])
    im=Image.fromarray(a.astype(np.uint8),'RGBA')
    s=min(1,380/max(im.size)); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im.save(f'{O}/{n}.webp','WEBP',quality=88,method=4); meta[n]={'w':im.width,'h':im.height,'H0':im.height}
    print(n,int(sh.sum()))
json.dump(meta,open(O+'/meta.json','w'))
