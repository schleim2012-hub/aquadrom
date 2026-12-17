const {open,newGame}=require('./v21lib.js');
// Totale je Welt: node v21look.js quer hallenbad,freibad out-prefix
(async()=>{ const vp=process.argv[2]||'quer'; const worlds=(process.argv[3]||'hallenbad').split(','); const pre=process.argv[4]||'/tmp/lk'; const zoom=+(process.argv[5]||0); const {b,p,errs}=await open(vp); try{ await newGame(p);
 for(const w of worlds){ await p.evaluate((w)=>{ const S=__aq.S(); S.level=30; S.money=9e6; if(!S.worlds[w]) S.worlds[w]=__aq.newWorld(w); __aq.enterWorld(w); },w); await p.waitForTimeout(2500); if(zoom) await p.evaluate((z)=>{ __aq.G.cam.z=z; },zoom); await p.waitForTimeout(800);
  await p.screenshot({path:pre+'_'+vp+'_'+w+'.png'}); console.log(w, JSON.stringify(await p.evaluate(()=>{ const i=window.__aq.info20?window.__aq.info20():null; return {cam:__aq.G.cam,i}; }))); }
 }catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,10).join('\n')); await b.close(); })();