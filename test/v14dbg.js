const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); });
 await p.tap('#b-build'); await p.waitForTimeout(500); await p.tap('#dr-cards .card[data-type="bank"]'); await p.waitForTimeout(300);
 const fb=await p.evaluate(()=>{ const A=__aq; for(let y=2;y<30;y++) for(let x=2;x<30;x++) if(!A.canPlace('bank',x,y,undefined,0)) return {x,y}; });
 const s=await p.evaluate(([x,y])=>{ const w=__aq.iso(x+0.5,y+0.5); return __aq.screenOf(w.x,w.y); },[fb.x,fb.y]);
 await p.touchscreen.tap(s.x,s.y); await p.waitForTimeout(400);
 console.log(JSON.stringify(await p.evaluate(()=>({b:{...__aq.G.build}, info:document.getElementById('bb-info').textContent, dis:document.getElementById('bb-ok').className}))), fb);
 await p.tap('#bb-rot'); await p.tap('#bb-rot'); await p.waitForTimeout(300);
 console.log(JSON.stringify(await p.evaluate(()=>({b:{...__aq.G.build}, info:document.getElementById('bb-info').textContent, dis:document.getElementById('bb-ok').className}))));
 const n0=await p.evaluate(()=>__aq.cur().b.length); await p.tap('#bb-ok'); await p.waitForTimeout(300);
 console.log(n0, await p.evaluate(()=>__aq.cur().b.length));
 }catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();
