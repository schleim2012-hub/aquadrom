const {open}=require('./lib.js'); const fs=require('fs');
const N=+(process.argv[2]||45);
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.evaluate(()=>{ window.__noAdapt=true; }); await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); });
 await p.evaluate((n)=>{ for(let i=0;i<n;i++) __aq.spawnVisitor(true); },N);
 await p.waitForTimeout(8000);
 const info=await p.evaluate(()=>{ const c=document.getElementById('game'); return c.width+'x'+c.height+' dpr='+devicePixelRatio; }); console.log(info);
 const s=await p.context().newCDPSession(p); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval',{interval:500}); await s.send('Profiler.start'); await p.waitForTimeout(4000); const {profile}=await s.send('Profiler.stop');
 const self=new Map(); const byId=new Map(profile.nodes.map(n=>[n.id,n])); const dt=profile.timeDeltas; const cnt=new Map(); for(const id of profile.samples) cnt.set(id,(cnt.get(id)||0)+1);
 let tot=0; for(const [id,c] of cnt){ const n=byId.get(id); const k=n.callFrame.functionName+' '+(n.callFrame.url.split('/').pop())+':'+n.callFrame.lineNumber; self.set(k,(self.get(k)||0)+c); tot+=c; }
 console.log([...self].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,c])=>(100*c/tot).toFixed(1)+'% '+k).join('\n'));
 const par=new Map(); for(const n of profile.nodes) for(const ch of (n.children||[])) par.set(ch,n.id); const pc=new Map(); for(const [id,c] of cnt){ const n=byId.get(id); if(!['stroke','fill','drawImage','(program)'].includes(n.callFrame.functionName)) continue; let pid=par.get(id), chain=[]; for(let k=0;k<3&&pid;k++){ const pn=byId.get(pid); chain.push(pn.callFrame.functionName+':'+pn.callFrame.lineNumber); pid=par.get(pid); } const key=n.callFrame.functionName+' <- '+chain.join(' <- '); pc.set(key,(pc.get(key)||0)+c); } console.log('--- Aufrufer'); console.log([...pc].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,c])=>(100*c/tot).toFixed(1)+'% '+k).join('\n'));
 } finally { await b.close(); } })();