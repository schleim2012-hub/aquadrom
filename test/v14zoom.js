const {open}=require('./lib.js');
const out=process.argv[2]||'/tmp/v14z.png', z=+(process.argv[3]||2.6), setup=process.argv[4]||'';
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:120000});
 await p.tap('#t-new'); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); });
 if(setup) await p.evaluate(setup);
 for(let i=0;i<12;i++){ await p.evaluate(()=>__aq.spawnVisitor(true)); }
 await p.waitForTimeout(+(process.env.W||9000));
 await p.evaluate((z)=>{ const A=__aq; const b=A.cur().b.find(b=>b.type==='becken_k'); const w=A.iso(b.x+1.5,b.y+1.5); A.G.cam.z=z; A.G.cam.x=w.x; A.G.cam.y=w.y; },z);
 await p.waitForTimeout(2500);
 await p.screenshot({path:out});
 }catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();
