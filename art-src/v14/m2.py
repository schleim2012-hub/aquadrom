from PIL import Image
import numpy as np, sys
def spans(row,cx,h):
  out=[];x=0;W=len(row)
  while x<W:
    if row[x]:
      s=x
      while x<W and row[x]: x+=1
      if x-s>1: out.append('%+.3f:%+.3f'%((s-cx)/h,(x-1-cx)/h))
    x+=1
  return out
for f in sys.argv[1:]:
  im=np.array(Image.open(f).convert('RGBA')); a=im[:,:,3]>100; H,W=a.shape
  ys=np.where(a.any(1))[0]; top,bot=ys[0],ys[-1]; h=bot-top+1; cx=(W-1)/2
  print('##',f.split('/')[-1],'W/h %.3f'%(W/h))
  for fr in np.arange(0.0,1.001,0.04):
    y=int(bot-fr*(h-1)); print(' %.2f'%fr,' '.join(spans(a[y],cx,h)))
