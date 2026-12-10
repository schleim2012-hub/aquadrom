const {open,shot}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); await p.tap('#t-new'); await p.waitForTimeout(800);
 await p.evaluate(()=>{ const A=__aq, S=A.S(); S.money=99999; S.level=9; const pl=(t,x,y)=>A.place(t,x,y);
  pl('liege',4,3); pl('liege',5,3); pl('liege',6,3); pl('liege',9,3); pl('kiosk',9,6); pl('dusche',3,4); pl('sprung',3,6); pl('pflanze',4,8); pl('filter',10,4); pl('umkleide',7,2);
  for(const b of A.cur().b){ if(b.type==='liege') b.lvl=2+(b.x%2); } A.hire('bademeister'); A.hire('putzfrau'); A.G.vis.length=0; for(let i=0;i<12;i++) {} A.fitCam(); });
 await p.waitForTimeout(6000); await shot(p,'s1_hallenbad'); 
 await p.evaluate(()=>{ __aq.G.cam.z=2.2; }); await p.waitForTimeout(800); await shot(p,'s2_zoom');
 console.log(errs.join('\n')); await b.close(); })();
