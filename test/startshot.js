const {open,shot}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); await p.tap('#t-new'); await p.waitForTimeout(5000); await shot(p,process.argv[2]||'02_start_hallenbad');
 if(process.argv[3]){ await p.evaluate(()=>{ const A=__aq; A.G&&A.G.cam&&(A.G.cam.z*=1.8); }); await p.waitForTimeout(1500); await shot(p,process.argv[3]); }
 console.log('errs',JSON.stringify(errs)); await b.close(); })();
