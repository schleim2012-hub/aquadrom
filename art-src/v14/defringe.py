from PIL import Image
import numpy as np, glob, os, sys
from scipy import ndimage as nd
src='orig_b'; dst='/workspace/aquadrom/www/art'
for f in sorted(glob.glob(src+'/b_*.webp')):
  im=np.array(Image.open(f).convert('RGBA')).astype(np.float32)
  rgb=im[:,:,:3]; a=im[:,:,3]/255.
  solid=a>0.5
  dist=nd.distance_transform_edt(solid)          # Abstand zum Rand (innen)
  # 1) weißer/heller Saum im Randband
  lum=rgb.mean(2); sat=rgb.max(2)-rgb.min(2)
  band=(dist<=3.5)&solid
  white=band&(lum>200)&(sat<40)
  a2=a.copy(); a2[white]*=np.clip((255-lum[white])/55.,0,1)
  # 2) äußeren Pixelring weich abtragen
  a2=np.where(dist<=1.0, a2*0.35, a2)
  # 3) graue, halbtransparente Schattenreste -> dunkler Schatten
  semi=(a>0.02)&(a<0.6)&(sat<30)
  rgb2=rgb.copy()
  rgb2[semi]=rgb2[semi]*0.0+np.array([30,24,40])
  a2[semi]=np.clip(a[semi]*(1-lum[semi]/255.)*1.6,0,0.45)
  # 4) Farb-Dekontamination gegen Weiß an Kanten
  e=(a2>0.05)&(a2<0.98)&~semi
  aa=np.maximum(a[e],0.25)[:,None]
  rgb2[e]=np.clip((rgb[e]-(1-aa)*255)/aa,0,255)
  out=np.dstack([rgb2,np.clip(a2,0,1)*255]).astype(np.uint8)
  Image.fromarray(out,'RGBA').save(os.path.join(dst,os.path.basename(f)),quality=92,method=6)
print('ok')
