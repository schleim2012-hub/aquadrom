const {open}=require('./lib.js');
const out=process.env.OUT||'/tmp/v20_a.png';
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 if(process.env.CONT){ await p.tap('#t-cont').catch(()=>{}); } else { await p.tap('#t-new'); }
 await p.waitForTimeout(1500); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 if(process.env.SETUP){ await p.evaluate(new Function(process.env.SETUP)); }
 await p.waitForTimeout(+(process.env.WAIT||4000));
 const info=await p.evaluate(()=>({v20:__aq.G.v20, land:__aq.G.api.land(), cam:__aq.G.cam, n:__aq.G.vis.length}));
 console.log(JSON.stringify(info));
 await p.screenshot({path:out});
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
