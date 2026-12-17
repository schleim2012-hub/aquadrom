const {open}=require('./lib.js'); const fs=require('fs');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); });
 const kb=await p.evaluate(()=>{ const b=__aq.cur().b.find(b=>b.type==='becken_k'); return {x:b.x,y:b.y}; });
 await p.evaluate(([x,y])=>{ const A=__aq; for(let i=0;i<3;i++) A.place('liege',x-2,y+i,i); A.place('liege',x+4,y+1,1); A.place('bank',x+4,y+3,0); A.place('dusche',x+4,y-1,0); for(const b of A.cur().b){ delete b.buildEnd; delete b.buildStart; } },[kb.x,kb.y]);
 for(let i=0;i<30;i++) await p.evaluate(()=>__aq.spawnVisitor(true));
 await p.waitForTimeout(14000);
 await p.evaluate(([x,y])=>{ const A=__aq; const w=A.iso(x+1.5,y+1.5); A.G.cam.z=2.6; A.G.cam.x=w.x; A.G.cam.y=w.y; },[kb.x,kb.y]); await p.waitForTimeout(800);
 await p.screenshot({path:'/workspace/aquadrom-assets/work/g1.png'});
 await p.evaluate(()=>{ __aq.fitCam(); }); await p.waitForTimeout(800); await p.screenshot({path:'/workspace/aquadrom-assets/work/g2.png'});
 console.log(errs.slice(0,8).join('\n'));
 } finally { await b.close(); } })();