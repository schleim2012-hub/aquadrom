const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ document.getElementById('modal').classList.add('hidden'); const S=__aq.S(); S.money=2000000; __aq.addXp(9000); __aq.hire('security'); for(let i=0;i<10;i++) __aq.spawnVisitor(true); __aq.F15.spawnTrouble('boxjunge'); __aq.F15.spawnTrouble('meckeroma'); });
 for(let k=0;k<16;k++){ await p.waitForTimeout(1500); console.log(await p.evaluate(()=>{ const G=__aq.G; return JSON.stringify({lvl:__aq.S().level, sec:__aq.cur().staff, st:G.staff.filter(s=>s.type==='security').map(s=>[s.state,s.task&&s.task.k,s.strike|0,Math.round(s.gx),Math.round(s.gy)]), tr:G.vis.filter(v=>v.krawall).map(v=>[v.stage,v.state,Math.round(v.krT),v.claim,v.hide?1:0,v.gone?1:0]), kalle:__aq.F15.LOG().kalle}); })); }
}catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();