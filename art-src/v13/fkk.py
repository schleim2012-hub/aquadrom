import numpy as np, colorsys
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
def hsv(a):
    r,g,b=[a[...,i]/255.0 for i in range(3)]; mx=np.max(a[...,:3],2)/255.0; mn=np.min(a[...,:3],2)/255.0
    d=mx-mn+1e-6; h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))/6
    return h,(mx-mn)/(mx+1e-6),mx
SIG=3
def skinify(im,mask,skin_ref,nip,sig=3):
    global SIG; SIG=sig
    a=np.asarray(im).astype(np.float32); out=a.copy()
    lum=(a[...,0]*0.3+a[...,1]*0.59+a[...,2]*0.11)/255.0
    lum=nd.gaussian_filter(np.where(mask,lum,np.nan_to_num(lum)),SIG)
    # normalise lum within mask
    lm=lum[mask]; lo,hi=np.percentile(lm,5),np.percentile(lm,95)
    t=np.clip((lum-lo)/(hi-lo+1e-6),0,1)*0.35+0.70
    for c in range(3): out[...,c]=np.where(mask,np.clip(skin_ref[c]*t,0,255),a[...,c])
    res=Image.fromarray(out.astype(np.uint8),'RGBA')
    d=ImageDraw.Draw(res)
    for (x,y,r) in nip:
        d.ellipse((x-r,y-r*0.85,x+r,y+r*0.85),fill=(196,112,104,255)); d.ellipse((x-r*0.42,y-r*0.38,x+r*0.42,y+r*0.38),fill=(170,84,80,255))
    sm=res.filter(ImageFilter.GaussianBlur(0.6)); m=Image.fromarray((nd.binary_dilation(mask,iterations=1)*255).astype(np.uint8))
    res.paste(sm,(0,0),m); return res
def daemonin():
    im=Image.open('cut/c_daemonin.png').convert('RGBA'); a=np.asarray(im); H,W=a.shape[:2]
    h,s,v=hsv(a.astype(np.float32)); red=((h<0.04)|(h>0.95))&(s>0.5)&(v>0.3)&(a[...,3]>100)
    rows=np.zeros_like(red); rows[int(H*0.235):int(H*0.40),:]=True; m=red&rows
    # exclude hair/tail: restrict to central columns
    cols=np.zeros_like(m); cols[:,int(W*0.25):int(W*0.85)]=True; m&=cols
    m=nd.binary_dilation(m,iterations=1)&(a[...,3]>100)
    sk=a[int(H*0.38):int(H*0.42),int(W*0.45):int(W*0.6),:3].reshape(-1,3).mean(0)
    ys,xs=np.where(m&(np.arange(H)[:,None]>H*0.28)); mid=(xs.min()+xs.max())/2; nip=[]
    for side in (xs<mid, xs>=mid):
        nip.append((xs[side].mean(),ys[side].mean()+2,max(3,W*0.015)))
    print('daemonin cups',nip,'skin',sk)
    skinify(im,m,sk,nip).save('cut/c_daemonin_fkk.png')
def oma():
    im=Image.open('cut/c_oma.png').convert('RGBA'); a=np.asarray(im); H,W=a.shape[:2]
    h,s,v=hsv(a.astype(np.float32)); purp=(h>0.72)&(h<0.95)&(s>0.25)&(a[...,3]>100)
    rows=np.zeros_like(purp); rows[int(H*0.22):int(H*0.43),:]=True
    suit=nd.binary_fill_holes(nd.binary_closing(purp,iterations=3))&rows&(a[...,3]>100)
    lab,n=nd.label(suit); sz=nd.sum(suit,lab,range(1,n+1)); suit=nd.binary_dilation(lab==(np.argmax(sz)+1),iterations=2)&rows&(a[...,3]>60)
    sk=a[int(H*0.55):int(H*0.6),int(W*0.3):int(W*0.4),:3].reshape(-1,3).mean(0)
    ys,xs=np.where(suit); y0=ys.min(); cx=(xs.min()+xs.max())/2; wd=xs.max()-xs.min()
    nip=[(cx-wd*0.2,y0+(H*0.43-y0)*0.55,max(3,W*0.018)),(cx+wd*0.2,y0+(H*0.43-y0)*0.55,max(3,W*0.018))]
    print('oma skin',sk,nip)
    skinify(im,suit,sk,nip,7).save('cut/c_oma_fkk.png')
daemonin(); oma()
