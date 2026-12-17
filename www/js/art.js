// Aquadrom – prozedurale Iso-Grafik (kein Pixelmatsch, alles vektor-scharf)
import { waterFrames, T2 } from './retro.js';
export const TW=64, TH=32;
export const iso=(x,y)=>({x:(x-y)*TW/2, y:(x+y)*TH/2});
export function hash(a,b=0){ let h=(a*374761393+b*668265263)^0x5bd1e995; h=(h^(h>>>13))*1274126177; return ((h^(h>>>16))>>>0)/4294967295; }
export function shade(hex,amt){ let r,g,b; const m=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(hex); if(m){ r=+m[1]; g=+m[2]; b=+m[3]; } else { let c=hex.replace('#',''); if(c.length===3) c=c.split('').map(x=>x+x).join(''); r=parseInt(c.substr(0,2),16); g=parseInt(c.substr(2,2),16); b=parseInt(c.substr(4,2),16); }
  if(amt>=0){ r+=(255-r)*amt; g+=(255-g)*amt; b+=(255-b)*amt; } else { r*=1+amt; g*=1+amt; b*=1+amt; }
  return `rgb(${r|0},${g|0},${b|0})`; }
export function mix(h1,h2,t){ const p=h=>{ const m=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(h); if(m) return [+m[1],+m[2],+m[3]]; h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16));}; const a=p(h1),b=p(h2); return `rgb(${a.map((v,i)=>v+(b[i]-v)*t|0).join(',')})`; }
export function poly(c,pts,fill,stroke,lw=1){ c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); if(fill){ c.fillStyle=fill; c.fill(); } if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw; c.stroke(); } }
const P=(p,dy=0,dx=0)=>({x:p.x+dx,y:p.y+dy});
// Quader auf Kachelgitter: (x,y) Ecke, w/d Ausdehnung, z0 Bodenhöhe, h Höhe (px)
export function box(c,x,y,w,d,z0,h,col,o={}){ const a=iso(x,y),b=iso(x+w,y),cc=iso(x+w,y+d),dd=iso(x,y+d);
  const up=z0+h; const T=[P(a,-up),P(b,-up),P(cc,-up),P(dd,-up)];
  const S=[P(dd,-z0),P(cc,-z0),P(cc,-up),P(dd,-up)], E=[P(cc,-z0),P(b,-z0),P(b,-up),P(cc,-up)];
  const ol=o.ol===undefined?'rgba(20,25,35,0.55)':o.ol;
  let g=c.createLinearGradient(dd.x,dd.y-up,dd.x,dd.y-z0); g.addColorStop(0,shade(col,o.sL??-0.08)); g.addColorStop(1,shade(col,(o.sL??-0.08)-0.12)); poly(c,S,g,ol,0.8);
  g=c.createLinearGradient(cc.x,cc.y-up,cc.x,cc.y-z0); g.addColorStop(0,shade(col,o.sR??-0.28)); g.addColorStop(1,shade(col,(o.sR??-0.28)-0.12)); poly(c,E,g,ol,0.8);
  g=c.createLinearGradient(a.x,a.y-up,cc.x,cc.y-up); g.addColorStop(0,shade(o.top||col,0.12)); g.addColorStop(1,shade(o.top||col,-0.02)); poly(c,T,g,ol,0.8);
  return {T,S,E}; }
// Satteldach entlang x
export function roof(c,x,y,w,d,z,h,col,ridgeAlongX=true){ const a=iso(x,y),b=iso(x+w,y),cc=iso(x+w,y+d),dd=iso(x,y+d), ol='rgba(20,20,30,0.6)';
  if(ridgeAlongX){ const m1=iso(x,y+d/2),m2=iso(x+w,y+d/2); const R1=P(m1,-z-h),R2=P(m2,-z-h);
    poly(c,[P(a,-z),P(b,-z),R2,R1],shade(col,-0.25),ol); poly(c,[P(dd,-z),P(cc,-z),R2,R1],shade(col,0.05),ol); poly(c,[P(cc,-z),P(b,-z),R2],shade(col,-0.35),ol);
    // Ziegelreihen
    c.strokeStyle='rgba(0,0,0,0.18)'; c.lineWidth=0.8; for(let i=1;i<4;i++){ const t=i/4; const p1={x:dd.x+(m1.x-dd.x)*t,y:dd.y-z+(m1.y-z-h-dd.y+z)*t}, p2={x:cc.x+(m2.x-cc.x)*t,y:cc.y-z+(m2.y-z-h-cc.y+z)*t}; c.beginPath(); c.moveTo(p1.x,p1.y); c.lineTo(p2.x,p2.y); c.stroke(); }
  } else { const m1=iso(x+w/2,y),m2=iso(x+w/2,y+d); const R1=P(m1,-z-h),R2=P(m2,-z-h);
    poly(c,[P(a,-z),P(dd,-z),R2,R1],shade(col,-0.1),ol); poly(c,[P(b,-z),P(cc,-z),R2,R1],shade(col,-0.3),ol); poly(c,[P(dd,-z),P(cc,-z),R2],shade(col,0.05),ol); }
}
export function ellipse(c,x,y,rx,ry,fill){ c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=fill; c.fill(); }
export function shadowRect(c,x,y,w,d,blur=0.35){ const a=iso(x-0.05,y+0.1),b=iso(x+w+0.15,y+0.1),cc=iso(x+w+0.15,y+d+0.25),dd=iso(x-0.05,y+d+0.25); poly(c,[a,b,cc,dd],`rgba(0,10,30,${blur})`); }
export function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
// Ebene einer Kachelfläche (für liegende Figuren / Handtücher): lokale Koordinaten u (x-Achse), v (y-Achse) in Kacheln
const patC=new WeakMap();
export function pat(c,cv,m){ let mp=patC.get(c); if(!mp){ mp=new Map(); patC.set(c,mp); } let p=mp.get(cv); if(!p){ p=c.createPattern(cv,'repeat'); mp.set(cv,p); } p.setTransform(m); return p; }
const MISO=new DOMMatrix([1,0.5,-1,0.5,0,0]);
export function isoPat(c,cv,ox=0,oy=0,sc=1){ return pat(c,cv,new DOMMatrix([sc,0.5*sc,-sc,0.5*sc,ox,oy])); }
export function wallPat(c,cv,side,ox=0,oy=0,sc=1){ return pat(c,cv,new DOMMatrix(side==='n'?[sc,0.5*sc,0,sc,ox,oy]:[-sc,0.5*sc,0,sc,ox,oy])); }
export function texPoly(c,pts,fill,stroke,lw=1){ c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); c.fillStyle=fill; c.fill(); if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw; c.stroke(); } }
export function planeTx(c,x,y,z=0){ const o=iso(x,y); c.transform(TW/2,TH/2,-TW/2,TH/2,o.x,o.y-z); }

// ---------- Wasser ----------
// 1.3: kachelbare, animierte Kaustik-Lichtnetze
const CAU=[]; function causticFrames(){ if(CAU.length) return CAU; const N=96, F=12; for(let f=0;f<F;f++){ const cv=document.createElement('canvas'); cv.width=N; cv.height=N; const x=cv.getContext('2d'); const id=x.createImageData(N,N); const ph=f/F*Math.PI*2; const k=Math.PI*2/N;
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const u=i*k, v=j*k; const a=Math.sin(u*2+Math.sin(v*3+ph)*1.2+ph)+Math.sin(v*2+Math.sin(u*3-ph)*1.2-ph*0.5)+Math.sin((u+v)*1+Math.cos(u*2-v+ph)); const l=Math.max(0,1-Math.abs(a)*2.6); const q=(j*N+i)*4; id.data[q]=255; id.data[q+1]=255; id.data[q+2]=250; id.data[q+3]=Math.round(Math.pow(l,1.6)*210); }
    x.putImageData(id,0,0); CAU.push(cv); } return CAU; }
export function water(c,pts,t,o){ // pts: Polygon (Bildschirm), o: {deep,shallow,quality,neon,cold,whirl,seed}
  const q=o.quality??1; const alg=Math.max(0,Math.min(1,(0.55-q)/0.45));
  let deep=o.deep||'#0f6fa8', sh=o.shallow||'#47d1e8'; if(o.mint){ deep='#16948f'; sh='#8ff5dc'; } if(o.neon){ deep='#5a1aa8'; sh='#ff3fd8'; } if(o.cold){ deep='#3d86b0'; sh='#bdf3ff'; } if(o.liminal){ deep='#1f8c8c'; sh='#7fe9dc'; }
  if(alg>0){ deep=mix(deep.startsWith('#')?deep:'#0f6fa8','#3d6b12',alg); sh=mix(sh.startsWith('#')?sh:'#47d1e8','#9bc23a',alg); }
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y); const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  c.save(); c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); c.clip();
  { const aq=Math.round(alg*4)/4; let dp=deep, shl=sh; if(aq>0){ dp=mix(o.neon?'#5a1aa8':o.cold?'#3d86b0':'#0f6fa8','#3d6b12',aq); shl=mix(o.neon?'#ff3fd8':o.cold?'#bdf3ff':'#47d1e8','#9bc23a',aq); }
    var sd=o.seed||0; const fr=waterFrames(dp,shl,o.neon?'#ffc8ff':o.cold?'#ffffff':'#e8fbff'); const f=fr[Math.floor(t*5+(o.seed||0))%8]; c.globalAlpha=0.9; c.fillStyle=isoPat(c,f,(o.seed||0)%7*9,0,1); c.fillRect(x0,y0,x1-x0,y1-y0); c.globalAlpha=1; c.globalCompositeOperation='lighter'; }
  { const fr=causticFrames(); const f=fr[Math.floor(t*8+(o.seed||0))%fr.length]; c.globalCompositeOperation='lighter'; c.globalAlpha=o.neon?0.35:0.5; c.fillStyle=isoPat(c,f,(o.seed||0)%5*11,0,0.7); c.fillRect(x0,y0,x1-x0,y1-y0); c.globalAlpha=1; }
  // Glitzer
  for(let i=0;i<Math.max(4,(x1-x0)*(y1-y0)/700);i++){ const hx=hash(i,sd*7+3), hy=hash(i+99,sd*7+5); const ph=(t*0.8+hash(i,sd))%1; if(ph>0.35) continue; const a=Math.sin(ph/0.35*Math.PI);
    const px=x0+hx*(x1-x0), py=y0+hy*(y1-y0); c.fillStyle=`rgba(255,255,255,${0.75*a})`; c.beginPath(); c.moveTo(px-3*a,py); c.lineTo(px,py-1.2*a); c.lineTo(px+3*a,py); c.lineTo(px,py+1.2*a); c.fill(); }
  c.globalCompositeOperation='source-over';
  if(o.whirl){ for(let i=0;i<14;i++){ const ph=(t*0.9+hash(i,sd))%1; const px=x0+(x1-x0)*(0.25+0.5*hash(i,sd+1)), py=y1-(y1-y0)*(0.2+0.6*ph); c.strokeStyle=`rgba(255,255,255,${0.7*(1-ph)})`; c.lineWidth=1; c.beginPath(); c.arc(px,py,1.5+2*ph,0,7); c.stroke(); } }
  if(alg>0.3){ for(let i=0;i<10;i++){ const px=x0+(x1-x0)*hash(i,sd+11), py=y0+(y1-y0)*hash(i,sd+12); ellipse(c,px+Math.sin(t+i)*2,py,5+3*hash(i,4),2.2,`rgba(90,140,20,${0.55*alg})`); } }
  if(o.neon){ c.globalCompositeOperation='lighter'; const rg=c.createRadialGradient((x0+x1)/2,(y0+y1)/2,2,(x0+x1)/2,(y0+y1)/2,(x1-x0)/1.5); rg.addColorStop(0,'rgba(255,80,230,0.22)'); rg.addColorStop(1,'rgba(80,0,200,0)'); c.fillStyle=rg; c.fillRect(x0,y0,x1-x0,y1-y0); c.globalCompositeOperation='source-over'; }
  c.restore(); }

// ---------- Becken (eingelassen) ----------
export function poolBasin(c,b,t,W,o={}){ const {x,y}=b, w=b.w, d=b.h; const r=o.rim??0.3, D=o.depth??16, wl=o.wl??5;
  const ix0=x+r, iy0=y+r, ix1=x+w-r, iy1=y+d-r;
  const rimCol=W.alien?'#5b4a7a':W.liminal?'#f4f4ee':W.id==='strand'?'#e8dcc0':'#e9e4d8';
  // Beckenrand (Platten)
  const a=iso(x,y),bb=iso(x+w,y),cc=iso(x+w,y+d),dd=iso(x,y+d);
  const rimT=T2.tiles(rimCol,shade(rimCol,-0.06),shade(rimCol,-0.3),4); texPoly(c,[P(a,-2),P(bb,-2),P(cc,-2),P(dd,-2)],isoPat(c,rimT,0,-2,0.5),'rgba(30,40,50,0.45)');
  poly(c,[P(dd,-2),P(cc,-2),P(cc,1),P(dd,1)],shade(rimCol,-0.25)); poly(c,[P(cc,-2),P(bb,-2),P(bb,1),P(cc,1)],shade(rimCol,-0.4));
  c.strokeStyle='rgba(0,0,0,0.12)'; c.lineWidth=0.7; for(let i=1;i<w*2;i++){ const p1=iso(x+i/2,y), p2=iso(x+i/2,y+r); c.beginPath(); c.moveTo(p1.x,p1.y-2); c.lineTo(p2.x,p2.y-2); c.stroke(); const p3=iso(x+i/2,y+d-r),p4=iso(x+i/2,y+d); c.beginPath(); c.moveTo(p3.x,p3.y-2); c.lineTo(p4.x,p4.y-2); c.stroke(); }
  for(let i=1;i<d*2;i++){ const p1=iso(x,y+i/2), p2=iso(x+r,y+i/2); c.beginPath(); c.moveTo(p1.x,p1.y-2); c.lineTo(p2.x,p2.y-2); c.stroke(); const p3=iso(x+w-r,y+i/2),p4=iso(x+w,y+i/2); c.beginPath(); c.moveTo(p3.x,p3.y-2); c.lineTo(p4.x,p4.y-2); c.stroke(); }
  const A=iso(ix0,iy0),B=iso(ix1,iy0),C=iso(ix1,iy1),Dd=iso(ix0,iy1);
  const tile=o.tile||(W.alien?'#3b2a63':W.liminal?'#dff3ef':'#5fb7d6'), tileD=shade(tile,-0.25);
  // Innenwände (hinten sichtbar)
  const tT=T2.tiles(tile,shade(tile,-0.07),shade(tile,-0.35),4); texPoly(c,[P(A,-2),P(B,-2),P(B,D),P(A,D)],wallPat(c,tT,'n',0,-2,0.5)); poly(c,[P(A,-2),P(B,-2),P(B,D),P(A,D)],'rgba(0,0,0,0.05)'); texPoly(c,[P(A,-2),P(Dd,-2),P(Dd,D),P(A,D)],wallPat(c,tT,'w',0,-2,0.5)); poly(c,[P(A,-2),P(Dd,-2),P(Dd,D),P(A,D)],'rgba(0,0,0,0.22)');
  // Boden
  texPoly(c,[P(A,D),P(B,D),P(C,D),P(Dd,D)],isoPat(c,tT,0,D,0.5)); poly(c,[P(A,D),P(B,D),P(C,D),P(Dd,D)],'rgba(0,10,30,0.25)');
  c.strokeStyle='rgba(255,255,255,0.18)'; c.lineWidth=0.6;
  for(let i=1;i<(ix1-ix0)*3;i++){ const p=iso(ix0+i/3,iy0),q=iso(ix0+i/3,iy1); c.beginPath(); c.moveTo(p.x,p.y+D); c.lineTo(q.x,q.y+D); c.stroke(); c.beginPath(); c.moveTo(p.x,p.y-2); c.lineTo(p.x,p.y+D); c.stroke(); }
  for(let i=1;i<(iy1-iy0)*3;i++){ const p=iso(ix0,iy0+i/3),q=iso(ix1,iy0+i/3); c.beginPath(); c.moveTo(p.x,p.y+D); c.lineTo(q.x,q.y+D); c.stroke(); c.beginPath(); c.moveTo(p.x,p.y-2); c.lineTo(p.x,p.y+D); c.stroke(); }
  if(o.lanes){ c.strokeStyle='rgba(20,40,90,0.55)'; c.lineWidth=2.2; for(let i=1;i<o.lanes;i++){ const yy=iy0+(iy1-iy0)*i/o.lanes; const p=iso(ix0+0.1,yy),q=iso(ix1-0.1,yy); c.beginPath(); c.moveTo(p.x,p.y+D); c.lineTo(q.x,q.y+D); c.stroke(); } }
  if(o.lights){ c.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const p=iso(ix0+(ix1-ix0)*(i+0.5)/3,iy0); const g=c.createRadialGradient(p.x,p.y+8,1,p.x,p.y+12,26); g.addColorStop(0,'rgba(255,255,220,0.8)'); g.addColorStop(1,'rgba(120,220,255,0)'); c.fillStyle=g; c.fillRect(p.x-30,p.y-10,60,50);} c.globalCompositeOperation='source-over'; }
  const wp=[P(A,wl),P(B,wl),P(C,wl),P(Dd,wl)];
  water(c,wp,t,{quality:b.q??1,neon:W.alien||o.neon,cold:o.cold,whirl:o.whirl,liminal:W.liminal,mint:W.id==='hallenbad',seed:(b.x*7+b.y*13)});
  // Wasserlinie / Überlaufrinne
  c.strokeStyle='rgba(255,255,255,0.55)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(wp[3].x,wp[3].y); c.lineTo(wp[0].x,wp[0].y); c.lineTo(wp[1].x,wp[1].y); c.stroke();
  if(o.ladder!==false){ const p=iso(ix1-0.25,iy0); c.strokeStyle='#d7dde3'; c.lineWidth=1.8; c.beginPath(); c.moveTo(p.x-4,p.y-10); c.lineTo(p.x-4,p.y+wl+4); c.moveTo(p.x+4,p.y-8); c.lineTo(p.x+4,p.y+wl+6); c.stroke(); c.lineWidth=1.2; for(let k=0;k<3;k++){ c.beginPath(); c.moveTo(p.x-4,p.y+k*4); c.lineTo(p.x+4,p.y+2+k*4); c.stroke(); } c.beginPath(); c.arc(p.x-1,p.y-10,4,Math.PI,0); c.stroke(); }
  return {inner:[ix0,iy0,ix1,iy1], waterPts:wp, wl};
}

export function star(c,x,y,r,col){ c.fillStyle=col; c.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr2=i%2?r*0.45:r; c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); } c.closePath(); c.fill(); c.strokeStyle='rgba(120,40,0,0.7)'; c.lineWidth=0.4; c.stroke(); }
// Liegende Figur in Bodenebene (lokal: u = Länge, v = Breite, Einheit Kachel)
export function bubble(c,x,y,text,o={}){ // 2.1: runde Sprechblase mit Schatten, konstante Bildschirmgröße, kurzer Text
  c.save(); const tr=c.getTransform(); const cd=(c.canvas.width/(c.canvas.clientWidth||c.canvas.width))||1; const k=cd/Math.max(0.05,tr.a); let t=String(text); if(t.length>28) t=t.slice(0,26).trim()+'…';
  const fs=12*k; c.font='800 '+fs+'px "Nunito",sans-serif'; const w=c.measureText(t).width+fs*1.3, h=fs*1.75; const lift=6*k; const bx=x-w/2, by=y-h-lift-6*k;
  c.shadowColor='rgba(0,0,0,0.28)'; c.shadowBlur=8*k*tr.a; c.shadowOffsetY=2*k*tr.a; c.fillStyle=o.bg||'#ffffff'; rr(c,bx,by,w,h,h/2); c.fill();
  c.beginPath(); c.moveTo(x-5*k,by+h-1*k); c.lineTo(x,by+h+6*k); c.lineTo(x+5*k,by+h-1*k); c.closePath(); c.fill(); c.shadowColor='transparent';
  c.fillStyle=o.color||'#1d2433'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,x,by+h/2+0.5*k); c.restore(); }
// Icon-Marke über Objekten (Schraubenschlüssel, Ausrufezeichen, Besen …)
export function badge(c,x,y,kind,t){ const pul=1+Math.sin(t*6)*0.08; c.save(); c.translate(x,y-Math.abs(Math.sin(t*3))*3); c.scale(pul,pul);
  const col={repair:'#ff9f1a',help:'#e23b3b',dirt:'#8a6a3a',algae:'#5aa21f',poo:'#7a4a22',vip:'#ffd23f',amt:'#3a7bd5'}[kind]||'#fff';
  c.fillStyle='rgba(0,0,0,0.25)'; c.beginPath(); c.arc(1,1.5,9,0,7); c.fill(); c.fillStyle=col; c.strokeStyle='#fff'; c.lineWidth=2; c.beginPath(); c.arc(0,0,9,0,7); c.fill(); c.stroke();
  c.strokeStyle='#fff'; c.fillStyle='#fff'; c.lineWidth=2.2; c.lineCap='round';
  if(kind==='repair'){ c.beginPath(); c.moveTo(-4,4); c.lineTo(2,-2); c.stroke(); c.beginPath(); c.arc(3,-3,3,0,7); c.lineWidth=1.8; c.stroke(); }
  else if(kind==='help'){ c.fillRect(-1.3,-6,2.6,8); c.beginPath(); c.arc(0,5,1.5,0,7); c.fill(); }
  else if(kind==='dirt'){ c.lineWidth=1.6; c.beginPath(); c.moveTo(-4,5); c.lineTo(3,-5); c.stroke(); c.beginPath(); c.moveTo(-6,3); c.lineTo(-1,7); c.stroke(); }
  else if(kind==='algae'||kind==='poo'){ c.lineWidth=1.5; c.beginPath(); c.moveTo(-5,-2); c.quadraticCurveTo(0,-7,5,-2); c.quadraticCurveTo(0,3,-5,-2); c.stroke(); c.beginPath(); c.moveTo(0,1); c.lineTo(0,6); c.stroke(); }
  else if(kind==='vip'){ star(c,0,0,6,'#fff'); }
  c.restore(); }
// Müll-Häufchen
export function litter(c,x,y,k,t){ const p=iso(x,y); c.save(); c.translate(p.x,p.y);
  if(k===0){ c.fillStyle='#fff'; c.strokeStyle='#888'; c.lineWidth=0.6; c.beginPath(); c.moveTo(-6,0); c.lineTo(2,-3); c.lineTo(7,0); c.lineTo(-1,3); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#f2c230'; for(let i=0;i<5;i++) c.fillRect(-3+i*1.6,-1.6+(i%2),0.9,3); c.fillStyle='#d32'; ellipse(c,3,0,1.6,0.8,'#d32'); }
  else if(k===1){ c.fillStyle='#c22'; c.beginPath(); c.ellipse(0,0,4,2,0.4,0,7); c.fill(); c.fillStyle='#ddd'; c.fillRect(-1,-1.2,2.5,1); }
  else if(k===2){ c.fillStyle='#f2d33a'; c.strokeStyle='#6b5a10'; c.lineWidth=0.5; for(let i=0;i<3;i++){ c.beginPath(); c.ellipse(Math.cos(i*2.1)*2.5,Math.sin(i*2.1)*1.2,3,1,i*2.1,0,7); c.fill(); c.stroke(); } }
  else { ellipse(c,0,0,7,3.2,'rgba(170,200,120,0.55)'); ellipse(c,-1,-0.5,3,1.2,'rgba(255,255,255,0.4)'); }
  c.restore(); }
// Rauch / Dampf
export function puff(c,x,y,t,n=4,col='rgba(230,230,235,'){ for(let i=0;i<n;i++){ const ph=(((t*0.5+i/n)%1)+1)%1; const r=4+ph*10; c.fillStyle=col+(0.45*(1-ph))+')'; c.beginPath(); c.arc(x+Math.sin(i*2+t)*4*ph, y-ph*28, r,0,7); c.fill(); } }
