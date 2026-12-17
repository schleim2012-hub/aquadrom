const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 const r=await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; A.cur().open=true; const t=A.place('rbau',13,12,0); const W=A.cur(); W.b.forEach(b=>{ delete b.buildEnd; }); const bb=W.b.find(b=>b.type==='rbau'); A.G.ui.select(bb); return !!t; });
 console.log('placed',r); await p.waitForTimeout(800);
 for(const k of ['g','f','l','f','f','g','land']){ await p.tap('.sl20 button[data-k='+k+']',{timeout:5000}).catch(e=>console.log('tapfail',k)); await p.waitForTimeout(350); }
 console.log(JSON.stringify(await p.evaluate(()=>{ const b=window.__aq.cur().b.find(b=>b.type==='rbau'); return b.slide; })));
 await p.waitForTimeout(800); await p.screenshot({path:'/tmp/s1.png'});
 await p.evaluate(()=>window.__aq.G.ui.select(null)); await p.evaluate(()=>{ const G=window.__aq.G; G.cam.z=1.5; });
 let seen=0,shot=false; for(let i=0;i<120;i++){ await p.waitForTimeout(500); const n=await p.evaluate(()=>window.__aq.G.vis.filter(v=>v.act==='rbau'&&v.hide&&v.timer/v.dur>0.45&&v.timer/v.dur<0.8).length); if(n){ seen++; if(!shot){ shot=true; await p.screenshot({path:'/workspace/aquadrom/shots/v20/slide_guest.png'}); } if(seen>2) break; } }
 console.log('sliding samples',seen); await p.screenshot({path:'/tmp/s2.png'});
 console.log(JSON.stringify(await p.evaluate(()=>window.__aq.G.vis.filter(v=>v.act==='rbau').length)));
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
