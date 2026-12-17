// Aquadrom – Performance-Messung: viele Gäste, Frametimes (rAF) im Headless-Chrome
const {open}=require('./lib.js'); const fs=require('fs');
const N=+(process.argv[2]||45), TAG=process.argv[3]||'run';
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.evaluate(()=>{ window.__noAdapt=true; }); if(process.env.NORING) await p.evaluate(()=>{ window.__noRing=true; }); await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); __aq.cur().open=true; });
 await p.evaluate((n)=>{ for(let i=0;i<n;i++) __aq.spawnVisitor(true); },N);
 await p.waitForTimeout(+(process.env.WARM||8000)); if(process.env.DPR) await p.evaluate((d)=>{ __aq.G.dprCap=+d; dispatchEvent(new Event('resize')); },process.env.DPR); // Backen/Einschwingen
 const r=await p.evaluate(()=>new Promise(res=>{ const d=[]; let l=performance.now(); const t0=l; const f=()=>{ const n=performance.now(); d.push(n-l); l=n; if(n-t0<6000) requestAnimationFrame(f); else res(d); }; requestAnimationFrame(f); }));
 r.sort((a,b)=>a-b); const avg=r.reduce((a,b)=>a+b,0)/r.length; const p95=r[Math.floor(r.length*0.95)];
 const vis=await p.evaluate(()=>__aq.G.vis.length);
 const line=TAG+': Gäste='+vis+' Frames='+r.length+' avg='+avg.toFixed(1)+'ms ('+(1000/avg).toFixed(1)+' fps) p95='+p95.toFixed(1)+'ms max='+r[r.length-1].toFixed(1)+'ms Fehler='+errs.length;
 console.log(line); fs.appendFileSync(__dirname+'/perf.log',new Date().toISOString()+' '+line+'\n'); if(errs.length) console.log(errs.slice(0,5).join('\n'));
 } finally { await b.close(); } })();
