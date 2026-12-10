import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as nd
def alpha_of(im):
    a=np.asarray(im.convert('RGB')).astype(np.int16)
    mn=a.min(2); mx=a.max(2)
    white=(mn>226)&((mx-mn)<22)
    lab,n=nd.label(white)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    # also remove small enclosed white areas? keep (could be shirt)
    fg=~bg
    fg=nd.binary_opening(fg,iterations=1)
    # soft edge: pixels on boundary with whitish color get partial alpha
    alpha=fg.astype(np.float32)
    edge=fg & nd.binary_dilation(~fg,iterations=2)
    wh=np.clip((mn-170)/70.0,0,1)
    alpha[edge]=np.clip(1-wh[edge]*0.9,0.15,1)
    return alpha
def gaps(prof,k):
    z=prof<=2; runs=[]; i=0; n=len(prof)
    while i<n:
        if z[i]:
            j=i
            while j<n and z[j]: j+=1
            if i>0 and j<n: runs.append((j-i,(i+j)//2))
            i=j
        else: i+=1
    runs.sort(reverse=True); cuts=sorted(c for _,c in runs[:k]); return [0]+cuts+[n]
def crop(rgba):
    a=np.asarray(rgba)[:,:,3]; ys,xs=np.where(a>20)
    return rgba.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
def sheet(path,rows,cols,names,out,maxh=None):
    im=Image.open(path).convert('RGB'); al=alpha_of(im)
    rgba=im.convert('RGBA'); arr=np.asarray(rgba).copy(); arr[:,:,3]=(al*255).astype(np.uint8); rgba=Image.fromarray(arr)
    fg=al>0.5
    rc=gaps(fg.sum(1),rows-1); k=0
    for r in range(rows):
        band=fg[rc[r]:rc[r+1]]; cc=gaps(band.sum(0),cols-1)
        for c in range(cols):
            if k>=len(names): break
            piece=rgba.crop((cc[c],rc[r],cc[c+1],rc[r+1]))
            # keep largest components only (remove stray specks)
            pa=np.asarray(piece).copy(); m=pa[:,:,3]>40; lab,n=nd.label(m)
            if n>1:
                sz=nd.sum(m,lab,range(1,n+1)); keep=[i+1 for i,s in enumerate(sz) if s>=max(sz)*0.02]
                pa[:,:,3]=np.where(np.isin(lab,keep)|((pa[:,:,3]>0)&nd.binary_dilation(np.isin(lab,keep),iterations=2)),pa[:,:,3],0)
            piece=crop(Image.fromarray(pa))
            if maxh and piece.height>maxh: piece=piece.resize((round(piece.width*maxh/piece.height),maxh),Image.LANCZOS)
            piece.save(f'{out}/{names[k]}.png'); print(names[k],piece.size); k+=1
if __name__=='__main__':
    o='/workspace/aquadrom/art-src/v13/cut'
    import os; os.makedirs(o,exist_ok=True)
    sheet('cast_a.jpg',1,4,['c_daemonin','c_kumpel','c_zombie','c_teufel'],o)
    sheet('cast_b.jpg',1,4,['c_oma','c_tentakel','c_touri','c_cyborg'],o)
    sheet('cast_c.jpg',1,4,['s_bademeister','s_putzfrau','s_hausmeister','c_spanner'],o)
    sheet('bld_a.jpg',3,3,['b_kasse','b_umkleide','b_kiosk','b_dusche','b_wc','b_sauna','b_dampf','b_eiswasser','b_whirl'],o)
    sheet('bld_b.jpg',3,3,['b_rutsche','b_sprung','b_turm','b_liege','b_schirm','b_pflanze','b_eis','b_bar','b_ruhe'],o)
def grid_cc(path,rows,cols,names,out):
    im=Image.open(path).convert('RGB'); al=alpha_of(im)
    arr=np.asarray(im.convert('RGBA')).copy(); arr[:,:,3]=(al*255).astype(np.uint8)
    fg=al>0.3; big=nd.binary_dilation(fg,iterations=8); lab,n=nd.label(big)
    sz=nd.sum(big,lab,range(1,n+1)); order=np.argsort(sz)[::-1][:rows*cols]
    objs=[]
    for i in order:
        ys,xs=np.where(lab==i+1); objs.append((ys.mean(),xs.mean(),i+1))
    objs.sort(); res=[]
    for r in range(rows):
        row=sorted(objs[r*cols:(r+1)*cols],key=lambda o:o[1]); res+=row
    for k,(cy,cx,l) in enumerate(res):
        m=(lab==l); a=arr.copy(); a[:,:,3]=np.where(m,a[:,:,3],0)
        p=crop(Image.fromarray(a)); p.save(f'{out}/{names[k]}.png'); print(names[k],p.size)
def grid_cells(path,rows,cols,names,out):
    im=Image.open(path).convert('RGB'); al=alpha_of(im); H,W=al.shape
    arr=np.asarray(im.convert('RGBA')).copy(); arr[:,:,3]=(al*255).astype(np.uint8)
    fg=al>0.3; big=nd.binary_dilation(fg,iterations=2); lab,n=nd.label(big)
    cms=nd.center_of_mass(big,lab,range(1,n+1)); sz=nd.sum(big,lab,range(1,n+1))
    for r in range(rows):
        for c in range(cols):
            k=r*cols+c
            ids=[i+1 for i,(cy,cx) in enumerate(cms) if int(cy//(H/rows))==r and int(cx//(W/cols))==c and sz[i]>300]
            m=np.isin(lab,ids); a=arr.copy(); a[:,:,3]=np.where(m,a[:,:,3],0)
            p=crop(Image.fromarray(a)); p.save(f'{out}/{names[k]}.png'); print(names[k],p.size)
