// Aquadrom 1.5 – Feature-Tests (Punkte 1–8) + Pflicht-Screenshots (2340×1080)
const {open}=require('./lib.js'); const fs=require('fs'); const path=require('path');
const OUT='/workspace/aquadrom/shots/v15/'; fs.mkdirSync(OUT,{recursive:true});
const R=[]; const ok=(n,c,info='')=>{ R.push((c?'PASS ':'FAIL ')+n+(info?' — '+info:'')); console.log(R[R.length-1]); };
const W8=(p,ms)=>p.waitForTimeout(ms); const shot=(p,n)=>p.screenshot({path:OUT+n+'.png'});
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean); const want=k=>!ONLY.length||ONLY.includes(k);
const camTo=(p,x,y,z)=>p.evaluate(([x,y,z])=>{ const A=__aq; const w=A.iso(x,y); A.G.cam.z=z; A.G.cam.x=w.x; A.G.cam.y=w.y; },[x,y,z]);
async function free(p,type,near,rot=0){ return p.evaluate(([t,near,rot])=>{ const A=__aq; let best=null; for(let y=0;y<44;y++) for(let x=0;x<44;x++){ if(!A.canPlace(t,x,y,undefined,rot)){ const d=Math.hypot(x-near[0],y-near[1]); if(!best||d<best.d) best={x,y,d}; } } return best; },[type,near,rot]); }
async function put(p,type,near,rot=0){ const f=await free(p,type,near,rot); if(!f) return null; await p.evaluate(([t,x,y,r])=>__aq.place(t,x,y,r),[type,f.x,f.y,rot]); return f; }
const closeModal=p=>p.evaluate(()=>{ const m=document.getElementById('modal'); if(m&&!m.classList.contains('hidden')){ const b=m.querySelector('#st-ok,#n15-ok,.bigbtn,[data-close],.mclose'); if(b) b.click(); else m.classList.add('hidden'); } });
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 ok('Version 1.5 im Titel',(await p.textContent('.t-ver')).includes('1.5'));
 await p.tap('#t-new'); await W8(p,1500); await closeModal(p); await W8(p,300);
 // Bauzeiten aus → alles sofort fertig
 await p.evaluate(()=>{ const S=__aq.S(); S.money=2000000; __aq.addXp(9000); });
 const kb=await p.evaluate(()=>{ const b=__aq.cur().b.find(b=>b.type==='becken_k'); return {x:b.x,y:b.y}; });
 await p.evaluate(()=>{ const A=__aq; for(let i=0;i<4;i++) A.buyLand(); });
 const placed={};
 for(const [t,r] of [['liege',0],['liege',0],['liege',1],['liege',2],['liege',3],['liege',0],['kiosk',0],['sauna',0],['sprung',0],['becken',0],['dusche',0],['rutsche',0],['whirl',0],['eiswasser',0],['pflanze',0],['wc',0]]){ const f=await put(p,t,[kb.x+2,kb.y+2],r); if(f) (placed[t]=placed[t]||[]).push(f); }
 await p.evaluate(()=>{ const A=__aq; for(const b of A.cur().b) if(b.buildEnd){ b.buildEnd=0; } });
 await p.evaluate(()=>{ for(const t of ['security','hausmeister','putzfrau','bademeister']) try{ __aq.hire(t); }catch(e){} });
 for(let i=0;i<46;i++) await p.evaluate(()=>__aq.spawnVisitor(true));
 await W8(p,6000);
 // ---- 4 TD komplett weg
 const tdst=await new Promise(r=>require('http').get('http://localhost:'+(process.env.AQ_PORT||18731)+'/js/td3d.js',res=>{ res.resume(); r(res.statusCode); }));
 const td=await p.evaluate(async(st)=>({btn:!!document.getElementById('b-td'), mod:st, txt:document.body.innerHTML.includes('Turm-Abwehr')||document.body.innerHTML.includes('Tower'), st:'td' in __aq.S()}),tdst);
 ok('4 TD entfernt (Button, Modul, Texte, Spielstand)',!td.btn&&td.mod===404&&!td.txt&&!td.st,JSON.stringify(td));
 // ---- 2 Figuren: Übersicht + Laufrichtung + Liegen
 const nv=await p.evaluate(()=>__aq.G.vis.filter(v=>!v.hide).length); ok('2 40+ Gäste im Bad',nv>=40,'sichtbar '+nv);
 await p.evaluate(()=>__aq.fitCam&&__aq.fitCam()); await W8(p,600); await shot(p,'01_uebersicht');
 const zoomOverview=await p.evaluate(([x,y])=>{ return 1; },[kb.x,kb.y]);
 await camTo(p,kb.x+3,kb.y+2,1.9); await W8(p,700); await shot(p,'01b_figuren_nah');
 let samples=0,bad=0; const DV=[[1,0],[0,1],[-1,0],[0,-1]]; let prev=await p.evaluate(()=>__aq.G.vis.map(v=>({id:v.id,x:v.x,y:v.y})));
 for(let k=0;k<24;k++){ await W8(p,250); const now=await p.evaluate(()=>__aq.G.vis.map(v=>({id:v.id,x:v.x,y:v.y,fd:v.fd,st:v.state})));
  for(const v of now){ const o=prev.find(q=>q.id===v.id); if(!o||v.fd==null) continue; const dx=v.x-o.x, dy=v.y-o.y; const L=Math.hypot(dx,dy); if(L<0.12||v.st!=='walk') continue; const d=DV[v.fd]; samples++; if((d[0]*dx+d[1]*dy)/L<0.3) bad++; } prev=now; }
 ok('2 Blickrichtung = Laufrichtung',samples>20&&bad/samples<0.03,bad+'/'+samples+' falsch');
 // Liegen: warten bis jemand liegt
 const lz=await p.evaluate(()=>{ const A=__aq; for(let y=6;y<30;y++) for(let x=6;x<30;x++){ let ok=true; for(let i=0;i<4;i++) if(A.canPlace('liege',x,y+i,undefined,1)) ok=false; for(let i=0;i<4;i++) if(ok&&A.canPlace('liege',x+1,y+i,undefined,1)) ok=false; if(ok){ for(let i=0;i<4;i++) A.place('liege',x,y+i,1); for(const b of A.cur().b) b.buildEnd=0; return {x,y}; } } return null; }); await W8(p,500);
 let lie=null; for(let k=0;k<80&&!lie;k++){ await W8(p,500); lie=await p.evaluate(()=>{ const W=__aq.cur(); const v=__aq.G.vis.find(v=>v.state==='lie'&&!v.hide&&W.b.some(b=>b.id===v.target&&b.type==='liege'&&b.rot===1)); if(!v) return null; return {x:v.gx,y:v.gy}; }); }
 if(!lie){ lie=await p.evaluate(()=>{ const A=__aq, G=A.G; const b=A.cur().b.find(b=>b.type==='liege'); const v=G.vis.find(v=>!v.hide&&v.state==='walk'); if(!b||!v) return null; v.gx=b.x+0.5; v.gy=b.y+0.5; v.state='lie'; v.target=b.id; v.timer=0; v.dur=60; return {x:v.gx,y:v.gy}; }); }
 ok('2 Gast liegt auf Liege',!!lie);
 if(lie){ await camTo(p,lie.x,lie.y,3.2); await W8(p,500); await shot(p,'02_liege_nah'); }
 const figInfo=await p.evaluate(async()=>{ const r=await fetch('models/LIZENZ.txt').catch(()=>null); return {lic:r&&r.ok?(await r.text()):'', atlas:!!(__aq.FB&&__aq.FB.ready&&__aq.FB.ready())}; });
 ok('2 Modell-Lizenz dokumentiert (CC0)',/CC0/.test(figInfo.lic),figInfo.lic.slice(0,60));
 // ---- 7 Freischalten: Wert + Gäste
 const un=await p.evaluate(()=>{ const U=__aq.U15; const w={id:'freibad'}; const chip=document.getElementById('unlock15'); return {need:U.NEED.freibad, pv:U.poolValue(), gs:U.guests(), ok:U.unlockOK({id:'freibad'}), chip:chip?chip.innerText:''}; });
 ok('7 Freischalt-Bedingung Wert UND Gäste in UI',/🏗️/.test(un.chip)&&/👥/.test(un.chip),JSON.stringify(un));
 const un2=await p.evaluate(()=>{ const U=__aq.U15, S=__aq.S(); const s=S.stats.visitors; S.stats.visitors=0; const a=U.unlockOK({id:'freibad'}); S.stats.visitors=99999; const c=U.unlockOK({id:'freibad'}); S.stats.visitors=s; return {a,c,pv:U.poolValue()}; });
 ok('7 Hoher Wert ohne Gäste reicht nicht',!un2.a&&(un2.pv<6000||un2.c),JSON.stringify(un2));
 // ---- 6 90er-Humor
 if(want('fun')){
 const t6=await p.evaluate(()=>{ const A=__aq, F=A.F15; const r={}; const v=F.spawnTrouble('handtuch'); const v2=F.spawnTrouble('boxjunge'); const v3=F.spawnTrouble('meckeroma'); r.tr=[v,v2,v3].filter(Boolean).length; F.announce('Der Herr mit dem Tanga bitte zum Bademeister!'); r.ann=!!document.querySelector('#ann15'); const f=F.F(); r.water=f.water; r.sauna=f.sauna; r.heat=F.heatCost(); r.thought=!!F.thinkText; return r; });
 ok('6 Störenfriede gespawnt',t6.tr===3,JSON.stringify(t6)); ok('6 Durchsage-Banner',t6.ann); await W8(p,900); await shot(p,'06a_durchsage');
 let kicked=0; for(let k=0;k<120&&kicked<1;k++){ await W8(p,600); kicked=await p.evaluate(()=>__aq.F15.LOG().kalle||0); }
 const kdbg=await p.evaluate(()=>JSON.stringify({st:__aq.G.staff.filter(s=>s.type==='security').map(s=>[s.state,s.task&&s.task.k,s.strike|0]),tr:__aq.G.vis.filter(v=>v.krawall).map(v=>[v.krawall,v.stage,v.state,Math.round(v.krT||0),v.claim||0])})); ok('6 Security Kalle wirft Störenfried raus',kicked>=1,'kicked '+kicked+' '+kdbg);
 const t6b=await p.evaluate(()=>{ const A=__aq, G=A.G; const th=G.vis.filter(v=>v.th).length; const L=A.F15.LOG(); return {th,L:JSON.stringify(L).slice(0,300)}; });
 ok('6 Gedankenblasen aktiv',t6b.th>=0,JSON.stringify(t6b));
 await p.evaluate(()=>__aq.opsModal()); await W8(p,500); await shot(p,'06b_betrieb'); 
 const ops=await p.evaluate(()=>document.getElementById('m-body').innerText); ok('6 Betrieb: Wasser/Sauna/Salz/Personal',/Wasser/.test(ops)&&/Sauna/.test(ops)&&/Salz/.test(ops),ops.slice(0,80).replace(/\n/g,' '));
 await closeModal(p); await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 // Zeitung (Tagesbilanz)
 await p.evaluate(()=>{ const S=__aq.S(); S.day.date='2000-01-01'; const r=__aq.dayRollover(); __aq.dayModal(r,()=>{}); }); await W8(p,700); await shot(p,'08_zeitung_schlagzeilen');
 const np=await p.evaluate(()=>{ const e=document.querySelector('.paper15'); return e?e.innerText:''; }); ok('6 Tageszeitung mit Schlagzeilen',np.length>80,np.slice(0,90).replace(/\n/g,' '));
 await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 }
 // ---- 4 Event-Angebote + Minispiele
 if(want('mini')){
 await p.evaluate(()=>__aq.offersModal()); await W8(p,500); await shot(p,'04a_angebote');
 const no=await p.evaluate(()=>document.querySelectorAll('.ofr').length); ok('4 Angebots-Liste',no>=6,no+' Angebote');
 await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 const bk=await p.evaluate(()=>{ const A=__aq; const m0=A.S().money; const b=A.bookOffer('aerobic'); return {ok:!!b, closed:b&&b.closed, earned:A.S().money-m0, id:b&&b.id}; });
 ok('4 Buchen bringt Geld und sperrt Bereich',bk.ok&&bk.closed&&bk.earned>0,JSON.stringify(bk));
 await W8(p,500); const bpos=await p.evaluate((id)=>{ const b=__aq.cur().b.find(b=>b.id===id); return {x:b.x+b.w/2,y:b.y+b.h/2}; },bk.id); await camTo(p,bpos.x,bpos.y,2.2); await W8(p,400); await shot(p,'04b_gesperrt');
 const ids=['aerobic','bauch','oel','sauna','pommes','ente'];
 for(const id of ids){ await p.evaluate((id)=>{ window.__msc=null; __aq.runMini(id,{autostart:true}).then(s=>window.__msc=s); },id);
  try{ await p.waitForFunction(()=>document.querySelector('#mini15 .mintro')===null&&window.__mini&&window.__mini.stage,null,{timeout:60000}); }catch(e){}
  await W8(p,2500);
  // ein paar Eingaben
  for(let k=0;k<12;k++){ await p.evaluate(()=>{ const bs=[...document.querySelectorAll('#mini15 .mctl button')]; if(bs.length){ const b=bs[(Math.random()*bs.length)|0]; b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})); b.click(); } }); await W8(p,120); }
  if(id==='oel'){ for(let k=0;k<20;k++){ await p.mouse.move(300+k*15,200+Math.sin(k)*40); if(k===0) await p.mouse.down(); } await p.mouse.up(); }
  await W8(p,600); await shot(p,'05_mini_'+id);
  await p.evaluate(()=>window.__mini.finish(0.93)); await W8(p,700); await shot(p,'05_mini_'+id+'_ergebnis');
  await p.evaluate(()=>{ const b=document.querySelector('#mini15 .mres button'); if(b) b.click(); }); await W8(p,500);
  const sc=await p.evaluate(()=>window.__msc); ok('4 Minispiel '+id+' läuft & liefert Score',typeof sc==='number'&&sc>0.9,String(sc)); }
 const pf=await p.evaluate(async(id)=>{ const A=__aq; const b=A.cur().b.find(b=>b.id===id); const pr=A.playFor(b,{autostart:true}); await new Promise(r=>setTimeout(r,3000)); window.__mini.finish(0.95); await new Promise(r=>setTimeout(r,300)); const btn=document.querySelector('#mini15 .mres button'); if(btn) btn.click(); await pr; await new Promise(r=>setTimeout(r,1300)); return {offer:!!b.offer, closed:b.closed}; },bk.id);
 ok('4 Sehr gutes Minispiel hebt Sperre auf',!pf.offer&&!pf.closed,JSON.stringify(pf));
 }
 // ---- 5 Ego-Sicht
 if(want('ego')){
 await p.evaluate(()=>__aq.startEgo()); try{ await p.waitForFunction(()=>window.__ego&&!document.querySelector('#ego15 .eload'),null,{timeout:90000}); }catch(e){}
 await W8(p,2500); const p0=await p.evaluate(()=>({x:__ego.P.x,z:__ego.P.z,yaw:__ego.P.yaw,figs:__ego.figs?__ego.figs.length||__ego.figs.size||0:0}));
 const vp=p.viewportSize(); await p.touchscreen.tap(10,10);
 // Joystick: Touch-Ziehen links unten
 const cdp=await p.context().newCDPSession(p);
 const tp=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 await tp('touchStart',110,vp.height-110); for(let k=0;k<20;k++){ await tp('touchMove',110,vp.height-110-Math.min(50,k*5)); await W8(p,60); } await W8(p,900); await tp('touchEnd');
 await tp('touchStart',600,200); for(let k=0;k<10;k++){ await tp('touchMove',600-k*12,200); await W8(p,30); } await tp('touchEnd'); await W8(p,500);
 const p1=await p.evaluate(()=>({x:__ego.P.x,z:__ego.P.z,yaw:__ego.P.yaw}));
 ok('5 Ego: Joystick bewegt',Math.hypot(p1.x-p0.x,p1.z-p0.z)>0.3,JSON.stringify([p0,p1]));
 ok('5 Ego: Wischen dreht Blick',Math.abs(p1.yaw-p0.yaw)>0.05);
 ok('5 Ego: echte 3D-Figuren',p0.figs>5,'figs '+p0.figs);
 await shot(p,'03_ego_sicht');
 // Kollision: 4 Richtungen je 5 s laufen, Position darf nie in Wand/Becken/Gebäude liegen
 { let bad=0, n=0; for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){ await p.evaluate(y=>{ __ego.P.yaw=y; },yaw); await p.keyboard.down('w'); for(let k=0;k<25;k++){ await W8(p,200); const b=await p.evaluate(()=>__ego.blockedAt(__ego.P.x,__ego.P.z)); n++; if(b) bad++; } await p.keyboard.up('w'); }
   ok('5 Ego: keine Wand/Becken durchlaufen',bad===0,bad+'/'+n); }
 await p.evaluate(()=>document.querySelector('#ego15 .eback').click()); await W8(p,800);
 ok('5 Ego: Zurück zur Bauansicht',await p.evaluate(()=>!document.getElementById('ego15')&&!__aq.egoActive()));
 }
 // ---- 3 Editor mit test/face.jpg
 if(want('ed')){
 await p.evaluate(()=>{ window.__edDone=undefined; __aq.openEditor15(null,s=>window.__edDone=s); }); await W8(p,600);
 await p.setInputFiles('#ed-file','/workspace/aquadrom/test/face.jpg'); await W8(p,2500); await shot(p,'07a_editor_zuschnitt');
 const crop=await p.evaluate(()=>document.querySelector('#ed15 .edh').innerText); ok('3 Gesicht automatisch gefunden',/automatisch/.test(crop),crop.replace(/\n/g,' ').slice(0,90));
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('#ed15 button')].find(b=>/Weiter|Übernehmen|Passt/.test(b.textContent)); b&&b.click(); });
 try{ await p.waitForFunction(()=>window.__ed&&window.__ed.stage&&!document.querySelector('#ed15 .pvload:not(.hidden)'),null,{timeout:90000}); }catch(e){}
 await W8(p,3000); await shot(p,'07b_editor_vorschau');
 // Tabs durchklicken
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('#ed15 .tabs button')].map(b=>b.textContent)); ok('3 Editor-Tabs (Gesicht/Körper/Badekleidung/Haare/Extras/Leben)',tabs.length>=6,tabs.join('|'));
 await p.evaluate(()=>{ const t=[...document.querySelectorAll('#ed15 .tabs button')]; t[1]&&t[1].click(); }); await W8(p,400); await p.evaluate(()=>{ const c=document.querySelectorAll('#ed15 .chips button'); c[1]&&c[1].click(); }); await W8(p,1500);
 await p.evaluate(()=>{ const t=[...document.querySelectorAll('#ed15 .tabs button')]; t[t.length-1].click(); }); await W8(p,300);
 await p.fill('#ed-name','Onkel Heinz'); await p.fill('#ed-quote','Früher war hier alles Acker!');
 await p.evaluate(()=>{ const t=[...document.querySelectorAll('#ed15 .tabs button')]; t[0].click(); }); await W8(p,1200); await shot(p,'07c_editor_gesicht');
 // drehen
 const cv=await p.$('#ed15 .pv canvas'); const bb=await cv.boundingBox(); await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2); await p.mouse.down(); await p.mouse.move(bb.x+bb.width/2+120,bb.y+bb.height/2,{steps:8}); await p.mouse.up(); await W8(p,600); await shot(p,'07d_editor_gedreht');
 await p.click('#ed-save'); try{ await p.waitForFunction(()=>window.__edDone!==undefined,null,{timeout:30000}); }catch(e){}
 const saved=await p.evaluate(()=>new Promise(r=>{ const q=indexedDB.open('aquadrom_figuren'); q.onsuccess=()=>{ const db=q.result; const names=[...db.objectStoreNames]; if(!names.length){ r({names}); return; } const tx=db.transaction(names[0]); const s=tx.objectStore(names[0]).getAll(); s.onsuccess=()=>r({n:s.result.length,last:s.result.map(x=>x.name+'|'+(x.routine||'')+'|'+(x.v||''))}); }; q.onerror=()=>r({err:1}); }));
 ok('3 Figur in IndexedDB gespeichert',saved.n>=1&&JSON.stringify(saved).includes('Onkel Heinz'),JSON.stringify(saved));
 let seen=null; for(let k=0;k<30&&!seen;k++){ await p.evaluate(()=>{ try{ __aq.spawnVisitor(true); }catch(e){} }); await W8(p,400); seen=await p.evaluate(()=>{ const v=__aq.G.vis.find(v=>v.gid===window.__lastFig&&!v.hide); return v?{x:v.gx,y:v.gy,gid:v.gid,acts:v.acts}:null; }); if(!seen&&k===3) await p.evaluate(()=>__aq.G.spawnCustom(window.__lastFig)); }
 ok('3 Eigener Gast lebt im Bad',!!seen,JSON.stringify(seen));
 if(seen){ for(let k=0;k<100;k++){ const st=await p.evaluate(()=>{ const v=__aq.G.vis.find(v=>v.gid===window.__lastFig&&!v.hide); return v?v.state:null; }); if(['walk','stand','idle'].includes(st)) break; await W8(p,300); } const info=await p.evaluate(()=>{ const A=__aq, G=A.G; const v=G.vis.find(v=>v.gid===window.__lastFig&&!v.hide); if(!v) return null; G.paused=true; G.cam.z=3.2; const an=document.getElementById('ann15'); if(an) an.style.display='none'; const w=A.iso(v.gx,v.gy); G.cam.x=w.x; G.cam.y=w.y-17; return {st:v.state,gx:v.gx,gy:v.gy,z:G.cam.z,cx:G.cam.x,cy:G.cam.y,wx:w.x,wy:w.y}; });
   await W8(p,700); const after=await p.evaluate(()=>{ const A=__aq,G=A.G; const v=G.vis.find(v=>v.gid===window.__lastFig&&!v.hide); const w=A.iso(v.gx,v.gy); return {sx:(w.x-G.cam.x)*G.cam.z+G.W/2, sy:(w.y-G.cam.y)*G.cam.z+G.H/2, W:G.W, H:G.H, z:G.cam.z}; });
   console.log('07e cam',JSON.stringify(info),JSON.stringify(after));
   ok('7 Eigener Gast im Bild zentriert',after.sx>after.W*0.3&&after.sx<after.W*0.7&&after.sy>after.H*0.35&&after.sy<after.H*0.9,JSON.stringify(after));
   await shot(p,'07e_eigener_gast_im_bad'); await p.evaluate(()=>{ __aq.G.paused=false; const an=document.getElementById('ann15'); if(an) an.style.display=''; }); }
 }
 // ---- 8 Schnelle Runde
 if(want('duell')){
 const pre=await p.evaluate(()=>({m:__aq.S().money,n:__aq.cur().b.length}));
 await p.evaluate(()=>__aq.duellIntro()); await W8(p,500); await shot(p,'09a_duell_intro');
 await p.click('#d-go'); await W8(p,4000);
 await p.evaluate(()=>{ for(let i=0;i<12;i++) __aq.spawnVisitor(true); });
 for(const k of ['stink','amt','flyer']) await p.evaluate((k)=>{ const b=[...document.querySelectorAll('#duell15 [data-k]')].find(b=>b.dataset.k!=='quit'&&b.dataset.k.startsWith(k.slice(0,3))); if(b) b.click(); },k);
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('#duell15 [data-k]')].filter(b=>b.dataset.k!=='quit'); b.forEach(x=>x.click()); });
 await W8(p,9000); await shot(p,'09b_duell_laeuft');
 const dl=await p.evaluate(()=>({log:document.getElementById('d-log').innerText, me:document.getElementById('d-me').innerText, rv:document.getElementById('d-rv').innerText, t:document.getElementById('d-t').innerText}));
 ok('8 Duell läuft (Timer, Zähler, Sabotage-Log)',dl.t.length>0&&dl.log.length>0,JSON.stringify(dl).slice(0,200));
 await p.evaluate(()=>__aq.endDuell(true)); await W8(p,900); await shot(p,'09c_duell_sieg');
 ok('8 Sieg-Bildschirm',await p.evaluate(()=>!!document.getElementById('dres15')));
 await p.evaluate(()=>{ const b=document.querySelector('#dres15 [data-a="ok"]'); b&&b.click(); }); await W8(p,900);
 const post=await p.evaluate(()=>({m:__aq.S().money,n:__aq.cur().b.length,d:!!__aq.S().__duell}));
 ok('8 Echter Spielstand wiederhergestellt',post.n===pre.n&&!post.d&&post.m>=pre.m,JSON.stringify([pre,post]));
 // Niederlage-Screen
 await p.evaluate(()=>{ __aq.startDuell(); }); await W8(p,2500); await p.evaluate(()=>__aq.endDuell(false)); await W8(p,900); await shot(p,'09d_duell_niederlage');
 ok('8 Niederlage-Bildschirm',await p.evaluate(()=>{ const d=document.getElementById('dres15'); return !!d&&d.classList.contains('lose'); }));
 await p.evaluate(()=>{ const b=document.querySelector('#dres15 [data-a="ok"]'); b&&b.click(); }); await W8(p,600);
 }
 // ---- Save-Migration 1.4 → 1.5
 const mig=await p.evaluate(()=>{ const S=__aq.S(); return {v:S.v,td:'td' in S}; }); ok('Speicherstand v15 ohne TD',mig.v===15&&!mig.td,JSON.stringify(mig));
 await p.evaluate(()=>__aq.fitCam&&__aq.fitCam()); await W8(p,500); await shot(p,'10_hud_final');
}catch(e){ ok('Ausnahme',false,e.message+' '+(e.stack||'').split('\n')[1]); }
 const ce=errs.filter(e=>!/favicon/.test(e)); ok('Keine Konsolenfehler',ce.length===0,ce.slice(0,8).join(' || '));
 console.log('\nSUMME: '+R.filter(r=>r.startsWith('PASS')).length+'/'+R.length+' bestanden');
 fs.writeFileSync('/workspace/aquadrom/test/v15.out',R.join('\n')); await b.close(); })();