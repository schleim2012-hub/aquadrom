const {open,shot}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); await shot(p,'01_titel'); await p.tap('#t-new'); await p.waitForTimeout(2500); await shot(p,'02_start_hallenbad');
 await p.tap('#b-build'); await p.waitForTimeout(600); await shot(p,'03_baumenue'); await p.tap('#dr-close'); await p.waitForTimeout(300);
 await p.tap('#b-staff'); await p.waitForTimeout(500); await shot(p,'07_personal'); await p.tap('#m-close'); await p.waitForTimeout(300);
 await p.tap('#b-td'); await p.waitForTimeout(2000); await p.tap('#td-go'); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ __aq.tdTest.spawn('spanner'); __aq.tdTest.spawn('drohne'); }); await p.waitForTimeout(2500); await shot(p,'21_td_mono');
 await p.evaluate(()=>{ __aq.S().opts.sbs=2; }); await p.waitForTimeout(1500); await shot(p,'26_td_sbs_mittel');
 const tr=await p.evaluate(()=>{ const r=document.querySelector('#toasts').getBoundingClientRect(); return [r.left,r.top,r.bottom]; }); console.log('toasts',tr);
 console.log('ERRORS:'+errs.join('\n')); await b.close(); })();
