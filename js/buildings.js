// Aquadrom – Gebäude-Zeichnungen mit sichtbaren Ausbaustufen
import { TW,TH,iso,box,roof,poly,shade,ellipse,shadowRect,rr,poolBasin,water,puff,star,hash,planeTx } from './art.js';
import { BUILD } from './data.js';
import * as BK from './bake.js';
import * as SP from './sprites.js';
const P=(p,dy=0,dx=0)=>({x:p.x+dx,y:p.y+dy});
const WOOD='#a8743f', WOODL='#c99359', OL='rgba(20,25,35,0.6)';
function sign(c,x,y,text,bg='#1f4f8f',fg='#fff',size=7){ c.save(); c.font=`${size+1}px "Lilita",sans-serif`; const w=c.measureText(text).width+8; c.fillStyle='rgba(0,0,0,0.3)'; rr(c,x-w/2+1,y-size-3,w,size+6,3); c.fill(); c.fillStyle=bg; rr(c,x-w/2,y-size-4,w,size+6,3); c.fill(); c.strokeStyle='rgba(255,255,255,0.6)'; c.lineWidth=0.8; c.stroke(); c.fillStyle=fg; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,x,y-size/2-1); c.restore(); }
function pole(c,p,h,col='#c9d0d6',w=1.6){ c.strokeStyle=OL; c.lineWidth=w+1.2; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x,p.y-h); c.stroke(); c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x,p.y-h); c.stroke(); }

export function isFlat(type){ const B=BUILD[type]; return B.floorItem; }
export function hasBasin(type){ return ['becken_k','becken','kinder','wellen','sprung','rutsche','eiswasser','whirl','rlande'].includes(type); }
// Wasserfläche (für Schwimmer) relativ: [x0,y0,x1,y1]
export function poolArea(b){ const t=b.type; if(b.rot&1){ if(t==='sprung') return [b.x+1.0,b.y+0.35,b.x+b.w-0.35,b.y+b.h-0.35]; if(t==='rutsche') return [b.x+2.1,b.y+0.35,b.x+b.w-0.35,b.y+b.h-0.35]; } if(t==='sprung') return [b.x+0.35,b.y+1.0,b.x+b.w-0.35,b.y+b.h-0.35]; if(t==='rutsche') return [b.x+0.35,b.y+2.1,b.x+b.w-0.35,b.y+b.h-0.35]; if(t==='whirl') return [b.x+0.45,b.y+0.45,b.x+b.w-0.45,b.y+b.h-0.45]; return [b.x+0.35,b.y+0.35,b.x+b.w-0.35,b.y+b.h-0.35]; }

// ---- Flacher Durchgang: Becken, Holzdeck ----
export function drawFlat(c,b,t,W,G){ const T=b.type, L=b.lvl||1;
  if(T==='holz'){ const a=iso(b.x,b.y),bb=iso(b.x+1,b.y),cc=iso(b.x+1,b.y+1),dd=iso(b.x,b.y+1); poly(c,[a,bb,cc,dd],'#b98250','rgba(60,30,10,0.4)'); c.strokeStyle='rgba(80,40,10,0.35)'; c.lineWidth=0.8; for(let i=1;i<5;i++){ const p=iso(b.x,b.y+i/5), q=iso(b.x+1,b.y+i/5); c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(q.x,q.y); c.stroke(); } return; }
  if(T==='becken_k'){ const r=poolBasin(c,b,t,W,{depth:12,lights:L>=3,tile:L===1?'#7bb3c4':undefined}); if(L===1) cracks(c,b,t); return r; }
  if(T==='becken') return poolBasin(c,b,t,W,{depth:18,lanes:L>=2?(L>=3?5:4):0,lights:L>=3});
  if(T==='kinder'){ const r=poolBasin(c,b,t,W,{depth:8,tile:'#ffd36b',ladder:false}); if(L>=2){ const p=iso(b.x+1,b.y+1); fountain(c,p.x,p.y+4,t,L>=3?18:12); } if(L>=3){ const p=iso(b.x+1.3,b.y+0.7); c.fillStyle='#8a5a2b'; c.fillRect(p.x-2,p.y-16,2,16); c.fillStyle='#111'; c.beginPath(); c.moveTo(p.x,p.y-16); c.lineTo(p.x+10,p.y-12); c.lineTo(p.x,p.y-9); c.fill(); c.fillStyle='#fff'; c.font='bold 4px sans-serif'; c.fillText('☠',p.x+2,p.y-11); } return r; }
  if(T==='wellen'){ const r=poolBasin(c,b,t,W,{depth:16,tile:'#4aa9d8'}); // Wellenstreifen
    const [x0,y0,x1,y1]=poolArea(b); c.save(); c.beginPath(); r.waterPts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath(); c.clip(); const amp=L>=3?1.6:1;
    for(let k=0;k<6;k++){ const yy=y0+((k/6+t*0.12*amp)%1)*(y1-y0); const p=iso(x0,yy), q=iso(x1,yy); c.strokeStyle='rgba(255,255,255,0.5)'; c.lineWidth=2.2*amp; c.beginPath(); c.moveTo(p.x,p.y+5); for(let s=0;s<=10;s++){ const u=s/10; c.lineTo(p.x+(q.x-p.x)*u,p.y+5+(q.y-p.y)*u+Math.sin(u*12+t*3)*1.5); } c.stroke(); } c.restore(); return r; }
  if(T==='sprung'&&(b.rot&1)){ return poolBasin(c,{...b,x:b.x+0.6,w:b.w-0.6,q:b.q},t,W,{depth:24,tile:'#2f86c4',ladder:false}); }
  if(T==='rutsche'&&(b.rot&1)){ return poolBasin(c,{...b,x:b.x+1.8,w:b.w-1.8,q:b.q},t,W,{depth:12,tile:L===3?'#3c3c5a':'#5fb7d6',ladder:false}); }
  if(T==='sprung'){ return poolBasin(c,{...b,y:b.y+0.6,h:b.h-0.6,q:b.q},t,W,{depth:24,tile:'#2f86c4',ladder:false}); }
  if(T==='rutsche'){ return poolBasin(c,{...b,y:b.y+1.8,h:b.h-1.8,q:b.q},t,W,{depth:12,tile:L===3?'#3c3c5a':'#5fb7d6',ladder:false}); }
  if(T==='eiswasser'){ return null; }
  if(T==='whirl'){ return null; }
}
function cracks(c,b,t){ c.strokeStyle='rgba(60,60,60,0.45)'; c.lineWidth=0.7; for(let i=0;i<4;i++){ const p=iso(b.x+hash(i,b.x)*b.w,b.y+(i%2?0.12:b.h-0.12)); c.beginPath(); c.moveTo(p.x,p.y-2); c.lineTo(p.x+4,p.y+1); c.lineTo(p.x+7,p.y-1); c.stroke(); } }
function fountain(c,x,y,t,h){ for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; c.strokeStyle='rgba(220,250,255,0.85)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(x,y-2); c.quadraticCurveTo(x+Math.cos(a)*6,y-h,x+Math.cos(a)*11,y+Math.sin(a)*4); c.stroke(); } for(let i=0;i<6;i++){ const ph=(t*1.5+i/6)%1; ellipse(c,x+Math.cos(i)*9*ph,y-h*Math.sin(ph*Math.PI)*0.9,0.9,0.9,'rgba(255,255,255,0.8)'); } }

export function splash(c,x,y,u,L=1){ const n=8+L*3; for(let i=0;i<n;i++){ const a=-Math.PI*(0.1+0.8*hash(i,3)); const v=(10+L*6)*(0.5+hash(i,7)); const px=x+Math.cos(a)*v*u, py=y+Math.sin(a)*v*u*1.4+u*u*20; ellipse(c,px,py,1.6,1.6,`rgba(230,250,255,${1-u})`); } c.strokeStyle=`rgba(255,255,255,${0.8*(1-u)})`; c.lineWidth=1.4; c.beginPath(); c.ellipse(x,y,6+u*16,3+u*7,0,0,7); c.stroke(); }

export function thumb(cv,type,lvl,W){ const c=cv.getContext('2d'); const B=BUILD[type]; const [w,h]=B.size; const dpr=cv.width/cv.clientWidth||2;
  c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height);
  const span=(w+h)*TW/2, tall=(w+h)*TH/2+92; const s=Math.min(cv.width/(span+12), cv.height/(tall+6))*1.0;
  c.setTransform(s,0,0,s,cv.width/2-((w-h)*TW/4)*s, cv.height-((w+h)*TH/2+4)*s);
  const fake={type,x:0,y:0,w,h,lvl,q:1,users:0};
  // Bodenplatte
  const fl=[iso(0,0),iso(w,0),iso(w,h),iso(0,h)]; poly(c,fl,W?W.floor[0]:'#cfe3ea','rgba(0,0,0,0.2)');
  drawFlat(c,fake,1.3,W||{},null); if(SP.hasPaint(type)){ SP.drawBuilding(c,fake,1.3,W&&W.id||'',true); return; } const sp=BK.buildingSprite(type,lvl,w,h,type==='schirm'&&W?W.id:'',1.6,true); if(sp){ c.imageSmoothingEnabled=false; const o=iso(0,0); BK.draw(c,sp,o.x,o.y); overlay(c,fake,1.3,W||{},null); }
}

// ---- 1.1: animierte Overlays über gebackenen Low-Poly-Gebäuden ----
const U=39.19; const up=(p,h)=>({x:p.x,y:p.y-h*U});
export function overlay(c,b,t,W,G){ const T=b.type, L=b.lvl||1, x=b.x, y=b.y, w=b.w, h=b.h;
  switch(T){
  case 'kasse': if(L===3){ for(let i=0;i<6;i++){ const p=up(iso(x+0.15+i*0.34,y+1.02),1.25); if((Math.floor(t*4)+i)%2) ellipse(c,p.x,p.y,2.2,2.2,'rgba(255,246,160,0.9)'); } } break;
  case 'kiosk': if(L>=2){ const p=up(iso(x+0.5,y+0.5),L===2?1.4:1.75); puff(c,p.x,p.y,t,3); } break;
  case 'dusche': case 'dusche_s':{ const s=T==='dusche_s'; const H=s?1.15:1.0; const p=iso(x+0.62,y+0.3); const top=up(p,H-0.12);
    if(!s&&L>=3) { c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(top.x,top.y+12,1,top.x,top.y+12,20); g.addColorStop(0,'rgba(89,255,233,0.35)'); g.addColorStop(1,'rgba(255,63,216,0)'); c.fillStyle=g; c.fillRect(top.x-22,top.y-10,44,44); c.restore(); break; }
    if(s){ const tilt=Math.max(0,Math.sin(t*0.9))**8; if(tilt>0.3){ for(let i=0;i<10;i++){ c.strokeStyle='rgba(200,240,255,0.85)'; c.lineWidth=1.5; c.beginPath(); c.moveTo(top.x-4+i,top.y+4); c.lineTo(top.x-6+i*1.4,p.y-1); c.stroke(); } } break; }
    for(let i=0;i<6;i++){ const ph=(t*2+i/6)%1; c.strokeStyle=`rgba(200,240,255,${0.85-ph*0.5})`; c.lineWidth=1; c.beginPath(); c.moveTo(top.x-3+i,top.y+3); c.lineTo(top.x-5+i*1.3,top.y+3+ph*(p.y-top.y-4)); c.stroke(); } break; }
  case 'filter': if(L===3){ const p=up(iso(x+0.4,y+0.45),0.7); c.save(); c.globalCompositeOperation='lighter'; ellipse(c,p.x,p.y,10+Math.sin(t*3)*2,6,'rgba(89,255,233,0.25)'); c.restore(); } break;
  case 'sauna':{ const H=L===1?1.6:L===2?1.9:2.1; const p=up(iso(x+1.5,y+0.5),H); puff(c,p.x,p.y,t,4,'rgba(235,235,240,'); if(L===3){ c.save(); c.globalCompositeOperation='lighter'; const q=up(iso(x+1,y+2),0.5); const g=c.createRadialGradient(q.x,q.y,2,q.x,q.y,40); g.addColorStop(0,`rgba(255,140,40,${0.28+0.1*Math.sin(t*3)})`); g.addColorStop(1,'rgba(255,140,40,0)'); c.fillStyle=g; c.fillRect(q.x-40,q.y-40,80,80); c.restore(); }
    if(G&&G.aufguss&&L>=2&&Math.sin(t*0.7)>0.6){ const q=up(iso(x+1.9,y+1.2),0.6); puff(c,q.x,q.y,t*2,3,'rgba(255,255,255,'); } break; }
  case 'dampf':{ const p=up(iso(x+1,y+1),L===3?1.9:1.25); puff(c,p.x,p.y,t*0.7,5,'rgba(255,255,255,'); break; }
  case 'ruhe': if(L>=3){ const k=up(iso(x+1.57,y+0.5),0.25); ellipse(c,k.x,k.y,4,3,`rgba(255,${150+Math.sin(t*8)*40|0},40,0.95)`); } break;
  case 'whirl':{ const p=iso(x+1,y+1); const pts=[]; for(let i=0;i<20;i++){ const a=i/20*Math.PI*2; pts.push({x:p.x+Math.cos(a)*0.8*45.25,y:p.y-0.45*U+Math.sin(a)*0.8*22.6}); } water(c,pts,t,{whirl:true,neon:W&&W.alien,seed:b.x}); if(L===3){ for(let i=0;i<10;i++){ const ph=(t*0.7+i/10)%1; ellipse(c,p.x-15+hash(i,2)*30,p.y-18-ph*22,1.2,1.2,`rgba(255,230,120,${1-ph})`); } } puff(c,p.x,p.y-22,t*0.5,2,'rgba(240,248,255,'); break; }
  case 'eiswasser':{ const p=iso(x+0.5,y+0.5); let pts; if(L===1){ pts=[]; for(let i=0;i<20;i++){ const a=i/20*Math.PI*2; pts.push({x:p.x+Math.cos(a)*0.34*45.25,y:p.y-0.52*U+Math.sin(a)*0.34*22.6}); } } else pts=[iso(x+0.14,y+0.14),iso(x+0.86,y+0.14),iso(x+0.86,y+0.86),iso(x+0.14,y+0.86)].map(q=>up(q,0.49));
    water(c,pts,t,{cold:true,seed:b.x}); const sy=p.y-(L===1?0.52:0.49)*U; for(let i=0;i<4;i++){ const q={x:p.x-7+i*5+Math.sin(t+i)*1.2,y:sy+Math.cos(t*1.3+i)}; c.fillStyle='rgba(240,252,255,0.95)'; c.strokeStyle='rgba(120,180,210,0.9)'; c.lineWidth=0.6; c.fillRect(q.x-2,q.y-2,4,3); c.strokeRect(q.x-2,q.y-2,4,3); } puff(c,p.x,sy-4,t*0.6,3,'rgba(225,245,255,'); break; }
  case 'kristall': case 'pilz':{ const p=up(iso(x+0.5,y+0.5),T==='pilz'?(0.45+L*0.2)*1.35:0.4); const pul=0.6+0.4*Math.sin(t*2+b.x); c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,28); const col=T==='pilz'?'255,63,216':'89,255,233'; g.addColorStop(0,`rgba(${col},${0.45*pul})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.fillRect(p.x-30,p.y-30,60,60); c.restore(); break; }
  case 'saeule': if(L===3){ const p=up(iso(x+0.5,y+0.5),3.0); c.save(); c.globalCompositeOperation='lighter'; ellipse(c,p.x,p.y,8+Math.sin(t*2)*2,8+Math.sin(t*2)*2,'rgba(89,255,233,0.3)'); c.restore(); } break;
  case 'schirm': if(L===3&&W&&(W.alien||W.liminal)){ const p=up(iso(x+0.5,y+0.5),1.3); c.save(); c.globalCompositeOperation='lighter'; c.strokeStyle=`rgba(89,255,233,${0.3+0.2*Math.sin(t*4)})`; c.lineWidth=1; for(let k=0;k<3;k++){ const yy=p.y+((t*12+k*6)%18); c.beginPath(); c.ellipse(p.x,yy,26-(yy-p.y),8,0,0,7); c.stroke(); } c.restore(); } break;
  }
  if(b.broken){ const m=iso(x+w/2,y+h/2); puff(c,m.x,m.y-28,t,3,'rgba(70,70,70,'); }
}
