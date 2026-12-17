import json,sys,os,urllib.request,io
from PIL import Image,ImageDraw
c=json.load(open(sys.argv[1])); keys=sys.argv[3].split(','); N=8; S=150
img=Image.new('RGB',(N*S+90,len(keys)*S),'white'); d=ImageDraw.Draw(img)
for r,k in enumerate(keys):
  d.text((4,r*S+60),k,fill='black')
  for i,a in enumerate(c.get(k,[])[:N]):
    try:
      raw=urllib.request.urlopen(urllib.request.Request(a['thumb'],headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read(); t=Image.open(io.BytesIO(raw)).convert('RGB'); t.thumbnail((S-4,S-16))
      img.paste(t,(90+i*S,r*S))
    except Exception as e: pass
    d.text((90+i*S+2,r*S+S-14),'%d %s %dk'%(i,(a.get('style') or '-')[:4],a['sz']//1000),fill='red')
img.save(sys.argv[2],quality=80)
