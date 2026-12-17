// 2.0.1: Ego-Screens Freibad (Laufen zwischen Gästen) + Hallenbad Rutschenende/Schwimmen/Tauchen -> shots/v201/
const {open}=require('./lib.js'); const O='/workspace/aquadrom/shots/v201/';
(async()=>{ const {b,p,errs}=await open(); const out={}; try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 // --- Hallenbad: Rutsche + Becken
 await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; A.cur().open=true; A.place('rbau',13,12,0); const L=A.G.api.land(); let ok=false; for(let y=L[1];y<L[3]&&!ok;y++) for(let x=L[0];x<L[2]&&!ok;x++){ if(A.place('becken',x,y,0)) ok=true; } const W=A.cur(); W.b.forEach(b=>{ delete b.buildEnd; }); A.G.ui.select(W.b.find(b=>b.type==='rbau')); });
 await p.waitForTimeout(600);
 for(const k of ['g','f','l','f','f','g','land']){ await p.tap('.sl20 button[data-k='+k+']',{timeout:5000}).catch(e=>console.log('tapfail',k)); await p.waitForTimeout(300); }
 out.label=await p.evaluate(()=>{ const e=document.querySelector('.sl20 small'); return e&&e.textContent; });
 await p.tap('.sl20 button[data-k=ego]',{timeout:5000}).catch(()=>console.log('no ego btn'));
 await p.waitForFunction(()=>window.__ego20,null,{timeout:60000});
 await p.waitForFunction(()=>!window.__ego20.ride,null,{timeout:40000}).catch(()=>console.log('ride läuft noch'));
 await p.waitForTimeout(250); await p.screenshot({path:O+'ego_rutschenende_0.png'});
 out.endEye=await p.evaluate(()=>({eye:window.__ego20.eyeY,wet:window.__ego20.inWater(window.__ego.P.x,window.__ego.P.z)}));
 await p.waitForTimeout(1600); await p.screenshot({path:O+'ego_rutschenende_1.png'});
 const pos=await p.evaluate(()=>{ const A=window.__aq; const bk=A.cur().b.find(b=>b.type==='becken'); const E=window.__ego; E.P.x=(bk.x+bk.w/2)*1.6; E.P.z=(bk.y+bk.h/2)*1.6; E.P.pitch=0; return window.__ego20.inWater(E.P.x,E.P.z); }); out.pool=pos;
 await p.waitForTimeout(1800); await p.screenshot({path:O+'ego_schwimmen.png'}); out.swimEye=await p.evaluate(()=>window.__ego20.eyeY);
 await p.tap('.e20dive',{force:true}).catch(()=>console.log('nodive')); await p.waitForTimeout(2500); await p.screenshot({path:O+'ego_tauchen.png'}); out.diveEye=await p.evaluate(()=>window.__ego20.eyeY);
 out.uw=await p.evaluate(()=>document.querySelector('.e20uw').classList.contains('on'));
 await p.tap('.eback',{force:true}); await p.waitForTimeout(1200);
 // --- Freibad mit Gästen
 await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); if(!S.worlds.freibad) S.worlds.freibad=A.newWorld('freibad'); A.enterWorld('freibad'); const W=A.cur(); W.open=true; const L=A.land(); const t=[['kiosk',L[0]+2,L[1]+2],['liege',L[0]+6,L[1]+3],['liege',L[0]+8,L[1]+3],['schirm',L[0]+7,L[1]+5],['becken',L[0]+3,L[1]+7]]; for(const [k,x,y] of t) A.place(k,x,y,0); W.b.forEach(b=>{ delete b.buildEnd; }); for(let i=0;i<14;i++) try{ A.spawnVisitor(); }catch(e){} });
 await p.waitForTimeout(6000);
 await p.evaluate(()=>window.__aq.startEgo()); await p.waitForFunction(()=>window.__ego&&window.__ego.P,null,{timeout:60000}); await p.waitForTimeout(2500);
 for(let i=0;i<3;i++){ await p.keyboard.down('w'); await p.waitForTimeout(900); await p.keyboard.up('w'); await p.evaluate((i)=>{ window.__ego.P.yaw+=0.6; },i); await p.waitForTimeout(400); await p.screenshot({path:O+'ego_freibad_lauf_'+i+'.png'}); }
 out.figsNear=await p.evaluate(()=>{ const E=window.__ego; let n=0; for(const f of E.figs.values()){ if(f.g.visible&&Math.hypot(f.g.position.x-E.P.x,f.g.position.z-E.P.z)<1.45) n++; } return n; });
 await p.evaluate(()=>{ const E=window.__ego; E.P.pitch=-0.45; }); await p.waitForTimeout(800); await p.screenshot({path:O+'ego_freibad_wiese.png'});
 await p.tap('.eback',{force:true}); await p.waitForTimeout(800);
}catch(e){ console.log('ERR',e.message); } console.log(JSON.stringify(out)); console.log('ERRS',errs.length,errs.slice(0,10).join('\n')); await b.close(); })();
