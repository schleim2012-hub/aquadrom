const {open}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.screenshot({path:'/tmp/u0_title.png'});
 await p.tap('#t-new'); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/u1_intro.png'}); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 await p.evaluate(()=>{ const A=window.__aq; A.cur().open=true; A.S().money=50000; A.S().level=8; });
 await p.tap('#b-build'); await p.waitForTimeout(1500); await p.screenshot({path:'/tmp/u2_drawer.png'});
 await p.tap('#dr-close').catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>{ const A=window.__aq; const W=A.cur(); W.b.push({id:7777,type:'kiosk',x:15,y:15,w:2,h:2,rot:0,lvl:2,q:1,users:0}); A.G.ui.select(W.b[W.b.length-1]); });
 await p.waitForTimeout(1200); await p.screenshot({path:'/tmp/u3_sel.png'});
 await p.tap('#sp-shop',{force:true}); await p.waitForTimeout(700); await p.screenshot({path:'/tmp/u4_shop.png'});
 await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 await p.tap('#b-menu'); await p.waitForTimeout(500); await p.screenshot({path:'/tmp/u5_menu.png'});
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
