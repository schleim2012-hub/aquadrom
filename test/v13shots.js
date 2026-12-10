const {open,shot}=require('./lib.js');
// 1.3 Pflicht-Screenshots: kuratierte Layouts je Welt
const LAY={ // [typ, fx, fy, lvl] – Zielpunkt als Anteil der Grundstücksfläche
 hallenbad:[['becken',0.42,0.38,3],['rutsche',0.72,0.3,3],['sprung',0.18,0.32,2],['kinder',0.62,0.66,2],['sauna',0.1,0.72,3],['dampf',0.24,0.86,2],['eiswasser',0.36,0.74,2],['whirl',0.4,0.88,3],['ruhe',0.08,0.5,2],['kiosk',0.84,0.62,3],['eis',0.88,0.78,2],['bar',0.76,0.86,2],
   ['liege',0.5,0.62,3],['liege',0.54,0.62,2],['liege',0.58,0.62,3],['liege',0.46,0.62,1],['schirm',0.52,0.7,2],['pflanze',0.66,0.12,3],['pflanze',0.3,0.12,2],['turm',0.6,0.4,2],['umkleide',0.2,0.08,2],['wc',0.08,0.08,2],['dusche',0.36,0.2,3],['dusche_s',0.3,0.62,2],['saeule',0.16,0.56,2],['saeule',0.7,0.52,2],['blumen',0.92,0.4,2],['zwerg',0.94,0.5,2],['bank',0.9,0.3,1],['filter',0.04,0.3,2]],
 freibad:[['becken',0.4,0.36,2],['wellen',0.66,0.3,2],['rutsche',0.18,0.3,2],['kiosk',0.84,0.62,2],['eis',0.76,0.74,2],['bar',0.86,0.82,2],['liege',0.4,0.66,2],['liege',0.44,0.66,2],['liege',0.48,0.66,3],['liege',0.52,0.66,1],['schirm',0.56,0.66,2],['schirm',0.36,0.66,1],['pflanze',0.1,0.1,3],['pflanze',0.9,0.1,2],['turm',0.56,0.48,2],['umkleide',0.2,0.08,2],['dusche',0.3,0.12,2],['blumen',0.12,0.8,2],['blumen',0.16,0.86,1],['zwerg',0.2,0.8,2],['bank',0.3,0.86,2],['sprung',0.12,0.56,2],['kinder',0.62,0.84,2]],
 strand:[['wellen',0.5,0.3,3],['bar',0.8,0.6,3],['liege',0.3,0.66,2],['liege',0.34,0.66,3],['liege',0.38,0.66,2],['liege',0.42,0.72,1],['schirm',0.46,0.66,3],['schirm',0.26,0.72,2],['turm',0.72,0.4,3],['eis',0.62,0.74,2],['kiosk',0.86,0.82,2],['pflanze',0.1,0.2,3],['pflanze',0.2,0.84,2],['pflanze',0.9,0.3,2],['rutsche',0.14,0.4,3],['umkleide',0.5,0.86,1],['dusche',0.62,0.86,2],['becken_k',0.3,0.3,2]],
 alien:[['becken',0.4,0.34,3],['whirl',0.66,0.3,3],['bar',0.8,0.6,3],['kristall',0.2,0.2,3],['kristall',0.86,0.2,2],['kristall',0.5,0.76,3],['pilz',0.12,0.5,3],['pilz',0.9,0.44,2],['pilz',0.3,0.82,3],['liege',0.36,0.64,3],['liege',0.4,0.64,3],['liege',0.44,0.64,2],['schirm',0.48,0.64,3],['rutsche',0.18,0.34,3],['dampf',0.62,0.82,3],['eis',0.72,0.74,3],['turm',0.6,0.5,3],['saeule',0.08,0.8,3]],
 liminal:[['becken',0.4,0.36,3],['becken',0.62,0.6,2],['saeule',0.2,0.2,3],['saeule',0.3,0.2,3],['saeule',0.2,0.32,3],['saeule',0.8,0.22,3],['saeule',0.8,0.4,2],['rutsche',0.72,0.24,3],['whirl',0.24,0.62,3],['liege',0.46,0.7,3],['liege',0.5,0.7,3],['liege',0.54,0.7,2],['schirm',0.58,0.7,3],['pflanze',0.1,0.1,3],['pflanze',0.9,0.9,3],['kristall',0.12,0.48,3],['pilz',0.88,0.62,3],['ruhe',0.3,0.86,3],['eis',0.84,0.84,2],['bar',0.66,0.86,3],['wolken',0,0,0],['sprung',0.16,0.76,3],['kinder',0.42,0.86,2]]
};
async function build(p,w,lands){ return p.evaluate(([w,lay,lands])=>{ const A=__aq,S=A.S(); S.money=9e7; for(let i=0;i<lands;i++) A.buyLand(); const [x0,y0,x1,y1]=A.land(); const res=[];
  for(const [t,fx,fy,l] of lay){ if(!l) continue; const tx=Math.round(x0+(x1-x0)*fx), ty=Math.round(y0+(y1-y0)*fy); let done=false;
    for(let r=0;r<9&&!done;r++) for(let dy=-r;dy<=r&&!done;dy++) for(let dx=-r;dx<=r&&!done;dx++){ if(Math.max(Math.abs(dx),Math.abs(dy))!==r) continue; if(!A.canPlace(t,tx+dx,ty+dy)){ const b=A.place(t,tx+dx,ty+dy); if(b){ b.lvl=l; done=true; } } }
    res.push((done?'':'X')+t); }
  ['bademeister','putzfrau','hausmeister','roboter'].forEach(k=>{ A.hire(k); A.hire(k); }); for(let i=0;i<30;i++) A.spawnVisitor(true); A.G.floorDirty=true; return res.join(' '); },[w,LAY[w],lands]); }
(async()=>{ const {b,p,errs}=await open(); const only=process.argv[2]||'all'; const fkk=process.argv[3]==='fkk';
 const want=k=>only==='all'||only.split(',').includes(k);
 if(want('01')){ await p.waitForTimeout(3500); await shot(p,'01_titel'); }
 await p.tap('#t-new'); await p.waitForTimeout(2500);
 if(want('02')){ await p.evaluate(()=>{ __aq.fitCam(); }); await p.waitForTimeout(4500); await shot(p,'02_start_hallenbad_weit'); }
 await p.evaluate((f)=>{ const A=__aq,S=A.S(); S.money=9e7; A.addXp(400000); S.opts.fkk=f; for(const g of ['daemonin','kumpel','zombie','teufel','oma','tentakel','touri','cyborg']) S.collection[g]=true; },fkk);
 if(want('03')||want('04')){ console.log('hallenbad',await build(p,'hallenbad',4)); await p.waitForTimeout(9000);
   if(want('04')){ await p.evaluate(()=>{ __aq.fitCam(); }); await p.waitForTimeout(1500); await shot(p,'04_hallenbad_ausgebaut'); }
   if(want('03')){ await p.evaluate(()=>{ const A=__aq,G=A.G,W=A.cur(); const vs=G.vis.filter(v=>!v.hide&&v.stage==='play'&&v.state!=='swim'); let i=0; const set=(v,b,st)=>{ if(!v||!b) return; v.state=st; v.bref=b; v.target=b.id; v.timer=0; v.dur=60; v.gx=b.x+0.5; v.gy=b.y+0.5; v.hide=false; b.users=(b.users||0)+1; }; W.b.filter(b=>b.type==='liege').forEach(b=>set(vs[i++],b,'lie')); });
     await p.waitForTimeout(2500); await p.evaluate(()=>{ const A=__aq,G=A.G,W=A.cur(); const s=W.b.find(b=>b.type==='liege'); const q=A.iso(s.x+1,s.y-0.5); G.cam.z=2.0; G.cam.x=q.x; G.cam.y=q.y; G.floorDirty=true; }); await p.waitForTimeout(1800); await shot(p,'03_hallenbad_nah_figuren'+(fkk?'_fkk':'')); } }
 const names={freibad:'05_welt_freibad',strand:'06_welt_strand',alien:'07_welt_alien',liminal:'08_welt_liminal'};
 for(const w of ['freibad','strand','alien','liminal']){ if(!want(w)) continue;
   await p.evaluate((w)=>{ const A=__aq,S=A.S(); if(!S.worlds[w]) S.worlds[w]=A.newWorld(w); A.enterWorld(w); },w); await p.waitForTimeout(800);
   console.log(w,await build(p,w,w==='liminal'?2:3)); await p.waitForTimeout(9000); await p.evaluate(()=>{ __aq.fitCam(); }); await p.waitForTimeout(1500); await shot(p,names[w]+(fkk?'_fkk':''));
   await p.evaluate(()=>{ const A=__aq,G=A.G,W=A.cur(); const s=W.b.find(b=>b.type==='liege'); const q=A.iso(s.x+1,s.y-0.5); G.cam.z=1.9; G.cam.x=q.x; G.cam.y=q.y; G.floorDirty=true; }); await p.waitForTimeout(1800); await shot(p,'dev/'+names[w]+'_nah'+(fkk?'_fkk':'')); }
 if(want('09')){ await p.tap('#b-book'); await p.waitForTimeout(2000); await shot(p,'09_sammelbuch'); await p.tap('#m-close'); await p.waitForTimeout(300); await p.tap('#b-staff'); await p.waitForTimeout(1500); await shot(p,'dev/personal'); await p.tap('#m-close'); }
 console.log('errs',JSON.stringify(errs)); await b.close(); })();
