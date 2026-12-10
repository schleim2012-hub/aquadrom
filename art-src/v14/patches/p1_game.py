p='www/js/game.js'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:100],s.count(a)); s=s.replace(a,b)
rep("import { WORLDS,BUILD,STAFF,GUESTS,VISITOR_LINES,SPANNER_LINES,KICK_LINES,EVENTS } from './data.js';",
    "import { WORLDS,BUILD,STAFF,GUESTS,VISITOR_LINES,SPANNER_LINES,KICK_LINES,EVENTS,buildTime,XP_SEC } from './data.js';\nimport * as FB from './figbake.js';\nimport { customGuests,customGuest } from './figstore.js';")
rep("import { S,save,cur,worldDef,landRect,count,nid,needXp,landCost,maxLand } from './state.js';","import { S,save,cur,worldDef,landRect,count,nid,needXp,landCost,maxLand,today,newDay } from './state.js';")
rep("G.person=(c,x,y,p,t)=>SP.drawChar(c,SP.castId(p),x,y,{t,pose:p.pose==='sit'?'sit':p.pose==='bomb'?'bomb':(p.state==='walk'?'walk':'stand'),ph:p.phase||0,mirror:p.dir<0,seed:p.id||0});",
    "G.person=(c,x,y,p,t)=>SP.drawChar(c,SP.castId(p),x,y,{t,pose:p.pose==='sit'?'sit':p.pose==='bomb'?'bomb':(p.state==='walk'?'walk':'stand'),ph:p.phase||0,dir:p.fd??(p.dir<0?1:0),seed:p.id||0});")
rep("export function enterWorld(id,first){ S.world=id; wd=worldDef(id);","export function enterWorld(id,first){ S.world=id; wd=worldDef(id); for(const b of S.worlds[id].b){ if(b.buildEnd&&b.buildEnd<=Date.now()){ delete b.buildEnd; delete b.buildStart; } }")
rep("export function canPlace(type,x,y,ignoreId){ const B=BUILD[type]; const [w,h]=B.size; const e=entrance();",
    "export function bsize(type,rot=0){ const [w,h]=BUILD[type].size; return (rot&1)?[h,w]:[w,h]; }\nexport function canPlace(type,x,y,ignoreId,rot=0){ const B=BUILD[type]; const [w,h]=bsize(type,rot); const e=entrance();")
rep("export function place(type,x,y){ const B=BUILD[type]; const err=canPlace(type,x,y);","export function place(type,x,y,rot=0){ const B=BUILD[type]; const err=canPlace(type,x,y,undefined,rot);")
rep("S.money-=B.cost; const b={id:nid(),type,x,y,w:B.size[0],h:B.size[1],lvl:1,q:1,broken:false}; cur().b.push(b);",
    "const first=count(type)===0; S.money-=B.cost; const [bw,bh]=bsize(type,rot); const b={id:nid(),type,x,y,w:bw,h:bh,rot:rot&3,lvl:1,q:1,broken:false}; const dur=buildTime(type,first); if(dur>0){ b.buildStart=Date.now(); b.buildEnd=Date.now()+dur*1000; G.ui.toast&&G.ui.toast('Baustelle: '+B.name+' · fertig in '+fmtDur(dur),''); } cur().b.push(b);")
rep("export function moveB(b,x,y){ const err=canPlace(b.type,x,y,b.id); if(err){ G.ui.toast(err,'bad'); return false; } b.x=x; b.y=y; rebuildOcc(); reroute(b); save(); return true; }",
"""export function moveB(b,x,y){ const err=canPlace(b.type,x,y,b.id,b.rot||0); if(err){ G.ui.toast(err,'bad'); return false; } b.x=x; b.y=y; delete b._r; rebuildOcc(); reroute(b); save(); return true; }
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
export function dayRollover(){ if(!S.day) S.day=newDay(); if(S.day.date===today()) return null; const old=S.day; const sc=dayScore(old); S.bxp=(S.bxp||0)+sc.xp; S.day=newDay(); save(); return {d:old,sc}; }""")
rep("export function maxVisitors(){ const W=cur(); let cap=6; for(const b of W.b){ const B=BUILD[b.type];","export function maxVisitors(){ const W=cur(); let cap=6; for(const b of W.b){ if(building(b)) continue; const B=BUILD[b.type];")
rep("export function attract(){ let a=0; for(const b of cur().b){ a+=","export function attract(){ let a=0; for(const b of cur().b){ if(building(b)) continue; a+=")
rep("export function earn(n,x,y,silent){ n=Math.round(n); if(!n) return; S.money+=n; S.stats.earned+=n;","export function earn(n,x,y,silent){ n=Math.round(n); if(!n) return; S.money+=n; S.stats.earned+=n; if(S.day) S.day.income+=n;")
rep("function newLook(){ const pool=guestPool(); const weights=pool.map(g=>g.id==='kumpel'?1.4:1);","function newLook(){ const pool=[...guestPool(),...customGuests()]; const weights=pool.map(g=>g.id==='kumpel'?1.4:g.custom?1.6:1);")
rep("  if(!S.collection[g.id]){ S.collection[g.id]=true;","  if(!g.custom&&!S.collection[g.id]){ S.collection[g.id]=true;")
rep("function leaveSoon(v){ v.acts=0; }","""function leaveSoon(v){ v.acts=0; }
// 1.4: kurz stehen bleiben, quatschen, winken
const HELLO=['Moin!','Glück auf!','Na, auch hier?','Lecker Wetter, wa?','Schicke Badehose!','Kennen wir uns?','Hömma!','Tach auch!'];
function social(v,dt){ if(v.chat){ v.chat.t-=dt; if(v.chat.t<=0||!G.vis.includes(v.chat.o)) v.chat=null; return; } if(v.cheer>0){ v.cheer-=dt; return; }
  if(v.state!=='walk'||v.stage!=='play'||v.scare>0||R()>dt*0.06) return; for(const o of G.vis){ if(o===v||o.chat||o.state!=='walk'||o.stage!=='play'||o.hide) continue; if(Math.hypot(o.gx-v.gx,o.gy-v.gy)<1.4){ const d=2.4+R()*2.2; v.chat={k:R()<0.55?'talk':'wave',t:d,o}; o.chat={k:R()<0.55?'wave':'talk',t:d,o:v}; say(v,pick(HELLO),2); if(R()<0.6) o.said={text:pick(HELLO),t:2.2}; break; } } }""")
rep("function nextAct(v){ v.hide=false; if(v.acts<=0){","function nextAct(v){ v.hide=false; v.shower=false; if(v.acts>0&&!v.strolled&&v.stage==='play'&&R()<0.22){ v.strolled=true; const fx=Math.floor(v.gx), fy=Math.floor(v.gy); for(let k=0;k<12;k++){ const x=fx+((R()*13)|0)-6, y=fy+((R()*13)|0)-6; if(walk(x,y)&&goTo(v,x,y)){ v.target=null; return; } } }\n  if(v.acts<=0){")
rep("v.dur=14+R()*16; if(R()<0.4) sfx('plop'); if(R()<0.3){ say(v,'ARSCHBOMBE!'); sfx('splash',1); const p=iso(v.gx,v.gy); G.fx.push({k:'splash',x:p.x,y:p.y,t:0,L:2}); } }",
    "v.dur=14+R()*16; if(R()<0.4) sfx('plop'); if(R()<0.35){ say(v,'ARSCHBOMBE!'); v.jumpT=0.75; v.jx=v.sx; v.jy=v.sy; } }")
rep("  else { v.state='stand'; v.dur=b.type==='kiosk'||b.type==='eis'||b.type==='bar'?5:3+R()*2; v.face=b;",
    "  else { v.state='stand'; v.dur=b.type==='kiosk'||b.type==='eis'||b.type==='bar'?5:3+R()*2; v.face=b; if(b.type==='dusche'||b.type==='dusche_s'){ v.shower=true; v.dur=4+R()*2; if(R()<0.3) say(v,pick(['Huch, kalt!','Aaah, herrlich!','Shampoo vergessen…'])); }")
rep("  v.last=v.target; v.target=null; v.bref=null; v.face=null; v.eat=null; v.acts--;",
    "  if(b&&BUILD[b.type].joy>=10&&R()<0.5){ v.cheer=1.6; if(R()<0.5) say(v,pick(['Nochmal!','WOOOH!','Geil!'])); }\n  v.strolled=false; v.last=v.target; v.target=null; v.bref=null; v.face=null; v.eat=null; v.shower=false; v.acts--;")
rep("  if(v.stage==='out'){ v.gone=true; S.rep=clamp(S.rep+(v.mood-62)/45,0,100); return; }","  if(v.stage==='out'){ v.gone=true; S.rep=clamp(S.rep+(v.mood-62)/45,0,100); if(S.day){ S.day.moodSum+=clamp(v.mood,0,100); S.day.moodN++; } return; }")
rep("const fee=entryFee()*(v.gid==='alien'?3:1); const e=entrance(); const p=iso(e.x+0.5,e.y+0.5); earn(fee,p.x,p.y-30); S.stats.visitors++;","const fee=entryFee()*(v.gid==='alien'?3:1); const e=entrance(); const p=iso(e.x+0.5,e.y+0.5); earn(fee,p.x,p.y-30); S.stats.visitors++; if(S.day) S.day.visitors++;")
rep("for(const b of W.b){ const B=BUILD[b.type]; if(!B.cap||b.broken||b.type==='kasse') continue;","for(const b of W.b){ const B=BUILD[b.type]; if(!B.cap||b.broken||b.type==='kasse'||building(b)) continue;")
rep("  if(s.type==='security'){ const sp2=G.spanners.find(x=>!x.out&&!x.claim&&x.age>3); if(sp2) task={k:'spanner',sp:sp2}; }",
    "  if(s.type==='security'){ const sp2=G.spanners.find(x=>!x.out&&!x.claim&&x.age>Math.max(0.6,2.2-L*0.5)); if(sp2) task={k:'spanner',sp:sp2}; }")
rep("if(s.type==='aufguss'){ post=W.b.find(b=>b.type==='sauna'||b.type==='dampf'); }","if(s.type==='aufguss'){ post=W.b.find(b=>b.type==='sauna'||b.type==='dampf'); } if(s.type==='security'&&R()<0.5){ const ps=W.b.filter(b=>BUILD[b.type].pool||b.type==='liege'); if(ps.length) post=ps[(s.id+((G.t/20)|0))%ps.length]; }")
rep("S.stats.cleans++;","S.stats.cleans++; if(S.day) S.day.cleans++;",2)
rep("p.phase+=dt*(sp/1.4); const sx=dx-dy, sy=dx+dy; if(Math.abs(sx)>0.01) p.dir=sx>0?1:-1; p.back=sy<-0.01; return !p.path.length; }",
    "p.phase+=dt*(sp/1.4); const sx=dx-dy, sy=dx+dy; if(Math.abs(sx)>0.01) p.dir=sx>0?1:-1; p.back=sy<-0.01; p.fd=FB.dirOf(dx,dy,p.fd??0); return !p.path.length; }")
rep("S.stats.kicks++; sfx('kick');","S.stats.kicks++; if(S.day) S.day.kicks++; sfx('kick');")
rep("  for(const v of G.vis){ v.phase+=dt; if(v.said){ v.said.t-=dt; if(v.said.t<=0) v.said=null; } react(v,dt,W);",
    "  for(const v of G.vis){ v.phase+=dt; if(v.said){ v.said.t-=dt; if(v.said.t<=0) v.said=null; } react(v,dt,W); social(v,dt);")
rep("    if(v.state==='walk'){ if(v.scare>0||v.igitt>0.6){ }","    if(v.state==='walk'){ if(v.scare>0||v.igitt>0.6||v.chat||v.cheer>0){ }")
rep("    else if(v.state==='swim'){ v.timer+=dt; const b=findB(v.target); if(!b){ finishAct(v); continue; } const [x0,y0,x1,y1]=poolArea(b); const dx=v.wp.x-v.gx, dy=v.wp.y-v.gy, d=Math.hypot(dx,dy); if(d<0.1) v.wp={x:x0+0.15+R()*(x1-x0-0.3),y:y0+0.15+R()*(y1-y0-0.3)}; else { v.gx+=dx/d*0.45*dt; v.gy+=dy/d*0.45*dt; const sx=dx-dy; v.dir=sx>0?1:-1; }",
    "    else if(v.state==='swim'){ v.timer+=dt; const b=findB(v.target); if(!b){ finishAct(v); continue; } const [x0,y0,x1,y1]=poolArea(b);\n      if(v.jumpT>0){ v.jumpT-=dt; if(v.jumpT<=0){ sfx('splash',1); const p=iso(v.gx,v.gy); G.fx.push({k:'splash',x:p.x,y:p.y,t:0,L:2}); v.plT=1.2; } continue; }\n      if(v.plT>0) v.plT-=dt; else if(R()<dt*0.05) { v.plT=1.6+R(); if(R()<0.3) say(v,pick(['Platsch!','Wasserschlacht!','Huiii!']),1.6); }\n      const dx=v.wp.x-v.gx, dy=v.wp.y-v.gy, d=Math.hypot(dx,dy); if(d<0.1) v.wp={x:x0+0.15+R()*(x1-x0-0.3),y:y0+0.15+R()*(y1-y0-0.3)}; else if(!(v.plT>0)) { v.gx+=dx/d*0.45*dt; v.gy+=dy/d*0.45*dt; const sx=dx-dy; v.dir=sx>0?1:-1; v.fd=FB.dirOf(dx,dy,v.fd??0); }")
rep("  for(const b of W.b){ const B=BUILD[b.type]; if((B.breaks||['rutsche','kiosk','sprung','wellen'].includes(b.type))&&!b.broken&&R()<dt/900",
    "  for(const b of W.b){ const B=BUILD[b.type]; if((B.breaks||['rutsche','kiosk','sprung','wellen'].includes(b.type))&&!b.broken&&!building(b)&&R()<dt/900")
rep("  if(S.level>=1){ G.spannerT-=dt*(G.event&&G.event.id==='hitze'?2:1); if(G.spannerT<=0){ if(G.spanners.length<3) spawnSpanner(S.level>=8&&R()<0.2); G.spannerT=25+R()*35-Math.min(15,S.level); } }",
    "  if(S.level>=1){ G.spannerT-=dt*(G.event&&G.event.id==='hitze'?2:1); if(G.spannerT<=0){ if(G.spanners.length<3) spawnSpanner(S.level>=8&&R()<0.2); G.spannerT=(25+R()*35-Math.min(15,S.level))*(1+0.7*(W.staff.security||0)); } }\n  // 1.4: Baustellen, Tagesstatistik\n  G.bcT=(G.bcT||0)+dt; if(G.bcT>0.5){ G.bcT=0; checkBuilds(); }\n  G.dsT=(G.dsT||0)+dt; if(G.dsT>10&&S.day){ G.dsT=0; S.day.dirtSum+=W.dirt.length; S.day.dirtN++; if(S.day.date!==today()&&G.ui.dayRoll) G.ui.dayRoll(); }")
open(p,'w').write(s)
print("ok")
