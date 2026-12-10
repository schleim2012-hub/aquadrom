p='www/js/game.js'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:100],s.count(a)); s=s.replace(a,b)
# Drag & Tap mit gedrehter Grundfläche
rep("if(G.build&&G.build.drag){ const w=toWorld(p.x,p.y-30), g=toGrid(w.x,w.y); const B=BUILD[G.build.type]; G.build.x=Math.round(g.x-B.size[0]/2); G.build.y=Math.round(g.y-B.size[1]/2); }",
    "if(G.build&&G.build.drag){ const w=toWorld(p.x,p.y-30), g=toGrid(w.x,w.y); const [bw,bh]=bsize(G.build.type,G.build.rot||0); G.build.x=Math.round(g.x-bw/2); G.build.y=Math.round(g.y-bh/2); }")
rep("  if(G.build){ const B=BUILD[G.build.type]; G.build.x=Math.round(g.x-B.size[0]/2); G.build.y=Math.round(g.y-B.size[1]/2); G.build.placed=true;",
    "  if(G.build){ const [bw,bh]=bsize(G.build.type,G.build.rot||0); G.build.x=Math.round(g.x-bw/2); G.build.y=Math.round(g.y-bh/2); G.build.placed=true;")
rep("  if(G.moving){ const b=G.moving; const x=Math.round(g.x-b.w/2), y=Math.round(g.y-b.h/2); if(moveB(b,x,y)){ G.moving=null; sfx('build'); G.ui.toast('Umgestellt!','good'); G.ui.select(b); } return; }",
    "  if(G.moving){ const b=G.moving; const x=Math.round(g.x-b.w/2), y=Math.round(g.y-b.h/2); if(moveB(b,x,y)){ G.moving=null; sfx('build'); G.ui.toast('Verschoben!','good'); G.ui.moveDone&&G.ui.moveDone(); G.ui.select(b); } return; }")
rep("const gd=GUESTS.find(x=>x.id===v.gid); if(gd){","const gd=GUESTS.find(x=>x.id===v.gid)||customGuest(v.gid); if(gd){")
# Baustelle antippen -> Auswahl (Panel zeigt Restzeit), keine Reparatur/Chlor
rep("  if(b){ if(b.poo){","  if(b&&building(b)){ G.sel=b.id; sfx('click'); G.ui.select&&G.ui.select(b); return; }\n  if(b){ if(b.poo){")
# Render: Figuren
rep("""function drawVisitor(v,t,fkkOn){ const p=iso(v.gx,v.gy); const id=SP.castId(v); const fk=fkkFor(v,fkkOn);""","""function faceDir(v,tx,ty){ return FB.dirOf(tx-v.gx,ty-v.gy,v.fd??0); }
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
    if(v.eat&&v.state==='stand'){ SP.icon(c,v.eat,p.x+(dir===1||dir===2?-12:12),top+18+Math.sin(t*8)*1.2,0.7,t); }""")
rep("""    const r=SP.drawChar(c,id,p.x,p.y,o); const top=p.y-(r?r.H:50);
    if(v.eat&&v.state==='stand'){ SP.icon(c,v.eat,p.x+(v.dir<0?-11:11),top+24+Math.sin(t*8)*1.2,0.75,t); }
""","")
rep("""  else { const walk=v.state==='walk'&&!(v.scare>0)&&!(v.igitt>0.6); const o={t,pose:walk?'walk':'stand',ph:v.phase,mirror:v.dir<0,fkk:fk,seed:v.id};
    if(v.scare>0){ o.shake=0.9; o.lean=-0.1*(v.scDir||1); o.tint=['#ffffff',0.12]; }
    if(v.igitt>0){ o.lean=(v.dir<0?0.16:-0.16)*Math.min(1,v.igitt); }
    if(v.sweat>0){ o.tint=['#ff4a2a',0.14]; }
    if(v.eat&&v.state==='stand'){ o.pose='stand'; }
""","")
rep("""  if(v.state==='lie'&&v.bref){ if(!v.bref._r) v.bref._r=SP.paintRect(v.bref); const q=SP.drawLying(c,id,v.bref,{t,fkk:fk,flip:v.flip}); if(q&&v.moodT>0) SP.icon(c,v.moodIc||'sun',q.x+4,q.y-22-Math.sin(t*3)*1.5,0.95,t); }
  else if(v.state==='sit'&&v.bref){ const r=v.bref._r||SP.paintRect(v.bref); const bp=r?{x:r.x+r.w*0.5,y:r.y+r.h*0.66}:iso(v.bref.x+0.5,v.bref.y+0.5); SP.drawChar(c,id,bp.x+((v.id%2)?-5:5),bp.y,{t,pose:'sit',fkk:fk,mirror:v.id%2===0,seed:v.id,shadow:false}); }
""","")
rep("    if(v.vip){ badge(c,p.x,top-14,'vip',t); } } }","    if(v.vip){ badge(c,p.x,top-14,'vip',t); } } }\n// 1.4: echte 3D-Liege (4 Ausrichtungen) mit plastisch liegender Figur, Handtuch und weichem Schatten\nconst LSC=0.8; function drawLounger(b,t,fkkOn){ const m=iso(b.x+b.w/2,b.y+b.h/2); const v=G.vis.find(x=>x.state==='lie'&&x.bref===b); const id=v?SP.castId(v):null; const fk=v&&fkkFor(v,fkkOn)?FB.fkkMode(id):null;\n  const ok=FB.lounger(c,b.lvl||1,b.rot||0,m.x,m.y+2,{id,v:v&&v.flip?1:0,t,seed:v?v.id:0,fkk:fk,scale:LSC}); if(!ok&&SP.hasPaint('liege')) SP.drawBuilding(c,b,t,wd.id); b._r={x:m.x-26,y:m.y-34,w:52,h:42,k:1};\n  if(v&&v.moodT>0) SP.icon(c,v.moodIc||'sun',m.x+4,m.y-36-Math.sin(t*3)*1.5,0.95,t); }")
rep("""  const st=Math.sin(v.phase*4+v.id); SP.drawChar(c,id,x,y+st*0.8,{t,pose:'swim',cut:0.3,mirror:v.dir<0,fkk:fkkFor(v,fkkOn),seed:v.id,lean:st*0.06});""",
    """  if(v.jumpT>0) return; const st=Math.sin(v.phase*4+v.id); SP.drawChar(c,id,x,y+st*0.8,{t,anim:v.plT>0?'planschen':'swim',dir:v.fd??0,fkk:fkkFor(v,fkkOn),seed:v.id});
  if(v.plT>0){ for(let i=0;i<6;i++){ const ph=(t*2.2+i/6)%1; const a=-Math.PI*(0.15+0.7*hash(i,v.id)); ellipse(c,x+Math.cos(a)*(4+ph*12),y-2+Math.sin(a)*ph*14+ph*ph*10,1.3,1.3,`rgba(235,252,255,${1-ph})`); } }""")
rep("""  SP.drawChar(c,id,x,y,{t,pose:'tub',cut:0.36,fkk:fkkFor(v,fkkOn),mirror:k%2===1,seed:v.id,shake:cold?1.1:0,tint:cold?['#7fd0ff',0.2]:null});""",
    """  SP.drawChar(c,id,x,y,{t,anim:'tub',fkk:fkkFor(v,fkkOn),dir:k%2,seed:v.id,shake:cold?1.1:0,tint:cold?['#7fd0ff',0.2]:null});""")
rep("""function drawSpanner(sp,t,noMarker){ const p=iso(sp.gx,sp.gy); SP.drawChar(c,'spanner',p.x,p.y,{t,pose:'peek',seed:sp.id||0,mirror:((sp.gx*7+sp.gy*3)|0)%2===1,scale:sp.papa?1.08:1});""",
    """function drawSpanner(sp,t,noMarker){ const p=iso(sp.gx,sp.gy); SP.drawChar(c,'spanner',p.x,p.y,{t,anim:'peek',seed:sp.id||0,dir:((sp.gx*7+sp.gy*3)|0)%2,scale:sp.papa?1.08:1});""")
# Personal
rep("""    if(o.s){ const s=o.s; const p=iso(s.gx,s.gy); const work=s.state==='work'; SP.drawChar(c,SP.castId({staff:s.type}),p.x,p.y,{t,pose:s.state==='walk'?'walk':'stand',ph:s.phase,mirror:s.dir<0,seed:s.id,lean:work&&s.type==='putzfrau'?Math.sin(t*6)*0.08:0});""",
    """    if(o.s){ const s=o.s; const p=iso(s.gx,s.gy); const work=s.state==='work'; let anim=s.state==='walk'?'walk':s.type==='security'?'guard':'stand'; let dir=s.fd??0;
      if(work){ anim={putzfrau:'mop',hausmeister:'repair',bademeister:'whistle',security:'push'}[s.type]||'stand'; const tk=s.task; if(tk){ const tx=tk.d?tk.d.x:tk.sp?tk.sp.gx:tk.b?tk.b.x+tk.b.w/2:null, ty=tk.d?tk.d.y:tk.sp?tk.sp.gy:tk.b?tk.b.y+tk.b.h/2:null; if(tx!=null) dir=FB.dirOf(tx-s.gx,ty-s.gy,dir); } }
      else if(s.state!=='walk'&&s.face){ dir=FB.dirOf(s.face.x+s.face.w/2-s.gx,s.face.y+s.face.h/2-s.gy,dir); }
      SP.drawChar(c,SP.castId({staff:s.type}),p.x,p.y,{t,anim,ph:s.phase,dir,seed:s.id});""")
rep("""    else if(f.k==='fly'){ c.save(); c.translate(f.x,f.y); c.rotate(f.rot); SP.drawChar(c,'spanner',0,20,{t,pose:'stand',shadow:false,scale:f.papa?1.1:1}); c.restore(); }""",
    """    else if(f.k==='fly'){ c.save(); c.translate(f.x,f.y); c.rotate(f.rot); SP.drawChar(c,'spanner',0,20,{t,anim:'scared',dir:0,scale:f.papa?1.1:1}); c.restore(); }""")
# Gebäude: Liege 3D, Baustelle
rep("""    if(o.b){ const b=o.b; const G2={...G2base,guardsOn:b.type==='turm'&&(Wc.staff.bademeister||0)>0};
      if(SP.hasPaint(b.type)){ SP.drawBuilding(c,b,t,WID); SP.paintOverlay(c,b,t,Wd,G2); }""",
    """    if(o.b){ const b=o.b; const G2={...G2base,guardsOn:b.type==='turm'&&(Wc.staff.bademeister||0)>0};
      if(building(b)){ drawSite(b,t,WID); continue; }
      if(b.type==='liege'){ drawLounger(b,t,fkkOn); continue; }
      if(SP.hasPaint(b.type)){ SP.drawBuilding(c,b,t,WID); SP.paintOverlay(c,b,t,Wd,G2); }""")
rep("  for(const v of G.vis){ if(v.hide||v.state==='swim') continue; list.push({k:v.gx+v.gy+(v.state==='lie'||v.state==='sit'||v.state==='tub'?0.2:0),v}); }",
    "  for(const v of G.vis){ if(v.hide||(v.state==='swim'&&!(v.jumpT>0))||(v.state==='lie'&&v.bref&&v.bref.type==='liege')) continue; list.push({k:v.gx+v.gy+(v.state==='sit'||v.state==='tub'?0.2:v.jumpT>0?0.6:0),v}); }")
# Bau-Geist mit Drehung + Verschieben-Geist
rep("""  if(G.build||G.moving){ const B=G.build?BUILD[G.build.type]:BUILD[G.moving.type]; if(G.build&&!G.build.placed){ const w=toWorld(G.W/2,G.H/2), g=toGrid(w.x,w.y); G.build.x=Math.round(g.x-B.size[0]/2); G.build.y=Math.round(g.y-B.size[1]/2); }
    if(G.build){ const bx=G.build.x, by=G.build.y; const err=canPlace(G.build.type,bx,by); G.build.err=err; const pts=[iso(bx,by),iso(bx+B.size[0],by),iso(bx+B.size[0],by+B.size[1]),iso(bx,by+B.size[1])];
      poly(c,pts,err?'rgba(255,60,60,0.35)':'rgba(80,255,140,0.3)',err?'#ff4040':'#50ff8c',2); c.save(); c.globalAlpha=0.78; const fake={type:G.build.type,x:bx,y:by,w:B.size[0],h:B.size[1],lvl:1,q:1,users:0}; drawFlat(c,fake,t,Wd,G);
      if(SP.hasPaint(fake.type)) SP.drawBuilding(c,fake,t,WID,true); else { const gs=BK.buildingSprite(fake.type,1,fake.w,fake.h,fake.type==='schirm'?WID:'',1.6,true); if(gs){ const a=iso(bx,by); BK.draw(c,gs,a.x,a.y); } } c.restore(); } }""",
    """  if(G.build||G.moving){ const B=G.build?BUILD[G.build.type]:BUILD[G.moving.type]; const rot=G.build?(G.build.rot||0):0; const [bw,bh]=G.build?bsize(G.build.type,rot):[0,0]; if(G.build&&!G.build.placed){ const w=toWorld(G.W/2,G.H/2), g=toGrid(w.x,w.y); G.build.x=Math.round(g.x-bw/2); G.build.y=Math.round(g.y-bh/2); }
    if(G.build){ const bx=G.build.x, by=G.build.y; const err=canPlace(G.build.type,bx,by,undefined,rot); G.build.err=err; const pts=[iso(bx,by),iso(bx+bw,by),iso(bx+bw,by+bh),iso(bx,by+bh)];
      poly(c,pts,err?'rgba(255,60,60,0.35)':'rgba(80,255,140,0.3)',err?'#ff4040':'#50ff8c',2); c.save(); c.globalAlpha=0.78; const fake={type:G.build.type,x:bx,y:by,w:bw,h:bh,rot,lvl:1,q:1,users:0}; drawFlat(c,fake,t,Wd,G);
      if(fake.type==='liege'){ const m=iso(bx+0.5,by+0.5); FB.lounger(c,1,rot,m.x,m.y+2,{scale:LSC}); } else if(SP.hasPaint(fake.type)) SP.drawBuilding(c,fake,t,WID,true); else { const gs=BK.buildingSprite(fake.type,1,fake.w,fake.h,fake.type==='schirm'?WID:'',1.6,true); if(gs){ const a=iso(bx,by); BK.draw(c,gs,a.x,a.y); } } c.restore();
      const m=iso(bx+bw/2,by+bh/2); arrowRot(m.x,m.y,rot,t); }
    else if(G.moving){ const b=G.moving; const pts=[iso(b.x,b.y),iso(b.x+b.w,b.y),iso(b.x+b.w,b.y+b.h),iso(b.x,b.y+b.h)]; c.save(); c.setLineDash([4,3]); c.lineDashOffset=-t*24; poly(c,pts,'rgba(89,255,233,0.18)','#59ffe9',2); c.restore(); } }""")
# render: Bäckerei pumpen
rep("export function render(){ BK.newFrame(G.bakeMs||7);","export function render(){ BK.newFrame(G.bakeMs||7); FB.pump(G.figMs||6);")
# Hilfsfunktionen Baustelle / Pfeil
rep("// ---------- 1.3: gemalte Figuren ----------","""// ---------- 1.4: Baustelle (Bauzaun, Gerüst, Hämmern, Funken, Staub, Fortschritt) ----------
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
// ---------- 1.3: gemalte Figuren ----------""")
open(p,'w').write(s)
print('ok')
