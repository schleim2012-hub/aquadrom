// Stellt alle Objekte in einer Welt auf und macht Screenshots (Modell-Check)
const {open}=require('./lib.js');
const WORLD=process.env.WORLD||'hallenbad', OUT=process.env.OUT||'/tmp/m_'+WORLD, LVL=+(process.env.LVL||1);
(async()=>{ const {b,p,errs}=await open(); try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1200); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 const res=await p.evaluate(([WORLD,LVL,TYPES])=>{ const A=window.__aq, S=A.S(); if(S.world!==WORLD){ if(!S.worlds[WORLD]) S.worlds[WORLD]=A.newWorld(WORLD); A.enterWorld(WORLD); }
   const W=A.cur(); W.open=true; const land=A.land(); const [x0,y0,x1,y1]=land; W.b=W.b.filter(b=>b.type==='kasse'); const {BUILD}=A; let x=x0+1, y=y0+1, rowH=0, id=9000; const placed=[];
   const list=TYPES.split(',').filter(Boolean);
   for(const t of list){ const B=A.BUILD[t]; if(!B) continue; if(B.worlds&&!B.worlds.includes(WORLD)) continue; const [w,h]=B.size; if(x+w>x1-1){ x=x0+1; y+=rowH+1; rowH=0; } if(y+h>y1-1) break; W.b.push({id:id++,type:t,x,y,w,h,rot:0,lvl:LVL,q:1,users:0}); placed.push(t); x+=w+1; rowH=Math.max(rowH,h); }
   A.G.floorDirty=true; return {land,placed}; },[WORLD,LVL,process.env.TYPES||'']);
 console.log(JSON.stringify(res));
 await p.evaluate(()=>{ const A=window.__aq; A.fitCam&&A.fitCam(); });
 await p.waitForTimeout(3500); await p.screenshot({path:OUT+'_fit.png'});
 if(process.env.ZOOM){ await p.evaluate((z)=>{ const G=window.__aq.G; G.cam.z=+z; },process.env.ZOOM); await p.waitForTimeout(1500); await p.screenshot({path:OUT+'_zoom.png'}); }
}catch(e){ console.log('ERR',e.message); } console.log(errs.slice(0,15).join('\n')); await b.close(); })();
