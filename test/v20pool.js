const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 const r=await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; A.cur().open=true; const ok1=A.place('becken_k',13,13,0); const ok2=A.place('becken',16,13,0); const W=A.cur(); W.b.forEach(b=>{ delete b.buildEnd; }); const bk=W.b.find(b=>b.type==='becken_k'); A.G.ui.select(bk); return {ok1,ok2,n:W.b.length}; });
 console.log(JSON.stringify(r)); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/p1.png'});
 for(const d of ['s','s','w']){ await p.tap('.rz20 button[data-d='+d+']'); await p.waitForTimeout(400); }
 console.log(JSON.stringify(await p.evaluate(()=>{ const b=window.__aq.cur().b.find(b=>b.type==='becken_k'); return {x:b.x,y:b.y,w:b.w,h:b.h,m:window.__aq.S().money}; })));
 await p.evaluate(()=>window.__aq.G.ui.select(null)); await p.waitForTimeout(2500); await p.screenshot({path:'/tmp/p2.png'});
 await p.evaluate(()=>{ const G=window.__aq.G; G.cam.z=1.7; }); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/p3.png'});
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
