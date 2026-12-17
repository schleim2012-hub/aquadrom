const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 await p.evaluate(()=>{ const A=window.__aq; const S=A.S(); S.money=99999; S.level=10; A.cur().open=true; A.place('rbau',13,12,0); const W=A.cur(); W.b.forEach(b=>{ delete b.buildEnd; }); const bb=W.b.find(b=>b.type==='rbau'); for(const k of ['g','f','l','f','f','g']) A.CB? 0:0; A.G.ui.select(bb); });
 await p.waitForTimeout(600);
 for(const k of ['g','f','l','f','f','g','land']){ await p.tap('.sl20 button[data-k='+k+']',{timeout:5000}).catch(e=>console.log('tapfail',k)); await p.waitForTimeout(300); }
 await p.evaluate(()=>window.__aq.G.ui.select(null)); await p.evaluate(()=>{ window.__aq.G.cam.z=1.5; });
 await p.waitForTimeout(3000);
 for(const kk of [0.5,0.65,0.8]){
 const info=await p.evaluate((kk)=>{ const A=window.__aq; const W=A.cur(); const bb=W.b.find(b=>b.type==='rbau'); const v=A.G.vis.find(v=>!v.gone); if(!v) return 'novis'; v.act='rbau'; v.hide=true; v.state='hidden'; v.target=bb.id; v.dur=9000; v.timer=kk*9000; return {id:v.id,timer:v.timer}; },kk);
 await p.waitForTimeout(400); await p.screenshot({path:'/tmp/sl'+kk+'.png'}); console.log(JSON.stringify(info)); }
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();