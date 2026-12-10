// Aquadrom – Gebäude-Zeichnungen mit sichtbaren Ausbaustufen
import { TW,TH,iso,box,roof,poly,shade,ellipse,shadowRect,rr,poolBasin,water,puff,star,hash,planeTx } from './art.js';
import { BUILD } from './data.js';
import * as BK from './bake.js';
const P=(p,dy=0,dx=0)=>({x:p.x+dx,y:p.y+dy});
const WOOD='#a8743f', WOODL='#c99359', OL='rgba(20,25,35,0.6)';
function sign(c,x,y,text,bg='#1f4f8f',fg='#fff',size=7){ c.save(); c.font=`${size+1}px "Lilita",sans-serif`; const w=c.measureText(text).width+8; c.fillStyle='rgba(0,0,0,0.3)'; rr(c,x-w/2+1,y-size-3,w,size+6,3); c.fill(); c.fillStyle=bg; rr(c,x-w/2,y-size-4,w,size+6,3); c.fill(); c.strokeStyle='rgba(255,255,255,0.6)'; c.lineWidth=0.8; c.stroke(); c.fillStyle=fg; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,x,y-size/2-1); c.restore(); }
function pole(c,p,h,col='#c9d0d6',w=1.6){ c.strokeStyle=OL; c.lineWidth=w+1.2; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x,p.y-h); c.stroke(); c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x,p.y-h); c.stroke(); }
function windowS(c,face,u0,u1,v0,v1,col='#9fe3ff',lit=false){ // Fenster auf Süd-/Ost-Fläche (bilinear)
  const L=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}); const [p0,p1,p2,p3]=face; // unten-links, unten-rechts, oben-rechts, oben-links
  const q=(u,v)=>L(L(p0,p1,u),L(p3,p2,u),v);
  const pts=[q(u0,v0),q(u1,v0),q(u1,v1),q(u0,v1)]; poly(c,pts,lit?'#ffd88a':col,'rgba(30,30,40,0.7)',0.8);
  if(!lit){ c.strokeStyle='rgba(255,255,255,0.6)'; c.lineWidth=0.8; const a=q(u0+(u1-u0)*0.2,v0+(v1-v0)*0.3), b=q(u0+(u1-u0)*0.5,v0+(v1-v0)*0.85); c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y); c.stroke(); } return q; }
function umbrella(c,p,h,r,cols,t){ pole(c,p,h,'#eee',1.2); const top=P(p,-h); c.save(); c.translate(top.x,top.y); const n=8;
  for(let i=0;i<n;i++){ const a0=i/n*Math.PI*2, a1=(i+1)/n*Math.PI*2; c.beginPath(); c.moveTo(0,-3); c.lineTo(Math.cos(a0)*r,Math.sin(a0)*r*0.5+2); c.lineTo(Math.cos(a1)*r,Math.sin(a1)*r*0.5+2); c.closePath(); c.fillStyle=shade(cols[i%cols.length],Math.sin((a0+a1)/2)>0?0:-0.18); c.fill(); c.strokeStyle='rgba(0,0,0,0.25)'; c.lineWidth=0.5; c.stroke(); }
  c.restore(); }
function palm(c,p,h,t,lights){ const sway=Math.sin(t*0.8+p.x)*1.5; c.strokeStyle='#6b4a2a'; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(p.x,p.y); c.quadraticCurveTo(p.x+3,p.y-h*0.5,p.x+sway,p.y-h); c.stroke(); c.strokeStyle='#8a6438'; c.lineWidth=1; for(let i=1;i<6;i++){ const yy=p.y-h*i/6; c.beginPath(); c.moveTo(p.x-2+sway*i/6,yy); c.lineTo(p.x+2+sway*i/6,yy+1); c.stroke(); }
  const tp={x:p.x+sway,y:p.y-h}; for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+0.3; const ex=tp.x+Math.cos(a)*16, ey=tp.y+Math.sin(a)*6+6; c.strokeStyle=i%2?'#2f8a3a':'#3fa54a'; c.lineWidth=4.5; c.beginPath(); c.moveTo(tp.x,tp.y); c.quadraticCurveTo((tp.x+ex)/2,tp.y-6+Math.sin(a)*3,ex,ey); c.stroke(); c.strokeStyle='rgba(255,255,255,0.18)'; c.lineWidth=1; c.stroke(); }
  ellipse(c,tp.x+1,tp.y+2,2.2,2,'#5b3a1e'); ellipse(c,tp.x-2,tp.y+3,2,1.8,'#6b4a2a');
  if(lights){ for(let i=0;i<8;i++){ const yy=p.y-h*(i+0.5)/8; const on=(Math.floor(t*3)+i)%2; ellipse(c,p.x+sway*i/8+(i%2?3:-3),yy,1.4,1.4,on?['#ff5','#f5f','#5ff'][i%3]:'#555'); } } }

export function isFlat(type){ const B=BUILD[type]; return B.floorItem; }
export function hasBasin(type){ return ['becken_k','becken','kinder','wellen','sprung','rutsche','eiswasser','whirl'].includes(type); }
// Wasserfläche (für Schwimmer) relativ: [x0,y0,x1,y1]
export function poolArea(b){ const t=b.type; if(t==='sprung') return [b.x+0.35,b.y+1.0,b.x+b.w-0.35,b.y+b.h-0.35]; if(t==='rutsche') return [b.x+0.35,b.y+2.1,b.x+b.w-0.35,b.y+b.h-0.35]; if(t==='whirl') return [b.x+0.45,b.y+0.45,b.x+b.w-0.45,b.y+b.h-0.45]; return [b.x+0.35,b.y+0.35,b.x+b.w-0.35,b.y+b.h-0.35]; }

// ---- Flacher Durchgang: Becken, Holzdeck ----
export function drawFlat(c,b,t,W,G){ const T=b.type, L=b.lvl||1;
  if(T==='holz'){ const a=iso(b.x,b.y),bb=iso(b.x+1,b.y),cc=iso(b.x+1,b.y+1),dd=iso(b.x,b.y+1); poly(c,[a,bb,cc,dd],'#b98250','rgba(60,30,10,0.4)'); c.strokeStyle='rgba(80,40,10,0.35)'; c.lineWidth=0.8; for(let i=1;i<5;i++){ const p=iso(b.x,b.y+i/5), q=iso(b.x+1,b.y+i/5); c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(q.x,q.y); c.stroke(); } return; }
  if(T==='becken_k'){ const r=poolBasin(c,b,t,W,{depth:12,lights:L>=3,tile:L===1?'#7bb3c4':undefined}); if(L===1) cracks(c,b,t); return r; }
  if(T==='becken') return poolBasin(c,b,t,W,{depth:18,lanes:L>=2?(L>=3?5:4):0,lights:L>=3});
  if(T==='kinder'){ const r=poolBasin(c,b,t,W,{depth:8,tile:'#ffd36b',ladder:false}); if(L>=2){ const p=iso(b.x+1,b.y+1); fountain(c,p.x,p.y+4,t,L>=3?18:12); } if(L>=3){ const p=iso(b.x+1.3,b.y+0.7); c.fillStyle='#8a5a2b'; c.fillRect(p.x-2,p.y-16,2,16); c.fillStyle='#111'; c.beginPath(); c.moveTo(p.x,p.y-16); c.lineTo(p.x+10,p.y-12); c.lineTo(p.x,p.y-9); c.fill(); c.fillStyle='#fff'; c.font='bold 4px sans-serif'; c.fillText('☠',p.x+2,p.y-11); } return r; }
  if(T==='wellen'){ const r=poolBasin(c,b,t,W,{depth:16,tile:'#4aa9d8'}); // Wellenstreifen
    const [x0,y0,x1,y1]=poolArea(b); c.save(); c.beginPath(); r.waterPts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath(); c.clip(); const amp=L>=3?1.6:1;
    for(let k=0;k<6;k++){ const yy=y0+((k/6+t*0.12*amp)%1)*(y1-y0); const p=iso(x0,yy), q=iso(x1,yy); c.strokeStyle='rgba(255,255,255,0.5)'; c.lineWidth=2.2*amp; c.beginPath(); c.moveTo(p.x,p.y+5); for(let s=0;s<=10;s++){ const u=s/10; c.lineTo(p.x+(q.x-p.x)*u,p.y+5+(q.y-p.y)*u+Math.sin(u*12+t*3)*1.5); } c.stroke(); } c.restore(); return r; }
  if(T==='sprung'){ return poolBasin(c,{...b,y:b.y+0.6,h:b.h-0.6,q:b.q},t,W,{depth:24,tile:'#2f86c4',ladder:false}); }
  if(T==='rutsche'){ return poolBasin(c,{...b,y:b.y+1.8,h:b.h-1.8,q:b.q},t,W,{depth:12,tile:L===3?'#3c3c5a':'#5fb7d6',ladder:false}); }
  if(T==='eiswasser'){ return null; }
  if(T==='whirl'){ return null; }
}
function cracks(c,b,t){ c.strokeStyle='rgba(60,60,60,0.45)'; c.lineWidth=0.7; for(let i=0;i<4;i++){ const p=iso(b.x+hash(i,b.x)*b.w,b.y+(i%2?0.12:b.h-0.12)); c.beginPath(); c.moveTo(p.x,p.y-2); c.lineTo(p.x+4,p.y+1); c.lineTo(p.x+7,p.y-1); c.stroke(); } }
function fountain(c,x,y,t,h){ for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; c.strokeStyle='rgba(220,250,255,0.85)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(x,y-2); c.quadraticCurveTo(x+Math.cos(a)*6,y-h,x+Math.cos(a)*11,y+Math.sin(a)*4); c.stroke(); } for(let i=0;i<6;i++){ const ph=(t*1.5+i/6)%1; ellipse(c,x+Math.cos(i)*9*ph,y-h*Math.sin(ph*Math.PI)*0.9,0.9,0.9,'rgba(255,255,255,0.8)'); } }

// ---- Stehender Durchgang ----
export function drawTall(c,b,t,W,G){ const T=b.type, L=b.lvl||1, x=b.x,y=b.y,w=b.w,h=b.h;
  switch(T){
  case 'kasse':{ shadowRect(c,x,y,w,h); if(L===1){ const f=box(c,x+0.1,y+0.1,1.8,0.8,0,26,WOOD); windowS(c,f.S,0.15,0.6,0.35,0.85,'#8fd8f0'); roof(c,x,y,2,1,26,10,'#b5412f'); sign(c,iso(x+1,y+1).x,iso(x+1,y+1).y-42,'KASSE','#b5412f'); }
    else if(L===2){ const f=box(c,x+0.05,y+0.1,1.9,0.8,0,28,'#e9e4d8'); windowS(c,f.S,0.1,0.55,0.3,0.85); windowS(c,f.E,0.2,0.8,0.3,0.85); box(c,x+0.05,y+0.1,1.9,0.8,28,4,'#3f78a8'); const p=iso(x+1.6,y+1.15); c.strokeStyle='#c0c6cc'; c.lineWidth=2; c.beginPath(); c.moveTo(p.x-6,p.y); c.lineTo(p.x-6,p.y-9); c.lineTo(p.x+6,p.y-6); c.stroke(); sign(c,iso(x+1,y+1).x,iso(x+1,y+1).y-40,'KASSE · EINGANG','#3f78a8'); }
    else { const f=box(c,x+0.05,y+0.05,1.9,0.9,0,30,'#cfe9f2',{top:'#f4f4f4'}); windowS(c,f.S,0.05,0.95,0.15,0.9,'#8fe0ff'); windowS(c,f.E,0.1,0.9,0.15,0.9,'#8fe0ff'); box(c,x,y,2,1,30,5,'#ffb020'); const m=iso(x+1,y+0.5); sign(c,m.x,m.y-38,'★ AQUADROM ★','#d8302f','#ffd23f',8); for(let i=0;i<6;i++){ const p=iso(x+i/3,y+1); ellipse(c,p.x,p.y-33,1.4,1.4,(Math.floor(t*4)+i)%2?'#fff6a0':'#a86'); } }
    break; }
  case 'umkleide':{ shadowRect(c,x,y,w,h); const col=L===1?WOOD:L===2?'#e9e4d8':'#2f6fc0'; const f=box(c,x+0.05,y+0.1,1.9,0.8,0,24,col); const n=L===3?4:3;
    for(let i=0;i<n;i++){ const q=windowS(c,f.S,0.06+i/n*0.94,(i+0.82)/n*0.94+0.06,0.02,0.85,L===1?'#7a4a22':['#ff6b6b','#ffd23f','#4fd1c5','#9b7bff'][i]); } box(c,x+0.05,y+0.1,1.9,0.8,24,3,shade(col,-0.2)); sign(c,iso(x+1,y+1).x,iso(x+1,y+1).y-34,L===3?'SPIND-CENTER':'UMKLEIDE','#264c7a'); break; }
  case 'dusche': case 'dusche_s':{ const p=iso(x+0.5,y+0.5); const tr=[iso(x+0.15,y+0.15),iso(x+0.85,y+0.15),iso(x+0.85,y+0.85),iso(x+0.15,y+0.85)]; poly(c,tr,T==='dusche_s'?'#b98250':'#9fb9c4','rgba(0,0,0,0.3)');
    const H=T==='dusche_s'?40:34; pole(c,P(p,0,-6),H,'#c9d0d6',2.2); c.strokeStyle='#c9d0d6'; c.lineWidth=2.2; c.beginPath(); c.moveTo(p.x-6,p.y-H); c.lineTo(p.x+2,p.y-H); c.stroke();
    if(T==='dusche_s'){ const tilt=Math.max(0,Math.sin(t*0.9))**8; c.save(); c.translate(p.x+4,p.y-H+2); c.rotate(tilt*1.1); c.fillStyle='#8a5a2b'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.moveTo(-7,-8); c.lineTo(7,-8); c.lineTo(5,2); c.lineTo(-5,2); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='#6b4a2a'; c.beginPath(); c.moveTo(-6,-5); c.lineTo(6,-5); c.stroke(); c.restore(); if(tilt>0.3){ for(let i=0;i<10;i++){ c.strokeStyle='rgba(200,240,255,0.8)'; c.lineWidth=1.5; c.beginPath(); c.moveTo(p.x+2+i-5,p.y-H+6); c.lineTo(p.x+2+i*1.4-7,p.y-2); c.stroke(); } } if(L>=3){ for(let i=0;i<5;i++){ ellipse(c,p.x-10+i*5,p.y-H-2+Math.sin(t+i),3,2,'#3fa54a'); } } }
    else { ellipse(c,p.x+2,p.y-H+2,4,1.5,'#9aa4ad'); for(let i=0;i<6;i++){ const ph=(t*2+i/6)%1; c.strokeStyle=`rgba(200,240,255,${0.8-ph*0.5})`; c.lineWidth=1; c.beginPath(); c.moveTo(p.x-1+i,p.y-H+4); c.lineTo(p.x-3+i*1.3,p.y-H+4+ph*(H-6)); c.stroke(); } if(L>=3){ ellipse(c,p.x-8,p.y-6,5,3,'#2f8a3a'); ellipse(c,p.x-10,p.y-10,4,3,'#3fa54a'); } }
    break; }
  case 'wc':{ shadowRect(c,x,y,1,1); const col=L===1?'#2f6fc0':L===2?'#e9e4d8':'#e8b923'; const f=box(c,x+0.15,y+0.15,0.7,0.7,0,30,col); const q=windowS(c,f.S,0.2,0.8,0.0,0.8,shade(col,-0.25)); const hp=q(0.5,0.65); c.fillStyle='#fff'; c.beginPath(); c.moveTo(hp.x,hp.y+1.5); c.bezierCurveTo(hp.x-3,hp.y-1,hp.x-1.5,hp.y-3,hp.x,hp.y-1.5); c.bezierCurveTo(hp.x+1.5,hp.y-3,hp.x+3,hp.y-1,hp.x,hp.y+1.5); c.fill(); if(L===1) box(c,x+0.12,y+0.12,0.76,0.76,30,3,'#ddd'); else roof(c,x+0.1,y+0.1,0.8,0.8,30,7,L===3?'#ffd23f':'#7a4a3a'); break; }
  case 'kiosk':{ shadowRect(c,x,y,w,h); if(L===1){ const f=box(c,x+0.6,y+0.6,0.8,0.7,0,34,'#d8302f'); windowS(c,f.S,0.1,0.9,0.35,0.9,'#ffe9a8'); const q=windowS(c,f.E,0.2,0.8,0.3,0.6,'#222'); ellipse(c,iso(x+1,y+1.3).x,iso(x+1,y+1.3).y-12,1.5,1.5,'#4f4'); sign(c,iso(x+1,y+1).x,iso(x+1,y+1).y-44,'SNACKS','#d8302f'); }
    else if(L===2){ const f=box(c,x+0.1,y+0.2,1.8,1.4,0,26,'#f2e6c8'); windowS(c,f.S,0.08,0.92,0.35,0.85,'#3a2a20'); roof(c,x+0.05,y+0.15,1.9,1.5,26,8,'#d8302f'); // Markise gestreift
      const a=iso(x+0.05,y+1.65), b2=iso(x+1.95,y+1.65); for(let i=0;i<8;i++){ const u0=i/8,u1=(i+1)/8; poly(c,[{x:a.x+(b2.x-a.x)*u0,y:a.y+(b2.y-a.y)*u0-26},{x:a.x+(b2.x-a.x)*u1,y:a.y+(b2.y-a.y)*u1-26},{x:a.x+(b2.x-a.x)*u1+3,y:a.y+(b2.y-a.y)*u1-17},{x:a.x+(b2.x-a.x)*u0+3,y:a.y+(b2.y-a.y)*u0-17}],i%2?'#fff':'#d8302f','rgba(0,0,0,0.25)',0.5); }
      box(c,x+0.1,y+1.6,1.8,0.25,0,10,'#b5412f'); puff(c,iso(x+0.6,y+0.6).x,iso(x+0.6,y+0.6).y-36,t,3); sign(c,iso(x+1.5,y+1).x,iso(x+1.5,y+1).y-46,'POMMES SCHRANKE','#ffd23f','#b5412f',6); }
    else { const f=box(c,x+0.05,y+0.1,1.9,1.5,0,32,'#3a2f5a'); windowS(c,f.S,0.05,0.95,0.3,0.85,'#ffcf6a',true); windowS(c,f.E,0.1,0.9,0.3,0.85,'#ffcf6a',true); box(c,x+0.05,y+0.1,1.9,1.5,32,4,'#ff3fa8'); box(c,x+0.05,y+1.6,1.9,0.3,0,11,'#5a2f6a');
      const m=iso(x+1,y+0.8); c.save(); c.shadowColor='#ff3fd8'; c.shadowBlur=10; sign(c,m.x,m.y-46,'CURRY-PALAST',(Math.floor(t*2)%2)?'#ff3fa8':'#e8209a','#fff',8); c.restore(); puff(c,iso(x+0.4,y+0.4).x,iso(x+0.4,y+0.4).y-40,t,3); }
    break; }
  case 'eis':{ const p=iso(x+0.5,y+0.6); ellipse(c,p.x,p.y,13,5,'rgba(0,15,35,0.25)'); const f=box(c,x+0.2,y+0.25,0.6,0.5,4,16,L===3?'#ff9ad5':'#f4f0e6'); windowS(c,f.S,0.1,0.9,0.4,0.9,'#7fd3ff'); ellipse(c,iso(x+0.25,y+0.75).x,iso(x+0.25,y+0.75).y-3,3,3,'#333'); ellipse(c,iso(x+0.8,y+0.75).x,iso(x+0.8,y+0.75).y-3,3,3,'#333'); umbrella(c,iso(x+0.5,y+0.5),34,14,L===3?['#ff5fa8','#fff']:['#ffd23f','#ff6b6b'],t);
    const cp=iso(x+0.5,y+0.5); c.fillStyle='#d9a441'; c.beginPath(); c.moveTo(cp.x-3,cp.y-22); c.lineTo(cp.x+3,cp.y-22); c.lineTo(cp.x,cp.y-14); c.fill(); ellipse(c,cp.x,cp.y-24,3.4,3,'#ff9ad5'); break; }
  case 'bar':{ shadowRect(c,x,y,w,h); box(c,x+0.2,y+0.2,1.6,1.6,0,14,'#8a5a2b'); box(c,x+0.2,y+1.5,1.6,0.3,0,16,'#6b4a2a'); for(const [ux,uy] of [[0.25,0.25],[1.75,0.25],[0.25,1.75],[1.75,1.75]]) pole(c,iso(x+ux,y+uy),34,'#6b4a2a',2);
    roof(c,x-0.05,y-0.05,2.1,2.1,34,14,L>=2?'#d9b45a':'#c9a24a',false); for(let i=0;i<5;i++){ const p=iso(x+0.4+i*0.3,y+1.95); ellipse(c,p.x,p.y-8,2,1,'#444'); c.fillStyle='#555'; c.fillRect(p.x-0.5,p.y-8,1,8); } if(L>=3){ for(let i=0;i<8;i++){ const p=iso(x+i/4,y+2); ellipse(c,p.x,p.y-34,1.4,1.4,['#ff5','#f5f','#5ff','#f55'][(i+Math.floor(t*3))%4]); } } sign(c,iso(x+1,y+1).x,iso(x+1,y+1).y-56,L===3?'TIKI-LOUNGE':'BAR','#2f8a3a'); break; }
  case 'filter':{ const p=iso(x+0.5,y+0.5); shadowRect(c,x+0.1,y+0.1,0.8,0.8); const col=L===3?'#3f78a8':L===2?'#7a8a96':'#6b6f73'; box(c,x+0.12,y+0.12,0.76,0.76,0,16,col); c.strokeStyle='#c9d0d6'; c.lineWidth=2.4; c.beginPath(); c.moveTo(p.x-10,p.y-14); c.lineTo(p.x-10,p.y-26); c.lineTo(p.x+2,p.y-26); c.stroke(); ellipse(c,p.x+4,p.y-26,4,4,'#eee'); c.strokeStyle='#d33'; c.lineWidth=1; const a=Math.sin(t*3)*0.6-0.5; c.beginPath(); c.moveTo(p.x+4,p.y-26); c.lineTo(p.x+4+Math.cos(a)*3,p.y-26+Math.sin(a)*3); c.stroke();
    if(L>=2){ c.save(); c.translate(iso(x+0.8,y+0.5).x,iso(x+0.8,y+0.5).y-9); c.rotate(t*6); c.strokeStyle='#ddd'; c.lineWidth=1.5; for(let i=0;i<3;i++){ c.rotate(2.09); c.beginPath(); c.moveTo(0,0); c.lineTo(4,0); c.stroke(); } c.restore(); } if(L===3){ ellipse(c,p.x-4,p.y-18,1.6,1.6,(Math.floor(t*2)%2)?'#5f5':'#252'); } break; }
  case 'turm':{ const p=iso(x+0.5,y+0.5); ellipse(c,p.x,p.y,12,5,'rgba(0,15,35,0.25)'); const H=L===1?22:L===2?32:40; const col=L===3?'#d8302f':'#f4f4f4';
    for(const [ux,uy] of [[0.2,0.2],[0.8,0.2],[0.2,0.8],[0.8,0.8]]){ const q=iso(x+ux,y+uy); pole(c,q,H,L===3?'#b5412f':'#e8e8e8',2.2); }
    c.strokeStyle='rgba(120,120,120,0.8)'; c.lineWidth=1; const a1=iso(x+0.2,y+0.8),a2=iso(x+0.8,y+0.8); c.beginPath(); c.moveTo(a1.x,a1.y); c.lineTo(a2.x,a2.y-H*0.6); c.moveTo(a2.x,a2.y); c.lineTo(a1.x,a1.y-H*0.6); c.stroke();
    if(L===3){ box(c,x+0.1,y+0.1,0.8,0.8,H,14,'#d8302f',{top:'#b5412f'}); roof(c,x+0.05,y+0.05,0.9,0.9,H+14,8,'#d8302f'); sign(c,p.x,p.y-H-2,'RETTUNG','#fff','#d8302f',5); }
    else { box(c,x+0.15,y+0.15,0.7,0.7,H,3,'#ffffff'); c.strokeStyle='#ddd'; c.lineWidth=1.5; const s1=iso(x+0.2,y+0.2); c.beginPath(); c.moveTo(s1.x,s1.y-H-3); c.lineTo(s1.x,s1.y-H-12); c.stroke(); if(L===2) umbrella(c,P(p,0,0),H+22,12,['#d8302f','#fff'],t); }
    // Bademeister sitzt oben wenn angestellt
    if(G&&G.guardsOn) { const q=P(p,-H-5); const pp={look:{skin:'#e7b48f',hair:'#3a2a1a'},staff:'bademeister',state:'stand',id:b.x*3+b.y,dir:1}; c.save(); c.translate(q.x,q.y); c.scale(0.8,0.8); c.translate(-q.x,-q.y); G.person(c,q.x,q.y,pp,t); c.restore(); }
    // Rettungsring
    const rp=iso(x+0.85,y+0.5); c.strokeStyle='#ff6b2b'; c.lineWidth=2.4; c.beginPath(); c.ellipse(rp.x+3,rp.y-H*0.45,3.6,3.6,0,0,7); c.stroke(); c.strokeStyle='#fff'; c.lineWidth=2.4; c.setLineDash([2,2.5]); c.stroke(); c.setLineDash([]); break; }
  case 'liege':{ const p=iso(x+0.5,y+0.5); if(L===1){ const ps=iso(x+0.5,y+0.5); ellipse(c,ps.x,ps.y+2,9,3.5,'rgba(0,15,35,0.25)'); box(c,x+0.25,y+0.25,0.5,0.5,6,2,'#f6f6f6'); c.save(); c.globalAlpha=1; box(c,x+0.25,y+0.25,0.08,0.5,8,10,'#f6f6f6'); c.restore(); for(const [ux,uy] of [[0.27,0.27],[0.73,0.27],[0.27,0.73],[0.73,0.73]]) pole(c,iso(x+ux,y+uy),6,'#e8e8e8',1.3); }
    else { const ps=iso(x+0.5,y+0.5); ellipse(c,ps.x,ps.y+2,14,4.5,'rgba(0,15,35,0.25)'); for(const [ux,uy] of [[0.12,0.3],[0.88,0.3],[0.12,0.7],[0.88,0.7]]) pole(c,iso(x+ux,y+uy),5,L===2?'#8a5a2b':'#eee',1.4); box(c,x+0.08,y+0.28,0.84,0.44,5,2,L===2?WOODL:'#ffffff'); box(c,x+0.08,y+0.28,0.2,0.44,7,6,L===2?WOODL:'#ffffff');
      const tc=['#ff6b6b','#4fd1c5','#ffd23f','#9b7bff','#ff9ad5'][(b.x+b.y)%5]; c.save(); planeTx(c,x+0.1,y+0.32,7.5); c.fillStyle=tc; c.fillRect(0.05,0,0.75,0.36); c.fillStyle='rgba(255,255,255,0.5)'; for(let i=0;i<3;i++) c.fillRect(0.1+i*0.25,0,0.06,0.36); c.restore();
      if(L===3 && !b.noUmb) umbrella(c,iso(x+0.15,y+0.15),36,16,['#ff6b2b','#fff','#2f6fc0'],t); }
    break; }
  case 'bank':{ const ps=iso(x+0.5,y+0.5); ellipse(c,ps.x,ps.y+2,13,4,'rgba(0,15,35,0.22)'); const col=L===3?'#2f2f35':WOOD; for(const [ux,uy] of [[0.15,0.4],[0.85,0.4],[0.15,0.65],[0.85,0.65]]) pole(c,iso(x+ux,y+uy),7,'#555',1.3); box(c,x+0.1,y+0.35,0.8,0.35,7,2,col); box(c,x+0.1,y+0.3,0.8,0.08,9,9,col); break; }
  case 'pflanze':{ const p=iso(x+0.5,y+0.5); ellipse(c,p.x,p.y+1,9,3.5,'rgba(0,15,35,0.28)'); const pot=L===1?'#c86b3c':'#e9e4d8'; c.fillStyle=pot; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.moveTo(p.x-7,p.y-11); c.lineTo(p.x+7,p.y-11); c.lineTo(p.x+5,p.y); c.lineTo(p.x-5,p.y); c.closePath(); c.fill(); c.stroke(); ellipse(c,p.x,p.y-11,7,2.6,'#5b3a1e');
    if(L===1){ for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*0.38+Math.sin(t+i)*0.04; c.strokeStyle=i%2?'#2f8a3a':'#3fa54a'; c.lineWidth=3.5; c.lineCap='round'; c.beginPath(); c.moveTo(p.x,p.y-11); c.quadraticCurveTo(p.x+Math.cos(a)*10,p.y-11+Math.sin(a)*18,p.x+Math.cos(a)*16,p.y-11+Math.sin(a)*12+6); c.stroke(); } }
    else palm(c,P(p,-11),L===2?30:36,t,L===3); break; }
  case 'schirm':{ const p=iso(x+0.5,y+0.5); ellipse(c,p.x+4,p.y+2,18,7,'rgba(0,15,35,0.2)'); ellipse(c,p.x,p.y,4,1.6,'#999'); umbrella(c,p,L===3?42:36,L===1?16:L===2?22:24,L===3?['#f4f4f4','#e9e4d8']:['#2f6fc0','#fff','#d8302f'],t); break; }
  case 'zwerg':{ const p=iso(x+0.5,y+0.5); ellipse(c,p.x,p.y,7,3,'rgba(0,15,35,0.25)'); c.save(); c.translate(p.x,p.y); const gold=L===3; c.fillStyle=gold?'#ffd23f':'#f4f4f4'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.moveTo(-5,0); c.lineTo(-4,-11); c.lineTo(4,-11); c.lineTo(5,0); c.closePath(); c.fill(); c.stroke(); c.fillStyle=gold?'#ffe27a':'#f1c7a5'; c.beginPath(); c.arc(0,-14,3.6,0,7); c.fill(); c.stroke(); c.fillStyle=gold?'#ffd23f':'#fafafa'; c.beginPath(); c.moveTo(-3.5,-13); c.quadraticCurveTo(0,-6,3.5,-13); c.fill(); c.fillStyle=gold?'#ffb020':'#d8302f'; c.beginPath(); c.moveTo(-4,-16); c.lineTo(0,-26); c.lineTo(4,-16); c.closePath(); c.fill(); c.stroke(); if(L===2){ c.strokeStyle='#ffd23f'; c.lineWidth=1.4; c.beginPath(); c.moveTo(3,-15); c.lineTo(6,-22); c.stroke(); } c.restore(); break; }
  case 'blumen':{ const p=iso(x+0.5,y+0.5); box(c,x+0.18,y+0.18,0.64,0.64,0,7,L===3?'#e9e4d8':'#8a5a2b'); for(let i=0;i<9;i++){ const q=iso(x+0.25+0.5*hash(i,b.x),y+0.25+0.5*hash(i,b.y+3)); c.strokeStyle='#2f8a3a'; c.lineWidth=1; c.beginPath(); c.moveTo(q.x,q.y-7); c.lineTo(q.x,q.y-11); c.stroke(); ellipse(c,q.x,q.y-12,2.4,2,['#ff4f6b','#ffd23f','#ff9ad5','#ffffff','#9b7bff'][i%5]); }
    if(L===3){ c.strokeStyle='#3fa54a'; c.lineWidth=2; c.beginPath(); c.arc(p.x,p.y-10,14,Math.PI,0); c.stroke(); for(let i=0;i<7;i++){ const a=Math.PI+i/6*Math.PI; ellipse(c,p.x+Math.cos(a)*14,p.y-10+Math.sin(a)*14,2.4,2.2,'#ff4f6b'); } } break; }
  case 'kristall':{ const p=iso(x+0.5,y+0.5); const pul=0.6+0.4*Math.sin(t*2+b.x); c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(p.x,p.y-12,1,p.x,p.y-12,26); g.addColorStop(0,`rgba(89,255,233,${0.5*pul})`); g.addColorStop(1,'rgba(89,255,233,0)'); c.fillStyle=g; c.fillRect(p.x-30,p.y-40,60,50); c.restore();
    const cr=(dx,hh,col)=>{ c.fillStyle=col; c.strokeStyle='rgba(255,255,255,0.7)'; c.lineWidth=0.8; c.beginPath(); c.moveTo(p.x+dx-4,p.y); c.lineTo(p.x+dx-3,p.y-hh*0.7); c.lineTo(p.x+dx,p.y-hh); c.lineTo(p.x+dx+3,p.y-hh*0.7); c.lineTo(p.x+dx+4,p.y); c.closePath(); c.fill(); c.stroke(); };
    cr(-6,14+L*3,'#7a3bd5'); cr(5,12+L*2,'#3bd5c5'); cr(0,20+L*5,'#59ffe9'); break; }
  case 'pilz':{ const p=iso(x+0.5,y+0.5); const H=18+L*6; c.fillStyle='#e8e0f0'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.moveTo(p.x-3,p.y); c.quadraticCurveTo(p.x-5,p.y-H/2,p.x-2,p.y-H); c.lineTo(p.x+2,p.y-H); c.quadraticCurveTo(p.x+5,p.y-H/2,p.x+3,p.y); c.closePath(); c.fill(); c.stroke();
    c.save(); c.shadowColor='#ff3fd8'; c.shadowBlur=12; c.fillStyle='#c03bff'; c.beginPath(); c.ellipse(p.x,p.y-H,12+L*2,7+L,0,Math.PI,0); c.quadraticCurveTo(p.x,p.y-H+5,p.x-12-L*2,p.y-H); c.fill(); c.restore(); for(let i=0;i<5;i++) ellipse(c,p.x-8+i*4,p.y-H-3-(i%2)*2,1.4,1.1,'#59ffe9'); break; }
  case 'saeule':{ const p=iso(x+0.5,y+0.5); const H=L===3?90:60; box(c,x+0.3,y+0.3,0.4,0.4,0,H,'#f4f4ee'); c.strokeStyle='rgba(0,0,0,0.08)'; c.lineWidth=0.6; for(let i=1;i<H/6;i++){ const a=iso(x+0.3,y+0.7), b2=iso(x+0.7,y+0.7), cc=iso(x+0.7,y+0.3); c.beginPath(); c.moveTo(a.x,a.y-i*6); c.lineTo(b2.x,b2.y-i*6); c.lineTo(cc.x,cc.y-i*6); c.stroke(); }
    if(L>=2){ c.strokeStyle='#f4f4ee'; c.lineWidth=5; c.beginPath(); c.arc(p.x+16,p.y-H+8,16,Math.PI,Math.PI*1.5); c.stroke(); } break; }
  case 'sprung':{ const back=iso(x+1,y+0.3); const H=L===1?8:L===2?30:70; // Turm hinten
    if(L===1){ box(c,x+0.6,y+0.05,0.8,0.5,0,8,'#9fb9c4'); c.save(); c.translate(back.x,back.y-10); c.fillStyle='#2f6fc0'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.moveTo(-4,-2); c.lineTo(10,7); c.lineTo(14,5); c.lineTo(0,-4); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    else { box(c,x+0.55,y+0.05,0.9,0.6,0,H,L===3?'#9aa4ad':'#e9e4d8'); for(let i=1;i<=(L===3?3:1);i++){ const hh=H*i/(L===3?3:1); const s=iso(x+1,y+0.65); c.fillStyle='#2f6fc0'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.moveTo(s.x-8,s.y-hh); c.lineTo(s.x+8,s.y-hh+0); c.lineTo(s.x+12,s.y-hh+6); c.lineTo(s.x-4,s.y-hh+6); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='#ddd'; c.lineWidth=1; c.beginPath(); c.moveTo(s.x-8,s.y-hh); c.lineTo(s.x-8,s.y-hh-6); c.lineTo(s.x+8,s.y-hh-6); c.stroke(); }
      // Leiter
      const l=iso(x+1.45,y+0.4); c.strokeStyle='#c9d0d6'; c.lineWidth=1; c.beginPath(); c.moveTo(l.x,l.y); c.lineTo(l.x,l.y-H); c.moveTo(l.x+4,l.y-2); c.lineTo(l.x+4,l.y-H-2); c.stroke(); for(let k=4;k<H;k+=5){ c.beginPath(); c.moveTo(l.x,l.y-k); c.lineTo(l.x+4,l.y-k-2); c.stroke(); }
      if(L===3) sign(c,back.x,back.y-H-12,'10 m','#d8302f','#fff',6); }
    // Springer-Animation
    const cyc=(t*0.33+b.x*0.17)%1; if(b.users>0){ const s=iso(x+1,y+0.75); const hh=(L===1?10:L===2?30:70); if(cyc<0.25){ G&&G.person(c,s.x+6,s.y-hh+2,{look:G.lookAt(b.x+b.y),state:'stand',id:b.x,dir:1},t); } else if(cyc<0.5){ const u=(cyc-0.25)/0.25; const yy=s.y-hh+2+(hh+18)*u*u-12*Math.sin(u*Math.PI); c.save(); c.translate(s.x+6+u*14,yy); c.rotate(u*Math.PI*(L===3?2:1)); G&&G.person(c,0,8,{look:G.lookAt(b.x+b.y),state:'stand',id:b.x,dir:1},t); c.restore(); } else if(cyc<0.62){ const u=(cyc-0.5)/0.12; splash(c,s.x+20,s.y+22,u,L); if(u<0.1&&G) G.splashSfx(b); } }
    break; }
  case 'rutsche':{ const col=L===1?'#ffd23f':L===2?'#d8302f':'#2a2340'; const H=L===1?26:L===2?46:62; const tw=iso(x+0.45,y+0.4);
    box(c,x+0.05,y+0.05,0.8,0.8,0,H,L===3?'#3a3a4a':'#e9e4d8'); box(c,x+0.0,y+0.0,0.9,0.9,H,3,'#9aa4ad'); for(const [ux,uy] of [[0.05,0.05],[0.85,0.05]]){ const q=iso(x+ux,y+uy); c.strokeStyle='#ddd'; c.lineWidth=1.2; c.beginPath(); c.moveTo(q.x,q.y-H-3); c.lineTo(q.x,q.y-H-11); c.stroke(); }
    // Rutschbahn als Kurve ins Landebecken
    const s0=iso(x+0.9,y+0.5), s1=iso(x+2.0,y+0.8), s2=iso(x+1.6,y+2.0), s3=iso(x+1.0,y+2.6);
    const path=(cx)=>{ cx.beginPath(); cx.moveTo(s0.x,s0.y-H+2); cx.bezierCurveTo(s1.x+14,s1.y-H*0.8,s2.x+16,s2.y-H*0.25,s3.x,s3.y+4); };
    c.lineCap='round'; path(c); c.strokeStyle='rgba(0,0,0,0.35)'; c.lineWidth=13; c.stroke(); path(c); c.strokeStyle=col; c.lineWidth=11; c.stroke(); path(c); c.strokeStyle=shade(col,0.35); c.lineWidth=3; c.stroke();
    if(L===2){ path(c); c.strokeStyle='rgba(255,255,255,0.35)'; c.setLineDash([3,6]); c.lineWidth=9; c.stroke(); c.setLineDash([]); }
    if(L===3){ path(c); c.save(); c.shadowColor='#b05cff'; c.shadowBlur=10; c.strokeStyle='rgba(180,90,255,0.8)'; c.setLineDash([1.5,5]); c.lineWidth=12; c.lineDashOffset=-t*30; c.stroke(); c.restore(); c.setLineDash([]); }
    // Wasserfilm
    path(c); c.strokeStyle='rgba(200,245,255,0.55)'; c.lineWidth=2; c.setLineDash([6,10]); c.lineDashOffset=-t*60; c.stroke(); c.setLineDash([]);
    // Treppe
    const st=iso(x+0.1,y+0.85); for(let k=0;k<H;k+=6){ c.fillStyle=k%12?'#bfc6cc':'#a9b0b6'; c.fillRect(st.x-8+k*0.05,st.y-k-2,8,2); }
    // Rutscher
    if(b.users>0){ const u=(t*0.4+b.x*0.11)%1; if(u<0.85){ const v=u/0.85; const bz=(a,b1,c1,d,v)=>{ const m=1-v; return m*m*m*a+3*m*m*v*b1+3*m*v*v*c1+v*v*v*d; }; const px=bz(s0.x,s1.x+14,s2.x+16,s3.x,v), py=bz(s0.y-H+2,s1.y-H*0.8,s2.y-H*0.25,s3.y+4,v); G&&G.person(c,px,py+3,{look:G.lookAt(b.x*5+b.y),state:'stand',id:b.y,dir:-1},t); } else splash(c,s3.x,s3.y+6,(u-0.85)/0.15,2); }
    if(L===3) sign(c,tw.x,tw.y-H-16,'BLACK HOLE','#2a2340','#c08bff',6); break; }
  case 'wellen':{ const m=iso(x+b.w/2,y+0.05); box(c,x+1.5,y-0.05,2,0.3,0,22,'#9aa4ad'); sign(c,m.x,m.y-28,L===3?'TSUNAMI':'WELLENBAD','#2f6fc0'); break; }
  case 'eiswasser':{ const p=iso(x+0.5,y+0.5); ellipse(c,p.x,p.y+2,16,6,'rgba(0,15,35,0.25)');
    if(L===1){ // Holzbottich
      c.fillStyle='#8a5a2b'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.ellipse(p.x,p.y-2,15,7,0,0,Math.PI); c.lineTo(p.x-15,p.y-16); c.ellipse(p.x,p.y-16,15,7,0,Math.PI,0,true); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='#5b3a1e'; for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(p.x+i*6,p.y-16+Math.abs(i)*0.5+6); c.lineTo(p.x+i*6,p.y+4-Math.abs(i)); c.stroke(); } c.strokeStyle='#9aa4ad'; c.lineWidth=1.6; c.beginPath(); c.ellipse(p.x,p.y-6,15,7,0,0,Math.PI); c.stroke();
      ellipse(c,p.x,p.y-16,15,7,'#5b3a1e'); water(c,ellipsePts(p.x,p.y-15,13,6),t,{cold:true,seed:b.x}); }
    else { const col=L===3?'#d7f1ff':'#bfc6cc'; box(c,x+0.08,y+0.08,0.84,0.84,0,10,col); const a=iso(x+0.2,y+0.2),b2=iso(x+0.8,y+0.2),cc=iso(x+0.8,y+0.8),dd=iso(x+0.2,y+0.8); poly(c,[P(a,-10),P(b2,-10),P(cc,-10),P(dd,-10)],'#2a5a7a'); water(c,[P(a,-8),P(b2,-8),P(cc,-8),P(dd,-8)],t,{cold:true,seed:b.y});
      if(L===3){ for(let i=0;i<4;i++){ const q=iso(x+0.1+i*0.25,y+0.05); c.fillStyle='rgba(230,248,255,0.95)'; c.beginPath(); c.moveTo(q.x-3,q.y-10); c.lineTo(q.x,q.y-22-i%2*6); c.lineTo(q.x+3,q.y-10); c.fill(); } } }
    for(let i=0;i<4;i++){ const q={x:p.x-7+i*5+Math.sin(t+i)*1.2,y:p.y-(L===1?15:9)+Math.cos(t*1.3+i)}; c.fillStyle='rgba(240,252,255,0.95)'; c.strokeStyle='rgba(120,180,210,0.9)'; c.lineWidth=0.6; c.fillRect(q.x-2,q.y-2,4,3); c.strokeRect(q.x-2,q.y-2,4,3); }
    puff(c,p.x,p.y-12,t*0.6,3,'rgba(225,245,255,'); sign(c,p.x,p.y-34,'EISWASSER 3 °C','#3a8ad5','#fff',5); break; }
  case 'whirl':{ const p=iso(x+1,y+1); ellipse(c,p.x,p.y+4,34,15,'rgba(0,15,35,0.25)'); const rim=L===3?'#ffd23f':'#e9e4d8';
    c.fillStyle=shade(rim,-0.25); c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.ellipse(p.x,p.y,30,14,0,0,Math.PI); c.lineTo(p.x-30,p.y-8); c.ellipse(p.x,p.y-8,30,14,0,Math.PI,0,true); c.closePath(); c.fill(); c.stroke(); ellipse(c,p.x,p.y-8,30,14,rim); ellipse(c,p.x,p.y-8,25,11,'#2a5a7a');
    water(c,ellipsePts(p.x,p.y-7,24,10.5),t,{whirl:true,neon:W.alien,seed:b.x}); if(L===3){ for(let i=0;i<10;i++){ const ph=(t*0.7+i/10)%1; ellipse(c,p.x-15+hash(i,2)*30,p.y-8-ph*22,1.2,1.2,`rgba(255,230,120,${1-ph})`); } } puff(c,p.x,p.y-12,t*0.5,2,'rgba(240,248,255,'); break; }
  case 'sauna':{ shadowRect(c,x,y,w,h); const H=L===1?26:L===2?30:34; const f=box(c,x+0.1,y+0.1,1.8,1.8,0,H,L===3?'#7a4a22':WOOD); // Balken
    c.strokeStyle='rgba(60,30,10,0.45)'; c.lineWidth=0.8; for(let k=4;k<H;k+=4){ for(const F of [f.S,f.E]){ const [p0,p1]=F; c.beginPath(); c.moveTo(p0.x,p0.y-k); c.lineTo(p1.x,p1.y-k); c.stroke(); } }
    windowS(c,f.S,0.12,0.38,0.3,0.6,'#ffb347',true); const dq=windowS(c,f.S,0.55,0.85,0.0,0.75,'#5b3a1e'); windowS(c,f.E,0.3,0.6,0.35,0.65,'#ffb347',true);
    roof(c,x+0.0,y+0.0,2,2,H,14,L===3?'#3a2a20':'#6b4a2a'); const ch=iso(x+0.6,y+0.6); box(c,x+0.5,y+0.5,0.25,0.25,H+4,16,'#6b6f73'); puff(c,ch.x,ch.y-H-22,t,4,'rgba(235,235,240,');
    const m=iso(x+1,y+1); sign(c,m.x,m.y-H-34,L===1?'SAUNA 80°':L===2?'SAUNA 90° · AUFGUSS':'AUFGUSS-TEMPEL 100°','#7a2a1a','#ffd23f',6);
    if(G&&G.aufguss&&L>=2&&Math.sin(t*0.7)>0.6) puff(c,iso(x+1.9,y+1.2).x,iso(x+1.9,y+1.2).y-20,t*2,3,'rgba(255,255,255,');
    break; }
  case 'dampf':{ shadowRect(c,x,y,w,h); const p=iso(x+1,y+1); const f=box(c,x+0.15,y+0.15,1.7,1.7,0,18,'#e9e4d8'); c.fillStyle=L===3?'#3a8a7a':'#9fd3e0'; c.strokeStyle=OL; c.lineWidth=0.8; c.beginPath(); c.ellipse(p.x,p.y-18,27,13,0,Math.PI,0); c.bezierCurveTo(p.x+27,p.y-42,p.x-27,p.y-42,p.x-27,p.y-18); c.fill(); c.stroke();
    c.fillStyle='rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(p.x-8,p.y-30,7,4,-0.4,0,7); c.fill(); windowS(c,f.S,0.4,0.65,0.0,0.85,'#cfefff'); puff(c,p.x,p.y-40,t*0.7,5,'rgba(255,255,255,'); sign(c,p.x,p.y-52,L===3?'HAMAM':'DAMPFBAD','#3a8a7a','#fff',6); break; }
  case 'ruhe':{ const a=iso(x,y); // Raum mit zwei Rückwänden
    const fl=[iso(x,y),iso(x+2,y),iso(x+2,y+2),iso(x,y+2)]; poly(c,fl,'#c99359','rgba(0,0,0,0.3)'); box(c,x,y,2,0.12,0,30,'#e8d9bf'); box(c,x,y,0.12,2,0,30,'#dccbaa');
    const wq=iso(x+1,y+0.06); windowS(c,[iso(x+0.3,y+0.12),iso(x+1.7,y+0.12),P(iso(x+1.7,y+0.12),-30),P(iso(x+0.3,y+0.12),-30)],0.1,0.9,0.35,0.85,'#9fe3ff');
    for(let i=0;i<2;i++){ const lx=x+0.35+i*0.85; drawTall(c,{type:'liege',x:lx-0.1,y:y+0.95,w:1,h:1,lvl:L>=2?3:2,noUmb:true},t,W,null); }
    if(L>=3){ const k=iso(x+0.2,y+1.6); box(c,x+0.12,y+1.3,0.3,0.6,0,22,'#8a8a8a'); ellipse(c,k.x+6,k.y-8,4,3,`rgba(255,${150+Math.sin(t*8)*40|0},40,0.95)`); }
    const pl=iso(x+1.8,y+0.35); ellipse(c,pl.x,pl.y-8,6,4,'#3fa54a'); sign(c,iso(x+1,y).x,iso(x+1,y).y-38,'RUHERAUM · PSST!','#5a4a8a','#fff',6); break; }
  }
  if(b.broken){ const m=iso(x+w/2,y+h/2); puff(c,m.x,m.y-18,t,3,'rgba(70,70,70,'); }
}
function ellipsePts(cx,cy,rx,ry){ const a=[]; for(let i=0;i<20;i++){ const t=i/20*Math.PI*2; a.push({x:cx+Math.cos(t)*rx,y:cy+Math.sin(t)*ry}); } return a; }
export function splash(c,x,y,u,L=1){ const n=8+L*3; for(let i=0;i<n;i++){ const a=-Math.PI*(0.1+0.8*hash(i,3)); const v=(10+L*6)*(0.5+hash(i,7)); const px=x+Math.cos(a)*v*u, py=y+Math.sin(a)*v*u*1.4+u*u*20; ellipse(c,px,py,1.6,1.6,`rgba(230,250,255,${1-u})`); } c.strokeStyle=`rgba(255,255,255,${0.8*(1-u)})`; c.lineWidth=1.4; c.beginPath(); c.ellipse(x,y,6+u*16,3+u*7,0,0,7); c.stroke(); }

export function thumb(cv,type,lvl,W){ const c=cv.getContext('2d'); const B=BUILD[type]; const [w,h]=B.size; const dpr=cv.width/cv.clientWidth||2;
  c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height);
  const span=(w+h)*TW/2, tall=(w+h)*TH/2+92; const s=Math.min(cv.width/(span+12), cv.height/(tall+6))*1.0;
  c.setTransform(s,0,0,s,cv.width/2-((w-h)*TW/4)*s, cv.height-((w+h)*TH/2+4)*s);
  const fake={type,x:0,y:0,w,h,lvl,q:1,users:0};
  // Bodenplatte
  const fl=[iso(0,0),iso(w,0),iso(w,h),iso(0,h)]; poly(c,fl,W?W.floor[0]:'#cfe3ea','rgba(0,0,0,0.2)');
  drawFlat(c,fake,1.3,W||{},null); const sp=BK.buildingSprite(type,lvl,w,h,type==='schirm'&&W?W.id:'',1.6,true); if(sp){ c.imageSmoothingEnabled=false; const o=iso(0,0); BK.draw(c,sp,o.x,o.y); overlay(c,fake,1.3,W||{},null); } else if(sp===null) drawTall(c,fake,1.3,W||{},null);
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
  case 'turm':{ const H=L===1?1.0:L===2?1.6:2.1; if(G&&G.guardsOn){ const q=up(iso(x+0.45,y+0.5),H+0.06); G.person(c,q.x,q.y,{look:{skin:'#d9a37c',hair:'#3a2a1a'},staff:'bademeister',state:'stand',id:b.x*3+b.y,dir:1},t); } break; }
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
  case 'sprung':{ const Hh=(L===1?0.35:L===2?1.1:2.6); const cyc=(t*0.33+b.x*0.17)%1; if(b.users>0&&G){ const s=up(iso(x+1,y+1.3),Hh+0.05); const look=G.lookAt(b.x+b.y);
      if(cyc<0.25) G.person(c,s.x,s.y,{look,state:'stand',id:b.x,dir:1},t);
      else if(cyc<0.5){ const u=(cyc-0.25)/0.25; const drop=Hh*U+20; const yy=s.y+drop*u*u-14*Math.sin(u*Math.PI); c.save(); c.translate(s.x+u*16,yy); c.rotate(u*Math.PI*(L===3?2:1)); G.person(c,0,10,{look,state:'stand',pose:'bomb',id:b.x,dir:1},t); c.restore(); }
      else if(cyc<0.62){ splash(c,s.x+16,s.y+Hh*U+20,(cyc-0.5)/0.12,L); } } break; }
  case 'rutsche':{ const H=L===1?0.8:L===2?1.4:2.0; if(L===3){ const q=up(iso(x+0.4,y+0.4),H+0.55); c.save(); c.globalCompositeOperation='lighter'; c.translate(q.x,q.y); c.rotate(t*2); for(let i=0;i<6;i++){ c.rotate(Math.PI/3); ellipse(c,12,0,3,1.5,'rgba(255,63,216,0.6)'); } c.restore(); }
    if(b.users>0&&G){ const u=(t*0.4+b.x*0.11)%1; const at=(v)=>{ const X=0.45+Math.sin(v*Math.PI*(L===3?2:1))*0.6*v+v*0.6, Y=H*(1-v)+0.18+0.12, Z=0.6+v*1.9; const p=iso(x+X,y+Z); return {x:p.x,y:p.y-Y*U}; };
      if(u<0.85){ const v=u/0.85; const p=at(v); G.person(c,p.x,p.y,{look:G.lookAt(b.x*5+b.y),state:'stand',pose:'sit',id:b.y,dir:1},t); } else { const p=at(1); splash(c,p.x,p.y+10,(u-0.85)/0.15,2); } } break; }
  }
  if(b.broken){ const m=iso(x+w/2,y+h/2); puff(c,m.x,m.y-28,t,3,'rgba(70,70,70,'); }
}
