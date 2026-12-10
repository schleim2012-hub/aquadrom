const {open,shot}=require('./lib.js');
(async()=>{ const {b,p,errs}=await open(); await p.tap('#t-new'); await p.waitForTimeout(800);
 const worlds=(process.argv[2]||'hallenbad,freibad,strand,alien,liminal').split(','); const fkk=process.argv[3]==='fkk';
 for(const w of worlds){
  await p.evaluate(([w,f])=>{ const A=__aq, S=A.S(); S.money=9999999; S.level=30; S.opts.fkk=f; if(!S.worlds[w]) S.worlds[w]=A.newWorld(w); A.enterWorld(w); }, [w,fkk]);
  await p.waitForTimeout(600);
  const r=await p.evaluate((w)=>{ const A=__aq, S=A.S(); for(let i=0;i<8;i++) A.buyLand&&A.buyLand(); const W=A.cur(); const L=W.land; const res=[];
    const tryP=(t,lvl)=>{ for(let y=0;y<30;y++) for(let x=0;x<30;x++){ if(!A.canPlace(t,x,y)){ const ok=A.place(t,x,y); if(ok!==false){ const bb=W.b[W.b.length-1]; if(bb&&bb.type===t){ bb.lvl=lvl; res.push(t+lvl); return; } } } } res.push('X'+t); };
    const plan=[['becken',3],['sauna',3],['rutsche',3],['whirl',3],['eiswasser',2],['kiosk',3],['bar',3],['liege',3],['liege',2],['liege',3],['schirm',3],['dusche',3],['turm',3],['dampf',3],['ruhe',3],['umkleide',3],['sprung',3],['wc',3],['eis',3],['pflanze',3],['kristall',3],['pilz',3],['saeule',3],['zwerg',3],['blumen',3],['kasse',3]];
    for(const [t,l] of plan) tryP(t,l); A.hire&&['bademeister','putzfrau','hausmeister','roboter','kioskler','security','aufguss'].forEach(k=>A.hire(k)); A.fitCam(); return res.join(' '); }, w);
  console.log(w,r); await p.waitForTimeout(7000); await shot(p,'w_'+w+(fkk?'_fkk':''));
  await p.evaluate(()=>{ const G=__aq.G; G.cam.z=Math.min(2.4,G.cam.z*1.9); }); await p.waitForTimeout(1500); await shot(p,'w_'+w+(fkk?'_fkk':'')+'_zoom');
 }
 console.log(errs.join('\n')); await b.close(); })();
