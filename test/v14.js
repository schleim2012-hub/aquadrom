// Aquadrom 1.4 – Feature-Tests + Pflicht-Screenshots (2340×1080)
const {open,shot}=require('./lib.js'); const fs=require('fs');
const R=[]; const ok=(n,c,info='')=>{ R.push((c?'PASS ':'FAIL ')+n+(info?' — '+info:'')); console.log(R[R.length-1]); };
const W8=(p,ms)=>p.waitForTimeout(ms);
async function findFree(p,type,near,rot=0){ return p.evaluate(([t,near,rot])=>{ const A=__aq; let best=null;
  for(let y=0;y<40;y++) for(let x=0;x<40;x++){ if(!A.canPlace(t,x,y,undefined,rot)){ const d=near?Math.hypot(x-near[0],y-near[1]):0; if(!best||d<best.d) best={x,y,d}; } } return best; },[type,near,rot]); }
const tapTile=async(p,x,y)=>{ const s=await p.evaluate(([x,y])=>{ const w=__aq.iso(x+0.5,y+0.5); return __aq.screenOf(w.x,w.y); },[x,y]); await p.touchscreen.tap(s.x,s.y); };
const camTo=(p,x,y,z)=>p.evaluate(([x,y,z])=>{ const A=__aq; const w=A.iso(x,y); A.G.cam.z=z; A.G.cam.x=w.x; A.G.cam.y=w.y; },[x,y,z]);
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 ok('Version 1.4 im Titel', (await p.textContent('.t-ver')).includes('1.4'));
 await p.tap('#t-new'); await W8(p,1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); });
 const kb=await p.evaluate(()=>{ const b=__aq.cur().b.find(b=>b.type==='becken_k'); return {x:b.x,y:b.y}; });
 // ---- Liegen (alle 4 Ausrichtungen) + Gäste
 await p.evaluate(([x,y])=>{ const A=__aq; for(let i=0;i<3;i++) A.place('liege',x-2,y+i,i); A.place('liege',x+4,y+1,1); A.place('liege',x+4,y+2,3); A.place('liege',x+1,y+4,0); A.place('liege',x+2,y+4,2); A.place('dusche',x+4,y-1,0); },[kb.x,kb.y]);
 for(let i=0;i<14;i++) await p.evaluate(()=>__aq.spawnVisitor(true));
 // ---- 2 Kein Rückwärtslaufen: Blickrichtung == Laufrichtung
 let samples=0,bad=0,badInfo=''; const DV=[[1,0],[0,1],[-1,0],[0,-1]];
 let prev=await p.evaluate(()=>__aq.G.vis.map(v=>({id:v.id,x:v.x,y:v.y})));
 for(let k=0;k<40;k++){ await W8(p,250); const now=await p.evaluate(()=>__aq.G.vis.map(v=>({id:v.id,x:v.x,y:v.y,fd:v.fd,st:v.state})));
  for(const v of now){ const o=prev.find(q=>q.id===v.id); if(!o||v.fd==null) continue; const dx=v.x-o.x, dy=v.y-o.y; const L=Math.hypot(dx,dy); if(L<0.12) continue; if(v.st!=='walk'&&v.st!=='swim') continue;
   const d=DV[v.fd]; const dot=(d[0]*dx+d[1]*dy)/L; samples++; if(dot<0.3){ bad++; if(badInfo.length<200) badInfo+=`[${v.st} fd${v.fd} d=${dx.toFixed(2)},${dy.toFixed(2)}]`; } }
  prev=now; }
 ok('Kein Rückwärts-/Seitwärtslaufen', samples>40&&bad/samples<0.02, `${bad}/${samples} Abweichungen ${badInfo}`);
 const acts=await p.evaluate(()=>[...new Set(__aq.G.vis.map(v=>v.state))].join(','));
 ok('Verschiedene Verhalten aktiv', acts.split(',').length>=3, acts);
 await W8(p,20000);
 const lying=await p.evaluate(()=>__aq.G.vis.filter(v=>v.state==='lie'||v.state==='lying'||v.lie).length);
 const st2=await p.evaluate(()=>__aq.G.vis.map(v=>v.state).join(','));
 ok('Gäste liegen auf Liegen', lying>0, lying+' liegend · '+st2);
 await camTo(p,kb.x+1.5,kb.y+1.8,1.7); await W8(p,1800); await shot(p,'01_hallenbad_ps2');
 { let tgt=null; for(let k=0;k<30&&!tgt;k++){ tgt=await p.evaluate(()=>{ const L=__aq.G.vis.filter(v=>v.state==='lie'); if(L.length<2) return null; const c=L[0]; return {x:c.bref.x+c.bref.w/2,y:c.bref.y+c.bref.h/2}; }); if(!tgt) await W8(p,2000); }
  if(!tgt) tgt={x:kb.x-1.5,y:kb.y+1.5}; await camTo(p,tgt.x,tgt.y,3.2); await W8(p,1500); await shot(p,'02_liegen_nah'); }
 // ---- 4 Drehen in der Bauleiste
 await p.tap('#b-build'); await W8(p,500); await p.tap('#dr-cards .card[data-type="bank"]'); await W8(p,300);
 const fb=await findFree(p,'bank',[kb.x+6,kb.y+5]); await camTo(p,fb.x,fb.y,1.6); await W8(p,500); await tapTile(p,fb.x,fb.y); await W8(p,300);
 await p.tap('#bb-rot'); await W8(p,200); await p.tap('#bb-rot'); await W8(p,200);
 const grot=await p.evaluate(()=>__aq.G.build&&__aq.G.build.rot); ok('Bauleiste: Drehen-Knopf dreht Vorschau', grot===2, 'rot='+grot);
 const nb0=await p.evaluate(()=>__aq.cur().b.length); await p.tap('#bb-ok'); await W8(p,300);
 const brot=await p.evaluate(()=>{ const W=__aq.cur(); return W.b.some(b=>b.type==='bank'&&b.rot===2)?2:-1; }); ok('Gebaut mit Drehung', brot===2 && await p.evaluate(()=>__aq.cur().b.length)===nb0+1, 'rot='+brot);
 if(await p.isVisible('#bb-no')) await p.tap('#bb-no'); await W8(p,200); if(await p.isVisible('#dr-close')) await p.tap('#dr-close'); await W8(p,200);
 // ---- 5 Baustelle + Beschleunigen
 const fk=await findFree(p,'sauna',[kb.x+6,kb.y-1]); const site=await p.evaluate(([x,y])=>{ const A=__aq; const b=A.place('sauna',x,y,0); return b?{id:b.id,left:A.buildLeft(b),bld:A.building(b)}:null; },[fk.x,fk.y]);
 ok('Baustelle entsteht mit Bauzeit', site&&site.bld&&site.left>=280&&site.left<=901, site&&('Rest '+Math.round(site.left)+' s'));
 const fk2=await findFree(p,'wellen',[kb.x+8,kb.y+6]); const big=await p.evaluate(([x,y])=>{ const A=__aq; const b=A.place('wellen',x,y,1); return b?Math.round(A.buildLeft(b)):null; },[fk2.x,fk2.y]);
 ok('Großes Projekt 7–15 min', big>=420&&big<=900, big+' s');
 const bx0=await p.evaluate(()=>__aq.S().bxp);
 await p.evaluate((id)=>{ const b=__aq.cur().b.find(b=>b.id===id); __aq.G.ui.select(b); },site.id); await W8(p,400);
 ok('Baustelle antippen zeigt Restzeit + Beschleunigen', await p.isVisible('#sp-boost') && await p.isVisible('#site-left'), await p.textContent('#site-left'));
 await camTo(p,fk.x+1,fk.y+1,2.3); await W8(p,1500); await shot(p,'03_baustelle_und_drehen');
 await p.tap('#sp-boost'); await W8(p,400);
 const after=await p.evaluate((id)=>{ const A=__aq; const b=A.cur().b.find(b=>b.id===id); return {bxp:A.S().bxp,left:A.buildLeft(b),bld:A.building(b)}; },site.id);
 ok('Beschleunigen mit Tages-XP', after.bxp<bx0 && after.left<site.left, `XP ${bx0}→${after.bxp}, Rest ${Math.round(site.left)}→${Math.round(after.left)} s`);
 // Offline-Fertigstellung über Zeitstempel
 await p.evaluate((id)=>{ const b=__aq.cur().b.find(b=>b.id===id); b.buildStart-=1e6; b.buildEnd=Date.now()-5; },site.id); await W8(p,1200);
 ok('Baustelle wird nach Ablauf fertig', await p.evaluate((id)=>!__aq.building(__aq.cur().b.find(b=>b.id===id)),site.id));
 // ---- 4b Drehen + Verschieben fertiger Objekte
 await p.evaluate((id)=>__aq.G.ui.select(__aq.cur().b.find(b=>b.id===id)),site.id); await W8(p,400);
 const r0=await p.evaluate((id)=>__aq.cur().b.find(b=>b.id===id).rot||0,site.id); await p.tap('#sp-rot'); await W8(p,300);
 const r1=await p.evaluate((id)=>__aq.cur().b.find(b=>b.id===id).rot||0,site.id); ok('Objekt drehen (Auswahl)', r1===((r0+1)&3), r0+'→'+r1);
 await p.evaluate((id)=>__aq.G.ui.select(__aq.cur().b.find(b=>b.id===id)),site.id); await W8(p,300);
 const m0=await p.evaluate(()=>__aq.S().money); await p.tap('#sp-move'); await W8(p,300); ok('Verschieben-Hinweis', await p.isVisible('.move-hint'));
 const mv=await p.evaluate((id)=>{ const A=__aq; const b=A.cur().b.find(b=>b.id===id); let best=null; for(let y=0;y<40;y++) for(let x=0;x<40;x++){ if(Math.abs(x-b.x)+Math.abs(y-b.y)<4) continue; if(!A.canPlace(b.type,x,y,b.id,b.rot||0)){ const d=Math.hypot(x-b.x,y-b.y); if(!best||d<best.d) best={x,y,d}; } } return best; },site.id);
 { const sc=await p.evaluate(([x,y,id])=>{ const b=__aq.cur().b.find(b=>b.id===id); const w=__aq.iso(x+b.w/2,y+b.h/2); return __aq.screenOf(w.x,w.y); },[mv.x,mv.y,site.id]); await p.touchscreen.tap(sc.x,sc.y); } await W8(p,500);
 const pos=await p.evaluate((id)=>{ const b=__aq.cur().b.find(b=>b.id===id); return {x:b.x,y:b.y,m:__aq.S().money,mv:!!__aq.G.moving}; },site.id);
 ok('Objekt verschoben, kostenlos', pos.x===mv.x&&pos.y===mv.y&&pos.m>=m0&&!pos.mv, JSON.stringify(pos));
 // ---- 6 Smiley-Sven + Security Kalle
 await p.evaluate(()=>{ const S=__aq.S(); S.collection.kumpel=1; }); await p.tap('#b-book'); await W8(p,700);
 const bk=await p.textContent('#modal'); ok('Smiley-Sven im Sammelbuch, kein Smiley-Kalle', bk.includes('Smiley-Sven')&&!bk.includes('Smiley-Kalle'));
 await p.evaluate(()=>{ const t=[...document.querySelectorAll('#modal b')].find(e=>/Smiley-Sven/.test(e.textContent)); if(t) t.scrollIntoView({block:'center'}); }); await W8(p,500); await shot(p,'06c_sammelbuch_sven');
 await p.evaluate(()=>window.goBack()); await W8(p,300);
 await p.tap('#b-staff'); await W8(p,600); const sm=await p.textContent('#modal'); ok('Security Kalle anheuerbar', sm.includes('Security Kalle'));
 await p.evaluate(()=>{ const r=[...document.querySelectorAll('#modal .row, #modal .srow, #modal [data-hire]')]; const t=[...document.querySelectorAll('#modal *')].find(e=>e.children.length===0&&/Security Kalle/.test(e.textContent)); if(t) t.scrollIntoView({block:'center'}); }); await W8(p,500); await shot(p,'06b_personal_kalle');
 await p.evaluate(()=>window.goBack()); await W8(p,300);
 await p.evaluate(()=>__aq.hire('security')); await W8(p,1500);
 const sec=await p.evaluate(()=>__aq.G.staff.filter(s=>s.type==='security').length); ok('Security Kalle läuft im Bad', sec>=1, sec+'x');
 // ---- 5b Tagesbilanz
 await p.tap('#b-day'); await W8(p,600); ok('Tagesbilanz über Menü', await p.isVisible('#day-ok'), (await p.textContent('#modal')).slice(0,80));
 await p.tap('#day-ok'); await W8(p,300);
 const xr=await p.evaluate(()=>{ const S=__aq.S(); const x0=S.bxp; Object.assign(S.day,{date:'2026-12-09',visitors:140,income:5200,kicks:6,cleans:9}); __aq.G.ui.dayRoll(); return {x0,x1:S.bxp,d:S.day.date}; });
 await W8(p,700); ok('Tagesbilanz einmal pro Kalendertag + Tages-XP', xr.x1>xr.x0 && xr.d!=='2026-12-09' && await p.isVisible('#day-ok'), `XP ${xr.x0}→${xr.x1}, neuer Tag ${xr.d}`);
 await shot(p,'04_tagesstatistik'); await p.tap('#day-ok'); await W8(p,300);
 const again=await p.evaluate(()=>__aq.dayRollover()); ok('Kein zweites Mal am selben Tag', again===null);
 // ---- 7 Offline-Editor
 await p.tap('#b-guests'); await W8(p,600); await p.tap('#fe-new'); await W8(p,1500);
 ok('Editor offen mit 3D-Vorschau', await p.isVisible('#fig-editor') && await p.isVisible('#fe-prev canvas, #fe-cv'));
 const chip=async(k,v)=>{ await p.click(`#fig-editor [data-k="${k}"] button[data-v="${v}"]`); await W8(p,250); };
 await chip('body','daemon'); await chip('hair','flamme'); await chip('extras','hoerner'); await chip('extras','sonnenbrille'); await chip('wear','bikini'); await W8(p,300);
 await p.fill('#fe-name','Höllen-Heike'); await p.fill('#fe-quote','Ich bring die Hitze mit!');
 await p.setInputFiles('#fe-file','/workspace/aquadrom/test/face.jpg'); await W8(p,1200);
 ok('Foto-Zuschnitt (Oval) offen', await p.isVisible('#fe-crop'));
 await p.tap('#fe-cok'); await W8(p,1500);
 // Vorschau etwas drehen per Finger
 const cvb=await p.$('#fe-cv'); if(cvb){ const bb=await cvb.boundingBox(); await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await p.mouse.down(); await p.mouse.move(bb.x+bb.width/2+10,bb.y+bb.height/2,{steps:3}); await p.mouse.up(); }
 await W8(p,800); await shot(p,'05_offline_editor');
 await p.tap('#fe-save'); await p.waitForFunction(()=>!document.getElementById('fig-editor')||document.getElementById('fig-editor').classList.contains('hidden'),null,{timeout:60000}); await W8(p,2500);
 const cust=await p.evaluate(()=>__aq.G.vis.filter(v=>String(v.gid||'').startsWith('u_')).map(v=>v.gid));
 ok('Gespeicherte Figur läuft sofort im Bad', cust.length>=1, cust.join(','));
 await p.evaluate(()=>window.goBack()); await W8(p,300);
 await p.tap('#b-book'); await W8(p,900); const bk2=await p.textContent('#modal'); ok('Eigene Figur im Sammelbuch', bk2.includes('Höllen-Heike'));
 await p.evaluate(()=>{ const m=document.querySelector('#modal .ownh'); if(m) m.scrollIntoView({block:'center'}); }); await W8(p,500);
 await shot(p,'06a_sammelbuch_eigene');
 await p.evaluate(()=>window.goBack()); await W8(p,300);
 // persistiert nach Neustart
 await p.evaluate(()=>__aq.save()); await p.reload(); await p.waitForFunction(()=>window.__aq&&document.getElementById('t-cont'),null,{timeout:180000}); await p.tap('#t-cont'); await W8(p,1500);
 ok('Starter-Tages-XP-Hinweis nach Update', await p.isVisible('#st-ok')); if(await p.isVisible('#st-ok')) await p.tap('#st-ok'); await W8(p,500);
 const persist=await p.evaluate(async()=>{ const fs=await import('./js/figstore.js'); return fs.listFigs().map(f=>f.name); });
 ok('Figur nach Neustart noch da (IndexedDB)', persist.includes('Höllen-Heike'), persist.join(','));
 ok('Keine Konsolenfehler', errs.length===0, errs.slice(0,5).join(' || '));
 }catch(e){ ok('Ablauf ohne Ausnahme',false,e.message); console.log(errs.join('\n')); }
 fs.writeFileSync('/workspace/aquadrom/test/v14.log',R.join('\n')+'\n'); console.log('\n'+R.filter(r=>r.startsWith('FAIL')).length+' FAIL / '+R.length); await b.close(); })();
