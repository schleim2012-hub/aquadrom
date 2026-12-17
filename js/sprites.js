// Aquadrom 1.3 – gemalte High-Detail-Assets: Gebäude, Figuren, Porträts, Hintergründe
import { iso, ellipse, bubble, hash, puff, star } from './art.js';
import * as FB from './figbake.js';
const IM={}; let loaded=0, total=0; const waiters=[];
export const CAST=['daemonin','kumpel','zombie','teufel','oma','tentakel','touri','cyborg'];
export const STAFF_CAST=['bademeister','putzfrau','hausmeister'];
const BT=['kasse','umkleide','kiosk','dusche','wc','sauna','dampf','eiswasser','whirl','rutsche','sprung','turm','liege','schirm','pflanze','eis','bar','ruhe','bank','filter','dusche_s','zwerg','blumen','kristall','pilz','saeule','robot'];
function ld(key,src){ total++; const im=new Image(); im.onload=()=>{ IM[key]=im; done(); }; im.onerror=()=>done(); im.src=src; }
function done(){ loaded++; if(loaded>=total) while(waiters.length) waiters.shift()(); }
export function preload(){ if(total) return ready(); for(const t of BT) ld('b_'+t,'art/b_'+t+'.webp');
  for(const id of CAST){ ld('c_'+id,'art/c_'+id+'.webp'); ld('p_'+id,'art/p_'+id+'.webp'); } ld('c_daemonin_fkk','art/c_daemonin_fkk.webp'); ld('c_oma_fkk','art/c_oma_fkk.webp');
  for(const id of STAFF_CAST){ ld('c_'+id,'art/s_'+id+'.webp'); ld('p_'+id,'art/p_'+id+'.webp'); } ld('c_spanner','art/c_spanner.webp'); ld('p_spanner','art/p_spanner.webp'); ld('p_kalle','art/p_kalle.webp');
  for(const b of ['dream','sunset','alien','summer']) ld('bg_'+b,'art/bg_'+b+'.jpg'); return ready(); }
export function ready(){ return new Promise(r=>{ if(loaded>=total) r(); else waiters.push(r); }); }
export function img(k){ return IM[k]; }
export function hasPaint(type){ return !!IM['b_'+type]; }

// ---------- Figuren ----------
const H0={daemonin:660,kumpel:664,zombie:658,teufel:677,oma:590,tentakel:649,touri:643,cyborg:628,bademeister:650,putzfrau:626,hausmeister:638,spanner:649};
const HIP={daemonin:0.56,kumpel:0.56,zombie:0.57,teufel:0.8,oma:0.6,tentakel:0.6,touri:0.6,cyborg:0.56,bademeister:0.58,putzfrau:0.77,hausmeister:0.6,spanner:0.78};
export const BODY_H=50;
const NEW15=['handtuch','boxjunge','meckeroma','pruefer','influencer','buergermeister','rentner','erna','vereinj','vereinm','papa','mama','kindj','kindm','surfsascha','touristin','strandopa','teenie','marco','broesel'];
export function castId(v){ if(!v) return 'kumpel'; if(v.staff) return v.staff==='security'?'kalle':(STAFF_CAST.includes(v.staff)||v.staff==='kioskler'||v.staff==='aufguss')?v.staff:'hausmeister'; const g=v.gid||(v.look&&v.look.id); if(CAST.includes(g)||NEW15.includes(g)||(g&&g.startsWith&&g.startsWith('u_'))) return g; const NORM=['kumpel','oma','touri','rentner','erna','papa','mama','vereinj','vereinm']; return NORM[((v.id||0)*7+3)%NORM.length]; }
export function charH(id){ return BODY_H*(H0[id]||650)/655; }
function cimg(id,fkk){ return (fkk&&IM['c_'+id+'_fkk'])||IM['c_'+id]; }
// Tönung (Sonnenbrand/Kälte/Schreck) – gecachte Varianten
const tintC=new Map();
function tinted(im,col,a){ const k=im.src+col+a; let t=tintC.get(k); if(t) return t; t=document.createElement('canvas'); t.width=im.width; t.height=im.height; const x=t.getContext('2d'); x.drawImage(im,0,0); x.globalCompositeOperation='source-atop'; x.globalAlpha=a; x.fillStyle=col; x.fillRect(0,0,t.width,t.height); tintC.set(k,t); return t; }
// o: {pose, t, ph, mirror, fkk, scale, shake, tint:[col,a], alpha, seed, shadow, lean}
// 1.4: alle Figuren laufen über die PS2-3D-Bäckerei (4 Blickrichtungen); 2D-Gemälde nur noch als Notfall ohne WebGL
const POSE2ANIM={walk:'walk',stand:'stand',sit:'sit',bomb:'bomb',swim:'swim',tub:'tub',peek:'peek'};
export function drawChar(c,id,x,y,o={}){ if(FB.bakeOK()){ const anim=o.anim||POSE2ANIM[o.pose]||'stand'; const dir=o.dir!=null?o.dir:(o.mirror?1:0); const xx=o.shake?x+Math.sin((o.t||0)*55+(o.seed||0))*o.shake:x;
    const r=FB.draw(c,id,xx,y,{anim,dir,t:o.t,ph:o.ph,fkk:o.fkk?FB.fkkMode(id):null,scale:o.scale,alpha:o.alpha,tint:o.tint,seed:o.seed,v:o.v,lift:o.lift,shift:o.shift}); const H=FB.figH(id,o.scale||1); return r?{W:r.W,H,top:r.top}:{W:20,H}; }
  return drawChar2D(c,id,x,y,o); }
const PORT={}; export function setPortrait(id,cv){ if(cv) PORT[id]=cv; else delete PORT[id]; }
// 1.5: Porträts der echten 3D-Figuren (offline gerendert)
export async function loadPortraits15(){ try{ const r=await fetch('art/figs/portraits.json'); if(!r.ok) return; const m=await r.json(); const im=await new Promise(res=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.src='art/figs/portraits.webp'; }); if(!im) return;
  for(const id in m.ids){ const k=m.ids[id]; const c=document.createElement('canvas'); c.width=m.w; c.height=m.h; c.getContext('2d').drawImage(im,(k%6)*m.w,Math.floor(k/6)*m.h,m.w,m.h,0,0,m.w,m.h); if(!PORT[id]) PORT[id]=c; } }catch(e){ console.warn('portraits',e); } }
export function drawChar2D(c,id,x,y,o={}){ let im=cimg(id,o.fkk); if(!im) return false; if(o.tint) im=tinted(im,o.tint[0],o.tint[1]);
  const iw=im.width, ih=im.height; const H=charH(id)*(o.scale||1), k=H/ih, W=iw*k; const t=o.t||0, ph=o.ph||0, pose=o.pose||'stand', seed=o.seed||0;
  let bob=0, sq=1, rot=o.lean||0; const hip=HIP[id]||0.58;
  if(pose==='walk'){ const s=Math.sin(ph*7.5); bob=Math.abs(s)*H*0.035; sq=1+0.02*Math.cos(ph*15); rot+=s*0.03; }
  else if(pose==='stand'){ sq=1+0.014*Math.sin(t*2.1+seed); rot+=Math.sin(t*0.6+seed*1.7)*0.018; }
  else if(pose==='peek'){ bob=Math.max(0,Math.sin(t*1.6+seed))*H*0.05; rot+=0.05+Math.sin(t*1.6+seed)*0.04; }
  if(o.shake) x+=Math.sin(t*55+seed)*o.shake;
  if(o.shadow!==false&&pose!=='swim'&&pose!=='tub'){ const g=c.createRadialGradient(x,y,1,x,y,W*0.55); g.addColorStop(0,'rgba(10,8,30,0.42)'); g.addColorStop(1,'rgba(10,8,30,0)'); c.save(); c.translate(x,y); c.scale(1,0.36); c.translate(-x,-y); c.fillStyle=g; c.fillRect(x-W*0.6,y-W*0.6,W*1.2,W*1.2); c.restore(); }
  const sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true; c.save(); if(o.alpha!=null) c.globalAlpha*=o.alpha;
  c.translate(x,y-bob); if(rot) c.rotate(rot); c.scale(o.mirror?-1:1,sq);
  if(pose==='walk'||pose==='sit'||pose==='bomb'){ const hy=ih*hip; // Oberkörper
    if(pose==='bomb'){ c.scale(1.05,0.7); }
    c.drawImage(im,0,0,iw,hy+1,-W/2,-H,W,hy*k+1);
    if(pose==='walk'){ for(let i=0;i<2;i++){ const s=Math.sin(ph*7.5+i*Math.PI); const lift=Math.max(0,s); c.save(); c.translate((i?W/4:-W/4),-H+hy*k); c.transform(1,0,s*0.16,1-lift*0.12,0,0); c.drawImage(im,i*iw/2,hy,iw/2,ih-hy,-W/4,0,W/2,(ih-hy)*k); c.restore(); } }
    else { c.save(); c.translate(0,-H+hy*k); c.transform(1,0,0.5,pose==='bomb'?0.3:0.38,0,0); c.drawImage(im,0,hy,iw,ih-hy,-W/2,0,W,(ih-hy)*k); c.restore(); }
  } else if(pose==='swim'||pose==='tub'){ const cut=o.cut||0.34; // nur Kopf/Schultern über Wasser
    c.save(); c.beginPath(); c.rect(-W,-H*cut-H*0.2,W*2,H*cut+H*0.2); c.clip(); c.drawImage(im,-W/2,-H*cut,W,H); c.restore();
    c.save(); c.beginPath(); c.rect(-W,0,W*2,H*0.5); c.clip(); c.globalAlpha*=0.22; c.drawImage(tinted(im,'#1a8fb0',0.55),-W/2,-H*cut,W,H); c.restore();
  } else c.drawImage(im,-W/2,-H,W,H);
  c.restore(); c.imageSmoothingEnabled=sm; return {W,H}; }
// Liegen auf der Liege: Figur auf die Liegefläche projiziert
export function drawLying(c,id,b,o={}){ const im=cimg(id,o.fkk); if(!im) return false; const t=o.t||0; const iw=im.width, ih=im.height;
  const r=b._r; const cx=r?r.x+r.w*0.5:iso(b.x+0.5,b.y+0.5).x, cy=r?r.y+r.h*0.5:iso(b.x+0.5,b.y+0.5).y;
  const P0={x:cx+16,y:cy-22}, P1={x:cx-17,y:cy+5}; const L=Math.hypot(P1.x-P0.x,P1.y-P0.y); const Wd=L*iw/ih*1.05; const ux=0.89*Wd, uy=0.45*Wd;
  const flip=o.flip?-1:1; c.save(); const sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true;
  c.transform(flip*ux/iw,flip*uy/iw,(P1.x-P0.x)/ih,(P1.y-P0.y)/ih,P0.x,P0.y); c.drawImage(im,-iw/2,0); c.imageSmoothingEnabled=sm; c.restore(); return {x:(P0.x+P1.x)/2,y:(P0.y+P1.y)/2}; }
export function portrait(id){ return PORT[id]||IM['p_'+id]; }

// ---------- kleine gemalte Icons (Laune, Essen, Reaktionen) ----------
export function icon(c,kind,x,y,s=1,t=0){ c.save(); c.translate(x,y); c.scale(s,s); c.lineJoin='round';
  const R=(col,w=1)=>{ c.strokeStyle=col; c.lineWidth=w; c.stroke(); };
  c.fillStyle='rgba(255,255,255,0.96)'; c.beginPath(); c.arc(0,0,7.5,0,7); c.fill(); R('rgba(40,20,60,0.75)',1.1); c.beginPath(); c.moveTo(-2,6.5); c.lineTo(0,10); c.lineTo(2.5,6.5); c.fillStyle='rgba(255,255,255,0.96)'; c.fill();
  if(kind==='happy'||kind==='sun'||kind==='wave'){ c.fillStyle=kind==='sun'?'#ffcf3f':'#ffd23f'; c.beginPath(); c.arc(0,0,5,0,7); c.fill(); R('#a8641a',0.6); c.fillStyle='#4a2a10'; c.fillRect(-2.2,-1.8,1.1,1.6); c.fillRect(1.1,-1.8,1.1,1.6); c.beginPath(); c.arc(0,0.6,2.4,0.2,Math.PI-0.2); R('#4a2a10',0.8); if(kind==='sun'){ c.fillStyle='#222'; c.fillRect(-3.6,-2.4,7.2,1.6); } if(kind==='wave'){ c.save(); c.translate(5,-5); c.rotate(Math.sin(t*10)*0.5); c.fillStyle='#f1c7a5'; c.beginPath(); c.ellipse(0,0,1.8,2.6,0,0,7); c.fill(); R('#8a5a3a',0.5); c.restore(); } }
  else if(kind==='angry'||kind==='igitt'){ c.fillStyle=kind==='igitt'?'#9bd15a':'#ff6a4a'; c.beginPath(); c.arc(0,0,5,0,7); c.fill(); R('rgba(60,30,10,0.6)',0.6); c.fillStyle='#2a1a10'; c.fillRect(-2.4,-1.5,1.2,1.4); c.fillRect(1.2,-1.5,1.2,1.4); c.beginPath(); c.moveTo(-2.2,2.6); c.quadraticCurveTo(0,0.6,2.2,2.6); R('#2a1a10',0.8); if(kind==='igitt'){ c.fillStyle='#ff6fa0'; c.beginPath(); c.ellipse(0.8,3.2,1,1.4,0,0,7); c.fill(); } }
  else if(kind==='scared'){ c.fillStyle='#bfe6ff'; c.beginPath(); c.arc(0,0,5,0,7); c.fill(); R('#3a6a9a',0.6); c.fillStyle='#fff'; c.beginPath(); c.arc(-1.8,-1,1.4,0,7); c.arc(1.8,-1,1.4,0,7); c.fill(); c.fillStyle='#111'; c.fillRect(-2.1,-1.3,0.8,0.8); c.fillRect(1.5,-1.3,0.8,0.8); c.beginPath(); c.ellipse(0,2.4,1.2,1.6,0,0,7); c.fillStyle='#4a1a1a'; c.fill(); }
  else if(kind==='fries'){ c.fillStyle='#ffd23f'; for(let i=0;i<5;i++) c.fillRect(-3.2+i*1.5,-5+(i%2),1.1,5); c.fillStyle='#e0302f'; c.beginPath(); c.moveTo(-4,-1); c.lineTo(4,-1); c.lineTo(3,4.5); c.lineTo(-3,4.5); c.closePath(); c.fill(); c.fillStyle='#fff'; c.fillRect(-1,1,2,1.6); }
  else if(kind==='ice'){ c.fillStyle='#d79a4a'; c.beginPath(); c.moveTo(-2.6,0); c.lineTo(2.6,0); c.lineTo(0,5.5); c.closePath(); c.fill(); c.fillStyle='#ff9ad5'; c.beginPath(); c.arc(0,-1.5,3,0,7); c.fill(); c.fillStyle='#bff6e0'; c.beginPath(); c.arc(1.2,-3.6,2,0,7); c.fill(); }
  else if(kind==='drink'){ c.fillStyle='rgba(255,140,60,0.9)'; c.beginPath(); c.moveTo(-3.6,-3); c.lineTo(3.6,-3); c.lineTo(0.6,1.2); c.lineTo(-0.6,1.2); c.closePath(); c.fill(); c.fillStyle='#fff'; c.fillRect(-0.4,1.2,0.8,3); c.fillRect(-2,4,4,0.8); c.fillStyle='#59ffe9'; c.fillRect(1.2,-6,0.7,4); c.fillStyle='#ff3fd8'; c.beginPath(); c.arc(-2.4,-3.6,1.3,0,7); c.fill(); }
  else if(kind==='sweat'){ c.fillStyle='#ff8a5a'; c.beginPath(); c.arc(0,0,5,0,7); c.fill(); for(let i=0;i<3;i++){ const yy=-3+((t*6+i*2)%7); c.fillStyle='#7fd8ff'; c.beginPath(); c.ellipse(-3+i*3,yy,0.9,1.4,0,0,7); c.fill(); } }
  else if(kind==='brrr'){ c.fillStyle='#9fe3ff'; c.beginPath(); c.arc(0,0,5,0,7); c.fill(); R('#3a7aa8',0.6); c.strokeStyle='#fff'; c.lineWidth=0.8; for(let i=0;i<3;i++){ const a=i*Math.PI/3; c.beginPath(); c.moveTo(Math.cos(a)*3.6,Math.sin(a)*3.6); c.lineTo(-Math.cos(a)*3.6,-Math.sin(a)*3.6); c.stroke(); } }
  else if(kind==='zzz'){ c.fillStyle='#7a5ad8'; c.font='bold 7px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('z',-1.5,1); c.font='bold 5px sans-serif'; c.fillText('z',2.5,-2.5); }
  else if(kind==='heart'){ c.fillStyle='#ff3f8a'; c.beginPath(); c.moveTo(0,4); c.bezierCurveTo(-6,0,-3,-5,0,-2); c.bezierCurveTo(3,-5,6,0,0,4); c.fill(); }
  else if(kind==='alarm'){ c.fillStyle='#ff3b3b'; c.font='bold 10px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('!',0,0.5); }
  c.restore(); }

// ---------- Gebäude ----------
// f: Breite relativ zur Grundfläche; ax/ay: Ankerpunkt im Raster (Anteil der Fläche); base: eigene Grundbreite
const PB={ kasse:{f:1.12}, umkleide:{f:1.1}, kiosk:{f:1.05}, dusche:{f:0.95}, wc:{f:0.78}, sauna:{f:1.08}, dampf:{f:1.06}, eiswasser:{f:1.0}, whirl:{f:1.1},
  rutsche:{f:1.05,ay:0.24,bw:2.4}, sprung:{f:1.05,ay:0.2,bw:2.2}, turm:{f:0.95}, liege:{f:1.02}, schirm:{f:1.05}, pflanze:{f:0.98}, eis:{f:0.95}, bar:{f:1.08}, ruhe:{f:1.06},
  bank:{f:0.95}, filter:{f:0.95}, dusche_s:{f:0.98}, zwerg:{f:0.62}, blumen:{f:0.9}, kristall:{f:0.98}, pilz:{f:1.12}, saeule:{f:0.78} };
const lvlC=new Map();
function lvlImg(type,L,world){ const im=IM['b_'+type]; const key=type+L+world; let cv=lvlC.get(key); if(cv) return cv; cv=document.createElement('canvas'); const pad=24; cv.width=im.width+pad*2; cv.height=im.height+pad*2; const x=cv.getContext('2d');
  const glow=(col,blur,a)=>{ const g=document.createElement('canvas'); g.width=cv.width; g.height=cv.height; const gx=g.getContext('2d'); gx.filter=`blur(${blur}px)`; gx.drawImage(im,pad,pad); gx.filter='none'; gx.globalCompositeOperation='source-in'; gx.fillStyle=col; gx.fillRect(0,0,g.width,g.height); x.globalAlpha=a; x.drawImage(g,0,0); x.globalAlpha=1; };
  const neon=world==='alien'||world==='liminal';
  if(L>=3) glow(neon?'#59ffe9':'#ffd86a',10,0.85); else if(L===2) glow(neon?'#ff7ae6':'#fff0c8',6,0.45);
  const f=[]; if(L===2) f.push('saturate(1.12)'); if(L>=3) f.push('saturate(1.25) contrast(1.05) brightness(1.04)'); if(world==='alien') f.push('hue-rotate(-12deg)'); if(world==='strand') f.push('sepia(0.08)');
  x.filter=f.join(' ')||'none'; x.drawImage(im,pad,pad); x.filter='none';
  if(world==='alien'){ x.globalCompositeOperation='source-atop'; const g=x.createLinearGradient(0,0,0,cv.height); g.addColorStop(0,'rgba(120,60,220,0.16)'); g.addColorStop(1,'rgba(40,10,90,0.22)'); x.fillStyle=g; x.fillRect(0,0,cv.width,cv.height); x.globalCompositeOperation='source-over'; }
  if(world==='strand'){ x.globalCompositeOperation='source-atop'; const g=x.createLinearGradient(cv.width,0,0,cv.height); g.addColorStop(0,'rgba(255,170,80,0.18)'); g.addColorStop(1,'rgba(255,90,60,0.05)'); x.fillStyle=g; x.fillRect(0,0,cv.width,cv.height); x.globalCompositeOperation='source-over'; }
  cv._pad=pad; lvlC.set(key,cv); return cv; }
export function paintRect(b){ const im=IM['b_'+b.type]; if(!im) return null; const P=PB[b.type]||{f:1}; const L=b.lvl||1; const w=b.w, h=b.h;
  const ay=P.ay!=null?P.ay:0.5; const baseW=(P.bw!=null?P.bw:(w+h))*32; const Wd=baseW*P.f*(1+(L-1)*0.045); const k=Wd/im.width; const Hd=im.height*k;
  let cx, by; if(P.ay!=null){ const c0=(b.rot&1)?iso(b.x+w*ay,b.y+h/2):iso(b.x+w/2,b.y+h*ay); cx=c0.x; by=c0.y+baseW*0.25; } else { cx=iso(b.x+w/2,b.y+h/2).x; by=iso(b.x+w,b.y+h).y; }
  by+=Hd*0.015; return {x:cx-Wd/2,y:by-Hd,w:Wd,h:Hd,k}; }
export function drawBuilding(c,b,t,world,ghost){ const im=IM['b_'+b.type]; if(!im) return null; const r=paintRect(b); const L=b.lvl||1; b._r=r;
  // weicher Bodenschatten (Licht von links oben)
  const fp=[iso(b.x,b.y),iso(b.x+b.w,b.y),iso(b.x+b.w,b.y+b.h),iso(b.x,b.y+b.h)]; const m=iso(b.x+b.w/2,b.y+b.h/2);
  if(!ghost&&!['liege','bank'].includes(b.type)){ c.save(); const g=c.createRadialGradient(m.x+8,m.y+3,2,m.x+8,m.y+3,(b.w+b.h)*24); g.addColorStop(0,'rgba(20,10,40,0.34)'); g.addColorStop(1,'rgba(20,10,40,0)'); c.fillStyle=g; c.translate(m.x+8,m.y+3); c.scale(1,0.5); c.translate(-m.x-8,-m.y-3); c.beginPath(); c.arc(m.x+8,m.y+3,(b.w+b.h)*24,0,7); c.fill(); c.restore(); }
  const cv=lvlImg(b.type,L,world||''); const pad=cv._pad*r.k; let sway=0; if(b.type==='pflanze'||b.type==='schirm') sway=Math.sin(t*0.9+b.x*1.3)*0.012;
  const sm=c.imageSmoothingEnabled; c.imageSmoothingEnabled=true; c.save(); if(b.broken){ c.filter='grayscale(0.6) brightness(0.8)'; }
  if(b.rot&1){ const mx=r.x+r.w/2; c.translate(mx,0); c.scale(-1,1); c.translate(-mx,0); } // 1.4: gedrehte Gebäude (gemalte Assets: 2 Ansichten)
  if(sway){ c.translate(r.x+r.w/2,r.y+r.h); c.transform(1,0,sway*6,1,0,0); c.drawImage(cv,-r.w/2-pad,-r.h-pad,r.w+pad*2,r.h+pad*2); } else c.drawImage(cv,r.x-pad,r.y-pad,r.w+pad*2,r.h+pad*2);
  c.restore(); c.imageSmoothingEnabled=sm;
  if(L>=3&&!ghost){ for(let i=0;i<5;i++){ const ph=(t*0.35+hash(i,b.id||b.x))%1; const a=Math.sin(ph*Math.PI); star(c,r.x+r.w*(0.1+0.8*hash(i,(b.id||1)+9)),r.y+r.h*(0.55-ph*0.6),1.2+a*1.8,`rgba(255,246,190,${0.85*a})`); } }
  return r; }
// animierte Extras über den gemalten Gebäuden
export function paintOverlay(c,b,t,W,G){ const r=b._r; if(!r) return; const T=b.type, L=b.lvl||1; const X=(b.rot&1)?(fx)=>r.x+r.w*(1-fx):(fx)=>r.x+r.w*fx, Y=(fy)=>r.y+r.h*fy;
  switch(T){
  case 'sauna': puff(c,X(0.6),Y(0.06),t,5,'rgba(240,240,245,'); if(L>=3){ c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(X(0.45),Y(0.62),2,X(0.45),Y(0.62),r.w*0.4); g.addColorStop(0,`rgba(255,150,60,${0.3+0.1*Math.sin(t*3)})`); g.addColorStop(1,'rgba(255,150,60,0)'); c.fillStyle=g; c.fillRect(r.x,r.y,r.w,r.h); c.restore(); } break;
  case 'dampf': puff(c,X(0.5),Y(0.08),t*0.7,6,'rgba(255,255,255,'); for(let i=0;i<3;i++) puff(c,X(0.2+i*0.3),Y(0.55),t*0.5+i,2,'rgba(230,255,250,'); break;
  case 'kiosk': if(L>=1){ puff(c,X(0.72),Y(0.18),t,3,'rgba(255,250,235,'); } break;
  case 'eis': { const p={x:X(0.42),y:Y(0.08)}; for(let i=0;i<3;i++){ const ph=(t*0.8+i/3)%1; star(c,p.x+Math.sin(i*2+t)*6,p.y-ph*10,1.4*(1-ph)+0.4,`rgba(255,200,240,${1-ph})`); } break; }
  case 'dusche': case 'dusche_s': { const sx=T==='dusche'?X(0.5):X(0.6), sy=T==='dusche'?Y(0.2):Y(0.12), ey=T==='dusche'?Y(0.78):Y(0.5); for(let i=0;i<8;i++){ const ph=(t*2.2+i/8)%1; c.strokeStyle=`rgba(210,245,255,${0.85-ph*0.6})`; c.lineWidth=0.9; c.beginPath(); c.moveTo(sx-4+i,sy+ph*(ey-sy)*0.2); c.lineTo(sx-6+i*1.5,sy+(ey-sy)*Math.min(1,ph+0.3)); c.stroke(); } break; }
  case 'whirl': { const cx=X(0.5), cy=Y(0.42); for(let i=0;i<16;i++){ const ph=((t*0.9+hash(i,b.x))%1+1)%1; const px=cx+(hash(i,3)-0.5)*r.w*0.55, py=cy+(hash(i,5)-0.5)*r.h*0.18-ph*4; c.strokeStyle=`rgba(255,255,255,${0.8*(1-ph)})`; c.lineWidth=0.8; c.beginPath(); c.arc(px,py,1+ph*2.2,0,7); c.stroke(); } puff(c,cx,cy-6,t*0.5,3,'rgba(240,248,255,'); if(L===3){ for(let i=0;i<10;i++){ const ph=(t*0.7+i/10)%1; ellipse(c,cx-15+hash(i,2)*30,cy-6-ph*22,1.2,1.2,`rgba(255,230,120,${1-ph})`); } } break; }
  case 'eiswasser': { const cx=X(0.5), cy=Y(0.3); for(let i=0;i<4;i++){ const q={x:cx-8+i*5+Math.sin(t+i)*1.2,y:cy+Math.cos(t*1.3+i)}; c.fillStyle='rgba(240,252,255,0.95)'; c.strokeStyle='rgba(120,180,210,0.9)'; c.lineWidth=0.6; c.fillRect(q.x-2,q.y-2,4,3); c.strokeRect(q.x-2,q.y-2,4,3); } puff(c,cx,cy-5,t*0.6,3,'rgba(225,245,255,'); break; }
  case 'turm': if(G&&G.guardsOn){ drawChar(c,'bademeister',X(0.55),Y(0.46),{t,pose:'stand',seed:b.x,scale:0.8,shadow:false}); } break;
  case 'kristall': case 'pilz': { const p={x:X(0.5),y:Y(T==='pilz'?0.25:0.4)}; const pul=0.6+0.4*Math.sin(t*2+b.x); c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(p.x,p.y,1,p.x,p.y,r.w*0.7); const col=T==='pilz'?'255,63,216':'89,255,233'; g.addColorStop(0,`rgba(${col},${0.4*pul})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.fillRect(p.x-r.w,p.y-r.w,r.w*2,r.w*2); c.restore(); break; }
  case 'filter': { if(Math.sin(t*2+b.x)>0.4) puff(c,X(0.3),Y(0.2),t*1.5,2,'rgba(220,235,255,'); break; }
  case 'pflanze': if(L===3){ for(let i=0;i<8;i++){ const on=(Math.floor(t*3)+i)%2; ellipse(c,X(0.3+0.4*hash(i,7)),Y(0.1+0.45*hash(i,8)),1.4,1.4,on?['#ff5','#f5f','#5ff'][i%3]:'rgba(80,80,80,0.6)'); } } break;
  case 'kasse': if(L===3){ for(let i=0;i<6;i++){ if((Math.floor(t*4)+i)%2) ellipse(c,X(0.15+i*0.14),Y(0.12),1.8,1.8,'rgba(255,246,160,0.95)'); } } break;
  case 'sprung':{ const Hh=L===1?0.55:L===2?0.42:0.3; const cyc=(t*0.33+b.x*0.17)%1; if(b.users>0&&G){ const s={x:X(0.86),y:Y(Hh)}; const id=G.lookAt(b.x+b.y); const pool=(b.rot&1)?iso(b.x+b.w*0.68,b.y+b.h/2):iso(b.x+b.w/2,b.y+b.h*0.68);
      if(cyc<0.25) drawChar(c,id,s.x,s.y,{t,pose:'stand',seed:b.x,shadow:false,scale:0.9,fkk:G.fkk});
      else if(cyc<0.5){ const u=(cyc-0.25)/0.25; const px=s.x+(pool.x-s.x)*u, py=s.y+(pool.y-s.y)*u*u-18*Math.sin(u*Math.PI); c.save(); c.translate(px,py); c.rotate(u*Math.PI*(L===3?2:1)); drawChar(c,id,0,10,{t,pose:'bomb',shadow:false,scale:0.9,fkk:G.fkk}); c.restore(); }
      else if(cyc<0.66){ splashBig(c,pool.x,pool.y+4,(cyc-0.5)/0.16,L); } } break; }
  case 'rutsche':{ if(L===3){ c.save(); c.globalCompositeOperation='lighter'; c.translate(X(0.55),Y(0.08)); c.rotate(t*2); for(let i=0;i<6;i++){ c.rotate(Math.PI/3); ellipse(c,12,0,3,1.5,'rgba(255,63,216,0.6)'); } c.restore(); }
    if(b.users>0&&G){ const u=(t*0.4+b.x*0.11)%1; const id=G.lookAt(b.x*5+b.y); const pool=(b.rot&1)?iso(b.x+b.w*0.78,b.y+b.h/2):iso(b.x+b.w/2,b.y+b.h*0.78);
      const path=(v)=>{ const turns=1.6; const a=v*turns*Math.PI*2; const cx=X(0.42), top=Y(0.14), bot=Y(0.86); return {x:cx+Math.cos(a)*r.w*0.24*(1-v*0.2),y:top+(bot-top)*v+Math.sin(a)*r.h*0.05}; };
      if(u<0.8){ const p=path(u/0.8); drawChar(c,id,p.x,p.y+6,{t,pose:'sit',shadow:false,scale:0.75,fkk:G.fkk}); } else if(u<0.9){ const v=(u-0.8)/0.1; const a=path(1); drawChar(c,id,a.x+(pool.x-a.x)*v,a.y+(pool.y-a.y)*v,{t,pose:'sit',shadow:false,scale:0.75,fkk:G.fkk}); } else splashBig(c,pool.x,pool.y,(u-0.9)/0.1,2); } break; }
  }
  if(b.broken){ puff(c,X(0.5),Y(0.2),t,3,'rgba(70,70,70,'); }
}
export function splashBig(c,x,y,u,L=1){ const n=12+L*4; for(let i=0;i<n;i++){ const a=-Math.PI*(0.08+0.84*hash(i,3)); const v=(12+L*7)*(0.5+hash(i,7)); const px=x+Math.cos(a)*v*u, py=y+Math.sin(a)*v*u*1.5+u*u*24; ellipse(c,px,py,1.8*(1-u*0.5),1.8*(1-u*0.5),`rgba(235,252,255,${1-u})`); }
  for(let k=0;k<3;k++){ const uu=Math.max(0,u-k*0.15); c.strokeStyle=`rgba(255,255,255,${0.85*(1-uu)})`; c.lineWidth=1.4-k*0.3; c.beginPath(); c.ellipse(x,y,6+uu*(20+k*6),3+uu*(8+k*3),0,0,7); c.stroke(); } }
// Hintergrund je Welt (Parallaxe)
export function backdrop(c,id,W,H,camx,camy,t){ const k=id==='hallenbad'||id==='liminal'?'bg_dream':id==='strand'?'bg_sunset':id==='alien'?'bg_alien':'bg_summer'; const im=IM[k]; if(!im) return false;
  const crop=k==='bg_summer'?0.62:1; const sw=im.width, sh=im.height*crop; const s=Math.max(W/sw,H/sh)*1.12; const dw=sw*s, dh=sh*s; const ox=-(dw-W)/2-((camx||0)*0.02)%Math.max(1,(dw-W)/2), oy=-(dh-H)/2-((camy||0)*0.015)%Math.max(1,(dh-H)/2);
  c.drawImage(im,0,0,sw,sh,ox,oy,dw,dh); return true; }
