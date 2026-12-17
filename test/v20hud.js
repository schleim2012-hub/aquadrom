// HUD-Überlappungstest (Bounding-Boxen) auf 2340x1080 physisch (891x411 @2.626)
const {open}=require('./lib.js');
const COLLECT=()=>{ const out=[]; const all=[...document.querySelectorAll('body *')]; for(const el of all){ if(el.closest('#ego15')) continue; const cs=getComputedStyle(el); if(cs.position!=='fixed'&&cs.position!=='absolute') continue; if(el.id==='game'||el.id==='g3d'||el.tagName==='CANVAS') continue; const r=el.getBoundingClientRect(); if(r.width<4||r.height<4) continue; if(r.width>=innerWidth*0.95&&r.height>=innerHeight*0.9) continue; if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity<0.05) continue; let p=el.parentElement, hid=false; while(p){ const c=getComputedStyle(p); if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05){ hid=true; break; } p=p.parentElement; } if(hid) continue; if(r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight) continue; if(el.classList.contains('hidden')) continue; out.push({el,r,name:(el.id?'#'+el.id:el.tagName.toLowerCase()+'.'+[...el.classList].join('.')).slice(0,50)}); }
  // nur äußerste positionierte Elemente
  const top=out.filter(a=>!out.some(b=>b!==a&&b.el.contains(a.el))); const bad=[];
  for(let i=0;i<top.length;i++) for(let j=i+1;j<top.length;j++){ const a=top[i].r, b=top[j].r; const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left), oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); if(ox>2&&oy>2) bad.push(top[i].name+' x '+top[j].name+' ('+Math.round(ox)+'x'+Math.round(oy)+')'); }
  const off=top.filter(t=>t.r.left<-1||t.r.top<-1||t.r.right>innerWidth+1||t.r.bottom>innerHeight+1).map(t=>t.name+' ragt raus');
  return {n:top.length,names:top.map(t=>t.name),bad,off}; };
(async()=>{ const {b,p,errs}=await open(); let fails=0; const rep=async(lbl)=>{ await p.waitForTimeout(700); const r=await p.evaluate(COLLECT); const ok=!r.bad.length&&!r.off.length; if(!ok) fails++; console.log((ok?'OK  ':'FAIL')+' '+lbl+' ['+r.n+'] '+(ok?'':JSON.stringify(r.bad.concat(r.off)))); if(process.env.V) console.log('   ',r.names.join(' | ')); await p.screenshot({path:'/workspace/aquadrom/shots/v20/hud_'+lbl+'.png'}); };
 try{
 await p.waitForFunction(()=>window.__aq&&document.getElementById('t-new'),null,{timeout:180000});
 await p.tap('#t-new'); await p.waitForTimeout(1500); await p.evaluate(()=>{ const m=document.getElementById('modal'); if(m) m.classList.add('hidden'); });
 await rep('start_geschlossen');
 await p.evaluate(()=>{ const A=window.__aq; A.S().money=99999; A.S().level=10; }); 
 await p.evaluate(()=>{ const A=window.__aq; const k=A.cur().b.find(b=>b.type==='kasse'); A.G.ui.select(k); }); await rep('kasse_panel');
 await p.tap('#sp-open',{force:true}).catch(()=>console.log('kein sp-open')); await p.waitForTimeout(4500); await rep('eroeffnet');
 await p.evaluate(()=>{ const A=window.__aq; A.G.ui.toast&&A.G.ui.toast('Test-Nachricht: Alles im Lot!','good'); }); await rep('toast');
 await p.evaluate(()=>{ const A=window.__aq; const L=A.G.api.land(); A.place('becken',L[0]+2,L[1]+2,0); A.cur().b.forEach(b=>delete b.buildEnd); const bk=A.cur().b.find(b=>b.type==='becken'); A.G.ui.select(bk); }); await rep('becken_panel');
 await p.evaluate(()=>window.__aq.G.ui.select(null)); 
 const bauBtn=await p.$('#b-build')||await p.$('.dockbtn'); await p.evaluate(()=>{ const x=[...document.querySelectorAll('button,div')].find(e=>/Bauen/.test(e.textContent)&&e.offsetWidth<200&&e.offsetWidth>30); x&&x.click(); }); await rep('baumenue');
 await p.evaluate(()=>{ const x=document.querySelector('#drawer .x, #drawer .close, .drawer .close'); if(x) x.click(); else window.__aq.G.ui.closeDrawer&&window.__aq.G.ui.closeDrawer(); });
 await p.evaluate(async()=>{ const A=window.__aq; const D=await import('./js/data.js'); const ks=Object.keys(D.EVENTS); window.__evk=ks; A.startEvent(ks.includes('wm')?'wm':ks[0]); }); await rep('event');
 await p.evaluate(()=>{ const A=window.__aq; A.G.ui.toast&&A.G.ui.toast('Neu im Sammelbuch: Strand-Opa Heinz','good'); }); await rep('event_toast');
 await p.evaluate(async()=>{ const F=await import('./js/fun15.js'); const D=await import('./js/data15.js'); const sp=(D.SPONSORS||[])[0]; if(sp) F.sponsorCard(sp); }); await rep('sponsor_karte');
 await p.evaluate(()=>{ const A=window.__aq; const k=A.cur().b.find(b=>b.type==='kasse'); A.G.ui.select(k); }); await rep('sponsor_mit_panel');
 console.log('events',await p.evaluate(()=>window.__evk.join(',')));
 }catch(e){ console.log('ERR',e.message); fails++; } console.log('FAILS',fails); console.log(errs.slice(0,15).join('\n')); await b.close(); })();