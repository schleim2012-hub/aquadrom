// Aquadrom – Simulation & isometrische Ansicht
import { TW,TH,iso,poly,shade,mix,ellipse,bubble,badge,litter,puff,hash,rr,planeTx,star,box,isoPat,wallPat,texPoly } from './art.js';
import * as SP from './sprites.js';
import { T2, cvTex } from './retro.js';
import { drawFlat,poolArea,hasBasin,splash,overlay } from './buildings.js';
import * as BK from './bake.js';
import { WORLDS,BUILD,STAFF,GUESTS,VISITOR_LINES,SPANNER_LINES,KICK_LINES,EVENTS,buildTime,XP_SEC } from './data.js';
import * as FB from './figbake.js';
import { customGuests,customGuest } from './figstore.js';
import { startRect,S,save,cur,worldDef,landRect,count,nid,needXp,landCost,maxLand,today,newDay } from './state.js';
import { sfx } from './audio.js';
import { customFor } from './custom.js';
import * as V20 from './view20.js';
import * as SL from './slide20.js';

// 1.5: Erweiterungs-Haken für die Module (Spaß-Mechaniken, Events, Ego, Duell)
export const HOOK={tick:[],draw:[],screen:[],tap:[],fee:null,weight:null,kick:null,dirt:null,staffSpeed:null,wages:null,finish:[],arrive:[],figs:[]};
export const G={ cam:{x:0,y:0,z:1.3}, vis:[], staff:[], spanners:[], fx:[], acc:[], t:0, sel:null, build:null, event:null, nextEvent:120, spawnT:2, spannerT:25, ui:{}, paused:false, dpr:1, W:0, H:0, floorDirty:true };
const R=Math.random, pick=a=>a[(R()*a.length)|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
let cv,c,floorCv,floorInfo=null, occ=null, wd=null;
G.lookAt=(i)=>{ const pool=GUESTS.filter(g=>g.lvl<=S.level); return (pool.length?pool:GUESTS)[Math.abs(i*7)%(pool.length||GUESTS.length)].id; };
G.person=(c,x,y,p,t)=>SP.drawChar(c,SP.castId(p),x,y,{t,pose:p.pose==='sit'?'sit':p.pose==='bomb'?'bomb':(p.state==='walk'?'walk':'stand'),ph:p.phase||0,dir:p.fd??(p.dir<0?1:0),seed:p.id||0});
G.splashSfx=(b)=>{ if(R()<0.5) sfx('splash',0.6); };

export function initGame(canvas){ cv=canvas; c=cv.getContext('2d'); G.v20=!window.__no20&&V20.init20(); floorCv=document.createElement('canvas'); resize(); window.addEventListener('resize',resize); setupInput(); enterWorld(S.world,true); }
export function resize(){ const D=window.devicePixelRatio||1; G.dpr=Math.min(D,G.dprCap||2); G.W=cv.clientWidth; G.H=cv.clientHeight; cv.width=Math.round(G.W*G.dpr); cv.height=Math.round(G.H*G.dpr); c.imageSmoothingEnabled=false; G.floorDirty=true; }
export function enterWorld(id,first){ S.world=id; wd=worldDef(id); for(const b of S.worlds[id].b){ if(b.buildEnd&&b.buildEnd<=Date.now()){ delete b.buildEnd; delete b.buildStart; } } G.vis=[]; G.spanners=[]; G.fx=[]; G.acc=[]; G.sel=null; G.build=null; G.event=null; G.floorDirty=true; rebuildOcc(); syncStaff(); fitCam(); G.spawnT=1; G.spannerT=60+R()*60;
  // Startbesetzung, damit es sofort wuselt
  const n=Math.min(maxVisitors(), 3+Math.floor(maxVisitors()*0.4)); if(isOpen()) for(let i=0;i<n;i++) spawnVisitor(true);
  G.ui.world&&G.ui.world(); }
export function W(){ return cur(); }
export function WD(){ return wd; }
export function land(){ return landRect(wd,cur().land,cur().s20); }
export function isOpen(W=cur()){ return W.open!==false; }
export function entrance(){ const [x0,,,y1]=startRect(wd,cur().s20); return {x:x0+2,y:y1-1}; }
export function zMin(){ return G.W<G.H?0.27:0.42; }
export function fitCam(){ let [x0,y0,x1,y1]=land(); if(G.v20){ x0-=1.1; y0-=1.1; x1+=0.4; y1+=0.4; } const a=iso(x0,y0),b=iso(x1,y0),cc=iso(x1,y1),d=iso(x0,y1); const minx=Math.min(a.x,d.x), maxx=Math.max(b.x,cc.x), miny=a.y-60, maxy=cc.y+10;
  const z=Math.min((G.W-40)/(maxx-minx),(G.H-110)/(maxy-miny)); G.cam.z=clamp(z,zMin(),2.2); G.cam.x=(minx+maxx)/2; G.cam.y=(miny+maxy)/2-12/G.cam.z; }

// ---------- Belegung & Wege ----------
export function rebuildOcc(){ occ=[]; for(let y=0;y<wd.gh;y++){ occ.push(new Array(wd.gw).fill(0)); } for(const b of cur().b){ if(BUILD[b.type].floorItem) continue; for(let yy=b.y;yy<b.y+b.h;yy++) for(let xx=b.x;xx<b.x+b.w;xx++) if(occ[yy]&&xx<wd.gw) occ[yy][xx]=b.id; if(b.slide) for(const c of SL.tilesOf(b)) if(occ[c.y]&&c.x>=0&&c.x<wd.gw) occ[c.y][c.x]=b.id; } G.floorDirty=true; }
function inLand(x,y){ const [x0,y0,x1,y1]=land(); return x>=x0&&y>=y0&&x<x1&&y<y1; }
function walk(x,y){ return inLand(x,y)&&!occ[y][x]; }
function bfs(sx,sy){ const [x0,y0,x1,y1]=land(); const seen=new Set([sx+','+sy]); const q=[[sx,sy]]; while(q.length){ const [x,y]=q.shift(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx,ny=y+dy,k=nx+','+ny; if(!seen.has(k)&&walk(nx,ny)){ seen.add(k); q.push([nx,ny]); } } } return seen; }
function astar(sx,sy,tx,ty){ if(sx===tx&&sy===ty) return []; const key=(x,y)=>y*wd.gw+x; const open=[[sx,sy,0,Math.abs(tx-sx)+Math.abs(ty-sy)]]; const came=new Map(), gs=new Map([[key(sx,sy),0]]); let it=0;
  while(open.length&&it++<3000){ let bi=0; for(let i=1;i<open.length;i++) if(open[i][3]<open[bi][3]) bi=i; const [x,y,g]=open.splice(bi,1)[0];
    if(x===tx&&y===ty){ const path=[]; let k=key(x,y); while(came.has(k)){ path.unshift({x:k%wd.gw+0.5,y:Math.floor(k/wd.gw)+0.5}); k=came.get(k); } return path; }
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx,ny=y+dy; if(!(walk(nx,ny)||(nx===tx&&ny===ty))) continue; const k=key(nx,ny), ng=g+1; if(ng<(gs.get(k)??1e9)){ gs.set(k,ng); came.set(k,key(x,y)); open.push([nx,ny,ng,ng+Math.abs(tx-nx)+Math.abs(ty-ny)]); } } }
  return null; }
function access(b){ const out=[]; const add=(x,y)=>{ if(walk(x,y)) out.push({x,y}); }; for(let x=b.x;x<b.x+b.w;x++){ add(x,b.y-1); add(x,b.y+b.h); } for(let y=b.y;y<b.y+b.h;y++){ add(b.x-1,y); add(b.x+b.w,y); } return out; }
export function bsize(type,rot=0){ const [w,h]=BUILD[type].size; return (rot&1)?[h,w]:[w,h]; }
export function canPlace(type,x,y,ignoreId,rot=0,size){ const B=BUILD[type]; const [w,h]=size||bsize(type,rot); const e=entrance();
  for(let yy=y;yy<y+h;yy++) for(let xx=x;xx<x+w;xx++){ if(!inLand(xx,yy)) return 'Außerhalb deines Grundstücks'; if(occ[yy][xx]&&occ[yy][xx]!==ignoreId) return 'Da steht schon was'; if(!B.floorItem&&xx===e.x&&yy===e.y) return 'Eingang freihalten!'; if(B.floorItem){ const fb=cur().b.find(b=>b.type==='holz'&&b.x===xx&&b.y===yy); if(fb) return 'Da liegt schon Holz'; } }
  if(B.worlds&&!B.worlds.includes(S.world)) return 'Passt nicht in diese Welt';
  if(B.floorItem) return null;
  // Wege prüfen
  const save=[]; for(let yy=y;yy<y+h;yy++) for(let xx=x;xx<x+w;xx++){ save.push([xx,yy,occ[yy][xx]]); occ[yy][xx]=-1; }
  const reach=bfs(e.x,e.y); let ok=true; for(const b of cur().b){ if(BUILD[b.type].floorItem||b.id===ignoreId) continue; const ac=access(b); if(!ac.some(p=>reach.has(p.x+','+p.y))){ ok=false; break; } }
  const nb={x,y,w,h}; if(ok&&!access(nb).some(p=>reach.has(p.x+','+p.y))) ok=false;
  for(const [xx,yy,v] of save) occ[yy][xx]=v; return ok?null:'Das blockiert den Weg!'; }
export function place(type,x,y,rot=0){ const B=BUILD[type]; const err=canPlace(type,x,y,undefined,rot); if(err){ G.ui.toast&&G.ui.toast(err,'bad'); sfx('bad'); return false; }
  if(S.money<B.cost){ G.ui.toast&&G.ui.toast('Zu wenig Kohle!','bad'); sfx('bad'); return false; }
  const first=count(type)===0; S.money-=B.cost; const [bw,bh]=bsize(type,rot); const b={id:nid(),type,x,y,w:bw,h:bh,rot:rot&3,lvl:1,q:1,broken:false}; const dur=buildTime(type,first); if(dur>0){ b.buildStart=Date.now(); b.buildEnd=Date.now()+dur*1000; G.ui.toast&&G.ui.toast('Baustelle: '+B.name+' · fertig in '+fmtDur(dur),''); } cur().b.push(b); rebuildOcc(); reroute(b); addXp(Math.max(2,Math.round(B.cost/25)));
  const p=iso(x+b.w/2,y+b.h/2); floatText(p.x,p.y-20,'-'+fmt(B.cost),'#ffd23f'); sfx('build'); for(let i=0;i<10;i++) G.fx.push({k:'dust',x:p.x+(R()-0.5)*b.w*30,y:p.y+(R()-0.5)*10,t:0,vx:(R()-0.5)*20,vy:-10-R()*20});
  G.ui.refresh&&G.ui.refresh(); save(); return b; }
export function upgrade(b){ const B=BUILD[b.type]; if(b.lvl>=B.levels.length) return; const cost=B.up[b.lvl]; if(S.money<cost){ G.ui.toast('Zu wenig Kohle!','bad'); sfx('bad'); return; }
  S.money-=cost; b.lvl++; S.stats.upgrades++; addXp(Math.round(cost/20)); sfx('up'); const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-30,'⬆ '+B.levels[b.lvl-1],'#7dffb0'); for(let i=0;i<16;i++) G.fx.push({k:'spark',x:p.x,y:p.y-20,t:0,vx:(R()-0.5)*80,vy:-R()*80}); G.floorDirty=true; G.ui.refresh(); save(); }
export function sell(b){ const B=BUILD[b.type]; if(B.noSell) return; if(b.slide&&b.slide.land){ const lb=cur().b.find(x=>x.id===b.slide.land); if(lb) cur().b=cur().b.filter(x=>x!==lb); } const val=Math.round((B.cost+B.up.slice(1,b.lvl).reduce((a,v)=>a+v,0))*0.5); S.money+=val; cur().b=cur().b.filter(x=>x!==b); for(const v of G.vis) if(v.target===b.id){ v.target=null; v.state='walk'; v.path=[]; v.hide=false; leaveSoon(v); } rebuildOcc(); G.sel=null; sfx('cash'); G.ui.refresh(); save(); }
function capBase(b){ const B=BUILD[b.type]; const c=B.cap||0; if(!B.pool||!b.w) return c; const [w0,h0]=B.size; return c*Math.max(1,(b.w*b.h)/(w0*h0)); }

// ---------- 2.0 Rutschen-Baukasten ----------
export function slideAddSeg(b,k){ if(!b.slide) b.slide={segs:[],land:null}; if(b.slide.land){ G.ui.toast('Erst das Landebecken entfernen','bad'); sfx('bad'); return false; } if(b.slide.segs.length>=24){ G.ui.toast('Länger geht nicht','bad'); return false; }
  const n=SL.layout(b).next; const err=canPlace('muell',n.x,n.y); if(err){ G.ui.toast(err,'bad'); sfx('bad'); return false; } const cost=SL.SEG_COST*(b.lvl||1); if(S.money<cost){ G.ui.toast('Zu wenig Kohle!','bad'); sfx('bad'); return false; }
  S.money-=cost; b.slide.segs.push(k); rebuildOcc(); reroute(b); sfx('build'); const p=iso(n.x+0.5,n.y+0.5); floatText(p.x,p.y-20,'-'+fmt(cost),'#ff8a8a'); save(); return true; }
export function slideRemoveSeg(b){ if(!b.slide) return false; if(b.slide.land){ const lb=cur().b.find(x=>x.id===b.slide.land); if(lb) cur().b=cur().b.filter(x=>x!==lb); b.slide.land=null; S.money+=300; } else if(b.slide.segs.length){ b.slide.segs.pop(); S.money+=Math.round(SL.SEG_COST*(b.lvl||1)*0.5); } else return false; rebuildOcc(); G.floorDirty=true; sfx('click'); save(); return true; }
export function slideAddLand(b){ if(!b.slide) b.slide={segs:[],land:null}; if(b.slide.land) return false; const L=SL.layout(b); if(L.h>SL.LAND_MAX){ G.ui.toast('Noch '+(L.h-1).toFixed(1).replace('.',',')+' m zu hoch – mehr Gefälle einbauen!','bad'); sfx('bad'); return false; }
  if(S.money<600){ G.ui.toast('Zu wenig Kohle!','bad'); sfx('bad'); return false; } let pos=null, last=''; for(const c of SL.landCandidates(b)){ const e=canPlace('rlande',c.x,c.y); if(!e){ pos=c; break; } last=e; } if(!pos){ G.ui.toast(last||'Kein Platz fürs Landebecken','bad'); sfx('bad'); return false; }
  S.money-=600; const lb={id:nid(),type:'rlande',x:pos.x,y:pos.y,w:2,h:2,rot:0,lvl:1,q:1,broken:false,parent:b.id}; cur().b.push(lb); b.slide.land=lb.id; rebuildOcc(); reroute(lb); G.floorDirty=true; sfx('win'); G.ui.toast('🛝 Rutsche fertig! Die Gäste stehen schon an.','good'); save(); return true; }
// 2.0: Becken vergrößern/verkleinern (Rand wird aus dem Zellraster neu gebaut)
export const RESIZABLE=['becken_k','becken','kinder','wellen'];
export function tileCost(b){ const B=BUILD[b.type]; const [w0,h0]=B.size; return Math.max(20,Math.round(B.cost/(w0*h0)*0.8)); }
export function resizePool(b,dir,grow){ if(!RESIZABLE.includes(b.type)) return false; let x=b.x,y=b.y,w=b.w,h=b.h; const d=grow?1:-1; if(dir==='w'){ x-=d; w+=d; } else if(dir==='e') w+=d; else if(dir==='n'){ y-=d; h+=d; } else if(dir==='s') h+=d;
  if(w<2||h<2){ G.ui.toast('Kleiner geht nicht','bad'); sfx('bad'); return false; } if(w>14||h>14){ G.ui.toast('Größer geht nicht','bad'); sfx('bad'); return false; }
  const added=w*h-b.w*b.h; const cost=added>0?added*tileCost(b):0; if(grow){ const err=canPlace(b.type,x,y,b.id,b.rot||0,[w,h]); if(err){ G.ui.toast(err,'bad'); sfx('bad'); return false; } if(S.money<cost){ G.ui.toast('Zu wenig Kohle! ('+fmt(cost)+')','bad'); sfx('bad'); return false; } S.money-=cost; } else { S.money+=Math.round(-added*tileCost(b)*0.5); }
  b.x=x; b.y=y; b.w=w; b.h=h; delete b._r; rebuildOcc(); reroute(b); G.floorDirty=true; sfx(grow?'build':'click'); const p=iso(b.x+b.w/2,b.y+b.h/2); if(grow&&cost) floatText(p.x,p.y-20,'-'+fmt(cost),'#ff8a8a'); save(); return true; }
export function moveB(b,x,y){ const err=canPlace(b.type,x,y,b.id,b.rot||0); if(err){ G.ui.toast(err,'bad'); return false; } b.x=x; b.y=y; delete b._r; rebuildOcc(); reroute(b); save(); return true; }
// 1.4: Drehen in 90°-Schritten (Grundfläche tauscht bei 90/270°)
export function rotateB(b){ const nr=((b.rot||0)+1)&3; const err=canPlace(b.type,b.x,b.y,b.id,nr); if(err){ G.ui.toast('Drehen geht hier nicht: '+err,'bad'); sfx('bad'); return false; } const [w,h]=bsize(b.type,nr); b.rot=nr; b.w=w; b.h=h; delete b._r; rebuildOcc(); reroute(b); sfx('click'); save(); return true; }
// 1.4: Baustellen
export function building(b){ return !!(b&&b.buildEnd&&b.buildEnd>Date.now()); }
export function buildLeft(b){ return b&&b.buildEnd?Math.max(0,(b.buildEnd-Date.now())/1000):0; }
export function fmtDur(s){ s=Math.ceil(s); const m=Math.floor(s/60), r=s%60; return m?(m+':'+String(r).padStart(2,'0')+' min'):(r+' s'); }
export function boostCost(b){ return Math.ceil(buildLeft(b)/XP_SEC); }
export function boostBuild(b){ const need=boostCost(b); if(need<=0) return 0; const use=Math.min(need,Math.floor(S.bxp||0)); if(use<=0){ G.ui.toast('Keine Tages-XP übrig – die gibt’s mit der Tagesbilanz!','bad'); sfx('bad'); return 0; }
  S.bxp-=use; if(use>=need) b.buildEnd=Date.now()-1; else b.buildEnd-=use*XP_SEC*1000; sfx('up'); const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-40,'⚡ -'+use+' Tages-XP','#59ffe9'); for(let i=0;i<14;i++) G.fx.push({k:'spark',x:p.x,y:p.y-30,t:0,vx:(R()-0.5)*90,vy:-R()*90}); checkBuilds(); save(); return use; }
function checkBuilds(){ const now=Date.now(); for(const b of cur().b){ if(b.buildEnd&&b.buildEnd<=now){ delete b.buildEnd; delete b.buildStart; delete b._r; const B=BUILD[b.type]; const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-46,'Fertig: '+B.name+'!','#7dffb0'); sfx('level'); for(let i=0;i<22;i++) G.fx.push({k:'spark',x:p.x+(R()-0.5)*b.w*30,y:p.y-20-R()*30,t:0,vx:(R()-0.5)*110,vy:-30-R()*90}); for(let i=0;i<10;i++) G.fx.push({k:'dust',x:p.x+(R()-0.5)*b.w*30,y:p.y+(R()-0.5)*10,t:0,vx:(R()-0.5)*30,vy:-8-R()*14}); addXp(Math.max(2,Math.round(B.cost/40))); if(S.day) S.day.built++; G.ui.toast&&G.ui.toast('Fertig gebaut: '+B.name+'!','good'); G.ui.refresh&&G.ui.refresh(); save(); } } }
// 1.4: Tagesbilanz
export function dayScore(d){ const clean=d.dirtN?clamp(100-(d.dirtSum/d.dirtN)*7,0,100):100; const sat=d.moodN?clamp(d.moodSum/d.moodN,0,100):clamp(S.rep,0,100); const rep=clamp(S.rep,0,100);
  const overall=Math.round(clean*0.25+sat*0.35+rep*0.2+Math.min(100,d.visitors*1.2)*0.2); const stars=clamp(Math.round(overall/20),1,5);
  const xp=Math.round(Math.min(500,d.visitors*0.8+d.kicks*4+d.cleans*1.5+d.built*6+clean*0.4+Math.max(0,sat-40)*0.8+d.income/150)); return {clean:Math.round(clean),sat:Math.round(sat),rep:Math.round(rep),overall,stars,xp}; }
export function dayRollover(){ if(!S.day) S.day=newDay(); if(S.day.date===today()) return null; const old=S.day; const sc=dayScore(old); S.bxp=(S.bxp||0)+sc.xp; S.day=newDay(); if(HOOK.roll) HOOK.roll(old); save(); return {d:old,sc}; }
function reroute(nb){ for(const p of [...G.vis,...G.staff]){ if(p.hide||p.state==='swim'||p.state==='tub'||p.state==='lie'||p.state==='sit'||p.swim) continue; const fx=Math.floor(p.gx), fy=Math.floor(p.gy); if(occ[fy]&&occ[fy][fx]&&nb&&occ[fy][fx]===nb.id){ const ac=access(nb); if(ac.length){ let best=ac[0],bd=1e9; for(const q of ac){ const d=Math.hypot(q.x+0.5-p.gx,q.y+0.5-p.gy); if(d<bd){ bd=d; best=q; } } p.gx=best.x+0.5; p.gy=best.y+0.5; } }
  if(p.path&&p.path.length&&p.path.some(n=>{ const o=occ[Math.floor(n.y)]&&occ[Math.floor(n.y)][Math.floor(n.x)]; return o&&o>0&&!(p.target&&o===p.target); })){ const last=p.path[p.path.length-1]; if(!goTo(p,Math.floor(last.x),Math.floor(last.y))){ p.path=[]; } } } }
export function buyLand(){ const W=cur(); if(W.land>=maxLand(wd,cur().s20)) return; const cost=landCost(wd,W.land); if(S.money<cost){ G.ui.toast('Zu wenig Kohle für die Erweiterung!','bad'); sfx('bad'); return; } S.money-=cost; W.land++; rebuildOcc(); sfx('build'); addXp(Math.round(cost/30)); G.ui.toast('Grundstück erweitert! Mehr Platz für Unsinn.','good'); G.ui.refresh(); save(); }

// ---------- Geld & XP ----------
export function fmt(n){ n=Math.round(n); return n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace('.',',')+' Mio':n.toLocaleString('de-DE'); }
export function earn(n,x,y,silent){ n=Math.round(n); if(!n) return; S.money+=n; S.stats.earned+=n; if(S.day) S.day.income+=n; G.incomeAcc=(G.incomeAcc||0)+n; if(x!==undefined&&!silent) floatText(x,y,'+'+fmt(n),'#ffd23f'); }
export function addXp(n){ S.xp+=Math.round(n); let up=false; while(S.xp>=needXp(S.level)){ S.xp-=needXp(S.level); S.level++; up=true; } if(up){ sfx('level'); G.ui.levelUp&&G.ui.levelUp(S.level); } }
export function floatText(x,y,text,col){ G.fx.push({k:'txt',x,y,text,col,t:0}); }

// ---------- Kapazität ----------
export function maxVisitors(){ const W=cur(); let cap=6; for(const b of W.b){ if(building(b)) continue; const B=BUILD[b.type]; cap+=capBase(b)*0.9*(1+(b.lvl-1)*0.25); if(B.cap_bonus) cap+=B.cap_bonus*b.lvl; } return Math.round(cap*(G.event&&G.event.id==='hitze'?1.4:1)); }
export function attract(){ let a=0; for(const b of cur().b){ if(building(b)) continue; a+=BUILD[b.type].joy*(1+(b.lvl-1)*0.5); } return a; }
export function entryFee(){ const k=cur().b.find(b=>b.type==='kasse'); return wd.fee*(1+0.3*((k?k.lvl:1)-1))*(0.7+S.rep/100*0.6)*(HOOK.entryMul?HOOK.entryMul():1); }

// ---------- Besucher ----------
const LIM_OUT=['teufel','daemonin','tentakel']; // Liminal: keine Höllen-/Alien-Monster (QA: 'Stier'), dafür Büro-Zombie
function guestPool(){ const L=S.level, w=S.world; const mon=w==='alien'||w==='liminal'; return GUESTS.filter(g=>!(w==='liminal'&&LIM_OUT.includes(g.id))).filter(g=>g.lvl<=L && !(g.alien||g.okto||g.slime||g.monster)||(g.alien||g.okto||g.slime||g.monster)&&g.lvl<=L&&mon).filter(g=>!(g.ghost&&w!=='liminal')&&!(g.id==='sandburg'&&!['strand','alien'].includes(w))&&!(g.id==='surfer'&&!count('wellen'))&&g.id!=='vip').filter(g=>!g.worlds||g.worlds.includes(w)); }
function newLook(){ const pool=[...guestPool(),...customGuests()]; const ww=S.world; const weights=pool.map(g=>g.custom?1.6:g.id==='kumpel'?1.2:g.monster?(ww==='alien'?1.6:ww==='liminal'&&g.id==='zombie'?2.6:1.3):(g.w?(g.w[ww]??0.5):0.8)); let s=weights.reduce((a,b)=>a+b,0)*R(); for(let i=0;i<pool.length;i++){ s-=weights[i]; if(s<=0) return pool[i]; } return pool[0]; }
function randomize(g){ const suits=['#2a64b8','#d6362f','#ff4fa3','#14b88a','#ffd23f','#7a3e8e','#ff8a00','#111','#2fd1c5']; const skins=['#f1c7a5','#e8b58e','#c98a5c','#8d5a3b','#f3cdb0','#d9a37c']; const hairs=['#5b3a1e','#1b1b1b','#e3c36b','#7a4a22','#cfcfcf','#b5412f'];
  if(g.id!=='normalo'&&g.id!=='kind') return {...g}; return {...g, suit:pick(suits), skin:pick(skins), hair:pick(hairs)}; }
export function spawnVisitor(inside,forceG){ const e=entrance(); const g=forceG||newLook(); const look=randomize(g); const fem=g.id==='oma'||g.id==='influ'||g.id==='nixe'||g.id==='daemonin'||g.id==='wolkenfee'||(g.id==='normalo'||g.id==='kind'||g.id==='alien')&&R()<0.5;
  const v={ id:nid(), kind:'v', look, gid:g.id, fem, gx:e.x+0.5, gy:e.y+2.5, path:[{x:e.x+0.5,y:e.y+0.5}], state:'walk', phase:R()*6, dir:1, mood:65+R()*15, acts:2+((R()*4)|0), stage:'in', timer:0, last:null, said:null, seen:false };
  if(inside){ const [x0,y0,x1,y1]=land(); for(let k=0;k<30;k++){ const x=(x0+R()*(x1-x0))|0, y=(y0+R()*(y1-y0))|0; if(walk(x,y)){ v.gx=x+0.5; v.gy=y+0.5; v.path=[]; v.stage='play'; break; } } }
  if(!g.custom&&!S.collection[g.id]){ S.collection[g.id]=true; G.ui.toast&&G.ui.toast('Neu im Sammelbuch: '+g.name,'gold'); sfx('sparkle'); }
  G.vis.push(v); if(v.stage==='play') nextAct(v); return v; }
// Sprechblasen gedrosselt (2.0.1): max. 3 gleichzeitig, Abstand, kürzer sichtbar
export function canSay(p,force){ if(force) return true; let n=0; const all=[...G.vis,...G.staff,...(G.spanners||[])]; for(const o of all){ if(o===p||!o.said) continue; n++; if(n>=3) return false; if(Math.hypot((o.gx||0)-(p.gx||0),(o.gy||0)-(p.gy||0))<3.2) return false; } return true; }
function say(p,text,dur=2.6,force){ if(!canSay(p,force)) return; p.said={text,t:Math.min(dur,2.1)}; }
G.spawnCustom=(id)=>{ const g=customGuest(id); if(!g) return null; const v=spawnVisitor(false,g); say(v,g.quote.replace(/[„“]/g,''),3.5); return v; };
// 1.3: Reaktionen – Müll, Spanner, Sauna-Schweiß, Liegen-Laune
function react(v,dt,W){ if(v.hide||v.drown) return; v.rT=(v.rT||0)-dt; if(v.igitt>0) v.igitt-=dt; if(v.sweat>0) v.sweat-=dt; if(v.scare>0) v.scare-=dt; if(v.moodT>0) v.moodT-=dt;
  if(v.state==='lie'){ v.flipT=(v.flipT||4+R()*6)-dt; if(v.flipT<=0){ v.flip=!v.flip; v.flipT=6+R()*8; if(R()<0.6){ v.moodIc=pick(['sun','wave','heart','zzz','happy']); v.moodT=2.5; } } }
  if(v.rT>0) return; v.rT=0.35+R()*0.3;
  if(G.spanners.length&&(v.state==='walk'||v.state==='stand'||v.state==='idle'||v.state==='lie'||v.state==='sit')){ let near=null,bd=4.2; for(const sp of G.spanners){ const d=Math.hypot(sp.gx-v.gx,sp.gy-v.gy); if(d<bd){ bd=d; near=sp; } }
    if(near){ if(!(v.scare>0)){ v.scare=1.6; v.mood-=1.5; if(R()<0.5) say(v,pick(['Iiih, ein Spanner!','Bademeister!! Da glotzt einer!','Hau ab, du Lustmolch!']),2.2); } else v.scare=Math.max(v.scare,0.5); v.scDir=near.gx-near.gy>v.gx-v.gy?-1:1; return; } }
  if(v.state==='walk'&&!(v.igittCd>performance.now())){ for(const d of W.dirt){ if(Math.hypot(d.x-v.gx,d.y-v.gy)<0.75){ v.igitt=1.3; v.igittCd=performance.now()+9000; v.mood-=2; say(v,pick(['Igitt!','Bäh, Müll!','Wer war DAS?!']),1.8); break; } } } }
function leaveSoon(v){ v.acts=0; }
// 1.4: kurz stehen bleiben, quatschen, winken
const HELLO=['Moin!','Glück auf!','Na, auch hier?','Lecker Wetter, wa?','Schicke Badehose!','Kennen wir uns?','Hömma!','Tach auch!'];
function social(v,dt){ if(v.chat){ v.chat.t-=dt; if(v.chat.t<=0||!G.vis.includes(v.chat.o)) v.chat=null; return; } if(v.cheer>0){ v.cheer-=dt; return; }
  if(v.state!=='walk'||v.stage!=='play'||v.scare>0||R()>dt*0.06) return; for(const o of G.vis){ if(o===v||o.chat||o.state!=='walk'||o.stage!=='play'||o.hide) continue; if(Math.hypot(o.gx-v.gx,o.gy-v.gy)<1.4){ const d=2.4+R()*2.2; v.chat={k:R()<0.55?'talk':'wave',t:d,o}; o.chat={k:R()<0.55?'wave':'talk',t:d,o:v}; say(v,pick(HELLO),2);  break; } } }
function chooseAct(v){ const W=cur(); const opts=[]; for(const b of W.b){ const B=BUILD[b.type]; if(!B.cap||b.broken||b.type==='kasse'||building(b)) continue; if(b.closed) continue; if(b.type==='rbau'&&!(b.slide&&b.slide.land&&cur().b.some(x=>x.id===b.slide.land))) continue; const users=b.users||0; if(users>=Math.ceil(capBase(b)*(1+(b.lvl-1)*0.25))) continue; if(b.id===v.last) continue;
    let w=B.joy*(1+(b.lvl-1)*0.4)+2; if(B.pool) w*=1.4; if(v.gid==='schwitzer'&&B.sauna) w*=4; if(v.gid==='kaltduscher'&&b.type==='eiswasser') w*=6; if(v.gid==='rentner'&&b.type==='becken') w*=5; if(v.gid==='oma'&&(b.type==='bank'||b.type==='liege')) w*=3; if(v.gid==='kind'&&(b.type==='kinder'||b.type==='rutsche'||b.type==='sprung')) w*=4; if(v.gid==='touri'&&B.cat==='essen') w*=3; if(v.gid==='surfer'&&b.type==='wellen') w*=6; if(v.gid==='influ'&&(b.type==='whirl'||b.type==='liege')) w*=3;
    if(v.sauna&&b.type==='eiswasser') w*=8; if(B.pool&&b.q<0.45) w*=0.3; if(HOOK.weight) w=HOOK.weight(v,b,B,w);
    const ac=access(b); if(!ac.length) continue; opts.push([b,w,ac]); }
  if(!opts.length) return null; let s=opts.reduce((a,o)=>a+o[1],0)*R(); for(const o of opts){ s-=o[1]; if(s<=0) return o; } return opts[0]; }
function nextAct(v){ v.hide=false; v.shower=false; if(v.acts>0&&!v.strolled&&v.stage==='play'&&R()<0.22){ v.strolled=true; const fx=Math.floor(v.gx), fy=Math.floor(v.gy); for(let k=0;k<12;k++){ const x=fx+((R()*13)|0)-6, y=fy+((R()*13)|0)-6; if(walk(x,y)&&goTo(v,x,y)){ v.target=null; return; } } }
  if(v.acts<=0){ v.stage='out'; const e=entrance(); goTo(v,e.x,e.y); return; }
  const o=chooseAct(v); if(!o){ v.mood-=8; if(R()<0.5) say(v,pick(VISITOR_LINES.full)); v.acts--; v.state='idle'; v.timer=2+R()*3; return; }
  const [b,,ac]=o; const tx=Math.floor(v.gx), ty=Math.floor(v.gy); let best=ac[0], bd=1e9; for(const p of ac){ const d=Math.abs(p.x-tx)+Math.abs(p.y-ty)+R()*1.5; if(d<bd){ bd=d; best=p; } }
  v.target=b.id; b.users=(b.users||0)+1; if(!goTo(v,best.x,best.y)){ b.users--; v.target=null; v.acts--; v.state='idle'; v.timer=1; } }
function goTo(p,tx,ty){ const sx=clamp(Math.floor(p.gx),0,wd.gw-1), sy=clamp(Math.floor(p.gy),0,wd.gh-1); const path=astar(sx,sy,tx,ty); if(!path){ return false; } p.path=path; p.state='walk'; return true; }
function findB(id){ return cur().b.find(b=>b.id===id); }
function arrive(v){ const b=findB(v.target); if(v.stage==='in'){ // Kasse
    v.stage='play'; const fee=entryFee()*(v.gid==='alien'?3:1); const e=entrance(); const p=iso(e.x+0.5,e.y+0.5); earn(fee,p.x,p.y-30); S.stats.visitors++; if(S.day) S.day.visitors++; addXp(1); if(R()<0.25) sfx('cash'); nextAct(v); return; }
  if(v.stage==='out'){ v.gone=true; S.rep=clamp(S.rep+(v.mood-62)/45,0,100); if(S.day){ S.day.moodSum+=clamp(v.mood,0,100); S.day.moodN++; } return; }
  if(!b){ v.acts--; nextAct(v); return; }
  const B=BUILD[b.type]; v.dur=6+R()*6; v.timer=0; v.act=b.type;
  if(B.pool&&!['whirl','eiswasser','sprung','rutsche'].includes(b.type)){ const [x0,y0,x1,y1]=poolArea(b); v.state='swim'; v.sx=v.gx; v.sy=v.gy; v.gx=clamp(v.gx,x0+0.15,x1-0.15); v.gy=clamp(v.gy,y0+0.15,y1-0.15); v.wp={x:x0+R()*(x1-x0),y:y0+R()*(y1-y0)}; v.dur=14+R()*16; if(R()<0.4) sfx('plop'); if(R()<0.35){ say(v,'ARSCHBOMBE!'); v.jumpT=0.75; v.jx=v.sx; v.jy=v.sy; } }
  else if(b.type==='liege'||b.type==='bank'||b.type==='strandkorb'){ v.state=b.type==='liege'?'lie':'sit'; v.gx=b.x+0.5; v.gy=b.y+0.5; v.dur=16+R()*18; v.bref=b; }
  else if(b.type==='whirl'){ v.state='tub'; const k=(b.users-1)%4; v.gx=b.x+0.6+(k%2)*0.8; v.gy=b.y+0.6+(k>>1)*0.8; v.dur=12+R()*8; v.bref=b; }
  else if(b.type==='eiswasser'){ v.state='tub'; v.gx=b.x+0.5; v.gy=b.y+0.5; v.dur=4+R()*2; v.bref=b; say(v,pick(VISITOR_LINES.cold)); sfx('scream'); v.sauna=false; }
  else if(['sauna','dampf','ruhe','umkleide','wc','sprung','rutsche','rbau'].includes(b.type)){ v.state='hidden'; v.hide=true; v.dur=b.type==='wc'?4:b.type==='umkleide'?3:b.type==='rbau'?9:b.type==='sprung'||b.type==='rutsche'?8:12+R()*6; if(b.type==='sauna'||b.type==='dampf') { v.sauna=true; } }
  else { v.state='stand'; v.dur=b.type==='kiosk'||b.type==='eis'||b.type==='bar'||b.type==='grill'?5:b.type==='volley'||b.type==='tischtennis'?10+R()*6:3+R()*2; v.face=b; if(b.type==='dusche'||b.type==='dusche_s'||b.type==='tentakel'){ v.shower=true; v.dur=4+R()*2; if(R()<0.3) say(v,pick(['Huch, kalt!','Aaah, herrlich!','Shampoo vergessen…'])); } v.eat=b.type==='kiosk'||b.type==='grill'?'fries':b.type==='eis'?'ice':b.type==='bar'||b.type==='automat'?'drink':null; if(v.eat&&R()<0.35) say(v,pick(['Mampf!','Lecker!','Noch eine Portion!'])); }
}
function finishAct(v){ const b=findB(v.target); v.hide=false; if(b){ const B=BUILD[b.type]; b.users=Math.max(0,(b.users||0)-1); const q=B.pool?clamp(b.q,0.2,1):1; v.mood=clamp(v.mood+B.joy*0.9*(0.6+0.4*q)*(1+(b.lvl-1)*0.2),0,100);
    let fee=B.fee*(1+(b.lvl-1)*0.5)*(1+WORLDS.indexOf(wd)*0.35); if(B.cat==='essen'){ if(v.gid==='protz') fee*=2; fee*=1+0.25*(cur().staff.kioskler||0)*(cur().staffLvl.kioskler||1); S.stats.kioskMoney+=Math.round(fee); if(R()<(B.dirt||0)*0.12) dropLitter(v.gx,v.gy); }
    if(B.sauna&&cur().staff.aufguss){ fee*=1.6; if(R()<0.15&&(b.type==='sauna')){ say(v,'AUFGUSS!'); sfx('hiss'); } } if(v.gid==='schwitzer'&&B.sauna) fee*=1.5;
    if(HOOK.fee) fee=HOOK.fee(v,b,B,fee);
    if(fee>0){ const p=iso(b.x+b.w/2,b.y+b.h/2); earn(fee,p.x,p.y-26-R()*10); if(R()<0.15) sfx('coin'); }
    if(B.sauna&&R()<0.3) say(v,pick(VISITOR_LINES.sauna)); else if(B.pool&&b.q<0.45&&R()<0.6) say(v,pick(VISITOR_LINES.algae)); else if(R()<0.12) say(v,pick(VISITOR_LINES.happy));
    if(B.pool){ const [x0,y0,x1,y1]=poolArea(b); // aus dem Becken an den Rand
      const ac=access(b); if(ac.length){ let best=ac[0],bd=1e9; for(const p of ac){ const d=Math.hypot(p.x+0.5-v.gx,p.y+0.5-v.gy); if(d<bd){bd=d;best=p;} } v.gx=best.x+0.5; v.gy=best.y+0.5; } }
    if(['liege','bank','whirl','eiswasser'].includes(b.type)){ const ac=access(b); if(ac.length){ const p=pick(ac); v.gx=p.x+0.5; v.gy=p.y+0.5; } } }
  if(['sauna','dampf','ruhe','umkleide','wc','sprung','rutsche'].includes(v.act)&&b){ const ac=access(b); if(ac.length){ const p=pick(ac); v.gx=p.x+0.5; v.gy=p.y+0.5; } }
  if(v.act==='sauna'||v.act==='dampf'){ v.sweat=8; if(R()<0.5) say(v,pick(['Puh, heiß!','Ich schmelze!','Hach, herrlich!'])); }
  if(b&&BUILD[b.type].joy>=10&&R()<0.5){ v.cheer=1.6; if(R()<0.5) say(v,pick(['Nochmal!','WOOOH!','Geil!'])); }
  for(const h of HOOK.finish) h(v,b);
  v.strolled=false; v.last=v.target; v.target=null; v.bref=null; v.face=null; v.eat=null; v.shower=false; v.acts--; if(R()<0.04) dropLitter(v.gx,v.gy); nextAct(v); }
export function dropLitter(x,y){ const W=cur(); if(W.dirt.length>=40) return; if(W.b.some(b=>b.type==='muell'&&Math.abs(b.x+0.5-x)<3.2&&Math.abs(b.y+0.5-y)<3.2&&R()<0.55+0.12*(b.lvl||1))) return; W.dirt.push({x:x+(R()-0.5)*0.4,y:y+(R()-0.5)*0.4,k:(R()*4)|0}); }

// ---------- Personal ----------
export function syncStaff(){ const W=cur(); const want={}; for(const k in STAFF) want[k]=W.staff[k]||0; G.staff=G.staff.filter(s=>{ if(want[s.type]>0){ want[s.type]--; return true; } return false; });
  for(const k in want){ for(let i=0;i<want[k];i++){ const e=entrance(); G.staff.push({ id:nid(), kind:'s', type:k, gx:e.x+0.5, gy:e.y+0.5, path:[], state:'idle', phase:0, dir:1, timer:1+R()*2, task:null, look:{skin:pick(['#e7b48f','#f1c7a5','#c98a5c']),hair:pick(['#3a2a1a','#cfcfcf','#e3c36b']),suit:'#333'}, fem:k==='putzfrau' }); } } }
export function hire(type){ const W=cur(); const D=STAFF[type]; if(!D||S.level<D.lvl) return; const n=W.staff[type]||0; const cost=Math.round(D.cost*(1+n*0.8)); if(n>=3){ G.ui.toast('Mehr passen nicht in den Pausenraum!','bad'); return; } if(S.money<cost){ G.ui.toast('Zu wenig Kohle!','bad'); sfx('bad'); return; } S.money-=cost; W.staff[type]=n+1; S.stats.staff++; syncStaff(); sfx('whistle'); G.ui.toast(D.name+' eingestellt!','good'); G.ui.refresh(); save(); }
export function fire(type){ const W=cur(); if((W.staff[type]||0)<=0) return; W.staff[type]--; syncStaff(); G.ui.refresh(); save(); }
export function trainStaff(type){ const W=cur(); const L=W.staffLvl[type]||1; if(L>=3) return; const cost=Math.round(STAFF[type].cost*1.5*L); if(S.money<cost){ G.ui.toast('Zu wenig Kohle!','bad'); return; } S.money-=cost; W.staffLvl[type]=L+1; sfx('up'); G.ui.toast(STAFF[type].name+' geschult: Stufe '+(L+1),'good'); G.ui.refresh(); save(); }
export function wages(W=cur()){ let w=0; for(const k in STAFF) w+=(W.staff[k]||0)*(HOOK.wages?HOOK.wages(k):1)*STAFF[k].wage*(1+0.3*((W.staffLvl[k]||1)-1)); return w; } // pro Minute

function staffTick(s,dt){ const W=cur(); const L=W.staffLvl[s.type]||1; const sp=(1.5+0.35*L)*(HOOK.staffSpeed?HOOK.staffSpeed(s):1); if(HOOK.staffSpeed) dt*=HOOK.staffSpeed(s);
  if(s.type==='roboter'){ const pools=W.b.filter(b=>BUILD[b.type].pool&&!['eiswasser','whirl'].includes(b.type)); if(!pools.length){ s.hide=true; return; } s.hide=false; const pb=pools[(s.id)%pools.length]; const [x0,y0,x1,y1]=poolArea(pb); if(!s.wp||s.pb!==pb.id||Math.hypot(s.wp.x-s.gx,s.wp.y-s.gy)<0.1){ s.pb=pb.id; s.wp={x:x0+0.2+R()*(x1-x0-0.4),y:y0+0.2+R()*(y1-y0-0.4)}; if(s.gx<x0||s.gx>x1||s.gy<y0||s.gy>y1){ s.gx=(x0+x1)/2; s.gy=(y0+y1)/2; } }
    const dx=s.wp.x-s.gx, dy=s.wp.y-s.gy, d=Math.hypot(dx,dy); s.gx+=dx/d*Math.min(d,0.5*dt); s.gy+=dy/d*Math.min(d,0.5*dt); pb.q=clamp(pb.q+0.0012*L*dt,0,1); s.swim=true; return; }
  if(s.state==='walk'&&s.type==='security'&&!s.task&&G.vis.some(v=>v.krawall&&!v.claim&&!v.hide&&v.stage==='play'&&v.state!=='swim'&&(v.krT||0)>4)){ s.state='idle'; s.timer=0; s.path=[]; }
  if(s.state==='walk'){ if(stepPath(s,dt,sp)) { s.state='work'; s.timer=s.type==='hausmeister'?4/L:s.type==='putzfrau'?1.5/L:0.6; } return; }
  if(s.state==='work'){ s.timer-=dt; s.phase+=dt*0.3; if(s.timer<=0){ doTask(s); s.task=null; s.state='idle'; s.timer=0.5+R(); } return; }
  s.timer-=dt; if(s.timer>0) return;
  // Aufgabe suchen
  const fx=Math.floor(s.gx), fy=Math.floor(s.gy); let task=null;
  if(s.type==='putzfrau'&&W.dirt.length){ let bd=1e9; for(const d of W.dirt){ if(d.claim&&d.claim!==s.id) continue; const dd=Math.hypot(d.x-s.gx,d.y-s.gy); if(dd<bd){ bd=dd; task={k:'dirt',d}; } } }
  if(s.type==='putzfrau'&&!task){ const p=W.b.find(b=>BUILD[b.type].pool&&b.q<0.5&&!b.claim); if(p) task={k:'algae',b:p}; }
  if(s.type==='hausmeister'){ const b=W.b.find(b=>b.broken&&(!b.claim||b.claim===s.id)); if(b) task={k:'fix',b}; }
  if(s.type==='bademeister'){ const sp2=G.spanners.find(x=>!x.out&&!x.claim&&!x.papa&&x.age>Math.max(2,7-L*1.6)); if(sp2) task={k:'spanner',sp:sp2}; const a=G.vis.find(v=>v.drown&&!v.claim&&v.drown<13); if(a) task={k:'save',v:a}; }
  if(s.type==='security'){ const sp2=G.spanners.find(x=>!x.out&&!x.claim&&x.age>Math.max(0.6,2.2-L*0.5)); if(sp2) task={k:'spanner',sp:sp2}; }
  if(s.type==='security'&&!task){ const k=G.vis.find(v=>v.krawall&&!v.claim&&!v.hide&&v.stage==='play'&&v.state!=='swim'&&(v.krT||0)>4); if(k) task={k:'krawall',v:k}; }
  if(s.strike>0){ s.strike-=1; task=null; s.state='idle'; s.timer=3; return; }
  if(task){ let tx,ty; if(task.k==='dirt'){ task.d.claim=s.id; tx=Math.floor(task.d.x); ty=Math.floor(task.d.y); } else if(task.k==='spanner'){ task.sp.claim=s.id; tx=Math.floor(task.sp.gx); ty=Math.floor(task.sp.gy); } else if(task.k==='krawall'){ task.v.claim=s.id; tx=Math.floor(task.v.gx); ty=Math.floor(task.v.gy); } else { const b=task.b||findB(task.v.target)||null; if(task.v){ task.v.claim=s.id; } if(b){ b.claim=s.id; const ac=access(b); if(ac.length){ tx=ac[0].x; ty=ac[0].y; } } }
    if(tx!==undefined&&(goTo(s,clamp(tx,0,wd.gw-1),clamp(ty,0,wd.gh-1))||Math.abs(tx-fx)+Math.abs(ty-fy)<=1)){ s.task=task; if(!s.path.length){ s.state='work'; s.timer=1; } return; }
    if(task.d) task.d.claim=null; if(task.b) task.b.claim=null; if(task.sp) task.sp.claim=null; if(task.k==='krawall') task.v.claim=null; }
  // Posten / Streife
  let post=null; if(s.type==='kioskler'){ post=W.b.find(b=>BUILD[b.type].cat==='essen'); } if(s.type==='aufguss'){ post=W.b.find(b=>b.type==='sauna'||b.type==='dampf'); } if(s.type==='security'&&R()<0.5){ const ps=W.b.filter(b=>BUILD[b.type].pool||b.type==='liege'); if(ps.length) post=ps[(s.id+((G.t/20)|0))%ps.length]; }
  if(post){ const ac=access(post); if(ac.length){ const p=ac[s.id%ac.length]; if(Math.floor(s.gx)!==p.x||Math.floor(s.gy)!==p.y) goTo(s,p.x,p.y); else { s.state='idle'; s.timer=2+R()*3; s.face=post; } return; } }
  const [x0,y0,x1,y1]=land(); for(let k=0;k<10;k++){ const x=(x0+R()*(x1-x0))|0,y=(y0+R()*(y1-y0))|0; if(walk(x,y)){ goTo(s,x,y); break; } } s.timer=2+R()*3; }
function doTask(s){ const W=cur(); const t=s.task; if(!t) return; if(t.k==='dirt'){ const i=W.dirt.indexOf(t.d); if(i>=0){ W.dirt.splice(i,1); S.stats.cleans++; if(S.day) S.day.cleans++; const p=iso(t.d.x,t.d.y); G.fx.push({k:'sparkle',x:p.x,y:p.y,t:0}); } }
  if(t.k==='algae'&&t.b){ t.b.q=1; t.b.claim=null; const p=iso(t.b.x+t.b.w/2,t.b.y+t.b.h/2); floatText(p.x,p.y-20,'Chlor!','#7dffb0'); }
  if(t.k==='fix'&&t.b){ t.b.broken=false; t.b.claim=null; sfx('repair'); const p=iso(t.b.x+t.b.w/2,t.b.y+t.b.h/2); floatText(p.x,p.y-30,'Repariert!','#7dffb0'); }
  if(t.k==='spanner'&&t.sp&&!t.sp.out){ kickSpanner(t.sp,0.6,s.type==='security'?'Security!':'Bademeister!'); if(s.type==='bademeister') sfx('whistle'); }
  if(t.k==='krawall'&&t.v){ t.v.claim=null; if(HOOK.kick&&!t.v.gone) HOOK.kick(t.v,s); }
  if(t.k==='save'&&t.v&&t.v.drown){ t.v.drown=0; t.v.claim=null; sfx('whistle'); const p=iso(t.v.gx,t.v.gy); floatText(p.x,p.y-30,'Gerettet!','#7dffb0'); S.rep=clamp(S.rep+0.5,0,100); } }

function stepPath(p,dt,sp){ if(!p.path.length) return true; const n=p.path[0]; const dx=n.x-p.gx, dy=n.y-p.gy, d=Math.hypot(dx,dy); const st=sp*dt;
  if(d<=st){ p.gx=n.x; p.gy=n.y; p.path.shift(); } else { p.gx+=dx/d*st; p.gy+=dy/d*st; } p.phase+=dt*(sp/1.4); const sx=dx-dy, sy=dx+dy; if(Math.abs(sx)>0.01) p.dir=sx>0?1:-1; p.back=sy<-0.01; p.fd=FB.dirOf(dx,dy,p.fd??0); return !p.path.length; }

// ---------- Spanner (Aufbau-Modus) ----------
function spawnSpanner(papa){ const [x0,y0,x1,y1]=land(); const W=cur(); let spot=null;
  const decos=W.b.filter(b=>BUILD[b.type].deco); if(decos.length&&R()<0.6){ const d=pick(decos); const ac=access(d); if(ac.length) spot=pick(ac); }
  for(let k=0;!spot&&k<40;k++){ const edge=(R()*3)|0; const x=edge===1?x0:(x0+R()*(x1-x0))|0, y=edge===0?y0:edge===1?(y0+R()*(y1-y0))|0:y0+((R()*2)|0); if(walk(x,y)) spot={x,y}; }
  if(!spot) return; G.spanners.push({ id:nid(), gx:spot.x+0.5, gy:spot.y+0.5, age:0, hp:papa?3:1, papa, line:pick(SPANNER_LINES), peek:0 }); if(!papa&&R()<0.5) say(G.spanners[G.spanners.length-1],'Hehe…',2); }
export function kickSpanner(sp,mult=1,who){ if(sp.out) return; sp.hp--; const p=iso(sp.gx,sp.gy); if(sp.hp>0){ floatText(p.x,p.y-40,'Noch '+sp.hp+'x!','#fff'); sfx('hit'); return; }
  sp.out=true; const val=(6+S.level*2.2)*(sp.papa?4:1)*mult*(G.event&&G.event.id==='hitze'?2:1); earn(val,p.x,p.y-46); addXp(sp.papa?20:5); S.stats.kicks++; if(S.day) S.day.kicks++; sfx('kick'); setTimeout(()=>sfx('boing'),120);
  G.fx.push({k:'fly',x0:p.x,y0:p.y,x:p.x,y:p.y,vx:(R()<0.5?-1:1)*(120+R()*80),vy:-260,rot:0,t:0,papa:sp.papa}); floatText(p.x,p.y-60,who?who+' '+pick(KICK_LINES):pick(KICK_LINES),'#ff6b6b'); G.spanners=G.spanners.filter(x=>x!==sp); }

// ---------- Events ----------
export function startEvent(id){ if(!isOpen()) return; const E=EVENTS[id]; const W=cur(); G.event={id,t:E.dur,dur:E.dur}; sfx(id==='amt'||id==='kinder'?'siren':'open');
  if(id==='algen') for(const b of W.b) if(BUILD[b.type].pool) b.q=Math.min(b.q,0.3+R()*0.1);
  if(id==='kinder'){ const k=W.b.find(b=>b.type==='kinder')||W.b.find(b=>b.type==='becken_k'); if(k){ k.closed=true; k.poo=true; G.event.bid=k.id; for(const v of G.vis) if(v.target===k.id&&v.state==='swim'){ say(v,'IIIH!'); v.dur=0; } } else { G.event=null; return; } }
  if(id==='vip'){ const v=spawnVisitor(false); v.vip=true; v.acts=6; v.mood=60; G.event.vid=v.id; }
  G.ui.event&&G.ui.event(); }
function endEvent(){ const ev=G.event; const W=cur(); if(!ev) return; let msg=null;
  if(ev.id==='amt'){ const algae=W.b.some(b=>BUILD[b.type].pool&&b.q<0.45), broken=W.b.some(b=>b.broken), dirt=W.dirt.length; if(dirt<=2&&!algae&&!broken){ const r=Math.round(150*(1+WORLDS.indexOf(wd))*(1+S.level*0.15)); S.money+=r; addXp(40); msg=['Gesundheitsamt: Bestanden! Prämie +'+fmt(r),'good']; sfx('win'); S.rep=clamp(S.rep+5,0,100); } else { const f=Math.round(100*(1+WORLDS.indexOf(wd))*(1+S.level*0.1)); S.money=Math.max(0,S.money-f); msg=['Gesundheitsamt: Durchgefallen! Strafe -'+fmt(f),'bad']; sfx('lose'); S.rep=clamp(S.rep-6,0,100); } }
  if(ev.id==='kinder'){ const k=findB(ev.bid); if(k&&k.poo){ k.poo=false; k.closed=false; S.rep=clamp(S.rep-4,0,100); msg=['Kinderbecken war zu lange gesperrt. Ruf -4','bad']; } }
  if(ev.id==='vip'){ const v=G.vis.find(x=>x.id===ev.vid); const m=v?v.mood:70; if(m>=65){ const r=Math.round(300*(1+WORLDS.indexOf(wd))); S.money+=r; S.rep=clamp(S.rep+8,0,100); addXp(60); msg=['VIP war begeistert! +'+fmt(r)+' & Ruf +8','good']; sfx('win'); } else { msg=['VIP war genervt. Schlechte Presse!','bad']; S.rep=clamp(S.rep-4,0,100); } }
  G.event=null; G.nextEvent=150+R()*150; if(msg) G.ui.toast(msg[0],msg[1]); G.ui.event&&G.ui.event(); }

// ---------- Haupt-Tick ----------
let saveT=0, rateT=0;
export function tick(dt){ if(G.paused) return; dt=Math.min(dt,0.1); G.t+=dt; const W=cur();
  // Besucher erzeugen
  const maxV=maxVisitors(); G.spawnT-=dt*(G.event&&G.event.id==='hitze'?2:1)*(HOOK.spawnMul?HOOK.spawnMul():1); if(G.spawnT<=0){ if(G.vis.length<maxV&&isOpen()) spawnVisitor(false); G.spawnT=clamp(7/(1+attract()/35)/(0.6+S.rep/100*0.8),0.6,8); }
  for(const v of G.vis){ v.phase+=dt; if(v.said){ v.said.t-=dt; if(v.said.t<=0) v.said=null; } react(v,dt,W); social(v,dt);
    if(v.drown){ v.drown-=dt; if(v.drown<=0){ v.drown=0; v.gone=true; S.rep=clamp(S.rep-6,0,100); G.ui.toast('Unfall im Becken! Sanitäter mussten ran. Ruf -6','bad'); sfx('siren'); const b=findB(v.target); if(b) b.users=Math.max(0,b.users-1); } continue; }
    if(v.state==='walk'){ if(v.scare>0||v.igitt>0.6||v.chat||v.cheer>0){ } else if(stepPath(v,dt,v.look.kid?1.9:1.4)) { if(v.stage==='play'&&!v.target){ nextAct(v); } else arrive(v); } }
    else if(v.state==='idle'){ v.timer-=dt; if(v.timer<=0) nextAct(v); }
    else if(v.state==='swim'){ v.timer+=dt; const b=findB(v.target); if(!b){ finishAct(v); continue; } const [x0,y0,x1,y1]=poolArea(b);
      if(v.jumpT>0){ v.jumpT-=dt; if(v.jumpT<=0){ sfx('splash',1); const p=iso(v.gx,v.gy); G.fx.push({k:'splash',x:p.x,y:p.y,t:0,L:2}); v.plT=1.2; } continue; }
      if(v.plT>0) v.plT-=dt; else if(R()<dt*0.05) { v.plT=1.6+R(); if(R()<0.3) say(v,pick(['Platsch!','Wasserschlacht!','Huiii!']),1.6); }
      const dx=v.wp.x-v.gx, dy=v.wp.y-v.gy, d=Math.hypot(dx,dy); if(d<0.1) v.wp={x:x0+0.15+R()*(x1-x0-0.3),y:y0+0.15+R()*(y1-y0-0.3)}; else if(!(v.plT>0)) { v.gx+=dx/d*0.45*dt; v.gy+=dy/d*0.45*dt; const sx=dx-dy; v.dir=sx>0?1:-1; v.fd=FB.dirOf(dx,dy,v.fd??0); }
      b.q=clamp(b.q-0.0009*dt*(v.gid==='kind'?2:1)+(v.gid==='glibber'?0.003*dt:0),0.05,1);
      let pr=1/1800*(1-0.3*(W.staff.bademeister||0))*(1-0.1*count('turm')); if(R()<pr*dt*10&&S.level>=2&&!G.vis.some(x=>x.drown)){ v.drown=15; say(v,'HILFE!',3); sfx('scream'); }
      if(v.timer>=v.dur||b.closed) finishAct(v); }
    else { v.timer+=dt; if(v.timer>=v.dur) finishAct(v); }
    if(G.spanners.length&&R()<0.002) { v.mood-=2; if(R()<0.3) say(v,pick(VISITOR_LINES.spanner)); }
  }
  G.vis=G.vis.filter(v=>!v.gone);
  for(const s of G.staff) staffTick(s,dt);
  // Wasserqualität: Filter & Roboter
  const filt=W.b.filter(b=>b.type==='filter'&&!b.broken).reduce((a,b)=>a+b.lvl,0); for(const b of W.b){ const B=BUILD[b.type]; if(B.pool) b.q=clamp(b.q+(0.00025+0.0006*filt)*dt,0,1); }
  // Defekte
  for(const b of W.b){ const B=BUILD[b.type]; if((B.breaks||['rutsche','kiosk','sprung','wellen'].includes(b.type))&&!b.broken&&!building(b)&&R()<dt/900/(1+0.2*(W.staff.hausmeister||0))){ b.broken=true; const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-40,'Kaputt!','#ff9f1a'); sfx('bad'); for(const v of G.vis) if(v.target===b.id&&v.state!=='walk'){ v.timer=v.dur; say(v,pick(VISITOR_LINES.broken)); } } }
  // Müll durch Laufen
  if(R()<dt*G.vis.length/400) { const v=pick(G.vis); if(v&&v.state==='walk') dropLitter(v.gx,v.gy); }
  if(W.dirt.length>6&&R()<dt*0.3){ const v=pick(G.vis); if(v){ v.mood-=3; if(R()<0.3) say(v,pick(VISITOR_LINES.dirt)); } }
  // Spanner
  if(S.level>=1){ G.spannerT-=dt*(G.event&&G.event.id==='hitze'?2:1); if(G.spannerT<=0){ if(G.spanners.length<(S.level>=12?2:1)&&G.vis.length>=3) spawnSpanner(S.level>=8&&R()<0.15); G.spannerT=(110+R()*120-Math.min(30,S.level*1.5))*(1+0.7*(W.staff.security||0)); } }
  // 1.4: Baustellen, Tagesstatistik
  G.bcT=(G.bcT||0)+dt; if(G.bcT>0.5){ G.bcT=0; checkBuilds(); }
  G.dsT=(G.dsT||0)+dt; if(G.dsT>10&&S.day){ G.dsT=0; S.day.dirtSum+=W.dirt.length; S.day.dirtN++; if(S.day.date!==today()&&G.ui.dayRoll) G.ui.dayRoll(); }
  for(const sp of G.spanners){ sp.age+=dt; sp.peek+=dt; if(sp.said){ sp.said.t-=dt; if(sp.said.t<=0) sp.said=null; } if(sp.age>35&&!sp.claim){ sp.out=true; S.rep=clamp(S.rep-3,0,100); const p=iso(sp.gx,sp.gy); floatText(p.x,p.y-40,'Spanner entwischt! Ruf -3','#ff6b6b'); } }
  G.spanners=G.spanners.filter(s=>!s.out);
  // Events
  if(G.event){ G.event.t-=dt; if(G.event.t<=0) endEvent(); } else if(S.level>=2){ G.nextEvent-=dt; if(G.nextEvent<=0){ const pool=['hitze','algen','amt','vip']; if(count('kinder')||count('becken_k')) pool.push('kinder'); if(S.level<4) pool.splice(pool.indexOf('vip'),1); startEvent(pick(pool)); } }
  // Löhne
  G.wageAcc=(G.wageAcc||0)+wages()*dt/60; if(G.wageAcc>=1){ const w=Math.floor(G.wageAcc); S.money=Math.max(0,S.money-w); G.wageAcc-=w; }
  for(const h of HOOK.tick) if(h.always||isOpen()) h(dt,W);
  // FX
  for(const f of G.fx){ f.t+=dt; if(f.k==='fly'){ f.x+=f.vx*dt; f.y+=f.vy*dt; f.vy+=520*dt; f.rot+=dt*9; } if(f.k==='dust'||f.k==='spark'){ f.x+=f.vx*dt; f.y+=f.vy*dt; f.vy+=60*dt; } }
  G.fx=G.fx.filter(f=>f.t<(f.k==='txt'?1.6:f.k==='fly'?1.6:f.k==='splash'?0.7:1.0));
  // Einkommensrate (für Offline)
  rateT+=dt; if(rateT>=10){ const r=(G.incomeAcc||0)/rateT; W.rate=W.rate*0.7+r*0.3; G.incomeAcc=0; rateT=0; }
  saveT+=dt; if(saveT>8){ saveT=0; save(); }
}

// ---------- Offline ----------
export function offline(sec,reason){ const rep={sec,worlds:[],money:0,dirt:0,algae:0,broken:0,acc:0,accCost:0,wages:0}; if(sec<60) return null;
  const capH=8+2*Object.values(S.worlds).reduce((a,W)=>a+(W.staff.roboter||0),0); const eff=Math.min(sec,capH*3600);
  for(const id in S.worlds){ const W=S.worlds[id]; const wdd=worldDef(id); const st=W.staff;
    let rate=Math.max(W.rate||0,0.2)*(0.45+0.08*(st.kioskler||0)+0.05*(st.bademeister||0)); let m=rate*eff; const wg=wages(W)*eff/60*0.5; m-=wg; rep.wages+=wg;
    const wr={id,name:wdd.name,money:Math.round(m),dirt:0,algae:0,broken:0,acc:0};
    if(sec>900){ const d=Math.min(14,Math.floor(sec/700*(1-0.3*(st.putzfrau||0)))); for(let i=0;i<d;i++){ const [x0,y0,x1,y1]=landRect(wdd,W.land,W.s20); W.dirt.push({x:x0+R()*(x1-x0),y:y0+R()*(y1-y0),k:(R()*4)|0}); } W.dirt=W.dirt.slice(-40); wr.dirt=d;
      const decay=sec/7200*(1-0.35*(st.roboter||0))*(1-0.12*W.b.filter(b=>b.type==='filter').length); for(const b of W.b) if(BUILD[b.type].pool){ const before=b.q; b.q=clamp(b.q-Math.max(0,decay),0.05,1); if(b.q<0.45&&before>=0.45) wr.algae++; }
      const ch=Math.min(0.9,sec/3600*0.25*(1-0.4*(st.hausmeister||0))); for(const b of W.b){ const B=BUILD[b.type]; if((B.breaks||['rutsche','kiosk','sprung'].includes(b.type))&&!b.broken&&R()<ch){ b.broken=true; wr.broken++; } }
      const ac=Math.floor(sec/3600*0.7*(1-0.45*(st.bademeister||0))*(W.b.some(b=>BUILD[b.type].pool)?1:0)); if(ac>0){ wr.acc=ac; const cst=ac*40*(1+WORLDS.indexOf(wdd)); m-=cst; rep.accCost+=cst; S.rep=clamp(S.rep-ac*1.5,0,100); wr.money=Math.round(m); } }
    m=Math.max(m,0); S.money+=Math.round(m); rep.money+=Math.round(m); rep.dirt+=wr.dirt; rep.algae+=wr.algae; rep.broken+=wr.broken; rep.acc+=wr.acc; rep.worlds.push(wr); }
  addXp(Math.round(eff/60*0.8)); rep.capped=sec>capH*3600; rep.capH=capH; save(); return rep; }

// ---------- Eingabe ----------
const ptrs=new Map(); let gest=null;
function toWorld(sx,sy){ return {x:(sx-G.W/2)/G.cam.z+G.cam.x, y:(sy-G.H/2)/G.cam.z+G.cam.y}; }
function toGrid(wx,wy){ const a=wx/(TW/2), b=wy/(TH/2); return {x:(b+a)/2, y:(b-a)/2}; }
export function screenOf(wx,wy){ return {x:(wx-G.cam.x)*G.cam.z+G.W/2, y:(wy-G.cam.y)*G.cam.z+G.H/2}; }
function setupInput(){ cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()}); if(ptrs.size===1) gest={k:'pan',moved:0,cx:G.cam.x,cy:G.cam.y}; if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; const mx=(a.x+b.x)/2, my=(a.y+b.y)/2; const r=cv.getBoundingClientRect(); gest={k:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y),z:G.cam.z,moved:99,fw:toWorld(mx-r.left,my-r.top),cx0:mx-r.left,cy0:my-r.top}; } G.vel={x:0,y:0}; });
  cv.addEventListener('pointermove',e=>{ const p=ptrs.get(e.pointerId); if(!p) return; p.x=e.clientX; p.y=e.clientY; if(!gest) return;
    if(gest.k==='pan'&&ptrs.size===1){ const dx=p.x-p.sx, dy=p.y-p.sy; gest.moved=Math.max(gest.moved,Math.hypot(dx,dy)); if(gest.moved>8){ if(G.build){ const w=toWorld(p.x,p.y-34), g=toGrid(w.x,w.y); const [bw,bh]=bsize(G.build.type,G.build.rot||0); const nx=Math.round(g.x-bw/2), ny=Math.round(g.y-bh/2); if(nx!==G.build.x||ny!==G.build.y){ G.build.x=nx; G.build.y=ny; G.build.placed=true; G.ui.buildGhost&&G.ui.buildGhost(); } G.vel={x:0,y:0}; } else { const nx=gest.cx-dx/G.cam.z, ny=gest.cy-dy/G.cam.z; const now=performance.now(), dtm=Math.max(1,now-(gest.lt||now-16)); G.vel={x:(nx-G.cam.x)/dtm*16,y:(ny-G.cam.y)/dtm*16}; gest.lt=now; G.cam.x=nx; G.cam.y=ny; clampCam(); } } }
    if(gest.k==='pinch'&&ptrs.size===2){ const [a,b]=[...ptrs.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y); const r=cv.getBoundingClientRect(); const mx=(a.x+b.x)/2-r.left, my=(a.y+b.y)/2-r.top; G.cam.z=clamp(gest.z*d/gest.d,zMin()*0.9,2.8); G.cam.x=gest.fw.x-(mx-G.W/2)/G.cam.z; G.cam.y=gest.fw.y-(my-G.H/2)/G.cam.z; clampCam(); } });
  const up=e=>{ const p=ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if(!p||!gest) return; if(gest.k!=='pan'||gest.moved<9||G.build||performance.now()-(gest.lt||0)>80) G.vel={x:0,y:0}; if(gest.k==='pan'&&gest.moved<9&&performance.now()-p.t<500) tap(p.x,p.y); if(G.build) G.build.drag=false; if(ptrs.size===0) gest=null; else if(ptrs.size===1&&gest.k==='pinch'){ const q=[...ptrs.values()][0]; q.sx=q.x; q.sy=q.y; gest={k:'pan',moved:99,cx:G.cam.x,cy:G.cam.y}; } };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',e=>{ ptrs.delete(e.pointerId); gest=null; });
  cv.addEventListener('wheel',e=>{ const r=cv.getBoundingClientRect(); const fw=toWorld(e.clientX-r.left,e.clientY-r.top); G.cam.z=clamp(G.cam.z*(e.deltaY<0?1.1:0.9),zMin()*0.9,2.8); G.cam.x=fw.x-(e.clientX-r.left-G.W/2)/G.cam.z; G.cam.y=fw.y-(e.clientY-r.top-G.H/2)/G.cam.z; clampCam(); e.preventDefault(); },{passive:false}); }
function clampCam(){ const a=iso(0,0), b=iso(wd.gw,0), cc=iso(wd.gw,wd.gh), d=iso(0,wd.gh); G.cam.x=clamp(G.cam.x,d.x,b.x); G.cam.y=clamp(G.cam.y,a.y-80,cc.y); }
export function tapAt(sx,sy){ tap(sx,sy); }
// 2.1: Bau-Geist startet sichtbar in Bildmitte auf dem nächsten freien Platz
export function ghostStart(type,rot=0,near){ const c=near||(()=>{ const w=toWorld(G.W/2,G.H*0.45); return toGrid(w.x,w.y); })(); const [bw,bh]=bsize(type,rot); const [x0,y0,x1,y1]=land(); let cx=Math.round(c.x-bw/2), cy=Math.round(c.y-bh/2); cx=clamp(cx,x0,x1-bw); cy=clamp(cy,y0,y1-bh);
  for(let r=0;r<20;r++){ for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){ if(Math.max(Math.abs(dx),Math.abs(dy))!==r) continue; const x=cx+dx, y=cy+dy; if(x<x0||y<y0||x+bw>x1||y+bh>y1) continue; try{ if(!canPlace(type,x,y,undefined,rot)) return {x,y}; }catch(e){} } } return {x:cx,y:cy}; }
export function ghostFollow(){ if(!G.build) return; const w=toWorld(G.W/2,G.H*0.45), g=toGrid(w.x,w.y); return g; }
function tap(sx,sy){ const w=toWorld(sx,sy); const g=toGrid(w.x,w.y); const gx=Math.floor(g.x), gy=Math.floor(g.y); const W=cur();
  if(G.build){ const [bw,bh]=bsize(G.build.type,G.build.rot||0); G.build.x=Math.round(g.x-bw/2); G.build.y=Math.round(g.y-bh/2); G.build.placed=true; sfx('click'); G.ui.buildGhost&&G.ui.buildGhost(); return; }
  if(G.moving){ const b=G.moving; const x=Math.round(g.x-b.w/2), y=Math.round(g.y-b.h/2); if(moveB(b,x,y)){ G.moving=null; sfx('build'); G.ui.toast('Verschoben!','good'); G.ui.moveDone&&G.ui.moveDone(); G.ui.select(b); } return; }
  for(const h of HOOK.tap) if(h(w,g)) return;
  // Spanner
  const hitR=26/G.cam.z; for(const sp of G.spanners){ const p=iso(sp.gx,sp.gy); if(Math.hypot(w.x-p.x,w.y-(p.y-18))<hitR){ kickSpanner(sp); return; } }
  for(const v of G.vis){ if(v.drown){ const p=iso(v.gx,v.gy); if(Math.hypot(w.x-p.x,w.y-p.y+6)<hitR*1.2){ v.drown=0; addXp(8); S.stats.helps++; S.rep=clamp(S.rep+1,0,100); sfx('whistle'); floatText(p.x,p.y-30,'Gerettet! Held!','#7dffb0'); say(v,'Danke, Bademeister!'); return; } } }
  // Müll
  for(let i=W.dirt.length-1;i>=0;i--){ const d=W.dirt[i]; const p=iso(d.x,d.y); if(Math.hypot(w.x-p.x,w.y-p.y)<30/G.cam.z+8){ W.dirt.splice(i,1); S.stats.cleans++; if(S.day) S.day.cleans++; addXp(2); const coin=1+((R()*3)|0); S.money+=coin; S.rep=clamp(S.rep+0.2,0,100); sfx('clean'); G.fx.push({k:'sparkle',x:p.x,y:p.y,t:0}); floatText(p.x,p.y-14,'+'+coin+' Kohle · Sauber!','#bff'); G.ui.refresh&&G.ui.refresh(); return; } }
  // VIP / Besucher antippen -> Spruch
  for(const v of G.vis){ if(v.hide) continue; const p=iso(v.gx,v.gy); if(Math.hypot(w.x-p.x,w.y-(p.y-16))<14/G.cam.z+4){ const gd=GUESTS.find(x=>x.id===v.gid)||customGuest(v.gid); if(gd){ say(v,gd.quote.replace(/[„“]/g,''),3.5); G.ui.guestInfo&&G.ui.guestInfo(v,gd); sfx('click'); return; } } }
  // Gebäude
  const id=occ[gy]&&occ[gy][gx]; const fb=!id&&W.b.find(b=>b.type==='holz'&&b.x===gx&&b.y===gy); const b=id?findB(id):fb;
  if(b&&building(b)){ G.sel=b.id; sfx('click'); G.ui.select&&G.ui.select(b); return; }
  if(b){ if(b.poo){ b.poo=false; b.closed=false; addXp(10); sfx('clean'); const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-20,'Abgefischt! Igitt.','#7dffb0'); if(G.event&&G.event.id==='kinder'){ G.event.t=0.01; S.money+=80; } return; }
    if(b.broken){ const cost=Math.round(Math.max(30,BUILD[b.type].cost*0.08)); if(S.money>=cost){ S.money-=cost; b.broken=false; sfx('repair'); const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-30,'Repariert -'+cost,'#7dffb0'); addXp(3); } else G.ui.toast('Reparatur kostet '+cost+' Kohle','bad'); return; }
    if(BUILD[b.type].pool&&b.q<0.45){ const cost=30*(1+WORLDS.indexOf(wd)); if(S.money>=cost){ S.money-=cost; b.q=1; sfx('hiss'); const p=iso(b.x+b.w/2,b.y+b.h/2); floatText(p.x,p.y-20,'Chlor-Schock! -'+cost,'#7dffb0'); addXp(3); } return; }
    G.sel=b.id; sfx('click'); G.ui.select&&G.ui.select(b); return; }
  G.sel=null; G.ui.select&&G.ui.select(null); }

// ---------- Rendering ----------
function bgSky(){ const id=wd.id;
  if(SP.backdrop(c,id,G.W,G.H,G.cam.x,G.cam.y,G.t)){ const tg=c.createLinearGradient(0,0,0,G.H); const tc={hallenbad:['rgba(60,30,120,0.18)','rgba(255,150,220,0.10)'],liminal:['rgba(255,255,255,0.28)','rgba(200,240,240,0.18)'],freibad:['rgba(255,240,200,0.05)','rgba(255,220,160,0.12)'],strand:['rgba(255,140,60,0.06)','rgba(255,90,60,0.12)'],alien:['rgba(20,0,50,0.18)','rgba(80,0,120,0.18)']}[id]; tg.addColorStop(0,tc[0]); tg.addColorStop(1,tc[1]); c.fillStyle=tg; c.fillRect(0,0,G.W,G.H);
    if(id==='alien'){ const sp=BK.propSprite('ufo',1,1.6); if(sp){ const x=((G.t*18)%(G.W+300))-150, y=G.H*0.1+Math.sin(G.t*1.3)*10; BK.draw(c,sp,x,y,false,1); c.save(); c.globalCompositeOperation='lighter'; const g=c.createLinearGradient(x,y,x,y+90); g.addColorStop(0,'rgba(127,255,224,0.35)'); g.addColorStop(1,'rgba(127,255,224,0)'); c.fillStyle=g; c.beginPath(); c.moveTo(x-6,y+4); c.lineTo(x+6,y+4); c.lineTo(x+26,y+90); c.lineTo(x-26,y+90); c.fill(); c.restore(); } }
    if(id==='liminal'||id==='hallenbad'){ c.save(); c.globalCompositeOperation='lighter'; for(let i=0;i<24;i++){ const x=hash(i,21)*G.W, y=((hash(i,22)*G.H-G.t*(4+hash(i,23)*6))%G.H+G.H)%G.H; const a=0.25+0.35*Math.sin(G.t*2+i); if(a>0) { c.fillStyle=`rgba(255,${200+((i*37)%55)},255,${a})`; c.fillRect(x,y,1.5,1.5); } } c.restore(); }
    return; }
  const g=c.createLinearGradient(0,0,0,G.H);
  const cols={hallenbad:['#1e1648','#e09ad8'],freibad:['#5fb0f0','#cdeefc'],strand:['#ff8a6b','#ffd9a0'],alien:['#12052e','#6a1a8a'],liminal:['#f7c8e8','#bfe8f4']}[id];
  g.addColorStop(0,cols[0]); g.addColorStop(1,cols[1]); c.fillStyle=g; c.fillRect(0,0,G.W,G.H);
  if(id==='alien'){ for(let i=0;i<60;i++){ ellipse(c,hash(i,1)*G.W,hash(i,2)*G.H*0.6,0.9,0.9,`rgba(255,255,255,${0.3+0.5*hash(i,3)})`); } ellipse(c,G.W*0.82,G.H*0.18,30,30,'#b9a8ff'); ellipse(c,G.W*0.9,G.H*0.28,14,14,'#7fffe0'); }
  if(id==='strand'){ const sg=c.createRadialGradient(G.W*0.8,G.H*0.15,5,G.W*0.8,G.H*0.15,80); sg.addColorStop(0,'rgba(255,250,210,1)'); sg.addColorStop(1,'rgba(255,200,120,0)'); c.fillStyle=sg; c.fillRect(0,0,G.W,G.H); }
  if(id==='freibad'||id==='liminal'||id==='strand'){ const n=id==='liminal'?7:5; for(let i=0;i<n;i++){ const x=((hash(i,4)*G.W+G.t*4*(1+i*0.2))%(G.W+200))-100, y=14+hash(i,5)*(id==='liminal'?120:60); pixCloud(c,x,y,22+hash(i,6)*20,id==='liminal'?['#ffffff','#ffd6ec','#c8e8ff'][i%3]:'#ffffff'); } }
  if(id==='alien'){ const n=3; for(let i=0;i<n;i++){ const sp=BK.propSprite('insel',1,1.4); if(!sp) break; const x=G.W*(0.12+0.38*i)+Math.sin(G.t*0.2+i)*8, y=G.H*(0.16+0.08*(i%2))+Math.sin(G.t*0.6+i*2)*5; c.save(); c.globalAlpha=0.92; BK.draw(c,sp,x,y,i%2===1,1/(0.55+0.15*i)); c.restore(); } }
  if(id==='hallenbad'||id==='liminal'||id==='alien'||id==='freibad'){ const R=id==='hallenbad'?[['eye',0.06,0.2,1.2],['ring',0.92,0.16,1.0],['cloud',0.25,0.08,1.1],['planet',0.75,0.07,0.9],['duck',0.04,0.62,1.0],['arch',0.96,0.55,1.0],['cube',0.5,0.05,0.7],['cloud',0.85,0.82,0.9],['eye',0.97,0.9,0.8]]:id==='liminal'?[['arch',0.05,0.25,1.2],['arch',0.95,0.3,1.1],['cloud',0.3,0.06,1.1],['ring',0.7,0.08,1.0],['cube',0.06,0.75,0.9],['duck',0.94,0.78,1.0],['eye',0.5,0.04,0.8]]:id==='alien'?[['planet',0.12,0.12,1.3],['isle',0.62,0.12,1.1],['eye',0.95,0.4,0.9],['isle',0.04,0.55,0.9]]:[['cloud',0.15,0.12,1.3],['cloud',0.7,0.08,1.1],['isle',0.92,0.2,0.9]];
    for(let i=0;i<R.length;i++){ const [k,fx,fy,sc]=R[i]; const sp=BK.propSprite('relic:'+k,1,1.8); if(!sp) continue; const x=G.W*fx+Math.sin(G.t*0.25+i*1.7)*10, y=G.H*fy+Math.sin(G.t*0.6+i*2.3)*7; BK.draw(c,sp,x,y,false,sc*Math.min(1.4,G.H/420)); } }
  if(id==='alien'){ const sp=BK.propSprite('ufo',1,1.6); if(sp){ const x=((G.t*18)%(G.W+300))-150, y=G.H*0.1+Math.sin(G.t*1.3)*10; BK.draw(c,sp,x,y,false,1); c.save(); c.globalCompositeOperation='lighter'; const g=c.createLinearGradient(x,y,x,y+90); g.addColorStop(0,'rgba(127,255,224,0.35)'); g.addColorStop(1,'rgba(127,255,224,0)'); c.fillStyle=g; c.beginPath(); c.moveTo(x-6,y+4); c.lineTo(x+6,y+4); c.lineTo(x+26,y+90); c.lineTo(x-26,y+90); c.fill(); c.restore(); } }
  if(id==='liminal'){ c.save(); c.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const x=G.W*(0.2+0.3*i), y=G.H*0.08+i*14+Math.sin(G.t+i)*4; c.font='14px "Lilita",sans-serif'; c.textAlign='center'; const tx=['EBENE ∞','AUSGANG?','BITTE NICHT AUFWACHEN'][i]; c.fillStyle=`rgba(255,63,216,${0.45+0.25*Math.sin(G.t*3+i)})`; c.fillText(tx,x+1,y+1); c.fillStyle=`rgba(89,255,233,${0.6+0.3*Math.sin(G.t*2+i)})`; c.fillText(tx,x,y); } c.restore(); } }
function pixCloud(c,x,y,r,col){ const q=4; c.fillStyle=col; const blobs=[[0,0,1],[0.8,-0.35,0.75],[-0.8,-0.15,0.7],[1.5,0.1,0.55],[-1.5,0.15,0.5]]; for(const [dx,dy,s] of blobs){ const R=r*s; for(let yy=-R;yy<R;yy+=q) { const w=Math.sqrt(Math.max(0,R*R-yy*yy))*1.6; c.fillRect(Math.round((x+dx*r-w)/q)*q,Math.round((y+dy*r+yy*0.55)/q)*q,Math.round(w*2/q)*q,q); } } c.fillStyle='rgba(120,140,180,0.18)'; c.fillRect(Math.round((x-r*1.8)/q)*q,Math.round((y+r*0.35)/q)*q,Math.round(r*3.6/q)*q,q); }
function renderFloor(){ const z=G.cam.z*G.dpr; let fs=clamp(z,1,3);
  const pad=200; { const pts0=[iso(0,0),iso(wd.gw,0),iso(wd.gw,wd.gh),iso(0,wd.gh)]; const ww=Math.max(...pts0.map(p=>p.x))-Math.min(...pts0.map(p=>p.x))+pad*2, hh=Math.max(...pts0.map(p=>p.y))-Math.min(...pts0.map(p=>p.y))+pad+160; fs=Math.min(fs,Math.sqrt(15e6/(ww*hh)),8000/ww,8000/hh); } const pts=[iso(0,0),iso(wd.gw,0),iso(wd.gw,wd.gh),iso(0,wd.gh)]; const minx=Math.min(...pts.map(p=>p.x))-pad, maxx=Math.max(...pts.map(p=>p.x))+pad, miny=Math.min(...pts.map(p=>p.y))-160, maxy=Math.max(...pts.map(p=>p.y))+pad;
  floorCv.width=Math.ceil((maxx-minx)*fs); floorCv.height=Math.ceil((maxy-miny)*fs); const f=floorCv.getContext('2d'); f.setTransform(fs,0,0,fs,-minx*fs,-miny*fs);
  const [x0,y0,x1,y1]=land(); const id=wd.id;
  // Außengelände
  if(!wd.indoor){ const ex=wd.sea?0:6; const out=[iso(-6,-6),iso(wd.gw+ex,-6),iso(wd.gw+ex,wd.gh+6),iso(-6,wd.gh+6)]; const og=id==='alien'?T2.sand('#4a3470'):id==='strand'?T2.sand('#d9c08a'):T2.grass('#5c9a3a','#78b84a'); texPoly(f,out,isoPat(f,og)); poly(f,out,'rgba(0,0,0,0.12)'); }
  const ft=floorTex(id), fp=(id==='hallenbad'||id==='liminal')?isoPat(f,ft,0,0,0.25):isoPat(f,ft);
  for(let y=0;y<wd.gh;y++) for(let x=0;x<wd.gw;x++){ const a=iso(x,y),b=iso(x+1,y),cc=iso(x+1,y+1),d=iso(x,y+1); const L=x>=x0&&y>=y0&&x<x1&&y<y1; const hv=hash(x,y);
    let col=(x+y)%2?wd.floor[0]:wd.floor[1]; if(id==='hallenbad'&&hv<0.06) col='#a9c7d2'; if(id==='freibad') col=shade(wd.floor[0],(hv-0.5)*0.1); if(id==='strand'||id==='alien') col=shade(wd.floor[0],(hv-0.5)*0.08);
    texPoly(f,[a,b,cc,d],fp); if(hv<0.12) poly(f,[a,b,cc,d],hv<0.06?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.05)'); if(!L) poly(f,[a,b,cc,d],wd.liminal?'rgba(60,40,90,0.12)':wd.indoor?'rgba(40,20,80,0.24)':'rgba(0,0,0,0.22)');
    if(id==='freibad') poly(f,[a,b,cc,d],((x>>1)&1)?'rgba(255,250,190,0.08)':'rgba(10,50,0,0.08)');
    if(id==='strand'&&hv>0.4){ f.strokeStyle='rgba(150,110,60,0.18)'; f.lineWidth=0.7; const px=(a.x+cc.x)/2, py=(a.y+cc.y)/2; for(let i=-1;i<=1;i++){ f.beginPath(); f.moveTo(px-12,py+i*4); f.quadraticCurveTo(px,py+i*4-3,px+12,py+i*4); f.stroke(); } }
    if(id==='freibad'){ f.strokeStyle='rgba(40,90,20,0.35)'; f.lineWidth=0.8; for(let i=0;i<5;i++){ const px=(a.x+cc.x)/2+(hash(x*3+i,y)-0.5)*40, py=(a.y+cc.y)/2+(hash(x,y*3+i)-0.5)*16; f.beginPath(); f.moveTo(px,py); f.lineTo(px+1,py-4); f.stroke(); } if(hv>0.93&&L){ for(let i=0;i<3;i++) ellipse(f,(a.x+cc.x)/2+i*4-4,(a.y+cc.y)/2+(i%2)*2,1.4,1.4,['#fff','#ffd23f','#ff9ad5'][i]); } }
    if((id==='strand'||id==='alien')&&hv>0.7){ ellipse(f,(a.x+cc.x)/2+(hv-0.8)*30,(a.y+cc.y)/2,1.6,0.8,id==='alien'?'rgba(89,255,233,0.5)':'rgba(120,90,50,0.35)'); }
    if(id==='hallenbad'&&L&&hv>0.96){ f.strokeStyle='rgba(60,70,80,0.3)'; f.lineWidth=0.5; f.beginPath(); let px=a.x+(hash(x*13+7,y)-0.5)*14, py=a.y+10; f.moveTo(px,py); for(let k=0;k<4;k++){ px+=(hash(x*5+k,y+9)-0.5)*7; py+=2+hash(x+3,y*7+k)*2; f.lineTo(px,py); } f.stroke(); }
    if(id==='liminal'&&(x%6===0||y%6===0)){ poly(f,[a,b,cc,d],(x%6===0&&y%6===0)?'rgba(255,120,220,0.22)':'rgba(70,200,230,0.16)'); }
    if(id==='liminal'&&!L&&hash(x*3+1,y*7+2)<0.16){ const g=f.createLinearGradient(a.x,a.y,cc.x,cc.y); g.addColorStop(0,'#7fe8f0'); g.addColorStop(1,'#3fb8d8'); poly(f,[a,b,cc,d],g,'rgba(255,255,255,0.7)'); f.strokeStyle='rgba(255,255,255,0.55)'; f.lineWidth=0.8; for(let i=0;i<3;i++){ const px=(a.x+cc.x)/2+(hash(x+i,y)-0.5)*24, py=(a.y+cc.y)/2+(hash(x,y+i)-0.5)*10; f.beginPath(); f.moveTo(px-5,py); f.quadraticCurveTo(px,py-2,px+5,py); f.stroke(); }
      for(let i=0;i<2;i++){ if(hash(x*5+i,y*3)>0.7) continue; const px=(a.x+cc.x)/2+(hash(x+i*3,y+7)-0.5)*30, py=(a.y+cc.y)/2+(hash(x+9,y+i*5)-0.5)*12; f.fillStyle='#4fae6a'; f.beginPath(); f.ellipse(px,py,6,3,0,0.35,Math.PI*2); f.lineTo(px,py); f.fill(); f.strokeStyle='rgba(20,80,40,0.5)'; f.lineWidth=0.5; f.stroke(); if(hash(x,y*9+i)<0.5){ f.fillStyle='#ffb3dc'; for(let k=0;k<6;k++){ const an=k/6*Math.PI*2; f.beginPath(); f.ellipse(px+Math.cos(an)*1.6,py-1.2+Math.sin(an)*0.8,1.6,0.9,an,0,7); f.fill(); } f.fillStyle='#ffe36b'; f.beginPath(); f.arc(px,py-1.2,0.8,0,7); f.fill(); } } }
    if(!L){ f.strokeStyle='rgba(0,0,0,0.12)'; f.lineWidth=1; f.beginPath(); f.moveTo(a.x-8,a.y+8); f.lineTo(b.x-8,b.y+8); f.stroke(); } }
  if(wd.indoor){ f.save(); const lim=wd.liminal; for(let x=0;x<wd.gw;x++){ const v=wallVar('n',x); if(v===0){ const q=[iso(x+0.12,0.05),iso(x+0.88,0.05),iso(x+0.88,3.4),iso(x+0.12,3.4)]; const g=f.createLinearGradient(q[0].x,q[0].y,q[3].x,q[3].y); g.addColorStop(0,lim?'rgba(255,240,200,0.45)':'rgba(255,170,230,0.38)'); g.addColorStop(1,'rgba(255,200,240,0)'); poly(f,q,g); } if(v===1){ const q=[iso(x+0.42,0.05),iso(x+0.58,0.05),iso(x+0.58,1.8),iso(x+0.42,1.8)]; const g=f.createLinearGradient(q[0].x,q[0].y,q[3].x,q[3].y); g.addColorStop(0,'rgba(89,255,233,0.4)'); g.addColorStop(1,'rgba(255,63,216,0)'); poly(f,q,g); } }
    for(let y=0;y<wd.gh;y++){ const v=wallVar('w',y); if(v===0){ const q=[iso(0.05,y+0.12),iso(0.05,y+0.88),iso(3.4,y+0.88),iso(3.4,y+0.12)]; const g=f.createLinearGradient(q[0].x,q[0].y,q[2].x,q[2].y); g.addColorStop(0,lim?'rgba(255,240,200,0.4)':'rgba(190,170,255,0.36)'); g.addColorStop(1,'rgba(200,190,255,0)'); poly(f,q,g); } }
    f.restore(); }
  // Abgrenzung Grundstück (Bauzaun)
  const ed=[[iso(x0,y0),iso(x1,y0)],[iso(x1,y0),iso(x1,y1)],[iso(x0,y1),iso(x1,y1)],[iso(x0,y0),iso(x0,y1)]];
  f.setLineDash([6,5]); f.strokeStyle='rgba(255,210,63,0.9)'; f.lineWidth=2; for(const [p,q] of ed){ f.beginPath(); f.moveTo(p.x,p.y); f.lineTo(q.x,q.y); f.stroke(); } f.setLineDash([]);
  // Eingang
  const e=entrance(); const ea=iso(e.x,e.y+1), eb=iso(e.x+1,e.y+1); const em=iso(e.x+0.5,e.y+1.6); poly(f,[iso(e.x,e.y+1),iso(e.x+1,e.y+1),iso(e.x+1,e.y+3),iso(e.x,e.y+3)],wd.indoor?'#b7c9d0':id==='alien'?'#6a4a8a':'#c9b48a','rgba(0,0,0,0.2)');
  poly(f,[iso(e.x+0.1,e.y+0.1),iso(e.x+0.9,e.y+0.1),iso(e.x+0.9,e.y+0.9),iso(e.x+0.1,e.y+0.9)],'#d8302f','rgba(0,0,0,0.25)');
  // Holzdeck
  for(const b of cur().b) if(BUILD[b.type].floorItem) drawFlat(f,b,0,wd,G);
  // Wände / Hecken
  if(wd.indoor) walls(f); else hedges(f);
  floorInfo={minx,miny,fs}; G.floorDirty=false; G.floorZ=z; }
function glossTiles(key,n,cols,grout,inlay){ return cvTex('gl12'+key,128,128,(x,w,h,r)=>{ x.fillStyle=grout; x.fillRect(0,0,w,h); const s=w/n; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const c0=cols[(i+j)%cols.length]; const g=x.createLinearGradient(i*s,j*s,i*s+s,j*s+s); g.addColorStop(0,shade(c0,0.08)); g.addColorStop(1,shade(c0,-0.06)); x.fillStyle=g; x.fillRect(i*s+1.5,j*s+1.5,s-3,s-3); x.fillStyle='rgba(255,255,255,0.55)'; x.fillRect(i*s+2,j*s+2,s-4,1.5); x.fillRect(i*s+2,j*s+2,1.5,s-4); x.fillStyle='rgba(0,0,0,0.10)'; x.fillRect(i*s+2,j*s+s-3.5,s-4,1.5); x.fillRect(i*s+s-3.5,j*s+2,1.5,s-4); x.fillStyle='rgba(255,255,255,0.18)'; x.beginPath(); x.moveTo(i*s+4,j*s+s*0.55); x.lineTo(i*s+s*0.55,j*s+4); x.lineTo(i*s+s*0.75,j*s+4); x.lineTo(i*s+4,j*s+s*0.75); x.fill(); }
  if(inlay){ for(let j=0;j<=n;j++) for(let i=0;i<=n;i++){ if((i+j)%2) continue; x.fillStyle=inlay; x.beginPath(); x.moveTo(i*s,j*s-5); x.lineTo(i*s+5,j*s); x.lineTo(i*s,j*s+5); x.lineTo(i*s-5,j*s); x.fill(); } } }); }
function floorTex(id){ const F=wd.floor; if(id==='hallenbad') return glossTiles('hb',2,['#a8ece0','#f4fbff'],'#5fa2b0','#ff9ad5'); if(id==='liminal') return glossTiles('lim',4,['#fdfcf6','#f4f6f0'],'#b8d2d4',null); if(id==='freibad') return T2.grass(F[0],'#9ad860'); if(id==='alien') return cvTex('alienfloor',32,32,(x,w,h,r)=>{ x.drawImage(T2.sand(F[0]),0,0); for(let i=0;i<10;i++){ x.fillStyle=r()<0.5?'#59ffe9':'#ff3fd8'; x.fillRect(r()*w|0,r()*h|0,1,1); } }); return T2.sand(F[0]); }
export function wallVar(dir,i){ const lim=wd.liminal; if(dir==='n'){ if(i%2===0) return 1; return (lim?[0,2,0,4,0,3]:[0,3,0,4,0,0,2,0])[((i-1)/2|0)%(lim?6:8)]; } if(i%2===0) return 1; return (lim?[0,2,3]:[0,0,3,0])[((i-1)/2|0)%(lim?3:4)]; }
function walls(f){ const H=wd.liminal?150:118; const id=wd.id; const HU=+(H/39.19).toFixed(2);
  BK.newFrame(6000); const K=2.6; const RA=wd.liminal?0.26:0.17;
  // Spiegelung der Wände im Hochglanz-Boden
  f.save(); f.globalAlpha=RA; for(let y=0;y<wd.gh;y++){ const sp=BK.propSprite('wall:'+id+':w:'+wallVar('w',y)+':'+HU,1,K,{force:true}); const p=iso(0,y); if(sp){ f.save(); f.translate(p.x,p.y); f.scale(1,-0.55); BK.draw(f,sp,0,0); f.restore(); } }
  for(let x=0;x<wd.gw;x++){ const sp=BK.propSprite('wall:'+id+':n:'+wallVar('n',x)+':'+HU,1,K,{force:true}); const p=iso(x,0); if(sp){ f.save(); f.translate(p.x,p.y); f.scale(1,-0.55); BK.draw(f,sp,0,0); f.restore(); } } f.restore();
  { const [x0,y0,x1,y1]=land(); const R=wd.liminal?['arch','arch','duck','eye']:['arch','duck','eye','ring']; for(let y=1;y<wd.gh;y++) for(let x=1;x<wd.gw;x++){ if(x>=x0-1&&y>=y0-1&&x<x1+1&&y<y1+1) continue; const hv=hash(x*7+3,y*5+1); if(hv>(wd.liminal?0.975:0.972)){ const k=R[Math.floor(hash(x,y*3)*R.length)]; const sp=BK.propSprite('relic:'+k,1,2.2); const p=iso(x+0.5,y+0.5); const fl=(k==='eye'||k==='ring'||k==='cube')?-34:12; if(sp){ if(fl<0) ellipse(f,p.x,p.y,16,7,'rgba(20,0,40,0.25)'); BK.draw(f,sp,p.x,p.y+fl,false,k==='arch'?0.9:0.7); } } } }
  for(let y=wd.gh-1;y>=0;y--){ const sp=BK.propSprite('wall:'+id+':w:'+wallVar('w',y)+':'+HU,1,K,{force:true}); const p=iso(0,y); if(sp) BK.draw(f,sp,p.x,p.y); }
  for(let x=0;x<wd.gw;x++){ const sp=BK.propSprite('wall:'+id+':n:'+wallVar('n',x)+':'+HU,1,K,{force:true}); const p=iso(x,0); if(sp) BK.draw(f,sp,p.x,p.y); }
  const cp=BK.propSprite('corner:'+id+':'+HU,1,K,{force:true}); if(cp){ const p=iso(0,0); BK.draw(f,cp,p.x,p.y); }
  BK.newFrame(5);
}
function hedges(f){ const id=wd.id; const H=id==='alien'?0:22;
  BK.newFrame(4000); const spr=(kind,s,gx,gy)=>{ const sp=BK.propSprite(kind,s,1.6,{force:true}); const p=iso(gx,gy); const g=f.createRadialGradient(p.x+12,p.y+4,1,p.x+12,p.y+4,26*s); g.addColorStop(0,id==='alien'?'rgba(255,63,216,0.28)':'rgba(30,40,10,0.32)'); g.addColorStop(1,'rgba(0,0,0,0)'); f.save(); f.translate(p.x+12,p.y+4); f.scale(1,0.45); f.translate(-p.x-12,-p.y-4); f.fillStyle=g; f.fillRect(p.x-20*s,p.y-30*s,64*s,64*s); f.restore(); if(sp) BK.draw(f,sp,p.x,p.y); };
  if(id==='freibad'){ const lv=T2.leaves('#3f7a2a','#5fa83a'); const trees=[]; for(let x=0;x<wd.gw;x++){ if(x%3===0) trees.push([x-0.6,-1.4]); } for(let y=0;y<wd.gh;y++){ if(y%3===1) trees.push([-1.4,y-0.4]); } trees.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])); for(const [gx,gy] of trees) spr('laub',[0.9,1.1,1.25][Math.floor(hash(gx*3,gy*5)*3)],gx,gy);
    for(let x=0;x<wd.gw;x++){ const a=iso(x,0),b=iso(x+1,0); texPoly(f,[a,b,{x:b.x,y:b.y-H},{x:a.x,y:a.y-H}],wallPat(f,lv,'n')); poly(f,[{x:a.x,y:a.y-H},{x:b.x,y:b.y-H},{x:b.x+4,y:b.y-H-6},{x:a.x+4,y:a.y-H-6}],'#5fa83a'); }
    for(let y=0;y<wd.gh;y++){ const a=iso(0,y),b=iso(0,y+1); texPoly(f,[a,b,{x:b.x,y:b.y-H},{x:a.x,y:a.y-H}],wallPat(f,lv,'w')); poly(f,[a,b,{x:b.x,y:b.y-H},{x:a.x,y:a.y-H}],'rgba(0,0,0,0.2)'); } }
  if(id==='strand'||id==='alien'){ const pts=[]; for(let x=0;x<wd.gw;x+=2) pts.push([x,-0.9,hash(x,1)]); for(let y=0;y<wd.gh;y+=2) pts.push([-0.9,y,hash(y,3)]); pts.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])); for(const [gx,gy,h] of pts) spr(id==='strand'?'palme':'pilz',id==='strand'?[0.9,1.1,1.3][(h*3)|0]:[0.7,1.0,1.3][(h*3)|0],gx,gy); }
  BK.newFrame(5);
}
function sea(){ const id=wd.id; if(!wd.sea) return; // Meer jenseits x=gw
  const a=iso(wd.gw,-6), b=iso(wd.gw+14,-6), cc=iso(wd.gw+14,wd.gh+8), d=iso(wd.gw,wd.gh+8);
  const g=c.createLinearGradient(d.x,d.y,b.x,b.y); g.addColorStop(0,id==='alien'?'#ff3fd8':'#4fd8e8'); g.addColorStop(0.3,id==='alien'?'#8a2be2':'#1f9ad0'); g.addColorStop(1,id==='alien'?'#2a0a5a':'#0a4f8a'); poly(c,[a,b,cc,d],g);
  c.save(); c.globalCompositeOperation='lighter'; for(let k=0;k<6;k++){ const off=((G.t*0.25+k/6)%1)*3; c.strokeStyle=`rgba(255,255,255,${0.35*(1-off/3)})`; c.lineWidth=2; c.beginPath(); for(let y=-6;y<=wd.gh+8;y+=0.5){ const p=iso(wd.gw+0.2+off+Math.sin(y*1.3+G.t+k)*0.15,y); if(y===-6) c.moveTo(p.x,p.y); else c.lineTo(p.x,p.y); } c.stroke(); } c.restore();
  // Brandung
  c.strokeStyle='rgba(255,255,255,0.85)'; c.lineWidth=3; c.beginPath(); for(let y=-6;y<=wd.gh+8;y+=0.4){ const p=iso(wd.gw+0.05+Math.sin(y*2+G.t*1.5)*0.08,y); if(y===-6) c.moveTo(p.x,p.y); else c.lineTo(p.x,p.y); } c.stroke(); }

function customStandee(c2,x,y,item,t,opts={}){ const el=item.el; if(!el) return; const vw=el.videoWidth||el.naturalWidth||el.width, vh=el.videoHeight||el.naturalHeight||el.height; if(!vw||!vh) return;
  const H=opts.h||46, Wd=H*0.75; const br=1+Math.sin(t*1.8+(opts.seed||0))*0.02; const sway=Math.sin(t*1.1+(opts.seed||0))*0.03;
  c2.save(); c2.translate(x,y); ellipse(c2,0,0,Wd*0.45,4,'rgba(0,15,35,0.3)'); c2.rotate(sway); c2.scale(1,br);
  const cr=item.crop||{z:1,ox:0,oy:0}; const srcAsp=vw/vh, dstAsp=0.75; let sw,sh; if(srcAsp>dstAsp){ sh=vh/cr.z; sw=sh*dstAsp; } else { sw=vw/cr.z; sh=sw/dstAsp; } let sx=(vw-sw)/2+cr.ox*vw*0.5, sy=(vh-sh)/2+cr.oy*vh*0.5; sx=clamp(sx,0,vw-sw); sy=clamp(sy,0,vh-sh);
  c2.fillStyle='#fff'; rr(c2,-Wd/2-1.5,-H-1.5,Wd+3,H+3,5); c2.fill(); c2.save(); rr(c2,-Wd/2,-H,Wd,H,4); c2.clip(); try{ c2.drawImage(el,sx,sy,sw,sh,-Wd/2,-H,Wd,H); }catch(e){}
  if(opts.shine){ c2.globalCompositeOperation='lighter'; const g=c2.createLinearGradient(-Wd/2,-H,Wd/2,0); const ph=(t*0.5)%1; g.addColorStop(Math.max(0,ph-0.15),'rgba(255,230,160,0)'); g.addColorStop(ph,'rgba(255,240,190,0.55)'); g.addColorStop(Math.min(1,ph+0.15),'rgba(255,230,160,0)'); c2.fillStyle=g; c2.fillRect(-Wd/2,-H,Wd,H); }
  c2.restore(); c2.strokeStyle='rgba(30,40,60,0.6)'; c2.lineWidth=0.8; rr(c2,-Wd/2-1.5,-H-1.5,Wd+3,H+3,5); c2.stroke(); c2.restore(); }

// ---------- 1.4: Baustelle (Bauzaun, Gerüst, Hämmern, Funken, Staub, Fortschritt) ----------
function arrowRot(x,y,rot,t){ const ang=[-0.46,0.46,Math.PI-0.46,Math.PI+0.46][rot&3]; const L=22; c.save(); c.translate(x,y); c.scale(1,0.5); c.rotate(ang); c.strokeStyle='rgba(255,255,255,0.95)'; c.fillStyle='#ffd23f'; c.lineWidth=2.4; c.beginPath(); c.moveTo(0,0); c.lineTo(L,0); c.stroke(); c.beginPath(); c.moveTo(L+8,0); c.lineTo(L-2,-6); c.lineTo(L-2,6); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function drawSite(b,t,WID){ const tot=Math.max(1,(b.buildEnd-(b.buildStart||b.buildEnd-1000))/1000), left=buildLeft(b); const prog=clamp(1-left/tot,0,1);
  const A=iso(b.x,b.y), B2=iso(b.x+b.w,b.y), C=iso(b.x+b.w,b.y+b.h), D=iso(b.x,b.y+b.h); const m=iso(b.x+b.w/2,b.y+b.h/2);
  poly(c,[A,B2,C,D],'rgba(128,96,62,0.75)','rgba(70,45,20,0.7)',1); for(let i=0;i<10;i++){ const q=iso(b.x+hash(i,b.id)*b.w,b.y+hash(i+3,b.id)*b.h); ellipse(c,q.x,q.y,2.4,1.2,'rgba(70,50,30,0.5)'); }
  let topY=m.y-40; if(b.type==='liege'){ topY=m.y-30; c.save(); c.globalAlpha=0.35+0.6*prog; FB.lounger(c,1,b.rot||0,m.x,m.y+2,{scale:LSC}); c.restore(); }
  else if(SP.hasPaint(b.type)){ const r=SP.paintRect(b); if(r){ const hh=r.h*(0.12+0.88*prog); c.save(); c.beginPath(); c.rect(r.x-40,r.y+r.h-hh,r.w+80,hh+40); c.clip(); c.globalAlpha=0.5+0.4*prog; SP.drawBuilding(c,b,t,WID,true); c.restore(); topY=r.y+r.h-hh; b._r=r;
    // Gerüst
    const H=Math.max(30,r.h*0.8); c.strokeStyle='rgba(150,155,160,0.95)'; c.lineWidth=1.6; for(const P of [A,B2,C,D]){ if(P===A) continue; c.beginPath(); c.moveTo(P.x,P.y); c.lineTo(P.x,P.y-H); c.stroke(); }
    c.strokeStyle='rgba(200,150,80,0.95)'; c.lineWidth=2.2; for(let k=1;k<=3;k++){ const yy=k*H/3.2; c.beginPath(); c.moveTo(D.x,D.y-yy); c.lineTo(C.x,C.y-yy); c.lineTo(B2.x,B2.y-yy); c.stroke(); }
    c.strokeStyle='rgba(150,155,160,0.8)'; c.lineWidth=1; c.beginPath(); c.moveTo(D.x,D.y); c.lineTo(C.x,C.y-H*0.94); c.moveTo(C.x,C.y); c.lineTo(B2.x,B2.y-H*0.94); c.stroke(); } }
  else { c.save(); c.globalAlpha=0.35*(1-prog)+0.15; poly(c,[A,B2,C,D],'rgba(90,60,30,0.6)'); c.restore(); }
  // Bauzaun vorne (rot-weiß)
  const fence=(P,Q)=>{ const n=Math.max(2,Math.round(Math.hypot(Q.x-P.x,Q.y-P.y)/9)); for(let i=0;i<n;i++){ const u0=i/n, u1=(i+1)/n; const a={x:P.x+(Q.x-P.x)*u0,y:P.y+(Q.y-P.y)*u0+3}, z={x:P.x+(Q.x-P.x)*u1,y:P.y+(Q.y-P.y)*u1+3}; c.fillStyle=i%2?'#ffffff':'#e03a2f'; c.beginPath(); c.moveTo(a.x,a.y-9); c.lineTo(z.x,z.y-9); c.lineTo(z.x,z.y-5); c.lineTo(a.x,a.y-5); c.closePath(); c.fill(); c.fillStyle='#555'; c.fillRect(a.x-0.6,a.y-10,1.2,10); } };
  fence(D,C); fence(C,B2);
  // Arbeiter hämmert
  const wp=iso(b.x+b.w+0.25,b.y+b.h+0.25); SP.drawChar(c,'hausmeister',wp.x,wp.y,{t,anim:'repair',dir:2,seed:b.id});
  const hit=Math.sin(t*12.5+b.id)>0.82; if(hit){ for(let i=0;i<5;i++){ const a=-Math.PI*(0.1+0.8*hash(i,(t*12)|0)); star(c,wp.x-10+Math.cos(a)*7,wp.y-12+Math.sin(a)*7,1.6,'#ffd23f'); } }
  // Funken an der Baukante, Staub am Boden
  for(let i=0;i<4;i++){ const ph=(t*1.7+i/4+hash(i,b.id))%1; const sx=m.x+(hash(i,b.id+7)-0.5)*b.w*26; star(c,sx+ph*8*(i%2?1:-1),topY+4+ph*ph*18,2.2*(1-ph)+0.3,`rgba(255,${200+((i*30)%55)},90,${1-ph})`); }
  for(let i=0;i<3;i++){ const ph=(t*0.6+i/3)%1; ellipse(c,C.x-12+i*10+ph*6,C.y-2-ph*10,3+ph*7,2+ph*3,`rgba(205,190,165,${0.45*(1-ph)})`); }
  // Fortschritt + Countdown
  const bw2=54, by2=Math.min(topY,m.y-28)-16; c.fillStyle='rgba(15,10,30,0.82)'; rr(c,m.x-bw2/2-3,by2-12,bw2+6,20,6); c.fill(); c.fillStyle='rgba(255,255,255,0.18)'; rr(c,m.x-bw2/2,by2+1,bw2,4,2); c.fill(); c.fillStyle='#ffd23f'; rr(c,m.x-bw2/2,by2+1,bw2*prog,4,2); c.fill();
  c.font='bold 8px "Nunito",sans-serif'; c.textAlign='center'; c.fillStyle='#fff'; c.fillText('🔨 '+fmtDur(left),m.x,by2-2); }
function siteLabel(b,t){ const tot=Math.max(1,(b.buildEnd-(b.buildStart||b.buildEnd-1000))/1000), left=buildLeft(b); const prog=clamp(1-left/tot,0,1); const m=iso(b.x+b.w/2,b.y+b.h/2); const bw2=54, by2=m.y-64; c.fillStyle='rgba(15,10,30,0.82)'; rr(c,m.x-bw2/2-3,by2-12,bw2+6,20,6); c.fill(); c.fillStyle='rgba(255,255,255,0.18)'; rr(c,m.x-bw2/2,by2+1,bw2,4,2); c.fill(); c.fillStyle='#ffd23f'; rr(c,m.x-bw2/2,by2+1,bw2*prog,4,2); c.fill(); c.font='bold 8px Nunito,sans-serif'; c.textAlign='center'; c.fillStyle='#fff'; c.fillText('🔨 '+fmtDur(left),m.x,by2-2); const wp=iso(b.x+b.w+0.25,b.y+b.h+0.25); SP.drawChar(c,'hausmeister',wp.x,wp.y,{t,anim:'repair',dir:2,seed:b.id}); }
// ---------- 1.3: gemalte Figuren ----------
function fkkFor(v,on){ return on&&v.stage==='play'; }
function faceDir(v,tx,ty){ return FB.dirOf(tx-v.gx,ty-v.gy,v.fd??0); }
function drawVisitor(v,t,fkkOn){ const p=iso(v.gx,v.gy); const id=SP.castId(v); const fk=fkkFor(v,fkkOn)&&FB.fkkMode(id)?true:false;
  if(v.state==='lie'&&v.bref&&v.bref.type==='liege') return; // liegt als echte 3D-Figur auf der Liege (drawLounger)
  if(v.state==='swim'&&v.jumpT>0){ const b=findB(v.target); const u=1-v.jumpT/0.75; const a=iso(v.jx??v.gx,v.jy??v.gy), z=iso(v.gx,v.gy); const x=a.x+(z.x-a.x)*u, y=a.y+(z.y-a.y)*u-Math.sin(u*Math.PI)*34+u*8; SP.drawChar(c,id,x,y,{t,anim:'bomb',dir:faceDir(v,v.gx+(v.gx-(v.jx??v.gx)),v.gy+(v.gy-(v.jy??v.gy))),fkk:fk,seed:v.id}); return; }
  if(v.state==='sit'&&v.bref){ const r=v.bref._r||SP.paintRect(v.bref); const bp=r?{x:r.x+r.w*0.5,y:r.y+r.h*0.66}:iso(v.bref.x+0.5,v.bref.y+0.5); SP.drawChar(c,id,bp.x+((v.id%2)?-5:5),bp.y,{t,anim:'sit',fkk:fk,dir:(v.bref.rot&1)?(v.id%2?1:0):(v.id%2?0:1),seed:v.id}); return; }
  { const walk=v.state==='walk'&&!(v.scare>0)&&!(v.igitt>0.6)&&!v.chat&&!(v.cheer>0); let anim=walk?'walk':'stand'; let dir=v.fd??0;
    if(v.scare>0){ anim='scared'; const sp=G.spanners[0]; if(sp) dir=faceDir(v,sp.gx,sp.gy); }
    else if(v.igitt>0.6) anim='igitt';
    else if(v.chat){ anim=v.chat.k; dir=faceDir(v,v.chat.o.gx,v.chat.o.gy); }
    else if(v.cheer>0) anim='cheer';
    else if(v.state==='stand'&&v.face){ const b=v.face; dir=faceDir(v,b.x+b.w/2,b.y+b.h/2); if(v.eat) anim='eat'; else if(v.shower) anim='shower'; }
    const o={t,anim,dir,ph:v.phase,fkk:fk,seed:v.id}; if(v.scare>0){ o.shake=0.7; o.tint=['#ffffff',0.1]; } if(v.sweat>0){ o.tint=['#ff4a2a',0.14]; }
    const r=SP.drawChar(c,id,p.x,p.y,o); const top=p.y-(r?r.H:50);
    if(v.shower){ const hx=p.x+(dir===0||dir===3?6:-6); for(let i=0;i<9;i++){ const ph=(t*2.6+i/9)%1; c.strokeStyle=`rgba(205,242,255,${0.9-ph*0.6})`; c.lineWidth=0.9; c.beginPath(); c.moveTo(hx-4+i,top-10+ph*6); c.lineTo(hx-7+i*1.6,top-10+Math.min(1,ph+0.35)*(p.y-top+8)); c.stroke(); } c.fillStyle='#b8c4cc'; c.fillRect(hx-5,top-14,10,3); ellipse(c,p.x,p.y+1,9,3,'rgba(200,240,255,0.35)'); for(let i=0;i<4;i++){ const ph=(t*1.8+i/4)%1; c.strokeStyle=`rgba(255,255,255,${0.7*(1-ph)})`; c.beginPath(); c.ellipse(p.x+(i-1.5)*4,p.y+1,1+ph*3,0.6+ph*1.2,0,0,7); c.stroke(); } }
    if(v.eat&&v.state==='stand'){ SP.icon(c,v.eat,p.x+(dir===1||dir===2?-12:12),top+18+Math.sin(t*8)*1.2,0.7,t); }
    if(v.sweat>0){ for(let i=0;i<3;i++){ const ph=(t*1.6+i/3)%1; c.fillStyle=`rgba(140,220,255,${0.9*(1-ph)})`; c.beginPath(); c.ellipse(p.x-6+i*6,top+6+ph*16,1,1.6,0,0,7); c.fill(); } if(v.sweat>5) SP.icon(c,'sweat',p.x,top-8,0.9,t); }
    if(v.scare>0) SP.icon(c,'scared',p.x,top-8,0.95,t); else if(v.igitt>0) SP.icon(c,'igitt',p.x,top-8,0.95,t);
    if(v.vip){ badge(c,p.x,top-14,'vip',t); } } }
// 1.4: echte 3D-Liege (4 Ausrichtungen) mit plastisch liegender Figur, Handtuch und weichem Schatten
let LSC=0.8; function drawLounger(b,t,fkkOn){ LSC=G.v20?1:0.8; const m=iso(b.x+b.w/2,b.y+b.h/2); const v=G.vis.find(x=>x.state==='lie'&&x.bref===b); const id=v?SP.castId(v):null; const fk=v&&fkkFor(v,fkkOn)?FB.fkkMode(id):null;
  const ok=FB.lounger(c,b.lvl||1,b.rot||0,m.x,m.y+2,{id,v:v&&v.flip?1:0,t,seed:v?v.id:0,fkk:fk,scale:LSC}); if(!ok&&SP.hasPaint('liege')) SP.drawBuilding(c,b,t,wd.id); b._r={x:m.x-26,y:m.y-34,w:52,h:42,k:1};
  if(v&&v.moodT>0) SP.icon(c,v.moodIc||'sun',m.x+4,m.y-36-Math.sin(t*3)*1.5,0.95,t); }
// 1.5: Wellenring als vorgerenderte Grafik (statt 2 Ellipsen-Striche pro Schwimmer und Bild)
let RING=null; function ringImg(){ if(RING) return RING; RING=document.createElement('canvas'); RING.width=72; RING.height=28; const x=RING.getContext('2d'); x.strokeStyle='#fff'; x.lineWidth=2.2; x.beginPath(); x.ellipse(36,14,34,12.5,0,0,Math.PI*2); x.stroke(); return RING; }
function drawSwimmer(v,t,fkkOn){ const s0=iso(v.gx,v.gy); const x=s0.x, y=s0.y+5; const id=SP.castId(v); const rg=ringImg(); const ga=c.globalAlpha;
  if(!window.__noRing) for(let k=0;k<2;k++){ const ph=(t*0.8+k*0.5+v.id*0.13)%1; const rx=7+ph*10, ry=2.6+ph*4; c.globalAlpha=ga*0.6*(1-ph); c.drawImage(rg,x-rx,y+1-ry,rx*2,ry*2); } c.globalAlpha=ga;
  if(v.jumpT>0) return; const st=Math.sin(v.phase*4+v.id); SP.drawChar(c,id,x,y+st*0.8,{t,anim:v.plT>0?'planschen':'swim',dir:v.fd??0,fkk:fkkFor(v,fkkOn),seed:v.id});
  if(v.plT>0){ for(let i=0;i<6;i++){ const ph=(t*2.2+i/6)%1; const a=-Math.PI*(0.15+0.7*hash(i,v.id)); ellipse(c,x+Math.cos(a)*(4+ph*12),y-2+Math.sin(a)*ph*14+ph*ph*10,1.3,1.3,`rgba(235,252,255,${1-ph})`); } }
  if(Math.sin(v.phase*2.3+v.id)>0.92){ for(let i=0;i<5;i++){ const a=-Math.PI*(0.2+0.6*hash(i,v.id)); ellipse(c,x+(v.dir<0?-8:8)+Math.cos(a)*5,y-2+Math.sin(a)*5,1.2,1.2,'rgba(235,252,255,0.9)'); } }
  if(v.drown){ for(let i=0;i<4;i++){ const ph=(t*2+i/4)%1; c.strokeStyle=`rgba(255,255,255,${1-ph})`; c.beginPath(); c.arc(x,y,4+ph*12,0,7); c.stroke(); } } }
function drawTub(v,b,t,k,fkkOn){ const r=b._r||SP.paintRect(b); if(!r) return; const id=SP.castId(v); const cold=b.type==='eiswasser';
  const x=cold?r.x+r.w*0.5:r.x+r.w*(0.33+(k%2)*0.34), y=cold?r.y+r.h*0.36:r.y+r.h*(0.36+((k>>1)%2)*0.1);
  SP.drawChar(c,id,x,y,{t,anim:'tub',fkk:fkkFor(v,fkkOn),dir:k%2,seed:v.id,shake:cold?1.1:0,tint:cold?['#7fd0ff',0.2]:null});
  if(cold){ SP.icon(c,'brrr',x,y-28,0.9,t); if(!v.said&&canSay(v)) v.said={text:'Brrr!',t:1.2}; } else if(Math.sin(t*0.8+v.id)>0.7) SP.icon(c,'heart',x,y-28,0.8,t); }
function drawSpanner(sp,t,noMarker){ const p=iso(sp.gx,sp.gy); SP.drawChar(c,'spanner',p.x,p.y,{t,anim:'peek',seed:sp.id||0,dir:((sp.gx*7+sp.gy*3)|0)%2,scale:sp.papa?1.08:1});
  if(Math.sin(t*5+(sp.id||0))>0.75){ c.save(); c.globalCompositeOperation='lighter'; ellipse(c,p.x+(((sp.gx*7+sp.gy*3)|0)%2===1?-4:4),p.y-38,4,4,'rgba(255,255,255,0.8)'); c.restore(); }
  if(noMarker) return; const pul=0.5+0.5*Math.sin(t*8); c.fillStyle=`rgba(255,60,60,${0.6+0.4*pul})`; c.beginPath(); c.moveTo(p.x,p.y-74); c.lineTo(p.x-7,p.y-62); c.lineTo(p.x+7,p.y-62); c.closePath(); c.fill(); c.fillStyle='#fff'; c.font='bold 9px sans-serif'; c.textAlign='center'; c.fillText('!',p.x,p.y-64);
  if(sp.said) bubble(c,p.x,p.y-76,sp.said.text,{size:8}); }
function drawRobot(s,t){ const im=SP.img('b_robot'); if(!im) return; const p=iso(s.gx,s.gy); const w=30, h=im.height*w/im.width; c.save(); c.imageSmoothingEnabled=true; c.drawImage(im,p.x-w/2,p.y-h+8,w,h); c.restore(); c.strokeStyle='rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(p.x,p.y+5,16+Math.sin(t*4)*2,6,0,0,7); c.stroke(); }
// Atmosphäre: Prisma-Strahlen, Neon, Dunst
function atmosphere(t){ const id=wd.id; c.save();
  if(wd.indoor){ c.globalCompositeOperation='lighter'; const cols=['255,80,80','255,170,60','255,240,90','90,255,140','80,200,255','170,110,255']; const L=land(); for(let i=0;i<3;i++){ const gx=L[0]+(L[2]-L[0])*(0.2+0.3*i), p0=iso(gx,L[1]); const sway=Math.sin(t*0.15+i)*30; for(let k=0;k<cols.length;k++){ const off=k*7; const a=0.05+0.02*Math.sin(t*0.6+i+k); c.fillStyle=`rgba(${cols[k]},${a})`; c.beginPath(); c.moveTo(p0.x+off-10,p0.y-130); c.lineTo(p0.x+off-3,p0.y-130); c.lineTo(p0.x+off-60+sway,p0.y+260); c.lineTo(p0.x+off-74+sway,p0.y+260); c.closePath(); c.fill(); } } }
  if(id==='strand'||id==='alien'){ c.globalCompositeOperation='lighter'; const a0=iso(wd.gw-2.2,-6), a1=iso(wd.gw,-6), a2=iso(wd.gw,wd.gh+8), a3=iso(wd.gw-2.2,wd.gh+8); const g=c.createLinearGradient(a0.x,a0.y,a1.x,a1.y); const col=id==='alien'?'255,63,216':'255,190,110'; g.addColorStop(0,`rgba(${col},0)`); g.addColorStop(1,`rgba(${col},0.32)`); c.fillStyle=g; c.beginPath(); c.moveTo(a0.x,a0.y); c.lineTo(a1.x,a1.y); c.lineTo(a2.x,a2.y); c.lineTo(a3.x,a3.y); c.closePath(); c.fill();
    for(let i=0;i<30;i++){ const ph=(t*0.5+hash(i,31))%1; if(ph>0.4) continue; const p=iso(wd.gw-0.2-hash(i,32)*1.8,hash(i,33)*wd.gh); const al=Math.sin(ph/0.4*Math.PI); star(c,p.x,p.y,1+al*2.2,`rgba(255,240,200,${0.8*al})`); } }
  if(id==='alien'){ c.globalCompositeOperation='lighter'; for(let i=0;i<40;i++){ const p=iso(hash(i,41)*wd.gw,hash(i,42)*wd.gh); const pu=0.5+0.5*Math.sin(t*1.5+i); const rg=c.createRadialGradient(p.x,p.y,1,p.x,p.y,18); const col=i%3?'89,255,233':'255,63,216'; rg.addColorStop(0,`rgba(${col},${0.22*pu})`); rg.addColorStop(1,`rgba(${col},0)`); c.fillStyle=rg; c.fillRect(p.x-18,p.y-18,36,36); } }
  c.restore(); }
function sunLight(t){ const id=wd.id; c.save(); if(id==='freibad'){ c.globalCompositeOperation='soft-light'; const g=c.createLinearGradient(0,0,G.W,G.H); g.addColorStop(0,'rgba(255,214,140,0.55)'); g.addColorStop(1,'rgba(60,40,90,0.35)'); c.fillStyle=g; c.fillRect(0,0,G.W,G.H); }
  if(id==='strand'){ c.globalCompositeOperation='soft-light'; const g=c.createLinearGradient(G.W,0,0,G.H); g.addColorStop(0,'rgba(255,150,60,0.7)'); g.addColorStop(0.6,'rgba(255,110,90,0.35)'); g.addColorStop(1,'rgba(90,40,120,0.4)'); c.fillStyle=g; c.fillRect(0,0,G.W,G.H); c.globalCompositeOperation='lighter'; const sg=c.createRadialGradient(G.W*0.9,G.H*0.05,4,G.W*0.9,G.H*0.05,G.W*0.45); sg.addColorStop(0,'rgba(255,200,120,0.22)'); sg.addColorStop(1,'rgba(255,120,60,0)'); c.fillStyle=sg; c.fillRect(0,0,G.W,G.H); }
  if(id==='alien'){ c.globalCompositeOperation='soft-light'; const g=c.createLinearGradient(0,0,0,G.H); g.addColorStop(0,'rgba(120,60,255,0.5)'); g.addColorStop(1,'rgba(255,60,200,0.35)'); c.fillStyle=g; c.fillRect(0,0,G.W,G.H); }
  if(id==='hallenbad'){ c.globalCompositeOperation='soft-light'; const g=c.createLinearGradient(0,0,G.W,G.H); g.addColorStop(0,'rgba(255,170,230,0.45)'); g.addColorStop(1,'rgba(90,230,255,0.35)'); c.fillStyle=g; c.fillRect(0,0,G.W,G.H); }
  c.restore(); }
// 1.5: Performance – Verläufe/Leuchtflecken einmal vorrendern statt jedes Bild neu erzeugen
const BEAM={wd:null,g:[]}; const GLOW={}; function glowSprite(col){ let s=GLOW[col]; if(s) return s; s=document.createElement('canvas'); s.width=s.height=96; const x=s.getContext('2d'); const g=x.createRadialGradient(48,48,1,48,48,47); g.addColorStop(0,`rgba(${col},0.16)`); g.addColorStop(1,`rgba(${col},0)`); x.fillStyle=g; x.fillRect(0,0,96,96); GLOW[col]=s; return s; }
const VIG={k:'',cv:null}; function vignetteLayer(){ const k=G.W+'x'+G.H+wd.id; if(VIG.k===k&&VIG.cv) return VIG.cv; const cv=VIG.cv||document.createElement('canvas'); cv.width=Math.max(1,Math.round(G.W/2)); cv.height=Math.max(1,Math.round(G.H/2)); const x=cv.getContext('2d'); x.clearRect(0,0,cv.width,cv.height); x.scale(0.5,0.5);
  const vg=x.createRadialGradient(G.W/2,G.H/2,G.H*0.35,G.W/2,G.H/2,G.W*0.75); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,wd.alien?'rgba(30,0,60,0.45)':wd.liminal?'rgba(200,220,215,0.25)':'rgba(10,20,40,0.32)'); x.fillStyle=vg; x.fillRect(0,0,G.W,G.H);
  const hz={hallenbad:'255,170,235',liminal:'255,255,250',freibad:'255,236,190',strand:'255,170,110',alien:'150,70,230'}[wd.id]||'255,255,255'; const hg=x.createLinearGradient(0,0,0,G.H*0.45); hg.addColorStop(0,`rgba(${hz},0.21)`); hg.addColorStop(1,`rgba(${hz},0)`); x.fillStyle=hg; x.fillRect(0,0,G.W,G.H*0.45); const bg=x.createLinearGradient(0,G.H,0,G.H*0.7); bg.addColorStop(0,`rgba(${hz},0.14)`); bg.addColorStop(1,`rgba(${hz},0)`); x.fillStyle=bg; x.fillRect(0,G.H*0.7,G.W,G.H*0.3); VIG.k=k; VIG.cv=cv; return cv; }
export function render(){ BK.newFrame(G.bakeMs||7); FB.pump(G.figMs||6); if(G.vel&&!ptrs.size&&(Math.abs(G.vel.x)+Math.abs(G.vel.y))>0.05){ G.cam.x+=G.vel.x; G.cam.y+=G.vel.y; G.vel.x*=0.9; G.vel.y*=0.9; clampCam(); } c.imageSmoothingEnabled=false; const z=G.cam.z; const V=!!(G.v20&&V20.v20ok()); if(!V&&(G.floorDirty||!floorInfo||Math.abs(G.floorZ/(z*G.dpr)-1)>0.35)) renderFloor(); const CAPA=V?[]:null;
  if(V){ c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height); } else { c.setTransform(G.dpr,0,0,G.dpr,0,0); bgSky(); }
  c.setTransform(G.dpr*z,0,0,G.dpr*z,G.dpr*(G.W/2-G.cam.x*z),G.dpr*(G.H/2-G.cam.y*z)); const t=G.t, Wd=wd, Wc=cur();
  if(!V){ sea();
  c.drawImage(floorCv,floorInfo.minx,floorInfo.miny,floorCv.width/floorInfo.fs,floorCv.height/floorInfo.fs); }
  // Lichtstrahlen + Staub (Innenwelten)
  if(wd.indoor&&!V){ c.save(); c.globalCompositeOperation='lighter'; const lim=wd.liminal; const Hh=lim?150:118; if(BEAM.wd!==wd){ BEAM.wd=wd; BEAM.g=[]; } for(let x=0;x<wd.gw;x++){ if(wallVar('n',x)!==0) continue; const a=iso(x+0.18,0), b=iso(x+0.82,0); const fl=0.85+0.15*Math.sin(t*0.7+x); let g=BEAM.g[x]; if(!g){ g=c.createLinearGradient(a.x,a.y-Hh*0.75,a.x-60,a.y+110); g.addColorStop(0,lim?'rgba(255,246,210,0.2)':'rgba(255,190,240,0.2)'); g.addColorStop(1,'rgba(255,220,250,0)'); BEAM.g[x]=g; } c.globalAlpha=fl; c.fillStyle=g; c.beginPath(); c.moveTo(a.x,a.y-Hh*0.78); c.lineTo(b.x,b.y-Hh*0.78); c.lineTo(b.x-96,b.y+120); c.lineTo(a.x-96,a.y+120); c.closePath(); c.fill(); } c.globalAlpha=1;
    for(let gy=2;gy<wd.gh;gy+=5) for(let gx=2;gx<wd.gw;gx+=5){ const p=iso(gx+0.5,gy+0.5); const pu=0.75+0.25*Math.sin(t*1.3+gx*0.7+gy); const col=lim?((gx+gy)%2?'255,236,170':'170,240,255'):((gx+gy)%2?'255,120,230':'90,255,240'); c.globalAlpha=pu; c.drawImage(glowSprite(col),p.x-72,p.y-36,144,72); } c.globalAlpha=1;
    for(let i=0;i<70;i++){ const gx=hash(i,11)*wd.gw, gy=hash(i,12)*wd.gh*0.6; const p=iso(gx,gy); const yy=p.y-30-((t*6+hash(i,13)*80)%80); const al=0.25+0.35*Math.sin(t*2+i); if(al<=0) continue; c.fillStyle=i%3?`rgba(255,240,255,${al})`:`rgba(120,255,240,${al})`; c.fillRect(p.x+Math.sin(t+i)*6,yy,1.2,1.2); } c.restore(); }
  const swim=[]; const custom=customFor(); const fkkOn=!!S.opts.fkk; const WID=wd.id;
  // Spiegelungen der gemalten Gebäude im nassen Boden (Innenwelten)
  if(V) FB.setCapture(CAPA);
  if(wd.indoor&&!V){ c.save(); for(const b of Wc.b){ if(!SP.hasPaint(b.type)) continue; const r=SP.paintRect(b); if(!r) continue; const im=SP.img('b_'+b.type); const by=r.y+r.h; c.globalAlpha=wd.liminal?0.2:0.16; c.save(); c.beginPath(); const fp=[iso(b.x-0.6,b.y-0.6),iso(b.x+b.w+0.9,b.y-0.6),iso(b.x+b.w+0.9,b.y+b.h+1.4),iso(b.x-0.6,b.y+b.h+1.4)]; fp.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)); c.closePath(); c.clip(); c.translate(0,by); c.scale(1,-0.5); c.drawImage(im,r.x,0,r.w,r.h); c.restore(); } c.globalAlpha=1; c.restore(); }
  // flache Ebene
  if(V){ for(const v of G.vis) if(v.state==='swim'&&!v.hide) drawSwimmer(v,t,fkkOn); for(const b of Wc.b) if(b.poo){ const p=iso(b.x+b.w/2,b.y+b.h/2); ellipse(c,p.x,p.y+6,5,2.4,'#7a4a22'); } }
  else for(const b of Wc.b){ if(BUILD[b.type].floorItem) continue; if(hasBasin(b.type)&&!['eiswasser','whirl'].includes(b.type)){ const r=drawFlat(c,b,t,Wd,G); if(r){ c.save(); c.beginPath(); r.waterPts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)); c.closePath(); c.clip(); for(const v of G.vis) if(v.state==='swim'&&v.target===b.id) drawSwimmer(v,t,fkkOn); for(const s of G.staff) if(s.type==='roboter'&&s.pb===b.id&&!s.hide) drawRobot(s,t); if(b.poo){ const p=iso(b.x+b.w/2,b.y+b.h/2); ellipse(c,p.x,p.y+6,5,2.4,'#7a4a22'); ellipse(c,p.x+1,p.y+4,3,1.6,'#8a5a32'); } c.restore(); } } }
  for(const d of Wc.dirt){ if(typeof d.k==='string'&&HOOK.dirt) HOOK.dirt(c,d,t); else litter(c,d.x,d.y,d.k,t); }
  // Auswahl-Rahmen
  if(G.sel){ const b=findB(G.sel); if(b){ const pts=[iso(b.x,b.y),iso(b.x+b.w,b.y),iso(b.x+b.w,b.y+b.h),iso(b.x,b.y+b.h)]; c.save(); c.setLineDash([5,4]); c.lineDashOffset=-t*20; poly(c,pts,'rgba(255,210,63,0.12)','#ffd23f',2); c.restore(); } }
  // stehende Objekte sortiert
  const list=[]; for(const b of Wc.b){ if(BUILD[b.type].floorItem) continue; list.push({k:b.x+b.y+(b.w+b.h)/2-0.5, b}); }
  for(const v of G.vis){ if(v.hide||(v.state==='swim'&&!(v.jumpT>0))||(v.state==='lie'&&v.bref&&v.bref.type==='liege')) continue; list.push({k:v.gx+v.gy+(v.state==='sit'||v.state==='tub'?0.2:v.jumpT>0?0.6:0),v}); }
  for(const s of G.staff){ if(s.type==='roboter') continue; list.push({k:s.gx+s.gy,s}); }
  for(const sp of G.spanners) list.push({k:sp.gx+sp.gy,sp});
  // eigene Gäste (Standees)
  const lieg=Wc.b.filter(b=>b.type==='liege').sort((a,b)=>a.id-b.id); const custs=[];
  if(custom){ for(let i=0;i<4;i++){ const it=custom['liege'+(i+1)]; if(it&&lieg[i]) custs.push({it,gx:lieg[i].x+0.55,gy:lieg[i].y+0.6,h:44,seed:i}); }
    const pool=Wc.b.find(b=>BUILD[b.type].pool&&!['eiswasser','whirl'].includes(b.type)); if(custom.becken&&pool) custs.push({it:custom.becken,gx:pool.x+pool.w-0.1,gy:pool.y+pool.h+0.45,h:46,seed:5});
    const sa=Wc.b.find(b=>b.type==='sauna'); if(custom.sauna&&sa) custs.push({it:custom.sauna,gx:sa.x+sa.w+0.4,gy:sa.y+sa.h-0.4,h:44,seed:6});
    if(custom.vip){ const e=entrance(); custs.push({it:custom.vip,gx:e.x+1.5,gy:e.y+0.3,h:52,seed:7,vip:true}); } }
  for(const cu of custs) list.push({k:cu.gx+cu.gy,cu});
  list.sort((a,b)=>a.k-b.k);
  if(!G.__g2) G.__g2=Object.create(G); const G2=G.__g2; G2.fkk=fkkOn;
  for(const o of list){
    if(o.b){ const b=o.b; G2.guardsOn=b.type==='turm'&&(Wc.staff.bademeister||0)>0;
      if(V){ if(building(b)){ siteLabel(b,t); continue; } if(b.type==='liege'){ drawLounger(b,t,fkkOn); continue; } if(b.type==='whirl'||b.type==='eiswasser'){ const m=iso(b.x+b.w/2,b.y+b.h/2); b._r={x:m.x-16*b.w,y:m.y-14*b.h-8,w:32*b.w,h:28*b.h}; let k=0; for(const v of G.vis) if(v.target===b.id&&v.state==='tub') drawTub(v,b,t,k++,fkkOn); } continue; }
      if(building(b)){ drawSite(b,t,WID); continue; }
      if(b.type==='liege'){ drawLounger(b,t,fkkOn); continue; }
      if(SP.hasPaint(b.type)){ SP.drawBuilding(c,b,t,WID); SP.paintOverlay(c,b,t,Wd,G2); }
      else { const bs=BK.buildingSprite(b.type,b.lvl||1,b.w,b.h,b.type==='schirm'?WID:'',1.6,true); if(bs){ const a=iso(b.x,b.y); BK.draw(c,bs,a.x,a.y); } overlay(c,b,t,Wd,G2); }
      if(b.type==='whirl'||b.type==='eiswasser'){ let k=0; for(const v of G.vis) if(v.target===b.id&&v.state==='tub') drawTub(v,b,t,k++,fkkOn); }
      continue; }
    if(o.v){ drawVisitor(o.v,t,fkkOn); continue; }
    if(o.s){ const s=o.s; const p=iso(s.gx,s.gy); const work=s.state==='work'; let anim=s.state==='walk'?'walk':s.type==='security'?'guard':'stand'; let dir=s.fd??0;
      if(work){ anim={putzfrau:'mop',hausmeister:'repair',bademeister:'whistle',security:'push'}[s.type]||'stand'; const tk=s.task; if(tk){ const tx=tk.d?tk.d.x:tk.sp?tk.sp.gx:tk.b?tk.b.x+tk.b.w/2:null, ty=tk.d?tk.d.y:tk.sp?tk.sp.gy:tk.b?tk.b.y+tk.b.h/2:null; if(tx!=null) dir=FB.dirOf(tx-s.gx,ty-s.gy,dir); } }
      else if(s.state!=='walk'&&s.face){ dir=FB.dirOf(s.face.x+s.face.w/2-s.gx,s.face.y+s.face.h/2-s.gy,dir); }
      SP.drawChar(c,SP.castId({staff:s.type}),p.x,p.y,{t,anim,ph:s.phase,dir,seed:s.id});
      if(work&&s.type==='putzfrau'){ ellipse(c,p.x+8,p.y+1,6,2.4,'rgba(200,240,255,0.6)'); for(let i=0;i<3;i++){ const ph=(t*1.5+i/3)%1; star(c,p.x+6+Math.sin(i*2)*6,p.y-2-ph*8,1.6*(1-ph)+0.3,'#bff6ff'); } }
      if(work&&s.type==='hausmeister'&&Math.sin(t*20)>0){ star(c,p.x+9,p.y-14,2.4,'#ffd23f'); ellipse(c,p.x+9,p.y-14,1.4,1.4,'#fff'); }
      if(work&&s.type==='bademeister'&&Math.sin(t*9)>0) SP.icon(c,'alarm',p.x+2,p.y-62,0.9,t);
      continue; }
    if(o.sp){ drawSpanner(o.sp,t,false); continue; }
    if(o.cu){ const p=iso(o.cu.gx,o.cu.gy); customStandee(c,p.x,p.y,o.cu.it,t,{h:o.cu.h,seed:o.cu.seed,shine:true}); if(o.cu.vip) badge(c,p.x,p.y-60,'vip',t); }
  }
  for(const h of HOOK.figs) h(c,t);
  if(V) FB.setCapture(null);
  // Marker & Sprechblasen
  for(const b of Wc.b){ const m=iso(b.x+b.w/2,b.y+b.h/2); const top=b._r?b._r.y+6:m.y-52; if(b.broken) badge(c,m.x,Math.min(m.y-30,top),'repair',t); else if(BUILD[b.type].pool&&b.q<0.45) badge(c,m.x,m.y-24,'algae',t); if(b.poo) badge(c,m.x,m.y-30,'poo',t); }
  if(Wc.dirt.length>8){ const d=Wc.dirt[0]; const p=iso(d.x,d.y); badge(c,p.x,p.y-18,'dirt',t); }
  for(const v of G.vis){ if(v.drown){ const p=iso(v.gx,v.gy); badge(c,p.x,p.y-26,'help',t); } if(v.said&&!v.hide){ const p=iso(v.gx,v.gy); bubble(c,p.x,p.y-(v.state==='swim'?20:v.state==='lie'?34:58),v.said.text,{size:8}); } }
  for(const h of HOOK.draw) h(c,t);
  // Bau-Geist
  if(G.build||G.moving){ const B=G.build?BUILD[G.build.type]:BUILD[G.moving.type]; const rot=G.build?(G.build.rot||0):0; const [bw,bh]=G.build?bsize(G.build.type,rot):[0,0]; if(G.build&&!G.build.placed){ const w=toWorld(G.W/2,G.H/2), g=toGrid(w.x,w.y); G.build.x=Math.round(g.x-bw/2); G.build.y=Math.round(g.y-bh/2); }
    if(G.build){ const bx=G.build.x, by=G.build.y; const err=canPlace(G.build.type,bx,by,undefined,rot); G.build.err=err; const pts=[iso(bx,by),iso(bx+bw,by),iso(bx+bw,by+bh),iso(bx,by+bh)];
      poly(c,pts,err?'rgba(255,60,60,0.35)':'rgba(80,255,140,0.3)',err?'#ff4040':'#50ff8c',2); c.save(); c.globalAlpha=V?0:0.78; const fake={type:G.build.type,x:bx,y:by,w:bw,h:bh,rot,lvl:1,q:1,users:0}; drawFlat(c,fake,t,Wd,G);
      if(fake.type==='liege'){ const m=iso(bx+0.5,by+0.5); FB.lounger(c,1,rot,m.x,m.y+2,{scale:LSC}); } else if(SP.hasPaint(fake.type)) SP.drawBuilding(c,fake,t,WID,true); else { const gs=BK.buildingSprite(fake.type,1,fake.w,fake.h,fake.type==='schirm'?WID:'',1.6,true); if(gs){ const a=iso(bx,by); BK.draw(c,gs,a.x,a.y); } } c.restore();
      const m=iso(bx+bw/2,by+bh/2); arrowRot(m.x,m.y,rot,t); }
    else if(G.moving){ const b=G.moving; const pts=[iso(b.x,b.y),iso(b.x+b.w,b.y),iso(b.x+b.w,b.y+b.h),iso(b.x,b.y+b.h)]; c.save(); c.setLineDash([4,3]); c.lineDashOffset=-t*24; poly(c,pts,'rgba(89,255,233,0.18)','#59ffe9',2); c.restore(); } }
  // FX
  for(const f of G.fx){ if(f.k==='txt'){ const a=1-f.t/1.6; c.save(); c.globalAlpha=Math.min(1,a*1.6); c.font='bold 11px "Nunito",sans-serif'; c.textAlign='center'; c.lineWidth=3; c.strokeStyle='rgba(20,20,30,0.85)'; c.strokeText(f.text,f.x,f.y-f.t*26); c.fillStyle=f.col; c.fillText(f.text,f.x,f.y-f.t*26); c.restore(); }
    else if(f.k==='fly'){ if(G.v20){ const q=Math.min(1,f.t/0.6); if(q<1){ c.save(); for(let i=0;i<7;i++){ const a=i/7*6.283+f.x*0.01; const r=(6+q*22); c.fillStyle='rgba(255,255,255,'+(0.75*(1-q))+')'; c.beginPath(); c.arc(f.x0+Math.cos(a)*r,f.y0-14+Math.sin(a)*r*0.55,5+q*6,0,7); c.fill(); } c.restore(); } } else { c.save(); c.translate(f.x,f.y); c.rotate(f.rot); SP.drawChar(c,f.cid||'spanner',0,20,{t,anim:'scared',dir:0,scale:f.papa?1.1:1}); c.restore(); } }
    else if(f.k==='splash'){ SP.splashBig(c,f.x,f.y,f.t/0.7,f.L||1); }
    else if(f.k==='dust'){ ellipse(c,f.x,f.y,3+f.t*6,2+f.t*3,`rgba(220,210,190,${0.6*(1-f.t)})`); }
    else if(f.k==='spark'){ star(c,f.x,f.y,3*(1-f.t)+0.5,'#ffd23f'); }
    else if(f.k==='sparkle'){ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; star(c,f.x+Math.cos(a)*f.t*16,f.y-6+Math.sin(a)*f.t*8-f.t*10,2.2*(1-f.t)+0.3,'#bff6ff'); } } }
  if(!V) atmosphere(t);
  // Vignette / Licht je Welt
  c.setTransform(G.dpr,0,0,G.dpr,0,0); if(!V){ sunLight(t); c.imageSmoothingEnabled=true; c.drawImage(vignetteLayer(),0,0,G.W,G.H); }
  if(wd.liminal&&!V){ c.fillStyle=`rgba(230,245,240,${0.06+0.03*Math.sin(t*0.3)})`; c.fillRect(0,0,G.W,G.H); }
  if(G.event&&G.event.id==='hitze'){ c.fillStyle='rgba(255,140,40,0.08)'; c.fillRect(0,0,G.W,G.H); }
  for(const h of HOOK.screen) h(c,t);
  if(V){ V20.figures(G,CAPA); V20.frame(G,Wc,wd,land(),t); }
}
export function selected(){ return G.sel?findB(G.sel):null; }
export function poolCount(){ return cur().b.filter(b=>BUILD[b.type].pool).length; }
// 1.5: interne Helfer für die Zusatzmodule
G.api={ iso, say:(p,t,d)=>say(p,t,d), goTo:(p,x,y)=>goTo(p,x,y), findB:id=>findB(id), spawnVisitor, floatText, earn, addXp, land, entrance, walk:(x,y)=>walk(x,y), access:b=>access(b), poolArea, dropLitter, stepPath:(p,dt,s)=>stepPath(p,dt,s), nextAct:v=>nextAct(v), finishAct:v=>finishAct(v), bubble, badge, ellipse, star, SP, FB, wd:()=>wd, ctx:()=>c, toWorld:(x,y)=>toWorld(x,y), toGrid:(x,y)=>toGrid(x,y), clampCam:()=>clampCam(), occ:()=>occ, fmt, startEvent:id=>startEvent(id), kickSpanner, sfx };
