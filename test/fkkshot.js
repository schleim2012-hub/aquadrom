const L=require('./lib.js');
(async()=>{const {b,p,errs}=await L.open();
await p.waitForTimeout(2500); await L.shot(p,'01b_titel');
await b.close(); console.log('ERR',errs.join('\n'));})();
