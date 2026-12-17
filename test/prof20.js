const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.evaluate(()=>{ window.__noAdapt=true; }); await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); __aq.cur().open=true; for(let i=0;i<45;i++) __aq.spawnVisitor(true); });
 await p.waitForTimeout(8000);
 const cdp=await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{interval:1000}); await cdp.send('Profiler.start'); await p.waitForTimeout(5000); const {profile}=await cdp.send('Profiler.stop');
 const self=new Map(); const byId=new Map(profile.nodes.map(n=>[n.id,n])); const cnt=new Map(); for(const s of profile.samples) cnt.set(s,(cnt.get(s)||0)+1);
 for(const [id,c] of cnt){ const n=byId.get(id); const k=n.callFrame.functionName+' '+n.callFrame.url.split('/').pop()+':'+n.callFrame.lineNumber; self.set(k,(self.get(k)||0)+c); }
 const tot=profile.samples.length; console.log([...self].sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,c])=>(c/tot*100).toFixed(1)+'% '+k).join('\n'));
 console.log(JSON.stringify(await p.evaluate(()=>({dpr:__aq.G.dpr}))));
}catch(e){ console.log('ERR',e.message); } await b.close(); })();