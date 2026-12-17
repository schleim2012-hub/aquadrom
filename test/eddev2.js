const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 await p.evaluate(()=>{ __aq.openEditor15(null,()=>{}); }); await p.waitForTimeout(500);
 await p.setInputFiles('#ed-file','/workspace/aquadrom/test/face.jpg'); await p.waitForTimeout(2000); await p.screenshot({path:'/workspace/aquadrom/shots/v15/_dev_ed0.png'});
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('#ed15 button')].find(b=>/Weiter/.test(b.textContent)); b&&b.click(); });
 try{ await p.waitForFunction(()=>window.__ed&&window.__ed.stage&&!document.querySelector('#ed15 .pvload'),null,{timeout:90000}); }catch(e){ console.log('wait fail'); }
 await p.waitForTimeout(150); await p.screenshot({path:'/workspace/aquadrom/shots/v15/_dev_ed1.png'});
}catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();