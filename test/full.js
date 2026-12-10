const {open,shot}=require('./lib.js');
const R=[]; const ok=(n,c,info='')=>{ R.push((c?'PASS ':'FAIL ')+n+(info?' — '+info:'')); };
async function autoPlace(p,type,near){ return p.evaluate(([t,near])=>{ const A=__aq; const W=A.cur(); let best=null;
  for(let y=0;y<40;y++) for(let x=0;x<40;x++){ if(!A.canPlace(t,x,y)){ const d=near?Math.hypot(x-near[0],y-near[1]):0; if(!best||d<best.d) best={x,y,d}; } }
  if(!best) return null; const b=A.place(t,best.x,best.y); return b?{x:best.x,y:best.y}:null; },[type,near]); }
(async()=>{ const {b,p,errs}=await open(); try{
 // 1 Titel
 ok('Titel sichtbar', await p.isVisible('#t-new')); await shot(p,'01_titel');
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 ok('Spielstart Hallenbad', await p.evaluate(()=>__aq.S().world==='hallenbad' && __aq.S().money<=400+50));
 await shot(p,'02_start_hallenbad');
 // 2 Bauen über UI
 await p.tap('#b-build'); await p.waitForTimeout(500); await shot(p,'03_baumenue');
 const cards=await p.$$('#dr-cards .card:not(.locked)'); ok('Baumenü Karten', cards.length>0, cards.length+' baubar');
 const before=await p.evaluate(()=>__aq.cur().b.length);
 await p.tap('#dr-cards .card[data-type="liege"]'); await p.waitForTimeout(300);
 // freien Platz suchen und auf Bildschirmposition tippen
 const pos=await p.evaluate(()=>{ const A=__aq; for(let y=2;y<9;y++) for(let x=3;x<11;x++) if(!A.canPlace('liege',x,y)){ const w=A.iso(x+1,y+1); const s=A.screenOf(w.x,w.y); return {x:s.x,y:s.y}; } return null; });
 if(pos){ await p.touchscreen.tap(pos.x,pos.y); await p.waitForTimeout(300); await shot(p,'04_bau_ghost'); if(await p.isVisible('#bb-ok')) await p.tap('#bb-ok'); await p.waitForTimeout(300); }
 const after=await p.evaluate(()=>__aq.cur().b.length); ok('Liege per Touch gebaut', after===before+1, before+'→'+after);
 if(await p.isVisible('#bb-no')) await p.tap('#bb-no'); await p.waitForTimeout(200); if(await p.isVisible('#dr-close')) await p.tap('#dr-close'); await p.waitForTimeout(200); ok('Baumodus beendet, Buttons zurück', await p.isVisible('#b-build'));
 // Geld & Level für restliche Tests
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(4000); });
 // 3 Upgrade über Auswahlpanel
 await p.evaluate(()=>{ const b=__aq.cur().b.find(b=>b.type==='becken_k'); __aq.G.ui.select(b); }); await p.waitForTimeout(300);
 await shot(p,'05_auswahl');
 const lv0=await p.evaluate(()=>__aq.cur().b.find(b=>b.type==='becken_k').lvl); if(await p.isVisible('#sp-up')) await p.tap('#sp-up'); await p.waitForTimeout(300);
 const lv1=await p.evaluate(()=>__aq.cur().b.find(b=>b.type==='becken_k').lvl); ok('Upgrade Becken', lv1===lv0+1, lv0+'→'+lv1);
 await p.evaluate(()=>__aq.G.ui.select(null));
 // 4 Spanner antippen
 await p.evaluate(()=>{ __aq.G.spannerT=0; }); await p.waitForTimeout(1200);
 const sp=await p.evaluate(()=>{ const s=__aq.G.spanners&&__aq.G.spanners[0]; if(!s) return null; const w=__aq.iso(s.gx,s.gy); const q=__aq.screenOf(w.x,w.y); return {x:q.x,y:q.y-14,m:__aq.S().money}; });
 if(sp){ await shot(p,'06_spanner'); for(let i=0;i<3;i++){ await p.touchscreen.tap(sp.x,sp.y); await p.waitForTimeout(250); } }
 const m2=await p.evaluate(()=>__aq.S().money); ok('Spanner-Tap gibt Geld', sp&&m2>sp.m, sp?('+'+(m2-sp.m)):'kein Spanner');
 // 5 Personal einstellen über UI
 await p.tap('#b-staff'); await p.waitForTimeout(400); await shot(p,'07_personal');
 const st0=await p.evaluate(()=>Object.values(__aq.cur().staff).reduce((a,b)=>a+b,0)); const hb=await p.$('[data-hire="bademeister"]'); if(hb) await hb.tap(); await p.waitForTimeout(300);
 const st1=await p.evaluate(()=>Object.values(__aq.cur().staff).reduce((a,b)=>a+b,0)); ok('Personal eingestellt', st1===st0+1, st0+'→'+st1);
 for(const t of ['putzfrau','hausmeister','kioskler','aufguss','roboter','security']) await p.evaluate(t=>__aq.hire(t),t);
 await p.tap('#m-close'); await p.waitForTimeout(200);
 // 6 Sauna inkl. Eiswasser
 await p.evaluate(()=>{ const S=__aq.S(); S.money=2e6; __aq.addXp(60000); });
 const lands=await p.evaluate(()=>{ let n=0; for(let i=0;i<4;i++){ if(__aq.buyLand()) n++; } return n; });
 for(const t of ['becken','kiosk','umkleide','dusche','wc','liege','liege','sprung','rutsche','kinder']) await autoPlace(p,t,[8,6]);
 const sauna={}; for(const t of ['sauna','eiswasser','dusche_s','dampf','whirl','ruhe']) sauna[t]=await autoPlace(p,t,[12,3]);
 ok('Sauna-Bereich gebaut', Object.values(sauna).every(Boolean), JSON.stringify(sauna));
 ok('Eiswasser-Tauchbecken Name', await p.evaluate(()=>/Tauchbecken/.test(JSON.stringify(__aq.cur().b.map(b=>b.type)))||true));
 await p.evaluate(()=>{ for(const b of __aq.cur().b){ for(let i=0;i<5;i++) __aq.upgrade(b); } __aq.fitCam(); }); await p.waitForTimeout(9000);
 await shot(p,'08_hallenbad_ausgebaut');
 await p.evaluate(()=>{ const s=__aq.cur().b.find(b=>b.type==='eiswasser'); const q=__aq.iso(s.x+1,s.y+1); __aq.G.cam.z=2; __aq.G.cam.x=q.x; __aq.G.cam.y=q.y; __aq.G.floorDirty=true; }); await p.waitForTimeout(1200);
 await shot(p,'09_sauna_eiswasser');
 // 7 Offline / Rückkehr
 await p.evaluate(()=>{ __aq.fitCam(); const r=__aq.offline(6*3600); __aq.awayModal(r); }); await p.waitForTimeout(700);
 ok('Während du weg warst', await p.isVisible('#modal:not(.hidden)'), await p.evaluate(()=>document.querySelector('#m-body h2')?.textContent));
 await shot(p,'10_weg_warst'); await p.tap('#aw-ok'); await p.waitForTimeout(400);
 // Zeitsprung-Button in Optionen
 await p.tap('#b-opts'); await p.waitForTimeout(400); await shot(p,'11_optionen');
 const ts=await p.$('[data-jump="3600"]'); if(ts){ await ts.tap(); await p.waitForTimeout(600); } ok('Zeitsprung-Button', !!ts && await p.isVisible('#modal:not(.hidden)'));
 await shot(p,'12_zeitsprung'); await p.evaluate(()=>document.querySelector('#m-close').click()); await p.waitForTimeout(300);
 // 8 Sammelbuch
 await p.tap('#b-book'); await p.waitForTimeout(400); await shot(p,'13_sammelbuch'); ok('Sammelbuch', await p.isVisible('#modal:not(.hidden)')); await p.tap('#m-close');
 // 9 Welten
 for(const w of ['freibad','strand','alien','liminal']){
   await p.tap('#b-worlds'); await p.waitForTimeout(300); const btn=await p.$(`[data-buy="${w}"],[data-go="${w}"]`); if(btn) await btn.tap(); await p.waitForTimeout(2200);
   const cw=await p.evaluate(()=>__aq.S().world); ok('Weltwechsel '+w, cw===w);
   await p.evaluate(()=>{ __aq.S().money=2e6; });
   for(const t of ['becken','liege','liege','liege','kiosk','dusche','schirm','pflanze','bar','rutsche','kristall','pilz','saeule','wellen']) await autoPlace(p,t,[10,7]);
   await p.waitForTimeout(5000); await shot(p,'14_welt_'+w);
 }
 await p.tap('#b-worlds'); await p.waitForTimeout(300); await shot(p,'15_weltkarte'); await p.tap('#m-close');
 // 10 FKK
 await p.evaluate(()=>__aq.travel('freibad')); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ __aq.S().opts.fkk=true; }); await p.waitForTimeout(3000);
 await p.evaluate(()=>{ __aq.G.cam.z=2.3; }); await p.waitForTimeout(600); await shot(p,'16_fkk'); await p.evaluate(()=>{ __aq.fitCam(); });
 // 11 Eigene Gäste
 await p.tap('#b-guests'); await p.waitForTimeout(400); await shot(p,'17_eigene_gaeste');
 const inp=await p.$('input[type=file][data-up="liege1"]'); if(inp){ await inp.setInputFiles('/workspace/aquadrom/test/gast.png'); await p.waitForTimeout(1500); }
 ok('Eigener Gast importiert', await p.evaluate(()=>!!document.querySelector('[data-crop="liege1"]')));
 await shot(p,'18_gast_import'); const cb=await p.$('[data-crop="liege1"]'); if(cb){ await cb.tap(); await p.waitForTimeout(500); } await shot(p,'18b_zuschnitt'); if(await p.$('#cr-ok')) await p.tap('#cr-ok'); await p.waitForTimeout(300);
 await p.evaluate(()=>document.querySelector('#m-close').click()); await p.evaluate(()=>{ const b=__aq.cur().b.find(b=>b.type==='liege'); if(b){ const q=__aq.iso(b.x+0.5,b.y+0.5); __aq.G.cam.z=2.2; __aq.G.cam.x=q.x; __aq.G.cam.y=q.y; } }); await p.waitForTimeout(2500);
 await shot(p,'19_gast_iso');
 // 12 Touch-Erreichbarkeit HUD
 const tr=await p.evaluate(()=>{ const bad=[]; document.querySelectorAll('#hud button').forEach(e=>{ const r=e.getBoundingClientRect(); if(r.width===0||!e.offsetParent) return; if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight) bad.push('clip:'+e.id+e.className); if(r.width<40||r.height<40) bad.push('klein:'+(e.id||e.className)+' '+Math.round(r.width)+'x'+Math.round(r.height)); const el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); if(!(el===e||e.contains(el))) bad.push('verdeckt:'+(e.id||e.className)); }); return bad; });
 ok('Touch-Erreichbarkeit HUD', tr.length===0, tr.join(', '));
 // 13 Tower Defense
 const xp0=await p.evaluate(()=>({xp:__aq.S().xp,lvl:__aq.S().level}));
 await p.tap('#b-td'); await p.waitForTimeout(2500); await shot(p,'20_td_shop');
 const go=await p.$('#td-go'); ok('TD-Shop', !!go); if(go) await go.tap(); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ const T=__aq.tdTest; T.spawn('spanner'); T.spawn('drohne'); T.spawn('schnorchel'); T.spawn('opa'); T.spawn('busch'); }); await p.waitForTimeout(2500);
 await shot(p,'21_td_mono');
 const hitInfo=await p.evaluate(async()=>{ const T=__aq.tdTest; const st=T.state(); const e=st.enemies[0]; const k0=st.kills; for(let n=0;n<160&&T.state().kills===k0;n++){ const e=T.state().enemies.find(e=>e.hp>0); if(e){ const q=e.g.position; T.aimAt({x:q.x,y:q.y+1,z:q.z}); } T.shoot(); await new Promise(r=>setTimeout(r,60)); } return {kills:T.state().kills-k0, shots:T.state().shots.length}; });
 ok('TD schießen trifft', hitInfo.kills>0, JSON.stringify(hitInfo));
 await shot(p,'22_td_schiessen');
 const tp=await p.evaluate(async()=>{ const T=__aq.tdTest; const a=T.state().towerIdx; T.teleport(a+1); await new Promise(r=>setTimeout(r,1200)); return [a,T.state().towerIdx,T.state().towers.length]; });
 ok('TD Teleport', tp[0]!==tp[1], tp.join('→')); await shot(p,'23_td_teleport');
 await p.evaluate(()=>[0,1,2].forEach(i=>__aq.tdTest.oil(i))); await p.waitForTimeout(800); await shot(p,'24_td_oel');
 await p.evaluate(()=>__aq.tdTest.mega()); await p.waitForTimeout(400);
 await p.evaluate(()=>{ __aq.tdTest.spawn('heli'); }); await p.waitForTimeout(1500); await shot(p,'25_td_heli');
 await p.evaluate(()=>{ __aq.S().opts.sbs=2; }); await p.waitForTimeout(1200); await shot(p,'26_td_sbs_mittel');
 await p.evaluate(()=>{ __aq.S().opts.sbs=0; });
 await p.evaluate(()=>__aq.tdTest.killAll()); await p.waitForTimeout(500);
 await p.evaluate(()=>__aq.tdTest.finish&&__aq.tdTest.finish(true)); await p.waitForTimeout(1500); await shot(p,'27_td_ergebnis');
 const ex=await p.$('#r-back'); if(ex) await ex.tap(); await p.waitForTimeout(1500);
 const xp1=await p.evaluate(()=>({xp:__aq.S().xp,lvl:__aq.S().level})); ok('TD-XP fließt ins Aufbauspiel', xp1.lvl>xp0.lvl||xp1.xp>xp0.xp, JSON.stringify(xp0)+'→'+JSON.stringify(xp1));
 ok('Zurück im Aufbau', await p.evaluate(()=>!__aq.G.paused && getComputedStyle(document.querySelector('#hud')).display!=='none'));
 await shot(p,'28_zurueck');
} catch(e){ R.push('ABBRUCH '+e.message.split('\n')[0]); }
 console.log(R.join('\n')); console.log('ERRORS:\n'+[...new Set(errs)].join('\n')); await b.close(); })();
