const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; A.cur().open=true; A.place('rbau',13,12,0); const W=A.cur(); W.b.forEach(b=>{ delete b.buildEnd; }); A.G.ui.select(W.b.find(b=>b.type==='rbau')); });
 await p.waitForTimeout(600); for(const k of ['g','f','l','f','f','g','land']){ await p.tap('.sl20 button[data-k='+k+']',{timeout:5000}).catch(e=>console.log('tapfail',k)); await p.waitForTimeout(300); }
 await p.evaluate(()=>window.__aq.startEgo()); await p.waitForFunction(()=>window.__ego20,null,{timeout:60000}); await p.waitForTimeout(1500);
 console.log('far',JSON.stringify(await p.evaluate(()=>window.__ego20.slides)));
 // Kamera direkt unter das Rutschenende-nahe Stück stellen
 await p.evaluate(()=>{ const E=window.__ego; const A=window.__aq; const rb=A.cur().b.find(b=>b.type==='rbau'); const lb=A.cur().b.find(b=>b.id===rb.slide.land); E.P.x=(lb.x+lb.w/2)*1.6; E.P.z=(lb.y+lb.h/2)*1.6; E.P.yaw=Math.PI; });
 await p.waitForTimeout(1500); console.log('near',JSON.stringify(await p.evaluate(()=>window.__ego20.slides))); await p.screenshot({path:'/workspace/aquadrom/shots/v201/ego_unter_rutsche.png'});
}catch(e){ console.log('ERR',e.message); } console.log('errs',errs.length,errs.slice(0,5).join('\n')); await b.close(); })();