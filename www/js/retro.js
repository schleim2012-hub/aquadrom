// Aquadrom 1.1 – Retro-Low-Poly-Bausteine (PS1/PS2-Look): pixelige Texturen, Figuren, Gebäude, Requisiten
import * as THREE from '../lib/three.module.js';

// ---------- Farben & Zufall ----------
export function rng(seed){ let s=(Math.abs(Math.floor(seed))%2147483646)+1; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
export function hx(c){ if(Array.isArray(c)) return c; const m=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); if(m) return [+m[1],+m[2],+m[3]]; let h=c.replace('#',''); if(h.length===3) h=h.split('').map(x=>x+x).join(''); return [0,2,4].map(i=>parseInt(h.substr(i,2),16)); }
const cl=v=>v<0?0:v>255?255:v|0;
export function rgb(a,f=1,add=0){ return `rgb(${cl(a[0]*f+add)},${cl(a[1]*f+add)},${cl(a[2]*f+add)})`; }
export function lerpC(a,b,t){ a=hx(a); b=hx(b); return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }
function hstr(k){ let h=2166136261; for(let i=0;i<k.length;i++){ h^=k.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }

// ---------- Pixel-Texturen (Canvas) ----------
const cvCache=new Map();
export function cvTex(key,w,h,fn){ if(cvCache.has(key)) return cvCache.get(key); const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; fn(x,w,h,rng(hstr(key))); cvCache.set(key,c); return c; }
// Grundfarbe mit Pixelrauschen + Flecken (gemalter Look)
function noiseFill(x,w,h,col,amt,r,blot=0.25){ const a=hx(col); const id=x.getImageData(0,0,w,h); const d=id.data;
  for(let i=0;i<w*h;i++){ const n=1+(r()-0.5)*amt; d[i*4]=cl(a[0]*n); d[i*4+1]=cl(a[1]*n); d[i*4+2]=cl(a[2]*n); d[i*4+3]=255; } x.putImageData(id,0,0);
  for(let i=0;i<w*h*blot/16;i++){ const s=1+(r()*3|0); x.fillStyle=rgb(a,1+(r()-0.5)*amt*1.6); x.fillRect(r()*w|0,r()*h|0,s,s); } }
export const T2={
  noise:(col,amt=0.18,w=32,h=32)=>cvTex('n'+col+amt+w+h,w,h,(x,w,h,r)=>noiseFill(x,w,h,col,amt,r)),
  tiles:(c1,c2,grout,n=2,w=32,var_=0.08)=>cvTex(['t',c1,c2,grout,n,w,var_].join(),w,w,(x,w,h,r)=>{ x.fillStyle=grout; x.fillRect(0,0,w,w); const s=w/n;
    for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const c=(i+j)%2?c1:c2; const a=hx(c), f=1+(r()-0.5)*var_*2; for(let yy=1;yy<s;yy++) for(let xx=1;xx<s;xx++){ const g=f*(1+(r()-0.5)*0.07)*(yy<3?1.08:1)*(xx<3?1.04:1)*(yy>s-3?0.93:1); x.fillStyle=rgb(a,g); x.fillRect(i*s+xx,j*s+yy,1,1); } } }),
  planks:(col,w=32,n=4)=>cvTex('p'+col+w+n,w,w,(x,w,h,r)=>{ const a=hx(col); const s=h/n; for(let j=0;j<n;j++){ const f=0.9+r()*0.2; for(let yy=0;yy<s;yy++) for(let xx=0;xx<w;xx++){ const g=f*(1+Math.sin(xx*0.7+j*3+Math.sin(yy*1.3+j)*2)*0.05+(r()-0.5)*0.08)*(yy===0?0.6:1); x.fillStyle=rgb(a,g); x.fillRect(xx,j*s+yy,1,1); } x.fillStyle=rgb(a,0.55); x.fillRect((r()*w)|0,j*s,1,s); x.fillRect((r()*w)|0,j*s+2+(r()*(s-4)|0),2,1); } }),
  concrete:(col,w=32)=>cvTex('c'+col+w,w,w,(x,w,h,r)=>{ noiseFill(x,w,h,col,0.22,r,0.5); const a=hx(col); for(let i=0;i<4;i++){ x.fillStyle=rgb(a,0.8); let px=r()*w, py=r()*h; for(let k=0;k<6;k++){ x.fillRect(px|0,py|0,1,1); px+=r()*2-0.5; py+=r()*2-1; } } }),
  grass:(c1,c2,w=32)=>cvTex('g'+c1+c2+w,w,w,(x,w,h,r)=>{ noiseFill(x,w,h,c1,0.18,r,0.4); const b=hx(c2); for(let i=0;i<w*h/5;i++){ const px=r()*w|0, py=r()*h|0; x.fillStyle=rgb(b,0.8+r()*0.5); x.fillRect(px,py,1,2); } }),
  sand:(col,w=32)=>cvTex('s'+col+w,w,w,(x,w,h,r)=>{ noiseFill(x,w,h,col,0.14,r,0.6); const a=hx(col); for(let i=0;i<w*h/12;i++){ x.fillStyle=rgb(a,r()<0.5?0.85:1.1); x.fillRect(r()*w|0,r()*h|0,1,1); } }),
  leaves:(c1,c2,w=32)=>cvTex('l'+c1+c2+w,w,w,(x,w,h,r)=>{ noiseFill(x,w,h,c1,0.2,r,0.2); const b=hx(c2), a=hx(c1); for(let i=0;i<w*h/7;i++){ const px=r()*w|0, py=r()*h|0, s=1+(r()*3|0); x.fillStyle=rgb(r()<0.5?b:a,0.7+r()*0.7); x.fillRect(px,py,s,s-1||1); } }),
  bark:(col,w=16,h=32)=>cvTex('b'+col+w+h,w,h,(x,w,h,r)=>{ const a=hx(col); for(let xx=0;xx<w;xx++){ const f=0.85+r()*0.3; for(let yy=0;yy<h;yy++){ x.fillStyle=rgb(a,f*(1+(r()-0.5)*0.12)*(Math.sin(xx*1.7+yy*0.2)>0.7?0.7:1)); x.fillRect(xx,yy,1,1); } } }),
  metal:(col,w=32)=>cvTex('m'+col+w,w,w,(x,w,h,r)=>{ const a=hx(col); for(let yy=0;yy<h;yy++){ const f=0.92+r()*0.14; for(let xx=0;xx<w;xx++){ x.fillStyle=rgb(a,f*(1+(r()-0.5)*0.05)); x.fillRect(xx,yy,1,1); } } x.fillStyle=rgb(a,0.6); for(const [px,py] of [[2,2],[w-3,2],[2,h-3],[w-3,h-3]]) x.fillRect(px,py,1,1); }),
  stripes:(c1,c2,w=32,n=4)=>cvTex('st'+c1+c2+w+n,w,w,(x,w,h,r)=>{ const s=w/n; for(let i=0;i<n;i++){ noiseFillRect(x,i*s,0,s,h,i%2?c1:c2,0.1,r); } }),
  roofTiles:(col,w=32)=>cvTex('rt'+col+w,w,w,(x,w,h,r)=>{ const a=hx(col); for(let j=0;j<4;j++) for(let i=0;i<4;i++){ const ox=(j%2)*4; for(let yy=0;yy<8;yy++) for(let xx=0;xx<8;xx++){ const g=(0.95+r()*0.1)*(yy>5?0.72:1)*(xx===0?0.8:1); x.fillStyle=rgb(a,g); x.fillRect((i*8+xx+ox)%w,j*8+yy,1,1); } } }),
  fabric:(col,pat='plain',col2='#fff')=>cvTex('f'+col+pat+col2,16,16,(x,w,h,r)=>{ noiseFill(x,w,h,col,0.1,r,0.1); x.fillStyle=col2;
    if(pat==='stripes') for(let i=0;i<h;i+=4) x.fillRect(0,i,w,2); if(pat==='vstripes') for(let i=0;i<w;i+=4) x.fillRect(i,0,1,h);
    if(pat==='dots') for(let j=1;j<h;j+=5) for(let i=(j%2)*2+1;i<w;i+=5) x.fillRect(i,j,2,2);
    if(pat==='leo'){ x.fillStyle='#2a1a0a'; for(let i=0;i<14;i++){ const px=r()*w|0, py=r()*h|0; x.fillRect(px,py,2,1); x.fillRect(px+1,py+1,1,1); } }
    if(pat==='flower'){ for(let i=0;i<6;i++){ const px=r()*w|0, py=r()*h|0; x.fillRect(px-1,py,3,1); x.fillRect(px,py-1,1,3); x.fillStyle='#ffd23f'; x.fillRect(px,py,1,1); x.fillStyle=col2; } } }),
  sky:(c1,c2,w=8,h=64)=>cvTex('sky'+c1+c2,w,h,(x,w,h,r)=>{ for(let y=0;y<h;y++){ const c=lerpC(c1,c2,y/h); for(let xx=0;xx<w;xx++){ x.fillStyle=rgb(c,1+((xx+y)%2?0.012:-0.012)); x.fillRect(xx,y,1,1); } } }),
};
function noiseFillRect(x,x0,y0,w,h,col,amt,r){ const a=hx(col); for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ x.fillStyle=rgb(a,1+(r()-0.5)*amt*2); x.fillRect(x0+xx,y0+yy,1,1); } }
// Wasser-Frames (kachelbar, animiert) für 2D-Becken
export function waterFrames(deep,shallow,glow){ const out=[]; for(let f=0;f<8;f++) out.push(cvTex(['w',deep,shallow,glow,f].join(),32,32,(x,w,h)=>{ const A=hx(deep), B=hx(shallow), G=hx(glow||'#e8fbff'); const t=f/8*Math.PI*2;
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ const u=xx/w*Math.PI*2, v=yy/h*Math.PI*2; let c=Math.sin(u*2+Math.sin(v+t)*1.3+t)+Math.sin(v*3-Math.cos(u*2-t)+t)+Math.sin((u+v)*1+t*1);
    c=c/3; let col=lerpC(A,B,0.35+0.25*Math.sin(u+v+t)); const k=Math.max(0,1-Math.abs(c)*4.5); if(k>0.45) col=lerpC(col,G,0.75); else if(k>0.2) col=lerpC(col,G,0.3);
    x.fillStyle=rgb(col); x.fillRect(xx,yy,1,1); } })); return out; }

// ---------- Three-Materialien ----------
const texCache=new Map();
export function tex3(canvas,rep=1){ let t=texCache.get(canvas); if(!t){ t=new THREE.CanvasTexture(canvas); t.magFilter=THREE.NearestFilter; t.minFilter=THREE.NearestFilter; t.generateMipmaps=false; t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; texCache.set(canvas,t); } return t; }
const mCache=new Map();
// m(cvs | farbe, {emissive, transparent, opacity, side})
export function M(src,o={}){ const key=(typeof src==='string'?src:(src.__id||(src.__id='c'+Math.random())))+JSON.stringify(o); if(mCache.has(key)&&!o.unique) return mCache.get(key);
  let mat; const isC=typeof src!=='string'; const base={ flatShading:true, ...o }; delete base.unique; delete base.basic;
  if(o.basic){ mat=new THREE.MeshBasicMaterial(isC?{map:tex3(src),transparent:!!o.transparent,opacity:o.opacity??1,side:o.side||THREE.FrontSide}:{color:src,transparent:!!o.transparent,opacity:o.opacity??1,side:o.side||THREE.FrontSide}); }
  else mat=new THREE.MeshLambertMaterial(isC?{map:tex3(src),...base}:{map:tex3(T2.noise(src,0.16,16,16)),...base});
  mCache.set(key,mat); return mat; }
// Box mit welt-skalierten UVs (gleiche Texeldichte überall)
export function boxG(w,h,d,dens=1){ const g=new THREE.BoxGeometry(w,h,d); const uv=g.attributes.uv; const dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++) for(let i=0;i<4;i++){ const k=f*4+i; uv.setXY(k,uv.getX(k)*dims[f][0]*dens,uv.getY(k)*dims[f][1]*dens); } return g; }
// verjüngte Box (oben w×d, unten wb×db), Ursprung oben-mittig, hängt nach unten
export function taper(w,h,d,wb,db,segY=1){ const g=new THREE.BoxGeometry(w,h,d,1,segY,1); g.translate(0,-h/2,0); const p=g.attributes.position;
  for(let i=0;i<p.count;i++){ const t=-p.getY(i)/h; p.setX(i,p.getX(i)*(1+(wb/w-1)*t)); p.setZ(i,p.getZ(i)*(1+(db/d-1)*t)); } g.computeVertexNormals(); return g; }
export function mesh(geo,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); return m; }
// Pixel-Schild (Canvas-Text, Nearest)
export function signTex(text,bg='#1f4f8f',fg='#ffffff',o={}){ return cvTex(['sg',text,bg,fg,o.h||16,o.neon||0].join(),Math.max(16,Math.ceil(text.length*(o.cw||6.2)+8)),o.h||16,(x,w,h)=>{ x.fillStyle=bg; x.fillRect(0,0,w,h); x.fillStyle=rgb(hx(bg),0.6); x.fillRect(0,h-2,w,2); x.fillStyle=rgb(hx(bg),1.25); x.fillRect(0,0,w,1);
  x.font=`${Math.round(h*0.68)}px "Lilita",sans-serif`; x.textAlign='center'; x.textBaseline='middle'; if(o.neon){ x.fillStyle=o.neon; x.fillText(text,w/2+1,h/2+1); } x.fillStyle=fg; x.fillText(text,w/2,h/2); }); }
export function signMesh(text,width,bg,fg,o={}){ const cv=signTex(text,bg,fg,o); const hgt=width*cv.height/cv.width; const g=new THREE.PlaneGeometry(width,hgt); const m=new THREE.Mesh(g,M(cv,{basic:!!o.glow,side:THREE.DoubleSide})); m.userData.sign=true; return m; }

// =====================================================================
// FIGUREN
// spec: { skin, suit, suitPat, suit2, hair, hairStyle, fem, buff, fat, old, kid, horns, ears, eyes, mouth, brows, lips, stubble, beard, mustache,
//         shades, glow, tail, tentacles, slime, ghost, cyborg, fish, eyeball, robe, hat, towel, chain, phone, floaties, coat, bino, camera,
//         shirt, shirtText, apron, longPants, tie, whistle, mop, wand, tool, fkk, scale }
// =====================================================================
const D=(a,b)=>a===undefined?b:a;
function px(x,c,X,Y,w=1,h=1){ x.fillStyle=c; x.fillRect(X,Y,w,h); }
export function faceTex(s){ const key='face'+JSON.stringify([s.skin,s.hair,s.hairStyle,s.eyes,s.mouth,s.brows,s.lips,s.stubble,s.beard,s.mustache,s.shades,s.glow,s.fem,s.old,s.zombie,s.cyborg,s.eyeCol,s.blush]);
  return cvTex(key,32,32,(x,w,h,r)=>{ const sk=hx(s.skin||'#f1c7a5'); noiseFill(x,w,h,s.skin||'#f1c7a5',0.08,r,0.1);
    for(let yy=0;yy<h;yy++){ px(x,rgb(sk,0.82),0,yy,2,1); px(x,rgb(sk,0.82),30,yy,2,1); px(x,rgb(sk,0.92),2,yy,1,1); px(x,rgb(sk,0.92),29,yy,1,1); }
    px(x,rgb(sk,0.86),3,28,26,4); px(x,rgb(sk,0.93),5,26,22,2);
    const hr=hx(s.hair||'#5b3a1e'), hs=s.hairStyle||'short';
    if(hs!=='bald'&&hs!=='none'&&!s.fish){ const fr=hs==='spiky'?7:hs==='slick'?4:hs==='long'?7:6; for(let xx=0;xx<w;xx++){ const d=fr+((xx*7+3)%5===0?2:0)-(xx>10&&xx<20&&hs==='long'?3:0); px(x,rgb(hr,0.85+((xx*13)%7)/30),xx,0,1,d); } if(hs==='long'){ px(x,rgb(hr,0.8),0,0,4,26); px(x,rgb(hr,0.8),28,0,4,26); } }
    // Augenbrauen
    const brow=rgb(hr,0.55); const bt=s.brows||'flat'; const by=10;
    const eyes=s.eyes||2; const eyeW=s.fem?5:4;
    const drawEye=(cx,cy,big)=>{ const ew=big?9:eyeW, eh=big?7:3; px(x,'#f4f1ea',cx-(ew>>1),cy,ew,eh); const pc=s.glow||s.eyeCol||'#2a1d14'; px(x,pc,cx-(big?2:1)+(s.zombie?1:0),cy+(big?2:1),big?4:2,big?3:2); if(big) px(x,'#000',cx-1,cy+3,2,1); px(x,'#fff',cx-(big?1:0),cy+(big?2:1),1,1);
      px(x,rgb(sk,0.7),cx-(ew>>1),cy-1,ew,1); if(!s.fem) px(x,rgb(sk,0.78),cx-(ew>>1),cy,ew,1); if(s.fem){ px(x,'#1a1012',cx-(ew>>1)-1,cy-1,ew+2,1); px(x,'#1a1012',cx+(ew>>1),cy-2,1,1); px(x,s.lids||'#8a5aa0',cx-(ew>>1),cy-2,ew,1); }
      if(s.old||s.zombie) px(x,rgb(sk,0.72),cx-(ew>>1),cy+eh,ew,1); };
    if(s.shades){ px(x,'#151018',5,12,22,5); px(x,'#3a3050',7,13,3,1); px(x,'#3a3050',19,13,3,1); px(x,'#151018',15,12,2,2); }
    else if(eyes===1) drawEye(16,11,true);
    else { drawEye(10,13); drawEye(22,13); if(eyes>=3) drawEye(16,7); if(eyes>=5){ drawEye(6,19); drawEye(26,19); } }
    if(!s.shades&&eyes!==1){ if(bt==='angry'){ px(x,brow,7,by+1,2,1); px(x,brow,9,by+2,3,1); px(x,brow,20,by+2,3,1); px(x,brow,23,by+1,2,1); }
      else if(bt==='sad'){ px(x,brow,7,by+2,3,1); px(x,brow,10,by+1,2,1); px(x,brow,20,by+1,2,1); px(x,brow,22,by+2,3,1); }
      else if(bt==='up'){ px(x,brow,7,by-1,5,1); px(x,brow,20,by-1,5,1); } else { px(x,brow,7,by,5,1); px(x,brow,20,by,5,1); } }
    // Nase
    px(x,rgb(sk,0.78),15,15,1,5); px(x,rgb(sk,1.08),16,15,1,4); px(x,rgb(sk,0.62),14,20,1,1); px(x,rgb(sk,0.62),17,20,1,1); px(x,rgb(sk,0.8),15,20,2,1);
    if(s.blush||s.fem){ px(x,'rgba(255,90,110,0.35)',5,19,4,2); px(x,'rgba(255,90,110,0.35)',23,19,4,2); }
    if(s.stubble||s.zombie){ for(let i=0;i<40;i++) px(x,rgb(s.zombie?[60,90,50]:hr,0.6),5+(r()*22|0),21+(r()*9|0)); }
    if(s.beard){ const bc=hx(s.beard); for(let yy=20;yy<32;yy++) for(let xx=3;xx<29;xx++){ if(yy<22&&(xx>11&&xx<21)) continue; if(Math.abs(xx-16)>13-(yy-20)*0.4) continue; px(x,rgb(bc,0.85+r()*0.3),xx,yy); } }
    // Mund
    const mt=s.mouth||'flat'; const lc=s.lips||(s.fem?'#c0304a':rgb(sk,0.6)); const my=24;
    if(mt==='smile'){ px(x,lc,12,my,8,1); px(x,lc,11,my-1,1,1); px(x,lc,20,my-1,1,1); }
    else if(mt==='grin'){ px(x,'#3a0a0a',11,my-1,10,3); px(x,'#fff',12,my-1,8,1); px(x,lc,10,my-2,12,1); }
    else if(mt==='frown'){ px(x,lc,12,my,8,1); px(x,lc,11,my+1,1,1); px(x,lc,20,my+1,1,1); }
    else if(mt==='o'){ px(x,'#3a0a0a',14,my-1,4,3); px(x,lc,13,my-2,6,1); px(x,lc,13,my+2,6,1); }
    else if(mt==='fangs'){ px(x,'#3a0a0a',11,my-1,10,3); px(x,'#fff',11,my-1,2,3); px(x,'#fff',19,my-1,2,3); px(x,lc,10,my-2,12,1); }
    else if(mt==='pout'){ px(x,lc,12,my-1,8,2); px(x,rgb(hx(lc.startsWith('#')?lc:'#c0304a'),1.3),14,my-1,3,1); }
    else { px(x,lc,12,my,8,1); }
    if(s.mustache){ px(x,rgb(hx(s.mustache),0.9),10,my-3,12,2); px(x,rgb(hx(s.mustache),0.9),9,my-2,2,2); px(x,rgb(hx(s.mustache),0.9),21,my-2,2,2); }
    if(s.zombie){ px(x,'#5a2a2a',22,4,1,8); for(let k=0;k<4;k++) px(x,'#5a2a2a',21,5+k*2,3,1); }
    if(s.cyborg){ px(x,'#2a2f36',18,10,11,7); px(x,'#ff2a2a',21,12,5,3); px(x,'#ffb0b0',22,12,2,1); }
  }); }
function sideTex(s,back){ return cvTex('side'+back+s.skin+s.hair+s.hairStyle,32,32,(x,w,h,r)=>{ noiseFill(x,w,h,s.skin||'#f1c7a5',0.08,r,0.1); const hs=s.hairStyle||'short'; if(hs==='bald'||hs==='none') { if(s.old){ const hr=hx(s.hair||'#ccc'); for(let yy=10;yy<16;yy++) px(x,rgb(hr,0.9),0,yy,w,1); } return; }
  const hr=hx(s.hair||'#5b3a1e'); const lim=back?(hs==='long'?32:hs==='short'||hs==='spiky'||hs==='afro'?20:16):(hs==='long'?30:12); for(let xx=0;xx<w;xx++){ const d=lim+((xx*5)%3)-1; for(let yy=0;yy<d;yy++) px(x,rgb(hr,0.8+((xx*7+yy*3)%9)/40),xx,yy); }
  if(!back){ const sk=hx(s.skin||'#f1c7a5'); px(x,rgb(sk,0.8),13,14,5,7); px(x,rgb(sk,0.65),14,16,3,3); } }); }
function torsoTex(s){ const key='torso'+JSON.stringify([s.skin,s.fem,s.fkk,s.suit,s.buff,s.fat,s.shirt,s.shirtText,s.tie,s.apron,s.hairy,s.zombie,s.onepiece,s.coat,s.robe,s.cyborg,s.chest]);
  return cvTex(key,32,32,(x,w,h,r)=>{ const sk=hx(s.skin||'#f1c7a5'); const base=s.coat||s.robe||s.shirt;
    if(base){ noiseFill(x,w,h,base,0.12,r,0.2); const b=hx(base); for(let yy=0;yy<h;yy+=7) px(x,rgb(b,0.88),0,yy,w,1);
      if(s.coat){ px(x,rgb(b,0.6),15,0,2,h); for(let k=0;k<3;k++) px(x,'#2a2010',13,8+k*8,2,2); px(x,rgb(sk,1),12,0,8,4); px(x,rgb(b,0.7),10,0,3,8); px(x,rgb(b,0.7),19,0,3,8); }
      if(s.shirt&&!s.robe){ px(x,rgb(sk,1),12,0,8,3); px(x,rgb(b,0.7),11,3,10,1); }
      if(s.tie){ px(x,'#fff',11,0,10,3); px(x,s.tie,15,2,3,14); px(x,s.tie,14,14,5,4); }
      if(s.shirtText){ x.font='6px sans-serif'; x.fillStyle=s.shirtTextCol||'#fff'; x.textAlign='center'; x.fillText(s.shirtText,16,16); }
      if(s.robe){ for(let i=0;i<7;i++){ const X=r()*w|0,Y=r()*h|0; px(x,'#ffe66a',X,Y); px(x,'#ffe66a',X-1,Y); px(x,'#ffe66a',X+1,Y); px(x,'#ffe66a',X,Y-1); px(x,'#ffe66a',X,Y+1); } px(x,rgb(b,0.6),15,0,2,h); }
      if(s.apron){ px(x,s.apron,7,9,18,23); px(x,rgb(hx(s.apron),0.8),7,9,18,1); px(x,rgb(hx(s.apron),0.8),12,0,1,9); px(x,rgb(hx(s.apron),0.8),19,0,1,9); }
      return; }
    noiseFill(x,w,h,s.skin||'#f1c7a5',0.08,r,0.12); for(let yy=0;yy<h;yy++){ px(x,rgb(sk,0.86),0,yy,3,1); px(x,rgb(sk,0.86),29,yy,3,1); }
    if(s.zombie){ for(let i=0;i<10;i++) px(x,rgb(sk,0.7),r()*w|0,r()*h|0,2,1); px(x,'#5a2a2a',20,6,1,10); for(let k=0;k<4;k++) px(x,'#5a2a2a',19,7+k*2,3,1); }
    if(s.fem){ px(x,rgb(sk,0.8),6,15,8,1); px(x,rgb(sk,0.8),18,15,8,1); px(x,rgb(sk,0.92),15,4,2,8);
      if(s.fkk){ px(x,'#b8636a',9,11,2,2); px(x,'#b8636a',21,11,2,2); }
      else if(s.onepiece){ const b=hx(s.suit||'#2a64b8'); for(let yy=6;yy<h;yy++) for(let xx=4;xx<28;xx++) px(x,rgb(b,0.9+((xx+yy)%5)/40),xx,yy); px(x,rgb(b,0.9),8,0,3,6); px(x,rgb(b,0.9),21,0,3,6); }
      else { const b=hx(s.suit||'#d6362f'); px(x,rgb(b,0.9),5,7,10,7); px(x,rgb(b,0.9),17,7,10,7); px(x,rgb(b,1.2),7,8,3,2); px(x,rgb(b,1.2),19,8,3,2); px(x,rgb(b,0.7),15,9,2,2); px(x,rgb(b,0.7),8,0,1,7); px(x,rgb(b,0.7),23,0,1,7); px(x,rgb(b,0.7),0,10,5,2); px(x,rgb(b,0.7),27,10,5,2); }
      px(x,rgb(sk,0.7),15,25,2,2); }
    else { const k=s.buff?0.7:0.84; px(x,rgb(sk,k),4,13,10,1); px(x,rgb(sk,k),18,13,10,1); px(x,rgb(sk,k),15,3,2,s.buff?24:10); if(s.buff){ for(let j=0;j<3;j++){ px(x,rgb(sk,0.75),9,17+j*4,14,1); } px(x,rgb(sk,1.12),6,6,8,5); px(x,rgb(sk,1.12),18,6,8,5); }
      if(s.fat){ px(x,rgb(sk,1.08),6,16,20,10); px(x,rgb(sk,0.8),6,27,20,1); } px(x,rgb(sk,0.65),15,24,2,2); if(s.hairy){ const hr=hx(s.hair||'#3a2a1a'); for(let i=0;i<60;i++) px(x,rgb(hr,0.7),6+(r()*20|0),4+(r()*22|0)); }
      if(s.cyborg){ px(x,'#7a8590',18,4,12,12); px(x,'#2ad1ff',22,8,3,3); px(x,'#3a4048',18,4,12,1); } } }); }

let rid=1;
function partsGroup(){ const g=new THREE.Group(); return g; }
function makeCharOld(s0){ const s={...s0}; const g=new THREE.Group(); const P={}; g.userData.parts=P; g.userData.spec=s;
  const sk=M(T2.noise(s.skin||'#f1c7a5',0.1,16,16)); const suitM=M(T2.fabric(s.suit||'#2a64b8',s.suitPat||'plain',s.suit2||'#ffffff'));
  const hairM=M(T2.noise(s.hair||'#5b3a1e',0.3,16,16));
  const sc=s.kid?0.66:1; const sw=s.buff?0.5:s.fem?0.34:0.4, ww=s.fat?0.44:s.fem?0.26:s.buff?0.34:0.3, td=s.fat?0.3:s.buff?0.24:0.2;
  const shirtM=s.shirt?M(T2.noise(s.shirt,0.14,16,16)):null, coatM=s.coat?M(T2.noise(s.coat,0.14,16,16)):null, robeM=s.robe?M(T2.fabric(s.robe,'dots','#ffe66a')):null;
  const hips=partsGroup(); hips.position.y=0.86; g.add(hips); P.hips=hips;
  // Beine / Unterkörper
  if(s.tail){ const tail=new THREE.Group(); const tm=M(T2.fabric(s.suit||'#2fd1c5','dots',s.suit2||'#bff8ff')); tail.add(mesh(taper(ww*1.05,0.5,0.22,ww*0.7,0.18),tm,0,0,0)); const t2=mesh(taper(ww*0.7,0.38,0.18,0.08,0.1),tm,0,-0.5,0); tail.add(t2); const fin=mesh(new THREE.ConeGeometry(0.16,0.2,4),tm,0,-0.92,0); fin.rotation.z=Math.PI; fin.scale.set(1.4,1,0.4); tail.add(fin); hips.add(tail); P.tail=tail; }
  else if(s.tentacles){ const tm=M(T2.fabric(s.tentCol||s.skin,'dots',rgb(hx(s.tentCol||s.skin),1.3))); P.tents=[]; for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; let par=hips; const base=new THREE.Group(); base.position.set(Math.cos(a)*ww*0.35,-0.02,Math.sin(a)*0.08); base.rotation.z=Math.cos(a)*0.35; base.rotation.x=-Math.sin(a)*0.35; hips.add(base); par=base; const segs=[]; for(let k=0;k<3;k++){ const seg=new THREE.Group(); seg.position.y=k?-0.28:0; seg.add(mesh(taper(0.1-k*0.025,0.3,0.1-k*0.025,0.08-k*0.025,0.08-k*0.025),tm)); par.add(seg); segs.push(seg); par=seg; } P.tents.push(segs); } }
  else if(!s.slime&&!s.eyeball&&!s.robe){ for(const side of [-1,1]){ const leg=partsGroup(); leg.position.set(side*ww*0.32,0,0); hips.add(leg); const lm=s.longPants?M(T2.noise(s.longPants,0.14,16,16)):sk;
      leg.add(mesh(taper(s.fat?0.2:0.16,0.44,s.fat?0.2:0.17,0.12,0.13),lm)); const knee=partsGroup(); knee.position.y=-0.44; leg.add(knee); knee.add(mesh(taper(0.12,0.4,0.13,0.08,0.09),s.cyborg&&side>0?M(T2.metal('#9aa5b0')):lm)); const foot=mesh(boxG(0.1,0.06,0.22,4),M(T2.noise(s.shoes||rgb(hx(s.skin||'#f1c7a5'),0.92),0.12,8,8)),0,-0.42,0.05); knee.add(foot);
      P[side<0?'legL':'legR']=leg; P[side<0?'kneeL':'kneeR']=knee; }
    // Badehose/Bikinihose
    const pants=mesh(taper(ww*1.12,0.2,td*1.12,ww*1.02,td*1.02),s.longPants?M(T2.noise(s.longPants,0.14,16,16)):suitM,0,0.06,0); hips.add(pants);
    if(s.towel){ const tw=mesh(taper(ww*1.3,0.42,td*1.35,ww*1.4,td*1.45),M(T2.stripes('#ffffff',s.towel===true?'#e0e6ff':s.towel,16,4)),0,0.1,0); hips.add(tw); }
    if(s.coat){ hips.add(mesh(taper(ww*1.25,0.62,td*1.4,ww*1.6,td*1.7),coatM,0,0.04,0)); } }
  if(s.robe){ hips.add(mesh(taper(ww*1.2,0.86,td*1.3,ww*2.0,td*1.9),robeM,0,0.04,0)); }
  // Torso
  const torso=partsGroup(); torso.position.y=0.06; hips.add(torso); P.torso=torso;
  if(s.slime){ const sm=M(s.skin,{transparent:true,opacity:0.82}); const blob=mesh(new THREE.IcosahedronGeometry(0.5,1),sm,0,-0.4,0); blob.scale.set(1,0.9,0.85); torso.add(blob); P.blob=blob; }
  else if(s.eyeball){ /* schwebendes Auge */ }
  else { const tm=[M(sideTex({...s,hairStyle:'bald'})), M(sideTex({...s,hairStyle:'bald'})), sk, sk, M(torsoTex(s)), M(torsoTex({...s,fem:false,fkk:false,buff:false,fat:false,tie:false,shirtText:'',apron:null}))];
    if(shirtM||coatM||robeM){ const om=coatM||robeM||shirtM; tm[0]=tm[1]=tm[2]=tm[3]=om; tm[5]=M(torsoTex({...s,tie:false,shirtText:s.backText||'',apron:null})); }
    const tg=new THREE.BoxGeometry(1,1,1,1,2,1); const p=tg.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i)+0.5; const wt=y<0.3?ww+(sw-ww)*0.25:y<0.6?ww+(sw-ww)*0.7:sw; p.setX(i,Math.sign(p.getX(i))*wt/2); p.setY(i,y*0.56); p.setZ(i,Math.sign(p.getZ(i))*(td/2)*(y>0.4&&s.fem?1.05:1)*(y<0.4&&s.fat?1.25:1)); } tg.computeVertexNormals();
    torso.add(new THREE.Mesh(tg,tm));
    if(s.fem&&!shirtM&&!coatM&&!robeM){ for(const side of [-1,1]){ const br=mesh(new THREE.IcosahedronGeometry(0.078,0),sk,side*0.075,0.38,td/2+0.02); br.scale.set(1,0.95,0.75); torso.add(br); if(!s.fkk&&!s.onepiece){ const cup=mesh(new THREE.IcosahedronGeometry(0.084,0),suitM,side*0.075,0.385,td/2+0.03); cup.scale.set(1,0.9,0.72); torso.add(cup); } else if(s.fkk){ const nip=mesh(new THREE.IcosahedronGeometry(0.014,0),M('#b8636a'),side*0.078,0.37,td/2+0.085); torso.add(nip); } } }
    if(s.fat&&!shirtM){ const belly=mesh(new THREE.IcosahedronGeometry(0.2,1),sk,0,0.16,td/2-0.04); belly.scale.set(1.1,0.9,0.7); torso.add(belly); }
    if(s.chain) { const ch=mesh(new THREE.TorusGeometry(0.11,0.014,4,10),M('#ffd23f',{emissive:'#6a4a00'}),0,0.5,0.06); ch.rotation.x=Math.PI/2.4; torso.add(ch); }
    if(s.whistle){ const wh=mesh(boxG(0.05,0.04,0.03,8),M('#d7dde3'),0.06,0.36,td/2+0.02); torso.add(wh); }
    if(s.wings){ for(const side of [-1,1]){ const wgeo=new THREE.ConeGeometry(0.28,0.6,3); const wg=mesh(wgeo,M(s.wings,{side:THREE.DoubleSide}),side*0.25,0.42,-0.15); wg.rotation.set(0.3,0,side*1.9); wg.scale.z=0.15; torso.add(wg); P[side<0?'wingL':'wingR']=wg; } }
    if(s.demonTail){ const dt=new THREE.Group(); dt.position.set(0,-0.02,-td/2); dt.add(mesh(new THREE.CylinderGeometry(0.025,0.035,0.5,5),sk,0,-0.2,-0.12)); dt.children[0].rotation.x=-0.9; const tip=mesh(new THREE.ConeGeometry(0.06,0.12,4),sk,0,-0.38,-0.3); tip.rotation.x=-2.4; dt.add(tip); hips.add(dt); }
  }
  // Arme
  if(!s.slime&&!s.eyeball){ for(const side of [-1,1]){ const arm=partsGroup(); arm.position.set(side*(sw/2+0.045),0.52,0); torso.add(arm); const am=(s.cyborg&&side>0)?M(T2.metal('#9aa5b0')):(coatM||robeM||(s.longSleeves&&shirtM)||sk); const upm=shirtM&&!s.sleeveless?shirtM:am;
      const ub=s.buff?0.13:0.095; arm.add(mesh(taper(ub,0.3,ub,ub*0.85,ub*0.85),upm)); const el=partsGroup(); el.position.y=-0.3; arm.add(el); el.add(mesh(taper(ub*0.88,0.27,ub*0.88,0.07,0.07),am)); el.add(mesh(boxG(0.07,0.1,0.06,8),s.gloves?M(s.gloves):sk,0,-0.31,0));
      if(s.floaties){ const fl=mesh(new THREE.TorusGeometry(0.075,0.04,5,8),M(s.floaties),0,-0.15,0); fl.rotation.x=Math.PI/2; arm.add(fl); }
      P[side<0?'armL':'armR']=arm; P[side<0?'elL':'elR']=el; arm.rotation.z=side*0.12; } }
  // Kopf
  const head=partsGroup(); head.position.y=s.slime?-0.1:s.eyeball?0.2:0.62; (s.slime?torso:s.eyeball?hips:torso).add(head); P.head=head;
  if(s.eyeball){ const eg=new THREE.SphereGeometry(0.34,8,6); const em=M(cvTex('eyeball'+s.eyeCol,32,16,(x,w,h,r)=>{ noiseFill(x,w,h,'#f2ece4',0.06,r,0.1); for(let i=0;i<12;i++){ let X=r()*w|0,Y=r()*h|0; for(let k=0;k<5;k++){ px(x,'#c84a4a',X,Y); X+=r()<0.5?1:-1; Y+=r()<0.5?1:0; } } const c=s.eyeCol||'#2fd1c5'; x.fillStyle=c; x.fillRect(5,4,7,8); x.fillStyle='#111'; x.fillRect(7,6,3,4); x.fillStyle='#fff'; x.fillRect(7,6,1,1); }));
    const ball=mesh(eg,em); ball.rotation.y=-Math.PI/2; head.add(ball); const lid=mesh(new THREE.SphereGeometry(0.36,8,4,0,Math.PI*2,0,Math.PI*0.32),M(s.skin||'#a54ad8'),0,0,0); lid.rotation.x=-0.5; head.add(lid);
    for(let i=0;i<4;i++){ const tt=mesh(new THREE.CylinderGeometry(0.035,0.01,0.5,4),M(s.skin||'#a54ad8'),Math.cos(i*1.6)*0.12,-0.45,Math.sin(i*1.6)*0.12); tt.rotation.z=Math.cos(i*1.6)*0.3; head.add(tt); }
    for(const side of [-1,1]){ const wg=mesh(new THREE.ConeGeometry(0.22,0.4,3),M(s.wings||'#ff9ad5',{side:THREE.DoubleSide}),side*0.38,0.05,-0.05); wg.rotation.set(0,0,side*1.7); wg.scale.z=0.12; head.add(wg); P[side<0?'wingL':'wingR']=wg; } }
  else if(s.fish){ const fm=M(T2.fabric(s.skin||'#4a9ad8','dots',rgb(hx(s.skin||'#4a9ad8'),1.3))); const fh=mesh(taper(0.28,0.34,0.4,0.24,0.3),fm,0,0.36,0.04); head.add(fh); for(const side of [-1,1]){ const e=mesh(new THREE.IcosahedronGeometry(0.06,0),M('#fff8e0'),side*0.15,0.22,0.1); head.add(e); head.add(mesh(new THREE.IcosahedronGeometry(0.028,0),M('#111'),side*0.2,0.22,0.12)); }
    head.add(mesh(boxG(0.18,0.04,0.04,8),M('#6a1a2a'),0,0.08,0.25)); const fin=mesh(new THREE.ConeGeometry(0.1,0.24,3),M(s.suit||'#ff6a3a'),0,0.42,-0.05); fin.scale.z=0.2; head.add(fin); }
  else if(!s.slime){ const hg=new THREE.BoxGeometry(1,1,1,1,2,1); const p=hg.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); const f=y<-0.1?0.8:y>0.4?0.96:1; p.setX(i,p.getX(i)*0.3*f); p.setZ(i,p.getZ(i)*0.3*(y<-0.1?0.86:1)); p.setY(i,y*0.36); } hg.computeVertexNormals();
    const top=(s.hairStyle==='bald'||s.hairStyle==='none')?sk:hairM; const hmats=[M(sideTex(s,false)),M(sideTex(s,false)),top,sk,M(faceTex(s)),M(sideTex(s,true))];
    const hm=new THREE.Mesh(hg,hmats); hm.position.y=0.2; head.add(hm); P.headMesh=hm;
    const nose=mesh(new THREE.ConeGeometry(0.035,0.09,4),sk,0,0.18,0.17); nose.rotation.x=Math.PI/2; nose.rotation.y=Math.PI/4; head.add(nose);
    head.add(mesh(new THREE.CylinderGeometry(0.06,0.07,0.08,6),sk,0,0.0,0));
    // Ohren
    if(s.ears==='pointy'){ for(const side of [-1,1]){ const e=mesh(new THREE.ConeGeometry(0.04,0.16,4),sk,side*0.17,0.25,0); e.rotation.z=-side*1.1; head.add(e); } }
    else for(const side of [-1,1]) head.add(mesh(boxG(0.03,0.08,0.06,8),sk,side*0.155,0.2,0));
    const hs=s.hairStyle||'short';
    if(hs==='short'||hs==='spiky'||hs==='long'||hs==='bun'||hs==='slick'){ head.add(mesh(boxG(0.32,0.1,0.32,3),hairM,0,0.36,-0.005)); }
    if(hs==='short'||hs==='bun') head.add(mesh(boxG(0.31,0.16,0.06,3),hairM,0,0.27,-0.14));
    if(hs==='long'){ const lb=mesh(taper(0.33,0.46,0.08,0.36,0.08),hairM,0,0.4,-0.15); head.add(lb); for(const side of [-1,1]) head.add(mesh(taper(0.05,0.34,0.22,0.06,0.18),hairM,side*0.165,0.38,-0.02)); }
    if(hs==='bun') head.add(mesh(new THREE.IcosahedronGeometry(0.09,0),hairM,0,0.44,-0.1));
    if(hs==='afro'){ const af=mesh(new THREE.IcosahedronGeometry(0.25,1),hairM,0,0.34,-0.04); af.scale.set(1,0.85,1); head.add(af); }
    if(hs==='mohawk'){ for(let i=0;i<5;i++) head.add(mesh(boxG(0.04,0.14-Math.abs(i-2)*0.02,0.06,8),hairM,0,0.43,0.1-i*0.06)); }
    if(hs==='spiky'){ const fire=s.fire!==false&&s.hairPal!==false?['#ff2a10','#ff5a14','#ff8a1f','#ffc23a']:[s.hair,rgb(hx(s.hair),1.2),rgb(hx(s.hair),0.85)]; for(let i=0;i<14;i++){ const a=(i/14)*Math.PI*2; const rr2=0.11+(i%3)*0.03; const c=mesh(new THREE.ConeGeometry(0.06,0.26+(i%4)*0.05,4),M(fire[i%fire.length],{emissive:s.fire?rgb(hx(fire[i%fire.length]),0.25):'#000'}),Math.cos(a)*rr2*0.9,0.42,Math.sin(a)*rr2-0.05); c.rotation.set(Math.sin(a)*0.9-0.35,0,-Math.cos(a)*0.9); head.add(c); } }
    if(s.horns){ for(const side of [-1,1]){ const h=mesh(new THREE.ConeGeometry(0.035,0.16,5),M(s.horns===true?'#e8dcc8':s.horns),side*0.1,0.43,0.04); h.rotation.z=-side*0.35; h.rotation.x=-0.2; head.add(h); } }
    if(s.cap){ const cp=mesh(new THREE.SphereGeometry(0.17,7,4,0,Math.PI*2,0,Math.PI*0.5),M(s.cap),0,0.3,0); cp.scale.set(1.0,1.05,1.02); head.add(cp); }
    if(s.hat==='fedora'){ head.add(mesh(new THREE.CylinderGeometry(0.25,0.25,0.025,8),M(s.hatCol||'#6b4a2a'),0,0.38,0)); head.add(mesh(new THREE.CylinderGeometry(0.13,0.16,0.14,8),M(s.hatCol||'#6b4a2a'),0,0.45,0)); }
    if(s.hat==='wizard'){ head.add(mesh(new THREE.CylinderGeometry(0.27,0.27,0.025,8),robeM||M('#5a2a9a'),0,0.39,0)); const ch=mesh(new THREE.ConeGeometry(0.16,0.55,6),robeM||M('#5a2a9a'),0,0.66,-0.03); ch.rotation.x=-0.25; head.add(ch); }
    if(s.hat==='paper'){ const ph=mesh(boxG(0.3,0.1,0.2,4),M('#ffffff'),0,0.42,0); head.add(ph); }
    if(s.hat==='cap'){ head.add(mesh(boxG(0.32,0.09,0.32,3),M(s.hatCol||'#2f6fc0'),0,0.38,0)); head.add(mesh(boxG(0.26,0.02,0.14,6),M(s.hatCol||'#2f6fc0'),0,0.34,0.2)); }
    if(s.hat==='visor'){ head.add(mesh(boxG(0.33,0.05,0.33,3),M(s.hatCol||'#ffd23f'),0,0.33,0)); head.add(mesh(boxG(0.28,0.02,0.16,6),M(s.hatCol||'#ffd23f'),0,0.32,0.22)); }
    if(s.antenna){ head.add(mesh(new THREE.CylinderGeometry(0.01,0.01,0.25,4),M('#888'),0.08,0.5,0)); head.add(mesh(new THREE.IcosahedronGeometry(0.035,0),M('#ff3030',{emissive:'#ff0000'}),0.08,0.63,0)); }
    if(s.stalks){ for(const side of [-1,1]){ head.add(mesh(new THREE.CylinderGeometry(0.015,0.02,0.22,4),sk,side*0.08,0.5,0)); head.add(mesh(new THREE.IcosahedronGeometry(0.05,0),M('#f4f1ea'),side*0.08,0.62,0.0)); head.add(mesh(new THREE.IcosahedronGeometry(0.022,0),M(s.glow||'#111'),side*0.08,0.62,0.045)); } }
    if(s.bino){ const b=new THREE.Group(); for(const side of [-1,1]){ const cy=mesh(new THREE.CylinderGeometry(0.035,0.045,0.14,6),M('#22222a'),side*0.06,0,0); cy.rotation.x=Math.PI/2; b.add(cy); } b.position.set(0,0.22,0.22); head.add(b); g.userData.bino=b; }
    if(s.beard&&s.robe){ const bd=mesh(new THREE.ConeGeometry(0.13,0.36,4),M(s.beard),0,-0.02,0.12); bd.rotation.x=Math.PI; bd.rotation.y=Math.PI/4; head.add(bd); }
  }
  // Requisiten in der Hand
  const hand=P.elR||P.head; const prop=(m)=>{ if(P.elR){ m.position.y-=0.32; P.elR.add(m); } };
  if(s.mop){ const mp=new THREE.Group(); mp.add(mesh(new THREE.CylinderGeometry(0.015,0.015,1.3,4),M('#c99359'),0,-0.1,0.08)); mp.add(mesh(boxG(0.2,0.08,0.12,6),M(T2.noise('#c8c0e0',0.3,8,8)),0,-0.75,0.08)); prop(mp); }
  if(s.wand){ const wd=new THREE.Group(); wd.add(mesh(new THREE.CylinderGeometry(0.015,0.02,0.6,4),M('#6b4a2a'),0,0.1,0.06)); wd.add(mesh(boxG(0.18,0.22,0.03,6),M(T2.stripes('#ffffff','#ff6a3a',8,2)),0,0.45,0.06)); prop(wd); }
  if(s.tool){ const tl=mesh(boxG(0.04,0.2,0.04,8),M('#9aa5b0'),0,-0.05,0.05); prop(tl); }
  if(s.phone){ const ph=mesh(boxG(0.06,0.11,0.015,8),M('#1a1a22',{emissive:'#223355'}),0,-0.02,0.05); prop(ph); }
  if(s.camera){ const cm=mesh(boxG(0.14,0.09,0.08,8),M('#222'),0,0,0.08); prop(cm); }
  if(s.cane){ const cn=mesh(new THREE.CylinderGeometry(0.015,0.015,0.8,4),M('#6b4a2a'),0,-0.3,0.04); prop(cn); }
  if(s.ghost) g.traverse(o=>{ if(o.isMesh){ const mm=Array.isArray(o.material)?o.material:[o.material]; o.material=mm.map(m=>{ const c=m.clone(); c.transparent=true; c.opacity=0.55; return c; }); if(o.material.length===1) o.material=o.material[0]; } });
  if(P.head&&!s.eyeball&&!s.slime&&!s.fish) P.head.scale.multiplyScalar(s.kid?1.12:1.2);
  g.scale.setScalar(sc*(s.scale||1)); return g; }

// Posen (ph = Phase in Radiant)
function poseOld(g,name,ph=0){ const P=g.userData.parts, s=g.userData.spec||{}; if(!P) return;
  const set=(o,x=0,y=0,z=0)=>{ if(o) o.rotation.set(x,y,z); };
  g.rotation.set(0,g.rotation.y,0); if(P.hips) P.hips.position.set(0,0.86,0); set(P.hips); set(P.torso); set(P.head); set(P.legL); set(P.legR); set(P.kneeL); set(P.kneeR); set(P.armL,0,0,-0.12); set(P.armR,0,0,0.12); set(P.elL); set(P.elR);
  const sw=Math.sin(ph);
  if(name==='walk'){ set(P.legL,sw*0.55); set(P.legR,-sw*0.55); set(P.kneeL,Math.max(0,-Math.cos(ph))*0.6); set(P.kneeR,Math.max(0,Math.cos(ph))*0.6); set(P.armL,-sw*0.5,0,-0.1); set(P.armR,sw*0.5,0,0.1); set(P.elL,-0.25); set(P.elR,-0.25); if(P.hips) P.hips.position.y=0.86+Math.abs(Math.cos(ph))*0.03; set(P.torso,0,sw*0.08,0); }
  else if(name==='stand'){ set(P.armL,0,0,-0.14-sw*0.02); set(P.armR,0,0,0.14+sw*0.02); set(P.head,0,sw*0.1,0); if(s.fem) { set(P.hips,0,0,0.05); set(P.legL,0,0,0.06); } }
  else if(name==='pose'){ set(P.armL,0,0,-0.9); set(P.elL,0,0,2.1); set(P.armR,0,0,0.25); set(P.hips,0,0,0.08); set(P.legR,0,0,-0.12); set(P.head,0.05,0.3,0.1); }
  else if(name==='cross'){ set(P.armL,-0.9,0.3,-0.2); set(P.elL,-1.5,0,0.5); set(P.armR,-0.9,-0.3,0.2); set(P.elR,-1.5,0,-0.5); set(P.head,0,0.25,0.06); }
  else if(name==='swim'){ set(P.armL,-2.6+sw*0.8,0,-0.4); set(P.armR,-2.6-sw*0.8,0,0.4); set(P.legL,0.3+sw*0.3); set(P.legR,0.3-sw*0.3); set(P.torso,0.25); }
  else if(name==='lie'){ g.rotation.x=-Math.PI/2; set(P.armL,0,0,-0.25); set(P.armR,0,0,0.25); set(P.head,-0.25); set(P.legL,0,0,0.04); set(P.legR,0,0,-0.04); if(ph>3){ set(P.armL,-2.9,0,-0.3); set(P.elL,-1.3); set(P.armR,-2.9,0,0.3); set(P.elR,-1.3); } }
  else if(name==='sit'){ set(P.legL,-1.45); set(P.legR,-1.45); set(P.kneeL,1.45); set(P.kneeR,1.45); if(P.hips) P.hips.position.y=0.48; set(P.armL,-0.5,0,-0.15); set(P.armR,-0.5,0,0.15); set(P.elL,-0.6); set(P.elR,-0.6); }
  else if(name==='peek'){ if(P.hips) P.hips.position.y=0.78+sw*0.04; set(P.legL,-0.35); set(P.legR,-0.35); set(P.kneeL,0.6); set(P.kneeR,0.6); set(P.torso,0.35); set(P.armL,-1.5,0.4,-0.1); set(P.elL,-1.0,0,0.4); set(P.armR,-1.5,-0.4,0.1); set(P.elR,-1.0,0,-0.4); set(P.head,-0.2+sw*0.06,sw*0.25,0); }
  else if(name==='jump'){ set(P.armL,-3.0,0,-0.2); set(P.armR,-3.0,0,0.2); set(P.legL,0.2); set(P.legR,0.2); set(P.kneeL,0.3); set(P.kneeR,0.3); }
  else if(name==='bomb'){ set(P.legL,-1.6); set(P.legR,-1.6); set(P.kneeL,2.2); set(P.kneeR,2.2); set(P.armL,-1.3,0,0.3); set(P.armR,-1.3,0,-0.3); set(P.elL,-1.2); set(P.elR,-1.2); set(P.torso,0.4); }
  else if(name==='work'){ set(P.armL,-0.8+sw*0.3,0,-0.1); set(P.armR,-0.9-sw*0.3,0,0.1); set(P.elL,-0.5); set(P.elR,-0.4); set(P.torso,0.25); }
  else if(name==='wave'){ set(P.armR,0,0,2.6+sw*0.3); set(P.elR,0,0,0.3); set(P.armL,0,0,-0.15); }
  else if(name==='scream'){ set(P.armL,0,0,-2.4); set(P.armR,0,0,2.4); set(P.head,-0.2); }
  if(P.tents){ P.tents.forEach((segs,i)=>segs.forEach((sg,k)=>{ sg.rotation.x=Math.sin(ph+i+k)*0.25; sg.rotation.z=Math.cos(ph*0.8+i)*0.2*(k+1)*0.5; })); }
  if(P.tail){ P.tail.rotation.x=Math.sin(ph)*0.2; }
  if(P.wingL){ P.wingL.rotation.y=Math.sin(ph*3)*0.5; P.wingR.rotation.y=-Math.sin(ph*3)*0.5; }
  if(P.blob){ P.blob.scale.set(1+Math.sin(ph)*0.05,0.9-Math.sin(ph)*0.05,0.85); }
  if(s.eyeball&&P.hips){ P.hips.position.y=0.9+Math.sin(ph)*0.08; }
}

// 1.2: skulptierte Figuren
export { makeChar, pose } from './sculpt.js';
