// Aquadrom 2.0 – langer automatischer Durchlauf (alle 12 Punkte), 0 Konsolenfehler erwartet
const {open}=require('./lib.js'); const OUT='/workspace/aquadrom/shots/v20/';
(async()=>{ const {b,p,errs}=await open(); const log=(...a)=>console.log('·',...a); const shot=n=>p.screenshot({path:OUT+'play_'+n+'.png'}); const W8=ms=>p.waitForTimeout(ms); let fail=0; const chk=(c,m)=>{ if(!c){ fail++; console.log('FEHLER:',m); } else log('ok',m); };
 try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000}); await shot('01_titel');
 await p.tap('#t-new'); await W8(1500); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 // 4) Neues Spiel: nur Kasse, geschlossen
 let st=await p.evaluate(()=>{ const A=__aq; return {types:A.cur().b.map(b=>b.type),open:A.cur().open,v:A.S().v}; }); chk(st.types.length===1&&st.types[0]==='kasse','nur Kasse am Start '+st.types); chk(st.open===false,'Bad geschlossen'); chk(st.v===20,'Save-Version 20');
 await W8(6000); chk(await p.evaluate(()=>__aq.G.vis.length)===0,'keine Gäste im geschlossenen Bad'); await shot('02_geschlossen');
 await p.evaluate(()=>{ const A=__aq; A.S().money=60000; A.S().level=10; const k=A.cur().b.find(b=>b.type==='kasse'); A.G.ui.select(k); }); await W8(500);
 await p.tap('#sp-open',{force:true}); await W8(1200); await shot('03_eroeffnung'); await W8(5000);
 chk(await p.evaluate(()=>__aq.cur().open!==false),'Bad eröffnet');
 // 10) Rutsche
 const sl=await p.evaluate(async()=>{ const A=__aq; const G=await import('./js/game.js'); const L=A.land(); let rb=null; if(A.place('rbau',13,12,0)) rb=A.cur().b.find(b=>b.type==='rbau'); if(!rb) return 'kein Platz'; delete rb.buildEnd; for(const k of ['g','f','l','f','f','g']){ if(!G.slideAddSeg(rb,k)) break; } const land=G.slideAddLand(rb); return {segs:rb.slide&&rb.slide.segs.join(''),land:rb.slide&&rb.slide.land}; });
 log(JSON.stringify(sl)); chk(sl&&sl.land,'Rutsche mit Landebecken gebaut');
 // Bauen
 await p.evaluate(async()=>{ window.__G2=await import('./js/game.js'); }); const placed=await p.evaluate(()=>{ const A=__aq; const L=A.land(); const out={}; const tryP=(t,n=1)=>{ let c=0; for(let y=L[1]+1;y<L[3]-1&&c<n;y++) for(let x=L[0]+1;x<L[2]-1&&c<n;x++){ if(!A.canPlace(t,x,y)) { if(A.place(t,x,y,0)) c++; } } out[t]=c; };
   tryP('becken'); const G2=window.__G2; const bk=A.cur().b.find(b=>b.type==='becken'); delete bk.buildEnd; const w0=bk.w*bk.h; for(const d of ['e','s','e','s']) G2.resizePool(bk,d,true); out.rz=[w0,bk.w*bk.h]; tryP('liege',3); tryP('dusche'); tryP('kiosk'); tryP('eis'); tryP('muell'); tryP('automat'); tryP('pflanze',2); tryP('bank'); A.cur().b.forEach(b=>delete b.buildEnd); return out; });
 log(JSON.stringify(placed)); chk(placed.becken===1&&placed.liege===3,'Becken + 3 Liegen gebaut'); chk(placed.rz[1]>placed.rz[0],'Becken erweitert '+placed.rz);
 await p.evaluate(()=>{ const A=__aq; A.fitCam&&A.fitCam(); }); await W8(2500); await shot('04_gebaut');
 // 8) Shop-Einstellungen
 const shop=await p.evaluate(async()=>{ const A=__aq; const S2=await import('./js/shop20.js'); const k=A.cur().b.find(b=>b.type==='kiosk'); S2.shopModal(k); return !!document.querySelector('#modal:not(.hidden) .sh20, .sh20'); }); chk(shop,'Shop-Menü offen'); await W8(600); await shot('05_shop');
 await p.evaluate(()=>{ const q=s=>[...document.querySelectorAll(s)]; const up=q('.sh20 button[data-d="1"]'); up.slice(0,2).forEach(b=>{ b.click(); b.click(); }); const o=q('.sh20 button[data-o]'); if(o[1]) o[1].click(); const h=q('.sh20 button[data-h]'); if(h[1]) h[1].click(); });
 const shopSt=await p.evaluate(()=>{ const k=__aq.cur().b.find(b=>b.type==='kiosk'); return k.shop; }); log(JSON.stringify(shopSt).slice(0,200)); chk(shopSt&&Object.keys(shopSt.p||{}).length>0,'Preise geändert');
 await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 // Gäste laufen lassen
 await p.evaluate(()=>{ for(let i=0;i<14;i++) __aq.spawnVisitor(true); }); let slid=0; for(let i=0;i<70;i++){ await W8(500); slid+=await p.evaluate(()=>__aq.G.vis.filter(v=>v.act==='rbau'&&v.hide).length?1:0); if(i===30) await shot('06_betrieb'); } log('Rutsch-Samples',slid);
 // 7) Gäste-Themen: keine Monster im Hallenbad
 const mons=await p.evaluate(async()=>{ const D=await import('./js/data.js'); const ids=new Set(D.GUESTS.filter(g=>g.monster).map(g=>g.id)); return __aq.G.vis.filter(v=>ids.has(v.gid)).length; }); chk(mons===0,'keine Monster im Hallenbad');
 // Events
 for(const e of ['hitze','algen','kinder','amt','vip','buergermeister']){ await p.evaluate(e=>{ __aq.G.event=null; __aq.startEvent(e); },e); await W8(1800); }
 await shot('07_event'); await p.evaluate(()=>{ __aq.G.event=null; });
 // 11) Arschbomben-WM
 const wm=await p.evaluate(async()=>{ const M=await import('./js/minigames15.js'); return M.MINIS.bauch.name; }); chk(wm==='Arschbomben-WM','Name Arschbomben-WM');
 await p.evaluate(()=>{ __aq.runMini('bauch'); }); await W8(2500); let wmShot=false; for(let i=0;i<360;i++){ const on=await p.evaluate(()=>!!__aq.G.mini); if(!on) break; await p.evaluate(()=>{ const vis=[...document.querySelectorAll('.tapbtn, .sbtn')].filter(x=>x.offsetWidth&&!x.disabled); const b=vis.find(x=>/LOS|Weiter/i.test(x.textContent))||vis.find(x=>/ABSPRUNG|PAKET/i.test(x.textContent)); if(b&&!b.disabled){ if(b.onpointerdown) b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); else b.click(); } }); await W8(700); if(i===6&&!wmShot){ wmShot=true; await shot('08_wm'); } } chk(await p.evaluate(()=>!__aq.G.mini),'Arschbomben-WM durchgespielt');
 await p.evaluate(()=>{ const G=__aq.G; if(G.mini&&G.mini.end) try{ G.mini.end(); }catch(e){} }); await W8(1500); await p.evaluate(()=>{ document.querySelectorAll('#modal').forEach(m=>m.classList.add('hidden')); });
 // 9) kein Duell
 chk(await p.evaluate(()=>!document.body.innerHTML.match(/5-Minuten-Duell|Duell starten/)),'kein Duell im UI');
 // 10) Ego: schwimmen + rutschen
 await p.evaluate(()=>__aq.startEgo()); await p.waitForFunction(()=>window.__ego20,null,{timeout:60000}); await W8(1500);
 const eg=await p.evaluate(()=>{ const A=__aq; const bk=A.cur().b.find(b=>b.type==='becken'); const E=window.__ego; E.P.x=(bk.x+bk.w/2)*1.6; E.P.z=(bk.y+bk.h/2)*1.6; return true; }); await W8(1600); await shot('09_ego_schwimmen');
 chk(await p.evaluate(()=>window.__ego20.eyeY<0.1),'Ego: Kamera an Wasseroberfläche');
 const rb=await p.evaluate(()=>{ const b=__aq.cur().b.find(b=>b.type==='rbau'); if(b) window.__ego20.startRide(b); return !!window.__ego20.ride; }); chk(rb,'Ego: Rutschfahrt gestartet'); await W8(1500); await shot('10_ego_rutsche'); for(let i=0;i<40;i++){ await W8(750); if(await p.evaluate(()=>!window.__ego20.ride)) break; } await shot('10b_ego_landung');
 chk(await p.evaluate(()=>!window.__ego20.ride),'Ego: Rutschfahrt beendet');
 await p.evaluate(()=>__aq.stopEgo()); await W8(1200);
 // Weltwechsel
 await p.evaluate(()=>{ const A=__aq; const S=A.S(); S.money+=100000; if(!S.worlds.strand) S.worlds.strand=A.newWorld('strand'); A.enterWorld('strand'); }); await W8(2500);
 chk(await p.evaluate(()=>__aq.cur().open===false&&__aq.cur().b.length===1),'neue Welt: nur Kasse, geschlossen');
 await p.evaluate(async()=>{ const O=await import('./js/open20.js'); O.openBath(); }); await W8(6000); await p.evaluate(()=>{ const A=__aq; const L=A.land(); A.place('strandkorb',L[0]+3,L[1]+3,0); A.place('surf',L[0]+5,L[1]+3,0); A.place('volley',L[0]+3,L[1]+6,0); A.cur().b.forEach(b=>delete b.buildEnd); for(let i=0;i<10;i++) A.spawnVisitor(true); }); await W8(6000); await shot('11_strand');
 // Speichern + Neuladen
 const n0=await p.evaluate(()=>{ __aq.save(); return Object.values(__aq.S().worlds).reduce((a,w)=>a+w.b.length,0); });
 await p.reload(); await p.waitForFunction(()=>window.__aq&&document.getElementById('t-cont'),null,{timeout:180000}); await p.tap('#t-cont'); await W8(3000); await p.evaluate(()=>{ document.querySelectorAll('#modal').forEach(m=>m.classList.add('hidden')); });
 const n1=await p.evaluate(()=>Object.values(__aq.S().worlds).reduce((a,w)=>a+w.b.length,0)); chk(n0===n1,'Speicherstand erhalten ('+n0+'/'+n1+')');
 // Migration 1.5 -> 2.0
 await p.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('aquadrom_save_v1')); s.v=15; for(const k in s.worlds) delete s.worlds[k].open; localStorage.setItem('aquadrom_save_v1',JSON.stringify(s)); }); await p.reload(); await p.waitForFunction(()=>window.__aq&&document.getElementById('t-cont'),null,{timeout:180000}); await p.tap('#t-cont'); await W8(3000);
 const mg=await p.evaluate(()=>({v:__aq.S().v,open:Object.values(__aq.S().worlds).every(w=>w.open!==false)})); chk(mg.v===20&&mg.open,'Migration 1.5→2.0: alte Bäder bleiben offen');
 await p.evaluate(()=>{ document.querySelectorAll('#modal').forEach(m=>m.classList.add('hidden')); }); await W8(8000); await shot('12_nach_migration');
 }catch(e){ fail++; console.log('ERR',e.message); }
 console.log('Konsolenfehler:',errs.length); console.log(errs.slice(0,20).join('\n')); console.log('FEHLER',fail+errs.length); await b.close(); })();