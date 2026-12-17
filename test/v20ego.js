const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; A.cur().open=true; A.place('rbau',13,12,0); const L=A.G.api.land(); let ok=false; for(let y=L[1];y<L[3]&&!ok;y++) for(let x=L[0];x<L[2]&&!ok;x++){ if(A.place('becken',x,y,0)) ok=true; } window.__bk=ok; const W=A.cur(); W.b.forEach(b=>{ delete b.buildEnd; }); const bb=W.b.find(b=>b.type==='rbau'); A.G.ui.select(bb); });
 await p.waitForTimeout(600);
 for(const k of ['g','f','l','f','f','g','land']){ await p.tap('.sl20 button[data-k='+k+']',{timeout:5000}).catch(e=>console.log('tapfail',k)); await p.waitForTimeout(300); }
 await p.waitForTimeout(500);
 await p.tap('.sl20 button[data-k=ego]',{timeout:5000}).catch(async e=>{ console.log('no ego btn'); });
 await p.waitForFunction(()=>window.__ego20,null,{timeout:60000});
 for(let i=0;i<6;i++){ await p.waitForTimeout(500); if(i===2) await p.screenshot({path:'/workspace/aquadrom/shots/v20/ego_rutschen.png'}); }
 console.log('ride',await p.evaluate(()=>!!window.__ego20.ride));
 await p.waitForTimeout(5000); console.log('after ride',await p.evaluate(()=>({r:!!window.__ego20.ride,eye:window.__ego20.eyeY})));
 await p.screenshot({path:'/workspace/aquadrom/shots/v20/ego_landung.png'});
 // in groesses Becken setzen
 console.log('bk',await p.evaluate(()=>window.__bk)); const pos=await p.evaluate(()=>{ const A=window.__aq; const bk=A.cur().b.find(b=>b.type==='becken'); const E=window.__ego; E.P.x=(bk.x+bk.w/2)*1.6; E.P.z=(bk.y+bk.h/2)*1.6; return [bk.x,bk.y,bk.w,bk.h,window.__ego20.inWater(E.P.x,E.P.z)]; }); console.log('pool',JSON.stringify(pos));
 await p.waitForTimeout(1500); await p.screenshot({path:'/workspace/aquadrom/shots/v20/ego_schwimmen.png'});
 await p.tap('.e20dive',{force:true}).catch(e=>console.log('nodive')); await p.waitForTimeout(1800); await p.screenshot({path:'/workspace/aquadrom/shots/v20/ego_tauchen.png'});
 console.log('eye',await p.evaluate(()=>window.__ego20.eyeY));
 await p.evaluate(()=>{ const E=window.__ego; const L=window.__aq.G.api.land(); E.P.x=(L[0]+1.2)*1.6; E.P.z=(L[3]-1.2)*1.6; E.P.yaw=-2.3; E.P.pitch=0.05; }); await p.waitForTimeout(1200); await p.screenshot({path:'/workspace/aquadrom/shots/v20/ego_halle.png'});
 await p.tap('.eback',{force:true}); await p.waitForTimeout(1000); console.log('g3d vis',await p.evaluate(()=>document.getElementById('g3d').style.visibility));
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
