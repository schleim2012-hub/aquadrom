import json,sys
from PIL import Image
D=sys.argv[1]; keys=sys.argv[2].split(';'); out=sys.argv[3]
j=json.load(open(D+'/atlas.json')); pages={}
ims=[]
for k in keys:
    v=j['frames'].get(k)
    if not v or v[0]<0: print('missing',k); continue
    if v[0] not in pages: pages[v[0]]=Image.open(D+'/p%d.png'%v[0])
    ims.append(pages[v[0]].crop((v[1],v[2],v[1]+v[3],v[2]+v[4])))
S=int(sys.argv[4]) if len(sys.argv)>4 else 2; W=sum(i.width*S for i in ims)+10*len(ims); H=max(i.height*S for i in ims)
o=Image.new('RGBA',(W,H),(70,90,110,255)); x=0
for i in ims:
    i2=i.resize((i.width*S,i.height*S)); o.alpha_composite(i2,(x,H-i2.height)); x+=i2.width+10
o.convert('RGB').save(out,quality=88)
