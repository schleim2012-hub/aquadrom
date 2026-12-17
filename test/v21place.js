// Platzieren: Geist sichtbar in Bildmitte, Ziehen bewegt Geist, Kamera bleibt stehen (quer + hoch)
const {open,newGame}=require('./v21lib.js'); const out=process.env.OUT||'/tmp';
(async()=>{ let fail=0; for(const vp of ['quer','hoch']){ const {b,p,errs,ctx}=await open(vp); try{ await newGame(p); const cdp=await ctx.newCDPSession(p);
  await p.evaluate(()=>{ __aq.S().money=99999; }); await p.tap('#b-build'); await p.waitForTimeout(800);
  await p.screenshot({path:out+'/pl_'+vp+'_menu.png'});
  const ok=await p.evaluate(()=>{ const c=[...document.querySelectorAll('#dr-cards .card')].find(c=>/Liege/.test(c.textContent)); if(!c) return false; c.click(); return true; }); await p.waitForTimeout(900);
  const s0=await p.evaluate(()=>({cam:{...__aq.G.cam},b:{...__aq.G.build}, land:__aq.land()}));
  const inLand=s0.b.x>=s0.land[0]&&s0.b.y>=s0.land[1]&&s0.b.x<s0.land[2]&&s0.b.y<s0.land[3];
  await p.screenshot({path:out+'/pl_'+vp+'_ghost.png'});
  const V=await p.evaluate(()=>({w:innerWidth,h:innerHeight})); const x0=V.w*0.5, y0=V.h*0.45;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]}); for(let i=1;i<=10;i++){ await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+i*9,y:y0+i*5}]}); await p.waitForTimeout(30); } await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await p.waitForTimeout(600);
  const s1=await p.evaluate(()=>({cam:{...__aq.G.cam},b:{...__aq.G.build}}));
  await p.screenshot({path:out+'/pl_'+vp+'_drag.png'});
  const camSame=Math.abs(s1.cam.x-s0.cam.x)<0.01&&Math.abs(s1.cam.y-s0.cam.y)<0.01; const moved=s1.b.x!==s0.b.x||s1.b.y!==s0.b.y;
  await p.tap('#bb-ok'); await p.waitForTimeout(500); const n=await p.evaluate(()=>__aq.cur().b.filter(b=>b.type==='liege').length);
  const r={vp,card:ok,ghostInLand:inLand,camSame,ghostMoved:moved,placed:n}; console.log(JSON.stringify(r)); if(!ok||!inLand||!camSame||!moved||n<1) fail++;
 }catch(e){ console.log('ERR',e.message); fail++; } if(errs.length){ console.log(errs.slice(0,6).join('\n')); fail++; } await b.close(); }
 console.log(fail?'FAIL':'PASS'); process.exit(fail?1:0); })();