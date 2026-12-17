const {open,newGame}=require('./v21lib.js');
(async()=>{ for(const vp of ['quer','hoch']){ const {b,p,errs}=await open(vp); try{ await newGame(p); await p.screenshot({path:'/tmp/b_'+vp+'1.png'});
  await p.evaluate(()=>{ const k=__aq.cur().b.find(b=>b.type==='kasse'); __aq.G.ui.select(k); }); await p.waitForTimeout(700); await p.screenshot({path:'/tmp/b_'+vp+'2.png'});
 }catch(e){ console.log('ERR',e.message); } console.log(vp,errs.slice(0,8).join('\n')); await b.close(); } })();