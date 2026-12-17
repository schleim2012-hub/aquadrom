// Aquadrom 2.0 – prozedurale Texturen (warm, detailliert, gemalt-wirkend), alle gecacht
import * as THREE from '../lib/three.module.js';
const cache=new Map();
let seed=1; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export function hex2rgb(h){ h=h.replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; }
export function shade(h,f){ const [r,g,b]=hex2rgb(h); const m=v=>clamp(Math.round(f>=0?v+(255-v)*f:v*(1+f)),0,255); return 'rgb('+m(r)+','+m(g)+','+m(b)+')'; }
export function mix(a,b,t){ const A=hex2rgb(a),B=hex2rgb(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
function mk(key,w,h,draw,o={}){ const k=key+'|'+w+'|'+h; if(cache.has(k)) return cache.get(k); const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); seed=hashStr(key)||1; draw(x,w,h); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; if(!o.data) t.colorSpace=THREE.SRGBColorSpace; t.userData.canvas=c; cache.set(k,t); return t; }
function hashStr(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return Math.abs(h)%2147483646+1; }
// feines Rauschen über eine Fläche
function grain(x,w,h,amt,n=9000,size=1.6){ for(let i=0;i<n;i++){ const v=rnd(); x.fillStyle=v<0.5?'rgba(0,0,0,'+(amt*rnd())+')':'rgba(255,255,255,'+(amt*rnd())+')'; x.fillRect(rnd()*w,rnd()*h,size,size); } }
function blotch(x,w,h,col,n,rmin,rmax,a){ for(let i=0;i<n;i++){ const r=rmin+rnd()*(rmax-rmin), px=rnd()*w, py=rnd()*h; for(const [ox,oy] of [[0,0],[w,0],[-w,0],[0,h],[0,-h]]){ const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r); g.addColorStop(0,col.replace('A',String(a*rnd()))); g.addColorStop(1,col.replace('A','0')); x.fillStyle=g; x.fillRect(px+ox-r,py+oy-r,r*2,r*2); } } }
// Normalmap aus Höhen-Canvas
function normalFrom(key,hc,strength=2){ const k='N'+key; if(cache.has(k)) return cache.get(k); const w=hc.width,h=hc.height; const src=hc.getContext('2d').getImageData(0,0,w,h).data; const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); const out=x.createImageData(w,h); const H=(i,j)=>src[(((j+h)%h)*w+((i+w)%w))*4]/255;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const dx=(H(i+1,j)-H(i-1,j))*strength, dy=(H(i,j+1)-H(i,j-1))*strength; const l=Math.hypot(dx,dy,1); const p=(j*w+i)*4; out.data[p]=(-dx/l*0.5+0.5)*255; out.data[p+1]=(dy/l*0.5+0.5)*255; out.data[p+2]=(1/l*0.5+0.5)*255; out.data[p+3]=255; }
  x.putImageData(out,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.NoColorSpace; t.anisotropy=8; cache.set(k,t); return t; }
// ---------- Fliesen ----------
// o: n (Fliesen pro Kante), cols[], grout, gw (Fugenbreite px), pattern: 'grid'|'checker'|'random'|'mosaic', accent, chip
export function tiles(key,o){ const S=o.px||512; const n=o.n||4, gw=o.gw||(S/n*0.06); let hc;
  const t=mk('tl'+key,S,S,(x,w,h)=>{ x.fillStyle=o.grout; x.fillRect(0,0,w,h); const s=w/n; hc=document.createElement('canvas'); hc.width=w; hc.height=h; const hx=hc.getContext('2d'); hx.fillStyle='#000'; hx.fillRect(0,0,w,h);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++){ let col; const r=rnd(); if(o.pattern==='checker') col=o.cols[(i+j)%2]; else if(o.pattern==='mosaic') col=o.cols[(rnd()*o.cols.length)|0]; else col=o.cols[(r*o.cols.length)|0]; if(o.accent&&rnd()<(o.accentP||0.05)) col=o.accent;
      const X=i*s+gw/2, Y=j*s+gw/2, Wt=s-gw, Ht=s-gw; const v=(rnd()-0.5)*(o.vary??0.07); x.fillStyle=shade(col.startsWith('#')?col:'#888888',v); x.fillRect(X,Y,Wt,Ht);
      const g=x.createLinearGradient(X,Y,X+Wt,Y+Ht); g.addColorStop(0,'rgba(255,255,255,'+(o.gloss??0.16)+')'); g.addColorStop(0.5,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(0,0,0,'+((o.gloss??0.16)*0.6)+')'); x.fillStyle=g; x.fillRect(X,Y,Wt,Ht);
      x.strokeStyle='rgba(255,255,255,0.35)'; x.lineWidth=Math.max(1,s*0.02); x.beginPath(); x.moveTo(X+1,Y+Ht-1); x.lineTo(X+1,Y+1); x.lineTo(X+Wt-1,Y+1); x.stroke(); x.strokeStyle='rgba(0,0,0,0.18)'; x.beginPath(); x.moveTo(X+Wt-1,Y+1); x.lineTo(X+Wt-1,Y+Ht-1); x.lineTo(X+1,Y+Ht-1); x.stroke();
      if(o.chip&&rnd()<o.chip){ x.fillStyle='rgba(120,110,100,0.35)'; x.beginPath(); const cx=X+(rnd()<0.5?2:Wt-2), cy=Y+(rnd()<0.5?2:Ht-2); x.arc(cx,cy,s*0.08,0,7); x.fill(); }
      const hg=hx.createLinearGradient(X,Y,X,Y+Ht); hx.fillStyle='#fff'; hx.fillRect(X,Y,Wt,Ht); hx.fillStyle='rgba(0,0,0,0.25)'; hx.fillRect(X,Y,2,Ht); hx.fillRect(X,Y,Wt,2); }
    if(o.dirt) blotch(x,w,h,'rgba(80,70,50,A)',10,w*0.05,w*0.15,o.dirt); grain(x,w,h,0.05,w*w/40); });
  if(o.normal!==false&&hc&&!t.userData.normal) t.userData.normal=normalFrom('tl'+key,hc,o.ns||3); return t; }
// ---------- Putz / Wand ----------
export function plaster(key,base,o={}){ return mk('pl'+key,512,512,(x,w,h)=>{ x.fillStyle=base; x.fillRect(0,0,w,h); blotch(x,w,h,'rgba(255,255,255,A)',40,20,90,0.18); blotch(x,w,h,'rgba(90,70,50,A)',30,20,80,o.dirt??0.08); grain(x,w,h,0.07,30000,1.4); }); }
// ---------- Holz ----------
export function planks(key,base,o={}){ const n=o.n||6; return mk('wd'+key,512,512,(x,w,h)=>{ const s=h/n; for(let j=0;j<n;j++){ x.fillStyle=shade(base,(rnd()-0.5)*0.16); x.fillRect(0,j*s,w,s); for(let k=0;k<26;k++){ x.strokeStyle='rgba(60,30,10,'+(0.05+rnd()*0.12)+')'; x.lineWidth=0.6+rnd()*1.4; x.beginPath(); const yy=j*s+rnd()*s; x.moveTo(0,yy); for(let xx=0;xx<=w;xx+=32) x.lineTo(xx,yy+Math.sin(xx*0.02+k)*2.5); x.stroke(); }
      x.fillStyle='rgba(40,20,5,0.55)'; x.fillRect(0,j*s,w,2); x.fillStyle='rgba(255,230,190,0.18)'; x.fillRect(0,j*s+2,w,1.5); const cut=rnd()*w; x.fillStyle='rgba(40,20,5,0.45)'; x.fillRect(cut,j*s,2,s); if(o.nails){ x.fillStyle='rgba(30,30,30,0.6)'; for(const xx of [cut-8,cut+10]){ x.fillRect(xx,j*s+s*0.25,2.5,2.5); x.fillRect(xx,j*s+s*0.7,2.5,2.5); } } }
    grain(x,w,h,0.05,12000); }); }
// ---------- Gras ----------
export function grass(key,a='#5f9c3a',b='#7fbf4a'){ return mk('gr'+key,512,512,(x,w,h)=>{ x.fillStyle=a; x.fillRect(0,0,w,h); blotch(x,w,h,'rgba(140,200,80,A)',30,30,110,0.35); blotch(x,w,h,'rgba(40,80,20,A)',30,30,100,0.3); blotch(x,w,h,'rgba(190,170,90,A)',10,20,70,0.3); blotch(x,w,h,'rgba(30,60,15,A)',40,8,30,0.35);
    for(let i=0;i<14000;i++){ const px=rnd()*w, py=rnd()*h, L=3+rnd()*7; x.strokeStyle=rnd()<0.5?shade(b,(rnd()-0.3)*0.3):shade(a,(rnd()-0.5)*0.35); x.lineWidth=1+rnd()*0.8; x.beginPath(); x.moveTo(px,py); x.lineTo(px+(rnd()-0.5)*3,py-L); x.stroke(); }
    for(let i=0;i<60;i++){ x.fillStyle=['#fff6d0','#ffd84a','#ffffff','#f7a8d0'][(rnd()*4)|0]; const px=rnd()*w,py=rnd()*h; for(let k=0;k<5;k++){ x.beginPath(); x.arc(px+Math.cos(k*1.26)*2,py+Math.sin(k*1.26)*2,1.4,0,7); x.fill(); } } }); }
// ---------- Sand ----------
export function sand(key,base='#e8cf98',o={}){ return mk('sd'+key,512,512,(x,w,h)=>{ x.fillStyle=base; x.fillRect(0,0,w,h); blotch(x,w,h,'rgba(255,250,230,A)',34,30,120,0.42); blotch(x,w,h,'rgba(150,110,60,A)',30,30,110,0.28); blotch(x,w,h,'rgba(200,150,80,A)',12,15,50,0.2);
    for(let k=0;k<40;k++){ x.strokeStyle='rgba(150,110,60,'+(0.06+rnd()*0.08)+')'; x.lineWidth=1.2; x.beginPath(); const y0=rnd()*h; for(let xx=-10;xx<=w+10;xx+=8) x.lineTo(xx,y0+Math.sin(xx*0.035+k)*6); x.stroke(); }
    grain(x,w,h,0.12,40000,1.4); for(let i=0;i<260;i++){ const px=rnd()*w, py=rnd()*h, r=1+rnd()*2.4; x.fillStyle=o.glow?'rgba(40,20,70,0.35)':(rnd()<0.5?'rgba(120,100,80,0.45)':'rgba(255,250,240,0.6)'); x.beginPath(); x.ellipse(px,py,r,r*0.7,rnd()*3,0,7); x.fill(); } for(let k=0;k<6;k++){ let px=rnd()*w, py=rnd()*h; const a=rnd()*6.3; for(let s=0;s<6;s++){ x.fillStyle='rgba(140,100,50,0.13)'; x.beginPath(); x.ellipse(px+(s%2?4:-4),py,3.5,6,a,0,7); x.fill(); px+=Math.cos(a)*14; py+=Math.sin(a)*14; } } if(o.glow){ for(let i=0;i<120;i++){ x.fillStyle='rgba(120,255,240,'+(0.3+rnd()*0.5)+')'; x.fillRect(rnd()*w,rnd()*h,2,2); } } }); }
// ---------- Steinplatten (Beckenrand, Wege) ----------
export function pavers(key,base='#e9e2d2',o={}){ let hc; const t=mk('pv'+key,512,512,(x,w,h)=>{ const n=o.n||4, s=w/n; x.fillStyle=shade(base,-0.35); x.fillRect(0,0,w,h); hc=document.createElement('canvas'); hc.width=w; hc.height=h; const hx=hc.getContext('2d'); hx.fillStyle='#000'; hx.fillRect(0,0,w,h);
    for(let j=0;j<n;j++){ const off=(j%2)*s/2; for(let i=-1;i<n;i++){ const X=i*s+off+2, Y=j*s+2; x.fillStyle=shade(base,(rnd()-0.5)*0.12); x.fillRect(X,Y,s-4,s-4); x.fillStyle='rgba(255,255,255,0.18)'; x.fillRect(X,Y,s-4,3); hx.fillStyle='#fff'; hx.fillRect(X,Y,s-4,s-4); } }
    blotch(x,w,h,'rgba(80,70,50,A)',18,10,50,0.12); grain(x,w,h,0.08,30000,1.5); }); if(hc&&!t.userData.normal) t.userData.normal=normalFrom('pv'+key,hc,2.5); return t; }
// ---------- Wasser-Normalmap (kachelbar) ----------
export function waterNormal(){ const k='waterN'; if(cache.has(k)) return cache.get(k); const w=256, c=document.createElement('canvas'); c.width=c.height=w; const x=c.getContext('2d'); const im=x.createImageData(w,w);
  for(let j=0;j<w;j++) for(let i=0;i<w;i++){ const a=i/w*Math.PI*2, b=j/w*Math.PI*2; const dx=Math.cos(a*3+b*2)*0.45+Math.cos(a*7-b*4)*0.25+Math.cos(a*13+b*9)*0.12, dy=Math.cos(b*3-a*2)*0.45+Math.cos(b*8+a*3)*0.25+Math.cos(b*11-a*12)*0.12; const p=(j*w+i)*4; im.data[p]=128+dx*70; im.data[p+1]=128+dy*70; im.data[p+2]=235; im.data[p+3]=255; }
  x.putImageData(im,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.NoColorSpace; cache.set(k,t); return t; }
// Kaustik-Muster (für Beckenboden, additiv animiert)
export function caustics(){ return mk('caus',256,256,(x,w,h)=>{ x.fillStyle='#000'; x.fillRect(0,0,w,h); x.strokeStyle='rgba(255,255,255,0.55)'; for(let k=0;k<70;k++){ x.lineWidth=1+rnd()*2.5; x.beginPath(); const cx=rnd()*w, cy=rnd()*h, r=10+rnd()*26; for(let a=0;a<=6.3;a+=0.5){ const rr=r*(0.75+rnd()*0.5); const px=cx+Math.cos(a)*rr, py=cy+Math.sin(a)*rr; a?x.lineTo(px,py):x.moveTo(px,py); } x.closePath(); x.stroke(); } x.filter='blur(1.2px)'; x.drawImage(x.canvas,0,0); x.filter='none'; }); }
// Schild / Plakat mit Text
export function signTex(key,text,o={}){ const W=o.w||512, H=o.h||160; return mk('sg'+key,W,H,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,shade(o.bg||'#d8302f',0.12)); g.addColorStop(1,shade(o.bg||'#d8302f',-0.12)); x.fillStyle=g; x.fillRect(0,0,w,h); if(o.border!==false){ x.strokeStyle=o.bc||'rgba(255,255,255,0.85)'; x.lineWidth=h*0.06; x.strokeRect(h*0.06,h*0.06,w-h*0.12,h-h*0.12); }
    let fs=h*(o.fs||0.55); x.font=(o.weight||'900')+' '+fs+'px '+(o.font||'Lilita, Nunito, sans-serif'); while(x.measureText(text).width>w*0.86&&fs>8){ fs-=2; x.font=(o.weight||'900')+' '+fs+'px '+(o.font||'Lilita, Nunito, sans-serif'); } x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='rgba(0,0,0,0.25)'; x.fillText(text,w/2+2,h/2+4); x.fillStyle=o.fg||'#fff'; x.fillText(text,w/2,h/2+2); },{}); }
// Markise (Streifen)
export function stripes(key,a,b,n=8,o={}){ return mk('st'+key,256,128,(x,w,h)=>{ for(let i=0;i<n;i++){ x.fillStyle=i%2?b:a; x.fillRect(i*w/n,0,w/n+1,h); } const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'rgba(255,255,255,0.15)'); g.addColorStop(1,'rgba(0,0,0,0.2)'); x.fillStyle=g; x.fillRect(0,0,w,h); grain(x,w,h,0.06,3000); }); }
// Laub (für Bäume/Hecken)
export function leaves(key,a='#3f7a2a',b='#6fb040'){ return mk('lv'+key,256,256,(x,w,h)=>{ x.fillStyle=a; x.fillRect(0,0,w,h); for(let i=0;i<1600;i++){ const px=rnd()*w, py=rnd()*h; x.fillStyle=rnd()<0.5?shade(b,(rnd()-0.4)*0.4):shade(a,(rnd()-0.5)*0.4); x.beginPath(); x.ellipse(px,py,3+rnd()*4,2+rnd()*3,rnd()*3,0,7); x.fill(); } }); }
// Hintergrund-Verlauf (CSS-Alternative als Textur)
export function gradientTex(key,stops){ return mk('bg'+key,4,256,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); stops.forEach(([p,c])=>g.addColorStop(p,c)); x.fillStyle=g; x.fillRect(0,0,w,h); }); }
export function canvasTex2(key,w,h,draw,o){ return mk('cv'+key,w,h,draw,o); }
export function texRepeat(t,rx,ry){ const q=t.clone(); q.needsUpdate=true; q.repeat.set(rx,ry); if(t.userData.normal){ const n=t.userData.normal.clone(); n.needsUpdate=true; n.repeat.set(rx,ry); q.userData.normal=n; } return q; }
