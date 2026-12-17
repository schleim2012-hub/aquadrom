const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); const ids=(process.env.IDS||'aerobic,bauch,oel,ente').split(','); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 for(const id of ids){ await p.evaluate((id)=>{ __aq.runMini(id,{autostart:true}); },id); try{ await p.waitForFunction(()=>window.__mini&&window.__mini.stage&&!document.querySelector('#mini15 .mintro'),null,{timeout:60000}); }catch(e){}
  await p.waitForTimeout(+(process.env.WAIT||2500)); if(id==='bauch'){ await p.evaluate(()=>document.querySelector('#mini15 .mctl button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(700); await p.evaluate(()=>document.querySelector('#mini15 .mctl button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(500); }
  await p.screenshot({path:'/workspace/aquadrom/shots/v15/_dev_'+id+'.png'}); await p.evaluate(()=>window.__mini.finish(0.5)); await p.waitForTimeout(400); await p.evaluate(()=>{ const b=document.querySelector('#mini15 .mres button'); b&&b.click(); }); await p.waitForTimeout(300); }
}catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();