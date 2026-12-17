const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); __aq.cur().open=true; for(let i=0;i<45;i++) __aq.spawnVisitor(true); });
 await p.waitForTimeout(6000);
 console.log(JSON.stringify(await p.evaluate(async()=>{ const V=await import('./js/view20.js'); return V.info20(); })));
}catch(e){ console.log('ERR',e.message); } await b.close(); })();
