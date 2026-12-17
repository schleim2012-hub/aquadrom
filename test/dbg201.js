const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 const r=await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; if(!S.worlds.freibad) S.worlds.freibad=A.newWorld('freibad'); A.enterWorld('freibad'); const W=A.cur(); W.open=true; const L=A.land(); const ok=A.place('becken',L[0]+3,L[1]+7,0); W.b.forEach(b=>{ delete b.buildEnd; delete b.buildStart; }); return {ok:!!ok,b:W.b.map(b=>b.type+':'+JSON.stringify(Object.keys(b)))}; });
 console.log(JSON.stringify(r)); await p.waitForTimeout(2500); await p.screenshot({path:'/tmp/dbg_iso.png'});
 await p.evaluate(()=>window.__aq.startEgo()); await p.waitForFunction(()=>window.__ego&&window.__ego.P,null,{timeout:60000}); await p.waitForTimeout(2000);
 const q=await p.evaluate(()=>{ const A=window.__aq; const bk=A.cur().b.find(b=>b.type==='becken'); const E=window.__ego; E.P.x=(bk.x-1)*1.6; E.P.z=(bk.y+bk.h/2)*1.6; E.P.yaw=-Math.PI/2; E.P.pitch=-0.3; return window.__ego20.PC?Array.from(window.__ego20.PC.cells).filter(v=>v>0).length:-1; }); console.log('pc',q);
 await p.waitForTimeout(1200); await p.screenshot({path:'/tmp/dbg_ego.png'});
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,10).join('\n')); await b.close(); })();