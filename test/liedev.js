const {open}=require('./lib.js');
const camTo=(p,x,y,z)=>p.evaluate(([x,y,z])=>{ const A=__aq; const w=A.iso(x,y); A.G.cam.z=z; A.G.cam.x=w.x; A.G.cam.y=w.y; },[x,y,z]);
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>document.getElementById('modal').classList.add('hidden'));
 await p.evaluate(()=>{ const A=__aq; A.S().money=1e6; A.addXp(9000); const kb=A.cur().b.find(b=>b.type==='becken_k'); for(let i=0;i<4;i++) A.place('liege',kb.x-2,kb.y+i,1); for(const b of A.cur().b) b.buildEnd=0; for(let i=0;i<30;i++) A.spawnVisitor(true); });
 let L=null; for(let k=0;k<60&&!L;k++){ await p.waitForTimeout(500); L=await p.evaluate(()=>{ const W=__aq.cur(); const v=__aq.G.vis.find(v=>v.state==='lie'&&!v.hide); if(!v) return null; const b=W.b.find(b=>b.id===v.target); return {v:[v.gx,v.gy,v.fd],b:b&&[b.type,b.x,b.y,b.w,b.h,b.rot]}; }); }
 console.log(JSON.stringify(L)); if(L){ await camTo(p,L.v[0],L.v[1],3.2); await p.waitForTimeout(600); await p.screenshot({path:'/workspace/aquadrom/shots/v15/_dev_lie.png'}); }
}catch(e){ console.log('ERR',e.message); } console.log(errs.join('\n')); await b.close(); })();