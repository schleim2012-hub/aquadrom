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
export function water(c,pts,t,o){ // pts: Polygon (Bildschirm), o: {deep,shallow,quality,neon,cold,whirl,seed}
  const q=o.quality??1; const alg=Math.max(0,Math.min(1,(0.55-q)/0.45));
  let deep=o.deep||'#0f6fa8', sh=o.shallow||'#47d1e8'; if(o.neon){ deep='#5a1aa8'; sh='#ff3fd8'; } if(o.cold){ deep='#3d86b0'; sh='#bdf3ff'; } if(o.liminal){ deep='#1f8c8c'; sh='#7fe9dc'; }
  if(alg>0){ deep=mix(deep.startsWith('#')?deep:'#0f6fa8','#3d6b12',alg); sh=mix(sh.startsWith('#')?sh:'#47d1e8','#9bc23a',alg); }
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y); const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  c.save(); c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(let i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); c.closePath(); c.clip();
  { const aq=Math.round(alg*4)/4; let dp=deep, shl=sh; if(aq>0){ dp=mix(o.neon?'#5a1aa8':o.cold?'#3d86b0':'#0f6fa8','#3d6b12',aq); shl=mix(o.neon?'#ff3fd8':o.cold?'#bdf3ff':'#47d1e8','#9bc23a',aq); }
    var sd=o.seed||0; const fr=waterFrames(dp,shl,o.neon?'#ffc8ff':o.cold?'#ffffff':'#e8fbff'); const f=fr[Math.floor(t*5+(o.seed||0))%8]; c.globalAlpha=0.9; c.fillStyle=isoPat(c,f,(o.seed||0)%7*9,0,1); c.fillRect(x0,y0,x1-x0,y1-y0); c.globalAlpha=1; c.globalCompositeOperation='lighter'; }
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
  water(c,wp,t,{quality:b.q??1,neon:W.alien||o.neon,cold:o.cold,whirl:o.whirl,liminal:W.liminal,seed:(b.x*7+b.y*13)});
  // Wasserlinie / Überlaufrinne
  c.strokeStyle='rgba(255,255,255,0.55)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(wp[3].x,wp[3].y); c.lineTo(wp[0].x,wp[0].y); c.lineTo(wp[1].x,wp[1].y); c.stroke();
  if(o.ladder!==false){ const p=iso(ix1-0.25,iy0); c.strokeStyle='#d7dde3'; c.lineWidth=1.8; c.beginPath(); c.moveTo(p.x-4,p.y-10); c.lineTo(p.x-4,p.y+wl+4); c.moveTo(p.x+4,p.y-8); c.lineTo(p.x+4,p.y+wl+6); c.stroke(); c.lineWidth=1.2; for(let k=0;k<3;k++){ c.beginPath(); c.moveTo(p.x-4,p.y+k*4); c.lineTo(p.x+4,p.y+2+k*4); c.stroke(); } c.beginPath(); c.arc(p.x-1,p.y-10,4,Math.PI,0); c.stroke(); }
  return {inner:[ix0,iy0,ix1,iy1], waterPts:wp, wl};
}

// ---------- Figuren ----------
// p: {look, kind, phase, dir(1/-1), back, state, fkk, staff, scale}
export function person(c,x,y,p,t){ const L=p.look||{}; const s=(p.scale||1)*(L.kid?0.72:1)*(L.buff?1.08:1); const ph=p.phase||0;
  c.save(); c.translate(x,y); c.scale(s*(p.dir<0?-1:1),s);
  const walking=p.state==='walk'; const sw=walking?Math.sin(ph*9):0, bob=walking?Math.abs(Math.cos(ph*9))*1.2:Math.sin(t*2+ (p.id||0))*0.35;
  if(L.ghost) c.globalAlpha=0.55;
  ellipse(c,0,0,8,3.2,'rgba(0,15,35,0.3)');
  const skin=L.skin||'#f1c7a5', ol='rgba(40,25,20,0.75)';
  const fem=!!p.fem, fk=p.fkk&&!p.staff;
  c.lineCap='round'; c.lineJoin='round';
  // Beine
  const legC=skin; c.strokeStyle=ol; c.lineWidth=4.4; for(const k of [-1,1]){ const sx=k*2.4, a=k*sw*0.5; c.beginPath(); c.moveTo(sx,-11-bob); c.lineTo(sx+Math.sin(a)*5,-1); c.stroke(); }
  c.strokeStyle=legC; c.lineWidth=3; for(const k of [-1,1]){ const sx=k*2.4, a=k*sw*0.5; c.beginPath(); c.moveTo(sx,-11-bob); c.lineTo(sx+Math.sin(a)*5,-1); c.stroke(); }
  if(L.tail){ c.fillStyle=L.suit; c.beginPath(); c.moveTo(-4,-12-bob); c.quadraticCurveTo(6,-6,0,0); c.lineTo(-6,1); c.closePath(); c.fill(); }
  if(L.okto){ c.strokeStyle='#e8606f'; c.lineWidth=2.4; for(let i=0;i<6;i++){ const a=(i-2.5)*0.5; c.beginPath(); c.moveTo(0,-10-bob); c.quadraticCurveTo(Math.sin(a)*10,-6,Math.sin(a+Math.sin(t*3+i)*0.3)*9,0); c.stroke(); } }
  // Rumpf
  const by=-11-bob; c.fillStyle=skin; c.strokeStyle=ol; c.lineWidth=1.1;
  const tw=L.buff?7.5:(fem?5.2:5.8);
  c.beginPath(); c.moveTo(-tw,by-11); c.quadraticCurveTo(-tw-0.8,by-4,-4.2,by+1); c.lineTo(4.2,by+1); c.quadraticCurveTo(tw+0.8,by-4,tw,by-11); c.quadraticCurveTo(0,by-13.5,-tw,by-11); c.closePath(); c.fill(); c.stroke();
  if(L.slime){ c.fillStyle='rgba(125,255,106,0.85)'; c.beginPath(); c.ellipse(0,by-6,8,10,0,0,7); c.fill(); }
  // Badekleidung
  if(p.staff){ const st=p.staff; const shirt={bademeister:'#ffd23f',putzfrau:'#e86fa8',hausmeister:'#2f6fc0',kioskler:'#ffffff',security:'#1c2026',aufguss:'#ffffff'}[st]||'#888';
    c.fillStyle=shirt; c.beginPath(); c.moveTo(-tw,by-11); c.lineTo(-tw-0.5,by-2); c.lineTo(tw+0.5,by-2); c.lineTo(tw,by-11); c.quadraticCurveTo(0,by-13,-tw,by-11); c.fill(); c.stroke();
    c.fillStyle=st==='bademeister'?'#d8302f':st==='hausmeister'?'#25599c':st==='security'?'#111':'#444'; c.fillRect(-4.6,by-2.5,9.2,4.5);
    if(st==='bademeister'){ c.fillStyle='#d8302f'; c.font='bold 3px sans-serif'; c.textAlign='center'; c.fillText('BADE',0,by-6); }
    if(st==='security'){ c.fillStyle='#ffd23f'; c.font='bold 2.8px sans-serif'; c.textAlign='center'; c.fillText('SECURITY',0,by-6); }
    if(st==='putzfrau'){ c.fillStyle='#ffffff'; c.fillRect(-3.5,by-7,7,6); }
  } else if(fk){ // FKK: Bodypaint + Seestern-Gag (Comic, nicht explizit)
    c.save(); c.clip(); const hue=(p.id*47)%360; c.strokeStyle=`hsla(${hue},90%,58%,0.85)`; c.lineWidth=1.6; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-8,by-12+i*3.5); c.quadraticCurveTo(0,by-14+i*3.5+Math.sin(i)*3,8,by-10+i*3.5); c.stroke(); } c.restore();
    star(c,-2.2,by-8.2,1.9,'#ff8a3d'); star(c,2.2,by-8.2,1.9,'#ff8a3d'); c.fillStyle='#ffd23f'; c.beginPath(); c.ellipse(0,by-0.6,4.2,2.2,0,0,7); c.fill(); c.strokeStyle=ol; c.lineWidth=0.7; c.stroke();
  } else if(fem){ c.fillStyle=L.suit||'#ff4fa3'; c.strokeStyle=ol; c.lineWidth=0.9;
    if((p.id||0)%2){ c.beginPath(); c.moveTo(-tw+0.5,by-9.5); c.lineTo(tw-0.5,by-9.5); c.lineTo(tw,by-6.5); c.lineTo(-tw,by-6.5); c.closePath(); c.fill(); c.stroke(); rr(c,-4.4,by-2.6,8.8,3.6,1.4); c.fill(); c.stroke(); }
    else { c.beginPath(); c.moveTo(-tw+0.4,by-10); c.lineTo(tw-0.4,by-10); c.lineTo(4.3,by+1); c.lineTo(-4.3,by+1); c.closePath(); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,0.35)'; c.fillRect(-tw+1,by-6,tw*2-2,1); }
  } else { c.fillStyle=L.suit||'#2a64b8'; c.strokeStyle=ol; c.lineWidth=0.9; rr(c,-4.6,by-3.2,9.2,4.6,1.2); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,0.4)'; c.fillRect(-4.2,by-2.6,8.4,0.8); }
  if(L.towel||p.state==='sauna'){ c.fillStyle='#fafafa'; c.strokeStyle=ol; c.lineWidth=0.8; rr(c,-5.5,by-4.5,11,7,1.5); c.fill(); c.stroke(); c.strokeStyle='#e04a4a'; c.beginPath(); c.moveTo(-5,by+1); c.lineTo(5,by+1); c.stroke(); }
  if(L.gold){ c.strokeStyle='#ffd23f'; c.lineWidth=1.3; c.beginPath(); c.arc(0,by-12,3.6,0.2,Math.PI-0.2); c.stroke(); }
  // Arme
  const armA=walking?sw*0.6:Math.sin(t*1.3+(p.id||0))*0.08; c.lineWidth=3.6; c.strokeStyle=ol;
  const arm=(k)=>{ const sx=k*(tw+0.6), a=-k*armA; const ex=sx+Math.sin(a)*4+(k*1.2), ey=by-1.5; return [sx,by-10,ex,ey]; };
  for(const k of [-1,1]){ const [ax,ay,ex,ey]=arm(k); c.strokeStyle=ol; c.lineWidth=3.6; c.beginPath(); c.moveTo(ax,ay); c.lineTo(ex,ey); c.stroke(); c.strokeStyle=(p.staff&&p.staff!=='aufguss')?skin:skin; c.lineWidth=2.4; c.beginPath(); c.moveTo(ax,ay); c.lineTo(ex,ey); c.stroke(); }
  if(L.kid){ c.fillStyle='#ff7a1a'; for(const k of [-1,1]) { c.beginPath(); c.ellipse(k*(tw+1.2),by-7,2.2,1.8,0,0,7); c.fill(); } }
  if(L.phone){ c.fillStyle='#222'; c.fillRect(tw+0.5,by-16,3,5); c.fillStyle='#7fd3ff'; c.fillRect(tw+1,by-15.5,2,3.6); }
  if(p.staff==='putzfrau'){ c.strokeStyle='#8a5a2b'; c.lineWidth=1.4; c.beginPath(); c.moveTo(tw+1,by-12); c.lineTo(tw+5,by+11); c.stroke(); c.fillStyle='#d9d4c4'; c.beginPath(); c.ellipse(tw+5.5,by+11,4,1.6,0,0,7); c.fill(); }
  if(p.staff==='hausmeister'){ c.strokeStyle='#9aa4ad'; c.lineWidth=1.8; c.beginPath(); c.moveTo(tw+1,by-1); c.lineTo(tw+3,by-7); c.stroke(); }
  if(p.staff==='bademeister'){ c.strokeStyle='#fff'; c.lineWidth=0.6; c.beginPath(); c.moveTo(-1,by-12); c.lineTo(1.5,by-7); c.stroke(); c.fillStyle='#c9ccd1'; c.fillRect(1,by-7.5,2,1.3); }
  // Kopf
  const hy=by-17;
  if(!L.slime){ c.fillStyle=skin; c.strokeStyle=ol; c.lineWidth=1.1; c.beginPath(); c.arc(0,hy,5.2,0,7); c.fill(); c.stroke(); }
  else { c.fillStyle='#7dff6a'; c.beginPath(); c.arc(0,hy,5.6,0,7); c.fill(); }
  if(!p.back){ c.fillStyle='#1d1d22'; c.beginPath(); c.arc(1.2,hy-0.3,0.75,0,7); c.arc(3.6,hy-0.3,0.75,0,7); c.fill(); c.strokeStyle='rgba(90,30,20,0.8)'; c.lineWidth=0.7; c.beginPath(); c.arc(2.4,hy+2,1.5,0.2,Math.PI-0.2); c.stroke();
    if(L.burn) { ellipse(c,3.8,hy+1,1.4,0.9,'rgba(255,60,60,0.45)'); } }
  if(L.alien){ c.strokeStyle='#59ffe9'; c.lineWidth=1; c.beginPath(); c.moveTo(-2,hy-5); c.lineTo(-4,hy-10); c.moveTo(2,hy-5); c.lineTo(3,hy-10); c.stroke(); ellipse(c,-4,hy-10.5,1.3,1.3,'#ff3fd8'); ellipse(c,3,hy-10.5,1.3,1.3,'#ff3fd8'); if(!p.back) ellipse(c,2.4,hy-2.6,0.8,0.8,'#111'); }
  if(L.cap){ c.fillStyle=L.cap; c.beginPath(); c.arc(0,hy-0.6,5.5,Math.PI*1.02,Math.PI*1.98); c.fill(); c.strokeStyle=ol; c.lineWidth=0.8; c.stroke(); }
  else if(!L.alien&&!L.slime&&!L.okto){ c.fillStyle=L.hair||'#5b3a1e'; c.beginPath(); if(fem){ c.arc(0,hy-0.5,5.6,Math.PI*0.95,Math.PI*2.05); c.quadraticCurveTo(-7,hy+5,-5.5,hy+7); c.lineTo(-3,hy+1); c.closePath(); } else { c.arc(0,hy-0.8,5.4,Math.PI*1.0,Math.PI*1.95); c.closePath(); } c.fill(); }
  if(p.staff==='kioskler'){ c.fillStyle='#fff'; c.fillRect(-4,hy-9,8,4); c.strokeStyle=ol; c.strokeRect(-4,hy-9,8,4); }
  if(L.shades||p.staff==='security'||p.staff==='bademeister'){ c.fillStyle='#111'; rr(c,0,hy-1.6,5.4,2,0.8); c.fill(); }
  c.restore();
}
export function star(c,x,y,r,col){ c.fillStyle=col; c.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr2=i%2?r*0.45:r; c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); } c.closePath(); c.fill(); c.strokeStyle='rgba(120,40,0,0.7)'; c.lineWidth=0.4; c.stroke(); }
// Liegende Figur in Bodenebene (lokal: u = Länge, v = Breite, Einheit Kachel)
export function personLying(c,p,t){ const L=p.look||{}; const skin=L.skin||'#f1c7a5';
  const br=Math.sin(t*1.6+(p.id||0))*0.012; c.lineJoin='round';
  // Beine
  c.fillStyle=skin; c.strokeStyle='rgba(40,25,20,0.7)'; c.lineWidth=0.025;
  for(const k of [-1,1]){ c.beginPath(); c.ellipse(0.72,0.5+k*0.075,0.22,0.055,0,0,7); c.fill(); c.stroke(); }
  // Rumpf
  c.beginPath(); c.ellipse(0.36,0.5,0.2+br,0.13+br,0,0,7); c.fill(); c.stroke();
  if(p.fkk){ const hue=(p.id*47)%360; c.save(); c.beginPath(); c.ellipse(0.36,0.5,0.2,0.13,0,0,7); c.clip(); c.strokeStyle=`hsla(${hue},90%,58%,0.9)`; c.lineWidth=0.03; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(0.16+i*0.1,0.36); c.quadraticCurveTo(0.2+i*0.1,0.5,0.16+i*0.1,0.64); c.stroke(); } c.restore();
    c.save(); c.translate(0.3,0.5); c.scale(0.01,0.01); star(c,0,-5.5,4.5,'#ff8a3d'); star(c,0,5.5,4.5,'#ff8a3d'); c.restore(); c.fillStyle='#ffd23f'; c.beginPath(); c.ellipse(0.53,0.5,0.05,0.08,0,0,7); c.fill(); }
  else if(p.fem){ c.fillStyle=L.suit||'#ff4fa3'; c.fillRect(0.27,0.38,0.07,0.24); c.fillRect(0.5,0.42,0.07,0.16); }
  else { c.fillStyle=L.suit||'#2a64b8'; c.fillRect(0.5,0.4,0.09,0.2); }
  if(p.shine){ c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(0.4,0.48,0.01,0.4,0.48,0.3); g.addColorStop(0,`rgba(255,240,180,${0.6*p.shine})`); g.addColorStop(1,'rgba(255,200,80,0)'); c.fillStyle=g; c.fillRect(0,0.2,1,0.6); c.globalCompositeOperation='source-over'; }
  // Arme
  c.fillStyle=skin; for(const k of [-1,1]){ c.beginPath(); c.ellipse(0.38,0.5+k*0.17,0.15,0.035,0,0,7); c.fill(); c.stroke(); }
  // Kopf
  c.beginPath(); c.arc(0.1,0.5,0.085,0,7); c.fill(); c.stroke(); c.fillStyle=L.hair||'#5b3a1e'; c.beginPath(); c.arc(0.07,0.5,0.08,Math.PI*0.5,Math.PI*1.5); c.fill();
  if(L.shades||(p.id%3===0)){ c.fillStyle='#111'; c.fillRect(0.12,0.44,0.03,0.12); }
}
export function bubble(c,x,y,text,o={}){ c.save(); c.font=`bold ${o.size||9}px "Nunito",sans-serif`; const w=c.measureText(text).width+10, h=(o.size||9)+7; const bx=x-w/2, by=y-h-6;
  c.fillStyle=o.bg||'rgba(255,255,255,0.96)'; c.strokeStyle=o.border||'rgba(30,40,60,0.8)'; c.lineWidth=1; rr(c,bx,by,w,h,5); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x-3,by+h-0.5); c.lineTo(x,by+h+5); c.lineTo(x+3,by+h-0.5); c.fill(); c.stroke(); c.fillStyle=c.fillStyle; c.fillRect(x-2.5,by+h-1.5,5,2);
  c.fillStyle=o.color||'#1d2433'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,x,by+h/2+0.5); c.restore(); }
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
export function puff(c,x,y,t,n=4,col='rgba(230,230,235,'){ for(let i=0;i<n;i++){ const ph=(t*0.5+i/n)%1; const r=4+ph*10; c.fillStyle=col+(0.45*(1-ph))+')'; c.beginPath(); c.arc(x+Math.sin(i*2+t)*4*ph, y-ph*28, r,0,7); c.fill(); } }
