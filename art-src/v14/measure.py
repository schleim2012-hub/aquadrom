from PIL import Image
import numpy as np, sys, glob
for f in sys.argv[1:]:
  im=np.array(Image.open(f).convert('RGBA')); a=im[:,:,3]>100; H,W=a.shape
  ys=np.where(a.any(1))[0]; top,bot=ys[0],ys[-1]; h=bot-top+1
  xs=np.where(a.any(0))[0]; cx=(W-1)/2
  print(f, 'W',W,'H',H,'top',top,'bot',bot,'xspan',xs[0],xs[-1])
  for fr in np.arange(0.0,1.001,0.025):
    y=int(bot-fr*(h-1)); row=a[y]; spans=[]; x=0
    while x<W:
      if row[x]:
        s=x
        while x<W and row[x]: x+=1
        if x-s>1: spans.append((round((s-cx)/h,3),round((x-1-cx)/h,3)))
      x+=1
    print(' %.3f'%fr, spans)
