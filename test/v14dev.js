const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:120000});
 await p.tap('#t-new'); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ const S=__aq.S(); S.money=500000; __aq.addXp(3000); });
 for(let i=0;i<10;i++){ await p.evaluate(()=>__aq.spawnVisitor(true)); }
 await p.waitForTimeout(6000);
 await p.screenshot({path:'/tmp/v14a.png'});
 console.log(JSON.stringify(await p.evaluate(()=>({info:__aq.FB.pagesInfo(), vis:__aq.G.vis.length, states:__aq.G.vis.map(v=>v.state+(v.fd??'')).join(',')}))));
 }catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();
