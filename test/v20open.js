const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1500); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/o1.png'});
 const hint=await p.$('#open20'); console.log('hint',!!hint); if(hint) await hint.tap({force:true});
 await p.waitForTimeout(1200); await p.screenshot({path:'/tmp/o2.png'});
 console.log('panel',await p.evaluate(()=>!document.getElementById('sel-panel').classList.contains('hidden')&&!!document.getElementById('sp-open')));
 await p.tap('#sp-shop').catch(e=>console.log('noshop')); await p.waitForTimeout(600); await p.screenshot({path:'/tmp/o3.png'});
 await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 const k=await p.evaluate(()=>{ const k=__aq.cur().b.find(b=>b.type==='kasse'); __aq.G.ui.select(k); return !!document.getElementById('sp-open'); }); console.log('openbtn',k);
 await p.tap('#sp-open',{force:true}).catch(e=>console.log('noopen',e.message)); await p.waitForTimeout(900); await p.screenshot({path:'/tmp/o4.png'});
 await p.waitForTimeout(9000); console.log(JSON.stringify(await p.evaluate(()=>({open:__aq.cur().open,n:__aq.G.vis.length}))));
 await p.screenshot({path:'/tmp/o5.png'});
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
