const {open,shot}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); await p.tap('#t-new'); await p.waitForTimeout(800);
 const world=process.argv[2]||'hallenbad'; const fkk=process.argv[3]==='fkk';
 await p.evaluate(([w,f])=>{ const A=__aq, S=A.S(); S.money=99999; S.level=25; S.opts.fkk=f; if(w!=='hallenbad'){ S.worlds[w]=S.worlds[w]||{}; } }, [world,fkk]);
 if(world!=='hallenbad'){ await p.evaluate((w)=>{ const A=__aq; if(A.buyWorld) A.buyWorld(w); }, world); }
 await p.tap('#b-td'); await p.waitForTimeout(2000); const go=await p.$('#td-go'); if(go) await go.tap(); await p.waitForTimeout(3000);
 await p.evaluate(()=>{ const T=__aq.tdTest; T.spawn('spanner'); T.spawn('drohne'); T.spawn('opa'); T.spawn('busch'); }); await p.waitForTimeout(3000);
 await shot(p,'td_'+world+(fkk?'_fkk':''));
 await p.evaluate(()=>{ const T=__aq.tdTest; const st=T.state(); const s=st.sun[1]; T.aimAt({x:s.x,y:0.6,z:s.z}); }); await p.waitForTimeout(800); await shot(p,'td_'+world+(fkk?'_fkk':'')+'_sun');
 console.log(errs.join('\n')); await b.close(); })();
