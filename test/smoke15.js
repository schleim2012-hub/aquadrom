const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 console.log('ver',await p.textContent('.t-ver'));
 await p.tap('#t-new'); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ const m=document.getElementById('modal'); });
 await p.screenshot({path:'/workspace/aquadrom/shots/v15/_smoke1.png'});
 await p.evaluate(()=>{ document.querySelectorAll('#modal .sbtn,#modal .bigbtn').forEach(()=>{}); });
 console.log('keys',Object.keys(window.__aq||{}).length, await p.evaluate(()=>Object.keys(__aq).join(',')));
}catch(e){ console.log('ERR',e.message); }
 console.log('ERRS\n'+errs.join('\n')); await b.close(); })();